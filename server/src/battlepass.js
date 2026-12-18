// ============================================================
//  Passe de Batalha no Worker: XP e resgate são do servidor. O cliente só pede "resgatar nível N".
//  Custo D1: XP vai num lote separado junto da gravação da partida (1 UPSERT por conta);
//  /api/me lê 2 SELECTs pequenos; resgate = 1 lote atômico (INSERT da linha do nível + entrega condicionada ao tok).
//  Tudo em try/catch: se a migração 0019 não foi aplicada, o resto do jogo continua igual e o passe some da tela.
// ============================================================
import { SEASON, XP, MAX_LEVEL, XP_PER_LEVEL, REWARDS, rewardAt, rewardView, levelOf, seasonActive, claimedSet, matchXp, xpMultiplier, withXpBonus } from '../../shared/battlepass.js';
import { itemById } from '../../shared/closet.js';
import { spDay } from '../../shared/challenges.js';

const now = () => Math.floor(Date.now() / 1000);

// match = XP de partida/Pistoleiro; bonus = XP de desafio. Sem teto: tudo entra inteiro (já com o bônus do dia aplicado).
// xp_today/xp_day continuam gravados só como estatística do dia (coluna antiga do teto diário, sem migração).
function xpStmt(env, acct, match, bonus) {
  match = Math.max(0, match | 0); bonus = Math.max(0, bonus | 0);
  if (!match && !bonus) return null;
  return env.DB.prepare(
    `INSERT INTO battle_pass (account_id, season, xp, xp_day, xp_today, login_day, updated_at)
     VALUES (?1, ?2, ?3 + ?5, ?4, ?3, 0, ?6)
     ON CONFLICT(account_id, season) DO UPDATE SET
       xp = xp + ?3 + ?5,
       xp_today = (CASE WHEN xp_day = ?4 THEN xp_today ELSE 0 END) + ?3,
       xp_day = ?4,
       updated_at = ?6`
  ).bind(acct, SEASON.id, match, spDay(), bonus, now());
}

// gains: Map(acct → { capped, bonus }). Nunca lança: falha de XP não pode derrubar a gravação da partida.
export async function addPassXp(env, gains) {
  if (!env.DB || !gains || !gains.size || !seasonActive()) return;
  const st = [...gains].map(([a, g]) => xpStmt(env, a, g.capped, g.bonus)).filter(Boolean);
  if (!st.length) return;
  try { await env.DB.batch(st); } catch (e) { console.error('passe xp', e && e.message); }
}
// XP das gravações de partida (o mesmo lote que recordStats recebe) + desafios completos (chal.boxes = quantos fecharam agora).
// O bônus do dia (2× em DOUBLE_XP_DAYS) entra aqui, uma vez por fonte.
export function passGainsFromStats(items, chal, at = Date.now()) {
  const gains = new Map();
  const put = (a, capped, bonus) => { const g = gains.get(a) || { capped: 0, bonus: 0 }; g.capped += capped; g.bonus += bonus; gains.set(a, g); };
  for (const i of items || []) { const xp = matchXp(i); if (xp > 0) put(i.acct | 0, withXpBonus(xp, at), 0); }
  for (const [a, c] of chal || []) { const n = Math.max(0, Math.min(3, (c && c.boxes) | 0)); if (n) put(a | 0, 0, withXpBonus(n * XP.chal, at)); }
  return gains;
}
export const pitXp = (env, id, at = Date.now()) => addPassXp(env, new Map([[id, { capped: withXpBonus(XP.pit, at), bonus: 0 }]]));

// Primeira leitura da conta no dia de Brasília: +XP.login. true se deu agora.
export async function grantLoginXp(env, id, at = Date.now()) {
  if (!seasonActive()) return false;
  try {
    const r = await env.DB.prepare(
      `INSERT INTO battle_pass (account_id, season, xp, xp_day, xp_today, login_day, updated_at)
       VALUES (?1, ?2, ?3, 0, 0, ?4, ?5)
       ON CONFLICT(account_id, season) DO UPDATE SET xp = xp + ?3, login_day = ?4, updated_at = ?5
       WHERE login_day IS NOT ?4`
    ).bind(id, SEASON.id, withXpBonus(XP.login, at), spDay(), now()).run();
    return !!(r.meta && r.meta.changes);
  } catch (e) { console.error('passe login', e && e.message); return false; }
}

// Estado do passe para a tela. null = tabela ainda não existe (migração não aplicada).
export async function passState(env, id) {
  try {
    const [a, c] = await env.DB.batch([
      env.DB.prepare('SELECT xp, xp_day, xp_today FROM battle_pass WHERE account_id = ?1 AND season = ?2').bind(id, SEASON.id),
      env.DB.prepare('SELECT level FROM battle_pass_claims WHERE account_id = ?1 AND season = ?2').bind(id, SEASON.id),
    ]);
    const r = (a.results && a.results[0]) || { xp: 0, xp_day: 0, xp_today: 0 };
    const claimed = [...claimedSet((c.results || []).map((x) => x.level))].sort((x, y) => x - y);
    return { season: SEASON.id, xp: r.xp | 0, level: levelOf(r.xp), claimed, today: (r.xp_day | 0) === spDay() ? r.xp_today | 0 : 0, dayCap: 0, mult: xpMultiplier(), active: seasonActive() }; // dayCap 0 = sem teto (campo mantido por compatibilidade)
  } catch (e) { console.error('passe estado', e && e.message); return null; }
}

// Resgata um nível (level) ou tudo que já liberou (all). O lote é atômico: a linha do nível entra só se o XP alcança,
// e cada entrega só acontece se a linha que entrou é deste pedido (tok). Pedido repetido ou concorrente não paga duas vezes.
export async function claimPass(env, id, want) {
  const st = await passState(env, id);
  if (!st) return { status: 503, error: 'O Passe de Batalha ainda não está ligado' };
  const have = claimedSet(st.claimed), lvl = levelOf(st.xp);
  let levels;
  if (want === 'all') levels = REWARDS.filter((r) => r.level <= lvl && !have.has(r.level)).map((r) => r.level);
  else {
    const n = want | 0;
    if (!(n >= 1 && n <= MAX_LEVEL) || !rewardAt(n)) return { status: 400, error: 'Nível inválido' };
    if (have.has(n)) return { status: 409, error: 'Esse nível já foi resgatado' };
    if (n > lvl) return { status: 403, error: `Falta XP: chegue no nível ${n} para resgatar` };
    levels = [n];
  }
  if (!levels.length) return { status: 409, error: 'Nada novo para resgatar' };
  const tok = crypto.randomUUID(), t = now(), stmts = [];
  for (const n of levels) {
    const r = rewardAt(n);
    stmts.push(env.DB.prepare(
      `INSERT OR IGNORE INTO battle_pass_claims (account_id, season, level, tok, claimed_at)
       SELECT ?1, ?2, ?3, ?4, ?5 WHERE (SELECT xp FROM battle_pass WHERE account_id = ?1 AND season = ?2) >= ?6`
    ).bind(id, SEASON.id, n, tok, t, n * XP_PER_LEVEL));
    const mine = 'EXISTS (SELECT 1 FROM battle_pass_claims WHERE account_id = ?1 AND season = ?2 AND level = ?3 AND tok = ?4)';
    if (r.item && itemById(r.item)) stmts.push(env.DB.prepare(`INSERT OR IGNORE INTO inventory (account_id, item, acquired_at) SELECT ?1, ?5, ?6 WHERE ${mine}`).bind(id, SEASON.id, n, tok, r.item, t));
    if (r.coins > 0) stmts.push(env.DB.prepare(`UPDATE accounts SET coins = coins + ?5 WHERE id = ?1 AND ${mine}`).bind(id, SEASON.id, n, tok, r.coins | 0));
    if (r.boxes > 0) stmts.push(env.DB.prepare(`UPDATE accounts SET boxes = boxes + ?5 WHERE id = ?1 AND ${mine}`).bind(id, SEASON.id, n, tok, r.boxes | 0));
  }
  await env.DB.batch(stmts);
  const [got, acc] = await env.DB.batch([
    env.DB.prepare('SELECT level FROM battle_pass_claims WHERE account_id = ?1 AND season = ?2 AND tok = ?3').bind(id, SEASON.id, tok),
    env.DB.prepare('SELECT coins, boxes FROM accounts WHERE id = ?').bind(id),
  ]);
  const granted = (got.results || []).map((x) => x.level | 0).sort((a, b) => a - b);
  if (!granted.length) return { status: 409, error: 'Esse nível já foi resgatado' };
  const a = (acc.results && acc.results[0]) || {};
  return { status: 200, granted, rewards: granted.map((n) => rewardView(rewardAt(n))), items: granted.map((n) => rewardAt(n).item).filter(Boolean), coins: a.coins | 0, boxes: a.boxes | 0, pass: await passState(env, id) };
}
