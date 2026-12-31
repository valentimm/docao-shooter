// Gera os dois GLBs arquitetônicos leves da fatia Heliponto do Skyline (BO6)
// a partir das coordenadas exatas de skyline_decalque_v3.json (deslocadas por DX=+27.5, DZ=+1.5).
// Uso: node tools/build-skyline-heliponto-glb.mjs
import fs from 'node:fs';
import path from 'node:path';

const DX = 0, DZ = 0;
const mx = (x) => x + DX;
const mz = (z) => z + DZ;

function srgbToLinear(c) {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}
function hexToLinearRGBA(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  return [
    srgbToLinear(((n >> 16) & 255) / 255),
    srgbToLinear(((n >> 8) & 255) / 255),
    srgbToLinear((n & 255) / 255),
    1.0,
  ];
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
    // Espelha Z direto na geometria preservando winding CCW e normais pra fora!
    a = [a[0], a[1], -a[2]];
    const tb = [c[0], c[1], -c[2]];
    const tc = [b[0], b[1], -b[2]];
    b = tb; c = tc;
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len; ny /= len; nz /= len;
    const bk = this.bucket(hex);
    const base = bk.pos.length / 3;
    bk.pos.push(...a, ...b, ...c);
    bk.norm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
    bk.idx.push(base, base + 1, base + 2);
  }
  addTriNorm(hex, a, b, c, n) {
    a = [a[0], a[1], -a[2]];
    const tb = [c[0], c[1], -c[2]];
    const tc = [b[0], b[1], -b[2]];
    b = tb; c = tc;
    const len = Math.hypot(n[0], n[1], n[2]) || 1;
    const nx = n[0] / len, ny = n[1] / len, nz = n[2] / len;
    const bk = this.bucket(hex);
    const base = bk.pos.length / 3;
    bk.pos.push(...a, ...b, ...c);
    bk.norm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
    bk.idx.push(base, base + 1, base + 2);
  }
  addQuadNorm(hex, a, b, c, d, n) {
    // R5_OPT_QUAD: 4 shared vertices instead of 6
    const p0 = [a[0], a[1], -a[2]], p1 = [d[0], d[1], -d[2]], p2 = [c[0], c[1], -c[2]], p3 = [b[0], b[1], -b[2]];
    const len = Math.hypot(n[0], n[1], n[2]) || 1;
    const nx = n[0] / len, ny = n[1] / len, nz = n[2] / len;
    const bk = this.bucket(hex);
    const base = bk.pos.length / 3;
    bk.pos.push(...p0, ...p1, ...p2, ...p3);
    bk.norm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz, nx, ny, nz);
    bk.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  addQuad(hex, a, b, c, d) {
    // R5_OPT_QUAD: 4 shared vertices instead of 6 (with Z-mirror winding preserved)
    const p0 = [a[0], a[1], -a[2]], p1 = [d[0], d[1], -d[2]], p2 = [c[0], c[1], -c[2]], p3 = [b[0], b[1], -b[2]];
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len; ny /= len; nz /= len;
    const bk = this.bucket(hex);
    const base = bk.pos.length / 3;
    bk.pos.push(...p0, ...p1, ...p2, ...p3);
    bk.norm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz, nx, ny, nz);
    bk.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  flushFlatRects() {
    // R5_OPT_QUAD: greedy 2D coplanar merge of adjacent horizontal (+Y) floor rects with same hex & y
    const EPS = 0.012;
    let before = 0, after = 0;
    if (!this.flatRects) return;
    for (const [key, list] of this.flatRects.entries()) {
      const [hex, yStr] = key.split('|');
      const y = Number(yStr);
      before += list.length;
      // Pass 1: merge along X where z0,z1 match and x1 ≈ next.x0
      list.sort((a, b) => (Math.abs(a[2] - b[2]) > EPS ? a[2] - b[2] : a[0] - b[0]));
      const passX = [];
      for (const r of list) {
        const last = passX[passX.length - 1];
        if (last && Math.abs(last[2] - r[2]) <= EPS && Math.abs(last[3] - r[3]) <= EPS && Math.abs(last[1] - r[0]) <= EPS) {
          last[1] = Math.max(last[1], r[1]);
        } else {
          passX.push([...r]);
        }
      }
      // Pass 2: merge along Z where x0,x1 match and z1 ≈ next.z0
      passX.sort((a, b) => (Math.abs(a[0] - b[0]) > EPS ? a[0] - b[0] : a[2] - b[2]));
      const passZ = [];
      for (const r of passX) {
        const last = passZ[passZ.length - 1];
        if (last && Math.abs(last[0] - r[0]) <= EPS && Math.abs(last[1] - r[1]) <= EPS && Math.abs(last[3] - r[2]) <= EPS) {
          last[3] = Math.max(last[3], r[3]);
        } else {
          passZ.push(r);
        }
      }
      after += passZ.length;
      for (const [x0, x1, z0, z1] of passZ) {
        this.addQuad(hex, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]);
      }
    }
    this.flatRects.clear();
    if (before > 0) console.log('Coplanar floor merge:', before, '->', after, 'quads');
  }
  addBox(hex, x0, y0, z0, x1, y1, z1) {
    // R3_OPT_ADDBOX: omit hidden bottom/micro-side faces on ultra-thin floor/rug/gravel layers (cuts >55% tris in floor GLB!)
    const dy = y1 - y0;
    const isFlatFloor = dy > 0 && dy <= 0.028 && ((y0 >= -0.02 && y1 <= 0.12) || (y0 >= 3.58 && y1 <= 3.72));
    if (isFlatFloor) {
      const yq = Math.round(y1 * 1000) / 1000;
      const k = hex.toLowerCase() + '|' + yq;
      if (!this.flatRects) this.flatRects = new Map();
      let arr = this.flatRects.get(k);
      if (!arr) { arr = []; this.flatRects.set(k, arr); }
      arr.push([Math.min(x0, x1), Math.max(x0, x1), Math.min(z0, z1), Math.max(z0, z1)]);
      return;
    }
    // +Y
    this.addQuad(hex, [x0,y1,z1], [x1,y1,z1], [x1,y1,z0], [x0,y1,z0]);
    // -Y (skip if resting flush on floor slab)
    if (!(dy <= 0.08 && ((y0 >= -0.01 && y0 <= 0.05) || (y0 >= 3.59 && y0 <= 3.65)))) {
      this.addQuad(hex, [x0,y0,z0], [x1,y0,z0], [x1,y0,z1], [x0,y0,z1]);
    }
    // +X
    this.addQuad(hex, [x1,y0,z1], [x1,y0,z0], [x1,y1,z0], [x1,y1,z1]);
    // -X
    this.addQuad(hex, [x0,y0,z0], [x0,y0,z1], [x0,y1,z1], [x0,y1,z0]);
    // +Z
    this.addQuad(hex, [x0,y0,z1], [x1,y0,z1], [x1,y1,z1], [x0,y1,z1]);
    // -Z
    this.addQuad(hex, [x1,y0,z0], [x0,y0,z0], [x0,y1,z0], [x1,y1,z0]);
  }
  // Extrude 2D polygon (CCW in XZ, looking down from +Y: note in right-handed Y-up, +X right, +Z toward viewer, so CCW in (x, -z) = CW in (x, z))
  addPolyPrism(hex, pts, y0, y1) {
    // Ensure signed area in (x, z) is negative (so outward normals point out when Y is up)
    let area = 0;
    for (let i = 0; i < pts.length; i++) {
      const [x1, z1] = pts[i], [x2, z2] = pts[(i + 1) % pts.length];
      area += (x1 * z2 - x2 * z1);
    }
    const p = area > 0 ? [...pts].reverse() : pts;
    // Centroid fan for top & bottom (works for convex / star-shaped polygons)
    let cx = 0, cz = 0;
    for (const [x, z] of p) { cx += x; cz += z; }
    cx /= p.length; cz /= p.length;
    for (let i = 0; i < p.length; i++) {
      const [x1, z1] = p[i], [x2, z2] = p[(i + 1) % p.length];
      // Top (+Y)
      this.addTri(hex, [cx, y1, cz], [x1, y1, z1], [x2, y1, z2]);
      // Bottom (-Y)
      this.addTri(hex, [cx, y0, cz], [x2, y0, z2], [x1, y0, z1]);
      // Side
      this.addQuad(hex, [x1, y0, z1], [x2, y0, z2], [x2, y1, z2], [x1, y1, z1]);
    }
  }
  // Flat ring/arc on Y plane (for circular helipad & yellow bands)
  addAnnulusArc(hex, cx, cz, rIn, rOut, y0, y1, a0, a1, segs = 40) {
    // R4_OPT_ARC: 28 segments is visually identical to 48-52 and saves ~42% tris
    segs = Math.min(segs, 28);
    for (let i = 0; i < segs; i++) {
      const t0 = a0 + (a1 - a0) * (i / segs);
      const t1 = a0 + (a1 - a0) * ((i + 1) / segs);
      const c0 = Math.cos(t0), s0 = Math.sin(t0), c1 = Math.cos(t1), s1 = Math.sin(t1);
      const p00 = [cx + rIn * c0, y1, cz + rIn * s0];
      const p10 = [cx + rOut * c0, y1, cz + rOut * s0];
      const p11 = [cx + rOut * c1, y1, cz + rOut * s1];
      const p01 = [cx + rIn * c1, y1, cz + rIn * s1];
      // Top face (+Y): check normal
      this.addQuad(hex, p00, p01, p11, p10);
      if (y1 - y0 > 0.002) {
        const b00 = [p00[0], y0, p00[2]], b10 = [p10[0], y0, p10[2]], b11 = [p11[0], y0, p11[2]], b01 = [p01[0], y0, p01[2]];
        // Outer wall
        this.addQuad(hex, b10, b11, p11, p10);
        // Inner wall
        this.addQuad(hex, b01, b00, p00, p01);
      }
    }
  }
  // Angled strut / beam between two 3D points p0 and p1 with cross-section (w, h)
  addBeam3D(hex, p0, p1, w, h) {
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2];
    const L = Math.hypot(dx, dy, dz) || 1;
    const fx = dx / L, fy = dy / L, fz = dz / L;
    // Right vector = normalize(cross(forward, up(0,1,0)))
    let rx = -fz, ry = 0, rz = fx;
    let rL = Math.hypot(rx, ry, rz);
    if (rL < 1e-4) { rx = 1; ry = 0; rz = 0; rL = 1; }
    rx /= rL; rz /= rL;
    // Local up = cross(right, forward)
    const ux = ry * fz - rz * fy;
    const uy = rz * fx - rx * fz;
    const uz = rx * fy - ry * fx;
    const hw = w / 2, hh = h / 2;
    const ring = (p) => [
      [p[0] - rx * hw - ux * hh, p[1] - ry * hw - uy * hh, p[2] - rz * hw - uz * hh],
      [p[0] + rx * hw - ux * hh, p[1] + ry * hw - uy * hh, p[2] + rz * hw - uz * hh],
      [p[0] + rx * hw + ux * hh, p[1] + ry * hw + uy * hh, p[2] + rz * hw + uz * hh],
      [p[0] - rx * hw + ux * hh, p[1] - ry * hw + uy * hh, p[2] - rz * hw + uz * hh],
    ];
    const a = ring(p0), b = ring(p1);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      this.addQuad(hex, a[i], a[j], b[j], b[i]);
    }
    this.addQuad(hex, a[3], a[2], a[1], a[0]);
    this.addQuad(hex, b[0], b[1], b[2], b[3]);
  }
  // Sloped balustrade wall running along X from x0 to x1, thickness z0..z1, bottom yBot(x), top yTop(x)
  addSlopedWallX(hex, x0, x1, z0, z1, y0Bot, y0Top, y1Bot, y1Top) {
    const f0 = [x0, y0Bot, z1], f1 = [x1, y1Bot, z1], f2 = [x1, y1Top, z1], f3 = [x0, y0Top, z1];
    const b0 = [x0, y0Bot, z0], b1 = [x1, y1Bot, z0], b2 = [x1, y1Top, z0], b3 = [x0, y0Top, z0];
    this.addQuad(hex, f0, f1, f2, f3); // +Z
    this.addQuad(hex, b1, b0, b3, b2); // -Z
    this.addQuad(hex, f3, f2, b2, b3); // Top sloped
    this.addQuad(hex, b0, b1, f1, f0); // Bottom
    this.addQuad(hex, b0, f0, f3, b3); // -X end
    this.addQuad(hex, f1, b1, b2, f2); // +X end
  }
  // Tapered cylinder / cone frustum along Y
  addFrustum(hex, cx, cz, y0, y1, r0, r1, segs = 10) {
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      const b0 = [cx + r0 * c0, y0, cz + r0 * s0];
      const b1 = [cx + r0 * c1, y0, cz + r0 * s1];
      const t1 = [cx + r1 * c1, y1, cz + r1 * s1];
      const t0 = [cx + r1 * c0, y1, cz + r1 * s0];
      this.addQuad(hex, b0, t0, t1, b1);
      if (r1 > 0.001) this.addTri(hex, [cx, y1, cz], t1, t0);
      if (r0 > 0.001) this.addTri(hex, [cx, y0, cz], b0, b1);
    }
  }
  toGLB() {
    this.flushFlatRects();
    const chunks = [];
    let byteOffset = 0;
    const bufferViews = [];
    const accessors = [];
    const materials = [];
    const meshes = [];
    const nodes = [];

    const pushBuf = (buf, target) => {
      const pad = (4 - (buf.length % 4)) % 4;
      const padded = pad ? Buffer.concat([buf, Buffer.alloc(pad)]) : buf;
      const bvIdx = bufferViews.length;
      bufferViews.push({ buffer: 0, byteOffset, byteLength: buf.length, ...(target ? { target } : {}) });
      chunks.push(padded);
      byteOffset += padded.length;
      return bvIdx;
    };

    for (const [hex, bk] of this.byColor.entries()) {
      if (!bk.idx.length) continue;
      const matIdx = materials.length;
      materials.push({
        name: 'mat_' + hex.slice(1),
        pbrMetallicRoughness: { baseColorFactor: hexToLinearRGBA(hex), metallicFactor: 0.0, roughnessFactor: 0.85 },
      });

      const posArr = new Float32Array(bk.pos);
      const normArr = new Float32Array(bk.norm);
      const idxArr = new Uint32Array(bk.idx);

      let minX = Infinity, minY = Infinity, minZ = Infinity;
      let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
      for (let i = 0; i < posArr.length; i += 3) {
        if (posArr[i] < minX) minX = posArr[i]; if (posArr[i] > maxX) maxX = posArr[i];
        if (posArr[i+1] < minY) minY = posArr[i+1]; if (posArr[i+1] > maxY) maxY = posArr[i+1];
        if (posArr[i+2] < minZ) minZ = posArr[i+2]; if (posArr[i+2] > maxZ) maxZ = posArr[i+2];
      }

      const posBv = pushBuf(Buffer.from(posArr.buffer), 34962);
      const normBv = pushBuf(Buffer.from(normArr.buffer), 34962);
      const idxBv = pushBuf(Buffer.from(idxArr.buffer), 34963);

      const posAcc = accessors.length;
      accessors.push({ bufferView: posBv, componentType: 5126, count: posArr.length / 3, type: 'VEC3', min: [minX, minY, minZ], max: [maxX, maxY, maxZ] });
      const normAcc = accessors.length;
      accessors.push({ bufferView: normBv, componentType: 5126, count: normArr.length / 3, type: 'VEC3' });
      const idxAcc = accessors.length;
      accessors.push({ bufferView: idxBv, componentType: 5125, count: idxArr.length, type: 'SCALAR' });

      const meshIdx = meshes.length;
      meshes.push({ name: 'part_' + hex.slice(1), primitives: [{ attributes: { POSITION: posAcc, NORMAL: normAcc }, indices: idxAcc, material: matIdx }] });
      nodes.push({ mesh: meshIdx, name: 'node_' + hex.slice(1) });
    }

    const binBuf = Buffer.concat(chunks);
    const gltf = {
      asset: { version: '2.0', generator: 'docao-skyline-builder' },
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
    const header = Buffer.alloc(12);
    header.writeUInt32LE(0x46546c67, 0); // 'glTF'
    header.writeUInt32LE(2, 4);
    header.writeUInt32LE(totalLen, 8);

    const jsonHdr = Buffer.alloc(8);
    jsonHdr.writeUInt32LE(jsonBuf.length, 0);
    jsonHdr.writeUInt32LE(0x4e4f534a, 4); // 'JSON'

    const binHdr = Buffer.alloc(8);
    binHdr.writeUInt32LE(binBuf.length, 0);
    binHdr.writeUInt32LE(0x004e4942, 4); // 'BIN\0'

    return Buffer.concat([header, jsonHdr, jsonBuf, binHdr, binBuf]);
  }
}

// ============================================================
// 1) skyline-floor.glb (edges: false, shadow: false)
//    Pisos curvos/temáticos do Skyline completo (DX=0, DZ=0 = coordenadas exatas v3)
// ============================================================
const floor = new GlbBuilder();
const HCX = mx(-39.5), HCZ = mz(-1.57), HR = 4.65;

// 1A) Circular Putting Green / Heliponto (#13, #17, #03: gramado circular amplo + anel de concreto claro + 7 degraus curvos concêntricos!)
{
  const pts = [];
  const segs = 48;
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    pts.push([HCX + HR * Math.cos(a), HCZ + HR * Math.sin(a)]);
  }
  floor.addPolyPrism('#3c5e28', pts, -0.8, 0.035);
  // Faixa de corte sutil na borda do putting green
  floor.addAnnulusArc('#335122', HCX, HCZ, HR - 0.45, HR, 0.032, 0.040, 0, Math.PI * 2, 48);
  // Bunker de areia claro dentro do gramado circular (#13, #17)
  const bPts = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    bPts.push([HCX - 0.95 + 1.22 * Math.cos(a), HCZ + 0.78 + 0.54 * Math.sin(a)]);
  }
  floor.addPolyPrism('#dfd3b8', bPts, 0.035, 0.044);
}
// Anel de concreto claro contornando o gramado circular (r=4.65..5.45 — proporcional a #13 e #17!)
floor.addAnnulusArc('#b8b3aa', HCX, HCZ, HR, HR + 0.66, -0.8, 0.24, 0, Math.PI * 2, 52);
floor.addAnnulusArc('#d8d2c8', HCX, HCZ, HR + 0.66, HR + 0.80, -0.8, 0.27, 0, Math.PI * 2, 52);
// 7 degraus curvos concêntricos amplos em pedra cinza-quente com friso dourado (#13, #17, #03)
for (let s = 0; s < 7; s++) {
  const r0 = HR + 0.80 + s * 0.42;
  const yTop = 0.26 - s * 0.033;
  // Espelho sutil de sombra
  floor.addAnnulusArc('#524e4a', HCX, HCZ, r0, r0 + 0.04, 0.018, yTop + 0.005, -Math.PI * 0.48, Math.PI * 0.48, 48);
  // Piso de pedra cinza médio do degrau curvo
  floor.addAnnulusArc(s % 2 === 0 ? '#7e7b76' : '#74716c', HCX, HCZ, r0 + 0.04, r0 + 0.37, 0.018, yTop, -Math.PI * 0.48, Math.PI * 0.48, 48);
  // Nariz dourado-claro na borda do degrau (como no pôr do sol de #13/#03)
  floor.addAnnulusArc('#cca86e', HCX, HCZ, r0 + 0.37, r0 + 0.42, 0.018, yTop + 0.005, -Math.PI * 0.48, Math.PI * 0.48, 48);
}

// Esplanada de pedra com paginação nítida de lajotas do Terraço Oeste (#13, #14, #17)
floor.addBox('#74726e', -35.0, -0.8, -7.71, -19.79, 0.018, 15.14);
// Terraço / Pátio Sudoeste de pedra com lajotas (#14, #15, #16)
floor.addBox('#7e7b76', -27.86, -0.8, -25.20, -6.93, 0.018, -5.71);
for (let px = -34.5; px < -7.2; px += 1.45) {
  for (let pz = -24.8; pz < 14.5; pz += 1.45) {
    if (px > -19.9 && pz > -5.9) continue;
    if (px < -28.0 && pz < -7.8) continue;
    const ti = Math.abs(Math.round(px * 2) + Math.round(pz * 3)) % 4;
    const tc = ti === 0 ? '#918e89' : ti === 1 ? '#9b9892' : ti === 2 ? '#86837e' : '#8c8984';
    floor.addBox(tc, px, 0.019, pz, px + 1.37, 0.025, pz + 1.37);
  }
}
// Tapete retangular listrado azul/branco no Pátio Sudoeste (#14, #15, #16 — centralizado no primeiro plano de #15!)
floor.addBox('#24509c', -17.60, 0.026, -16.50, -12.25, 0.031, -11.55);
for (let sz = -16.20; sz < -11.80; sz += 0.32) {
  floor.addBox('#eef2f8', -17.30, 0.031, sz, -12.55, 0.036, sz + 0.14);
}
// Capacho marrom em frente à porta térrea do Lounge no Heliponto (#13, #17!)
floor.addBox('#7b4f32', -21.15, 0.025, 7.25, -19.80, 0.036, 9.55);
// Capachos marrons + interior iluminado nas portas da parede azul-clara do Pátio Sudoeste (#15!)
floor.addBox('#7b4f32', -8.35, 0.025, -16.65, -7.08, 0.036, -13.75);
floor.addBox('#7b4f32', -8.35, 0.025, -11.10, -7.08, 0.036, -8.70);
floor.addBox('#e6d9c2', -6.82, 0.026, -16.80, -5.10, 0.036, -8.60);
// Piso de lajotas quadradas cinza-azuladas + capacho marrom no Patamar da Porta de Pedra (#03, #15, #16!)
floor.addBox('#8d9196', -17.98, 3.605, -11.18, -10.62, 3.620, -5.75);
for (let px = -17.92; px < -10.68; px += 0.68) {
  for (let pz = -11.13; pz < -5.85; pz += 0.68) {
    const ti = Math.abs(Math.round(px * 5) + Math.round(pz * 7)) % 4;
    const tc = ti === 0 ? '#9ea3a8' : ti === 1 ? '#93989e' : ti === 2 ? '#a5abb0' : '#8a8f95';
    floor.addBox(tc, px, 3.622, pz, Math.min(-10.66, px + 0.63), 3.632, Math.min(-5.78, pz + 0.63));
  }
}
floor.addBox('#7b4f32', -15.05, 3.633, -7.25, -11.85, 3.643, -5.90); // capacho marrom alinhado à porta larga
// Túnel térreo
floor.addBox('#2d3138', -24.43, -0.8, -5.71, -19.79, 0.022, -2.00);

// Forro ripado de madeira sob o balanço da Varanda Sul (acabamento Horizonte!)
{
  floor.addBox('#3b2a1d', -17.92, 2.57, -14.62, -10.45, 2.598, -5.75);
  for (let rx = -17.80; rx <= -10.60; rx += 0.32) {
    floor.addBox('#7c5334', rx, 2.51, -14.56, rx + 0.14, 2.575, -5.80);
  }
}

// 1B) Pisos internos térreos (Lounge/Academia mármore claro, Cozinha travertino, Quarto madeira, Banheiro pedra)
floor.addBox('#e4ddd2', -19.79, 0.005, -2.00, -2.64, 0.024, 23.60);   // Lounge + Piano expandido até z=19.60 (mármore claro polido!)
// Piso de madeira quente amplo na sala do piano e estar (#02, #12); mármore claro polido sob a sinuca!
floor.addBox('#c48948', -19.35, 0.024, 3.60, -10.00, 0.029, 19.45);
// Tapete claro grande creme/marfim sob o piano branco (#02, #12)
floor.addBox('#f0eadf', -18.10, 0.030, 10.60, -12.10, 0.034, 14.90);
floor.addBox('#e4dccb', -17.50, 0.034, 11.10, -14.80, 0.035, 13.50);
floor.addBox('#f5f1e8', -15.40, 0.034, 12.20, -12.60, 0.035, 14.50);
// Lajotas sutis de mármore bege sob a sinuca (#01, #12)
for (let mx = -10.0; mx < -2.8; mx += 1.45) {
  for (let mz = 10.6; mz < 19.2; mz += 1.45) {
    const mc = ((Math.round(mx) + Math.round(mz)) % 2 === 0) ? '#dfd8cc' : '#d6cfc2';
    floor.addBox(mc, mx, 0.025, mz, mx + 1.40, 0.029, mz + 1.40);
  }
}
// Tapete branco com borda preta sob a mesa de sinuca na posição real do decalque v3 (#01, #02, #12!)
floor.addBox('#232529', -6.05, 0.030, 12.15, -3.55, 0.034, 15.80);
floor.addBox('#eae5dc', -5.87, 0.034, 12.33, -3.73, 0.038, 15.62);
// Tapete listrado claro/cinza-taupe à esquerda da escada em #02 e primeiro plano direito em #12!
floor.addBox('#c8a47c', -19.35, 0.025, 14.90, -7.50, 0.029, 23.40);
floor.addBox('#e8e2d6', -19.15, 0.030, 15.60, -13.60, 0.034, 21.60);
for (let si = 0; si < 26; si++) {
  const sz = 15.35 + si * 0.21;
  floor.addBox(si % 2 === 0 ? '#ebe5da' : '#9a9388', -13.30, 0.030, sz, -7.80, 0.035, sz + 0.11);
}
// Tapete amplo azul-marinho/creme listrado nas bordas com centro ardósia sob o lounge (#02!)
floor.addBox('#243044', -18.70, 0.029, 3.50, -12.25, 0.032, 9.90);
for (let si = 0; si < 5; si++) {
  const pad = 0.22 + si * 0.24;
  floor.addBox(si % 2 === 0 ? '#e4dfd5' : '#2b3950', -18.70 + pad, 0.032 + si * 0.0005, 3.50 + pad, -12.25 - pad, 0.033 + si * 0.0005, 9.90 - pad);
}
floor.addBox('#3a4558', -17.35, 0.035, 4.85, -13.60, 0.036, 8.55);
// Passarela de Lajotas de Pedra Cinza Leste (5,30 m — coerente com 5,36 m no decalque v3 / gc-skyline.png) com faixas de brita prata-clara nas bordas e triângulo sul (#09!)
floor.addBox('#b8bcc1', 15.05, 3.605, -8.30, 25.55, 3.624, 7.72); // base de brita clara cinza-prata nas margens e sul do chanfro
floor.addBox('#646972', 15.68, 3.624, -8.20, 20.98, 3.634, 7.68); // leito de rejunte pedra cinza-azulada (5,30 m)
// Paginação ashlar de lajotas retangulares grandes de pedra cinza natural (sem efeito xadrez!)
{
  let rowIdx = 0;
  for (let pz = -8.16; pz < 7.62; pz += 0.92) {
    const z1 = Math.min(7.66, pz + 0.88);
    const pattern = (rowIdx % 3 === 0)
      ? [1.14, 0.92, 1.08, 0.86, 1.26]
      : (rowIdx % 3 === 1)
      ? [0.88, 1.24, 0.96, 1.18, 1.00]
      : [1.06, 0.94, 1.16, 0.90, 1.20];
    let px = 15.70;
    for (let ci = 0; ci < pattern.length && px < 20.95; ci++) {
      const x1 = Math.min(20.96, px + pattern[ci] - 0.03);
      const k = (rowIdx * 7 + ci * 13) % 5;
      const col = k === 0 ? '#7e838b' : k === 1 ? '#777c84' : k === 2 ? '#848991' : k === 3 ? '#7b8088' : '#737880';
      floor.addBox(col, px, 3.634, pz, x1, 3.646, z1);
      px += pattern[ci];
    }
    rowIdx++;
  }
}
// Meio-fio fino de pedra cinza + textura de brita cinza-prata nas faixas laterais e no triângulo ao sul do chanfro (#09)
floor.addBox('#9fa3a9', 15.61, 3.625, -8.20, 15.68, 3.648, 7.68);
floor.addBox('#9fa3a9', 20.98, 3.625, -8.20, 21.05, 3.648, 7.68);
for (let gz = -8.0; gz < 7.5; gz += 0.36) {
  const j = Math.abs(Math.round(gz * 11)) % 3;
  const gColA = j === 0 ? '#a4a8ae' : j === 1 ? '#c6cacf' : '#989da4';
  const gColB = j === 0 ? '#c8ccd1' : j === 1 ? '#9ea3aa' : '#b2b6bc';
  // Margem esquerda de brita (x=15.08..15.58)
  floor.addBox(gColA, 15.12 + (j * 0.08), 3.625, gz, 15.30 + (j * 0.08), 3.631, gz + 0.16);
  floor.addBox(gColB, 15.34 + ((2 - j) * 0.06), 3.625, gz + 0.12, 15.48 + ((2 - j) * 0.06), 3.631, gz + 0.28);
  // Margem direita de brita (x=21.08..21.82) e triângulo ao sul do chanfro (z=-5.4..-0.8)
  const xMax = gz < -0.85 ? 24.40 : 21.78;
  for (let gx = 21.10; gx < xMax; gx += 0.42) {
    const k = (Math.abs(Math.round(gx * 7)) + Math.abs(Math.round(gz * 9))) % 3;
    const gc = k === 0 ? '#a3a7ad' : k === 1 ? '#c7cbd0' : '#969ba2';
    floor.addBox(gc, gx, 3.625, gz + (k * 0.08), gx + 0.18, 3.631, gz + (k * 0.08) + 0.15);
  }
}
// Chanfro 45° largo na ponta sul do canteiro elevado — posicionado em z=-0.80..-2.35 para aparecer no centro-baixo de #09!
{
  const chPts = [[21.85, -0.80], [25.60, -0.80], [25.60, -2.35], [23.35, -2.35]];
  floor.addPolyPrism('#a9a297', chPts, 3.60, 4.28);
  floor.addPolyPrism('#ece6dc', chPts, 4.28, 4.82);
  const chTop = [[21.85, -0.80], [25.60, -0.80], [25.60, -2.35], [23.35, -2.35]]; // r11d: sem aba escura
  floor.addPolyPrism('#56473d', chTop, 4.82, 4.94);
  const chHedge = [[22.05, -0.80], [25.45, -0.80], [25.45, -2.18], [23.45, -2.18]];
  floor.addPolyPrism('#2b4617', chHedge, 4.82, 5.42);
}
// Patamar sul de placas largas de pedra cinza com juntas de brita girando para a escada do jardim (#09 canto inferior direito)
floor.addBox('#b4b8bd', 15.10, 3.605, -8.55, 24.65, 3.638, -5.45);
for (let px = 15.25; px < 24.30; px += 1.55) {
  for (let pz = -8.40; pz < -5.55; pz += 1.42) {
    const k = Math.abs(Math.round(px * 2) + Math.round(pz * 3)) % 2;
    floor.addBox(k === 0 ? '#8c9096' : '#83878e', px, 3.638, pz, Math.min(24.50, px + 1.44), 3.650, pz + 1.32);
  }
}
// Parede com hera verde densa descendo no canto sudeste (#09 canto inferior direito)
floor.addBox('#2b4618', 24.55, 4.45, -7.15, 25.65, 5.40, -2.45); // R10c: sebe recuada, nao cola na escada
for (let iz = -7.05; iz <= -2.5; iz += 0.45) { // R10c
  for (let iy = 4.55; iy <= 5.55; iy += 0.36) {
    const ci = Math.abs(Math.round(iz * 5) + Math.round(iy * 7)) % 3;
    floor.addFrustum(ci === 0 ? '#314f1c' : ci === 1 ? '#3e6222' : '#294416', 25.05 + (ci - 1) * 0.18, iz, iy - 0.18, iy + 0.24, 0.40, 0.32, 6);
  }
}
// Lajotas de travertino quente estritamente dentro da Galeria do Mezanino (R9: zero piso vazando sobre o vazio!)
for (let gx = -8.56; gx < -2.72; gx += 1.15) {
  for (let gz = -7.25; gz < 14.78; gz += 1.15) {
    if (gz >= -1.90 && gx >= -5.72) continue;
    const xMax = gz >= -1.90 ? -5.72 : -2.72;
    const ti = Math.abs(Math.round(gx * 3) + Math.round(gz * 5)) % 3;
    const tc = ti === 0 ? '#d8c19a' : ti === 1 ? '#ceb58d' : '#e0caa5';
    floor.addBox(tc, gx, 3.622, gz, Math.min(xMax, gx + 1.11), 3.630, Math.min(14.78, gz + 1.11));
  }
}
// Rodapé escuro fino na parede oeste da Galeria (#04, f0141)
floor.addBox('#5c3428', -8.60, 3.625, -7.25, -8.54, 3.74, 12.05);
// Corrimão dourado fino sobre o parapeito branco real da Galeria (f0141!)
floor.addBox('#c8a556', -5.64, 4.46, -1.85, -5.56, 4.52, 14.80);
floor.addBox('#c8a556', -5.64, 4.46, -1.85, -2.65, 4.52, -1.78);
floor.addBox('#c8a556', -7.15, 4.46, 14.88, -5.56, 4.52, 14.96);

// Piso azul-ardósia da Academia/Gym sob o vão do mezanino (#01!)
floor.addBox('#43536b', -8.35, 0.028, -2.00, -2.64, 0.034, 10.25);
floor.addBox('#8e2932', -7.80, 0.034, 0.60, -6.20, 0.038, 2.20);
// Piso de mármore claro polido da Cozinha + Sala de Jantar (estendido até z=-23.50)
floor.addBox('#e3dcd0', -6.93, 0.005, -23.50, 18.80, 0.024, -5.71);
// Área de piso de madeira quente sob a Ilha e armários da Cozinha
floor.addBox('#b5793f', 0.20, 0.024, -16.80, 14.80, 0.029, -5.80);
// Tapete claro com borda grafite sob a mesa de jantar no canto sul
floor.addBox('#383a3e', 0.40, 0.026, -22.40, 8.60, 0.030, -19.40);
floor.addBox('#dfd8cc', 0.85, 0.030, -22.00, 8.15, 0.033, -19.80);
// Transição Cozinha -> Piscina ao sul da ponte (para em z=-3.43 p/ não cobrir as lajotas de pedra escura da piscina!)
floor.addBox('#d8d0c3', -2.64, 0.028, -5.71, 9.07, 0.033, -3.43);
// Piso claro de pedra polida quente com reflexo suave da Suíte (#07, #05, #10, #11!)
floor.addBox('#d8c7ae', 9.07, 0.005, 7.79, 22.71, 0.024, 19.00);
for (let sx = 9.15; sx < 22.60; sx += 1.36) {
  for (let sz = 7.86; sz < 18.66; sz += 1.36) {
    const ti = Math.abs(Math.round(sx * 3) + Math.round(sz * 5)) % 3;
    const isWindowBand = sz >= 16.44;
    const isSkylightBand = sx >= 14.0 && sx <= 18.4 && sz >= 10.2 && sz <= 14.0;
    const col = isWindowBand
      ? (ti === 0 ? '#f3e5ce' : ti === 1 ? '#eee0c7' : '#f6ead6')
      : isSkylightBand
        ? (ti === 0 ? '#efe1c9' : ti === 1 ? '#e9d9be' : '#f2e5cf')
        : (ti === 0 ? '#e6d7be' : ti === 1 ? '#dfd0b6' : '#eadcc4');
    floor.addBox(col, sx, 0.024, sz, Math.min(22.62, sx + 1.345), 0.028, Math.min(18.68, sz + 1.345));
  }
}
// Brilho quente de luz natural e reflexo dourado no piso polido da Suíte (#07!)
floor.addQuadNorm('#fcedd0', [9.30, 0.030, 17.24], [22.40, 0.030, 17.24], [22.40, 0.030, 18.32], [9.30, 0.030, 18.32], [0.24, 0.95, 0.20]);
floor.addQuadNorm('#f6e3c2', [16.80, 0.0295, 11.80], [21.60, 0.0295, 11.80], [21.60, 0.0295, 14.10], [16.80, 0.0295, 14.10], [0.22, 0.92, 0.18]);
floor.addQuadNorm('#f5e2c0', [9.35, 0.0295, 9.60], [12.10, 0.0295, 9.60], [12.10, 0.0295, 14.10], [9.35, 0.0295, 14.10], [0.22, 0.92, 0.18]);
// Friso de madeira mel quente junto à vidraça norte (#07 direita)
floor.addBox('#c88a48', 9.20, 0.028, 18.32, 22.55, 0.044, 18.70);
// Tapete cinza-taupe claro sob o sofá vermelho da Suíte (#07)
floor.addBox('#a89b8e', 12.15, 0.028, 9.82, 16.35, 0.032, 13.78);
floor.addBox('#928b88', 12.25, 0.032, 9.92, 16.25, 0.035, 13.68);
// Tapete orgânico de couro marrom/dourado/creme ao lado da cama (#07 esquerda)
floor.addBox('#6b3818', 17.25, 0.028, 9.92, 19.15, 0.032, 11.25);
floor.addBox('#8e4d20', 17.45, 0.032, 10.06, 18.92, 0.035, 11.10);
floor.addBox('#c9945a', 17.75, 0.035, 10.22, 18.58, 0.038, 10.94);
floor.addBox('#592d12', 16.95, 0.028, 10.22, 17.42, 0.032, 10.92);
floor.addBox('#7d431b', 18.88, 0.028, 10.18, 19.38, 0.032, 10.88);
floor.addBox('#b87d44', 17.52, 0.032, 10.85, 18.65, 0.035, 11.35);

// Forro interno LISO creme-quente da Suíte (sem shadow-acne! Vazado na claraboia x=14.30..18.10, z=10.40..13.80 — #07!)
{
  const ceilCol = '#f2e2cc';
  const ceilN = [0.22, 0.68, 0.16]; // normal suave iluminado limpo e quente sem listras!
  const addCeil = (x0, z0, x1, z1) => {
    floor.addQuadNorm(ceilCol, [x0, 3.25, z0], [x1, 3.25, z0], [x1, 3.25, z1], [x0, 3.25, z1], ceilN);
  };
  addCeil(9.10, 7.80, 22.65, 10.40);
  addCeil(9.10, 13.80, 22.65, 18.79);
  addCeil(9.10, 10.40, 14.30, 13.80);
  addCeil(18.10, 10.40, 22.65, 13.80);
  // 4 spots embutidos escuros discretos no forro (#07)
  for (const [dx, dz] of [[19.5, 10.8], [19.5, 13.4], [12.5, 10.8], [12.5, 13.4]]) {
    floor.addBox('#24201e', dx - 0.08, 3.235, dz - 0.08, dx + 0.08, 3.252, dz + 0.08);
  }
}
// Rebaixo quente de madeira/estuque da claraboia (#07!)
floor.addBox('#cfa47e', 14.22, 3.25, 10.32, 18.18, 3.62, 10.44);
floor.addBox('#cfa47e', 14.22, 3.25, 13.76, 18.18, 3.62, 13.88);
floor.addBox('#cfa47e', 14.22, 3.25, 10.44, 14.34, 3.62, 13.76);
floor.addBox('#cfa47e', 18.06, 3.25, 10.44, 18.18, 3.62, 13.76);
// Trilho fino bronze-escuro rente ao forro ao redor da claraboia + spots (#07!)
floor.addBox('#2e2926', 14.05, 3.22, 10.18, 18.35, 3.25, 10.22);
floor.addBox('#2e2926', 14.05, 3.22, 13.98, 18.35, 3.25, 14.02);
floor.addBox('#2e2926', 14.05, 3.22, 10.22, 14.09, 3.25, 13.98);
floor.addBox('#2e2926', 18.31, 3.22, 10.22, 18.35, 3.25, 13.98);
for (const [sx, sz] of [[15.1, 10.20], [17.3, 10.20], [15.1, 14.00], [17.3, 14.00], [14.07, 11.45], [14.07, 12.75]]) {
  floor.addBox('#231f1d', sx - 0.04, 3.13, sz - 0.04, sx + 0.04, 3.22, sz + 0.04);
}

// Colunas internas de madeira mel esbeltas na fachada norte da Suíte + vãos de vidro fosco iluminado por fora (#07 direita — invisíveis de fora p/ manter #10 e #11 abertos!)
for (const [cx0, cx1] of [[10.95, 11.18], [13.18, 13.50], [15.56, 15.88], [17.94, 18.26], [20.32, 20.55]]) {
  floor.addBox('#c4823e', cx0, 0.03, 18.56, cx1, 3.22, 18.72);
}
for (const [gx0, gx1] of [[11.18, 13.18], [13.50, 15.56], [15.88, 17.94], [18.26, 20.32]]) {
  // Vidro luminoso voltado p/ dentro (-Z): back-face culled de fora (#10 e #11 continuam 100% abertos em vidro transparente!)
  floor.addQuadNorm('#f2e6d4', [gx1, 0.04, 18.72], [gx0, 0.04, 18.72], [gx0, 2.66, 18.72], [gx1, 2.66, 18.72], [0.22, 0.82, 0.22]);
  // Bandeira superior bege-dourada + painel luminoso quente no topo de cada vão (#07 direita)
  floor.addQuadNorm('#cca87e', [gx1, 2.66, 18.71], [gx0, 2.66, 18.71], [gx0, 3.22, 18.71], [gx1, 3.22, 18.71], [0.22, 0.78, 0.20]);
  const lx0 = gx0 + 0.14, lx1 = Math.min(gx1 - 0.14, gx0 + 1.02);
  floor.addQuadNorm('#ffebc2', [lx1, 2.74, 18.695], [lx0, 2.74, 18.695], [lx0, 3.18, 18.695], [lx1, 3.18, 18.695], [0.28, 0.90, 0.24]);
}

// Cama plataforma baixa em madeira mel quente com edredom cinza-taupe suave (#07 primeiro plano esquerda — recuada e quente!)
floor.addBox('#7d461d', 17.45, 0.03, 8.06, 19.60, 0.13, 9.52);  // recuo inferior
floor.addBox('#c47632', 17.25, 0.13, 7.98, 19.75, 0.28, 9.72);  // base plataforma madeira quente visível
floor.addBox('#9c5924', 17.35, 0.28, 7.98, 19.65, 0.95, 8.14);  // cabeceira madeira
floor.addBox('#6b625d', 17.42, 0.28, 8.14, 19.58, 0.58, 9.56);  // colchão/edredom cinza-taupe quente (não preto!)
floor.addBox('#82776f', 17.45, 0.56, 8.16, 19.55, 0.64, 8.70);  // travesseiros/dobra
floor.addBox('#b56c2c', 19.82, 0.03, 8.02, 20.38, 0.44, 8.56);  // criado-mudo madeira

// Sofá vermelho detalhado + poltrona vermelha + mesinha redonda na Suíte (#07!)
floor.addBox('#b62a2a', 14.25, 0.14, 10.45, 15.25, 0.46, 13.25); // assento sofá
floor.addBox('#992121', 15.02, 0.46, 10.45, 15.30, 0.86, 13.25); // encosto sofá
floor.addBox('#992121', 14.25, 0.46, 10.45, 15.25, 0.72, 10.68); // braço sul
floor.addBox('#992121', 14.25, 0.46, 13.02, 15.25, 0.72, 13.25); // braço norte
for (const [lx, lz] of [[14.32, 10.52], [15.18, 10.52], [14.32, 13.18], [15.18, 13.18]]) {
  floor.addBox('#c8b89a', lx - 0.025, 0.035, lz - 0.025, lx + 0.025, 0.14, lz + 0.025);
}
floor.addBox('#b62a2a', 12.85, 0.12, 10.05, 13.85, 0.46, 11.05); // poltrona vermelha
floor.addBox('#992121', 12.85, 0.46, 10.05, 13.85, 0.84, 10.28); // encosto poltrona
floor.addBox('#992121', 12.85, 0.46, 10.28, 13.08, 0.68, 11.05); // braço oeste poltrona
floor.addFrustum('#c49b66', 13.75, 11.38, 0.035, 0.54, 0.34, 0.34, 12); // mesinha redonda
floor.addFrustum('#e8dfd0', 13.75, 11.38, 0.54, 0.88, 0.10, 0.12, 10);  // vaso/abajur sobre mesinha

// Parede sul da Suíte (#07 esquerda): painéis arquitetônicos claros iluminados + nichos leves em nogueira com livros + portal de madeira quente!
{
  const panelCol = '#f7efe3';
  const panelN = [0.34, 0.80, 0.34];
  // Trecho principal leste dos painéis claros (x=12.74..22.50)
  floor.addQuadNorm(panelCol, [12.74, 0.03, 8.055], [22.50, 0.03, 8.055], [22.50, 3.25, 8.055], [12.74, 3.25, 8.055], panelN);
  // Trecho oeste dos painéis claros (entre porta de madeira e porta de vidro da piscina, x=9.28..10.95)
  floor.addQuadNorm(panelCol, [9.28, 0.03, 8.055], [10.95, 0.03, 8.055], [10.95, 3.25, 8.055], [9.28, 3.25, 8.055], panelN);
  floor.addBox('#ece4d6', 9.28, 0.03, 7.64, 10.95, 3.25, 8.05);
  // Frisos finos e sutis dos painéis arquitetônicos claros
  for (const px of [10.10, 14.1, 15.6, 17.1, 18.6, 20.1, 21.6]) {
    floor.addBox('#ddd3c3', px - 0.006, 0.03, 8.052, px + 0.006, 3.25, 8.061);
  }
  for (const py of [0.95, 1.85, 2.62]) {
    floor.addBox('#ddd3c3', 12.74, py - 0.006, 8.052, 22.50, py + 0.006, 8.061);
    floor.addBox('#ddd3c3', 9.28, py - 0.006, 8.052, 10.95, py + 0.006, 8.061);
  }
  // Sanca discreta alinhada ao forro do quarto (sem vazar faixa amarela!)
  floor.addQuadNorm('#efe6d6', [14.80, 3.20, 8.06], [19.80, 3.20, 8.06], [19.80, 3.24, 8.06], [14.80, 3.24, 8.06], [0.28, 0.92, 0.25]);
}
// Nichos abertos leves em nogueira escura com livros sobre os painéis claros (#07 esquerda — sem bloco pesado nem peça escura vertical!)
const shelfCol = '#5a2d18';
// Bloco superior fino de 3 nichos vazados (y=2.00..2.34, x=16.55..18.55)
floor.addBox(shelfCol, 16.55, 2.00, 8.06, 18.55, 2.035, 8.30);
floor.addBox(shelfCol, 16.55, 2.305, 8.06, 18.55, 2.34, 8.30);
for (const dx of [16.55, 17.22, 17.88, 18.515]) floor.addBox(shelfCol, dx, 2.035, 8.06, dx + 0.035, 2.305, 8.30);
floor.addBox('#dfd2be', 16.64, 2.035, 8.10, 16.96, 2.24, 8.24); // livros claros
floor.addBox('#9e3426', 17.32, 2.035, 8.10, 17.64, 2.23, 8.24); // livros vermelhos
// Bloco inferior assimétrico fino e vazado (y=0.92..1.68, x=16.15..18.40)
floor.addBox(shelfCol, 16.15, 0.92, 8.06, 18.25, 0.955, 8.32);
floor.addBox(shelfCol, 16.30, 1.28, 8.06, 18.40, 1.315, 8.30);
floor.addBox(shelfCol, 16.15, 1.645, 8.06, 18.25, 1.68, 8.30);
for (const dx of [16.15, 16.92, 17.68, 18.22]) floor.addBox(shelfCol, dx, 0.955, 8.06, dx + 0.035, 1.645, 8.30);
floor.addBox('#dfd4c2', 17.02, 0.955, 8.10, 17.48, 1.20, 8.24);
floor.addBox('#9c3224', 17.76, 1.315, 8.10, 18.12, 1.56, 8.24);
floor.addBox('#8e2920', 16.52, 1.68, 8.12, 16.76, 1.82, 8.26); // pequeno objeto/vaso vinho sobre a estante
// Unidade de ar-condicionado branca compacta no alto da parede esquerda (#07)
floor.addBox('#f8f4ec', 15.35, 2.86, 8.06, 16.35, 3.04, 8.24);
floor.addBox('#45474c', 15.40, 2.88, 8.22, 16.30, 2.91, 8.25);
// Portal/porta de madeira quente com proporção fiel a #07 (x=10.95..12.74, ombreiras esbeltas + interior âmbar iluminado!)
floor.addBox('#a66b38', 12.64, 0.03, 7.64, 12.76, 2.64, 8.06);  // ombreira leste madeira
floor.addBox('#a66b38', 10.95, 0.03, 7.64, 11.07, 2.64, 8.06);  // ombreira oeste madeira
floor.addBox('#a66b38', 10.95, 2.54, 7.64, 12.76, 2.66, 8.06);  // verga madeira
floor.addQuadNorm('#f5ece0', [10.95, 2.66, 8.055], [12.76, 2.66, 8.055], [12.76, 3.25, 8.055], [10.95, 3.25, 8.055], [0.34, 0.80, 0.34]); // bandeira clara acima
// Parede interna âmbar-madeira iluminada visível através do portal (#07 esquerda — recuada em z=6.20 para manter passagem livre!)
floor.addQuadNorm('#d49b5c', [10.50, 0.03, 6.20], [13.20, 0.03, 6.20], [13.20, 3.20, 6.20], [10.50, 3.20, 6.20], [0.34, 0.82, 0.34]);
// Poltrona baixa marrom ao lado da porta (#07)
floor.addBox('#6e4830', 10.15, 0.14, 8.12, 10.82, 0.42, 8.68);
floor.addBox('#5c3a25', 10.15, 0.42, 8.12, 10.82, 0.86, 8.26);
floor.addBox('#d5cbb8', 9.07, 0.005, -2.00, 24.21, 0.024, 7.79);      // Banheiro / Hall Leste (travertino)

// 1C) Lajotas grandes de pedra marrom-quente ao redor da Piscina + Deck de madeira no nível rebaixado (#05, #06, #11!)
// Base de rejunte escuro marrom-quente nas faixas ao redor da piscina (y=0.005..0.026)
floor.addBox('#584539', -2.64, 0.005, 16.67, 0.35, 0.026, 17.44);      // Oeste da hidro até os degraus
floor.addBox('#584539', 5.85, 0.005, 16.67, 9.07, 0.026, 17.44);       // Leste da hidro até os degraus
floor.addBox('#584539', 5.40, 0.005, 0.29, 9.07, 0.026, 16.67);        // Leste da piscina
floor.addBox('#584539', -2.64, 0.005, -3.43, 0.80, 0.026, 16.67);      // Oeste da piscina
floor.addBox('#584539', 0.80, 0.005, -3.43, 9.07, 0.026, 0.29);        // Sul da piscina sob a ponte
// Lajotas quadradas grandes (~1.22m x 1.22m) de pedra marrom-quente com rejunte escuro (#05, #06, #11)
{
  const tile = 1.22, gap = 0.035;
  const tones = ['#927a66', '#9d846f', '#87705d', '#967e6a'];
  const zones = [
    [-2.64, 0.80, -3.43, 16.67],
    [5.40, 9.07, 0.29, 16.67],
    [0.80, 9.07, -3.43, 0.29],
    [-2.64, 0.35, 16.67, 17.44],
    [5.85, 9.07, 16.67, 17.44],
  ];
  for (const [zx0, zx1, zz0, zz1] of zones) {
    for (let tx = zx0; tx < zx1 - 0.05; tx += tile) {
      const xA = tx + gap * 0.5, xB = Math.min(zx1 - gap * 0.5, tx + tile - gap * 0.5);
      if (xB <= xA + 0.05) continue;
      for (let tz = zz0; tz < zz1 - 0.05; tz += tile) {
        const zA = tz + gap * 0.5, zB = Math.min(zz1 - gap * 0.5, tz + tile - gap * 0.5);
        if (zB <= zA + 0.05) continue;
        const ci = Math.abs(Math.round(tx * 3) + Math.round(tz * 5)) % tones.length;
        floor.addBox(tones[ci], xA, 0.026, zA, xB, 0.032, zB);
      }
    }
  }
}
// Borda de pedra marrom-clara (coping) contornando o perímetro da piscina (#05, #06, #11)
floor.addBox('#a8937e', 0.60, 0.032, 0.09, 0.80, 0.038, 16.67);
floor.addBox('#a8937e', 5.40, 0.032, 0.09, 5.60, 0.038, 16.67);
floor.addBox('#a8937e', 0.60, 0.032, 0.09, 5.60, 0.038, 0.29);
// Capachos retangulares marrons em frente às portas de vidro da Suíte (leste) e Sinuca (oeste) (#05, #06, #11)
floor.addBox('#7b5034', 7.35, 0.033, 12.80, 8.95, 0.039, 14.85);
floor.addBox('#7b5034', -2.55, 0.033, 14.90, -0.95, 0.039, 16.85);
floor.addBox('#734b31', 7.45, 0.033, -0.45, 8.90, 0.039, 0.90);
floor.addBox('#734b31', -2.50, 0.033, -0.45, -1.05, 0.039, 0.90);
// Deck de madeira rebaixado em cedro quente (y=-0.95, z=19.60..23.08) com faixa central transversal (#05, #06, #11)
floor.addBox('#784520', -2.64, -0.98, 19.60, 9.07, -0.95, 23.08);
for (let dz = 19.79; dz < 23.02; dz += 0.26) {
  floor.addBox('#4f2b12', -2.60, -0.951, dz, 2.66, -0.944, dz + 0.030);
  floor.addBox('#4f2b12', 3.54, -0.951, dz, 9.04, -0.944, dz + 0.030);
}
// Faixa central de tábuas perpendiculares no meio do deck de madeira (x=2.66..3.54)
floor.addBox('#6d3d1b', 2.66, -0.951, 19.62, 3.54, -0.945, 23.06);
for (let dx = 2.68; dx <= 3.52; dx += 0.28) {
  floor.addBox('#4a2710', dx, -0.945, 19.62, dx + 0.030, -0.941, 23.06);
}
// Rodapé lateral sob a borda oeste da escada (evita fresta sob a laje do Piano de y=-0.95 até -0.35)
floor.addBox('#cfc7ba', -2.82, -1.00, 17.44, -2.64, 0.00, 19.60);
// Lâmina d'água azul-petróleo rente à borda (visual sem colisão no GLB floor — jogador anda no fundo y=-0.65!)
floor.addBox('#176d8e', 0.82, -0.18, 0.31, 5.38, -0.14, 16.65);

// 1D) Jardim Leste (base de pedra cinza contínua até a mureta sul -23.55; faixas de grama definidas em 2J)
floor.addBox('#8e8980', 18.07, 0.005, -23.55, 45.95, 0.024, 15.36);

// 1E) Tapetes e acabamentos do 1º Andar (y=3.6)
// Carpete cinza-escuro do Escritório + revestimento interno escuro visto pelo vidro em #02 e #12 (invisível na galeria #01/#04!)
floor.addBox('#4a4d54', -19.34, 3.605, -5.40, -8.96, 3.625, 11.68);
floor.addBox('#e8e3da', -19.34, 7.39, -5.50, -8.96, 7.42, 11.62);
// Quadro emoldurado encostado na parede leste real do escritório (x=-8.96)
floor.addBox('#4a3525', -8.98, 4.75, 5.55, -8.95, 6.15, 7.15);
floor.addBox('#8e735b', -9.00, 4.86, 5.66, -8.975, 6.04, 7.04);
// Tapete Chevron escuro no Corredor Panorâmico (f0917)
floor.addBox('#7c756c', -2.20, 3.605, -4.95, 17.60, 3.628, -3.05); // bege/cinza quente (f0031)
for (let cx = -1.5; cx < 17.0; cx += 1.4) {
  floor.addBox('#9c9488', cx, 3.629, -4.80, cx + 0.45, 3.635, -3.20); // listras chevron bege claras (f0031)
}
// ============================================================
// Fachada Norte + Parede Oeste da Suíte em estuque creme ensolarado (sem contornos pretos — #05, #06, #10, #11!)
// ============================================================
{
  const sunN = [0.53, 0.78, 0.33];   // face creme quente iluminada pelo sol de fim de tarde
  const midN = [0.28, 0.60, 0.20];   // face lateral/recesso suave
  const dimN = [0.14, 0.42, 0.10];   // intradorso / sombra leve
  const CREAM_SUN = '#f5e8d6';
  const CREAM_JAMB_W = '#f0dec6';
  const CREAM_JAMB_E = '#e5d1b7';
  const CREAM_INT = '#efe4d4';

  const addSunBox = (x0, y0, z0, x1, y1, z1, opts = {}) => {
    const cN = opts.cN || CREAM_SUN;
    const cS = opts.cS || CREAM_INT;
    const cW = opts.cW || CREAM_SUN;
    const cE = opts.cE || CREAM_JAMB_E;
    const nN = opts.nN || sunN;
    const nW = opts.nW || sunN;
    const nE = opts.nE || midN;
    const nS = opts.nS || midN;
    // +Z (face norte voltada pra câmera #10/#11)
    if (!opts.skipN) floor.addQuadNorm(cN, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], nN);
    // -Z (face sul / interna)
    if (!opts.skipS) floor.addQuadNorm(cS, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], nS);
    // -X (face oeste voltada pra piscina #05)
    if (!opts.skipW) floor.addQuadNorm(cW, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], nW);
    // +X (face leste)
    if (!opts.skipE) floor.addQuadNorm(cE, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], nE);
    // +Y (topo)
    if (!opts.skipT) floor.addQuad(cN, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
    // -Y (base / intradorso)
    if (!opts.skipB) floor.addQuadNorm(CREAM_JAMB_E, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], dimN);
  };

  // 1) Fachada Norte da Suíte (z=15.56..16.46, x=8.90..22.71): canto NO largo + 4 vãos altos e abertos de vidro entre aletas profundas (#05, #07, #10, #11!)
  //    - Base contínua abaixo do piso (y=-2.20..0.04) fechando o vão inferior em #05/#10/#11
  addSunBox(8.90, -2.20, 18.70, 22.71, 0.04, 19.60);
  //    - Fascia superior monolítica contínua (y=3.22..4.12) — lisa, creme e alta como em #05!
  addSunBox(8.90, 3.22, 18.70, 22.71, 4.12, 19.60);
  //    - Canto NO largo (x=8.90..11.15) + 3 aletas verticais profundas (z=15.58..16.46) + ponta leste (x=20.35..22.71):
  //      em #05 (ângulo rasante) as faces creme das aletas ocultam as faixas escuras; em #10 e #11 (vista frontal) os 4 vãos de vidro seguem 100% abertos!
  const northPiers = [
    [8.90, 11.15],
    [13.15, 13.53],
    [15.53, 15.91],
    [17.91, 18.29],
    [20.35, 22.71],
  ];
  for (const [px0, px1] of northPiers) {
    addSunBox(px0, 0.04, 18.72, px1, 3.22, 19.60, {
      cW: CREAM_SUN,
      cE: CREAM_JAMB_W,
      nW: sunN,
      skipT: true,
      skipB: true,
    });
  }
  //    - Câmeras de segurança discretas no canto NO (#10 e #05)
  floor.addBox('#ece6dc', 9.24, 3.58, 19.60, 9.40, 3.67, 19.74);
  floor.addBox('#2b2b2f', 9.27, 3.60, 19.74, 9.37, 3.65, 19.77);
  floor.addBox('#ece6dc', 8.78, 3.58, 18.99, 8.90, 3.67, 19.12);

  // 2) Parede Oeste da Suíte voltada pra Piscina (x=8.90..9.28, z=-1.72..16.46, y=0..4.12 — #05, #06, #11!)
  const westOpts = { cW: '#ece0ce', nW: [0.42, 0.71, 0.27] };
  //    - Canto NO sólido esbelto (z=15.10..16.46) descendo até y=-1.20 para encostar no deck rebaixado (#05!)
  addSunBox(8.90, -1.20, 15.10, 9.28, 4.12, 19.60, { ...westOpts, skipN: true });
  //    - Base/soleira contínua sob o extremo norte do vão (z=14.46..15.10, y=-0.80..0.03) evitando qualquer fresta sobre os degraus
  addSunBox(8.90, -0.95, 14.46, 9.28, 0.03, 15.10, { ...westOpts, skipN: true });
  //    - Verga superior contínua sobre o vão grande de vidro deslizante (z=8.60..15.10, y=3.12..4.12)
  addSunBox(8.90, 3.12, 8.60, 9.28, 4.12, 15.10, { ...westOpts, skipN: true, skipS: true });
  //    - Trecho sólido entre o vão da suíte e a passagem sul do banheiro (z=4.40..8.60, y=0..4.12)
  addSunBox(8.90, 0.00, 4.40, 9.28, 4.12, 8.60, westOpts);
  //    - Verga sobre passagem sul (z=1.60..4.40, y=2.70..4.12) + trecho sul (z=0.71..1.60, y=0..4.12) + platibanda z=-1.72..0.71
  addSunBox(8.90, 2.70, 1.60, 9.28, 4.12, 4.40, { ...westOpts, skipN: true, skipS: true });
  addSunBox(8.90, 0.00, 0.71, 9.28, 4.12, 1.60, westOpts);
  addSunBox(8.90, 3.60, -1.72, 9.28, 4.12, 0.71, westOpts);
  //    - Perfis metálicos finos da porta de vidro deslizante oeste (sem contorno preto pesado)
  for (const gz of [8.62, 10.65, 13.05, 15.08]) {
    floor.addBox('#7b746c', 9.03, 0.00, gz - 0.02, 9.11, 3.12, gz + 0.02);
  }
  floor.addBox('#7b746c', 9.03, 3.08, 8.60, 9.11, 3.13, 15.10);
  //    - Arandelas verticais discretas nos dois lados do vidro oeste (#05)
  for (const sz of [15.46, 8.28]) {
    floor.addBox('#3e3b38', 8.86, 1.72, sz - 0.06, 8.90, 2.18, sz + 0.06);
    floor.addBox('#fff3d6', 8.84, 1.78, sz - 0.04, 8.87, 2.12, sz + 0.04);
  }
  //    - Platibanda leste limpa sobre a suíte (x=22.43..22.71, z=7.79..15.56)
  addSunBox(22.43, 3.60, 7.79, 22.71, 4.12, 18.70);

  // 3) Face norte e oeste ensolaradas da chaminé/torre alta leste (x=18.80..20.15, z=-9.90..-8.60) p/ ler como volume claro em #10
  // [R9 removed old tall tower face]
  // [R9 removed old tall tower face]

  // 4) Face norte ensolarada do 2º andar sobre a piscina (z=-1.71, x=-2.64..15.05) mantendo as 3 aberturas quadradas (#05, #06, #10, #11!)
  {
    const zF = -1.71;
    const y0 = 3.60, ySill = 3.85, yHead = 7.05, yTop = 7.75;
    const holes = [[-2.00, 1.25], [1.90, 5.15], [5.80, 9.05]];
    let cur = -2.64;
    for (const [a, b] of holes) {
      if (a > cur) floor.addQuadNorm(CREAM_SUN, [cur, y0, zF], [a, y0, zF], [a, yTop, zF], [cur, yTop, zF], sunN);
      floor.addQuadNorm(CREAM_SUN, [a, y0, zF], [b, y0, zF], [b, ySill, zF], [a, ySill, zF], sunN);
      floor.addQuadNorm(CREAM_SUN, [a, yHead, zF], [b, yHead, zF], [b, yTop, zF], [a, yTop, zF], sunN);
      cur = b;
    }
    if (cur < 15.05) floor.addQuadNorm(CREAM_SUN, [cur, y0, zF], [15.05, y0, zF], [15.05, yTop, zF], [cur, yTop, zF], sunN);
  }
}

// Telhado de Brita cinza-quente sobre a suíte (vazio exatamente na claraboia x=14.30..18.10, z=10.40..13.80 — #09, #10!)
floor.addBox('#a8a6a1', 9.28, 3.605, 7.75, 21.85, 3.628, 10.40);
floor.addBox('#a8a6a1', 9.28, 3.605, 13.80, 22.43, 3.628, 18.70);
floor.addBox('#a8a6a1', 9.28, 3.605, 10.40, 14.30, 3.628, 13.80);
floor.addBox('#a8a6a1', 18.10, 3.605, 10.40, 21.85, 3.628, 13.80);
// Moldura esguia bronze-escuro da claraboia (#09, #10, #11!)
floor.addBox('#4f433a', 14.16, 3.62, 10.26, 18.24, 3.76, 10.44);
floor.addBox('#4f433a', 14.16, 3.62, 13.76, 18.24, 3.76, 13.94);
floor.addBox('#4f433a', 14.16, 3.62, 10.44, 14.34, 3.76, 13.76);
floor.addBox('#4f433a', 18.06, 3.62, 10.44, 18.24, 3.76, 13.76);
// Trilho fino do guarda-corpo de vidro entre passarela e telhado da suíte
floor.addBox('#7b8087', 15.05, 4.49, 7.73, 21.85, 4.52, 7.77);
// Brita cinza-prata no topo do volume superior coplanar (y=7.76, z=-5.95..-1.75)
floor.addBox('#b0b3b8', -2.55, 7.76, -5.95, 15.00, 7.80, -1.75);
// Brita contínua na faixa baixa entre a fachada superior (z=-1.72) e o telhado da suíte (z=7.75)
floor.addBox('#a8a6a1', 9.28, 3.605, -1.72, 15.05, 3.628, 7.75);
// Rufo bronze fino e rente na platibanda norte e oeste da suíte (sem contorno preto pesado — #05, #10!)
floor.addBox('#6e5c4e', 8.90, 4.12, 18.70, 22.71, 4.16, 19.60);
floor.addBox('#6e5c4e', 8.90, 4.12, -1.72, 9.28, 4.16, 19.60);
// Equipamentos reais do telhado da suíte (#10 e #11): gabinete HVAC creme encostado no canteiro leste + caixa de exaustão baixa à direita da claraboia
floor.addBox('#e6dac9', 21.18, 3.62, 13.50, 21.84, 5.00, 14.32);
floor.addBox('#7b6755', 21.50, 4.42, 14.32, 21.80, 4.90, 14.35);
floor.addBox('#e6dac9', 10.35, 3.62, 11.75, 11.15, 4.15, 12.55);
// Grade discreta na face norte do AC central do telhado do corredor (#10, #11)
floor.addBox('#8e8478', 2.35, 8.65, -3.80, 4.05, 9.65, -3.77);
// Detalhes discretos da fachada norte do 2º andar (x=8.60..15.05, z=-1.72): tubo de descida vertical + 3 registros baixos (#10, #11!)
floor.addBox('#e2dcd2', 11.55, 3.62, -1.72, 11.68, 7.65, -1.62);
for (const vx of [12.75, 13.45, 14.15]) {
  floor.addBox('#9b948a', vx - 0.14, 3.68, -1.72, vx + 0.14, 4.10, -1.60);
}
// Textura fina e orgânica de brita sobre o telhado da suíte e faixa baixa (#09, #10)
{
  const hRand = (a, b) => {
    const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  for (let gx = 9.4; gx < 21.7; gx += 0.36) {
    for (let gz = 7.9; gz < 18.45; gz += 0.36) {
      const x = gx + (hRand(gx, gz) - 0.5) * 0.22;
      const z = gz + (hRand(gz, gx) - 0.5) * 0.22;
      if (x > 14.05 && x < 18.35 && z > 10.15 && z < 14.05) continue;
      if (x < 9.35 || x > 22.30 || z < 7.85 || z > 18.60) continue;
      const r = hRand(gx * 3.1, gz * 5.7);
      const col = r < 0.33 ? '#93918c' : r < 0.66 ? '#bbb9b4' : '#85837e';
      const sz = 0.08 + r * 0.09;
      floor.addBox(col, x, 3.629, z, x + sz, 3.634, z + sz * 0.85);
    }
  }
  for (let gx = 9.5; gx < 14.8; gx += 0.48) {
    for (let gz = -1.4; gz < 7.5; gz += 0.48) {
      const x = gx + (hRand(gx, gz) - 0.5) * 0.26;
      const z = gz + (hRand(gz, gx) - 0.5) * 0.26;
      const r = hRand(gx * 2.7, gz * 4.3);
      const col = r < 0.33 ? '#93918c' : r < 0.66 ? '#bbb9b4' : '#85837e';
      const sz = 0.10 + r * 0.08;
      floor.addBox(col, x, 3.629, z, x + sz, 3.634, z + sz * 0.85);
    }
  }
}


// 1F) Tapete azul-marinho na Sala do Pânico (Subsolo, y=-3.6, f0288)
floor.addBox('#36465c', 10.20, -3.595, -1.60, 17.80, -3.575, 4.10);

// Fascia externa do perímetro oeste
floor.addBox('#cec7bc', -35.2, -1.1, 15.14, -19.79, 0.06, 15.48);
floor.addBox('#cec7bc', -35.2, -1.1, -8.05, -27.86, 0.06, -7.71);
floor.addBox('#cec7bc', -28.20, -1.1, -21.80, -27.86, 0.06, -7.71);

// ============================================================
// 2) skyline-arch.glb (edges: true, shadow: true)
//    Peças curvas, diagonais, degraus e móveis icônicos do Skyline
// ============================================================
const arch = new GlbBuilder();

// 2A) Gazebo / Pavilhão Noroeste aberto de madeira + cobertura curva escura parcial + vigas abertas + poltronas (#13, #17!)
{
  const x0 = -34.71, x1 = -28.93, z0 = 9.43, z1 = 15.14;
  const r = 2.40, cx = x0 + r, cz = z1 - r;
  const pts = [[x0, z0], [x1, z0], [x1, z1]];
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI * 0.5 + (i / 12) * (Math.PI * 0.5);
    pts.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]);
  }
  floor.addPolyPrism('#b88252', pts, 0.02, 0.14);  // deck de madeira quente iluminada do pavilhão
  // Cobertura curva escura compacta em leque no canto SE (x1, z0) revelando o deck de madeira e poltronas (#13, #17!)
  const fanR = 2.25;
  const roofPts = [[x1, z0]];
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI * 0.5 + (i / 12) * (Math.PI * 0.5); // de +Z (norte) até -X (oeste)
    roofPts.push([x1 + fanR * Math.cos(a), z0 + fanR * Math.sin(a)]);
  }
  floor.addPolyPrism('#493b34', roofPts, 3.14, 3.26);
  // Moldura/vigas escuras perimetrais + vigas radiais abertas partindo do canto SE
  arch.addBox('#3e3530', x0, 3.12, z0, x1, 3.24, z0 + 0.14);
  arch.addBox('#3e3530', x1 - 0.14, 3.12, z0, x1, 3.24, z1);
  arch.addBox('#3e3530', x0, 3.12, z0, x0 + 0.14, 3.24, z1 - r);
  arch.addBeam3D('#4a3e38', [x1 - 0.2, 3.18, z0 + 0.2], [x0 + 0.20, 3.18, z0 + 2.40], 0.09, 0.09);
  arch.addBeam3D('#4a3e38', [x1 - 0.2, 3.18, z0 + 0.2], [x0 + 1.20, 3.18, z1 - 0.70], 0.09, 0.09);
  arch.addBeam3D('#4a3e38', [x1 - 0.2, 3.18, z0 + 0.2], [x1 - 2.20, 3.18, z1 - 0.15], 0.09, 0.09);
  // Tapete circular claro sob a mesinha no interior do pavilhão (#17)
  floor.addAnnulusArc('#cfc9be', -31.8, 12.2, 0.0, 1.55, 0.145, 0.16, 0, Math.PI * 2, 20);
  // Pilares esguios escuros do gazebo
  for (const [gx, gz] of [[x0 + 0.2, z0 + 0.2], [x1 - 0.2, z0 + 0.2], [x1 - 0.2, z1 - 0.2], [x0 + 0.8, z1 - 0.8]]) {
    arch.addBox('#3a332f', gx - 0.08, 0.14, gz - 0.08, gx + 0.08, 3.12, gz + 0.08);
  }
  // Mureta baixa clara + guarda-corpo envidraçado leve na face oeste/norte + 2 poltronas + mesinha redonda dentro do gazebo (#13)
  floor.addBox('#d4cdc2', x0, 0.14, z0, x0 + 0.16, 0.95, z1 - r);
  floor.addBox('#d4cdc2', x0 + r, 0.14, z1 - 0.16, x1, 0.95, z1);
  floor.addFrustum('#d8d2c6', -31.8, 12.2, 0.14, 0.58, 0.72, 0.72, 12); // mesinha redonda clara
  arch.addBox('#4b5c6e', -33.3, 0.14, 11.4, -32.4, 0.82, 12.5);
  arch.addBox('#4b5c6e', -31.5, 0.14, 13.3, -30.4, 0.82, 14.2);
}

// 2B) Escada Heliponto Norte (sobe +X, y=0..3.6 — larga, pedra cinza-clara uniforme com espelhos iluminados sem faixas escuras + muretas baixas rente aos degraus! #13, #14, #17)
{
  const sx0 = -28.40, sx1 = -24.43, sz0 = 4.90, sz1 = 6.85;
  const steps = 22, run = (sx1 - sx0) / steps, rise = 3.6 / steps, wallT = 0.14;
  const zIn0 = sz0 + wallT, zIn1 = sz1 - wallT;
  // Corpo sólido interno sob os degraus para não vazar nada por baixo
  floor.addSlopedWallX('#c8c4bc', sx0, sx1, zIn0, zIn1, 0, 0.05, 0, 3.45);
  for (let i = 0; i < steps; i++) {
    const xA = sx0 + i * run, xB = xA + run + 0.008;
    const yBot = i * rise, yTop = (i + 1) * rise;
    // Piso superior (tread) largo de pedra cinza-clara uniforme, normal +Y (winding CCW pós-espelho Z!)
    floor.addTriNorm('#d8d5cf', [xA, yTop, zIn0], [xB, yTop, zIn1], [xB, yTop, zIn0], [0, 1, 0]);
    floor.addTriNorm('#d8d5cf', [xA, yTop, zIn0], [xA, yTop, zIn1], [xB, yTop, zIn1], [0, 1, 0]);
    // Espelho (riser) em pedra cinza-clara com normal suavemente inclinada p/ cima-sol (winding CCW pós-espelho Z!)
    // evitando que o toon shader jogue o espelho -X na banda de sombra escura (elimina efeito de ripas!)
    floor.addTriNorm('#b3b0a9', [xA, yBot, zIn0], [xA, yTop, zIn1], [xA, yTop, zIn0], [-0.20, 0.94, 0.28]);
    floor.addTriNorm('#b3b0a9', [xA, yBot, zIn0], [xA, yBot, zIn1], [xA, yTop, zIn1], [-0.20, 0.94, 0.28]);
  }
  // Parede lateral norte lisa em estuque areia-quente rente aos degraus (sem mureta alta nem ripas — fiel a #13!)
  floor.addSlopedWallX('#c89970', sx0 - 0.06, sx1 + 0.02, sz1 - wallT, sz1, 0, 0.18, 0, 3.84);
  // Aba lateral sul baixa e limpa rente aos degraus
  floor.addSlopedWallX('#c89970', sx0 - 0.06, sx1 + 0.02, sz0, sz0 + wallT, 0, 0.14, 0, 3.74);
  // Piso de lajotas de pedra clara no topo do patamar superior (#13, #14, #17)
  floor.addBox('#b5afa5', -24.18, 3.602, -1.96, -19.79, 3.615, 6.76);
  for (let px = -24.10; px < -19.85; px += 0.92) {
    for (let pz = -1.88; pz < 6.68; pz += 0.92) {
      const ti = Math.abs(Math.round(px * 3) + Math.round(pz * 5)) % 3;
      const tc = ti === 0 ? '#c4beb4' : ti === 1 ? '#bab4aa' : '#ccc6bc';
      floor.addBox(tc, px, 3.616, pz, Math.min(-19.82, px + 0.87), 3.625, Math.min(6.72, pz + 0.87));
    }
  }
  // Painel retangular emoldurado de pedra clara na face norte do muro sob o patamar (x=-23.7..-21.0, z=7.00 — fiel a #13!)
  arch.addBox('#5c4536', -23.75, 0.82, 6.98, -20.95, 2.88, 7.12);
  floor.addBox('#d6cfc4', -23.63, 0.94, 7.04, -21.07, 2.76, 7.15);
  for (let px = -23.58; px < -21.15; px += 0.62) {
    for (let py = 0.98; py < 2.72; py += 0.44) {
      const ci = Math.abs(Math.round(px * 3) + Math.round(py * 5)) % 3;
      const tc = ci === 0 ? '#dfd8ce' : ci === 1 ? '#cbc3b7' : '#e6e0d7';
      floor.addBox(tc, px, py, 7.14, Math.min(-21.10, px + 0.58), Math.min(2.74, py + 0.40), 7.17);
    }
  }
}

// 2C) Escada Heliponto Sul de pedra (sobe +X, y=0..3.6 — degraus de pedra cinza nítidos contrastando com as muretas brancas + corrimão dourado fino sem borda preta! #03, #14, #15, #16)
{
  const sx0 = -25.00, sx1 = -18.00, sz0 = -10.20, sz1 = -5.72;
  const steps = 20, run = (sx1 - sx0) / steps, rise = 3.6 / steps, wallT = 0.24;
  const zIn0 = sz0 + wallT, zIn1 = sz1 - wallT;
  floor.addSlopedWallX('#7e7972', sx0, sx1, zIn0, zIn1, 0, 0.04, 0, 3.44);
  for (let i = 0; i < steps; i++) {
    const xA = sx0 + i * run, xB = xA + run + 0.01;
    const yBot = i * rise, yTop = (i + 1) * rise;
    // Piso superior (tread) de pedra cinza-quente nítida contrastando com as muretas brancas (#15!)
    floor.addTriNorm(i % 2 === 0 ? '#9c978f' : '#908b83', [xA, yTop, zIn0], [xB, yTop, zIn1], [xB, yTop, zIn0], [0, 1, 0]);
    floor.addTriNorm(i % 2 === 0 ? '#9c978f' : '#908b83', [xA, yTop, zIn0], [xA, yTop, zIn1], [xB, yTop, zIn1], [0, 1, 0]);
    // Espelho (riser) cinza-escuro marcado p/ leitura clara de cada degrau em #15 e #14
    floor.addTriNorm('#5c5852', [xA, yBot, zIn0], [xA, yTop, zIn1], [xA, yTop, zIn0], [-0.45, 0.85, 0.25]);
    floor.addTriNorm('#5c5852', [xA, yBot, zIn0], [xA, yBot, zIn1], [xA, yTop, zIn1], [-0.45, 0.85, 0.25]);
  }
  // Muretas laterais brancas no GLB floor (sem borda preta) alinhadas à testeira do patamar (y=3.72)
  floor.addSlopedWallX('#f4f0e8', sx0 - 0.10, sx1 + 0.02, sz0, sz0 + wallT, 0, 0.72, 0, 3.72);
  floor.addSlopedWallX('#f4f0e8', sx0 - 0.10, sx1 + 0.02, sz1 - wallT, sz1, 0, 0.72, 0, 3.72);
  // Borda/meio-fio branco baixo rente à testeira do patamar (y=3.60..3.72, contínuo com a escada, sem grade nem corrimão dourado no primeiro plano de #03!)
  floor.addBox('#f4f0e8', -18.00, 3.60, -11.20, -17.82, 3.72, sz0);
  floor.addBox('#f4f0e8', -18.00, 3.60, -11.20, -10.60, 3.72, -11.02);
  floor.addBox('#f4f0e8', -10.78, 3.60, -11.20, -10.60, 3.72, -5.75);
  // Corrimão dourado fino APENAS sobre as muretas da escada e na borda leste (fora do primeiro plano de #03!)
  floor.addBeam3D('#cca858', [sx0 - 0.08, 0.76, sz0 + wallT / 2], [sx1, 3.75, sz0 + wallT / 2], 0.045, 0.04);
  floor.addBeam3D('#cca858', [sx0 - 0.08, 0.76, sz1 - wallT / 2], [sx1, 3.75, sz1 - wallT / 2], 0.045, 0.04);
  floor.addBox('#cca858', -10.73, 3.72, -11.15, -10.64, 3.76, -5.80);
  // Portinha cinza discreta embutida na parede branca leste do patamar (#15)
  floor.addBox('#a8adb4', -10.62, 3.62, -8.35, -10.56, 5.72, -7.25);
  // Aparadorzinho branco encostado na mureta sul da escada (#15!)
  arch.addBox('#e8e3da', -19.80, 0.74, -10.68, -18.35, 0.82, -10.22);
  arch.addBox('#dcd7ce', -19.72, 0.02, -10.62, -19.60, 0.74, -10.28);
  arch.addBox('#dcd7ce', -18.55, 0.02, -10.62, -18.43, 0.74, -10.28);
  // Sacada com hera verde orgânica irregular + ripas de madeira atrás no trecho direito (#15!)
  floor.addBox('#243816', -6.92, 3.92, -16.45, -6.72, 6.08, -5.85);
  for (let sy = 4.18; sy <= 5.95; sy += 0.34) {
    floor.addBox('#7a4320', -7.02, sy, -16.45, -6.92, sy + 0.09, -12.60);
  }
  const ivyHash = (n) => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  const ivyCols = ['#2a4219', '#355420', '#416527', '#233814', '#4d732e'];
  for (let k = 0; k < 140; k++) {
    const hz = ivyHash(k * 3 + 1), hy = ivyHash(k * 3 + 2), hr = ivyHash(k * 3 + 3);
    const iz = -16.30 + hz * 10.30;
    const iy = 4.02 + hy * 1.98;
    // Deixa pequenas aberturas no trecho direito revelando as ripas de madeira quentes (fiel a #15!)
    if (iz < -13.2 && iy > 4.65 && hr > 0.62) continue;
    const rad = 0.16 + hr * 0.16;
    const col = ivyCols[k % ivyCols.length];
    floor.addFrustum(col, -6.98 - (hr * 0.10), iz, iy - rad * 0.85, iy + rad * 0.95, rad, rad * 0.72, 6);
  }
}

// 2D) Pedra rústica clara + Mosaico do Muro Central (x=-24.43, z=-2.00..4.20 — #14!)
{
  const wx = -24.43, zMid = 1.10;
  // Pedras rústicas claras sem contorno preto (no GLB floor) cobrindo a face oeste do bloco central
  const stoneCols = ['#b8b2aa', '#a59f97', '#c7c1b8', '#928c84', '#aea8a0'];
  for (let sy = 0.05; sy < 3.45; sy += 0.28) {
    const rowOff = (Math.round(sy * 10) % 2) * 0.18;
    for (let sz = -1.92 + rowOff; sz < 4.02; sz += 0.38) {
      const ci = (Math.round(sy * 7) + Math.round(sz * 11)) % stoneCols.length;
      const w = 0.32 + (ci % 2) * 0.04;
      const h = 0.23 + ((ci + 1) % 2) * 0.03;
      floor.addBox(stoneCols[Math.abs(ci)], wx - 0.06, sy, sz, wx + 0.01, sy + h, Math.min(4.16, sz + w));
    }
  }
  const mw = 2.4, mh = 2.4, y0m = 0.68, fr = 0.10;
  arch.addBox('#4a4139', wx - 0.14, y0m - fr, zMid - mw/2 - fr, wx + 0.02, y0m + mh + fr, zMid + mw/2 + fr);
  const tileCols = ['#dcd2c4', '#c9bba9', '#e8e0d5', '#b8a896', '#d3c7b7'];
  const n = 6, tw = mw / n, th = mh / n;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const tc = tileCols[(r * 3 + c * 2 + (r % 2)) % tileCols.length];
      floor.addBox(tc, wx - 0.18, y0m + r * th + 0.015, zMid - mw/2 + c * tw + 0.015, wx - 0.12, y0m + (r + 1) * th - 0.015, zMid - mw/2 + (c + 1) * tw - 0.015);
    }
  }
  arch.addBox('#f2ece1', wx - 0.16, 1.72, zMid - 1.56, wx - 0.02, 2.04, zMid - 1.44);
  arch.addBox('#f2ece1', wx - 0.16, 1.72, zMid + 1.44, wx - 0.02, 2.04, zMid + 1.56);
}

// 2E) Pórtico aberto da Porta Dupla Cinza (x=-19.79, z=0.57..2.71, y=3.6..6.2) -> agora ABERTA pro Escritório!
{
  const dx = -19.79;
  arch.addBox('#4e463f', dx - 0.12, 3.60, 0.45, dx + 0.06, 6.22, 0.60);
  arch.addBox('#4e463f', dx - 0.12, 3.60, 2.68, dx + 0.06, 6.22, 2.83);
  arch.addBox('#54483f', dx - 0.34, 6.20, 0.35, dx + 0.06, 6.40, 2.93);
  arch.addBox('#f2ece1', dx - 0.18, 5.25, 0.05, dx + 0.02, 5.68, 0.23);
  arch.addBox('#f2ece1', dx - 0.18, 5.25, 3.05, dx + 0.02, 5.68, 3.23);
}

// 2F) Ciprestes, Floreira NW e mãos-francesas da viga alta do Heliponto
function addCypress(cx, cz, yBase, potH, treeH, potR = 0.38, treeR = 0.42) {
  arch.addFrustum('#8f5438', cx, cz, yBase, yBase + potH, potR * 0.85, potR, 8);
  for (let i = 0; i < 3; i++) {
    const t0 = i / 3, t1 = (i + 1) / 3;
    arch.addFrustum(i % 2 === 0 ? '#3f5032' : '#4d613d', cx, cz, yBase + potH + t0 * treeH * 0.85, yBase + potH + t1 * treeH, treeR * (1 - t0 * 0.65), i === 2 ? 0.04 : treeR * (1 - t1 * 0.72), 7);
  }
}
addCypress(-20.45, 4.45, 3.60, 0.72, 2.55, 0.36, 0.36);
addCypress(-20.45, -0.45, 3.60, 0.72, 2.55, 0.36, 0.36);
addCypress(-24.50, 10.42, 0.65, 0.20, 2.35, 0.25, 0.95);
addCypress(-20.80, -24.60, 0.72, 0.10, 1.35, 0.22, 0.48);
addCypress(-15.40, -24.80, 0.72, 0.10, 1.45, 0.22, 0.52);

// (mãos-francesas diagonais removidas: não existem em #14/#15/#16/#17 e cortavam o topo de #15)

// 2G) PIANO DE CAUDA BRANCO no Lounge (#02: mais curvo e amplo no primeiro plano, cauda em S pronunciada, tampa curva aberta revelando harpa dourada!)
{
  const pcx = -14.95, pcz = 17.10, ang = -0.78; // R10: +1.1m mais perto da escada (f0082)
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const rp = (lx, lz) => [pcx + lx * ca - lz * sa, pcz + lx * sa + lz * ca];
  const r3 = (lx, y, lz) => { const [x, z] = rp(lx, lz); return [x, y, z]; };

  // Corpo curvo branco brilhante com curva em S acentuada (espinha reta em +Z local, bochecha larga e cintura côncava em -Z local!)
  const bodyLocal = [
    [-1.34,  0.84],
    [ 0.15,  0.84],
    [ 0.95,  0.76],
    [ 1.50,  0.52],
    [ 1.72,  0.14],
    [ 1.56, -0.26],
    [ 1.08, -0.42],
    [ 0.50, -0.36],
    [-0.08, -0.56],
    [-0.65, -0.82],
    [-1.34, -0.84],
  ];
  arch.addPolyPrism('#fcfaf5', bodyLocal.map(([x, z]) => rp(x, z)), 0.72, 1.08);

  // Moldura interna escura + harpa dourada brilhante e barras estruturais totalmente visíveis sob a tampa aberta em #02!
  const rimLocal = [
    [-1.08,  0.70],
    [ 0.95,  0.62],
    [ 1.48,  0.20],
    [ 1.02, -0.30],
    [ 0.44, -0.26],
    [-0.14, -0.48],
    [-1.08, -0.70],
  ];
  arch.addPolyPrism('#6e441c', rimLocal.map(([x, z]) => rp(x, z)), 1.07, 1.10);
  const harpLocal = [
    [-0.98,  0.60],
    [ 0.88,  0.52],
    [ 1.36,  0.16],
    [ 0.94, -0.24],
    [ 0.40, -0.20],
    [-0.16, -0.42],
    [-0.98, -0.60],
  ];
  arch.addPolyPrism('#dfa53c', harpLocal.map(([x, z]) => rp(x, z)), 1.09, 1.13);
  // Barras douradas e cordas internas bem legíveis
  arch.addBeam3D('#f2c868', r3(-0.92, 1.14, 0.30), r3(1.22, 1.14, 0.16), 0.05, 0.032);
  arch.addBeam3D('#f2c868', r3(-0.92, 1.14, -0.26), r3(0.88, 1.14, -0.14), 0.05, 0.032);
  arch.addBeam3D('#b47a24', r3(-0.78, 1.14, 0.48), r3(0.72, 1.14, -0.22), 0.035, 0.025);

  // Teclado branco e teclas pretas voltadas para baixo-direita em #02
  const kbW = [[-1.60, 0.76], [-1.30, 0.76], [-1.30, -0.76], [-1.60, -0.76]];
  arch.addPolyPrism('#fffefa', kbW.map(([x, z]) => rp(x, z)), 0.74, 0.88);
  const kbB = [[-1.48, 0.68], [-1.31, 0.68], [-1.31, -0.68], [-1.48, -0.68]];
  arch.addPolyPrism('#1e2024', kbB.map(([x, z]) => rp(x, z)), 0.88, 0.92);
  // Estante de partitura branca erguida sobre o teclado (voltada para a câmera #02)
  arch.addBeam3D('#fffdf8', r3(-1.12, 1.28, -0.44), r3(-1.12, 1.28, 0.42), 0.055, 0.36);

  // 3 pernas brancas esguias
  for (const [lx, lz] of [[-1.15, 0.66], [-1.15, -0.66], [1.35, 0.14]]) {
    const [x, z] = rp(lx, lz);
    arch.addFrustum('#f6f3ec', x, z, 0.02, 0.72, 0.06, 0.085, 8);
  }

  // Tampa branca CURVA acompanhando a silhueta em S, articulada na espinha (+Z local) aberta a ~46°
  const lidPts2D = [
    [-1.16,  0.80],
    [ 0.15,  0.80],
    [ 0.95,  0.72],
    [ 1.48,  0.48],
    [ 1.66,  0.14],
    [ 1.50, -0.22],
    [ 1.04, -0.38],
    [ 0.48, -0.32],
    [-0.08, -0.52],
    [-0.62, -0.76],
    [-1.16, -0.78],
  ];
  const lidAng = 0.78; // ~45 deg open around hinge lz = 0.80
  const cl = Math.cos(lidAng), sl = Math.sin(lidAng);
  const lidTop = lidPts2D.map(([lx, lz]) => {
    const d = 0.80 - lz;
    return r3(lx, 1.10 + d * sl, 0.80 - d * cl);
  });
  const lidThick = 0.045;
  const lidUp = lidTop.map(([x, y, z]) => [x, y + lidThick, z]);
  // Centroid fan for top & underside of curved lid
  let lcx = 0, lcy = 0, lcz = 0;
  for (const p of lidTop) { lcx += p[0]; lcy += p[1]; lcz += p[2]; }
  lcx /= lidTop.length; lcy /= lidTop.length; lcz /= lidTop.length;
  const cBot = [lcx, lcy, lcz];
  const cTop = [lcx, lcy + lidThick, lcz];
  for (let i = 0; i < lidTop.length; i++) {
    const j = (i + 1) % lidTop.length;
    arch.addTri('#fffdf9', cTop, lidUp[j], lidUp[i]);     // topo externo branco brilhante
    arch.addTri('#f5f0e6', cBot, lidTop[i], lidTop[j]);   // face interna voltada para a harpa/câmera
    arch.addQuad('#f0ece4', lidTop[i], lidUp[i], lidUp[j], lidTop[j]);
  }
  // Haste esguia sustentando a tampa aberta
  arch.addBeam3D('#dcd6ca', r3(-0.18, 1.10, -0.46), r3(-0.18, 1.10 + 1.26 * sl, 0.80 - 1.26 * cl), 0.03, 0.03);

  // Poltrona + mesinha + luminária de piso junto à vidraça esquerda expandida (z=18.3..19.2, 5m livres até a escada! 0da9431f!)
  arch.addBox('#6b5a4b', -13.10, 0.02, 18.25, -12.30, 0.45, 19.05);
  arch.addBox('#5c4d40', -13.10, 0.45, 18.80, -12.30, 0.92, 19.08);
  arch.addBox('#453a32', -12.15, 0.02, 18.40, -11.75, 0.48, 18.85);
  arch.addFrustum('#9a9ca0', -13.55, 18.75, 0.02, 1.70, 0.14, 0.03, 8);
  arch.addFrustum('#e8e4dc', -13.55, 18.75, 1.65, 1.88, 0.11, 0.11, 8);
}

// 2G2) LUSTRE PENDENTE DO LOUNGE (removido ripado escuro da parede oeste que poluía a borda direita de #12!)
// [R8 dedup] {
// [R8 dedup]   // Lustre pendente moderno de hastes verticais no teto (f0082 & f0130)
// [R8 dedup]   arch.addFrustum('#9b6935', -18.10, 12.30, 6.94, 7.00, 0.65, 0.65, 16);
// [R8 dedup]   for (let i = 0; i < 12; i++) {
// [R8 dedup]     const a = (i / 12) * Math.PI * 2;
// [R8 dedup]     const r = (i % 3 === 0) ? 0.18 : (i % 3 === 1 ? 0.36 : 0.50);
// [R8 dedup]     const len = 1.2 + (i % 4) * 0.38;
// [R8 dedup]     const hx = -18.10 + Math.cos(a) * r, hz = 12.30 + Math.sin(a) * r;
// [R8 dedup]     arch.addBox('#3d342c', hx - 0.015, 6.94 - len, hz - 0.015, hx + 0.015, 6.94, hz + 0.015);
// [R8 dedup]     arch.addBox('#c49a52', hx - 0.022, 6.94 - len - 0.22, hz - 0.022, hx + 0.022, 6.94 - len, hz + 0.022);
// [R8 dedup]   }
// [R8 dedup] }

// 2H) COZINHA COMPLETA + ILHA + MESA DE JANTAR + LAREIRA + ACADEMIA (imgKitFrame, imgFireComp, imgGymFrame, imgPoolFrame!)
{
  // --- A) ILHA DA COZINHA BRANCA (+0.60m Leste p/ alargar corredor oeste — R9 f0625) ---
  arch.addBox('#e6e1d8', 2.00, 0.02, -15.55, 7.10, 0.10, -12.85); // rodapé/plinto branco
  arch.addBox('#f2eee7', 2.20, 0.10, -15.20, 6.90, 0.96, -13.10); // corpo branco da ilha
  arch.addBox('#c49b56', 2.12, 0.96, -15.30, 6.98, 1.03, -13.00); // tampo claro com friso dourado
  arch.addBox('#b87846', 3.40, 1.02, -14.75, 4.70, 1.05, -13.65); // pia cobre/bronze embutida
  arch.addBox('#7b3f24', 5.20, 1.03, -14.65, 6.05, 1.09, -13.90); // tábua de corte de madeira
  // Adega na ponta direita da ilha
  arch.addBox('#4a3120', 6.45, 0.16, -15.24, 6.88, 0.88, -14.60);
  // 4 banquetas vermelhas com base cromada na frente da ilha
  for (const sx of [2.75, 3.85, 4.95, 6.05]) {
    arch.addFrustum('#c2c6cc', sx, -15.58, 0.02, 0.62, 0.22, 0.05, 8);
    arch.addBox('#9e2426', sx - 0.22, 0.62, -15.78, sx + 0.22, 0.72, -15.38);
    arch.addBox('#8c1e20', sx - 0.22, 0.72, -15.82, sx + 0.22, 1.02, -15.72); // encosto vermelho
  }

  // --- B) COZINHA COMPLETA AO FUNDO (ARMÁRIOS DE MADEIRA + BANCADA + COIFA + BAR CURVO BRANCO, imgKitFrame!) ---
  // Armários baixos e altos de madeira quente na parede leste/norte da cozinha (x=8.4..13.8, z=-9.2..-6.2)
  arch.addBox('#8c5329', 8.40, 0.02, -7.20, 13.60, 0.96, -6.10);  // balcão inferior
  arch.addBox('#e8e2d8', 8.36, 0.96, -7.26, 13.64, 1.03, -6.08);  // tampo mármore
  arch.addBox('#ebe6dd', 8.40, 1.03, -6.30, 13.60, 2.05, -6.08);  // backsplash claro iluminado
  arch.addBox('#854e26', 8.40, 2.05, -6.95, 13.60, 3.15, -6.08);  // armários superiores de madeira
  arch.addBox('#9ea4ab', 10.40, 1.75, -6.98, 11.60, 3.15, -6.15); // coifa inox
  arch.addBox('#939aa2', 8.45, 0.02, -7.15, 9.55, 2.45, -6.15);   // geladeira inox
  // Prateleiras de madeira com louças à direita dos armários
  arch.addBox('#7d4822', 12.10, 1.55, -13.00, 13.65, 1.63, -12.65);
  arch.addBox('#7d4822', 12.10, 2.05, -13.00, 13.65, 2.13, -12.65);
  // Bar/balcão curvo branco de pedra texturizada no fundo-direita da cozinha
  const barPts = [];
  for (let i = 0; i <= 12; i++) {
    const a = -Math.PI * 0.55 + (i / 12) * Math.PI * 1.1;
    barPts.push([12.8 + 1.65 * Math.cos(a), -14.2 + 1.65 * Math.sin(a)]);
  }
  barPts.push([11.8, -14.2]);
  arch.addPolyPrism('#ebe6dd', barPts, 0.02, 1.02);
  arch.addPolyPrism('#d9d4cb', barPts.map(([x, z]) => [12.8 + (x - 12.8) * 0.62, -14.2 + (z - -14.2) * 0.62]), 1.02, 3.15);

  // --- C) MESA DE JANTAR LONGA NO CANTO SUL + 8 CADEIRAS (x=1.2..7.8, z=-21.65..-20.15) ---
  arch.addBox('#7a4e2d', 1.20, 0.74, -21.65, 7.80, 0.84, -20.15); // tampo longo de madeira escura
  arch.addBox('#452c1b', 1.65, 0.02, -21.50, 1.95, 0.74, -20.30); // pé oeste
  arch.addBox('#452c1b', 7.05, 0.02, -21.50, 7.35, 0.74, -20.30); // pé leste
  for (const cx of [2.1, 3.6, 5.1, 6.6]) {
    // Cadeiras norte e sul da mesa
    arch.addBox('#3b2618', cx - 0.24, 0.02, -20.12, cx + 0.24, 0.48, -19.68);
    arch.addBox('#3b2618', cx - 0.24, 0.48, -19.76, cx + 0.24, 0.98, -19.66);
    arch.addBox('#3b2618', cx - 0.24, 0.02, -22.12, cx + 0.24, 0.48, -21.68);
    arch.addBox('#3b2618', cx - 0.24, 0.48, -22.14, cx + 0.24, 0.98, -22.04);
  }

  // --- D) DETALHES DA LAREIRA + QUADRO + PAREDE ONDULADA + APARADOR ---
  // Fogo brilhante na lareira (-1.43 face leste) + quadro claro emoldurado acima
  arch.addBox('#242220', -1.48, 0.30, -16.65, -1.39, 1.05, -15.35);
  arch.addBox('#e87824', -1.43, 0.34, -16.50, -1.37, 0.85, -15.50);
  arch.addBox('#f7c648', -1.41, 0.42, -16.30, -1.36, 0.72, -15.70);
  // Quadro emoldurado acima da lareira
  arch.addBox('#4a3c30', -1.44, 1.48, -16.85, -1.38, 2.42, -15.15);
  arch.addBox('#e3dac8', -1.40, 1.54, -16.78, -1.36, 2.36, -15.22);
  // Aparador escuro com tampo de madeira sob a parede ondulada (z=-8.36, x=-6.6..-1.5, imgFireFrame!)
  arch.addBox('#3b3633', -6.50, 0.02, -9.10, -1.50, 0.88, -8.38);
  arch.addBox('#9e743c', -6.54, 0.88, -9.14, -1.46, 0.95, -8.36);
  // Relevo horizontal na parede ondulada acima do aparador (imgFireFrame)
  for (let wy = 1.25; wy < 3.10; wy += 0.28) {
    arch.addBox('#dcd6cb', -6.50, wy, -8.42, -1.50, wy + 0.12, -8.34);
  }

  // --- E) ACADEMIA / GYM: RACK DE HALTERES + HALTERES NO CHÃO + MESA DE SINUCA AO FUNDO (imgGymFrame!) ---
  // Rack preto de halteres junto à parede fechada de madeira esquerda da Academia mais larga (x=-8.25..-7.50, z=2.0..7.2, imgGym2Frame!)
  arch.addBox('#202226', -8.25, 0.02, 2.00, -7.50, 0.82, 7.20);
  for (let dz = 2.35; dz <= 6.85; dz += 0.55) {
    arch.addBox('#363a42', -8.12, 0.82, dz - 0.16, -7.65, 0.98, dz + 0.16);
  }
  // 2 halteres soltos no chão da academia (imgGym2Frame)
  for (const [dx, dz] of [[-6.50, 5.20], [-6.15, 5.70]]) {
    arch.addBox('#262930', dx - 0.18, 0.04, dz - 0.08, dx - 0.08, 0.18, dz + 0.08);
    arch.addBox('#262930', dx + 0.08, 0.04, dz - 0.08, dx + 0.18, 0.18, dz + 0.08);
    arch.addBox('#7e848c', dx - 0.08, 0.09, dz - 0.025, dx + 0.08, 0.13, dz + 0.025);
  }
  // Mesa de Sinuca na posição real do decalque v3 (x=-5.55..-4.05, z=12.65..15.30 — sob o balanço em #12 e limpa em #02!)
  arch.addBox('#242220', -5.55, 0.64, 12.65, -4.05, 0.88, 15.30); // corpo da mesa
  arch.addBox('#315c48', -5.40, 0.88, 12.80, -4.20, 0.93, 15.15); // feltro verde
  for (const [lx, lz] of [[-5.42, 12.83], [-4.18, 12.83], [-5.42, 15.12], [-4.18, 15.12]]) {
    arch.addBox('#242220', lx - 0.09, 0.03, lz - 0.09, lx + 0.09, 0.64, lz + 0.09);
  }
  // [R10 removed floating yellow lamp above pool table — print Joao]
  // Mobiliário do Lounge (#02: sofá em L branco com painel de madeira voltado pro piano + almofadas vinho + abajures + mesa quadrada!)
  // Braço frontal norte (recuado para abrir o tapete claro do piano em #02, com painel de madeira embutido!)
  arch.addBox('#f0ece4', -17.60, 0.02, 7.65, -13.10, 0.72, 8.75);
  arch.addBox('#9c5f32', -17.20, 0.14, 8.73, -13.50, 0.58, 8.80); // painel de madeira nas costas do sofá (#02!)
  arch.addBox('#5a3418', -17.12, 0.18, 8.78, -16.25, 0.52, 8.82); // nicho escuro esquerdo do aparador do sofá
  arch.addBox('#5a3418', -14.45, 0.18, 8.78, -13.58, 0.52, 8.82); // nicho escuro direito do aparador do sofá
  arch.addBox('#8e222a', -17.35, 0.38, 7.60, -13.25, 0.76, 8.25); // almofadas vinho voltadas pra mesa
  // Braço oeste (lado direito de #02)
  arch.addBox('#f0ece4', -17.75, 0.02, 4.20, -16.65, 0.72, 8.75);
  arch.addBox('#8e222a', -17.15, 0.38, 4.40, -16.60, 0.76, 8.25); // almofadas vinho oeste
  // 2 abajures brancos nas pontas do sofá (#02)
  for (const [ax, az] of [[-17.45, 8.45], [-17.45, 4.65]]) {
    arch.addFrustum('#5c4a3c', ax, az, 0.72, 0.92, 0.08, 0.05, 8);
    arch.addFrustum('#f4efe6', ax, az, 0.92, 1.18, 0.14, 0.11, 8);
  }
  // Mesa de centro/lareira quadrada escura no centro do L
  arch.addBox('#3e3c3a', -15.95, 0.02, 5.50, -14.05, 0.44, 7.20);
  arch.addBox('#595550', -15.60, 0.44, 5.85, -14.40, 0.48, 6.85);
  // Porta de Pedra no Patamar Sul (#03, #15): alvenaria de pedra irregular de campo (Voronoi) cinza/bege com juntas irregulares (-18.00..-10.62, y=3.60..7.65) + porta larga e alta de vidro escuro reflexivo (-14.95..-11.95, y=3.60..7.42)!
  {
    const WX0 = -18.00, WX1 = -10.62, WY0 = 3.60, WY1 = 7.65;
    const DX0 = -14.95, DX1 = -11.95, DY1 = 7.42;
    const Z_MORTAR = -5.84;

    // Fundo de argamassa cinza-escuro recuada (juntas irregulares naturais de pedra seca como em #03)
    floor.addBox('#44474c', WX0, WY0, Z_MORTAR, DX0, WY1, -5.56);
    floor.addBox('#44474c', DX1, WY0, Z_MORTAR, WX1, WY1, -5.56);
    floor.addBox('#44474c', DX0, DY1, Z_MORTAR, DX1, WY1, -5.56);

    // Moldura arquitetônica branca avançada à esquerda (x=-18.22..-18.00) para recuo nítido da pedra (#03)
    floor.addBox('#efeae0', -18.22, 3.60, -6.04, -18.00, 8.40, -5.82);

    // PRNG determinístico p/ pedras irregulares (Voronoi) de campo em tons cinza e bege misturados (#03)
    let rngState = 20261227;
    const rand = () => {
      rngState = (rngState * 1664525 + 1013904223) >>> 0;
      return rngState / 4294967296;
    };

    const seeds = [];
    const cellX = 0.29, cellY = 0.23;
    for (let gy = WY0 - 0.15; gy < WY1 + 0.25; gy += cellY) {
      for (let gx = WX0 - 0.15; gx < WX1 + 0.25; gx += cellX) {
        seeds.push([gx + (rand() * 0.78 + 0.11) * cellX, gy + (rand() * 0.78 + 0.11) * cellY]);
      }
    }

    const clipHalfPlane = (poly, ax, ay, bx, by) => {
      // Keep points closer to (ax,ay) than (bx,by)
      const mx = (ax + bx) * 0.5, my = (ay + by) * 0.5;
      const nx = bx - ax, ny = by - ay;
      const out = [];
      for (let i = 0; i < poly.length; i++) {
        const p1 = poly[i], p2 = poly[(i + 1) % poly.length];
        const d1 = (p1[0] - mx) * nx + (p1[1] - my) * ny;
        const d2 = (p2[0] - mx) * nx + (p2[1] - my) * ny;
        if (d1 <= 0) {
          out.push(p1);
          if (d2 > 0) {
            const t = d1 / (d1 - d2);
            out.push([p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1])]);
          }
        } else if (d2 <= 0) {
          const t = d1 / (d1 - d2);
          out.push([p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1])]);
        }
      }
      return out;
    };

    const clipRect = (poly, x0, y0, x1, y1) => {
      let p = poly;
      const planes = [
        (pt) => pt[0] - x0,
        (pt) => x1 - pt[0],
        (pt) => pt[1] - y0,
        (pt) => y1 - pt[1],
      ];
      for (const fn of planes) {
        const next = [];
        for (let i = 0; i < p.length; i++) {
          const a = p[i], b = p[(i + 1) % p.length];
          const da = fn(a), db = fn(b);
          if (da >= 0) {
            next.push(a);
            if (db < 0) {
              const t = da / (da - db);
              next.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
            }
          } else if (db >= 0) {
            const t = da / (da - db);
            next.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
          }
        }
        p = next;
        if (p.length < 3) return [];
      }
      return p;
    };

    // Paleta de pedra de campo irregular: cinzas médios/escuros + bege/areia natural (#03)
    const stonePal = [
      '#7d7a74', '#8e887d', '#6e6c68', '#9b9284',
      '#616266', '#857d72', '#a39b8e', '#74726e',
      '#8f8a82', '#595a5e', '#94897a', '#7c7871',
    ];

    for (let i = 0; i < seeds.length; i++) {
      const [sx, sy] = seeds[i];
      if (sx < WX0 - 0.35 || sx > WX1 + 0.35 || sy < WY0 - 0.35 || sy > WY1 + 0.35) continue;
      if (sx > DX0 + 0.04 && sx < DX1 - 0.04 && sy < DY1 - 0.04) continue;

      let poly = [
        [sx - 0.55, sy - 0.55],
        [sx + 0.55, sy - 0.55],
        [sx + 0.55, sy + 0.55],
        [sx - 0.55, sy + 0.55],
      ];
      for (let j = 0; j < seeds.length; j++) {
        if (i === j) continue;
        const [ox, oy] = seeds[j];
        const dx = ox - sx, dy = oy - sy;
        if (dx * dx + dy * dy > 0.72) continue;
        poly = clipHalfPlane(poly, sx, sy, ox, oy);
        if (poly.length < 3) break;
      }
      if (poly.length < 3) continue;

      // Recorta na parede e evita invadir o vão da porta
      let rx0 = WX0, rx1 = WX1, ry0 = WY0, ry1 = WY1;
      if (sy < DY1) {
        if (sx <= DX0) rx1 = DX0;
        else if (sx >= DX1) rx0 = DX1;
        else continue;
      } else {
        ry0 = DY1;
      }
      poly = clipRect(poly, rx0, ry0, rx1, ry1);
      if (poly.length < 3) continue;

      // Centroide e leve encolhimento para junta irregular de argamassa
      let cx = 0, cy = 0;
      for (const pt of poly) { cx += pt[0]; cy += pt[1]; }
      cx /= poly.length; cy /= poly.length;
      const shrink = 0.87 + rand() * 0.05;
      const inset = poly.map(([px, py]) => [cx + (px - cx) * shrink, cy + (py - cy) * shrink]);

      const col = stonePal[Math.floor(rand() * stonePal.length)];
      const zFace = Z_MORTAR - (0.045 + rand() * 0.045);
      const nF = [(rand() - 0.5) * 0.22, 0.15 + rand() * 0.25, -0.92];
      // Triangula leque da face frontal voltada pra -Z (visível em #03!)
      for (let k = 1; k < inset.length - 1; k++) {
        const p0 = inset[0], p1 = inset[k], p2 = inset[k + 1];
        floor.addQuadNorm(col, [p0[0], p0[1], zFace], [p2[0], p2[1], zFace], [p1[0], p1[1], zFace], [p0[0], p0[1], zFace], nF);
      }
    }

    // Porta larga e alta de vidro escuro reflexivo (-14.95..-11.95, y=3.60..7.42 — fiel a #03!)
    arch.addBox('#cfd4da', DX0, 3.60, -5.89, DX0 + 0.08, DY1, -5.66); // batente prateado oeste
    arch.addBox('#cfd4da', DX1 - 0.08, 3.60, -5.89, DX1, DY1, -5.66); // batente prateado leste
    arch.addBox('#cfd4da', DX0, DY1 - 0.08, -5.89, DX1, DY1, -5.66); // travessa superior prateada
    arch.addBox('#cfd4da', DX0 + 0.08, 5.42, -5.87, DX1 - 0.08, 5.47, -5.75); // travessa central prateada fina
    // Folha visual de vidro escuro reflexivo (sem colisão)
    floor.addBox('#12151c', DX0 + 0.08, 3.62, -5.82, DX1 - 0.08, DY1 - 0.08, -5.74);
    floor.addBox('#1e2330', DX0 + 0.14, 5.50, -5.83, DX1 - 0.14, 7.25, -5.81); // reflexo superior sutil
    // Arandelas verticais nos dois lados da porta (#03)
    arch.addBox('#f6f2ea', DX0 - 0.34, 4.78, -5.94, DX0 - 0.22, 5.18, -5.85);
    arch.addBox('#f6f2ea', DX1 + 0.22, 4.78, -5.94, DX1 + 0.34, 5.18, -5.85);
  }
  // Mesa de jantar externa com 6 cadeiras sob/a leste do patamar no Pátio Sudoeste (#14, #15, #16!)
  arch.addBox('#5c3822', -11.30, 0.72, -14.10, -7.80, 0.82, -12.65);
  arch.addBox('#3b2416', -11.00, 0.02, -13.90, -10.75, 0.72, -12.85);
  arch.addBox('#3b2416', -8.35, 0.02, -13.90, -8.10, 0.72, -12.85);
  for (const cx of [-10.65, -9.55, -8.45]) {
    arch.addBox('#e6e1d7', cx - 0.22, 0.02, -12.60, cx + 0.22, 0.46, -12.15);
    arch.addBox('#33363d', cx - 0.22, 0.46, -12.23, cx + 0.22, 0.90, -12.13);
    arch.addBox('#e6e1d7', cx - 0.22, 0.02, -14.60, cx + 0.22, 0.46, -14.15);
    arch.addBox('#33363d', cx - 0.22, 0.46, -14.62, cx + 0.22, 0.90, -14.52);
  }
  // Vasos brancos quadrados com folhagem orgânica leve na borda leste do patamar (#15)
  for (const pz of [-10.70, -9.70]) {
    floor.addBox('#e8e3da', -11.18, 3.62, pz - 0.26, -10.74, 4.04, pz + 0.26);
    floor.addFrustum('#476b2a', -10.96, pz, 4.04, 4.55, 0.22, 0.28, 7);
    floor.addFrustum('#598234', -10.88, pz + 0.12, 4.22, 4.86, 0.18, 0.12, 6);
    floor.addFrustum('#3d5e24', -11.04, pz - 0.10, 4.16, 4.78, 0.17, 0.10, 6);
  }

  // --- F) TV NA PAREDE SÓLIDA DA SUÍTE (desobstrui a porta z=1.6..4.4!) + 2 PUFFS ---
  arch.addBox('#1b1d22', 8.83, 1.48, 5.10, 8.91, 2.58, 7.50); // TV widescreen montada na face oeste da parede sólida
  arch.addFrustum('#8f5e36', 7.55, 5.65, 0.02, 0.50, 0.34, 0.30, 10);
  arch.addFrustum('#8f5e36', 7.55, 6.95, 0.02, 0.50, 0.34, 0.30, 10);
  // --- G) DECK REBAIXADO + HIDRO RIPADA + ESCADAS + ESCADINHAS DA PISCINA (medidas decalque v3: #05, #06, #11!) ---
  // 5 degraus largos de blocos de pedra cinza-quente: leste e oeste simétricas em z=17.44..19.60 alinhadas ao fim da sala do piano (#05/#06/#11!)
  for (let i = 0; i < 5; i++) {
    const zLo = 17.44 + i * 0.432, zHi = zLo + 0.440;
    const yTop = -i * (0.95 / 5);
    const col = i % 2 === 0 ? '#b29e89' : '#a6927d';
    arch.addBox(col, 5.86, -0.95, zLo, 9.07, yTop, zHi);
    arch.addBox(col, -2.64, -0.95, zLo, 0.34, yTop, zHi);
    // Juntas sutis de blocos nos degraus
    for (let jx = 6.35; jx < 8.95; jx += 0.56) {
      arch.addBox('#776554', jx, yTop - 0.19, zLo, jx + 0.025, yTop + 0.004, zHi);
    }
    for (let jx = -2.15; jx < 0.25; jx += 0.56) {
      arch.addBox('#776554', jx, yTop - 0.19, zLo, jx + 0.025, yTop + 0.004, zHi);
    }
  }
  // Ripas horizontais de cedro quente nos 3 lados visíveis da hidro (x=0.35..5.85, z=16.67..19.60, altura esbelta até y=0.56)
  for (let hy = -0.83; hy < 0.50; hy += 0.12) {
    arch.addBox('#753f18', 0.33, hy, 19.58, 5.87, hy + 0.028, 19.62);
    arch.addBox('#753f18', 0.32, hy, 16.68, 0.36, hy + 0.028, 19.60);
    arch.addBox('#753f18', 5.84, hy, 16.68, 5.88, hy + 0.028, 19.60);
  }
  // Escadinhas de inox da piscina (borda norte leste e oeste, fiel a #05 e #06)
  for (const lx of [0.92, 5.28]) {
    arch.addBeam3D('#cfd4da', [lx, 0.02, 15.14], [lx, 0.62, 15.14], 0.035, 0.035);
    arch.addBeam3D('#cfd4da', [lx, 0.02, 15.69], [lx, 0.62, 15.69], 0.035, 0.035);
    arch.addBeam3D('#cfd4da', [lx, 0.62, 15.14], [lx, 0.62, 15.69], 0.035, 0.035);
  }
  // Corrimãos dourados inclinados nas laterais da hidro e no pilar oeste acompanhando os degraus (#05, #06)
  arch.addBeam3D('#c4a058', [8.98, 0.55, 17.44], [8.98, -0.40, 19.60], 0.045, 0.045); // r11c: corrimao na parede externa da escada leste (v2 f0768), nao sobre a ripa da hidro
  arch.addBeam3D('#c4a058', [-2.44, 0.62, 18.62], [-2.44, -0.07, 19.62], 0.032, 0.032);
  arch.addBeam3D('#c4a058', [-2.52, 0.55, 17.44], [-2.52, -0.40, 19.60], 0.045, 0.045); // r11c: corrimao na borda externa da escada oeste
  // Cadeiras brancas de deck + guarda-sóis fechados oliva-dourados junto ao guarda-corpo de vidro norte (z=21.92..22.64)
  for (const cx of [-1.25, 0.25, 5.95, 7.45]) {
    arch.addBox('#332c28', cx - 0.36, -0.93, 21.92, cx + 0.36, -0.53, 22.64);
    arch.addBox('#ece7de', cx - 0.32, -0.53, 21.96, cx + 0.32, -0.39, 22.59);
    arch.addBox('#ece7de', cx - 0.32, -0.39, 22.46, cx + 0.32,  0.07, 22.61);
  }
  for (const ux of [-0.50, 6.70]) {
    arch.addBox('#3d3834', ux - 0.26, -0.93, 22.10, ux + 0.26, -0.87, 22.62);
    arch.addFrustum('#5c554d', ux, 22.36, -0.87, 0.70, 0.04, 0.04, 6);
    arch.addFrustum('#9a8938', ux, 22.36, 0.50, 2.25, 0.22, 0.05, 8);
  }
  // Vegetação na floreira branca da suíte e nas floreiras do deck (#05, #06, #11)
  floor.addBox('#4b6c2c', 8.32, 0.58, 5.30, 8.88, 0.92, 8.20);
  floor.addFrustum('#4b6c2c', -2.18, 22.59, -0.35, 0.45, 0.36, 0.28, 7);
  floor.addFrustum('#4b6c2c', 8.60, 22.59, -0.35, 0.45, 0.36, 0.28, 7);
  // 3 quadros emoldurados centralizados nas 3 grandes aberturas quadradas sobre a piscina (#05, #06, #10, #11!)
  for (const qx of [-0.40, 3.40, 7.20]) {
    arch.addBox('#2e2b28', qx - 1.05, 4.65, -5.82, qx + 1.05, 6.20, -5.74);
    arch.addBox('#f0ebe2', qx - 0.95, 4.75, -5.74, qx + 0.95, 6.10, -5.71);
    arch.addBox('#525b66', qx - 0.70, 4.95, -5.71, qx + 0.70, 5.90, -5.69);
  }

  // Ripas verticais de madeira na pilastra central entre Piscina e Cozinha (x=1.8..6.4, z=-5.8..-3.4, y=0..3.25!)
  for (let rx = 1.95; rx <= 6.25; rx += 0.24) {
    if (rx > 3.55 && rx < 4.65) continue; // deixa o nicho/janela central livre (imgPoolFrame!)
    arch.addBox('#6e4222', rx, 0.02, -3.42, rx + 0.09, 3.22, -3.34);
  }
}

// 2I) ESCADA DE MADEIRA/MÁRMORE DO LOUNGE (x=-12.40..-7.15, z=13.50..15.80 — ampla em #02 e #12, limpa fora de #01!)
{
  // Teto do Lounge mais alto (y=9.50), viga norte e trecho norte da parede oeste em floor.glb (shadow:false -> sol na escada e parede branca em #02 e #12!)
  floor.addBox('#f5f1ea', -19.79, 9.52, 9.36, -2.52, 9.85, 23.60);
  floor.addQuadNorm('#f0eae0', [-19.79, 9.495, 9.36], [-2.52, 9.495, 9.36], [-2.52, 9.495, 23.60], [-19.79, 9.495, 23.60], [0.20, 0.50, 0.14]);
  floor.addBox('#f5f1ea', -19.79, 9.50, 23.35, -2.52, 9.90, 23.75);
  floor.addBox('#ede8df', -19.79, 7.40, 11.80, -19.35, 9.50, 23.60);
  // Parede oeste do Lounge com VAO REAL da janela alta sobre o piano (z=16.30..20.10, y=4.40..6.90 — f0082!)
  floor.addBox('#ede8df', -19.79, 0.00, 14.05, -19.35, 4.40, 23.60);
  floor.addBox('#ede8df', -19.79, 6.90, 14.05, -19.35, 7.40, 23.60);
  floor.addBox('#ede8df', -19.79, 4.40, 14.05, -19.35, 6.90, 16.30);
  floor.addBox('#ede8df', -19.79, 4.40, 20.10, -19.35, 6.90, 23.60);
  // Faces ensolaradas do pilar de canto NE (x=-3.85..-2.45, z=22.60..23.85) e da viga de transição do teto em z=9.49 (#12!)
  {
    const pSunN = [0.53, 0.78, 0.33];
    const pSideN = [0.25, 0.58, 0.18];
    floor.addQuadNorm('#f7eee0', [-3.86, 0.02, 23.86], [-2.44, 0.02, 23.86], [-2.44, 9.90, 23.86], [-3.86, 9.90, 23.86], pSunN);
    floor.addQuadNorm('#efe4d4', [-3.86, 0.02, 22.59], [-3.86, 0.02, 23.86], [-3.86, 9.90, 23.86], [-3.86, 9.90, 22.59], pSideN);
    floor.addQuadNorm('#f4efe7', [-11.64, 8.39, 9.49], [-2.52, 8.39, 9.49], [-2.52, 9.52, 9.49], [-11.64, 9.52, 9.49], pSideN);
  }

  const sxStart = -12.40, sxEnd = -7.15, sz0 = 12.60, sz1 = 14.80;
  const steps = 22, run = (sxEnd - sxStart) / steps, rise = 3.6 / steps;
  for (let i = 0; i < steps; i++) {
    const xLo = sxStart + i * run, xHi = xLo + run + 0.01, yTop = (i + 1) * rise;
    arch.addBox(i % 2 === 0 ? '#faebd0' : '#f2dcb8', xLo, Math.max(0, yTop - rise - 0.12), sz0, xHi, yTop, sz1);
    arch.addBox('#d6b064', xLo, yTop - 0.03, sz0, xLo + 0.05, yTop + 0.005, sz1);
  }
  // Mureta branca limpa na face frontal norte da escada (z=15.78..16.08) mais alta no topo (y1t=4.72) com face norte clara ao sol
  {
    const zA = 14.78, zB = 15.05, y0b = 0.0, y0t = 0.95, y1b = 0.0, y1t = 4.72;
    const sunN = [0.53, 0.78, 0.33]; // direção real do sol em world.js (+ext*0.8, 50, +ext*0.5)
    const midN = [0.22, 0.55, 0.15];
    arch.addQuadNorm('#fffaf2', [sxStart, y0b, zB], [sxEnd, y1b, zB], [sxEnd, y1t, zB], [sxStart, y0t, zB], sunN); // face norte clara!
    arch.addQuadNorm('#f4eee4', [sxEnd, y1b, zA], [sxStart, y0b, zA], [sxStart, y0t, zA], [sxEnd, y1t, zA], midN);
    arch.addQuad('#fffaf2', [sxStart, y0t, zB], [sxEnd, y1t, zB], [sxEnd, y1t, zA], [sxStart, y0t, zA]);
    arch.addQuad('#f4eee4', [sxStart, y0b, zA], [sxStart, y0b, zB], [sxStart, y0t, zB], [sxStart, y0t, zA]);
    arch.addQuad('#f4eee4', [sxEnd, y1b, zB], [sxEnd, y1b, zA], [sxEnd, y1t, zA], [sxEnd, y1t, zB]);
  }
  arch.addBeam3D('#d0aa5c', [sxStart, 0.98, 14.92], [sxEnd, 4.48, 14.92], 0.048, 0.048);
  arch.addBeam3D('#d0aa5c', [sxStart, 0.98, 12.68], [sxEnd, 4.48, 12.68], 0.048, 0.048);
  // Parede branca alta atrás da escada até y=9.52 (x0=-11.48 p/ abrir madeira em #02; x1=-7.70 p/ revelar os 4 quadros em #12!)
  {
    const x0 = -11.48, y0 = 0.02, z0 = 13.05, x1 = -7.70, y1 = 9.52, z1 = 13.50;
    const sunN = [0.53, 0.78, 0.33];   // faixa toon mais clara (sol pleno)
    const sideN = [0.16, 0.44, 0.08];  // faixa toon média-clara para leitura suave da quina oeste
    const backN = [-0.28, 0.22, -0.82]; // faixa sombreada discreta na face sul (galeria #04)
    // +Z_src (face norte principal da parede branca, voltada pra escada em #02 e #12)
    floor.addQuadNorm('#fffaf0', [x0,y0,z1], [x1,y0,z1], [x1,y1,z1], [x0,y1,z1], sunN);
    // -X (face oeste apenas acima da madeira, y=3.24..8.42 -> abaixo é madeira contínua em #02!)
    floor.addQuadNorm('#ebe3d7', [x0,3.24,z0], [x0,3.24,z1], [x0,y1,z1], [x0,y1,z0], sideN);
    // Demais faces (+X, -Z_src, +Y, -Y)
    floor.addQuad('#efe8dc', [x1,y0,z1], [x1,y0,z0], [x1,y1,z0], [x1,y1,z1]);
    floor.addQuadNorm('#dcd5ca', [x1,y0,z0], [x0,y0,z0], [x0,y1,z0], [x1,y1,z0], backN);
    floor.addQuad('#f5efe6', [x0,y1,z1], [x1,y1,z1], [x1,y1,z0], [x0,y1,z0]);
    floor.addQuad('#f5efe6', [x0,y0,z0], [x1,y0,z0], [x1,y0,z1], [x0,y0,z1]);
    // [R9 removed phantom wide mezzanine overhang at x=-3.79 / z=12.615]
  }

  // Nicho de madeira clara trapezoidal embutido na lateral branca da escada (em floor.glb = sem contorno preto grosso em #02/#12!)
  {
    const nz = 15.07, woodN = [0.45, 0.72, 0.35];
    floor.addQuadNorm('#8c5a30', [-10.85, 0.38, nz], [-7.65, 0.38, nz], [-7.65, 2.10, nz], [-10.85, 0.78, nz], woodN);
    floor.addBox('#b88652', -10.90, 0.34, 15.05, -7.62, 0.42, 15.16);
    floor.addBox('#b88652', -10.25, 0.94, 15.05, -7.62, 1.00, 15.16);
    floor.addBox('#b88652', -9.35, 1.50, 15.05, -7.62, 1.56, 15.16);
    floor.addBox('#9c6e40', -7.68, 0.34, 15.05, -7.60, 2.14, 15.16);
    const bkCols = ['#8e3528','#3a4f66','#c8b89a','#5c6b4e','#784c2c','#a67c52','#323842'];
    for (let bi = 0; bi < 14; bi++) {
      const bx = -10.65 + bi * 0.205;
      floor.addBox(bkCols[bi % bkCols.length], bx, 0.42, 15.07, bx + 0.16, 0.84 + (bi % 3) * 0.03, 15.15);
      if (bx > -10.05) floor.addBox(bkCols[(bi + 2) % bkCols.length], bx, 1.00, 15.07, bx + 0.16, 1.38 + (bi % 2) * 0.04, 15.15);
    }
  }
  // Face de madeira caramelo quente iluminada (floor.glb sem sombra da laje!) + vão âmbar luminoso do elevador (#02!)
  {
    const wx = -11.655;
    const woodN = [0.32, 0.68, 0.25];
    const glowN = [0.53, 0.78, 0.33];
    // Painéis de madeira caramelo quente (-X) ao sul, norte e sobre o vão do elevador
    floor.addQuadNorm('#c97f36', [wx, 0.02, 4.00], [wx, 0.02, 7.68], [wx, 3.24, 7.68], [wx, 3.24, 4.00], woodN);
    floor.addQuadNorm('#cf853a', [wx, 0.02, 9.32], [wx, 0.02, 13.50], [wx, 3.24, 13.50], [wx, 3.24, 9.32], woodN);
    floor.addQuadNorm('#c97f36', [wx, 2.66, 7.68], [wx, 2.66, 9.32], [wx, 3.24, 9.32], [wx, 3.24, 7.68], woodN);
    // Frisos verticais sutis dos painéis de madeira
    for (const wz of [5.25, 6.45, 10.55, 11.80]) {
      floor.addBox('#8e5320', wx - 0.012, 0.02, wz - 0.015, wx + 0.005, 3.24, wz + 0.015);
    }
    // Fundo âmbar luminoso do elevador (-X) + friso central + requadros nítidos
    floor.addQuadNorm('#ffd782', [-11.35, 0.02, 7.74], [-11.35, 0.02, 9.26], [-11.35, 2.62, 9.26], [-11.35, 2.62, 7.74], glowN);
    floor.addBox('#b87430', -11.36, 0.02, 8.47, -11.34, 2.62, 8.53); // friso central da porta do elevador
    floor.addBox('#d69348', -11.63, 0.02, 7.70, -11.32, 2.65, 7.76); // requadro sul
    floor.addBox('#d69348', -11.63, 0.02, 9.24, -11.32, 2.65, 9.30); // requadro norte
    floor.addBox('#d69348', -11.63, 2.59, 7.70, -11.32, 2.65, 9.30); // requadro superior
    arch.addBox('#4a2c15', -11.69, 0.02, 7.64, -11.63, 2.69, 7.72);
    arch.addBox('#4a2c15', -11.69, 0.02, 9.28, -11.63, 2.69, 9.36);
    arch.addBox('#4a2c15', -11.69, 2.62, 7.64, -11.63, 2.71, 9.36);
    arch.addFrustum('#e5c782', -11.73, 10.75, 1.65, 2.02, 0.03, 0.14, 6);
  }

  // 4 quadros coloridos na parede sul da Galeria do 1º andar + arandelas douradas na parede oeste (#01, #12!)
  const panelColors = [
    ['#2b4c7e', '#d9a326', '#c43a2b'],
    ['#d9a326', '#1f242c', '#e6dfd3'],
    ['#c43a2b', '#2b4c7e', '#e6a825'],
    ['#263b5e', '#c94a38', '#e8e2d8'],
  ];
  for (let pi = 0; pi < 4; pi++) {
    const px0 = -6.32 + pi * 0.84;
    arch.addBox('#ece7de', px0, 5.05, -7.27, px0 + 0.76, 6.45, -7.22);
    arch.addBox(panelColors[pi][0], px0 + 0.05, 5.75, -7.22, px0 + 0.40, 6.38, -7.20);
    arch.addBox(panelColors[pi][1], px0 + 0.40, 5.75, -7.22, px0 + 0.71, 6.38, -7.20);
    arch.addBox(panelColors[pi][2], px0 + 0.05, 5.12, -7.22, px0 + 0.71, 5.75, -7.20);
  }
  // Arandelas douradas na parede oeste da galeria (#01)
  for (const sz of [3.60, 7.60]) {
    arch.addFrustum('#d8b460', -11.42, sz, 5.05, 5.42, 0.04, 0.14, 6);
  }
}

// 2J) ESCADA DO JARDIM REORIENTADA + PÁTIO DE PEDRA + BORDAS DE CERCAS VIVAS (#08, #09)
{
  // Escada larga de pedra clara: pé no leste (x=27.60), sobe para oeste (x=22.45), largura z=-11.20..-7.85 (#08!)
  const sxFoot = 27.60, sxTop = 22.45, sz0 = -11.20, sz1 = -7.85;
  const steps = 18, run = (sxFoot - sxTop) / steps, rise = 3.6 / steps;
  for (let i = 0; i < steps; i++) {
    const xHi = sxFoot - i * run, xLo = xHi - run - 0.01, yTop = (i + 1) * rise;
    // Degraus em pedra clara no GLB floor (sem contorno preto pesado)
    floor.addBox(i % 2 === 0 ? '#c2bdb4' : '#b4afa6', xLo, Math.max(0, yTop - rise - 0.10), sz0, xHi, yTop, sz1);
    floor.addBox('#8d887f', xHi - 0.03, Math.max(0, yTop - rise), sz0, xHi, yTop - 0.02, sz1);
  }
  // Mureta lateral baixa limpa na borda esquerda (sul, z=-11.48..-11.20)
  floor.addSlopedWallX('#9c978e', sxTop, sxFoot + 0.05, -11.48, -11.20, 0, 4.05, 0, 0.52); // lateral em pedra cinza (f0838)
  floor.addSlopedWallX('#cfc9be', sxTop - 0.05, sxFoot + 0.08, -11.52, -11.18, 4.05, 4.18, 0.52, 0.64); // capeamento superior inclinado de pedra lisa (f0838)
  for (let sy = 0.55; sy <= 3.55; sy += 0.50) {
    const xEnd = sxFoot - (sy / 3.6) * (sxFoot - sxTop);
    if (xEnd > sxTop + 0.2) floor.addBox('#7b766e', sxTop + 0.05, sy, -11.50, xEnd, sy + 0.03, -11.47); // juntas horizontais de pedra
  }
  // Muro de arrimo com folhagem densa de hera no lado direito (+Z, z=-7.85..-7.15) da escada (#08!)
  floor.addBox('#324d1e', 24.55, 1.35, -7.88, 27.78, 3.05, -7.12);
  const ivyCols = ['#365420', '#456728', '#2c4619', '#527530'];
  for (let ix = 24.75; ix <= 27.60; ix += 0.45) {
    for (let iy = 1.65; iy <= 3.10; iy += 0.48) {
      const ci = Math.abs(Math.round(ix * 5) + Math.round(iy * 7)) % ivyCols.length;
      floor.addFrustum(ivyCols[ci], ix, -7.50 + ((ci % 2) - 0.5) * 0.25, iy - 0.22, iy + 0.26, 0.36, 0.24, 6);
    }
  }
  // Plantinha/canteiro baixo na floreira da ponta do muro de hera (#08)
  floor.addBox('#364d24', 27.82, 0.66, -7.88, 28.48, 0.78, -7.12);
  // Faixa de brita/cascalho + piso de pedra no patamar superior (f3!)
  floor.addBox('#6e7074', 20.60, 3.61, -8.45, 22.00, 3.64, -5.50);
  floor.addBox('#918d86', 18.22, 3.61, -8.45, 20.60, 3.64, -5.50);
  // Floreira baixa de pedra na parede esquerda do patamar superior (f3!)
  arch.addBox('#8e8980', 18.22, 3.60, -8.40, 18.70, 4.25, -6.90);
  arch.addBox('#3a5c32', 18.26, 4.25, -8.34, 18.66, 4.55, -6.96);
  // Faixa esquerda (sul) de grama com placas de passagem ocupando toda a lateral até a mureta externa -23.55 (#08!)
  floor.addBox('#3a5428', 19.30, 0.025, -23.55, 34.05, 0.030, -11.20);
  // Faixa de grama sob a ponta sul da calçada transversal até a mureta externa (#08 canto inf. esq.)
  floor.addBox('#3a5428', 34.05, 0.025, -23.55, 38.15, 0.030, -21.20);
  // Canteiro escuro estreito junto à sebe inferior-direita sob as espreguiçadeiras
  floor.addBox('#2b3c1f', 37.55, 0.025, 1.80, 38.68, 0.031, 10.20);
  // Placas retangulares de passagem largas na faixa de grama sul ligando a saída da cozinha à faixa transversal (#08)
  for (let px = 19.65; px <= 33.25; px += 0.98) {
    floor.addBox('#bab6af', px, 0.031, -19.50, px + 0.70, 0.038, -15.50);
  }
  // Patamar de pedra clara ao pé da escada larga (x=27.60..34.00, z=-11.20..-7.85 — paginação clara distinta do pátio! #08)
  for (let pz = -11.20; pz < -7.85; pz += 0.67) {
    for (let px = 27.60; px < 34.00; px += 0.80) {
      const c = ((Math.round(px * 3) + Math.round(pz * 3)) % 2 === 0) ? '#cac5bc' : '#bbb6ad';
      floor.addBox(c, px, 0.032, pz, Math.min(34.00, px + 0.76), 0.038, Math.min(-7.85, pz + 0.63));
    }
  }
  // Pátio de pedra cinza estendido da parede oeste até a faixa transversal e até a pérgola (#08, #09)
  for (let pz = -7.85; pz < 6.80; pz += 1.22) {
    for (let px = 24.35; px < 34.00; px += 1.20) {
      const c = ((Math.round(px * 2) + Math.round(pz * 3)) % 2 === 0) ? '#a6a29b' : '#98948d';
      floor.addBox(c, px, 0.031, pz, Math.min(34.00, px + 1.15), 0.037, Math.min(6.80, pz + 1.17));
    }
  }
  // Extensão de pedra a oeste da pérgola até a floreira do pinheiro (x=24.35..27.80, z=6.80..8.80)
  for (let pz = 6.80; pz < 8.80; pz += 0.90) {
    for (let px = 24.35; px < 27.80; px += 1.15) {
      const c = ((Math.round(px * 2) + Math.round(pz * 3)) % 2 === 0) ? '#a6a29b' : '#98948d';
      floor.addBox(c, px, 0.031, pz, Math.min(27.80, px + 1.10), 0.037, Math.min(8.80, pz + 0.85));
    }
  }
  // Faixa transversal larga de pedra conectando até as sebes/deck leste e descendo até o gramado sul (#08)
  for (let px = 34.00; px < 38.10; px += 1.03) {
    const zMax = px < 35.25 ? 6.80 : (px < 37.55 ? 10.20 : 1.80);
    for (let pz = -21.20; pz < zMax; pz += 1.14) {
      const c = ((Math.round(px) + Math.round(pz)) % 2 === 0) ? '#9e9b95' : '#8f8c86';
      floor.addBox(c, px, 0.031, pz, Math.min(38.15, px + 0.98), 0.038, Math.min(zMax, pz + 1.09));
    }
  }
  floor.addBox('#c8c3ba', 27.60, 0.038, -1.20, 32.60, 0.043, 4.20);
  // Sebes densas e aparadas verde-oliva escuro sobre as muretas de pedra do Jardim (#08, #09)
  floor.addBox('#354f1e', 35.15, 0.60, 10.20, 43.00, 1.38, 15.10);
  floor.addBox('#354f1e', 38.65, 0.60, 1.80, 43.00, 1.38, 10.20);
  floor.addBox('#354f1e', 38.15, 0.60, -23.40, 43.00, 1.38, -4.40);
  const hedgeCols = ['#3d5a22', '#4c6d29', '#5a7d30', '#334c1c'];
  for (let hz = 10.4; hz < 14.9; hz += 0.75) {
    for (let hx = 35.40; hx < 42.8; hx += 0.85) {
      const ci = (Math.round(hx * 3) + Math.round(hz * 5)) % hedgeCols.length;
      floor.addFrustum(hedgeCols[ci], hx, hz, 1.15, 1.56 + (ci % 2) * 0.12, 0.62, 0.42, 7);
    }
  }
  for (let hz = 2.0; hz < 10.0; hz += 0.75) {
    for (let hx = 38.85; hx < 42.8; hx += 0.85) {
      const ci = (Math.round(hx * 3) + Math.round(hz * 5)) % hedgeCols.length;
      floor.addFrustum(hedgeCols[ci], hx, hz, 1.15, 1.56 + (ci % 2) * 0.12, 0.62, 0.42, 7);
    }
  }
  for (let hz = -23.1; hz < -4.6; hz += 0.75) {
    for (let hx = 38.35; hx < 42.8; hx += 0.85) {
      const ci = (Math.round(hx * 3) + Math.round(hz * 5)) % hedgeCols.length;
      floor.addFrustum(hedgeCols[ci], hx, hz, 1.15, 1.56 + (ci % 2) * 0.12, 0.62, 0.42, 7);
    }
  }
  // Cadeiras sob a pérgola (#08)
  for (const px of [30.30, 31.45, 32.60]) {
    arch.addBox('#3c3a38', px - 0.22, 0.18, 8.95, px + 0.22, 0.62, 9.38);
    arch.addBox('#3c3a38', px - 0.22, 0.18, 11.02, px + 0.22, 0.62, 11.45);
  }
  // 4 espreguiçadeiras claras encostadas na sebe leste + 2 arbustos redondos laterais + 2 guarda-sóis fechados (#08, #09)
  for (const lz of [2.9, 4.45, 6.0, 7.55]) {
    arch.addBox('#87542e', 37.35, 0.04, lz - 0.36, 38.58, 0.26, lz + 0.36);
    arch.addBox('#e6e1d7', 37.42, 0.26, lz - 0.32, 38.50, 0.36, lz + 0.32);
    arch.addBox('#e6e1d7', 38.15, 0.36, lz - 0.32, 38.52, 0.74, lz + 0.32);
  }
  for (const sz of [1.95, 8.85]) {
    floor.addFrustum('#3e5b24', 38.12, sz, 0.04, 1.02, 0.42, 0.32, 8);
  }
  for (const uz of [3.68, 6.78]) {
    arch.addFrustum('#5c5a56', 38.25, uz, 0.04, 2.25, 0.05, 0.04, 6);
    arch.addFrustum('#eceae4', 38.25, uz, 1.15, 2.38, 0.26, 0.05, 8);
  }
  // Pinheiro escuro na floreira a oeste da pérgola (#08)
  arch.addBox('#8e8980', 25.30, 0.02, 8.80, 27.30, 0.75, 11.40);
  arch.addFrustum('#2d4a26', 26.30, 10.10, 0.75, 4.65, 1.05, 0.12, 9);
  // 4 vasos brancos com arbustos aparados flanqueando a entrada do Jardim (acabamento Horizonte)
  for (const sz of [-0.55, 0.55, 4.85, 5.95]) {
    arch.addBox('#e6e0d6', 24.62, 0.02, sz - 0.30, 25.22, 0.52, sz + 0.30);
    arch.addFrustum('#3e5e2a', 24.92, sz, 0.52, 1.18, 0.34, 0.24, 10);
  }
  // Carrinho de bar de madeira e latão junto à parede direita na saída do Corredor Chevron (imgCorrFrame!)
  arch.addBox('#5e3822', 16.55, 3.66, -5.80, 17.75, 4.46, -5.18);
  arch.addBox('#e6e2da', 16.52, 4.46, -5.82, 17.78, 4.52, -5.16);
  arch.addBox('#b8944f', 17.72, 3.66, -5.82, 17.78, 4.62, -5.16);
  arch.addFrustum('#1e3d28', 16.85, -5.45, 4.52, 4.82, 0.04, 0.025, 6);
  arch.addFrustum('#4a2018', 17.25, -5.50, 4.52, 4.78, 0.04, 0.025, 6);
}

// 2K) ESCADA DA SALA DO PÂNICO (x=9.07..13.50, z=-7.86..1.57, desce Térreo y=0 -> Subsolo y=-3.6 indo +Z)
{
  const sx0 = 9.25, sx1 = 13.30, szStart = -7.20, szEnd = 0.60;
  const steps = 16, run = (szEnd - szStart) / steps, rise = 3.6 / steps;
  for (let i = 0; i < steps; i++) {
    const zA = szStart + i * run, zB = zA + run + 0.01, yTop = -i * rise;
    arch.addBox(i % 2 === 0 ? '#4d525c' : '#444952', sx0, yTop - rise - 0.08, zA, sx1, yTop, zB);
  }
}

// 2L) FOGUEIRA DO JARDIM LESTE ampliada (x=29.0..31.2, z=0.4..2.6) + vegetação nas floreiras SE (#08)
{
  const fcx = 30.10, fcz = 1.50;
  arch.addBox('#b5afa6', 29.00, 0.03, 0.40, 31.20, 0.56, 2.60);
  arch.addBox('#ece6dc', 28.96, 0.56, 0.36, 31.24, 0.62, 2.64);
  arch.addBox('#262423', 29.36, 0.62, 0.76, 30.84, 0.68, 2.24);
  arch.addFrustum('#c94d18', fcx, fcz, 0.66, 0.78, 0.34, 0.18, 10);
  arch.addFrustum('#f5a623', fcx, fcz, 0.70, 0.84, 0.18, 0.06, 8);
  // Arbustos baixos nas floreiras SE (junto à borda sul e à lateral da escada, sem cones altos)
  for (const [bx, bz] of [[21.60, -22.55], [27.40, -22.55], [23.70, -12.22]]) {
    arch.addBox('#3a5c32', bx - 0.55, 0.66, bz - 0.32, bx + 0.55, 0.98, bz + 0.32);
  }
}

// (brita duplicada sobre hall/banheiro removida p/ limpar #09 e #10)

// Brita sobre a laje da cozinha (source z=-23.50..-6.00)
{
  floor.addBox('#6e675c', -6.93, 3.642, -23.50, 18.80, 3.652, -6.00);
  for (let x = -6.6; x < 18.4; x += 0.55) {
    for (let z = -23.2; z < -6.2; z += 0.62) {
      const j = ((Math.round(x*10) + Math.round(z*10)) % 3);
      floor.addBox(j === 0 ? '#5c564c' : j === 1 ? '#8a8174' : '#7a7266', x, 3.653, z, x + 0.16, 3.662, z + 0.13);
    }
  }
}

// Lixeira cilíndrica preta junto ao chanfro sul do canteiro + balizadores baixos nos dois lados da passarela (#09)
arch.addFrustum('#222428', 21.62, -1.05, 3.63, 4.38, 0.23, 0.25, 10);
for (const bz of [-4.2, -1.4, 1.5, 4.4, 7.0]) {
  arch.addBox('#2e3136', 15.38, 3.63, bz - 0.045, 15.47, 3.98, bz + 0.045);
  arch.addBox('#2e3136', 21.18, 3.63, bz - 0.045, 21.27, 3.98, bz + 0.045);
}

// Massa densa, alta e orgânica de árvores folhosas + sebe aparada estritamente contida no canteiro largo (#08, #09, #10!)
// Usa aglomerados foliares irregulares rotacionados (octaedros orgânicos finos, sem bolas lisas nem blocos facetados grandes)
{
  const addLeafTuft = (hex, cx, cy, cz, rx, ry, rz, yaw, pitch) => {
    const cyw = Math.cos(yaw), syw = Math.sin(yaw);
    const cpi = Math.cos(pitch), spi = Math.sin(pitch);
    const xf = (x, y, z) => {
      // pitch around X, then yaw around Y
      const y1 = y * cpi - z * spi;
      const z1 = y * spi + z * cpi;
      return [cx + x * cyw + z1 * syw, cy + y1, cz - x * syw + z1 * cyw];
    };
    const px = xf(rx, 0, 0), nx = xf(-rx, 0, 0);
    const py = xf(0, ry, 0), ny = xf(0, -ry, 0);
    const pz = xf(0, 0, rz), nz = xf(0, 0, -rz);
    floor.addTri(hex, py, px, pz);
    floor.addTri(hex, py, pz, nx);
    floor.addTri(hex, py, nx, nz);
    floor.addTri(hex, py, nz, px);
    floor.addTri(hex, ny, pz, px);
    floor.addTri(hex, ny, nx, pz);
    floor.addTri(hex, ny, nz, nx);
    floor.addTri(hex, ny, px, nz);
  };

  const hash = (n) => {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  };

  // Base contínua de sebe verde-escura aparada rente ao rufo bronze (z=-0.80..15.75 + chanfro sul)
  floor.addBox('#274015', 21.98, 4.82, -0.80, 25.48, 5.44, 15.75);
  const lowHedgeCols = ['#2a4416', '#33521b', '#3d6020', '#243a13'];
  // Textura foliar densa na borda da sebe (oeste, leste e topo do chanfro sul)
  for (let hz = -0.75; hz <= 15.65; hz += 0.30) {
    for (const hx of [22.15, 22.45, 25.05, 25.32]) {
      const h1 = hash(hx * 31 + hz * 17);
      const ci = Math.floor(h1 * lowHedgeCols.length) % lowHedgeCols.length;
      addLeafTuft(lowHedgeCols[ci], hx + (h1 - 0.5) * 0.10, 5.44 + (h1 - 0.3) * 0.08, hz, 0.24, 0.16, 0.24, h1 * 3.14, (h1 - 0.5) * 0.4);
    }
  }
  // Sebe texturizada ao longo do chanfro 45° sul (z=-2.18..-0.80)
  for (let step = 0; step <= 14; step++) {
    const t = step / 14;
    const bx = 22.12 + t * (23.48 - 22.12);
    const bz = -0.85 + t * (-2.12 - (-0.85));
    const h1 = hash(step * 43 + 7);
    addLeafTuft(lowHedgeCols[step % lowHedgeCols.length], bx, 5.43, bz, 0.24, 0.16, 0.24, h1 * 3.14, 0.15);
  }
  for (let hx = 23.50; hx <= 25.35; hx += 0.30) {
    const h1 = hash(hx * 53 + 11);
    addLeafTuft(lowHedgeCols[Math.floor(h1 * 4) % 4], hx, 5.43, -2.08, 0.24, 0.16, 0.24, h1 * 3.14, -0.15);
  }

  const treeColsDeep = ['#283e10', '#324c14', '#3d5918'];
  const treeColsMid = ['#4d6b1b', '#5d7c20', '#6d8e26', '#456118'];
  const treeColsSun = ['#84a22b', '#9ab434', '#aec23d', '#789427'];

  // 12 copas densas, altas e sobrepostas preenchendo todo o canteiro do chanfro sul até o norte (y=5.4..8.25, sem falhas entre copas!)
  const treeCenters = [-1.05, 0.35, 1.80, 3.25, 4.70, 6.15, 7.60, 9.05, 10.50, 11.95, 13.40, 14.80];
  treeCenters.forEach((cz, ti) => {
    const isChamfer = ti === 0;
    const cx = isChamfer ? 24.15 : 23.75 + (hash(ti * 13 + 1) - 0.5) * 0.45;
    const peakY = (isChamfer ? 7.75 : 7.65) + hash(ti * 19 + 3) * 0.55;
    const spreadX = isChamfer ? 1.15 : 1.48;
    const spreadZ = isChamfer ? 1.05 : 1.38;

    // Miolo denso sombreado (impede enxergar vazios através das copas)
    for (let m = 0; m < 10; m++) {
      const a = m * 0.628 + ti * 0.8;
      const rM = 0.25 + hash(ti * 29 + m * 5) * 0.55;
      const mx0 = Math.max(22.35, Math.min(25.15, cx + Math.cos(a) * rM));
      const mz0 = Math.max(isChamfer ? -1.85 : -1.20, Math.min(15.35, cz + Math.sin(a) * rM));
      const my0 = 5.75 + hash(ti * 31 + m * 7) * (peakY - 6.30);
      addLeafTuft(treeColsDeep[m % treeColsDeep.length], mx0, my0, mz0, 0.46, 0.42, 0.46, a, (hash(m * 11) - 0.5) * 0.6);
    }

    // 84 tufos foliares finos e irregulares formando copa cheia, alta e texturizada
    for (let k = 0; k < 84; k++) {
      const r1 = hash(ti * 131 + k * 17 + 1);
      const r2 = hash(ti * 131 + k * 17 + 2);
      const r3 = hash(ti * 131 + k * 17 + 3);
      const r4 = hash(ti * 131 + k * 17 + 4);
      const r5 = hash(ti * 131 + k * 17 + 5);
      const ang = r1 * Math.PI * 2;
      const radFrac = Math.pow(r2, 0.55);
      const dx = Math.cos(ang) * radFrac * spreadX;
      const dz = Math.sin(ang) * radFrac * spreadZ;
      const minXBound = (cz + dz < -0.80) ? 22.25 + Math.min(1.25, (-0.80 - (cz + dz)) * 0.92) : 22.18;
      const lx = Math.max(minXBound, Math.min(25.34, cx + dx));
      const lz = Math.max(-1.95, Math.min(15.50, cz + dz));
      const dome = Math.max(0, 1 - radFrac * radFrac * 0.85);
      const ly = 5.55 + dome * (peakY - 5.70) * (0.55 + r3 * 0.50) + (r4 - 0.5) * 0.36;
      const rx = 0.20 + r4 * 0.16;
      const ry = 0.17 + r5 * 0.15;
      const rz = 0.20 + r3 * 0.16;
      const pal = ly > peakY - 0.55 ? treeColsSun : ly > 6.35 ? treeColsMid : treeColsDeep;
      const col = pal[Math.floor(r1 * 19 + k) % pal.length];
      addLeafTuft(col, lx, Math.min(peakY + 0.15, ly), lz, rx, ry, rz, r1 * 6.28, (r5 - 0.5) * 1.1);
    }
  });
}

// 2M) Unidades de HVAC no telhado do Escritório + contexto visual da Rua/Jardim Sul fora da colunata (#16!)
{
  // Telhado de brita clara sobre o Escritório (y=7.95) + 2 unidades HVAC altas beges (#13, #14, #16!)
  floor.addBox('#a8a49d', -19.65, 7.955, -5.55, -11.78, 7.975, 9.20);
  for (const hx of [-17.80, -14.80]) {
    arch.addBox('#dfd6c7', hx - 0.95, 7.97, 2.20, hx + 0.95, 9.45, 4.10);
    arch.addFrustum('#484c52', hx, 3.15, 9.45, 9.54, 0.62, 0.62, 12); // grade circular do ventilador
  }
  // Claraboia retangular clara no telhado noroeste sobre o Lounge (#13, #16)
  arch.addBox('#e6dfd4', -18.40, 9.85, 13.80, -14.60, 10.02, 17.60);
  floor.addBox('#9ec0d4', -18.15, 9.98, 14.05, -14.85, 10.04, 17.35);
  // Pequeno volume técnico elevado no telhado norte-oeste (#16)
  arch.addBox('#dfd9cf', -18.80, 7.42, 4.80, -13.20, 8.30, 8.40);
  floor.addBox('#aba7a0', -18.65, 8.305, 4.95, -13.35, 8.325, 8.25);

  // Contexto visual ao SUL da colunata (z = -44..-25.2, fora da área jogável, sem colisão — acima de y=0 p/ aparecer em #16!)
  // Gramado verde ao sul do pátio sudoeste
  floor.addBox('#3e5f2b', -28.50, 0.005, -36.50, 8.00, 0.022, -25.20);
  // Rua de asfalto com faixas ao sul (#16)
  floor.addBox('#343840', -34.00, 0.005, -45.50, 14.00, 0.020, -35.80);
  for (let rx = -32.0; rx < 12.0; rx += 3.2) {
    floor.addBox('#b5b9c0', rx, 0.021, -40.80, rx + 1.6, 0.028, -40.62);
  }
  // Calçada clara entre gramado e asfalto
  floor.addBox('#a8a39b', -28.50, 0.005, -36.60, 12.00, 0.030, -35.65);
  // Retorno/driveway curvo de asfalto no lado leste (#16)
  floor.addBox('#363a42', -11.50, 0.008, -35.80, 6.00, 0.028, -25.40);
  // Praça circular de pedra no gramado sul (#16)
  floor.addAnnulusArc('#b8b2a8', -23.2, -30.5, 0.0, 2.35, 0.022, 0.06, 0, Math.PI * 2, 24);
  floor.addAnnulusArc('#8e8980', -23.2, -30.5, 2.15, 2.55, 0.06, 0.32, 0, Math.PI * 2, 24);
  // Palmeiras visuais no gramado sul (#16)
  for (const [px, pz] of [[-26.5, -32.8], [-25.0, -34.5], [-19.5, -31.8], [-15.2, -33.2], [-18.0, -34.6]]) {
    arch.addFrustum('#7a624c', px, pz, -0.18, 4.20, 0.22, 0.14, 7);
    for (let f = 0; f < 6; f++) {
      const a = (f / 6) * Math.PI * 2;
      floor.addFrustum('#4a6e2b', px + Math.cos(a) * 1.05, pz + Math.sin(a) * 1.05, 3.85, 4.45, 0.78, 0.18, 6);
    }
  }

  // Contexto visual ao NORTE do Terraço Oeste (fora da área jogável, sem colisão — piscina grande cortada no canto sup. esq. + lagoa com ilha + piscina curva cortada no canto inf. esq. + caminhos curvos de pedra clara! #17)
  // Base de pedra clara cobrindo toda a faixa esquerda visível em #17 (x=-56..-5, z_src=15.14..50.0)
  floor.addBox('#c5beb4', -56.0, 0.005, 15.14, -5.0, 0.020, 50.0);

  // Faixas e caminhos curvos amplos de pedra clara e pedra média-cinza serpenteando entre as piscinas (#17 esquerda)
  floor.addAnnulusArc('#8f8980', -28.0, 29.0, 7.5, 11.2, 0.022, 0.032, -Math.PI * 0.65, Math.PI * 0.55, 36);
  floor.addAnnulusArc('#dad4ca', -28.0, 29.0, 11.2, 15.5, 0.022, 0.035, -Math.PI * 0.70, Math.PI * 0.60, 36);
  floor.addAnnulusArc('#d6d0c6', -36.5, 22.0, 3.8, 8.6, 0.022, 0.036, -Math.PI * 0.25, Math.PI * 0.90, 36);
  floor.addAnnulusArc('#8a847c', -36.5, 22.0, 8.6, 12.0, 0.022, 0.033, -Math.PI * 0.20, Math.PI * 0.85, 36);
  floor.addAnnulusArc('#dbd5cb', -43.5, 31.5, 4.5, 9.5, 0.022, 0.036, -Math.PI * 0.55, Math.PI * 0.65, 36);
  floor.addAnnulusArc('#868078', -43.5, 31.5, 9.5, 12.8, 0.022, 0.033, -Math.PI * 0.50, Math.PI * 0.60, 36);
  floor.addAnnulusArc('#d4cec4', -32.0, 39.0, 3.2, 7.8, 0.022, 0.035, -Math.PI * 0.80, Math.PI * 0.35, 32);

  // 1) Piscina GRANDE no canto superior esquerdo de #17 (recuada p/ x <= -12.6 p/ não vazar no topo-direito de #08!)
  {
    const cx = -21.8, cz = 43.2;
    const poolPts = [];
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const rx = 8.4 + 0.9 * Math.sin(a * 2);
      const rz = 7.4 + 0.9 * Math.cos(a * 2 + 0.4);
      poolPts.push([cx + rx * Math.cos(a), cz + rz * Math.sin(a)]);
    }
    const rimPts = poolPts.map(([x, z]) => [cx + (x - cx) * 1.06, cz + (z - cz) * 1.08]);
    floor.addPolyPrism('#dcd6cc', rimPts, 0.022, 0.048);
    floor.addPolyPrism('#0e86b8', poolPts, 0.025, 0.062);
    const innerPts = poolPts.map(([x, z]) => [cx + (x - cx) * 0.82, cz + (z - cz) * 0.82]);
    floor.addPolyPrism('#1998ca', innerPts, 0.062, 0.070);
  }

  // 2) Lagoa/piscina curva superior ao lado do muro branco com ilha de palmeiras (#17 topo-centro-esquerda, x <= -12.6 p/ não vazar em #08!)
  {
    const cx = -20.2, cz = 27.6;
    const lagPts = [];
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      const rx = 6.9 + 0.7 * Math.cos(a * 2);
      const rz = 5.4 + 0.7 * Math.sin(a * 3);
      lagPts.push([cx + rx * Math.cos(a), cz + rz * Math.sin(a)]);
    }
    const lagRim = lagPts.map(([x, z]) => [cx + (x - cx) * 1.07, cz + (z - cz) * 1.09]);
    floor.addPolyPrism('#d6d0c6', lagRim, 0.022, 0.048);
    floor.addPolyPrism('#148ec0', lagPts, 0.025, 0.062);
    // Ilha orgânica central dentro da lagoa com palmeiras + pontezinha de madeira
    floor.addAnnulusArc('#a8a094', -21.8, 28.6, 2.2, 2.55, 0.060, 0.14, 0, Math.PI * 2, 22);
    floor.addAnnulusArc('#3f5c23', -21.8, 28.6, 0.0, 2.2, 0.060, 0.12, 0, Math.PI * 2, 22);
    floor.addBox('#8d6542', -26.2, 0.08, 26.8, -23.4, 0.16, 28.2); // pontezinha de madeira
  }

  // 3) Piscina curva cortada no canto inferior esquerdo de #17 (x=-57.2..-44.8, z_src=20.7..34.3)
  {
    const p3 = [];
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      const rx = 6.2 + 0.9 * Math.sin(a * 2 + 0.5);
      const rz = 6.8 + 1.0 * Math.cos(a * 2);
      p3.push([-51.0 + rx * Math.cos(a), 27.5 + rz * Math.sin(a)]);
    }
    const p3Rim = p3.map(([x, z]) => [-51.0 + (x + 51.0) * 1.08, 27.5 + (z - 27.5) * 1.08]);
    floor.addPolyPrism('#dcd6cc', p3Rim, 0.022, 0.048);
    // Base azul-claro com faixa ondulada azul-escura (como o mosaico aquático no canto inf. esq. de #17)
    floor.addPolyPrism('#8fb4dc', p3, 0.025, 0.062);
    floor.addAnnulusArc('#1b4f9c', -49.2, 25.5, 1.4, 3.6, 0.062, 0.072, -Math.PI * 0.25, Math.PI * 0.85, 24);
    floor.addAnnulusArc('#1b4f9c', -52.8, 30.2, 1.2, 3.4, 0.062, 0.072, Math.PI * 0.65, Math.PI * 1.75, 24);
  }

  // Canteiros orgânicos curvos com borda de pedra ao longo dos caminhos (#17 esquerda)
  for (const [bx, bz, br] of [[-28.5, 24.5, 2.0], [-34.5, 33.8, 2.4], [-38.5, 26.2, 1.9]]) {
    floor.addAnnulusArc('#b5afa4', bx, bz, br, br + 0.26, 0.025, 0.14, 0, Math.PI * 2, 20);
    floor.addAnnulusArc('#446125', bx, bz, 0.0, br, 0.025, 0.09, 0, Math.PI * 2, 20);
  }
  // Palmeiras esbeltas na ilha da lagoa e nos canteiros entre as piscinas (#17 esquerda)
  for (const [px, pz, sc] of [[-21.4, 28.0, 0.95], [-22.5, 29.3, 0.88], [-28.2, 24.3, 0.92], [-34.2, 33.5, 1.0], [-35.5, 34.6, 0.85], [-38.4, 26.0, 0.90]]) {
    floor.addFrustum('#7a624c', px, pz, 0.02, 3.8 * sc, 0.18, 0.10, 6);
    for (let f = 0; f < 7; f++) {
      const a = (f / 7) * Math.PI * 2 + px * 0.3;
      const col = f % 2 === 0 ? '#4d7028' : '#3e5e21';
      floor.addFrustum(col, px + Math.cos(a) * 0.95 * sc, pz + Math.sin(a) * 0.95 * sc, 3.45 * sc, 3.95 * sc, 0.62 * sc, 0.12, 6);
    }
  }

  // Contexto visual a SUDOESTE do Heliponto (#13 direita e #17 embaixo-direita — encosta natural + caminho curvo escuro + quiosque baixo + jardim com fonte!)
  // Base de encosta costeira natural (oliva/terra, sem retângulo verde-vivo artificial!)
  floor.addBox('#586332', -50.5, 0.005, -24.5, -27.9, 0.018, -7.8);
  // Manchas orgânicas de encosta/vegetação natural a oeste/sul do heliponto
  floor.addAnnulusArc('#4b5927', -46.5, -13.0, 0.0, 6.2, 0.019, 0.032, 0, Math.PI * 2, 20);
  floor.addAnnulusArc('#676c3a', -45.0, -21.0, 0.0, 5.5, 0.019, 0.030, 0, Math.PI * 2, 20);
  floor.addAnnulusArc('#425624', -33.0, -17.5, 0.0, 6.8, 0.019, 0.030, 0, Math.PI * 2, 22);
  // Caminho/acesso curvo escuro de pedra/asfalto ao sul do heliponto (substituindo o retângulo cinza!)
  floor.addAnnulusArc('#4c5057', -37.2, -16.2, 3.6, 6.2, 0.022, 0.036, Math.PI * 0.15, Math.PI * 1.35, 28);
  floor.addBox('#4c5057', -41.5, 0.022, -24.2, -37.2, 0.036, -15.5);
  // Pequeno quiosque/cabine de apoio discreta ao sul do heliponto (substituindo o cubo cinza!)
  floor.addBox('#9e9180', -41.0, 0.036, -14.0, -38.8, 1.45, -11.8);
  floor.addBox('#554f49', -41.3, 1.45, -14.3, -38.5, 1.62, -11.5);
  // Jardim paisagístico com praça circular de pedra + caminho curvo ao sul da colunata (#17 centro-direita)
  floor.addAnnulusArc('#b9b3a9', -32.2, -18.8, 0.0, 2.05, 0.024, 0.065, 0, Math.PI * 2, 24);
  floor.addAnnulusArc('#8f8a81', -32.2, -18.8, 1.85, 2.22, 0.065, 0.28, 0, Math.PI * 2, 24);
  floor.addAnnulusArc('#8e8980', -34.0, -13.5, 3.5, 4.9, 0.023, 0.038, -Math.PI * 0.6, Math.PI * 0.35, 20);
  // Palmeiras e arbustos no jardim sudoeste (#13 direita e #17 direita)
  for (const [px, pz, sc] of [[-35.2, -15.8, 0.90], [-30.0, -21.8, 0.95], [-34.5, -22.5, 0.85], [-43.8, -10.5, 0.82], [-44.5, -16.8, 0.92]]) {
    floor.addFrustum('#7a624c', px, pz, 0.02, 3.6 * sc, 0.17, 0.10, 6);
    for (let f = 0; f < 6; f++) {
      const a = (f / 6) * Math.PI * 2 + pz * 0.2;
      floor.addFrustum(f % 2 === 0 ? '#466824' : '#3a571f', px + Math.cos(a) * 0.88 * sc, pz + Math.sin(a) * 0.88 * sc, 3.25 * sc, 3.75 * sc, 0.58 * sc, 0.12, 6);
    }
  }
}

// 2M) Montanha arredondada ao fundo (sudeste) e cadeia suave de morros no horizonte (#10, #11 — malha suave sem picos piramidais, edges:false!)
{
  // Grade suave de relevo ao sul/sudeste distante (x=-85..145, z_src=-88..-148)
  const NX = 34, NZ = 10;
  const xMin = -85, xMax = 145, zMin = -148, zMax = -88;
  const elev = (x, z) => {
    // 1) Maciço principal arredondado à esquerda em #10/#11 (tipo mesa/domo largo de serra costeira)
    const dx1 = (x - 84) / 36, dz1 = (z + 114) / 18;
    const r1 = Math.sqrt(dx1 * dx1 + dz1 * dz1);
    const mainMassif = r1 < 1.35 ? 29.5 * Math.pow(Math.max(0, Math.cos(Math.min(1, r1 / 1.35) * Math.PI * 0.5)), 1.35) : 0;
    // Topo levemente achatado/ondulado (sem ponta piramidal!)
    const flatMain = Math.min(mainMassif, 24.5 + 2.2 * Math.sin(x * 0.07) * Math.cos(z * 0.09));
    // 2) Ombro secundário descendo à direita da montanha principal
    const dx2 = (x - 52) / 26, dz2 = (z + 118) / 16;
    const r2 = dx2 * dx2 + dz2 * dz2;
    const shoulder = 13.5 * Math.exp(-r2 * 1.15);
    // 3) Cordilheira distante baixa e suave cruzando o horizonte atrás do prédio (#10/#11)
    const ridgeBand = Math.exp(-Math.pow((z + 132) / 13, 2));
    const rolling = (9.5 + 3.2 * Math.sin(x * 0.055 + 0.6) + 1.8 * Math.cos(x * 0.11)) * ridgeBand;
    // Atenua bordas norte/sul da faixa para encostar suavemente no chão
    const zFade = Math.min(1, Math.max(0, (z - zMin) / 12)) * Math.min(1, Math.max(0, (zMax - z) / 12));
    const h = Math.max(flatMain, shoulder, rolling) * zFade;
    // Pequena ondulação natural de rocha/vegetação
    const micro = h > 2 ? (0.7 * Math.sin(x * 0.19 + z * 0.13) + 0.5 * Math.cos(x * 0.31 - z * 0.21)) : 0;
    return -1.0 + Math.max(0, h + micro);
  };
  const grid = [];
  for (let iz = 0; iz <= NZ; iz++) {
    const row = [];
    const z = zMin + (iz / NZ) * (zMax - zMin);
    for (let ix = 0; ix <= NX; ix++) {
      const x = xMin + (ix / NX) * (xMax - xMin);
      row.push([x, elev(x, z), z]);
    }
    grid.push(row);
  }
  for (let iz = 0; iz < NZ; iz++) {
    for (let ix = 0; ix < NX; ix++) {
      const p00 = grid[iz][ix], p10 = grid[iz][ix + 1];
      const p01 = grid[iz + 1][ix], p11 = grid[iz + 1][ix + 1];
      const avgY = (p00[1] + p10[1] + p01[1] + p11[1]) * 0.25;
      if (avgY < -0.5) continue;
      // Paleta suave de encosta costeira ao entardecer (oliva-terra na base, pedra/ocre quente no topo)
      const slopeX = p10[1] - p00[1];
      let col = avgY > 17 ? (slopeX < 0 ? '#7a6955' : '#6c5d4c')
              : avgY > 9  ? (slopeX < 0 ? '#6e634c' : '#625946')
                          : '#5c5944';
      floor.addTri(col, p00, p01, p11);
      floor.addTri(col, p00, p11, p10);
    }
  }
}


// ============================================================
// RODADA 4 — ACABAMENTO 100% FIEL AO SKYLINE ORIGINAL (BO6 frames_por_secao + HORIZONTE)
// ============================================================
{
  const RUFO = '#2e3237';      // pingadeira / rufo metálico fino nas platibandas (piscina f0192/f0814, corredor f0149)
  const FRAME = '#25282d';     // esquadria / caixilho alumínio grafite discreto
  const WOOD_LT = '#b0824f';   // madeira clara (claraboia suíte f0707, closet/banheiro f1017)
  const WOOD_MD = '#87542d';   // madeira média (estante lounge f0080, violões f0213)
  const LED_WARM = '#fff2d2';  // spots/sancas quentes (interiores BO6)
  const LED_COOL = '#dceeff';  // spots/degraus frios (Sala do Pânico f0257/f0275)
  const STONE_LT = '#e8e2d8';  // borda travertino piscina f0192, rodapés corredor f0027
  const CAP_GR = '#b6b2aa';    // capeamento pedra cinza mureta telhado de brita (telhado f0858/f0868)
  const BRASS = '#c9a66b';     // lustre moderno lounge (lounge f0082/f1116)

  // 1) MANTIDOS / AJUSTADOS DA RODADA 3 (confirmados nos frames reais do BO6)
  // Rufos metálicos finos nas platibandas da Suíte e do Corredor (piscina f0192/f0814, corredor f0149)
  arch.addBox(RUFO, 8.94, 3.60, -4.75, 9.36, 3.65, 19.62);
  arch.addBox(RUFO, 9.00, 3.60, 19.26, 22.72, 3.65, 19.62);
  arch.addBox(RUFO, -2.45, 7.20, -6.22, 14.60, 7.25, -5.86);
  arch.addBox(RUFO, -2.45, 7.20, -1.88, 14.60, 7.25, -1.52);

  // Piscina: borda de travertino claro chanfrada (piscina f0192/f0550/f0805) + batente fino no vão (f0195)
  floor.addBox(STONE_LT, 0.56, 0.024, 0.05, 0.82, 0.052, 16.91);
  floor.addBox(STONE_LT, 5.38, 0.024, 0.05, 5.64, 0.052, 16.91);
  floor.addBox(STONE_LT, 0.56, 0.024, 0.05, 5.64, 0.052, 0.31);
  floor.addBox(STONE_LT, 0.56, 0.024, 16.65, 5.64, 0.052, 16.91);
  arch.addBox(FRAME, 8.92, 0.0, 1.47, 9.34, 2.84, 1.52);
  arch.addBox(FRAME, 8.92, 0.0, 4.48, 9.34, 2.84, 4.53);
  arch.addBox(FRAME, 8.92, 2.80, 1.47, 9.34, 2.86, 4.53);
  arch.addBox(STONE_LT, 8.89, 0.0, 4.56, 8.95, 0.12, 16.65);

  // Heliponto & Terraço Sul: spots sob a Varanda Sul + moldura da pedra (f0010) + 2 arandelas na porta dupla superior entre ciprestes (f0015/f0016)
  for (const sx of [-16.6, -14.2, -11.8]) {
    for (const sz of [-13.2, -10.4]) {
      arch.addBox(LED_WARM, sx - 0.14, 3.18, sz - 0.14, sx + 0.14, 3.22, sz + 0.14);
    }
  }
  arch.addBox(FRAME, -19.90, 0.50, -10.35, -19.78, 2.95, -10.27);
  arch.addBox(FRAME, -19.90, 0.50, -6.95, -19.78, 2.95, -6.87);
  // 2 arandelas da porta dupla marrom no patamar oeste (heliponto f0015/f0016)
  for (const az of [-9.45, -7.25]) {
    arch.addBox('#d8d2c8', -19.86, 5.20, az - 0.08, -19.76, 5.62, az + 0.08);
    arch.addBox(LED_WARM, -19.88, 5.26, az - 0.05, -19.82, 5.56, az + 0.05);
  }

  // Corredor Central Chevron (f0031_010s333.png): frisos escuros longitudinais no teto + 2 plafons quadrados de madeira escura com difusor claro + rodapé escuro fino
  arch.addBox('#2c2824', -2.40, 6.86, -5.36, 14.50, 6.90, -5.28);
  arch.addBox('#2c2824', -2.40, 6.86, -2.46, 14.50, 6.90, -2.38);
  for (const px of [2.4, 9.6]) {
    arch.addBox('#4a3121', px - 0.65, 6.78, -4.52, px + 0.65, 6.90, -3.22); // base quadrada madeira escura (f0031)
    arch.addBox(LED_WARM, px - 0.34, 6.69, -4.21, px + 0.34, 6.79, -3.53);  // difusor claro central (f0031)
  }
  arch.addBox('#2c2824', -2.40, 3.60, -5.84, 14.50, 3.73, -5.78); // rodapé escuro contínuo (f0031)
  arch.addBox('#2c2824', -2.40, 3.60, -1.96, 14.50, 3.73, -1.90);

  // Cozinha (cozinha f0596..f0672): piso de tábuas de madeira quente + rodapé recuado + pia/cooktop na ilha + spots embutidos no forro (SEM pendentes pendurados!)
  for (let kx = -6.70; kx < 8.40; kx += 0.62) {
    for (let kz = -18.40; kz < -9.80; kz += 2.65) {
      const alt = (Math.round(kx * 2) + Math.round(kz)) % 3;
      const col = alt === 0 ? '#b68956' : alt === 1 ? '#a87c4b' : '#c29662';
      floor.addBox(col, kx + 0.004, 0.032, kz + 0.005, Math.min(8.40, kx + 0.616), 0.044, Math.min(-9.80, kz + 2.645));
    }
  }
  arch.addBox('#232529', 1.68, 0.04, -15.12, 6.22, 0.11, -13.18);
  arch.addBox('#1a1c20', 2.25, 0.96, -14.65, 3.45, 0.99, -13.65);
  arch.addBox('#adb4bc', 4.35, 0.96, -14.60, 5.25, 0.99, -13.75);
  arch.addBox('#cfd6de', 4.76, 0.99, -14.70, 4.84, 1.34, -14.62);
  arch.addBox('#cfd6de', 4.76, 1.28, -14.70, 4.84, 1.34, -14.34);
  // Spots embutidos no forro de madeira da cozinha (cozinha f0636/f0672)
  for (const sx of [0.8, 2.8, 4.8, 6.8]) {
    for (const sz of [-15.8, -12.6]) {
      arch.addBox(LED_WARM, sx - 0.12, 3.09, sz - 0.12, sx + 0.12, 3.13, sz + 0.12);
    }
  }

  // Jardim Leste: apenas iluminação discreta sob a pérgola do bar (removido painel ripado e arandelas inventadas!)
  arch.addBox(LED_WARM, 26.80, 2.98, 4.82, 34.40, 3.03, 4.90);
  arch.addBox(LED_WARM, 26.80, 2.98, 10.62, 34.40, 3.03, 10.70);

  // 2) ÁREAS PENDENTES — ACABAMENTO FIEL AO SKYLINE ORIGINAL (BO6)
  // A) SUÍTE / QUARTO (quarto f0213, f0707..f0711, f0820..f0822)
  // Spots quentes embutidos rentes ao teto da Suíte (quarto f0707..f0711) + rodapé discreto na parede norte
  for (const sx of [11.6, 16.1, 20.4]) {
    for (const sz of [9.6, 17.8]) {
      arch.addBox(LED_WARM, sx - 0.12, 3.18, sz - 0.12, sx + 0.12, 3.21, sz + 0.12);
    }
  }
  arch.addBox(STONE_LT, 9.40, 0.02, 19.16, 22.40, 0.14, 19.24);

  // B) SUBSOLO / SALA DO PÂNICO & ESCADA (sala_panico f0245..f0275, f0293)
  // Spots frios embutidos no teto escuro da Sala do Pânico (y=-0.38)
  for (const sx of [10.8, 13.8, 16.8]) {
    for (const sz of [-0.6, 2.4, 5.4]) {
      arch.addBox(LED_COOL, sx - 0.14, -0.46, sz - 0.14, sx + 0.14, -0.42, sz + 0.14);
    }
  }
  // Faixas finas de LED branco-frio nos degraus da escada do subsolo (sala_panico f0257/f0275)
  for (let i = 0; i < 12; i++) {
    const t = i / 12;
    const sz = -6.80 + t * 7.00;
    const sy = -0.25 - t * 3.15;
    arch.addBox(LED_COOL, 9.26, sy, sz, 13.28, sy + 0.035, sz + 0.05);
  }
  // 3 telas luminosas dos monitores de segurança na Sala de Controle (sala_panico f0293)
  for (const mx of [9.85, 11.05, 12.25]) {
    arch.addBox('#7ec8e3', mx - 0.36, -2.35, 7.35, mx + 0.36, -1.92, 7.40);
  }

  // C) LOUNGE / PIANO (lounge f0080..f0088, f0356, f0519, f1116)
  // Spots quentes embutidos no forro do Lounge + rodapé de madeira na parede do elevador (lounge f0080/f0088)
  for (const sx of [-16.2, -13.2, -10.2]) {
    for (const sz of [7.5, 10.5]) {
      arch.addBox(LED_WARM, sx - 0.12, 3.18, sz - 0.12, sx + 0.12, 3.21, sz + 0.12);
    }
  }
  // Lustre cascata vertical sobre o piano (f0082_027s333.png): base de madeira no teto + hastes verticais escalonadas
  arch.addBox('#825838', -16.80, 9.32, 17.30, -15.20, 9.50, 18.90);
  const drops = [
    [-16.45, 17.65, 6.5], [-16.00, 18.10, 5.8], [-15.55, 18.55, 6.3],
    [-16.45, 18.55, 6.1], [-15.55, 17.65, 6.8], [-16.00, 17.50, 6.4],
    [-16.00, 18.70, 6.2], [-16.60, 18.10, 6.6], [-15.40, 18.10, 6.0],
    [-16.25, 17.90, 6.9], [-15.75, 18.30, 5.6], [-16.20, 18.35, 6.5],
  ];
  for (const [dx, dz, yBot] of drops) {
    arch.addBox('#2e2b28', dx - 0.015, yBot + 0.32, dz - 0.015, dx + 0.015, 9.38, dz + 0.015);
    arch.addBox(BRASS, dx - 0.03, yBot, dz - 0.03, dx + 0.03, yBot + 0.34, dz + 0.03);
  }
  // Painéis ripados verticais de madeira quente + faixa entre nicho e janela + quadro abstrato colorido (f0082_027s333.png)
  for (let rz = 15.15; rz <= 16.25; rz += 0.14) {
    arch.addBox('#825838', -19.34, 0.04, rz, -19.24, 7.35, rz + 0.07);
  }
  for (let rz = 20.15; rz <= 21.25; rz += 0.14) {
    arch.addBox('#825838', -19.34, 0.04, rz, -19.24, 7.35, rz + 0.07);
  }
  for (let rz = 16.30; rz <= 20.08; rz += 0.14) {
    arch.addBox('#825838', -19.34, 3.30, rz, -19.24, 4.40, rz + 0.07);
  }
  // Quadro colorido abstrato centralizado atrás do piano no nicho branco (f0082)
  arch.addBox('#3a2c22', -19.34, 1.75, 17.25, -19.28, 2.98, 19.20);
  arch.addBox('#d99b26', -19.29, 1.82, 17.33, -19.26, 2.91, 19.12);
  arch.addBox('#c84428', -19.28, 2.30, 17.55, -19.25, 2.83, 18.45);
  arch.addBox('#2c5d8a', -19.28, 1.88, 18.30, -19.25, 2.36, 19.02);

  // D) ESCRITÓRIO (escritorio f0324..f0330): 2 fileiras de 3 spots quentes no teto branco + rodapé escuro
  for (const sx of [-17.4, -14.2, -11.0]) {
    for (const sz of [-8.2, -3.6]) {
      arch.addBox(LED_WARM, sx - 0.14, 6.84, sz - 0.14, sx + 0.14, 6.88, sz + 0.14);
    }
  }

  // E) BANHEIRO / CLOSET (banheiro f0225/f1017): teto caixotão de madeira clara + spots quentes
  for (const sx of [14.5, 18.0, 21.5]) {
    arch.addBox(WOOD_LT, sx - 0.10, 3.06, -2.80, sx + 0.10, 3.20, 1.45); // r11c: vigas do closet nao entram no corredor // R10d2: vigas so no closet; banheiro tem caixotao bege (f0742)
    arch.addBox(LED_WARM, sx + 1.10, 3.16, 0.30, sx + 1.36, 3.20, 0.56);
  }

  // F) TELHADO DE BRITA (telhado f0858/f0868): capeamento de pedra cinza clara na mureta do telhado
  // R12: removido capeamento solto sem mureta embaixo (aparecia como barra diagonal bege flutuando vista da escada externa; nao existe no original f0840)
}


// ============================================================
// // RODADA 5 — HORIZONTE, AR-CONDICIONADOS E MOBÍLIA INTERNA FIEL (BO6)
// ============================================================
{
  // Helper: lightweight 5-face box (omits -Y base) for distant horizon towers
  const addTower = (hex, x0, y0, z0, x1, y1, z1) => {
    floor.addQuad(hex, [x0,y1,z1], [x1,y1,z1], [x1,y1,z0], [x0,y1,z0]);
    floor.addQuad(hex, [x1,y0,z1], [x1,y0,z0], [x1,y1,z0], [x1,y1,z1]);
    floor.addQuad(hex, [x0,y0,z0], [x0,y0,z1], [x0,y1,z1], [x0,y1,z0]);
    floor.addQuad(hex, [x0,y0,z1], [x1,y0,z1], [x1,y1,z1], [x0,y1,z1]);
    floor.addQuad(hex, [x1,y0,z0], [x0,y0,z0], [x0,y1,z0], [x1,y1,z0]);
  };

  // A) SILHUETA DO HORIZONTE AO FUNDO (heliponto_contato / piscina_contato — torres costeiras leves em perspectiva atmosférica)
  const northTowers = [
    [-98, 96, 12, 10, 26, '#a9a198'], [-76, 104, 15, 11, 38, '#b4aba0'], [-52, 112, 14, 12, 46, '#9d968e'],
    [-30, 108, 16, 11, 34, '#b0a89d'], [-8, 118, 18, 13, 52, '#989189'], [16, 110, 14, 12, 40, '#aba399'],
    [38, 102, 15, 11, 30, '#b5aca1'], [62, 114, 17, 13, 48, '#9b948c'], [88, 104, 14, 11, 32, '#aca49a'],
    [110, 96, 13, 10, 24, '#b3aaa0'],
  ];
  for (const [cx, cz, w, d, h, col] of northTowers) {
    addTower(col, cx - w/2, -28, cz - d/2, cx + w/2, -28 + h, cz + d/2);
    // Subtle lighter penthouse cap
    addTower('#c0b8ae', cx - w*0.36, -28 + h, cz - d*0.36, cx + w*0.36, -28 + h + 2.6, cz + d*0.36);
  }
  const westTowers = [
    [-112, -55, 13, 14, 34, '#a8a097'], [-118, -28, 15, 16, 44, '#9b948c'], [-108, 2, 14, 14, 30, '#b1a89d'],
    [-122, 32, 16, 15, 50, '#968f88'], [-110, 62, 14, 13, 36, '#aba399'],
  ];
  for (const [cx, cz, w, d, h, col] of westTowers) {
    addTower(col, cx - w/2, -28, cz - d/2, cx + w/2, -28 + h, cz + d/2);
  }

  // B) AR-CONDICIONADOS / CONDENSADORAS NO TELHADO DE BRITA (telhado_contato.png f0953, f0973)
  const addACUnit = (x0, z0, x1, z1, y0 = 3.64) => {
    arch.addBox('#dcd7ce', x0, y0, z0, x1, y0 + 0.78, z1); // carcaça clara
    arch.addBox('#8e9296', x0 + 0.08, y0 + 0.78, z0 + 0.08, x1 - 0.08, y0 + 0.82, z1 - 0.08); // tampo metálico
    arch.addBox('#2d3136', x0 + 0.18, y0 + 0.82, z0 + 0.18, x1 - 0.18, y0 + 0.85, z1 - 0.18); // grade do ventilador
    arch.addBox('#454a50', x0 + 0.10, y0 + 0.12, z1 - 0.01, x1 - 0.10, y0 + 0.64, z1 + 0.03); // veneziana frontal
  };
  addACUnit(-4.35, -15.30, -3.35, -14.55);
  addACUnit(-2.95, -15.30, -1.95, -14.55);
  addACUnit(12.85, -18.30, 13.85, -17.45);
  addACUnit(12.85, -17.10, 13.85, -16.25);

  // C) ESTANTE EMBUTIDA SOB A ESCADA DO LOUNGE (lounge_contato.png f0080, f0519)
  // Encostada rente à parede branca sob a escada em z=12.68..13.04 (face sul voltada ao Lounge)
  arch.addBox('#6e472b', -11.10, 0.04, 12.74, -7.85, 2.38, 13.04); // moldura/fundo madeira quente
  arch.addBox('#452c1b', -10.98, 0.14, 12.71, -7.97, 2.28, 12.96); // fundo recuado dos nichos
  for (const py of [0.56, 1.06, 1.56, 2.06]) {
    arch.addBox('#8f5a32', -11.06, py, 12.68, -7.89, py + 0.05, 13.02); // prateleiras
  }
  for (const px of [-10.02, -8.96]) {
    arch.addBox('#8f5a32', px, 0.10, 12.70, px + 0.05, 2.32, 13.02); // divisórias verticais
  }
  for (const py of [0.16, 0.62, 1.12, 1.62]) {
    arch.addBox('#b84c35', -10.84, py, 12.72, -10.30, py + 0.28, 12.92);
    arch.addBox('#39536e', -10.24, py, 12.72, -9.80, py + 0.25, 12.92);
    arch.addBox('#d8ccb5', -9.74, py, 12.72, -9.18, py + 0.30, 12.92);
    arch.addBox('#6c7a58', -8.80, py, 12.72, -8.22, py + 0.26, 12.92);
  }

  // D) 3 VIOLÕES NA PAREDE DA SUÍTE (quarto_contato.png f0213, f0725, f0731)
  // Encostados rente à parede divisória z=7.96 (entre a cama e a porta do banheiro, x=13.5..15.5)
  for (const gx of [13.55, 14.45, 15.35]) {
    arch.addBox('#6a3c1b', gx - 0.18, 1.38, 8.04, gx + 0.18, 1.84, 8.13); // corpo do violão
    arch.addBox('#c89858', gx - 0.13, 1.44, 8.12, gx + 0.13, 1.78, 8.15); // tampo claro
    arch.addBox('#231811', gx - 0.05, 1.56, 8.14, gx + 0.05, 1.66, 8.16); // boca do violão
    arch.addBox('#3a2212', gx - 0.035, 1.84, 8.05, gx + 0.035, 2.36, 8.11); // braço
  }

  // E) ESTANTE ILUMINADA DA SALA DE REUNIÃO DO ESCRITÓRIO (escritorio f0325, f0327, f0329)
  // Madeira castanha quente (#7a4a2a), fundo recuado sem flicker (-9.06), LEDs e vasos brancos no topo (f0325)
  arch.addBox('#7a4a2a', -9.28, 3.62, -2.20, -8.96, 6.55, 1.80); // moldura madeira castanha quente
  arch.addBox('#4d2e1a', -9.08, 3.74, -2.08, -8.98, 6.42, 1.68); // fundo recuado limpo (-2cm, zero flicker!)
  for (const py of [4.32, 4.96, 5.60, 6.24]) {
    arch.addBox('#8f5934', -9.34, py, -2.14, -8.98, py + 0.05, 1.74); // prateleira
    arch.addBox('#fff2d2', -9.31, py - 0.03, -2.04, -9.22, py, 1.64); // fita de LED quente
  }
  for (const pz of [-0.88, 0.44]) {
    arch.addBox('#8f5934', -9.33, 3.72, pz, -8.98, 6.44, pz + 0.06); // montantes verticais
  }
  // Livros nas prateleiras baixas e vasos claros de cerâmica nas superiores (f0325)
  for (const py of [4.38, 5.02]) {
    arch.addBox('#39536e', -9.28, py, -1.82, -9.12, py + 0.28, -1.36);
    arch.addBox('#9e4c38', -9.28, py, -0.52, -9.12, py + 0.26, -0.02);
    arch.addBox('#6c7a58', -9.28, py, 0.82, -9.12, py + 0.30, 1.32);
  }
  arch.addBox('#ebe5da', -9.26, 5.66, -1.55, -9.12, 6.08, -1.38); // vaso branco alto (f0325)
  arch.addBox('#e2dbd0', -9.26, 5.66, -0.35, -9.12, 5.96, -0.15); // escultura clara (f0325)
  arch.addBox('#ebe5da', -9.26, 5.66, 0.98, -9.12, 6.05, 1.16);   // vaso claro (f0325)
}


// ============================================================
// // RODADA 6 — DETALHES FRAME-A-FRAME (f0008, f0192, f0249, f0625)
// ============================================================
{
  // A) HELIPONTO (f0008_002s667.png): 2 arandelas claras flanqueando o painel quadriculado + vaso cinza alto à direita da escada norte
  for (const az of [-0.65, 2.85]) {
    arch.addBox('#e6e1d8', -23.72, 1.65, az - 0.07, -23.62, 1.98, az + 0.07);
    arch.addBox('#fff3d4', -23.74, 1.70, az - 0.04, -23.70, 1.93, az + 0.04);
  }
  arch.addBox('#b8b4ac', -23.95, 0.02, 3.35, -23.35, 0.88, 3.95); // vaso cinza claro alto (f0008)
  arch.addFrustum('#385226', -23.65, 3.65, 0.88, 1.85, 0.34, 0.14, 5); // arbusto topiado (f0008)

  // B) PISCINA (f0192_064s000.png): batente de madeira clara (carvalho) no vão Piscina <-> Suíte + vegetação baixa na floreira
  arch.addBox('#9e6c3f', 8.91, 0.0, 1.46, 9.35, 2.86, 1.54);
  arch.addBox('#9e6c3f', 8.91, 0.0, 4.46, 9.35, 2.86, 4.54);
  arch.addBox('#9e6c3f', 8.91, 2.79, 1.46, 9.35, 2.88, 4.54);

  // C) SALA DO PÂNICO / SUBSOLO (f0249_083s000.png):
  // 2 prateleiras horizontais de madeira com livros acima do sofá em L (parede leste x=18.68, z=-0.9..1.7)
  for (const py of [-1.78, -1.28]) {
    arch.addBox('#6e472b', 18.36, py, -0.75, 18.66, py + 0.05, 1.65);
    arch.addBox('#c85a3a', 18.42, py + 0.05, -0.55, 18.62, py + 0.30, -0.10);
    arch.addBox('#39536e', 18.42, py + 0.05, 0.05, 18.62, py + 0.28, 0.55);
    arch.addBox('#d6cab4', 18.42, py + 0.05, 0.72, 18.62, py + 0.32, 1.25);
  }
  // Bancada baixa com micro-ondas na parede sul (f0249, z=-2.28, x=15.0..17.2)
  arch.addBox('#383c42', 15.10, -3.58, -2.24, 17.10, -2.74, -1.68);
  arch.addBox('#c8c4bc', 15.85, -2.74, -2.20, 16.55, -2.36, -1.78); // micro-ondas claro
  arch.addBox('#24272c', 15.92, -2.68, -1.79, 16.34, -2.42, -1.76); // visor escuro
  // Beliche de madeira escura com LED quente na parede leste norte (f0249, x=17.3..18.66, z=2.6..5.8)
  arch.addBox('#4a3121', 17.35, -3.58, 2.70, 18.66, -1.10, 2.86);
  arch.addBox('#4a3121', 17.35, -3.58, 5.65, 18.66, -1.10, 5.81);
  arch.addBox('#593b28', 17.35, -3.05, 2.75, 18.64, -2.90, 5.75); // cama inferior
  arch.addBox('#d8d3ca', 17.42, -2.90, 2.85, 18.58, -2.68, 5.65); // colchão inferior
  arch.addBox('#593b28', 17.35, -1.85, 2.75, 18.64, -1.70, 5.75); // cama superior
  arch.addBox('#d8d3ca', 17.42, -1.70, 2.85, 18.58, -1.48, 5.65); // colchão superior
  arch.addBox('#fff2d2', 17.42, -1.90, 2.95, 17.50, -1.85, 5.55); // fita de LED quente do beliche (f0249)

  // D) COZINHA (f0625_208s333.png): friso de madeira dourada sob o tampo da ilha + quadro colorido na parede oeste
  arch.addBox('#b0824f', 1.62, 0.88, -15.16, 6.28, 0.94, -13.14);
  arch.addBox('#2e2824', -6.88, 1.45, -16.80, -6.82, 2.45, -15.65);
  arch.addBox('#468c58', -6.83, 1.52, -16.72, -6.80, 2.38, -15.73);
  arch.addBox('#d9534f', -6.82, 1.65, -16.45, -6.79, 2.20, -15.95);
}


// ============================================================
// // RODADA 7 — CORREÇÕES DE COR E LUZ POR SALA (f0249, f0082, f0325)
// ============================================================
{
  // 1) SALA DO PÂNICO (f0249_083s000.png): piso cinza claro luminoso cobrindo o tapete azul escuro + parede marrom-madeira atrás do sofá em L + teto escuro grafite
  floor.addBox('#d2d0ca', 9.15, -3.595, -2.35, 18.65, -3.575, 7.60); // piso concreto cinza claro luminoso (f0249)
  arch.addBox('#6b4832', 18.60, -3.58, -1.30, 18.68, -0.40, 2.55);   // painel madeira quente atrás do sofá bege em L (f0249)
  arch.addBox('#2e3136', 9.15, -0.44, -2.35, 18.65, -0.39, 7.60);    // teto grafite escuro com spots claros (f0249)

  // 2) ESCRITÓRIO (f0325_108s333.png): carpete bege-cinza médio quente cobrindo o piso azul-chumbo escuro
  floor.addBox('#9c9488', -19.25, 3.605, -5.45, -8.98, 3.622, 11.55); // carpete claro-médio quente (f0325)
}


// ============================================================
// // RODADA 7B — BANHEIRO (f0225), TERRAÇO SUL (f0015) E LOUNGE (f0082)
// ============================================================
{
  // A) BANHEIRO / CLOSET (f0225_075s000.png): tapete listrado branco/cinza + ilha central de madeira quente + 2 pendentes brancos no teto caixotão
  floor.addBox('#e6e2da', 15.20, 0.012, -2.10, 20.60, 0.025, 1.30); // base tapete claro
  floor.addBox('#6e6c68', 15.35, 0.026, -1.95, 20.45, 0.032, -1.75); // listra cinza sul
  floor.addBox('#6e6c68', 15.35, 0.026, 0.95, 20.45, 0.032, 1.15);   // listra cinza norte
  arch.addBox('#875632', 16.70, 0.03, -0.95, 19.30, 0.88, 0.15);     // ilha central de madeira quente (f0225)
  arch.addBox('#9c6b45', 16.65, 0.88, -1.00, 19.35, 0.93, 0.20);     // tampo da ilha
  // 2 luminárias cilíndricas brancas no eixo do teto caixotão (f0225)
  for (const lx of [16.5, 19.5]) {
    arch.addBox('#f8f6f0', lx - 0.10, 2.86, -0.45, lx + 0.10, 3.16, -0.25);
  }

  // B) TERRAÇO SUL / PATAMAR OESTE 1º ANDAR (f0015_005s000.png): marquise fina sobre a porta dupla + puxadores prateados
  arch.addBox('#6b5b4e', -20.12, 6.26, -9.15, -19.75, 6.36, -7.55); // marquise sobre a porta dupla (f0015)
  arch.addBox('#d8dce0', -19.86, 4.78, -8.42, -19.80, 4.86, -8.38); // puxador esquerdo
  arch.addBox('#d8dce0', -19.86, 4.78, -8.32, -19.80, 4.86, -8.28); // puxador direito

  // C) LOUNGE / PIANO (f0082_027s333.png): luminária de piso cromada no canto entre o ripado e o janelão norte
  arch.addBox('#c8ccd0', -19.05, 0.02, 22.12, -18.99, 1.85, 22.18);
  arch.addBox('#f5f2ea', -19.12, 1.72, 22.05, -18.92, 1.92, 22.25);
}


// ============================================================
// RODADA 9 — ESCALA COZINHA (f0625), ESCRITÓRIO (f0325), CLOSET BANHEIRO (f0225) E JARDIM LESTE (f0838 + print Joao)
// ============================================================
{
  // 1) CLOSET DO BANHEIRO (f0225_075s000.png): armários profundos embutidos (~0.65m) nas laterais e fundo com prateleiras, LEDs, espelho dourado e banco vinho!
  // Armário profundo parede DIREITA no jogo (source z=-2.85..-2.20, x=15.0..21.2) + gaveteiros + LED + ESPELHO DOURADO (f0225!)
  arch.addBox('#6e4426', 15.00, 0.02, -2.85, 21.20, 3.16, -2.20); // corpo principal
  arch.addBox('#452a17', 15.15, 0.14, -2.75, 21.05, 3.04, -2.22); // fundo nicho
  arch.addBox('#875632', 15.10, 0.04, -2.22, 21.10, 0.86, -2.10); // gaveteiros inferiores
  for (const py of [1.38, 1.98, 2.58]) {
    arch.addBox('#8c5832', 15.10, py, -2.82, 21.10, py + 0.05, -2.16); // prateleiras
    arch.addBox('#ffdf9e', 15.20, py - 0.03, -2.28, 21.00, py, -2.20); // fita LED quente
  }
  for (const dx of [16.65, 18.20, 19.75]) {
    arch.addBox('#7d4d2b', dx, 0.04, -2.82, dx + 0.08, 3.14, -2.16); // divisórias verticais
  }
  // Espelho alto com moldura dourada na parede direita do closet (f0225)
  arch.addBox('#c9a66b', 15.25, 0.35, -2.20, 16.45, 2.65, -2.10);
  arch.addBox('#d6dce2', 15.36, 0.46, -2.14, 16.34, 2.54, -2.08);
  // Estante aberta baixa apenas no fundo-esquerdo (source z=+1.55..+2.15, x=18.8..21.2) mantendo a passagem esquerda aberta como em f0225!
  arch.addBox('#6e4426', 18.80, 0.02, 0.82, 21.20, 2.15, 1.42); // R10d2: recuada para o closet
  for (const py of [0.65, 1.25, 1.85]) {
    arch.addBox('#8c5832', 18.85, py, 0.80, 21.15, py + 0.05, 1.40);
  }
  // Armário de fundo LESTE (x=21.20..21.85, z=-2.20..1.55) + banco estofado vinho (f0225)
  arch.addBox('#6e4426', 21.20, 0.02, -2.20, 21.85, 3.16, 1.55);
  arch.addBox('#452a17', 21.22, 0.14, -2.05, 21.75, 3.04, 1.40);
  for (const py of [1.85, 2.48]) {
    arch.addBox('#8c5832', 21.18, py, -2.12, 21.82, py + 0.05, 1.48);
  }
  arch.addBox('#ffdf9e', 21.20, 2.96, -2.00, 21.28, 3.02, 1.35); // LED topo fundo
  arch.addBox('#5c1e24', 20.45, 0.04, -1.55, 21.15, 0.48, 0.85); // banco estofado vinho (f0225)

  // 2) ESCRITÓRIO (f0325_108s333.png): cadeiras executivas pretas baixas ao redor da mesa reposicionada (-15.5..-12.8, z=-2.0..3.4)
  for (const cz of [-1.2, 0.2, 1.6, 2.8]) {
    arch.addBox('#24262b', -16.05, 3.62, cz - 0.24, -15.55, 4.10, cz + 0.24); // assento oeste
    arch.addBox('#1d1f24', -16.10, 4.10, cz - 0.24, -15.96, 4.65, cz + 0.24); // encosto oeste
    arch.addBox('#24262b', -12.75, 3.62, cz - 0.24, -12.25, 4.10, cz + 0.24); // assento leste
    arch.addBox('#1d1f24', -12.34, 4.10, cz - 0.24, -12.20, 4.65, cz + 0.24); // encosto leste
  }

  // 3) JARDIM LESTE / ESCADA EXTERNA (Print do João + f0838):
  //    a) Parede sólida de arrimo em pedra/estuque sob a floreira/sebe do 1º andar (x=24.45..25.60, z=-7.20..-0.75, y=0..3.62) — acaba com a sebe flutuando!
  floor.addBox('#cfc9bf', 24.45, 0.00, -7.20, 25.60, 3.62, -0.75);
  floor.addBox('#9e988e', 24.43, 0.00, -7.20, 25.62, 0.65, -0.75); // rodapé de pedra
  //    b) Acabamento da parede leste da Cozinha (x=18.95..19.34, z=-23.50..-7.86): rufo bronze no topo + rodapé de pedra + caixilho escuro da porta!
  arch.addBox('#56473d', 18.90, 3.58, -23.50, 19.36, 3.68, -7.85); // rufo bronze no topo da parede leste
  floor.addBox('#8e8980', 19.28, 0.00, -15.42, 19.36, 0.36, -7.85); // rodapé de pedra cinza junto à grama
  arch.addBox('#383430', 19.26, 0.00, -19.84, 19.36, 2.74, -19.72); // batente sul da porta cozinha
  arch.addBox('#383430', 19.26, 0.00, -15.48, 19.36, 2.74, -15.36); // batente norte da porta cozinha
  arch.addBox('#383430', 19.26, 2.66, -19.84, 19.36, 2.76, -15.36); // verga escura da porta cozinha
  //    c) Fechamento limpo da junção da mureta da escada com a parede leste da cozinha (x=19.30..22.50, z=-11.50..-11.20)
  floor.addBox('#9c978e', 19.30, 0.00, -11.48, 22.50, 3.60, -11.18);
  floor.addBox('#cfc9be', 19.28, 3.58, -11.52, 22.52, 3.70, -11.16);
}


// ============================================================
// RODADA 10 — DEGRAUS SUBMERSOS PISCINA (f0192) + 2º BALCÃO COZINHA (f0625)
// ============================================================
{
  // 1) 5 DEGRAUS SUBMERSOS NA PONTA SUL DA PISCINA (f0192_064s000.png)
  for (let si = 0; si < 5; si++) {
    const z0 = 0.32 + si * 0.36;
    const z1 = z0 + 0.36;
    const yTop = -0.06 - si * 0.11;
    floor.addBox(si % 2 === 0 ? '#5ea4b8' : '#5296aa', 0.84, -0.64, z0, 5.36, yTop, z1);
  }

  // 2) SEGUNDO BALCÃO / ILHA DE BAR PARALELO NA COZINHA (f0625_208s333.png)
  arch.addBox('#e6e1d8', 2.00, 0.02, -18.20, 7.10, 0.10, -17.00); // plinto
  arch.addBox('#f2eee7', 2.15, 0.10, -18.10, 6.95, 0.96, -17.10); // corpo branco
  arch.addBox('#c49b56', 2.08, 0.96, -18.16, 7.02, 1.03, -17.04); // tampo claro com friso dourado
}


// ============================================================
// RODADA 10D — BANHEIRO COM BANHEIRA (v3 f0248, v2 f0742/f0743)
// ============================================================
{
  // perfis escuros finos do box de vidro (vidro translucido no mapa)
  const gx0 = 16.72, gx1 = 18.32, gz0 = 6.58, gz1 = 7.46;
  for (const [x0, z0, x1, z1] of [
    [gx0, gz0, gx0 + 0.04, gz0 + 0.04], [gx1 - 0.04, gz0, gx1, gz0 + 0.04],
    [gx0, gz1 - 0.04, gx0 + 0.04, gz1], [gx1 - 0.04, gz1 - 0.04, gx1, gz1],
  ]) arch.addBox('#232527', x0, 0.04, z0, x1, 2.42, z1);
  arch.addBox('#232527', gx0, 2.38, gz0, gx1, 2.43, gz0 + 0.04);
  arch.addBox('#232527', gx0, 2.38, gz1 - 0.04, gx1, 2.43, gz1);
  arch.addBox('#232527', gx0, 2.38, gz0, gx0 + 0.04, 2.43, gz1);
  arch.addBox('#232527', gx1 - 0.04, 2.38, gz0, gx1, 2.43, gz1);
  arch.addBox('#2c3033', gx0, 0.02, gz0, gx1, 0.05, gz1);

  // banheira: plataforma escura em dois degraus, corpo com borda, interior rebaixado e frente canelada
  arch.addBox('#3a2a20', 19.15, 0.00, 4.40, 23.75, 0.14, 6.40);
  arch.addBox('#4a3426', 19.30, 0.14, 4.62, 23.60, 0.30, 6.32);
  const tx0 = 19.70, tx1 = 22.60, tz0 = 4.95, tz1 = 6.10, base = 0.30, rim = 0.82;
  arch.addBox('#f3f0e9', tx0, base, tz0, tx1, rim, tz0 + 0.10);
  arch.addBox('#f3f0e9', tx0, base, tz1 - 0.10, tx1, rim, tz1);
  arch.addBox('#f3f0e9', tx0, base, tz0, tx0 + 0.10, rim, tz1);
  arch.addBox('#f3f0e9', tx1 - 0.10, base, tz0, tx1, rim, tz1);
  arch.addBox('#e9e4db', tx0 + 0.10, base, tz0 + 0.10, tx1 - 0.10, base + 0.06, tz1 - 0.10);
  arch.addBox('#d9e3e6', tx0 + 0.12, base + 0.06, tz0 + 0.12, tx1 - 0.12, base + 0.28, tz1 - 0.12);
  arch.addBox('#faf8f3', tx0 - 0.03, rim - 0.05, tz0 - 0.03, tx1 + 0.03, rim + 0.02, tz0 + 0.12);
  arch.addBox('#faf8f3', tx0 - 0.03, rim - 0.05, tz1 - 0.12, tx1 + 0.03, rim + 0.02, tz1 + 0.03);
  arch.addBox('#faf8f3', tx0 - 0.03, rim - 0.05, tz0 + 0.12, tx0 + 0.12, rim + 0.02, tz1 - 0.12);
  arch.addBox('#faf8f3', tx1 - 0.12, rim - 0.05, tz0 + 0.12, tx1 + 0.03, rim + 0.02, tz1 - 0.12);
  for (let i = 0; i < 14; i++) {
    const x = tx0 + 0.08 + i * 0.20;
    arch.addBox('#cfc8bc', x, base + 0.04, tz0 - 0.04, x + 0.08, rim - 0.08, tz0);
    arch.addBox('#f7f4ee', x + 0.08, base + 0.04, tz0 - 0.025, x + 0.20, rim - 0.08, tz0);
  }
  arch.addBox('#c4a15a', 21.05, rim, tz1 - 0.16, 21.12, rim + 0.22, tz1 - 0.09);

  // pias e cubas sobre a bancada existente (x 13.21..16.57, z 5.12..5.46) + espelhos na parede da suite
  arch.addBox('#f4f1ea', 13.21, 1.05, 5.10, 16.57, 1.12, 5.48);
  for (const bx of [13.62, 15.28]) {
    // cuba de apoio: paredes, interior rebaixado escuro e torneira dourada (v3 f0248)
    arch.addBox('#fbfaf6', bx, 1.12, 5.14, bx + 0.92, 1.32, 5.18);
    arch.addBox('#fbfaf6', bx, 1.12, 5.40, bx + 0.92, 1.32, 5.44);
    arch.addBox('#fbfaf6', bx, 1.12, 5.18, bx + 0.06, 1.32, 5.40);
    arch.addBox('#fbfaf6', bx + 0.86, 1.12, 5.18, bx + 0.92, 1.32, 5.40);
    arch.addBox('#b7c2c6', bx + 0.06, 1.13, 5.18, bx + 0.86, 1.20, 5.40);
    arch.addBox('#c4a15a', bx + 0.42, 1.12, 5.42, bx + 0.48, 1.48, 5.47);
    arch.addBox('#c4a15a', bx + 0.42, 1.44, 5.30, bx + 0.48, 1.48, 5.47);
  }
  arch.addBox('#3a3028', 13.21, 0.18, 5.10, 16.57, 1.05, 5.46); // frente escura da bancada (f0248)
  arch.addBox('#2a2724', 13.21, 0.02, 5.10, 16.57, 0.18, 5.46);
  for (const mx of [13.55, 15.20]) {
    arch.addBox('#3a342c', mx - 0.04, 1.45, 7.56, mx + 0.94, 2.55, 7.62);
    arch.addBox('#d5dde3', mx, 1.50, 7.54, mx + 0.90, 2.50, 7.57);
  }

  // lustre de hastes pendurado do teto em caixotao, sobre a banheira
  const cx = 20.6, cz = 5.55;
  arch.addBox('#cfc6b0', cx - 0.025, 2.72, cz - 0.025, cx + 0.025, 3.02, cz + 0.025);
  // aro redondo dourado no topo (f0742), no lugar da grade quadrada
  for (let i = 0; i < 20; i++) {
    const ang = (i / 20) * Math.PI * 2;
    const x = cx + Math.cos(ang) * 0.50, z = cz + Math.sin(ang) * 0.50;
    arch.addBox('#c9a45c', x - 0.05, 2.66, z - 0.05, x + 0.05, 2.72, z + 0.05);
  }
  for (let i = 0; i < 36; i++) {
    const ang = (i / 36) * Math.PI * 2;
    const x = cx + Math.cos(ang) * 0.52, z = cz + Math.sin(ang) * 0.52;
    arch.addBox('#efe4c4', x - 0.008, 1.95 + (i % 3) * 0.05, z - 0.008, x + 0.008, 2.68, z + 0.008);
  }
  for (const [dx, dz] of [[-0.16, 0], [0.16, 0], [0, -0.16], [0, 0.16]]) {
    arch.addBox('#fff6dc', cx + dx - 0.045, 2.30, cz + dz - 0.045, cx + dx + 0.045, 2.42, cz + dz + 0.045);
  }
}


// ============================================================
// RODADA 10D2 — BANHEIRO AMPLO (v2 f0742/f0743): marmore bege, caixotao, parede escura com nicho
// ============================================================
{
  // piso de marmore bege claro, com juntas finas e veios
  arch.addBox('#e7d7bf', 13.22, 0.032, 1.52, 24.02, 0.040, 7.60);
  for (let x = 14.4; x < 24.0; x += 1.2) arch.addBox('#d3c1a6', x, 0.040, 1.52, x + 0.015, 0.044, 7.60);
  for (let z = 2.7; z < 7.6; z += 1.2) arch.addBox('#d3c1a6', 13.22, 0.040, z, 24.02, 0.044, z + 0.015);
  arch.addBox('#efe3d0', 15.1, 0.041, 2.2, 17.6, 0.045, 2.26);
  arch.addBox('#efe3d0', 18.4, 0.041, 3.6, 21.2, 0.045, 3.66);
  arch.addBox('#dccbb2', 16.2, 0.041, 6.9, 19.4, 0.045, 6.95);

  // teto em caixotao bege com sanca
  const cy = 3.02;
  arch.addBox('#e4d3b8', 13.25, cy, 1.55, 24.00, 3.19, 7.58);
  // rebaixos dos caixotoes
  for (const x0 of [13.7, 16.3, 18.9, 21.5]) {
    for (const z0 of [2.0, 4.7]) {
      arch.addBox('#d2bea0', x0, cy - 0.03, z0, x0 + 2.1, cy, z0 + 2.2);
      arch.addBox('#efe0c8', x0 + 0.12, cy - 0.05, z0 + 0.12, x0 + 1.98, cy - 0.03, z0 + 2.08);
    }
  }
  // sanca: faixa clara junto as paredes e linha de LED quente
  arch.addBox('#f3e6cf', 13.25, 2.92, 1.55, 24.00, 3.02, 1.78);
  arch.addBox('#f3e6cf', 13.25, 2.92, 7.36, 24.00, 3.02, 7.58);
  arch.addBox('#f3e6cf', 13.25, 2.92, 1.78, 13.48, 3.02, 7.36);
  arch.addBox('#ffe2b0', 13.50, 2.94, 1.80, 23.90, 2.98, 1.86);
  arch.addBox('#ffe2b0', 13.50, 2.94, 7.28, 23.90, 2.98, 7.34);

  // parede lateral sul escura (madeira/pedra) com nicho iluminado. Fica ao norte da estante do closet (z=2.15) para esconder o painel marrom (f0742)
  arch.addBox('#3a2c24', 18.07, 0.02, 1.50, 20.57, 3.00, 1.56);
  arch.addBox('#3a2c24', 20.57, 0.02, 1.50, 23.98, 3.00, 1.58);
  arch.addBox('#2a211c', 21.15, 0.95, 1.58, 22.35, 2.15, 1.66);
  arch.addBox('#ffd9a0', 21.22, 2.02, 1.59, 22.28, 2.10, 1.68);
  arch.addBox('#c8b89a', 21.62, 1.05, 1.60, 21.88, 1.55, 1.70);

  // montantes escuros finos do vidro leste
  for (const z of [-0.93, 1.50, 4.50, 6.46]) {
    arch.addBox('#2a2724', 24.05, 0.02, z, 24.12, 3.16, z + 0.04);
  }
  arch.addBox('#2a2724', 24.05, 3.10, -0.93, 24.12, 3.16, 6.50);
  arch.addBox('#2a2724', 24.05, 0.02, -0.93, 24.12, 0.06, 6.50);
}

// R10c: piso do patamar no topo da escada externa (fecha a caixa) + peitoril sul
{
  floor.addBox('#b4b8bd', 19.30, 3.20, -11.18, 22.45, 3.60, -8.00);
  floor.addBox('#b4b8bd', 19.30, 3.605, -11.18, 22.45, 3.638, -8.00);
  for (let px = 19.38; px < 22.40; px += 1.55) {
    for (let pz = -11.08; pz < -8.05; pz += 1.42) {
      const k = Math.abs(Math.round(px * 2) + Math.round(pz * 3)) % 2;
      floor.addBox(k === 0 ? '#8c9096' : '#83878e', px, 3.638, pz, Math.min(22.38, px + 1.44), 3.650, Math.min(-8.06, pz + 1.32));
    }
  }
  floor.addBox('#f0ebe2', 19.30, 3.65, -11.48, 22.45, 4.23, -11.16);
}


// r11b corredor em L a leste e ao sul do closet (video s35-s41) + lavabo (s28). So visual.
{
  const BEGE = '#5a3d2c';
  const MARROM = '#c4a57a';
  const PAINEL = '#d2b48a'; // r11d: bege quente como s35
  const PAINEL2 = '#c8a87c';
  const OURO = '#c6a15a';
  const PEDRA = '#cfc3ae';
  const PEDRA2 = '#b7aa94';
  // tapete bege de base + faixas em zigue-zague marrom, area sul do closet
  floor.addBox(BEGE, 15.55, 0.012, -7.25, 23.85, 0.022, -3.05);
  floor.addBox(BEGE, 22.05, 0.012, -3.05, 23.90, 0.022, 1.35);
  for (let i = 0; i < 9; i++) {
    const x = 15.85 + i * 0.85;
    const zoff = (i % 2 === 0) ? 0.0 : 0.42;
    floor.addBox(MARROM, x, 0.023, -6.95 + zoff, x + 0.38, 0.032, -4.55 + zoff);
    floor.addBox(MARROM, x + 0.38, 0.023, -5.55 - zoff, x + 0.72, 0.032, -3.25 - zoff);
  }
  for (let i = 0; i < 4; i++) {
    const z = -2.7 + i * 0.95;
    floor.addBox(MARROM, 22.25, 0.023, z, 23.05, 0.032, z + 0.36);
    floor.addBox(MARROM, 23.05, 0.023, z + 0.36, 23.70, 0.032, z + 0.72);
  }
  // paredes claras em paineis: face sul do closet (lado do corredor) e parede sul parcial
  arch.addBox(PAINEL, 15.20, 0.02, -3.02, 21.15, 3.05, -2.90);
  for (let x = 15.30; x < 21.0; x += 1.15) {
    arch.addBox(PAINEL2, x, 0.15, -2.90, Math.min(21.05, x + 1.05), 2.95, -2.86);
  }
  // parede oeste da area sul, face leste da escada, paineis claros
  arch.addBox(PAINEL, 15.08, 0.02, -7.40, 15.20, 3.05, -3.05);
  // escultura dourada de rosto na parede de paineis, voltada ao sul
  arch.addBox(OURO, 17.55, 1.15, -3.18, 18.35, 2.35, -3.03);
  arch.addBox('#d8b56a', 17.72, 1.55, -3.26, 18.18, 2.15, -3.18);
  arch.addBox('#8a6a32', 17.82, 1.78, -3.30, 17.92, 1.92, -3.26);
  arch.addBox('#8a6a32', 18.00, 1.78, -3.30, 18.10, 1.92, -3.26);
  // teto em caixotao sobre o corredor sul e o braco leste
  for (let x = 15.4; x < 23.8; x += 1.35) {
    arch.addBox('#cfc4ae', x, 3.02, -7.30, x + 0.10, 3.18, -3.00);
  }
  for (let z = -7.2; z < -3.0; z += 1.25) {
    arch.addBox('#cfc4ae', 15.35, 3.02, z, 23.90, 3.18, z + 0.10);
  }
  for (let z = -2.8; z < 1.2; z += 1.15) {
    arch.addBox('#cfc4ae', 22.00, 3.02, z, 23.95, 3.18, z + 0.10);
  }
  arch.addBox('#cfc4ae', 22.05, 3.02, -2.90, 22.15, 3.18, 1.30);
  arch.addBox('#cfc4ae', 23.85, 3.02, -2.90, 23.95, 3.18, 1.30);
  // luz central do caixotao
  arch.addBox('#fff1cc', 19.15, 2.96, -5.45, 19.85, 3.04, -4.85);
  arch.addBox('#fff1cc', 22.70, 2.96, -0.55, 23.25, 3.04, -0.05);
  // batentes de pedra rustica na porta de vidro leste para o jardim
  arch.addBox(PEDRA, 23.92, 0.00, -1.15, 24.38, 2.85, -0.93);
  arch.addBox(PEDRA2, 23.92, 0.00, 1.50, 24.38, 2.85, 1.74);
  arch.addBox(PEDRA, 23.92, 2.70, -1.15, 24.38, 3.05, 1.74);
  arch.addBox('#ddd2be', 23.96, 0.20, -1.12, 24.34, 1.10, -0.96);
  arch.addBox('#c4b79f', 23.96, 1.20, 1.53, 24.34, 2.20, 1.71);

  // lavabo: piso claro com bordas escuras, paredes claras, vaso, quadro
  floor.addBox('#2a2726', 22.06, 0.012, 1.64, 23.92, 0.020, 4.20);
  floor.addBox('#e7dcc4', 22.55, 0.021, 1.70, 23.45, 0.030, 4.10);
  arch.addBox('#efeae2', 22.06, 0.02, 1.64, 23.92, 3.00, 1.70);
  arch.addBox('#f3f0ea', 22.76, 0.02, 1.70, 23.22, 0.44, 2.32);
  arch.addBox('#f7f5f1', 22.80, 0.40, 1.66, 23.18, 0.80, 1.86);
  arch.addBox('#d9c56a', 22.55, 1.55, 1.70, 23.45, 2.35, 1.74);
  arch.addBox('#6d3d78', 22.55, 1.55, 1.745, 22.95, 2.35, 1.76);
}


// r11c acabamento do corredor (video s35-s41). Pecas novas no fim.
{
  const BEGE = '#e6dcc8';
  const JUNTA = '#b7ab96';
  const TAPETE = '#6a4632';
  const FAIXA = '#c9ad84';
  const BORDA = '#4a3226';
  // cobre as faixas retas do tapete e desenha chevron
  floor.addBox(TAPETE, 15.55, 0.033, -7.25, 23.85, 0.040, -3.05);
  floor.addBox(TAPETE, 22.05, 0.033, -3.05, 23.90, 0.040, 1.35);
  floor.addBox(BORDA, 15.55, 0.041, -7.25, 23.85, 0.046, -7.08);
  floor.addBox(BORDA, 15.55, 0.041, -3.22, 23.85, 0.046, -3.05);
  floor.addBox(BORDA, 15.55, 0.041, -7.25, 15.72, 0.046, -3.05);
  floor.addBox(BORDA, 23.68, 0.041, -7.25, 23.85, 0.046, -3.05);
  floor.addBox(BORDA, 22.05, 0.041, -3.05, 22.20, 0.046, 1.35);
  floor.addBox(BORDA, 23.75, 0.041, -3.05, 23.90, 0.046, 1.35);
  floor.addBox(BORDA, 22.05, 0.041, 1.20, 23.90, 0.046, 1.35);
  for (let i = 0; i < 8; i++) {
    const x = 16.05 + i * 0.95;
    floor.addBeam3D(FAIXA, [x, 0.044, -6.95], [x + 0.85, 0.044, -5.15], 0.16, 0.012);
    floor.addBeam3D(FAIXA, [x + 0.85, 0.044, -5.15], [x, 0.044, -3.35], 0.16, 0.012);
    floor.addBeam3D('#8a6244', [x + 0.28, 0.044, -6.95], [x + 1.13, 0.044, -5.15], 0.10, 0.012);
    floor.addBeam3D('#8a6244', [x + 1.13, 0.044, -5.15], [x + 0.28, 0.044, -3.35], 0.10, 0.012);
  }
  for (let i = 0; i < 4; i++) {
    const z = -2.85 + i * 0.95;
    floor.addBeam3D(FAIXA, [22.30, 0.044, z], [23.00, 0.044, z + 0.70], 0.14, 0.012);
    floor.addBeam3D(FAIXA, [23.00, 0.044, z + 0.70], [23.65, 0.044, z], 0.14, 0.012);
  }
  // juntas dos paineis quadrados bege na parede norte do corredor e na parede oeste
  for (let x = 15.45; x < 21.05; x += 0.95) {
    arch.addBox(JUNTA, x, 0.12, -3.22, x + 0.025, 2.98, -3.18);
  }
  for (const y of [1.05, 2.00]) {
    arch.addBox(JUNTA, 15.25, y, -3.22, 21.10, y + 0.025, -3.18);
  }
  for (let z = -7.20; z < -3.15; z += 0.95) {
    arch.addBox(JUNTA, 15.20, 0.12, z, 15.24, 2.98, z + 0.025);
  }
  for (const y of [1.05, 2.00]) {
    arch.addBox(JUNTA, 15.20, y, -7.35, 15.24, y + 0.025, -3.10);
  }
  // cobre a placa quadrada e monta busto dourado em relevo
  arch.addBox('#e4dccb', 17.45, 1.05, -3.36, 18.45, 2.45, -3.16);
  arch.addBox('#c6a15a', 17.62, 1.18, -3.48, 18.28, 1.55, -3.34); // ombros
  arch.addBox('#d4b36a', 17.82, 1.50, -3.50, 18.08, 1.78, -3.36); // pescoco
  arch.addBox('#c9a45c', 17.70, 1.72, -3.56, 18.20, 2.32, -3.38); // cabeca
  arch.addBox('#e0c27a', 17.82, 1.86, -3.62, 18.08, 2.18, -3.54); // rosto
  arch.addBox('#8a6a32', 17.86, 2.02, -3.66, 17.94, 2.10, -3.60);
  arch.addBox('#8a6a32', 17.98, 2.02, -3.66, 18.06, 2.10, -3.60);
  // teto bege liso com sanca e spots, por cima do caixotao claro
  arch.addBox(BEGE, 15.25, 3.18, -7.40, 24.20, 3.26, -2.85);
  arch.addBox(BEGE, 21.90, 3.18, -2.85, 24.20, 3.26, 1.45);
  arch.addBox('#d8ccb4', 15.25, 3.02, -7.40, 15.42, 3.18, -2.85);
  arch.addBox('#d8ccb4', 15.25, 3.02, -7.40, 21.85, 3.18, -7.22);
  arch.addBox('#fff4d0', 18.40, 3.12, -5.40, 18.62, 3.18, -5.18);
  arch.addBox('#fff4d0', 20.40, 3.12, -5.40, 20.62, 3.18, -5.18);
  arch.addBox('#fff4d0', 22.70, 3.12, -0.40, 22.92, 3.18, -0.18);
  // aparador branco, estatua de cavalo e planta, parede oeste (esquerda no s38 olhando a escultura)
  arch.addBox('#f4f1ea', 15.24, 0.42, -6.55, 15.78, 0.86, -4.85);
  arch.addBox('#e7e2d8', 15.24, 0.00, -6.45, 15.70, 0.42, -6.35);
  arch.addBox('#e7e2d8', 15.24, 0.00, -5.05, 15.70, 0.42, -4.95);
  arch.addBox('#2a2420', 15.36, 0.86, -6.15, 15.66, 1.12, -5.35); // corpo
  arch.addBox('#2a2420', 15.42, 1.08, -5.45, 15.62, 1.42, -5.22); // pescoco
  arch.addBox('#2a2420', 15.40, 1.32, -5.38, 15.64, 1.50, -5.12); // cabeca
  arch.addBox('#2a2420', 15.40, 0.86, -6.05, 15.48, 1.02, -5.95);
  arch.addBox('#2a2420', 15.40, 0.86, -5.55, 15.48, 1.02, -5.45);
  arch.addBox('#8a5a32', 15.30, 0.02, -4.55, 15.78, 0.38, -4.08); // vaso
  arch.addBox('#3f6a2c', 15.28, 0.36, -4.62, 15.82, 1.15, -4.00);
  arch.addBox('#527a34', 15.34, 1.05, -4.52, 15.74, 1.45, -4.10);
  // pedra rustica nos batentes da passagem leste para o jardim
  const tons = ['#c8b89a','#b7a688','#d2c4aa','#a8987c','#cfc0a4'];
  for (let i = 0; i < 6; i++) {
    const y0 = i * 0.46;
    arch.addBox(tons[i % 5], 23.88, y0, -1.18, 24.40, y0 + 0.42, -0.90);
    arch.addBox(tons[(i + 2) % 5], 23.88, y0, 1.48, 24.40, y0 + 0.42, 1.78);
  }
  arch.addBox('#b7c6cc', 24.05, 0.05, -0.90, 24.09, 2.68, 1.48); // porta de vidro
}

// r11d: fecha a emenda aberta sob a mureta norte, lado de fora da piscina
floor.addBox('#f2ede4', -2.70, -1.22, 23.18, 9.15, 0.02, 23.30); // r11d: sobe até a base da mureta

const outDir = path.resolve('assets/maps/skyline');
fs.mkdirSync(outDir, { recursive: true });
const floorBuf = floor.toGLB();
const archBuf = arch.toGLB();
fs.writeFileSync(path.join(outDir, 'skyline-floor.glb'), floorBuf);
fs.writeFileSync(path.join(outDir, 'skyline-arch.glb'), archBuf);
console.log('Generated Skyline GLBs:', {
  floorKB: +(floorBuf.length / 1024).toFixed(1),
  archKB: +(archBuf.length / 1024).toFixed(1),
  floorParts: floor.byColor.size,
  archParts: arch.byColor.size,
});
