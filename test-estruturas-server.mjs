// Ilha Pururuca no servidor (server/src/game.js; a Forja de Hefesto saiu em 23/12/2026): a sala monta com o mapa de relevo, o grafo dos bots sai do
// mapSolids e os bots (física do servidor a 20 Hz) andam pelo vulcão sem ficar presos dentro do relevo.
// Uso: node test-estruturas-server.mjs
import { Game } from './server/src/game.js';
const fails = []; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + m); if (!c) fails.push(m); };
const t0 = performance.now();
const g = new Game({ code: 'LAB1', map: 'ilha-pururuca', max: 10, fillBots: true, mode: 'dm' }, { send() {}, broadcast() {}, startLoop() {}, stopLoop() {} });
let fake = 1000; g.now = () => fake; const a = g.join({ name: 'Ana' }).ent; g.welcome(a); g.onMessage(a.id, { t: 'start' }); a.connected = true;
console.log(`sala montada em ${(performance.now() - t0).toFixed(0)} ms; nav ${g.nav.good.length} nós`);
ok(g.map.id === 'ilha-pururuca', 'sala abriu na Ilha Pururuca');
ok(g.nav.good.length > 1000, `grafo dos bots no servidor: ${g.nav.good.length} nós`);
const bots = [...g.ents.values()].filter((e) => e.bot);
ok(bots.length >= 3, `${bots.length} bots na sala`);
a.invulnUntil = 1e12; a.pos = { x: 0, y: -50, z: 0 }; // a Ana fica fora do caminho
let maxY = 0, inside = 0, stuck = 0, maxRun = 0; const run = new Map(), tick0 = performance.now(), N = 20 * 90;
for (let i = 0; i < N; i++) {
  fake += 0.05; g.tick();
  for (const b of bots) {
    const o = b.alive && g.P.overlapping(b.pos.x, b.pos.y, b.pos.z, 0.05); if (b.alive) maxY = Math.max(maxY, b.pos.y);
    if (o) { inside++; run.set(b, (run.get(b) || 0) + 1); maxRun = Math.max(maxRun, run.get(b)); if (run.get(b) === 10) { stuck++; console.log(`info  bot preso em ${b.pos.x.toFixed(2)},${b.pos.y.toFixed(2)},${b.pos.z.toFixed(2)}`); } } else run.set(b, 0);
  }
}
const msTick = (performance.now() - tick0) / N;
console.log(`info  amostras de corpo encostado por dentro de uma caixa por 1 tick (queda na beirada, depenetrate resolve): ${inside}, maior sequência ${maxRun} ticks`);
ok(stuck === 0, `nenhum bot preso dentro do relevo/caixas (10+ ticks seguidos = 0,5 s) em 90 s`);
ok(maxY > 5, `bots sobem no vulcão (mais alto: ${maxY.toFixed(1)} m)`);
ok(msTick < 10, `tick do servidor com bots na Ilha: ${msTick.toFixed(2)} ms`);
console.log(fails.length ? `\n${fails.length} FALHA(S)` : '\nTUDO OK'); process.exit(fails.length ? 1 : 0);
