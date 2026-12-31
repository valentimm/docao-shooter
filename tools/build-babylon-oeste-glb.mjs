// ============================================================
//  Gerador de malha GLB da ÁREA 06 — METADE OESTE (OPÇÕES A, B, C)
//  Mapa: Templo do Torrezão (id: babylon)
//  Saída: assets/maps/babylon/babylon-oeste-{a,b,c}.glb
//  Uso: node tools/build-babylon-oeste-glb.mjs [A|B|C|ALL]
//  Todas compartilham a base com simetria rotacional de 180° em torno de (0,0)
//  e a paleta de areia, arenito, tijolo desgastado e vegetação seca do mapa.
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
  addRotBox(hex, cx, y0, cz, sx, sy, sz, ry) {
    const c = Math.cos(ry), s = Math.sin(ry);
    const hx = sx * 0.5, hz = sz * 0.5;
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
  addCylY(hex, cx, y0, y1, cz, r0, r1 = r0, segs = 10) {
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      const b0 = [cx + c0 * r0, y0, cz + s0 * r0], b1 = [cx + c1 * r0, y0, cz + s1 * r0];
      const t0 = [cx + c0 * r1, y1, cz + s0 * r1], t1 = [cx + c1 * r1, y1, cz + s1 * r1];
      this.addQuad(hex, b0, b1, t1, t0);
      this.addTri(hex, [cx, y1, cz], t0, t1);
      this.addTri(hex, [cx, y0, cz], b1, b0);
    }
  }
  addCylX(hex, x0, x1, cy, cz, r, segs = 10) {
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      const p00 = [x0, cy + c0 * r, cz + s0 * r], p01 = [x0, cy + c1 * r, cz + s1 * r];
      const p10 = [x1, cy + c0 * r, cz + s0 * r], p11 = [x1, cy + c1 * r, cz + s1 * r];
      this.addQuad(hex, p00, p10, p11, p01);
      this.addTri(hex, [x0, cy, cz], p00, p01);
      this.addTri(hex, [x1, cy, cz], p11, p10);
    }
  }
  addTube(hex, pts, rads, segs = 8) {
    const rings = pts.map((p, k) => {
      const r = rads[k], ring = [];
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        ring.push([p[0] + Math.cos(a) * r, p[1], p[2] + Math.sin(a) * r]);
      }
      return ring;
    });
    for (let k = 0; k < rings.length - 1; k++) {
      const r0 = rings[k], r1 = rings[k + 1];
      for (let i = 0; i < segs; i++) {
        const j = (i + 1) % segs;
        this.addQuad(hex, r0[i], r1[i], r1[j], r0[j]);
      }
    }
  }

  toGlb(meshName) {
    const binChunks = [];
    let byteOffset = 0;
    const bufferViews = [], accessors = [], materials = [], primitives = [];
    const hexToRgb = (h) => {
      const n = parseInt(h.replace('#', ''), 16);
      const srgb = (c) => Math.pow(c / 255, 2.2);
      return [srgb((n >> 16) & 255), srgb((n >> 8) & 255), srgb(n & 255), 1];
    };
    const waterHexes = new Set([
      '#325e5c', '#274c4b', '#467470', '#5c8781', '#2c5150', '#234242', '#3f6865', '#829c94',
    ]);
    const ironHexes = new Set(['#343632', '#4a4d48', '#3c3e3a']);
    for (const [hex, data] of this.byColor.entries()) {
      if (!data.pos.length) continue;
      const posArr = new Float32Array(data.pos);
      const norArr = new Float32Array(data.nor);
      const count = posArr.length / 3;
      let minX = Infinity, minY = Infinity, minZ = Infinity;
      let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
      for (let i = 0; i < posArr.length; i += 3) {
        const x = posArr[i], y = posArr[i + 1], z = posArr[i + 2];
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
        if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
      }
      const posBuf = Buffer.from(posArr.buffer);
      const norBuf = Buffer.from(norArr.buffer);
      const posBv = bufferViews.length;
      bufferViews.push({ buffer: 0, byteOffset, byteLength: posBuf.length, target: 34962 });
      binChunks.push(posBuf); byteOffset += posBuf.length;
      const norBv = bufferViews.length;
      bufferViews.push({ buffer: 0, byteOffset, byteLength: norBuf.length, target: 34962 });
      binChunks.push(norBuf); byteOffset += norBuf.length;
      const posAcc = accessors.length;
      accessors.push({ bufferView: posBv, componentType: 5126, count, type: 'VEC3', min: [minX, minY, minZ], max: [maxX, maxY, maxZ] });
      const norAcc = accessors.length;
      accessors.push({ bufferView: norBv, componentType: 5126, count, type: 'VEC3' });
      const matIdx = materials.length;
      const isWater = waterHexes.has(hex);
      const isIron = ironHexes.has(hex);
      materials.push({
        name: 'm_' + hex.replace('#', ''),
        pbrMetallicRoughness: {
          baseColorFactor: hexToRgb(hex),
          // Água fosca/semi-fosca (0.45) pra combinar com o resto do mapa sem parecer plástico
          roughnessFactor: isWater ? 0.45 : isIron ? 0.58 : 0.88,
          metallicFactor: isIron ? 0.42 : 0.04,
        },
        doubleSided: true,
      });
      primitives.push({ attributes: { POSITION: posAcc, NORMAL: norAcc }, material: matIdx });
    }
    const binBuf = Buffer.concat(binChunks);
    const binPad = (4 - (binBuf.length % 4)) % 4;
    const paddedBin = binPad ? Buffer.concat([binBuf, Buffer.alloc(binPad)]) : binBuf;
    const gltf = {
      asset: { version: '2.0', generator: 'build-babylon-oeste-glb.mjs' },
      scene: 0,
      scenes: [{ nodes: [0] }],
      nodes: [{ mesh: 0, name: meshName }],
      meshes: [{ name: meshName, primitives }],
      materials, bufferViews, accessors,
      buffers: [{ byteLength: paddedBin.length }],
    };
    const jsonBuf = Buffer.from(JSON.stringify(gltf));
    const jsonPad = (4 - (jsonBuf.length % 4)) % 4;
    const paddedJson = jsonPad ? Buffer.concat([jsonBuf, Buffer.alloc(jsonPad, 0x20)]) : jsonBuf;
    const totalLen = 12 + 8 + paddedJson.length + 8 + paddedBin.length;
    const header = Buffer.alloc(12);
    header.writeUInt32LE(0x46546c67, 0);
    header.writeUInt32LE(2, 4);
    header.writeUInt32LE(totalLen, 8);
    const jh = Buffer.alloc(8);
    jh.writeUInt32LE(paddedJson.length, 0); jh.writeUInt32LE(0x4e4f534a, 4);
    const bh = Buffer.alloc(8);
    bh.writeUInt32LE(paddedBin.length, 0); bh.writeUInt32LE(0x004e4942, 4);
    return Buffer.concat([header, jh, paddedJson, bh, paddedBin]);
  }
}

// ============================================================
//  BASE COMUM (idêntica nas 3 opções — rotação 180° do leste)
// ============================================================
function buildCommonWest(G) {
  // 1. Encosta curva escalonada SO (rotação 180° de Pilares NE)
  const poly = [
    [-6.89,  25.15],
    [-18.27, 22.45],
    [-21.65, 20.15],
    [-24.45, 15.20],
    [-25.20, 11.85],
  ];
  for (let s = 0; s < poly.length - 1; s++) {
    const [x0, z0] = poly[s], [x1, z1] = poly[s + 1];
    const dx = x1 - x0, dz = z1 - z0, segLen = Math.hypot(dx, dz);
    const ry = Math.atan2(dz, dx);
    const nx = dz / segLen, nz = -dx / segLen;
    const mx0 = (x0 + x1) * 0.5, mz0 = (z0 + z1) * 0.5;
    G.addRotBox('#8b7a68', mx0 + nx * 0.45, 0.0, mz0 + nz * 0.45, segLen + 0.35, 1.35, 0.72, ry);
    G.addRotBox('#a59582', mx0 + nx * 0.45, 1.35, mz0 + nz * 0.45, segLen + 0.35, 0.14, 0.80, ry);
    const nSteps = Math.max(2, Math.ceil(segLen / 3.0));
    for (let k = 0; k < nSteps; k++) {
      const t0 = k / nSteps, t1 = (k + 1) / nSteps;
      const mx = x0 + dx * (t0 + t1) * 0.5, mz = z0 + dz * (t0 + t1) * 0.5;
      const w = (segLen / nSteps) + 0.55;
      G.addRotBox('#7b6046', mx + nx * 2.15, 0.0, mz + nz * 2.15, w, 2.25, 2.2, ry);
      G.addRotBox('#6c543d', mx + nx * 3.85, 0.0, mz + nz * 3.85, w, 3.45, 2.6, ry);
      G.addRotBox('#604a36', mx + nx * 5.80, 0.0, mz + nz * 5.80, w, 4.60, 3.0, ry);
      if ((s + k) % 2 === 0) {
        G.addRotBox('#4a5632', mx + nx * 2.8, 2.35, mz + nz * 2.8, 2.0, 1.0, 1.5, ry + 0.3);
        G.addRotBox('#3c4727', mx + nx * 4.2, 3.45, mz + nz * 4.2, 2.4, 1.2, 1.7, ry - 0.2);
      }
    }
  }
  for (const [rx, rz, rw, rh] of [
    [-11.4, 22.4, 0.34, 0.13], [-15.2, 21.6, 0.38, 0.15],
    [-18.8, 19.8, 0.36, 0.14], [-21.8, 15.8, 0.32, 0.13],
  ]) {
    G.addRotBox('#7b6d5c', rx, 0.08, rz, rw, rh, rw * 0.78, rx * 1.9);
  }

  // 2. Palmeiras (3 na encosta curva SO + 2 fora do limite NO)
  const addPalm = (x, z, h = 10.5, leanX = 0.4, leanZ = -0.3) => {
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
  };
  addPalm(-16.5, 26.5, 11.2,  0.6, -0.4);
  addPalm(-22.5, 23.5, 10.5,  0.4, -0.6);
  addPalm(-26.5, 18.5, 11.0,  0.5, -0.3);
  addPalm(-22.5, -25.5, 10.8, 0.5,  0.4);
  addPalm(-28.5, -24.8, 11.4, 0.4,  0.5);

  // 3. Cristas de tijolo em ruína (mesma silhueta quebrada do perímetro leste)
  const cols = ['#8a7460', '#796452', '#948573', '#6b5646'];
  let idx = 0;
  const crestZ = (x0, x1, baseY, zStart, zEnd, step = 0.85, maxH = 0.65) => {
    for (let z = zStart; z < zEnd - 0.25; z += step) {
      const h = 0.16 + ((idx * 37) % 10) / 10 * maxH;
      const w = Math.min(step - 0.08, zEnd - z);
      G.addBox(cols[idx % cols.length], x0, baseY, z, x1, baseY + h, z + w);
      idx++;
    }
  };
  const crestX = (z0, z1, baseY, xStart, xEnd, step = 0.85, maxH = 0.60) => {
    for (let x = xStart; x < xEnd - 0.25; x += step) {
      const h = 0.15 + ((idx * 29) % 10) / 10 * maxH;
      const w = Math.min(step - 0.08, xEnd - x);
      G.addBox(cols[idx % cols.length], x, baseY, z0, x + w, baseY + h, z1);
      idx++;
    }
  };
  crestX(10.85, 11.95, 2.10, -31.0, -24.4, 0.90, 0.70);
  crestZ(-31.05, -29.65, 3.00,  5.90, 10.70, 0.85, 0.65);
  crestZ(-32.50, -31.78, 2.30, -3.10,  2.70, 0.82, 0.55);
  crestZ(-32.50, -31.10, 2.80, -6.20, -3.20, 0.85, 0.55);
  crestZ(-31.05, -29.70, 3.10, -12.10, -6.30, 0.88, 0.65);
  crestZ(-16.65, -15.25, 2.75, -14.20, -10.20, 0.80, 0.32);
  crestX(-12.00, -10.65, 2.35, -19.00, -16.80, 0.75, 0.26);
  crestZ(-16.65, -15.25, 4.65, -19.40, -14.40, 0.90, 0.35);
  crestZ(-16.65, -15.25, 4.65, -25.05, -22.10, 0.90, 0.35);
  crestX(18.98, 21.02, 3.30, -12.55, -8.05, 0.85, 0.28);

  // Lona terracota discreta sobre a claraboia de R1
  G.addQuad('#a65b3b', [-29.85, 4.06, -18.30], [-27.45, 4.06, -18.30], [-27.45, 4.12, -16.50], [-29.85, 4.12, -16.50]);
  G.addQuad('#8f4c30', [-29.85, 4.12, -16.50], [-27.45, 4.12, -16.50], [-27.45, 4.06, -18.30], [-29.85, 4.06, -18.30]);

  // 4. Manchas sutis de chão (fora do pátio central, para não conflitar com as variantes)
  const patches = [
    [-16.2,  16.8, 2.6, 1.9, '#6c7046'],
    [-19.0,  17.6, 2.2, 1.6, '#77754c'],
    [-13.4,  15.2, 2.1, 1.6, '#6c7046'],
    [-17.4,  13.5, 2.2, 1.7, '#76734b'],
    [-20.5, -16.5, 2.6, 2.0, '#7c664c'],
  ];
  const segs = 12;
  for (const [cx, cz, rx, rz, col] of patches) {
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
      const w0 = 0.85 + 0.15 * Math.sin(a0 * 3 + cx);
      const w1 = 0.85 + 0.15 * Math.sin(a1 * 3 + cx);
      G.addTri(col,
        [cx, 0.015, cz],
        [cx + Math.cos(a1) * rx * w1, 0.015, cz + Math.sin(a1) * rz * w1],
        [cx + Math.cos(a0) * rx * w0, 0.015, cz + Math.sin(a0) * rz * w0]
      );
    }
  }
}

// ============================================================
//  OPÇÃO A — CANAL COM ÁGUA QUE COMBINA
//  Água verde-oliva/ardósia fosca (y = -0.72), musgo nas bordas,
//  2 pontes de pedra em arco baixo e comporta de madeira no norte.
// ============================================================
function buildOptionA(G) {
  const wY = -0.68; // 0,52 m de água rasa sobre leito em -1.20 m

  // Lâmina d'água principal (addBox fino garante normal +Y visível em qualquer renderer!)
  G.addBox('#325e5c', -25.10, wY - 0.04, -9.60, -21.50, wY, 9.60);
  // Faixa central mais funda / escura (dá profundidade imediata de canal!)
  G.addBox('#274c4b', -24.25, wY - 0.01, -9.45, -22.35, wY + 0.012, 9.45);
  // Ondulações sutis de correnteza (tiras finas longitudinais que fazem ler como água à primeira vista)
  const ripples = [
    [-24.55, -8.8, -4.5, 0.24, '#467470'],
    [-22.10, -7.2, -2.0, 0.22, '#467470'],
    [-23.45, -6.5, -2.2, 0.28, '#5c8781'],
    [-24.15,  1.8,  3.4, 0.22, '#467470'],
    [-22.60,  1.7,  3.5, 0.24, '#5c8781'],
    [-23.70,  5.8,  9.1, 0.26, '#467470'],
    [-22.25,  6.2,  8.9, 0.20, '#5c8781'],
    [-24.60,  5.9,  8.6, 0.20, '#467470'],
  ];
  for (const [rx, z0, z1, rw, col] of ripples) {
    G.addBox(col, rx - rw / 2, wY, z0, rx + rw / 2, wY + 0.022, z1);
  }
  // Pequena marola/espuma discreta na saída da comporta norte
  G.addBox('#829c94', -24.05, wY, -9.52, -22.55, wY + 0.026, -8.90);

  // Água entrando nos 2 primeiros degraus submersos das 4 escadas
  for (const [z0, z1] of [[-7.80, -6.00], [6.40, 8.20]]) {
    G.addBox('#325e5c', -21.52, wY - 0.04, z0 + 0.02, -20.85, wY, z1 - 0.02);
    G.addBox('#325e5c', -25.75, wY - 0.04, z0 + 0.02, -25.08, wY, z1 - 0.02);
  }

  // Faixa de musgo/lodo e pedra úmida nas margens internas do canal (y = -0.82..-0.48)
  const wallSegs = [[-9.58, -7.82], [-5.98, 6.38], [8.22, 9.58]];
  for (const [z0, z1] of wallSegs) {
    // Pedra molhada escura (y = -1.18..-0.52)
    G.addBox('#655849', -25.10, -1.18, z0, -25.04, -0.52, z1);
    G.addBox('#655849', -21.56, -1.18, z0, -21.50, -0.52, z1);
    // Tiras irregulares de musgo/lodo na linha d'água
    for (let z = z0; z < z1 - 0.4; z += 1.35) {
      const seg = Math.min(1.15, z1 - z);
      const col = (Math.floor(z * 2) % 2 === 0) ? '#4d5a39' : '#404c2f';
      G.addBox(col, -25.09, -0.78, z, -25.00, -0.46, z + seg);
      G.addBox(col, -21.60, -0.78, z + 0.15, -21.51, -0.48, Math.min(z1, z + seg + 0.1));
    }
  }
  // Musgo nos fechamentos N/S
  G.addBox('#4d5a39', -25.05, -0.78, -9.58, -21.55, -0.48, -9.48);
  G.addBox('#404c2f', -25.05, -0.78,  9.48, -21.55, -0.48,  9.58);

  // 2 Pontes de pedra em arco baixo (z = -1.60..+1.60 e z = +3.60..+5.60)
  // Aduelas formando arco abatido nas duas faces laterais (sem baixar o vão livre central de 2,05 m!)
  for (const [z0, z1] of [[-1.60, 1.60], [3.60, 5.60]]) {
    // Mísulas/pés do arco junto às margens (apenas 0.35 m de cada lado, deixando 2.90 m totalmente livres no meio!)
    G.addBox('#8d7c68', -25.10, -0.72, z0 + 0.04, -24.75, 0.90, z1 - 0.04);
    G.addBox('#8d7c68', -21.85, -0.72, z0 + 0.04, -21.50, 0.90, z1 - 0.04);
    // Aduelas laterais do arco abatido nas faces norte (z0) e sul (z1)
    const archPts = 7;
    for (let i = 0; i < archPts; i++) {
      const t0 = i / archPts, t1 = (i + 1) / archPts;
      const xA = -25.05 + t0 * 3.50, xB = -25.05 + t1 * 3.50;
      const xm = (xA + xB) * 0.5;
      const u = (xm - (-23.30)) / 1.75; // -1..1
      const archBot = 0.91 - 0.42 * u * u; // no centro 0.86 (acima do deck bottom 0.85!), nas pontas 0.44
      const col = i % 2 === 0 ? '#b7a282' : '#9b876d';
      G.addBox(col, xA, archBot, z0 - 0.05, xB, 1.04, z0 + 0.16);
      G.addBox(col, xA, archBot, z1 - 0.16, xB, 1.04, z1 + 0.05);
    }
    // Cornija/capeamento dos parapeitos + pilarzinhos curtos nas 4 pontas (topo 1.42 m -> tiro livre a 1.60!)
    G.addBox('#bfa988', -25.15, 1.36, z0 - 0.04, -21.45, 1.44, z0 + 0.24);
    G.addBox('#bfa988', -25.15, 1.36, z1 - 0.24, -21.45, 1.44, z1 + 0.04);
    for (const px of [-25.15, -21.70]) {
      G.addBox('#a89378', px, 0.90, z0 - 0.05, px + 0.26, 1.48, z0 + 0.25);
      G.addBox('#a89378', px, 0.90, z1 - 0.25, px + 0.26, 1.48, z1 + 0.05);
    }
  }

  // Comporta de madeira na cabeceira norte (z = -9.60)
  // Pilares laterais de pedra + travessa superior de madeira + pranchas verticais/horizontais
  G.addBox('#998670', -24.45, -1.20, -9.88, -24.05, 1.35, -9.42);
  G.addBox('#998670', -22.55, -1.20, -9.88, -22.15, 1.35, -9.42);
  G.addBox('#b5a082', -24.50,  1.35, -9.92, -24.00, 1.48, -9.38);
  G.addBox('#b5a082', -22.60,  1.35, -9.92, -22.10, 1.48, -9.38);
  // Viga de madeira no topo da comporta
  G.addBox('#654d35', -24.30,  1.05, -9.76, -22.30, 1.28, -9.52);
  // Pranchas da comporta de madeira
  for (let k = 0; k < 5; k++) {
    const py = -0.68 + k * 0.26;
    const col = k % 2 === 0 ? '#73583d' : '#5e4730';
    G.addBox(col, -24.05, py, -9.72, -22.55, py + 0.22, -9.58);
  }
  // Ferragens escuras da comporta (trilhos + haste central)
  G.addBox('#3c3e3a', -23.38, -0.50, -9.74, -23.22, 1.52, -9.56);
  G.addBox('#3c3e3a', -23.62,  1.42, -9.76, -22.98, 1.56, -9.54);
  // Filete d'água saindo por baixo da comporta
  G.addBox('#467470', -23.75, wY - 0.02, -9.60, -22.85, wY + 0.04, -9.10);

  // Grade de escoamento na cabeceira sul (z = +9.60)
  G.addBox('#8d7b66', -24.20, -1.20, 9.48, -22.40, 0.04, 9.72);
  for (let gx = -24.00; gx <= -22.60; gx += 0.28) {
    G.addBox('#343632', gx - 0.03, -1.15, 9.46, gx + 0.03, -0.15, 9.54);
  }
  G.addBox('#343632', -24.10, -0.45, 9.45, -22.50, -0.37, 9.55);
}

// ============================================================
//  OPÇÃO B — PÁTIO-CISTERNA REBAIXADO
//  Grande cisterna retangular rebaixada (8,0 × 11,2 m, y = -1.20)
//  com 4 escadarias simétricas, água escura rasa no fundo e
//  4 colunas antigas quebradas nos cantos.
// ============================================================
function buildOptionB(G) {
  const wY = -0.96; // 24 cm de água escura calma sobre o piso -1.20 m

  // Espelho d'água escuro no fundo da cisterna (x = -25.80..-17.80, z = -5.60..+5.60)
  G.addBox('#2c5150', -25.80, wY - 0.04, -5.60, -17.80, wY, 5.60);
  // Área interna mais funda/escura
  G.addBox('#234242', -24.90, wY - 0.01, -4.60, -18.70, wY + 0.012, 4.60);
  // Reflexos sutis concêntricos em volta da ilhota central
  G.addBox('#3f6865', -23.55, wY, -2.05, -20.05, wY + 0.020, -1.75);
  G.addBox('#3f6865', -23.55, wY,  1.75, -20.05, wY + 0.020,  2.05);
  G.addBox('#3f6865', -23.70, wY, -1.55, -23.40, wY + 0.020,  1.55);
  G.addBox('#3f6865', -20.20, wY, -1.55, -19.90, wY + 0.020,  1.55);
  // Água tocando o primeiro degrau das 4 escadarias
  G.addBox('#2c5150', -26.12, wY - 0.03, -1.38, -25.78, wY, 1.38);
  G.addBox('#2c5150', -17.82, wY - 0.03, -1.38, -17.48, wY, 1.38);
  G.addBox('#2c5150', -23.18, wY - 0.03, -5.92, -20.42, wY, -5.58);
  G.addBox('#2c5150', -23.18, wY - 0.03,  5.58, -20.42, wY,  5.92);

  // Faixa de umidade e musgo nas 4 paredes internas da cisterna (y = -1.18..-0.76)
  // Paredes Oeste e Leste (com abertura nas escadas z = -1.40..+1.40)
  for (const [z0, z1] of [[-5.58, -1.42], [1.42, 5.58]]) {
    G.addBox('#615446', -25.80, -1.18, z0, -25.73, -0.78, z1);
    G.addBox('#615446', -17.87, -1.18, z0, -17.80, -0.78, z1);
    G.addBox('#495637', -25.79, -1.04, z0 + 0.2, -25.70, -0.74, z1 - 0.2);
    G.addBox('#495637', -17.90, -1.04, z0 + 0.2, -17.81, -0.74, z1 - 0.2);
  }
  // Paredes Norte e Sul (com abertura nas escadas x = -23.20..-20.40)
  for (const [x0, x1] of [[-25.78, -23.22], [-20.38, -17.82]]) {
    G.addBox('#615446', x0, -1.18, -5.60, x1, -0.78, -5.53);
    G.addBox('#615446', x0, -1.18,  5.53, x1, -0.78,  5.60);
    G.addBox('#495637', x0 + 0.2, -1.04, -5.59, x1 - 0.2, -0.74, -5.50);
    G.addBox('#495637', x0 + 0.2, -1.04,  5.50, x1 - 0.2, -0.74,  5.59);
  }
  // Musgo na base da ilhota central
  G.addBox('#495637', -23.04, -1.05, -1.54, -20.56, -0.86, 1.54);

  // 4 Colunas antigas quebradas nos 4 cantos da borda da cisterna
  const corners = [
    [-26.25, -6.05, 2.25, true],
    [-17.35, -6.05, 2.80, false],
    [-26.25,  6.05, 1.95, false],
    [-17.35,  6.05, 2.50, true],
  ];
  for (const [cx, cz, h, hasDrum] of corners) {
    // Base quadrada de arenito
    G.addBox('#9c8971', cx - 0.52, 0.00, cz - 0.52, cx + 0.52, 0.34, cz + 0.52);
    G.addBox('#b5a082', cx - 0.44, 0.34, cz - 0.44, cx + 0.44, 0.52, cz + 0.44);
    // Tambores empilhados com leve desgaste
    const nDrums = Math.max(2, Math.floor((h - 0.52) / 0.55));
    let cy = 0.52;
    for (let d = 0; d < nDrums; d++) {
      const dh = d === nDrums - 1 ? Math.max(0.30, h - cy) : 0.54;
      const col = d % 2 === 0 ? '#a9957a' : '#96836b';
      const r = 0.36 - d * 0.012;
      G.addCylY(col, cx, cy, cy + dh, cz, r, r * 0.96, 10);
      cy += dh;
    }
    // Topo quebrado irregular (meia-lua / lasca)
    G.addBox('#8d7a64', cx - 0.24, cy - 0.06, cz - 0.16, cx + 0.18, cy + 0.16, cz + 0.18);
    // Tambor caído na areia ao lado (fora das escadas e rotas!)
    if (hasDrum) {
      const ox = cx < -21 ? cx - 0.95 : cx + 0.95;
      const oz = cz < 0 ? cz - 0.55 : cz + 0.55;
      G.addCylX('#9d8a72', ox - 0.35, ox + 0.35, 0.30, oz, 0.30, 10);
    }
  }

  // Pequenos capitéis/pilaretes nas laterais das 4 escadarias (altura 0.65 m -> tiro livre)
  const stairCaps = [
    [-27.60, -1.55], [-27.60, 1.55],
    [-16.00, -1.55], [-16.00, 1.55],
    [-23.35, -7.40], [-20.25, -7.40],
    [-23.35,  7.40], [-20.25,  7.40],
  ];
  for (const [px, pz] of stairCaps) {
    G.addBox('#a89479', px - 0.18, 0.00, pz - 0.18, px + 0.18, 0.62, pz + 0.18);
    G.addBox('#bfa98a', px - 0.22, 0.62, pz - 0.22, px + 0.22, 0.72, pz + 0.22);
  }
}

// ============================================================
//  OPÇÃO C — JARDIM EM TERRAÇOS COM AQUEDUTO
//  3 níveis escalonados (+0.90 / 0.00 / -0.90 m), aqueduto baixo
//  de pedra em 3 arcos cruzando N-S (vão livre >= 2.70 m, topo
//  não andável), canalete estreito com água em cascata e canteiros
//  de areia com arbustos secos.
// ============================================================
function buildOptionC(G) {
  // 1. AQUEDUTO DE PEDRA EM 3 ARCOS (x = -22.90..-21.50, z = -9.60..+9.60)
  const spans = [
    [-8.65, -3.55],
    [-2.45,  2.45],
    [ 3.55,  8.65],
  ];
  for (const [z0, z1] of spans) {
    const segs = 9;
    const mid = (z0 + z1) * 0.5;
    const half = (z1 - z0) * 0.5;
    for (let i = 0; i < segs; i++) {
      const a0 = z0 + (i / segs) * (z1 - z0);
      const a1 = z0 + ((i + 1) / segs) * (z1 - z0);
      const zm = (a0 + a1) * 0.5;
      const u = (zm - mid) / half;
      const bot = 3.62 - 0.65 * u * u;
      const col = i % 2 === 0 ? '#b7a282' : '#948169';
      G.addBox(col, -22.96, bot, a0, -22.74, 3.74, a1);
      G.addBox(col, -21.66, bot, a0, -21.44, 3.74, a1);
    }
  }
  // Cornija superior do aqueduto + calha no topo
  G.addBox('#bfa988', -23.02, 4.12, -9.65, -21.38, 4.24, 9.65);
  G.addBox('#9e8a71', -22.94, 4.24, -9.60, -22.62, 4.44, 9.60);
  G.addBox('#9e8a71', -21.78, 4.24, -9.60, -21.46, 4.44, 9.60);
  // Filete de água correndo na calha no topo do aqueduto
  G.addBox('#325e5c', -22.62, 4.30, -9.55, -21.78, 4.36, 9.55);
  // Capitéis nos 4 pilares do aqueduto
  for (const pz of [-9.15, -3.00, 3.00, 9.15]) {
    G.addBox('#b5a082', -23.02, 3.45, pz - 0.62, -21.38, 3.62, pz + 0.62);
  }

  // 2. CANALETE ESTREITO DE ÁGUA DESCENDO OS 3 TERRAÇOS EM CASCATA (x = -19.55..-18.85)
  // Terraço Superior (+0.90): z = -8.10..-3.00
  G.addBox('#a89378', -19.65, 0.90, -8.15, -19.50, 1.04, -3.00);
  G.addBox('#a89378', -18.90, 0.90, -8.15, -18.75, 1.04, -3.00);
  G.addBox('#325e5c', -19.50, 0.91, -8.10, -18.90, 0.98, -2.96);
  // Queda d'água vertical Superior -> Central (z = -3.00) + mini-bacia
  G.addBox('#467470', -19.46, 0.04, -3.00, -18.94, 0.98, -2.86);
  G.addBox('#829c94', -19.52, 0.02, -2.95, -18.88, 0.07, -2.45);
  // Terraço Central (0.00): z = -2.90..+3.00
  G.addBox('#a89378', -19.65, 0.00, -2.90, -19.50, 0.10, 3.00);
  G.addBox('#a89378', -18.90, 0.00, -2.90, -18.75, 0.10, 3.00);
  G.addBox('#325e5c', -19.50, 0.01, -2.90, -18.90, 0.06, 3.02);
  // Queda d'água vertical Central -> Inferior (z = +3.00) + mini-bacia
  G.addBox('#467470', -19.46, -0.84, 3.00, -18.94, 0.06, 3.14);
  G.addBox('#829c94', -19.52, -0.86, 3.05, -18.88, -0.81, 3.55);
  // Terraço Inferior (-0.90): z = +3.10..+8.05 + tanquinho final
  G.addBox('#a89378', -19.65, -0.90, 3.10, -19.50, -0.76, 8.10);
  G.addBox('#a89378', -18.90, -0.90, 3.10, -18.75, -0.76, 8.10);
  G.addBox('#325e5c', -19.50, -0.89, 3.10, -18.90, -0.82, 8.05);
  // Tanquinho raso de retenção no fim do canalete (z = 6.70..8.05)
  G.addBox('#274c4b', -20.05, -0.89, 6.70, -18.35, -0.815, 8.05);
  G.addBox('#467470', -19.65, -0.815, 6.95, -18.75, -0.805, 7.80);

  // 3. CANTEIROS DE AREIA E ARBUSTOS SECOS
  const addDryBush = (cx, by, cz, scale = 1.0) => {
    const s = scale;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + cx;
      const dx = Math.cos(a) * 0.24 * s, dz = Math.sin(a) * 0.24 * s;
      const col = i % 3 === 0 ? '#556138' : i % 3 === 1 ? '#696e43' : '#45502e';
      G.addRotBox(col, cx + dx, by, cz + dz, 0.36 * s, (0.28 + (i % 2) * 0.14) * s, 0.22 * s, a + 0.5);
    }
    G.addRotBox('#63683f', cx, by + 0.16 * s, cz, 0.32 * s, 0.26 * s, 0.30 * s, cz * 1.4);
  };
  const planters = [
    [-26.10, 0.90, -7.60, -23.60, -6.20, 0.95],
    [-20.60, 0.90, -7.60, -18.00, -6.50, 0.85],
    [-26.30, 0.00, -2.55, -24.20, -1.65, 0.85],
    [-26.30, 0.00,  1.65, -24.20,  2.55, 0.85],
    [-26.10, -0.90, 5.80, -23.60, 7.40, 0.95],
    [-20.90, -0.90, 4.90, -19.80, 6.20, 0.80],
  ];
  for (const [x0, by, z0, x1, z1, sc] of planters) {
    G.addBox('#9e8a71', x0, by, z0, x1, by + 0.34, z1);
    G.addBox('#c4ab86', x0 + 0.12, by + 0.28, z0 + 0.12, x1 - 0.12, by + 0.36, z1 - 0.12);
    const cx = (x0 + x1) * 0.5, cz = (z0 + z1) * 0.5;
    addDryBush(cx - 0.42, by + 0.35, cz, sc * 0.85);
    addDryBush(cx + 0.42, by + 0.35, cz + 0.08, sc * 0.80);
  }
}

// ============================================================
//  EXECUÇÃO
// ============================================================
const arg = (process.argv[2] || 'ALL').toUpperCase();
const targets = arg === 'ALL' ? ['A', 'B', 'C'] : [arg];

for (const v of targets) {
  if (!['A', 'B', 'C'].includes(v)) {
    console.error('Variante inválida:', v);
    process.exit(1);
  }
  const G = new GlbBuilder();
  buildCommonWest(G);
  if (v === 'A') buildOptionA(G);
  if (v === 'B') buildOptionB(G);
  if (v === 'C') buildOptionC(G);
  const glb = G.toGlb('babylon_oeste_' + v.toLowerCase());
  const outPath = path.join(OUT_DIR, 'babylon-oeste-' + v.toLowerCase() + '.glb');
  fs.writeFileSync(outPath, glb);
  console.log('Wrote', outPath, 'bytes:', glb.length);
}
