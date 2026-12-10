// Estruturas complexas (DOC-18): step-up da física, geradores (shared/structures.js), relevo (ramp.hf)
// e o mapa-vitrine Forja de Hefesto: subir andando por mais de um caminho, túnel, ponte, cavernas e A* dos bots.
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

// ---------- 3) Forja de Hefesto ----------
const m = getMap('forja-hefesto');
ok(m && m.id === 'forja-hefesto' && m.heavy === true, 'mapa-vitrine registrado e heavy (fora do sorteio/rodízio)');
ok(PLAY_MAPS.includes(m), 'escolhível no menu do mata-mata');
const solids = mapSolids(m), P = createPhysics(solids, m.size, m.fall || null);
const nT = m.boxes.filter((o) => o.terrain).length, nS = m.boxes.filter((o) => o.stair).length;
console.log(`forja: ${m.boxes.length} caixas (${nT} células de relevo, ${nS} degraus/patamares), ${m.waypoints.length} nós extras`);
const outside = m.boxes.filter((o) => o.b[0] < -36 || o.b[3] > 36 || o.b[2] < -36 || o.b[5] > 36);
ok(!outside.length, 'tudo dentro dos limites');
const spawns = m.spawns.map(([x, z]) => ({ x, y: P.groundAt(x, z, 20), z }));
ok(spawns.every((s) => !P.collides(s.x, s.y, s.z)), `${spawns.length} spawns livres`);

// rotas do chão até a borda (12 m) — cada uma por um caminho diferente
const routes = {
  'escadaria zigue-zague (oeste)': { from: [-31, -6], pts: [[-20, -6], [-18, -6], [-18, 3.9], [-16, 3.9], [-16, -5.9], [-14, -5.9], [-14, 2.6], [-11, 2.6]], y: 12 },
  'trilha de relevo (sudeste)': { from: [27, -27], pts: [[11, -11]], y: 12 },
  'túnel → torre-caracol → ponte': { from: [-31, 1.2], pts: [[1.3, 1.2], [1.3, -2.15], [-1.85, -2.15], [-1.85, -5.85], [1.85, -5.85], [1.85, -2.15], [-1.85, -2.15], [-1.85, -5.85], [1.85, -5.85], [1.85, -2.15], [-1.85, -2.15], [-1.85, 0.2], [-12, 0.2]], y: 12 },
};
for (const [name, r] of Object.entries(routes)) {
  const e = ent(r.from[0], P.groundAt(r.from[0], r.from[1], 20), r.from[1]); const w = walk(P, e, r.pts, { max: 60 });
  ok(w.done && Math.abs(e.pos.y - r.y) < 0.35, `${name}: chega no alto andando em ${w.t.toFixed(1)} s ${fmt(e)} (ponto ${w.i}/${r.pts.length})`);
}
// parkour (norte): só pulando
{
  const e = ent(9, 5, 20.5); const w = walk(P, e, [[9, 19.5], [8, 18.3], [10, 17.4], [8, 16.5], [10, 15.6], [8, 14.7], [10, 13.8], [9.5, 12.4]], { max: 30, jumpy: true });
  ok(w.done && e.pos.y > 11.5, `parkour norte: sobe pulando do patamar (5 m) à borda ${fmt(e)} em ${w.t.toFixed(1)} s`);
  const e2 = ent(9, 5, 20.5); walk(P, e2, [[9, 19.5], [8, 18.3]], { max: 4 }); ok(e2.pos.y < 5.1, `parkour norte: sem pular não sobe no 1º pilar (1 m) ${fmt(e2)}`);
}
// torre: sai na cratera (6 m) pela porta oeste
{
  const e = ent(1.3, 0, 1.2); const w = walk(P, e, [[1.3, -2.15], [-1.85, -2.15], [-1.85, -5.85], [1.85, -5.85], [1.85, -2.15], [-1.85, -2.15], [-1.85, -3.8], [-5, -3.8]], { max: 30 });
  ok(w.done && Math.abs(e.pos.y - 6) < 0.05, `torre: sai na cratera (6 m) pela porta oeste ${fmt(e)}`);
}
// túnel e cavernas: atravessa no chão, com teto
{
  const e = ent(-31, 0, 1.2); const w = walk(P, e, [[31, 1.2]], { max: 20 });
  ok(w.done && Math.abs(e.pos.y) < 0.01, `túnel: atravessa o vulcão de oeste a leste no chão em ${w.t.toFixed(1)} s ${fmt(e)}`);
  ok(P.ceilingAt(-20, 1, 2.0) < 4 && P.ceilingAt(0, 1.5, 2.0) < 4, `túnel tem teto (${P.ceilingAt(-20, 1, 2).toFixed(1)} m e ${P.ceilingAt(0, 1.5, 2).toFixed(1)} m)`);
  const up = P.rayWorld({ x: -18, y: 1.5, z: 1 }, { x: 0, y: 1, z: 0 }, 30); ok(up !== null && up < 2, 'tiro pra cima no túnel bate no teto');
  const cs = ent(7, P.groundAt(7, -33, 9), -33); const ws = walk(P, cs, [[7, 0.5]], { max: 20 }); ok(ws.done && Math.abs(cs.pos.y) < 0.01, `caverna sul: entra pelo sopé e cai no túnel ${fmt(cs)}`);
  const cn = ent(-7, P.groundAt(-7, 33, 9), 33); const wn = walk(P, cn, [[-7, 1.5]], { max: 20 }); ok(wn.done && Math.abs(cn.pos.y) < 0.01, `caverna norte: entra pelo sopé e cai no túnel ${fmt(cn)}`);
  ok(P.ceilingAt(7, -12, 2) < 4 && P.ceilingAt(-7, 14, 2) < 4, 'cavernas têm teto');
}
// ponte e passarela
{
  const e = ent(-12, 12, 0.2); const w = walk(P, e, [[12, 0.2]], { max: 10 }); ok(w.done && Math.abs(e.pos.y - 12) < 0.05, `ponte suspensa: atravessa a cratera de oeste a leste ${fmt(e)}`);
  let minY = 99; { const e2 = ent(-12, 12, 0.2); for (let k = 0; k < 300; k++) { e2.vel.x = SPEED; e2.vel.z = 0; P.moveEntity(e2, 1 / 60); if (e2.pos.x > -9 && e2.pos.x < 9) minY = Math.min(minY, e2.pos.y); } }
  ok(minY > 11.5 && minY < 11.95, `ponte tem barriga (desce até ${minY.toFixed(2)} m no meio) e o corpo segue no tabuado`);
  const c = ent(-9.1, 12, -9.1); const wc = walk(P, c, [[9.1, -9.1], [9.1, 9.1], [-9.1, 9.1], [-9.1, -9.1]], { max: 20 }); ok(wc.done && Math.abs(c.pos.y - 12) < 0.05, `passarela em anel: dá a volta inteira na borda ${fmt(c)}`);
  const rail = P.rayWorld({ x: -9.1, y: 12.5, z: -5 }, { x: 1, y: 0, z: 0 }, 5); ok(rail !== null && rail < 1.2, 'guarda-corpo da passarela segura tiro baixo (cobertura agachado)');
}
// mirante: 2 andares + sacada
{
  const e = ent(0, 12, 9.1); const w = walk(P, e, [[0, 11.8], [-2.5, 14.75], [3.2, 14.75], [3.0, 13.5], [-2.2, 13.5], [-2.2, 15.2], [-2.2, 16.9]], { max: 15 });
  ok(w.done && Math.abs(e.pos.y - 15.5) < 0.05, `mirante: entra, sobe a escada de degraus e sai na sacada (15,5 m) ${fmt(e)}`);
}
// lugares sem mexer: o paredão de 7 m não sobe andando
{
  const e = ent(-22, P.groundAt(-22, -14, 20), -14); walk(P, e, [[-10, -10]], { max: 6 });
  ok(e.pos.y < 6, `paredão (oeste, fora da escadaria) não sobe andando ${fmt(e)}`);
}

// paredão: nem pulando sem parar (escorrega e não firma o pé pra pular de novo)
for (const [sx, sz, tx, tz] of [[-18, -14, -10, -10], [0, -19, 0, -11], [-17, 10, -10, 8]]) {
  const e = ent(sx, P.groundAt(sx, sz, 20), sz); let maxY = 0;
  for (let k = 0; k < 60 * 12; k++) { const dx = tx - e.pos.x, dz = tz - e.pos.z, d = Math.hypot(dx, dz); if (d < 0.3) break; e.vel.x = dx / d * SPEED; e.vel.z = dz / d * SPEED; if (e.onGround) { e.vel.y = JUMP; e.onGround = false; } P.moveEntity(e, 1 / 60); maxY = Math.max(maxY, e.pos.y); }
  ok(maxY < 9 && e.pos.y < 8, `paredão em (${sx}, ${sz}) não sobe nem pulando sem parar (máx ${maxY.toFixed(1)} m)`);
}
{ const e = ent(-12, 12, -3); e.pos.x = -8; e.pos.y = P.groundAt(-8, -3, 12); for (let k = 0; k < 120; k++) { e.vel.x = 0; e.vel.z = 0; P.moveEntity(e, 1 / 60); }
  ok(e.pos.y < 6.5, `quem cai na parede de dentro da cratera escorrega até o fundo (${fmt(e)})`); }

// ---------- 4) bots: grafo e A* ----------
const t0 = performance.now();
const nav = buildNav({ hx: m.size[0], hz: m.size[1], spacing: m.navSpacing || 2, collides: P.collides, groundAt: P.groundAt, solids, topAt: P.topAt, solidsAt: P.solidsAt, seeds: spawns.map((s) => [s.x, s.y, s.z]), extra: m.waypoints || [] });
const navMs = performance.now() - t0;
console.log(`nav: ${nav.good.length} nós bons de ${nav.nodes.length}, ${nav.edges} arestas, ${navMs.toFixed(0)} ms`);
ok(navMs < 4000, `grafo dos bots gera em ${navMs.toFixed(0)} ms`);
const goals = {
  'borda pela escadaria (topo do zigue-zague)': [[-28, -6], { x: -14, y: 12, z: 2.4 }],
  'borda pela trilha (sudeste)': [[26, -26], { x: 11, y: 12, z: -11 }],
  'ponte (meio)': [[-28, 1], { x: 4, y: 11.75, z: 0.2 }],
  'fundo da cratera': [[28, 24], { x: -5, y: 6, z: -4 }],
  'sacada do mirante': [[0, 30], { x: 0, y: 15.5, z: 16.8 }],
  'túnel (meio)': [[0, -30], { x: -18, y: 0, z: 1 }],
};
for (const [name, [[sx, sz], g]] of Object.entries(goals)) {
  const p = nav.path({ x: sx, y: P.groundAt(sx, sz, 20), z: sz }, g);
  const end = p && p[p.length - 1];
  ok(!!p && Math.abs(end.y - g.y) < 0.6 && Math.hypot(end.x - g.x, end.z - g.z) < 3, `A* do bot: ${name} (${p ? p.length : 0} nós${end ? `, fim ${end.x.toFixed(1)},${end.y.toFixed(1)},${end.z.toFixed(1)}` : ''})`);
}
// o bot segue o caminho do A* andando com a física (prova de que as arestas são andáveis)
{
  const p = nav.path({ x: -28, y: 0, z: 1 }, { x: 4, y: 11.75, z: 0.2 });
  const e = ent(-28, 0, 1); const w = walk(P, e, (p || []).map((n) => [n.x, n.z]), { speed: BOT_SPEED, max: 90, jumpy: true });
  ok(!!p && w.done && e.pos.y > 11, `bot anda o caminho do A* até a ponte (${(p || []).length} nós, ${w.t.toFixed(1)} s) ${fmt(e)}`);
}

// ---------- 5) mapas antigos: escadas de sempre continuam iguais ----------
for (const id of ['morro-leitao']) { // a Ilha Pururuca v4 passou a usar relevo (vulcão e cânion): coberta por test-ilha-pururuca.mjs
  const mm = getMap(id); if (!mm || mm.id !== id) continue;
  const PP = createPhysics(mapSolids(mm), mm.size, mm.fall || null);
  ok(mapSolids(mm).every((s) => !(s.ramp && s.ramp.hf)), `${id}: nenhum sólido de relevo (nada muda pra ele)`);
}
console.log(fails.length ? `\n${fails.length} FALHA(S)` : '\nTUDO OK'); process.exit(fails.length ? 1 : 0);
