// ============================================================
//  Contas do Docão Shooter (Cloudflare D1): cadastro, login, sessão, skin, ranking e estatísticas.
//  - Senha: PBKDF2-SHA256 (WebCrypto) com sal aleatório por conta. Nunca guarda texto puro.
//  - Sessão: token aleatório de 256 bits; no banco fica só o SHA-256 dele (vazou o banco, ninguém usa o token).
//  - Limite de tentativas no login/cadastro (tabela rate_limits). Erros genéricos, sem dizer o que falhou.
//  - Tudo é OPCIONAL: sem D1 configurado (env.DB) as rotas respondem 503 e o jogo segue como convidado.
// ============================================================
import { addPassXp, passGainsFromStats, pitXp, grantLoginXp, passState, claimPass, globalMissionPublic } from './battlepass.js';
import { unlockDevSkins } from './dev-skins.js';
import { cleanNick, nickKey, nickError, passError } from '../../shared/nick.js';
import { START_COINS } from '../../shared/closet.js';
import { SKINS, skinOk } from '../../skins.js';
import { ELO_START, ELO_MODES, ELO_MODE_IDS, eloSummary, computeCompEloDeltas, computeDmEloDeltas, computePairEloDeltas, eloEligible } from '../../shared/elo.js';
import { coinCreditStmt, chalUpdates, wallet, buyItem, equipSkin, equipKnife, equipSniper, equipGun, grantLoginBox, grantPromo, grantSarkaoGift, getPromoState, buyBox, openBox, spinWheel } from './shop.js';
import { publicPromo } from '../../shared/promo.js';
import { normalizeMap, pitGhost, pitGhostSeed, pitRank, pitSave } from './pocilga.js';
import { cleanEmail, emailError, maskEmail, RESET_CODE_LEN } from '../../shared/email.js';
import { sendResetEmail } from './email.js';

const ITERS = 100000; // teto do WebCrypto do Workers
const SESSION_TTL = 30 * 24 * 3600; // s
// 32 aparelhos/logins simultâneos. O teto antigo (8) derrubava o token de
// quem jogava em mais de um lugar, porque cada login novo abre sessão e o
// dropSession do cliente não apaga a linha no D1.
export const MAX_SESSIONS = 32;
const LOGIN_WINDOW = 60, LOGIN_MAX_PAIR = 5, LOGIN_MAX_IP = 30; // 5 erros por (IP+apelido) e 30 por IP a cada 1 min
const REG_WINDOW = 3600;
// "Esqueci minha senha": código de 6 dígitos (só o hash fica no D1), 15 min de validade, 5 tentativas, 3 pedidos/h por conta e 5/h por IP.
const RESET_TTL = 15 * 60, RESET_TRIES = 5, RESET_WINDOW = 3600, RESET_MAX_ACCT = 3, RESET_MAX_IP = 5, RESET_FAIL_IP = 20;
const FORGOT_OK = 'Se existir uma conta com e-mail cadastrado para esse dado, enviamos um código de 6 dígitos. Ele vale por 15 minutos.';
const RESET_BAD = 'Código inválido ou vencido. Peça um novo código.';
export const RANK_MODES = ['all', 'dm', 'dom', 'bomb', 'inv'];
const STAT_MODES = ['dm', 'dom', 'bomb', 'inv'];
const enc = new TextEncoder();
const now = () => Math.floor(Date.now() / 1000);
const b64 = (u8) => { let s = ''; for (const b of u8) s += String.fromCharCode(b); return btoa(s); };
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const b64url = (u8) => b64(u8).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const hex = (buf) => [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, '0')).join('');
export const sha256hex = async (s) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));

export async function pbkdf2(password, salt, iters = ITERS) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iters }, key, 256));
}
export async function hashPassword(password, iters = ITERS) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return `pbkdf2-sha256$${iters}$${b64(salt)}$${b64(await pbkdf2(password, salt, iters))}`;
}
const safeEq = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i]; return d === 0; };
export async function verifyPassword(password, stored) {
  const p = String(stored || '').split('$');
  if (p.length !== 4 || p[0] !== 'pbkdf2-sha256') return false;
  const iters = parseInt(p[1]); if (!(iters >= 1000 && iters <= ITERS)) return false;
  try { return safeEq(await pbkdf2(password, unb64(p[2]), iters), unb64(p[3])); } catch (e) { return false; }
}
let DUMMY = null; // hash falso: apelido inexistente gasta o mesmo tempo que um existente
const dummyHash = async () => DUMMY || (DUMMY = await hashPassword('docao-dummy-password'));

// ---------- limite de tentativas ----------
async function rlCount(env, key, windowSec) {
  const r = await env.DB.prepare('SELECT count, window_start FROM rate_limits WHERE key = ?').bind(key).first();
  return r && now() - r.window_start < windowSec ? r.count : 0;
}
async function rlHit(env, key, windowSec) {
  const t = now();
  await env.DB.prepare('INSERT INTO rate_limits (key, count, window_start) VALUES (?1, 1, ?2) ON CONFLICT(key) DO UPDATE SET count = CASE WHEN ?2 - window_start >= ?3 THEN 1 ELSE count + 1 END, window_start = CASE WHEN ?2 - window_start >= ?3 THEN ?2 ELSE window_start END')
    .bind(key, t, windowSec).run();
}
const rlClear = (env, key) => env.DB.prepare('DELETE FROM rate_limits WHERE key = ?').bind(key).run();
async function housekeeping(env) { // de vez em quando limpa o que venceu
  if (Math.random() > 0.05) return; const t = now();
  await env.DB.batch([env.DB.prepare('DELETE FROM sessions WHERE expires_at < ?').bind(t), env.DB.prepare('DELETE FROM rate_limits WHERE window_start < ?').bind(t - 7200)]);
  try { await env.DB.prepare('DELETE FROM password_resets WHERE expires_at < ?').bind(t - 86400).run(); } catch (e) { /* migração 0018 ainda não aplicada */ }
}

// e-mail da conta já mascarado (null = sem e-mail; undefined = coluna ainda não existe no D1, aí o cliente não mostra o aviso)
async function myEmail(env, id) {
  try { const r = await env.DB.prepare('SELECT email FROM accounts WHERE id = ?').bind(id).first(); return r && r.email ? maskEmail(r.email) : null; }
  catch (e) { return undefined; }
}
// ---------- esqueci minha senha ----------
const resetHash = (env, accountId, code) => sha256hex(`docao-reset:${accountId}:${code}:${env.RESET_PEPPER || ''}`);
function resetCode() { // 6 dígitos sem viés (descarta o resto que não fecha 1.000.000)
  const lim = 4294000000, u = new Uint32Array(1);
  do crypto.getRandomValues(u); while (u[0] >= lim);
  return String(u[0] % 1000000).padStart(RESET_CODE_LEN, '0');
}
// aceita apelido OU e-mail; devolve { id, nick, email } ou null
async function accountForReset(env, raw) {
  const s = String(raw || '').trim(); if (!s || s.length > 254) return null;
  if (s.includes('@')) {
    const e = cleanEmail(s); if (emailError(e)) return null;
    return env.DB.prepare('SELECT id, nick, email FROM accounts WHERE lower(email) = ?').bind(e).first();
  }
  const key = nickKey(s); if (!key) return null;
  return env.DB.prepare('SELECT id, nick, email FROM accounts WHERE nick_key = ?').bind(key).first();
}
const emailTaken = async (env, email, exceptId = 0) => !!(await env.DB.prepare('SELECT 1 AS x FROM accounts WHERE lower(email) = ? AND id != ?').bind(email, exceptId).first());

// ---------- sessão ----------
export const tokenFrom = (req) => { const m = /^Bearer ([A-Za-z0-9_-]{20,64})$/.exec(req.headers.get('Authorization') || ''); return m ? m[1] : ''; };
async function newSession(env, accountId) {
  const token = b64url(crypto.getRandomValues(new Uint8Array(32))), t = now();
  await env.DB.batch([
    env.DB.prepare('INSERT INTO sessions (token_hash, account_id, created_at, expires_at) VALUES (?, ?, ?, ?)').bind(await sha256hex(token), accountId, t, t + SESSION_TTL),
    env.DB.prepare('DELETE FROM sessions WHERE account_id = ?1 AND token_hash NOT IN (SELECT token_hash FROM (SELECT token_hash FROM sessions WHERE account_id = ?1 ORDER BY created_at DESC LIMIT ?2))').bind(accountId, MAX_SESSIONS),
    env.DB.prepare('UPDATE accounts SET last_login = ? WHERE id = ?').bind(t, accountId),
  ]);
  return token;
}
// token → { id, nick, skin } ou null (inexistente/vencido/inválido)
export async function accountFromToken(env, token) {
  if (!env.DB || typeof token !== 'string' || !/^[A-Za-z0-9_-]{20,64}$/.test(token)) return null;
  return env.DB.prepare('SELECT a.id, a.nick, a.skin, a.knife, a.sniper, a.guns FROM sessions s JOIN accounts a ON a.id = s.account_id WHERE s.token_hash = ? AND s.expires_at > ?').bind(await sha256hex(token), now()).first();
}
// Renova o prazo de 30 dias quando a conta é lida. Sem isso a sessão morre na data do login, mesmo quem joga todo dia.
async function touchSession(env, token) {
  try {
    const t = now();
    await env.DB.prepare('UPDATE sessions SET expires_at = ?1 WHERE token_hash = ?2 AND expires_at > ?3').bind(t + SESSION_TTL, await sha256hex(token), t).run();
  } catch (e) { console.error('sessão', e && e.message); }
}
// apelido pertence a uma conta? (convidados não podem usar)
export async function nickRegistered(env, raw) {
  if (!env.DB) return false; const k = nickKey(cleanNick(raw)); if (!k) return false;
  try { return !!(await env.DB.prepare('SELECT 1 AS x FROM accounts WHERE nick_key = ?').bind(k).first()); } catch (e) { return false; }
}
export async function saveSkin(env, accountId, skin) { // skin da lista ou visual personalizado (partes têm que estar na mochila); só grava se mudou
  if (!env.DB) return false; return equipSkin(env, accountId, skin);
}
// items: [{ acct, mode, k, d, w, m }] — soma no ranking
export async function recordStats(env, items) {
  if (!env.DB || !items || !items.length) return;
  const c = (n) => Math.max(0, Math.min(5000, n | 0));
  const st = items.filter((i) => i && STAT_MODES.includes(i.mode) && i.acct > 0).map((i) => env.DB.prepare('INSERT INTO stats (account_id, mode, kills, deaths, wins, matches) VALUES (?1, ?2, ?3, ?4, ?5, ?6) ON CONFLICT(account_id, mode) DO UPDATE SET kills = kills + ?3, deaths = deaths + ?4, wins = wins + ?5, matches = matches + ?6').bind(i.acct, i.mode, c(i.k), c(i.d), c(i.w), c(i.m)));
  const ok = items.filter((i) => i && i.acct > 0 && STAT_MODES.includes(i.mode));
  // desafios valem em QUALQUER sala online (Corrida Armada, X1...): antes só os 4 modos do ranking chegavam aqui e o resto sumia
  const chOk = items.filter((i) => i && i.acct > 0 && typeof i.mode === 'string' && i.mode !== 'treino');
  const ch = await chalUpdates(env, chOk).catch((e) => { console.error('desafios', e && e.message); return new Map(); }); // só lê se a sala contou algo
  const coins = new Map(); for (const i of ok) if (i.c > 0) coins.set(i.acct, (coins.get(i.acct) || 0) + i.c);
  const mapBoxes = new Map(); for (const i of items) if (i && i.acct > 0 && (i.b | 0) > 0) mapBoxes.set(i.acct, (mapBoxes.get(i.acct) || 0) + (i.b | 0));
  const cs = [...new Set([...coins.keys(), ...ch.keys(), ...mapBoxes.keys()])].map((a) => coinCreditStmt(env, a, coins.get(a) || 0, ch.get(a) || null, mapBoxes.get(a) || 0)).filter(Boolean);
  if (st.length || cs.length) await env.DB.batch([...st, ...cs]);
  await addPassXp(env, passGainsFromStats(chOk, ch)); // Passe de Batalha: lote à parte, falha não derruba o ranking
}

// ---------- HTTP ----------
const GENERIC = 'Apelido ou senha incorretos';
// Auth e loja cabem em 2 KB. O diário da Pocilga passa disso. 64 KB cobre o teto de 80 eventos e a gravação do fantasma.
export const JSON_MAX = 2048;
export const PIT_RUN_JSON_MAX = 64 * 1024;
async function readJson(req, max = JSON_MAX) {
  const cap = Number.isFinite(max) && max > 0 ? max : JSON_MAX;
  const len = parseInt(req.headers.get('Content-Length') || '0'); if (len > cap) return null;
  try { const t = await req.text(); if (t.length > cap) return null; const o = JSON.parse(t); return o && typeof o === 'object' && !Array.isArray(o) ? o : null; } catch (e) { return null; }
}
const publicAcc = (a) => ({ nick: a.nick, skin: a.skin && skinOk(a.skin) ? a.skin : null });
async function myStats(env, id) {
  const { results } = await env.DB.prepare('SELECT mode, kills, deaths, wins, matches FROM stats WHERE account_id = ?').bind(id).all();
  const out = { all: { kills: 0, deaths: 0, wins: 0, matches: 0 } };
  for (const r of results || []) { out[r.mode] = { kills: r.kills, deaths: r.deaths, wins: r.wins, matches: r.matches }; for (const k of ['kills', 'deaths', 'wins', 'matches']) out.all[k] += r[k]; }
  return out;
}
function blankElo(mode) {
  return { mode, ...eloSummary(ELO_START, 0), wins: 0, peak: ELO_START };
}
async function loadEloRows(env, ids, mode) {
  const uniq = [...new Set((ids || []).map((n) => n | 0).filter((n) => n > 0))];
  const map = new Map();
  if (!uniq.length) return map;
  const fill = (results) => { for (const r of results || []) map.set(r.account_id, { rating: r.rating | 0, games: r.games | 0, wins: r.wins | 0, peak: r.peak | 0 }); };
  const ph = uniq.map(() => '?').join(',');
  try {
    const { results } = await env.DB.prepare(`SELECT account_id, rating, games, wins, peak FROM mode_elo WHERE mode = ? AND account_id IN (${ph})`).bind(mode, ...uniq).all();
    fill(results);
  } catch (e) {
    if (mode === 'comp') {
      const { results } = await env.DB.prepare(`SELECT account_id, rating, games, wins, peak FROM comp_elo WHERE account_id IN (${ph})`).bind(...uniq).all();
      fill(results);
    }
  }
  for (const id of uniq) if (!map.has(id)) map.set(id, { rating: ELO_START, games: 0, wins: 0, peak: ELO_START });
  return map;
}
export async function myElo(env, id) {
  const modes = {};
  for (const m of ELO_MODES) modes[m.id] = blankElo(m.id);
  try {
    const { results } = await env.DB.prepare('SELECT mode, rating, games, wins, peak FROM mode_elo WHERE account_id = ?').bind(id).all();
    for (const r of results || []) {
      if (!modes[r.mode]) continue;
      modes[r.mode] = { mode: r.mode, ...eloSummary(r.rating | 0, r.games | 0), wins: r.wins | 0, peak: r.peak | 0 };
    }
  } catch (e) {
    try {
      const row = await env.DB.prepare('SELECT rating, games, wins, peak FROM comp_elo WHERE account_id = ?').bind(id).first();
      if (row) modes.comp = { mode: 'comp', ...eloSummary(row.rating | 0, row.games | 0), wins: row.wins | 0, peak: row.peak | 0 };
    } catch (e2) { /* migração ainda não aplicada */ }
  }
  return { modes, ...modes.comp };
}
// payload: { mode, eloOn, fillBots, hasBots, winTeam, players: [{ acct, team, score }] }
export async function recordCompElo(env, payload) {
  if (!env.DB || !payload) return null;
  const mode = ELO_MODE_IDS.includes(payload.mode) ? payload.mode : (!payload.mode ? 'comp' : '');
  if (mode === 'xadrez') return { skipped: 'par', deltas: [] };
  const humans = (payload.players || []).filter((p) => p && (p.acct | 0) > 0);
  const eloOn = mode === 'comp' || !!payload.eloOn;
  if (!mode || !eloEligible({ fillBots: !!payload.fillBots, hasBots: !!payload.hasBots, humans, mode, eloOn })) return { skipped: 'bots', deltas: [] };
  const dm = mode === 'dm';
  if (!dm && payload.winTeam !== 0 && payload.winTeam !== 1) return { skipped: 'draw', deltas: [] };
  const ratings = await loadEloRows(env, humans.map((p) => p.acct), mode);
  const input = humans.map((p) => {
    const r = ratings.get(p.acct | 0) || { rating: ELO_START, games: 0 };
    return { id: p.acct | 0, team: p.team | 0, score: p.score | 0, deaths: p.deaths | 0, win: !!p.win, rating: r.rating, games: r.games };
  });
  const deltas = dm ? computeDmEloDeltas(input) : computeCompEloDeltas(input, payload.winTeam);
  if (!deltas.length) return { skipped: 'empty', deltas: [] };
  const t = now();
  const stmts = deltas.map((d) => {
    const prev = ratings.get(d.id) || { rating: ELO_START, games: 0, wins: 0, peak: ELO_START };
    const games = (prev.games | 0) + 1;
    const wins = (prev.wins | 0) + (d.won ? 1 : 0);
    const peak = Math.max(prev.peak | 0, d.after);
    return env.DB.prepare(
      'INSERT INTO mode_elo (account_id, mode, rating, games, wins, peak, updated_at) VALUES (?1, ?7, ?2, ?3, ?4, ?5, ?6) ON CONFLICT(account_id, mode) DO UPDATE SET rating = ?2, games = ?3, wins = ?4, peak = ?5, updated_at = ?6',
    ).bind(d.id, d.after, games, wins, peak, t, mode);
  });
  await env.DB.batch(stmts);
  return { deltas, mode };
}

// Xadrez online. result: 'w' | 'b' | 'draw'. Sem conta dos dois lados, não grava.
export async function recordChessElo(env, whiteAcct, blackAcct, result) {
  if (!env.DB) return { skipped: 'db', deltas: [] };
  const white = whiteAcct | 0;
  const black = blackAcct | 0;
  if (white <= 0 || black <= 0 || white === black) return { skipped: 'guest', deltas: [] };
  if (result !== 'w' && result !== 'b' && result !== 'draw') return { skipped: 'result', deltas: [] };
  const ratings = await loadEloRows(env, [white, black], 'xadrez');
  const deltas = computePairEloDeltas(
    { id: white, rating: ratings.get(white).rating, games: ratings.get(white).games },
    { id: black, rating: ratings.get(black).rating, games: ratings.get(black).games },
    result,
  );
  if (!deltas.length) return { skipped: 'empty', deltas: [] };
  const t = now();
  const stmts = deltas.map((d) => {
    const prev = ratings.get(d.id);
    const games = (prev.games | 0) + 1;
    const wins = (prev.wins | 0) + (d.won ? 1 : 0);
    const peak = Math.max(prev.peak | 0, d.after);
    return env.DB.prepare(
      'INSERT INTO mode_elo (account_id, mode, rating, games, wins, peak, updated_at) VALUES (?1, ?7, ?2, ?3, ?4, ?5, ?6) ON CONFLICT(account_id, mode) DO UPDATE SET rating = ?2, games = ?3, wins = ?4, peak = ?5, updated_at = ?6',
    ).bind(d.id, d.after, games, wins, peak, t, 'xadrez');
  });
  await env.DB.batch(stmts);
  return { deltas };
}

// devolve Response ou null (rota não é de conta). json(obj, status, extraHeaders)
export async function handleAccountRoute(req, env, url, json, ctx) {
  const p = url.pathname, m = req.method;
  if (!(p.startsWith('/api/auth/') || p === '/api/me' || p === '/api/me/skin' || p === '/api/me/email' || p === '/api/me/knife' || p === '/api/me/sniper' || p === '/api/me/gun' || p === '/api/shop/buy' || p === '/api/lootbox/open' || p === '/api/lootbox/buy' || p === '/api/lootbox/wheel' || p === '/api/rank' || p === '/api/elo' || p === '/api/pocilga/rank' || p === '/api/pocilga/run' || p === '/api/pocilga/ghost' || p === '/api/pocilga/ghost-seed' || p === '/api/promo' || p === '/api/mission' || p === '/api/recap' || p === '/api/pass/claim')) return null;
  if (!env.DB) return json({ error: 'Contas indisponíveis no momento. Você pode jogar como convidado.' }, 503);
  const ip = req.headers.get('CF-Connecting-IP') || 'local';
  try {
    if (p === '/api/rank' && m === 'GET') {
      const mode = RANK_MODES.includes(url.searchParams.get('mode')) ? url.searchParams.get('mode') : 'all';
      const sort = url.searchParams.get('sort') === 'wins' ? 'wins' : 'kills';
      const limit = Math.max(1, Math.min(50, parseInt(url.searchParams.get('limit')) || 20));
      const where = mode === 'all' ? '' : 'WHERE s.mode = ?1';
      const order = sort === 'wins' ? 'wins DESC, kills DESC' : 'kills DESC, wins DESC';
      const q = `SELECT a.nick AS nick, SUM(s.kills) AS kills, SUM(s.deaths) AS deaths, SUM(s.wins) AS wins, SUM(s.matches) AS matches FROM stats s JOIN accounts a ON a.id = s.account_id ${where} GROUP BY s.account_id HAVING SUM(s.kills) + SUM(s.deaths) + SUM(s.wins) > 0 ORDER BY ${order}, deaths ASC, a.nick LIMIT ${limit}`;
      // custo: o ranking soma a tabela inteira; guarda a resposta 60 s no cache da borda da Cloudflare (leitura do D1 no máx. 1x por minuto por filtro)
      const ck = new Request(`https://rank.cache/${mode}/${sort}/${limit}`); let hit = null;
      try { hit = await caches.default.match(ck); } catch (e) { /* sem cache (dev local) */ }
      if (hit) return hit;
      const { results } = await (mode === 'all' ? env.DB.prepare(q) : env.DB.prepare(q).bind(mode)).all();
      const resp = json({ mode, sort, rows: results || [] }, 200, { 'Cache-Control': 'public, max-age=60' });
      try { await caches.default.put(ck, resp.clone()); } catch (e) { /* ok */ }
      return resp;
    }
    if (p === '/api/elo' && m === 'GET') {
      const limit = Math.max(1, Math.min(50, parseInt(url.searchParams.get('limit')) || 20));
      const mode = ELO_MODE_IDS.includes(url.searchParams.get('mode')) ? url.searchParams.get('mode') : 'comp';
      const ck = new Request(`https://elo.cache/${mode}/${limit}`); let hit = null;
      try { hit = await caches.default.match(ck); } catch (e) { /* sem cache (dev local) */ }
      if (hit) return hit;
      let results = [];
      try {
        results = (await env.DB.prepare(
          `SELECT a.nick AS nick, e.rating AS rating, e.games AS games, e.wins AS wins, e.peak AS peak
           FROM mode_elo e JOIN accounts a ON a.id = e.account_id
           WHERE e.mode = ?1 AND e.games > 0 ORDER BY e.rating DESC, e.wins DESC, a.nick ASC LIMIT ${limit}`,
        ).bind(mode).all()).results || [];
      } catch (e) {
        if (mode === 'comp') {
          results = (await env.DB.prepare(
            `SELECT a.nick AS nick, e.rating AS rating, e.games AS games, e.wins AS wins, e.peak AS peak
             FROM comp_elo e JOIN accounts a ON a.id = e.account_id
             WHERE e.games > 0 ORDER BY e.rating DESC, e.wins DESC, a.nick ASC LIMIT ${limit}`,
          ).all()).results || [];
        }
      }
      const rows = results.map((r) => ({ nick: r.nick, rating: r.rating | 0, games: r.games | 0, wins: r.wins | 0, peak: r.peak | 0, tier: eloSummary(r.rating).tier }));
      const resp = json({ mode, rows }, 200, { 'Cache-Control': 'public, max-age=60' });
      try { await caches.default.put(ck, resp.clone()); } catch (e) { /* ok */ }
      return resp;
    }
    if (p === '/api/pocilga/rank' && m === 'GET') {
      const limit = Math.max(1, Math.min(20, parseInt(url.searchParams.get('limit')) || 10));
      const map = normalizeMap(url.searchParams.has('map') ? url.searchParams.get('map') : undefined);
      if (!map) return json({ rows: [], me: null, error: 'mapa' }, 400);
      const a = await accountFromToken(env, tokenFrom(req));
      try { return json(await pitRank(env, a && a.id, limit, map)); }
      catch (e) { return json({ rows: [], me: null, map, error: 'ranking indisponível' }); }
    }
    if (p === '/api/pocilga/ghost-seed' && m === 'POST') {
      if (env.ALLOW_TEST !== '1') return json({ error: 'não achei' }, 404);
      try {
        const r = await pitGhostSeed(env);
        return json(r.body, r.status);
      } catch (e) { console.error('pocilga seed', e && e.message); return json({ error: 'não deu para semear' }, 500); }
    }
    if (p === '/api/pocilga/ghost' && m === 'GET') {
      const map = normalizeMap(url.searchParams.has('map') ? url.searchParams.get('map') : undefined);
      if (!map) return json({ error: 'Mapa inválido' }, 400);
      let id = url.searchParams.get('id');
      if (!id && url.searchParams.get('rank')) {
        const n = Math.max(1, Math.min(20, parseInt(url.searchParams.get('rank')) || 0));
        try {
          const board = await pitRank(env, null, n, map);
          const row = board.rows[n - 1];
          id = row && row.ghostId;
        } catch (e) { id = null; }
      }
      if (!id) return json({ map, ghost: null, bytes: 0, error: 'id' }, 400);
      try { return json(await pitGhost(env, map, id)); }
      catch (e) { console.error('pocilga ghost', e && e.message); return json({ map, nick: null, ghost: null, bytes: 0, error: 'fantasma indisponível' }); }
    }
    if (p === '/api/pocilga/run' && m === 'POST') {
      const a = await accountFromToken(env, tokenFrom(req));
      if (!a) return json({ error: 'Entre na conta para entrar no ranking' }, 401);
      if (await rlCount(env, 'pit:' + a.id, 60) >= 8) return json({ error: 'Calma. Espera um instante para mandar de novo.' }, 429);
      const b = await readJson(req, PIT_RUN_JSON_MAX);
      if (!b || !Array.isArray(b.events)) return json({ error: 'Pedido inválido' }, 400);
      const map = normalizeMap(b.map == null || b.map === '' ? undefined : b.map);
      if (!map) return json({ error: 'Mapa inválido' }, 400);
      await rlHit(env, 'pit:' + a.id, 60);
      const ghost = typeof b.ghost === 'string' ? b.ghost : null;
      try { const r = await pitSave(env, a.id, b.events, map, ghost); if (r.status === 200) await pitXp(env, a.id); return json(r.body, r.status); }
      catch (e) { console.error('pocilga', e && e.message); return json({ error: 'Não deu para guardar o tempo' }, 500); }
    }
    if (p === '/api/auth/register' && m === 'POST') {
      const b = await readJson(req); if (!b) return json({ error: 'Pedido inválido' }, 400);
      const regMax = parseInt(env.RATE_REG_MAX) || 8;
      if (await rlCount(env, 'rg:' + ip, REG_WINDOW) >= regMax) return json({ error: 'Muitos cadastros por aqui. Tente de novo mais tarde.' }, 429);
      const nick = cleanNick(b.nick), e1 = nickError(nick) || passError(b.password);
      if (e1) return json({ error: e1 }, 400);
      const email = typeof b.email === 'string' && b.email.trim() ? cleanEmail(b.email) : ''; // e-mail é opcional
      if (b.email != null && typeof b.email !== 'string') return json({ error: 'E-mail inválido' }, 400);
      if (email && emailError(email)) return json({ error: emailError(email) }, 400);
      const key = nickKey(nick);
      if (await env.DB.prepare('SELECT 1 AS x FROM accounts WHERE nick_key = ?').bind(key).first()) return json({ error: 'Esse apelido já tem dono' }, 409);
      if (email && await emailTaken(env, email)) return json({ error: 'Esse e-mail já está em outra conta' }, 409);
      await rlHit(env, 'rg:' + ip, REG_WINDOW);
      const hash = await hashPassword(b.password), t = now();
      let id;
      try {
        id = (await (email
          ? env.DB.prepare('INSERT INTO accounts (nick, nick_key, pass_hash, created_at, coins, email) VALUES (?, ?, ?, ?, ?, ?)').bind(nick, key, hash, t, START_COINS, email)
          : env.DB.prepare('INSERT INTO accounts (nick, nick_key, pass_hash, created_at, coins) VALUES (?, ?, ?, ?, ?)').bind(nick, key, hash, t, START_COINS)).run()).meta.last_row_id;
      }
      catch (e) { return json({ error: email && /email/i.test(String(e && e.message)) ? 'Esse e-mail já está em outra conta' : 'Esse apelido já tem dono' }, 409); } // corrida: UNIQUE barrou
      const token = await newSession(env, id);
      await housekeeping(env);
      return json({ token, account: { nick, skin: null, coins: START_COINS, email: email ? maskEmail(email) : null } }, 201);
    }
    if (p === '/api/auth/login' && m === 'POST') {
      const b = await readJson(req); if (!b || typeof b.nick !== 'string' || typeof b.password !== 'string' || b.password.length > 128 || b.nick.length > 64) return json({ error: GENERIC }, 401);
      const key = nickKey(b.nick), kPair = `lf:${ip}:${key}`, kIp = 'lf:ip:' + ip;
      if (await rlCount(env, kPair, LOGIN_WINDOW) >= LOGIN_MAX_PAIR || await rlCount(env, kIp, LOGIN_WINDOW) >= LOGIN_MAX_IP) return json({ error: 'Muitas tentativas. Espere 1 minuto e tente de novo.' }, 429);
      const acc = key ? await env.DB.prepare('SELECT id, nick, skin, pass_hash FROM accounts WHERE nick_key = ?').bind(key).first() : null;
      const ok = await verifyPassword(b.password, acc ? acc.pass_hash : await dummyHash());
      if (!acc || !ok) { await rlHit(env, kPair, LOGIN_WINDOW); await rlHit(env, kIp, LOGIN_WINDOW); return json({ error: GENERIC }, 401); }
      await rlClear(env, kPair);
      const token = await newSession(env, acc.id); await housekeeping(env);
      return json({ token, account: publicAcc(acc) });
    }
    if (p === '/api/auth/forgot' && m === 'POST') {
      const b = await readJson(req); if (!b || typeof b.id !== 'string' || !b.id.trim() || b.id.length > 254) return json({ error: 'Informe o apelido ou o e-mail' }, 400);
      const maxIp = parseInt(env.RESET_MAX_IP) || RESET_MAX_IP, maxAcct = parseInt(env.RESET_MAX_ACCT) || RESET_MAX_ACCT, kIp = 'pf:ip:' + ip;
      if (await rlCount(env, kIp, RESET_WINDOW) >= maxIp) return json({ error: 'Muitos pedidos por aqui. Tente de novo mais tarde.' }, 429);
      await rlHit(env, kIp, RESET_WINDOW);
      const acc = await accountForReset(env, b.id);
      // o limite por conta conta também apelido/e-mail que não existem, então a resposta nunca entrega se a conta existe
      const kAcc = 'pf:a:' + (acc ? acc.id : 'x:' + (await sha256hex(cleanEmail(b.id))).slice(0, 24));
      const limited = await rlCount(env, kAcc, RESET_WINDOW) >= maxAcct;
      await rlHit(env, kAcc, RESET_WINDOW);
      if (acc && acc.email && !limited) {
        const code = resetCode(), t = now(), hash = await resetHash(env, acc.id, code);
        await env.DB.batch([
          env.DB.prepare('UPDATE password_resets SET used_at = ?1 WHERE account_id = ?2 AND used_at IS NULL').bind(t, acc.id), // o código novo invalida o anterior
          env.DB.prepare('INSERT INTO password_resets (account_id, code_hash, created_at, expires_at) VALUES (?, ?, ?, ?)').bind(acc.id, hash, t, t + RESET_TTL),
        ]);
        // espera o Resend responder aqui: com waitUntil o pedido era gravado no D1 e a resposta saía, mas o envio podia morrer no fundo
        const sent = await sendResetEmail(env, { to: acc.email, nick: acc.nick, code });
        if (!sent) console.error('email: pedido de código não saiu');
      }
      await housekeeping(env);
      return json({ ok: true, message: FORGOT_OK });
    }
    if (p === '/api/auth/reset' && m === 'POST') {
      const b = await readJson(req);
      if (!b || typeof b.id !== 'string' || typeof b.code !== 'string' || typeof b.password !== 'string' || b.id.length > 254) return json({ error: RESET_BAD }, 400);
      const code = b.code.replace(/\s+/g, ''), kIp = 'pr:ip:' + ip;
      if (!new RegExp(`^\\d{${RESET_CODE_LEN}}$`).test(code)) return json({ error: RESET_BAD }, 400);
      if (await rlCount(env, kIp, RESET_WINDOW) >= RESET_FAIL_IP) return json({ error: 'Muitas tentativas. Tente de novo mais tarde.' }, 429);
      const pe = passError(b.password); if (pe) return json({ error: pe }, 400); // não gasta tentativa do código
      const bad = async () => { await rlHit(env, kIp, RESET_WINDOW); return json({ error: RESET_BAD }, 400); };
      const acc = await accountForReset(env, b.id); if (!acc) return bad();
      const t = now();
      const row = await env.DB.prepare('SELECT id, code_hash FROM password_resets WHERE account_id = ?1 AND used_at IS NULL AND expires_at > ?2 AND attempts < ?3 ORDER BY id DESC LIMIT 1').bind(acc.id, t, RESET_TRIES).first();
      if (!row) return bad();
      // gasta a tentativa ANTES de conferir: pedidos em paralelo não passam de 5 palpites
      const burn = await env.DB.prepare('UPDATE password_resets SET attempts = attempts + 1 WHERE id = ?1 AND used_at IS NULL AND attempts < ?2').bind(row.id, RESET_TRIES).run();
      if (!burn.meta || burn.meta.changes !== 1) return bad();
      if (!safeEq(enc.encode(row.code_hash), enc.encode(await resetHash(env, acc.id, code)))) return bad();
      const use = await env.DB.prepare('UPDATE password_resets SET used_at = ?1 WHERE id = ?2 AND used_at IS NULL').bind(t, row.id).run();
      if (!use.meta || use.meta.changes !== 1) return bad();
      const hash = await hashPassword(b.password);
      await env.DB.batch([
        env.DB.prepare('UPDATE accounts SET pass_hash = ?1 WHERE id = ?2').bind(hash, acc.id),
        env.DB.prepare('DELETE FROM sessions WHERE account_id = ?1').bind(acc.id), // senha nova: todos os aparelhos precisam entrar de novo
        env.DB.prepare('UPDATE password_resets SET used_at = ?1 WHERE account_id = ?2 AND used_at IS NULL').bind(t, acc.id),
      ]);
      return json({ ok: true, nick: acc.nick });
    }
    if (p === '/api/mission' && m === 'GET') { // Missão Global: contador público para o menu (sem login, não entrega nada)
      return json({ ok: true, mission: await globalMissionPublic(env) });
    }
    if (p === '/api/promo' && m === 'GET') {
      const promo = publicPromo(await getPromoState(env));
      return json({ ok: true, promo });
    }
    // Recap (stories): liga/desliga pela tabela site_flags, linha 'recap'. Sem tabela ou erro: desligado.
    if (p === '/api/recap' && m === 'GET') {
      let enabled = false;
      try {
        const row = await env.DB.prepare("SELECT enabled FROM site_flags WHERE flag = 'recap'").first();
        enabled = !!row && (row.enabled | 0) === 1;
      } catch (e) { enabled = false; }
      return json({ ok: true, enabled });
    }
    const tok = tokenFrom(req);
    if (p === '/api/auth/logout' && m === 'POST') {
      if (tok) await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256hex(tok)).run();
      return json({ ok: true });
    }
    if (p === '/api/me' && m === 'GET') {
      const a = await accountFromToken(env, tok); if (!a) return json({ error: 'Sessão inválida' }, 401);
      await touchSession(env, tok);
      await unlockDevSkins(env, a.id, url);
      const boxGrant = await grantLoginBox(env, a.id);
      const promoGrant = await grantPromo(env, a.id);
      const apologyGrant = await grantSarkaoGift(env, a.id);
      const promo = promoGrant.promo || publicPromo(await getPromoState(env));
      const passLogin = await grantLoginXp(env, a.id);
      const pass = await passState(env, a.id);
      const w = await wallet(env, a.id);
      return json({ pass, passLogin, account: { ...publicAcc(a), email: await myEmail(env, a.id), custom: w.custom, coins: w.coins, knife: w.knife, sniper: w.sniper, guns: w.guns, boxes: w.boxes, boxBought: w.boxBought }, stats: await myStats(env, a.id), elo: await myElo(env, a.id), items: w.items, earn: { today: w.earnToday, cap: w.dayCap }, chal: w.chal, boxGrant, promoGrant, apologyGrant, promo });
    }
    if (p === '/api/me/email' && m === 'PUT') {
      const a = await accountFromToken(env, tok); if (!a) return json({ error: 'Sessão inválida' }, 401);
      const b = await readJson(req); if (!b || typeof b.password !== 'string' || typeof b.email !== 'string' || b.password.length > 128) return json({ error: 'Pedido inválido' }, 400);
      const email = cleanEmail(b.email), kPw = 'pe:' + a.id; // e-mail vazio = remover
      if (email && emailError(email)) return json({ error: emailError(email) }, 400);
      if (await rlCount(env, kPw, LOGIN_WINDOW) >= LOGIN_MAX_PAIR) return json({ error: 'Muitas tentativas. Espere 1 minuto e tente de novo.' }, 429);
      const row = await env.DB.prepare('SELECT pass_hash FROM accounts WHERE id = ?').bind(a.id).first();
      if (!row || !(await verifyPassword(b.password, row.pass_hash))) { await rlHit(env, kPw, LOGIN_WINDOW); return json({ error: 'Senha atual incorreta' }, 403); }
      await rlClear(env, kPw);
      if (email && await emailTaken(env, email, a.id)) return json({ error: 'Esse e-mail já está em outra conta' }, 409);
      try {
        await env.DB.batch([
          env.DB.prepare('UPDATE accounts SET email = ?1 WHERE id = ?2').bind(email || null, a.id),
          env.DB.prepare('UPDATE password_resets SET used_at = ?1 WHERE account_id = ?2 AND used_at IS NULL').bind(now(), a.id), // código mandado ao e-mail antigo deixa de valer
        ]);
      } catch (e) { return json({ error: 'Esse e-mail já está em outra conta' }, 409); }
      return json({ ok: true, email: email ? maskEmail(email) : null });
    }
    if (p === '/api/me/skin' && m === 'PUT') {
      const a = await accountFromToken(env, tok); if (!a) return json({ error: 'Sessão inválida' }, 401);
      const b = await readJson(req); if (!b || typeof b.skin !== 'string' || !(await saveSkin(env, a.id, b.skin))) return json({ error: 'Skin inválida ou com partes que você ainda não comprou' }, 400);
      return json({ ok: true, skin: b.skin });
    }
    if (p === '/api/me/knife' && m === 'PUT') {
      const a = await accountFromToken(env, tok); if (!a) return json({ error: 'Sessão inválida' }, 401);
      const b = await readJson(req); if (!b || typeof b.knife !== 'string' || !(await equipKnife(env, a.id, b.knife))) return json({ error: 'Essa faca não está na sua mochila' }, 400);
      return json({ ok: true, knife: b.knife || null });
    }
    if (p === '/api/me/sniper' && m === 'PUT') {
      const a = await accountFromToken(env, tok); if (!a) return json({ error: 'Sessão inválida' }, 401);
      const b = await readJson(req); if (!b || typeof b.sniper !== 'string' || !(await equipSniper(env, a.id, b.sniper))) return json({ error: 'Essa skin não está na sua mochila' }, 400);
      return json({ ok: true, sniper: b.sniper || null });
    }
    if (p === '/api/me/gun' && m === 'PUT') {
      const a = await accountFromToken(env, tok); if (!a) return json({ error: 'Sessão inválida' }, 401);
      const b = await readJson(req); if (!b || typeof b.key !== 'string' || typeof b.item !== 'string') return json({ error: 'Pedido inválido' }, 400);
      const guns = await equipGun(env, a.id, b.key, b.item);
      if (!guns) return json({ error: 'Essa skin não está na sua mochila' }, 400);
      return json({ ok: true, guns });
    }
    if (p === '/api/lootbox/buy' && m === 'POST') {
      const a = await accountFromToken(env, tok); if (!a) return json({ error: 'Sessão inválida' }, 401);
      const r = await buyBox(env, a.id);
      return r.status === 200 ? json({ ok: true, coins: r.coins, boxes: r.boxes, boxBought: true }) : json({ error: r.error }, r.status);
    }
    if (p === '/api/lootbox/open' && m === 'POST') {
      const a = await accountFromToken(env, tok); if (!a) return json({ error: 'Sessão inválida' }, 401);
      let ob = {}; try { ob = (await readJson(req)) || {}; } catch (e) { ob = {}; }
      const r = await openBox(env, a.id, typeof ob.collection === 'string' ? ob.collection : undefined);
      return r.status === 200 ? json({ ok: true, dupe: r.dupe, item: r.item, coins: r.coins, gain: r.gain, boxes: r.boxes }) : json({ error: r.error }, r.status);
    }
    if (p === '/api/lootbox/wheel' && m === 'POST') {
      const a = await accountFromToken(env, tok); if (!a) return json({ error: 'Sessão inválida' }, 401);
      const b = await readJson(req); if (!b || !Array.isArray(b.items)) return json({ error: 'Pedido inválido' }, 400);
      const r = await spinWheel(env, a.id, b.items, b.collection);
      return r.status === 200 ? json({ ok: true, dupe: r.dupe, item: r.item, coins: r.coins, gain: r.gain, spent: r.spent, knife: r.knife, sniper: r.sniper, guns: r.guns }) : json({ error: r.error }, r.status);
    }
    if (p === '/api/pass/claim' && m === 'POST') {
      const a = await accountFromToken(env, tok); if (!a) return json({ error: 'Sessão inválida' }, 401);
      const b = await readJson(req); if (!b) return json({ error: 'Pedido inválido' }, 400);
      const r = await claimPass(env, a.id, b.all ? 'all' : b.level); // o servidor confere XP, nível e se já resgatou
      return r.status === 200 ? json({ ok: true, granted: r.granted, rewards: r.rewards, items: r.items, coins: r.coins, boxes: r.boxes, pass: r.pass }) : json({ error: r.error }, r.status);
    }
    if (p === '/api/shop/buy' && m === 'POST') {
      const a = await accountFromToken(env, tok); if (!a) return json({ error: 'Sessão inválida' }, 401);
      const b = await readJson(req); if (!b) return json({ error: 'Pedido inválido' }, 400);
      const r = await buyItem(env, a.id, b.item); // saldo e preço são do servidor; o cliente só diz QUAL item
      return r.status === 200 ? json({ ok: true, item: r.item, coins: r.coins }) : json({ error: r.error }, r.status);
    }
    return json({ error: 'Não encontrado' }, 404);
  } catch (e) {
    console.error('conta', e && e.message);
    return json({ error: 'Algo deu errado. Tente de novo.' }, 500);
  }
}
