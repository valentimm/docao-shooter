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
import { DOUBLE_XP_DAYS, xpMultiplier, spDateStr, withXpBonus } from './shared/battlepass.js';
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
ok(JSON.stringify(DOUBLE_XP_DAYS) === JSON.stringify(['2026-12-18', '2026-12-19', '2026-12-20', '2026-12-21', '2026-12-22', '2026-12-23']), 'a lista de dias com XP dobrado vai de 18/12 a 23/12/2026');
ok(spDateStr(t('2026-12-19T02:59:59Z')) === '2026-12-18' && spDateStr(t('2026-12-19T03:00:00Z')) === '2026-12-19', 'o dia do bônus vira à 0h de Brasília (03:00 UTC)');
ok(xpMultiplier(t('2026-12-18T03:00:00Z')) === 2 && xpMultiplier(t('2026-12-18T15:00:00Z')) === 2 && xpMultiplier(t('2026-12-19T02:59:59Z')) === 2, '2× durante todo o dia 18/12/2026 em Brasília');
ok(['19', '20', '21', '22', '23'].every((d) => xpMultiplier(t('2026-12-' + d + 'T03:00:00Z')) === 2 && xpMultiplier(t('2026-12-' + d + 'T15:00:00Z')) === 2), '2× em todos os dias de 19/12 a 23/12/2026 em Brasília');
ok(xpMultiplier(t('2026-12-24T02:59:59Z')) === 2, 'às 23:59:59 de 23/12 BRT ainda vale 2×');
ok(xpMultiplier(t('2026-12-24T03:00:00Z')) === 1 && xpMultiplier(t('2026-12-25T15:00:00Z')) === 1, 'volta para 1× à 0h de 24/12/2026 em Brasília');
ok(xpMultiplier(t('2026-12-17T15:00:00Z')) === 1 && xpMultiplier('2026-12-18') === 2 && xpMultiplier('2026-12-23') === 2 && xpMultiplier('2026-12-24') === 1, '17/12 é 1×, 23/12 é 2× e 24/12 é 1×; aceita a data AAAA-MM-DD direto');
ok(withXpBonus(150, t('2026-12-18T15:00:00Z')) === 300 && withXpBonus(150, t('2026-12-23T15:00:00Z')) === 300 && withXpBonus(150, t('2026-12-24T15:00:00Z')) === 150, 'withXpBonus dobra nos dias do bônus e mantém nos outros');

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
// 18/12/2026 23:59:59 BRT ainda é 2×; os dias seguintes até 23/12 também são 2×
setClock('2026-12-19T02:59:59Z');
{
  const A = newAcct(); await grantLoginXp(env, A); await pitXp(env, A);
  ok(xpOf(A).xp === 280, 'às 23:59:59 de 18/12 BRT ainda vale 2× (login 200 + Pistoleiro 80)');
}
for (const d of ['19', '20', '21', '22', '23']) {
  setClock('2026-12-' + d + 'T15:00:00Z');
  const A = newAcct();
  await grantLoginXp(env, A); const l = xpOf(A).xp;
  await addPassXp(env, passGainsFromStats([{ acct: A, mode: 'dm', k: 60, m: 1, w: 1 }, { acct: A, mode: 'inv', k: 40, m: 1, w: 1, c: 80 }], new Map([[A, { boxes: 3 }]])));
  const m = xpOf(A).xp - l;
  await pitXp(env, A);
  const st = await passState(env, A);
  ok(l === 200 && m === 2 * (480 + 520 + 450) && xpOf(A).xp === 200 + 2900 + 80 && st.mult === 2, d + '/12 BRT: todas as fontes em 2× (login 200, partida 960 + Invasão 1.040 + 3 desafios 900, Pistoleiro 80) e painel com mult 2');
}
// 23/12/2026 23:59:59 BRT ainda é 2×; 24/12/2026 00:00 BRT volta a 1×
setClock('2026-12-24T02:59:59Z');
{
  const A = newAcct(); await grantLoginXp(env, A); await pitXp(env, A);
  ok(xpOf(A).xp === 280 && (await passState(env, A)).mult === 2, 'às 23:59:59 de 23/12 BRT ainda vale 2× (login 200 + Pistoleiro 80)');
}
setClock('2026-12-24T03:00:00Z');
{
  const A = newAcct();
  await grantLoginXp(env, A); const l = xpOf(A).xp;
  await addPassXp(env, passGainsFromStats([{ acct: A, mode: 'dm', k: 60, m: 1, w: 1 }], new Map([[A, { boxes: 1 }]])));
  const m = xpOf(A).xp - l;
  await pitXp(env, A);
  const st = await passState(env, A);
  ok(l === 100 && m === 480 + 150 && xpOf(A).xp === 100 + 630 + 40, 'em 24/12 BRT tudo volta a 1× (login 100, partida 480 + desafio 150, Pistoleiro 40)');
  ok(st.mult === 1 && st.dayCap === 0, 'em 24/12 o painel recebe mult 1 (o destaque 2× some) e continua sem teto');
  for (let n = 0; n < 6; n++) await addPassXp(env, passGainsFromStats([{ acct: A, mode: 'dm', k: 60, m: 1, w: 1 }], new Map()));
  ok(xpOf(A).xp === 770 + 6 * 480 && xpOf(A).xp > 2000, 'sem teto também depois do bônus: 24/12 passa de 2.000 no dia (' + xpOf(A).xp + ')');
}
mock.timers.reset();

const ui = readFileSync(new URL('./battlepass-ui.js', import.meta.url), 'utf8');
ok(!/dayCap/.test(ui) && !/2\.000<\/b> XP por dia|Até <b>/.test(ui), 'a tela do Passe não mostra mais o teto diário');
ok(/× XP ATÉ 23\/12/.test(ui) && !/XP HOJE/.test(ui), 'a tela do Passe tem o destaque "2× XP ATÉ 23/12"');

if (fails.length) { console.log('\n' + fails.length + ' FALHA(S)'); process.exit(1); }
console.log('\nTUDO OK');
