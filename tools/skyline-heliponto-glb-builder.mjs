import fs from 'fs';
import { CX, CZ, SCALE } from '../assets/maps/skyline-heliponto/skyline-heliponto-data.js';

export const wx = (px) => (px - CX) * SCALE;
export const wz = (pz) => (pz - CZ) * SCALE;

export const MATERIALS = [
  { name: 'concrete_deck',   color: [0.64, 0.62, 0.59, 1.0], rough: 0.85, metal: 0.05 }, // 0
  { name: 'stucco_white',    color: [0.92, 0.88, 0.83, 1.0], rough: 0.78, metal: 0.02 }, // 1
  { name: 'stone_warm',      color: [0.58, 0.51, 0.44, 1.0], rough: 0.88, metal: 0.04 }, // 2
  { name: 'wood_warm',       color: [0.52, 0.33, 0.19, 1.0], rough: 0.68, metal: 0.05 }, // 3
  { name: 'marble_light',    color: [0.82, 0.79, 0.74, 1.0], rough: 0.35, metal: 0.05 }, // 4
  { name: 'dark_stone',      color: [0.30, 0.29, 0.28, 1.0], rough: 0.75, metal: 0.10 }, // 5
  { name: 'pool_water',      color: [0.15, 0.62, 0.78, 0.86], rough: 0.12, metal: 0.05, blend: true }, // 6
  { name: 'grass_garden',    color: [0.27, 0.42, 0.21, 1.0], rough: 0.92, metal: 0.00 }, // 7
  { name: 'glass_panel',     color: [0.58, 0.74, 0.84, 0.28], rough: 0.06, metal: 0.18, blend: true }, // 8
  { name: 'furniture_red',   color: [0.58, 0.14, 0.15, 1.0], rough: 0.80, metal: 0.02 }, // 9
  { name: 'furniture_cream', color: [0.84, 0.81, 0.75, 1.0], rough: 0.72, metal: 0.04 }, // 10
  { name: 'metal_dark',      color: [0.20, 0.22, 0.25, 1.0], rough: 0.42, metal: 0.70 }, // 11
  { name: 'ug_concrete',     color: [0.36, 0.37, 0.38, 1.0], rough: 0.88, metal: 0.08 }, // 12
  { name: 'foliage_green',   color: [0.20, 0.37, 0.15, 1.0], rough: 0.90, metal: 0.00 }, // 13
  { name: 'stair_tread',     color: [0.72, 0.70, 0.66, 1.0], rough: 0.82, metal: 0.05 }, // 14
  { name: 'terracotta_wall', color: [0.56, 0.38, 0.25, 1.0], rough: 0.84, metal: 0.02 }, // 15
  { name: 'gold_brass',      color: [0.84, 0.68, 0.28, 1.0], rough: 0.28, metal: 0.82 }, // 16
  { name: 'env_building',    color: [0.46, 0.43, 0.40, 1.0], rough: 0.82, metal: 0.10 }, // 17
  { name: 'env_hills_near',  color: [0.44, 0.47, 0.43, 1.0], rough: 0.95, metal: 0.00 }, // 18
  { name: 'env_hills_far',   color: [0.54, 0.57, 0.64, 1.0], rough: 0.95, metal: 0.00 }, // 19
  { name: 'sky_band_0',      color: [0.84, 0.72, 0.60, 1.0], rough: 1.00, metal: 0.00 }, // 20: horizonte quente
  { name: 'sky_band_1',      color: [0.74, 0.74, 0.78, 1.0], rough: 1.00, metal: 0.00 }, // 21: transição
  { name: 'sky_band_2',      color: [0.60, 0.70, 0.84, 1.0], rough: 1.00, metal: 0.00 }, // 22: azul claro
  { name: 'sky_band_3',      color: [0.47, 0.60, 0.77, 1.0], rough: 1.00, metal: 0.00 }, // 23: azul médio
  { name: 'sky_band_4',      color: [0.38, 0.52, 0.72, 1.0], rough: 1.00, metal: 0.00 }, // 24: azul topo
];

export class MeshCollector {
  constructor(materials = MATERIALS) {
    this.materials = materials;
    this.buckets = new Map();
  }
  bucket(matIdx) {
    if (!this.buckets.has(matIdx)) this.buckets.set(matIdx, { pos: [], norm: [], idx: [] });
    return this.buckets.get(matIdx);
  }
  addQuad(matIdx, p0, p1, p2, p3, n) {
    const b = this.bucket(matIdx);
    const base = b.pos.length / 3;
    b.pos.push(...p0, ...p1, ...p2, ...p3);
    b.norm.push(...n, ...n, ...n, ...n);
    b.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  addTri(matIdx, p0, p1, p2, n) {
    const b = this.bucket(matIdx);
    const base = b.pos.length / 3;
    b.pos.push(...p0, ...p1, ...p2);
    b.norm.push(...n, ...n, ...n);
    b.idx.push(base, base + 1, base + 2);
  }
  addBoxW(matIdx, x0, y0, z0, x1, y1, z1) {
    if (x1 <= x0 || y1 <= y0 || z1 <= z0) return;
    this.addQuad(matIdx, [x0,y1,z0], [x0,y1,z1], [x1,y1,z1], [x1,y1,z0], [0,1,0]);
    this.addQuad(matIdx, [x0,y0,z1], [x0,y0,z0], [x1,y0,z0], [x1,y0,z1], [0,-1,0]);
    this.addQuad(matIdx, [x0,y0,z1], [x1,y0,z1], [x1,y1,z1], [x0,y1,z1], [0,0,1]);
    this.addQuad(matIdx, [x1,y0,z0], [x0,y0,z0], [x0,y1,z0], [x1,y1,z0], [0,0,-1]);
    this.addQuad(matIdx, [x1,y0,z1], [x1,y0,z0], [x1,y1,z0], [x1,y1,z1], [1,0,0]);
    this.addQuad(matIdx, [x0,y0,z0], [x0,y0,z1], [x0,y1,z1], [x0,y1,z0], [-1,0,0]);
  }
  addBoxPx(matIdx, px0, pz0, px1, pz1, y0, y1) {
    this.addBoxW(matIdx, Math.min(wx(px0), wx(px1)), y0, Math.min(wz(pz0), wz(pz1)), Math.max(wx(px0), wx(px1)), y1, Math.max(wz(pz0), wz(pz1)));
  }
  addSlopedWallXPx(matIdx, px0, px1, pz0, pz1, yBot0, yTop0, yBot1, yTop1) {
    const x0 = wx(px0), x1 = wx(px1), z0 = wz(Math.min(pz0, pz1)), z1 = wz(Math.max(pz0, pz1));
    const dx = x1 - x0, dy = yTop1 - yTop0, len = Math.hypot(dx, dy) || 1;
    const tn = [-dy / len, dx / len, 0];
    this.addQuad(matIdx, [x0, yTop0, z0], [x0, yTop0, z1], [x1, yTop1, z1], [x1, yTop1, z0], tn);
    this.addQuad(matIdx, [x0, yBot0, z1], [x0, yBot0, z0], [x1, yBot1, z0], [x1, yBot1, z1], [0, -1, 0]);
    this.addQuad(matIdx, [x0, yBot0, z1], [x1, yBot1, z1], [x1, yTop1, z1], [x0, yTop0, z1], [0, 0, 1]);
    this.addQuad(matIdx, [x1, yBot1, z0], [x0, yBot0, z0], [x0, yTop0, z0], [x1, yTop1, z0], [0, 0, -1]);
    this.addQuad(matIdx, [x0, yBot0, z0], [x0, yBot0, z1], [x0, yTop0, z1], [x0, yTop0, z0], [-1, 0, 0]);
    this.addQuad(matIdx, [x1, yBot1, z1], [x1, yBot1, z0], [x1, yTop1, z0], [x1, yTop1, z1], [1, 0, 0]);
  }
  // Smooth organic ellipsoid (for bonsai foliage layers, cypresses, topiaries, palms)
  addEllipsoidW(matIdx, cx, cy, cz, rx, ry, rz, segU = 10, segV = 6) {
    const ring = (v) => {
      const phi = (v / segV - 0.5) * Math.PI;
      const cp = Math.cos(phi), sp = Math.sin(phi);
      const pts = [];
      for (let u = 0; u <= segU; u++) {
        const th = (u / segU) * Math.PI * 2;
        const ct = Math.cos(th), st = Math.sin(th);
        const nx = cp * ct, ny = sp, nz = cp * st;
        pts.push({ p: [cx + rx * nx, cy + ry * ny, cz + rz * nz], n: [nx, ny, nz] });
      }
      return pts;
    };
    for (let v = 0; v < segV; v++) {
      const r0 = ring(v), r1 = ring(v + 1);
      for (let u = 0; u < segU; u++) {
        const a = r0[u], b = r0[u + 1], c = r1[u + 1], d = r1[u];
        const nm = [(a.n[0]+b.n[0]+c.n[0]+d.n[0])*0.25, (a.n[1]+b.n[1]+c.n[1]+d.n[1])*0.25, (a.n[2]+b.n[2]+c.n[2]+d.n[2])*0.25];
        const nl = Math.hypot(nm[0], nm[1], nm[2]) || 1;
        const n = [nm[0]/nl, nm[1]/nl, nm[2]/nl];
        if (v === 0) this.addTri(matIdx, a.p, c.p, d.p, n);
        else if (v === segV - 1) this.addTri(matIdx, a.p, b.p, d.p, n);
        else this.addQuad(matIdx, a.p, b.p, c.p, d.p, n);
      }
    }
  }
  addEllipsoidPx(matIdx, cxPx, cy, czPx, rx, ry, rz, segU = 10, segV = 6) {
    this.addEllipsoidW(matIdx, wx(cxPx), cy, wz(czPx), rx, ry, rz, segU, segV);
  }
  addConePx(matIdx, cxPx, czPx, rBotM, rTopM, y0, y1, segs = 10) {
    const cx = wx(cxPx), cz = wz(czPx);
    const h = y1 - y0;
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2, am = 0.5 * (a0 + a1);
      const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      const dr = rBotM - rTopM, nl = Math.hypot(h, dr) || 1;
      const n = [Math.cos(am) * (h / nl), dr / nl, Math.sin(am) * (h / nl)];
      const p0 = [cx + rBotM * c0, y0, cz + rBotM * s0];
      const p1 = [cx + rBotM * c1, y0, cz + rBotM * s1];
      if (rTopM < 0.01) this.addTri(matIdx, p0, p1, [cx, y1, cz], n);
      else {
        const p2 = [cx + rTopM * c1, y1, cz + rTopM * s1], p3 = [cx + rTopM * c0, y1, cz + rTopM * s0];
        this.addQuad(matIdx, p0, p1, p2, p3, n);
        this.addTri(matIdx, [cx, y1, cz], p3, p2, [0, 1, 0]);
      }
      this.addTri(matIdx, [cx, y0, cz], p0, p1, [0, -1, 0]);
    }
  }
  addPolyPx(matIdx, ptsPx, y0, y1) {
    if (!ptsPx || ptsPx.length < 3) return;
    const pts = ptsPx.map(([px, pz]) => [wx(px), wz(pz)]);
    let area2 = 0;
    for (let i = 0; i < pts.length; i++) {
      const [x1, z1] = pts[i], [x2, z2] = pts[(i + 1) % pts.length];
      area2 += (x1 * z2 - x2 * z1);
    }
    const poly = area2 > 0 ? [...pts].reverse() : [...pts];
    for (let i = 0; i < poly.length; i++) {
      const [x1, z1] = poly[i], [x2, z2] = poly[(i + 1) % poly.length];
      const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz) || 1;
      this.addQuad(matIdx, [x1, y0, z1], [x2, y0, z2], [x2, y1, z2], [x1, y1, z1], [-dz / len, 0, dx / len]);
    }
    const idxList = poly.map((_, i) => i);
    const cross2 = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    const ptInTri = (p, a, b, c) => cross2(a, b, p) <= 1e-6 && cross2(b, c, p) <= 1e-6 && cross2(c, a, p) <= 1e-6;
    let guard = 0;
    while (idxList.length > 3 && guard++ < 500) {
      let clipped = false;
      for (let i = 0; i < idxList.length; i++) {
        const i0 = idxList[(i - 1 + idxList.length) % idxList.length], i1 = idxList[i], i2 = idxList[(i + 1) % idxList.length];
        const a = poly[i0], b = poly[i1], c = poly[i2];
        if (cross2(a, b, c) >= -1e-6) continue;
        let hasInside = false;
        for (const j of idxList) { if (j !== i0 && j !== i1 && j !== i2 && ptInTri(poly[j], a, b, c)) { hasInside = true; break; } }
        if (!hasInside) {
          this.addTri(matIdx, [a[0], y1, a[1]], [b[0], y1, b[1]], [c[0], y1, c[1]], [0, 1, 0]);
          this.addTri(matIdx, [a[0], y0, a[1]], [c[0], y0, c[1]], [b[0], y0, b[1]], [0, -1, 0]);
          idxList.splice(i, 1); clipped = true; break;
        }
      }
      if (!clipped) break;
    }
    if (idxList.length === 3) {
      const [a, b, c] = idxList.map(i => poly[i]);
      this.addTri(matIdx, [a[0], y1, a[1]], [b[0], y1, b[1]], [c[0], y1, c[1]], [0, 1, 0]);
      this.addTri(matIdx, [a[0], y0, a[1]], [c[0], y0, c[1]], [b[0], y0, b[1]], [0, -1, 0]);
    }
  }
  addCylinderPx(matIdx, cxPx, czPx, rPx, y0, y1, segs = 24) {
    const pts = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      pts.push([cxPx + rPx * Math.cos(a), czPx + rPx * Math.sin(a)]);
    }
    this.addPolyPx(matIdx, pts, y0, y1);
  }
  // Ring (annulus) on horizontal plane y (for Helipad yellow concentric lines!)
  addRingPx(matIdx, cxPx, czPx, rInPx, rOutPx, y, segs = 36) {
    const cx = wx(cxPx), cz = wz(czPx), ri = rInPx * SCALE, ro = rOutPx * SCALE;
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      this.addQuad(matIdx,
        [cx + ri * c0, y, cz + ri * s0],
        [cx + ri * c1, y, cz + ri * s1],
        [cx + ro * c1, y, cz + ro * s1],
        [cx + ro * c0, y, cz + ro * s0],
        [0, 1, 0]
      );
    }
  }
  addWallWithOpenings(matIdx, glassMatIdx, w, baseY = 0) {
    const isH = Math.abs(w.z1 - w.z2) <= Math.abs(w.x1 - w.x2);
    const thickPx = Math.max(4, w.thick || 6), halfT = thickPx / 2;
    const start = isH ? Math.min(w.x1, w.x2) : Math.min(w.z1, w.z2);
    const end   = isH ? Math.max(w.x1, w.x2) : Math.max(w.z1, w.z2);
    const ops = [...(w.openings || [])].sort((a, b) => a.from - b.from);
    const emitSeg = (mIdx, a, b, y0, y1, tHalf = halfT) => {
      if (b - a < 1 || y1 <= y0) return;
      if (isH) this.addBoxPx(mIdx, a, w.z1 - tHalf, b, w.z1 + tHalf, y0, y1);
      else     this.addBoxPx(mIdx, w.x1 - tHalf, a, w.x1 + tHalf, b, y0, y1);
    };
    let cur = start;
    for (const op of ops) {
      const a = Math.max(start, op.from), b = Math.min(end, op.to);
      if (a > cur) emitSeg(matIdx, cur, a, baseY, baseY + w.h_m);
      const opH = Math.min(w.h_m, op.h_m || 2.6);
      if (op.type === 'closed_glass') {
        emitSeg(11, a, b, baseY, baseY + 0.08, 2.0);
        emitSeg(11, a, b, baseY + opH - 0.08, baseY + opH, 2.0);
      }
      if (opH < w.h_m - 0.05) emitSeg(matIdx, a, b, baseY + opH, baseY + w.h_m);
      cur = Math.max(cur, b);
    }
    if (cur < end) emitSeg(matIdx, cur, end, baseY, baseY + w.h_m);
  }
  addStairsPx(matIdx, rect, y0, y1, ascendDir, steps = 16) {
    const [x0, z0, x1, z1] = rect;
    const n = Math.max(4, steps || 16);
    for (let i = 0; i < n; i++) {
      const t0 = i / n, t1 = (i + 1) / n;
      const sy = y0 + (y1 - y0) * t1;
      const by = Math.min(y0, y1) - 0.25;
      if (ascendDir === '+X') this.addBoxPx(matIdx, x0 + (x1 - x0) * t0, z0, x0 + (x1 - x0) * t1, z1, by, sy);
      else if (ascendDir === '-X') this.addBoxPx(matIdx, x1 - (x1 - x0) * t1, z0, x1 - (x1 - x0) * t0, z1, by, sy);
      else if (ascendDir === '+Z') this.addBoxPx(matIdx, x0, z0 + (z1 - z0) * t0, x1, z0 + (z1 - z0) * t1, by, sy);
      else this.addBoxPx(matIdx, x0, z1 - (z1 - z0) * t1, x1, z1 - (z1 - z0) * t0, by, sy);
    }
  }
  writeGLB(outPath, nodeName = 'cobertura_do_leitao') {
    const binChunks = [];
    let byteOffset = 0;
    const bufferViews = [], accessors = [], primitives = [];
    let totalVerts = 0, totalTris = 0;

    const pushBuf = (typedArr, target) => {
      const buf = Buffer.from(typedArr.buffer, typedArr.byteOffset, typedArr.byteLength);
      const pad = (4 - (buf.length % 4)) % 4;
      const bvIdx = bufferViews.length;
      bufferViews.push({ buffer: 0, byteOffset, byteLength: buf.length, ...(target ? { target } : {}) });
      binChunks.push(buf);
      if (pad) binChunks.push(Buffer.alloc(pad));
      byteOffset += buf.length + pad;
      return bvIdx;
    };

    const sortedMats = [...this.buckets.keys()].sort((a, b) => a - b);
    for (const matIdx of sortedMats) {
      const b = this.buckets.get(matIdx);
      if (!b.idx.length) continue;
      const posArr = new Float32Array(b.pos);
      const normArr = new Float32Array(b.norm);
      const idxArr = new Uint32Array(b.idx);
      let minX = Infinity, minY = Infinity, minZ = Infinity, maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
      for (let i = 0; i < posArr.length; i += 3) {
        if (posArr[i] < minX) minX = posArr[i]; if (posArr[i] > maxX) maxX = posArr[i];
        if (posArr[i+1] < minY) minY = posArr[i+1]; if (posArr[i+1] > maxY) maxY = posArr[i+1];
        if (posArr[i+2] < minZ) minZ = posArr[i+2]; if (posArr[i+2] > maxZ) maxZ = posArr[i+2];
      }
      const bvPos = pushBuf(posArr, 34962);
      const bvNorm = pushBuf(normArr, 34962);
      const bvIdx = pushBuf(idxArr, 34963);
      const accPos = accessors.length;
      accessors.push({ bufferView: bvPos, componentType: 5126, count: posArr.length / 3, type: 'VEC3', min: [minX, minY, minZ], max: [maxX, maxY, maxZ] });
      const accNorm = accessors.length;
      accessors.push({ bufferView: bvNorm, componentType: 5126, count: normArr.length / 3, type: 'VEC3' });
      const accIdx = accessors.length;
      accessors.push({ bufferView: bvIdx, componentType: 5125, count: idxArr.length, type: 'SCALAR' });
      primitives.push({ attributes: { POSITION: accPos, NORMAL: accNorm }, indices: accIdx, material: matIdx });
      totalVerts += posArr.length / 3;
      totalTris += idxArr.length / 3;
    }

    const gltf = {
      asset: { version: '2.0', generator: 'skyline-heliponto-glb-builder' },
      scene: 0,
      scenes: [{ nodes: [0] }],
      nodes: [{ mesh: 0, name: nodeName }],
      meshes: [{ name: nodeName + '_merged', primitives }],
      materials: this.materials.map(m => ({
        name: m.name,
        pbrMetallicRoughness: { baseColorFactor: m.color, roughnessFactor: m.rough, metallicFactor: m.metal },
        ...(m.blend ? { alphaMode: 'BLEND', doubleSided: true } : {}),
      })),
      buffers: [{ byteLength: byteOffset }],
      bufferViews,
      accessors,
    };
    const jsonBuf = Buffer.from(JSON.stringify(gltf));
    const jsonPad = (4 - (jsonBuf.length % 4)) % 4;
    const jsonChunk = Buffer.concat([jsonBuf, Buffer.alloc(jsonPad, 0x20)]);
    const binBuf = Buffer.concat(binChunks);
    const totalLen = 12 + 8 + jsonChunk.length + 8 + binBuf.length;
    const header = Buffer.alloc(12);
    header.writeUInt32LE(0x46546C67, 0);
    header.writeUInt32LE(2, 4);
    header.writeUInt32LE(totalLen, 8);
    const jh = Buffer.alloc(8); jh.writeUInt32LE(jsonChunk.length, 0); jh.writeUInt32LE(0x4E4F534A, 4);
    const bh = Buffer.alloc(8); bh.writeUInt32LE(binBuf.length, 0); bh.writeUInt32LE(0x004E4942, 4);
    fs.writeFileSync(outPath, Buffer.concat([header, jh, jsonChunk, bh, binBuf]));
    return { drawCalls: primitives.length, verts: totalVerts, tris: totalTris, bytes: totalLen };
  }
}
