// ============================================================
//  Gerador de malha GLB da ÁREA 02 (PILARES) do Templo do Torrezão (id: babylon)
//  Saída: assets/maps/babylon/babylon-pilares.glb
//  Obs.: block-models.js usa material toon por parte (sem mapa UV), então paredes de
//  tijolo e terreno usam boxes/terrain texturizados em babylon-map.js, e este GLB
//  cuida das formas orgânicas/curvas: Arco Norte esculpido + lona drapeada, silhuetas
//  distantes (Arco Sul + fundo Oeste), objeto diagonal escuro meio enterrado, cristas
//  de ruína e porta/tambor da Casamata, Meio-Arco Oeste curvado para -X, talude alto
//  de sacos de areia + encosta norte + arbustos/palmeiras e poça lamacenta.
// ============================================================
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '../assets/maps/babylon');
fs.mkdirSync(OUT_DIR, { recursive: true });

class GlbBuilder {
  constructor() { this.byColor = new Map(); }
  _g(hex) {
    const k = hex.toLowerCase();
    if (!this.byColor.has(k)) this.byColor.set(k, { pos: [], nor: [] });
    return this.byColor.get(k);
  }
  addTri(hex, a, b, c) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz);
    if (l < 1e-8) return;
    nx /= l; ny /= l; nz /= l;
    const g = this._g(hex);
    g.pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    g.nor.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
  }
  addQuad(hex, a, b, c, d) { this.addTri(hex, a, b, c); this.addTri(hex, a, c, d); }
  addBox(hex, x0, y0, z0, x1, y1, z1) {
    const [ax, bx] = x0 < x1 ? [x0, x1] : [x1, x0];
    const [ay, by] = y0 < y1 ? [y0, y1] : [y1, y0];
    const [az, bz] = z0 < z1 ? [z0, z1] : [z1, z0];
    this.addQuad(hex, [ax, by, bz], [bx, by, bz], [bx, by, az], [ax, by, az]);
    this.addQuad(hex, [ax, ay, az], [bx, ay, az], [bx, ay, bz], [ax, ay, bz]);
    this.addQuad(hex, [ax, ay, bz], [bx, ay, bz], [bx, by, bz], [ax, by, bz]);
    this.addQuad(hex, [bx, ay, az], [ax, ay, az], [ax, by, az], [bx, by, az]);
    this.addQuad(hex, [bx, ay, bz], [bx, ay, az], [bx, by, az], [bx, by, bz]);
    this.addQuad(hex, [ax, ay, az], [ax, ay, bz], [ax, by, bz], [ax, by, az]);
  }
  addRotBox(hex, cx, y0, cz, sx, sy, sz, ry = 0) {
    const hx = sx / 2, hz = sz / 2, c = Math.cos(ry), s = Math.sin(ry);
    const p = (lx, ly, lz) => [cx + lx * c - lz * s, y0 + ly, cz + lx * s + lz * c];
    const b0 = p(-hx, 0, -hz), b1 = p(hx, 0, -hz), b2 = p(hx, 0, hz), b3 = p(-hx, 0, hz);
    const t0 = p(-hx, sy, -hz), t1 = p(hx, sy, -hz), t2 = p(hx, sy, hz), t3 = p(-hx, sy, hz);
    this.addQuad(hex, t3, t2, t1, t0);
    this.addQuad(hex, b0, b1, b2, b3);
    this.addQuad(hex, b3, b2, t2, t3);
    this.addQuad(hex, b1, b0, t0, t1);
    this.addQuad(hex, b2, b1, t1, t2);
    this.addQuad(hex, b0, b3, t3, t0);
  }
  addCylY(hex, cx, y0, cz, r0, r1, h, segs = 14) {
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      const b0 = [cx + c0 * r0, y0, cz + s0 * r0], b1 = [cx + c1 * r0, y0, cz + s1 * r0];
      const t0 = [cx + c0 * r1, y0 + h, cz + s0 * r1], t1 = [cx + c1 * r1, y0 + h, cz + s1 * r1];
      this.addQuad(hex, b0, t0, t1, b1);
      this.addTri(hex, [cx, y0 + h, cz], t1, t0);
      this.addTri(hex, [cx, y0, cz], b0, b1);
    }
  }
  addArchRingZ(hex, z0, z1, cx, springY, rIn, rOut, segs = 24) {
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI, a1 = ((i + 1) / segs) * Math.PI;
      const ix0 = cx + Math.cos(a0) * rIn, iy0 = springY + Math.sin(a0) * rIn;
      const ix1 = cx + Math.cos(a1) * rIn, iy1 = springY + Math.sin(a1) * rIn;
      const ox0 = cx + Math.cos(a0) * rOut, oy0 = springY + Math.sin(a0) * rOut;
      const ox1 = cx + Math.cos(a1) * rOut, oy1 = springY + Math.sin(a1) * rOut;
      this.addQuad(hex, [ix1, iy1, z0], [ox1, oy1, z0], [ox0, oy0, z0], [ix0, iy0, z0]);
      this.addQuad(hex, [ix0, iy0, z1], [ox0, oy0, z1], [ox1, oy1, z1], [ix1, iy1, z1]);
      this.addQuad(hex, [ix0, iy0, z1], [ix0, iy0, z0], [ix1, iy1, z0], [ix1, iy1, z1]);
      this.addQuad(hex, [ox0, oy0, z0], [ox0, oy0, z1], [ox1, oy1, z1], [ox1, oy1, z0]);
    }
  }
  addArchSpandrelZ(hex, z0, z1, cx, springY, rOut, xHalf, topY, segs = 24) {
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI, a1 = ((i + 1) / segs) * Math.PI;
      const ox0 = cx + Math.cos(a0) * rOut, oy0 = springY + Math.sin(a0) * rOut;
      const ox1 = cx + Math.cos(a1) * rOut, oy1 = springY + Math.sin(a1) * rOut;
      this.addQuad(hex, [ox1, oy1, z0], [ox1, topY, z0], [ox0, topY, z0], [ox0, oy0, z0]);
      this.addQuad(hex, [ox0, oy0, z1], [ox0, topY, z1], [ox1, topY, z1], [ox1, oy1, z1]);
      this.addQuad(hex, [ox0, topY, z1], [ox0, topY, z0], [ox1, topY, z0], [ox1, topY, z1]);
    }
    if (xHalf > rOut + 0.01) {
      this.addBox(hex, cx + rOut, springY, z0, cx + xHalf, topY, z1);
      this.addBox(hex, cx - xHalf, springY, z0, cx - rOut, topY, z1);
    }
  }
  addTube(hex, pts, radii, segs = 8) {
    const ring = (p, t, r) => {
      const up = Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
      let ux = t[1] * up[2] - t[2] * up[1], uy = t[2] * up[0] - t[0] * up[2], uz = t[0] * up[1] - t[1] * up[0];
      const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
      const vx = t[1] * uz - t[2] * uy, vy = t[2] * ux - t[0] * uz, vz = t[0] * uy - t[1] * ux;
      const out = [];
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2, ca = Math.cos(a) * r, sa = Math.sin(a) * r;
        out.push([p[0] + ux * ca + vx * sa, p[1] + uy * ca + vy * sa, p[2] + uz * ca + vz * sa]);
      }
      return out;
    };
    const rings = pts.map((p, idx) => {
      const a = pts[Math.max(0, idx - 1)], b = pts[Math.min(pts.length - 1, idx + 1)];
      let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2];
      const tl = Math.hypot(tx, ty, tz) || 1;
      return ring(p, [tx / tl, ty / tl, tz / tl], radii[idx]);
    });
    for (let k = 0; k < rings.length - 1; k++) {
      for (let i = 0; i < segs; i++) {
        const j = (i + 1) % segs;
        this.addQuad(hex, rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]);
      }
    }
  }
  addSandbag(hex, cx, y0, cz, len, rad, ry) {
    // Saco de areia arredondado deitado (6 lados)
    const c = Math.cos(ry), s = Math.sin(ry);
    const hl = len / 2;
    const rings = [[-hl, rad * 0.55], [-hl * 0.65, rad], [0, rad * 1.06], [hl * 0.65, rad], [hl, rad * 0.55]];
    const segs = 6;
    const pts = rings.map(([lx, rr]) => {
      const out = [];
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const ly = rad * 0.72 + Math.sin(a) * rr * 0.72;
        const lz = Math.cos(a) * rr * 1.05;
        out.push([cx + lx * c - lz * s, y0 + ly, cz + lx * s + lz * c]);
      }
      return out;
    });
    for (let k = 0; k < pts.length - 1; k++) {
      for (let i = 0; i < segs; i++) {
        const j = (i + 1) % segs;
        this.addQuad(hex, pts[k][i], pts[k + 1][i], pts[k + 1][j], pts[k][j]);
      }
    }
  }
  toGlb() {
    const buffers = [], bufferViews = [], accessors = [], materials = [], meshes = [], nodes = [];
    let byteOffset = 0;
    const pad4 = (b) => { const r = b.length % 4; return r ? Buffer.concat([b, Buffer.alloc(4 - r)]) : b; };
    const hexToRgb = (h) => {
      const n = parseInt(h.replace('#', ''), 16);
      const lin = (c) => { const s = c / 255; return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
      return [lin((n >> 16) & 255), lin((n >> 8) & 255), lin(n & 255), 1];
    };
    let idx = 0;
    for (const [hex, g] of this.byColor.entries()) {
      if (!g.pos.length) continue;
      const posArr = new Float32Array(g.pos), norArr = new Float32Array(g.nor);
      const posBuf = pad4(Buffer.from(posArr.buffer)), norBuf = pad4(Buffer.from(norArr.buffer));
      const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
      for (let i = 0; i < posArr.length; i += 3) {
        for (let k = 0; k < 3; k++) {
          if (posArr[i + k] < min[k]) min[k] = posArr[i + k];
          if (posArr[i + k] > max[k]) max[k] = posArr[i + k];
        }
      }
      const bvPos = bufferViews.length;
      bufferViews.push({ buffer: 0, byteOffset, byteLength: posArr.byteLength, target: 34962 });
      buffers.push(posBuf); byteOffset += posBuf.length;
      const bvNor = bufferViews.length;
      bufferViews.push({ buffer: 0, byteOffset, byteLength: norArr.byteLength, target: 34962 });
      buffers.push(norBuf); byteOffset += norBuf.length;
      const accPos = accessors.length;
      accessors.push({ bufferView: bvPos, componentType: 5126, count: posArr.length / 3, type: 'VEC3', min, max });
      const accNor = accessors.length;
      accessors.push({ bufferView: bvNor, componentType: 5126, count: norArr.length / 3, type: 'VEC3' });
      const matIdx = materials.length;
      materials.push({ name: 'm_' + hex.replace('#', ''), pbrMetallicRoughness: { baseColorFactor: hexToRgb(hex), roughnessFactor: 0.9, metallicFactor: 0.05 } });
      meshes.push({ name: 'p_' + idx, primitives: [{ attributes: { POSITION: accPos, NORMAL: accNor }, material: matIdx }] });
      nodes.push({ mesh: idx, name: 'n_' + idx });
      idx++;
    }
    const binBuf = Buffer.concat(buffers);
    const gltf = { asset: { version: '2.0', generator: 'build-babylon-pilares-glb.mjs' }, scene: 0, scenes: [{ nodes: nodes.map((_, i) => i) }], nodes, meshes, materials, accessors, bufferViews, buffers: [{ byteLength: binBuf.length }] };
    let jsonBuf = Buffer.from(JSON.stringify(gltf));
    const jr = jsonBuf.length % 4;
    if (jr) jsonBuf = Buffer.concat([jsonBuf, Buffer.alloc(4 - jr, 0x20)]);
    const totalLen = 12 + 8 + jsonBuf.length + 8 + binBuf.length;
    const out = Buffer.alloc(totalLen);
    out.writeUInt32LE(0x46546c67, 0); out.writeUInt32LE(2, 4); out.writeUInt32LE(totalLen, 8);
    out.writeUInt32LE(jsonBuf.length, 12); out.writeUInt32LE(0x4e4f534a, 16); jsonBuf.copy(out, 20);
    const binOff = 20 + jsonBuf.length;
    out.writeUInt32LE(binBuf.length, binOff); out.writeUInt32LE(0x004e4942, binOff + 4); binBuf.copy(out, binOff + 8);
    return out;
  }
}

const G = new GlbBuilder();

// ---------- 1. ARCO NORTE DO TEMPLO + LONA DRAPEADA + CRISTAS + SILHUETA DO ARCO SUL ----------
function buildNorthArchAndTarp() {
  const cx = 0.0, springY = 3.70, rIn = 1.96, rMid = 2.26, rOut = 2.52;
  // Anel externo esculpido voltado ao norte (-Z)
  G.addArchRingZ('#9e8e7a', -10.88, -10.65, cx, springY, rIn, rMid, 24);
  G.addArchRingZ('#8a7b68', -10.82, -10.65, cx, springY, rMid, rOut, 24);
  // Abóbada interna profunda sombreada
  G.addArchRingZ('#6b5e4f', -10.65, -8.45, cx, springY, rIn, rOut, 24);
  // Tímpano acima do arco
  G.addArchSpandrelZ('#a59582', -10.72, -8.45, cx, springY, rOut, 2.38, 6.42, 24);
  // Detalhe de dentes/tijolos salientes na arquivolta norte
  for (let i = 1; i < 15; i++) {
    const a = (i / 15) * Math.PI;
    const x = cx + Math.cos(a) * (rIn + 0.14), y = springY + Math.sin(a) * (rIn + 0.14);
    G.addBox(i % 2 === 0 ? '#786a58' : '#b2a18c', x - 0.11, y - 0.11, -10.91, x + 0.11, y + 0.11, -10.85);
  }
  // Cristas quebradas no topo da fachada norte (NE e NO)
  const crestNE = [
    [-2.35, -10.75, 0.70, 0.55, 6.42, 0.45],
    [-1.40, -10.75, 1.00, 0.55, 6.42, 0.30],
    [0.60,  -10.75, 1.20, 0.55, 6.42, 0.50],
    [2.10,  -10.75, 1.30, 0.60, 6.42, 0.65],
    [3.50,  -10.75, 1.10, 0.60, 6.42, 0.38],
    [4.80,  -12.05, 1.40, 0.70, 6.32, 0.52],
    [6.50,  -12.05, 1.50, 0.70, 6.32, 0.35],
    [8.40,  -12.05, 1.60, 0.70, 6.32, 0.55],
    [10.20, -12.05, 1.50, 0.70, 6.32, 0.40],
    // Ala saliente NE (topo quebrado em degraus descendo para oeste)
    [6.20, -14.20, 1.10, 2.20, 3.60, 0.35],
    [7.40, -14.20, 1.20, 2.20, 3.85, 0.45],
    [8.70, -14.20, 1.10, 2.20, 4.10, 0.45],
    [9.85, -14.20, 0.85, 2.20, 4.25, 0.55],
    // Ala saliente NO (alta, hachurada no tac map, vista à esquerda em p5!)
    [-10.25, -14.20, 1.30, 0.70, 6.15, 0.45],
    [-8.70,  -14.20, 1.40, 0.70, 6.15, 0.32],
    [-7.10,  -14.20, 1.30, 0.70, 6.15, 0.50],
    [-5.80,  -12.05, 1.20, 0.70, 6.00, 0.35],
  ];
  for (let i = 0; i < crestNE.length; i++) {
    const [x, z, w, d, y0, h] = crestNE[i];
    G.addBox(i % 2 === 0 ? '#9c8c79' : '#8d7e6c', x, y0, z, x + w, y0 + h, z + d);
  }

  // Lona verde-acinzentada drapeada no topo à esquerda (leste) do Arco Norte (fiel a p2, p3, p6)
  const cols = 10;
  const xStart = 1.65, xEnd = 4.90;
  const topY = [6.95, 7.05, 7.00, 6.88, 6.76, 6.66, 6.56, 6.48, 6.42, 6.38, 6.36];
  const botY = [4.95, 4.30, 4.05, 4.45, 4.78, 4.35, 4.72, 5.15, 5.52, 5.88, 6.15];
  const zFront = -10.90, zTop = -10.50;
  for (let i = 0; i < cols; i++) {
    const x0 = xStart + (i / cols) * (xEnd - xStart);
    const x1 = xStart + ((i + 1) / cols) * (xEnd - xStart);
    const wave0 = Math.sin(i * 1.45) * 0.08, wave1 = Math.sin((i + 1) * 1.45) * 0.08;
    const hex = i % 2 === 0 ? '#969c82' : '#828970';
    const a = [x0, topY[i], zFront + wave0 * 0.4];
    const b = [x1, topY[i + 1], zFront + wave1 * 0.4];
    const c = [x1, botY[i + 1], zFront - 0.08 + wave1];
    const d = [x0, botY[i], zFront - 0.08 + wave0];
    G.addQuad(hex, a, b, c, d);
    G.addQuad('#747b64', d, c, b, a);
    G.addQuad('#8b9178', [x0, topY[i], zTop], [x1, topY[i + 1], zTop], b, a);
  }

  // Silhueta falsa do Arco Sul removida: Arco Sul agora é real em babylon-centro.glb
}

// ---------- 2. CASAMATA DE TIJOLO: CRISTA QUEBRADA + PORTA ENTABUADA + ESTRADO + TAMBOR AZUL ----------
// (Paredes principais de tijolo estão em babylon-map.js com textura procedural 'brick'!)
function buildBlockhouseDetails() {
  // Cristas irregulares de tijolos quebrados (silhueta em ruína fiel a p1, p2, p3, p4!)
  const cr = [
    [6.10, -21.00, 0.55, 0.45, 2.65, 0.72],
    [6.65, -21.00, 0.55, 0.45, 2.35, 0.38],
    [7.20, -21.00, 0.60, 0.45, 2.35, 0.18],
    [9.10, -21.00, 0.55, 0.45, 2.35, 0.28],
    [9.65, -21.00, 0.55, 0.45, 2.75, 0.55],
    [10.20, -21.00, 0.50, 0.45, 2.75, 0.95],
    [10.25, -20.55, 0.45, 0.85, 3.30, 0.58],
    [10.25, -19.70, 0.45, 0.80, 3.30, 0.28],
    [6.10, -20.55, 0.45, 0.90, 2.80, 0.65],
    [6.10, -19.65, 0.45, 0.75, 2.80, 0.35],
    [7.00, -19.35, 1.10, 0.45, 2.85, 0.25],
    [8.70, -19.35, 1.20, 0.45, 2.85, 0.55],
  ];
  for (let i = 0; i < cr.length; i++) {
    const [x, z, w, d, y0, h] = cr[i];
    G.addBox(i % 2 === 0 ? '#978572' : '#857462', x, y0, z, x + w, y0 + h, z + d);
  }
  G.addBox('#3e3021', 6.95, 2.02, -21.08, 9.75, 2.18, -20.92);
  for (let i = 0; i < 7; i++) {
    const px = 7.08 + i * 0.36;
    G.addBox(i % 2 === 0 ? '#4e3c29' : '#413221', px, 0.16, -21.07, px + 0.33, 2.02, -20.96);
  }
  G.addBox('#35281a', 7.02, 0.88, -21.11, 9.68, 1.04, -21.04);
  G.addBox('#35281a', 7.02, 1.62, -21.11, 9.68, 1.76, -21.04);
  G.addBox('#6b5338', 7.00, 0.00, -21.62, 9.70, 0.14, -21.04);
  for (let i = 0; i < 4; i++) {
    const bx = 7.15 + i * 0.78;
    G.addBox('#4f3c27', bx, 0.00, -21.66, bx + 0.16, 0.18, -21.02);
  }
  const bx = 10.45, bz = -21.65;
  G.addCylY('#31506b', bx, 0.00, bz, 0.30, 0.30, 0.94, 16);
  G.addCylY('#233a4f', bx, 0.00, bz, 0.32, 0.32, 0.05, 16);
  G.addCylY('#233a4f', bx, 0.30, bz, 0.32, 0.32, 0.04, 16);
  G.addCylY('#233a4f', bx, 0.62, bz, 0.32, 0.32, 0.04, 16);
  G.addCylY('#233a4f', bx, 0.90, bz, 0.32, 0.32, 0.05, 16);
  G.addCylY('#416482', bx, 0.94, bz, 0.27, 0.27, 0.015, 16);
}

// ---------- 3. OBJETO DIAGONAL ESCURO MEIO ENTERRADO (centro 1.50, -19.20, ry = -0.69 rad) ----------
// Fiel a v1_028, v3_021, v4_03 e babylon-pillars.jpg: estrutura/lona cinza-chumbo escura
// em cunha com nervuras e 2 cintas cinza-areia discretas (SEM amarelo berrante!) + monte de terra!
function buildDiagonalDarkCover() {
  const cx = 1.50, cz = -19.20, ry = -0.69;
  const c = Math.cos(ry), s = Math.sin(ry);
  const pt = (lx, ly, lz) => [cx + lx * c - lz * s, ly, cz + lx * s + lz * c];

  const halfL = 2.02, halfW = 0.72, hTop = 1.44, yBase = 0.28;
  const fl0 = pt(-halfL, yBase, -halfW), fl1 = pt(halfL, yBase - 0.06, -halfW);
  const bl0 = pt(-halfL, yBase, halfW),  bl1 = pt(halfL, yBase - 0.06, halfW);
  const tp0 = pt(-halfL * 0.92, hTop, -0.10), tp1 = pt(halfL * 0.90, hTop - 0.16, -0.10);
  const tp2 = pt(halfL * 0.90, hTop - 0.24, 0.18), tp3 = pt(-halfL * 0.92, hTop - 0.08, 0.18);

  G.addQuad('#3a3e40', fl0, fl1, tp1, tp0);
  G.addQuad('#464b4d', bl1, bl0, tp3, tp2);
  G.addQuad('#505557', tp0, tp1, tp2, tp3);
  G.addQuad('#2f3335', bl0, fl0, tp0, tp3);
  G.addQuad('#2f3335', fl1, bl1, tp2, tp1);

  for (const lx of [-1.42, -0.48, 0.48, 1.42]) {
    const t = (lx + halfL) / (2 * halfL);
    const ht = hTop - 0.16 * t;
    const a = pt(lx - 0.07, yBase + 0.02, -halfW - 0.02), b = pt(lx + 0.07, yBase + 0.02, -halfW - 0.02);
    const d = pt(lx - 0.07, ht + 0.02, -0.10), e = pt(lx + 0.07, ht + 0.02, -0.10);
    G.addQuad('#2d3133', a, b, e, d);
    const f = pt(lx - 0.07, yBase + 0.02, halfW + 0.02), g = pt(lx + 0.07, yBase + 0.02, halfW + 0.02);
    const h = pt(lx - 0.07, ht - 0.08, 0.18), k = pt(lx + 0.07, ht - 0.08, 0.18);
    G.addQuad('#35393b', g, f, h, k);
  }
  for (const lx of [-0.95, 0.95]) {
    const t = (lx + halfL) / (2 * halfL);
    const ht = hTop - 0.16 * t;
    const sf0 = pt(lx - 0.045, yBase + 0.02, -halfW - 0.03), sf1 = pt(lx + 0.045, yBase + 0.02, -halfW - 0.03);
    const st0 = pt(lx - 0.045, ht + 0.025, -0.10), st1 = pt(lx + 0.045, ht + 0.025, -0.10);
    const sb0 = pt(lx - 0.045, yBase + 0.02, halfW + 0.03), sb1 = pt(lx + 0.045, yBase + 0.02, halfW + 0.03);
    const st2 = pt(lx + 0.045, ht - 0.08, 0.18), st3 = pt(lx - 0.045, ht - 0.08, 0.18);
    G.addQuad('#857f73', sf0, sf1, st1, st0);
    G.addQuad('#787368', sb1, sb0, st3, st2);
    G.addQuad('#8f897c', st0, st1, st2, st3);
  }
  // Monte de terra orgânico suave envolvendo a base (sem quinas retangulares!)
  const ms = 14;
  for (let i = 0; i < ms; i++) {
    const a0 = (i / ms) * Math.PI * 2, a1 = ((i + 1) / ms) * Math.PI * 2;
    const w0 = 0.88 + 0.14 * Math.sin(a0 * 3 + 0.4), w1 = 0.88 + 0.14 * Math.sin(a1 * 3 + 0.4);
    const pOut0 = pt(Math.cos(a0) * halfL * 1.28 * w0, 0.00, Math.sin(a0) * halfW * 1.65 * w0);
    const pOut1 = pt(Math.cos(a1) * halfL * 1.28 * w1, 0.00, Math.sin(a1) * halfW * 1.65 * w1);
    const pIn0  = pt(Math.cos(a0) * halfL * 0.92, 0.34, Math.sin(a0) * halfW * 0.95);
    const pIn1  = pt(Math.cos(a1) * halfL * 0.92, 0.34, Math.sin(a1) * halfW * 0.95);
    G.addQuad(i % 2 === 0 ? '#8c6e4f' : '#806346', pOut0, pOut1, pIn1, pIn0);
  }
  for (const [rx, rz, rw, rh] of [[0.1, -21.0, 0.45, 0.22], [2.9, -17.4, 0.50, 0.24], [3.3, -18.8, 0.38, 0.18], [-0.4, -18.6, 0.42, 0.20]]) {
    G.addRotBox('#786c5d', rx, 0.0, rz, rw, rh, rw * 0.8, rx * 1.3);
  }
}

// ---------- 4. MEIO-ARCO QUEBRADO OESTE (x = -10.3..-5.8, z = -21.0..-19.2) CURVADO PARA OESTE (-X) ----------
// Fiel a v4_013 (p5), v4_03, v3a_02 e tac map: pilar em x = -7.6..-5.75 (boxes até y=3.2m),
// aqui no GLB a parte superior curvada para OESTE (-X) + crista quebrada + fundo distante oeste!
function buildWestBrokenHalfArch() {
  // Pilar base em x = -7.60..-5.75, z = -21.00..-19.20 (boxes até y=3.20m).
  // Em p5 (olhando 266° Oeste), o meio-arco se projeta para a ESQUERDA do frame = SUL (+Z)!
  const x0 = -7.65, x1 = -5.75;
  const segs = 10;
  const pivotZ = -16.80, pivotY = 3.20, rIn = 2.40, rOut = 4.20;
  for (let i = 0; i < segs; i++) {
    const a0 = Math.PI - (i / segs) * (Math.PI * 0.45);
    const a1 = Math.PI - ((i + 1) / segs) * (Math.PI * 0.45);
    const iz0 = pivotZ + Math.cos(a0) * rIn, iy0 = pivotY + Math.sin(a0) * rIn;
    const iz1 = pivotZ + Math.cos(a1) * rIn, iy1 = pivotY + Math.sin(a1) * rIn;
    const oz0 = pivotZ + Math.cos(a0) * rOut, oy0 = pivotY + Math.sin(a0) * rOut;
    const oz1 = pivotZ + Math.cos(a1) * rOut, oy1 = pivotY + Math.sin(a1) * rOut;
    const col = i % 2 === 0 ? '#a69582' : '#968572';
    G.addQuad(col, [x1, iy0, iz0], [x1, oy0, oz0], [x1, oy1, oz1], [x1, iy1, iz1]);
    G.addQuad(col, [x0, oy0, oz0], [x0, iy0, iz0], [x0, iy1, iz1], [x0, oy1, oz1]);
    G.addQuad('#786958', [x0, iy0, iz0], [x1, iy0, iz0], [x1, iy1, iz1], [x0, iy1, iz1]);
    G.addQuad('#b2a18d', [x1, oy0, oz0], [x0, oy0, oz0], [x0, oy1, oz1], [x1, oy1, oz1]);
    if (i === segs - 1) {
      G.addQuad('#887866', [x1, iy1, iz1], [x1, oy1, oz1], [x0, oy1, oz1], [x0, iy1, iz1]);
    }
  }
  for (let i = 0; i < 6; i++) {
    const cz = -21.1 - i * 0.94;
    const h = 0.25 + (i % 3) * 0.16;
    G.addBox(i % 2 === 0 ? '#998875' : '#8b7a68', -5.75, 2.35, cz - 0.82, -4.75, 2.35 + h, cz);
  }
  G.addRotBox('#42502c', -8.8, 2.3, -24.5, 2.6, 1.8, 2.2, 0.3);
  G.addRotBox('#374424', -10.2, 2.8, -23.0, 2.2, 1.6, 2.0, -0.4);
  G.addBox('#998977', -26.5, 0.0, -20.5, -25.0, 5.2, -17.5);
  G.addBox('#8e7e6c', -26.5, 0.0, -14.8, -25.0, 4.9, -11.8);
  G.addBox('#a0907d', -26.5, 3.6, -17.5, -25.0, 5.0, -14.8);
}

// ---------- 5. BORDA NORTE/NE: TALUDE ALTO DE SACOS DE AREIA + ENCOSTA DE TERRA + ARBUSTOS ----------
function buildNorthSandbagsAndBerm() {
  const poly = [
    [-11.8, -26.95],
    [-4.08, -26.95],
    [6.89,  -25.15],
    [18.27, -22.45],
    [21.65, -20.15],
    [24.45, -15.20],
    [25.20, -11.85],
  ];
  const bagCols = ['#84755e', '#73644e', '#8f7f67', '#665946'];
  for (let s = 0; s < poly.length - 1; s++) {
    const [x0, z0] = poly[s], [x1, z1] = poly[s + 1];
    const dx = x1 - x0, dz = z1 - z0, segLen = Math.hypot(dx, dz);
    const ry = Math.atan2(dz, dx);
    const nx = dz / segLen, nz = -dx / segLen;

    const nSteps = Math.max(2, Math.ceil(segLen / 3.0));
    for (let k = 0; k < nSteps; k++) {
      const t0 = k / nSteps, t1 = (k + 1) / nSteps;
      const mx = x0 + dx * (t0 + t1) * 0.5, mz = z0 + dz * (t0 + t1) * 0.5;
      const w = (segLen / nSteps) + 0.5;
      G.addRotBox('#7b6046', mx + nx * 2.15, 0.0, mz + nz * 2.15, w, 2.25, 2.2, ry);
      G.addRotBox('#6c543d', mx + nx * 3.85, 0.0, mz + nz * 3.85, w, 3.45, 2.6, ry);
      G.addRotBox('#604a36', mx + nx * 5.80, 0.0, mz + nz * 5.80, w, 4.60, 3.0, ry);
      if ((s + k) % 2 === 0) {
        G.addRotBox('#4a5632', mx + nx * 2.8, 2.4, mz + nz * 2.8, 2.0, 1.0, 1.5, ry + 0.3);
        G.addRotBox('#3c4727', mx + nx * 4.2, 3.5, mz + nz * 4.2, 2.4, 1.2, 1.7, ry - 0.2);
      }
    }

    const bagLen = 1.10;
    const nBags = Math.max(2, Math.floor(segLen / 0.96));
    for (let row = 0; row < 5; row++) {
      const yRow = row * 0.38;
      const outOff = row * 0.17;
      const stag = (row % 2) * 0.48;
      for (let i = 0; i < nBags; i++) {
        const dist = (i + 0.5) * (segLen / nBags) + stag * 0.35;
        if (dist > segLen + 0.2) continue;
        const bx = x0 + (dx / segLen) * dist + nx * outOff;
        const bz = z0 + (dz / segLen) * dist + nz * outOff;
        const col = bagCols[(i + row * 2 + s) % bagCols.length];
        G.addSandbag(col, bx, yRow, bz, bagLen, 0.27, ry + ((i % 3) - 1) * 0.04);
      }
    }
  }
  const rocks = [
    [1.8, -24.2, 0.36, 0.14], [4.5, -23.8, 0.42, 0.16], [8.2, -23.1, 0.35, 0.14],
    [-1.2, -24.6, 0.40, 0.16], [5.8, -22.5, 0.34, 0.13], [11.4, -22.4, 0.32, 0.12],
  ];
  for (const [rx, rz, rw, rh] of rocks) {
    G.addRotBox('#7b6d5c', rx, 0.12, rz, rw, rh, rw * 0.78, rx * 2.1);
  }
}

// ---------- 6. PALMEIRAS (posições fiéis aos vídeos) ----------
function addPalm(x, z, h = 9.5, leanX = 0.5, leanZ = -0.3) {
  const pts = [], rads = [];
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    pts.push([x + leanX * t * t, h * t, z + leanZ * t * t]);
    rads.push(0.30 * (1 - t * 0.45));
  }
  G.addTube('#6a543f', pts, rads, 8);
  const top = pts[pts.length - 1];
  for (let f = 0; f < 9; f++) {
    const a = (f / 9) * Math.PI * 2;
    const len = 3.2 + (f % 2) * 0.6;
    const ca = Math.cos(a), sa = Math.sin(a);
    const p0 = [top[0], top[1], top[2]];
    const p1 = [top[0] + ca * len * 0.5, top[1] + 0.65, top[2] + sa * len * 0.5];
    const p2 = [top[0] + ca * len, top[1] - 0.55, top[2] + sa * len];
    const sx = -sa * 0.36, sz = ca * 0.36;
    const col = f % 2 === 0 ? '#4d5d33' : '#3e4d29';
    G.addQuad(col, p0, [p1[0] + sx, p1[1], p1[2] + sz], p2, [p1[0] - sx, p1[1], p1[2] - sz]);
    G.addQuad('#364323', p0, [p1[0] - sx, p1[1], p1[2] - sz], p2, [p1[0] + sx, p1[1], p1[2] + sz]);
  }
}

function buildPalms() {
  // Palmeira encostada na quina NO do Arco Norte (muito visível em p2, p3, p5, p6!)
  addPalm(-2.85, -11.35, 9.8, 0.35, -0.45);
  // Palmeiras no topo da encosta norte/NE (p1, p3, p4, p5)
  addPalm(16.5, -26.5, 11.2, -0.6, 0.4);
  addPalm(22.5, -23.5, 10.5, -0.4, 0.6);
  addPalm(26.5, -18.5, 11.0, -0.5, 0.3);
  addPalm(9.5,  -29.5, 10.8, 0.4, 0.5);
  addPalm(2.5,  -30.5, 10.2, -0.3, 0.5);
  addPalm(-6.5, -31.0, 10.6, 0.5, 0.4);
}

// ---------- 7. POÇA LAMACENTA ORGÂNICA À FRENTE DO ARCO NORTE (p6, v3a_10, v4_03) ----------
function buildMudPuddle() {
  const cx = -1.9, cz = -13.6;
  const segs = 16;
  const yMud = 0.018, yWater = 0.026;
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
    const r0 = 1.65 + 0.35 * Math.sin(a0 * 3 + 0.5) + 0.20 * Math.cos(a0 * 2);
    const r1 = 1.65 + 0.35 * Math.sin(a1 * 3 + 0.5) + 0.20 * Math.cos(a1 * 2);
    G.addTri('#6b543d', [cx, yMud, cz], [cx + Math.cos(a1) * r1 * 1.28, yMud, cz + Math.sin(a1) * r1 * 0.95], [cx + Math.cos(a0) * r0 * 1.28, yMud, cz + Math.sin(a0) * r0 * 0.95]);
    G.addTri('#5c5244', [cx, yWater, cz], [cx + Math.cos(a1) * r1 * 0.92, yWater, cz + Math.sin(a1) * r1 * 0.68], [cx + Math.cos(a0) * r0 * 0.92, yWater, cz + Math.sin(a0) * r0 * 0.68]);
  }
  const patches = [
    [16.2, -16.8, 2.8, 2.1, '#6c7046'], [19.0, -17.6, 2.4, 1.8, '#77754c'],
    [13.4, -15.2, 2.3, 1.7, '#6c7046'], [17.4, -13.5, 2.5, 1.9, '#76734b'],
    [12.2, -17.8, 1.9, 1.4, '#6b6f46'], [20.2, -15.0, 2.1, 1.6, '#75724b'],
    [14.8, -19.2, 2.0, 1.5, '#726f48'], [11.5, -21.8, 1.6, 1.2, '#6f6e47'],
    [4.4, -14.8, 1.8, 1.3, '#726f49'],  [-3.8, -16.0, 1.7, 1.3, '#706e47'],
  ];
  for (let p = 0; p < patches.length; p++) {
    const [gx, gz, rx, rz, col] = patches[p];
    const yG = 0.014;
    const ns = 12;
    for (let i = 0; i < ns; i++) {
      const a0 = (i / ns) * Math.PI * 2, a1 = ((i + 1) / ns) * Math.PI * 2;
      const w0 = 0.78 + 0.24 * Math.sin(a0 * 3 + p) + 0.14 * Math.cos(a0 * 5 - p);
      const w1 = 0.78 + 0.24 * Math.sin(a1 * 3 + p) + 0.14 * Math.cos(a1 * 5 - p);
      G.addTri(col, [gx, yG, gz], [gx + Math.cos(a1) * rx * w1, yG, gz + Math.sin(a1) * rz * w1], [gx + Math.cos(a0) * rx * w0, yG, gz + Math.sin(a0) * rz * w0]);
    }
  }
}

buildNorthArchAndTarp();
buildBlockhouseDetails();
buildDiagonalDarkCover();
buildWestBrokenHalfArch();
buildNorthSandbagsAndBerm();
buildPalms();
buildMudPuddle();

const buf = G.toGlb();
fs.writeFileSync(path.join(OUT_DIR, 'babylon-pilares.glb'), buf);
console.log('Wrote babylon-pilares.glb:', (buf.length / 1024).toFixed(1), 'KB,', G.byColor.size, 'materials');
