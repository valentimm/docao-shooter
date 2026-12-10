// Ilha Pururuca no servidor (server/src/game.js) com as escadas novas: 9 bots por 120 s a 20 Hz.
// Os bots precisam subir (pelo menos o terraço de 4 m do vulcão) e nenhum pode ficar parado
// por 4 s ou mais encostado numa escada. Uso: node test-ilha-escadas-server.mjs
import { Game } from './server/src/game.js';
const fails = []; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + m); if (!c) fails.push(m); };
const g = new Game({ code: 'ILHA', map: 'ilha-pururuca', max: 10, fillBots: true, mode: 'dm' }, { send() {}, broadcast() {}, startLoop() {}, stopLoop() {} });
let fake = 1000; g.now = () => fake; const a = g.join({ name: 'Ana' }).ent; g.welcome(a); g.onMessage(a.id, { t: 'start' }); a.connected = true;
a.invulnUntil = 1e12; a.pos = { x: 0, y: -50, z: 0 };
const bots = [...g.ents.values()].filter((e) => e.bot);
const degraus = g.map.boxes.filter((o) => o.stair).map((o) => o.b);
const perto = (p) => degraus.some((b) => p.x > b[0] - 1.2 && p.x < b[3] + 1.2 && p.z > b[2] - 1.2 && p.z < b[5] + 1.2 && p.y > b[1] - 0.5 && p.y < b[4] + 2.5);
ok(bots.length >= 3, `${bots.length} bots na sala`);
const last = new Map(), still = new Map(); let maxY = 0, travados = 0, naEscada = 0, nivel = new Set(); const t0 = performance.now(), N = 20 * 120;
for (let i = 0; i < N; i++) {
  fake += 0.05; g.tick();
  for (const b of bots) {
    if (!b.alive) { still.set(b, 0); continue; }
    maxY = Math.max(maxY, b.pos.y); nivel.add(Math.round(b.pos.y)); const p = last.get(b);
    if (perto(b.pos)) naEscada++;
    if (p && Math.hypot(b.pos.x - p.x, b.pos.z - p.z) < 0.02 && Math.abs(b.pos.y - p.y) < 0.02) { still.set(b, (still.get(b) || 0) + 1); if (still.get(b) === 80 && perto(b.pos)) { travados++; console.log(`info  bot parado 4 s na escada em ${b.pos.x.toFixed(1)},${b.pos.y.toFixed(1)},${b.pos.z.toFixed(1)}`); } } else still.set(b, 0);
    last.set(b, { x: b.pos.x, y: b.pos.y, z: b.pos.z });
  }
}
const ms = (performance.now() - t0) / N;
console.log(`info  bots passaram ${naEscada} ticks (de ${N * bots.length}) em cima ou ao lado de escadas; andares vistos: ${[...nivel].sort((x, y) => x - y).join(',')}`);
// na ilha em rampas os bots também só chegavam nos 4–5 m em 120 s (passeiam pelo mapa todo); aqui é piso, não meta
ok(maxY >= 4, `bots sobem pelas escadas (mais alto: ${maxY.toFixed(1)} m)`);
ok(naEscada > 200, `bots usam as escadas (${naEscada} ticks perto delas)`);
ok(travados === 0, `nenhum bot parado 4 s encostado numa escada (${travados})`);
ok(ms < 10, `tick do servidor na Ilha: ${ms.toFixed(2)} ms`);
console.log(fails.length ? `\n${fails.length} FALHA(S)` : '\nTUDO OK'); process.exit(fails.length ? 1 : 0);
