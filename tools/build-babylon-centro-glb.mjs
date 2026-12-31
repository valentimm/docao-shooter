// ============================================================
//  Gerador de malha GLB da ÁREA 05 (CENTRO SIMÉTRICO — PRAÇA DO DOCÃO)
//  Mapa: Templo do Torrezão (id: babylon)
//  Saída: assets/maps/babylon/babylon-centro.glb
//  Contém:
//    - Arco Oeste (-X) e Arco Sul (+Z) reais e simétricos aos arcos Leste e Norte
//    - 4 molduras internas de arco na saída dos corredores para a praça (rotação 90°)
//    - Fonte Circular do Docão em (0, 0) com água azul-turquesa e 4 bicas cardeais
//    - Estátua Dourada do Docão (mascote porquinho) no centro do pedestal
//    - 4 braseiros metálicos com brasas e chamas nas 4 jardineiras diagonais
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
  addCylY(hex, cx, y0, cz, r0, r1, h, segs = 20) {
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      const b0 = [cx + c0 * r0, y0, cz + s0 * r0], b1 = [cx + c1 * r0, y0, cz + s1 * r0];
      const t0 = [cx + c0 * r1, y0 + h, cz + s0 * r1], t1 = [cx + c1 * r1, y0 + h, cz + s1 * r1];
      this.addQuad(hex, b0, t0, t1, b1);
      if (r1 > 1e-4) this.addTri(hex, [cx, y0 + h, cz], t1, t0);
      if (r0 > 1e-4) this.addTri(hex, [cx, y0, cz], b0, b1);
    }
  }
  addHollowCylY(hex, cx, y0, cz, rIn, rOut, h, segs = 28) {
    const y1 = y0 + h;
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      const ob0 = [cx + c0 * rOut, y0, cz + s0 * rOut], ob1 = [cx + c1 * rOut, y0, cz + s1 * rOut];
      const ot0 = [cx + c0 * rOut, y1, cz + s0 * rOut], ot1 = [cx + c1 * rOut, y1, cz + s1 * rOut];
      const ib0 = [cx + c0 * rIn, y0, cz + s0 * rIn], ib1 = [cx + c1 * rIn, y0, cz + s1 * rIn];
      const it0 = [cx + c0 * rIn, y1, cz + s0 * rIn], it1 = [cx + c1 * rIn, y1, cz + s1 * rIn];
      // outer
      this.addQuad(hex, ob0, ot0, ot1, ob1);
      // inner
      this.addQuad(hex, ib1, it1, it0, ib0);
      // top rim
      this.addQuad(hex, ot0, it0, it1, ot1);
      // bottom rim
      this.addQuad(hex, ib0, ob0, ob1, ib1);
    }
  }
  addEllipsoid(hex, cx, cy, cz, rx, ry, rz, uSegs = 16, vSegs = 10) {
    for (let v = 0; v < vSegs; v++) {
      const p0 = (v / vSegs) * Math.PI - Math.PI / 2;
      const p1 = ((v + 1) / vSegs) * Math.PI - Math.PI / 2;
      const cp0 = Math.cos(p0), sp0 = Math.sin(p0);
      const cp1 = Math.cos(p1), sp1 = Math.sin(p1);
      for (let u = 0; u < uSegs; u++) {
        const t0 = (u / uSegs) * Math.PI * 2;
        const t1 = ((u + 1) / uSegs) * Math.PI * 2;
        const pt = (cp, sp, t) => [cx + cp * Math.cos(t) * rx, cy + sp * ry, cz + cp * Math.sin(t) * rz];
        const a = pt(cp0, sp0, t0), b = pt(cp1, sp1, t0), c = pt(cp1, sp1, t1), d = pt(cp0, sp0, t1);
        this.addQuad(hex, a, b, c, d);
      }
    }
  }
  addArchRingX(hex, x0, x1, cz, springY, rIn, rOut, segs = 24) {
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI, a1 = ((i + 1) / segs) * Math.PI;
      const iz0 = cz + Math.cos(a0) * rIn, iy0 = springY + Math.sin(a0) * rIn;
      const iz1 = cz + Math.cos(a1) * rIn, iy1 = springY + Math.sin(a1) * rIn;
      const oz0 = cz + Math.cos(a0) * rOut, oy0 = springY + Math.sin(a0) * rOut;
      const oz1 = cz + Math.cos(a1) * rOut, oy1 = springY + Math.sin(a1) * rOut;
      this.addQuad(hex, [x1, iy0, iz0], [x1, oy0, oz0], [x1, oy1, oz1], [x1, iy1, iz1]);
      this.addQuad(hex, [x0, iy1, iz1], [x0, oy1, oz1], [x0, oy0, oz0], [x0, iy0, iz0]);
      this.addQuad(hex, [x0, iy0, iz0], [x1, iy0, iz0], [x1, iy1, iz1], [x0, iy1, iz1]);
      this.addQuad(hex, [x1, oy0, oz0], [x0, oy0, oz0], [x0, oy1, oz1], [x1, oy1, oz1]);
    }
  }
  addArchSpandrelX(hex, x0, x1, cz, springY, rOut, zHalf, topY, segs = 24) {
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI, a1 = ((i + 1) / segs) * Math.PI;
      const oz0 = cz + Math.cos(a0) * rOut, oy0 = springY + Math.sin(a0) * rOut;
      const oz1 = cz + Math.cos(a1) * rOut, oy1 = springY + Math.sin(a1) * rOut;
      this.addQuad(hex, [x1, oy0, oz0], [x1, topY, oz0], [x1, topY, oz1], [x1, oy1, oz1]);
      this.addQuad(hex, [x0, oy1, oz1], [x0, topY, oz1], [x0, topY, oz0], [x0, oy0, oz0]);
      this.addQuad(hex, [x0, topY, oz0], [x1, topY, oz0], [x1, topY, oz1], [x0, topY, oz1]);
    }
    if (zHalf > rOut + 0.01) {
      this.addBox(hex, x0, springY, cz + rOut, x1, topY, cz + zHalf);
      this.addBox(hex, x0, springY, cz - zHalf, x1, topY, cz - rOut);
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
      const isGold = ['#dfb54c', '#c99a32', '#f0cc6b', '#c49a3c'].includes(hex);
      const isWater = ['#4ca6b5', '#6cc2cf', '#9fe0ea', '#b8e6ec'].includes(hex);
      materials.push({
        name: 'm_' + hex.replace('#', ''),
        pbrMetallicRoughness: {
          baseColorFactor: hexToRgb(hex),
          roughnessFactor: isGold ? 0.35 : isWater ? 0.25 : 0.88,
          metallicFactor: isGold ? 0.65 : 0.05,
        },
      });
      meshes.push({ name: 'p_' + idx, primitives: [{ attributes: { POSITION: accPos, NORMAL: accNor }, material: matIdx }] });
      nodes.push({ mesh: idx, name: 'n_' + idx });
      idx++;
    }
    const binBuf = Buffer.concat(buffers);
    const gltf = {
      asset: { version: '2.0', generator: 'build-babylon-centro-glb.mjs' },
      scene: 0,
      scenes: [{ nodes: nodes.map((_, i) => i) }],
      nodes, meshes, materials, accessors, bufferViews,
      buffers: [{ byteLength: binBuf.length }],
    };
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

// ---------- 1. ARCO OESTE (-X) REAL (espelho exato do Arco Leste / Norte) ----------
function buildWestArchReal() {
  const cz = 0.0, springY = 3.70, rIn = 1.96, rMid = 2.26, rOut = 2.52;
  // Abóbada interna profunda (x = -10.65..-8.45)
  G.addArchRingX('#6b5e4f', -10.65, -8.45, cz, springY, rIn, rOut, 24);
  // Moldura externa esculpida voltada para oeste (-X)
  G.addArchRingX('#9e8e7a', -10.88, -10.65, cz, springY, rIn, rMid, 24);
  G.addArchRingX('#8a7b68', -10.82, -10.65, cz, springY, rMid, rOut, 24);
  // Aduelas salientes na arquivolta oeste
  for (let i = 1; i < 15; i++) {
    const a = (i / 15) * Math.PI;
    const z = cz + Math.cos(a) * (rIn + 0.14), y = springY + Math.sin(a) * (rIn + 0.14);
    G.addBox(i % 2 === 0 ? '#786a58' : '#b2a18c', -10.91, y - 0.11, z - 0.11, -10.85, y + 0.11, z + 0.11);
  }
  // Ombreiras verticais até o chão
  for (const side of [-1, 1]) {
    const z0 = cz + side * rIn, z1 = cz + side * rOut;
    G.addBox('#bfa582', -10.84, 0, Math.min(z0, z1), -10.65, springY, Math.max(z0, z1));
  }
  // Tímpano acima do arco até o topo da fachada (y = 6.45)
  G.addArchSpandrelX('#a59582', -10.72, -8.45, cz, springY, rOut, 2.55, 6.45, 24);
  // Crista simétrica de tijolos no topo do Arco Oeste
  for (let k = -3; k <= 3; k++) {
    const z0 = k * 0.68 - 0.30, z1 = k * 0.68 + 0.30;
    const h = 6.45 + (Math.abs(k) % 2 === 0 ? 0.34 : 0.20);
    G.addBox(k % 2 === 0 ? '#9c8c79' : '#8d7e6c', -10.70, 6.42, z0, -9.85, h, z1);
  }
}

// ---------- 2. ARCO SUL (+Z) REAL (espelho exato do Arco Norte) ----------
function buildSouthArchReal() {
  const cx = 0.0, springY = 3.70, rIn = 1.96, rMid = 2.26, rOut = 2.52;
  // Abóbada interna profunda (z = +8.45..+10.65)
  G.addArchRingZ('#6b5e4f', 8.45, 10.65, cx, springY, rIn, rOut, 24);
  // Moldura externa esculpida voltada para sul (+Z)
  G.addArchRingZ('#9e8e7a', 10.65, 10.88, cx, springY, rIn, rMid, 24);
  G.addArchRingZ('#8a7b68', 10.65, 10.82, cx, springY, rMid, rOut, 24);
  // Aduelas salientes na arquivolta sul
  for (let i = 1; i < 15; i++) {
    const a = (i / 15) * Math.PI;
    const x = cx + Math.cos(a) * (rIn + 0.14), y = springY + Math.sin(a) * (rIn + 0.14);
    G.addBox(i % 2 === 0 ? '#786a58' : '#b2a18c', x - 0.11, y - 0.11, 10.85, x + 0.11, y + 0.11, 10.91);
  }
  // Ombreiras verticais até o chão
  for (const side of [-1, 1]) {
    const x0 = cx + side * rIn, x1 = cx + side * rOut;
    G.addBox('#bfa582', Math.min(x0, x1), 0, 10.65, Math.max(x0, x1), springY, 10.84);
  }
  // Tímpano acima do arco até o topo da fachada (y = 6.45)
  G.addArchSpandrelZ('#a59582', 8.45, 10.72, cx, springY, rOut, 2.55, 6.45, 24);
  // Crista simétrica de tijolos no topo do Arco Sul
  for (let k = -3; k <= 3; k++) {
    const x0 = k * 0.68 - 0.30, x1 = k * 0.68 + 0.30;
    const h = 6.45 + (Math.abs(k) % 2 === 0 ? 0.34 : 0.20);
    G.addBox(k % 2 === 0 ? '#9c8c79' : '#8d7e6c', x0, 6.42, 9.85, x1, h, 10.70);
  }
}

// ---------- 3. QUATRO MOLDURAS INTERNAS DE PORTAL (100% simétricas por rotação 90°) ----------
function buildInnerPortalArches() {
  const springY = 3.70, rIn = 1.96, rOut = 2.26;
  // Leste (+X) e Oeste (-X)
  G.addArchRingX('#b9ab98', 5.88, 6.18, 0.0, springY, rIn, rOut, 22);
  G.addArchSpandrelX('#a59582', 5.92, 6.14, 0.0, springY, rOut, 2.30, 6.35, 22);
  G.addArchRingX('#b9ab98', -6.18, -5.88, 0.0, springY, rIn, rOut, 22);
  G.addArchSpandrelX('#a59582', -6.14, -5.92, 0.0, springY, rOut, 2.30, 6.35, 22);
  // Norte (-Z) e Sul (+Z)
  G.addArchRingZ('#b9ab98', -6.18, -5.88, 0.0, springY, rIn, rOut, 22);
  G.addArchSpandrelZ('#a59582', -6.14, -5.92, 0.0, springY, rOut, 2.30, 6.35, 22);
  G.addArchRingZ('#b9ab98', 5.88, 6.18, 0.0, springY, rIn, rOut, 22);
  G.addArchSpandrelZ('#a59582', 5.92, 6.14, 0.0, springY, rOut, 2.30, 6.35, 22);
}

// ---------- 4. FONTE CIRCULAR DO DOCÃO + 4 BICAS + ESTÁTUA DOURADA DO DOCÃO ----------
function buildDocaoFountainAndStatue() {
  const yFloor = 1.80;

  // Degrau circular de base da fonte (y = 1.80..1.94, r = 2.22)
  G.addCylY('#a18b6c', 0, yFloor, 0, 2.24, 2.20, 0.14, 32);
  // Bacia redonda de pedra moldurada (y = 1.94..2.62, rIn = 1.76, rOut = 2.08)
  G.addHollowCylY('#bfa988', 0, yFloor + 0.14, 0, 1.76, 2.06, 0.56, 32);
  // Borda superior saliente da bacia (y = 2.50..2.64)
  G.addHollowCylY('#cab799', 0, yFloor + 0.70, 0, 1.72, 2.12, 0.14, 32);
  // Fundo interno da bacia + espelho d'água azul-turquesa
  G.addCylY('#3c8594', 0, yFloor + 0.14, 0, 1.76, 1.76, 0.26, 28);
  G.addCylY('#4ca6b5', 0, yFloor + 0.40, 0, 1.75, 1.75, 0.26, 28);
  G.addCylY('#6cc2cf', 0, yFloor + 0.65, 0, 1.42, 1.42, 0.02, 28);

  // Pedestal central escalonado (y = 1.80..3.65, 4-vias simétrico)
  G.addCylY('#a18b6c', 0, yFloor, 0, 1.06, 1.02, 0.90, 8);
  G.addCylY('#bfa988', 0, yFloor + 0.90, 0, 0.92, 0.86, 0.62, 8);
  G.addCylY('#7a6034', 0, yFloor + 1.52, 0, 0.95, 0.90, 0.14, 16);
  G.addCylY('#c99a32', 0, yFloor + 1.66, 0, 0.84, 0.80, 0.19, 16);

  // 4 bicas cardeais de bronze jorrando arcos de água para a bacia (rotação 90°)
  for (let k = 0; k < 4; k++) {
    const ang = k * (Math.PI / 2);
    const dx = Math.cos(ang), dz = Math.sin(ang);
    const px = -dz, pz = dx;
    // Bica de bronze saindo do pedestal em y = 3.18
    const bx0 = dx * 0.82, bz0 = dz * 0.82;
    const bx1 = dx * 1.12, bz1 = dz * 1.12;
    const w = 0.09, h = 0.08;
    const pts = (r, y, hw) => [dx * r + px * hw, y, dz * r + pz * hw];
    G.addQuad('#7a6034', pts(0.82, 3.22, -w), pts(1.12, 3.18, -w), pts(1.12, 3.18, w), pts(0.82, 3.22, w));
    G.addQuad('#5c451d', pts(0.82, 3.14, w), pts(1.12, 3.10, w), pts(1.12, 3.10, -w), pts(0.82, 3.14, -w));
    G.addQuad('#c49a3c', pts(1.12, 3.10, -w), pts(1.12, 3.18, -w), pts(1.12, 3.18, w), pts(1.12, 3.10, w));

    // Jato d'água parabólico caindo na bacia (r = 1.10 -> 1.48, y = 3.14 -> 2.46)
    const segs = 6;
    for (let s = 0; s < segs; s++) {
      const t0 = s / segs, t1 = (s + 1) / segs;
      const r0 = 1.10 + t0 * 0.40, r1 = 1.10 + t1 * 0.40;
      const y0 = 3.14 - t0 * t0 * 0.68, y1 = 3.14 - t1 * t1 * 0.68;
      const jw = 0.045;
      G.addQuad('#9fe0ea', pts(r0, y0 + 0.03, -jw), pts(r1, y1 + 0.03, -jw), pts(r1, y1 + 0.03, jw), pts(r0, y0 + 0.03, jw));
      G.addQuad('#b8e6ec', pts(r0, y0 - 0.02, jw), pts(r1, y1 - 0.02, jw), pts(r1, y1 - 0.02, -jw), pts(r0, y0 - 0.02, -jw));
    }
    // Espuma onde o jato cai na água
    G.addCylY('#b8e6ec', dx * 1.50, yFloor + 0.66, dz * 1.50, 0.14, 0.12, 0.02, 10);
  }

  // Estátua Dourada do Docão (porquinho mascote!) em y = 3.65..5.25
  const yBase = 3.65;
  // Plinto circular dourado
  G.addCylY('#c99a32', 0, yBase, 0, 0.68, 0.64, 0.16, 20);
  // 4 patinhas gordinhas (simétricas!)
  for (const sx of [-0.26, 0.26]) {
    for (const sz of [-0.22, 0.22]) {
      G.addCylY('#c99a32', sx, yBase + 0.16, sz, 0.11, 0.10, 0.30, 10);
      G.addCylY('#7a6034', sx, yBase + 0.16, sz, 0.12, 0.11, 0.07, 10);
    }
  }
  // Corpo roliço do Docão (centrado em (0, 4.46, 0))
  G.addEllipsoid('#dfb54c', 0, yBase + 0.78, 0, 0.50, 0.44, 0.42, 18, 12);
  // Cabeça grande e simpática no topo-frente (+X leve, bem centralizada)
  G.addEllipsoid('#f0cc6b', 0.14, yBase + 1.06, 0, 0.34, 0.32, 0.34, 16, 10);
  // Focinho de porquinho (característico do Docão!)
  G.addEllipsoid('#dfb54c', 0.45, yBase + 1.02, 0, 0.13, 0.13, 0.17, 12, 8);
  // Duas narinas escuras no focinho
  G.addBox('#5c451d', 0.56, yBase + 1.00, -0.07, 0.59, yBase + 1.06, -0.03);
  G.addBox('#5c451d', 0.56, yBase + 1.00,  0.03, 0.59, yBase + 1.06,  0.07);
  // Olhinhos brilhantes
  G.addBox('#3d2c12', 0.38, yBase + 1.15, -0.17, 0.44, yBase + 1.21, -0.11);
  G.addBox('#3d2c12', 0.38, yBase + 1.15,  0.11, 0.44, yBase + 1.21,  0.17);
  // Orelhinhas de porquinho
  for (const sz of [-1, 1]) {
    G.addBox('#c99a32', 0.08, yBase + 1.26, sz * 0.22, 0.22, yBase + 1.44, sz * 0.34);
  }
  // Rabinho enrolado atrás (-X)
  G.addEllipsoid('#c99a32', -0.50, yBase + 0.84, 0, 0.10, 0.10, 0.08, 10, 8);
  // Coroa dourada de 4 pontas no topo do Docão (y = 5.00..5.28)
  G.addCylY('#f0cc6b', 0.10, yBase + 1.34, 0, 0.18, 0.20, 0.14, 12);
  for (let k = 0; k < 4; k++) {
    const a = k * (Math.PI / 2) + Math.PI / 4;
    const cx = 0.10 + Math.cos(a) * 0.15, cz = Math.sin(a) * 0.15;
    G.addCylY('#f0cc6b', cx, yBase + 1.48, cz, 0.05, 0.005, 0.15, 6);
  }
}

// ---------- 5. QUATRO BRASEIROS METÁLICOS NAS DIAGONAIS (±4.40, ±4.40) ----------
function buildDiagonalBraziers() {
  const yTop = 2.80;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cx = sx * 4.40, cz = sz * 4.40;
      // Base metálica + taça do braseiro
      G.addCylY('#3d3832', cx, yTop, cz, 0.34, 0.24, 0.14, 12);
      G.addCylY('#4f473f', cx, yTop + 0.14, cz, 0.24, 0.44, 0.24, 12);
      G.addHollowCylY('#c49a3c', cx, yTop + 0.34, cz, 0.39, 0.46, 0.06, 12);
      // Leito de brasas
      G.addCylY('#b8421b', cx, yTop + 0.34, cz, 0.38, 0.34, 0.07, 10);
      // Chama estilizada em 3 camadas (simétrica)
      G.addCylY('#e86b20', cx, yTop + 0.40, cz, 0.24, 0.04, 0.30, 8);
      G.addCylY('#f5a623', cx, yTop + 0.42, cz, 0.15, 0.02, 0.24, 8);
      G.addCylY('#ffe066', cx, yTop + 0.44, cz, 0.08, 0.01, 0.16, 6);
    }
  }
}

buildWestArchReal();
buildSouthArchReal();
buildInnerPortalArches();
buildDocaoFountainAndStatue();
buildDiagonalBraziers();

const glb = G.toGlb();
const outPath = path.join(OUT_DIR, 'babylon-centro.glb');
fs.writeFileSync(outPath, glb);
console.log('Wrote', outPath, (glb.length / 1024).toFixed(1), 'KB');
