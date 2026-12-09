// ============================================================
//  Docão Shooter 2.0 · CARA ESCULPIDA (teste, só cliente).
//  Objetivo: rosto e orelhas parecerem modelados na própria cabeça, e não peças/decalques colados.
//   - cabeça com bochechas cheias, ponte do focinho e boca levemente afundada (a textura/pinturas não mudam);
//   - pálpebra de cima e borda do olho na mesma pele da cabeça (usa a textura da cabeça → máscaras continuam);
//   - brilho do olho num corte só, pupila com cílio, sobrancelha afinando nas pontas;
//   - focinho com narinas cavadas de verdade (covinhas na malha) em vez de discos chapados;
//   - orelha mais grossa com borda arredondada e miolo rosa afundado numa concha;
//   - tufinho em mechas curvas.
//  Rig, animações, hitbox e jogabilidade não mudam (shared/ e server/ intocados).
//  Liga junto com o corpo esculpido. ?cara=0 (ou localStorage docao.cara = '0') volta para a cara do piloto no ar.
// ============================================================
import * as THREE from 'three';
import { sculptOn, sLathe } from './sculpt.js';
import { mergeGeometries, mergeVertices } from './vendor/BufferGeometryUtils.js';

export const CARA = { on: true };
try {
  const q = new URLSearchParams(location.search).get('cara');
  if (q === '0' || q === 'off') CARA.on = false; else if (q === '1') CARA.on = true;
  else if (typeof localStorage !== 'undefined' && localStorage.getItem('docao.cara') === '0') CARA.on = false;
} catch (e) { /* sem location/storage */ }
export const caraOn = () => CARA.on && sculptOn();

const TAU = Math.PI * 2, V2 = THREE.Vector2;
const g2 = (d, s) => Math.exp(-(d * d) / (2 * s * s));
const sm = THREE.MathUtils.smoothstep;
const wrap = (a) => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };

// relevo da cabeça (deslocamento radial) em função de θ (0 = frente) e da altura y
export function caraBump(th, y) {
  th = wrap(th);
  let d = 0;
  for (const s of [-1, 1]) d += 0.024 * g2(th - s * 0.78, 0.26) * g2(y - 1.43, 0.12); // bochechas cheias
  d += 0.016 * g2(th, 0.3) * g2(y - 1.5, 0.1); // ponte/base do focinho
  for (const s of [-1, 1]) d += 0.012 * g2(th - s * 0.36, 0.17) * g2(y - 1.9, 0.05); // arco da sobrancelha
  // boca: cavidade rasa na forma do sorriso (entre a curva de cima ~1.29 e a de baixo ~1.12)
  const u = Math.abs(th) / 0.5; if (u < 1.15) {
    const top = 1.37 - 0.085 * (1 - u * u) * 1.0 - 0.0, bot = 1.37 - 0.255 * (1 - u * u);
    const inY = sm(y, bot - 0.02, bot + 0.03) * (1 - sm(y, top - 0.03, top + 0.015));
    d -= 0.016 * inY * (1 - sm(u, 0.85, 1.1));
  }
  return d;
}

// cabeça: mesmo lathe (mesmas UVs), com mais anéis e o relevo acima; normais refeitas sem costura atrás
export function headGeoCara(headR, HEAD, N = 52, R = 68) {
  const pts = []; for (let i = 0; i <= N; i++) { const y = HEAD.y0 + (HEAD.y1 - HEAD.y0) * i / N; pts.push(new V2(headR(y), y)); }
  const g = new THREE.LatheGeometry(pts, R, Math.PI, TAU);
  const p = g.attributes.position;
  for (let k = 0; k < p.count; k++) {
    const x = p.getX(k), y = p.getY(k), z = p.getZ(k), r = Math.hypot(x, z); if (r < 0.01) continue;
    const nr = r + caraBump(Math.atan2(x, z), y); p.setXYZ(k, x * nr / r, y, z * nr / r);
  }
  g.computeVertexNormals();
  const n = g.attributes.normal, L = N + 1, v = new THREE.Vector3(), w = new THREE.Vector3();
  for (let j = 0; j < L; j++) { const a = j, b = R * L + j; v.fromBufferAttribute(n, a); w.fromBufferAttribute(n, b); v.add(w).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
  return g;
}

// projeta a UV da cabeça em peças de "pele" do rosto (pálpebras), para pegarem a mesma pintura/máscara
export function headUV(geo, matrix, HEAD) {
  const p = geo.attributes.position, uv = new Float32Array(p.count * 2), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).applyMatrix4(matrix);
    let u = (Math.atan2(v.x, v.z) - Math.PI) / TAU; u -= Math.floor(u);
    uv[i * 2] = u; uv[i * 2 + 1] = THREE.MathUtils.clamp((v.y - HEAD.y0) / (HEAD.y1 - HEAD.y0), 0, 1);
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return geo;
}

// pálpebra de cima: casca um pouco maior que o branco do olho, cobrindo o topo, com a borda inclinada
// (s = lado). Junta um anel fino de pele em volta do olho para ele "afundar" na cabeça.
export const LID = { rz: -0.05, a: Math.PI * 0.42, tilt: -0.29, R: 0.146, sx: 0.99, sy: 1.2, sz: 0.6 };
export function lidGeo(s, n = 24) {
  const lid = new THREE.SphereGeometry(LID.R, n, 8, 0, TAU, 0, LID.a);
  lid.rotateX(LID.tilt); lid.rotateZ(s * LID.rz); lid.scale(LID.sx, LID.sy, LID.sz);
  // anel de pele onde o branco do olho encontra a cabeça (o olho parece encaixado, não colado)
  const rim = new THREE.TorusGeometry(0.128, 0.02, 6, n); rim.scale(0.93, 1.16, 0.6); rim.translate(0, -0.004, 0.006);
  const g = mergeGeometries([lid.toNonIndexed(), rim.toNonIndexed()]); g.deleteAttribute('uv'); return g;
}
// cílio/linha da pálpebra: arco escuro na borda da pálpebra, fundido com a pupila (mesmo material)
export function pupilLashGeo(s, pr = 0.052) {
  const pup = new THREE.SphereGeometry(pr, 16, 12); pup.scale(1, 1.08, 0.4); pup.translate(-s * 0.012, -0.01, 0.068);
  const pts = [], X = new THREE.Vector3(1, 0, 0), Z = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i <= 22; i++) {
    const t0 = s < 0 ? 0.05 : 0.32, ph = Math.PI * (t0 + 0.63 * i / 22), a = LID.a;
    const v = new THREE.Vector3(-LID.R * Math.cos(ph) * Math.sin(a), LID.R * Math.cos(a), LID.R * Math.sin(ph) * Math.sin(a));
    v.applyAxisAngle(X, LID.tilt).applyAxisAngle(Z, s * LID.rz); v.set(v.x * LID.sx, v.y * LID.sy, v.z * LID.sz + 0.002); pts.push(v);
  }
  const curve = new THREE.CatmullRomCurve3(pts), TS = 22, RS = 5;
  const lash = new THREE.TubeGeometry(curve, TS, 0.0085, RS, false);
  const q = lash.attributes.position, c = new THREE.Vector3(), v = new THREE.Vector3(); // afina nas pontas
  for (let i = 0; i <= TS; i++) { const t = i / TS, to = s < 0 ? 1 - t : t, k = (0.3 + 0.7 * Math.sin(Math.PI * Math.min(1, 0.15 + 0.85 * to)) ** 0.5) * (0.75 + 0.45 * to); curve.getPointAt(t, c); for (let j = 0; j <= RS; j++) { const id = i * (RS + 1) + j; v.fromBufferAttribute(q, id).sub(c).multiplyScalar(k).add(c); q.setXYZ(id, v.x, v.y, v.z); } }
  const g = mergeGeometries([pup.toNonIndexed(), lash.toNonIndexed()]); return g;
}
// brilhos do olho num corte só: um oval grande inclinado + um pontinho
export function glintGeo(s) {
  const a = new THREE.SphereGeometry(0.034, 12, 8); a.scale(1, 0.78, 0.3); a.rotateZ(-0.6); a.translate(-s * 0.012 + 0.034, 0.03, 0.082);
  const b = new THREE.SphereGeometry(0.014, 8, 6); b.scale(1, 1, 0.4); b.translate(-s * 0.012 - 0.028, -0.045, 0.079);
  return mergeGeometries([a.toNonIndexed(), b.toNonIndexed()]);
}
// sobrancelha: arco de torus que afina nas pontas (deixa de ser um "fio" de espessura igual)
export function browGeo(arc = 1.5, n = 22) {
  const R = 0.12, g = new THREE.TorusGeometry(R, 0.036, 8, n, arc); const p = g.attributes.position, c = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const u = Math.atan2(v.y, v.x); const t = THREE.MathUtils.clamp(u / arc, 0, 1);
    const k = 0.28 + 0.72 * Math.pow(Math.sin(Math.PI * (0.1 + 0.85 * t)), 0.7) * (0.85 + 0.15 * t);
    c.set(R * Math.cos(u), R * Math.sin(u), 0); v.sub(c).multiplyScalar(k).add(c); p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals(); return g;
}

// focinho: mesmo perfil do piloto, com a frente mais subdividida e duas covinhas onde ficam as narinas
export const NOSTRIL = { x: 0.07, z: -0.012, rx: 0.052, rz: 0.092, depth: 0.026 };
export function snoutGeoCara(n = 64) {
  const prof = [[0.001, -0.15], [0.3, -0.17], [0.262, -0.135], [0.232, -0.1], [0.214, -0.062], [0.205, -0.025], [0.201, 0.015], [0.197, 0.045],
    [0.19, 0.068], [0.177, 0.088], [0.16, 0.1], [0.14, 0.106], [0.125, 0.109], [0.11, 0.111], [0.095, 0.112], [0.08, 0.113], [0.065, 0.1135], [0.05, 0.114], [0.035, 0.1142], [0.02, 0.1144], [0.001, 0.1145]];
  const g = sLathe(prof, n); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (y < 0.08) continue;
    let d = 0; for (const s of [-1, 1]) { const e = Math.hypot((x - s * NOSTRIL.x) / NOSTRIL.rx, (z - NOSTRIL.z) / NOSTRIL.rz); if (e < 1) d = Math.max(d, 0.5 + 0.5 * Math.cos(Math.PI * e)); }
    // borda da narina um pouco levantada (anel) para ler como buraco esculpido
    let rim = 0; for (const s of [-1, 1]) { const e = Math.hypot((x - s * NOSTRIL.x) / NOSTRIL.rx, (z - NOSTRIL.z) / NOSTRIL.rz); rim = Math.max(rim, Math.exp(-((e - 1.12) ** 2) / 0.03)); }
    p.setY(i, y - NOSTRIL.depth * d + 0.003 * rim);
  }
  g.computeVertexNormals(); return g;
}

// orelha: contorno do piloto com um furo (o miolo) → a extrusão chanfra a borda de dentro também;
// o miolo vira uma concha rosa afundada atrás dessa borda
export function earGeosCara(outer, innerPts, cup, seg) {
  const hole = new THREE.Path(innerPts.slice().reverse());
  const sh = outer.clone(); sh.holes = [hole];
  const ear = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.028, bevelSize: 0.026, bevelSegments: 3, curveSegments: seg(9) });
  ear.translate(0, 0, -0.01); cup(ear);
  // vira malha lisa (a extrusão vem com normais facetadas)
  const smooth = (gg) => { gg.deleteAttribute('normal'); gg.deleteAttribute('uv'); const m = mergeVertices(gg, 1e-4); m.computeVertexNormals(); return m; };
  let earS = smooth(ear);
  // nas faces da frente/de trás a normal vem da própria fórmula da concha (sem estrias de triângulo comprido)
  { const P = earS.attributes.position, N = earS.attributes.normal;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i);
      for (const [z0, sg] of [[0.068, 1], [-0.038, -1]]) {
        if (Math.abs(cup.zz(x, y, z0) - z) > 2e-4) continue;
        const t = Math.max(0, Math.min(1, y / 0.46)), inT = y > 0 && y < 0.46 ? 1 : 0;
        const dzdx = 2 * x, dzdy = inT * ((z0 - 0.02) * (-0.5 / 0.46) - 0.32 * t / 0.46);
        const v = new THREE.Vector3(-dzdx, -dzdy, 1).multiplyScalar(sg).normalize(); const c0 = new THREE.Vector3().fromBufferAttribute(N, i); if (c0.dot(v) > 0.9) N.setXYZ(i, v.x, v.y, v.z);
      }
    } }
  // concha: anéis do contorno do miolo encolhendo até o centro
  const c = innerPts.reduce((a, q) => a.add(q), new V2()).multiplyScalar(1 / innerPts.length); c.y -= 0.02;
  const RINGS = 5, M = innerPts.length, pos = [], idx = [];
  for (let r = 0; r <= RINGS; r++) {
    const k = 1.025 * (1 - r / RINGS) ** 0.9;
    for (let i = 0; i < M; i++) { const q = innerPts[i]; const x = c.x + (q.x - c.x) * k, y = c.y + (q.y - c.y) * k; const bowl = 1 - k * k / 1.05; pos.push(x, y, -bowl * 0.028); }
  }
  for (let r = 0; r < RINGS; r++) for (let i = 0; i < M; i++) { const a = r * M + i, b = r * M + (i + 1) % M, d = (r + 1) * M + i, e = (r + 1) * M + (i + 1) % M; idx.push(a, d, b, b, d, e); }
  let bowl = new THREE.BufferGeometry(); bowl.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bowl.setIndex(idx); bowl = mergeVertices(bowl, 1e-5);
  const P = bowl.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, cup.z(P.getX(i), P.getY(i)) + P.getZ(i));
  bowl.computeVertexNormals();
  // garante a face virada para frente (+z)
  const nz = bowl.attributes.normal; let sz = 0; for (let i = 0; i < nz.count; i++) sz += nz.getZ(i); if (sz < 0) { const ix = bowl.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } bowl.computeVertexNormals(); }
  // tampa de trás do furo (pele), fundida na orelha: de costas a orelha continua inteira
  const cap = bowl.clone(); const C = cap.attributes.position; for (let i = 0; i < C.count; i++) { const z0 = cup.zz(C.getX(i), C.getY(i), -0.03); C.setZ(i, z0 - 0.25 * (C.getZ(i) - cup.z(C.getX(i), C.getY(i)))); }
  const ix = cap.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } cap.computeVertexNormals();
  earS = mergeGeometries([earS.toNonIndexed(), cap.toNonIndexed()]);
  return { ear: earS, inner: bowl };
}

// tufinho: mechas em gota curvadas (dobram para trás e para fora), numa malha só
export function tuftCara(baseY, n = 12) {
  const parts = [];
  for (const [x, rz, h, bend, zz] of [[-0.08, 0.55, 0.32, -0.9, 0.05], [-0.005, 0.1, 0.42, -1.1, 0.09], [0.075, -0.45, 0.34, -0.95, 0.06]]) {
    const t = sLathe([[0.001, -0.11], [0.062, -0.08], [0.066, -0.03], [0.056, 0.02], [0.04, 0.058], [0.022, 0.086], [0.008, 0.1], [0.001, 0.103]], n);
    t.scale(1, h / 0.4, 0.85);
    const p = t.attributes.position; for (let i = 0; i < p.count; i++) { const y = Math.max(0, p.getY(i)); p.setZ(i, p.getZ(i) + bend * y * y * 2.2); }
    t.computeVertexNormals();
    const o = new THREE.Object3D(); o.position.set(x, baseY, zz); o.rotation.set(0.3, 0, rz); o.updateMatrix(); t.applyMatrix4(o.matrix); parts.push(t.toNonIndexed());
  }
  return mergeGeometries(parts);
}

// ---------- ombros mais redondos ----------
// A manga era uma cúpula baixa e reta em cima do braço: o topo fazia "quina" com o tronco. Agora o topo da manga sobe numa cúpula
// mais cheia e inclina: o lado de dentro encosta na linha do pescoço/tronco e o de fora desce (ombro caído, sem canto).
// Só mexe na malha da manga/braço (mesmos pivôs, mesmas rotações): rig, animação e hitbox iguais.
export const SHOULDER = { R: 0.17, drop: 0.09 };
// s = lado do braço (−1 = braço da mão direita, em −x; +1 = o outro). Funciona em qualquer lathe de manga (n = segmentos radiais).
export function roundShoulder(geo, s, n, R = SHOULDER.R, drop = SHOULDER.drop) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), w = sm(y, -0.06, 0.07); if (w <= 0) continue;
    const k = Math.max(-1, Math.min(1, s * p.getX(i) / R));
    p.setY(i, y - drop * k * w);
  }
  p.needsUpdate = true; geo.computeVertexNormals();
  const nm = geo.attributes.normal, L = p.count / (n + 1), v = new THREE.Vector3(), w2 = new THREE.Vector3();
  for (let j = 0; j < L; j++) { const a = j, b = n * L + j; v.fromBufferAttribute(nm, a); w2.fromBufferAttribute(nm, b); v.add(w2).normalize(); nm.setXYZ(a, v.x, v.y, v.z); nm.setXYZ(b, v.x, v.y, v.z); }
  geo.computeBoundingSphere(); geo.computeBoundingBox();
  return geo;
}
// manga curta do corpo esculpido, com a cúpula mais cheia
export const sleeveGeoCara = (s, n = 22) => roundShoulder(sLathe([[0.001, 0.125], [0.075, 0.118], [0.13, 0.088], [0.162, 0.04], [0.171, -0.01], [0.17, -0.06], [0.164, -0.13], [0.17, -0.16], [0.168, -0.19], [0.152, -0.205], [0.128, -0.2]], n), s, n);
// topo do braço de pele mais baixo, para ficar escondido dentro da cúpula inclinada
export const armGeoCara = (n = 14) => sLathe([[0.001, 0.0], [0.07, -0.006], [0.118, -0.04], [0.124, -0.15], [0.114, -0.3], [0.106, -0.4], [0.1, -0.47], [0.085, -0.52], [0.001, -0.53]], n);
// manga comprida/bufante genérica: no lugar do cilindro de tampa reta
export const sleeveLongCara = (s, R, n = 18) => roundShoulder(sLathe([[0.001, 0.115], [R * 0.5, 0.108], [R * 0.85, 0.068], [R, 0.0], [R * 0.955, -0.22], [R * 0.9, -0.43], [0.001, -0.43]], n), s, n, R);
