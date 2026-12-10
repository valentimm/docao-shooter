// Ilha Pururuca (maps-ilha-pururuca.js): geometria sem sobreposição ruim, spawns livres e no grafo,
// subir andando até a cratera do vulcão (y = 8) por dois lados, nav do tamanho do mapa e caixas dos modelos GLB.
// Uso: node test-ilha-pururuca.mjs
import { getMap, PLAY_MAPS } from './maps.js';
import { mapSolids, createPhysics } from './shared/physics.js';
import { SPEED } from './shared/rules.js';
import { buildNav } from './nav.js';
import { existsSync } from 'node:fs';
const fails = []; const ok = (c, s) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + s); if (!c) fails.push(s); };
const m = getMap('ilha-pururuca');
ok(m && m.id === 'ilha-pururuca', 'mapa registrado');
ok(m.size[0] === 50 && m.size[1] === 38, 'size [50, 38] = 100 × 76 m (~30% da v2)');
ok(m.heavy === true && PLAY_MAPS.includes(m), 'heavy (fora do sorteio/rodízio) e escolhível no menu do mata-mata');

// 1) caixas: nenhuma interseção de volume entre caixas (rampas são cunhas e ficam de fora; laje de 0,35 m encaixada na parede do building() é do helper)
const inter = (a, b) => Math.max(0, Math.min(a[3], b[3]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[4], b[4]) - Math.max(a[1], b[1])) * Math.max(0, Math.min(a[5], b[5]) - Math.max(a[2], b[2]));
const bx = m.boxes; let bad = [];
for (let i = 0; i < bx.length; i++) for (let j = i + 1; j < bx.length; j++) { if (bx[i].ramp || bx[j].ramp) continue; const a = bx[i].b, c = bx[j].b, ov = [0, 1, 2].map((k) => Math.min(a[k + 3], c[k + 3]) - Math.max(a[k], c[k])); const v = inter(a, c); if (v > 0.02 && Math.min(...ov) > 0.36) bad.push(`${bx[i].b.join(',')} × ${bx[j].b.join(',')} (${v.toFixed(2)} m³)`); }
ok(!bad.length, `${bx.length} caixas sem sobreposição ruim ${bad.slice(0, 3).join(' | ')}`);
const outside = bx.filter((o) => o.b[0] < -50 || o.b[3] > 50 || o.b[2] < -38 || o.b[5] > 38);
ok(!outside.length, 'tudo dentro dos limites do mapa');
const mb = bx.filter((o) => o.model);
ok(m.models.length >= 100 && mb.length === m.models.reduce((a, x) => a + (x.collide || []).length, 0), `${m.models.length} modelos Kenney, ${mb.length} caixas de colisão (hide)`);
ok(m.models.every((x) => (x.collide || []).length <= 3), 'cada modelo tem no máximo 3 caixas de colisão');
const srcs = [...new Set(m.models.map((x) => x.src))];
ok(srcs.every((s) => existsSync(new URL(s, import.meta.url))), `${srcs.length} GLB diferentes, todos no repo`);
ok(srcs.every((s) => existsSync(new URL(s.replace(/[^/]+$/, 'License.txt'), import.meta.url))), 'cada pack de modelo tem License.txt');
const props = m.props.filter((p) => !['decal', 'sign'].includes(p.t));
ok(props.length <= 40, `${props.length} props do jogo (≤ 40, regra do referencia.md) + ${m.models.length} modelos instanciados`);

// 2) física e nav
const solids = mapSolids(m), P = createPhysics(solids, m.size, m.fall || null);
const spawns = m.spawns.map(([x, z, y = 0]) => ({ x, y: P.groundAt(x, z, y + 0.3), z }));
const t0 = performance.now();
const nav = buildNav({ hx: m.size[0], hz: m.size[1], spacing: m.navSpacing || 2, collides: P.collides, groundAt: P.groundAt, solids, topAt: P.topAt, solidsAt: P.solidsAt, seeds: spawns.map((s) => [s.x, s.y, s.z]), extra: m.waypoints || [] });
const navMs = performance.now() - t0;
console.log(`nav: ${nav.good.length} nós bons de ${nav.nodes.length}, ${nav.edges} arestas, ${navMs.toFixed(0)} ms`);
ok(navMs < 8000, `grafo dos bots gera em ${(navMs / 1000).toFixed(1)} s (< 8 s)`);
const LAVA = m.props.filter((p) => p.t === 'decal' && p.c === '#ff5a1f');
const onLava = (x, z, y) => LAVA.some((d) => Math.abs((d.y || 0) - y) < 1 && x >= d.x0 - 0.5 && x <= d.x1 + 0.5 && z >= d.z0 - 0.5 && z <= d.z1 + 0.5);
const sbad = []; let minSp = Infinity;
spawns.forEach((s, i) => {
  const n = nav.nearest(s.x, s.y, s.z);
  if (P.collides(s.x, s.y, s.z) || !n || Math.hypot(n.x - s.x, n.z - s.z) > 2.2 || onLava(s.x, s.z, s.y)) sbad.push(`${s.x},${s.z}`);
  for (let j = i + 1; j < spawns.length; j++) minSp = Math.min(minSp, Math.hypot(s.x - spawns[j].x, s.z - spawns[j].z));
});
ok(spawns.length >= 20 && !sbad.length, `${spawns.length} spawns livres, no grafo e fora da lava ${sbad.join(' ')}`);
ok(minSp >= 10, `spawns espalhados: mínimo ${minSp.toFixed(0)} m entre dois`);
const crater = nav.good.filter((n) => n.y > 7.9 && n.y < 8.5 && Math.abs(n.x) < 8.5 && n.z > -4.5 && n.z < 8.5);
ok(crater.length > 10, `cratera (y = 8) faz parte do grafo dos bots: ${crater.length} nós alcançáveis dos spawns`);
const est2 = nav.good.filter((n) => n.y > 11 && n.y < 11.6 && Math.abs(n.x) < 3.5 && n.z > 3.5 && n.z < 8.5);
ok(est2.length > 0, `2º andar da Estação Bacon (y = 11,2) alcançável pela escada: ${est2.length} nós`);

// 3) andar (física do jogo, segurando W na velocidade de corrida) do spawn até a cratera, pelos dois lados
function walk(name, from, pts) {
  const e = { pos: { x: from[0], y: P.groundAt(from[0], from[1], 0.3), z: from[1] }, vel: { x: 0, y: 0, z: 0 }, onGround: true };
  let i = 0, t = 0, maxY = 0;
  while (i < pts.length && t < 90) {
    const [tx, tz] = pts[i], dx = tx - e.pos.x, dz = tz - e.pos.z, d = Math.hypot(dx, dz);
    if (d < 0.3) { i++; continue; }
    e.vel.x = dx / d * SPEED; e.vel.z = dz / d * SPEED; P.moveEntity(e, 1 / 60); t += 1 / 60; maxY = Math.max(maxY, e.pos.y);
  }
  const inCrater = Math.abs(e.pos.x) < 8.5 && e.pos.z > -4.5 && e.pos.z < 8.5 && Math.abs(e.pos.y - 8) < 0.1;
  ok(i === pts.length && inCrater, `${name}: chega na cratera andando em ${t.toFixed(1)} s (pos ${e.pos.x.toFixed(1)}, ${e.pos.y.toFixed(1)}, ${e.pos.z.toFixed(1)}; ponto ${i}/${pts.length})`);
}
// sul/oeste: spawn do deserto → rampa sul (0→4) → terraço sul → rampa oeste ao longo do terraço (4→8) → vão oeste da cratera
walk('lado sul/oeste', [-14, -15], [[0, -20], [0, -8.5], [-11, -8.5], [-11, -1.6], [-11, 5.6], [-7.5, 5.6], [-7.5, 2]]);
// norte/leste: spawn do norte → estrada norte → rampa norte (0→4) → terraço leste → rampa leste ao longo do terraço (4→8) → vão leste
walk('lado norte/leste', [6, 37], [[1.5, 36], [1.5, 22], [0, 22], [0, 12.5], [11, 12.5], [13.5, 10], [13.5, -1.8], [11, -1.8], [11, 5.6], [7.5, 5.6], [7.5, 2]]);
// Pico Geada: chão → 3 → 6 → 9 m
{
  const e = { pos: { x: -27, y: 0, z: 14 }, vel: { x: 0, y: 0, z: 0 }, onGround: true }; const pts = [[-20.5, 22], [-20.5, 29], [-36, 29], [-37.6, 28.2], [-43.6, 28.2], [-43.4, 31]];
  let i = 0, t = 0; while (i < pts.length && t < 60) { const [tx, tz] = pts[i], dx = tx - e.pos.x, dz = tz - e.pos.z, d = Math.hypot(dx, dz); if (d < 0.3) { i++; continue; } e.vel.x = dx / d * SPEED; e.vel.z = dz / d * SPEED; P.moveEntity(e, 1 / 60); t += 1 / 60; }
  ok(i === pts.length && Math.abs(e.pos.y - 9) < 0.1, `Pico Geada: sobe andando até o pico (y ${e.pos.y.toFixed(1)}) em ${t.toFixed(1)} s`);
}

// 4) bot: o A* acha caminho de um spawn até a cratera
const pth = nav.path(spawns[9], { x: -6, y: 8, z: 2 });
ok(!!pth && pth.length > 5 && pth[pth.length - 1].y > 7.9, `bot acha caminho do spawn (${m.spawns[9]}) até a cratera (${pth ? pth.length : 0} nós)`);
console.log(fails.length ? `\n${fails.length} FALHA(S)` : '\nTUDO OK'); process.exit(fails.length ? 1 : 0);
