// Battle Royale: poderes raros dos baús (Língua do Venom, Teia do Homem-Aranha, Visor do Ciclope, Manopla do Thanos)
// e skins de paraquedas. Regras puras + a sala do servidor rodando em node. Uso: node test-br-poderes.mjs
import { BR, planeEndT } from './shared/battle-royale.js';
import { POWERS, POWER_DROP, POWER_DROP_TOTAL, rollPowerDrop, newPowerSlot, canUsePower, spendPower, aimTarget, beamTargets, venomPull, webZip, CHUTE_SKINS, chuteIndex, isChuteId, W_THANOS } from './shared/br-powers.js';
import { ITEMS, itemById, isFreeItem, itemPrice, chuteItems } from './shared/closet.js';
import { Game } from './server/src/game.js';
import { getMap } from './maps.js';
import { PISTOL, WEAPONS } from './shared/rules.js';

const fails = [];
const ok = (c, m) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + m); if (!c) fails.push(m); };
{ let s2 = 4242; Math.random = () => ((s2 = (s2 * 48271) % 2147483647) / 2147483647); }

// ---------- catálogo ----------
ok(Object.keys(POWERS).join() === 'venom,teia,ciclope,thanos', '4 poderes: Venom, Teia, Ciclope, Thanos');
ok(POWERS.thanos.charges === 1 && POWERS.venom.charges === 3 && POWERS.teia.charges === 4 && POWERS.ciclope.charges === 3, 'cargas: Manopla 1, Língua 3, Teia 4, Visor 3');
ok(POWER_DROP.find((d) => d.id === 'thanos').chance < Math.min(...POWER_DROP.filter((d) => d.id !== 'thanos').map((d) => d.chance)), 'Manopla é o drop mais raro');
{ let n = 0; const c = {}; let s = 99; const rng = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 20000; i++) { const p = rollPowerDrop(rng); if (p) { n++; c[p] = (c[p] | 0) + 1; } }
  ok(Math.abs(n / 20000 - POWER_DROP_TOTAL) < 0.01, 'chance total de drop por baú ~' + Math.round(POWER_DROP_TOTAL * 1000) / 10 + '% (sorteio: ' + (n / 200).toFixed(1) + '%)');
  ok(c.thanos > 0 && c.venom > c.thanos && c.teia > c.thanos && c.ciclope > c.thanos, 'todos os poderes saem, Manopla menos (' + JSON.stringify(c) + ')'); }
{ const s = newPowerSlot('venom'); ok(canUsePower(s, 0), 'slot novo pode usar'); spendPower(s, 10); ok(s.n === 2 && !canUsePower(s, 11) && canUsePower(s, 10 + POWERS.venom.cd), 'gasta carga e respeita a recarga'); }
{ const o = { x: 0, y: 1.5, z: 0 }, d = { x: 0, y: 0, z: 1 };
  const c = [{ ent: 'a', pos: { x: 0, y: 0, z: 10 } }, { ent: 'b', pos: { x: 0.2, y: 0, z: 5 } }, { ent: 'c', pos: { x: 6, y: 0, z: 5 } }];
  ok(aimTarget(o, d, c, { range: 50 }).ent === 'b', 'mira pega o primeiro na linha');
  ok(aimTarget(o, d, c, { range: 50, wallD: 3 }) === null, 'parede na frente: errou');
  ok(aimTarget(o, d, [{ ent: 'far', pos: { x: 0, y: 0, z: 400 } }], { range: 1000, pad: 0.35, padPerM: 0.012 }).ent === 'far', 'Manopla sem limite de distância (400 m)');
  ok(aimTarget(o, d, [{ ent: 'x', pos: { x: 8, y: 0, z: 30 } }], { range: 1000, pad: 0.35, padPerM: 0.012 }) === null, 'Manopla mirando ao lado: erra');
  ok(beamTargets(o, d, c, { range: 60 }).map((h) => h.ent).join() === 'b,a', 'Visor atravessa os inimigos da linha (b, a)');
  ok(beamTargets(o, d, c, { range: 60, wallD: 7 }).map((h) => h.ent).join() === 'b', 'Visor para na parede');
  const v = venomPull({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 10 }); ok(v.z < -5 && v.y > 0, 'Língua puxa na direção de quem lançou');
  const z = webZip({ x: 0, y: 1, z: 0 }, { x: 0, y: 8, z: 20 }); ok(z.z > 10 && z.y > 0, 'Teia na parede puxa até a ancoragem'); }
// ---------- skins de paraquedas ----------
ok(CHUTE_SKINS.length === 9 && CHUTE_SKINS[0].price === 0, '9 paraquedas (1 grátis + 8 no Brechó)');
ok(chuteItems().length === 9 && isFreeItem('p0') && !isFreeItem('p1') && itemPrice('p1') === 900, 'itens p0..p8 no Brechó (p0 grátis)');
ok(new Set(ITEMS.map((i) => i.id)).size === ITEMS.length, 'ids do Brechó continuam únicos');
ok(chuteIndex('neon') === 5 && chuteIndex('xyz') === 0 && isChuteId('rei') && !isChuteId('x'), 'índice/validação do paraquedas');

// ---------- sala do servidor ----------
const msgs = []; const io = { send(id, m) { msgs.push([id, m]); }, broadcast(m) { msgs.push([0, m]); }, startLoop() {}, stopLoop() {} };
let fake = 1000;
const g = new Game({ code: 'BRPW', map: 'arena', max: 6, fillBots: true, mode: 'br', botDiff: 'leitao', test: true }, io);
g.now = () => fake;
const ana = g.join({ name: 'Ana' }).ent; g.welcome(ana);
g.onMessage(ana.id, { t: 'prof', chute: 'rei' });
g.onMessage(ana.id, { t: 'start', map: 'arena' });
const step = (s, h = 0.05) => { for (let i = 0; i < s / h; i++) { fake += h; g.T = fake - g.t0; g.tick(); } };
const pk = () => g.startMsg().br.p.find((r) => r[0] === ana.id);
ok(pk()[6] === chuteIndex('rei'), 'pacote do BR leva a skin do paraquedas de quem equipou (rei)');
g.onMessage(ana.id, { t: 'prof', chute: 'morcego' }); ok(g.br.players.get(ana.id).ck === chuteIndex('morcego'), 'trocar o paraquedas no meio atualiza o pacote');
step(planeEndT(g.br.route) - g.T + 0.5);
const ilha = getMap(BR.BASE_MAP), sp = ilha.spawns[0], gy = g.P.groundAt(sp[0], sp[1], 40);
g.onMessage(ana.id, { t: 'u', sq: ana.sq, tp: 1, p: [sp[0], gy, sp[1]], v: [0, 0, 0], g: 1 }); step(0.6);
g.updateBot = () => {}; g.brBotRocks = () => {};
const ids = [...g.ents.values()].filter((e) => e.bot || e.connected);
for (const e of ids) if (e.bot) { const p = g.br.players.get(e.id); p.st = 'ground'; p.gulagUsed = false; p.place = 0; e.alive = true; e.hp = 100; e.invulnUntil = 0; e.pos = { x: sp[0] + 60, y: gy, z: sp[1] + 60 }; }
g.br.gulag.queue = []; g.br.gulag.fight = null; ana.invulnUntil = 0;
// baú solta poder (forçado) sem mexer na arma
const chests = g.ground.filter((x) => x.chest);
ok(chests.length === g.ground.length && chests.length >= 50, 'armas iniciais marcadas como baú (' + chests.length + ')');
const gun = chests[0];
g.testBr(ana, { op: 'chestPower', pw: 'teia' });
g.onMessage(ana.id, { t: 'u', sq: ana.sq, tp: 1, p: [gun.x, g.P.groundAt(gun.x, gun.z, gun.y + 0.2), gun.z], v: [0, 0, 0], g: 1 });
g.onMessage(ana.id, { t: 'u', sq: ana.sq, ev: [['wg', gun.id]] });
const drop = (g.brPowerItems || []).find((r) => r.pw === 'teia');
ok(ana.slots.includes(gun.w) && drop, 'abriu o baú: pegou a arma e caiu um poder raro (Teia)');
ok(g.ground.filter((x) => x.chest).length === chests.length - 1, 'os outros baús/armas fixas continuam no lugar');
g.onMessage(ana.id, { t: 'u', sq: ana.sq, ev: [['bpg', drop.id]] });
ok(ana.power && ana.power.id === 'teia' && ana.power.n === 4 && ana.slots.includes(gun.w), '1 arma + 1 poder: pegar o poder não mexe na arma');
// pegar outra arma não mexe no poder
const gun2 = chests[1];
g.onMessage(ana.id, { t: 'u', sq: ana.sq, tp: 1, p: [gun2.x, g.P.groundAt(gun2.x, gun2.z, gun2.y + 0.2), gun2.z], v: [0, 0, 0], g: 1 });
g.onMessage(ana.id, { t: 'u', sq: ana.sq, ev: [['wg', gun2.id]] });
ok(ana.power && ana.power.id === 'teia', 'pegar arma não troca o poder');
// pegar outro poder substitui só o poder (o antigo cai no chão)
g.testBr(ana, { op: 'powerDrop', pw: 'venom' }); const vd = g.brPowerItems.find((r) => r.pw === 'venom');
g.onMessage(ana.id, { t: 'u', sq: ana.sq, ev: [['bpg', vd.id]] });
ok(ana.power.id === 'venom' && g.brPowerItems.some((r) => r.pw === 'teia') && ana.slots.includes(gun2.w), 'outro poder substitui só o poder (Teia volta pro chão, arma fica)');

const bots = ids.filter((e) => e.bot);
// helpers de mira
const eye = () => ({ x: ana.pos.x, y: ana.pos.y + 1.6, z: ana.pos.z });
const put = (b, dz, dx = 0) => { for (const o of bots) if (o !== b && Math.hypot(o.pos.x - ana.pos.x, o.pos.z - ana.pos.z) < 15 && !(o.keep)) { o.pos = { x: ana.pos.x + 70, y: gy, z: ana.pos.z + 70 }; o.vel = { x: 0, y: 0, z: 0 }; } b.pos = { x: ana.pos.x + dx, y: ana.pos.y, z: ana.pos.z + dz }; b.vel = { x: 0, y: 0, z: 0 }; b.alive = true; b.hp = 100; const p = g.br.players.get(b.id); p.st = 'ground'; };
const aimAt = (b) => { const o = eye(), c = { x: b.pos.x, y: b.pos.y + 1.0, z: b.pos.z }; const d = [c.x - o.x, c.y - o.y, c.z - o.z]; return [[o.x, o.y, o.z], d]; };
const use = (b) => { const [o, d] = aimAt(b); g.events.length = 0; g.onMessage(ana.id, { t: 'u', sq: ana.sq, ev: [['bpu', o, d]] }); return g.events.slice(); };
// open area: find a direction without wall within 12 m
const [v1, v2, v3, v4] = bots;
let dzOk = 6;
{ // lugar aberto da ilha: nada de parede 9 m pra frente (altura do olho e do peito)
  const clear = (x, y, z) => [1.6, 1.0, 0.5].every((h) => g.P.rayWorld({ x, y: y + 1.6, z }, (() => { const d = { x: 0, y: h - 1.6, z: 9 }, l = Math.hypot(d.y, d.z); return { x: 0, y: d.y / l, z: d.z / l }; })(), 9.5) == null);
  for (const s0 of ilha.spawns) { const y = g.P.groundAt(s0[0], s0[1], 40); if (y < 30 && clear(s0[0], y, s0[1])) { g.onMessage(ana.id, { t: 'u', sq: ana.sq, tp: 1, p: [s0[0], y, s0[1]], v: [0, 0, 0], g: 1 }); break; } }
}
put(v1, dzOk);
let ev = use(v1);
ok(ev.some((e) => e[0] === 'bpf' && e[2] === 'venom' && e[5] === v1.id), 'Língua do Venom acerta (evento visível pra sala)');
ok(v1.hp === 100 - POWERS.venom.dmg && v1.stunUntil > g.T && v1.slowUntil > g.T, 'Língua: dano ' + POWERS.venom.dmg + ' + atordoa + lentidão');
ok(Math.sign(v1.vel.z) === -Math.sign(dzOk) && v1.vel.y > 0, 'Língua puxa o inimigo pra perto');
ok(ana.power.n === 2, 'Língua gastou 1 carga (2 sobrando)');
ev = use(v1); ok(ana.power.n === 2, 'recarga: usar de novo na hora não vale');
// Teia no inimigo: enrola
g.testBr(ana, { op: 'power', pw: 'teia' }); put(v2, dzOk);
ev = use(v2); ok(ev.some((e) => e[0] === 'bpf' && e[2] === 'teia' && e[5] === v2.id) && v2.webUntil > g.T, 'Teia no inimigo: enrolado em teia');
// Teia na parede/chão: grapple (mira pro chão a 4 m)
g.T += 3; v2.pos = { x: ana.pos.x + 80, y: gy, z: ana.pos.z + 80 };
{ const o = eye(); g.events.length = 0; g.personal.clear(); g.onMessage(ana.id, { t: 'u', sq: ana.sq, ev: [['bpu', [o.x, o.y, o.z], [0, -1, 0.6]]] });
  const zip = (g.personal.get(ana.id) || []).find((e) => e[0] === 'kn'); ok(g.events.some((e) => e[0] === 'bpf' && e[2] === 'teia' && e[5] === 0) && zip, 'Teia no chão/parede: puxa o jogador até a ancoragem (grapple)'); }
// Visor do Ciclope: atravessa 2 inimigos, dano alto + empurrão
g.testBr(ana, { op: 'power', pw: 'ciclope' }); put(v3, dzOk * 0.6); v3.keep = true; put(v4, dzOk); v3.keep = false;
ev = use(v4);
const beam = ev.find((e) => e[0] === 'bpf' && e[2] === 'ciclope');
ok(beam && beam[6].includes(v3.id) && beam[6].includes(v4.id), 'Visor do Ciclope: raio atravessa os dois inimigos da linha');
ok(v3.hp === 100 - POWERS.ciclope.dmg && v4.hp === 100 - POWERS.ciclope.dmg, 'Visor: dano alto (' + POWERS.ciclope.dmg + ') em cada');
ok(Math.abs(v4.vel.z) > 8, 'Visor: empurrão forte');
// Manopla do Thanos: errar consome
g.testBr(ana, { op: 'power', pw: 'thanos' });
{ const o = eye(); g.events.length = 0; g.onMessage(ana.id, { t: 'u', sq: ana.sq, ev: [['bpu', [o.x, o.y, o.z], [0, 1, 0]]] });
  ok(g.events.some((e) => e[0] === 'bpt' && e[2] === 0) && !ana.power, 'Manopla mirando no céu: errou o estalo e o uso foi consumido'); }
// Manopla acerta: morte na hora → Gulag
g.testBr(ana, { op: 'power', pw: 'thanos' }); put(v1, dzOk); v1.stunUntil = 0;
ev = use(v1);
const snap = ev.find((e) => e[0] === 'bpt');
ok(snap && snap[2] === v1.id && snap[5], 'Manopla acertou o jogador mirado (evento do esfarelar com a posição)');
ok(!v1.alive && g.brSt(v1) === 'gq', 'alvo morre na hora e vai direto pro Gulag');
ok(ev.some((e) => e[0] === 'k' && e[2] === v1.id && e[3] === W_THANOS), 'feed: abate da Manopla');
ok(!ana.power, 'Manopla é uso único');
// Manopla em quem já usou o Gulag: eliminado
g.testBr(ana, { op: 'power', pw: 'thanos' }); put(v2, dzOk); g.br.players.get(v2.id).gulagUsed = true; v2.webUntil = 0;
use(v2); ok(g.brSt(v2) === 'out', 'quem já usou o Gulag é eliminado direto');
// morreu com poder: o poder cai no chão
g.testBr(ana, { op: 'power', pw: 'venom' }); const nItems = g.brPowerItems.length;
g.kill(ana, v3, v3.weapon, false);
ok(!ana.power && g.brPowerItems.length === nItems + 1 && g.brPowerItems[g.brPowerItems.length - 1].pw === 'venom', 'morreu com poder: ele cai no chão');

console.log(fails.length ? '\n' + fails.length + ' FALHA(S)' : '\nTudo certo');
process.exit(fails.length ? 1 : 0);
