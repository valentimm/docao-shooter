// Estruturas complexas (DOC-18): step-up da física, geradores (shared/structures.js), relevo (ramp.hf)
// e a Ilha Pururuca (mapa com relevo que fica; a Forja de Hefesto saiu em 23/12/2026): escada, túnel, ponte e A* dos bots.
// Uso: node test-estruturas.mjs
import { getMap, MAPS, PLAY_MAPS } from './maps.js';
import { mapSolids, createPhysics, hfTop } from './shared/physics.js';
import { SPEED, BOT_SPEED, STEP, JUMP } from './shared/rules.js';
import { stairs, spiralStairs, terrain, bridge } from './shared/structures.js';
import { buildNav } from './nav.js';
const fails = []; const ok = (c, s) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + s); if (!c) fails.push(s); };
const ent = (x, y, z) => ({ pos: { x, y, z }, vel: { x: 0, y: 0, z: 0 }, onGround: true });

// anda seguindo pontos [x, z] (ou [x, z, 'pula'] = pula quando parado na frente de algo), 60 Hz
function walk(P, e, pts, { speed = SPEED, max = 90, jumpy = false } = {}) {
  let i = 0, t = 0, stuck = 0, last = { ...e.pos };
  while (i < pts.length && t < max) {
    const [tx, tz] = pts[i], dx = tx - e.pos.x, dz = tz - e.pos.z, d = Math.hypot(dx, dz);
    if (d < 0.25) { i++; continue; }
    e.vel.x = dx / d * speed; e.vel.z = dz / d * speed;
    if (jumpy && e.onGround && stuck > 3) { e.vel.y = JUMP; e.onGround = false; stuck = 0; }
    P.moveEntity(e, 1 / 60); t += 1 / 60;
    if (Math.hypot(e.pos.x - last.x, e.pos.z - last.z) < 0.02) stuck++; else stuck = 0; last = { ...e.pos };
  }
  return { done: i === pts.length, t, i };
}
const fmt = (e) => `(${e.pos.x.toFixed(1)}, ${e.pos.y.toFixed(2)}, ${e.pos.z.toFixed(1)})`;

// ---------- 1) step-up: o que a física já faz (STEP = 0,45 m), num mapa de teste ----------
{
  const mk = (h) => { const m = { size: [20, 20], boxes: [{ b: [2, 0, -3, 6, h, 3] }] }; return createPhysics(mapSolids(m), m.size); };
  for (const [h, up] of [[0.3, true], [0.45, true], [0.5, false], [1.0, false], [1.6, false]]) {
    const P = mk(h), e = ent(0, 0, 0); walk(P, e, [[4, 0]], { max: 3 });
    const climbed = Math.abs(e.pos.y - h) < 1e-3 && e.pos.x > 3;
    ok(climbed === up, `degrau de ${h} m: ${up ? 'sobe andando' : 'bloqueia (precisa pular)'} → pos ${fmt(e)}`);
  }
  // escada stairs(): 10 degraus de 0,3 m sobe andando até 3 m, e desce
  const st = stairs({ x0: 0, z0: -1, x1: 4.2, z1: 1, y0: 0, y1: 3, axis: 'x', dir: 1 });
  const m = { size: [20, 20], boxes: [...st.filter((o) => o.b), { b: [4.2, 0, -1, 8, 3, 1] }] }, P = createPhysics(mapSolids(m), m.size);
  const e = ent(-2, 0, 0); const r = walk(P, e, [[7, 0]], { max: 4 });
  ok(r.done && Math.abs(e.pos.y - 3) < 1e-3, `stairs(): sobe 10 degraus andando até 3 m em ${r.t.toFixed(2)} s ${fmt(e)}`);
  const r2 = walk(P, e, [[-3, 0]], { max: 4 });
  ok(r2.done && Math.abs(e.pos.y) < 1e-3, `stairs(): desce andando até o chão ${fmt(e)}`);
  ok(st.filter((o) => o.b).length === 10 && st.filter((o) => o.wp).length >= 3, `stairs(): 10 caixas + nós do grafo a cada ≤ 2 m (${st.filter((o) => o.wp).length})`);
  // bot mais lento (BOT_SPEED) também sobe
  const eb = ent(-2, 0, 0); walk(P, eb, [[7, 0]], { speed: BOT_SPEED, max: 4 }); ok(Math.abs(eb.pos.y - 3) < 1e-3, 'stairs(): bot (BOT_SPEED) sobe');
  // cliente e servidor usam a MESMA física (shared/physics.js): dois createPhysics com os mesmos sólidos dão a mesma trajetória
  const P2 = createPhysics(mapSolids(m), m.size), a = ent(-2, 0, 0.3), b = ent(-2, 0, 0.3); const ta = [], tb = [];
  for (let k = 0; k < 90; k++) { for (const [p, q, tr] of [[P, a, ta], [P2, b, tb]]) { q.vel.x = SPEED; q.vel.z = 0; p.moveEntity(q, 1 / 60); tr.push(q.pos.y.toFixed(5)); } }
  ok(ta.join() === tb.join(), 'step-up determinístico: duas instâncias da física (cliente × servidor) dão o mesmo y quadro a quadro');
  // 20 Hz (passo do servidor) chega no mesmo topo
  const c20 = ent(-2, 0, 0); for (let k = 0; k < 26; k++) { c20.vel.x = SPEED; c20.vel.z = 0; P.moveEntity(c20, 1 / 20); }
  ok(Math.abs(c20.pos.y - 3) < 1e-3, `step-up a 20 Hz (servidor) também sobe a escada ${fmt(c20)}`);
}

// ---------- 2) relevo (ramp.hf): topo bilinear, anda na encosta, raio acerta a encosta ----------
{
  const cells = terrain({ x0: -10, z0: -10, x1: 10, z1: 10, cell: 2, height: (x, z) => Math.max(0, 4 - Math.hypot(x, z) * 0.5) });
  const s = cells.find((o) => o.b[0] === 0 && o.b[2] === 0);
  ok(!!s && s.ramp.hf.length === 4, 'terrain(): célula com 4 alturas de canto');
  const so = { min: { x: s.b[0], y: s.b[1], z: s.b[2] }, max: { x: s.b[3], y: s.b[4], z: s.b[5] }, ramp: s.ramp };
  ok(Math.abs(hfTop(so, 0, 0) - s.ramp.hf[0]) < 1e-9 && Math.abs(hfTop(so, 2, 2) - s.ramp.hf[3]) < 1e-9, 'hfTop(): bate nos cantos');
  const m = { size: [20, 20], boxes: cells }, P = createPhysics(mapSolids(m), m.size);
  const e = ent(-9, 0, 0.3); const r = walk(P, e, [[0, 0.3]], { max: 4 });
  ok(r.done && e.pos.y > 3.5, `anda morro acima até o topo (y ${e.pos.y.toFixed(2)})`);
  const hit = P.rayWorld({ x: -9, y: 1.0, z: 0.3 }, { x: 1, y: 0, z: 0 }, 30);
  ok(hit !== null && hit > 1 && hit < 7, `tiro horizontal a 1 m bate na encosta (t = ${hit && hit.toFixed(2)} m)`);
  const down = P.rayWorld({ x: 0.5, y: 10, z: 0.5 }, { x: 0, y: -1, z: 0 }, 30), gy = P.groundAt(0.5, 0.5, 10);
  ok(down !== null && Math.abs(10 - down - gy) < 0.02, `tiro de cima pra baixo para no relevo (${(10 - down).toFixed(3)} × chão ${gy.toFixed(3)})`);
}

// ---------- 3) Ilha Pururuca: o mapa com relevo que fica (a Forja de Hefesto, mapa-vitrine das estruturas, saiu em 23/12/2026) ----------
const m = getMap('ilha-pururuca');
ok(m && m.id === 'ilha-pururuca' && m.heavy === true, 'Ilha Pururuca registrada e heavy (fora do sorteio/rodízio)');
ok(PLAY_MAPS.includes(m), 'escolhível no menu do mata-mata');
const solids = mapSolids(m), P = createPhysics(solids, m.size, m.fall || null);
const nT = m.boxes.filter((o) => o.terrain).length, nS = m.boxes.filter((o) => o.stair).length;
const nHf = solids.filter((s) => s.ramp && s.ramp.hf).length;
console.log('ilha: ' + m.boxes.length + ' caixas (' + nT + ' de relevo, ' + nS + ' degraus/patamares), ' + nHf + ' sólidos de relevo (ramp.hf)');
ok(nHf > 500, 'relevo presente: ' + nHf + ' sólidos com ramp.hf');
const [vx, vz] = m.layout.vulcao.at;
const spawns = m.spawns.map(([x, z, y = 0]) => ({ x, y: P.groundAt(x, z, y + 0.3), z }));
ok(spawns.every((s) => !P.collides(s.x, s.y, s.z)), spawns.length + ' spawns livres');

// rota do sopé até a borda (12 m)
{
  const e = ent(vx + 1, P.groundAt(vx + 1, vz - 30, 30), vz - 30); const w = walk(P, e, [[vx + 1, vz - 22], [vx + 1, vz - 11.5]], { max: 60 });
  ok(w.done && Math.abs(e.pos.y - 12) < 0.35, 'escada sul do vulcão: chega na borda (12 m) andando em ' + w.t.toFixed(1) + ' s ' + fmt(e) + ' (ponto ' + w.i + '/2)');
}
// túnel: atravessa no chão, com teto
{
  const e = ent(vx - 31, P.groundAt(vx - 31, vz + 1.2, 30), vz + 1.2); const w = walk(P, e, [[vx + 31, vz + 1.2]], { max: 30 });
  ok(w.done && Math.abs(e.pos.y) < 0.6, 'túnel: atravessa o vulcão de oeste a leste no chão em ' + w.t.toFixed(1) + ' s ' + fmt(e));
  ok(P.ceilingAt(vx - 18, vz + 1.5, 2.0) < 6 && P.ceilingAt(vx, vz + 1.5, 2.0) < 6, 'túnel tem teto (' + P.ceilingAt(vx - 18, vz + 1.5, 2).toFixed(1) + ' m e ' + P.ceilingAt(vx, vz + 1.5, 2).toFixed(1) + ' m)');
}
// ponte da cratera
{
  const e = ent(vx - 12, 12, vz + 0.2); const w = walk(P, e, [[vx + 12, vz + 0.2]], { max: 15 }); ok(w.done && Math.abs(e.pos.y - 12) < 0.6, 'ponte suspensa: atravessa a cratera de oeste a leste ' + fmt(e));
}

// ---------- 4) bots: grafo e A* ----------
const t0 = performance.now();
const nav = buildNav({ hx: m.size[0], hz: m.size[1], spacing: m.navSpacing || 2, collides: P.collides, groundAt: P.groundAt, solids, topAt: P.topAt, solidsAt: P.solidsAt, seeds: spawns.map((s) => [s.x, s.y, s.z]), extra: m.waypoints || [] });
const navMs = performance.now() - t0;
console.log('nav: ' + nav.good.length + ' nós bons de ' + nav.nodes.length + ', ' + nav.edges + ' arestas, ' + navMs.toFixed(0) + ' ms');
ok(navMs < 15000, 'grafo dos bots gera em ' + navMs.toFixed(0) + ' ms');
const goals = {
  'cratera (6 m)': [vx - 5, 6, vz - 2],
  'borda do vulcão (12 m)': [vx + 1, 12, vz - 12],
  'ponte da cratera (12 m)': [vx - 6, 12, vz + 0.2],
  'túnel de lava (0 m)': [vx - 20, 0, vz + 1],
};
for (const [name, g] of Object.entries(goals)) {
  const s = spawns[0];
  const p = nav.path({ x: s.x, y: s.y, z: s.z }, { x: g[0], y: g[1], z: g[2] });
  const end = p && p[p.length - 1];
  ok(!!p && Math.abs(end.y - g[1]) < 0.6 && Math.hypot(end.x - g[0], end.z - g[2]) < 3, 'A* do bot: ' + name + ' (' + (p ? p.length : 0) + ' nós' + (end ? ', fim ' + end.x.toFixed(1) + ',' + end.y.toFixed(1) + ',' + end.z.toFixed(1) : '') + ')');
}

// ---------- 5) mapas antigos: escadas de sempre continuam iguais ----------
for (const id of ['morro-leitao']) { // a Ilha Pururuca v4 passou a usar relevo (vulcão e cânion): coberta por test-ilha-pururuca.mjs
  const mm = getMap(id); if (!mm || mm.id !== id) continue;
  const PP = createPhysics(mapSolids(mm), mm.size, mm.fall || null);
  ok(mapSolids(mm).every((s) => !(s.ramp && s.ramp.hf)), `${id}: nenhum sólido de relevo (nada muda pra ele)`);
}
console.log(fails.length ? `\n${fails.length} FALHA(S)` : '\nTUDO OK'); process.exit(fails.length ? 1 : 0);
