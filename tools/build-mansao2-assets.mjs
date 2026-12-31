#!/usr/bin/env node
// Generates lightweight GLB 2.0 assets for Mansão do Bacon 2 (id: mansao2)
// Zero external dependencies; compatible with Three.js GLTFLoader & block-models.js (Safari-safe).
import fs from 'fs';
import path from 'path';

const OUT_DIR = path.resolve(process.argv[2] || '/tmp/mansao2/assets/maps/mansao2');
fs.mkdirSync(OUT_DIR, { recursive: true });

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const n = parseInt(h, 16);
  // GLTF PBR baseColorFactor is linear RGB; convert sRGB -> linear
  const srgb = [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  return srgb.map(c => c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
}

class MeshBuilder {
  constructor() {
    this.parts = new Map(); // matName -> { color, pos: [], norm: [] }
  }
  part(name, hex, alpha = 1) {
    if (!this.parts.has(name)) this.parts.set(name, { color: hex, alpha, pos: [], norm: [] });
    return this.parts.get(name);
  }
  addTriA(mat, hex, alpha, a, b, c) {
    const p = this.part(mat, hex, alpha);
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len; ny /= len; nz /= len;
    p.pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    p.norm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
  }
  // Smooth vertex-normal grid (rows x cols of [x, y, z]) — winding (r,c)->(r+1,c)->(r+1,c+1) gives +Y normal!
  addSmoothGrid(mat, hex, grid, alpha = 1) {
    const p = this.part(mat, hex, alpha);
    const R = grid.length, C = grid[0].length;
    const vn = Array.from({ length: R }, () => Array.from({ length: C }, () => [0, 0, 0]));
    const accum = (r0, c0, r1, c1, r2, c2) => {
      const a = grid[r0][c0], b = grid[r1][c1], c = grid[r2][c2];
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      for (const [r, col] of [[r0, c0], [r1, c1], [r2, c2]]) {
        vn[r][col][0] += nx; vn[r][col][1] += ny; vn[r][col][2] += nz;
      }
    };
    for (let r = 0; r < R - 1; r++) {
      for (let c = 0; c < C - 1; c++) {
        accum(r, c, r + 1, c, r + 1, c + 1);
        accum(r, c, r + 1, c + 1, r, c + 1);
      }
    }
    for (let r = 0; r < R; r++) {
      for (let c = 0; c < C; c++) {
        const n = vn[r][c];
        const L = Math.hypot(n[0], n[1], n[2]) || 1;
        n[0] /= L; n[1] /= L; n[2] /= L;
      }
    }
    const pushV = (r, c) => {
      const v = grid[r][c], n = vn[r][c];
      p.pos.push(v[0], v[1], v[2]);
      p.norm.push(n[0], n[1], n[2]);
    };
    for (let r = 0; r < R - 1; r++) {
      for (let c = 0; c < C - 1; c++) {
        pushV(r, c); pushV(r + 1, c); pushV(r + 1, c + 1);
        pushV(r, c); pushV(r + 1, c + 1); pushV(r, c + 1);
      }
    }
  }
  addTri(mat, hex, a, b, c) {
    const p = this.part(mat, hex);
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const L = Math.hypot(nx, ny, nz) || 1;
    nx /= L; ny /= L; nz /= L;
    p.pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    p.norm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
  }
  addQuad(mat, hex, a, b, c, d) {
    this.addTri(mat, hex, a, b, c);
    this.addTri(mat, hex, a, c, d);
  }
  // Box centered at (cx, cy, cz) with size (sx, sy, sz) and optional Y rotation
  addBox(mat, hex, cx, cy, cz, sx, sy, sz, ry = 0, rx = 0, rz = 0) {
    const hx = sx / 2, hy = sy / 2, hz = sz / 2;
    const verts = [
      [-hx, -hy, -hz], [ hx, -hy, -hz], [ hx,  hy, -hz], [-hx,  hy, -hz],
      [-hx, -hy,  hz], [ hx, -hy,  hz], [ hx,  hy,  hz], [-hx,  hy,  hz],
    ].map(([x, y, z]) => {
      // rz, rx, ry
      if (rz) { const c = Math.cos(rz), s = Math.sin(rz); [x, y] = [x * c - y * s, x * s + y * c]; }
      if (rx) { const c = Math.cos(rx), s = Math.sin(rx); [y, z] = [y * c - z * s, y * s + z * c]; }
      if (ry) { const c = Math.cos(ry), s = Math.sin(ry); [x, z] = [x * c + z * s, -x * s + z * c]; }
      return [cx + x, cy + y, cz + z];
    });
    // 6 faces CCW outward
    this.addQuad(mat, hex, verts[4], verts[5], verts[6], verts[7]); // +Z
    this.addQuad(mat, hex, verts[1], verts[0], verts[3], verts[2]); // -Z
    this.addQuad(mat, hex, verts[5], verts[1], verts[2], verts[6]); // +X
    this.addQuad(mat, hex, verts[0], verts[4], verts[7], verts[3]); // -X
    this.addQuad(mat, hex, verts[7], verts[6], verts[2], verts[3]); // +Y
    this.addQuad(mat, hex, verts[0], verts[1], verts[5], verts[4]); // -Y
  }
  // Extrude 2D profile in XY plane along Z from z0 to z1 (profile = [[x,y], ...] CCW)
  addProfileZ(mat, hex, pts, z0, z1, taperTop = 0) {
    const n = pts.length;
    const maxY = Math.max(...pts.map(p => p[1]));
    const minY = Math.min(...pts.map(p => p[1]));
    const spanY = Math.max(0.01, maxY - minY);
    const front = pts.map(([x, y]) => {
      const f = taperTop * ((y - minY) / spanY);
      return [x, y, z1 - f];
    });
    const back = pts.map(([x, y]) => {
      const f = taperTop * ((y - minY) / spanY);
      return [x, y, z0 + f];
    });
    // Side walls
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      this.addQuad(mat, hex, front[i], back[i], back[j], front[j]);
    }
    // Fan caps (assume convex/star-shaped around centroid)
    const cx = pts.reduce((s, p) => s + p[0], 0) / n;
    const cy = pts.reduce((s, p) => s + p[1], 0) / n;
    const fMid = [cx, cy, z1 - taperTop * ((cy - minY) / spanY)];
    const bMid = [cx, cy, z0 + taperTop * ((cy - minY) / spanY)];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      this.addTri(mat, hex, fMid, front[i], front[j]);
      this.addTri(mat, hex, bMid, back[j], back[i]);
    }
  }
  // Cylinder along axis ('y' or 'z')
  addCyl(mat, hex, cx, cy, cz, rTop, rBot, h, segs = 16, axis = 'y') {
    const half = h / 2;
    const ring = (r, off) => {
      const out = [];
      for (let i = 0; i < segs; i++) {
        const a = (i * 2 * Math.PI) / segs;
        const ca = Math.cos(a) * r, sa = Math.sin(a) * r;
        if (axis === 'y') out.push([cx + ca, cy + off, cz + sa]);
        else if (axis === 'z') out.push([cx + ca, cy + sa, cz + off]);
        else out.push([cx + off, cy + ca, cz + sa]);
      }
      return out;
    };
    const top = ring(rTop, half);
    const bot = ring(rBot, -half);
    const cTop = axis === 'y' ? [cx, cy + half, cz] : axis === 'z' ? [cx, cy, cz + half] : [cx + half, cy, cz];
    const cBot = axis === 'y' ? [cx, cy - half, cz] : axis === 'z' ? [cx, cy, cz - half] : [cx - half, cy, cz];
    for (let i = 0; i < segs; i++) {
      const j = (i + 1) % segs;
      if (axis === 'y') {
        this.addQuad(mat, hex, bot[j], bot[i], top[i], top[j]);
        if (rTop > 0.001) this.addTri(mat, hex, cTop, top[j], top[i]);
        if (rBot > 0.001) this.addTri(mat, hex, cBot, bot[i], bot[j]);
      } else {
        this.addQuad(mat, hex, bot[i], bot[j], top[j], top[i]);
        if (rTop > 0.001) this.addTri(mat, hex, cTop, top[i], top[j]);
        if (rBot > 0.001) this.addTri(mat, hex, cBot, bot[j], bot[i]);
      }
    }
  }
  // Low-poly organic sphere / ellipsoid (for bougainvillea foliage lobes!)
  addEllipsoid(mat, hex, cx, cy, cz, rx, ry, rz, uSegs = 7, vSegs = 5, jitter = 0, seed = 1) {
    let s = seed >>> 0;
    const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return (s / 4294967296) * 2 - 1; };
    const grid = [];
    for (let iv = 0; iv <= vSegs; iv++) {
      const phi = (iv / vSegs) * Math.PI;
      const sp = Math.sin(phi), cp = Math.cos(phi);
      const row = [];
      for (let iu = 0; iu < uSegs; iu++) {
        const th = (iu / uSegs) * Math.PI * 2;
        const j = (iv === 0 || iv === vSegs) ? 0 : rnd() * jitter;
        const f = 1 + j;
        row.push([cx + rx * f * sp * Math.cos(th), cy + ry * f * cp, cz + rz * f * sp * Math.sin(th)]);
      }
      grid.push(row);
    }
    for (let iv = 0; iv < vSegs; iv++) {
      for (let iu = 0; iu < uSegs; iu++) {
        const iu2 = (iu + 1) % uSegs;
        const a = grid[iv][iu], b = grid[iv][iu2], c = grid[iv + 1][iu2], d = grid[iv + 1][iu];
        if (iv > 0) this.addTri(mat, hex, a, b, d);
        if (iv < vSegs - 1) this.addTri(mat, hex, b, c, d);
      }
    }
  }

  toGLB() {
    const binChunks = [];
    let byteOffset = 0;
    const bufferViews = [];
    const accessors = [];
    const materials = [];
    const meshes = [];
    const nodes = [];

    const pushFloatBuf = (arr, target) => {
      const f32 = new Float32Array(arr);
      const buf = Buffer.from(f32.buffer);
      const pad = (4 - (buf.length % 4)) % 4;
      const viewIdx = bufferViews.length;
      bufferViews.push({ buffer: 0, byteOffset, byteLength: buf.length, target });
      binChunks.push(buf);
      if (pad) binChunks.push(Buffer.alloc(pad));
      byteOffset += buf.length + pad;
      const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
      for (let i = 0; i < arr.length; i += 3) {
        for (let k = 0; k < 3; k++) {
          if (arr[i + k] < min[k]) min[k] = arr[i + k];
          if (arr[i + k] > max[k]) max[k] = arr[i + k];
        }
      }
      const accIdx = accessors.length;
      accessors.push({ bufferView: viewIdx, componentType: 5126, count: arr.length / 3, type: 'VEC3', min, max });
      return accIdx;
    };

    let idx = 0;
    for (const [name, p] of this.parts.entries()) {
      if (!p.pos.length) continue;
      const posAcc = pushFloatBuf(p.pos, 34962);
      const normAcc = pushFloatBuf(p.norm, 34962);
      const [r, g, b] = hexToRgb(p.color);
      const matIdx = materials.length;
      const aVal = (p.alpha !== undefined && p.alpha < 0.999) ? p.alpha : 1;
      const matDef = { name, pbrMetallicRoughness: { baseColorFactor: [r, g, b, aVal], metallicFactor: 0.05, roughnessFactor: 0.8 } };
      if (aVal < 0.999) { matDef.alphaMode = 'BLEND'; matDef.doubleSided = true; }
      materials.push(matDef);
      const meshIdx = meshes.length;
      meshes.push({ name, primitives: [{ attributes: { POSITION: posAcc, NORMAL: normAcc }, material: matIdx }] });
      nodes.push({ name, mesh: meshIdx });
      idx++;
    }

    const gltf = {
      asset: { version: '2.0', generator: 'build-raid-assets.mjs' },
      scene: 0,
      scenes: [{ nodes: nodes.map((_, i) => i) }],
      nodes,
      meshes,
      materials,
      accessors,
      bufferViews,
      buffers: [{ byteLength: byteOffset }],
    };

    const jsonStr = JSON.stringify(gltf);
    const jsonBuf = Buffer.from(jsonStr, 'utf8');
    const jsonPad = (4 - (jsonBuf.length % 4)) % 4;
    const jsonChunk = Buffer.concat([jsonBuf, Buffer.alloc(jsonPad, 0x20)]);
    const binBuf = Buffer.concat(binChunks);
    const totalLen = 12 + 8 + jsonChunk.length + 8 + binBuf.length;

    const header = Buffer.alloc(12);
    header.writeUInt32LE(0x46546C67, 0); // 'glTF'
    header.writeUInt32LE(2, 4);
    header.writeUInt32LE(totalLen, 8);

    const h1 = Buffer.alloc(8);
    h1.writeUInt32LE(jsonChunk.length, 0);
    h1.writeUInt32LE(0x4E4F534A, 4); // 'JSON'

    const h2 = Buffer.alloc(8);
    h2.writeUInt32LE(binBuf.length, 0);
    h2.writeUInt32LE(0x004E4942, 4); // 'BIN'

    return Buffer.concat([header, h1, jsonChunk, h2, binBuf]);
  }
}

function save(name, mb) {
  const out = path.join(OUT_DIR, name);
  const glb = mb.toGLB();
  fs.writeFileSync(out, glb);
  console.log(`Wrote ${name} (${(glb.length / 1024).toFixed(1)} KB)`);
}

// ============================================================================
// 1) SLEEK SPORTS CAR (L=4.68, W=2.00, H=1.24, +X=front) — Corvette/Miura silhouette
// ============================================================================
function buildSportCar(withSpoiler) {
  const m = new MeshBuilder();
  // Lower chassis / rocker skirt
  m.addBox('trim', '#22262b', 0.0, 0.24, 0, 4.42, 0.20, 1.88);
  // Sculpted side-profile body (sloping nose, sculpted rear haunch, smooth hood)
  const bodyProf = [
    [-2.30, 0.34], // rear bumper bottom
    [-2.34, 0.74], // rear deck corner
    [-1.78, 0.84], // rear fender crest
    [-1.08, 0.82], // beltline behind cabin
    [ 0.65, 0.78], // cowl base of windshield
    [ 1.75, 0.68], // sloping hood front
    [ 2.28, 0.54], // nose tip
    [ 2.34, 0.34], // front splitter
  ];
  m.addProfileZ('body', '#e0b21e', bodyProf, -0.97, 0.97, 0.08);
  // Tapered fastback greenhouse (glass)
  const glassProf = [
    [-1.42, 0.81],
    [-0.78, 1.21],
    [ 0.12, 1.22],
    [ 0.86, 0.79],
  ];
  m.addProfileZ('glass', '#18222c', glassProf, -0.78, 0.78, 0.16);
  // Roof panel cap (body-colored, flush over greenhouse)
  const roofProf = [
    [-0.86, 1.18],
    [-0.76, 1.24],
    [ 0.10, 1.24],
    [ 0.20, 1.19],
  ];
  m.addProfileZ('body', '#e0b21e', roofProf, -0.63, 0.63, 0.03);
  // Side mirrors
  for (const sz of [-0.88, 0.88]) {
    m.addBox('body', '#e0b21e', 0.52, 0.86, sz, 0.16, 0.10, 0.18);
  }
  // Front intake grille & rear diffuser
  m.addBox('trim', '#1d2126', 2.32, 0.43, 0, 0.08, 0.16, 1.05);
  m.addBox('trim', '#1d2126', -2.32, 0.40, 0, 0.08, 0.18, 1.38);
  // Headlights & taillights
  for (const sz of [-0.66, 0.66]) {
    m.addBox('headlight', '#fff7d6', 2.24, 0.58, sz, 0.18, 0.11, 0.36, 0, 0, -0.22);
    m.addBox('taillight', '#c92a2a', -2.31, 0.68, sz, 0.08, 0.12, 0.42);
  }
  if (withSpoiler) {
    m.addBox('body', '#e0b21e', -2.24, 0.90, 0, 0.26, 0.05, 1.76, 0, 0, 0.08);
    for (const sz of [-0.56, 0.56]) {
      m.addBox('trim', '#22262b', -2.22, 0.82, sz, 0.12, 0.14, 0.07);
    }
  }
  // 4 round cylinder wheels (tires + alloy rims + center hub)
  for (const wx of [-1.42, 1.42]) {
    for (const wz of [-0.88, 0.88]) {
      m.addCyl('tire', '#1a1d21', wx, 0.34, wz, 0.34, 0.34, 0.28, 16, 'z');
      m.addCyl('rim', '#cfd5dc', wx, 0.34, wz + (wz > 0 ? 0.02 : -0.02), 0.21, 0.21, 0.26, 12, 'z');
      m.addCyl('trim', '#343a42', wx, 0.34, wz + (wz > 0 ? 0.03 : -0.03), 0.08, 0.08, 0.26, 8, 'z');
    }
  }
  return m;
}
save('raid-sportcar.glb', buildSportCar(false));
save('raid-sportcar-wing.glb', buildSportCar(true));

// ============================================================================
// 2) CARGO VAN (L=4.75, W=2.04, H=2.12, +X=front) — Garage black van & South Road white van
// ============================================================================
function buildVan() {
  const m = new MeshBuilder();
  m.addBox('trim', '#20242a', 0, 0.30, 0, 4.55, 0.22, 1.94);
  const vanProf = [
    [-2.35, 0.36],
    [-2.35, 2.04],
    [-2.18, 2.12],
    [ 0.95, 2.12],
    [ 1.35, 2.02],
    [ 1.92, 1.24],
    [ 2.34, 1.02],
    [ 2.38, 0.38],
  ];
  m.addProfileZ('body', '#2b3038', vanProf, -0.99, 0.99, 0.07);
  // Windshield & side cab windows
  const wsProf = [[1.26, 1.96], [1.88, 1.26], [1.94, 1.28], [1.34, 1.98]];
  m.addProfileZ('glass', '#18222c', wsProf, -0.84, 0.84, 0.0);
  m.addBox('glass', '#18222c', 1.30, 1.56, 0, 0.78, 0.54, 1.94);
  // Front grille, bumper, lights
  m.addBox('trim', '#181c20', 2.36, 0.76, 0, 0.08, 0.28, 1.15);
  m.addBox('trim', '#181c20', 2.38, 0.44, 0, 0.12, 0.20, 1.96);
  for (const sz of [-0.72, 0.72]) {
    m.addBox('headlight', '#fff7d6', 2.34, 0.82, sz, 0.09, 0.18, 0.34);
    m.addBox('taillight', '#b82525', -2.35, 0.98, sz, 0.08, 0.36, 0.20);
  }
  for (const wx of [-1.46, 1.48]) {
    for (const wz of [-0.90, 0.90]) {
      m.addCyl('tire', '#1a1d21', wx, 0.38, wz, 0.38, 0.38, 0.28, 16, 'z');
      m.addCyl('rim', '#b8c0c8', wx, 0.38, wz + (wz > 0 ? 0.02 : -0.02), 0.22, 0.22, 0.26, 12, 'z');
    }
  }
  return m;
}
save('raid-van.glb', buildVan());

// ============================================================================
// 3) ORGANIC BOUGAINVILLEA CASCADE (w≈2.4m along X, drops y=0..-2.1m, +Z face)
//    Rendered with edges: false -> lush organic draping mass, ZERO grid lines!
// ============================================================================
function buildBougainvillea() {
  const m = new MeshBuilder();
  let s = 4219;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  // 28 irregular foliage lobes draping downward
  for (let i = 0; i < 28; i++) {
    const t = i / 27;
    const x = (t - 0.5) * 2.4 + (rnd() - 0.5) * 0.28;
    const arch = 0.35 + 0.65 * Math.sin(t * Math.PI);
    const y = -rnd() * 1.95 * arch - 0.08;
    const z = 0.10 + rnd() * 0.24;
    const rx = 0.22 + rnd() * 0.22;
    const ry = 0.24 + rnd() * 0.28;
    const rz = 0.14 + rnd() * 0.14;
    const col = i % 3 === 0 ? '#1f3b1e' : i % 3 === 1 ? '#2a4d27' : '#355c30';
    m.addEllipsoid('leaf' + (i % 3), col, x, y, z, rx, ry, rz, 7, 5, 0.25, 100 + i);
  }
  // 34 irregular magenta/crimson flower clusters nested on the front of the foliage
  for (let i = 0; i < 34; i++) {
    const t = (i + 0.5) / 34;
    const x = (t - 0.5) * 2.35 + (rnd() - 0.5) * 0.32;
    const arch = 0.32 + 0.68 * Math.sin(t * Math.PI);
    const y = -rnd() * 2.05 * arch - 0.06;
    const z = 0.18 + rnd() * 0.26;
    const rx = 0.14 + rnd() * 0.18;
    const ry = 0.18 + rnd() * 0.24;
    const rz = 0.11 + rnd() * 0.13;
    const col = i % 3 === 0 ? '#9c174d' : i % 3 === 1 ? '#be2362' : '#d64580';
    m.addEllipsoid('flower' + (i % 3), col, x, y, z, rx, ry, rz, 7, 5, 0.28, 300 + i);
  }
  return m;
}
save('raid-boug.glb', buildBougainvillea());

// ============================================================================
// 4) PATIO MUSHROOM HEATER (f101) — y=0..2.22m, sleek bronze/stainless
// ============================================================================
function buildHeater() {
  const m = new MeshBuilder();
  m.addCyl('base', '#2b2d30', 0, 0.03, 0, 0.28, 0.30, 0.06, 18, 'y');
  m.addCyl('tank', '#7d5f4e', 0, 0.44, 0, 0.19, 0.21, 0.78, 18, 'y');
  m.addCyl('collar', '#44362e', 0, 0.85, 0, 0.12, 0.19, 0.08, 16, 'y');
  m.addCyl('pole', '#8c6d5a', 0, 1.44, 0, 0.042, 0.045, 1.12, 14, 'y');
  m.addCyl('emitter', '#4e4945', 0, 2.02, 0, 0.13, 0.11, 0.24, 16, 'y');
  m.addCyl('dome', '#5a4e47', 0, 2.18, 0, 0.12, 0.46, 0.12, 22, 'y');
  m.addCyl('cap', '#3a3430', 0, 2.25, 0, 0.04, 0.12, 0.04, 14, 'y');
  return m;
}
save('raid-heater.glb', buildHeater());

// ============================================================================
// 5) RECESSED CIRCULAR SKYLIGHT RING (rIn=3.55, rOut=4.45, y=0..0.65m, 32 segs)
// ============================================================================
function buildSkylight() {
  const m = new MeshBuilder();
  const segs = 32;
  const rings = [
    // [r0, r1, y0, y1, mat, col] — stepped concentric recessed rings going UP into the ceiling
    [3.90, 4.45, 0.00, 0.12, 'lip', '#b8bdc2'],
    [3.68, 3.92, 0.10, 0.30, 'step1', '#9aa0a6'],
    [3.48, 3.70, 0.28, 0.62, 'step2', '#7e848b'],
  ];
  for (const [r0, r1, y0, y1, mat, col] of rings) {
    for (let i = 0; i < segs; i++) {
      const a0 = (i * 2 * Math.PI) / segs;
      const a1 = ((i + 1) * 2 * Math.PI) / segs;
      const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      // Bottom soffit face
      m.addQuad(mat, col, [c0 * r1, y0, s0 * r1], [c1 * r1, y0, s1 * r1], [c1 * r0, y0, s1 * r0], [c0 * r0, y0, s0 * r0]);
      // Inner vertical riser face (facing center)
      m.addQuad(mat, col, [c0 * r0, y0, s0 * r0], [c1 * r0, y0, s1 * r0], [c1 * r0, y1, s1 * r0], [c0 * r0, y1, s0 * r0]);
    }
  }
  return m;
}
save('raid-skylight.glb', buildSkylight());

// ============================================================================
// 6) DISCRETE GARAGE PAINTING (w=2.0m along Z, h=2.2m along Y, face toward +X)
//    Rendered with edges: false -> muted warm-earth composition, NO loud neon or grid lines!
// ============================================================================
function buildPainting() {
  const m = new MeshBuilder();
  // Dark espresso frame
  m.addBox('frame', '#2a211b', 0.03, 1.10, 0, 0.06, 2.24, 2.04);
  // Muted charcoal-umber canvas background
  m.addBox('bg', '#25211d', 0.065, 1.10, 0, 0.02, 2.04, 1.84);
  // Subtle warm muted abstract forms (ochre, muted sienna, warm taupe, cream)
  m.addBox('tone1', '#6e583b', 0.072, 1.24, -0.22, 0.014, 1.32, 0.92, 0, 0.14, 0);
  m.addBox('tone2', '#9b7f52', 0.078, 0.96,  0.24, 0.014, 0.88, 0.76, 0, -0.10, 0);
  m.addBox('tone3', '#523b2c', 0.083, 1.52,  0.18, 0.012, 0.62, 0.82);
  m.addBox('tone4', '#c5b89e', 0.087, 0.74, -0.18, 0.010, 0.42, 0.64);
  m.addBox('tone5', '#362e28', 0.090, 1.14,  0.02, 0.010, 1.48, 0.14, 0, 0.25, 0);
  return m;
}
save('raid-painting.glb', buildPainting());

// ============================================================================
// 7) LIGHT PEGBOARD TOOL RACK (f041, f043, f045 right of Gym door!)
//    w=1.65m along Z, h=1.10m along Y, face toward +X
// ============================================================================
function buildPegboard() {
  const m = new MeshBuilder();
  m.addBox('frame', '#7e8388', 0.02, 0.55, 0, 0.04, 1.14, 1.68);
  m.addBox('board', '#c9ccd0', 0.042, 0.55, 0, 0.015, 1.04, 1.58);
  // Subtle dark grey tool silhouettes hanging neatly
  const tools = [
    [-0.58, 0.72, 0.36, 0.05], [-0.46, 0.70, 0.32, 0.05], [-0.34, 0.68, 0.28, 0.05],
    [-0.14, 0.74, 0.42, 0.07], [ 0.08, 0.72, 0.38, 0.06], [ 0.28, 0.66, 0.34, 0.08],
    [ 0.50, 0.68, 0.44, 0.06], [-0.42, 0.28, 0.10, 0.48], [ 0.18, 0.28, 0.14, 0.54],
  ];
  for (const [tz, ty, th, tw] of tools) {
    m.addBox('tool', '#565c63', 0.054, ty, tz, 0.012, th, tw);
  }
  return m;
}
save('raid-pegboard.glb', buildPegboard());

// ============================================================================
// 8) SMOOTH CURVED FOUNTAIN WATERFALL, REFLECTING POOL & CANOPY (world coords!)
//    Follows B02 curve cleanly (f005, f111) with edges: false!
// ============================================================================
function buildFountainCurved() {
  const m = new MeshBuilder();
  // Smooth parametric arc for waterfall wall (18 segments)
  const sampleArc = (pts, steps) => {
    const out = [];
    for (let i = 0; i <= steps; i++) {
      const u = (i / steps) * (pts.length - 1);
      const idx = Math.min(Math.floor(u), pts.length - 2);
      const f = u - idx;
      const a = pts[idx], b = pts[idx + 1];
      out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
    }
    return out;
  };
  // Curved dark-charcoal slate waterfall wall (B02 east face)
  const wallCtrl = [
    [33.4, -25.4], [35.4, -24.7], [37.0, -23.3], [38.0, -21.2],
    [38.5, -18.5], [38.4, -15.6], [37.8, -13.1], [36.5, -11.0],
  ];
  const wallPts = sampleArc(wallCtrl, 20);
  // Outer pool curb arc (~2.1 m in front of waterfall wall)
  const curbCtrl = [
    [34.5, -26.4], [36.9, -25.4], [39.1, -23.6], [40.4, -21.2],
    [40.9, -18.3], [40.7, -15.4], [39.7, -12.8], [38.0, -10.8],
  ];
  const curbPts = sampleArc(curbCtrl, 20);
  // Cantilevered concrete canopy outer rim (~3.4 m out from wall, y=3.70..4.78)
  const canCtrl = [
    [33.2, -27.2], [36.4, -26.4], [39.3, -24.6], [41.3, -21.9],
    [42.2, -18.6], [41.9, -15.2], [40.5, -12.2], [38.0, -10.0],
  ];
  const canPts = sampleArc(canCtrl, 20);
  const canBack = wallPts.map(([x, z]) => [x - 2.6, z]);

  for (let i = 0; i < wallPts.length - 1; i++) {
    const [wx0, wz0] = wallPts[i], [wx1, wz1] = wallPts[i + 1];
    const [cx0, cz0] = curbPts[i], [cx1, cz1] = curbPts[i + 1];
    const [ox0, oz0] = canPts[i],  [ox1, oz1] = canPts[i + 1];
    const [bx0, bz0] = canBack[i], [bx1, bz1] = canBack[i + 1];

    // 1. Dark charcoal slate waterfall wall (smooth curved stone, y=0..3.72)
    m.addQuad('slate', '#2f343a', [wx0, 0, wz0], [wx0, 3.72, wz0], [wx1, 3.72, wz1], [wx1, 0, wz1]);
    // Subtle wet sheen bands (very low contrast, realistic dark wet slate)
    if (i % 2 === 0) {
      m.addQuad('wetSlate', '#3a4149', [wx0 + 0.03, 0.15, wz0], [wx0 + 0.03, 3.55, wz0], [wx1 + 0.03, 3.55, wz1], [wx1 + 0.03, 0.15, wz1]);
    }
    // 2. Dark mirror reflecting pool water surface (y=0.14)
    m.addQuad('water', '#15222b', [wx0, 0.14, wz0], [wx1, 0.14, wz1], [cx1, 0.14, cz1], [cx0, 0.14, cz0]);
    // 3. Low curved concrete pool curb (outer + top)
    const nx = (cx0 - wx0), nz = (cz0 - wz0), nL = Math.hypot(nx, nz) || 1;
    const tx0 = cx0 + (nx / nL) * 0.34, tz0 = cz0 + (nz / nL) * 0.34;
    const nx1 = (cx1 - wx1), nz1 = (cz1 - wz1), nL1 = Math.hypot(nx1, nz1) || 1;
    const tx1 = cx1 + (nx1 / nL1) * 0.34, tz1 = cz1 + (nz1 / nL1) * 0.34;
    m.addQuad('curb', '#878d94', [cx0, 0.28, cz0], [cx1, 0.28, cz1], [tx1, 0.28, tz1], [tx0, 0.28, tz0]);
    m.addQuad('curb', '#6d737a', [tx0, 0, tz0], [tx0, 0.28, tz0], [tx1, 0.28, tz1], [tx1, 0, tz1]);
    // 4. Smooth curved concrete canopy (soffit y=3.70, fascia y=3.70..4.78, roof y=4.78, parapet trim)
    m.addQuad('canopySoffit', '#a6acb2', [bx0, 3.70, bz0], [ox0, 3.70, oz0], [ox1, 3.70, oz1], [bx1, 3.70, bz1]);
    m.addQuad('canopyFascia', '#c4c8cc', [ox0, 3.70, oz0], [ox0, 4.78, oz0], [ox1, 4.78, oz1], [ox1, 3.70, oz1]);
    m.addQuad('canopyRoof', '#aeb3b8', [bx0, 4.78, bz0], [bx1, 4.78, bz1], [ox1, 4.78, oz1], [ox0, 4.78, oz0]);
    m.addQuad('canopyTrim', '#6f757c', [ox0, 4.78, oz0], [ox0, 4.94, oz0], [ox1, 4.94, oz1], [ox1, 4.78, oz1]);
  }
  // Recessed warm downlights in canopy soffit + warm uplights along waterfall base
  for (let i = 2; i < wallPts.length - 2; i += 3) {
    const [wx, wz] = wallPts[i], [ox, oz] = canPts[i];
    const lx = wx * 0.45 + ox * 0.55, lz = wz * 0.45 + oz * 0.55;
    m.addCyl('light', '#fff2cc', lx, 3.68, lz, 0.22, 0.22, 0.04, 10, 'y');
    const ux = wx * 0.85 + ox * 0.15, uz = wz * 0.85 + oz * 0.15;
    m.addCyl('light', '#ffe8b0', ux, 0.17, uz, 0.14, 0.14, 0.04, 8, 'y');
  }
  return m;
}
save('raid-fountain-curved.glb', buildFountainCurved());



// Helper: Catmull-Rom smooth spline sampling
function sampleCatmullRom(pts, stepsPerSeg = 5) {
  const out = [];
  const n = pts.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(n - 1, i + 2)];
    for (let s = 0; s < stepsPerSeg; s++) {
      const t = s / stepsPerSeg, t2 = t * t, t3 = t2 * t;
      const x = 0.5 * ((2*p1[0]) + (-p0[0]+p2[0])*t + (2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2 + (-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3);
      const z = 0.5 * ((2*p1[1]) + (-p0[1]+p2[1])*t + (2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2 + (-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3);
      out.push([x, z]);
    }
  }
  out.push(pts[n - 1]);
  return out;
}

// ============================================================================
// 9) RECESSED CIRCULAR OFURÔ / HOT TUB (V2 f017, f022, f112)
//    Rebaixado no deck (fundo y=-0.58), borda baixa de pedra clara quase no
//    nível do piso (h=0.22..0.26) com pequena base externa vermelha no lado E/S
// ============================================================================
function buildOfuro() {
  const m = new MeshBuilder();
  const segs = 48;
  const rOut = 2.94, rLip = 2.99, rIn = 2.38, rBackIn = 2.46, rBench = 1.92;
  const hLow = 0.34, hHigh = 0.78, yBot = -0.58, yBench = -0.30, yWater = -0.04;

  const isHighWall = (deg) => {
    const d = ((deg + 360) % 360);
    return (d >= 330 || d <= 70) || (d >= 110 && d <= 210);
  };

  for (let i = 0; i < segs; i++) {
    const a0 = (i * 2 * Math.PI) / segs, a1 = ((i + 1) * 2 * Math.PI) / segs;
    const deg = ((i + 0.5) / segs) * 360;
    const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
    const high = isHighWall(deg);
    const prevHigh = isHighWall((((i - 0.5 + segs) % segs) / segs) * 360);
    const nextHigh = isHighWall((((i + 1.5) % segs) / segs) * 360);

    // Base plinth flush with deck (y = -0.02..0.05)
    m.addQuad('stoneBase', '#9a9e9f', [c1*rOut, -0.02, s1*rOut], [c0*rOut, -0.02, s0*rOut], [c0*rOut, 0.05, s0*rOut], [c1*rOut, 0.05, s1*rOut]);
    // Outer red-wood band (y = 0.05..0.24) facing pool & deck, tucked cleanly under overhanging stone coping
    m.addQuad('redBand', '#9c3a2c', [c1*rOut, 0.05, s1*rOut], [c0*rOut, 0.05, s0*rOut], [c0*rOut, 0.24, s0*rOut], [c1*rOut, 0.24, s1*rOut]);
    // Overhanging light-stone coping lip (y = 0.24..hLow, r = rLip)
    m.addQuad('stoneOuter', '#d2cdc4', [c1*rLip, 0.24, s1*rLip], [c0*rLip, 0.24, s0*rLip], [c0*rLip, hLow, s0*rLip], [c1*rLip, hLow, s1*rLip]);

    if (!high) {
      // Wide light-stone top coping at y = hLow (front north edge & south entry)
      m.addQuad('stoneTop', '#dad5cc', [c0*rLip, hLow, s0*rLip], [c0*rIn, hLow, s0*rIn], [c1*rIn, hLow, s1*rIn], [c1*rLip, hLow, s1*rLip]);
    } else {
      // Raised curved stone backrest wall (y = hLow..hHigh) on SE and SW arcs
      m.addQuad('stoneOuter', '#cfc9bf', [c1*rOut, hLow, s1*rOut], [c0*rOut, hLow, s0*rOut], [c0*rOut, hHigh, s0*rOut], [c1*rOut, hHigh, s1*rOut]);
      m.addQuad('stoneTop', '#dad5cc', [c0*rOut, hHigh, s0*rOut], [c0*rBackIn, hHigh, s0*rBackIn], [c1*rBackIn, hHigh, s1*rBackIn], [c1*rOut, hHigh, s1*rOut]);
      m.addQuad('stoneTop', '#dad5cc', [c0*rBackIn, hLow, s0*rBackIn], [c0*rIn, hLow, s0*rIn], [c1*rIn, hLow, s1*rIn], [c1*rBackIn, hLow, s1*rBackIn]);
      // Warm wood backrest panel on inner face
      m.addQuad('woodBack', '#8f6e4e', [c0*rBackIn, hLow, s0*rBackIn], [c1*rBackIn, hLow, s1*rBackIn], [c1*rBackIn, hHigh - 0.05, s1*rBackIn], [c0*rBackIn, hHigh - 0.05, s0*rBackIn]);
      m.addQuad('stoneOuter', '#cfc9bf', [c0*rBackIn, hHigh - 0.05, s0*rBackIn], [c1*rBackIn, hHigh - 0.05, s1*rBackIn], [c1*rBackIn, hHigh, s1*rBackIn], [c0*rBackIn, hHigh, s0*rBackIn]);
      if (!prevHigh) {
        m.addQuad('stoneCap', '#c6c0b6', [c0*rOut, hLow, s0*rOut], [c0*rBackIn, hLow, s0*rBackIn], [c0*rBackIn, hHigh, s0*rBackIn], [c0*rOut, hHigh, s0*rOut]);
      }
      if (!nextHigh) {
        m.addQuad('stoneCap', '#c6c0b6', [c1*rBackIn, hLow, s1*rBackIn], [c1*rOut, hLow, s1*rOut], [c1*rOut, hHigh, s1*rOut], [c1*rBackIn, hHigh, s1*rBackIn]);
      }
    }

    m.addQuad('tileWall', '#3a7570', [c0*rIn, yBench, s0*rIn], [c1*rIn, yBench, s1*rIn], [c1*rIn, hLow, s1*rIn], [c0*rIn, hLow, s0*rIn]);
    m.addQuad('benchTop', '#4a8a84', [c0*rIn, yBench, s0*rIn], [c0*rBench, yBench, s0*rBench], [c1*rBench, yBench, s1*rBench], [c1*rIn, yBench, s1*rIn]);
    m.addQuad('benchRiser', '#2f615c', [c0*rBench, yBot, s0*rBench], [c1*rBench, yBot, s1*rBench], [c1*rBench, yBench, s1*rBench], [c0*rBench, yBench, s0*rBench]);
    m.addTri('floor', '#2c5b56', [0, yBot, 0], [c1*rBench, yBot, s1*rBench], [c0*rBench, yBot, s0*rBench]);
    m.addTriA('ofuroWater', '#3ca396', 0.72, [0, yWater, 0], [c1*rIn, yWater, s1*rIn], [c0*rIn, yWater, s0*rIn]);
  }
  return m;
}
save('raid-ofuro.glb', buildOfuro());

// ============================================================================
// 10) CIRCULAR RED-WOOD BAR PAVILION (V6 f039, f041, f101, f107)
//     Base cinza 0..0.30, madeira marrom-avermelhada 0.30..2.52 com faixas
//     horizontais cinza-metálicas alternadas, anel superior concreto 2.52..3.45
// ============================================================================
function buildRoundBar() {
  const m = new MeshBuilder();
  const segs = 40;
  const rOut = 5.28, rIn = 4.78, hBase = 0.30, hWall = 2.52, hRoof = 3.45;
  // Doorways: WSW (~195..232 deg) and East (~340..20 deg)
  const isDoor = (deg) => (deg >= 195 && deg <= 232) || (deg >= 340 || deg <= 20);
  for (let i = 0; i < segs; i++) {
    const a0 = (i * 2 * Math.PI) / segs, a1 = ((i + 1) * 2 * Math.PI) / segs;
    const deg = ((i + 0.5) / segs) * 360;
    const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
    // Thick concrete upper fascia band (y=2.52..3.45) all around
    m.addQuad('roofFascia', '#aeb3b7', [c1*rOut, hWall, s1*rOut], [c0*rOut, hWall, s0*rOut], [c0*rOut, hRoof, s0*rOut], [c1*rOut, hRoof, s1*rOut]);
    m.addQuad('roofFasciaIn', '#92979c', [c0*rIn, hWall, s0*rIn], [c1*rIn, hWall, s1*rIn], [c1*rIn, hRoof, s1*rIn], [c0*rIn, hRoof, s0*rIn]);
    m.addQuad('roofTop', '#989da2', [c0*rOut, hRoof, s0*rOut], [c0*(rIn-0.3), hRoof, s0*(rIn-0.3)], [c1*(rIn-0.3), hRoof, s1*(rIn-0.3)], [c1*rOut, hRoof, s1*rOut]);
    m.addTri('roofCenter', '#8a8f94', [0, hRoof - 0.14, 0], [c1*(rIn-0.3), hRoof - 0.14, s1*(rIn-0.3)], [c0*(rIn-0.3), hRoof - 0.14, s0*(rIn-0.3)]);
    m.addTri('ceil', '#3f4348', [0, hWall, 0], [c0*rOut, hWall, s0*rOut], [c1*rOut, hWall, s1*rOut]);
    // Floor inside bar
    m.addTri('floor', '#565a60', [0, 0.04, 0], [c1*rIn, 0.04, s1*rIn], [c0*rIn, 0.04, s0*rIn]);

    if (!isDoor(deg)) {
      // Concrete base plinth (y=0..0.30)
      m.addQuad('base', '#8e9398', [c1*rOut, 0, s1*rOut], [c0*rOut, 0, s0*rOut], [c0*rOut, hBase, s0*rOut], [c1*rOut, hBase, s1*rOut]);
      // Curved reddish-brown wood wall (y=0.30..2.52)
      m.addQuad('wood', '#9c432b', [c1*rOut, hBase, s1*rOut], [c0*rOut, hBase, s0*rOut], [c0*rOut, hWall, s0*rOut], [c1*rOut, hWall, s1*rOut]);
      // Alternating metallic-sage horizontal accent bands (V6 f101, f107!)
      const rA = rOut + 0.025;
      if (i % 4 === 0 || i % 4 === 1) {
        m.addQuad('metalBand', '#788885', [c1*rA, 1.56, s1*rA], [c0*rA, 1.56, s0*rA], [c0*rA, 1.78, s0*rA], [c1*rA, 1.78, s1*rA]);
      }
      if (i % 4 === 2 || i % 4 === 3) {
        m.addQuad('metalBand', '#788885', [c1*rA, 0.96, s1*rA], [c0*rA, 0.96, s0*rA], [c0*rA, 1.18, s0*rA], [c1*rA, 1.18, s1*rA]);
      }
      // Subtle horizontal plank seam lines
      for (const py of [0.68, 1.38, 2.12]) {
        m.addQuad('seam', '#632618', [c1*(rOut+0.012), py, s1*(rOut+0.012)], [c0*(rOut+0.012), py, s0*(rOut+0.012)], [c0*(rOut+0.012), py+0.03, s0*(rOut+0.012)], [c1*(rOut+0.012), py+0.03, s1*(rOut+0.012)]);
      }
      // Dark interior curved wall
      m.addQuad('inner', '#48433f', [c0*rIn, 0, s0*rIn], [c1*rIn, 0, s1*rIn], [c1*rIn, hWall, s1*rIn], [c0*rIn, hWall, s0*rIn]);
    } else {
      // Dark doorframe jamb edges
      const nextDeg = ((i + 1.5) / segs) * 360;
      const prevDeg = ((i - 0.5 + segs) % segs / segs) * 360;
      if (!isDoor(prevDeg)) {
        m.addQuad('jamb', '#5a2218', [c0*rIn, 0, s0*rIn], [c0*rOut, 0, s0*rOut], [c0*rOut, hWall, s0*rOut], [c0*rIn, hWall, s0*rIn]);
      }
      if (!isDoor(nextDeg)) {
        m.addQuad('jamb', '#5a2218', [c1*rOut, 0, s1*rOut], [c1*rIn, 0, s1*rIn], [c1*rIn, hWall, s1*rIn], [c1*rOut, hWall, s1*rOut]);
      }
    }
  }
  // Central circular bar counter + column (visible through WSW doorway in V6 f101!)
  m.addCyl('counter', '#3a3430', 0, 0.52, 0, 1.55, 1.55, 1.04, 24, 'y');
  m.addCyl('counterTop', '#c2beb4', 0, 1.07, 0, 1.66, 1.66, 0.08, 24, 'y');
  m.addCyl('colBase', '#9a9ea2', 0, 1.78, 0, 1.05, 1.05, 1.48, 20, 'y');
  m.addCyl('colBand', '#2b2f33', 0, 1.58, 0, 1.08, 1.08, 0.42, 20, 'y');
  return m;
}
save('raid-round-bar.glb', buildRoundBar());

// ============================================================================
// 11) YELLOW/WHITE STRIPED PATIO UMBRELLA (V6 f101)
// ============================================================================
function buildUmbrella() {
  const m = new MeshBuilder();
  m.addCyl('base', '#d8d8d4', 0, 0.04, 0, 0.42, 0.46, 0.08, 16, 'y');
  m.addCyl('pole', '#e0e2e4', 0, 1.38, 0, 0.045, 0.045, 2.76, 10, 'y');
  const segs = 12, r = 2.05, yBase = 2.26, yTop = 2.86;
  for (let i = 0; i < segs; i++) {
    const a0 = (i * 2 * Math.PI) / segs, a1 = ((i + 1) * 2 * Math.PI) / segs;
    const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
    const rM1 = r * 0.42, yM1 = yTop - (yTop - yBase) * 0.35;
    const rM2 = r * 0.72, yM2 = yTop - (yTop - yBase) * 0.68;
    // Horizontal yellow & cream stripes matching V6 f101!
    m.addTri('yellow', '#e5cc62', [0, yTop, 0], [c1*rM1, yM1, s1*rM1], [c0*rM1, yM1, s0*rM1]);
    m.addQuad('cream', '#f0eee4', [c0*rM1, yM1, s0*rM1], [c1*rM1, yM1, s1*rM1], [c1*rM2, yM2, s1*rM2], [c0*rM2, yM2, s0*rM2]);
    m.addQuad('yellow', '#e5cc62', [c0*rM2, yM2, s0*rM2], [c1*rM2, yM2, s1*rM2], [c1*r, yBase, s1*r], [c0*r, yBase, s0*r]);
    // Underside
    m.addTri('under', '#d8d4c4', [0, yTop - 0.04, 0], [c0*r, yBase - 0.03, s0*r], [c1*r, yBase - 0.03, s1*r]);
    // Valance skirt
    m.addQuad('valance', '#ebe8dc', [c1*r, yBase-0.18, s1*r], [c0*r, yBase-0.18, s0*r], [c0*r, yBase, s0*r], [c1*r, yBase, s1*r]);
  }
  return m;
}
save('raid-umbrella.glb', buildUmbrella());

// ============================================================================
// 12) POOL LOUNGER (dark charcoal frame & cushions, V6 f101)
// ============================================================================
function buildLounger() {
  const m = new MeshBuilder();
  m.addBox('frame', '#20242a', 0, 0.24, 0, 2.05, 0.10, 0.84);
  for (const lx of [-0.88, 0.88]) for (const lz of [-0.34, 0.34]) {
    m.addBox('leg', '#181c22', lx, 0.12, lz, 0.08, 0.24, 0.08);
  }
  m.addBox('cushion', '#2c323a', -0.25, 0.34, 0, 1.38, 0.10, 0.78);
  // Reclined backrest facing +X (toward pool)
  m.addQuad('back', '#2c323a', [0.42, 0.36, -0.39], [0.42, 0.36, 0.39], [0.98, 0.82, 0.39], [0.98, 0.82, -0.39]);
  m.addQuad('backUnder', '#1e2228', [0.42, 0.28, 0.39], [0.42, 0.28, -0.39], [0.98, 0.74, -0.39], [0.98, 0.74, 0.39]);
  return m;
}
save('raid-lounger.glb', buildLounger());

// ============================================================================
// 13) MODERN FOLDED METAL SCULPTURE + PEDESTAL (V2 f017, f022, f102)
// ============================================================================
function buildSculpture() {
  const m = new MeshBuilder();
  m.addBox('ped', '#9ea3a8', 0, 0.34, 0, 2.25, 0.68, 1.65);
  m.addBox('pedRim', '#32373d', 0, 0.70, 0, 2.05, 0.06, 1.45);
  const slabs = [
    [-0.68, 0.73, -0.18, -0.25, 2.38, 0.10, '#cfd4da'],
    [-0.25, 0.73,  0.12,  0.12, 2.55, -0.18, '#b4bbc2'],
    [ 0.12, 0.73, -0.16,  0.52, 2.42,  0.22, '#dce0e5'],
    [ 0.52, 0.73,  0.18,  0.84, 2.18, -0.10, '#a6aeb6'],
  ];
  for (const [x0, y0, z0, x1, y1, z1, col] of slabs) {
    m.addQuad('metal', col, [x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0]);
    m.addQuad('metal', '#8e969e', [x1, y0, z1], [x0, y0, z0], [x0, y1, z0], [x1, y1, z1]);
  }
  return m;
}
save('raid-sculpture.glb', buildSculpture());

// ============================================================================
// 14) CONCRETE CYLINDRICAL COLUMN UNDER BEDROOM (V2 f012, f037, f117)
// ============================================================================
function buildColumn() {
  const m = new MeshBuilder();
  m.addCyl('col', '#b5b8bc', 0, 1.72, 0, 1.02, 1.02, 3.44, 28, 'y');
  m.addCyl('ring', '#989ca0', 0, 0.06, 0, 1.05, 1.05, 0.12, 28, 'y');
  return m;
}
save('raid-column.glb', buildColumn());

// ============================================================================
// 15) SMOOTH CURVED INFINITY POOL COPING + DECK APRON + DARK WALLS
//     Catmull-Rom smooth curve (no stair-step box corners in water!)
// ============================================================================
const PISCINA_POLY = [
  [-18.28,-48],[-17.32,-44],[-15.96,-41.44],[-15.24,-42.16],[-13.96,-42.8],[-12.68,-43.12],
  [-10.92,-43.04],[-8.6,-41.84],[-7.56,-40.56],[-6.92,-39.04],[-6.76,-37.44],[-7.4,-35.28],
  [-8.84,-33.6],[-10.04,-32.88],[-11.72,-32.48],[-13.16,-32.56],[-15,-33.36],[-16.2,-34.48],
  [-16.2,-32.72],[-15.96,-32.08],[-14.44,-30.8],[-13.08,-30.24],[-10.76,-30.08],[-8.2,-30.8],
  [-6.44,-32.16],[-5.4,-33.68],[-4.92,-34.08],[-1.8,-35.12],[-0.2,-36.56],[1.72,-37.76],
  [2.52,-37.92],[4.52,-37.84],[5.96,-37.12],[7.48,-35.68],[9.32,-34.88],[10.84,-34.88],
  [11.8,-35.12],[14.76,-36.72],[14.76,-43.68],[5.4,-43.76],[-9.72,-48]
];

function polySignedArea(pts) {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % pts.length];
    a += x0 * z1 - x1 * z0;
  }
  return a * 0.5;
}

function pointInPoly2D(x, z, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i][0], zi = pts[i][1], xj = pts[j][0], zj = pts[j][1];
    if (((zi > z) !== (zj > z)) && (x < (xj - xi) * (z - zi) / (zj - zi + 1e-12) + xi)) inside = !inside;
  }
  return inside;
}

function triangulateSimplePoly(rawPts) {
  const pts = polySignedArea(rawPts) < 0 ? [...rawPts].reverse() : [...rawPts];
  const idx = pts.map((_, i) => i);
  const tris = [];
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const ptInTri = (p, a, b, c) => {
    const c1 = cross(a, b, p), c2 = cross(b, c, p), c3 = cross(c, a, p);
    return c1 >= -1e-7 && c2 >= -1e-7 && c3 >= -1e-7;
  };
  let guard = 0;
  while (idx.length > 3 && guard++ < 5000) {
    let clipped = false;
    for (let i = 0; i < idx.length; i++) {
      const iPrev = idx[(i - 1 + idx.length) % idx.length];
      const iCurr = idx[i];
      const iNext = idx[(i + 1) % idx.length];
      const a = pts[iPrev], b = pts[iCurr], c = pts[iNext];
      if (cross(a, b, c) <= 1e-7) continue;
      let anyInside = false;
      for (let k = 0; k < idx.length; k++) {
        const ik = idx[k];
        if (ik === iPrev || ik === iCurr || ik === iNext) continue;
        const q = pts[ik];
        if ((Math.abs(q[0]-a[0])<1e-7 && Math.abs(q[1]-a[1])<1e-7) ||
            (Math.abs(q[0]-b[0])<1e-7 && Math.abs(q[1]-b[1])<1e-7) ||
            (Math.abs(q[0]-c[0])<1e-7 && Math.abs(q[1]-c[1])<1e-7)) continue;
        if (ptInTri(q, a, b, c)) { anyInside = true; break; }
      }
      if (!anyInside) {
        tris.push([a, b, c]);
        idx.splice(i, 1);
        clipped = true;
        break;
      }
    }
    if (!clipped) break;
  }
  if (idx.length === 3) tris.push([pts[idx[0]], pts[idx[1]], pts[idx[2]]]);
  return tris;
}

// Merge a CW hole into a CCW outer polygon using a valid visibility bridge (standard computational geometry)
function mergeHoleIntoPoly(outerCCW, holeCW) {
  // Find rightmost vertex of hole (max X)
  let hIdx = 0;
  for (let i = 1; i < holeCW.length; i++) {
    if (holeCW[i][0] > holeCW[hIdx][0]) hIdx = i;
  }
  const M = holeCW[hIdx];
  // Cast horizontal ray +X from M to find closest intersection with outer edges
  let bestT = Infinity, bestEdge = -1, bestP = null;
  for (let i = 0; i < outerCCW.length; i++) {
    const a = outerCCW[i], b = outerCCW[(i + 1) % outerCCW.length];
    if ((a[1] > M[1]) === (b[1] > M[1])) continue;
    const t = (M[1] - a[1]) / (b[1] - a[1]);
    const ix = a[0] + t * (b[0] - a[0]);
    if (ix >= M[0] - 1e-9 && ix - M[0] < bestT) {
      bestT = ix - M[0];
      bestEdge = i;
      bestP = [ix, M[1]];
    }
  }
  if (bestEdge < 0) return outerCCW;
  // Pick visible vertex on outer polygon: endpoint of bestEdge with max X
  const a = outerCCW[bestEdge], b = outerCCW[(bestEdge + 1) % outerCCW.length];
  let vIdx = a[0] >= b[0] ? bestEdge : (bestEdge + 1) % outerCCW.length;
  const P = outerCCW[vIdx];
  // Check if any reflex vertex of outerCCW lies inside triangle (M, bestP, P)
  const cross = (u, v, w) => (v[0] - u[0]) * (w[1] - u[1]) - (v[1] - u[1]) * (w[0] - u[0]);
  const inTri = (pt, t0, t1, t2) => {
    const s = cross(t0, t1, t2);
    const c1 = cross(t0, t1, pt) * (s >= 0 ? 1 : -1);
    const c2 = cross(t1, t2, pt) * (s >= 0 ? 1 : -1);
    const c3 = cross(t2, t0, pt) * (s >= 0 ? 1 : -1);
    return c1 > 1e-9 && c2 > 1e-9 && c3 > 1e-9;
  };
  let bestAng = Infinity;
  for (let i = 0; i < outerCCW.length; i++) {
    if (i === vIdx) continue;
    const q = outerCCW[i];
    if (q[0] < M[0]) continue;
    if (inTri(q, M, bestP, P)) {
      const ang = Math.abs(Math.atan2(q[1] - M[1], q[0] - M[0]));
      if (ang < bestAng) { bestAng = ang; vIdx = i; }
    }
  }
  // Splice: outer[0..vIdx] + hole[hIdx..end] + hole[0..hIdx] + outer[vIdx..end]
  const res = [];
  for (let i = 0; i <= vIdx; i++) res.push(outerCCW[i]);
  for (let i = 0; i < holeCW.length; i++) res.push(holeCW[(hIdx + i) % holeCW.length]);
  res.push(holeCW[hIdx]);
  for (let i = vIdx; i < outerCCW.length; i++) res.push(outerCCW[i]);
  return res;
}

function buildPoolCurved() {
  const m = new MeshBuilder();
  // CCW in (x, z)
  const poly = polySignedArea(PISCINA_POLY) > 0 ? [...PISCINA_POLY] : [...PISCINA_POLY].reverse();
  const poolTris = triangulateSimplePoly(poly);

  // 1) Exact pool floor (y = -0.65) and translucent water surface (y = -0.08, alpha 0.72)
  for (const [a, b, c] of poolTris) {
    m.addTri('poolFloor', '#1d3542', [a[0], -0.65, a[1]], [c[0], -0.65, c[1]], [b[0], -0.65, b[1]]);
    m.addTriA('poolWater', '#1e4b60', 0.70, [a[0], -0.08, a[1]], [c[0], -0.08, c[1]], [b[0], -0.08, b[1]]);
  }

  // 2) Perimeter walls, coping on dry edges, and deep infinity weir on North outer edge
  const isInfinityEdge = (a, b) => {
    const mx = (a[0] + b[0]) * 0.5, mz = (a[1] + b[1]) * 0.5;
    return (mz < -43.55 && mx > -18.5 && mx < 14.8) || (mx < -17.2 && mz < -43.8);
  };

  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1;
    const nx = dz / L, nz = -dx / L; // outward toward deck
    if (isInfinityEdge(a, b)) {
      // Deep infinity weir wall descending to y=-2.5 so zero sky ever leaks under the horizon edge!
      m.addQuad('weir', '#162834', [a[0], -2.50, a[1]], [a[0], -0.05, a[1]], [b[0], -0.05, b[1]], [b[0], -2.50, b[1]]);
      const ox0 = a[0] + nx * 0.35, oz0 = a[1] + nz * 0.35;
      const ox1 = b[0] + nx * 0.35, oz1 = b[1] + nz * 0.35;
      m.addQuad('weirTop', '#1f3544', [a[0], -0.05, a[1]], [ox0, -0.05, oz0], [ox1, -0.05, oz1], [b[0], -0.05, b[1]]);
      m.addQuad('weir', '#162834', [ox1, -2.50, oz1], [ox1, -0.05, oz1], [ox0, -0.05, oz0], [ox0, -2.50, oz0]);
    } else {
      m.addQuad('poolWall', '#1d323e', [a[0], -0.65, a[1]], [a[0], 0.025, a[1]], [b[0], 0.025, b[1]], [b[0], -0.65, b[1]]);
      const cw = 0.44;
      const ox0 = a[0] + nx * cw, oz0 = a[1] + nz * cw;
      const ox1 = b[0] + nx * cw, oz1 = b[1] + nz * cw;
      m.addQuad('coping', '#ccc9c1', [a[0], 0.022, a[1]], [ox0, 0.022, oz0], [ox1, 0.022, oz1], [b[0], 0.022, b[1]]);
    }
  }

  // 3) SMOOTH ZERO-GAP VISUAL DECK: exact polygon subtraction (outer fall.cuts rect MINUS PISCINA_POLY MINUS Ofuro circle)!
  //    Outer rect CCW in (x, z): (-19.0, -48.6) -> (15.6, -48.6) -> (15.6, -29.4) -> (-19.0, -29.4)
  //    Wait: in (x, z), signed area of (-19,-48.6)->(15.6,-48.6)->(15.6,-29.4)->(-19,-29.4) is +664 (CCW!).
  const outerRect = [[-19.0, -48.6], [15.6, -48.6], [15.6, -29.4], [-19.0, -29.4]];
  // Hole 1: PISCINA_POLY reversed to CW (note: slightly inset? No, exact vertices, so 0.000mm gap!)
  const poolHoleCW = [...poly].reverse();
  // Hole 2: Ofuro inner water circle (r = 2.40 at (3.08, -33.52), CW in (x, z)), fully covered by Ofuro rim rIn=2.38..rOut=2.94!
  const ofuroHoleCW = [];
  const oSegs = 40;
  for (let i = 0; i < oSegs; i++) {
    const a = -(i * 2 * Math.PI) / oSegs; // negative angle -> CW in (x, z)
    ofuroHoleCW.push([3.08 + Math.cos(a) * 2.42, -33.52 + Math.sin(a) * 2.42]);
  }
  // Sort holes by max X descending before bridging (standard requirement so bridges don't cross)
  let deckPoly = mergeHoleIntoPoly(outerRect, poolHoleCW); // max X = 14.76
  deckPoly = mergeHoleIntoPoly(deckPoly, ofuroHoleCW);     // max X = 5.50
  const deckTris = triangulateSimplePoly(deckPoly);
  console.log(`Pool tris: ${poolTris.length}, Smooth deck tris: ${deckTris.length}`);
  for (const [a, b, c] of deckTris) {
    // Exclude any triangle whose centroid lies outside the north infinity boundary (Z < -43.76 for X > 5.4, etc.)
    const cx = (a[0] + b[0] + c[0]) / 3, cz = (a[1] + b[1] + c[1]) / 3;
    if (cz < -43.72 && cx > 5.4 && cx < 14.76) continue;
    if (cx > -9.72 && cx <= 5.4) {
      const zInf = -48.0 + ((cx + 9.72) / (5.4 + 9.72)) * (48.0 - 43.76);
      if (cz < zInf - 0.05) continue;
    }
    if (cz < -48.0) continue;
    m.addTri('deckFill', '#82888e', [a[0], 0.006, a[1]], [c[0], 0.006, c[1]], [b[0], 0.006, b[1]]);
  }

  // Ground apron far below north infinity edge so sky never leaks under fall.cuts at Z < -43.76
  m.addQuad('cliffDrop', '#9c967e', [-19.0, -2.50, -48.6], [-19.0, -2.50, -43.6], [15.6, -2.50, -43.6], [15.6, -2.50, -48.6]);

  return m;
}
save('raid-pool-curved.glb', buildPoolCurved());

// ============================================================================
// 16) BEDROOM CANTILEVERED BEVELED C-FRAME + RED WOOD LOUVERS (V2 f002, f032, f037, f117)
//     World-positioned around X=14.92, Z=-40.32..-31.30, y=3.30..7.30
// ============================================================================
function buildBedroomFacade() {
  const m = new MeshBuilder();
  const fc = '#dad6cc';
  const fcShade = '#c2beb4';
  const darkMetal = '#2b2f35';
  const louverWood = '#8d3b2c';

  // Characteristic angled/beveled C-frame on WEST facade (X=14.45..15.35)
  // Bottom beam: Z=-40.50..-31.30, y=3.26..3.64
  // Top cantilevered beam extends further North to Z=-41.85 at y=6.88..7.32!
  // Slanted north cheek connects (Z=-40.50, y=3.26) -> (Z=-41.85, y=7.32) (~71 deg cantilever!)
  const x0 = 14.35, x1 = 15.25;
  // Slanted North cheek (outer face -Z, inner face +Z, west face -X, east face +X)
  const botN = -40.55, topN = -41.90, yB = 3.26, yT = 7.32;
  const thick = 0.44;
  // West face of slanted cheek
  m.addQuad('frame', fc, [x0, yB, botN], [x0, yB, botN + thick], [x0, yT, topN + thick], [x0, yT, topN]);
  // East face of slanted cheek
  m.addQuad('frameIn', fcShade, [x1, yB, botN + thick], [x1, yB, botN], [x1, yT, topN], [x1, yT, topN + thick]);
  // Outer slanted face (-Z)
  m.addQuad('frame', fc, [x1, yB, botN], [x0, yB, botN], [x0, yT, topN], [x1, yT, topN]);
  // Inner slanted face (+Z)
  m.addQuad('frameIn', fcShade, [x0, yB, botN + thick], [x1, yB, botN + thick], [x1, yT, topN + thick], [x0, yT, topN + thick]);

  // Top cantilevered fascia extending to Z=-41.90 on West facade
  m.addBox('frame', fc, (x0 + x1) / 2, 7.10, (-41.90 + -31.25) / 2, x1 - x0, 0.44, 10.65);
  // Bottom cantilevered sill fascia
  m.addBox('frame', fc, (x0 + x1) / 2, 3.45, (-40.55 + -31.25) / 2, x1 - x0, 0.38, 9.30);
  // Angled soffit on North facade matching the same cantilever (X=14.35..30.15)
  m.addQuad('frame', fc, [14.35, 6.88, -41.90], [30.15, 6.88, -41.90], [30.15, 7.32, -41.90], [14.35, 7.32, -41.90]);
  m.addQuad('frameTop', fcShade, [14.35, 7.32, -41.90], [14.35, 7.32, -40.40], [30.15, 7.32, -40.40], [30.15, 7.32, -41.90]);
  m.addQuad('frameUnder', '#9d9a92', [14.35, 6.88, -40.40], [14.35, 6.88, -41.90], [30.15, 6.88, -41.90], [30.15, 6.88, -40.40]);
  // Slanted EAST cheek of the north cantilevered wrap (visible in V2 f002!)
  m.addQuad('frame', fc, [30.15, yB, botN + thick], [30.15, yB, botN], [30.15, yT, topN], [30.15, yT, topN + thick]);
  m.addQuad('frameIn', fcShade, [29.75, yB, botN], [29.75, yB, botN + thick], [29.75, yT, topN + thick], [29.75, yT, topN]);
  m.addQuad('frame', fc, [30.15, yB, botN], [29.75, yB, botN], [29.75, yT, topN], [30.15, yT, topN]);

  // Dark window mullions on West facade (Z=-40.2..-34.2)
  m.addBox('mullion', darkMetal, 14.80, 5.25, -40.15, 0.14, 3.30, 0.10);
  m.addBox('mullion', darkMetal, 14.80, 5.25, -37.20, 0.10, 3.30, 0.08);
  m.addBox('mullion', darkMetal, 14.80, 5.25, -34.25, 0.14, 3.30, 0.10);
  m.addBox('mullion', darkMetal, 14.80, 4.38, -37.20, 0.10, 0.08, 6.00);

  // Reddish-brown horizontal wood louvers / shutters on South-West bay (Z=-34.20..-31.45, y=3.65..6.85) — V2 f032, f037, f117!
  m.addBox('louverFrame', '#5a241b', 14.78, 5.25, -34.22, 0.18, 3.20, 0.08);
  m.addBox('louverFrame', '#5a241b', 14.78, 5.25, -31.45, 0.18, 3.20, 0.08);
  for (let y = 3.74; y <= 6.76; y += 0.16) {
    m.addBox('louver', louverWood, 14.76, y, -32.84, 0.14, 0.07, 2.72);
  }
  return m;
}
save('raid-bedroom-facade.glb', buildBedroomFacade());

// ============================================================================
// 17) BEDROOM & GROUND-FLOOR ARCHITECTURAL DETAILS (World-positioned, 1 draw call!)
//     Tapete xadrez (vestíbulo), tapete ondulado (quarto), 3 portas vermelhas
//     com faixas metálicas, quadros botânicos P&B, bancada branca com nichos,
//     cortinas com pregas, nicho do sofá com ripas horizontais, quadros térreo
// ============================================================================
function buildBedroomInterior() {
  const m = new MeshBuilder();
  const F2 = 3.60;

  // Helper: Reddish-wood door with 4 horizontal brushed-metal bands (V2 f007, f062, f067, f072, f087)
  const addMetalDoor = (cx, y0, cz, w, h, th, rotY) => {
    const cs = Math.cos(rotY), sn = Math.sin(rotY);
    const xf = (lx, ly, lz) => [cx + lx * cs - lz * sn, y0 + ly, cz + lx * sn + lz * cs];
    const quad = (name, col, x0, yA, x1, yB, zOff) => {
      const p0 = xf(x0, yA, zOff), p1 = xf(x1, yA, zOff), p2 = xf(x1, yB, zOff), p3 = xf(x0, yB, zOff);
      m.addQuad(name, col, p0, p1, p2, p3);
    };
    const hw = w / 2, ht = th / 2;
    // Front (+z) and back (-z) wood leaf
    quad('doorWood', '#8d3629', -hw, 0, hw, h, ht);
    quad('doorWood', '#8d3629', hw, 0, -hw, h, -ht);
    // 4 horizontal brushed-metal bands on both sides
    for (const fy of [0.38, 0.86, 1.34, 1.82]) {
      quad('doorMetal', '#adb3b8', -hw + 0.04, fy, hw - 0.04, fy + 0.14, ht + 0.008);
      quad('doorMetal', '#adb3b8', hw - 0.04, fy, -hw + 0.04, fy + 0.14, -ht - 0.008);
    }
    // Silver handle
    quad('doorHandle', '#cfd4d8', hw - 0.18, 0.96, hw - 0.06, 1.06, ht + 0.025);
    quad('doorHandle', '#cfd4d8', -hw + 0.06, 0.96, -hw + 0.18, 1.06, -ht - 0.025);
  };

  // 1) Vestibule plaid/checkered rug (X=26.1..29.1, Z=-39.4..-36.2, y=F2+0.032) — V2 f062, f067!
  const plaidCols = ['#b8a890', '#8f3f3c', '#c8b482', '#6b4738', '#a8967e', '#7c3230'];
  const px0 = 26.15, px1 = 29.05, pz0 = -39.40, pz1 = -36.30;
  const nxP = 8, nzP = 8;
  const dxP = (px1 - px0) / nxP, dzP = (pz1 - pz0) / nzP;
  for (let ix = 0; ix < nxP; ix++) {
    for (let iz = 0; iz < nzP; iz++) {
      const cIdx = ((ix * 3 + iz * 2) + ((ix % 2) === (iz % 2) ? 0 : 1)) % plaidCols.length;
      const xA = px0 + ix * dxP, xB = xA + dxP, zA = pz0 + iz * dzP, zB = zA + dzP;
      m.addQuad('plaid' + cIdx, plaidCols[cIdx], [xA, F2 + 0.068, zA], [xA, F2 + 0.068, zB], [xB, F2 + 0.068, zB], [xB, F2 + 0.068, zA]);
    }
  }
  // Dark border around plaid rug
  m.addBox('plaidBorder', '#4b3b34', (px0+px1)/2, F2 + 0.056, (pz0+pz1)/2, (px1-px0)+0.14, 0.01, (pz1-pz0)+0.14);

  // 2) Bedroom wavy striped rug (X=16.4..24.2, Z=-39.2..-32.8, y=F2+0.034) — V2 f072, f087!
  const waveCols = ['#453e3a', '#7c7670', '#c8c3ba', '#59514c', '#b0aba2', '#3a3430', '#dad6ce', '#6b655f'];
  const rx0 = 16.5, rx1 = 24.0, rz0 = -39.1, rz1 = -32.8;
  const nStrips = 14, nSegs = 12;
  for (let s = 0; s < nStrips; s++) {
    const col = waveCols[s % waveCols.length];
    const f0 = s / nStrips, f1 = (s + 1) / nStrips;
    for (let k = 0; k < nSegs; k++) {
      const u0 = k / nSegs, u1 = (k + 1) / nSegs;
      const xA = rx0 + u0 * (rx1 - rx0), xB = rx0 + u1 * (rx1 - rx0);
      const w0 = Math.sin(u0 * Math.PI * 2.4 + s * 0.45) * 0.28;
      const w1 = Math.sin(u1 * Math.PI * 2.4 + s * 0.45) * 0.28;
      const z0A = Math.max(rz0, Math.min(rz1, rz0 + f0 * (rz1 - rz0) + w0));
      const z1A = Math.max(rz0, Math.min(rz1, rz0 + f1 * (rz1 - rz0) + w0));
      const z0B = Math.max(rz0, Math.min(rz1, rz0 + f0 * (rz1 - rz0) + w1));
      const z1B = Math.max(rz0, Math.min(rz1, rz0 + f1 * (rz1 - rz0) + w1));
      m.addQuad('wave' + (s % 8), col, [xA, F2 + 0.068, z0A], [xA, F2 + 0.068, z1A], [xB, F2 + 0.068, z1B], [xB, F2 + 0.068, z0B]);
    }
  }

  // 3) Three red-wood doors with 4 metal bands:
  // a) Vestibule -> Bedroom open door (V2 f062, f067)
  addMetalDoor(25.95, F2, -36.10, 1.12, 2.38, 0.07, 0.55);
  // b) Bedroom closed door on dark-wood south wall (V2 f072, f087)
  addMetalDoor(16.65, F2, -31.78, 1.15, 2.38, 0.07, 0);
  // c) Ground-floor closed door under Bedroom (V2 f007, f008, f009)
  addMetalDoor(25.10, 0.0, -28.98, 1.12, 2.38, 0.07, 0);
  // d) Vestibule closed red-wood door on south wall left of entrance (V2 f067!)
  addMetalDoor(27.55, F2, -35.72, 1.10, 2.38, 0.07, 0);

  // 3B) Ground-floor covered room details (V2 f007..f011):
  const addNiche = (cz, y0, y1, w) => {
    m.addBox('nicheFrame', '#36393e', 15.00, (y0 + y1) / 2, cz, 0.10, (y1 - y0) + 0.12, w + 0.12);
    m.addBox('nicheBack', '#e6e2d6', 15.04, (y0 + y1) / 2, cz, 0.04, (y1 - y0), w);
  };
  addNiche(-26.8, 0.95, 1.65, 2.10);
  addNiche(-27.6, 1.85, 2.35, 0.95);
  addNiche(-25.4, 1.85, 2.25, 0.72);
  addNiche(-24.8, 0.45, 2.15, 0.70);
  m.addBox('nichePlant', '#496e3f', 15.12, 0.95, -24.8, 0.18, 0.65, 0.42);
  // South window planter box with green grass blades (V2 f008, f009, f010) along Z = -24.25
  m.addBox('grassBox', '#9ea3a8', 22.0, 0.38, -24.25, 7.6, 0.76, 0.50);
  for (let gx = 18.5; gx <= 25.5; gx += 0.35) {
    m.addBox('grassBlade', (Math.round(gx * 10) % 2 === 0) ? '#5e8c3e' : '#4a7530', gx, 1.02, -24.22, 0.16, 0.58, 0.18);
  }

  // 4) Two B&W botanical framed artworks next to bed (V2 f072) on South wall Z=-31.74
  for (const bxC of [23.35, 24.30]) {
    m.addBox('artFrame', '#2a2c2e', bxC, F2 + 1.82, -31.73, 0.84, 1.32, 0.04);
    m.addBox('artCanvas', '#d4d6d2', bxC, F2 + 1.82, -31.755, 0.76, 1.24, 0.02);
    // Stylized dark botanical leaf strokes
    m.addBox('artInk', '#3a3e3c', bxC - 0.08, F2 + 1.80, -31.77, 0.05, 0.92, 0.01);
    m.addBox('artInk', '#4c524e', bxC + 0.10, F2 + 1.95, -31.77, 0.28, 0.14, 0.01);
    m.addBox('artInk', '#4c524e', bxC - 0.14, F2 + 1.68, -31.77, 0.26, 0.16, 0.01);
    m.addBox('artInk', '#5d635f', bxC + 0.08, F2 + 1.52, -31.77, 0.24, 0.12, 0.01);
  }

  // 5) King bed striped bedding & pillows (V2 f072) at X=19.6..22.6, Z=-34.3..-31.8
  m.addBox('bedBase', '#3c3028', 21.1, F2 + 0.18, -33.05, 2.95, 0.36, 2.45);
  m.addBox('bedSheet', '#e6e2d8', 21.1, F2 + 0.46, -33.05, 2.88, 0.24, 2.38);
  for (let i = 0; i < 4; i++) {
    m.addBox('bedStripe', i % 2 === 0 ? '#9c8a72' : '#6c5a48', 21.1, F2 + 0.59, -34.05 + i * 0.34, 2.88, 0.03, 0.14);
  }
  m.addBox('pillow', '#f0eee8', 20.35, F2 + 0.68, -32.15, 1.15, 0.24, 0.52);
  m.addBox('pillow', '#f0eee8', 21.85, F2 + 0.68, -32.15, 1.15, 0.24, 0.52);
  m.addBox('headboard', '#3e322a', 21.1, F2 + 0.88, -31.82, 3.05, 0.72, 0.10);

  // 6) Low white credenza/bench with dark niches under West window (V2 f087, f092)
  // X=15.00..15.72, Z=-39.7..-31.9, y=F2..F2+0.72
  m.addBox('credTop', '#e8e5de', 15.36, F2 + 0.68, -35.80, 0.72, 0.09, 7.80);
  m.addBox('credBot', '#dcd9d0', 15.36, F2 + 0.12, -35.80, 0.68, 0.24, 7.80);
  m.addBox('credBack', '#26282b', 15.16, F2 + 0.44, -35.80, 0.26, 0.40, 7.60);
  for (const dz of [-39.6, -37.7, -35.8, -33.9, -32.0]) {
    m.addBox('credDiv', '#e2dfd8', 15.38, F2 + 0.44, dz, 0.68, 0.44, 0.10);
  }
  // Small decorative fan/sculpture on credenza (V2 f087)
  m.addCyl('decor', '#5c5852', 15.42, F2 + 0.94, -38.15, 0.20, 0.20, 0.06, 14, 'x');
  m.addBox('decorBase', '#46423d', 15.42, F2 + 0.78, -38.15, 0.14, 0.12, 0.14);

  // 7) Pleated beige/cream curtains framing West window (V2 f087, f092)
  const addCurtain = (cx, z0, z1) => {
    const folds = 6, dz = (z1 - z0) / folds;
    for (let i = 0; i < folds; i++) {
      const col = i % 2 === 0 ? '#e8e4da' : '#d6d1c6';
      m.addBox('curtain', col, cx + (i % 2 === 0 ? 0.05 : -0.02), F2 + 1.62, z0 + (i + 0.5) * dz, 0.14, 3.16, dz * 0.95);
    }
  };
  addCurtain(15.22, -40.05, -38.65);
  addCurtain(15.22, -33.35, -31.85);

  // 8) Ground-floor Sofa Niche with horizontal slatted wood panel & cushions (V2 f012, f047)
  const slatCols = ['#d8d0c0', '#b8a890', '#8d7860', '#c4b8a4', '#9e8c74'];
  for (let i = 0; i < 8; i++) {
    const sy = 1.05 + i * 0.24;
    m.addBox('slat' + (i % 5), slatCols[i % slatCols.length], 24.48, sy, -33.00, 0.08, 0.20, 5.60);
  }
  m.addBox('sofaBase', '#363a40', 23.92, 0.24, -33.00, 0.98, 0.48, 5.50);
  m.addBox('sofaSeat', '#9c968c', 23.94, 0.54, -33.00, 0.92, 0.14, 5.40);
  for (let pz = -35.2; pz <= -30.8; pz += 0.95) {
    m.addBox('sofaPillow', '#d4cec2', 24.28, 0.80, pz, 0.24, 0.42, 0.62);
  }

  // 9) Ground-floor framed artworks:
  // a) Colorful floral painting on West concrete wall of north corridor (V2 f047)
  m.addBox('corArtFrame', '#2a2c2e', 18.42, 1.85, -37.20, 0.06, 1.05, 1.38);
  m.addBox('corArtBg', '#d8d4c4', 18.45, 1.85, -37.20, 0.03, 0.95, 1.28);
  m.addBox('corArtLeaf', '#5c7c4a', 18.47, 1.75, -37.35, 0.02, 0.48, 0.52);
  m.addBox('corArtPink', '#b8486e', 18.47, 1.98, -37.02, 0.02, 0.34, 0.42);
  // b) Dark framed painting on concrete pier at left in V2 f012 (X=14.96, Z=-27.8)
  m.addBox('lArtFrame', '#3a2a24', 14.98, 2.05, -27.80, 0.06, 1.05, 1.40);
  m.addBox('lArtBg', '#c8c4bc', 15.02, 2.05, -27.80, 0.03, 0.94, 1.28);

  return m;
}
save('raid-bedroom-interior.glb', buildBedroomInterior());

// ============================================================================
// 18) CASCADING BOUGAINVILLEA CLUSTER FOR POOL WALLS (V6 f103, f105, f107)
//     Fuller magenta blooms + dark green foliage spilling down over concrete wall
// ============================================================================
function buildBougCascade() {
  const m = new MeshBuilder();
  let s = 42421;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  // Wide lush foliage spilling forward (+Z) and downward (-Y)
  for (let i = 0; i < 36; i++) {
    const t = i / 35;
    const x = (t - 0.5) * 4.4 + (rnd() - 0.5) * 0.45;
    const spill = 0.25 + 0.75 * Math.sin(t * Math.PI);
    const y = 0.55 - rnd() * 2.15 * spill;
    const z = 0.05 + rnd() * 0.65;
    const col = i % 3 === 0 ? '#1e3a1d' : i % 3 === 1 ? '#2b4f28' : '#376032';
    m.addEllipsoid('leaf' + (i % 3), col, x, y, z, 0.28 + rnd() * 0.26, 0.26 + rnd() * 0.26, 0.20 + rnd() * 0.16, 7, 5, 0.24, 200 + i);
  }
  for (let i = 0; i < 48; i++) {
    const t = (i + 0.5) / 48;
    const x = (t - 0.5) * 4.3 + (rnd() - 0.5) * 0.48;
    const spill = 0.25 + 0.75 * Math.sin(t * Math.PI);
    const y = 0.65 - rnd() * 2.25 * spill;
    const z = 0.18 + rnd() * 0.72;
    const col = i % 3 === 0 ? '#96154a' : i % 3 === 1 ? '#b8205d' : '#d63e7b';
    m.addEllipsoid('bloom' + (i % 3), col, x, y, z, 0.18 + rnd() * 0.20, 0.18 + rnd() * 0.22, 0.16 + rnd() * 0.15, 7, 5, 0.28, 600 + i);
  }
  return m;
}
save('raid-boug-cascade.glb', buildBougCascade());


// ============================================================================
// 19) CURVED ELEVATED DRIVEWAY RAMP (V1 f059, f061, f063, f065, f067)
//     Asfalto curvo + guias acompanhando rampY(x,z) de y=0.00 até y=1.44 m
// ============================================================================
function buildDrivewayRamp() {
  const m = new MeshBuilder();
  const ctrl = [
    [32.3, 10.5], [32.3, 14.5], [32.15, 18.2], [31.55, 21.3], [30.25, 23.9],
    [28.35, 25.9], [25.85, 27.15], [22.90, 27.80], [19.50, 28.05], [16.50, 28.10],
  ];
  const rawPts = sampleCatmullRom(ctrl, 7);
  const arc = [0];
  for (let i = 1; i < rawPts.length; i++) {
    arc.push(arc[i - 1] + Math.hypot(rawPts[i][0] - rawPts[i - 1][0], rawPts[i][1] - rawPts[i - 1][1]));
  }
  const totalLen = arc[arc.length - 1] || 1;
  const elevAtS = (s) => {
    const u = Math.max(0, Math.min(1, s));
    const sm = u * u * (3 - 2 * u);
    return 2.28 * (0.30 * u + 0.70 * sm);
  };

  const halfW = 3.15, curbW = 0.28, curbH = 0.16, gravelOut = 3.6, gravelIn = 1.6;
  const nW = 8;
  const roadGrid = [];
  const curbLTopGrid = [], curbLInGrid = [], gravelLGrid = [];
  const curbRTopGrid = [], curbRInGrid = [], gravelRGrid = [];

  for (let i = 0; i < rawPts.length; i++) {
    const p = rawPts[i];
    const prev = rawPts[Math.max(0, i - 1)];
    const next = rawPts[Math.min(rawPts.length - 1, i + 1)];
    const dx = next[0] - prev[0], dz = next[1] - prev[1];
    const L = Math.hypot(dx, dz) || 1;
    const nx = dz / L, nz = -dx / L;
    const yBase = elevAtS(arc[i] / totalLen) + 0.03;

    const rRow = [];
    for (let j = 0; j <= nW; j++) {
      const f = -1 + (2 * j) / nW;
      rRow.push([p[0] + nx * halfW * f, yBase, p[1] + nz * halfW * f]);
    }
    roadGrid.push(rRow);

    const lx = p[0] + nx * halfW, lz = p[1] + nz * halfW;
    const lox = p[0] + nx * (halfW + curbW), loz = p[1] + nz * (halfW + curbW);
    const lgx = p[0] + nx * (halfW + curbW + gravelOut), lgz = p[1] + nz * (halfW + curbW + gravelOut);

    const rx = p[0] - nx * halfW, rz = p[1] - nz * halfW;
    const rox = p[0] - nx * (halfW + curbW), roz = p[1] - nz * (halfW + curbW);
    const rgx = p[0] - nx * (halfW + curbW + gravelIn), rgz = p[1] - nz * (halfW + curbW + gravelIn);

    curbLTopGrid.push([[lx, yBase + curbH, lz], [lox, yBase + curbH, loz]]);
    curbLInGrid.push([[lx, yBase + curbH, lz], [lx, yBase, lz]]);
    gravelLGrid.push([[lox, yBase + 0.02, loz], [lgx, yBase + 0.04, lgz]]);

    curbRTopGrid.push([[rox, yBase + curbH, roz], [rx, yBase + curbH, rz]]);
    curbRInGrid.push([[rx, yBase, rz], [rx, yBase + curbH, rz]]);
    gravelRGrid.push([[rgx, yBase + 0.03, rgz], [rox, yBase + 0.01, roz]]);
  }

  m.addSmoothGrid('asphalt', '#3c4149', roadGrid);
  m.addSmoothGrid('curbTop', '#c4c7ca', curbLTopGrid);
  m.addSmoothGrid('curbIn',  '#a5a9ae', curbLInGrid);
  m.addSmoothGrid('gravelL', '#b5ada0', gravelLGrid);
  m.addSmoothGrid('curbTop', '#c4c7ca', curbRTopGrid);
  m.addSmoothGrid('curbIn',  '#a5a9ae', curbRInGrid);
  m.addSmoothGrid('gravelR', '#a8a092', gravelRGrid);

  // Smooth elevated Circular Entrance asphalt pad around statue_circle.center = (2.44, 28.16)
  m.addQuad('arrivalPad', '#434850', [-14.0, 2.31, 27.0], [-14.0, 2.31, 44.0], [19.5, 2.31, 44.0], [19.5, 2.31, 27.0]);
  return m;
}
save('raid-driveway-ramp.glb', buildDrivewayRamp());


// ============================================================================
// 20) IPÊ-AMARELO LOW-POLY DO PÁTIO CENTRAL R3 (mansao2-ipe.glb)
//     Tronco 7 lados + 5 galhos + icosaedros facetados (copa verde da vegetação da mansão, flores de buganvília)
// ============================================================================
function buildPatioIpe() {
  const m = new MeshBuilder();
  const bark = '#6e5037'; // C.palmTrunk
  const yellows = ['#477a3c', '#4e6f4f', '#304b34', '#3a5634']; // C.palmLeaf, C.agave, C.agaveDark, folhagem da janela sul da Garagem

  // Helper: Euler XYZ rotation (Three.js default order)
  const rotXYZ = (p, rx, ry, rz) => {
    let [x, y, z] = p;
    if (rx) { const c = Math.cos(rx), s = Math.sin(rx); [y, z] = [y * c - z * s, y * s + z * c]; }
    if (ry) { const c = Math.cos(ry), s = Math.sin(ry); [x, z] = [x * c + z * s, -x * s + z * c]; }
    if (rz) { const c = Math.cos(rz), s = Math.sin(rz); [x, y] = [x * c - y * s, x * s + y * c]; }
    return [x, y, z];
  };

  // Helper: tapered cylinder centered at (cx, cy, cz) with optional (rx, ry, rz)
  const addCyl = (mat, hex, cx, cy, cz, rTop, rBot, h, segs, rx = 0, ry = 0, rz = 0) => {
    const hy = h / 2;
    const xform = (pt) => {
      const r = rotXYZ(pt, rx, ry, rz);
      return [r[0] + cx, r[1] + cy, r[2] + cz];
    };
    const topRing = [], botRing = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      topRing.push(xform([rTop * ca,  hy, rTop * sa]));
      botRing.push(xform([rBot * ca, -hy, rBot * sa]));
    }
    const topC = xform([0, hy, 0]);
    const botC = xform([0, -hy, 0]);
    for (let i = 0; i < segs; i++) {
      const j = (i + 1) % segs;
      m.addTri(mat, hex, botRing[i], topRing[i], topRing[j]);
      m.addTri(mat, hex, botRing[i], topRing[j], botRing[j]);
      m.addTri(mat, hex, topC, topRing[j], topRing[i]);
      m.addTri(mat, hex, botC, botRing[i], botRing[j]);
    }
  };

  // Unit icosahedron (same topology as THREE.IcosahedronGeometry(1, 0))
  const phi = (1 + Math.sqrt(5)) / 2;
  const icoRaw = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
  ].map(([x, y, z]) => { const L = Math.hypot(x, y, z); return [x / L, y / L, z / L]; });
  const icoFaces = [
    [0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],
    [1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],
    [3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],
    [4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1],
  ];

  // Trunk
  addCyl('bark', bark, 0, 1.7, 0, 0.26, 0.42, 3.4, 7);

  // 5 branches
  const branches = [[1.0, 0.2], [-0.9, 0.5], [0.2, -1.0], [-0.3, 0.9], [0.8, -0.6]];
  for (const [dx, dz] of branches) {
    addCyl('bark', bark, dx * 0.7, 3.9, dz * 0.7, 0.08, 0.16, 2.4, 5, dz * 0.55, 0, -dx * 0.55);
  }

  // Copa mais detalhada: volumes maiores + cachos menores de flores amarelas
  const blobs = [
    [0, 5.4, 0, 3.4, 1.35, 3.2, 0], [2.5, 4.9, 0.7, 2.2, 1.0, 2.0, 1], [-2.4, 5.0, -0.5, 2.3, 1.05, 2.1, 2],
    [0.5, 5.0, -2.5, 2.1, 1.0, 2.1, 1], [-0.7, 4.8, 2.5, 2.2, 1.0, 2.0, 3], [1.7, 6.1, -1.3, 1.9, 0.9, 1.8, 3],
    [-1.8, 6.0, 1.4, 1.9, 0.9, 1.8, 1], [0.2, 6.6, 0.3, 2.2, 0.9, 2.1, 0], [3.0, 5.6, -1.6, 1.4, 0.7, 1.3, 2],
    [-2.9, 5.6, 1.5, 1.4, 0.7, 1.3, 3],
    [1.2, 4.55, 1.6, 1.5, 0.75, 1.4, 1], [-1.3, 4.5, -1.7, 1.5, 0.72, 1.4, 2],
    [2.2, 5.7, 1.8, 1.3, 0.65, 1.2, 3], [-2.1, 5.8, -1.9, 1.3, 0.65, 1.2, 0],
    [0.9, 7.15, -0.6, 1.4, 0.62, 1.3, 1], [-0.8, 7.05, 0.7, 1.3, 0.6, 1.25, 3],
    [3.3, 4.7, 0.2, 1.05, 0.55, 1.0, 2], [-3.2, 4.75, -0.3, 1.05, 0.55, 1.0, 1],
  ];
  const flowers = [
    [1.6, 5.9, 1.1, 0.55], [-1.5, 5.8, 1.3, 0.5], [0.4, 6.9, 1.2, 0.48], [-0.3, 6.8, -1.4, 0.5],
    [2.6, 5.2, -0.6, 0.46], [-2.5, 5.3, 0.6, 0.46], [0.8, 4.7, -2.2, 0.42], [-0.9, 4.65, 2.3, 0.42],
    [3.1, 6.0, 0.9, 0.4], [-3.0, 6.1, -0.8, 0.4], [1.9, 6.6, -1.8, 0.44], [-1.7, 6.5, 1.9, 0.44],
    [0.1, 7.45, 0.1, 0.5], [2.4, 4.9, 1.5, 0.38], [-2.3, 4.85, -1.4, 0.38],
  ];
  for (const [dx, dy, dz, sx, sy, sz, k] of blobs) {
    const verts = icoRaw.map(([vx, vy, vz]) => {
      const r = rotXYZ([vx * sx, vy * sy, vz * sz], dx, dz, dy);
      return [r[0] + dx, r[1] + dy, r[2] + dz];
    });
    const mat = 'ipe_' + k;
    const hex = yellows[k];
    for (const [i0, i1, i2] of icoFaces) {
      m.addTri(mat, hex, verts[i0], verts[i1], verts[i2]);
    }
  }
  for (let fi = 0; fi < flowers.length; fi++) {
    const [dx, dy, dz, sc] = flowers[fi];
    const verts = icoRaw.map(([vx, vy, vz]) => {
      const r = rotXYZ([vx * sc, vy * sc * 0.72, vz * sc], fi * 0.4, fi * 0.7, fi * 0.3);
      return [r[0] + dx, r[1] + dy, r[2] + dz];
    });
    const hex = fi % 2 ? '#c43d72' : '#9c1f58'; // flores da buganvília (raid-boug bloom1/bloom2)
    for (const [i0, i1, i2] of icoFaces) m.addTri('ipe_flor', hex, verts[i0], verts[i1], verts[i2]);
  }
  return m;
}
save('mansao2-ipe.glb', buildPatioIpe());


// ============================================================================
// 21) DETALHE DO PÁTIO R3 INTEGRADO (55,4 x 31,0 m) NO TEMA DAS ÁREAS 1 E 2 (mansao2-patio-clima.glb).
//     Só visual: GLB não tem colisão. Cruz centrada em (-5.0, -4.2), 12 escadas laterais.
// ============================================================================
function buildPatioClima() {
  const m = new MeshBuilder();
  const inX0 = -32.70, inX1 = 22.70, inZ0 = -19.70, inZ1 = 11.30;
  const WALL_T = 0.30, REC = 0.20;
  const outX0 = +(inX0 - WALL_T).toFixed(2), outX1 = +(inX1 + WALL_T).toFixed(2);
  const outZ0 = +(inZ0 - WALL_T).toFixed(2), outZ1 = +(inZ1 + WALL_T).toFixed(2);
  const crossX = -5.00, crossZ = -4.20;
  const y0 = 2.66, yLow = 1.90;
  const A = 4.50, endW = 5.60, deckRim = 0.50, stDepth = 1.50;
  const zN0 = -19.30, zN1 = -14.30, zS0 = 5.90, zS1 = 10.90;
  let seed = 20261230;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

  // ---- retângulos do deck (4 cantos com recorte de 0,20 m nos vãos laterais, faixas das escadas de ponta, soleiras) ----
  const decks = [
    // NO
    [inX0 + REC, inZ0, crossX - A, crossZ - A],
    [inX0, inZ0, inX0 + REC, zN0],
    [inX0, zN1,  inX0 + REC, crossZ - A],
    // NE
    [crossX + A, inZ0, inX1 - REC, crossZ - A],
    [inX1 - REC, inZ0, inX1, zN0],
    [inX1 - REC, zN1,  inX1, crossZ - A],
    // SO
    [inX0 + REC, crossZ + A, crossX - A, inZ1],
    [inX0, crossZ + A, inX0 + REC, zS0],
    [inX0, zS1,        inX0 + REC, inZ1],
    // SE
    [crossX + A, crossZ + A, inX1 - REC, inZ1],
    [inX1 - REC, crossZ + A, inX1, zS0],
    [inX1 - REC, zS1,        inX1, inZ1],
    // faixas atrás e ao lado das escadas de ponta (N, S, O, L)
    [crossX - A, inZ0, crossX + A, inZ0 + deckRim],
    [crossX - A, inZ0 + deckRim, crossX - endW / 2, inZ0 + deckRim + stDepth],
    [crossX + endW / 2, inZ0 + deckRim, crossX + A, inZ0 + deckRim + stDepth],
    [crossX - A, inZ1 - deckRim, crossX + A, inZ1],
    [crossX - A, inZ1 - deckRim - stDepth, crossX - endW / 2, inZ1 - deckRim],
    [crossX + endW / 2, inZ1 - deckRim - stDepth, crossX + A, inZ1 - deckRim],
    [inX0, crossZ - A, inX0 + deckRim, crossZ + A],
    [inX0 + deckRim, crossZ - A, inX0 + deckRim + stDepth, crossZ - endW / 2],
    [inX0 + deckRim, crossZ + endW / 2, inX0 + deckRim + stDepth, crossZ + A],
    [inX1 - deckRim, crossZ - A, inX1, crossZ + A],
    [inX1 - deckRim - stDepth, crossZ - A, inX1 - deckRim, crossZ - endW / 2],
    [inX1 - deckRim - stDepth, crossZ + endW / 2, inX1 - deckRim, crossZ + A],
    // soleiras das 6 aberturas não-recuadas (4 N/S + 2 centrais L/O)
    [-16.40, outZ0, -9.50, inZ0], [-0.50, outZ0, 6.40, inZ0],
    [-16.40, inZ1,  -9.50, outZ1], [-0.50, inZ1,  6.40, outZ1],
    [outX0, crossZ - 2.80, inX0, crossZ + 2.80],
    [inX1,  crossZ - 2.80, outX1, crossZ + 2.80],
  ];
  const boardCols = ['#8c4235', '#8c4235', '#ad473a', '#843d31', '#682d23', '#944638'];
  const BW = 0.30, GAP = 0.025, BT = 0.012;
  for (const [x0, z0, x1, z1] of decks) {
    if (x1 - x0 <= 0.01 || z1 - z0 <= 0.01) continue;
    const alongX = (x1 - x0) >= (z1 - z0);
    const a0 = alongX ? x0 : z0, a1 = alongX ? x1 : z1;
    const c0 = alongX ? z0 : x0, c1 = alongX ? z1 : x1;
    const span = c1 - c0;
    const n = Math.max(1, Math.round(span / BW));
    const w = span / n;
    for (let i = 0; i < n; i++) {
      const p0 = c0 + i * w + GAP / 2, p1 = c0 + (i + 1) * w - GAP / 2;
      const off = rnd() * 2.4;
      const cuts = [a0];
      for (let t = a0 + 2.4 - off; t < a1 - 0.6; t += 2.4) cuts.push(t);
      cuts.push(a1);
      for (let k = 0; k < cuts.length - 1; k++) {
        const q0 = cuts[k] + (k > 0 ? GAP / 2 : 0), q1 = cuts[k + 1] - (k < cuts.length - 2 ? GAP / 2 : 0);
        const col = boardCols[Math.floor(rnd() * boardCols.length)];
        const yc = y0 + BT / 2 - 0.002;
        if (alongX) m.addBox('deck' + col.slice(1), col, (q0 + q1) / 2, yc, (p0 + p1) / 2, q1 - q0, BT, p1 - p0);
        else m.addBox('deck' + col.slice(1), col, (p0 + p1) / 2, yc, (q0 + q1) / 2, p1 - p0, BT, q1 - q0);
      }
    }
  }

  // ---- piso de pedra cinza (deck da piscina) nos 4 braços, com juntas de dilatação, fora das escadas ----
  const stoneBase = '#7f858b', joint = '#767c83';
  const gy = yLow + 0.006;
  const arms = [
    [crossX - A, inZ0 + 2.0, crossX + A, crossZ - A, 'z'], // Norte
    [crossX - A, crossZ + A, crossX + A, inZ1 - 2.0, 'z'], // Sul
    [inX0 + 2.0, crossZ - A, crossX - A, crossZ + A, 'x'], // Oeste
    [crossX + A, crossZ - A, inX1 - 2.0, crossZ + A, 'x'], // Leste
  ];
  const latX = [crossX - 19.60, crossX - 10.60, crossX + 10.60, crossX + 19.60];
  const latZ = [crossZ - 9.00, crossZ + 9.00];
  const lat = [];
  for (const xc of latX) {
    lat.push([xc - 2.5, crossZ - A, xc + 2.5, crossZ - A + 1.5]);
    lat.push([xc - 2.5, crossZ + A - 1.5, xc + 2.5, crossZ + A]);
  }
  for (const zc of latZ) {
    lat.push([crossX - A, zc - 2.5, crossX - A + 1.5, zc + 2.5]);
    lat.push([crossX + A - 1.5, zc - 2.5, crossX + A, zc + 2.5]);
  }
  const sub = (rect, cuts) => {
    let parts = [rect];
    for (const c of cuts) {
      const next = [];
      for (const r of parts) {
        const ix0 = Math.max(r[0], c[0]), iz0 = Math.max(r[1], c[1]), ix1 = Math.min(r[2], c[2]), iz1 = Math.min(r[3], c[3]);
        if (ix0 >= ix1 || iz0 >= iz1) { next.push(r); continue; }
        if (r[0] < ix0) next.push([r[0], r[1], ix0, r[3]]);
        if (ix1 < r[2]) next.push([ix1, r[1], r[2], r[3]]);
        if (r[1] < iz0) next.push([ix0, r[1], ix1, iz0]);
        if (iz1 < r[3]) next.push([ix0, iz1, ix1, r[3]]);
      }
      parts = next;
    }
    return parts;
  };
  const stoneRects = [];
  for (const [x0, z0, x1, z1, axis] of arms) for (const r of sub([x0, z0, x1, z1], lat)) stoneRects.push([...r, axis]);
  for (const [x0, z0, x1, z1, axis] of stoneRects) {
    m.addBox('stone', stoneBase, (x0 + x1) / 2, gy, (z0 + z1) / 2, x1 - x0, 0.008, z1 - z0);
    const step = 1.8;
    if (axis === 'z') {
      for (let x = crossX - 18; x < x1 - 0.02; x += step) {
        if (x < x0 + 0.02) continue;
        m.addBox('joint', joint, x, gy + 0.0045, (z0 + z1) / 2, 0.06, 0.003, z1 - z0);
      }
    } else {
      for (let z = crossZ - 18; z < z1 - 0.02; z += step) {
        if (z < z0 + 0.02) continue;
        m.addBox('joint', joint, (x0 + x1) / 2, gy + 0.0045, z, x1 - x0, 0.003, 0.06);
      }
    }
  }

  // ---- caminhos de placas de concreto claro (C.concreteLight), simétricos ----
  const slabCols = ['#c2c6ca', '#c2c6ca', '#bcc0c4', '#c7cbce'];
  const sy = yLow + 0.022;
  const slab = (x, z, sx, sz) => {
    const col = slabCols[Math.floor(rnd() * slabCols.length)];
    m.addBox('slab' + col.slice(1), col, x, sy, z, sx, 0.024, sz);
  };
  const pitch = 0.85;
  const row = (a, b, place) => {
    const len = b - a;
    const n = Math.max(1, Math.floor((len + 0.25) / pitch));
    const used = n * pitch - 0.25;
    const start = a + (len - used) / 2;
    for (let i = 0; i < n; i++) place(start + i * pitch + 0.3);
  };
  for (const [za, zb] of [[inZ0 + 2.1, crossZ - A], [crossZ + A, inZ1 - 2.1]]) row(za, zb, (z) => slab(crossX, z, 1.2, 0.6));
  for (const [xa, xb] of [[inX0 + 2.1, crossX - A], [crossX + A, inX1 - 2.1]]) row(xa, xb, (x) => slab(x, crossZ, 0.6, 1.2));
  for (const zc of latZ) {
    for (const [xa, xb] of [[crossX - A + 1.5, crossX - 0.6], [crossX + 0.6, crossX + A - 1.5]]) row(xa, xb, (x) => slab(x, zc, 0.6, 1.2));
  }
  for (const xc of latX) {
    for (const [za, zb] of [[crossZ - A + 1.5, crossZ - 0.6], [crossZ + 0.6, crossZ + A - 1.5]]) row(za, zb, (z) => slab(xc, z, 1.2, 0.6));
  }
  // quadrado central pavimentado (9,0 x 9,0 m)
  {
    const x0 = crossX - A, x1 = crossX + A, z0 = crossZ - A, z1 = crossZ + A;
    m.addBox('paveJoint', '#767c83', crossX, yLow + 0.008, crossZ, x1 - x0, 0.01, z1 - z0);
    const nx = 8, nz = 8, j = 0.04;
    const wx = (x1 - x0) / nx, wz = (z1 - z0) / nz;
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
      const sx0 = x0 + i * wx + j / 2, sz0 = z0 + k * wz + j / 2;
      const mx = sx0 + (wx - j) / 2, mz = sz0 + (wz - j) / 2;
      if (Math.abs(mx - crossX) < 0.75 && Math.abs(mz - crossZ) < 0.75) continue;
      const col = slabCols[(i * 3 + k * 5 + Math.floor(rnd() * 2)) % slabCols.length];
      m.addBox('pave' + col.slice(1), col, mx, yLow + 0.02, mz, wx - j, 0.02, wz - j);
    }
  }
  return m;
}
save('mansao2-patio-clima.glb', buildPatioClima());
