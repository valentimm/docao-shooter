// ============================================================
//  Docão vinil (teste visual · branch teste/docao-vinil). Direção de arte: brinquedo de vinil macio, estilo Fall Guys.
//  - material "plástico/vinil": sombreamento liso (sem faixas toon), brilho especular suave + verniz (clearcoat),
//    calor de subsuperfície (wrap light), rim fresnel suave e reflexo de estúdio (mapa de ambiente gerado por shader);
//  - contornos pretos somem (Fall Guys não tem contorno);
//  - olhos brilhantes com degradê e brilhos nítidos; narinas como ovais afundados no focinho.
//  Qualidade: Alta = vinil completo (estúdio + verniz). Média/Baixa = aproximação leve (sem reflexo de estúdio, sem verniz).
//  Chave: VINYL.level = 'auto' | 'high' | 'off' (?vinil=off|auto|high na URL).
// ============================================================
import * as THREE from 'three';
import * as Polish from './polish.js';
import { FINISH, FINISH_EMISSIVE, FINISH_BY_TYPE, FINISH_BY_COSTUME, costumeIdOf } from './finishes.js';

export const VINYL = {
  level: 'auto',
  // cores-alvo do conceito (pele amarelo-alaranjada, focinho laranja, camisa vermelha)
  recolorClassic: true,
  studio: 0.22,       // força do reflexo de estúdio (Alta)
  spec: 0.18,        // brilho especular suave
  coat: 0.5,        // verniz (clearcoat)
  sss: 0.35,         // calor de subsuperfície
  rim: 0.16,         // rim fresnel
  diff: 1.0,        // escala da luz difusa (o vinil ganha luz do estúdio)
  amb: 1.0,
};
const VD = (() => { try { const q = new URLSearchParams(location.search); return { spec: q.get('vspec'), studio: q.get('vstudio'), ramp: q.get('vramp') }; } catch (e) { return {}; } })();
try { const q = new URLSearchParams(location.search).get('vinil'); if (q === 'off' || q === 'auto' || q === 'high') VINYL.level = q;
} catch (e) { /* */ }

Polish.setVinylTakesOver(VINYL.level !== 'off'); // o vinil substitui o acabamento "bonito" (os detalhes de rosto continuam)

let gfx = 'high';
export const vinylOn = () => VINYL.level !== 'off';
export const vinylFull = () => VINYL.level === 'high' || (VINYL.level === 'auto' && gfx === 'high');

// uniforms compartilhados: trocar a qualidade liga/desliga estúdio e verniz na hora
const VU = {
  uVFull: { value: 0 },
  uVStudio: { value: VINYL.studio }, uVSpec: { value: VINYL.spec }, uVCoat: { value: VINYL.coat },
  uVSSS: { value: VINYL.sss }, uVRim: { value: VINYL.rim }, uVDiff: { value: VINYL.diff }, uVAmb: { value: VINYL.amb },
};
function syncU() { VU.uVFull.value = vinylFull() ? 1 : 0; if (VD.spec != null) VU.uVSpec.value = +VD.spec; if (VD.studio != null) VU.uVStudio.value = +VD.studio; }
export function setVinylQuality(q) { gfx = q || 'high'; syncU(); }
syncU();
if (typeof window !== 'undefined') window.__VINYL = { VINYL, VU };

// ---------- curvas de sombreamento ----------
// vinil: wrap suave (a luz "abraça" a forma), sombra nunca preta
export const vinylRamp = (() => {
  const N = 256, d = new Uint8Array(N);
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let i = 0; i < N; i++) { const nl = (i / (N - 1)) * 2 - 1; const w = (nl + 0.45) / 1.45; const v = 0.24 + 0.70 * Math.pow(Math.max(0, w), 0.9); d[i] = Math.round(Math.min(1, v) * 255); }
  const t = new THREE.DataTexture(d, N, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
})();

// ---------- estúdio procedural (sem textura): gradiente céu/chão + softboxes ----------
const STUDIO = `
vec3 vStudio(vec3 d) {
  float y = d.y;
  vec3 c = mix(vec3(0.50, 0.37, 0.26), vec3(0.95, 0.88, 0.78), smoothstep(-0.6, 0.25, y));
  c = mix(c, vec3(1.35, 1.27, 1.14), smoothstep(0.25, 0.95, y));
  // softbox principal (alto, frente-esquerda)
  float k1 = dot(d, normalize(vec3(-0.45, 0.72, 0.52)));
  c += vec3(1.7, 1.58, 1.38) * smoothstep(0.80, 0.95, k1);
  // softbox lateral direito, mais fraco
  float k2 = dot(d, normalize(vec3(0.85, 0.25, 0.35)));
  c += vec3(0.6, 0.56, 0.5) * smoothstep(0.84, 0.97, k2);
  // faixa de luz atrás (separa a silhueta)
  float k3 = dot(d, normalize(vec3(0.3, 0.45, -0.85)));
  c += vec3(0.55, 0.5, 0.45) * smoothstep(0.86, 0.98, k3);
  return c;
}
// metal: horizonte marcado (chão escuro × céu claro) é o que faz a peça "ler" como metal; barato o bastante para todas as qualidades
vec3 vMetalEnv(vec3 d) {
  vec3 c = mix(vec3(0.10, 0.08, 0.07), vec3(0.42, 0.38, 0.34), smoothstep(-0.45, -0.04, d.y));
  c = mix(c, vec3(1.15, 1.1, 1.02), smoothstep(0.02, 0.22, d.y));
  c += vec3(0.9, 0.85, 0.75) * smoothstep(0.86, 0.97, dot(d, normalize(vec3(-0.45, 0.72, 0.52))));
  return c;
}`;

const DECL = `uniform float uVFull; uniform float uVStudio; uniform float uVSpec; uniform float uVCoat; uniform float uVSSS; uniform float uVRim; uniform float uVDiff; uniform float uVAmb;
${STUDIO}
`;
const FX = `
  {
    vec3 Vv = normalize(vViewPosition); vec3 Nn = normalize(normal);
    // kit 2.0: brilho por texel no alfa da textura (1 = brilho do acabamento, 0.5 = fosco). Só materiais marcados (glossAlpha).
    #ifdef V_GLOSSA
    float gA = clamp((diffuseColor.a - 0.5) * 2.0, 0.0, 1.0); diffuseColor.a = 1.0;
    #else
    float gA = 1.0;
    #endif
    float ndv = clamp(dot(Nn, Vv), 0.0, 1.0);
    vec3 alb = diffuseColor.rgb;
    outgoingLight *= uVDiff;
    // escuridão do albedo: peças pretas (Venom, boca) não levam calor nem brilho leitoso
    float albL = dot(alb, vec3(0.299, 0.587, 0.114));
    float darkK = smoothstep(0.015, 0.12, albL);
    float metK = vKind.z, fabK = vKind.w;
    // metal: o difuso cai (a cor vem do reflexo); tecido: sem verniz, com brilho aveludado na borda
    // (vKind é uniforme por material: os ramos abaixo não custam nada para o vinil comum)
    vec3 hiC = vec3(1.0, 0.97, 0.92);
    #ifdef V_METAL
    outgoingLight *= mix(1.0, 0.32, metK); hiC = mix(hiC, min(alb * 1.7 + 0.08, vec3(1.0)), metK * 0.85);
    #endif
    #if NUM_DIR_LIGHTS > 0
      vec3 Ld = normalize(directionalLights[0].direction);
      float nl = dot(Nn, Ld);
      // subsuperfície: terminador e bordas ganham um calor alaranjado (multiplica, não lava)
      float term = smoothstep(-0.5, 0.3, nl) * (1.0 - smoothstep(0.3, 0.9, nl));
      outgoingLight *= mix(vec3(1.0), vec3(1.06, 0.86, 0.74), uVSSS * (term * 0.7 + pow(1.0 - ndv, 2.0) * 0.3) * darkK);
      // sombra quente e saturada (vinil translúcido): o lado sem luz puxa para laranja em vez de cinza
      float shd = 1.0 - smoothstep(-0.35, 0.55, nl);
      outgoingLight *= mix(vec3(1.0), vec3(0.97, 0.76, 0.58), shd * 0.62 * darkK);
      // brilho especular suave (lóbulo médio) + verniz (lóbulo estreito)
      vec3 Hh = normalize(Ld + Vv);
      float nh = clamp(dot(Nn, Hh), 0.0, 1.0);
      float n2 = nh * nh, n4 = n2 * n2, n8 = n4 * n4, n16 = n8 * n8, n32 = n16 * n16, n64 = n32 * n32;
      float soft = n64 * n16;                   // n^80
      float coatL = n64 * n64 * n64 * n16;      // n^208
      float lit = smoothstep(-0.1, 0.4, nl);
      float glossAmt = vKind.x * mix(0.75, 1.0, darkK) * mix(0.08, 1.0, gA); // vinil preto (Venom) também é brilhante
      float sp = soft * uVSpec * glossAmt * lit;
      float ct = smoothstep(0.25, 0.8, coatL) * uVCoat * glossAmt * lit * mix(0.3, 1.0, uVFull);
      #ifdef V_FABRIC
      ct *= 1.0 - fabK;
      #endif
      // soma de luz branca-quente (reflexo especular de verdade): preserva o matiz da peça
      outgoingLight += hiC * (ct + sp * (0.5 + 0.9 * metK));
      // lóbulo largo (brilho acetinado da testa/bochechas do brinquedo)
      outgoingLight += alb * vec3(1.0, 0.95, 0.85) * n16 * 0.10 * glossAmt * lit;
    #endif
    // estúdio (Alta): reflexo do ambiente no verniz, com fresnel
    if (uVFull > 0.5) {
      vec3 Rw = normalize(inverseTransformDirection(reflect(-Vv, Nn), viewMatrix));
      float fres = 0.015 + 0.985 * pow(1.0 - ndv, 5.0);
      outgoingLight += vStudio(Rw) * (0.012 + 0.30 * fres) * (1.0 - metK) * uVStudio * vKind.y * mix(1.6, 1.0, darkK) * mix(0.15, 1.0, gA); // no preto o reflexo é o que mostra a forma
    }
    #ifdef V_METAL
    {
      // metal (todas as qualidades): reflexo tingido pela cor da peça, com horizonte marcado
      vec3 Rm = normalize(inverseTransformDirection(reflect(-Vv, Nn), viewMatrix));
      outgoingLight += vMetalEnv(Rm) * min(alb * 1.25 + 0.04, vec3(1.0)) * metK * mix(0.75, 0.95, uVFull);
    }
    #endif
    #ifdef V_FABRIC
    { float e1 = 1.0 - ndv; outgoingLight += alb * e1 * e1 * 0.22 * fabK; }
    #endif
    // rim fresnel suave (luz de borda quente)
    float rimF = pow(1.0 - ndv, 3.2);
    outgoingLight += (alb * 0.6 + vec3(0.25, 0.2, 0.15)) * rimF * uVRim;
  }
  #include <opaque_fragment>`;

const done = new WeakMap();
// kind: [specScale, studioScale]
export function vinylMaterial(m, kind = null) {
  if (!m || !m.isMeshToonMaterial || done.has(m)) return m;
  done.set(m, true);
  if (VD.ramp !== '0') m.gradientMap = vinylRamp;
  const k = m.userData.vinylKind || kind || [1, 1];
  const prev = m.onBeforeCompile, prevKey = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
  m.onBeforeCompile = (s, r) => {
    if (prev) prev(s, r);
    Object.assign(s.uniforms, VU);
    s.uniforms.vKind = { value: new THREE.Vector4(k[0], k[1], k[2] || 0, k[3] || 0) };
    const defs = ((k[2] || 0) > 0 ? '#define V_METAL\n' : '') + ((k[3] || 0) > 0 ? '#define V_FABRIC\n' : '') + (m.userData.glossAlpha ? '#define V_GLOSSA\n' : '');
    s.fragmentShader = s.fragmentShader.replace('void main() {', defs + DECL + 'uniform vec4 vKind;\nvoid main() {').replace('#include <opaque_fragment>', FX);
  };
  m.customProgramCacheKey = () => prevKey + '|vinyl2' + ((k[2] || 0) > 0 ? 'm' : '') + ((k[3] || 0) > 0 ? 'f' : '') + (m.userData.glossAlpha ? 'g' : '');
  m.needsUpdate = true;
  return m;
}

// ---------- cores: satura/realça um pouco os materiais (o vinil do conceito é mais vivo e luminoso) ----------
function boost(c, sat, val) {
  const hsl = {}; c.getHSL(hsl);
  c.setHSL(hsl.h, Math.min(1, hsl.s * sat), Math.min(1, hsl.l * val));
}
export const VINYL_TINT = { sat: 1.0, val: 1.0 };

// contorno invisível (mantém a malha para o código de time/LOD não quebrar)
const hiddenOutline = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
hiddenOutline.userData.vinylHidden = true;

// passada final: aplica o vinil nos materiais toon do Docão e esconde os contornos
export function vinylModel(root, opts = {}) {
  if (!vinylOn()) return root;
  root.traverse((o) => {
    if (!o.isMesh) return;
    if (o.userData.isOutline) {
      if (opts.keepEyeOutlines && o.parent && o.parent.userData && o.parent.userData.vinylEyeWhite) { o.userData.vinylKeep = true; return; }
      o.visible = false; o.userData.lodVis = false; o.userData.vinylHidden = true;
      return;
    }
    const mats = [].concat(o.material);
    for (const m of mats) {
      if (!m || !m.isMeshToonMaterial) continue;
      if (!m.userData.vinylTinted && !m.map && VINYL.recolorClassic) { m.userData.vinylTinted = true; boost(m.color, VINYL_TINT.sat, VINYL_TINT.val); if (m.emissive && m.userData.baseEmissive) { /* emissive acompanha */ } }
      vinylMaterial(m);
    }
  });
  return root;
}

// narina "afundada": oval escuro com sombra interna em cima e um fio de luz na borda de baixo (como um buraco moldado no vinil)
let vNostrilTex = null;
export function vinylNostrilMat() {
  if (!vNostrilTex) {
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d');
    // borda de baixo iluminada (anel claro deslocado para baixo)
    x.fillStyle = 'rgba(255,170,110,0)'; x.fillRect(0, 0, S, S);
    const rim = x.createRadialGradient(S / 2, S / 2 + 16, S * 0.30, S / 2, S / 2 + 16, S * 0.50);
    rim.addColorStop(0, 'rgba(255,176,118,0.0)'); rim.addColorStop(0.55, 'rgba(255,176,118,0.55)'); rim.addColorStop(0.85, 'rgba(255,150,90,0.25)'); rim.addColorStop(1, 'rgba(255,150,90,0)');
    x.fillStyle = rim; x.fillRect(0, 0, S, S);
    // miolo escuro do buraco, mais escuro em cima
    const g = x.createLinearGradient(0, S * 0.1, 0, S * 0.9);
    g.addColorStop(0, '#1c0302'); g.addColorStop(0.6, '#3a0a06'); g.addColorStop(1, '#5a160c');
    x.save(); x.beginPath(); x.ellipse(S / 2, S / 2, S * 0.36, S * 0.40, 0, 0, Math.PI * 2); x.clip();
    x.fillStyle = g; x.fillRect(0, 0, S, S);
    // sombra interna no topo
    const sh = x.createRadialGradient(S / 2, S * 0.22, 4, S / 2, S * 0.22, S * 0.5);
    sh.addColorStop(0, 'rgba(0,0,0,0.55)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = sh; x.fillRect(0, 0, S, S);
    x.restore();
    vNostrilTex = new THREE.CanvasTexture(c); vNostrilTex.colorSpace = THREE.SRGBColorSpace; vNostrilTex.anisotropy = 8;
  }
  return new THREE.MeshBasicMaterial({ map: vNostrilTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
}


// olho de vinil: íris com degradê vertical forte (topo quase preto, base âmbar quente) e borda escura; pupila preta
export function vinylIrisMat(color) {
  const m = new THREE.MeshBasicMaterial({ color });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vLoc;\nvoid main() {').replace('#include <begin_vertex>', '#include <begin_vertex>\n vLoc = position;');
    const body = 'float tY = clamp(vLoc.y / 0.095, -1.0, 1.0) * 0.5 + 0.5; float rr = clamp(length(vLoc.xy) / 0.095, 0.0, 1.0);'
      + 'vec3 top = diffuseColor.rgb * vec3(0.42, 0.36, 0.34); vec3 bot = min(diffuseColor.rgb * vec3(2.1, 1.55, 1.05) + vec3(0.06, 0.02, 0.0), vec3(1.0));'
      + 'diffuseColor.rgb = mix(bot, top, smoothstep(0.05, 0.95, tY)); diffuseColor.rgb *= mix(1.0, 0.55, smoothstep(0.72, 1.0, rr));';
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec3 vLoc;\nvoid main() {').replace('#include <color_fragment>', '#include <color_fragment>\n' + body);
  };
  m.customProgramCacheKey = () => 'vinyl-iris';
  return m;
}

// ---------- acabamentos por peça (finishes.js) ----------
// marca o material com um acabamento (o primeiro que marcar vence: peça específica antes do padrão)
export function tagFinish(m, name) {
  if (!vinylOn() || !m || !m.isMeshToonMaterial || !name || m.userData.vinylFinish || done.has(m)) return;
  const k = FINISH[name]; if (!k) return;
  m.userData.vinylFinish = name; m.userData.vinylKind = k;
  const e = FINISH_EMISSIVE[name];
  if (e != null && m.emissive) { m.emissive.multiplyScalar(e); if (m.userData.baseEmissive) m.userData.baseEmissive.multiplyScalar(e); }
}
export const costumeFinish = (skin) => { if (skin && skin.finish) return skin.finish; const id = costumeIdOf(skin); return (id && FINISH_BY_COSTUME[id]) || null; }; // skin.finish: receita 2.0 (skins-v2.js)
const matsOf = (root, out = new Set()) => { root.traverse((o) => { if (o.isMesh && !o.userData.isOutline) for (const m of [].concat(o.material)) if (m) out.add(m); }); return out; };
// chamado em volta de cada peça da skin: o que for material novo depois da peça recebe o acabamento dela
export function finishScope(root) {
  if (!vinylOn()) return { part() {}, done() {} };
  const seen = matsOf(root);
  return {
    part(type, cf) {
      const name = (cf && cf.parts && cf.parts[type]) || FINISH_BY_TYPE[type];
      const fresh = []; for (const m of matsOf(root)) if (!seen.has(m)) { seen.add(m); fresh.push(m); }
      if (name) for (const m of fresh) tagFinish(m, name);
    },
  };
}
// luvas das fantasias Marvel: some com os brilhinhos (octaedros brancos) que ficavam estranhos no vinil
export function dropGloveSparkles(fists) {
  for (const f of fists || []) for (const c of [...f.fist.children]) if (c.isMesh && c.geometry && c.geometry.type === 'OctahedronGeometry') c.visible = false;
}
