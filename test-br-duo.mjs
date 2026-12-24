// Battle Royale Duo: regras puras (duplas, fogo amigo, Gulag, colocação, vitória) + a sala do servidor em node (caído e levantar).
// Uso: node test-br-duo.mjs
import { BR, createBR, onDeath, stepBR, canHurt, packBR, unpackPlayers, pairSquads, mateOf, zoneAt } from './shared/battle-royale.js';
import { Game } from './server/src/game.js';
import { getMap } from './maps.js';
import { DOWN } from './shared/downed.js';

const fails = [];
const ok = (c, m) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + m); if (!c) fails.push(m); };
let seed = 7; const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
{ let s2 = 4242; Math.random = () => ((s2 = (s2 * 48271) % 2147483647) / 2147483647); }
const ilha = getMap(BR.BASE_MAP);

// ---------- regras ----------
{
  const ids = [1, 2, 3, 4, 5, 6];
  const S = createBR({ size: ilha.size, rng, ids, squads: pairSquads(ids) });
  ok(S.duo && mateOf(S, 1) === 2 && mateOf(S, 4) === 3 && mateOf(S, 5) === 6, 'duplas em pares (1+2, 3+4, 5+6)');
  for (const p of S.players.values()) p.st = 'ground';
  ok(!canHurt(S, 1, 2) && canHurt(S, 1, 3), 'sem fogo amigo na dupla; dupla adversária apanha');
  const pk = unpackPlayers(packBR(S, 0).p); ok(pk.get(1).sq === pk.get(2).sq && pk.get(1).sq !== pk.get(3).sq && packBR(S, 0).d === 1, 'pacote leva a dupla de cada um');
  // 1 e 2 morrem: vão pro Gulag; não duelam entre si
  onDeath(S, 1, 10, 3); onDeath(S, 2, 10, 3);
  let ev = stepBR(S, 11, zoneAt(S.zone, 11));
  ok(!S.gulag.fight && S.gulag.queue.length === 2, 'dupla na fila do Gulag não duela entre si');
  onDeath(S, 3, 12, 5); ev = stepBR(S, 12, zoneAt(S.zone, 12));
  ok(S.gulag.fight && [S.gulag.fight.a, S.gulag.fight.b].includes(3), 'Gulag: duela contra alguém de outra dupla');
  // eliminações: a colocação sai quando a dupla toda cai
  const T = 20; S.gulag.closed = true; S.gulag.fight = null; S.gulag.queue = [];
  for (const id of [1, 2, 3]) S.players.get(id).st = 'ground';
  onDeath(S, 1, T, 5); ok(S.players.get(1).st === 'out' && S.players.get(1).place === 0, 'primeiro da dupla eliminado: colocação espera o parceiro');
  onDeath(S, 2, T, 5); ok(S.players.get(1).place === 3 && S.players.get(2).place === 3, `dupla toda eliminada: 3º lugar pros dois (${S.players.get(2).place})`);
  onDeath(S, 3, T, 5); ev = stepBR(S, T, zoneAt(S.zone, T));
  ok(!S.over, 'ainda tem 2 duplas na ilha: segue');
  onDeath(S, 4, T, 5); ev = stepBR(S, T, zoneAt(S.zone, T));
  ok(S.over && S.winSq === S.players.get(5).sq && S.players.get(5).place === 1 && S.players.get(6).place === 1, 'sobrou uma dupla: vitória da dupla (os dois em 1º)');
  ok(S.players.get(3).place === 2 && S.players.get(4).place === 2, '2º lugar pra dupla 3+4');
}
// solo continua igual
{
  const S = createBR({ size: ilha.size, rng, ids: [1, 2, 3] });
  for (const p of S.players.values()) p.st = 'ground';
  ok(!S.duo && canHurt(S, 1, 2) && mateOf(S, 1) === 0, 'solo: sem duplas, todo mundo apanha');
}

// ---------- sala do servidor: duo com bots, caído e levantar ----------
const msgs = []; const io = { send(id, m) { msgs.push([id, m]); }, broadcast(m) { msgs.push([0, m]); }, startLoop() {}, stopLoop() {} };
let fake = 1000;
const g = new Game({ code: 'DUOO', map: 'arena', max: 6, fillBots: true, mode: 'br', botDiff: 'leitao', test: true, squad: 2 }, io);
g.now = () => fake;
ok(g.cfg.squad === 2, 'sala criada com squad = 2 (duo)');
const ana = g.join({ name: 'Ana' }).ent; g.welcome(ana);
g.onMessage(ana.id, { t: 'start', map: 'arena' });
ok(g.br && g.br.duo, 'partida começa em duplas');
const mate = g.brMate(ana);
ok(mate && mate.bot, `parceira da Ana é um bot (${mate && mate.name})`);
const step = (s, h = 0.05) => { for (let i = 0; i < s / h; i++) { fake += h; g.T = fake - g.t0; g.tick(); } };
step(1);
ok(g.brSt(mate) === 'plane', 'bot parceiro espera a Ana saltar');
g.onMessage(ana.id, { t: 'u', sq: ana.sq, ev: [['brj']], p: [0, 0, 0], v: [0, 0, 0] });
step(g.br.route.inFrom / g.br.route.speed + g.br.route.delay - g.T + 1);
ok(g.brSt(ana) === 'air' && g.brSt(mate) === 'air', 'parceiro salta junto');
step(1);
// todo mundo no chão (teste): põe a Ana e o parceiro lado a lado
const sp = ilha.spawns[0]; const gy = g.P.groundAt(sp[0], sp[1], 40);
g.onMessage(ana.id, { t: 'u', sq: ana.sq, tp: 1, p: [sp[0], gy, sp[1]], v: [0, 0, 0], g: 1 }); step(0.6);
for (const e of g.ents.values()) if (e.bot) { const p = g.br.players.get(e.id); if (p.st === 'air') { e.pos = { x: sp[0] + 20, y: gy, z: sp[1] }; e.onGround = true; g.brLanded(e, p); } }
mate.pos = { x: sp[0] + 1, y: gy, z: sp[1] }; mate.vel = { x: 0, y: 0, z: 0 };
ok(g.brSt(ana) === 'ground' && g.brSt(mate) === 'ground', 'dupla em terra');
ok(g.friends(ana, mate) && !g.friends(ana, [...g.ents.values()].find((e) => e.bot && e !== mate && g.brSt(e) === 'ground')), 'servidor: parceiro é amigo, o resto é inimigo');
ok(!g.damage(ana, 30, mate, 0, false) && ana.hp === 100, 'tiro do parceiro não machuca');
// Ana leva tiro fatal de um inimigo: cai (não morre)
const foe = [...g.ents.values()].find((e) => e.bot && e !== mate && g.brSt(e) === 'ground');
ana.invulnUntil = 0;
g.damage(ana, 200, foe, 0, false);
ok(ana.alive && ana.down && ana.hp === BR.DUO.downHp && g.brSt(ana) === 'ground', `Ana caiu (down) com ${ana.hp} de vida em vez de ir pro Gulag`);
ok(msgs.some(([, m]) => m.t === 's' && m.ev && m.ev.some((e) => e[0] === 'dnw' && e[1] === ana.id)) || g.events.some((e) => e[0] === 'dnw'), 'evento de caído pros clientes');
// o bot parceiro levanta (segura sozinho perto dela)
mate.pos = { x: ana.pos.x + 0.8, y: ana.pos.y, z: ana.pos.z };
step(DOWN.hold + 0.6);
ok(!ana.down && ana.alive && ana.hp === 40, `parceiro levantou a Ana (vida ${ana.hp})`);
// cai de novo e o parceiro morre: sangra na hora e vai pro Gulag
ana.invulnUntil = 0; g.damage(ana, 200, foe, 0, false);
ok(ana.down, 'caiu de novo');
mate.invulnUntil = 0; g.kill(mate, foe, 0, false);
step(BR.DUO.alone + 0.3);
ok(!ana.alive && !ana.down && g.brSt(ana) === 'gq', `parceiro caiu de vez: Ana sangra e vai pro Gulag (${g.brSt(ana)})`);
// finalizar quem está caído (dupla de bots montada à mão)
{
  const x = [...g.ents.values()].find((e) => e.bot && e !== mate && g.brMate(e) && g.brMate(e).bot);
  const m = g.brMate(x);
  for (const e of [x, m]) { const p = g.br.players.get(e.id); p.st = 'ground'; if (!e.alive) { e.alive = true; e.hp = 100; } e.down = false; }
  x.pos = { x: sp[0] - 10, y: gy, z: sp[1] }; m.pos = { x: sp[0] - 40, y: gy, z: sp[1] }; x.invulnUntil = 0;
  const shooter = [...g.ents.values()].find((e) => e !== x && e !== m && e.alive && g.brIsland(e)) || null; // quem atira precisa estar na ilha (no avião não machuca); com a tampa removida os bots sorteiam diferente e o primeiro vivo podia estar no avião
  g.damage(x, 200, shooter, 0, false);
  ok(x.down, 'bot caiu com o parceiro de pé');
  g.damage(x, 100, shooter, 0, false);
  ok(!x.alive && !x.down, 'dá pra finalizar quem está caído');
}
const end = g.endMsg ? null : null; void end;
console.log(fails.length ? `\n${fails.length} FALHA(S)` : '\nTudo certo');
process.exit(fails.length ? 1 : 0);
