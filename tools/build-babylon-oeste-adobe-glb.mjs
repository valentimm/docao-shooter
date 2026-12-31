import { fileURLToPath } from 'url';
import fs from 'fs';

// Multi-material GLB builder for OESTE_VARIANTE='ADOBE'
// Zero collision (visual details only); main plaster volumes are textured boxes in babylon-map.js.
// Tema do mapa: mesmas cores do templo, da praça e do leste (babylon-map.js e GLBs das áreas prontas).
// Sai o reboco branco e o terracota saturado. Lonas usam a lona verde-acinzentada de Pilares.
const MATS = [
  { name: 'stoneTrim', hex: '#a18b6c', rough: 0.90 }, // 0: frisos e capas de pedra (C.stairRiser)
  { name: 'stoneTrimDark', hex: '#817362', rough: 0.92 }, // 1: rodapés e sombra (C.brickDark)
  { name: 'stoneTrimLight', hex: '#b89d79', rough: 0.88 }, // 2: realce de pedra (C.plaster)
  { name: 'wood', hex: '#463727', rough: 0.88 }, // 3: vigas, guarda-corpo, molduras (C.timber)
  { name: 'woodMid', hex: '#765b3f', rough: 0.86 }, // 4: deck da varanda, tábuas, batentes (C.plank)
  { name: 'woodDark', hex: '#33271b', rough: 0.92 }, // 5: vãos escuros de porta/janela (C.timberDark)
  { name: 'soil', hex: '#59422f', rough: 0.96 }, // 6: terra seca das floreiras
  { name: 'shrubDry', hex: '#a89672', rough: 0.92 }, // 7: arbusto seco bege/palha claro
  { name: 'shrubOlive', hex: '#7e7352', rough: 0.92 }, // 8: arbusto seco oliva terroso
  { name: 'plasterWarm', hex: '#b89d79', rough: 0.92 }, // 9: reboco do templo (C.plaster)
  { name: 'stone', hex: '#a59582', rough: 0.93 }, // 10: tijolo do templo (C.brick)
  { name: 'stoneDark', hex: '#948573', rough: 0.94 }, // 11: tijolo médio (C.brickMid)
  { name: 'clayJar', hex: '#b37a4c', rough: 0.88 }, // 12: jarros de barro (C.clayPot)
  { name: 'waterDark', hex: '#3c8594', rough: 0.35 }, // 13: água da fonte da praça (babylon-centro.glb)
  { name: 'cloth', hex: '#969c82', rough: 0.90 }, // 14: lona verde-acinzentada (Pilares, arco norte)
  { name: 'clothDark', hex: '#747b64', rough: 0.92 }, // 15: dobra da lona (Pilares)
  { name: 'clothLight', hex: '#8b9178', rough: 0.88 }, // 16: topo da lona (Pilares)
  { name: 'shadedSand', hex: '#7a5d3f', rough: 0.96 }, // 17: areia sombreada sob os arcos
  { name: 'terraceSand', hex: '#9e7c58', rough: 0.94 }, // 18: areia quente do terraço
  { name: 'clayJarMuted', hex: '#8d745a', rough: 0.91 }, // 19: jarros de barro terroso (Conceito M)
];

const buckets = MATS.map(() => ({ pos: [], nor: [] }));

function tri(mat, a, b, c) {
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
  const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
  let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
  const l = Math.hypot(nx, ny, nz);
  if (l < 1e-9) return;
  nx /= l; ny /= l; nz /= l;
  const bk = buckets[mat];
  for (const p of [a, b, c]) {
    bk.pos.push(p[0], p[1], p[2]);
    bk.nor.push(nx, ny, nz);
  }
}

function quad(mat, a, b, c, d) { tri(mat, a, b, c); tri(mat, a, c, d); }

function box(mat, x0, y0, z0, x1, y1, z1, ry = 0) {
  if (x1 < x0) [x0, x1] = [x1, x0];
  if (y1 < y0) [y0, y1] = [y1, y0];
  if (z1 < z0) [z0, z1] = [z1, z0];
  if (ry) {
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, hx = (x1 - x0) / 2, hz = (z1 - z0) / 2;
    const c = Math.cos(ry), s = Math.sin(ry);
    const p = (lx, y, lz) => [cx + lx * c - lz * s, y, cz + lx * s + lz * c];
    const b0 = p(-hx, y0, -hz), b1 = p(hx, y0, -hz), b2 = p(hx, y0, hz), b3 = p(-hx, y0, hz);
    const t0 = p(-hx, y1, -hz), t1 = p(hx, y1, -hz), t2 = p(hx, y1, hz), t3 = p(-hx, y1, hz);
    quad(mat, t3, t2, t1, t0); quad(mat, b0, b1, b2, b3);
    quad(mat, b3, b2, t2, t3); quad(mat, b1, b0, t0, t1); quad(mat, b2, b1, t1, t2); quad(mat, b0, b3, t3, t0);
    return;
  }
  quad(mat, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
  quad(mat, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
  quad(mat, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
  quad(mat, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
  quad(mat, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]);
  quad(mat, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
}

// ---------- Architectural Helpers ----------

// Thin terracotta trim band around top or bottom of a rectangular block
function trimBand(x0, z0, x1, z1, y0, y1, mat = 0, out = 0.035) {
  // N, S, E, W strips
  box(mat, x0 - out, y0, z0 - out, x1 + out, y1, z0 + 0.02);
  box(mat, x0 - out, y0, z1 - 0.02, x1 + out, y1, z1 + out);
  box(mat, x1 - 0.02, y0, z0 - out, x1 + out, y1, z1 + out);
  box(mat, x0 - out, y0, z0 - out, x0 + 0.02, y1, z1 + out);
}

// Terracotta roof parapet rim (hollow frame on top of roof)
function roofRim(x0, z0, x1, z1, yTop, h = 0.14, thick = 0.18, mat = 0) {
  const o = 0.04;
  box(mat, x0 - o, yTop - 0.04, z0 - o, x1 + o, yTop + h, z0 + thick);
  box(mat, x0 - o, yTop - 0.04, z1 - thick, x1 + o, yTop + h, z1 + o);
  box(mat, x1 - thick, yTop - 0.04, z0 - o, x1 + o, yTop + h, z1 + o);
  box(mat, x0 - o, yTop - 0.04, z0 - o, x0 + thick, yTop + h, z1 + o);
}

// Row of protruding wooden beam ends (vigas) along an axis-aligned face
// face: '+x' | '-x' | '+z' | '-z'
function beamRow(face, coord, y, from, to, count, len = 0.34, size = 0.13) {
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const p = from + (to - from) * t;
    const hs = size / 2;
    if (face === '+x') box(3, coord - 0.06, y - hs, p - hs, coord + len, y + hs, p + hs);
    else if (face === '-x') box(3, coord - len, y - hs, p - hs, coord + 0.06, y + hs, p + hs);
    else if (face === '+z') box(3, p - hs, y - hs, coord - 0.06, p + hs, y + hs, coord + len);
    else if (face === '-z') box(3, p - hs, y - hs, coord - len, p + hs, y + hs, coord + 0.06);
  }
}

// Shallow relief wooden window on a solid wall face (no hole in wall)
function adobeWindow(face, coord, centerAlong, yBot, w = 0.65, h = 0.72) {
  const hw = w / 2;
  const d = 0.035;
  const lintelOver = 0.14;
  if (face === '+x' || face === '-x') {
    const s = face === '+x' ? 1 : -1;
    const xA = coord, xB = coord + s * d, xF = coord + s * (d + 0.035);
    // dark recessed glass/interior
    box(5, xA, yBot + 0.06, centerAlong - hw + 0.06, xB, yBot + h - 0.06, centerAlong + hw - 0.06);
    // timber side frames
    box(3, xA, yBot, centerAlong - hw, xF, yBot + h, centerAlong - hw + 0.07);
    box(3, xA, yBot, centerAlong + hw - 0.07, xF, yBot + h, centerAlong + hw);
    // lintel & sill
    box(3, xA, yBot + h - 0.04, centerAlong - hw - lintelOver, xF + s * 0.03, yBot + h + 0.09, centerAlong + hw + lintelOver);
    box(4, xA, yBot - 0.06, centerAlong - hw - 0.06, xF + s * 0.02, yBot + 0.05, centerAlong + hw + 0.06);
    // vertical mullion
    box(4, xA, yBot + 0.06, centerAlong - 0.025, xB + s * 0.015, yBot + h - 0.06, centerAlong + 0.025);
  } else {
    const s = face === '+z' ? 1 : -1;
    const zA = coord, zB = coord + s * d, zF = coord + s * (d + 0.035);
    box(5, centerAlong - hw + 0.06, yBot + 0.06, zA, centerAlong + hw - 0.06, yBot + h - 0.06, zB);
    box(3, centerAlong - hw, yBot, zA, centerAlong - hw + 0.07, yBot + h, zF);
    box(3, centerAlong + hw - 0.07, yBot, zA, centerAlong + hw, yBot + h, zF);
    box(3, centerAlong - hw - lintelOver, yBot + h - 0.04, zA, centerAlong + hw + lintelOver, yBot + h + 0.09, zF + s * 0.03);
    box(4, centerAlong - hw - 0.06, yBot - 0.06, zA, centerAlong + hw + 0.06, yBot + 0.05, zF + s * 0.02);
    box(4, centerAlong - 0.025, yBot + 0.06, zA, centerAlong + 0.025, yBot + h - 0.06, zB + s * 0.015);
  }
}

// Shallow relief wooden door on a solid wall face (no hole in wall)
function adobeDoor(face, coord, centerAlong, yBot, w = 1.10, h = 1.95) {
  const hw = w / 2;
  const d = 0.04;
  if (face === '+x' || face === '-x') {
    const s = face === '+x' ? 1 : -1;
    const xA = coord, xB = coord + s * d, xF = coord + s * (d + 0.045);
    box(5, xA, yBot, centerAlong - hw + 0.08, xB, yBot + h - 0.08, centerAlong + hw - 0.08);
    // vertical plank slats
    for (let i = -2; i <= 2; i++) {
      const zc = centerAlong + i * ((w - 0.20) / 5);
      box(4, xB - s * 0.01, yBot + 0.04, zc - 0.015, xB + s * 0.015, yBot + h - 0.10, zc + 0.015);
    }
    // cross braces
    box(3, xB, yBot + h * 0.28, centerAlong - hw + 0.10, xB + s * 0.025, yBot + h * 0.28 + 0.09, centerAlong + hw - 0.10);
    box(3, xB, yBot + h * 0.72, centerAlong - hw + 0.10, xB + s * 0.025, yBot + h * 0.72 + 0.09, centerAlong + hw - 0.10);
    // heavy wooden frame + lintel
    box(3, xA, yBot, centerAlong - hw, xF, yBot + h, centerAlong - hw + 0.09);
    box(3, xA, yBot, centerAlong + hw - 0.09, xF, yBot + h, centerAlong + hw);
    box(3, xA, yBot + h - 0.06, centerAlong - hw - 0.18, xF + s * 0.03, yBot + h + 0.11, centerAlong + hw + 0.18);
  } else {
    const s = face === '+z' ? 1 : -1;
    const zA = coord, zB = coord + s * d, zF = coord + s * (d + 0.045);
    box(5, centerAlong - hw + 0.08, yBot, zA, centerAlong + hw - 0.08, yBot + h - 0.08, zB);
    for (let i = -2; i <= 2; i++) {
      const xc = centerAlong + i * ((w - 0.20) / 5);
      box(4, xc - 0.015, yBot + 0.04, zB - s * 0.01, xc + 0.015, yBot + h - 0.10, zB + s * 0.015);
    }
    box(3, centerAlong - hw + 0.10, yBot + h * 0.28, zB, centerAlong + hw - 0.10, yBot + h * 0.28 + 0.09, zB + s * 0.025);
    box(3, centerAlong - hw + 0.10, yBot + h * 0.72, zB, centerAlong + hw - 0.10, yBot + h * 0.72 + 0.09, zB + s * 0.025);
    box(3, centerAlong - hw, yBot, zA, centerAlong - hw + 0.09, yBot + h, zF);
    box(3, centerAlong + hw - 0.09, yBot, zA, centerAlong + hw, yBot + h, zF);
    box(3, centerAlong - hw - 0.18, yBot + h - 0.06, zA, centerAlong + hw + 0.18, yBot + h + 0.11, zF + s * 0.03);
  }
}

// Draped terracotta cloth over the top of a block, with scalloped hanging flaps on selected sides
// sides: { n, s, e, w } booleans
function drapedCloth(x0, z0, x1, z1, yTop, drop = 0.55, sides = { n: true, s: true, e: true, w: true }, ry = 0) {
  const pad = 0.045;
  const thick = 0.038;
  // Top cloth sheet
  box(14, x0 - pad, yTop, z0 - pad, x1 + pad, yTop + thick, z1 + pad, ry);
  // Subtle lighter woven center stripe on top
  const ix = Math.min(0.18, (x1 - x0) * 0.15);
  const iz = Math.min(0.18, (z1 - z0) * 0.15);
  box(16, x0 + ix, yTop + thick, z0 + iz, x1 - ix, yTop + thick + 0.012, z1 - iz, ry);

  // Scalloped hanging curtains (constructed in local space if ry != 0)
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const w = x1 - x0, d = z1 - z0;
  const c = Math.cos(ry), s = Math.sin(ry);
  const rotPt = (lx, y, lz) => [cx + lx * c - lz * s, y, cz + lx * s + lz * c];

  function skirt(axis, sign, spanLen, halfOther) {
    const segs = Math.max(4, Math.round(spanLen / 0.32));
    const step = (spanLen + 2 * pad) / segs;
    const start = -spanLen / 2 - pad;
    const offOut = halfOther + pad;
    const offIn = halfOther + 0.012;
    for (let i = 0; i < segs; i++) {
      const u0 = start + i * step;
      const u1 = u0 + step;
      // scalloped wave along bottom edge
      const f0 = 0.72 + 0.28 * Math.abs(Math.sin((i / segs) * Math.PI * 2 + 0.4));
      const f1 = 0.72 + 0.28 * Math.abs(Math.sin(((i + 1) / segs) * Math.PI * 2 + 0.4));
      const yB0 = yTop - drop * f0;
      const yB1 = yTop - drop * f1;
      const mat = i % 2 === 0 ? 14 : 15; // alternating subtle cloth folds!
      if (axis === 'z') {
        const zO = sign * offOut, zI = sign * offIn;
        const a = rotPt(u0, yTop + thick, zO), b = rotPt(u1, yTop + thick, zO);
        const cP = rotPt(u1, yB1, zO), dP = rotPt(u0, yB0, zO);
        if (sign > 0) quad(mat, dP, cP, b, a); else quad(mat, a, b, cP, dP);
        // back face slightly inside
        const ai = rotPt(u0, yTop + thick, zI), bi = rotPt(u1, yTop + thick, zI);
        const ci = rotPt(u1, yB1, zI), di = rotPt(u0, yB0, zI);
        if (sign > 0) quad(15, ai, bi, ci, di); else quad(15, di, ci, bi, ai);
      } else {
        const xO = sign * offOut, xI = sign * offIn;
        const a = rotPt(xO, yTop + thick, u0), b = rotPt(xO, yTop + thick, u1);
        const cP = rotPt(xO, yB1, u1), dP = rotPt(xO, yB0, u0);
        if (sign > 0) quad(mat, a, b, cP, dP); else quad(mat, dP, cP, b, a);
        const ai = rotPt(xI, yTop + thick, u0), bi = rotPt(xI, yTop + thick, u1);
        const ci = rotPt(xI, yB1, u1), di = rotPt(xI, yB0, u0);
        if (sign > 0) quad(15, di, ci, bi, ai); else quad(15, ai, bi, ci, di);
      }
    }
  }
  if (sides.s) skirt('z', 1, w, d / 2);
  if (sides.n) skirt('z', -1, w, d / 2);
  if (sides.e) skirt('x', 1, d, w / 2);
  if (sides.w) skirt('x', -1, d, w / 2);
}

// Deterministic pseudo-random for shrub frond placement
let seed = 1337;
function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

// Dry desert planter with terracotta/plaster rim, dark soil bed, and low dry shrub tufts (no collision)
function dryPlanter(x0, z0, x1, z1, yTop, shrubScale = 1.0) {
  const rimW = Math.min(0.14, (x1 - x0) * 0.14, (z1 - z0) * 0.14);
  const rimH = 0.09;
  // Rim around edges (terracotta + warm plaster outer lip)
  box(0, x0 - 0.02, yTop, z0 - 0.02, x1 + 0.02, yTop + rimH, z0 + rimW);
  box(0, x0 - 0.02, yTop, z1 - rimW, x1 + 0.02, yTop + rimH, z1 + 0.02);
  box(0, x0 - 0.02, yTop, z0 - 0.02, x0 + rimW, yTop + rimH, z1 + 0.02);
  box(0, x1 - rimW, yTop, z0 - 0.02, x1 + 0.02, yTop + rimH, z1 + 0.02);
  // Dark soil bed inside
  box(6, x0 + rimW, yTop, z0 + rimW, x1 - rimW, yTop + 0.05, z1 - rimW);

  // Desert shrub tufts (crossed angled blades / twigs in dry tan and muted olive)
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const rx = Math.max(0.12, (x1 - x0) * 0.32);
  const rz = Math.max(0.12, (z1 - z0) * 0.32);
  const tufts = Math.max(18, Math.round(((x1 - x0) * (z1 - z0)) * 22));
  for (let i = 0; i < tufts; i++) {
    const px = cx + (rnd() * 2 - 1) * rx;
    const pz = cz + (rnd() * 2 - 1) * rz;
    const ang = rnd() * Math.PI * 2;
    const lean = (0.15 + rnd() * 0.30) * shrubScale;
    const h = (0.36 + rnd() * 0.38) * shrubScale;
    const bw = (0.055 + rnd() * 0.045) * shrubScale;
    const mat = rnd() < 0.68 ? 7 : 8;
    const dx = Math.cos(ang), dz = Math.sin(ang);
    const nx = -dz * bw, nz = dx * bw;
    const y0 = yTop + 0.04;
    const tip = [px + dx * lean, y0 + h, pz + dz * lean];
    const bL = [px - nx, y0, pz - nz];
    const bR = [px + nx, y0, pz + nz];
    tri(mat, bL, bR, tip);
    tri(mat, bR, bL, tip);
  }
}

// (A) Antiga Casa da Varanda substituída pelo Prédio Quadrado da Esquina Sudoeste (seção D abaixo)

// ============================================================
// (B) WEST PERIMETER WALLS (z: -12.00..10.50)
// ============================================================
// Terracotta base strips & top cap moldings + protruding wooden beam ends
beamRow('+x', -29.65, 2.72, 6.8, 10.1, 3, 0.34, 0.13);
// trimBand(-31.10, 6.25, -29.65, 10.50, 3.04, 3.16, 0, 0.03);
box(1, -29.65, 0.0, 6.25, -29.60, 0.24, 10.50);
adobeWindow('+x', -29.65, 8.4, 1.55, 0.60, 0.62);

beamRow('+x', -31.05, 2.42, 3.6, 5.8, 3, 0.34, 0.13);
// trimBand(-32.55, 3.15, -31.05, 6.25, 2.74, 2.86, 0, 0.03);
box(1, -31.05, 0.0, 3.15, -31.00, 0.24, 6.25);

beamRow('+x', -31.76, 1.94, -2.2, 2.6, 4, 0.32, 0.12);
// trimBand(-32.55, -2.75, -31.76, 3.15, 2.25, 2.35, 0, 0.03);
box(1, -31.76, 0.0, -2.75, -31.71, 0.24, 3.15);

// Pilaster at z: -0.90..0.70
// trimBand(-31.82, -0.90, -31.55, 0.70, 2.50, 2.61, 0, 0.03);
beamRow('+x', -31.55, 2.25, -0.5, 0.3, 2, 0.28, 0.11);

beamRow('+x', -31.72, 2.24, -4.2, -3.1, 2, 0.32, 0.12);
// trimBand(-32.58, -4.60, -31.72, -2.75, 2.54, 2.65, 0, 0.03);

beamRow('+x', -29.60, 2.48, -5.5, -4.9, 2, 0.34, 0.13);
// trimBand(-32.55, -5.80, -29.60, -4.60, 2.80, 2.91, 0, 0.03);

beamRow('+x', -29.60, 2.62, -10.2, -6.4, 4, 0.34, 0.13);
// trimBand(-31.10, -10.80, -29.60, -5.80, 2.94, 3.06, 0, 0.03);
box(1, -29.60, 0.0, -10.80, -29.55, 0.24, -5.80);
adobeWindow('+x', -29.40, -7.8, 1.15, 0.62, 0.65);

beamRow('+z', -10.80, 1.76, -30.4, -25.0, 5, 0.32, 0.12);
// trimBand(-31.10, -12.00, -24.30, -10.80, 2.05, 2.15, 0, 0.03);

// ============================================================
// (C) MIDGROUND WEST COURTYARD — KIOSKS & DRAPED CLOTHS
//     (Original adobe stalls replacing truck, containers, dumpsters)
// ============================================================
// Kiosk 1 (Truck-bed volume x:-24.05..-20.50, z:-5.30..-3.20, y:0..2.15)
// Interior stays open overhead for player walking inside at y=1.02!
// Draped terracotta cloths over the 3 parapet walls + woven terracotta floor rug
drapedCloth(-24.05, -5.30, -20.50, -5.15, 2.15, 0.68, { n: true, s: false, e: true, w: true });
drapedCloth(-24.05, -3.35, -20.50, -3.20, 2.15, 0.68, { n: false, s: true, e: true, w: true });
drapedCloth(-20.66, -5.30, -20.50, -3.20, 2.15, 0.68, { n: true, s: true, e: true, w: false });
// Woven terracotta floor rug inside stall at y=1.02
box(14, -23.85, 1.02, -5.05, -20.72, 1.042, -3.45);
box(16, -23.55, 1.042, -4.85, -21.02, 1.052, -3.65);
trimBand(-24.05, -5.30, -20.50, -3.20, 0.0, 0.22, 1, 0.025);

// Tall whitewashed adobe pillar next to Kiosk 1 (Truck-cab volume x:-20.24..-18.55, z:-5.30..-3.20, y:0..2.52)
// trimBand(-20.24, -5.30, -18.55, -3.20, 2.46, 2.56, 0, 0.03);
trimBand(-20.24, -5.30, -18.55, -3.20, 0.0, 0.22, 1, 0.025);
beamRow('+x', -18.55, 2.20, -4.85, -3.65, 2, 0.28, 0.11);
beamRow('+z', -3.20, 2.20, -19.85, -18.95, 2, 0.28, 0.11);
adobeWindow('+z', -3.20, -19.40, 1.15, 0.56, 0.62);

// Kiosk 2 (NW Container volume x:-21.25..-18.30, z:-14.05..-10.50)
// South tall tier (y=2.02) & North lower tier (y=1.25) with full draped terracotta cloths!
drapedCloth(-21.25, -11.90, -18.30, -10.50, 2.02, 0.62, { n: true, s: true, e: true, w: true });
drapedCloth(-21.25, -14.05, -18.30, -11.95, 1.25, 0.45, { n: true, s: false, e: true, w: true });
trimBand(-21.25, -14.05, -18.30, -10.50, 0.0, 0.18, 1, 0.025);

// Kiosk 3 (3 Dumpster volumes against central temple west wall, x:-13.95..-11.95, z:-10.00..-6.15)
drapedCloth(-13.95, -10.00, -11.95, -8.80, 1.25, 0.46, { n: true, s: true, e: false, w: true }, -0.03);
drapedCloth(-13.95, -8.65, -11.95, -7.45, 1.25, 0.46, { n: true, s: true, e: false, w: true }, 0.01);
drapedCloth(-13.95, -7.30, -11.95, -6.15, 1.25, 0.46, { n: true, s: true, e: false, w: true }, -0.02);

// ============================================================
// (D) PRÉDIO QUADRADO DA ESQUINA SUDOESTE (CONCEITO M — ESCADAS LARGAS)
//     Corpo quadrado: 9,40 x 9,40 m (x:-25.55..-16.15, z:7.10..16.50), piso terraço y=3,42 m
//     2 arcos redondos abertos na Face Norte (z=7.10..8.00) e 2 na Face Leste (x=-17.05..-16.15)
//     2 escadas largas em V (4,10 m totais / 3,66 m úteis): Oeste e Sul
// ============================================================

// Helper: tímpano/enxuta de arco redondo 3D (sem colisão; verga física fica em y=2.90..3.06)
// axis: 'x' (face Norte, arco aberto ao longo de X, espessura em Z) ou 'z' (face Leste, arco ao longo de Z, espessura em X)
function roundArchSpandrel(axis, fixed0, fixed1, span0, span1, ySpring, yTop, matFace = 10, matSoffit = 11, matTrim = 0, segs = 16) {
  const cx = (span0 + span1) * 0.5;
  const r = (span1 - span0) * 0.5;
  // Topo do arco: ySpring + r == yTop (ex: ySpring=1.525, r=1.375 -> yTop=2.90)
  for (let i = 0; i < segs; i++) {
    const a0 = Math.PI * (i / segs);
    const a1 = Math.PI * ((i + 1) / segs);
    const u0 = cx + Math.cos(a0) * r;
    const v0 = ySpring + Math.sin(a0) * r;
    const u1 = cx + Math.cos(a1) * r;
    const v1 = ySpring + Math.sin(a1) * r;
    // Canto superior do retângulo correspondente (u0,yTop) e (u1,yTop)
    if (axis === 'x') {
      // Face frontal (-z = fixed0)
      quad(matFace, [u0, v0, fixed0], [u1, v1, fixed0], [u1, yTop, fixed0], [u0, yTop, fixed0]);
      // Face traseira (+z = fixed1)
      quad(matFace, [u1, v1, fixed1], [u0, v0, fixed1], [u0, yTop, fixed1], [u1, yTop, fixed1]);
      // Intradorso (curva inferior do arco, olhando pra baixo/dentro)
      quad(matSoffit, [u0, v0, fixed0], [u0, v0, fixed1], [u1, v1, fixed1], [u1, v1, fixed0]);
      // Moldura sutil (arquivolta) na face externa
      const rOut = r + 0.10;
      const uo0 = cx + Math.cos(a0) * rOut, vo0 = Math.min(yTop + 0.04, ySpring + Math.sin(a0) * rOut);
      const uo1 = cx + Math.cos(a1) * rOut, vo1 = Math.min(yTop + 0.04, ySpring + Math.sin(a1) * rOut);
      quad(matTrim, [u0, v0, fixed0 - 0.03], [u1, v1, fixed0 - 0.03], [uo1, vo1, fixed0 - 0.03], [uo0, vo0, fixed0 - 0.03]);
    } else {
      // Face frontal (+x = fixed1)
      quad(matFace, [fixed1, v1, u1], [fixed1, v0, u0], [fixed1, yTop, u0], [fixed1, yTop, u1]);
      // Face traseira (-x = fixed0)
      quad(matFace, [fixed0, v1, u1], [fixed0, v0, u0], [fixed0, yTop, u0], [fixed0, yTop, u1]);
      // Intradorso
      quad(matSoffit, [fixed1, v0, u0], [fixed0, v0, u0], [fixed0, v1, u1], [fixed1, v1, u1]);
      // Moldura sutil na face externa
      const rOut = r + 0.10;
      const uo0 = cx + Math.cos(a0) * rOut, vo0 = Math.min(yTop + 0.04, ySpring + Math.sin(a0) * rOut);
      const uo1 = cx + Math.cos(a1) * rOut, vo1 = Math.min(yTop + 0.04, ySpring + Math.sin(a1) * rOut);
      quad(matTrim, [fixed1 + 0.03, v1, u1], [fixed1 + 0.03, v0, u0], [fixed1 + 0.03, vo0, uo0], [fixed1 + 0.03, vo1, uo1]);
    }
  }
}

// 4 arcos redondos abertos (2 na Face Norte, 2 na Face Leste) — vão 2,75 m (r=1,375), ySpring=1,525, topo=2,90
roundArchSpandrel('x',  7.10,  8.00, -24.30, -21.55, 1.425, 2.945, 10, 11, 0, 18); // Arco Norte #1
roundArchSpandrel('x',  7.10,  8.00, -20.15, -17.40, 1.425, 2.945, 10, 11, 0, 18); // Arco Norte #2
roundArchSpandrel('z', -17.05, -16.15,  8.35, 11.10, 1.425, 2.945, 10, 11, 0, 18); // Arco Leste #1
roundArchSpandrel('z', -17.05, -16.15, 12.50, 15.25, 1.425, 2.945, 10, 11, 0, 18); // Arco Leste #2

// Plintos de base de pedra nos pilares frontais (como no Conceito M)
for (const [px0, pz0, px1, pz1] of [
  [-25.55,  7.10, -24.30,  8.00], // NW
  [-21.55,  7.10, -20.15,  8.00], // N-Centro
  [-17.40,  7.10, -16.15,  8.35], // Quina NE
  [-17.05, 11.10, -16.15, 12.50], // E-Centro
  [-17.05, 15.25, -16.15, 16.50], // SE
]) {
  box(0, px0 - 0.06, 0.00, pz0 - 0.06, px1 + 0.06, 0.22, pz1 + 0.06);
  box(1, px0 - 0.03, 0.22, pz0 - 0.03, px1 + 0.03, 0.30, pz1 + 0.03);
}

// Cornija / friso horizontal duplo abaixo do parapeito (Faces Norte e Leste, igual ao Conceito M)
// Friso inferior (y=3.02..3.14) e friso superior (y=3.26..3.42)
box(0, -25.63, 2.86,  7.02, -16.07, 2.98,  7.14); // Norte baixo
box(2, -25.67, 3.08,  6.98, -16.03, 3.24,  7.16); // Norte alto
box(0, -16.19, 2.86,  7.02, -16.07, 2.98, 16.58); // Leste baixo
box(2, -16.21, 3.08,  6.98, -16.03, 3.24, 16.62); // Leste alto

// Capas de pedra nas ameias (merlons) das Faces Norte e Leste
for (let m = 0; m < 8; m++) {
  const mx0 = +(-25.55 + m * 1.25).toFixed(3);
  const mx1 = +(Math.min(-16.15, mx0 + 0.62)).toFixed(3);
  box(2, mx0 - 0.02, 4.28, 7.08, mx1 + 0.02, 4.34, 7.56);
}
for (let m = 1; m < 8; m++) {
  const mz0 = +(7.10 + m * 1.25).toFixed(3);
  const mz1 = +(Math.min(16.50, mz0 + 0.62)).toFixed(3);
  box(2, -16.61, 4.28, mz0 - 0.02, -16.13, 4.34, mz1 + 0.02);
}

// Capas de pedra nos guarda-corpos escalonados das duas escadas largas (6 lances suaves)
for (const [gx0, gx1] of [[-29.65, -29.43], [-25.77, -25.55]]) {
  const isInner = gx0 > -27;
  for (let s = 0; s < 6; s++) {
    const z0 = +(7.10 + s * 1.08).toFixed(3);
    const z1 = +(s === 5 ? 13.58 : 7.10 + (s + 1) * 1.08).toFixed(3);
    const yh = +(isInner && s === 5 ? 3.24 : 0.96 + s * 0.56).toFixed(3);
    if (!(isInner && s === 5)) box(0, gx0 - 0.025, yh, z0 - 0.02, gx1 + 0.025, yh + 0.06, z1 + 0.02);
  }
}
for (const [gz0, gz1] of [[16.50, 16.72], [20.38, 20.60]]) {
  const isInner = gz0 < 18;
  for (let s = 0; s < 6; s++) {
    const x1 = +(-16.15 - s * 1.08).toFixed(3);
    const x0 = +(s === 5 ? -22.63 : -16.15 - (s + 1) * 1.08).toFixed(3);
    const yh = +(isInner && s === 5 ? 3.24 : 0.96 + s * 0.56).toFixed(3);
    if (!(isInner && s === 5)) box(0, x0 - 0.02, yh, gz0 - 0.025, x1 + 0.02, yh + 0.06, gz1 + 0.025);
  }
}
// Moldura/rodapé de pedra ao redor do piso de areia do terraço (visual refinado, igual ao Conceito M)
box(0, -25.55, 3.24,  7.54, -16.59, 3.285,  7.82); // Borda interna Norte
box(0, -16.87, 3.24,  7.82, -16.59, 3.285, 16.50); // Borda interna Leste
box(0, -29.65, 3.24, 13.58, -29.37, 3.285, 20.60); // Borda interna Oeste
box(0, -29.37, 3.24, 20.32, -22.63, 3.285, 20.60); // Borda interna Sul

// Piso de areia quente no terraço (y = 3.42..3.445) + borda interna sombreada
box(18, -25.52, 3.24,  7.56, -16.61, 3.265, 16.48); // Terraço principal
box(18, -29.62, 3.24, 13.58, -25.52, 3.265, 20.58); // Patamar Oeste + canto SW
box(18, -25.52, 3.24, 16.48, -22.63, 3.265, 20.58); // Patamar Sul

// Piso de areia sombreada no interior sob os arcos (y = 0.005..0.025)
box(17, -24.76, 0.005, 7.98, -17.04, 0.025, 15.72);

// Detalhes nos parapeitos traseiros (seteiras/janelinhas em relevo escuro + capa de pedra, como no Conceito M)
box(2, -30.18, 4.54, 13.54, -29.62, 4.64, 20.64); // Capa traseira Oeste
box(2, -30.18, 4.54, 20.58, -22.59, 4.64, 21.08); // Capa traseira Sul
for (let i = 0; i < 6; i++) {
  const zc = 14.15 + i * 1.12;
  box(5, -29.66, 4.04, zc - 0.16, -29.61, 4.32, zc + 0.16); // Seteiras Oeste
}
for (let i = 0; i < 6; i++) {
  const xc = -29.10 + i * 1.12;
  box(5, xc - 0.16, 4.04, 20.56, xc + 0.16, 4.32, 20.61); // Seteiras Sul
}

// Vigas de madeira aparentes nos muros de limite adjacentes (Oeste ao norte da escada e Sul a leste da escada)
beamRow('+x', -29.65, 2.75,  6.80, 10.80, 3, 0.34, 0.13);
beamRow('-z', 21.40, 2.25, -23.50, -17.80, 4, 0.34, 0.13);

// Jarros de barro nas posições exatas do Conceito M (sem bloquear rotas ou arcos!)
function clayJarSw(cx, cz, y0 = 0, scale = 1.0) {
  const segs = 10;
  const prof = [[0.0, 0.14], [0.16, 0.25], [0.42, 0.29], [0.64, 0.20], [0.76, 0.14], [0.86, 0.17], [0.92, 0.14]];
  for (let p = 0; p < prof.length - 1; p++) {
    const [ya, ra] = prof[p], [yb, rb] = prof[p + 1];
    const yA = y0 + ya * scale, yB = y0 + yb * scale, rA = ra * scale, rB = rb * scale;
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
      quad(19,
        [cx + Math.cos(a0) * rA, yA, cz + Math.sin(a0) * rA],
        [cx + Math.cos(a1) * rA, yA, cz + Math.sin(a1) * rA],
        [cx + Math.cos(a1) * rB, yB, cz + Math.sin(a1) * rB],
        [cx + Math.cos(a0) * rB, yB, cz + Math.sin(a0) * rB]
      );
    }
  }
}
// 2 jarros terrosos juntos na quina frontal NE (Conceito M)
clayJarSw(-15.72,  6.70, 0.00, 1.18);
clayJarSw(-16.18,  6.48, 0.00, 0.96);
// 1 jarro no pé interno da Escada Oeste
clayJarSw(-25.15,  6.76, 0.00, 1.02);
// 1 jarro no pé interno da Escada Sul
clayJarSw(-15.80, 16.05, 0.00, 1.02);
// 1 jarro + caixote baixo no canto traseiro extremo SW do terraço (fora das rotas!)
clayJarSw(-29.10, 19.95, 3.24, 0.95);
box(4, -29.35, 3.24, 18.85, -28.65, 3.84, 19.55);
box(3, -29.37, 3.80, 18.83, -28.63, 3.86, 19.57);

// Caixotes de madeira discretos no canto interno traseiro sob os arcos (fora dos eixos dos 4 arcos)
box(4, -24.65, 0.00, 14.55, -23.85, 0.68, 15.55);
box(3, -24.67, 0.00, 14.53, -23.83, 0.06, 15.57);
box(3, -24.67, 0.64, 14.53, -23.83, 0.70, 15.57);
box(4, -24.55, 0.70, 14.75, -24.00, 1.18, 15.35);

// ============================================================
// (E) RUÍNA CENTRAL-OESTE, RUÍNA SUL & MURO SUL
// ============================================================
// Draped terracotta cloth on low central-west ruin block (box 101: x:-6.80..-3.80, z:15.00..16.80, y:1.30)
drapedCloth(-5.20, 15.00, -3.80, 16.80, 1.30, 0.46, { n: true, s: true, e: false, w: false });
// Upper block (box 102: x:-6.80..-5.20, z:15.00..16.80, y:2.40) -> terracotta rim & dry planter!
dryPlanter(-6.75, 15.05, -5.25, 16.75, 2.40, 1.00);
// Tall thin wall (box 97: x:-3.82..-3.62, z:14.55..16.60, y:3.90)
// trimBand(-3.82, 14.55, -3.62, 16.60, 3.84, 3.95, 0, 0.025);

// South curved low wall (boxes 116, 119, 122) — terracotta cap accent on edge
// trimBand(-5.50, 21.00, -4.05, 21.85, 0.90, 0.98, 0, 0.02);
// trimBand(-5.70, 21.85, -3.35, 23.60, 0.88, 0.96, 0, 0.02);

// South perimeter walls (boxes 117, 121, 123-127)
// trimBand(-24.60, 21.40, -17.10, 22.35, 1.30, 1.40, 0, 0.025);
// trimBand(-15.20, 25.15, -13.00, 26.20, 5.18, 5.30, 0, 0.035);
beamRow('-z', 25.15, 4.78, -14.8, -13.4, 3, 0.34, 0.13);
// trimBand(-10.50, 25.15, -8.10, 26.25, 5.18, 5.30, 0, 0.035);
beamRow('-z', 25.15, 4.78, -10.1, -8.5, 3, 0.34, 0.13);
// trimBand(-5.10, 25.15, -4.05, 26.55, 5.22, 5.34, 0, 0.035);
// trimBand(-13.00, 25.25, -10.50, 26.20, 1.30, 1.40, 0, 0.025);
// trimBand(-7.60, 25.25, -5.10, 26.25, 1.20, 1.30, 0, 0.025);

// ============================================================
// (F) NORTH-WEST AREA — PILARES ESPELHADO
// ============================================================
// Casamata NW (x:-10.70..-6.10, z:-21.00..-18.90, y:0..3.30)
trimBand(-10.70, -20.55, -10.25, -18.90, 3.24, 3.35, 0, 0.03);
trimBand(-10.25, -19.35, -6.55, -18.90, 2.78, 2.90, 0, 0.03);
trimBand(-6.55, -20.55, -6.10, -18.90, 2.74, 2.86, 0, 0.03);
trimBand(-10.70, -21.00, -6.10, -18.90, 0.0, 0.22, 1, 0.025);
beamRow('+z', -18.90, 2.52, -10.1, -6.7, 4, 0.32, 0.12);
beamRow('-z', -21.00, 2.38, -10.1, -6.7, 4, 0.32, 0.12);
adobeDoor('+z', -18.90, -8.40, 0.0, 1.05, 1.85);
adobeWindow('-z', -21.00, -8.40, 1.10, 0.65, 0.68);

// Mirrored sandbags (boxes 8 & 10) -> Dry adobe planters!
dryPlanter(-2.15, -19.85, -0.85, -18.55, 1.32, 1.05);
dryPlanter(-3.20, -18.97, -1.90, -17.67, 1.32, 1.05);
// NW Caixote (box 0) -> small dry planter
dryPlanter(-10.78, -21.98, -10.12, -21.32, 0.96, 0.75);

// Tall North Pillars (boxes 21 & 22: y:0..6.15)
for (const [px0, px1] of [[-11.80, -10.95], [-5.50, -4.65]]) {
  trimBand(px0, -12.22, px1, -11.98, 5.88, 6.18, 0, 0.035);
  trimBand(px0, -12.22, px1, -11.98, 0.0, 0.32, 1, 0.03);
  beamRow('-z', -12.22, 5.65, px0 + 0.22, px1 - 0.22, 2, 0.26, 0.11);
}
// North temple wall (boxes 11 & 12)
trimBand(-9.85, -14.26, -6.45, -14.18, 3.34, 3.45, 0, 0.03);

// ============================================================
// (G) PREENCHIMENTO ORIGINAL DA ÁREA NORTE (z < -12)
// ============================================================
function clayJar(cx, cz, y0 = 0, scale = 1.0) {
  const r1 = 0.16 * scale, r2 = 0.24 * scale, r3 = 0.12 * scale;
  const h = 0.56 * scale;
  box(12, cx - r1, y0, cz - r1, cx + r1, y0 + h * 0.22, cz + r1);
  box(12, cx - r2, y0 + h * 0.20, cz - r2, cx + r2, y0 + h * 0.72, cz + r2);
  box(1,  cx - r2 * 0.96, y0 + h * 0.44, cz - r2 * 0.96, cx + r2 * 0.96, y0 + h * 0.52, cz + r2 * 0.96);
  box(12, cx - r3, y0 + h * 0.70, cz - r3, cx + r3, y0 + h * 0.92, cz + r3);
  box(1,  cx - r3 * 1.25, y0 + h * 0.90, cz - r3 * 1.25, cx + r3 * 1.25, y0 + h, cz + r3 * 1.25);
}

function octWell(cx, cz, outerR, h, wallMat, rimMat) {
  // Poço/cisterna em 8 segmentos (visual detalhado dentro da caixa de colisão)
  const segs = 8;
  const thick = 0.22;
  const midR = outerR - thick / 2;
  const segLen = 2 * midR * Math.tan(Math.PI / segs) + 0.04;
  for (let i = 0; i < segs; i++) {
    const a = (i * Math.PI * 2) / segs;
    const sx = cx + Math.cos(a) * midR;
    const sz = cz + Math.sin(a) * midR;
    box(wallMat, sx - thick / 2, 0.0, sz - segLen / 2, sx + thick / 2, h - 0.10, sz + segLen / 2, -a);
    box(rimMat,  sx - (thick + 0.06) / 2, h - 0.10, sz - (segLen + 0.04) / 2, sx + (thick + 0.06) / 2, h, sz + (segLen + 0.04) / 2, -a);
  }
  // Fundo escuro + água funda dentro do poço
  const inR = outerR - thick - 0.02;
  box(5,  cx - inR * 0.85, 0.02, cz - inR * 0.85, cx + inR * 0.85, 0.30, cz + inR * 0.85);
  box(13, cx - inR * 0.82, 0.30, cz - inR * 0.82, cx + inR * 0.82, 0.42, cz + inR * 0.82);
}

function pergolaRoof(x0, z0, x1, z1, yBot) {
  // Vigas longitudinais e transversais de madeira
  box(3, x0 - 0.12, yBot, z0 - 0.06, x1 + 0.12, yBot + 0.14, z0 + 0.16);
  box(3, x0 - 0.12, yBot, z1 - 0.16, x1 + 0.12, yBot + 0.14, z1 + 0.06);
  const nCross = 6;
  for (let i = 0; i < nCross; i++) {
    const x = x0 + 0.10 + (i / (nCross - 1)) * (x1 - x0 - 0.20);
    box(4, x - 0.05, yBot + 0.08, z0 - 0.14, x + 0.05, yBot + 0.18, z1 + 0.14);
  }
  // Toldo terracota drapejado sobre as vigas
  drapedCloth(x0 - 0.08, z0 - 0.08, x1 + 0.08, z1 + 0.08, yBot + 0.20, 0.42, { n: true, s: true, e: true, w: true });
}

// 1. Abrigo Aberto Nordeste (16.80..20.20, -19.20..-16.40)
pergolaRoof(16.80, -19.20, 20.20, -16.40, 2.82);
box(11, 19.56, 1.05, -18.94, 20.19, 1.13, -16.66); // capa de pedra na mureta
box(3,  18.63, 0.30, -18.92, 19.57, 0.38, -17.98); // cinta madeira nos caixotes
box(3,  18.63, 0.72, -18.92, 19.57, 0.80, -17.98);
clayJar(18.90, -17.60, 0.0, 1.05);
clayJar(19.32, -17.42, 0.0, 0.85);
clayJar(19.15, -18.45, 0.95, 0.75);

// 2. Abrigo Aberto Noroeste (-20.20..-16.80, -19.20..-16.40)
pergolaRoof(-20.20, -19.20, -16.80, -16.40, 2.82);
trimBand(-20.15, -18.90, -19.60, -16.70, 0.0, 0.22, 1, 0.025);
box(0, -20.19, 1.05, -18.94, -19.56, 1.12, -16.66);
clayJar(-18.90, -17.60, 0.0, 1.05);
clayJar(-19.32, -17.42, 0.0, 0.85);
clayJar(-19.10, -18.45, 0.95, 0.75);

// 3. Mureta em Ruína Baixa Norte-Centro (z:-22.05..-21.45)
// Trecho oeste (adobe)
trimBand(-3.65, -22.05, -2.20, -21.45, 0.0, 0.22, 1, 0.025);
box(0, -3.68, 1.08, -22.08, -2.17, 1.14, -21.42);
// Trecho centro (pedra em ruína)
box(11, -0.58, 0.0, -22.08, 0.93, 0.22, -21.42);
box(10, -0.52, 1.08, -22.02, 0.10, 1.18, -21.48);
box(11,  0.30, 1.08, -22.00, 0.86, 1.15, -21.50);
// Trecho leste (pedra em ruína)
box(11,  2.52, 0.0, -22.08, 4.03, 0.22, -21.42);
box(10,  2.58, 1.08, -22.02, 3.35, 1.17, -21.48);
box(11,  3.48, 1.08, -22.00, 3.96, 1.14, -21.50);
// Jarros junto às pontas da mureta
clayJar(-2.35, -21.25, 0.0, 0.85);
clayJar( 2.75, -21.25, 0.0, 0.90);

// 4. Poço Octogonal de Pedra (Norte-Leste) e Cisterna Baixa de Adobe (Norte-Oeste)
octWell( 3.40, -23.45, 0.74, 1.08, 10, 11);
clayJar( 2.48, -23.85, 0.0, 0.90);
clayJar( 4.30, -23.10, 0.0, 0.78);

octWell(-3.25, -23.55, 0.59, 1.05, 9, 0);
clayJar(-2.50, -23.85, 0.0, 0.82);

// 5. Cochos / Bancadas baixas flanqueando a saída do Arco Norte
box(11, 2.67, 1.02, -13.73, 4.43, 1.09, -12.27);
clayJar(3.15, -13.00, 1.09, 0.85);
clayJar(3.85, -12.85, 1.09, 0.72);

trimBand(-4.40, -13.70, -2.70, -12.30, 0.0, 0.20, 1, 0.025);
box(0, -4.43, 1.02, -13.73, -2.67, 1.08, -12.27);
dryPlanter(-4.20, -13.50, -3.10, -12.50, 1.08, 0.75);

// 6. Detalhes das coberturas na fachada norte, cantos NE/NO e bordas norte
// Fachada NE caixotes
box(3, 7.18, 0.35, -15.37, 9.82, 0.43, -14.33);
box(3, 7.18, 0.78, -15.37, 9.82, 0.86, -14.33);
clayJar(7.65, -14.85, 1.06, 0.85);
clayJar(8.20, -14.80, 1.06, 0.72);
// Fachada NO bancada adobe
trimBand(-9.80, -15.35, -7.20, -14.35, 0.0, 0.22, 1, 0.025);
dryPlanter(-9.50, -15.20, -7.50, -14.50, 1.06, 0.80);
// Cantos NE/NO
box(3, 11.78, 0.45, -15.57, 13.32, 0.53, -14.38);
clayJar(12.25, -15.00, 1.05, 0.88);
trimBand(-13.30, -15.55, -11.80, -14.40, 0.0, 0.22, 1, 0.025);
drapedCloth(-13.30, -15.55, -11.80, -14.40, 1.05, 0.38, { n: true, s: true, e: true, w: true });
// Bordas norte
box(11,  7.37, 1.05, -24.48,  9.83, 1.12, -23.72);
trimBand(-9.80, -24.45, -7.40, -23.75, 0.0, 0.20, 1, 0.025);
box(0,  -9.83, 1.05, -24.48, -7.37, 1.11, -23.72);

// 7. Toldos / pérgolas de passagem encostados na fachada norte do templo
pergolaRoof(  6.40, -16.15,  10.60, -14.26, 2.82);
pergolaRoof(-10.60, -16.15,  -6.40, -14.26, 2.82);

// 8. Detalhes das muretas em L NE e NO
box(11, 13.67, 1.08, -21.73, 16.33, 1.15, -21.02);
box(11, 15.62, 1.08, -21.05, 16.33, 1.15, -19.77);
clayJar(15.20, -20.55, 0.0, 0.95);
clayJar(14.70, -20.70, 0.0, 0.78);

trimBand(-16.30, -21.70, -13.70, -21.05, 0.0, 0.22, 1, 0.025);
trimBand(-16.30, -21.05, -15.65, -19.80, 0.0, 0.22, 1, 0.025);
box(0, -16.33, 1.08, -21.73, -13.67, 1.14, -21.02);
box(0, -16.33, 1.08, -21.05, -15.62, 1.14, -19.77);
drapedCloth(-15.50, -21.70, -14.00, -21.05, 1.14, 0.36, { n: true, s: true, e: false, w: false });
clayJar(-15.20, -20.55, 0.0, 0.92);

// ============================================================
// SERIALIZE MULTI-MATERIAL GLB
// ============================================================
const srgb = (c) => Math.pow(c / 255, 2.2);
const materials = MATS.map((m) => {
  const n = parseInt(m.hex.slice(1), 16);
  return {
    name: m.name,
    pbrMetallicRoughness: {
      baseColorFactor: [srgb((n >> 16) & 255), srgb((n >> 8) & 255), srgb(n & 255), 1],
      roughnessFactor: m.rough,
      metallicFactor: 0,
    },
    doubleSided: true,
  };
});

const bufferViews = [];
const accessors = [];
const primitives = [];
const chunks = [];
let byteOffset = 0;

for (let i = 0; i < buckets.length; i++) {
  const bk = buckets[i];
  if (!bk.pos.length) continue;
  const posArr = new Float32Array(bk.pos);
  const norArr = new Float32Array(bk.nor);
  const posBuf = Buffer.from(posArr.buffer);
  const norBuf = Buffer.from(norArr.buffer);
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let j = 0; j < posArr.length; j += 3) {
    for (let k = 0; k < 3; k++) {
      if (posArr[j + k] < min[k]) min[k] = posArr[j + k];
      if (posArr[j + k] > max[k]) max[k] = posArr[j + k];
    }
  }
  const posBv = bufferViews.length;
  bufferViews.push({ buffer: 0, byteOffset, byteLength: posBuf.length, target: 34962 });
  chunks.push(posBuf); byteOffset += posBuf.length;

  const norBv = bufferViews.length;
  bufferViews.push({ buffer: 0, byteOffset, byteLength: norBuf.length, target: 34962 });
  chunks.push(norBuf); byteOffset += norBuf.length;

  const posAcc = accessors.length;
  accessors.push({ bufferView: posBv, componentType: 5126, count: posArr.length / 3, type: 'VEC3', min, max });
  const norAcc = accessors.length;
  accessors.push({ bufferView: norBv, componentType: 5126, count: norArr.length / 3, type: 'VEC3' });

  primitives.push({ attributes: { POSITION: posAcc, NORMAL: norAcc }, material: i });
}

const gltf = {
  asset: { version: '2.0', generator: 'build-babylon-oeste-adobe' },
  scene: 0,
  scenes: [{ nodes: [0] }],
  nodes: [{ mesh: 0, name: 'babylon_oeste_adobe' }],
  meshes: [{ name: 'babylon_oeste_adobe', primitives }],
  materials,
  bufferViews,
  accessors,
  buffers: [{ byteLength: byteOffset }],
};

const jsonBuf = Buffer.from(JSON.stringify(gltf));
const jsonPad = (4 - (jsonBuf.length % 4)) % 4;
const paddedJson = jsonPad ? Buffer.concat([jsonBuf, Buffer.alloc(jsonPad, 0x20)]) : jsonBuf;
const bin = Buffer.concat(chunks);
const binPad = (4 - (bin.length % 4)) % 4;
const paddedBin = binPad ? Buffer.concat([bin, Buffer.alloc(binPad)]) : bin;
const total = 12 + 8 + paddedJson.length + 8 + paddedBin.length;
const header = Buffer.alloc(12);
header.writeUInt32LE(0x46546c67, 0);
header.writeUInt32LE(2, 4);
header.writeUInt32LE(total, 8);
const jh = Buffer.alloc(8);
jh.writeUInt32LE(paddedJson.length, 0);
jh.writeUInt32LE(0x4e4f534a, 4);
const bh = Buffer.alloc(8);
bh.writeUInt32LE(paddedBin.length, 0);
bh.writeUInt32LE(0x004e4942, 4);

const out = fileURLToPath(new URL('../assets/maps/babylon/babylon-oeste-adobe.glb', import.meta.url));
fs.writeFileSync(out, Buffer.concat([header, jh, paddedJson, bh, paddedBin]));
const totalTris = buckets.reduce((a, b) => a + b.pos.length / 9, 0);
console.log('wrote', out, 'bytes:', fs.statSync(out).size, 'primitives:', primitives.length, 'tris:', totalTris);
