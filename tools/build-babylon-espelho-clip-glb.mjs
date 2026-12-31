import { fileURLToPath } from 'url';
import fs from 'fs';
function loadGlb(file) {
  const buf = fs.readFileSync(file);
  const jsonLen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
  const binStart = 20 + jsonLen + 8;
  const bin = Buffer.from(buf.subarray(binStart, binStart + buf.readUInt32LE(20 + jsonLen)));
  return { gltf, bin };
}
function compSize(t){return {5126:4,5123:2,5125:4,5121:1,5120:1,5122:2}[t];}
function ncomp(t){return {SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[t];}
function readAccessor(gltf, bin, idx) {
  const acc = gltf.accessors[idx];
  const bv = gltf.bufferViews[acc.bufferView];
  const cs = compSize(acc.componentType);
  const nc = ncomp(acc.type);
  const stride = bv.byteStride || cs * nc;
  const base = (bv.byteOffset || 0) + (acc.byteOffset || 0);
  const out = [];
  for (let i = 0; i < acc.count; i++) {
    const v = [];
    for (let c = 0; c < nc; c++) {
      const off = base + i * stride + c * cs;
      if (acc.componentType === 5126) v.push(bin.readFloatLE(off));
      else if (acc.componentType === 5123) v.push(bin.readUInt16LE(off));
      else if (acc.componentType === 5125) v.push(bin.readUInt32LE(off));
      else if (acc.componentType === 5121) v.push(bin.readUInt8(off));
      else if (acc.componentType === 5122) v.push(bin.readInt16LE(off));
    }
    out.push(v);
  }
  return out;
}
function mul(a,b){const o=new Array(16).fill(0);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o;}
function local(n){
  if(n.matrix) return n.matrix;
  const [tx,ty,tz]=n.translation||[0,0,0];
  const [qx,qy,qz,qw]=n.rotation||[0,0,0,1];
  const [sx,sy,sz]=n.scale||[1,1,1];
  const m=[1-2*(qy*qy+qz*qz),2*(qx*qy+qz*qw),2*(qx*qz-qy*qw),0,2*(qx*qy-qz*qw),1-2*(qx*qx+qz*qz),2*(qy*qz+qx*qw),0,2*(qx*qz+qy*qw),2*(qy*qz-qx*qw),1-2*(qx*qx+qy*qy),0,tx,ty,tz,1];
  for(let r=0;r<3;r++){m[r]*=sx;m[4+r]*=sy;m[8+r]*=sz;}
  return m;
}
function apply(m,p){return [m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12], m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13], m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]];}

function shouldDrop(cx, cy, cz) {
  if (cx >= -0.12) return false;
  if (cy > 8.2) return false; // fundo alto / copa
  return cz < -15.2 || cz > 13.4;
}

function clip(src, dst) {
  const { gltf, bin } = loadGlb(src);
  const parent = new Map();
  (gltf.nodes||[]).forEach((n,i)=> (n.children||[]).forEach(c=>parent.set(c,i)));
  function world(i){
    let m = local(gltf.nodes[i]);
    let p = parent.get(i);
    while (p !== undefined) { m = mul(local(gltf.nodes[p]), m); p = parent.get(p); }
    return m;
  }
  const extra = [];
  let dropped = 0, kept = 0;
  (gltf.nodes||[]).forEach((n, ni) => {
    if (n.mesh === undefined) return;
    const wm = world(ni);
    const mesh = gltf.meshes[n.mesh];
    for (const prim of mesh.primitives) {
      const acc = gltf.accessors[prim.attributes.POSITION];
      const bv = gltf.bufferViews[acc.bufferView];
      const stride = bv.byteStride || 12;
      const base = (bv.byteOffset || 0) + (acc.byteOffset || 0);
      const pos = readAccessor(gltf, bin, prim.attributes.POSITION);
      const wpos = pos.map(p => apply(wm, p));
      for (let i = 0; i + 2 < pos.length; i += 3) {
        const a = wpos[i], b = wpos[i+1], c = wpos[i+2];
        const cx = (a[0]+b[0]+c[0])/3, cy=(a[1]+b[1]+c[1])/3, cz=(a[2]+b[2]+c[2])/3;
        if (!shouldDrop(cx, cy, cz)) { kept++; continue; }
        dropped++;
        // triângulo degenerado: os três vértices no mesmo ponto
        for (let k = 1; k < 3; k++) {
          for (let c0 = 0; c0 < 3; c0++) {
            const src = base + i * stride + c0 * 4;
            const dst = base + (i + k) * stride + c0 * 4;
            bin.writeFloatLE(bin.readFloatLE(src), dst);
          }
        }
      }
    }
  });
  let binOut = Buffer.concat([bin, ...extra]);
  const pad = (4 - (binOut.length % 4)) % 4;
  if (pad) binOut = Buffer.concat([binOut, Buffer.alloc(pad)]);
  gltf.buffers[0].byteLength = binOut.length;
  let json = Buffer.from(JSON.stringify(gltf));
  const jpad = (4 - (json.length % 4)) % 4;
  if (jpad) json = Buffer.concat([json, Buffer.alloc(jpad, 0x20)]);
  const total = 12 + 8 + json.length + 8 + binOut.length;
  const out = Buffer.alloc(total);
  out.writeUInt32LE(0x46546c67, 0);
  out.writeUInt32LE(2, 4);
  out.writeUInt32LE(total, 8);
  out.writeUInt32LE(json.length, 12);
  out.writeUInt32LE(0x4e4f534a, 16);
  json.copy(out, 20);
  const binHead = 20 + json.length;
  out.writeUInt32LE(binOut.length, binHead);
  out.writeUInt32LE(0x004e4942, binHead+4);
  binOut.copy(out, binHead+8);
  fs.writeFileSync(dst, out);
  console.log(dst, 'dropped', dropped, 'kept', kept, 'bytes', out.length);
}
const dir = fileURLToPath(new URL('../assets/maps/babylon/', import.meta.url));
clip(dir + 'babylon-pilares.glb', dir + 'babylon-pilares-espelho.glb');
clip(dir + 'babylon-ruina.glb', dir + 'babylon-ruina-espelho.glb');
