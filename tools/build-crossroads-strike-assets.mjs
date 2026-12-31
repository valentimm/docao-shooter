#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';

const OUT_DIR = process.argv[2] || '/tmp/crossroads-strike/fix_tema/game/assets/maps/crossroads-strike';
fs.mkdirSync(OUT_DIR, { recursive: true });

// Passo 1: restaurar os 37 GLBs com silhuetas 100% originais do pre-tema
execFileSync('node', ['/tmp/crossroads-strike/fix_tema/pre_tema_builder.mjs', OUT_DIR], { stdio: 'inherit' });

// Helper: recolorir um GLB existente preservando 100% da geometria e silhueta!
function recolorGlb(filename, mapColorFn) {
  const fp = path.join(OUT_DIR, filename);
  const buf = fs.readFileSync(fp);
  const jsonLen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.slice(20, 20 + jsonLen).toString('utf8'));
  const binOff = 20 + jsonLen;
  const binLen = buf.readUInt32LE(binOff);
  const binBuf = buf.slice(binOff + 8, binOff + 8 + binLen);
  for (const m of gltf.materials || []) {
    const f = m.pbrMetallicRoughness && m.pbrMetallicRoughness.baseColorFactor;
    if (!f) continue;
    const hex = mapColorFn(m.name || '', f);
    if (hex) {
      const n = parseInt(hex.replace('#', ''), 16);
      f[0] = ((n >> 16) & 255) / 255;
      f[1] = ((n >> 8) & 255) / 255;
      f[2] = (n & 255) / 255;
    }
  }
  let jsonBuf = Buffer.from(JSON.stringify(gltf), 'utf8');
  const jPad = (4 - (jsonBuf.length % 4)) % 4;
  if (jPad) jsonBuf = Buffer.concat([jsonBuf, Buffer.alloc(jPad, 0x20)]);
  const total = 12 + 8 + jsonBuf.length + 8 + binBuf.length;
  const out = Buffer.alloc(total);
  out.writeUInt32LE(0x46546c67, 0);
  out.writeUInt32LE(2, 4);
  out.writeUInt32LE(total, 8);
  out.writeUInt32LE(jsonBuf.length, 12);
  out.writeUInt32LE(0x4e4f534a, 16);
  jsonBuf.copy(out, 20);
  const newBinOff = 20 + jsonBuf.length;
  out.writeUInt32LE(binBuf.length, newBinOff);
  out.writeUInt32LE(0x004e4942, newBinOff + 4);
  binBuf.copy(out, newBinOff + 8);
  fs.writeFileSync(fp, out);
}

// Passo 2 (ITEM 3): Recolorir mantendo 100% da silhueta e proporcoes originais!
recolorGlb('red-gantry.glb', (nm) => nm.includes('snow') ? '#c9daf0' : '#2c3342');
recolorGlb('viaduct-pier.glb', (nm) => nm.includes('snow') ? '#c9daf0' : '#3d4556');
recolorGlb('viaduct-deck.glb', (nm) => nm.includes('snow') ? '#c9daf0' : (nm === 'deck' ? '#2c3342' : '#3b4354'));
recolorGlb('soviet-panel-light.glb', (nm) => nm.includes('snow') ? '#c9daf0' : (nm.includes('base') || nm.includes('post') ? '#353d4c' : '#4a5364'));
recolorGlb('soviet-panel-dark.glb', (nm) => nm.includes('snow') ? '#c9daf0' : '#323948');
recolorGlb('sandbag-stack.glb', (nm) => nm.includes('snow') ? '#c9daf0' : '#4d5360');
recolorGlb('jersey-redwhite.glb', (nm) => nm.includes('snow') ? '#c9daf0' : (nm.includes('red') ? '#2c3854' : '#4a5364'));

// Passo 3: Builder para os GLBs tematicos limpos (veiculos->carrocas, ponte->arcos, containers->baus limpos, torres y>=0!)
class GlbBuilder {
  constructor() { this.parts = new Map(); }
  mat(name, hex) {
    if (!this.parts.has(name)) {
      const n = parseInt(hex.replace('#', ''), 16);
      this.parts.set(name, { color: [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255], pos: [], nor: [] });
    }
    return this.parts.get(name);
  }
  tri(matName, hex, a, b, c) {
    const m = this.mat(matName, hex);
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len; ny /= len; nz /= len;
    m.pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    m.nor.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
  }
  quad(matName, hex, a, b, c, d) { this.tri(matName, hex, a, b, c); this.tri(matName, hex, a, c, d); }
  box(matName, hex, x0, y0, z0, x1, y1, z1, rotY = 0) {
    const cx = (x0 + x1) * 0.5, cz = (z0 + z1) * 0.5;
    const cs = Math.cos(rotY), sn = Math.sin(rotY);
    const pt = (x, y, z) => {
      if (!rotY) return [x, y, z];
      const dx = x - cx, dz = z - cz;
      return [cx + dx * cs - dz * sn, y, cz + dx * sn + dz * cs];
    };
    const p000 = pt(x0, y0, z0), p100 = pt(x1, y0, z0), p110 = pt(x1, y1, z0), p010 = pt(x0, y1, z0);
    const p001 = pt(x0, y0, z1), p101 = pt(x1, y0, z1), p111 = pt(x1, y1, z1), p011 = pt(x0, y1, z1);
    this.quad(matName, hex, p001, p101, p111, p011);
    this.quad(matName, hex, p100, p000, p010, p110);
    this.quad(matName, hex, p101, p100, p110, p111);
    this.quad(matName, hex, p000, p001, p011, p010);
    this.quad(matName, hex, p011, p111, p110, p010);
    this.quad(matName, hex, p000, p100, p101, p001);
  }
  cyl(matName, hex, cx, y0, cz, rBot, rTop, h, seg = 10) {
    const ring = (y, r) => {
      const pts = [];
      for (let i = 0; i < seg; i++) {
        const a = (i / seg) * Math.PI * 2;
        pts.push([cx + Math.cos(a) * r, y, cz + Math.sin(a) * r]);
      }
      return pts;
    };
    const b = ring(y0, rBot), t = ring(y0 + h, rTop);
    for (let i = 0; i < seg; i++) {
      const ni = (i + 1) % seg;
      this.quad(matName, hex, b[ni], b[i], t[i], t[ni]);
      if (rTop > 0.005) this.tri(matName, hex, [cx, y0 + h, cz], t[ni], t[i]);
      if (rBot > 0.005) this.tri(matName, hex, [cx, y0, cz], b[i], b[ni]);
    }
  }
  wheelZ(matRim, hexRim, matWood, hexWood, cx, cy, cz, r, w, seg = 12) {
    const z0 = cz - w * 0.5, z1 = cz + w * 0.5, r0 = [], r1 = [];
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * Math.PI * 2, dx = Math.cos(a) * r, dy = Math.sin(a) * r;
      r0.push([cx + dx, cy + dy, z0]); r1.push([cx + dx, cy + dy, z1]);
    }
    for (let i = 0; i < seg; i++) {
      const ni = (i + 1) % seg;
      this.quad(matRim, hexRim, r0[ni], r0[i], r1[i], r1[ni]);
      this.tri(matWood, hexWood, [cx, cy, z0], r0[i], r0[ni]);
      this.tri(matWood, hexWood, [cx, cy, z1], r1[ni], r1[i]);
    }
  }
  wheelX(matRim, hexRim, matWood, hexWood, cx, cy, cz, r, w, seg = 12) {
    const x0 = cx - w * 0.5, x1 = cx + w * 0.5, r0 = [], r1 = [];
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * Math.PI * 2, dy = Math.cos(a) * r, dz = Math.sin(a) * r;
      r0.push([x0, cy + dy, cz + dz]); r1.push([x1, cy + dy, cz + dz]);
    }
    for (let i = 0; i < seg; i++) {
      const ni = (i + 1) % seg;
      this.quad(matRim, hexRim, r0[i], r0[ni], r1[ni], r1[i]);
      this.tri(matWood, hexWood, [x0, cy, cz], r0[ni], r0[i]);
      this.tri(matWood, hexWood, [x1, cy, cz], r1[i], r1[ni]);
    }
  }
  save(filename) {
    const entries = [...this.parts.entries()].filter(([, m]) => m.pos.length > 0);
    const buffers = [], bufferViews = [], accessors = [], materials = [], primitives = [];
    let byteOffset = 0;
    const pushArr = (arr, target) => {
      const f32 = new Float32Array(arr);
      const buf = Buffer.from(f32.buffer, f32.byteOffset, f32.byteLength);
      const pad = (4 - (buf.length % 4)) % 4;
      const padded = pad ? Buffer.concat([buf, Buffer.alloc(pad)]) : buf;
      const bvIdx = bufferViews.length;
      bufferViews.push({ buffer: 0, byteOffset, byteLength: buf.length, target });
      byteOffset += padded.length; buffers.push(padded);
      return { bvIdx, count: arr.length / 3 };
    };
    for (let i = 0; i < entries.length; i++) {
      const [name, m] = entries[i];
      const p = pushArr(m.pos, 34962), n = pushArr(m.nor, 34962);
      let min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
      for (let k = 0; k < m.pos.length; k += 3) for (let d = 0; d < 3; d++) {
        if (m.pos[k + d] < min[d]) min[d] = m.pos[k + d];
        if (m.pos[k + d] > max[d]) max[d] = m.pos[k + d];
      }
      const pAcc = accessors.length;
      accessors.push({ bufferView: p.bvIdx, componentType: 5126, count: p.count, type: 'VEC3', min, max });
      const nAcc = accessors.length;
      accessors.push({ bufferView: n.bvIdx, componentType: 5126, count: n.count, type: 'VEC3' });
      materials.push({ name, pbrMetallicRoughness: { baseColorFactor: [...m.color, 1], metallicFactor: 0.05, roughnessFactor: 0.85 } });
      primitives.push({ attributes: { POSITION: pAcc, NORMAL: nAcc }, material: i });
    }
    const binBuf = Buffer.concat(buffers);
    const gltf = { asset: { version: '2.0', generator: 'docao-magic-fix' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0 }], meshes: [{ primitives }], materials, accessors, bufferViews, buffers: [{ byteLength: binBuf.length }] };
    let jsonBuf = Buffer.from(JSON.stringify(gltf), 'utf8');
    const jPad = (4 - (jsonBuf.length % 4)) % 4;
    if (jPad) jsonBuf = Buffer.concat([jsonBuf, Buffer.alloc(jPad, 0x20)]);
    const total = 12 + 8 + jsonBuf.length + 8 + binBuf.length;
    const out = Buffer.alloc(total);
    out.writeUInt32LE(0x46546c67, 0); out.writeUInt32LE(2, 4); out.writeUInt32LE(total, 8);
    out.writeUInt32LE(jsonBuf.length, 12); out.writeUInt32LE(0x4e4f534a, 16); jsonBuf.copy(out, 20);
    const binOff = 20 + jsonBuf.length;
    out.writeUInt32LE(binBuf.length, binOff); out.writeUInt32LE(0x004e4942, binOff + 4); binBuf.copy(out, binOff + 8);
    fs.writeFileSync(path.join(OUT_DIR, filename), out);
  }
}

const PAL = {
  stone: '#4e5768', stoneDark: '#353c4b', stoneLight: '#656f80',
  slate: '#262f44', slateLight: '#364360', snow: '#c9daf0', snowBright: '#dde9f8',
  wood: '#5c3c24', woodDark: '#3b2516', woodLight: '#785032',
  iron: '#22262e', gold: '#d8a642', glow: '#ffe470',
  purple: '#b84dff', green: '#38f288',
  bookRed: '#6e242c', bookBlue: '#22385c', bookGreen: '#224a38', bookBrown: '#5a3a22',
  bannerBlue: '#1f2d4a',
};

function addChest(g, x0, y0, z0, x1, y1, z1, withSnow = true) {
  const midY = y0 + (y1 - y0) * 0.68;
  g.box('wood', PAL.wood, x0, y0, z0, x1, midY, z1);
  g.box('lid', PAL.woodDark, x0 - 0.02, midY, z0 - 0.02, x1 + 0.02, y1 - 0.08, z1 + 0.02);
  g.box('lidTop', PAL.wood, x0 + 0.05, y1 - 0.08, z0 + 0.05, x1 - 0.05, y1, z1 - 0.05);
  const dx = x1 - x0;
  for (const fx of [x0 + 0.12, x0 + dx * 0.35, x0 + dx * 0.65, x1 - 0.12]) {
    g.box('iron', PAL.iron, fx - 0.05, y0, z0 - 0.03, fx + 0.05, y1 + 0.01, z1 + 0.03);
  }
  const cx = (x0 + x1) * 0.5;
  g.box('gold', PAL.gold, cx - 0.12, midY - 0.14, z1 - 0.01, cx + 0.12, midY + 0.12, z1 + 0.06);
  g.box('gold', PAL.gold, cx - 0.12, midY - 0.14, z0 - 0.06, cx + 0.12, midY + 0.12, z0 + 0.01);
  if (withSnow) g.box('snow', PAL.snow, x0 + 0.08, y1, z0 + 0.08, x1 - 0.08, y1 + 0.09, z1 - 0.08);
}

// ITEM 5: shipping-container & container-corrugated — silhueta retangular LIMPA 6.2 x 2.65 x 2.5m (bau unico limpo, sem livros brotando!)
for (const fname of ['shipping-container.glb', 'container-corrugated.glb']) {
  const g = new GlbBuilder();
  addChest(g, -3.10, 0, -1.25, 3.10, 2.60, 1.25, true);
  g.save(fname);
}

// Caixotes e prateleiras
{ const g = new GlbBuilder(); addChest(g, -0.65, 0, -0.50, 0.65, 0.92, 0.50, true); g.save('crate-wood.glb'); }
{ const g = new GlbBuilder(); addChest(g, -0.55, 0, -0.38, 0.55, 0.72, 0.38, false); g.save('ammo-rack.glb'); }

// Veiculos -> carrocas de madeira nevadas (mesmas dimensoes!)
{
  const g = new GlbBuilder();
  g.box('chassis', PAL.woodDark, -1.15, 0.62, -3.20, 1.15, 0.92, 3.15);
  for (const wz of [-2.05, 1.85]) for (const wx of [-1.26, 1.26]) g.wheelX('rim', PAL.iron, 'wheel', PAL.wood, wx, 0.68, wz, 0.68, 0.20, 14);
  g.box('sideL', PAL.wood, -1.22, 0.92, -3.10, -1.06, 1.68, 2.85);
  g.box('sideR', PAL.wood, 1.06, 0.92, -3.10, 1.22, 1.68, 2.85);
  g.box('back', PAL.wood, -1.20, 0.92, -3.22, 1.20, 1.68, -3.06);
  g.box('front', PAL.woodDark, -1.18, 0.92, 2.75, 1.18, 1.55, 2.95);
  g.box('tarp1', PAL.bannerBlue, -1.18, 1.68, -2.95, 1.18, 2.08, 2.35);
  g.box('tarp2', PAL.slateLight, -0.92, 2.08, -2.85, 0.92, 2.34, 2.25);
  g.box('snowTop', PAL.snowBright, -0.96, 2.32, -2.80, 0.96, 2.46, 2.20);
  for (const az of [-2.80, -1.20, 0.40, 2.00]) g.box('hoop', PAL.iron, -1.22, 1.65, az - 0.05, 1.22, 2.38, az + 0.05);
  g.box('lanternGlow', PAL.glow, -0.10, 1.60, 2.98, 0.10, 1.86, 3.15);
  g.save('btr-north.glb');
}
{
  const g = new GlbBuilder();
  g.box('chassis', PAL.woodDark, -3.0, 0.55, -1.05, 3.0, 0.88, 1.05);
  for (const wx of [-1.95, 1.85]) for (const wz of [-1.14, 1.14]) g.wheelZ('rim', PAL.iron, 'wheel', PAL.wood, wx, 0.62, wz, 0.62, 0.18, 12);
  g.box('body', PAL.wood, -2.95, 0.88, -1.12, 2.85, 1.58, 1.12);
  g.box('tarp1', PAL.bannerBlue, -2.85, 1.58, -1.10, 2.20, 2.15, 1.10);
  g.box('tarp2', PAL.slateLight, -2.75, 2.15, -0.85, 2.10, 2.42, 0.85);
  g.box('snow', PAL.snowBright, -2.70, 2.42, -0.80, 2.05, 2.54, 0.80);
  g.save('tarp-truck.glb');
}
{
  const g = new GlbBuilder();
  g.box('chassis', PAL.woodDark, -3.0, 0.52, -1.05, 2.8, 0.88, 1.05);
  for (const wx of [-1.90, 1.75]) for (const wz of [-1.15, 1.15]) g.wheelZ('rim', PAL.iron, 'wheel', PAL.wood, wx, 0.60, wz, 0.60, 0.18, 12);
  g.box('bed', PAL.wood, -2.95, 0.88, -1.12, 0.85, 1.55, 1.12);
  addChest(g, -2.65, 1.55, -0.82, -0.85, 2.35, 0.82, false);
  g.cyl('brazier', PAL.iron, 1.85, 0.88, 0, 0.55, 0.72, 0.75, 10);
  g.cyl('flame1', '#ff8c24', 1.85, 1.58, 0, 0.56, 0.06, 0.95, 8);
  g.cyl('flame2', PAL.glow, 1.65, 1.55, 0.20, 0.34, 0.04, 0.68, 7);
  g.save('burned-truck.glb');
}
{
  // east-truck.glb: silhueta limpa de carroca-plataforma caminhavel (y=1.18m)
  const g = new GlbBuilder();
  g.box('chassis', PAL.woodDark, -3.1, 0.42, -0.95, 3.1, 0.92, 0.95);
  for (const wx of [-2.15, -0.85, 2.05]) for (const wz of [-1.06, 1.06]) g.wheelZ('rim', PAL.iron, 'wheel', PAL.wood, wx, 0.54, wz, 0.54, 0.20, 12);
  g.box('frontBox', PAL.wood, 0.45, 0.92, -1.06, 3.05, 1.72, 1.06);
  g.box('frontTop', PAL.bannerBlue, 0.50, 1.72, -1.02, 1.75, 2.46, 1.02);
  g.box('snowCab', PAL.snow, 0.54, 2.46, -0.96, 1.70, 2.58, 0.96);
  g.box('snowHood', PAL.snow, 1.78, 1.72, -0.96, 3.00, 1.82, 0.96);
  g.box('bed', PAL.wood, -3.25, 0.92, -1.18, 0.40, 1.18, 1.18);
  g.box('bedSnow', PAL.snow, -3.18, 1.18, -1.10, 0.32, 1.24, 1.10);
  addChest(g, -1.25, 1.20, -0.95, 0.20, 2.25, 0.95, true);
  g.save('east-truck.glb');
}

// Ponte de pedra com arcos (skybridge-metal.glb)
{
  const g = new GlbBuilder();
  const L = 9.0, W = 2.55;
  g.box('deck', PAL.stoneDark, -L / 2, -0.22, -W / 2, L / 2, 0.16, W / 2);
  g.box('deckTrim', PAL.stoneLight, -L / 2, -0.34, -W / 2 - 0.08, L / 2, -0.18, W / 2 + 0.08);
  for (const cx of [-2.8, 0.0, 2.8]) for (const sz of [-W / 2 + 0.14, W / 2 - 0.14]) {
    g.box('corbelL', PAL.stoneDark, cx - 1.38, -1.05, sz - 0.16, cx - 0.96, -0.26, sz + 0.16);
    g.box('corbelR', PAL.stoneDark, cx + 0.96, -1.05, sz - 0.16, cx + 1.38, -0.26, sz + 0.16);
    g.box('archL', PAL.stone, cx - 1.05, -0.78, sz - 0.15, cx - 0.52, -0.26, sz + 0.15);
    g.box('archR', PAL.stone, cx + 0.52, -0.78, sz - 0.15, cx + 1.05, -0.26, sz + 0.15);
    g.box('archTop', PAL.stoneLight, cx - 0.60, -0.50, sz - 0.16, cx + 0.60, -0.26, sz + 0.16);
  }
  for (const sz of [-W / 2 + 0.12, W / 2 - 0.12]) {
    g.box('parapet', PAL.stone, -L / 2, 0.16, sz - 0.13, L / 2, 0.92, sz + 0.13);
    for (let x = -L / 2 + 0.45; x <= L / 2 - 0.45; x += 1.35) {
      g.box('merlon', PAL.stoneLight, x - 0.34, 0.92, sz - 0.15, x + 0.34, 1.24, sz + 0.15);
      g.box('snow', PAL.snow, x - 0.32, 1.24, sz - 0.13, x + 0.32, 1.30, sz + 0.13);
    }
  }
  for (const lx of [-2.7, 2.7]) for (const lz of [-W / 2 + 0.12, W / 2 - 0.12]) {
    g.box('lPost', PAL.iron, lx - 0.06, 1.22, lz - 0.06, lx + 0.06, 1.72, lz + 0.06);
    g.box('lGlow', PAL.glow, lx - 0.16, 1.72, lz - 0.16, lx + 0.16, 2.16, lz + 0.16);
    g.box('lCap', PAL.iron, lx - 0.20, 2.16, lz - 0.20, lx + 0.20, 2.28, lz + 0.20);
  }
  g.save('skybridge-metal.glb');
}

// Barris escalaveis SW (mesmas alturas exatas!), estantes, portas, toldo
{
  const g = new GlbBuilder();
  g.box('pallet', PAL.woodDark, -1.25, 0.0, -1.1, 1.25, 0.18, 1.1);
  for (const bx of [-0.78, 0.0, 0.78]) for (const bz of [-0.52, 0.52]) {
    g.cyl('bar1', PAL.wood, bx, 0.18, bz, 0.36, 0.36, 1.27, 10);
    g.cyl('rim', PAL.iron, bx, 0.52, bz, 0.38, 0.38, 0.05, 10);
    g.cyl('rim', PAL.iron, bx, 1.05, bz, 0.38, 0.38, 0.05, 10);
  }
  g.box('pallet2', PAL.woodDark, -1.15, 1.45, -1.15, 1.15, 1.60, 0.25);
  for (const bx of [-0.68, 0.05, 0.78]) {
    g.cyl('bar2', PAL.woodLight, bx, 1.60, -0.52, 0.35, 0.35, 1.15, 10);
    g.cyl('rim', PAL.iron, bx, 1.92, -0.52, 0.37, 0.37, 0.05, 10);
  }
  addChest(g, -1.18, 2.75, -1.18, 0.15, 4.05, -0.15, true);
  g.save('sw-barrels-climb.glb');
}
{
  const g = new GlbBuilder();
  g.cyl('b1', PAL.wood, 0, 0, 0, 0.46, 0.48, 0.85, 10);
  g.cyl('r1', PAL.iron, 0, 0.20, 0, 0.49, 0.49, 0.06, 10);
  g.cyl('b2', PAL.woodDark, 0.05, 0.85, -0.03, 0.40, 0.40, 0.52, 10);
  g.cyl('snow', PAL.snow, 0.05, 1.37, -0.03, 0.38, 0.34, 0.08, 10);
  g.save('tire-stack.glb');
}
{
  const g = new GlbBuilder();
  g.box('frame', PAL.woodDark, -1.1, 0, -0.35, 1.1, 2.1, 0.35);
  for (let sy = 0.25; sy <= 1.75; sy += 0.50) {
    g.box('shelf', PAL.wood, -1.05, sy - 0.04, -0.38, 1.05, sy, 0.38);
    const cols = [PAL.bookRed, PAL.bookBlue, PAL.bookGreen, PAL.gold];
    for (let k = 0; k < 8; k++) g.box('bk' + (k % 4), cols[k % 4], -0.95 + k * 0.24, sy, -0.30, -0.76 + k * 0.24, sy + 0.36, 0.32);
  }
  g.save('shell-rack.glb');
}
{
  const g = new GlbBuilder();
  g.box('frame', PAL.woodDark, -1.8, 0, -0.45, 1.8, 2.15, 0.45);
  for (let sy = 0.30; sy <= 1.75; sy += 0.48) {
    g.box('shelf', PAL.wood, -1.72, sy - 0.04, -0.48, 1.72, sy, 0.48);
    const cols = [PAL.bookBlue, PAL.bookRed, PAL.bookGreen, PAL.bookBrown];
    for (let k = 0; k < 12; k++) g.box('bk' + (k % 4), cols[k % 4], -1.62 + k * 0.27, sy, -0.38, -1.40 + k * 0.27, sy + 0.35, 0.40);
  }
  g.save('locker-bank.glb');
}
{
  const g = new GlbBuilder();
  g.box('door', PAL.woodDark, -0.58, 0, -0.07, 0.58, 2.25, 0.07);
  g.box('iron', PAL.iron, -0.60, 0.35, -0.09, 0.60, 0.47, 0.09);
  g.box('iron', PAL.iron, -0.60, 1.72, -0.09, 0.60, 1.84, 0.09);
  g.box('ring', PAL.gold, 0.25, 1.05, -0.11, 0.42, 1.22, 0.11);
  g.save('vault-door.glb');
}
{
  const g = new GlbBuilder();
  for (const sx of [-2.4, 2.4]) for (const sz of [-1.8, 1.8]) g.cyl('pole', PAL.woodDark, sx, 0, sz, 0.08, 0.07, 2.9, 6);
  g.box('cloth', PAL.bannerBlue, -2.55, 2.82, -1.95, 2.55, 2.94, 1.95);
  g.box('trim', PAL.gold, -2.58, 2.74, -1.98, 2.58, 2.84, 1.98);
  g.box('snow', PAL.snow, -2.35, 2.94, -1.75, 2.35, 3.04, 1.75);
  g.save('camo-net.glb');
}

// ============================================================
// GLBs MAGICOS DECORATIVOS (ITENS 1 e 6: ZERO GEOMETRIA ABAIXO DE y=0!)
// ============================================================

// magic-tower.glb: comeca EXATAMENTE em y = 0.0, raio esguio R = 1.55m!
{
  const g = new GlbBuilder();
  const R = 1.55, H = 4.5;
  g.cyl('shaft', PAL.stone, 0, 0.0, 0, R, R * 0.96, H, 12);
  g.cyl('collar', PAL.stoneDark, 0, H - 0.40, 0, R * 0.98, R * 1.15, 0.50, 12);
  g.cyl('crown', PAL.stoneLight, 0, H + 0.10, 0, R * 1.15, R * 1.15, 0.40, 12);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const mx = Math.cos(a) * (R * 1.04), mz = Math.sin(a) * (R * 1.04);
    g.box('merlon', PAL.stoneLight, mx - 0.28, H + 0.50, mz - 0.28, mx + 0.28, H + 0.98, mz + 0.28, -a);
    g.box('mSnow', PAL.snow, mx - 0.26, H + 0.98, mz - 0.26, mx + 0.26, H + 1.06, mz + 0.26, -a);
  }
  g.cyl('spire', PAL.slate, 0, H + 0.50, 0, R * 0.94, 0.05, 4.6, 12);
  g.cyl('spireSnow', PAL.snowBright, 0, H + 2.95, 0, R * 0.46, 0.04, 2.20, 12);
  g.cyl('finial', PAL.gold, 0, H + 5.10, 0, 0.07, 0.02, 0.75, 6);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const wx = Math.cos(a) * (R + 0.02), wz = Math.sin(a) * (R + 0.02);
    g.box('winGlow', PAL.glow, wx - 0.24, 1.5, wz - 0.24, wx + 0.24, 3.0, wz + 0.24, -a);
  }
  g.save('magic-tower.glb');
}

// magic-clocktower.glb: comeca EXATAMENTE em y = 0.0 (ZERO invasao do 2o andar!)
{
  const g = new GlbBuilder();
  const W = 1.90, H = 6.2;
  g.box('shaft', PAL.stone, -W, 0.0, -W, W, H, W);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    g.box('corner', PAL.stoneDark, sx * W - 0.30, 0.0, sz * W - 0.30, sx * W + 0.30, H + 0.5, sz * W + 0.30);
    g.cyl('miniSpire', PAL.slate, sx * (W + 0.04), H + 0.5, sz * (W + 0.04), 0.44, 0.04, 2.0, 8);
    g.cyl('miniSnow', PAL.snow, sx * (W + 0.04), H + 1.6, sz * (W + 0.04), 0.22, 0.03, 0.95, 8);
  }
  g.box('cornice', PAL.stoneLight, -W - 0.18, H - 0.30, -W - 0.18, W + 0.18, H + 0.18, W + 0.18);
  const cy = H - 1.95, cr = 1.05;
  const addClockFace = (axis, sign) => {
    const seg = 12;
    for (let i = 0; i < seg; i++) {
      const a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2;
      const p = (r, a, off) => axis === 'z'
        ? [Math.cos(a) * r, cy + Math.sin(a) * r, sign * (W + off)]
        : [sign * (W + off), cy + Math.sin(a) * r, Math.cos(a) * r];
      const cRim = axis === 'z' ? [0, cy, sign * (W + 0.05)] : [sign * (W + 0.05), cy, 0];
      const cDial = axis === 'z' ? [0, cy, sign * (W + 0.10)] : [sign * (W + 0.10), cy, 0];
      if ((axis === 'z' && sign > 0) || (axis === 'x' && sign < 0)) {
        g.tri('clockRim', PAL.iron, cRim, p(cr + 0.14, a0, 0.05), p(cr + 0.14, a1, 0.05));
        g.tri('clockDial', PAL.glow, cDial, p(cr, a0, 0.10), p(cr, a1, 0.10));
      } else {
        g.tri('clockRim', PAL.iron, cRim, p(cr + 0.14, a1, 0.05), p(cr + 0.14, a0, 0.05));
        g.tri('clockDial', PAL.glow, cDial, p(cr, a1, 0.10), p(cr, a0, 0.10));
      }
    }
    if (axis === 'z') {
      g.box('hand', PAL.iron, -0.06, cy - 0.06, sign * (W + 0.12) - 0.03, 0.06, cy + 0.74, sign * (W + 0.12) + 0.03);
      g.box('hand', PAL.iron, -0.06, cy - 0.06, sign * (W + 0.12) - 0.03, 0.54, cy + 0.06, sign * (W + 0.12) + 0.03);
    } else {
      g.box('hand', PAL.iron, sign * (W + 0.12) - 0.03, cy - 0.06, -0.06, sign * (W + 0.12) + 0.03, cy + 0.74, 0.06);
      g.box('hand', PAL.iron, sign * (W + 0.12) - 0.03, cy - 0.06, -0.06, sign * (W + 0.12) + 0.03, cy + 0.06, 0.54);
    }
  };
  addClockFace('z', 1); addClockFace('z', -1); addClockFace('x', 1); addClockFace('x', -1);
  g.cyl('spire', PAL.slate, 0, H + 0.18, 0, W * 1.15, 0.05, 5.4, 8);
  g.cyl('spireSnow', PAL.snowBright, 0, H + 3.05, 0, W * 0.55, 0.04, 2.58, 8);
  g.cyl('finial', PAL.gold, 0, H + 5.55, 0, 0.08, 0.02, 0.9, 6);
  g.save('magic-clocktower.glb');
}

// Caldeiroes (3 discretos na borda externa do lago)
for (const [fname, liqCol] of [['magic-cauldron-purple.glb', PAL.purple], ['magic-cauldron-green.glb', PAL.green]]) {
  const g = new GlbBuilder();
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; g.cyl('leg', PAL.iron, Math.cos(a) * 0.44, 0, Math.sin(a) * 0.44, 0.11, 0.08, 0.24, 6); }
  g.cyl('belly1', '#1c1f26', 0, 0.18, 0, 0.52, 0.78, 0.36, 12);
  g.cyl('belly2', '#222630', 0, 0.54, 0, 0.78, 0.66, 0.36, 12);
  g.cyl('rim', '#2d323e', 0, 0.90, 0, 0.74, 0.76, 0.14, 12);
  g.cyl('liquid', liqCol, 0, 0.96, 0, 0.62, 0.62, 0.06, 12);
  g.save(fname);
}

// Janela arqueada fina (magic-window.glb) — apenas aplicada em parede cega auditada!
{
  const g = new GlbBuilder();
  g.box('frame', PAL.stoneDark, -0.56, 0, -0.05, 0.56, 1.36, 0.05);
  g.tri('frameArch', PAL.stoneDark, [-0.56, 1.36, 0.05], [0.56, 1.36, 0.05], [0, 1.84, 0.05]);
  g.tri('frameArch', PAL.stoneDark, [0.56, 1.36, -0.05], [-0.56, 1.36, -0.05], [0, 1.84, -0.05]);
  g.box('glow', PAL.glow, -0.44, 0.10, -0.07, 0.44, 1.30, 0.07);
  g.tri('glowArch', PAL.glow, [-0.44, 1.30, 0.07], [0.44, 1.30, 0.07], [0, 1.72, 0.07]);
  g.tri('glowArch', PAL.glow, [0.44, 1.30, -0.07], [-0.44, 1.30, -0.07], [0, 1.72, -0.07]);
  g.box('mullion', PAL.iron, -0.04, 0.10, -0.09, 0.04, 1.68, 0.09);
  g.box('mullion', PAL.iron, -0.46, 0.78, -0.09, 0.46, 0.86, 0.09);
  g.box('sill', PAL.stoneLight, -0.62, -0.08, -0.12, 0.62, 0.05, 0.12);
  g.save('magic-window.glb');
}

// Ameias de telhado (magic-battlements.glb) — comeca em y = 0.0!
{
  const g = new GlbBuilder();
  g.box('base', PAL.stoneDark, -2.5, 0.0, -0.20, 2.5, 0.36, 0.20);
  for (let x = -2.0; x <= 2.01; x += 1.0) {
    g.box('merlon', PAL.stoneLight, x - 0.32, 0.36, -0.22, x + 0.32, 0.90, 0.22);
    g.box('snow', PAL.snow, x - 0.30, 0.90, -0.20, x + 0.30, 0.98, 0.20);
  }
  g.save('magic-battlements.glb');
}

console.log('Fixed GLBs generated in', OUT_DIR);
