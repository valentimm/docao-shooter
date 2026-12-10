// ============================================================
//  Docão mais bonito (teste visual · branch teste/docao-bonito). Só aparência: mesma forma, cores, proporções e estilo cartoon.
//  - sombra suave em rampa (macia, tingida de quente) no lugar dos 3 degraus secos;
//  - luz de contorno (rim/fresnel) discreta, pra silhueta descolar do fundo; brilho suave de brinquedo no focinho;
//  - olhos com gradiente na íris e no branco; narinas com borda macia;
//  - contorno marrom-escuro, mais liso, que acompanha a cor da peça e se ajusta à distância da câmera.
//  Tudo parte de UM lugar: POLISH.level = 'auto' | 'high' | 'off' (?bonito=off|auto|high na URL).
//  'auto' segue a qualidade gráfica: Alta/Média = tudo; Baixa = só rampa suave, sombra quente e contorno novo (sem rim/brilho).
// ============================================================
import * as THREE from 'three';

export const POLISH = {
  level: 'auto',
  rim: 0.3,          // força da luz de contorno
  spec: 0.32,         // brilho do focinho (e um toque na pele)
  warm: [1.1, 0.82, 0.82], // multiplicador de cor nas áreas de sombra (quente, levemente rosado)
  outlineWarm: '#231007',
  outlineTint: 0.08,   // quanto a cor da peça tinge o contorno
  outlineK: 0.92,     // espessura geral do contorno (1 = igual ao original)
  outlineNear: 0.72,  // piso do ajuste por distância (câmera colada)
  outlineFar: 1.7,    // teto do ajuste por distância (câmera longe)
  outlineRef: 5.5,    // distância (m) em que a espessura é a original × outlineK
};
try {
  const q = new URLSearchParams(location.search).get('bonito');
  if (q === 'off' || q === 'auto' || q === 'high') POLISH.level = q;
} catch (e) { /* sem location */ }

let gfx = 'high';
let vinylTakesOver = false;
export function setVinylTakesOver(v) { vinylTakesOver = !!v; } // branch vinil: o acabamento vinil substitui este (os detalhes de rosto continuam)
export const polishOn = () => !vinylTakesOver && POLISH.level !== 'off';
export const polishFull = () => POLISH.level === 'high' || (POLISH.level === 'auto' && gfx !== 'low');

// uniforms compartilhados: trocar a qualidade gráfica liga/desliga o rim e o brilho na hora, sem recriar materiais
const U = { uRim: { value: 0 }, uWarm: { value: new THREE.Vector3(...POLISH.warm) } };
const specGlobal = { value: 0 };
export function setPolishQuality(q) { gfx = q || 'high'; syncU(); }
function syncU() { U.uRim.value = polishFull() ? POLISH.rim : 0; specGlobal.value = polishFull() ? 1 : 0; }
syncU();

// rampa macia: sombra → meio-tom → luz, com transições suaves (brinquedo de pelúcia) em vez de 3 degraus duros
export const softRamp = (() => {
  const N = 128, d = new Uint8Array(N);
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let i = 0; i < N; i++) { const u = i / (N - 1); const v = 0.37 + 0.26 * ss(0.22, 0.5, u) + 0.2 * ss(0.5, 0.88, u) + 0.05 * ss(0.8, 1, u); d[i] = Math.round(Math.min(1, v) * 255); }
  const t = new THREE.DataTexture(d, N, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
})();

const FRAG_DECL = 'uniform float uRim; uniform vec3 uWarm; uniform float uSpec; uniform float uBroad; uniform float uSpecG;\n';
const FRAG_FX = `
  {
    vec3 Vv = normalize(vViewPosition); vec3 Nn = normalize(normal);
    float ndv = clamp(dot(Nn, Vv), 0.0, 1.0);
    float baseL = max(dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114)), 0.06);
    float litL = dot(outgoingLight, vec3(0.299, 0.587, 0.114));
    float sh = 1.0 - smoothstep(0.95, 1.9, litL / baseL);
    outgoingLight *= mix(vec3(1.0), uWarm, sh);
    vec3 upV = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
    float under = smoothstep(0.15, -0.85, dot(Nn, upV));
    outgoingLight += diffuseColor.rgb * vec3(0.95, 0.6, 0.32) * 0.2 * under * uRim * 4.5;
    float rf = 1.0 - ndv; float rimF = rf * rf * rf * (0.6 + 0.4 * rf);
    outgoingLight += (diffuseColor.rgb * 0.6 + vec3(0.3, 0.24, 0.18)) * rimF * uRim * (0.55 + 0.45 * (1.0 - sh));
    #if NUM_DIR_LIGHTS > 0
      vec3 Hh = normalize(directionalLights[0].direction + Vv);
      float nh = clamp(dot(Nn, Hh), 0.0, 1.0);
      float n2 = nh * nh, n4 = n2 * n2, n8 = n4 * n4, n16 = n8 * n8, n32 = n16 * n16, n64 = n32 * n32;
      float spN = smoothstep(0.35, 0.8, n64 * n4 * n2) * uSpec;
      float spB = smoothstep(0.25, 0.95, n8 * n4) * uBroad * (1.0 - sh * 0.7);
      outgoingLight += vec3(1.0, 0.94, 0.82) * (spN + spB) * uSpecG;
    #endif
  }
  #include <opaque_fragment>`;

const done = new WeakSet();
// spec: 0 = sem brilho; ~0.5 = focinho; ~0.12 = pele
export function polishMaterial(m, spec = 0) {
  if (!m || !m.isMeshToonMaterial || done.has(m)) return m;
  done.add(m);
  m.gradientMap = softRamp;
  const prev = m.onBeforeCompile, prevKey = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
  m.onBeforeCompile = (s, r) => {
    if (prev) prev(s, r);
    s.uniforms.uRim = U.uRim; s.uniforms.uWarm = U.uWarm; s.uniforms.uSpecG = specGlobal; s.uniforms.uSpec = { value: m.userData.polishSpec != null ? m.userData.polishSpec : spec }; s.uniforms.uBroad = { value: m.userData.polishBroad || 0 };
    s.fragmentShader = s.fragmentShader.replace('void main() {', FRAG_DECL + 'void main() {').replace('#include <opaque_fragment>', FRAG_FX);
  };
  m.customProgramCacheKey = () => prevKey + '|polish1';
  m.needsUpdate = true;
  return m;
}

// ---------- contorno: marrom quente, tingido pela peça, espessura ajustada à distância ----------
const olCache = new Map();
export function polishOutlineMat(th, baseColor) {
  const tint = new THREE.Color(POLISH.outlineWarm);
  if (baseColor) tint.lerp(new THREE.Color(baseColor).multiplyScalar(0.28), POLISH.outlineTint);
  const key = th.toFixed(4) + tint.getHexString(); if (olCache.has(key)) return olCache.get(key);
  const m = new THREE.MeshBasicMaterial({ color: tint, side: THREE.BackSide });
  const T = (th * POLISH.outlineK).toFixed(5);
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float olD = length((modelViewMatrix * vec4(transformed, 1.0)).xyz);
      float olK = clamp(olD / ${POLISH.outlineRef.toFixed(2)}, ${POLISH.outlineNear.toFixed(2)}, ${POLISH.outlineFar.toFixed(2)});
      transformed += normalize(normal) * ${T} * olK;`);
  };
  m.customProgramCacheKey = () => 'olpolish' + T;
  m.userData.shared = true; // cache global: disposeWorld não descarta
  olCache.set(key, m); return m;
}

// olhos: gradiente suave (topo mais escuro, embaixo mais claro e quente) e borda da íris mais densa
export function eyeGradMat(color, kind = 'iris') {
  const m = new THREE.MeshBasicMaterial({ color });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vLoc;\nvoid main() {').replace('#include <begin_vertex>', '#include <begin_vertex>\n vLoc = position;');
    const body = kind === 'iris'
      ? 'float tY = clamp(vLoc.y / 0.1, -1.0, 1.0); float rr = clamp(length(vLoc.xy) / 0.1, 0.0, 1.0); diffuseColor.rgb *= mix(1.42, 0.7, tY * 0.5 + 0.5) * mix(1.0, 0.8, smoothstep(0.55, 1.0, rr));'
      : 'float tY = clamp(vLoc.y / 0.16, -1.0, 1.0); diffuseColor.rgb *= mix(vec3(1.0), vec3(0.93, 0.84, 0.76), smoothstep(0.1, 1.0, tY) * 0.9);';
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec3 vLoc;\nvoid main() {').replace('#include <color_fragment>', '#include <color_fragment>\n' + body);
  };
  m.customProgramCacheKey = () => 'eyegrad-' + kind;
  return m;
}

// narina com borda macia (disco com alfa em degradê) + miolo mais escuro
let nostrilTex = null;
export function nostrilMat(color) {
  if (!nostrilTex) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 6, 64, 64, 62);
    g.addColorStop(0, '#220403'); g.addColorStop(0.7, '#3a0806'); g.addColorStop(0.9, '#3a0806f0'); g.addColorStop(1, '#3a080600');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    nostrilTex = new THREE.CanvasTexture(c); nostrilTex.colorSpace = THREE.SRGBColorSpace; nostrilTex.anisotropy = 8;
  }
  return new THREE.MeshBasicMaterial({ map: nostrilTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
}

// passada final em um modelo de Docão: troca rampa/sombra nos materiais toon e o contorno
export function polishModel(root, opts = {}) {
  if (!polishOn()) return root;
  root.traverse((o) => {
    if (!o.isMesh) return;
    if (o.userData.isOutline) {
      if (opts.outlines === false) return;
      const base = o.parent && o.parent.material && !Array.isArray(o.parent.material) && o.parent.material.color ? o.parent.material.color : null;
      o.material = polishOutlineMat(o.userData.olTh != null ? o.userData.olTh : 0.012, base); return;
    }
    for (const m of [].concat(o.material)) polishMaterial(m, o.userData.polishSpec || 0);
  });
  return root;
}

// degradê em y local (ex.: miolo da orelha: mais escuro na raiz, mais claro na ponta)
export function localGradY(m, y0, y1, a, b) {
  const prev = m.onBeforeCompile, prevKey = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
  m.onBeforeCompile = (s, r) => {
    if (prev) prev(s, r);
    s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vLocG;\nvoid main() {').replace('#include <begin_vertex>', '#include <begin_vertex>\n vLocG = position;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec3 vLocG;\nvoid main() {').replace('#include <color_fragment>', `#include <color_fragment>\n diffuseColor.rgb *= mix(${a.toFixed(3)}, ${b.toFixed(3)}, clamp((vLocG.y - (${y0.toFixed(3)})) / ${(y1 - y0).toFixed(3)}, 0.0, 1.0));`);
  };
  m.customProgramCacheKey = () => prevKey + '|lgy' + a + b;
  return m;
}
