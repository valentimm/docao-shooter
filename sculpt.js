// ============================================================
//  Docão Shooter 2.0 · ESCULTURA DO CORPO (piloto, só cliente).
//  Objetivo: o Docão parecer um boneco modelado de uma peça só, e não primitivas encostadas.
//   - focinho com "filete" (base que se alarga e afunda na cabeça) em vez de disco colado;
//   - orelhas em concha, com raiz enterrada na cabeça e miolo rosa colado na superfície;
//   - tufinho em gota (sem cone duro), sobrancelhas rentes à cabeça;
//   - gola canelada que esconde a emenda cabeça/camiseta;
//   - manga curta com ombro abaulado e bainha dobrada (sem anel preto solto), braço afinando até o punho;
//   - shorts com fundo arredondado e pernas de verdade (acompanham o passo).
//  Rig, animações, hitbox e jogabilidade não mudam (shared/ e server/ intocados).
//  Liga junto com o 2.0. ?sculpt=0 (ou localStorage docao.sculpt = '0') volta para o corpo 2.0 anterior; ?v2=0 volta tudo.
// ============================================================
import * as THREE from 'three';
import { v2On } from './v2flag.js';

export const SCULPT = { on: true };
try {
  const q = new URLSearchParams(location.search).get('sculpt');
  if (q === '0' || q === 'off') SCULPT.on = false; else if (q === '1') SCULPT.on = true;
  else if (typeof localStorage !== 'undefined' && localStorage.getItem('docao.sculpt') === '0') SCULPT.on = false;
} catch (e) { /* sem location/storage */ }
export const sculptOn = () => SCULPT.on && v2On();

const V2 = THREE.Vector2;
// lathe com perfil [r, y] de baixo para cima
export function sLathe(pts, n = 24, phi0 = 0) { if (pts[0][1] > pts[pts.length - 1][1]) pts = [...pts].reverse(); return new THREE.LatheGeometry(pts.map(([r, y]) => new V2(Math.max(0.001, r), y)), n, phi0, Math.PI * 2); }

// focinho: mesmo volume do disco antigo (r 0.2, prof. 0.22, centrado), mas a base se alarga num filete côncavo
// que afunda na cabeça; a frente tem borda bem arredondada.
export function snoutGeo(n = 44) {
  return sLathe([[0.001, -0.15], [0.3, -0.17], [0.262, -0.135], [0.232, -0.1], [0.214, -0.062], [0.205, -0.025], [0.201, 0.015], [0.197, 0.045],
    [0.19, 0.068], [0.177, 0.088], [0.156, 0.102], [0.12, 0.11], [0.06, 0.113], [0.001, 0.114]], n);
}

// orelha: contorno igual ao antigo, com a raiz estendida para dentro da cabeça
export function earShapes() {
  const s = new THREE.Shape(); s.moveTo(-0.17, -0.1); s.lineTo(-0.17, 0); s.quadraticCurveTo(-0.2, 0.3, 0.03, 0.46); s.quadraticCurveTo(0.2, 0.26, 0.17, 0); s.lineTo(0.17, -0.1); s.quadraticCurveTo(0, -0.14, -0.17, -0.1);
  const ref = new THREE.Shape(); ref.moveTo(-0.17, 0); ref.quadraticCurveTo(-0.2, 0.3, 0.03, 0.46); ref.quadraticCurveTo(0.2, 0.26, 0.17, 0); ref.quadraticCurveTo(0, -0.05, -0.17, 0);
  return { outer: s, inner: ref };
}
// concha: bordas vêm para frente, ponta inclina para trás, espessura afina até a ponta
const earZ = (x, y, z, mid = 0.02) => { const t = Math.max(0, Math.min(1, y / 0.46)); return mid + (z - mid) * (1 - 0.5 * t) + 1.0 * x * x - 0.16 * t * t; };
export function cupEar(geo, front = false) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, front ? earZ(x, y, 0.065) + 0.006 : earZ(x, y, p.getZ(i))); }
  p.needsUpdate = true; geo.computeVertexNormals(); return geo;
}

// tufinho: gota macia (base enterrada), mesma altura do cone antigo (0.16)
export const tuftGeo = (n = 12) => sLathe([[0.001, -0.11], [0.05, -0.085], [0.05, -0.04], [0.038, 0.01], [0.022, 0.05], [0.009, 0.075], [0.001, 0.082]], n);

// manga curta: ombro abaulado (enterra no tronco) → manga → bainha dobrada
export const sleeveGeo = (n = 22) => sLathe([[0.001, 0.085], [0.1, 0.078], [0.152, 0.05], [0.171, 0.0], [0.17, -0.06], [0.164, -0.13], [0.17, -0.16], [0.168, -0.19], [0.152, -0.205], [0.128, -0.2]], n);
// braço: afina do ombro ao punho e entra na mão
export const armGeo = (n = 14) => sLathe([[0.001, 0.06], [0.09, 0.05], [0.126, 0.0], [0.124, -0.15], [0.114, -0.3], [0.106, -0.4], [0.1, -0.47], [0.085, -0.52], [0.001, -0.53]], n);
// gola canelada (anel achatado)
export function collarGeo(r = 0.35, tube = 0.05, n = 40) { const t = new THREE.TorusGeometry(r, tube, 10, n); t.rotateX(Math.PI / 2); t.scale(1, 0.7, 1); return t; }
// shorts: corpo com fundo arredondado; pernas do shorts presas em cada perna (acompanham o passo)
export const shortsGeo = (n = 40) => sLathe([[0.001, 0.25], [0.2, 0.252], [0.37, 0.265], [0.435, 0.29], [0.462, 0.33], [0.47, 0.4], [0.455, 0.5], [0.44, 0.59], [0.3, 0.6], [0.001, 0.6]], n);
export const shortsLegGeo = (n = 20) => sLathe([[0.15, -0.178], [0.172, -0.186], [0.192, -0.176], [0.2, -0.15], [0.198, -0.08], [0.185, 0.0], [0.16, 0.06]], n);
export const darken = (hex, k = 0.82) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); };
// rabinho: tubo contínuo em espiral (nasce dentro do shorts, enrola e termina numa ponta arredondada)
import { mergeGeometries } from './vendor/BufferGeometryUtils.js';
export function tailGeo() {
  const pts = [new THREE.Vector3(-0.17, 0, 0)];
  for (let i = 0; i <= 16; i++) { const t = i / 16, a = Math.PI + t * Math.PI * 2.1, r = 0.085 - 0.03 * t; pts.push(new THREE.Vector3(Math.cos(a) * r + 0.0, Math.sin(a) * r, t * 0.05)); }
  const curve = new THREE.CatmullRomCurve3(pts);
  const tube = new THREE.TubeGeometry(curve, 40, 0.03, 10, false);
  const end = curve.getPoint(1), tip = new THREE.SphereGeometry(0.03, 10, 8); tip.translate(end.x, end.y, end.z);
  const g = mergeGeometries([tube.toNonIndexed(), tip.toNonIndexed()]); g.computeBoundingSphere(); return g;
}
// pescoço/queixo (vai na cabeça, em coordenadas do mundo): sai de dentro da camiseta, faz uma cintura côncava curtinha
// e encosta tangente na parte de baixo da cabeça; a gola cobre a emenda com o tronco
// pescoço: coluna contínua da cabeça até a gola nos lados e atrás; na frente ele recua para dentro
// da cabeça (hr = raio da cabeça) e o fundo do ovo vira um queixinho sobre o pescoço, sem cobrir a boca
// usa a mesma costura/UV da cabeça (phi0 = π; v = altura na cabeça), então pinturas e máscaras de rosto continuam no pescoço
export function neckGeo(n = 40, hr = null, y0 = 1.0, y1 = 2.04) {
  const g = sLathe([[0.3, 0.97], [0.4, 0.99], [0.44, 1.02], [0.462, 1.06], [0.47, 1.1], [0.464, 1.13], [0.43, 1.16], [0.38, 1.18]], n, Math.PI);
  if (hr) {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z); if (r < 1e-4) continue;
      const w = THREE.MathUtils.smoothstep(z / r, 0.05, 0.75);
      const rt = Math.min(r, Math.max(0.3, hr(y) - 0.02)), nr = r + (rt - r) * w;
      p.setXYZ(i, x * nr / r, y, z * nr / r);
    }
    g.computeVertexNormals();
    // perto da cabeça a normal vira a normal da própria cabeça: a emenda some na luz
    const nm = g.attributes.normal, v = new THREE.Vector3(), h = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z); if (r < 1e-4) continue;
      const t = THREE.MathUtils.smoothstep(y, 1.03, 1.12); if (t <= 0) continue;
      const dr = (hr(y + 0.01) - hr(y - 0.01)) / 0.02; h.set(x / r, -dr, z / r).normalize();
      v.fromBufferAttribute(nm, i).lerp(h, t).normalize(); nm.setXYZ(i, v.x, v.y, v.z);
    }
  }
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setY(i, THREE.MathUtils.clamp((p.getY(i) - y0) / (y1 - y0), 0.004, 1));
  return g;
}
// mão-luva de uma peça: pulso que continua o braço, palma cheia e polegar fundido (coordenadas locais do punho antigo)
export function mittenGeo(s, n = 20) {
  // luva de uma peça: o punho nasce dentro do fim do braço e abre devagar numa palma achatada (sem bola)
  const palm = sLathe([[0.001, -0.19], [0.062, -0.182], [0.108, -0.155], [0.137, -0.105], [0.148, -0.045], [0.142, 0.01], [0.124, 0.055], [0.108, 0.09], [0.1, 0.13], [0.097, 0.16]], n);
  palm.scale(0.86, 1, 1.1);
  const th = new THREE.CapsuleGeometry(0.044, 0.06, 4, 10); const o = new THREE.Object3D();
  o.position.set(-s * 0.05, -0.02, 0.118); o.rotation.set(0.5, 0, s * 0.35); o.updateMatrix(); th.applyMatrix4(o.matrix);
  const g = mergeGeometries([palm.toNonIndexed(), th.toNonIndexed()]); g.computeBoundingSphere(); return g;
}
export const emptyGeo = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([], 3)); return g; };
