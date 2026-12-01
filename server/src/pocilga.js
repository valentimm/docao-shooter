// Ranking do Pistoleiro no D1, separado por mapa. A conta do tempo mora em shared/.
// Sem mapa no pedido, vale a Pocilga — o cliente antigo não manda o campo.
import { rankedRun as pitRanked, formatPit, scriptRun as pitScript } from '../../shared/pocilga.js';
import { rankedRun as granjaRanked } from '../../shared/granja.js';
import { bonusLine as pitBonusLine } from '../../shared/pocilga-bonus.js';
import { bonusLine as granjaBonusLine } from '../../shared/granja-bonus.js';
import { GHOST_TOP, base64ToBytes, bytesToBase64, encodeGhost, scriptGhost, validateGhost } from '../../shared/ghost.js';

export const PIT_MAPS = {
  pocilga: { rankedRun: pitRanked, bonusLine: pitBonusLine },
  granja: { rankedRun: granjaRanked, bonusLine: granjaBonusLine },
};

export function normalizeMap(map) {
  if (map == null || map === '') return 'pocilga';
  return Object.prototype.hasOwnProperty.call(PIT_MAPS, map) ? map : null;
}

const now = () => Math.floor(Date.now() / 1000);
const ms = (sec) => Math.round(sec * 1000);
const sec = (n) => Math.round(n) / 1000;

export function publicRun(run, map = 'pocilga') {
  const line = (PIT_MAPS[map] || PIT_MAPS.pocilga).bonusLine;
  return {
    ok: !!run.finished, ranked: !!run.ranked, reason: run.reason, map,
    raw: run.raw, penalty: run.penalty, final: run.final, civs: run.civs, stars: run.stars,
    missed: run.missed, suggestion: run.suggestion, clock: run.final != null ? formatPit(run.final) : null,
    bonus: run.bonus || 0, alvo: line(run.bonusZone), qs: run.qs || 0,
  };
}

export function ghostIdOf(accountId, bestMs) {
  return `${accountId | 0}:${bestMs | 0}`;
}
export function parseGhostId(id) {
  const m = typeof id === 'string' ? /^(\d+):(\d+)$/.exec(id) : null;
  if (!m) return null;
  const accountId = Number(m[1]), bestMs = Number(m[2]);
  if (!(accountId > 0) || !(bestMs >= 0)) return null;
  return { accountId, bestMs };
}

async function rowsOf(env, map, limit) {
  const { results } = await env.DB.prepare(
    `SELECT a.nick AS nick, t.account_id AS account_id, t.best_ms AS best_ms, t.stars AS stars, t.civs AS civs, t.runs AS runs,
            g.best_ms AS ghost_ms
     FROM pocilga_times t JOIN accounts a ON a.id = t.account_id
     LEFT JOIN pocilga_ghosts g ON g.map = t.map AND g.account_id = t.account_id AND g.best_ms = t.best_ms
     WHERE t.map = ?1
     ORDER BY t.best_ms ASC, a.nick ASC LIMIT ?2`,
  ).bind(map, limit).all();
  return (results || []).map((r, i) => ({
    place: i + 1, nick: r.nick, best: sec(r.best_ms), stars: r.stars | 0, civs: r.civs | 0, runs: r.runs | 0,
    clock: formatPit(sec(r.best_ms)),
    ghostId: r.ghost_ms != null ? ghostIdOf(r.account_id, r.best_ms) : null,
  }));
}

export async function pitRank(env, accountId, limit, map = 'pocilga') {
  const rows = await rowsOf(env, map, limit);
  let me = null;
  if (accountId) {
    const row = await env.DB.prepare(
      `SELECT a.nick AS nick, t.best_ms AS best_ms, t.stars AS stars, t.civs AS civs, t.runs AS runs,
              (SELECT COUNT(*) FROM pocilga_times o WHERE o.map = t.map AND o.best_ms < t.best_ms) AS ahead
       FROM pocilga_times t JOIN accounts a ON a.id = t.account_id WHERE t.account_id = ?1 AND t.map = ?2`,
    ).bind(accountId, map).first();
    if (row) me = { nick: row.nick, best: sec(row.best_ms), stars: row.stars | 0, civs: row.civs | 0, runs: row.runs | 0, place: (row.ahead | 0) + 1, clock: formatPit(sec(row.best_ms)) };
  }
  return { map, rows, me };
}

async function ownBest(env, map, accountId) {
  return env.DB.prepare(
    'SELECT best_ms FROM pocilga_times WHERE account_id = ?1 AND map = ?2',
  ).bind(accountId, map).first();
}

async function placeOf(env, map, bestMs) {
  const row = await env.DB.prepare(
    'SELECT COUNT(*) AS n FROM pocilga_times WHERE map = ?1 AND best_ms < ?2',
  ).bind(map, bestMs).first();
  return (row && row.n | 0) + 1;
}

async function pruneGhosts(env, map) {
  await env.DB.prepare(
    `DELETE FROM pocilga_ghosts
     WHERE map = ?1 AND (
       best_ms != (SELECT t.best_ms FROM pocilga_times t WHERE t.map = pocilga_ghosts.map AND t.account_id = pocilga_ghosts.account_id)
       OR account_id NOT IN (
         SELECT account_id FROM pocilga_times WHERE map = ?1 ORDER BY best_ms ASC, account_id ASC LIMIT ?2
       )
     )`,
  ).bind(map, GHOST_TOP).run();
}

// Gravação inválida não apaga o tempo. Só entra se esta corrida superou o próprio melhor e ficou no top.
async function keepGhost(env, map, accountId, best, rawSec, ghost, improved) {
  if (!improved) return { ok: false, reason: 'recorde' };
  const place = await placeOf(env, map, best);
  if (place > GHOST_TOP) {
    await env.DB.prepare('DELETE FROM pocilga_ghosts WHERE map = ?1 AND account_id = ?2').bind(map, accountId).run();
    return { ok: false, reason: 'fora' };
  }
  if (typeof ghost !== 'string' || !ghost) {
    await env.DB.prepare('DELETE FROM pocilga_ghosts WHERE map = ?1 AND account_id = ?2').bind(map, accountId).run();
    return { ok: false, reason: 'sem gravação' };
  }
  const bytes = base64ToBytes(ghost);
  const verdict = await validateGhost(bytes, { map, seconds: rawSec });
  if (!verdict.ok) {
    console.log('pocilga ghost reject', map, verdict.reason, verdict.bytes || 0);
    await env.DB.prepare('DELETE FROM pocilga_ghosts WHERE map = ?1 AND account_id = ?2').bind(map, accountId).run();
    return { ok: false, reason: verdict.reason, bytes: verdict.bytes || 0 };
  }
  await env.DB.prepare(
    `INSERT INTO pocilga_ghosts (map, account_id, best_ms, ghost, bytes, updated_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6)
     ON CONFLICT(map, account_id) DO UPDATE SET
       best_ms = excluded.best_ms,
       ghost = excluded.ghost,
       bytes = excluded.bytes,
       updated_at = excluded.updated_at`,
  ).bind(map, accountId, best, ghost, verdict.bytes, now()).run();
  await pruneGhosts(env, map);
  return { ok: true, bytes: verdict.bytes, id: ghostIdOf(accountId, best) };
}

export async function pitGhost(env, map, id) {
  const parsed = parseGhostId(id);
  if (!parsed) return { map, id: null, nick: null, ghost: null, bytes: 0, error: 'id' };
  const row = await env.DB.prepare(
    `SELECT g.ghost AS ghost, g.bytes AS bytes, g.best_ms AS best_ms, a.nick AS nick
     FROM pocilga_ghosts g
     JOIN accounts a ON a.id = g.account_id
     JOIN pocilga_times t ON t.account_id = g.account_id AND t.map = g.map AND t.best_ms = g.best_ms
     WHERE g.map = ?1 AND g.account_id = ?2 AND g.best_ms = ?3`,
  ).bind(map, parsed.accountId, parsed.bestMs).first();
  if (!row) return { map, id, nick: null, best: null, clock: null, ghost: null, bytes: 0 };
  const best = sec(row.best_ms);
  return { map, id, nick: row.nick, best, clock: formatPit(best), ghost: row.ghost, bytes: row.bytes | 0 };
}

const SEED_ROWS = [
  ['AnaQuadro', 12],
  ['BetoQuadro', 14],
  ['CaioQuadro', 16],
  ['DudaQuadro', 18],
  ['LiaQuadro', 20],
  ['EvaQuadro', 21],
  ['GilQuadro', 22],
  ['IvoQuadro', 23],
  ['LeoQuadro', 24],
  ['NiaQuadro', 26],
];

// Só com ALLOW_TEST=1. Cria dez tempos de teste, um por jogador, com gravação válida na Pocilga.
export async function pitGhostSeed(env) {
  if (!env || env.ALLOW_TEST !== '1') return { status: 404, body: { error: 'não achei' } };
  const made = [];
  for (const [nick, finish] of SEED_ROWS) {
    let row = await env.DB.prepare('SELECT id FROM accounts WHERE nick = ?1').bind(nick).first();
    if (!row) {
      await env.DB.prepare(
        'INSERT INTO accounts (nick, nick_key, pass_hash, created_at) VALUES (?1, ?2, ?3, ?4)',
      ).bind(nick, nick.toLowerCase(), 'x', now()).run();
      row = await env.DB.prepare('SELECT id FROM accounts WHERE nick = ?1').bind(nick).first();
    }
    const id = row.id;
    await env.DB.prepare('DELETE FROM pocilga_ghosts WHERE map = ?1 AND account_id = ?2').bind('pocilga', id).run();
    await env.DB.prepare('DELETE FROM pocilga_times WHERE map = ?1 AND account_id = ?2').bind('pocilga', id).run();
    const events = pitScript({ finish });
    const run = PIT_MAPS.pocilga.rankedRun(events);
    const blob = bytesToBase64(await encodeGhost(scriptGhost('pocilga', run.raw, { weapon: 4 })));
    const saved = await pitSave(env, id, events, 'pocilga', blob);
    made.push({ nick, final: run.final, ghost: saved.body.ghost || null });
  }
  return { status: 200, body: { ok: true, map: 'pocilga', rows: made } };
}

// Devolve { status, body }. best_ms só troca quando o novo final é menor, no mapa certo.
export async function pitSave(env, accountId, events, map = 'pocilga', ghost = null) {
  const pack = PIT_MAPS[map] || PIT_MAPS.pocilga;
  const run = pack.rankedRun(events);
  if (!run.ranked) {
    console.log('pocilga reject', map, run.reason, 'raw', run.raw, 'final', run.final);
    return { status: 422, body: { ok: false, saved: false, run: publicRun(run, map) } };
  }
  const t = now();
  const best = ms(run.final), raw = ms(run.raw), pen = ms(run.penalty);
  const before = await ownBest(env, map, accountId);
  const improved = !before || best < before.best_ms;
  await env.DB.prepare(
    `INSERT INTO pocilga_times (account_id, map, best_ms, raw_ms, penalty_ms, civs, stars, runs, updated_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, 1, ?8)
     ON CONFLICT(account_id, map) DO UPDATE SET
       runs = runs + 1,
       updated_at = ?8,
       best_ms = CASE WHEN excluded.best_ms < pocilga_times.best_ms THEN excluded.best_ms ELSE pocilga_times.best_ms END,
       raw_ms = CASE WHEN excluded.best_ms < pocilga_times.best_ms THEN excluded.raw_ms ELSE pocilga_times.raw_ms END,
       penalty_ms = CASE WHEN excluded.best_ms < pocilga_times.best_ms THEN excluded.penalty_ms ELSE pocilga_times.penalty_ms END,
       civs = CASE WHEN excluded.best_ms < pocilga_times.best_ms THEN excluded.civs ELSE pocilga_times.civs END,
       stars = CASE WHEN excluded.best_ms < pocilga_times.best_ms THEN excluded.stars ELSE pocilga_times.stars END`,
  ).bind(accountId, map, best, raw, pen, run.civs, run.stars, t).run();
  const board = await pitRank(env, accountId, 10, map);
  const saved = !!(board.me && board.me.best <= run.final + 1e-6);
  const sent = typeof ghost === 'string' && ghost.length > 0;
  let ghostNote = null;
  try {
    if (improved) {
      const note = await keepGhost(env, map, accountId, best, run.raw, sent ? ghost : null, true);
      if (sent) ghostNote = note;
    } else if (sent) ghostNote = { ok: false, reason: 'recorde' };
    await pruneGhosts(env, map);
  } catch (e) {
    console.error('pocilga ghost', e && e.message);
    if (sent) ghostNote = { ok: false, reason: 'banco' };
  }
  return { status: 200, body: { ok: true, saved, run: publicRun(run, map), ...(ghostNote ? { ghost: ghostNote } : {}), ...board } };
}
