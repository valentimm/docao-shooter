// ============================================================
//  Gerador de malhas GLB da área CAMINHÃO (Templo do Torrezão / id: babylon)
//  Saída:
//    assets/maps/babylon/babylon-caminhao.glb       (arcos, caminhão, ruínas, lonas, palmeiras)
//    assets/maps/babylon/babylon-caminhao-floor.glb (manchas orgânicas de chão: grama, tijolo, lama)
//  Sistema de coordenadas: direto no mundo do jogo (+X leste, +Y cima, +Z sul), sem espelhar.
// ============================================================
import fs from 'fs';
import path from 'path';

const OUT_DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../assets/maps/babylon');
fs.mkdirSync(OUT_DIR, { recursive: true });

function srgbToLinear(c) {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}
function hexToRgba(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  return [
    srgbToLinear(((n >> 16) & 255) / 255),
    srgbToLinear(((n >> 8) & 255) / 255),
    srgbToLinear((n & 255) / 255),
    1.0,
  ];
}

// Deterministic PRNG for organic ruins & ground patches
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

class GlbBuilder {
  constructor() {
    this.byColor = new Map(); // hex -> { pos: [], norm: [], idx: [] }
  }
  bucket(hex) {
    const k = hex.toLowerCase();
    if (!this.byColor.has(k)) this.byColor.set(k, { pos: [], norm: [], idx: [] });
    return this.byColor.get(k);
  }
  addTri(hex, a, b, c) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz);
    if (len < 1e-8) return;
    nx /= len; ny /= len; nz /= len;
    const bk = this.bucket(hex);
    const base = bk.pos.length / 3;
    bk.pos.push(...a, ...b, ...c);
    bk.norm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
    bk.idx.push(base, base + 1, base + 2);
  }
  addQuad(hex, a, b, c, d) {
    this.addTri(hex, a, b, c);
    this.addTri(hex, a, c, d);
  }
  addBox(hex, x0, y0, z0, x1, y1, z1) {
    if (x1 < x0) [x0, x1] = [x1, x0];
    if (y1 < y0) [y0, y1] = [y1, y0];
    if (z1 < z0) [z0, z1] = [z1, z0];
    // +Y
    this.addQuad(hex, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
    // -Y
    this.addQuad(hex, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
    // +X
    this.addQuad(hex, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]);
    // -X
    this.addQuad(hex, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
    // +Z
    this.addQuad(hex, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
    // -Z
    this.addQuad(hex, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
  }
  // Rotated box around Y centered at (cx, cz)
  addRotBox(hex, cx, y0, cz, w, h, d, ry) {
    const hw = w / 2, hd = d / 2, c = Math.cos(ry), s = Math.sin(ry);
    const pt = (lx, y, lz) => [cx + lx * c + lz * s, y, cz - lx * s + lz * c];
    const p000 = pt(-hw, y0, -hd), p100 = pt(hw, y0, -hd), p101 = pt(hw, y0, hd), p001 = pt(-hw, y0, hd);
    const p010 = pt(-hw, y0 + h, -hd), p110 = pt(hw, y0 + h, -hd), p111 = pt(hw, y0 + h, hd), p011 = pt(-hw, y0 + h, hd);
    this.addQuad(hex, p011, p111, p110, p010); // +Y
    this.addQuad(hex, p000, p100, p101, p001); // -Y
    this.addQuad(hex, p101, p100, p110, p111); // +X
    this.addQuad(hex, p000, p001, p011, p010); // -X
    this.addQuad(hex, p001, p101, p111, p011); // +Z
    this.addQuad(hex, p100, p000, p010, p110); // -Z
  }
  // Cylinder along Z axis (for truck wheels facing +/-Z)
  addCylZ(hex, cx, cy, z0, z1, r, segs = 20) {
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const x0 = cx + Math.cos(a0) * r, y0 = cy + Math.sin(a0) * r;
      const x1 = cx + Math.cos(a1) * r, y1 = cy + Math.sin(a1) * r;
      // Outer barrel
      this.addQuad(hex, [x0, y0, z1], [x1, y1, z1], [x1, y1, z0], [x0, y0, z0]);
      // +Z cap
      this.addTri(hex, [cx, cy, z1], [x0, y0, z1], [x1, y1, z1]);
      // -Z cap
      this.addTri(hex, [cx, cy, z0], [x1, y1, z0], [x0, y0, z0]);
    }
  }
  // Cylinder along X axis (for pipes/axles)
  addCylX(hex, x0, x1, cy, cz, r, segs = 10) {
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const y0 = cy + Math.cos(a0) * r, z0 = cz + Math.sin(a0) * r;
      const y1 = cy + Math.cos(a1) * r, z1 = cz + Math.sin(a1) * r;
      this.addQuad(hex, [x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1]);
    }
  }
  // Tapered tube along a 3D polyline (for palm trunks)
  addTube(hex, pts, radii, segs = 8) {
    const ring = (idx) => {
      const p = pts[idx], r = radii[idx];
      const prev = pts[Math.max(0, idx - 1)], next = pts[Math.min(pts.length - 1, idx + 1)];
      let tx = next[0] - prev[0], ty = next[1] - prev[1], tz = next[2] - prev[2];
      const tl = Math.hypot(tx, ty, tz) || 1;
      tx /= tl; ty /= tl; tz /= tl;
      // Pick perpendicular basis
      let ux = Math.abs(ty) < 0.9 ? 0 : 1, uy = Math.abs(ty) < 0.9 ? 1 : 0, uz = 0;
      let bx = ty * uz - tz * uy, by = tz * ux - tx * uz, bz = tx * uy - ty * ux;
      const bl = Math.hypot(bx, by, bz) || 1;
      bx /= bl; by /= bl; bz /= bl;
      const cx = by * tz - bz * ty, cy = bz * tx - bx * tz, cz = bx * ty - by * tx;
      const out = [];
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const ca = Math.cos(a) * r, sa = Math.sin(a) * r;
        out.push([p[0] + bx * ca + cx * sa, p[1] + by * ca + cy * sa, p[2] + bz * ca + cz * sa]);
      }
      return out;
    };
    let rPrev = ring(0);
    for (let k = 1; k < pts.length; k++) {
      const rCur = ring(k);
      for (let i = 0; i < segs; i++) {
        const j = (i + 1) % segs;
        this.addQuad(hex, rPrev[i], rPrev[j], rCur[j], rCur[i]);
      }
      rPrev = rCur;
    }
  }
  // Flat horizontal organic polygon at height y (CCW from +Y: pts in [x, z])
  addFloorPoly(hex, pts, y) {
    if (pts.length < 3) return;
    let cx = 0, cz = 0;
    for (const p of pts) { cx += p[0]; cz += p[1]; }
    cx /= pts.length; cz /= pts.length;
    // Sort around centroid in (x, -z) CCW = (x, z) CW so +Y normal points UP
    const sorted = [...pts].sort((a, b) => Math.atan2(-(a[1] - cz), a[0] - cx) - Math.atan2(-(b[1] - cz), b[0] - cx));
    for (let i = 0; i < sorted.length; i++) {
      const a = sorted[i], b = sorted[(i + 1) % sorted.length];
      this.addTri(hex, [cx, y, cz], [a[0], y, a[1]], [b[0], y, b[1]]);
    }
  }
  // Arch ring segment along X (between x0 and x1), centered at (cz, springY), inner radius rIn, outer radius rOut
  addArchRingX(hex, x0, x1, cz, springY, rIn, rOut, segs = 24) {
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI;
      const a1 = ((i + 1) / segs) * Math.PI;
      const c0 = Math.cos(a0), s0 = Math.sin(a0);
      const c1 = Math.cos(a1), s1 = Math.sin(a1);
      // Note: z goes from cz + r (a=0) to cz - r (a=PI)
      const iz0 = cz + c0 * rIn, iy0 = springY + s0 * rIn;
      const iz1 = cz + c1 * rIn, iy1 = springY + s1 * rIn;
      const oz0 = cz + c0 * rOut, oy0 = springY + s0 * rOut;
      const oz1 = cz + c1 * rOut, oy1 = springY + s1 * rOut;
      // +X face (east)
      this.addQuad(hex, [x1, iy0, iz0], [x1, oy0, oz0], [x1, oy1, oz1], [x1, iy1, iz1]);
      // -X face (west)
      this.addQuad(hex, [x0, iy1, iz1], [x0, oy1, oz1], [x0, oy0, oz0], [x0, iy0, iz0]);
      // Inner soffit (facing center)
      this.addQuad(hex, [x0, iy0, iz0], [x1, iy0, iz0], [x1, iy1, iz1], [x0, iy1, iz1]);
      // Outer extrados (facing outward)
      this.addQuad(hex, [x1, oy0, oz0], [x0, oy0, oz0], [x0, oy1, oz1], [x1, oy1, oz1]);
    }
  }
  // Spandrel wall above an arch (from arch outer radius rOut up to topY, across z0..z1)
  addArchSpandrelX(hex, x0, x1, cz, springY, rOut, zHalf, topY, segs = 24) {
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI;
      const a1 = ((i + 1) / segs) * Math.PI;
      const oz0 = cz + Math.cos(a0) * rOut, oy0 = springY + Math.sin(a0) * rOut;
      const oz1 = cz + Math.cos(a1) * rOut, oy1 = springY + Math.sin(a1) * rOut;
      // Map top edge linearly or clamp to zHalf
      const tz0 = oz0, tz1 = oz1;
      // +X face
      this.addQuad(hex, [x1, oy0, oz0], [x1, topY, tz0], [x1, topY, tz1], [x1, oy1, oz1]);
      // -X face
      this.addQuad(hex, [x0, oy1, oz1], [x0, topY, tz1], [x0, topY, tz0], [x0, oy0, oz0]);
      // Top cap (+Y)
      this.addQuad(hex, [x0, topY, tz0], [x1, topY, tz0], [x1, topY, tz1], [x0, topY, tz1]);
    }
    // Left and right triangular fill if zHalf > rOut
    if (zHalf > rOut + 0.01) {
      this.addBox(hex, x0, springY, cz + rOut, x1, topY, cz + zHalf);
      this.addBox(hex, x0, springY, cz - zHalf, x1, topY, cz - rOut);
    }
  }

  toGlbBuffer() {
    const meshes = [];
    const nodes = [];
    const materials = [];
    const accessors = [];
    const bufferViews = [];
    const chunks = [];
    let byteOffset = 0;

    const pushBuf = (typedArr, target) => {
      const raw = Buffer.from(typedArr.buffer, typedArr.byteOffset, typedArr.byteLength);
      const pad = (4 - (raw.length % 4)) % 4;
      const padded = pad ? Buffer.concat([raw, Buffer.alloc(pad)]) : raw;
      const bvIdx = bufferViews.length;
      bufferViews.push({ buffer: 0, byteOffset, byteLength: raw.length, ...(target ? { target } : {}) });
      chunks.push(padded);
      byteOffset += padded.length;
      return bvIdx;
    };

    let idx = 0;
    for (const [hex, bk] of this.byColor.entries()) {
      if (!bk.idx.length) continue;
      const posArr = new Float32Array(bk.pos);
      const normArr = new Float32Array(bk.norm);
      const use32 = bk.pos.length / 3 > 65535;
      const idxArr = use32 ? new Uint32Array(bk.idx) : new Uint16Array(bk.idx);
      let minX = Infinity, minY = Infinity, minZ = Infinity;
      let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
      for (let i = 0; i < posArr.length; i += 3) {
        if (posArr[i] < minX) minX = posArr[i];
        if (posArr[i + 1] < minY) minY = posArr[i + 1];
        if (posArr[i + 2] < minZ) minZ = posArr[i + 2];
        if (posArr[i] > maxX) maxX = posArr[i];
        if (posArr[i + 1] > maxY) maxY = posArr[i + 1];
        if (posArr[i + 2] > maxZ) maxZ = posArr[i + 2];
      }
      const posBv = pushBuf(posArr, 34962);
      const normBv = pushBuf(normArr, 34962);
      const idxBv = pushBuf(idxArr, 34963);
      const posAcc = accessors.length;
      accessors.push({ bufferView: posBv, componentType: 5126, count: posArr.length / 3, type: 'VEC3', min: [minX, minY, minZ], max: [maxX, maxY, maxZ] });
      const normAcc = accessors.length;
      accessors.push({ bufferView: normBv, componentType: 5126, count: normArr.length / 3, type: 'VEC3' });
      const idxAcc = accessors.length;
      accessors.push({ bufferView: idxBv, componentType: use32 ? 5125 : 5123, count: idxArr.length, type: 'SCALAR' });

      const matIdx = materials.length;
      materials.push({
        name: 'mat_' + hex.replace('#', ''),
        pbrMetallicRoughness: { baseColorFactor: hexToRgba(hex), metallicFactor: 0, roughnessFactor: 0.9 },
      });
      const meshIdx = meshes.length;
      meshes.push({
        name: 'part_' + idx,
        primitives: [{ attributes: { POSITION: posAcc, NORMAL: normAcc }, indices: idxAcc, material: matIdx }],
      });
      nodes.push({ mesh: meshIdx, name: 'part_' + idx });
      idx++;
    }

    const binBuf = Buffer.concat(chunks);
    const gltf = {
      asset: { version: '2.0', generator: 'build-babylon-glb.mjs' },
      scene: 0,
      scenes: [{ nodes: nodes.map((_, i) => i) }],
      nodes,
      meshes,
      materials,
      accessors,
      bufferViews,
      buffers: [{ byteLength: binBuf.length }],
    };
    let jsonBuf = Buffer.from(JSON.stringify(gltf), 'utf8');
    const jPad = (4 - (jsonBuf.length % 4)) % 4;
    if (jPad) jsonBuf = Buffer.concat([jsonBuf, Buffer.alloc(jPad, 0x20)]);

    const totalLen = 12 + 8 + jsonBuf.length + 8 + binBuf.length;
    const out = Buffer.alloc(totalLen);
    out.writeUInt32LE(0x46546C67, 0); // glTF
    out.writeUInt32LE(2, 4);
    out.writeUInt32LE(totalLen, 8);
    out.writeUInt32LE(jsonBuf.length, 12);
    out.writeUInt32LE(0x4E4F534A, 16); // JSON
    jsonBuf.copy(out, 20);
    const binStart = 20 + jsonBuf.length;
    out.writeUInt32LE(binBuf.length, binStart);
    out.writeUInt32LE(0x004E4942, binStart + 4); // BIN
    binBuf.copy(out, binStart + 8);
    return out;
  }
}

// ============================================================
// 1. BABYLON-CAMINHAO.GLB (Arcos, Caminhão, Ruínas, Lona, Palmeiras)
// ============================================================
const G = new GlbBuilder();
const rand = mulberry32(20261229);

// ---------- A. ARCO LESTE VERDADEIRO (semi-circular com moldura em relevo) ----------
function buildEastArch() {
  const cz = 0.0;
  const springY = 3.72;
  const rIn = 1.92;      // vão livre 3.84 m, topo interno em y = 5.64 m (proporção esguia de babylon-truck.jpg)
  const rTrim1 = 2.10;
  const rTrim2 = 2.46;   // faixa decorativa esculpida em relevo
  const rTrim3 = 2.58;

  // Abóbada interna profunda do arco (x = 9.55..10.65)
  G.addArchRingX('#786a59', 8.45, 10.65, cz, springY, rIn, rTrim2, 24);

  // Moldura interna saliente na face leste (x = 10.65..10.80)
  G.addArchRingX('#b9ab98', 10.65, 10.80, cz, springY, rIn, rTrim1, 24);

  // Faixa esculpida de aduelas / relevo babilônico (x = 10.65..10.90)
  const segs = 28;
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI;
    const a1 = ((i + 1) / segs) * Math.PI;
    const midA = (a0 + a1) * 0.5;
    const c0 = Math.cos(a0), s0 = Math.sin(a0);
    const c1 = Math.cos(a1), s1 = Math.sin(a1);
    const depth = (i % 2 === 0) ? 10.91 : 10.85;
    const col = (i % 2 === 0) ? '#c2b4a0' : '#a29380';
    const iz0 = cz + c0 * rTrim1, iy0 = springY + s0 * rTrim1;
    const iz1 = cz + c1 * rTrim1, iy1 = springY + s1 * rTrim1;
    const oz0 = cz + c0 * rTrim2, oy0 = springY + s0 * rTrim2;
    const oz1 = cz + c1 * rTrim2, oy1 = springY + s1 * rTrim2;
    G.addQuad(col, [depth, iy0, iz0], [depth, oy0, oz0], [depth, oy1, oz1], [depth, iy1, iz1]);
    G.addQuad('#8c7456', [10.65, iy0, iz0], [depth, iy0, iz0], [depth, iy1, iz1], [10.65, iy1, iz1]);
    G.addQuad('#8c7456', [depth, oy0, oz0], [10.65, oy0, oz0], [10.65, oy1, oz1], [depth, oy1, oz1]);
  }
  // Friso externo fino
  G.addArchRingX('#967c5c', 10.65, 10.84, cz, springY, rTrim2, rTrim3, 24);

  // Ombreiras verticais da moldura do arco (y = 0..springY, descendo até o chão!)
  for (const side of [-1, 1]) {
    const zIn = cz + side * rIn;
    const zT1 = cz + side * rTrim1;
    const zT2 = cz + side * rTrim2;
    const zT3 = cz + side * rTrim3;
    G.addBox('#bfa582', 10.65, 0, Math.min(zIn, zT1), 10.80, springY, Math.max(zIn, zT1));
    G.addBox('#cab28e', 10.65, 0, Math.min(zT1, zT2), 10.88, springY, Math.max(zT1, zT2));
    G.addBox('#967c5c', 10.65, 0, Math.min(zT2, zT3), 10.82, springY, Math.max(zT2, zT3));
  }

  // Tímpano / parede acima do arco até o topo da fachada (y = 6.70)
  G.addArchSpandrelX('#a39482', 8.55, 10.65, cz, springY, rTrim2, 2.75, 6.62, 24);
  // Crista irregular sobre o arco leste
  const archTopCols = ['#9b8c7a', '#8c7d6b', '#a89987'];
  for (let az = -2.55; az < 2.45; az += 0.48) {
    const ah = 6.65 + (rand() * 0.36);
    G.addBox(archTopCols[Math.floor(rand() * 3)], 9.65, 6.58, az, 10.64, ah, Math.min(2.55, az + 0.49));
  }

  // Barra metálica fina atravessando o arco (fiel a babylon-truck.jpg e v4_003)
  G.addCylX('#2b2c2a', 10.10, 10.18, 4.55, 0, 0.04, 6);
  G.addBox('#2b2c2a', 10.08, 4.50, -2.04, 10.18, 4.58, 2.04);
  G.addBox('#393b38', 10.08, 4.72, -1.96, 10.16, 4.77, 1.96);
  // Pequenos tirantes diagonais
  for (const zs of [-1.2, 0, 1.2]) {
    G.addBox('#2b2c2a', 10.08, 4.50, zs - 0.03, 10.16, 4.76, zs + 0.03);
  }
}

// ---------- B. SILHUETA DO ARCO OESTE + AMEIAS DO ALTAR (visível pelo túnel em cam1 e cam6) ----------
function buildWestArchBackdrop() {
  // Parede interna oeste do Altar (x = -10.6..-9.6) com arco mais baixo e topo de ruína irregular (sem dentes de serra!)
  const x0 = -10.6, x1 = -9.6;
  const springY = 2.65, rIn = 1.62, rOut = 2.02; // coroa em y = 4.27 m (proporção fiel a v4_003)
  G.addBox('#9c8d7c', x0, 0, -6.5, x1, 4.95, -rIn);
  G.addBox('#9c8d7c', x0, 0, rIn, x1, 4.95, 6.5);
  G.addArchRingX('#b4a591', x0, x1 + 0.14, 0, springY, rIn, rOut, 20);
  G.addArchSpandrelX('#9c8d7c', x0, x1, 0, springY, rOut, 2.5, 4.95, 20);
  // Topo irregular de ruína de tijolos (sem ameias em dente de serra!)
  const wRuin = ['#9c8d7c', '#8e7f6e', '#a89987'];
  for (let z = -5.8; z < 5.6; z += 0.65) {
    const h = 5.02 + rand() * 0.42;
    G.addBox(wRuin[Math.floor(rand() * 3)], x0 + 0.04, 4.90, z, x1 - 0.04, h, z + 0.66);
  }
  // Paredes laterais do pátio do Altar
  G.addBox('#8c7d6c', -10.6, 0, -6.8, -4.5, 5.0, -6.0);
  G.addBox('#8c7d6c', -10.6, 0, 6.0, -4.5, 5.0, 6.8);
  // Arcos metálicos finos de treliça sobre o corredor aberto (altura ajustada a v4_003)
  for (const px of [6.5, 7.6]) {
    G.addArchRingX('#323431', px - 0.03, px + 0.03, 0, 3.85, 1.88, 1.94, 16);
    G.addBox('#2b2d2a', px - 0.025, 4.95, -1.60, px + 0.025, 5.00, 1.60);
  }
  for (const pz of [-1.0, 0.0, 1.0]) {
    G.addBox('#383a37', 6.0, 5.42, pz - 0.02, 8.45, 5.46, pz + 0.02);
  }
}

// ---------- C. TOPOS IRREGULARES DE RUÍNA + TREPADEIRAS + LONA AMARELA ----------
function buildRuinsAndFoliage() {
  const ruinCols = ['#9b8c7a', '#8c7d6b', '#a89987', '#7e7060'];
  const pickCol = () => ruinCols[Math.floor(rand() * ruinCols.length)];

  // 1) Crista irregular de tijolos no topo do Bastião SE (sobe para o sul até ~8.4 m, como em babylon-truck.jpg!)
  const seProfile = [
    [2.5, 6.75], [3.5, 6.95], [4.5, 7.15], [5.4, 7.45],
    [6.4, 7.75], [7.4, 7.95], [8.4, 8.20], [9.4, 8.45],
    [10.4, 8.55], [11.3, 8.25], [11.9, 7.80],
  ];
  for (let i = 0; i < seProfile.length - 1; i++) {
    const [z0, h0] = seProfile[i];
    const [z1, h1] = seProfile[i + 1];
    const steps = 3;
    for (let s = 0; s < steps; s++) {
      const za = z0 + (z1 - z0) * (s / steps);
      const zb = z0 + (z1 - z0) * ((s + 1) / steps);
      const h = h0 + (h1 - h0) * ((s + 0.5) / steps) + (rand() - 0.5) * 0.22;
      const xBase = zb < 4.55 ? 9.7 : 10.6;
      const xFace = zb < 4.55 ? 10.65 : 11.85;
      G.addBox(pickCol(), xBase, 6.45, za, xFace, h, zb);
      // Tijolos soltos menores na borda
      if (rand() > 0.35) {
        G.addBox(pickCol(), xFace - 0.55, h, za + 0.05, xFace - 0.05, h + 0.14 + rand() * 0.14, zb - 0.05);
      }
    }
  }

  // 2) Crista irregular no topo do Bastião NE (mais baixa, 6.4..7.2 m)
  const neProfile = [
    [-11.8, 6.55], [-10.8, 6.85], [-9.6, 6.95], [-8.4, 7.15],
    [-7.2, 6.95], [-6.0, 7.05], [-4.8, 6.85], [-3.8, 6.75], [-2.6, 6.68],
  ];
  for (let i = 0; i < neProfile.length - 1; i++) {
    const [z0, h0] = neProfile[i];
    const [z1, h1] = neProfile[i + 1];
    for (let s = 0; s < 3; s++) {
      const za = z0 + (z1 - z0) * (s / 3);
      const zb = z0 + (z1 - z0) * ((s + 1) / 3);
      const h = h0 + (h1 - h0) * ((s + 0.5) / 3) + (rand() - 0.5) * 0.20;
      const xFace = za > -4.55 ? 10.65 : 11.85;
      const xBase = za > -4.55 ? 9.7 : 10.6;
      G.addBox(pickCol(), xBase, 6.25, za, xFace, h, zb);
    }
  }

  // 3) Trepadeiras orgânicas pendendo na fachada SE e NE (fiel a babylon-truck.jpg)
  const vineSpots = [
    // Grande cascata na fachada SE (lado esquerdo de babylon-truck.jpg)
    { x: 12.02, z: 6.8, yTop: 7.6, yBot: 3.6, w: 2.8 },
    { x: 12.02, z: 9.6, yTop: 8.2, yBot: 4.2, w: 2.4 },
    { x: 10.76, z: 3.1, yTop: 6.7, yBot: 4.3, w: 0.9 },
    // Trepadeiras discretas na fachada NE
    { x: 10.76, z: -3.2, yTop: 6.6, yBot: 4.2, w: 0.85 },
    { x: 11.98, z: -5.6, yTop: 6.8, yBot: 4.6, w: 1.1 },
  ];
  const vineCols = ['#455729', '#526632', '#394821', '#5f733b'];
  for (const v of vineSpots) {
    const strands = Math.max(4, Math.round(v.w * 4));
    for (let i = 0; i < strands; i++) {
      const zc = v.z - v.w / 2 + (i + 0.5) * (v.w / strands) + (rand() - 0.5) * 0.14;
      const drop = v.yBot + rand() * (v.yTop - v.yBot) * 0.55;
      let y = v.yTop;
      while (y > drop) {
        const segH = 0.28 + rand() * 0.30;
        const segW = 0.22 + rand() * 0.22;
        const segT = 0.10 + rand() * 0.10;
        const col = vineCols[Math.floor(rand() * vineCols.length)];
        G.addBox(col, v.x - 0.04, Math.max(drop, y - segH), zc - segW / 2, v.x + segT, y, zc + segW / 2);
        y -= segH * 0.78;
      }
    }
  }

  // 4) Crista irregular quebrada do Muro NE em L (tijolo escuro desgastado, fiel a v1_006, v1_007, v1_015!)
  const perimCols = ['#7c6654', '#6d5848', '#87705e', '#624e3f'];
  const pickPerim = () => perimCols[Math.floor(rand() * perimCols.length)];
  for (let x = 24.3; x < 30.8; x += 0.52) {
    const t = (x - 24.3) / (30.8 - 24.3);
    const h = 2.35 + t * 1.35 + (rand() - 0.45) * 0.42;
    G.addBox(pickPerim(), x, 2.05, -11.95, Math.min(31.0, x + 0.53), h, -10.85);
  }
  for (let z = -10.8; z < -5.8; z += 0.48) {
    const mid = 1 - Math.abs((z + 8.1) / 2.7);
    const h = 3.45 + mid * 0.95 + (rand() - 0.4) * 0.45;
    G.addBox(pickPerim(), 29.62, 2.95, z, 31.08, h, Math.min(-5.8, z + 0.49));
  }
  // Saliência e fechamento leste central (z = -5.8..+6.2)
  for (let z = -5.8; z < -2.8; z += 0.55) {
    const h = 2.95 + (rand() - 0.4) * 0.45;
    G.addBox(pickCol(), 31.75, 2.55, z, 32.50, h, Math.min(-2.8, z + 0.56));
  }
  for (let z = -2.8; z < 3.1; z += 0.60) {
    const h = 2.65 + (rand() - 0.4) * 0.40;
    G.addBox(pickCol(), 31.78, 2.25, z, 32.52, h, Math.min(3.1, z + 0.61));
  }

  // 5) Lona amarela pendurada em dobras no canto interno NE (x ≈ 29.50, z = -10.8..-9.9, v1_006/v1_007)
  const folds = 6;
  for (let i = 0; i < folds; i++) {
    const za = -10.78 + (i / folds) * 0.85;
    const zb = -10.78 + ((i + 1) / folds) * 0.85;
    const xOff = (i % 2 === 0) ? 29.42 : 29.54;
    const col = (i % 2 === 0) ? '#d6ad30' : '#b89122';
    const yBot = 0.08 + Math.sin(i * 1.1) * 0.08;
    const yTop = 2.50 - i * 0.06;
    G.addQuad(col, [xOff, yBot, za], [xOff, yBot, zb], [29.58, yTop, zb], [29.58, yTop, za]);
    G.addQuad('#8c6d1a', [29.58, yBot, zb], [xOff, yBot, za], [29.58, yTop, za], [29.58, yTop, zb]);
  }
}

// ---------- D. CAMINHÃO MILITAR GAZ-66 (medido no tac map: x = 18.60..24.05 = 5,45 m, z = -5.30..-3.20 = 2,10 m) ----------
function buildTruck() {
  const zMin = -5.30, zMax = -3.20, zMid = -4.25;

  // 1) 4 RODAS REDONDAS (diâmetro 1.06 m, raio 0.53 m, 20 segmentos)
  const wheelXs = [19.45, 22.75];
  const wheelZs = [
    [zMin, zMin + 0.34],
    [zMax - 0.34, zMax],
  ];
  for (const wx of wheelXs) {
    for (const [wz0, wz1] of wheelZs) {
      G.addCylZ('#1e201e', wx, 0.53, wz0, wz1, 0.53, 20);
      const outerZ0 = wz0 < zMid ? wz0 - 0.02 : wz1 - 0.04;
      const outerZ1 = wz0 < zMid ? wz0 + 0.04 : wz1 + 0.02;
      G.addCylZ('#3e4238', wx, 0.53, outerZ0, outerZ1, 0.29, 14);
      G.addCylZ('#2b2d27', wx, 0.53, outerZ0 - 0.01, outerZ1 + 0.01, 0.12, 10);
    }
    G.addCylZ('#282a27', wx, 0.53, zMin + 0.32, zMax - 0.32, 0.08, 10);
    G.addBox('#232522', wx - 0.16, 0.40, zMid - 0.20, wx + 0.16, 0.68, zMid + 0.20);
  }

  // 2) CHASSI, LONGARINAS, TANQUE E PARA-CHOQUES
  G.addBox('#262825', 18.68, 0.70, zMin + 0.28, 23.98, 0.90, zMin + 0.46);
  G.addBox('#262825', 18.68, 0.70, zMax - 0.46, 23.98, 0.90, zMax - 0.28);
  for (const tx of [18.8, 20.3, 21.6, 22.9, 23.90]) {
    G.addBox('#222421', tx - 0.07, 0.72, zMin + 0.30, tx + 0.07, 0.88, zMax - 0.30);
  }
  G.addBox('#2d302a', 20.45, 0.54, zMax - 0.38, 21.35, 0.86, zMax - 0.08);
  G.addBox('#232522', 18.52, 0.55, zMin + 0.04, 18.72, 0.80, zMax - 0.04);
  G.addBox('#232522', 23.92, 0.64, zMin + 0.12, 24.08, 0.86, zMax - 0.12);
  G.addBox('#1d1e1c', 23.22, 0.34, zMin + 0.04, 23.30, 0.88, zMin + 0.38);
  G.addBox('#1d1e1c', 23.22, 0.34, zMax - 0.38, 23.30, 0.88, zMax - 0.04);

  // 3) CABINE BORDÔ GAZ-66 (x = 18.62..20.22, z = -5.27..-3.23, y = 0.88..2.52)
  const cabRed = '#6e251e';
  const cabDark = '#541b15';
  G.addBox(cabRed, 18.62, 0.88, zMin + 0.03, 20.22, 1.70, zMax - 0.03);
  G.addBox(cabRed, 18.74, 1.70, zMin + 0.06, 20.20, 2.40, zMax - 0.06);
  G.addBox(cabDark, 18.82, 2.40, zMin + 0.12, 20.14, 2.52, zMax - 0.12);
  G.addQuad(cabRed, [18.62, 1.70, zMax - 0.03], [18.62, 1.70, zMin + 0.03], [18.74, 2.40, zMin + 0.06], [18.74, 2.40, zMax - 0.06]);
  G.addBox(cabDark, 18.85, 1.08, zMin - 0.02, 20.05, 1.18, zMin + 0.10);
  G.addBox(cabDark, 18.85, 1.08, zMax - 0.10, 20.05, 1.18, zMax + 0.02);
  G.addBox('#242624', 18.58, 1.02, zMid - 0.56, 18.64, 1.54, zMid + 0.56);
  for (let gy = 1.08; gy <= 1.48; gy += 0.10) {
    G.addBox('#393b37', 18.56, gy, zMid - 0.50, 18.60, gy + 0.04, zMid + 0.50);
  }
  for (const fz of [zMin + 0.25, zMax - 0.25]) {
    G.addBox('#252624', 18.58, 1.12, fz - 0.12, 18.65, 1.36, fz + 0.12);
    G.addBox('#dbd2b6', 18.56, 1.16, fz - 0.09, 18.60, 1.32, fz + 0.09);
  }
  G.addBox('#20262b', 18.66, 1.78, zMin + 0.15, 18.76, 2.36, zMid - 0.04);
  G.addBox('#20262b', 18.66, 1.78, zMid + 0.04, 18.76, 2.36, zMax - 0.15);
  G.addBox('#20262b', 18.98, 1.78, zMin + 0.02, 19.92, 2.34, zMin + 0.08);
  G.addBox('#20262b', 18.98, 1.78, zMax - 0.08, 19.92, 2.34, zMax - 0.02);
  for (const side of [-1, 1]) {
    const mz = side < 0 ? zMin - 0.14 : zMax + 0.06;
    G.addBox('#242624', 18.88, 1.90, mz, 18.98, 2.24, mz + 0.08);
    G.addBox('#242624', 18.91, 2.05, Math.min(mz, side < 0 ? zMin + 0.04 : zMax - 0.04), 18.95, 2.09, Math.max(mz + 0.08, side < 0 ? zMin + 0.04 : zMax - 0.04));
  }
  G.addCylZ('#1f211f', 20.34, 1.20, zMid - 0.16, zMid + 0.16, 0.40, 14);

  // 4) CARROCERIA DE TÁBUAS VERDE-OLIVA (x = 20.50..24.05, z = -5.30..-3.20, ENTRÁVEL!)
  const bedW1 = '#4f5538';
  const bedW2 = '#42472f';
  const bedW3 = '#595f40';
  const bedFloor = '#5e5642';
  G.addBox(bedFloor, 20.50, 0.90, zMin, 24.05, 1.02, zMax);
  for (let i = 0; i < 4; i++) {
    const y0 = 1.04 + i * 0.27;
    G.addBox(i % 2 === 0 ? bedW1 : bedW2, 20.50, y0, zMin, 20.65, y0 + 0.245, zMax);
  }
  for (const [lz0, lz1] of [[zMin, zMin + 0.14], [zMax - 0.14, zMax]]) {
    for (let i = 0; i < 4; i++) {
      const y0 = 1.04 + i * 0.27;
      G.addBox(i % 2 === 0 ? bedW1 : bedW3, 20.50, y0, lz0, 24.05, y0 + 0.245, lz1);
      if (i < 3) G.addBox('#2b2e21', 20.53, y0 + 0.245, lz0 + 0.02, 24.02, y0 + 0.27, lz1 - 0.02);
    }
    const outZ0 = lz0 < zMid ? lz0 - 0.05 : lz1;
    const outZ1 = lz0 < zMid ? lz0 : lz1 + 0.05;
    for (const rx of [20.56, 21.40, 22.25, 23.10, 23.95]) {
      G.addBox(bedW2, rx - 0.05, 0.92, outZ0, rx + 0.05, 2.13, outZ1);
    }
    G.addBox('#323626', 20.50, 2.10, lz0 - 0.01, 24.05, 2.15, lz1 + 0.01);
  }
  G.addBox(bedW2, 23.92, 1.02, zMin + 0.14, 24.05, 1.32, zMax - 0.14);
  G.addBox('#2a2c2b', 20.70, 1.02, zMin + 0.16, 21.35, 1.32, zMid - 0.08);
}

// ---------- E. PALMEIRAS E TALUDE DE SACOS DE AREIA (SÓ ONDE OS FRAMES MOSTRAM!) ----------
function buildBackground() {
  // Talude de terra + sacos de areia empilhados fora do limite NE (babylon-truck.jpg, babylon-truck-conteineres.jpg)
  G.addRotBox('#7d6348', 25.0, 0, -17.8, 12.0, 1.35, 3.8, -0.58);
  G.addRotBox('#6e573e', 25.5, 0, -18.5, 11.0, 1.75, 2.6, -0.58);
  // Fileiras de sacos de areia ao longo do talude NE
  const sbCols = ['#84785e', '#766b53', '#8f8266'];
  for (let row = 0; row < 3; row++) {
    for (let k = 0; k < 14; k++) {
      const t = (k - 6.5) * 0.72;
      const ang = -0.58;
      const cx = 24.3 + Math.cos(ang) * t - Math.sin(ang) * (row * 0.25);
      const cz = -16.8 - Math.sin(ang) * t - Math.cos(ang) * (row * 0.25);
      G.addRotBox(sbCols[(row + k) % 3], cx, 0.25 + row * 0.34, cz, 0.66, 0.32, 0.44, ang + (rand() - 0.5) * 0.12);
    }
  }

  // Palmeiras com tronco curvo e copa de folhas arqueadas (posições exatas vistas em babylon-truck.jpg e v1_017/019)
  const palms = [
    { x: 21.8, z: -20.2, h: 10.8, leanX: -0.9, leanZ: 0.5, scale: 1.15 },
    { x: 25.8, z: -22.8, h: 12.6, leanX: 0.7, leanZ: -0.4, scale: 1.30 },
    { x: 17.6, z: -23.2, h: 9.8,  leanX: -0.6, leanZ: -0.5, scale: 1.02 },
    { x: 30.8, z: -21.5, h: 7.8,  leanX: 0.7, leanZ: 0.6, scale: 0.88 },
    { x: 11.5, z: -27.2, h: 10.0, leanX: 0.4, leanZ: -0.6, scale: 0.98 },
  ];
  const frondCols = ['#5a7338', '#688242', '#4c632e', '#748e4c'];
  for (const p of palms) {
    // Tronco curvo em 7 segmentos
    const pts = [];
    const rads = [];
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      const curve = t * t;
      pts.push([p.x + p.leanX * curve, t * p.h, p.z + p.leanZ * curve]);
      rads.push((0.34 - t * 0.14) * p.scale);
    }
    G.addTube('#6c533a', pts, rads, 8);
    // Folhas secas caídas sob a copa (detalhe muito visível em babylon-truck.jpg!)
    const top = pts[pts.length - 1];
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.3;
      const dx = Math.cos(a), dz = Math.sin(a);
      const len = 1.6 * p.scale;
      G.addQuad('#8a7748',
        [top[0], top[1] - 0.15, top[2]],
        [top[0] + dx * 0.35 - dz * 0.18, top[1] - 0.6, top[2] + dz * 0.35 + dx * 0.18],
        [top[0] + dx * len, top[1] - 2.1 * p.scale, top[2] + dz * len],
        [top[0] + dx * 0.35 + dz * 0.18, top[1] - 0.6, top[2] + dz * 0.35 - dx * 0.18]
      );
    }
    // 10 folhas verdes arqueadas em 2 camadas
    for (let layer = 0; layer < 2; layer++) {
      const count = 7;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + layer * 0.52 + rand() * 0.15;
        const dx = Math.cos(a), dz = Math.sin(a);
        const px = -dz, pz = dx;
        const L = (layer === 0 ? 3.5 : 2.7) * p.scale;
        const lift = (layer === 0 ? 0.55 : 1.35) * p.scale;
        const droop = (layer === 0 ? -1.45 : -0.40) * p.scale;
        const col = frondCols[(i + layer) % frondCols.length];
        // Folha em 3 segmentos arqueados (dupla face para visibilidade de baixo e de cima)
        const p0 = [top[0], top[1], top[2]];
        const p1 = [top[0] + dx * L * 0.38, top[1] + lift, top[2] + dz * L * 0.38];
        const p2 = [top[0] + dx * L * 0.76, top[1] + lift * 0.35 + droop * 0.35, top[2] + dz * L * 0.76];
        const p3 = [top[0] + dx * L, top[1] + droop, top[2] + dz * L];
        const w1 = 0.42 * p.scale, w2 = 0.32 * p.scale;
        const addLeaf = (a0, a1, wa, wb) => {
          const l0 = [a0[0] + px * wa, a0[1], a0[2] + pz * wa];
          const r0 = [a0[0] - px * wa, a0[1], a0[2] - pz * wa];
          const l1 = [a1[0] + px * wb, a1[1] - 0.08, a1[2] + pz * wb];
          const r1 = [a1[0] - px * wb, a1[1] - 0.08, a1[2] - pz * wb];
          G.addQuad(col, l0, r0, r1, l1);
          G.addQuad(col, l1, r1, r0, l0);
        };
        addLeaf(p0, p1, 0.14 * p.scale, w1);
        addLeaf(p1, p2, w1, w2);
        addLeaf(p2, p3, w2, 0.04);
      }
    }
  }
}

buildEastArch();
// buildWestArchBackdrop(); // removido: Arco Oeste agora é real em babylon-centro.glb
buildRuinsAndFoliage();
buildTruck();
buildBackground();

const mainGlb = G.toGlbBuffer();
fs.writeFileSync(path.join(OUT_DIR, 'babylon-caminhao.glb'), mainGlb);
console.log('Wrote babylon-caminhao.glb:', (mainGlb.length / 1024).toFixed(1), 'KB,', G.byColor.size, 'materials');

// ============================================================
// 2. BABYLON-CAMINHAO-FLOOR.GLB (Manchas orgânicas de chão)
// ============================================================
const F = new GlbBuilder();
const randF = mulberry32(887766);