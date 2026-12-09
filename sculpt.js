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
export function sLathe(pts, n = 24) { if (pts[0][1] > pts[pts.length - 1][1]) pts = [...pts].reverse(); return new THREE.LatheGeometry(pts.map(([r, y]) => new V2(Math.max(0.001, r), y)), n); }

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
export const earZf = earZ;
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
