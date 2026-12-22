// Datas, regras de XP e o texto do anúncio do primeiro Passe de Batalha.
import { SEASON, SEASON_ENDS_LABEL, SEASON_NEWS, MAX_LEVEL, XP_PER_LEVEL, MAX_XP, XP, REWARDS, rewardAt, rewardView, levelOf, claimedSet, claimable, seasonActive, seasonLeftDays, matchXp } from './shared/battlepass.js';
import { itemById, isPassItem, isFreeItem, itemPrice, isLookCode, parseLook, encodeLook, ITEMS } from './shared/closet.js';
import { readFileSync } from 'fs';

const ok = (c, m) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + m); if (!c) fails.push(m); };
const fails = [];

ok(SEASON.endsAt === '2027-01-05T23:59:59.999-03:00', 'a temporada termina em 05/01/2027 à meia-noite de Brasília');
ok(SEASON_ENDS_LABEL === '05/01/2027', 'o rótulo da UI é 05/01/2027');
ok(SEASON.startsAt === '2026-12-04T00:00:00.000-03:00', 'começa em 04/12/2026 no fuso de Brasília');
ok(seasonActive(Date.parse('2026-12-04T00:00:00.000-03:00')), 'abre no primeiro instante da janela');
ok(seasonActive(Date.parse('2027-01-05T23:59:59.999-03:00')), 'ainda vale no último instante');
ok(!seasonActive(Date.parse('2027-01-06T00:00:00.000-03:00')), 'fecha depois de 05/01/2027');
ok(seasonLeftDays(Date.parse('2026-12-04T00:00:00.000-03:00')) === 33, 'no começo faltam 33 dias (ceil de 32d 23h59)');
ok(seasonLeftDays(Date.parse('2027-01-05T12:00:00.000-03:00')) === 1, 'no último dia ainda mostra 1 dia');

const days = 32, need = MAX_XP;
const dedicated = 1100 + XP.login + 3 * XP.chal; // ~1 h: ~1100 partida + login + 3 desafios
const modestHour = 1100 + XP.login + 3 * XP.chal;
ok(MAX_LEVEL === 45 && XP_PER_LEVEL === 1000 && need === 45000, '45 níveis de 1.000 XP');
ok(dedicated * days >= need, 'sem teto diário: quem joga ~1 h por dia fecha o passe dentro da temporada');
ok(modestHour * days >= need, 'quem joga ~1 h por dia (partida + login + desafios) fecha folgado');
ok(matchXp({ acct: 1, mode: 'treino', k: 20, m: 1, w: 1 }) === 0, 'Treino não rende XP');

const txt = SEASON_NEWS.body + SEASON_NEWS.title + SEASON_NEWS.kicker;
ok(/primeiro passe da história/i.test(SEASON_NEWS.title), 'o título diz que é o primeiro passe da história');
ok(/45 níveis/.test(SEASON_NEWS.body) && /Passe Marvel/.test(SEASON_NEWS.body) && /Reverência 谢谢/.test(SEASON_NEWS.body) && /05\/01\/2027/.test(SEASON_NEWS.body), 'o anúncio cita 45 níveis, o Passe Marvel, a Reverência 谢谢 e a data');
ok(/skins chinesas/.test(SEASON_NEWS.body), 'o anúncio cita as skins chinesas');
ok(!/c[oó]digo secret/i.test(txt) && !/secret code/i.test(txt), 'o anúncio não fala de código secreto');

// ---- níveis 31–45: Passe Marvel ----
const MARVEL = ['Hulk', 'Homem de Ferro', 'Capitão América', 'Ciclope', 'Mística', 'Senhor Fantástico', 'Thanos', 'Doutor Destino', 'Loki', 'Feiticeira Escarlate', 'Galactus', 'Wolverine', 'Deadpool', 'Homem-Aranha', 'Venom'];
ok(REWARDS.length === 45 && REWARDS.every((r, i) => r.level === i + 1), 'a trilha tem 45 níveis seguidos (índice = nível − 1)');
ok(rewardAt(30).item === 'd9' && itemById('d9').dance === 'reverencia', 'a Reverência 谢谢 continua no nível 30');
MARVEL.forEach((nome, i) => {
  const lv = 31 + i, r = rewardAt(lv), it = r && itemById(r.item);
  ok(it && it.id === 'c' + lv && it.name.startsWith(nome) && it.costume && it.pass === 's1', `nível ${lv}: ${nome} (c${lv}) é fantasia do passe`);
  ok(it && isPassItem(it.id) && !isFreeItem(it.id) && itemPrice(it.id) === 0 && rewardView(r).kind === 'Skin do Docão', `c${lv} só sai do passe (não é grátis nem vende no Brechó)`);
  ok(isLookCode(encodeLook({ shirt: 0, pants: 12, items: { c: it.id } })) && parseLook('x1.0.c.' + it.id).items.c === it.id, `c${lv} vira código de visual válido`);
});
ok(new Set(ITEMS.map((i) => i.id)).size === ITEMS.length, 'nenhum id de item repetido (c31–c45 não colidem com nada)');
ok(MAX_XP === 45000 && levelOf(30000) === 30 && levelOf(31000) === 31 && levelOf(44999) === 44 && levelOf(45000) === 45 && levelOf(99999) === 45, 'quem já tinha 30.000 XP segue subindo até o 45, e o nível trava em 45');
ok(claimable(30000, claimedSet([...Array(30).keys()].map((n) => n + 1))).length === 0 && claimable(31000, claimedSet([...Array(30).keys()].map((n) => n + 1))).join() === '31', 'quem fechou o nível 30 libera o 31 ao ganhar 1.000 XP');
ok(claimedSet([30, 31, 45, 46, 0]).size === 3, 'resgate aceita até o nível 45 e ignora fora da trilha');

const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
ok(html.includes('id="passNewsModal"') && html.includes('id="passNewsOk"'), 'o menu tem o popup de primeira abertura');
ok(html.includes('05/01/2027'), 'a data aparece no HTML do passe');


// ---- sem teto de XP + bônus de XP dobrado de 18/12 a 23/12/2026 (Brasília) ----
import { DOUBLE_XP_DAYS, QUAD_XP_DAYS, xpMultiplier, spDateStr, withXpBonus } from './shared/battlepass.js';
import { addPassXp, passGainsFromStats, pitXp, grantLoginXp, passState } from './server/src/battlepass.js';
import { spDay } from './shared/challenges.js';
import { mock } from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { readdirSync } from 'node:fs';

ok(!('dayCap' in XP) && !('matchCap' in XP), 'as regras não têm mais teto diário (2.000) nem por partida (300)');
const big = matchXp({ acct: 1, mode: 'dm', k: 60, m: 1, w: 1 });
ok(big === 60 * 6 + 60 + 60 && big > 300, 'partida com 60 abates + fim + vitória rende ' + big + ' XP base (acima do antigo teto de 300)');
const inv = matchXp({ acct: 1, mode: 'inv', k: 40, m: 1, w: 1, c: 80 });
ok(inv === 240 + 60 + 60 + 160, 'Invasão grande rende ' + inv + ' XP base, sem corte em 300');

const t = (s) => Date.parse(s);
ok(JSON.stringify(DOUBLE_XP_DAYS) === JSON.stringify(['2026-12-18', '2026-12-19', '2026-12-20', '2026-12-21', '2026-12-22']), 'a lista de dias com XP dobrado vai de 18/12 a 22/12/2026');
ok(JSON.stringify(QUAD_XP_DAYS) === JSON.stringify(['2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31']), 'Natal na Pocilga: XP 4× de 23/12 a 31/12/2026 (9 dias)');
ok(spDateStr(t('2026-12-19T02:59:59Z')) === '2026-12-18' && spDateStr(t('2026-12-19T03:00:00Z')) === '2026-12-19', 'o dia do bônus vira à 0h de Brasília (03:00 UTC)');
ok(xpMultiplier(t('2026-12-18T03:00:00Z')) === 2 && xpMultiplier(t('2026-12-18T15:00:00Z')) === 2 && xpMultiplier(t('2026-12-19T02:59:59Z')) === 2, '2× durante todo o dia 18/12/2026 em Brasília');
ok(['19', '20', '21', '22'].every((d) => xpMultiplier(t('2026-12-' + d + 'T03:00:00Z')) === 2 && xpMultiplier(t('2026-12-' + d + 'T15:00:00Z')) === 2), '2× em todos os dias de 19/12 a 22/12/2026 em Brasília');
ok(xpMultiplier(t('2026-12-23T02:59:59Z')) === 2 && xpMultiplier(t('2026-12-23T03:00:00Z')) === 4, 'às 23:59:59 de 22/12 BRT ainda é 2× e à 0h de 23/12 BRT vira 4×');
ok(['23', '24', '25', '26', '27', '28', '29', '30', '31'].every((d) => xpMultiplier(t('2026-12-' + d + 'T03:00:00Z')) === 4 && xpMultiplier(t('2026-12-' + d + 'T15:00:00Z')) === 4), '4× em todos os dias de 23/12 a 31/12/2026 em Brasília');
ok(xpMultiplier(t('2027-01-01T02:59:59Z')) === 4, 'às 23:59:59 de 31/12 BRT ainda vale 4×');
ok(xpMultiplier(t('2027-01-01T03:00:00Z')) === 1 && xpMultiplier(t('2027-01-02T15:00:00Z')) === 1, 'volta para 1× à 0h de 01/01/2027 em Brasília');
ok(xpMultiplier(t('2026-12-17T15:00:00Z')) === 1 && xpMultiplier('2026-12-18') === 2 && xpMultiplier('2026-12-22') === 2 && xpMultiplier('2026-12-23') === 4 && xpMultiplier('2026-12-31') === 4 && xpMultiplier('2027-01-01') === 1, '17/12 é 1×, 22/12 é 2×, 23/12 e 31/12 são 4× e 01/01/2027 é 1×; aceita a data AAAA-MM-DD direto');
ok(withXpBonus(150, t('2026-12-18T15:00:00Z')) === 300 && withXpBonus(150, t('2026-12-22T15:00:00Z')) === 300 && withXpBonus(100, '2026-12-23') === 400 && withXpBonus(150, t('2026-12-31T15:00:00Z')) === 600 && withXpBonus(150, t('2027-01-01T15:00:00Z')) === 150, 'withXpBonus dobra nos dias do bônus e mantém nos outros');

// banco D1 simulado (SQLite em memória com todas as migrações)
const db = new DatabaseSync(':memory:');
for (const f of readdirSync(new URL('./server/migrations/', import.meta.url)).filter((f) => f.endsWith('.sql')).sort()) db.exec(readFileSync(new URL('./server/migrations/' + f, import.meta.url), 'utf8'));
const bound = (sql, args) => { if (!args.length) return []; if (/\?\d/.test(sql)) { const o = {}; args.forEach((v, i) => { o[i + 1] = v; }); return [o]; } return args; };
const wrap = (sql, args = []) => ({ sql, args, bind(...a) { return wrap(sql, a); },
  async all() { return { results: db.prepare(sql).all(...bound(sql, args)) }; }, async first() { return db.prepare(sql).get(...bound(sql, args)) || null; },
  async run() { const r = db.prepare(sql).run(...bound(sql, args)); return { meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } }; } });
const env = { DB: { prepare: (sql) => wrap(sql), async batch(list) { db.exec('BEGIN'); try { const out = []; for (const s of list) { const st = db.prepare(s.sql); out.push(/^\s*SELECT/i.test(s.sql) ? { results: st.all(...bound(s.sql, s.args)) } : { meta: { changes: Number(st.run(...bound(s.sql, s.args)).changes) } }); } db.exec('COMMIT'); return out; } catch (e) { db.exec('ROLLBACK'); throw e; } } } };
let nextId = 1;
const newAcct = () => { const id = nextId++; db.prepare('INSERT INTO accounts (id, nick, nick_key, pass_hash, created_at) VALUES (?, ?, ?, ?, ?)').run(id, 'P' + id, 'p' + id, 'x', 1); return id; };
const xpOf = (id) => { const r = db.prepare('SELECT xp, xp_today FROM battle_pass WHERE account_id = ?').get(id); return r ? { xp: r.xp | 0, today: r.xp_today | 0 } : { xp: 0, today: 0 }; };
const setClock = (iso) => { try { mock.timers.reset(); } catch {} mock.timers.enable({ apis: ['Date'], now: t(iso) }); };

// 18/12/2026 12:00 BRT: 2×
setClock('2026-12-18T15:00:00Z');
{
  const A = newAcct();
  ok(await grantLoginXp(env, A) && xpOf(A).xp === 200, 'login diário em 18/12: 100 vira 200 (2×)');
  ok(!(await grantLoginXp(env, A)) && xpOf(A).xp === 200, 'login diário não paga duas vezes no mesmo dia');
  const before = xpOf(A).xp;
  await addPassXp(env, passGainsFromStats([{ acct: A, mode: 'dm', k: 60, m: 1, w: 1 }], new Map()));
  ok(xpOf(A).xp - before === 960, 'partida de 480 XP base em 18/12 credita 960 (2×, acima do antigo teto de 300 por partida)');
  const b2 = xpOf(A).xp;
  await addPassXp(env, passGainsFromStats([{ acct: A, mode: 'inv', k: 40, m: 1, w: 1, c: 80 }], new Map()));
  ok(xpOf(A).xp - b2 === 1040, 'Invasão de 520 XP base em 18/12 credita 1.040 (2×)');
  const b3 = xpOf(A).xp;
  await addPassXp(env, passGainsFromStats([], new Map([[A, { boxes: 3 }]])));
  ok(xpOf(A).xp - b3 === 900, '3 desafios do dia em 18/12: 450 vira 900 (2×)');
  const b4 = xpOf(A).xp;
  await pitXp(env, A);
  ok(xpOf(A).xp - b4 === 80, 'Pistoleiro em 18/12: 40 vira 80 (2×)');
  // passa de 2.000 no dia sem corte
  for (let n = 0; n < 3; n++) await addPassXp(env, passGainsFromStats([{ acct: A, mode: 'dm', k: 60, m: 1, w: 1 }], new Map()));
  const st = await passState(env, A);
  ok(xpOf(A).xp === 200 + 960 + 1040 + 900 + 80 + 3 * 960 && xpOf(A).xp > 2000, 'mais de 2.000 XP no mesmo dia entram inteiros (total ' + xpOf(A).xp + ')');
  ok(st.xp === xpOf(A).xp && st.mult === 2 && st.dayCap === 0, 'o painel do Passe mostra o mesmo XP do banco, mult 2 e sem teto (dayCap 0)');
  ok(xpOf(A).today === xpOf(A).xp - 200 - 900 && xpOf(A).today > 2000, 'xp_today segue gravado como estatística do dia (só partida/Pistoleiro, como antes), sem bloquear nada');
  // conta que já estava no teto antigo hoje: continua ganhando
  const B = newAcct();
  db.prepare('INSERT INTO battle_pass (account_id, season, xp, xp_day, xp_today, login_day, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)').run(B, SEASON.id, 5000, spDay(), 2000, spDay(), 1);
  await addPassXp(env, passGainsFromStats([{ acct: B, mode: 'dm', k: 10, m: 1, w: 0 }], new Map()));
  ok(xpOf(B).xp === 5000 + 2 * (60 + 60), 'conta que já tinha batido 2.000 hoje volta a ganhar XP (' + xpOf(B).xp + ')');
}
// 18/12/2026 23:59:59 BRT ainda é 2×; os dias seguintes até 22/12 também são 2×
setClock('2026-12-19T02:59:59Z');
{
  const A = newAcct(); await grantLoginXp(env, A); await pitXp(env, A);
  ok(xpOf(A).xp === 280, 'às 23:59:59 de 18/12 BRT ainda vale 2× (login 200 + Pistoleiro 80)');
}
for (const d of ['19', '20', '21', '22']) {
  setClock('2026-12-' + d + 'T15:00:00Z');
  const A = newAcct();
  await grantLoginXp(env, A); const l = xpOf(A).xp;
  await addPassXp(env, passGainsFromStats([{ acct: A, mode: 'dm', k: 60, m: 1, w: 1 }, { acct: A, mode: 'inv', k: 40, m: 1, w: 1, c: 80 }], new Map([[A, { boxes: 3 }]])));
  const m = xpOf(A).xp - l;
  await pitXp(env, A);
  const st = await passState(env, A);
  ok(l === 200 && m === 2 * (480 + 520 + 450) && xpOf(A).xp === 200 + 2900 + 80 && st.mult === 2, d + '/12 BRT: todas as fontes em 2× (login 200, partida 960 + Invasão 1.040 + 3 desafios 900, Pistoleiro 80) e painel com mult 2');
}
// 22/12/2026 23:59:59 BRT ainda é 2×; 23/12/2026 00:00 BRT vira 4× (Natal na Pocilga)
setClock('2026-12-23T02:59:59Z');
{
  const A = newAcct(); await grantLoginXp(env, A); await pitXp(env, A);
  ok(xpOf(A).xp === 280 && (await passState(env, A)).mult === 2, 'às 23:59:59 de 22/12 BRT ainda vale 2× (login 200 + Pistoleiro 80)');
}
for (const d of ['23', '25', '31']) {
  setClock('2026-12-' + d + 'T15:00:00Z');
  const A = newAcct();
  await grantLoginXp(env, A); const l = xpOf(A).xp;
  await addPassXp(env, passGainsFromStats([{ acct: A, mode: 'dm', k: 60, m: 1, w: 1 }, { acct: A, mode: 'inv', k: 40, m: 1, w: 1, c: 80 }], new Map([[A, { boxes: 3 }]])));
  const m = xpOf(A).xp - l;
  await pitXp(env, A);
  const st = await passState(env, A);
  ok(l === 400 && m === 4 * (480 + 520 + 450) && xpOf(A).xp === 400 + 5800 + 160 && st.mult === 4, d + '/12 BRT: todas as fontes em 4× (login 400, partida 1.920 + Invasão 2.080 + 3 desafios 1.800, Pistoleiro 160) e painel com mult 4');
}
// 31/12/2026 23:59:59 BRT ainda é 4×; 01/01/2027 00:00 BRT volta a 1×
setClock('2027-01-01T02:59:59Z');
{
  const A = newAcct(); await grantLoginXp(env, A); await pitXp(env, A);
  ok(xpOf(A).xp === 560 && (await passState(env, A)).mult === 4, 'às 23:59:59 de 31/12 BRT ainda vale 4× (login 400 + Pistoleiro 160)');
}
setClock('2027-01-01T03:00:00Z');
{
  const A = newAcct();
  await grantLoginXp(env, A); const l = xpOf(A).xp;
  await addPassXp(env, passGainsFromStats([{ acct: A, mode: 'dm', k: 60, m: 1, w: 1 }], new Map([[A, { boxes: 1 }]])));
  const m = xpOf(A).xp - l;
  await pitXp(env, A);
  const st = await passState(env, A);
  ok(l === 100 && m === 480 + 150 && xpOf(A).xp === 100 + 630 + 40, 'em 01/01/2027 BRT tudo volta a 1× (login 100, partida 480 + desafio 150, Pistoleiro 40)');
  ok(st.mult === 1 && st.dayCap === 0, 'em 01/01/2027 o painel recebe mult 1 (o destaque de bônus some) e continua sem teto');
  for (let n = 0; n < 6; n++) await addPassXp(env, passGainsFromStats([{ acct: A, mode: 'dm', k: 60, m: 1, w: 1 }], new Map()));
  ok(xpOf(A).xp === 770 + 6 * 480 && xpOf(A).xp > 2000, 'sem teto também depois do bônus: 01/01 passa de 2.000 no dia (' + xpOf(A).xp + ')');
}
mock.timers.reset();


// ---- Missão Global · 1.000 abates online ----
import { GLOBAL_MISSION } from './shared/battlepass.js';
import { addGlobalKills, globalMissionState } from './server/src/battlepass.js';
import { Game } from './server/src/game.js';

setClock('2026-12-20T15:00:00Z'); // dia de 2× XP: a recompensa da missão tem que continuar 1.200
ok(GLOBAL_MISSION.goal === 1000 && GLOBAL_MISSION.xp === 1200, 'a missão global pede 1.000 abates e paga 1.200 XP');
const gmKills = () => { const r = db.prepare('SELECT kills, done_at FROM global_missions WHERE id = ?').get(GLOBAL_MISSION.id); return r ? { k: r.kills | 0, done: r.done_at } : null; };
const gmClaims = (id) => db.prepare('SELECT COUNT(*) AS n FROM global_mission_claims WHERE mission = ? AND account_id = ?').get(GLOBAL_MISSION.id, id).n;

// sala online simulada: o io junta os lotes que a sala manda (como o Durable Object faz)
const sent = [];
const mkRoom = (mode, map = 'arena') => {
  const g = new Game({ mode, map, max: 8, fillBots: false, code: 'TEST' }, { send() {}, broadcast() {}, startLoop() {}, stopLoop() {}, saveCfg() {}, stats() {}, globalKills(n) { sent.push(n); } });
  g.now = () => 1000; const h = g.join({ name: 'Host' }).ent; g.welcome(h); g.onMessage(h.id, { t: 'start' }); g.state = 'playing';
  return g;
};
const human = (g, name, acct) => { const e = g.join({ name }).ent; e.connected = true; e.alive = true; if (acct) e.acct = { id: acct, nick: name }; return e; };
const bot = (g, name) => { const e = g.makeEnt({ name, skin: 'classico', primary: 0, bot: true }); e.alive = true; g.ents.set(e.id, e); return e; };
const revive = (...es) => es.forEach((e) => { e.alive = true; e.hp = 100; });

{
  const g = mkRoom('dm'); g.state = 'playing';
  const A = newAcct(), B = newAcct();
  const pa = human(g, 'Ana', A), pb = human(g, 'Bia', B), guest = human(g, 'Convidado', 0), b1 = bot(g, 'Bot 1');
  g.kill(b1, pa, 0, false);            // Ana (conta) mata bot
  g.kill(pb, pa, 0, false);            // Ana mata Bia (player)
  revive(pb); g.kill(pa, pb, 0, false); // Bia mata Ana
  revive(b1); g.kill(b1, guest, 0, false); // convidado sem conta mata bot
  revive(pa); g.kill(pa, b1, 0, false);    // bot mata player: não conta
  revive(guest); g.kill(guest, guest, 0, false); // morte sem autor / suicídio: não conta
  ok((g.gkN | 0) === 4 && sent.length === 0, 'a sala online conta 4 abates (player→bot, player→player, conta e convidado) e ignora abate de bot e suicídio; nada vai ao D1 a cada abate');
  g.leave(guest.id);
  ok(sent.join() === '4' && (g.gkN | 0) === 0, 'a saída de um jogador (até convidado) manda o lote de abates');
  revive(b1, pa); g.kill(b1, pa, 0, false);
  g.state = 'playing'; g.endMatch();
  ok(sent.join() === '4,1', 'o fim da partida manda os abates que faltavam (' + sent.join() + ')');

  const tr = mkRoom('treino'); tr.state = 'playing';
  const tp = human(tr, 'Treino', newAcct()), tb = bot(tr, 'Alvo');
  tr.kill(tb, tp, 0, false); tr.leave(tp.id); tr.state = 'playing'; tr.endMatch();
  ok(sent.join() === '4,1', 'Treino online não soma na missão global');

  // Invasão: zumbi não é player nem bot
  const iv = mkRoom('inv', 'hotmilk-noite'); iv.state = 'playing';
  if (iv.inv) {
    const ip = human(iv, 'Invasor', newAcct());
    const z = iv.makeEnt({ name: 'Zumbi', skin: 'classico', primary: 0, bot: true }); z.zt = 'walker'; iv.ents.set(z.id, z); z.alive = true;
    iv.kill(z, ip, 0, false);
    ok((iv.gkN | 0) === 0, 'Invasão: abate de zumbi não entra na missão global');
  } else ok(false, 'sala de Invasão criada');
}

// D1: soma dos lotes de salas/jogadores diferentes
ok(gmKills() === null || gmKills().k === 0, 'antes de qualquer lote o contador global está zerado (ou a tabela ainda nem existe)');
for (const n of sent) await addGlobalKills(env, n);
await addGlobalKills(env, 300); await addGlobalKills(env, 0); await addGlobalKills(env, -5);
await Promise.all([addGlobalKills(env, 120), addGlobalKills(env, 75), addGlobalKills(env, 5)]);
ok(gmKills().k === 5 + 300 + 200 && !gmKills().done, 'lotes de jogadores diferentes somam juntos no contador global (' + gmKills().k + '), ignorando 0 e negativo');

const P1 = newAcct(), P2 = newAcct(), P3 = newAcct();
let st = await passState(env, P3);
ok(st.global && st.global.kills === 505 && st.global.goal === 1000 && !st.global.done && !st.global.claimed && st.global.xp === 1200, 'o Passe mostra a missão global em andamento: 505 / 1.000');
ok(xpOf(P3).xp === 0 && gmClaims(P3) === 0, 'antes da meta ninguém recebe a recompensa');

await addGlobalKills(env, 494);
ok(gmKills().k === 999 && !gmKills().done, 'com 999 ainda não concluiu');
const before1 = xpOf(P1).xp;
await addGlobalKills(env, 1);
ok(gmKills().k === 1000 && !!gmKills().done, 'o 1.000º abate conclui a missão e registra a conclusão');

// P1 nunca jogou: recebe ao abrir/sincronizar o Passe (/api/me → passState)
st = await passState(env, P1);
ok(xpOf(P1).xp - before1 === 1200 && gmClaims(P1) === 1, 'ao sincronizar o Passe depois da meta, a conta recebe exatamente 1.200 XP (sem dobrar pelo 2×)');
ok(st.global.done && st.global.claimed && st.global.kills === 1000 && st.xp === 1200, 'o painel mostra a missão concluída e a recompensa recebida');
await passState(env, P1); await passState(env, P1); await globalMissionState(env, P1);
ok(xpOf(P1).xp === 1200 && gmClaims(P1) === 1, 'sincronizar de novo não paga duas vezes');
await Promise.all([passState(env, P2), passState(env, P2), globalMissionState(env, P2), passState(env, P2)]);
ok(xpOf(P2).xp === 1200 && gmClaims(P2) === 1, 'outro jogador também recebe 1.200 XP, uma vez só mesmo com sincronizações simultâneas');
await addGlobalKills(env, 50);
st = await passState(env, P2);
ok(gmKills().k === 1050 && st.global.kills === 1000 && xpOf(P2).xp === 1200, 'depois da meta o contador segue, a tela mostra no máximo 1.000 e a recompensa não repete');

// banco sem a migração 0021: o Worker cria as tabelas sozinho
{
  const db2 = new DatabaseSync(':memory:');
  for (const f of readdirSync(new URL('./server/migrations/', import.meta.url)).filter((f) => f.endsWith('.sql') && !f.startsWith('0021')).sort()) db2.exec(readFileSync(new URL('./server/migrations/' + f, import.meta.url), 'utf8'));
  const w2 = (sql, args = []) => ({ sql, args, bind(...a) { return w2(sql, a); },
    async all() { return { results: db2.prepare(sql).all(...bound(sql, args)) }; }, async first() { return db2.prepare(sql).get(...bound(sql, args)) || null; },
    async run() { const r = db2.prepare(sql).run(...bound(sql, args)); return { meta: { changes: Number(r.changes) } }; } });
  const env2 = { DB: { prepare: (sql) => w2(sql), async batch(list) { const out = []; for (const s of list) { const x = db2.prepare(s.sql); out.push(/^\s*SELECT/i.test(s.sql) ? { results: x.all(...bound(s.sql, s.args)) } : { meta: { changes: Number(x.run(...bound(s.sql, s.args)).changes) } }); } return out; } } };
  db2.prepare('INSERT INTO accounts (id, nick, nick_key, pass_hash, created_at) VALUES (?, ?, ?, ?, ?)').run(1, 'Q', 'q', 'x', 1);
  await addGlobalKills(env2, 1000);
  const s2 = await passState(env2, 1);
  const x2 = db2.prepare('SELECT xp FROM battle_pass WHERE account_id = 1').get();
  ok(s2 && s2.global && s2.global.done && s2.global.claimed && x2 && x2.xp === 1200, 'sem a migração 0021, o Worker cria as tabelas sozinho e a missão funciona');
}

const uiG = readFileSync(new URL('./battlepass-ui.js', import.meta.url), 'utf8'), htmlG = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
ok(htmlG.includes('id="passGlobal"') && /paintGlobal\(p\)/.test(uiG) && /Missão Global|GLOBAL_MISSION\.title/.test(uiG), 'a tela do Passe tem o cartão da Missão Global');
ok(/recebidos/.test(uiG) && /partidas online/.test(uiG), 'o cartão explica que os abates online somam juntos e mostra quando a recompensa foi recebida');


// ---- contador da Missão Global no menu (placa MINHA CONTA) ----
import { globalMissionPublic } from './server/src/battlepass.js';
{
  const htmlM = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
  const rail = htmlM.slice(htmlM.indexOf('id="menuSideRail"'), htmlM.indexOf('id="dailyPanel"'));
  ok(rail.includes('id="eloDock"') && rail.indexOf('id="menuMission"') > rail.indexOf('id="eloDock"'), 'o cartão da Missão Global fica na placa do menu, logo abaixo do Elo competitivo');
  ok(/MISSÃO GLOBAL/.test(rail) && /id="menuMissionCount"/.test(rail) && /menu-mission-bar/.test(rail) && /id="menuMissionStatus"/.test(rail), 'o cartão do menu tem título, contador, barra e status');
  const uiM = readFileSync(new URL('./battlepass-ui.js', import.meta.url), 'utf8');
  ok(/el\.onclick = \(\) => openPass\(\)/.test(uiM) && /\/api\/mission/.test(uiM) && /initMenuMission\(\)/.test(uiM), 'clicar no cartão abre o Passe e o menu busca o contador público ao carregar');
  const before = gmKills();
  const pub = await globalMissionPublic(env);
  ok(pub && pub.goal === 1000 && pub.xp === 1200 && pub.kills === Math.min(1000, before ? before.k : 0), 'o contador público devolve o progresso da missão (' + (pub && pub.kills) + ' / 1.000)');
  const auth = readFileSync(new URL('./server/src/auth.js', import.meta.url), 'utf8');
  ok(/p === '\/api\/mission' && m === 'GET'/.test(auth) && /p === '\/api\/mission' \|\|/.test(auth), 'o Worker tem a rota pública GET /api/mission');
}

const ui = readFileSync(new URL('./battlepass-ui.js', import.meta.url), 'utf8');
ok(!/dayCap/.test(ui) && !/2\.000<\/b> XP por dia|Até <b>/.test(ui), 'a tela do Passe não mostra mais o teto diário');
ok(ui.includes('⚡ 2× XP HOJE (22/12) · à 0h vira 4× XP no Natal na Pocilga!') && ui.includes('🎄 4× XP · NATAL NA POCILGA (até 31/12) · todo XP do Passe quadruplicado!'), 'a tela do Passe tem as faixas de 2× (22/12) e de 4× (Natal na Pocilga)');
const htmlNatal = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
ok(htmlNatal.includes('id="natalPocilgaModal"') && htmlNatal.includes('NATAL NA POCILGA 🎄🐷') && htmlNatal.includes('BORA FARMAR!') && ui.includes('docao_natal_pocilga_2026_seen'), 'o pop-up Natal na Pocilga existe no HTML e é marcado como visto no localStorage');

if (fails.length) { console.log('\n' + fails.length + ' FALHA(S)'); process.exit(1); }
console.log('\nTUDO OK');
