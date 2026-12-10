// Ilha Pururuca v4 (maps-ilha-pururuca.js, 200 × 152 m): geometria sem sobreposição ruim, tudo dentro do mapa,
// spawns livres e no grafo, armas de parede encostadas em parede, e o bot (A*) chega em cada POI, inclusive nos altos
// (cratera, Estação, telhado da Cadeia, telhados da Vila, torres, cabana do Pico, convés do navio, ponte do cânion).
// Uso: node test-ilha-pururuca.mjs
import { getMap, PLAY_MAPS } from './maps.js';
import { mapSolids, createPhysics } from './shared/physics.js';
import { SPEED } from './shared/rules.js';
import { buildNav } from './nav.js';
import { existsSync } from 'node:fs';
const fails = []; const ok = (c, s) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + s); if (!c) fails.push(s); };
const m = getMap('ilha-pururuca');
const [HX, HZ] = m.size, L = m.layout, at = (k) => L[k].at;
ok(m && m.id === 'ilha-pururuca', 'mapa registrado');
ok(HX === 100 && HZ === 76, `size [${m.size}] = ${HX * 2} × ${HZ * 2} m (o dobro de cada lado da v3)`);
ok(m.heavy === true && PLAY_MAPS.includes(m), 'heavy (fora do sorteio/rodízio) e escolhível no menu do mata-mata');
ok(Object.keys(L).length >= 12, `${Object.keys(L).length} POIs no layout`);

// 1) caixas
const inter = (a, b) => Math.max(0, Math.min(a[3], b[3]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[4], b[4]) - Math.max(a[1], b[1])) * Math.max(0, Math.min(a[5], b[5]) - Math.max(a[2], b[2]));
const bx = m.boxes.filter((o) => !o.ramp); const bad = [];
const cellOf = new Map(); const K = 8; // grade espacial pra não comparar tudo com tudo
bx.forEach((o, i) => { for (let gx = Math.floor(o.b[0] / K); gx <= Math.floor(o.b[3] / K); gx++) for (let gz = Math.floor(o.b[2] / K); gz <= Math.floor(o.b[5] / K); gz++) { const k = gx + ',' + gz; if (!cellOf.has(k)) cellOf.set(k, []); cellOf.get(k).push(i); } });
const seen = new Set();
for (const list of cellOf.values()) for (let p = 0; p < list.length; p++) for (let q = p + 1; q < list.length; q++) {
  const i = list[p], j = list[q], key = i < j ? i + ':' + j : j + ':' + i; if (seen.has(key)) continue; seen.add(key);
  const a = bx[i].b, c = bx[j].b, ov = [0, 1, 2].map((k) => Math.min(a[k + 3], c[k + 3]) - Math.max(a[k], c[k])); const v = inter(a, c);
  if (v > 0.02 && Math.min(...ov) > 0.36) bad.push(`${a.join(',')} × ${c.join(',')} (${v.toFixed(2)} m³)`);
}
ok(!bad.length, `${m.boxes.length} caixas sem sobreposição ruim ${bad.length} ${bad.slice(0, 4).join(' | ')}`);
const outside = m.boxes.filter((o) => o.b[0] < -HX - 0.01 || o.b[3] > HX + 0.01 || o.b[2] < -HZ - 0.01 || o.b[5] > HZ + 0.01);
ok(!outside.length, `tudo dentro dos limites do mapa ${outside.slice(0, 3).map((o) => o.b.join(',')).join(' | ')}`);
const mb = m.boxes.filter((o) => o.model);
ok(mb.length === m.models.reduce((a, x) => a + (x.collide || []).length, 0), `${m.models.length} modelos, ${mb.length} caixas de colisão (hide)`);
const srcs = [...new Set(m.models.map((x) => x.src))];
ok(srcs.length <= 24 && srcs.every((s) => existsSync(new URL(s, import.meta.url))), `${srcs.length} GLB diferentes (≤ 24), todos no repo`);
const props = m.props.filter((p) => !['decal', 'sign'].includes(p.t) && p.t !== 'hay');
ok(props.length <= 10, `${props.length} props em código (≤ 10: cada um custa várias draw calls)`);
const cores = new Set(m.boxes.filter((o) => !o.hide).map((o) => o.c));
ok(cores.size <= 26, `${cores.size} cores de caixa (≤ 26: 1 malha por cor)`);
const top = Math.max(...m.boxes.map((o) => o.b[4]));
ok(top < 30, `ponto mais alto ${top.toFixed(1)} m (o avião do BR voa a 52 m)`);

// 2) física e nav
const solids = mapSolids(m), P = createPhysics(solids, m.size, m.fall || null);
const spawns = m.spawns.map(([x, z, y = 0]) => ({ x, y: P.groundAt(x, z, y + 0.3), z }));
const t0 = performance.now();
const nav = buildNav({ hx: HX, hz: HZ, spacing: m.navSpacing || 2, collides: P.collides, groundAt: P.groundAt, solids, topAt: P.topAt, solidsAt: P.solidsAt, seeds: spawns.map((s) => [s.x, s.y, s.z]), extra: m.waypoints || [] });
const navMs = performance.now() - t0;
console.log(`nav: ${nav.good.length} nós bons de ${nav.nodes.length}, ${nav.edges} arestas, ${navMs.toFixed(0)} ms`);
ok(navMs < 15000, `grafo dos bots gera em ${(navMs / 1000).toFixed(1)} s (< 15 s no node)`);
const LAVA = m.props.filter((p) => p.t === 'decal' && p.c === '#ff5a1f');
const onLava = (x, z, y) => LAVA.some((d) => Math.abs((d.y || 0) - y) < 1 && x >= d.x0 - 0.5 && x <= d.x1 + 0.5 && z >= d.z0 - 0.5 && z <= d.z1 + 0.5);
const sbad = []; let minSp = Infinity;
spawns.forEach((s, i) => {
  const n = nav.nearest(s.x, s.y, s.z);
  if (P.collides(s.x, s.y, s.z) || !n || Math.hypot(n.x - s.x, n.z - s.z) > 2.2 || onLava(s.x, s.z, s.y)) sbad.push(`${s.x},${s.z}`);
  for (let j = i + 1; j < spawns.length; j++) minSp = Math.min(minSp, Math.hypot(s.x - spawns[j].x, s.z - spawns[j].z));
});
ok(spawns.length >= 24 && !sbad.length, `${spawns.length} spawns livres, no grafo e fora da lava ${sbad.join(' ')}`);
ok(minSp >= 10, `spawns espalhados: mínimo ${minSp.toFixed(0)} m entre dois`);

// 3) armas de parede: cada uma encostada numa parede (caixa a ≤ 0,35 m atrás dela, na altura da arma)
const gunBad = [];
for (const [id, x, z, y, yaw] of m.wallGuns) {
  const bx2 = x - Math.sin(yaw) * 0.3, bz2 = z - Math.cos(yaw) * 0.3;
  const hit = m.boxes.some((o) => !o.ramp && bx2 >= o.b[0] - 0.05 && bx2 <= o.b[3] + 0.05 && bz2 >= o.b[2] - 0.05 && bz2 <= o.b[5] + 0.05 && y >= o.b[1] - 0.05 && y <= o.b[4] + 0.6);
  const fx2 = x + Math.sin(yaw) * 0.45, fz2 = z + Math.cos(yaw) * 0.45, floor = P.groundAt(fx2, fz2, y - 0.5);
  const free = y - floor < 2.2 && !P.collides(fx2, floor + 0.02, fz2); // na frente da arma: chão a até 2,2 m abaixo dela e lugar pro corpo
  if (!hit || !free) gunBad.push(`${id}${hit ? '' : ' (sem parede)'}${free ? '' : ' (frente bloqueada)'}`);
}
ok(m.wallGuns.length >= 48 && m.wallGuns.length <= 60 && !gunBad.length, `${m.wallGuns.length} armas de parede (48–60), todas na parede ${gunBad.join(', ')}`);
ok(new Set(m.wallGuns.map((g) => g[0])).size === m.wallGuns.length, 'ids das armas únicos');
ok(m.wallGuns.filter((g) => /est-/.test(g[0])).length >= 3, `pontos nobres (est-): ${m.wallGuns.filter((g) => /est-/.test(g[0])).length}`);
ok(m.finalSpots.length >= 4, `${m.finalSpots.length} pontos de círculo final`);

// 4) bot (A*): de um spawn até cada POI, inclusive os altos
const [vx, vz] = at('vulcao'), [cx, cz] = at('cadeia'), [wx, wz] = at('vila'), [fx, fz] = at('fazenda'), [nx, nz] = at('naufragio'), [px, pz] = at('pico'), [tx, tz] = at('torre'), [kx, kz] = at('canion');
const goals = {
  'cratera (6 m)': [vx - 5, 6, vz - 2], 'borda do vulcão (12 m)': [vx + 1, 12, vz - 12], 'Estação Bacon 2º andar (15,5 m)': [vx - 2.2, 15.5, vz + 13.4], 'ponte da cratera (12 m)': [vx - 6, 12, vz + 0.2],
  'túnel de lava (0 m)': [vx - 20, 0, vz + 1], 'Cadeia: telhado (7 m)': [cx, 7, cz + 3], 'Cadeia: torre NO (6 m)': [cx - 19.4, 6, cz + 11.4], 'Cadeia: 2º andar': [cx, 3.5, cz + 5.5],
  'Vila: telhado S1 (9,6 m)': [wx - 14, 9.6, wz + 12], 'Vila: torre do relógio (13 m)': [wx + 1, 13, wz - 3.75], 'Vila: passarela longa': [wx - 13, 9.6, wz],
  'Fazendinha: mezanino (4 m)': [fx - 3, 4, fz + 4.5], 'Fazendinha: torre de grãos (13 m)': [fx + 14, 13, fz - 3.75], 'Naufrágio: convés (3,6 m)': [nx, 3.6, nz],
  'Naufrágio: porão': [nx - 3, 0, nz - 3], 'Pico Geada: cabana (8 m)': [px - 6, 8, pz + 5], 'Pico Geada: telhado da cabana (14,4 m)': [px - 3, 14.4, pz + 5],
  'Torre Vigia (16 m)': [tx, 16, tz - 3.75], 'Cânion: ponte (7 m)': [kx, 7, kz + 8], 'Cânion: garganta': [kx + 12, 0, kz - 5], 'Farol (14 m)': [at('praia')[0] + 14, 14, at('praia')[1] - 21.75],
  'Usina: mezanino': [at('usina')[0] + 4.5, 3.6, at('usina')[1] - 2], 'Acampamento: container de cima (5,2 m)': [at('acampamento')[0] + 11, 5.2, at('acampamento')[1] - 10.8],
};
for (const [name, g] of Object.entries(goals)) {
  const s = spawns[(name.length * 7) % spawns.length], pth = nav.path(s, { x: g[0], y: g[1], z: g[2] });
  const last = pth && pth[pth.length - 1];
  ok(!!pth && last && Math.abs(last.y - g[1]) < 0.6 && Math.hypot(last.x - g[0], last.z - g[2]) < 3, `bot: spawn ${m.spawns[(name.length * 7) % spawns.length]} → ${name} (${pth ? pth.length : 0} nós${last ? `, fim ${last.x.toFixed(1)},${last.y.toFixed(1)},${last.z.toFixed(1)}` : ''})`);
}

// 5) andar (física do jogo, segurando W) pelas escadas novas
function walk(name, from, pts, endY) {
  const e = { pos: { x: from[0], y: P.groundAt(from[0], from[1], from[2] ?? 30), z: from[1] }, vel: { x: 0, y: 0, z: 0 }, onGround: true };
  let i = 0, t = 0;
  while (i < pts.length && t < 60) { const [qx, qz] = pts[i], dx = qx - e.pos.x, dz = qz - e.pos.z, d = Math.hypot(dx, dz); if (d < 0.3) { i++; continue; } e.vel.x = dx / d * SPEED; e.vel.z = dz / d * SPEED; P.moveEntity(e, 1 / 60); t += 1 / 60; }
  ok(i === pts.length && Math.abs(e.pos.y - endY) < 0.15, `${name}: chega andando em ${t.toFixed(1)} s (y ${e.pos.y.toFixed(2)}, alvo ${endY}; ponto ${i}/${pts.length})`);
}
walk('escada sul do vulcão (5 → 12 m)', [vx + 1, vz - 30], [[vx + 1, vz - 22], [vx + 1, vz - 11.5]], 12);
walk('escada leste do vulcão (5 → 12 m)', [vx + 30, vz + 7], [[vx + 24, vz + 7], [vx + 10.5, vz + 7]], 12);
walk('Cadeia: escada da torre NO (0 → 6 m)', [cx - 20.5, cz - 4], [[cx - 20.5, cz + 0], [cx - 20.5, cz + 11]], 6);
walk('Naufrágio: prancha (0 → 3,6 m)', [nx, nz + 11], [[nx, nz + 8.6], [nx, nz + 1]], 3.6);
console.log(fails.length ? `\n${fails.length} FALHA(S)` : '\nTUDO OK'); process.exit(fails.length ? 1 : 0);
