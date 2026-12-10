// Ilha Pururuca (v4): as cunhas R() que fazem papel de escada (prédios, Pico Geada) viram degraus de verdade (rampsToStairs, shared/structures.js).
// O relevo (células com ramp.hf: vulcão e cânion) e as escadas feitas direto com stairs() não mudam.
// Compara com a mesma ilha em rampas (addIlhaPururuca com rampas: true): mesma pegada e altura, degraus ≤ 0,3 m de espelho
// e ≥ 0,4 m de piso, e os bots chegam em tudo que chegavam antes. Uso: node test-ilha-escadas.mjs
import { getMap, B, R, building, fin } from './maps.js';
import { addIlhaPururuca } from './maps-ilha-pururuca.js';
import { mapSolids, createPhysics } from './shared/physics.js';
import { BOT_SPEED, JUMP } from './shared/rules.js';
import { buildNav } from './nav.js';
const fails = []; const ok = (c, s) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + s); if (!c) fails.push(s); };

const NOVA = getMap('ilha-pururuca');
const tmp = []; addIlhaPururuca(tmp, { B, R, building, fin, DAY: (o) => o, rampas: true });
const ANTES = tmp[0];
const rampsOf = (m) => m.boxes.filter((o) => o.ramp && !o.ramp.hf); // só cunhas (o relevo também usa `ramp`, com hf)
const rampasAntes = rampsOf(ANTES), nR = rampasAntes.length;
const dentroDeCunha = (o) => rampasAntes.some((r) => o.b[0] >= r.b[0] - 0.01 && o.b[3] <= r.b[3] + 0.01 && o.b[2] >= r.b[2] - 0.01 && o.b[5] <= r.b[5] + 0.01 && o.b[1] >= r.b[1] - 0.01 && o.b[4] <= r.b[4] + 0.01);
const degraus = NOVA.boxes.filter((o) => o.stair && dentroDeCunha(o)); // degraus que nasceram das cunhas

// 1) o que mudou nas caixas
ok(nR >= 15, `antes: ${nR} cunhas (lances dos prédios e as 3 subidas do Pico Geada)`);
ok(rampsOf(NOVA).length === 0, `agora: nenhuma cunha sobrando (${rampsOf(NOVA).length})`);
ok(NOVA.boxes.length === ANTES.boxes.length - nR + degraus.length, `o resto do mapa é o mesmo: ${NOVA.boxes.length} caixas = ${ANTES.boxes.length} − ${nR} + ${degraus.length} degraus`);
ok(JSON.stringify(NOVA.boxes.filter((o) => !(o.stair && dentroDeCunha(o)))) === JSON.stringify(ANTES.boxes.filter((o) => !(o.ramp && !o.ramp.hf))), 'todas as outras caixas idênticas (relevo, prédios, modelos)');
ok(JSON.stringify(NOVA.spawns) === JSON.stringify(ANTES.spawns) && JSON.stringify(NOVA.pickups) === JSON.stringify(ANTES.pickups), 'spawns e itens iguais');

// 2) cada cunha antiga virou uma escada com a mesma pegada, mesma altura e degraus andáveis
let bad = [];
for (const r of rampasAntes) {
  const [x0, y0, z0, x1, y1, z1] = r.b, eps = 0.01;
  const ds = degraus.filter((d) => d.b[0] >= x0 - eps && d.b[3] <= x1 + eps && d.b[2] >= z0 - eps && d.b[5] <= z1 + eps && d.b[1] >= y0 - eps && d.b[4] <= y1 + eps && d.c === r.c).sort((a, b) => a.b[4] - b.b[4]);
  const tops = [...new Set(ds.map((d) => d.b[4]))];
  const rises = tops.map((t, i) => t - (i ? tops[i - 1] : y0));
  const tread = Math.min(...ds.map((d) => Math.min(d.b[3] - d.b[0], d.b[5] - d.b[2])));
  if (!ds.length || Math.abs(tops[tops.length - 1] - y1) > 0.002) bad.push(`${r.b} topo ${tops[tops.length - 1]} ≠ ${y1}`);
  else if (Math.max(...rises) > 0.3 + 1e-3) bad.push(`${r.b} espelho ${Math.max(...rises).toFixed(3)}`);
  else if (tread < 0.4 - 1e-3) bad.push(`${r.b} piso ${tread.toFixed(3)}`);
}
ok(!bad.length, `${nR} escadas: topo na altura da cunha, espelho ≤ 0,3 m e piso ≥ 0,4 m ${bad.join(' | ')}`);

// 3) grafo dos bots: tudo que era alcançável continua
const mk = (m) => {
  const solids = mapSolids(m), P = createPhysics(solids, m.size, m.fall || null);
  const spawns = m.spawns.map(([x, z, y = 0]) => ({ x, y: P.groundAt(x, z, y + 0.3), z }));
  const t0 = performance.now();
  const nav = buildNav({ hx: m.size[0], hz: m.size[1], spacing: m.navSpacing || 2, collides: P.collides, groundAt: P.groundAt, solids, topAt: P.topAt, solidsAt: P.solidsAt, snap: !!m.navSnap, seeds: spawns.map((s) => [s.x, s.y, s.z]), extra: m.waypoints || [], avoid: m.navAvoid || [] });
  return { P, nav, spawns, ms: performance.now() - t0 };
};
const A = mk(ANTES), N = mk(NOVA);
console.log(`nav antes: ${A.nav.good.length} nós bons, ${A.ms.toFixed(0)} ms · agora: ${N.nav.good.length} nós bons, ${N.ms.toFixed(0)} ms`);
ok(N.ms < 4000, `grafo gera em ${N.ms.toFixed(0)} ms`);
// nó bom de antes (fora das rampas, onde o piso é igual) precisa ter par bom agora, no mesmo andar
// (folga de 1,2 m: a faixa estreita entre o vão da escada e a parede/mureta é piso de cunha antes e borda de vão agora)
const naoRampa = (n) => !rampasAntes.some((r) => n.x > r.b[0] - 1.2 && n.x < r.b[3] + 1.2 && n.z > r.b[2] - 1.2 && n.z < r.b[5] + 1.2);
const falta = A.nav.good.filter(naoRampa).filter((n) => !N.nav.good.some((m) => Math.hypot(m.x - n.x, m.z - n.z) < 1.6 && Math.abs(m.y - n.y) < 0.5));
ok(falta.length === 0, `todo nó alcançável de antes (fora das escadas) segue alcançável: ${falta.length} faltando ${falta.slice(0, 4).map((n) => `${n.x.toFixed(1)},${n.y.toFixed(1)},${n.z.toFixed(1)}`).join(' ')}`);
// nós sobre as escadas: todo lance que os bots alcançavam antes tem nós bons no pé e no topo agora.
// (o 2º lance do Relógio, 31..36 × -14..-12,2, já não era alcançável com a rampa: um modelo Kenney cai em cima do pé dele)
bad = [];
const temNo = (M, r, y) => { const [x0, , z0, x1, , z1] = r.b; return M.nav.good.some((n) => n.x > x0 - 1 && n.x < x1 + 1 && n.z > z0 - 1 && n.z < z1 + 1 && Math.abs(n.y - y) < 0.5); };
let fins = 0;
for (const r of rampasAntes) for (const y of [r.b[1], r.b[4]]) if (temNo(A, r, y)) { fins++; if (!temNo(N, r, y)) bad.push(`${r.b.join(',')}@${y}`); }
ok(!bad.length && fins >= 20, `pé e topo das escadas: ${fins} pontas alcançáveis com rampa, ${fins - bad.length} com degraus ${bad.join(' | ')}`);
// pares aleatórios: se tinha caminho antes, tem agora; o bot anda o caminho com a física
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
let pares = 0, semCaminho = 0, andou = 0, andouAntes = 0, tentou = 0, travou = [];
const ent = (n) => ({ pos: { x: n.x, y: n.y, z: n.z }, vel: { x: 0, y: 0, z: 0 }, onGround: true });
function walk(P, e, pts) {
  let i = 0, t = 0, st = 0, last = { ...e.pos };
  while (i < pts.length && t < 120) {
    const [tx, tz] = pts[i], dx = tx - e.pos.x, dz = tz - e.pos.z, d = Math.hypot(dx, dz);
    if (d < 0.3) { i++; continue; }
    e.vel.x = dx / d * BOT_SPEED; e.vel.z = dz / d * BOT_SPEED;
    if (e.onGround && st > 3) { e.vel.y = JUMP; e.onGround = false; st = 0; }
    P.moveEntity(e, 1 / 60); t += 1 / 60;
    if (Math.hypot(e.pos.x - last.x, e.pos.z - last.z) < 0.02) st++; else st = 0; last = { ...e.pos };
  }
  return i === pts.length;
}
const altos = A.nav.good.filter((n) => n.y > 2.5 || n.y < 0.5);
for (let k = 0; k < 400; k++) {
  const a = altos[Math.floor(rnd() * altos.length)], b = A.nav.good[Math.floor(rnd() * A.nav.good.length)];
  if (!A.nav.path(a, b)) continue;
  pares++;
  const na = N.nav.nearest(a.x, a.y, a.z), nb = N.nav.nearest(b.x, b.y, b.z), p = na && nb && N.nav.path(na, nb);
  if (!p) { semCaminho++; continue; }
  if (tentou < 40 && p.length > 6) { tentou++; if (walk(A.P, ent(a), A.nav.path(a, b).map((n) => [n.x, n.z]))) andouAntes++; if (walk(N.P, ent(na), p.map((n) => [n.x, n.z]))) andou++; else travou.push(`${na.x.toFixed(0)},${na.y.toFixed(1)},${na.z.toFixed(0)}→${nb.x.toFixed(0)},${nb.y.toFixed(1)},${nb.z.toFixed(0)}`); }
}
ok(pares > 100 && semCaminho === 0, `${pares} pares de nós com caminho antes: ${semCaminho} sem caminho agora`);
// o andador do teste é simples (sem a lógica de queda/pulo dos bots do jogo), então compara com a ilha em rampas: não pode andar menos
ok(andou >= andouAntes && andou >= tentou * 0.9, `o bot anda ${tentou} desses caminhos com a física: ${andou} chegam nas escadas, ${andouAntes} chegavam nas rampas ${travou.slice(0, 3).join(' | ')}`);

// 4) destinos nas escadas, a pé (físico, velocidade de bot), do spawn mais próximo
const L = NOVA.layout, at = (k) => L[k].at, [cx, cz] = at('cadeia'), [wx, wz] = at('vila'), [fx, fz] = at('fazenda'), [px, pz] = at('pico'), [ax, az] = at('acampamento'), [ux, uz] = at('usina');
const destinos = {
  'Cadeia: 2º andar (3,5 m)': { x: cx, y: 3.5, z: cz + 5.5 }, 'Cadeia: telhado (7 m)': { x: cx, y: 7, z: cz + 3 }, 'Vila: telhado do sobrado (9,6 m)': { x: wx - 14, y: 9.6, z: wz + 12 },
  'Fazendinha: mezanino (4 m)': { x: fx - 3, y: 4, z: fz + 4.5 }, 'Pico Geada: patamar 2 (8 m)': { x: px + 0, y: 8, z: pz + 10 }, 'Pico Geada: cabana 2º andar (11,2 m)': { x: px - 5, y: 11.2, z: pz + 5 },
  'Acampamento: telhado do quartel (3,4 m)': { x: ax + 3, y: 3.4, z: az - 2 }, 'Usina: mezanino (3,6 m)': { x: ux + 4.5, y: 3.6, z: uz - 2 },
};
for (const [nome, g] of Object.entries(destinos)) {
  const best = N.spawns.map((s) => N.nav.path(s, g)).filter(Boolean).sort((a, b) => a.length - b.length)[0];
  const end = best && best[best.length - 1];
  ok(!!best && Math.abs(end.y - g.y) < 0.8 && Math.hypot(end.x - g.x, end.z - g.z) < 3.5, `bot chega em ${nome}${end ? ` (fim ${end.x.toFixed(1)}, ${end.y.toFixed(1)}, ${end.z.toFixed(1)})` : ''}`);
}
console.log(fails.length ? `\n${fails.length} FALHA(S)` : '\nTUDO OK'); process.exit(fails.length ? 1 : 0);
