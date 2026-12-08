// Datas, teto de XP e o texto do anúncio do primeiro Passe de Batalha.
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
const dedicated = (XP.dayCap / 2 + 100) + 100 + 3 * XP.chal; // ~1 h: ~1100 partida + login + 3 desafios ≈ 1650, aqui 1200+100+450
const modestHour = 1100 + XP.login + 3 * XP.chal;
ok(MAX_LEVEL === 45 && XP_PER_LEVEL === 1000 && need === 45000, '45 níveis de 1.000 XP');
ok(XP.dayCap * days >= need, 'só o teto diário de partidas já dá pra fechar o passe em 32 dias');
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

if (fails.length) { console.log('\n' + fails.length + ' FALHA(S)'); process.exit(1); }
console.log('\nTUDO OK');
