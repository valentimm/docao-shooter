// ============================================================
//  Gerador de malha GLB da ÁREA 03 (DESMORONAMENTO / Depot — Sudeste)
//  Saída: assets/maps/babylon/babylon-desmoronamento.glb
//  Paredes retas principais usam boxes texturizados (brick/plaster) em babylon-map.js.
//  Este GLB constrói os arcos redondos (Arco Norte da Galeria, 2 Arcos Oeste, Arco SW
//  para a Ruína), vigas/escombros do desmoronamento interno, cristas quebradas, porta
//  de madeira do muro em T, sacos de areia da borda sul, palmeiras e poça lamacenta.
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
  // Arco abrindo no eixo Z (passagem N-S)
  addArchRingZ(hex, z0, z1, cx, springY, rIn, rOut, segs = 20) {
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
  addArchSpandrelZ(hex, z0, z1, cx, springY, rOut, xHalf, topY, segs = 20) {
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
  // Arco abrindo no eixo X (passagem L-O)
  addArchRingX(hex, x0, x1, cz, springY, rIn, rOut, segs = 20) {
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI, a1 = ((i + 1) / segs) * Math.PI;
      const iz0 = cz + Math.cos(a0) * rIn, iy0 = springY + Math.sin(a0) * rIn;
      const iz1 = cz + Math.cos(a1) * rIn, iy1 = springY + Math.sin(a1) * rIn;
      const oz0 = cz + Math.cos(a0) * rOut, oy0 = springY + Math.sin(a0) * rOut;
      const oz1 = cz + Math.cos(a1) * rOut, oy1 = springY + Math.sin(a1) * rOut;
      this.addQuad(hex, [x0, iy0, iz0], [x0, oy0, oz0], [x0, oy1, oz1], [x0, iy1, iz1]);
      this.addQuad(hex, [x1, iy1, iz1], [x1, oy1, oz1], [x1, oy0, oz0], [x1, iy0, iz0]);
      this.addQuad(hex, [x0, iy0, iz0], [x0, iy1, iz1], [x1, iy1, iz1], [x1, iy0, iz0]);
      this.addQuad(hex, [x0, oy0, oz0], [x1, oy0, oz0], [x1, oy1, oz1], [x0, oy1, oz1]);
    }
  }
  addArchSpandrelX(hex, x0, x1, cz, springY, rOut, zHalf, topY, segs = 20) {
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI, a1 = ((i + 1) / segs) * Math.PI;
      const oz0 = cz + Math.cos(a0) * rOut, oy0 = springY + Math.sin(a0) * rOut;
      const oz1 = cz + Math.cos(a1) * rOut, oy1 = springY + Math.sin(a1) * rOut;
      this.addQuad(hex, [x0, oy0, oz0], [x0, topY, oz0], [x0, topY, oz1], [x0, oy1, oz1]);
      this.addQuad(hex, [x1, oy1, oz1], [x1, topY, oz1], [x1, topY, oz0], [x1, oy0, oz0]);
      this.addQuad(hex, [x0, topY, oz0], [x1, topY, oz0], [x1, topY, oz1], [x0, topY, oz1]);
    }
    if (zHalf > rOut + 0.01) {
      this.addBox(hex, x0, springY, cz + rOut, x1, topY, cz + zHalf);
      this.addBox(hex, x0, springY, cz - zHalf, x1, topY, cz - rOut);
    }
  }
  addBeam(hex, p0, p1, w = 0.18, h = 0.18) {
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2];
    const len = Math.hypot(dx, dy, dz) || 1;
    const tx = dx / len, ty = dy / len, tz = dz / len;
    const up = Math.abs(ty) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    let ux = ty * up[2] - tz * up[1], uy = tz * up[0] - tx * up[2], uz = tx * up[1] - ty * up[0];
    const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
    const vx = ty * uz - tz * uy, vy = tz * ux - tx * uz, vz = tx * uy - ty * ux;
    const hw = w / 2, hh = h / 2;
    const ring = (p) => [
      [p[0] - ux * hw - vx * hh, p[1] - uy * hw - vy * hh, p[2] - uz * hw - vz * hh],
      [p[0] + ux * hw - vx * hh, p[1] + uy * hw - vy * hh, p[2] + uz * hw - vz * hh],
      [p[0] + ux * hw + vx * hh, p[1] + uy * hw + vy * hh, p[2] + uz * hw + vz * hh],
      [p[0] - ux * hw + vx * hh, p[1] - uy * hw + vy * hh, p[2] - uz * hw + vz * hh],
    ];
    const a = ring(p0), b = ring(p1);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      this.addQuad(hex, a[i], a[j], b[j], b[i]);
    }
    this.addQuad(hex, a[3], a[2], a[1], a[0]);
    this.addQuad(hex, b[0], b[1], b[2], b[3]);
  }
  addSandbag(hex, cx, y0, cz, len, rad, ry) {
    const c = Math.cos(ry), s = Math.sin(ry), hl = len / 2;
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
    const gltf = { asset: { version: '2.0', generator: 'build-babylon-desmoronamento-glb.mjs' }, scene: 0, scenes: [{ nodes: nodes.map((_, i) => i) }], nodes, meshes, materials, accessors, bufferViews, buffers: [{ byteLength: binBuf.length }] };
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

// ---------- 1. ARCOS DA GALERIA COBERTA (Arco Norte + 2 Arcos Oeste) + TETO/DESMORONAMENTO ----------
function buildDepotGalleryArchesAndCollapse() {
  // Arco de entrada NORTE (x = 27.30..29.10, z = 10.50..12.20, vão 1.80 m, ombreira y=2.25, coroa y=3.15)
  G.addArchRingZ('#9e8d79', 10.46, 10.68, 28.20, 2.25, 0.90, 1.15, 20);
  G.addArchRingZ('#6b5e4f', 10.68, 12.20, 28.20, 2.25, 0.90, 1.15, 20);
  G.addArchSpandrelZ('#a59582', 10.50, 12.20, 28.20, 2.25, 1.15, 1.25, 4.10, 20);

  // Arco OESTE norte (o da direita em d3): vão mais largo, 2.20 m, centro z=13.45
  G.addArchRingX('#9e8d79', 24.88, 25.10, 13.52, 2.15, 1.32, 1.55, 18);
  G.addArchRingX('#736555', 25.10, 26.92, 13.52, 2.15, 1.32, 1.55, 18);
  G.addArchSpandrelX('#a2927f', 24.90, 26.90, 13.52, 2.15, 1.55, 1.55, 4.10, 18);

  G.addArchRingX('#9e8d79', 24.88, 25.10, 16.85, 2.25, 0.80, 1.04, 18);
  G.addArchRingX('#736555', 25.10, 26.92, 16.85, 2.25, 0.80, 1.04, 18);
  G.addArchSpandrelX('#a2927f', 24.90, 26.90, 16.85, 2.25, 1.04, 1.05, 4.10, 18);

  // Teto em abóbada de tijolo (d2). O teto plano das caixas fica oculto; a face de cima é redesenhada aqui.
  {
    const xL = 26.92, xR = 30.12, spring = 2.55;
    const cx = (xL + xR) / 2, rad = (xR - xL) / 2;
    const segs = 16;
    const ranges = [[12.28, 16.48], [18.32, 21.55]];
    for (const [z0, z1] of ranges) {
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI, a1 = ((i + 1) / segs) * Math.PI;
        const p0 = [cx + Math.cos(a0) * rad, spring + Math.sin(a0) * rad];
        const p1 = [cx + Math.cos(a1) * rad, spring + Math.sin(a1) * rad];
        const col = i % 2 === 0 ? '#8d6a4e' : '#7d5c43';
        // face interna, visível de baixo (dois sentidos para não sumir por culling)
        G.addQuad(col, [p0[0], p0[1], z0], [p1[0], p1[1], z0], [p1[0], p1[1], z1], [p0[0], p0[1], z1]);
        G.addQuad(col, [p0[0], p0[1], z1], [p1[0], p1[1], z1], [p1[0], p1[1], z0], [p0[0], p0[1], z0]);
      }
    }
    // face superior do teto, com a abertura de luz em z = 16.5..18.3
    G.addBox('#6f5c4a', 25.00, 4.12, 10.60, 31.10, 4.42, 16.50);
    G.addBox('#6f5c4a', 25.00, 4.12, 18.30, 32.40, 4.42, 21.70);
    G.addBox('#6f5c4a', 25.00, 4.12, 16.50, 27.45, 4.42, 18.30);
    G.addBox('#6f5c4a', 29.85, 4.12, 16.50, 32.40, 4.42, 18.30);
  }
  // Poucas vigas junto às nascenças, sem achatar a abóbada
  for (const bz of [13.2, 15.2, 19.6]) {
    G.addBeam('#3d2f20', [26.95, 2.62, bz], [30.05, 2.62, bz], 0.12, 0.14);
  }
  // Vigas quebradas + monte orgânico do DESMORONAMENTO concentrados em z = 12.3..15.0 (visível em d2, livre em d3!)
  G.addBeam('#473726', [30.5, 3.30, 12.5], [29.4, 1.15, 14.2], 0.16, 0.14);
  G.addBeam('#382b1d', [30.6, 2.75, 13.1], [29.7, 0.55, 14.8], 0.15, 0.14);
  // Monte inclinado de terra e escombros encostado na parede leste (z = 12.3..15.1)
  const rPts = [
    [30.9, 1.35, 12.3], [30.9, 1.55, 13.7], [30.9, 1.10, 15.0],
    [29.4, 0.00, 12.3], [29.2, 0.00, 13.7], [29.5, 0.00, 15.0],
  ];
  G.addQuad('#7c6248', rPts[0], rPts[1], rPts[4], rPts[3]);
  G.addQuad('#705840', rPts[1], rPts[2], rPts[5], rPts[4]);
  G.addTri('#664f39', rPts[0], rPts[3], [30.9, 0.0, 12.3]);
  G.addTri('#664f39', rPts[2], [30.9, 0.0, 15.0], rPts[5]);
  // Monte de entulho mais cheio à esquerda em d2 (parede leste)
  for (const [rx, ry, rz, rw, rh] of [
    [29.55, 0.00, 12.55, 0.70, 0.42], [29.85, 0.25, 12.90, 0.62, 0.40], [29.40, 0.00, 13.35, 0.78, 0.48],
    [29.70, 0.40, 13.55, 0.66, 0.42], [30.05, 0.70, 13.20, 0.58, 0.38], [29.50, 0.10, 14.05, 0.72, 0.46],
    [29.90, 0.55, 14.20, 0.64, 0.40], [30.15, 0.95, 13.70, 0.55, 0.36], [29.65, 0.20, 14.65, 0.68, 0.40],
    [30.00, 0.80, 14.55, 0.60, 0.38], [29.45, 0.00, 12.40, 0.55, 0.34], [29.80, 1.05, 13.45, 0.50, 0.32],
  ]) {
    G.addRotBox(rw > 0.65 ? '#8a735c' : '#7a6550', rx, ry, rz, rw, rh, rw * 0.75, rx * 1.7);
  }

  // Placa horizontal bege no muro leste (emenda norte do Depot, vista à esquerda em d1 / v1_02!)
  G.addBox('#c5b89e', 29.56, 1.25, 6.80, 29.64, 1.95, 9.40);
  G.addBox('#7b6d5a', 29.55, 1.52, 7.05, 29.57, 1.62, 9.15);
  G.addBox('#7b6d5a', 29.55, 1.72, 7.20, 29.57, 1.80, 8.95);

  // Cristas irregulares e vegetação no topo da galeria (d1, d4)
  const crN = [
    [25.0, 10.55, 0.7, 1.15, 4.42, 0.35],
    [25.8, 10.50, 0.9, 1.25, 4.42, 0.72],
    [26.8, 10.58, 0.6, 1.10, 4.42, 0.28],
    [27.5, 10.52, 1.1, 1.20, 4.42, 0.55],
    [28.8, 10.55, 0.5, 1.15, 4.42, 0.22],
    [29.4, 10.50, 1.0, 1.25, 4.42, 0.68],
    [24.85, 12.15, 1.7, 0.8, 4.42, 0.62],
    [24.90, 13.10, 1.6, 0.7, 4.42, 0.30],
    [24.85, 14.40, 1.75, 1.1, 4.42, 0.78],
    [24.92, 15.70, 1.55, 0.6, 4.42, 0.25],
    [24.85, 17.60, 1.7, 0.9, 4.42, 0.50],
    [24.90, 19.20, 1.65, 1.3, 4.42, 0.70],
    [24.88, 20.60, 1.6, 0.8, 4.42, 0.32],
  ];
  for (let i = 0; i < crN.length; i++) {
    const [x, z, w, d, y0, h] = crN[i];
    G.addBox(i % 2 === 0 ? '#9c8c78' : '#8d7d6a', x, y0, z, x + w, y0 + h, z + d);
  }
  // Vegetacao irregular no topo, em tufos finos e pendentes
  for (const [vx, vy, vz, vw, vh, vd, ry] of [
    [24.78, 4.15, 12.5, 0.18, 0.55, 0.9, 0.2],
    [24.76, 3.55, 12.7, 0.12, 0.7, 0.35, -0.3],
    [24.78, 4.35, 14.4, 0.22, 0.45, 1.1, 0.1],
    [24.74, 3.45, 14.6, 0.14, 0.95, 0.4, 0.4],
    [24.78, 4.20, 16.0, 0.16, 0.4, 0.7, -0.2],
    [24.76, 3.60, 18.2, 0.18, 0.5, 0.85, 0.25],
    [24.74, 3.35, 18.5, 0.12, 0.8, 0.3, -0.15],
    [24.78, 4.25, 19.9, 0.2, 0.42, 0.75, 0.3],
    [26.0, 4.85, 10.42, 0.9, 0.28, 0.18, 0.2],
    [26.3, 4.45, 10.40, 0.35, 0.45, 0.14, -0.4],
    [27.8, 4.90, 10.40, 1.1, 0.26, 0.2, 0.1],
    [28.2, 4.40, 10.38, 0.4, 0.55, 0.14, 0.35],
    [29.5, 4.85, 10.42, 0.8, 0.24, 0.16, -0.2],
  ]) {
    G.addRotBox('#3d522c', vx, vy, vz, vw, vh, vd, ry);
  }
}

// ---------- 2. ARCO SUL-OESTE (LIGAÇÃO DESMORONAMENTO <-> RUÍNA, x=15.2..16.7, z=19.5..22.0) ----------
function buildSouthWestRuinArch() {
  // Passagem SW (d5): vão alto e aberto em cima, entre paredes altas. Sem arco fechado.
  // Ruína à direita em d1/d4: arco alto na face leste e topo inclinado de escombros
  G.addArchRingX('#b09a82', 16.72, 16.95, 17.55, 3.35, 1.15, 1.45, 20);
  G.addBox('#2c241e', 16.64, 2.15, 16.32, 16.74, 3.05, 18.38);
  // escombros irregulares: altos junto ao arco, descendo para a porta
  const bits = [
    [16.6, 3.9, 18.4, 1.3, 0.7, 1.1],
    [16.9, 3.6, 17.6, 1.1, 0.55, 0.9],
    [17.3, 3.3, 17.0, 1.2, 0.5, 0.8],
    [17.6, 3.0, 16.4, 1.0, 0.45, 0.9],
    [18.0, 2.7, 15.8, 1.15, 0.42, 0.75],
    [18.3, 2.45, 15.2, 0.9, 0.38, 0.8],
    [18.7, 2.2, 14.6, 1.05, 0.36, 0.7],
    [19.0, 2.0, 14.0, 0.85, 0.32, 0.65],
    [19.4, 1.8, 13.4, 0.95, 0.3, 0.7],
    [19.7, 1.6, 12.8, 0.8, 0.28, 0.6],
    [17.1, 3.15, 17.9, 0.7, 0.35, 0.55],
    [18.5, 2.35, 15.5, 0.65, 0.3, 0.5],
    [19.2, 1.7, 13.8, 0.6, 0.26, 0.45],
  ];
  for (let i = 0; i < bits.length; i++) {
    const [x, y, z, w, h, d] = bits[i];
    G.addRotBox(i % 2 ? '#9c866e' : '#887460', x, y, z, w, h, d, (i % 5) * 0.18 - 0.3);
  }
  G.addRotBox('#3e522c', 16.4, 4.55, 18.8, 0.7, 0.28, 0.35, 0.3);
  G.addRotBox('#465a32', 15.8, 4.7, 17.6, 0.55, 0.22, 0.4, -0.2);
}

// ---------- 3. MURO EM T (x=15.2..21.2, z=8.5..14.3): PORTA DE MADEIRA + CRISTAS + ENTULHO ----------
function buildTWallDetails() {
  // Porta / vão entabuado de madeira mais clara e alta (x = 17.5..19.1, z = 10.55 — fiel a d4 e d6!)
  G.addBox('#4a3927', 17.45, 2.25, 10.48, 19.15, 2.40, 10.65);
  for (let i = 0; i < 5; i++) {
    const px = 17.52 + i * 0.31;
    G.addBox(i % 2 === 0 ? '#6e5338' : '#5e462e', px, 0.05, 10.50, px + 0.29, 2.26, 10.62);
  }
  G.addBox('#453423', 17.50, 0.92, 10.46, 19.10, 1.06, 10.52);
  G.addBox('#453423', 17.50, 1.72, 10.46, 19.10, 1.85, 10.52);

  // Cristas quebradas no muro em T
  const crT = [
    [15.20, 12.2, 1.50, 1.8, 2.75, 0.55],
    [15.20, 10.4, 1.50, 1.6, 2.45, 0.40],
    [15.20, 8.8,  1.45, 1.3, 1.85, 0.38],
    [16.70, 10.6, 0.85, 1.45, 2.40, 0.45],
    [19.15, 10.6, 0.95, 1.45, 2.10, 0.38],
    [20.10, 10.6, 0.90, 1.45, 1.55, 0.28],
  ];
  for (let i = 0; i < crT.length; i++) {
    const [x, z, w, d, y0, h] = crT[i];
    G.addBox(i % 2 === 0 ? '#998976' : '#897967', x, y0, z, x + w, y0 + h, z + d);
  }
  // diagonal de escombros na face norte, do arco ate perto da porta
  for (let i = 0; i < 12; i++) {
    const u = i / 11;
    const x = 19.3 + u * 2.0;
    const y = 2.55 - u * 1.15;
    const z = 10.42;
    G.addRotBox(i % 2 ? '#a28c74' : '#8d7862', x, y, z, 0.48, 0.26, 0.22, 0.55);
    G.addRotBox('#7c6854', x + 0.15, y - 0.22, z - 0.02, 0.36, 0.2, 0.18, -0.35);
  }
  // Escombros inclinados na frente da ruina, descendo para a porta (d1, d4)
  for (let i = 0; i < 14; i++) {
    const t0 = i / 13;
    const x = 17.0 + t0 * 2.6;
    const z = 16.6 - t0 * 4.2;
    const y = 2.55 - t0 * 1.7;
    G.addRotBox(i % 2 ? '#9a846c' : '#86725c', x, y, z, 0.55 + (i % 3) * 0.12, 0.28, 0.7, -0.7 + (i % 4) * 0.12);
    G.addRotBox('#7a6652', x + 0.25, Math.max(0.15, y - 0.35), z + 0.2, 0.4, 0.22, 0.45, 0.4);
  }
  // Rampa de escombros / tijolos caídos na ponta leste do braço L-O (x = 20.6..22.0)
  G.addRotBox('#866b51', 21.35, 0.0, 11.4, 1.3, 0.62, 1.5, 0.25);
  G.addRotBox('#95826d', 21.75, 0.0, 11.8, 0.7, 0.34, 0.7, -0.35);
  G.addRotBox('#7d6b58', 21.05, 0.45, 11.1, 0.55, 0.30, 0.6, 0.45);
}

// ---------- 4. BORDA SUL: SACOS DE AREIA + PALMEIRAS AO FUNDO ----------
function buildSouthSandbagsAndPalms() {
  // Sacos de areia empilhados junto ao muro sul (bem visíveis à esquerda em d5 / v1_19!)
  const poly = [
    [17.1, 21.85],
    [24.5, 20.55],
  ];
  const bagCols = ['#84755e', '#74654f', '#8e7e66', '#675a47'];
  const [x0, z0] = poly[0], [x1, z1] = poly[1];
  const dx = x1 - x0, dz = z1 - z0, segLen = Math.hypot(dx, dz);
  const ry = Math.atan2(dz, dx);
  const nBags = Math.floor(segLen / 0.92);
  for (let row = 0; row < 4; row++) {
    const yRow = row * 0.34;
    const stag = (row % 2) * 0.44;
    for (let i = 0; i < nBags; i++) {
      const dist = (i + 0.5) * (segLen / nBags) + stag * 0.35;
      if (dist > segLen) continue;
      const bx = x0 + (dx / segLen) * dist;
      const bz = z0 + (dz / segLen) * dist + row * 0.12;
      G.addSandbag(bagCols[(i + row) % bagCols.length], bx, yRow, bz, 1.02, 0.24, ry + ((i % 3) - 1) * 0.04);
    }
  }

  // Palmeiras fora do limite sul/sudeste (vistas ao fundo em d1, d4, d5)
  const addPalm = (x, z, h = 10.2, lx = 0.5, lz = 0.4) => {
    const pts = [], rads = [];
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      pts.push([x + lx * t * t, h * t, z + lz * t * t]);
      rads.push(0.30 * (1 - t * 0.45));
    }
    G.addTube('#6a543f', pts, rads, 8);
    const top = pts[pts.length - 1];
    for (let f = 0; f < 9; f++) {
      const a = (f / 9) * Math.PI * 2, len = 3.2 + (f % 2) * 0.5;
      const ca = Math.cos(a), sa = Math.sin(a);
      const p0 = [top[0], top[1], top[2]];
      const p1 = [top[0] + ca * len * 0.5, top[1] + 0.65, top[2] + sa * len * 0.5];
      const p2 = [top[0] + ca * len, top[1] - 0.55, top[2] + sa * len];
      const sx = -sa * 0.35, sz = ca * 0.35;
      const col = f % 2 === 0 ? '#4d5d33' : '#3e4d29';
      G.addQuad(col, p0, [p1[0] + sx, p1[1], p1[2] + sz], p2, [p1[0] - sx, p1[1], p1[2] - sz]);
      G.addQuad('#364323', p0, [p1[0] - sx, p1[1], p1[2] - sz], p2, [p1[0] + sx, p1[1], p1[2] + sz]);
    }
  };
  addPalm(22.5, 25.5, 10.8, -0.5, -0.4);
  addPalm(28.5, 24.8, 11.4, -0.4, -0.5);
  addPalm(35.0, 15.5, 10.2, -0.6, 0.3);
  addPalm(13.5, 27.5, 10.5, 0.4, -0.4);
}

// ---------- 5. POÇA LAMACENTA ORGÂNICA + MANCHAS DE GRAMA VERDE-OLIVA ----------
function buildPuddleAndGrass() {
  // Grande poça de água barrenta em frente ao muro em T (cx=21.8, cz=8.9 — bem visível em d1, d4, d6!)
  const cx = 21.8, cz = 8.9, segs = 18;
  const yMud = 0.016, yWater = 0.025, yGlint = 0.029;
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
    const w0 = 0.85 + 0.18 * Math.sin(a0 * 3 + 0.4) + 0.10 * Math.cos(a0 * 2);
    const w1 = 0.85 + 0.18 * Math.sin(a1 * 3 + 0.4) + 0.10 * Math.cos(a1 * 2);
    G.addTri('#6b543d', [cx, yMud, cz], [cx + Math.cos(a1) * 3.4 * w1, yMud, cz + Math.sin(a1) * 2.5 * w1], [cx + Math.cos(a0) * 3.4 * w0, yMud, cz + Math.sin(a0) * 2.5 * w0]);
    G.addTri('#685942', [cx, yWater, cz], [cx + Math.cos(a1) * 2.7 * w1, yWater, cz + Math.sin(a1) * 1.95 * w1], [cx + Math.cos(a0) * 2.7 * w0, yWater, cz + Math.sin(a0) * 1.95 * w0]);
    G.addTri('#7d6f59', [cx, yGlint, cz], [cx + Math.cos(a1) * 1.45 * w1, yGlint, cz + Math.sin(a1) * 1.05 * w1], [cx + Math.cos(a0) * 1.45 * w0, yGlint, cz + Math.sin(a0) * 1.05 * w0]);
  }
  const patches = [
    // manchas verdes chapadas removidas (d1)
  ];
  for (let p = 0; p < patches.length; p++) {
    const [gx, gz, rx, rz, col] = patches[p];
    const yG = 0.013, ns = 12;
    for (let i = 0; i < ns; i++) {
      const a0 = (i / ns) * Math.PI * 2, a1 = ((i + 1) / ns) * Math.PI * 2;
      const w0 = 0.78 + 0.22 * Math.sin(a0 * 3 + p) + 0.14 * Math.cos(a0 * 5 - p);
      const w1 = 0.78 + 0.22 * Math.sin(a1 * 3 + p) + 0.14 * Math.cos(a1 * 5 - p);
      G.addTri(col, [gx, yG, gz], [gx + Math.cos(a1) * rx * w1, yG, gz + Math.sin(a1) * rz * w1], [gx + Math.cos(a0) * rx * w0, yG, gz + Math.sin(a0) * rz * w0]);
    }
  }
}

buildDepotGalleryArchesAndCollapse();
buildSouthWestRuinArch();
buildTWallDetails();
buildSouthSandbagsAndPalms();
buildPuddleAndGrass();

const buf = G.toGlb();
fs.writeFileSync(path.join(OUT_DIR, 'babylon-desmoronamento.glb'), buf);
console.log('Wrote babylon-desmoronamento.glb:', (buf.length / 1024).toFixed(1), 'KB,', G.byColor.size, 'materials');
