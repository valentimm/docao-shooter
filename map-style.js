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
import { mapEdge } from './shared/physics.js';

let styleOn = true, bevelSegs = 2;
try {
  const q = new URLSearchParams(location.search).get('visual');
  if (q === 'classico' || (!q && localStorage.getItem('docao.visual') === 'classico')) styleOn = false;
} catch (e) { /* sem location/storage */ }
export const mapStyleOn = () => styleOn;
export function setMapStyle(on) { styleOn = !!on; }
// Props e pickups: chanfro de 2 segmentos (Alta/Média) ou 1 (Baixa). Vale no próximo mapa carregado.
export function setMapDetail(level) { bevelSegs = level === 'low' ? 1 : 2; }

// ---------- looks ----------
// Campos (todos opcionais): ground (look do piso dentro do mapa) + groundColor, outside (cor do chão de fora) +
// outsideLook, tiles:false (esconde o xadrez), wall (look da parede de borda) + wallColor, wood/gray/paint
// (look automático por cor: marrom -> wood, cinza -> gray, resto -> paint), boxes { hex: look } (força por cor),
// decor (cenário de fora: farm, countryside, suburb, city, night-city, industrial, spooky, pines, bar) e opções dele.
// Looks: paint, plaster, wood, plank, crate, hay, fence, stone, brick, concrete, metal, rust, wallpaper.
const FARM_X1 = { ground: 'dirt', groundColor: '#c89a5c', outside: '#8fc262', tiles: false, wall: 'fence', wallColor: ['#cf9152', '#c08345'], decor: 'farm' };
export const MAP_LOOKS = {
  arena: { outside: '#8fc262', wall: 'fence', wood: 'wood', decor: 'farm', barn: true },
  'duas-pocilgas': { ground: 'dirt', outside: '#8fc262', wall: 'fence', boxes: { d6b47a: 'plank', e2c18a: 'plank' }, decor: 'farm', barn: true },
  'celeiro-industrial': { outside: '#9cbf6a', wall: 'metal', gray: 'metal', boxes: { c0392b: 'fence', a93226: 'fence', e8d5b0: 'plaster' }, decor: 'industrial' },
  mercadao: { outside: '#b7aa98', outsideLook: 'cobble', wall: 'brick', boxes: { c96f4a: 'brick', d9825b: 'brick', '9c4532': 'brick', f0c08a: 'plaster', e6d3b3: 'plaster' }, decor: 'city' },
  'torres-do-barril': { outside: '#7cc35a', wall: 'stone', gray: 'stone', boxes: { '8d8070': 'stone', b8a98f: 'stone', a89a80: 'stone', c9bba2: 'stone' }, decor: 'countryside' },
  'vizinhanca-cheers': { outside: '#8fc262', wall: 'fence', paint: 'plaster', decor: 'suburb' },
  'bar-cheers': { ground: 'woodfloor', wall: 'wallpaper', paint: 'wallpaper', gray: 'metal', decor: 'bar' },
  rodizio: { outside: '#8fc262', wall: 'brick', boxes: { b5523b: 'brick', '9c4532': 'brick', d9825b: 'brick', e3c99a: 'plaster', f0dcb4: 'plaster', cfc2a8: 'stone' }, decor: 'countryside' },
  'fazenda-assombrada': { outside: '#3f4a2e', ground: 'dirt', wall: 'fence', gray: 'stone', decor: 'spooky' },
  hotmilk: { outside: '#8fc262', wall: 'concrete', gray: 'concrete', boxes: { cfc6b8: 'concrete', d7c4a4: 'plaster', e7e1d6: 'plaster', d5cfc4: 'concrete' }, decor: 'city' },
  'patio-ferrugem': { ground: 'dirt', outside: '#d9c48c', outsideLook: 'dirt', wall: 'rust', gray: 'metal', boxes: { c4a574: 'crate', c4783a: 'rust', '5a626a': 'metal', '4a4038': 'rust' }, decor: 'industrial' },
  'galpao-assalto': { ground: 'dirt', outside: '#8ea367', wall: 'fence', boxes: { b58a52: 'plank', '8a6a45': 'wood', '9c6b3a': 'crate', b9a894: 'plaster', a39584: 'plaster', a89174: 'wood', '9a8872': 'plank', '8d9499': 'metal', '7d8a86': 'metal', c4a574: 'hay' }, decor: 'farm' },
  estande: { outside: '#8fc262', wall: 'fence', gray: 'stone', decor: 'farm', barn: true },
  'x1-curral': { ...FARM_X1, boxes: { '9c6b3a': 'crate', c4a574: 'hay' }, tufts: true, barn: true },
  'x1-pinguela': { ...FARM_X1, boxes: { '9c6b3a': 'plank', c4a574: 'hay' }, tufts: true, barn: true },
  'x1-chiqueiro': { ...FARM_X1, boxes: { '6e5a48': 'wood', c4a574: 'hay' }, tufts: true, barn: true },
  'hotmilk-noite': { outside: '#2e3a2c', wall: 'concrete', gray: 'concrete', boxes: { '3e4654': 'concrete', a89884: 'plaster', cfc6b6: 'plaster', b7ad9c: 'concrete' }, decor: 'night-city' },
  'posto-nevasca': { ground: 'snow', outsideLook: 'snow', wall: 'concrete', gray: 'metal', boxes: { '8a8d8f': 'concrete', '6e7378': 'metal', d5dbe2: 'concrete' } },
  pocilga: { outsideLook: 'snow', wall: 'stone', gray: 'stone', decor: 'pines' },
  granja: { ground: 'dirt', outside: '#8fc262', wall: 'fence', boxes: { '8d2a22': 'fence', '5c2e24': 'fence' }, decor: 'farm', barn: true },
  'morro-leitao': { ground: 'dirt', outsideLook: 'dirt', wall: 'stone', paint: 'plaster', gray: 'concrete', boxes: { d9d3c4: 'plaster', a0503a: 'brick', '8a4030': 'brick' } },
  // Ilha Pururuca: rocha escura no vulcão, neve na serra, terra/feno na Fazendinha, tijolo/reboco na Vila, ferrugem/metal no Cânion.
  // O chão de cada bioma é decal com look (maps-ilha-pururuca.js); aqui só as caixas.
  'ilha-pururuca': { ground: 'grass', outside: '#4a90c8', wall: 'stone', gray: 'stone', boxes: {
    '6b5148': 'stone', '574039': 'stone', '463632': 'stone', '2a1f1d': 'stone', '3a2b29': 'stone', // vulcão, cratera, pontes
    c9d6dd: 'stone', b6c6d0: 'stone', eef4f7: 'stone', d8c9a8: 'plank', // serra e rampas
    c0392b: 'plank', f28fb0: 'plaster', e0b84a: 'hay', cf9152: 'fence', b8c4c9: 'metal', // Fazendinha
    c96f4a: 'brick', d9825b: 'brick', e6d3b3: 'plaster', d9c9a8: 'plaster', f0dcb4: 'plaster', '3f7fbf': 'metal', // Vila
    f6a24a: 'plank', a98457: 'plank', f4f4f4: 'plaster', e8e8e8: 'plaster', // Praia
    '7d8790': 'metal', c4783a: 'rust', '5a626a': 'metal', c98f4a: 'stone', // Cânion
    cfc6b8: 'concrete', cfe3ee: 'concrete', c8a27a: 'wood', '8b5a2b': 'wood', b5793e: 'wood',
  } },
};
const hexKey = (c) => new THREE.Color(c).getHexString();
export function lookOf(map) { return (map && (map.style || MAP_LOOKS[map.id])) || null; }
const _hsl = {};
export function boxLook(look, color, explicit) {
  if (explicit) return explicit;
  if (look && look.boxes) { const k = look.boxes[hexKey(color)]; if (k) return k; }
  // automático (vale também pros mapas do editor sem tema): marrom vira madeira, cinza vira concreto
  new THREE.Color(color).getHSL(_hsl);
  if (_hsl.s < 0.12) return (look && look.gray) || 'concrete';
  if (_hsl.h > 0.04 && _hsl.h < 0.12 && _hsl.l < 0.55 && _hsl.s > 0.25) return (look && look.wood) || 'wood';
  return (look && look.paint) || 'paint';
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
  stone: [256, (x, S, r) => { x.fillStyle = g(196); x.fillRect(0, 0, S, S); const rows = 4, h = S / rows;
    for (let j = 0; j < rows; j++) { let px = -(j % 2) * S * 0.18; while (px < S) { const w = S * (0.28 + r() * 0.22), v = 222 + Math.round(r() * 30); x.fillStyle = g(v); x.fillRect(px + 3, j * h + 3, w - 6, h - 6); x.fillStyle = g(255, 0.3); x.fillRect(px + 3, j * h + 3, w - 6, 3); x.fillStyle = g(150, 0.3); x.fillRect(px + 3, j * h + h - 6, w - 6, 3); px += w; } }
    speckle(x, S, r, 1500, 170, 255, 2); }],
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
  plank: [256, (x, S, r) => { planks(x, S, r, 4, false); x.fillStyle = g(110); for (let i = 0; i < 4; i++) { const xx = ((i * 0.37 + 0.2) % 1) * S; x.fillRect(xx, i * S / 4, 3, S / 4); } }],
  plaster: [256, (x, S, r) => { x.fillStyle = g(248); x.fillRect(0, 0, S, S); blotches(x, S, r, 16, 215, 255, 0.4); speckle(x, S, r, 1400, 215, 255, 2);
    for (let i = 0; i < 3; i++) { x.strokeStyle = g(185, 0.7); x.lineWidth = 1; x.beginPath(); let px = r() * S, py = r() * S; x.moveTo(px, py); for (let k = 0; k < 5; k++) { px += (r() - 0.5) * 30; py += 6 + r() * 12; x.lineTo(px, py); } x.stroke(); } }],
  brick: [256, (x, S, r) => { x.fillStyle = g(252); x.fillRect(0, 0, S, S); const rows = 8, bw = S / 4, bh = S / rows;
    for (let j = 0; j < rows; j++) for (let i = -1; i < 5; i++) { const ox = (j % 2) * bw / 2; const v = 205 + Math.round(r() * 38); x.fillStyle = g(v); x.fillRect(i * bw + ox + 3, j * bh + 3, bw - 6, bh - 6); x.fillStyle = g(255, 0.35); x.fillRect(i * bw + ox + 3, j * bh + 3, bw - 6, 2); }
    speckle(x, S, r, 900, 170, 255, 2); }],
  concrete: [256, (x, S, r) => { x.fillStyle = g(244); x.fillRect(0, 0, S, S); blotches(x, S, r, 20, 200, 255, 0.4); speckle(x, S, r, 1800, 190, 255, 2);
    x.fillStyle = g(175); x.fillRect(0, 0, S, 2); x.fillRect(0, 0, 2, S); for (let i = 0; i < 6; i++) { x.fillStyle = g(150, 0.6); x.beginPath(); x.arc(r() * S, r() * S, 2.5, 0, 7); x.fill(); } }],
  metal: [256, (x, S, r) => { for (let i = 0; i < S; i++) { const v = Math.round(222 + 30 * Math.sin((i / S) * Math.PI * 2 * 12)); x.fillStyle = g(v); x.fillRect(i, 0, 1, S); }
    blotches(x, S, r, 10, 190, 255, 0.25); for (let i = 0; i < 14; i++) { x.strokeStyle = g(255, 0.5); x.lineWidth = 1; x.beginPath(); const px = r() * S, py = r() * S; x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 40, py + (r() - 0.5) * 10); x.stroke(); } }],
  rust: [256, (x, S, r) => { for (let i = 0; i < S; i++) { const v = Math.round(222 + 30 * Math.sin((i / S) * Math.PI * 2 * 12)); x.fillStyle = g(v); x.fillRect(i, 0, 1, S); }
    for (let i = 0; i < 26; i++) { const cx = r() * S, cy = r() * S, rad = 10 + r() * 40; for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { const gr = x.createRadialGradient(cx + ox, cy + oy, 0, cx + ox, cy + oy, rad); gr.addColorStop(0, 'rgba(170,92,48,0.55)'); gr.addColorStop(1, 'rgba(170,92,48,0)'); x.fillStyle = gr; x.fillRect(cx + ox - rad, cy + oy - rad, rad * 2, rad * 2); } }
    for (let i = 0; i < 30; i++) { x.fillStyle = 'rgba(140,70,35,0.6)'; const px = r() * S; x.fillRect(px, r() * S, 2, 10 + r() * 30); } }],
  wallpaper: [256, (x, S, r) => { x.fillStyle = g(236); x.fillRect(0, 0, S, S); for (let i = 0; i < 8; i++) { x.fillStyle = g(i % 2 ? 228 : 244); x.fillRect(i * S / 8, 0, S / 8, S); }
    x.fillStyle = g(255, 0.55); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const cx = (i + (j % 2) * 0.5) * S / 4 + S / 8, cy = j * S / 4 + S / 8; x.beginPath(); x.moveTo(cx, cy - 14); x.lineTo(cx + 9, cy); x.lineTo(cx, cy + 14); x.lineTo(cx - 9, cy); x.closePath(); x.fill(); }
    x.fillStyle = g(170); x.fillRect(0, S - 26, S, 26); x.fillStyle = g(210); x.fillRect(0, S - 26, S, 3); }],
  asphalt: [512, (x, S, r) => { x.fillStyle = g(236); x.fillRect(0, 0, S, S); blotches(x, S, r, 26, 195, 255, 0.4); speckle(x, S, r, 6000, 160, 255, 2); }],
  cobble: [256, (x, S, r) => { x.fillStyle = g(170); x.fillRect(0, 0, S, S); const n = 6, c = S / n;
    for (let j = 0; j < n; j++) for (let i = 0; i < n + 1; i++) { const ox = (j % 2) * c / 2; x.fillStyle = g(215 + Math.round(r() * 38)); x.beginPath(); x.ellipse(i * c + ox - c / 2 + c / 2, j * c + c / 2, c * 0.44, c * 0.4, r() * 0.4, 0, 7); x.fill(); x.fillStyle = g(255, 0.3); x.beginPath(); x.ellipse(i * c + ox - 3, j * c + c / 2 - 4, c * 0.26, c * 0.16, 0, 0, 7); x.fill(); } }],
  snow: [512, (x, S, r) => { x.fillStyle = g(250); x.fillRect(0, 0, S, S); blotches(x, S, r, 26, 222, 255, 0.45); for (let i = 0; i < 500; i++) { x.fillStyle = g(255); x.fillRect(r() * S, r() * S, 2, 2); } }],
  woodfloor: [512, (x, S, r) => { const rows = 8, h = S / rows; for (let j = 0; j < rows; j++) { let px = -r() * S * 0.5; while (px < S) { const w = S * (0.35 + r() * 0.4), v = 214 + Math.round(r() * 36); x.fillStyle = g(v); x.fillRect(px, j * h, w, h);
      for (let k = 0; k < 3; k++) { x.strokeStyle = g(v - 30, 0.5); x.beginPath(); const yy = j * h + 4 + r() * (h - 8); x.moveTo(px, yy); x.bezierCurveTo(px + w / 3, yy + 3, px + w * 2 / 3, yy - 3, px + w, yy); x.stroke(); }
      x.fillStyle = g(120); x.fillRect(px, j * h, 2, h); px += w; } x.fillStyle = g(110); x.fillRect(0, j * h, S, 2); } }],
};
export function lookTex(name) {
  if (!DRAW[name]) name = 'paint';
  if (!TEX[name]) { const [S, draw] = DRAW[name]; TEX[name] = detailTex(S, draw, 1234 + name.length * 97 + name.charCodeAt(0)); TEX[name].userData.shared = true; }
  return TEX[name];
}
// metros por repetição da textura (UV no espaço do mundo); crate/hay usam UV da face (0..1)
const WORLD_UV = { paint: 2.4, plaster: 2.6, stone: 2.2, wood: 1.6, plank: 1.6, fence: 2.0, brick: 1.4, concrete: 2.4, metal: 4.2, rust: 4.2, wallpaper: 2.2, dirt: 5, grass: 6, ground: 7, asphalt: 6, cobble: 1.6, snow: 7, woodfloor: 4 };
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
  // caixa do mapa: 1 segmento de chanfro (108 triângulos; com 2 seriam 300 e o canto quase não muda nesse raio)
  const geo = r < 0.012 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 1, r);
  geo.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  return geo;
}
// caixa chanfrada barata (44 triângulos em vez de 108): faces + 1 chanfro de 45° por aresta + 1 triângulo por canto.
// Normais de cada vértice = da face dele, então o chanfro sai sombreado em degradê (parece arredondado de perto).
export function chamferBoxGeo(x0, y0, z0, x1, y1, z1) {
  const h = [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2], m = Math.min(h[0], h[1], h[2]) * 2, r = Math.min(0.075, m * 0.22);
  if (r < 0.012) { const g = new THREE.BoxGeometry(h[0] * 2, h[1] * 2, h[2] * 2); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return g; }
  const ih = h.map((v) => v - r), P = [], N = [];
  const vtx = (k, sk, a) => { const p = [0, 0, 0]; for (let i = 0; i < 3; i++) p[i] = i === k ? sk * h[k] : a[i] * ih[i]; const n = [0, 0, 0]; n[k] = sk; return [p, n]; }; // vértice na face (k, sk); a = sinais nos outros eixos
  const tri = (A, B, C) => { // acerta o sentido: a face aponta pra fora (média das normais)
    const e1 = [B[0][0] - A[0][0], B[0][1] - A[0][1], B[0][2] - A[0][2]], e2 = [C[0][0] - A[0][0], C[0][1] - A[0][1], C[0][2] - A[0][2]];
    const cr = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], nm = [0, 1, 2].map((i) => A[1][i] + B[1][i] + C[1][i]);
    const L = cr[0] * nm[0] + cr[1] * nm[1] + cr[2] * nm[2] >= 0 ? [A, B, C] : [A, C, B]; for (const v of L) { P.push(...v[0]); N.push(...v[1]); }
  };
  const quad = (A, B, C, D) => { tri(A, B, C); tri(A, C, D); };
  for (let k = 0; k < 3; k++) for (const sk of [-1, 1]) { // faces
    const u = (k + 1) % 3, v = (k + 2) % 3, s = (su, sv) => { const a = [0, 0, 0]; a[u] = su; a[v] = sv; return vtx(k, sk, a); };
    quad(s(-1, -1), s(1, -1), s(1, 1), s(-1, 1));
  }
  for (let k = 0; k < 3; k++) { const u = (k + 1) % 3, w = (k + 2) % 3; for (const sk of [-1, 1]) for (const su of [-1, 1]) { // aresta entre a face (k, sk) e a (u, su), ao longo de w
    const fa = (sw) => { const a = [0, 0, 0]; a[u] = su; a[w] = sw; return vtx(k, sk, a); }, fb = (sw) => { const a = [0, 0, 0]; a[k] = sk; a[w] = sw; return vtx(u, su, a); };
    quad(fa(-1), fa(1), fb(1), fb(-1));
  } }
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) tri(vtx(0, sx, [0, sy, sz]), vtx(1, sy, [sx, 0, sz]), vtx(2, sz, [sx, sy, 0])); // cantos
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((P.length / 3) * 2), 2));
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return g;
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

// contorno cartoon só da superfície (relevo): casca invertida das faces de cima, com vértices soldados (normais suaves entre células)
export function outlineSurface(mesh, tops, th = 0.03) {
  for (const t of tops) for (const k of Object.keys(t.attributes)) if (k !== 'position') t.deleteAttribute(k);
  let gg = mergeVertices(mergeGeometries(tops, false), 1e-3); tops.forEach((t) => t.dispose()); gg.computeVertexNormals();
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
function sm(geo) { let q = geo.clone(); for (const k of Object.keys(q.attributes)) if (k !== 'position') q.deleteAttribute(k); q = mergeVertices(q, 1e-3); q.computeVertexNormals(); return q; }
function instancedXf(geo, mat, list, shadow = false) { // list: [x, y, z, sx, sy, sz, ry, cor?]
  const im = new THREE.InstancedMesh(geo, mat, list.length), d = new THREE.Object3D(), c = new THREE.Color();
  list.forEach(([x, y, z, sx, sy, sz, ry, col], i) => { d.position.set(x, y, z); d.rotation.set(0, ry || 0, 0); d.scale.set(sx, sy, sz); d.updateMatrix(); im.setMatrixAt(i, d.matrix); if (col) im.setColorAt(i, c.set(col)); });
  im.castShadow = shadow; im.frustumCulled = false; return im;
}
const outlined = (geo, mat, list, th, shadow) => [instancedXf(geo, mat, list, shadow), instancedXf(sm(geo), outlineMat(th), list, false)];
// ponto aleatório fora da borda do mapa, entre off0 e off1 metros além da parede
function around(map, R, off0, off1) {
  const [hx, hz] = map.size, side = Math.floor(R() * 4), t = R() * 2 - 1, o = off0 + R() * (off1 - off0);
  if (side === 0) return [t * (hx + o), -(hz + o)]; if (side === 1) return [t * (hx + o), hz + o];
  if (side === 2) return [-(hx + o), t * (hz + o)]; return [hx + o, t * (hz + o)];
}
function scatter(map, R, n, off0, off1, minD = 0, taken = []) {
  const out = [];
  for (let k = 0; out.length < n && k < n * 12; k++) { const [x, z] = around(map, R, off0, off1); if (minD && [...taken, ...out].some((q) => Math.hypot(q[0] - x, q[1] - z) < minD)) continue; out.push([x, z]); }
  return out;
}
const scaleN = (map, base) => Math.round(base * Math.min(2.2, Math.max(0.8, (map.size[0] + map.size[1]) / 30)));

// ---------- acabamento da parede de borda ----------
function wallSides(map) {
  const [x0, x1, z0, z1] = mapEdge(map), f = map.fall || {}, out = [];
  if (!f.openSouth) out.push({ ax: 'x', c: z0 - 0.5, a0: x0 - 1, a1: x1 + 1, inner: z0 });
  if (!f.openNorth) out.push({ ax: 'x', c: z1 + 0.5, a0: x0 - 1, a1: x1 + 1, inner: z1 });
  if (!f.openWest) out.push({ ax: 'z', c: x0 - 0.5, a0: z0, a1: z1, inner: x0 });
  if (!f.openEast) out.push({ ax: 'z', c: x1 + 0.5, a0: z0, a1: z1, inner: x1 });
  return out;
}
const box = (ax, c, a0, a1, y0, y1, half) => (ax === 'x' ? [a0, y0, c - half, a1, y1, c + half] : [c - half, y0, a0, c + half, y1, a1]);
function mergedLook(list, color, look, th = 0.025) {
  if (!list.length) return null;
  const m = new THREE.Mesh(mergeGeometries(list.map((b) => decorateGeo(roundedBoxGeo(...b), look, b)), false), lookMat(color, look));
  m.castShadow = m.receiveShadow = true; hullOutline(m, th); return m;
}
const hasAbyss = (map) => !!(map.fall && (map.fall.margin || (map.fall.rects && map.fall.rects.length) || map.fall.openSouth || map.fall.openNorth || map.fall.openWest || map.fall.openEast));
function wallTrim(map, root, look) {
  if (hasAbyss(map) || !look.wall) return;
  const wh = map.wallH || 4, sides = wallSides(map);
  const wc = new THREE.Color((look.wallColor || map.wallColor || ['#e86a5c'])[0]);
  if (look.wall === 'fence') { // moirões + tábua de cima (no miolo da parede de 1 m; saem 6 cm pra dentro)
    const posts = [], rails = [], top = wh + 0.32;
    for (const sd of sides) {
      const n = Math.max(2, Math.round((sd.a1 - sd.a0) / 2.6));
      for (let i = 0; i <= n; i++) { const a = sd.a0 + 0.2 + ((sd.a1 - sd.a0 - 0.4) * i) / n; posts.push(box(sd.ax, sd.c, a - 0.18, a + 0.18, 0, top, 0.56)); }
      rails.push(box(sd.ax, sd.c, sd.a0, sd.a1, wh - 0.02, wh + 0.16, 0.56));
    }
    root.add(mergedLook(posts, '#' + wc.clone().multiplyScalar(0.62).getHexString(), 'wood'), mergedLook(rails, '#' + wc.clone().multiplyScalar(0.72).getHexString(), 'wood'));
  } else { // capa de cima um pouco mais larga e mais escura (muro, concreto, metal)
    const caps = sides.map((sd) => box(sd.ax, sd.c, sd.a0 - 0.08, sd.a1 + 0.08, wh, wh + 0.18, 0.6));
    const capLook = look.wall === 'metal' || look.wall === 'rust' ? 'metal' : look.wall === 'brick' ? 'stone' : 'concrete';
    root.add(mergedLook(caps, '#' + wc.clone().multiplyScalar(0.78).getHexString(), capLook));
  }
}

// ---------- cenário de fora ----------
const GEO = {};
const geo = (k, make) => GEO[k] || (GEO[k] = make());
const trunkG = () => geo('trunk', () => { const t = new THREE.CylinderGeometry(0.28, 0.42, 3.2, 7); t.translate(0, 1.6, 0); return t; });
const crownG = () => geo('crown', () => blobGeo([[0, 4.2, 0, 1.9], [1.2, 3.6, 0.4, 1.3], [-1.1, 3.7, -0.3, 1.4], [0.2, 5.4, 0, 1.3]]));
const bushG = () => geo('bush', () => blobGeo([[0, 0.45, 0, 0.75], [0.6, 0.35, 0.2, 0.55], [-0.55, 0.38, -0.1, 0.6]]));
const ubox = () => geo('ubox', () => { const b = new RoundedBoxGeometry(1, 1, 1, 1, 0.04); b.translate(0, 0.5, 0); return b; });
const roofG = () => geo('roof', () => { const sh = new THREE.Shape([new THREE.Vector2(-0.62, 0), new THREE.Vector2(0.62, 0), new THREE.Vector2(0, 0.55)]); const r = new THREE.ExtrudeGeometry(sh, { depth: 1.1, bevelEnabled: false }); r.translate(0, 0, -0.55); return r; });
function trees(map, root, R, n, off0, off1, col = '#5fa344', taken = []) {
  const pts = scatter(map, R, n, off0, off1, 3.5, taken).map(([x, z]) => { const s = 0.9 + R() * 0.6; return [x, 0, z, s, s, s, R() * 6]; });
  root.add(instancedXf(trunkG(), toon('#7a5233'), pts), ...outlined(crownG(), toon(col), pts, 0.06)); return pts;
}
function bushes(map, root, R, n, col = '#6db24c') {
  const pts = scatter(map, R, n, 2.4, 5).map(([x, z]) => { const s = 0.8 + R() * 0.6; return [x, 0, z, s, s, s, R() * 6]; });
  root.add(...outlined(bushG(), toon(col), pts, 0.04));
}
function barn(map, root) {
  const [hx, hz] = map.size, b = new THREE.Group();
  const prof = new THREE.Shape([new THREE.Vector2(-4, 0), new THREE.Vector2(4, 0), new THREE.Vector2(4, 4.4), new THREE.Vector2(0, 7.2), new THREE.Vector2(-4, 4.4)]);
  const bg = new THREE.ExtrudeGeometry(prof, { depth: 6, bevelEnabled: false }); bg.translate(0, 0, -3);
  const body = new THREE.Mesh(bg, toon('#c8443a')); b.add(body);
  const roofs = [];
  for (const s of [-1, 1]) { const r = new THREE.Mesh(roundedBoxGeo(-2.55, -0.14, -3.4, 2.55, 0.14, 3.4), toon('#5b3427')); r.position.set(s * 2.05, 5.85, 0); r.rotation.z = -s * Math.atan2(2.8, 4); b.add(r); roofs.push(r); }
  const door = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.2), toon('#f4ead8')); door.position.set(0, 1.6, 3.01); b.add(door);
  const doorX = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.8), toon('#a8362e')); doorX.position.set(0, 1.6, 3.02); b.add(doorX);
  const loft = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.1), toon('#f4ead8')); loft.position.set(0, 5.0, 3.01); b.add(loft);
  for (const o of [body, ...roofs]) hullOutline(o, 0.06);
  b.position.set(-hx - 16, 0, -hz - 13); b.rotation.y = 0.6; root.add(b);
}
function tufts(map, root, R) {
  const [hx, hz] = map.size;
  const tuft = geo('tuft', () => mergeGeometries([0, 1, 2, 3, 4].map((k) => { const c = new THREE.ConeGeometry(0.05, 0.26 + (k % 3) * 0.05, 4); c.rotateZ((k - 2) * 0.28); c.rotateY(k * 1.3); c.translate((k - 2) * 0.05, 0.12, ((k * 7) % 3 - 1) * 0.04); return c; }), false));
  const pts = [], push = (x, z) => { const s = 0.8 + R() * 0.6; pts.push([x, 0, z, s, s, s, R() * 6]); };
  for (let x = -hx + 0.3; x < hx - 0.2; x += 0.55 + R() * 0.5) { if (R() < 0.75) push(x, -hz + 0.12); if (R() < 0.75) push(x + 0.2, hz - 0.12); }
  for (let z = -hz + 0.3; z < hz - 0.2; z += 0.55 + R() * 0.5) { if (R() < 0.75) push(-hx + 0.12, z); if (R() < 0.75) push(hx - 0.12, z + 0.2); }
  for (const p of map.props || []) if (p.t === 'hay' || p.t === 'keg') for (let k = 0; k < 4; k++) { const a = R() * 6.28, rr = 1.0 + R() * 0.4; push(p.x + Math.cos(a) * rr, p.z + Math.sin(a) * rr * 0.7); }
  root.add(instancedXf(tuft, toon('#6fa64a'), pts));
}
function windowsTex(night) {
  const k = night ? 'winN' : 'winD'; if (TEX[k]) return TEX[k];
  const c = document.createElement('canvas'); c.width = 128; c.height = 256; const x = c.getContext('2d'), R = rng(night ? 9 : 5);
  x.fillStyle = night ? '#000' : '#f4f0ea'; x.fillRect(0, 0, 128, 256);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) {
    const lit = R() < 0.45; x.fillStyle = night ? (lit ? '#ffd27a' : '#000') : '#5d7390';
    x.fillRect(10 + i * 29, 12 + j * 30, 20, 20); if (!night) { x.fillStyle = '#9cb4cc'; x.fillRect(12 + i * 29, 14 + j * 30, 7, 7); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.userData.shared = true; TEX[k] = t; return t;
}
function buildings(map, root, R, n, night) {
  const pts = scatter(map, R, n, 15, 40, 10).map(([x, z]) => { const w = 7 + R() * 5, h = 9 + R() * 16; return [x, 0, z, w, h, w * (0.8 + R() * 0.3), Math.round(R() * 4) * Math.PI / 2, night ? ['#3a4458', '#46405a', '#384a50'][Math.floor(R() * 3)] : ['#e8d8c0', '#d9c2a6', '#c9d3dc', '#f0e2c8', '#d8b8a0'][Math.floor(R() * 5)]]; });
  const mat = night ? toon('#ffffff', { map: windowsTex(false), emissiveMap: windowsTex(true), emissive: new THREE.Color('#ffd27a').multiplyScalar(1.6) }) : toon('#ffffff', { map: windowsTex(false) });
  if (night) mat.map = null;
  root.add(...outlined(ubox(), mat, pts, 0.08));
  // telhado plano com caixa d'água
  root.add(instancedXf(ubox(), toon('#8a8e96'), pts.map(([x, , z, w, h, d, ry]) => [x + w * 0.15, h, z, 2, 1.4, 2, ry])));
}
function houses(map, root, R, n, taken) {
  const pts = scatter(map, R, n, 8, 20, 9, taken).map(([x, z]) => { const w = 6 + R() * 2, h = 3.2 + R() * 1.2; return [x, 0, z, w, h, w * 0.85, Math.round(R() * 4) * Math.PI / 2, ['#f2d16b', '#f4e3c4', '#bfe3f0', '#f6c6c0', '#d9ecc4'][Math.floor(R() * 5)]]; });
  root.add(...outlined(ubox(), toon('#ffffff', { map: windowsTex(false) }), pts, 0.06));
  root.add(...outlined(roofG(), toon('#ffffff'), pts.map(([x, , z, w, h, d, ry]) => [x, h, z, w * 1.12, w * 0.9, d * 1.08, ry, ['#c0503a', '#8a4a32', '#5a6a7a'][Math.floor(R() * 3)]]), 0.06));
}
function containers(map, root, R, n) {
  const base = scatter(map, R, n, 4, 16, 7).map(([x, z]) => [x, 0, z, 6, 2.6, 2.45, Math.round(R() * 2) * Math.PI / 2 + (R() - 0.5) * 0.1, ['#b8402e', '#2f6c9c', '#3f8a4a', '#d98b2b', '#7a7f86'][Math.floor(R() * 5)]]);
  const stack = base.filter(() => R() < 0.45).map(([x, , z, a, b, c, ry]) => [x, 2.6, z, a, b, c, ry + (R() - 0.5) * 0.15, ['#b8402e', '#2f6c9c', '#3f8a4a', '#d98b2b'][Math.floor(R() * 4)]]);
  const all = [...base, ...stack], m = toon('#ffffff', { map: lookTex('metal') });
  root.add(...outlined(ubox(), m, all, 0.05, true));
}
function spooky(map, root, R) {
  const dead = geo('dead', () => { const parts = [[0, 1.8, 0, 0.12, 0.28, 3.6, 0, 0]]; for (let k = 0; k < 5; k++) parts.push([0, 2 + k * 0.45, 0, 0.04, 0.1, 1.4 - k * 0.12, 0.9 + (k % 2) * 0.3, k * 2.2]);
    return mergeGeometries(parts.map(([x, y, z, r0, r1, h, tilt, rot]) => { const c = new THREE.CylinderGeometry(r0, r1, h, 5); if (tilt) { c.translate(0, h / 2, 0); c.rotateZ(tilt); c.rotateY(rot); } c.translate(x, y - (tilt ? 0 : 0), z); return c; }), false); });
  const dpts = scatter(map, R, scaleN(map, 10), 4, 16, 3).map(([x, z]) => { const s = 0.9 + R() * 0.7; return [x, 0, z, s, s, s, R() * 6]; });
  root.add(...outlined(dead, toon('#3a2e28'), dpts, 0.03));
  const stones = scatter(map, R, scaleN(map, 16), 2.2, 8).map(([x, z]) => [x, 0, z, 0.8, 1 + R() * 0.4, 0.22, R() * 0.6 - 0.3]);
  root.add(...outlined(ubox(), toon('#8c8a85', { map: lookTex('stone') }), stones, 0.03));
  const pk = geo('pumpkin', () => { const sp = new THREE.SphereGeometry(0.45, 12, 8); sp.scale(1, 0.75, 1); sp.translate(0, 0.33, 0); return sp; });
  const ppts = scatter(map, R, scaleN(map, 8), 2.2, 6).map(([x, z]) => [x, 0, z, 1, 1, 1, R() * 6]);
  root.add(...outlined(pk, toon('#e8782a', { emissive: new THREE.Color('#ff8a2a').multiplyScalar(0.35) }), ppts, 0.03));
}
function pines(map, root, R) {
  const tg = geo('pine', () => { const t = new THREE.CylinderGeometry(0.22, 0.38, 2.4, 6); t.translate(0, 1.2, 0); return t; });
  const cg = geo('pineTop', () => mergeGeometries([[1.6, 2.4, 2.4], [1.2, 1.9, 3.6]].map(([r, h, y]) => { const c = new THREE.ConeGeometry(r, h, 7); c.translate(0, y, 0); return c; }), false));
  const sg = geo('pineSnow', () => { const c = new THREE.ConeGeometry(0.75, 1.2, 7); c.translate(0, 4.6, 0); return c; });
  const pts = scatter(map, R, scaleN(map, 22), 3, 22, 3).map(([x, z]) => { const s = 0.9 + R() * 0.8; return [x, 0, z, s, s, s, R() * 6]; });
  root.add(instancedXf(tg, toon('#3a2a22'), pts), ...outlined(cg, toon('#2f4a3c'), pts, 0.05), instancedXf(sg, toon('#eef3f7'), pts));
}
function neonTrim(map, root) { // fita neon no alto das paredes de dentro (bloom pega)
  const [hx, hz] = map.size, wh = (map.wallH || 4) - 0.18, cols = ['#ff5fa2', '#7DF9FF'];
  wallSides(map).forEach((sd, i) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(...(sd.ax === 'x' ? [sd.a1 - sd.a0 - 2, 0.07, 0.07] : [0.07, 0.07, sd.a1 - sd.a0])), new THREE.MeshBasicMaterial({ color: new THREE.Color(cols[i % 2]).multiplyScalar(2.2), toneMapped: false, fog: false }));
    if (sd.ax === 'x') m.position.set(0, wh, sd.inner - Math.sign(sd.inner) * 0.06); else m.position.set(sd.inner - Math.sign(sd.inner) * 0.06, wh, 0);
    root.add(m);
  });
  void hx; void hz;
}
const DECOR = {
  farm: (map, root, R, look) => { const t = trees(map, root, R, scaleN(map, 14), 7, 18); bushes(map, root, R, scaleN(map, 26)); if (look.barn) barn(map, root); void t; },
  countryside: (map, root, R) => { trees(map, root, R, scaleN(map, 18), 5, 22); bushes(map, root, R, scaleN(map, 22)); },
  suburb: (map, root, R) => { const t = trees(map, root, R, scaleN(map, 12), 4, 9); bushes(map, root, R, scaleN(map, 20)); houses(map, root, R, scaleN(map, 7), t); },
  city: (map, root, R) => { buildings(map, root, R, scaleN(map, 12), false); trees(map, root, R, scaleN(map, 8), 3, 6); },
  'night-city': (map, root, R) => { buildings(map, root, R, scaleN(map, 12), true); },
  industrial: (map, root, R) => { containers(map, root, R, scaleN(map, 10)); trees(map, root, R, scaleN(map, 6), 14, 24, '#6f9a4a'); },
  spooky: (map, root, R) => spooky(map, root, R),
  pines: (map, root, R) => pines(map, root, R),
  bar: (map, root, R) => { neonTrim(map, root); buildings(map, root, R, scaleN(map, 10), true); },
};
export function buildDecor(map, group, look) {
  if (!look) return;
  const root = new THREE.Group(); root.name = 'decor:' + map.id; const R = rng(77 + map.id.length * 13);
  wallTrim(map, root, look);
  if (look.tufts) tufts(map, root, R);
  const f = DECOR[look.decor]; if (f && !hasAbyss(map)) f(map, root, R, look);
  group.add(noRay(root));
}

// ---------- piso xadrez (pal.tiles) bonito: rejunte, chanfro claro/escuro e variação por ladrilho ----------
export function tileTex(c1, c2) {
  const k = 'tiles|' + c1 + c2; if (TEX[k]) return TEX[k];
  const S = 512, n = 4, t = S / n, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), R = rng(31);
  const A = new THREE.Color(c1), B = new THREE.Color(c2), grout = A.clone().lerp(B, 0.5).multiplyScalar(0.72);
  x.fillStyle = '#' + grout.getHexString(); x.fillRect(0, 0, S, S);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const base = ((i + j) % 2 ? B : A).clone().multiplyScalar(0.96 + R() * 0.08), px = i * t + 4, py = j * t + 4, w = t - 8;
    x.fillStyle = '#' + base.getHexString(); x.fillRect(px, py, w, w);
    x.fillStyle = 'rgba(255,255,255,0.22)'; x.fillRect(px, py, w, 4); x.fillRect(px, py, 4, w);
    x.fillStyle = 'rgba(0,0,0,0.12)'; x.fillRect(px, py + w - 4, w, 4); x.fillRect(px + w - 4, py, 4, w);
    for (let k2 = 0; k2 < 140; k2++) { x.fillStyle = `rgba(${R() < 0.5 ? '0,0,0' : '255,255,255'},0.05)`; x.fillRect(px + R() * w, py + R() * w, 3, 3); }
    const gr = x.createRadialGradient(px + w * R(), py + w * R(), 0, px + w / 2, py + w / 2, w); gr.addColorStop(0, 'rgba(255,255,255,0.08)'); gr.addColorStop(1, 'rgba(0,0,0,0.05)'); x.fillStyle = gr; x.fillRect(px, py, w, w);
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 8; tex.userData.shared = true; TEX[k] = tex; return tex;
}

// ---------- props feitos em código: caixa vira caixa chanfrada, peça grande ganha contorno ----------
const _sz = new THREE.Vector3();
export function softenObject(root, th = 0.022) {
  const list = []; root.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && !o.userData.isOutline) list.push(o); });
  for (const m of list) {
    const gp = m.geometry;
    if (gp && gp.type === 'BoxGeometry') {
      const { width: w, height: h, depth: d } = gp.parameters, r = Math.min(0.06, Math.min(w, h, d) * 0.22);
      if (r >= 0.012) { m.geometry = new RoundedBoxGeometry(w, h, d, bevelSegs, r); const ol = m.children.find((c) => c.userData.isOutline); if (ol) { m.remove(ol); hullOutline(m, ol.userData.olTh || th); } }
    }
    const mat = m.material;
    if (!m.children.some((c) => c.userData.isOutline) && mat && mat.isMeshToonMaterial && !mat.transparent) {
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); m.geometry.boundingBox.getSize(_sz);
      if (Math.min(_sz.x, _sz.y, _sz.z) >= 0.1 && Math.max(_sz.x, _sz.y, _sz.z) >= 0.7) hullOutline(m, th);
    }
  }
  return root;
}
