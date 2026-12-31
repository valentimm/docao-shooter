// ============================================================
//  build-shipment-models.mjs — Gera GLBs leves para Desembarque do Toucinho
//  (tambores cilíndricos em pé e deitado, grade de tubos ocos de artilharia,
//   rodas militares do jipe Willys)
//  Uso: node tools/build-shipment-models.mjs
// ============================================================
import fs from 'fs';
import path from 'path';

const OUT_DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../assets/maps/shipment');
fs.mkdirSync(OUT_DIR, { recursive: true });

// Helper: accumulate triangles per named material (hex color)
class MeshBuilder {
  constructor() { this.groups = new Map(); }
  _g(name, hex) {
    if (!this.groups.has(name)) this.groups.set(name, { name, hex, pos: [], nrm: [], idx: [] });
    return this.groups.get(name);
  }
  addTri(name, hex, a, b, c) {
    const g = this._g(name, hex);
    const ux = b[0]-a[0], uy = b[1]-a[1], uz = b[2]-a[2];
    const vx = c[0]-a[0], vy = c[1]-a[1], vz = c[2]-a[2];
    let nx = uy*vz - uz*vy, ny = uz*vx - ux*vz, nz = ux*vy - uy*vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len; ny /= len; nz /= len;
    const base = g.pos.length / 3;
    g.pos.push(...a, ...b, ...c);
    g.nrm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
    g.idx.push(base, base + 1, base + 2);
  }
  addQuad(name, hex, a, b, c, d) {
    this.addTri(name, hex, a, b, c);
    this.addTri(name, hex, a, c, d);
  }
  // Box centered at (cx,cy,cz) with size (sx,sy,sz)
  addBox(name, hex, cx, cy, cz, sx, sy, sz) {
    const x0=cx-sx/2, x1=cx+sx/2, y0=cy-sy/2, y1=cy+sy/2, z0=cz-sz/2, z1=cz+sz/2;
    this.addQuad(name, hex, [x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]); // +Z
    this.addQuad(name, hex, [x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]); // -Z
    this.addQuad(name, hex, [x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]); // +X
    this.addQuad(name, hex, [x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]); // -X
    this.addQuad(name, hex, [x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]); // +Y
    this.addQuad(name, hex, [x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]); // -Y
  }
  // Cylinder along axis ('y' | 'x' | 'z') centered at (cx,cy,cz)
  addCyl(name, hex, cx, cy, cz, r, len, segs = 16, axis = 'y', cap0 = true, cap1 = true) {
    const pt = (a, rad, t) => {
      const ca = Math.cos(a) * rad, sa = Math.sin(a) * rad;
      if (axis === 'y') return [cx + ca, cy + t, cz + sa];
      if (axis === 'x') return [cx + t, cy + ca, cz + sa];
      return [cx + ca, cy + sa, cz + t];
    };
    const h = len / 2;
    const g = this._g(name, hex);
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const p00 = pt(a0, r, -h), p10 = pt(a1, r, -h);
      const p01 = pt(a0, r, +h), p11 = pt(a1, r, +h);
      // Outward winding depends on axis handedness
      if (axis === 'y') this.addQuad(name, hex, p00, p01, p11, p10);
      else if (axis === 'x') this.addQuad(name, hex, p00, p10, p11, p01);
      else this.addQuad(name, hex, p00, p10, p11, p01);
      if (cap0) {
        const c0 = pt(0, 0, -h);
        if (axis === 'y') this.addTri(name, hex, c0, p00, p10);
        else this.addTri(name, hex, c0, p10, p00);
      }
      if (cap1) {
        const c1 = pt(0, 0, +h);
        if (axis === 'y') this.addTri(name, hex, c1, p11, p01);
        else this.addTri(name, hex, c1, p01, p11);
      }
    }
  }
  // Hollow tube along axis ('x' | 'y' | 'z') with outer radius rOut and inner radius rIn
  addHollowTube(nameOuter, hexOuter, nameInner, hexInner, cx, cy, cz, rOut, rIn, len, segs = 12, axis = 'x') {
    const pt = (a, rad, t) => {
      const ca = Math.cos(a) * rad, sa = Math.sin(a) * rad;
      if (axis === 'y') return [cx + ca, cy + t, cz + sa];
      if (axis === 'x') return [cx + t, cy + ca, cz + sa];
      return [cx + ca, cy + sa, cz + t];
    };
    const h = len / 2;
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const o00 = pt(a0, rOut, -h), o10 = pt(a1, rOut, -h);
      const o01 = pt(a0, rOut, +h), o11 = pt(a1, rOut, +h);
      const i00 = pt(a0, rIn, -h),  i10 = pt(a1, rIn, -h);
      const i01 = pt(a0, rIn, +h),  i11 = pt(a1, rIn, +h);
      // Outer shell
      this.addQuad(nameOuter, hexOuter, o00, o10, o11, o01);
      // Inner dark shell (reversed winding)
      this.addQuad(nameInner, hexInner, i00, i01, i11, i10);
      // End rings at -h and +h
      this.addQuad(nameOuter, hexOuter, o00, i00, i10, o10);
      this.addQuad(nameOuter, hexOuter, o01, o11, i11, i01);
    }
  }
  toGLB() {
    const hexToRgb = (hex) => {
      const n = parseInt(hex.replace('#',''), 16);
      // sRGB -> linear for glTF baseColorFactor
      const lin = (c) => Math.pow(c / 255, 2.2);
      return [lin((n>>16)&255), lin((n>>8)&255), lin(n&255), 1.0];
    };
    const buffers = [];
    let byteOffset = 0;
    const bufferViews = [];
    const accessors = [];
    const materials = [];
    const meshes = [];
    const nodes = [];
    const pushBuf = (typedArr, target) => {
      const raw = Buffer.from(typedArr.buffer, typedArr.byteOffset, typedArr.byteLength);
      const pad = (4 - (raw.length % 4)) % 4;
      const chunk = pad ? Buffer.concat([raw, Buffer.alloc(pad)]) : raw;
      const bvIdx = bufferViews.length;
      bufferViews.push({ buffer: 0, byteOffset, byteLength: raw.length, ...(target ? { target } : {}) });
      byteOffset += chunk.length;
      buffers.push(chunk);
      return bvIdx;
    };
    for (const g of this.groups.values()) {
      const matIdx = materials.length;
      materials.push({
        name: g.name,
        pbrMetallicRoughness: { baseColorFactor: hexToRgb(g.hex), metallicFactor: 0.05, roughnessFactor: 0.85 },
      });
      const posArr = new Float32Array(g.pos);
      const nrmArr = new Float32Array(g.nrm);
      const idxArr = posArr.length / 3 > 65535 ? new Uint32Array(g.idx) : new Uint16Array(g.idx);
      const minP = [Infinity, Infinity, Infinity], maxP = [-Infinity, -Infinity, -Infinity];
      for (let i = 0; i < posArr.length; i += 3) {
        for (let k = 0; k < 3; k++) {
          if (posArr[i+k] < minP[k]) minP[k] = posArr[i+k];
          if (posArr[i+k] > maxP[k]) maxP[k] = posArr[i+k];
        }
      }
      const bvPos = pushBuf(posArr, 34962);
      const bvNrm = pushBuf(nrmArr, 34962);
      const bvIdx = pushBuf(idxArr, 34963);
      const accPos = accessors.length;
      accessors.push({ bufferView: bvPos, componentType: 5126, count: posArr.length / 3, type: 'VEC3', min: minP, max: maxP });
      const accNrm = accessors.length;
      accessors.push({ bufferView: bvNrm, componentType: 5126, count: nrmArr.length / 3, type: 'VEC3' });
      const accIdx = accessors.length;
      accessors.push({ bufferView: bvIdx, componentType: idxArr instanceof Uint32Array ? 5125 : 5123, count: idxArr.length, type: 'SCALAR' });
      const meshIdx = meshes.length;
      meshes.push({ name: g.name, primitives: [{ attributes: { POSITION: accPos, NORMAL: accNrm }, indices: accIdx, material: matIdx }] });
      nodes.push({ name: g.name, mesh: meshIdx });
    }
    const binBuf = Buffer.concat(buffers);
    const gltf = {
      asset: { version: '2.0', generator: 'build-shipment-models.mjs' },
      scene: 0,
      scenes: [{ nodes: nodes.map((_, i) => i) }],
      nodes, meshes, materials, accessors, bufferViews,
      buffers: [{ byteLength: binBuf.length }],
    };
    let jsonBuf = Buffer.from(JSON.stringify(gltf), 'utf8');
    const jPad = (4 - (jsonBuf.length % 4)) % 4;
    if (jPad) jsonBuf = Buffer.concat([jsonBuf, Buffer.alloc(jPad, 0x20)]);
    const totalLen = 12 + 8 + jsonBuf.length + 8 + binBuf.length;
    const header = Buffer.alloc(12);
    header.writeUInt32LE(0x46546C67, 0); // 'glTF'
    header.writeUInt32LE(2, 4);
    header.writeUInt32LE(totalLen, 8);
    const jHdr = Buffer.alloc(8); jHdr.writeUInt32LE(jsonBuf.length, 0); jHdr.writeUInt32LE(0x4E4F534A, 4);
    const bHdr = Buffer.alloc(8); bHdr.writeUInt32LE(binBuf.length, 0);  bHdr.writeUInt32LE(0x004E4942, 4);
    return Buffer.concat([header, jHdr, jsonBuf, bHdr, binBuf]);
  }
}

// 1) Standing military drum (radius 0.34, height 1.02, Y=0 at bottom)
{
  const mb = new MeshBuilder();
  mb.addCyl('body', '#3b4f34', 0, 0.51, 0, 0.33, 1.00, 12, 'y');
  // 2 rolling hoops + top/bottom rims
  mb.addCyl('rim', '#2d3d27', 0, 0.34, 0, 0.355, 0.05, 12, 'y', false, false);
  mb.addCyl('rim', '#2d3d27', 0, 0.68, 0, 0.355, 0.05, 12, 'y', false, false);
  mb.addCyl('rim', '#2d3d27', 0, 0.025, 0, 0.348, 0.05, 12, 'y');
  mb.addCyl('rim', '#2d3d27', 0, 0.995, 0, 0.348, 0.05, 12, 'y');
  // Bung cap on top
  mb.addCyl('cap', '#5c6654', 0.14, 1.025, 0.08, 0.045, 0.03, 8, 'y');
  fs.writeFileSync(path.join(OUT_DIR, 'drum-standing.glb'), mb.toGLB());
}

// 2) Lying military drum (along X axis, radius 0.34, length 1.02, resting on Y=0)
{
  const mb = new MeshBuilder();
  mb.addCyl('body', '#3b4f34', 0, 0.35, 0, 0.33, 1.00, 10, 'x');
  mb.addCyl('rim', '#2d3d27', -0.17, 0.35, 0, 0.355, 0.05, 10, 'x', false, false);
  mb.addCyl('rim', '#2d3d27', +0.17, 0.35, 0, 0.355, 0.05, 10, 'x', false, false);
  mb.addCyl('rim', '#2d3d27', -0.485, 0.35, 0, 0.348, 0.05, 10, 'x');
  mb.addCyl('rim', '#2d3d27', +0.485, 0.35, 0, 0.348, 0.05, 10, 'x');
  fs.writeFileSync(path.join(OUT_DIR, 'drum-lying.glb'), mb.toGLB());
}

// 3) Artillery tube rack (2 rows x 6 hollow round olive-green tubes along X axis, unit length along Z = 1.0 -> scaled per crate!)
//    Centered at X=0, Z=0, Y=0 at bottom. Default dimensions: width(X)=3.0m (tube length), depth(Z)=4.2m (6 tubes), height(Y)=1.45m (2 rows)
{
  const mb = new MeshBuilder();
  const tubeLen = 2.90, rOut = 0.285, rIn = 0.225;
  const cols = 6, rows = 2;
  const spacingZ = 0.63, spacingY = 0.59;
  const zStart = -((cols - 1) * spacingZ) / 2;
  // Wooden base slats & top frame & corner posts
  mb.addBox('wood', '#8d6e47', 0, 0.06, 0, tubeLen + 0.14, 0.12, cols * spacingZ + 0.22);
  mb.addBox('wood', '#8d6e47', 0, 1.38, 0, tubeLen + 0.14, 0.10, cols * spacingZ + 0.22);
  for (const sz of [-1, 1]) {
    const pz = sz * (cols * spacingZ / 2 + 0.06);
    mb.addBox('woodDk', '#6f5334', 0, 0.72, pz, tubeLen + 0.16, 1.38, 0.10);
  }
  for (const sx of [-1, 1]) {
    const px = sx * (tubeLen / 2 - 0.08);
    mb.addBox('woodDk', '#6f5334', px, 0.72, -(cols*spacingZ/2 + 0.06), 0.14, 1.38, 0.14);
    mb.addBox('woodDk', '#6f5334', px, 0.72, +(cols*spacingZ/2 + 0.06), 0.14, 1.38, 0.14);
  }
  // 2 rows x 6 hollow round tubes (axis X -> round open mouths face -X and +X!)
  for (let r = 0; r < rows; r++) {
    const ty = 0.12 + rOut + r * spacingY;
    for (let c = 0; c < cols; c++) {
      const tz = zStart + c * spacingZ;
      mb.addHollowTube('tube', (c + r) % 2 ? '#596348' : '#657052', 'inside', '#1f231a', 0, ty, tz, rOut, rIn, tubeLen, 10, 'x');
    }
  }
  fs.writeFileSync(path.join(OUT_DIR, 'tube-rack.glb'), mb.toGLB());
}

// 4) Military Jeep wheel (axis Z -> wheel rolls along X, radius 0.41, width 0.24, centered at Y=0.41)
{
  const mb = new MeshBuilder();
  mb.addCyl('tire', '#222422', 0, 0.41, 0, 0.41, 0.24, 12, 'z');
  mb.addCyl('rim',  '#4b563a', 0, 0.41, 0, 0.23, 0.26, 12, 'z');
  mb.addCyl('hub',  '#2c3322', 0, 0.41, 0, 0.09, 0.28, 8,  'z');
  fs.writeFileSync(path.join(OUT_DIR, 'jeep-wheel.glb'), mb.toGLB());
}

for (const f of ['drum-standing.glb', 'drum-lying.glb', 'tube-rack.glb', 'jeep-wheel.glb']) {
  const st = fs.statSync(path.join(OUT_DIR, f));
  console.log('wrote', f, st.size, 'bytes');
}
