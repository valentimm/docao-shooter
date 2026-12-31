// ============================================================
//  Gerador de malha GLB da ÁREA 04 (RUÍNA / Ruin — Sul Central) — R3
//  Saída: assets/maps/babylon/babylon-ruina.glb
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
  addQuad2Sided(hex, a, b, c, d) { this.addQuad(hex, a, b, c, d); this.addQuad(hex, d, c, b, a); }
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
  addSlopedWallX(hex, x0, x1, z0, z1, yBot, yTop0, yTop1) {
    const [az, bz] = z0 < z1 ? [z0, z1] : [z1, z0];
    const b00 = [x0, yBot, az], b10 = [x1, yBot, az], b11 = [x1, yBot, bz], b01 = [x0, yBot, bz];
    const t00 = [x0, yTop0, az], t10 = [x1, yTop1, az], t11 = [x1, yTop1, bz], t01 = [x0, yTop0, bz];
    this.addQuad(hex, t01, t11, t10, t00);
    this.addQuad(hex, b00, b10, b11, b01);
    this.addQuad(hex, b01, b11, t11, t01);
    this.addQuad(hex, b10, b00, t00, t10);
    this.addQuad(hex, b11, b10, t10, t11);
    this.addQuad(hex, b00, b01, t01, t00);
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
  addArchRingZ(hex, z0, z1, cx, springY, rIn, rOut, segs = 22) {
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
  addArchSpandrelZ(hex, z0, z1, cx, springY, rOut, xHalf, topY0, topY1 = topY0, segs = 22) {
    const topAt = (x) => {
      const u = Math.max(0, Math.min(1, (x - (cx - xHalf)) / (2 * xHalf)));
      return topY0 + (topY1 - topY0) * u;
    };
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI, a1 = ((i + 1) / segs) * Math.PI;
      const ox0 = cx + Math.cos(a0) * rOut, oy0 = springY + Math.sin(a0) * rOut;
      const ox1 = cx + Math.cos(a1) * rOut, oy1 = springY + Math.sin(a1) * rOut;
      const ty0 = Math.max(oy0 + 0.05, topAt(ox0)), ty1 = Math.max(oy1 + 0.05, topAt(ox1));
      this.addQuad(hex, [ox1, oy1, z0], [ox1, ty1, z0], [ox0, ty0, z0], [ox0, oy0, z0]);
      this.addQuad(hex, [ox0, oy0, z1], [ox0, ty0, z1], [ox1, ty1, z1], [ox1, oy1, z1]);
      this.addQuad(hex, [ox0, ty0, z1], [ox0, ty0, z0], [ox1, ty1, z0], [ox1, ty1, z1]);
    }
    if (xHalf > rOut + 0.01) {
      this.addSlopedWallX(hex, cx + rOut, cx + xHalf, z0, z1, springY, topAt(cx + rOut), topAt(cx + xHalf));
      this.addSlopedWallX(hex, cx - xHalf, cx - rOut, z0, z1, springY, topAt(cx - xHalf), topAt(cx - rOut));
    }
  }
  addBeam(hex, p0, p1, w = 0.14, h = 0.14) {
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
  // Trepadeira orgânica fina (sem blocos quadradões!)
  addVineCluster(cx, cy, cz, spanX, dropY, faceZ = 1, seed = 0) {
    const cols = ['#465632', '#55643c', '#3b4929', '#616d43', '#5c5238'];
    const n = 13;
    for (let i = 0; i < n; i++) {
      const u = (i / (n - 1)) - 0.5;
      const sx = 0.16 + ((i * 7 + seed) % 3) * 0.06;
      const sy = 0.12 + ((i * 5 + seed) % 4) * 0.05;
      const sz = 0.10 + ((i * 3 + seed) % 2) * 0.05;
      const dx = u * spanX + Math.sin(i * 2.1 + seed) * 0.08;
      const dy = -Math.abs(u) * dropY * 0.35 - ((i * 11 + seed) % 4) * 0.09;
      const dz = faceZ * (0.03 + ((i + seed) % 3) * 0.03);
      this.addRotBox(cols[(i + seed) % cols.length], cx + dx, cy + dy, cz + dz, sx, sy, sz, ((i * 13 + seed) % 7 - 3) * 0.28);
    }
    // Ramos finos caídos ao longo da face
    for (let k = 0; k < 5; k++) {
      const dx = ((k / 4) - 0.5) * spanX * 0.85;
      const len = dropY * (0.45 + ((k * 3 + seed) % 3) * 0.28);
      const yTop = cy - 0.05;
      this.addBeam(cols[(k + seed) % cols.length],
        [cx + dx, yTop, cz + faceZ * 0.06],
        [cx + dx + Math.sin(k + seed) * 0.14, yTop - len, cz + faceZ * 0.08],
        0.075, 0.06);
      // Pequenos tufos no meio do ramo
      this.addRotBox(cols[(k + seed + 2) % cols.length],
        cx + dx + Math.sin(k + seed) * 0.08, yTop - len * 0.6, cz + faceZ * 0.08,
        0.16, 0.14, 0.09, k * 0.4);
    }
  }
  addPalm(cx, cz, h = 10.5, leanX = 0.6, leanZ = 0.4, seed = 0) {
    const segs = 7;
    let px = cx, py = 0, pz = cz;
    for (let i = 0; i < segs; i++) {
      const t = (i + 1) / segs;
      const nx = cx + leanX * t * t, ny = h * t, nz = cz + leanZ * t * t;
      const r = 0.26 * (1 - t * 0.45);
      this.addBeam(i % 2 ? '#6b553d' : '#5b4732', [px, py, pz], [nx, ny, nz], r * 2, r * 2);
      px = nx; py = ny; pz = nz;
    }
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + seed * 0.37;
      const r1 = 1.65 + (i % 2) * 0.25, r2 = 3.25 + (i % 3) * 0.3;
      const mx = px + Math.cos(a) * r1, my = py + 0.65 - (i % 3) * 0.15, mz = pz + Math.sin(a) * r1;
      const ex = px + Math.cos(a) * r2, ey = py - 0.75 - (i % 2) * 0.25, ez = pz + Math.sin(a) * r2;
      this.addBeam('#4b5d33', [px, py, pz], [mx, my, mz], 0.34, 0.07);
      this.addBeam('#3f5129', [mx, my, mz], [ex, ey, ez], 0.26, 0.06);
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
    const gltf = { asset: { version: '2.0', generator: 'build-babylon-ruina-glb.mjs' }, scene: 0, scenes: [{ nodes: nodes.map((_, i) => i) }], nodes, meshes, materials, accessors, bufferViews, buffers: [{ byteLength: binBuf.length }] };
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

// ---------- 1. FACHADA NORTE DA RUÍNA (z = 14.55..16.55): ARCOS + TOPOS INCLINADOS ----------
function buildNorthFacadeArches() {
  // Arco Alto NE acima/atrás do barraco (x = 12.00..14.60)
  G.addArchRingZ('#9e8972', 14.52, 16.58, 13.30, 3.15, 1.05, 1.28, 22);
  G.addArchSpandrelZ('#8d7a65', 14.55, 16.55, 13.30, 3.15, 1.28, 1.32, 5.15, 5.40, 22);
  // Topo inclinado verdadeiro do Pilar NE (x = 9.30..12.00) descendo para o vão aberto
  G.addSlopedWallX('#8c7964', 9.30, 12.00, 14.55, 16.55, 4.10, 4.35, 5.15);

  // Cobertura/Parede média central-leste (x = 5.00..6.80): topo inclinado contínuo verdadeiro (ZERO escadinha!)
  G.addSlopedWallX('#897560', 5.00, 6.80, 15.00, 16.80, 1.30, 1.35, 2.48);
  G.addSlopedWallX('#796653', 4.98, 6.82, 14.98, 16.82, 1.30, 1.41, 2.55);

  // Arco Norte-Central (x = 1.40..3.80)
  G.addArchRingZ('#9e8972', 14.52, 16.65, 2.60, 2.85, 1.02, 1.22, 22);
  G.addArchSpandrelZ('#8c7964', 14.55, 16.60, 2.60, 2.85, 1.22, 1.22, 4.65, 4.95, 22);
  // Topo inclinado suave no pilar central-oeste (x = -1.40..1.40)
  G.addSlopedWallX('#8a7763', -1.40, 1.40, 14.55, 16.60, 4.25, 4.78, 4.65);

  // Arco Norte-Oeste (x = -4.00..-1.40)
  G.addArchRingZ('#9e8972', 14.52, 16.65, -2.70, 2.85, 1.08, 1.28, 22);
  G.addArchSpandrelZ('#8d7a65', 14.55, 16.60, -2.70, 2.85, 1.28, 1.30, 4.98, 4.78, 22);

  // Trepadeiras orgânicas finas nos topos norte
  G.addVineCluster(13.3, 5.25, 16.58, 2.1, 1.15, 1, 1);
  G.addVineCluster(10.8, 4.88, 16.58, 1.5, 0.85, 1, 2);
  G.addVineCluster(2.9, 4.85, 16.62, 1.5, 0.95, 1, 3);
  G.addVineCluster(0.1, 4.72, 16.62, 1.8, 0.90, 1, 4);
  G.addVineCluster(-2.6, 4.88, 16.62, 1.9, 1.10, 1, 5);
}

// ---------- 2. BARRACO COM TETO DE LONA AMARELA (x = 9.30..14.60, z = 16.50..19.40) ----------
function buildYellowTarpShack() {
  const x0 = 9.30, x1 = 14.60, z0 = 16.50, z1 = 19.40, yRoof = 2.04;
  for (const [px, pz] of [
    [x0 + 0.08, z0 + 0.08], [x0 + 0.08, z1 - 0.08],
    [11.95, z1 - 0.08], [x1 - 0.08, z1 - 0.08], [x1 - 0.08, z0 + 0.08],
  ]) {
    G.addBox('#332519', px - 0.09, 0.0, pz - 0.09, px + 0.09, yRoof + 0.02, pz + 0.09);
  }
  G.addBox('#35271a', x0 - 0.06, yRoof - 0.18, z1 - 0.14, x1 + 0.04, yRoof, z1 + 0.16);
  G.addBox('#35271a', x0, yRoof - 0.18, z0, x0 + 0.14, yRoof, z1);
  G.addBox('#35271a', x1 - 0.14, yRoof - 0.18, z0, x1, yRoof, z1);

  // Face Sul — esquerda: mureta escura + painel azul-petróleo fosco
  G.addBox('#7b6d5a', x0 + 0.10, 0.0, z1 - 0.18, 11.92, 1.05, z1 - 0.04);
  G.addBox('#273645', x0 + 0.12, 1.05, z1 - 0.14, 11.90, 1.90, z1 - 0.04);
  G.addBox('#35271a', x0 + 0.08, 1.02, z1 - 0.16, 11.94, 1.12, z1 - 0.02);

  // Face Sul — direita: caixas e sacos de areia
  G.addBox('#4e3b28', 12.25, 0.0, 17.50, 13.45, 0.85, 18.80);
  G.addBox('#5d4730', 13.50, 0.0, 17.85, 14.35, 1.12, 19.00);
  G.addBox('#423222', 12.40, 0.85, 17.70, 13.25, 1.38, 18.55);
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 3; i++) {
      G.addSandbag(row % 2 ? '#76664f' : '#85745c', 12.35 + i * 0.72, row * 0.30, 19.12, 0.78, 0.19, 0.04 * (i - 1));
    }
  }

  // Face Oeste: painel bege com moldura em X e sacos de areia
  G.addBox('#8e806a', x0 + 0.04, 0.0, z0 + 0.10, x0 + 0.16, 1.90, z1 - 0.10);
  G.addBeam('#332519', [x0 + 0.02, 0.10, z0 + 0.12], [x0 + 0.02, 1.88, z1 - 0.12], 0.11, 0.11);
  G.addBeam('#332519', [x0 + 0.02, 1.88, z0 + 0.12], [x0 + 0.02, 0.10, z1 - 0.12], 0.09, 0.09);
  G.addBeam('#332519', [x0 + 0.02, 1.00, z0 + 0.12], [x0 + 0.02, 1.00, z1 - 0.12], 0.10, 0.10);
  for (let i = 0; i < 3; i++) {
    G.addSandbag('#766750', x0 - 0.15, 0.0, 17.10 + i * 0.78, 0.80, 0.20, Math.PI / 2);
    G.addSandbag('#695b46', x0 - 0.15, 0.28, 17.35 + i * 0.72, 0.75, 0.19, Math.PI / 2);
  }

  // Teto de tábuas escuras + lona amarela dobrada realista (v2_07!)
  for (let i = 0; i < 10; i++) {
    const tz = z0 + 0.04 + i * 0.305;
    G.addBox(i % 2 === 0 ? '#4d3a27' : '#403020', x0 - 0.05, yRoof, tz, x1 + 0.04, yRoof + 0.06, tz + 0.285);
  }
  G.addBox('#c9a226', 10.65, yRoof + 0.06, 17.08, 13.15, yRoof + 0.092, 18.92);
  G.addBox('#b58e1e', 10.75, yRoof + 0.088, 17.90, 13.05, yRoof + 0.104, 18.08);
  // Desenho sutil em cima da lona (menos preto/contrastado)
  const cx = 11.90, cz = 18.00, ySym = yRoof + 0.098, segs = 16;
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
    const r0 = 0.45, r1 = 0.56;
    G.addQuad('#786320',
      [cx + Math.cos(a0) * r0, ySym, cz + Math.sin(a0) * r0],
      [cx + Math.cos(a0) * r1, ySym, cz + Math.sin(a0) * r1],
      [cx + Math.cos(a1) * r1, ySym, cz + Math.sin(a1) * r1],
      [cx + Math.cos(a1) * r0, ySym, cz + Math.sin(a1) * r0],
    );
  }

  // Pranchas de madeira no chão na frente do barraco
  G.addRotBox('#5a442e', 13.15, 0.0, 20.05, 1.95, 0.05, 0.85, 0.08);
  G.addRotBox('#4d3926', 11.20, 0.0, 20.30, 1.65, 0.05, 0.65, -0.05);
}

// ---------- 3. MURETA / PLATAFORMA CURVA CENTRAL-SUL (REPOSICIONADA PARA LIBERAR r5!) ----------
function buildCurvedCentralWall() {
  // Enquadramento calibrado para r4, r5 e r6 (altura 0.94 m, escalável com 1 pulo!)
  const pts = [
    [2.25, 25.05], [5.10, 25.05], [5.60, 24.05], [5.80, 22.85], [5.65, 21.65],
    [5.05, 20.95], [4.35, 21.10], [3.75, 21.85], [3.20, 22.85], [2.65, 23.95],
  ];
  const h = 0.94;
  const cx = 4.40, cz = 23.20;
  for (let i = 0; i < pts.length; i++) {
    const p0 = pts[i], p1 = pts[(i + 1) % pts.length];
    const h0 = (i === 5 || i === 6) ? h + 0.05 : h;
    const h1 = ((i + 1) % pts.length === 5 || (i + 1) % pts.length === 6) ? h + 0.05 : h;
    G.addQuad(i % 2 === 0 ? '#8c7761' : '#806c57',
      [p0[0], 0.0, p0[1]], [p1[0], 0.0, p1[1]], [p1[0], h1, p1[1]], [p0[0], h0, p0[1]]);
    G.addTri('#9e8972', [cx, h, cz], [p0[0], h0, p0[1]], [p1[0], h1, p1[1]]);
  }
  // Borda de pedra/capeamento na curva oeste (r6 / v2_19!)
  for (let i = 6; i < pts.length; i++) {
    const p0 = pts[i], p1 = pts[(i + 1) % pts.length];
    G.addBeam('#b09a81', [p0[0], h + 0.02, p0[1]], [p1[0], h + 0.02, p1[1]], 0.26, 0.09);
  }
  // Escombros na base leste
  G.addRotBox('#7e6a56', 6.10, 0.0, 22.25, 0.85, 0.42, 1.25, 0.22);
  G.addRotBox('#705d4b', 6.30, 0.0, 23.30, 0.65, 0.30, 0.85, -0.18);
}

// ---------- 4. FACHADA SUL ALTA COM 3 GRANDES ARCOS ABERTOS PARA O CÉU ----------
function buildSouthFacadeArches() {
  // Janela em arco leste (x = 11.80)
  G.addArchRingZ('#9e8972', 25.10, 26.20, 11.80, 2.75, 0.95, 1.18, 18);
  G.addArchSpandrelZ('#8d7a65', 25.15, 26.15, 11.80, 2.75, 1.18, 1.35, 5.20, 5.25, 18);
  G.addBox('#6b553e', 10.75, 0.0, 25.35, 12.85, 1.35, 26.10);

  // Arco Sul #1 (escorado com madeira em H + painel bege-oliva, cx = 6.35)
  G.addArchRingZ('#a08b74', 25.10, 26.25, 6.35, 3.05, 1.15, 1.38, 22);
  G.addArchSpandrelZ('#8d7a65', 25.15, 26.20, 6.35, 3.05, 1.38, 1.65, 5.25, 5.20, 22);
  G.addBox('#3d2e1e', 5.18, 0.0, 25.06, 5.38, 3.25, 25.26);
  G.addBox('#3d2e1e', 7.32, 0.0, 25.06, 7.52, 3.25, 25.26);
  G.addBox('#3d2e1e', 5.18, 2.95, 25.04, 7.52, 3.15, 25.26);
  G.addBox('#3d2e1e', 5.18, 1.75, 25.10, 7.52, 1.92, 25.24);
  G.addBeam('#3d2e1e', [5.28, 3.05, 25.15], [6.35, 4.15, 25.15], 0.12, 0.12);
  G.addBeam('#3d2e1e', [7.42, 3.05, 25.15], [6.35, 4.15, 25.15], 0.12, 0.12);
  G.addBox('#989b88', 5.40, 0.0, 25.25, 7.30, 1.25, 25.55);

  // Arco Sul #2 (central no recorte do OUTLINE em z = 26.61, cx = 2.75)
  G.addArchRingZ('#a08b74', 26.50, 27.55, 2.75, 3.05, 1.15, 1.38, 22);
  G.addArchSpandrelZ('#8d7a65', 26.55, 27.50, 2.75, 3.05, 1.38, 1.45, 5.25, 5.30, 22);
  G.addBox('#83705c', 1.65, 0.0, 26.65, 3.85, 0.95, 27.45);
  // Palete / caixote escuro inclinado no chão à frente do Arco #1/#2 (bem visível em r5 / v2_16!)
  G.addRotBox('#4a3726', 3.45, 0.0, 23.65, 1.25, 0.92, 0.55, 0.32);
  G.addRotBox('#3d2d1e', 3.50, 0.18, 23.42, 1.18, 0.10, 0.08, 0.32);
  G.addRotBox('#3d2d1e', 3.50, 0.55, 23.42, 1.18, 0.10, 0.08, 0.32);
  G.addRotBox('#5a4532', 2.85, 0.0, 24.65, 0.95, 0.48, 0.75, -0.25);
  // Escombros baixos na base da fachada sul quebrando a linha reta com o chão
  G.addRotBox('#7b6754', 1.15, 0.0, 24.95, 1.10, 0.28, 0.65, 0.18);
  G.addRotBox('#86725e', 4.55, 0.0, 24.95, 0.95, 0.32, 0.60, -0.22);
  G.addRotBox('#766350', -2.65, 0.0, 25.35, 1.15, 0.30, 0.70, 0.15);

  // Arco Sul #3 (oeste, cx = -0.85, z = 25.95)
  G.addArchRingZ('#a08b74', 25.88, 26.95, -0.85, 3.05, 1.15, 1.38, 22);
  G.addArchSpandrelZ('#8d7a65', 25.92, 26.90, -0.85, 3.05, 1.38, 1.65, 5.15, 5.25, 22);
  G.addBox('#b8b2a4', -1.90, 0.0, 26.10, 0.20, 1.05, 26.40);

  // Trepadeiras orgânicas finas nos topos da fachada sul
  G.addVineCluster(9.1, 5.15, 25.12, 2.0, 1.25, -1, 10);
  G.addVineCluster(6.35, 5.20, 25.12, 2.1, 1.15, -1, 11);
  G.addVineCluster(2.75, 5.22, 26.50, 2.0, 1.20, -1, 12);
  G.addVineCluster(-0.85, 5.18, 25.88, 2.2, 1.35, -1, 13);
  G.addVineCluster(-3.4, 5.05, 25.85, 1.7, 1.40, -1, 14);

  // Palmeiras variadas e mais altas ao fundo fora do limite sul (sem fila simétrica!)
  G.addPalm(8.4, 31.5, 11.8, -0.9, 0.5, 1);
  G.addPalm(3.6, 33.8, 10.2, 0.7, 0.4, 2);
  G.addPalm(-2.2, 31.2, 12.4, -0.6, 0.8, 3);
  G.addPalm(13.2, 30.5, 9.6, 0.5, -0.3, 4);
}

// ---------- 5. CANTO OESTE (LONA AMARELA PENDURADA COM PREGAS) + PROPS ----------
function buildWestCornerAndProps() {
  // Lona amarela pendurada por 2 pontos com pregas verticais (mais estreita em cima, caindo embaixo, tom mostarda!)
  const yT = 2.30, yB = 0.75;
  const strips = [
    [-3.98, 17.30, -3.94, 17.65, -3.86, 17.18, -3.90, 17.62, '#b89526'],
    [-3.94, 17.65, -3.98, 18.05, -3.90, 17.62, -3.84, 18.08, '#9e7e1c'],
    [-3.98, 18.05, -3.94, 18.45, -3.84, 18.08, -3.91, 18.50, '#bfa02c'],
    [-3.94, 18.45, -3.97, 18.78, -3.91, 18.50, -3.87, 18.92, '#a88720'],
  ];
  for (const [xt0, zt0, xt1, zt1, xb0, zb0, xb1, zb1, col] of strips) {
    G.addQuad2Sided(col, [xt0, yT, zt0], [xt1, yT, zt1], [xb1, yB, zb1], [xb0, yB, zb0]);
  }
  G.addBox('#3e2e1d', -4.02, yT - 0.03, 17.22, -3.90, yT + 0.05, 18.86);

  // Placa "OBRAS DO TORREZÃO / CONSTRUTORA CHIQUEIRO" encostada no pilar sul da emenda leste
  G.addBox('#cfc9bc', 15.10, 0.82, 22.35, 15.18, 1.78, 24.45);
  // Letras voltadas para oeste (-X); da esquerda para a direita, +Z.
  {
    const fonte = {
    A: '01110 10001 10001 11111 10001 10001 10001',
    B: '11110 10001 10001 11110 10001 10001 11110',
    C: '01111 10000 10000 10000 10000 10000 01111',
    D: '11110 10001 10001 10001 10001 10001 11110',
    E: '11111 10000 10000 11110 10000 10000 11111',
    H: '10001 10001 10001 11111 10001 10001 10001',
    I: '111 010 010 010 010 010 111',
    N: '10001 11001 11001 10101 10011 10011 10001',
    O: '01110 10001 10001 10001 10001 10001 01110',
    Q: '01110 10001 10001 10001 10101 10010 01101',
    R: '11110 10001 10001 11110 10100 10010 10001',
    S: '01111 10000 10000 01110 00001 00001 11110',
    T: '11111 00100 00100 00100 00100 00100 00100',
    U: '10001 10001 10001 10001 10001 10001 01110',
    Z: '11111 00001 00010 00100 01000 10000 11111',
    };
    const linhas = [
      ['#32373c', 'OBRAS DO TORREZÃO', 1.385, 0.25],
      ['#545a60', 'CONSTRUTORA CHIQUEIRO', 1.01, 0.20],
    ];
    for (const [cor, texto, yBase, altura] of linhas) {
      const pixels = new Set();
      let col = 0;
      for (const ch of texto) {
        if (ch === ' ') { col += 3; continue; }
        const rows = fonte[ch === 'Ã' ? 'A' : ch].split(' ');
        rows.forEach((row, r) => [...row].forEach((v, c) => {
          if (v === '1') pixels.add((col + c) + ',' + (6 - r));
        }));
        if (ch === 'Ã') {
          [[1,9],[2,9],[4,9],[0,8],[3,8]].forEach(([c, r]) => pixels.add((col + c) + ',' + r));
        }
        col += rows[0].length + 1;
      }
      const total = col - 1;
      const passo = Math.min(1.94 / total, 0.03);
      const py = altura / 7;
      const z0 = 23.40 - total * passo / 2;
      const x = 15.08;
      let abertos = new Map();
      const fechar = (q) => {
        const za = z0 + q.c0 * passo, zb = z0 + q.c1 * passo;
        const ya = yBase + q.r0 * py, yb = yBase + q.r1 * py;
        G.addQuad(cor, [x, ya, za], [x, ya, zb], [x, yb, zb], [x, yb, za]);
      };
      for (let r = 0; r <= 10; r++) {
        const novos = new Map();
        for (let c = 0; c < total; c++) {
          if (!pixels.has(c + ',' + r)) continue;
          let e = c + 1;
          while (e < total && pixels.has(e + ',' + r)) e++;
          const k = c + ',' + e;
          const prev = abertos.get(k);
          if (prev) { prev.r1 = r + 1; novos.set(k, prev); abertos.delete(k); }
          else novos.set(k, { c0: c, c1: e, r0: r, r1: r + 1 });
          c = e - 1;
        }
        for (const q of abertos.values()) fechar(q);
        abertos = novos;
      }
    }
  }
  G.addBox('#433220', 15.10, 0.0, 22.55, 15.18, 0.82, 22.66);
  G.addBox('#433220', 15.10, 0.0, 24.15, 15.18, 0.82, 24.26);

  // Carrinho/gerador branco compacto encostado no Arco Sul #3 (x = -1.65..-0.55, z = 24.85..25.60)
  G.addBox('#d2cfc6', -1.65, 0.22, 24.85, -0.55, 0.72, 25.58);
  G.addBox('#c8c4ba', -1.55, 0.72, 25.00, -0.65, 1.02, 25.52);
  G.addBox('#3b3f44', -1.52, 0.30, 24.82, -0.68, 0.58, 24.86);
  G.addBox('#2a2d31', -1.52, 0.0, 24.82, -1.26, 0.32, 25.02);
  G.addBox('#2a2d31', -0.94, 0.0, 24.82, -0.68, 0.32, 25.02);

  // Cabos metálicos finos no alto
  G.addBeam('#3a3836', [10.8, 5.05, 16.55], [10.8, 5.05, 25.15], 0.045, 0.05);
  G.addBeam('#3a3836', [-2.7, 4.95, 16.60], [-2.7, 5.10, 25.90], 0.045, 0.05);

  // Poça de água barrenta na depressão oeste
  const cx = -0.5, cz = 22.1, segs = 20;
  const yMud = 0.015, yWater = 0.023, yGlint = 0.027;
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
    const w0 = 0.84 + 0.16 * Math.sin(a0 * 3 + 0.7) + 0.10 * Math.cos(a0 * 2);
    const w1 = 0.84 + 0.16 * Math.sin(a1 * 3 + 0.7) + 0.10 * Math.cos(a1 * 2);
    G.addTri('#6b543d', [cx, yMud, cz], [cx + Math.cos(a1) * 3.2 * w1, yMud, cz + Math.sin(a1) * 2.5 * w1], [cx + Math.cos(a0) * 3.2 * w0, yMud, cz + Math.sin(a0) * 2.5 * w0]);
    G.addTri('#5c4f3d', [cx, yWater, cz], [cx + Math.cos(a1) * 2.55 * w1, yWater, cz + Math.sin(a1) * 1.95 * w1], [cx + Math.cos(a0) * 2.55 * w0, yWater, cz + Math.sin(a0) * 1.95 * w0]);
    G.addTri('#786a56', [cx, yGlint, cz], [cx + Math.cos(a1) * 1.40 * w1, yGlint, cz + Math.sin(a1) * 1.05 * w1], [cx + Math.cos(a0) * 1.40 * w0, yGlint, cz + Math.sin(a0) * 1.05 * w0]);
  }
}

buildNorthFacadeArches();
buildYellowTarpShack();
buildCurvedCentralWall();
buildSouthFacadeArches();
buildWestCornerAndProps();

const buf = G.toGlb();
fs.writeFileSync(path.join(OUT_DIR, 'babylon-ruina.glb'), buf);
console.log('Wrote babylon-ruina.glb (R3):', (buf.length / 1024).toFixed(1), 'KB,', G.byColor.size, 'materials');
