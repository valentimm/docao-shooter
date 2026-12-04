// ============================================================
//  Visual "caprichado" dos mapas (só no cliente; colisão e servidor não mudam).
//  - caixas com cantos arredondados, textura estilizada (madeira, caixote, feno, terra) e
//    "AO" barato nos vértices (base mais escura, cada caixa com um tom levemente diferente);
//  - contorno cartoon (casca invertida) no lugar das linhas finas de aresta;
//  - looks por mapa (MAP_LOOKS ou map.style no JSON do editor) e decoração só visual.
//  ?visual=classico (ou localStorage docao.visual = 'classico') volta o visual antigo.
// ============================================================
import * as THREE from 'three';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';
import { mergeGeometries, mergeVertices } from './vendor/BufferGeometryUtils.js';
import { toon, outlineMat } from './docao.js';

let styleOn = true, bevelSegs = 2;
try {
  const q = new URLSearchParams(location.search).get('visual');
  if (q === 'classico' || (!q && localStorage.getItem('docao.visual') === 'classico')) styleOn = false;
} catch (e) { /* sem location/storage */ }
export const mapStyleOn = () => styleOn;
export function setMapStyle(on) { styleOn = !!on; }
// Baixa: chanfro de 1 segmento (menos triângulos). Vale no próximo mapa carregado.
export function setMapDetail(level) { bevelSegs = level === 'low' ? 1 : 2; }

// ---------- looks ----------
// boxes: cor da caixa (hex) -> look. Looks: paint (padrão), wood, plank, crate, hay, fence, stone.
export const MAP_LOOKS = {
  'x1-curral': {
    ground: 'dirt', groundColor: '#c89a5c', outside: '#8fc262', tiles: false,
    wall: 'fence', wallColor: ['#cf9152', '#c08345'],
    boxes: { '9c6b3a': 'crate', 'c4a574': 'hay' },
    decor: 'curral',
  },
};
const hexKey = (c) => new THREE.Color(c).getHexString();
export function lookOf(map) { return (map && (map.style || MAP_LOOKS[map.id])) || null; }
export function boxLook(look, color, explicit) {
  if (explicit) return explicit;
  if (look && look.boxes) { const k = look.boxes[hexKey(color)]; if (k) return k; }
  return 'paint';
}

// ---------- texturas de detalhe (canvas, cinza multiplicado pela cor; dados lineares) ----------
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
function detailTex(size, draw, seed) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const x = c.getContext('2d'); draw(x, size, rng(seed));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
const g = (v, a = 1) => `rgba(${v},${v},${v},${a})`;
function blotches(x, S, r, n, lo, hi, a) { // manchas grandes, repetidas nas bordas (textura emenda sem costura)
  for (let i = 0; i < n; i++) {
    const cx = r() * S, cy = r() * S, rad = S * (0.08 + r() * 0.22), v = Math.round(lo + r() * (hi - lo));
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
      const gr = x.createRadialGradient(cx + ox, cy + oy, 0, cx + ox, cy + oy, rad); gr.addColorStop(0, g(v, a)); gr.addColorStop(1, g(v, 0));
      x.fillStyle = gr; x.fillRect(cx + ox - rad, cy + oy - rad, rad * 2, rad * 2);
    }
  }
}
function speckle(x, S, r, n, lo, hi, s = 2) { for (let i = 0; i < n; i++) { x.fillStyle = g(Math.round(lo + r() * (hi - lo)), 0.5); x.fillRect(r() * S, r() * S, s, s); } }
function planks(x, S, r, n, vertical) {
  const w = S / n;
  for (let i = 0; i < n; i++) {
    const v = 226 + Math.round(r() * 26), p0 = i * w;
    x.fillStyle = g(v);
    if (vertical) x.fillRect(p0, 0, w, S); else x.fillRect(0, p0, S, w);
    // veios ondulados
    for (let k = 0; k < 7; k++) {
      x.strokeStyle = g(v - 28 - Math.round(r() * 20), 0.55); x.lineWidth = 1 + r() * 1.4; x.beginPath();
      const off = p0 + 4 + r() * (w - 8), amp = 1 + r() * 3, ph = r() * 6;
      for (let t = 0; t <= S; t += 8) { const y = off + Math.sin(t / 30 + ph) * amp; if (vertical) (t ? x.lineTo(y, t) : x.moveTo(y, t)); else (t ? x.lineTo(t, y) : x.moveTo(t, y)); }
      x.stroke();
    }
    if (r() < 0.6) { // nó
      const a = p0 + w * (0.3 + r() * 0.4), b = r() * S; x.fillStyle = g(150, 0.6); x.beginPath();
      if (vertical) x.ellipse(a, b, w * 0.1, w * 0.2, 0, 0, 7); else x.ellipse(b, a, w * 0.2, w * 0.1, 0, 0, 7); x.fill();
    }
    x.fillStyle = g(120); if (vertical) x.fillRect(p0, 0, 3, S); else x.fillRect(0, p0, S, 3); // fresta
    x.fillStyle = g(255, 0.5); if (vertical) x.fillRect(p0 + 3, 0, 2, S); else x.fillRect(0, p0 + 3, S, 2); // borda clara
  }
}
const TEX = {};
const DRAW = {
  paint: [256, (x, S, r) => { x.fillStyle = g(246); x.fillRect(0, 0, S, S); blotches(x, S, r, 14, 205, 255, 0.35); speckle(x, S, r, 900, 200, 255, 2); }],
  stone: [256, (x, S, r) => { x.fillStyle = g(236); x.fillRect(0, 0, S, S); blotches(x, S, r, 18, 180, 255, 0.4); speckle(x, S, r, 1500, 170, 255, 3); }],
  wood: [256, (x, S, r) => planks(x, S, r, 4, false)],
  fence: [256, (x, S, r) => planks(x, S, r, 4, true)],
  crate: [256, (x, S, r) => {
    planks(x, S, r, 4, false);
    const b = S * 0.13; x.fillStyle = g(198); // moldura
    x.fillRect(0, 0, S, b); x.fillRect(0, S - b, S, b); x.fillRect(0, 0, b, S); x.fillRect(S - b, 0, b, S);
    x.strokeStyle = g(120); x.lineWidth = 3; x.strokeRect(b, b, S - 2 * b, S - 2 * b); x.strokeRect(1.5, 1.5, S - 3, S - 3);
    x.save(); x.beginPath(); x.rect(b, b, S - 2 * b, S - 2 * b); x.clip(); // travessa diagonal
    x.translate(S / 2, S / 2); x.rotate(-Math.PI / 4); x.fillStyle = g(205); x.fillRect(-S, -b * 0.45, 2 * S, b * 0.9);
    x.strokeStyle = g(130); x.lineWidth = 3; x.strokeRect(-S, -b * 0.45, 2 * S, b * 0.9); x.restore();
    x.fillStyle = g(90); for (const [u, v] of [[b / 2, b / 2], [S - b / 2, b / 2], [b / 2, S - b / 2], [S - b / 2, S - b / 2]]) { x.beginPath(); x.arc(u, v, 4, 0, 7); x.fill(); }
  }],
  hay: [256, (x, S, r) => {
    x.fillStyle = g(238); x.fillRect(0, 0, S, S);
    for (let i = 0; i < 1400; i++) { // palhinhas
      const px = r() * S, py = r() * S, len = 6 + r() * 16, a = (r() - 0.5) * 0.9;
      x.strokeStyle = g(Math.round(185 + r() * 70), 0.8); x.lineWidth = 1 + r(); x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * len, py + Math.sin(a) * len); x.stroke();
    }
    for (const u of [0.3, 0.7]) { x.fillStyle = g(120); x.fillRect(u * S - 5, 0, 10, S); x.fillStyle = g(165); x.fillRect(u * S - 3, 0, 3, S); } // barbante
  }],
  dirt: [512, (x, S, r) => {
    x.fillStyle = g(240); x.fillRect(0, 0, S, S); blotches(x, S, r, 30, 190, 255, 0.45);
    speckle(x, S, r, 2500, 150, 255, 3);
    for (let i = 0; i < 160; i++) { const px = r() * S, py = r() * S, rr = 2 + r() * 4; x.fillStyle = g(r() < 0.5 ? 150 : 255, 0.7); x.beginPath(); x.ellipse(px, py, rr, rr * 0.7, r() * 3, 0, 7); x.fill(); } // pedrinhas
    for (let i = 0; i < 90; i++) { const px = r() * S, py = r() * S, a = r() * 6, l = 8 + r() * 14; x.strokeStyle = g(255, 0.8); x.lineWidth = 1.5; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); } // palha solta
  }],
  grass: [512, (x, S, r) => {
    x.fillStyle = g(235); x.fillRect(0, 0, S, S); blotches(x, S, r, 34, 185, 255, 0.5);
    for (let i = 0; i < 2200; i++) { const px = r() * S, py = r() * S; x.strokeStyle = g(Math.round(180 + r() * 75), 0.7); x.lineWidth = 1.2; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 4, py - 4 - r() * 6); x.stroke(); }
  }],
  ground: [512, (x, S, r) => { x.fillStyle = g(244); x.fillRect(0, 0, S, S); blotches(x, S, r, 26, 205, 255, 0.4); speckle(x, S, r, 1600, 195, 255, 2); }],
};
export function lookTex(name) {
  if (!DRAW[name]) name = 'paint';
  if (!TEX[name]) { const [S, draw] = DRAW[name]; TEX[name] = detailTex(S, draw, 1234 + name.length * 97 + name.charCodeAt(0)); TEX[name].userData.shared = true; }
  return TEX[name];
}
// metros por repetição da textura (UV no espaço do mundo); crate/hay usam UV da face (0..1)
const WORLD_UV = { paint: 2.4, stone: 2.2, wood: 1.6, fence: 2.0, dirt: 5, grass: 6, ground: 7 };
const matCache = new Map();
export function lookMat(color, look) {
  const k = hexKey(color) + '|' + look;
  if (!matCache.has(k)) { const m = toon('#' + hexKey(color), { map: lookTex(look), vertexColors: true }); m.userData.shared = true; matCache.set(k, m); }
  return matCache.get(k);
}
export function groundMat(color, look) {
  const t = lookTex(look).clone(); t.userData.shared = false; t.needsUpdate = true;
  return toon(color, { map: t });
}
export function groundRepeat(mat, w, d, look) { const s = WORLD_UV[look] || 6; mat.map.repeat.set(w / s, d / s); }

// ---------- geometria ----------
const hash = (a, b, c) => { const s = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return s - Math.floor(s); };
export function roundedBoxGeo(x0, y0, z0, x1, y1, z1) {
  const w = x1 - x0, h = y1 - y0, d = z1 - z0, m = Math.min(w, h, d);
  const r = Math.min(0.075, m * 0.22);
  const geo = r < 0.012 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, bevelSegs, r);
  geo.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  return geo;
}
// UV + cor por vértice (tom da caixa, sombra de contato na base, topo um pouco mais claro)
export function decorateGeo(geo, look, box) {
  if (geo.index) { const ni = geo.toNonIndexed(); geo.dispose(); geo = ni; } // RoundedBox e cunha mesclam juntos
  const [x0, y0, z0, x1, y1, z1] = box, pos = geo.attributes.position, nor = geo.attributes.normal, n = pos.count;
  const col = new Float32Array(n * 3);
  const tint = 0.93 + hash(x0 + x1, y0, z0 + z1) * 0.12, h = y1 - y0, aoH = Math.min(0.7, h * 0.55);
  const world = WORLD_UV[look];
  const uv = geo.attributes.uv || new THREE.BufferAttribute(new Float32Array(n * 2), 2);
  for (let i = 0; i < n; i++) {
    const y = pos.getY(i), ny = nor.getY(i);
    const t = aoH > 0 ? Math.min(1, Math.max(0, (y - y0) / aoH)) : 1, ao = 0.66 + 0.34 * t * t * (3 - 2 * t);
    const k = tint * ao * (ny > 0.7 ? 1.05 : ny < -0.7 ? 0.8 : 1);
    col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = k;
    if (world) {
      const ax = Math.abs(nor.getX(i)), ay = Math.abs(ny), az = Math.abs(nor.getZ(i));
      const px = pos.getX(i), pz = pos.getZ(i);
      if (ay >= ax && ay >= az) uv.setXY(i, px / world, pz / world);
      else if (ax >= az) uv.setXY(i, pz / world, y / world);
      else uv.setXY(i, px / world, y / world);
    }
  }
  geo.setAttribute('uv', uv);
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return geo;
}
// contorno cartoon: casca invertida com normais suavizadas
export function hullOutline(mesh, th = 0.03) {
  let gg = mesh.geometry.clone(); for (const k of Object.keys(gg.attributes)) if (k !== 'position') gg.deleteAttribute(k);
  gg = mergeVertices(gg, 1e-3); gg.computeVertexNormals();
  const o = new THREE.Mesh(gg, outlineMat(th)); o.raycast = () => {}; o.userData.isOutline = true; o.userData.skipOutline = true; mesh.add(o); return o;
}

// ---------- decoração só visual (sem colisão, nunca vira raycast) ----------
const noRay = (o) => { o.traverse((c) => { c.raycast = () => {}; }); return o; };
function blobGeo(parts, detail = 1) { // várias esferas mescladas (copa, arbusto)
  return mergeGeometries(parts.map(([x, y, z, r]) => { const s = new THREE.IcosahedronGeometry(r, detail); s.translate(x, y, z); return s; }), false);
}
function instanced(geo, mat, list, shadow = true) {
  const im = new THREE.InstancedMesh(geo, mat, list.length), d = new THREE.Object3D();
  list.forEach(([x, y, z, s, ry], i) => { d.position.set(x, y, z); d.rotation.set(0, ry || 0, 0); d.scale.setScalar(s); d.updateMatrix(); im.setMatrixAt(i, d.matrix); });
  im.castShadow = shadow; im.frustumCulled = false; return im;
}
function curralDecor(map, group) {
  const [hx, hz] = map.size, wh = map.wallH || 4, R = rng(77);
  const root = new THREE.Group(); root.name = 'decor:curral';
  // moirões da cerca e tábua de cima (no miolo da parede de 1 m; só saem 6 cm pra dentro)
  const posts = [], rails = [];
  const pw = 0.36, top = wh + 0.32;
  const along = (len, step) => { const n = Math.max(2, Math.round(len / step)); return Array.from({ length: n + 1 }, (_, i) => -len + (2 * len * i) / n); };
  for (const sz of [-1, 1]) {
    const zc = sz * (hz + 0.5);
    for (const x of along(hx + 0.5, 2.6)) posts.push([x - pw / 2, 0, zc - 0.56, x + pw / 2, top, zc + 0.56]);
    rails.push([-hx - 1, wh - 0.02, zc - 0.56, hx + 1, wh + 0.16, zc + 0.56]);
  }
  for (const sx of [-1, 1]) {
    const xc = sx * (hx + 0.5);
    for (const z of along(hz - 0.6, 2.6)) posts.push([xc - 0.56, 0, z - pw / 2, xc + 0.56, top, z + pw / 2]);
    rails.push([xc - 0.56, wh - 0.02, -hz, xc + 0.56, wh + 0.16, hz]);
  }
  const pg = mergeGeometries(posts.map((b) => decorateGeo(roundedBoxGeo(...b), 'wood', b)), false);
  const pm = new THREE.Mesh(pg, lookMat('#7a4d2a', 'wood')); pm.castShadow = pm.receiveShadow = true; hullOutline(pm, 0.025); root.add(pm);
  const rg = mergeGeometries(rails.map((b) => decorateGeo(roundedBoxGeo(...b), 'wood', b)), false);
  const rm = new THREE.Mesh(rg, lookMat('#8a5a32', 'wood')); rm.castShadow = rm.receiveShadow = true; hullOutline(rm, 0.025); root.add(rm);
  // tufos de capim no pé da cerca (25 cm, nunca tapam a mira)
  const tuft = mergeGeometries([0, 1, 2, 3, 4].map((k) => { const c = new THREE.ConeGeometry(0.05, 0.26 + (k % 3) * 0.05, 4); c.rotateZ((k - 2) * 0.28); c.rotateY(k * 1.3); c.translate((k - 2) * 0.05, 0.12, ((k * 7) % 3 - 1) * 0.04); return c; }), false);
  const tufts = [];
  for (let x = -hx + 0.3; x < hx - 0.2; x += 0.55 + R() * 0.5) { if (R() < 0.75) tufts.push([x, 0, -hz + 0.12, 0.8 + R() * 0.6, R() * 6]); if (R() < 0.75) tufts.push([x + 0.2, 0, hz - 0.12, 0.8 + R() * 0.6, R() * 6]); }
  for (let z = -hz + 0.3; z < hz - 0.2; z += 0.55 + R() * 0.5) { if (R() < 0.75) tufts.push([-hx + 0.12, 0, z, 0.8 + R() * 0.6, R() * 6]); if (R() < 0.75) tufts.push([hx - 0.12, 0, z + 0.2, 0.8 + R() * 0.6, R() * 6]); }
  for (const p of map.props || []) if (p.t === 'hay' || p.t === 'keg') for (let k = 0; k < 4; k++) { const a = R() * 6.28, rr = 1.0 + R() * 0.4; tufts.push([p.x + Math.cos(a) * rr, 0, p.z + Math.sin(a) * rr * 0.7, 0.7 + R() * 0.5, R() * 6]); }
  root.add(instanced(tuft, toon('#6fa64a'), tufts, false));
  // lá fora: árvores, arbustos e um celeiro (bem longe da colisão)
  const ext = Math.max(hx, hz), trees = [], bushes = [];
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2 + R() * 0.3, rr = ext + 7 + R() * 9; trees.push([Math.cos(a) * rr * 1.1, 0, Math.sin(a) * rr, 0.9 + R() * 0.6, R() * 6]); }
  for (let i = 0; i < 26; i++) { const a = R() * Math.PI * 2, rr = ext + 2.6 + R() * 3; bushes.push([Math.cos(a) * rr * (hx / ext + 0.2), 0, Math.sin(a) * rr * (hz / ext + 0.25), 0.8 + R() * 0.6, R() * 6]); }
  const trunk = new THREE.CylinderGeometry(0.28, 0.42, 3.2, 7); trunk.translate(0, 1.6, 0);
  const crown = blobGeo([[0, 4.2, 0, 1.9], [1.2, 3.6, 0.4, 1.3], [-1.1, 3.7, -0.3, 1.4], [0.2, 5.4, 0, 1.3]]);
  const bush = blobGeo([[0, 0.45, 0, 0.75], [0.6, 0.35, 0.2, 0.55], [-0.55, 0.38, -0.1, 0.6]]);
  root.add(instanced(trunk, toon('#7a5233'), trees), instanced(crown, toon('#5fa344'), trees), instanced(bush, toon('#6db24c'), bushes));
  const sm = (geo) => { let q = geo.clone(); for (const k of Object.keys(q.attributes)) if (k !== 'position') q.deleteAttribute(k); q = mergeVertices(q, 1e-3); q.computeVertexNormals(); return q; };
  root.add(instanced(sm(crown), outlineMat(0.06), trees, false), instanced(sm(bush), outlineMat(0.04), bushes, false));
  // celeiro vermelho no fundo
  const barn = new THREE.Group();
  const prof = new THREE.Shape([new THREE.Vector2(-4, 0), new THREE.Vector2(4, 0), new THREE.Vector2(4, 4.4), new THREE.Vector2(0, 7.2), new THREE.Vector2(-4, 4.4)]);
  const bg = new THREE.ExtrudeGeometry(prof, { depth: 6, bevelEnabled: false }); bg.translate(0, 0, -3);
  const body = new THREE.Mesh(bg, toon('#c8443a')); barn.add(body);
  const roofs = [];
  for (const s of [-1, 1]) { const r = new THREE.Mesh(roundedBoxGeo(-2.55, -0.14, -3.4, 2.55, 0.14, 3.4), toon('#5b3427')); r.position.set(s * 2.05, 5.85, 0); r.rotation.z = -s * Math.atan2(2.8, 4); barn.add(r); roofs.push(r); }
  const door = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.2), toon('#f4ead8')); door.position.set(0, 1.6, 3.01); barn.add(door);
  const doorX = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.8), toon('#a8362e')); doorX.position.set(0, 1.6, 3.02); barn.add(doorX);
  const loft = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.1), toon('#f4ead8')); loft.position.set(0, 5.0, 3.01); barn.add(loft);
  for (const o of [body, ...roofs]) hullOutline(o, 0.06);
  barn.position.set(-hx - 16, 0, -hz - 13); barn.rotation.y = 0.6; root.add(barn);
  group.add(noRay(root));
}
const DECOR = { curral: curralDecor };
export function buildDecor(map, group, look) { const f = look && DECOR[look.decor]; if (f) f(map, group); }
