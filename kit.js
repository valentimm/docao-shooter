// ============================================================
//  Docão Shooter 2.0 · KIT DE PEÇAS DE SKIN (só cliente).
//  Direção de arte: brinquedo de vinil (ver /workspace/rebrand/conceito). Regras do kit:
//   - nada de caixa: tudo é lathe/esfera/patch arredondado com borda "almofadada" (bevel de verdade na geometria);
//   - máscaras e capacetes seguem a superfície da cabeça (headPatch): olhos/lentes nascem da máscara, não são adesivos;
//   - roupas seguem o corpo gordinho (peças entram no grupo do corpo, que já tem a escala do vinil);
//   - texturas: 1024 em partida, 2048 nas prévias (rig.ts = 2); AO pintada e brilho por texel no alfa (glossAlpha, ver vinyl.js);
//   - orçamento: no máximo ~30% de triângulos a mais por personagem e poucas malhas novas (peças iguais são fundidas).
//  As receitas que usam o kit ficam em skins-v2.js. Nada aqui é lido pelo Worker (shared/ não muda).
// ============================================================
import * as THREE from 'three';
import { PARTS, FACE_MASKS, SHIRT_DETAILS, TEX_HOOKS, MODEL_HOOKS, toon, toonWarm, canvasTex, headR, headPoint, headNormal, HEAD, TORSO_PTS, torsoR, outline } from './docao.js';
import { seg } from './poly.js';
import { mergeGeometries, mergeVertices } from './vendor/BufferGeometryUtils.js';
import { PAL } from './finishes.js';
import { v2On } from './v2flag.js';
import { vinylFull, tagFinish } from './vinyl.js';
import { sculptOn, shortsGeo, shortsLegGeo } from './sculpt.js';
import { caraOn, roundShoulder } from './cara.js';

const V3 = THREE.Vector3, V2 = THREE.Vector2, TAU = Math.PI * 2;
const M = (geo, mat, parent, ol = 0) => { const m = new THREE.Mesh(geo, mat); if (parent) parent.add(m); if (ol) outline(m, ol); m.castShadow = true; return m; };
const onHead = (g) => { g.userData.anchor = 'head'; return g; };
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const hideAll = (arr) => { for (const o of arr || []) if (o) o.visible = false; };
// material do kit: toon (o vinil converte) com emissive quente leve, opcionalmente com textura e brilho por texel
export function kmat(color, opts = {}) {
  const m = opts.warm === false ? toon(color, opts.extra || {}) : toonWarm(color, opts.k == null ? 0.14 : opts.k, opts.extra || {});
  if (opts.map) { m.map = opts.map; m.color.set('#ffffff'); if (m.emissive && m.emissive.getHex()) m.emissiveMap = opts.map; if (opts.glossAlpha) m.userData.glossAlpha = true; } // emissivo quente segue a textura (antes lavava peças escuras para cinza)
  return m;
}

// ---------- texturas do kit (cache por chave; HD só nas prévias) ----------
const kitTex = new Map();
function ktex(key, w, h, ts, draw) {
  const k = key + ':' + ts; if (kitTex.has(k)) return kitTex.get(k);
  const t = canvasTex(w * ts, h * ts, (x) => { x.scale(ts, ts); draw(x, w, h); });
  t.wrapS = THREE.RepeatWrapping; kitTex.set(k, t); return t;
}
// linha em relevo: sombra embaixo, traço escuro e um fio de luz em cima (lê como borracha moldada, não como caneta)
function emboss(x, path, { line = '#111114', shadow = 'rgba(60,0,0,0.35)', light = 'rgba(255,190,170,0.55)', w = 4.5 } = {}) {
  x.lineCap = 'round'; x.lineJoin = 'round';
  x.save(); x.translate(0, w * 0.45); x.strokeStyle = shadow; x.lineWidth = w * 1.7; path(); x.stroke(); x.restore();
  x.strokeStyle = line; x.lineWidth = w; path(); x.stroke();
  x.save(); x.translate(0, -w * 0.28); x.strokeStyle = light; x.lineWidth = w * 0.28; path(); x.stroke(); x.restore();
}
// deixa a área toda fosca (alfa 0.5 + k) — depois redesenhe por cima o que deve brilhar
function matteAll(x, W, H, k = 0.05) { x.save(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = `rgba(0,0,0,${0.5 - k})`; x.fillRect(0, 0, W, H); x.restore(); }

// listras diagonais (manga do Felipe)
function stripeTex(base, stripe, ts) {
  return ktex('stripe' + base + stripe, 512, 256, ts, (x, W, H) => {
    x.fillStyle = base; x.fillRect(0, 0, W, H); x.fillStyle = stripe;
    for (let i = -2; i < 8; i++) { const x0 = i * W / 5; x.beginPath(); x.moveTo(x0, 0); x.lineTo(x0 + 26, 0); x.lineTo(x0 + 26 + H * 0.5, H); x.lineTo(x0 + H * 0.5, H); x.closePath(); x.fill(); }
  });
}
// texturas extras registradas pelos lotes seguintes (kit4.js): TEX_KINDS[kind](a, b, ts)
export const TEX_KINDS = {};
// textura por descrição em texto ("web:#base:#linha", "stripe:#base:#listra") — a receita continua sendo só dados
function resolveTex(spec, rig) {
  const [kind, a, b] = String(spec).split(':');
  if (kind === 'web') return webTex(a, b, rig.ts || 1);
  if (kind === 'stripe') return stripeTex(a, b, rig.ts || 1);
  if (TEX_KINDS[kind]) return TEX_KINDS[kind](a, b, rig.ts || 1);
  return null;
}
// teia em grade para mangas/luvas/botas (UV de lathe/esfera: u em volta, v ao longo)
function webTex(base, line, ts) {
  return ktex('web' + base + line, 512, 512, ts, (x, W, H) => {
    x.fillStyle = base; x.fillRect(0, 0, W, H);
    const draw = () => {
      const cols = 10, rows = 7;
      for (let i = 0; i <= cols; i++) emboss(x, () => { x.beginPath(); x.moveTo(i * W / cols, 0); x.lineTo(i * W / cols, H); }, { line, w: 5 });
      for (let j = 1; j < rows; j++) for (let i = 0; i < cols; i++) {
        const x0 = i * W / cols, x1 = (i + 1) * W / cols, y = j * H / rows;
        emboss(x, () => { x.beginPath(); x.moveTo(x0, y); x.quadraticCurveTo((x0 + x1) / 2, y + H / rows * 0.32, x1, y); }, { line, w: 4.2 });
      }
    };
    draw(); matteAll(x, W, H); draw();
  });
}

// ============================================================
//  headPatch: superfície que segue a cabeça (lente, placa do rosto, boca). Malha em anéis do centro para a borda,
//  com perfil almofadado (borda arredondada que encosta na cabeça). Contorno em (θ, y).
// ============================================================
export function headPatch(outlinePts, { off0 = 0.004, off1 = 0.03, rings = 6, edge = 0.35, tuck = 0.012 } = {}) {
  const N = outlinePts.length; let cx = 0, cy = 0; for (const [t, y] of outlinePts) { cx += t; cy += y; } cx /= N; cy /= N;
  const pos = [], uv = [], idx = [];
  let minT = 1e9, maxT = -1e9, minY = 1e9, maxY = -1e9; for (const [t, y] of outlinePts) { minT = Math.min(minT, t); maxT = Math.max(maxT, t); minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
  const R = rings + 1; // último anel = dobra para dentro (esconde a fresta)
  pos.push(...headPoint(cx, cy, off1).toArray()); uv.push((cx - minT) / (maxT - minT || 1), (cy - minY) / (maxY - minY || 1));
  for (let k = 1; k <= R; k++) {
    const f = Math.min(1, k / rings); const prof = k > rings ? off0 - tuck : off0 + (off1 - off0) * Math.sqrt(Math.max(0, 1 - Math.pow(smooth(1 - edge, 1, f), 2)));
    for (let i = 0; i < N; i++) {
      const [t, y] = outlinePts[i]; const tt = cx + (t - cx) * f, yy = cy + (y - cy) * f;
      pos.push(...headPoint(tt, yy, prof).toArray()); uv.push((tt - minT) / (maxT - minT || 1), (yy - minY) / (maxY - minY || 1));
    }
  }
  for (let i = 0; i < N; i++) idx.push(0, 1 + i, 1 + (i + 1) % N);
  for (let k = 1; k < R; k++) for (let i = 0; i < N; i++) {
    const a = 1 + (k - 1) * N + i, b = 1 + (k - 1) * N + (i + 1) % N, c = 1 + k * N + i, d = 1 + k * N + (i + 1) % N;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  g.computeVertexNormals();
  // garante a frente voltada para fora
  const p = new V3().fromArray(pos, 3), n = new V3().fromBufferAttribute(g.attributes.normal, 1), hn = headNormal(outlinePts[0][0], outlinePts[0][1]);
  if (n.dot(hn) < 0) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } g.computeVertexNormals(); }
  void p; return g;
}
// contorno de lente em (θ, y): elipse com pontas (tip = direção/força), inclinação e espelho por lado
export function lensOutline({ th0, y0, w, h, tilt = 0, side = 1, tips = [], n = 44, scale = 1 }) {
  const r0 = headR(y0), out = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU; let k = 1;
    for (const [ta, tk, tp = 6] of tips) k += tk * Math.pow(Math.max(0, Math.cos(a - ta)), tp);
    let px = Math.cos(a) * w * k * scale, py = Math.sin(a) * h * k * scale;
    const c = Math.cos(tilt), s = Math.sin(tilt); const rx = px * c - py * s, ry = px * s + py * c;
    out.push([th0 + side * rx / r0, y0 + ry]);
  }
  if (side < 0) out.reverse();
  return out;
}

// ============================================================
//  AO pintada + brilho por texel (todas as skins quando o 2.0 está ligado)
// ============================================================
export const SHIRT_GLOSS = {};
if (v2On()) {
  TEX_HOOKS.head.push((x, { P, W, H, FM }) => {
    x.save(); x.globalCompositeOperation = 'multiply';
    // pescoço/queixo: a cabeça escurece onde encosta no corpo
    const [, yN] = P(0, 1.0), [, yT] = P(0, 1.16); let g = x.createLinearGradient(0, yN, 0, yT);
    g.addColorStop(0, 'rgba(150,70,40,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, yT, W, yN - yT);
    // sombra suave do focinho na boca/queixo (só rosto à mostra)
    if (!FM || !FM.noMouth) { const [sx, sy] = P(0, 1.3); g = x.createRadialGradient(sx, sy, 4, sx, sy, 150); g.addColorStop(0, 'rgba(190,110,80,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(sx - 160, sy - 160, 320, 320); }
    // topo de trás: leve oclusão (cabeça "assenta" no estúdio)
    x.restore();
    if (FM && FM.gloss) FM.gloss(x, { P, W, H, TAU });
  });
  TEX_HOOKS.shirt.push((x, { PT, W, H, shirt }) => {
    x.save(); x.globalCompositeOperation = 'multiply';
    const band = (y0, y1, a) => { const [, A] = PT(0, y0), [, B] = PT(0, y1); const g = x.createLinearGradient(0, A, 0, B); g.addColorStop(0, `rgba(120,70,60,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, Math.min(A, B), W, Math.abs(B - A)); };
    band(1.15, 1.0, 0.5);   // gola: sombra da cabeça
    band(0.4, 0.5, 0.4);    // barra: encosta no shorts
    for (const th of [-Math.PI / 2, Math.PI / 2]) { // axilas
      const [ax, ay] = PT(th, 1.0); const g = x.createRadialGradient(ax, ay, 4, ax, ay, 90); g.addColorStop(0, 'rgba(120,70,60,0.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(ax - 100, ay - 100, 200, 200);
    }
    x.restore();
    for (const d of shirt.details || []) { const fn = SHIRT_GLOSS[d.type]; if (fn) fn(x, d, PT, W, H); }
  });
}

// ============================================================
//  Máscaras 2.0 (cobrem a cabeça toda; o focinho é malha à parte e continua de porco)
// ============================================================
// teia radial a partir de um centro (θc, yc) — usada no capuz e no peito/costas do traje
function webPaths(P, { th0 = 0, y0 = 1.62, yMin = 1.0, yMax = 2.04, spanT = Math.PI, spanY = 1.0, radials = 16, ringsT = [0.1, 0.2, 0.32, 0.46, 0.62, 0.8, 1.0] }) {
  const paths = [];
  const pt = (a, t) => { const th = th0 + Math.cos(a) * t * spanT, y = y0 + Math.sin(a) * t * spanY; return y < yMin || y > yMax ? null : [th, y]; };
  const dirs = []; for (let k = 0; k < radials; k++) dirs.push((k + 0.5) / radials * TAU);
  for (const a of dirs) {
    const pts = []; for (let i = 0; i <= 40; i++) { const p = pt(a, i / 40); if (!p) break; pts.push(P(...p)); }
    if (pts.length > 1) paths.push((x) => { x.beginPath(); x.moveTo(...pts[0]); for (const p of pts.slice(1)) x.lineTo(...p); });
  }
  for (const t of ringsT) for (let k = 0; k < radials; k++) {
    const a0 = dirs[k], a1 = dirs[(k + 1) % radials]; const p0 = pt(a0, t), p1 = pt(a1, t); if (!p0 || !p1) continue;
    const am = (a0 + a1 + (k === radials - 1 ? TAU : 0)) / 2; const pm = pt(am, t * 0.86); if (!pm) continue;
    const A = P(...p0), B = P(...p1), C = P(...pm);
    if (Math.abs(A[0] - B[0]) > 600) continue; // não atravessa a emenda das costas
    paths.push((x) => { x.beginPath(); x.moveTo(...A); x.quadraticCurveTo(2 * C[0] - (A[0] + B[0]) / 2, 2 * C[1] - (A[1] + B[1]) / 2, ...B); });
  }
  return paths;
}
Object.assign(FACE_MASKS, {
  v2spider: { skin: PAL.red.base, color: PAL.red.base, cutY: 0.9, noMouth: true,
    draw(x, { P }) { for (const p of webPaths(P, {})) emboss(x, () => p(x), { line: '#15080a', w: 4.2 }); },
    gloss(x, { P, W, H }) { matteAll(x, W, H, 0.08); for (const p of webPaths(P, {})) { x.strokeStyle = '#15080a'; x.lineWidth = 4.2; x.lineCap = 'round'; p(x); x.stroke(); } },
  },
  v2venom: { skin: PAL.venom.base, color: PAL.venom.base, cutY: 0.9, noMouth: true,
    draw(x, { P }) {
      x.lineCap = 'round';
      for (let i = 0; i < 11; i++) { const th = -Math.PI + (i + 0.5) * TAU / 11; x.strokeStyle = 'rgba(70,80,120,0.35)'; x.lineWidth = 10; x.beginPath(); x.moveTo(...P(th, 2.03)); x.bezierCurveTo(...P(th + 0.25, 1.85), ...P(th - 0.2, 1.65), ...P(th + 0.05, 1.45)); x.stroke(); }
    },
    over(x, { P }) { // boca enorme: miolo escuro (os dentes são 3D, kitVenomMouth)
      const up = (t) => { const L = P(-0.86, 1.44), R = P(0.86, 1.44), C = P(0, 1.18); const u = 1 - t; return [u * u * L[0] + 2 * u * t * C[0] + t * t * R[0], u * u * L[1] + 2 * u * t * C[1] + t * t * R[1]]; };
      const lo = (t) => { const L = P(-0.86, 1.44), R = P(0.86, 1.44), C = P(0, 0.86); const u = 1 - t; return [u * u * L[0] + 2 * u * t * C[0] + t * t * R[0], u * u * L[1] + 2 * u * t * C[1] + t * t * R[1]]; };
      x.beginPath(); for (let i = 0; i <= 30; i++) x.lineTo(...up(i / 30)); for (let i = 30; i >= 0; i--) x.lineTo(...lo(i / 30)); x.closePath();
      const [, yA] = P(0, 1.3), [, yB] = P(0, 1.0); const g = x.createLinearGradient(0, yA, 0, yB); g.addColorStop(0, '#12020a'); g.addColorStop(1, '#4a0818');
      x.fillStyle = g; x.fill(); x.strokeStyle = '#000000'; x.lineWidth = 6; x.stroke();
    },
  },
  v2iron: { skin: PAL.crimson.base, color: PAL.crimson.base, cutY: 0.9, noMouth: true,
    draw(x, { P }) {
      x.strokeStyle = 'rgba(70,0,8,0.8)'; x.lineWidth = 4; x.lineCap = 'round';
      x.beginPath(); x.moveTo(...P(0, 2.04)); x.lineTo(...P(0, 1.95)); x.stroke(); // crista
      for (const s of [-1, 1]) { x.beginPath(); x.moveTo(...P(s * 0.95, 2.0)); x.quadraticCurveTo(...P(s * 1.6, 1.75), ...P(s * 1.25, 1.1)); x.stroke(); x.beginPath(); x.moveTo(...P(s * 2.2, 1.95)); x.lineTo(...P(s * 2.3, 1.05)); x.stroke(); }
    },
    gloss(x, { P, W, H }) { void P; void W; void H; },
  },
  v2hulk: { skin: PAL.hulk.base, color: PAL.hulk.base, cutY: 2.2, cutX: Math.PI,
    draw() {},
    over(x, { P, pxH, pxV }) {
      // apaga o sorriso padrão e pinta a careta de dentes cerrados
      x.fillStyle = PAL.hulk.base; x.beginPath(); const [mx, my] = P(0, 1.12); x.ellipse(mx, my, 0.62 * pxH(1.12), 0.36 * pxV, 0, 0, TAU); x.fill();
      const pts = [[-0.42, 1.2], [-0.2, 1.27], [0.2, 1.27], [0.42, 1.2], [0.3, 1.06], [-0.3, 1.06]].map(([t, y]) => P(t, y));
      const path = () => { x.beginPath(); x.moveTo(...pts[0]); x.quadraticCurveTo(...P(0, 1.31), ...pts[3]); x.quadraticCurveTo(...P(0.36, 1.1), ...pts[4]); x.quadraticCurveTo(...P(0, 1.02), ...pts[5]); x.quadraticCurveTo(...P(-0.36, 1.1), ...pts[0]); x.closePath(); };
      path(); x.fillStyle = '#fff8e8'; x.fill();
      x.save(); path(); x.clip(); x.strokeStyle = '#5a3a2a'; x.lineWidth = 4; const [, ym] = P(0, 1.16); x.beginPath(); x.moveTo(P(-0.5, 0)[0], ym); x.lineTo(P(0.5, 0)[0], ym); for (const t of [-0.24, -0.08, 0.08, 0.24]) { x.moveTo(P(t, 0)[0], P(0, 1.3)[1]); x.lineTo(P(t, 0)[0], P(0, 1.0)[1]); } x.stroke(); x.restore();
      path(); x.strokeStyle = '#1f3a10'; x.lineWidth = 7; x.lineJoin = 'round'; x.stroke();
      // testa franzida: sombra verde-escura acima dos olhos
      x.save(); x.globalCompositeOperation = 'multiply';
      for (const s of [-1, 1]) { const [bx, by] = P(s * 0.3, 1.9); const g = x.createRadialGradient(bx, by, 4, bx, by, 110); g.addColorStop(0, 'rgba(40,90,20,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(bx - 120, by - 120, 240, 240); }
      x.restore();
    },
  },
});

// ============================================================
//  Texturas de traje 2.0 (camiseta/tronco)
// ============================================================
function spiderSuitWeb(PT) { // teia do peito e das costas, só na área vermelha
  const P = (th, y) => PT(th, y);
  return [...webPaths(P, { th0: 0, y0: 0.86, yMin: 0.4, yMax: 1.15, spanT: 1.05, spanY: 0.5, radials: 14, ringsT: [0.14, 0.3, 0.48, 0.68, 0.9] }),
    ...webPaths(P, { th0: Math.PI, y0: 0.86, yMin: 0.4, yMax: 1.15, spanT: 1.05, spanY: 0.5, radials: 14, ringsT: [0.14, 0.3, 0.48, 0.68, 0.9] }),
    ...webPaths(P, { th0: -Math.PI, y0: 0.86, yMin: 0.4, yMax: 1.15, spanT: 1.05, spanY: 0.5, radials: 14, ringsT: [0.14, 0.3, 0.48, 0.68, 0.9] })];
}
function drawSpiderEmblem(x, cx, cy, sc, color) {
  x.fillStyle = color; x.strokeStyle = color; x.lineCap = 'round'; x.lineJoin = 'round';
  x.beginPath(); x.ellipse(cx, cy + 8 * sc, 10 * sc, 17 * sc, 0, 0, TAU); x.fill();
  x.beginPath(); x.ellipse(cx, cy - 13 * sc, 8 * sc, 9 * sc, 0, 0, TAU); x.fill();
  x.lineWidth = 4 * sc;
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const y0 = cy - 12 * sc + i * 7 * sc; const up = i < 2;
    x.beginPath(); x.moveTo(cx + s * 7 * sc, y0);
    x.quadraticCurveTo(cx + s * 26 * sc, y0 + (up ? -22 : 4) * sc, cx + s * (30 + i * 2) * sc, y0 + (up ? -4 : 26) * sc); x.stroke();
  }
}
Object.assign(SHIRT_DETAILS, {
  v2spiderSuit(x, d, PT, W, H) {
    x.fillStyle = PAL.red.base; x.fillRect(0, 0, W, H);
    // painéis azuis laterais com borda curva (cintura fina, abre no peito)
    x.fillStyle = PAL.blue.base;
    for (const mid of [-Math.PI / 2, Math.PI / 2]) {
      x.beginPath(); const N = 24;
      for (let i = 0; i <= N; i++) { const y = 0.4 + (i / N) * 0.75; const w = 0.38 + 0.22 * Math.sin((y - 0.4) / 0.75 * Math.PI * 0.8); x.lineTo(...PT(mid - w, y)); }
      for (let i = N; i >= 0; i--) { const y = 0.4 + (i / N) * 0.75; const w = 0.38 + 0.22 * Math.sin((y - 0.4) / 0.75 * Math.PI * 0.8); x.lineTo(...PT(mid + w, y)); }
      x.closePath(); x.fill(); x.strokeStyle = '#10101a'; x.lineWidth = 5; x.stroke();
    }
    for (const p of spiderSuitWeb(PT)) emboss(x, () => p(x), { line: '#15080a', w: 4 });
    x.fillStyle = PAL.blue.base; // azul por cima da teia (a teia é só no vermelho)
    for (const mid of [-Math.PI / 2, Math.PI / 2]) {
      x.beginPath(); const N = 24;
      for (let i = 0; i <= N; i++) { const y = 0.4 + (i / N) * 0.75; const w = 0.36 + 0.22 * Math.sin((y - 0.4) / 0.75 * Math.PI * 0.8); x.lineTo(...PT(mid - w, y)); }
      for (let i = N; i >= 0; i--) { const y = 0.4 + (i / N) * 0.75; const w = 0.36 + 0.22 * Math.sin((y - 0.4) / 0.75 * Math.PI * 0.8); x.lineTo(...PT(mid + w, y)); }
      x.closePath(); x.fill();
    }
    const [cx, cy] = PT(0, 0.86); drawSpiderEmblem(x, cx, cy, 1.5, '#111114');
    for (const th of [Math.PI, -Math.PI]) { const [bx, by] = PT(th, 0.84); drawSpiderEmblem(x, bx, by, 1.9, '#111114'); }
  },
  v2venomSuit(x, d, PT, W, H) {
    x.fillStyle = PAL.venom.base; x.fillRect(0, 0, W, H);
    x.lineCap = 'round';
    for (let i = 0; i < 16; i++) { const th = -Math.PI + (i + 0.3) * TAU / 16; x.strokeStyle = 'rgba(70,80,120,0.3)'; x.lineWidth = 9; x.beginPath(); x.moveTo(...PT(th, 1.12)); x.bezierCurveTo(...PT(th + 0.25, 0.95), ...PT(th - 0.2, 0.7), ...PT(th + 0.1, 0.44)); x.stroke(); }
    // aranha branca grande que abraça o peito (patas descem pelas costelas)
    const [cx, cy] = PT(0, 0.86); x.fillStyle = PAL.snow.base; x.strokeStyle = PAL.snow.base; x.lineJoin = 'round';
    x.beginPath(); x.ellipse(cx, cy - 6, 30, 46, 0, 0, TAU); x.fill();
    x.beginPath(); x.moveTo(cx - 18, cy + 30); x.quadraticCurveTo(cx, cy + 120, cx + 18, cy + 30); x.fill();
    for (const s of [-1, 1]) {
      // patas de cima sobem para os ombros; as de baixo descem pelas costelas (afinando até a ponta)
      for (const [ty, k] of [[-30, 1], [-10, 0.85]]) { x.beginPath(); x.moveTo(cx + s * 22, cy + ty - 6); x.bezierCurveTo(cx + s * 70, cy + ty - 50 * k, cx + s * 110, cy + ty - 70 * k, cx + s * 140, cy + ty - 120 * k); x.lineTo(cx + s * 146, cy + ty - 112 * k); x.bezierCurveTo(cx + s * 110, cy + ty - 40 * k, cx + s * 70, cy + ty - 16 * k, cx + s * 22, cy + ty + 14); x.closePath(); x.fill(); }
      for (const [ty, k] of [[12, 1], [28, 0.85]]) { x.beginPath(); x.moveTo(cx + s * 20, cy + ty - 6); x.bezierCurveTo(cx + s * 70, cy + ty + 20 * k, cx + s * 100, cy + ty + 60 * k, cx + s * 118, cy + ty + 130 * k); x.lineTo(cx + s * 108, cy + ty + 134 * k); x.bezierCurveTo(cx + s * 86, cy + ty + 74 * k, cx + s * 60, cy + ty + 40 * k, cx + s * 16, cy + ty + 16); x.closePath(); x.fill(); }
    }
    for (const th of [Math.PI, -Math.PI]) { const [bx, by] = PT(th, 0.86); drawSpiderEmblem(x, bx, by, 2.0, PAL.snow.base); }
  },
  v2ironChest(x, d, PT, W, H) {
    x.fillStyle = PAL.crimson.base; x.fillRect(0, 0, W, H);
    const panelLine = (pts) => { x.strokeStyle = 'rgba(60,0,8,0.85)'; x.lineWidth = 4; x.lineJoin = 'round'; x.lineCap = 'round'; x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(...PT(...p)) : x.moveTo(...PT(...p)))); x.stroke(); };
    // abdômen dourado em gomos
    x.fillStyle = PAL.gold.base;
    const rr = (th, y, w, h) => { const [a, b] = PT(th - w, y + h), [c, e] = PT(th + w, y - h); const r = 14; x.beginPath(); x.roundRect(Math.min(a, c), Math.min(b, e), Math.abs(c - a), Math.abs(e - b), r); x.fill(); x.strokeStyle = PAL.gold.shade; x.lineWidth = 3; x.stroke(); };
    for (const y of [0.72, 0.62, 0.52]) for (const s of [-1, 1]) rr(s * 0.16, y, 0.13, 0.04);
    rr(0, 0.45, 0.62, 0.03); // cinto
    // peitoral com placas
    for (const s of [-1, 1]) panelLine([[s * 0.06, 1.06], [s * 0.55, 0.98], [s * 0.7, 0.8], [s * 0.36, 0.78], [s * 0.06, 0.8]]);
    panelLine([[-0.06, 0.8], [0.06, 0.8]]);
    for (const s of [-1, 1]) { panelLine([[s * 1.2, 1.05], [s * 1.25, 0.5]]); panelLine([[s * 2.3, 1.05], [s * 2.5, 0.5]]); }
    for (const th of [Math.PI, -Math.PI]) { const [bx, by] = PT(th, 0.82); x.fillStyle = PAL.gold.base; x.beginPath(); x.ellipse(bx, by, 60, 50, 0, 0, TAU); x.fill(); }
    // soquete do reator (o reator é 3D)
    const [cx, cy] = PT(0, 0.9); x.fillStyle = '#3a0408'; x.beginPath(); x.arc(cx, cy, 40, 0, TAU); x.fill();
  },
  v2hulkTorso(x, d, PT, W, H) {
    x.fillStyle = PAL.hulk.base; x.fillRect(0, 0, W, H);
    x.save(); x.globalCompositeOperation = 'multiply';
    const blob = (th, y, rx, ry, a) => { const [cx, cy] = PT(th, y); const g = x.createRadialGradient(cx, cy, 2, cx, cy, Math.max(rx, ry)); g.addColorStop(0, `rgba(40,100,20,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.save(); x.translate(cx, cy); x.scale(rx / Math.max(rx, ry), ry / Math.max(rx, ry)); x.translate(-cx, -cy); x.beginPath(); x.arc(cx, cy, Math.max(rx, ry), 0, TAU); x.fill(); x.restore(); };
    blob(0, 0.78, 20, 120, 0.5); // sulco central
    for (const y of [0.7, 0.6, 0.5]) blob(0, y, 120, 14, 0.4);
    x.restore();
    x.save(); x.globalCompositeOperation = 'screen';
    for (const y of [0.74, 0.64, 0.54]) for (const s of [-1, 1]) { const [cx, cy] = PT(s * 0.14, y); const g = x.createRadialGradient(cx, cy - 6, 2, cx, cy, 40); g.addColorStop(0, 'rgba(120,200,80,0.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(cx - 50, cy - 50, 100, 100); }
    x.restore();
  },
  v2hoodie(x, d, PT, W, H) { // moletom: zíper, bolso pintado só como sombra (o bolso é 3D)
    const zip = d.zip || '#a8acb2';
    x.strokeStyle = 'rgba(0,0,0,0.55)'; x.lineWidth = 9; x.beginPath(); x.moveTo(...PT(0, 1.12)); x.lineTo(...PT(0, 0.42)); x.stroke();
    x.strokeStyle = zip; x.lineWidth = 3; x.setLineDash([5, 4]); x.beginPath(); x.moveTo(...PT(0, 1.1)); x.lineTo(...PT(0, 0.44)); x.stroke(); x.setLineDash([]);
    const [zx, zy] = PT(0, 1.02); x.fillStyle = zip; x.beginPath(); x.roundRect(zx - 7, zy - 4, 14, 26, 5); x.fill();
    // costuras dos ombros
    x.strokeStyle = 'rgba(255,255,255,0.08)'; x.lineWidth = 2; x.setLineDash([6, 5]);
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(...PT(s * 0.3, 1.1)); x.lineTo(...PT(s * 1.3, 0.98)); x.stroke(); }
    x.setLineDash([]);
  },
});
SHIRT_GLOSS.v2spiderSuit = (x, d, PT, W, H) => { matteAll(x, W, H, 0.08); for (const p of spiderSuitWeb(PT)) { x.strokeStyle = '#15080a'; x.lineWidth = 4; x.lineCap = 'round'; p(x); x.stroke(); } };
SHIRT_GLOSS.v2ironChest = (x, d, PT, W, H) => { void x; void d; void PT; void W; void H; };
SHIRT_GLOSS.v2hoodie = (x, d, PT, W, H) => { matteAll(x, W, H, 0.12); };

// ============================================================
//  PEÇAS DO KIT
// ============================================================
// lathe simples (perfil [r, y]) com fundo/topo opcionais
// (perfil sempre de baixo para cima: é o sentido que deixa a face de fora visível no three)
const lathe = (pts, n = 24, phiStart = 0, phiLength = TAU) => { const p = pts[0][1] > pts[pts.length - 1][1] ? [...pts].reverse() : pts; return new THREE.LatheGeometry(p.map(([r, y]) => new V2(Math.max(0.001, r), y)), seg(n), phiStart, phiLength); };
// barra arredondada (anel com seção redonda achatada) — punhos, barras, cintos
const band = (r, tube, n = 28) => { const t = new THREE.TorusGeometry(r, tube, seg(8), seg(n)); t.rotateX(Math.PI / 2); return t; };

Object.assign(PARTS, {
  // ---- corpo: troca shorts-caixa + gola por um quadril liso que emenda tronco e pernas; mangas e pernas anatômicas ----
  kitSuit(o, rig) {
    const g = new THREE.Group();
    if (o.pelvis !== false) {
      rig.shorts.visible = false;
      const pm = o.pelvisColor ? kmat(o.pelvisColor) : rig.pantsM;
      const hip = M(lathe([[0.0, 0.25], [0.22, 0.26], [0.33, 0.3], [0.405, 0.38], [0.45, 0.47], [0.47, 0.56], [0.465, 0.6]], 40), pm, g, 0.012); hip.scale.z = 0.85;
    }
    if (o.collar === false) rig.collar.visible = false;
    else if (o.collarColor) rig.collar.material = kmat(o.collarColor);
    if (o.sleeves) { // manga justa: ombro abaulado → cotovelo → punho (sem cilindro reto)
      const sm = o.sleeveTex ? kmat('#ffffff', { map: resolveTex(o.sleeveTex, rig), glossAlpha: true }) : (o.sleeveColor ? kmat(o.sleeveColor) : rig.sleeveM);
      const long = o.sleeves !== 'short';
      const CAk = caraOn(); // ombro mais redondo (cara.js): cúpula mais cheia + inclinação aplicada abaixo
      const topOld = long ? [[0.0, 0.11], [0.1, 0.1], [0.162, 0.05]] : [[0.0, 0.11], [0.1, 0.1], [0.165, 0.05]];
      const topNew = long ? [[0.0, 0.128], [0.08, 0.12], [0.138, 0.085], [0.168, 0.03]] : [[0.0, 0.128], [0.08, 0.12], [0.14, 0.085], [0.17, 0.03]];
      const prof = [...(CAk ? topNew : topOld), ...(long ? [[0.176, -0.04], [0.162, -0.2], [0.146, -0.36], [0.142, -0.46], [0.13, -0.47]]
        : [[0.178, -0.04], [0.172, -0.14], [0.168, -0.2], [0.15, -0.21]])];
      rig.sleeveParts.forEach((sp, i) => {
        hideAll(sp); if (long && sp.arm) sp.arm.visible = false;
        const slG = lathe(prof.map(([r, y]) => [r * (o.sleeveScale || 1), y]), 22); if (CAk) roundShoulder(slG, i === 0 ? -1 : 1, seg(22), 0.176 * (o.sleeveScale || 1));
        const sl = M(slG, sm, rig.arms[i], 0.012); sl.name = 'manga2';
        if (o.cuff) { const c = M(band(long ? 0.138 : 0.162, 0.026, 22), kmat(o.cuff), rig.arms[i], 0.006); c.position.y = long ? -0.46 : -0.2; }
      });
    }
    if (o.legs) { // perna justa com joelho sutil, termina dentro da bota/tênis
      const lm = o.legTex ? kmat('#ffffff', { map: resolveTex(o.legTex, rig), glossAlpha: true }) : (o.legColor ? kmat(o.legColor) : rig.pantsM);
      const e = o.legEnd || -0.34; // termina dentro da bota (−0.34) ou logo acima do tênis (−0.25)
      const geo = lathe([[0.0, 0.08], [0.11, 0.07], [0.158, 0.02], [0.162, -0.08], [0.152, -0.18], [0.155, Math.max(e + 0.04, -0.24)], [0.148, e + 0.02], [0.14, e]], 18);
      for (const leg of rig.legs) { M(geo, lm, leg, 0.01).name = 'perna2'; if (o.ankle) { const c = M(band(0.142, 0.026, 18), kmat(o.ankle), leg, 0.006); c.position.y = e + 0.015; } }
    }
    return g;
  },
  // ---- botas: cano arredondado + pé de brinquedo + sola com bevel; biqueira opcional ----
  kitBoots(o, rig) {
    const tex = o.tex ? resolveTex(o.tex, rig) : null;
    const m = tex ? kmat('#ffffff', { map: tex, glossAlpha: true }) : kmat(o.color || '#222'), sole = kmat(o.sole || '#1a1a1a', { k: 0.05 }), toe = o.toe ? kmat(o.toe) : null;
    const shaftG = lathe([[0.0, -0.1], [0.12, -0.11], [0.166, -0.16], [0.17, -0.26], [0.168, -0.33]], 18);
    const footG = new THREE.SphereGeometry(0.175, seg(20), seg(14)); const soleG = lathe([[0.0, -0.025], [0.15, -0.026], [0.172, -0.012], [0.176, 0.006], [0.165, 0.024], [0.0, 0.025]], 22);
    for (const leg of rig.legs) {
      if (o.shaft !== false) { const sh = M(shaftG, m, leg, 0.01); sh.name = 'bota'; }
      const f = M(footG, m, leg, 0.01); f.position.set(0, -0.35, 0.07); f.scale.set(1.02, 0.62, 1.42);
      const s = M(soleG, sole, leg, 0.006); s.position.set(0, -0.425, 0.07); s.scale.set(1.02, 1, 1.45);
      if (toe) { const t = M(new THREE.SphereGeometry(0.12, seg(14), seg(10), 0, TAU, 0, Math.PI / 2), toe, leg, 0.006); t.position.set(0, -0.37, 0.22); t.rotation.x = 1.25; t.scale.set(1.15, 1, 0.75); }
      if (o.cuff) { const c = M(band(0.172, 0.03, 20), kmat(o.cuff), leg, 0.006); c.position.y = -0.11; }
    }
    return null;
  },
  // ---- tênis chunky: cabedal, solado alto em 2 tons, faixa lateral ----
  kitSneakers(o, rig) {
    const up = kmat(o.color || '#f4f4f4'), sole = kmat(o.sole || '#e6e2da', { k: 0.04 }), acc = kmat(o.accent || '#d81e2a');
    const upG = new THREE.SphereGeometry(0.17, seg(20), seg(14)); const soleG = lathe([[0.0, -0.04], [0.15, -0.041], [0.176, -0.025], [0.18, 0.0], [0.172, 0.035], [0.0, 0.036]], 22);
    const stripeG = new THREE.TorusGeometry(0.11, 0.014, seg(6), seg(14), Math.PI * 0.75);
    for (const leg of rig.legs) {
      const u = M(upG, up, leg, 0.01); u.position.set(0, -0.34, 0.07); u.scale.set(1.0, 0.66, 1.45);
      const s = M(soleG, sole, leg, 0.006); s.position.set(0, -0.43, 0.075); s.scale.set(1.04, 1, 1.5);
      for (const sx of [-1, 1]) { const st = M(stripeG, acc, leg, 0); st.position.set(sx * 0.163, -0.355, 0.05); st.rotation.set(0, Math.PI / 2, 2.6); st.scale.set(1.4, 0.55, 1); } // faixa curva nas duas laterais
      const col = M(band(0.13, 0.03, 18), kmat(o.collar || o.color || '#f4f4f4'), leg, 0.005); col.position.y = -0.24;
    }
    return null;
  },
  // ---- luvas: punho em sino + mão com volume; finish pela receita ----
  kitGloves(o, rig) {
    const tex = o.tex ? resolveTex(o.tex, rig) : null;
    const gm = tex ? kmat('#ffffff', { map: tex, glossAlpha: true }) : kmat(o.color || '#ffffff');
    const cuffG = lathe([[0.122, -0.36], [0.14, -0.42], [0.16, -0.47], [0.158, -0.49], [0.13, -0.49]], 20);
    rig.fists.forEach(({ fist, thumb }, i) => {
      if (o.hands && !o.hands.includes(i)) return; // 0 = mão direita, 1 = esquerda
      fist.material = gm; thumb.material = gm; fist.scale.multiplyScalar(o.scale || 1.06);
      for (const c of [...fist.children]) if (c.isMesh && c.geometry && c.geometry.type === 'OctahedronGeometry') c.visible = false;
      if (o.cuff !== false) M(cuffG, o.cuffColor ? kmat(o.cuffColor) : gm, rig.arms[i], 0.008);
      if (o.claws) { // garrinhas curtas fundidas numa malha só por mão
        const parts = []; for (const dx of [-0.07, 0, 0.07]) { const c = new THREE.ConeGeometry(0.022, 0.1, 5); c.rotateX(Math.PI / 2 + 0.5); c.translate(dx, -0.62, 0.14); parts.push(c); }
        M(mergeGeometries(parts), kmat(o.claws, { k: 0.05 }), rig.arms[i], 0);
      }
    });
    return null;
  },
  // ---- volume muscular (Hulk, Venom): peitoral, deltoides, braço grosso e punho maior ----
  kitMuscle(o, rig) {
    const k = o.size || 1, g = new THREE.Group(); const m = o.color ? kmat(o.color) : (o.useShirt ? rig.shirtM : rig.skinM);
    for (const s of [-1, 1]) { const p = M(new THREE.SphereGeometry(0.2 * k, seg(20), seg(14)), m, g, 0.01); p.position.set(s * 0.17, 0.9, 0.3 + 0.02 * k); p.scale.set(1.15, 0.78, 0.62); }
    const dm = o.deltColor ? kmat(o.deltColor) : m;
    rig.arms.forEach((piv, i) => {
      const d = M(new THREE.SphereGeometry(0.2 * k, seg(18), seg(14)), dm, piv, 0.01); d.position.set(0, -0.02, 0); d.scale.set(1.05, 0.95, 1.05);
      const sp = rig.sleeveParts[i]; if (sp && sp.arm) sp.arm.scale.set(1 + 0.22 * k, 1, 1 + 0.22 * k);
      const f = rig.fists[i]; f.fist.scale.multiplyScalar(1 + 0.28 * k); f.fist.position.y -= 0.03 * k; f.thumb.position.y -= 0.03 * k;
    });
    if (o.brows) for (const b of rig.brows) { b.scale.set(1.25, 1.7, 1.2); b.rotateZ((b.position.x < 0 ? 1 : -1) * 0.12); b.position.y -= 0.025; }
    return g;
  },
  // ---- shorts rasgado (Hulk): barra em zigue-zague ----
  kitTornShorts(o, rig) {
    rig.shorts.visible = false;
    const geo = new THREE.CylinderGeometry(0.445, 0.5, 0.36, 36, 3, true); const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < -0.17) { const a = Math.atan2(p.getZ(i), p.getX(i)); const j = Math.round((a + Math.PI) / TAU * 36); p.setY(i, y + (j % 2 ? 0.06 : -0.02) + 0.02 * Math.sin(a * 5)); } }
    geo.computeVertexNormals();
    const g = new THREE.Group(); const m = kmat(o.color || PAL.purple.base); m.side = THREE.DoubleSide;
    const s = M(geo, m, g, 0); s.position.y = 0.44; s.scale.z = 0.85;
    const top = M(lathe([[0.0, 0.55], [0.3, 0.56], [0.43, 0.59], [0.452, 0.62], [0.44, 0.64]], 36), m, g, 0); top.scale.z = 0.85;
    const w = M(band(0.455, 0.03, 36), kmat(o.band || PAL.purple.shade), g, 0); w.position.y = 0.6; w.scale.z = 0.85;
    return g;
  },
  // ---- armadura (Homem de Ferro): ombreiras, reator brilhante, manoplas, cinto e joelheiras ----
  kitArmor(o, rig) {
    const g = new THREE.Group(); const red = kmat(o.color || PAL.crimson.base), gold = kmat(o.gold || PAL.gold.base);
    // reator: disco que brilha (não recebe luz) + anel dourado
    const zf = torsoR(0.9) * 0.85;
    const glow = new THREE.Mesh(new THREE.CircleGeometry(0.07, seg(24)), new THREE.MeshBasicMaterial({ color: PAL.arc.base })); glow.position.set(0, 0.9, zf + 0.022); g.add(glow);
    const core = new THREE.Mesh(new THREE.CircleGeometry(0.035, seg(16)), new THREE.MeshBasicMaterial({ color: PAL.arc.glow })); core.position.set(0, 0.9, zf + 0.026); g.add(core);
    const ring = M(new THREE.TorusGeometry(0.075, 0.018, seg(8), seg(24)), gold, g, 0); ring.position.set(0, 0.9, zf + 0.018);
    const belt = M(band(0.47, 0.035, 40), gold, g, 0); belt.position.y = 0.585; belt.scale.z = 0.85;
    rig.arms.forEach((piv) => {
      const sh = M(new THREE.SphereGeometry(0.215, seg(20), seg(12), 0, TAU, 0, Math.PI * 0.55), red, piv, 0.01); sh.position.y = -0.05; sh.scale.set(1.02, 0.85, 1.02);
      const rim = M(band(0.2, 0.018, 24), gold, piv, 0); rim.position.y = -0.065;
      const fore = M(lathe([[0.15, -0.3], [0.158, -0.36], [0.168, -0.44], [0.17, -0.47], [0.15, -0.475]], 20), red, piv, 0.008); fore.name = 'manopla';
    });
    for (const leg of rig.legs) { const kn = M(new THREE.SphereGeometry(0.07, seg(12), seg(10)), gold, leg, 0); kn.position.set(0, -0.06, 0.135); kn.scale.set(1.2, 1, 0.55); }
    return g;
  },
  // ---- lentes de máscara integradas (Homem-Aranha, Venom, Homem de Ferro) ----
  kitLenses(o, rig) {
    if (rig.brows) rig.brows.forEach((b) => (b.visible = false));
    rig.eyes.forEach((e) => (e.visible = false));
    for (const t of rig.tuft) t.visible = false;
    const g = new THREE.Group();
    const lensM = o.emissive ? new THREE.MeshBasicMaterial({ color: o.color || '#ffffff' }) : kmat(o.color || '#f6f8fc', { k: 0.25 });
    const frameM = o.frame ? kmat(o.frame, { k: 0.02 }) : null;
    const geos = [], fgeos = [];
    for (const side of [-1, 1]) {
      const base = { th0: side * (o.th || 0.34), y0: o.y || 1.7, w: o.w || 0.17, h: o.h || 0.2, tilt: (o.tilt || 0) * side * -1, side: 1, tips: (o.tips || []).map(([a, k, p]) => [side > 0 ? a : Math.PI - a, k, p]) };
      base.side = 1; // espelho já resolvido nas pontas/inclinação
      const lift = o.lift || 0;
      if (frameM) fgeos.push(headPatch(lensOutline({ ...base, scale: 1 + (o.frameW || 0.2) }), { off0: 0.002 + lift * 0.6, off1: 0.022 + lift * 0.6, edge: 0.4 }));
      geos.push(headPatch(lensOutline(base), { off0: (frameM ? 0.014 : 0.004) + lift, off1: (frameM ? 0.036 : 0.03) + lift, edge: 0.55 }));
    }
    M(mergeGeometries(geos), lensM, g, 0).name = 'lentes';
    if (frameM) M(mergeGeometries(fgeos), frameM, g, 0).name = 'moldura';
    return onHead(g);
  },
  // ---- placa do rosto (Homem de Ferro): segue a cabeça, borda almofadada; o focinho atravessa ----
  kitFaceplate(o, rig) {
    const g = new THREE.Group();
    const L = [[0.0, 1.97], [0.24, 1.96], [0.44, 1.91], [0.6, 1.8], [0.66, 1.62], [0.62, 1.42], [0.48, 1.22], [0.28, 1.1], [0.0, 1.07]];
    const pts = [...L, ...L.slice(1, -1).reverse().map(([t, y]) => [-t, y])];
    const fill = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; for (let k = 0; k < 4; k++) fill.push([a[0] + (b[0] - a[0]) * k / 4, a[1] + (b[1] - a[1]) * k / 4]); }
    M(headPatch(fill, { off0: 0.003, off1: 0.03, edge: 0.18, rings: 8 }), kmat(o.color || PAL.gold.base), g, 0).name = 'placa';
    return onHead(g);
  },
  // ---- boca do Venom: dentes 3D fundidos numa malha (miolo escuro é pintado na máscara) ----
  kitVenomMouth(o, rig) {
    const g = new THREE.Group(); const parts = [];
    const curve = (t, cy) => { const u = 1 - t; const th = u * u * -0.86 + t * t * 0.86, y = u * u * 1.44 + 2 * u * t * cy + t * t * 1.44; return [th, y]; };
    const add = (n, cy, dir, len) => {
      for (let i = 1; i < n; i++) {
        const t = i / n; const [th, y] = curve(t, cy); const p = headPoint(th, y, 0.006), nn = headNormal(th, y);
        const L = len * (0.65 + 0.35 * Math.sin(Math.PI * t));
        const c = new THREE.ConeGeometry(0.034 * (0.8 + 0.2 * Math.sin(Math.PI * t)), L, 6); c.translate(0, -L / 2, 0);
        const q = new THREE.Quaternion().setFromUnitVectors(new V3(0, -1, 0), new V3(0, dir, 0).addScaledVector(nn, 0.25).normalize());
        c.applyQuaternion(q); c.translate(p.x, p.y, p.z); parts.push(c);
      }
    };
    add(15, 1.18, -1, 0.11); add(13, 0.86, 1, 0.09);
    M(mergeGeometries(parts), kmat('#f8f6ee', { k: 0.12 }), g, 0).name = 'dentes';
    return onHead(g);
  },
  // ---- cabeça: recolore focinho/orelha-interna para combinar com máscara ----
  kitHeadTint(o, rig) {
    if (o.snout) { rig.snoutM.color.set(o.snout); if (rig.snoutM.emissive) { rig.snoutM.emissive.set(o.snout).multiplyScalar(0.18); rig.snoutM.userData.baseEmissive = rig.snoutM.emissive.clone(); } }
    if (o.earIn) { rig.earInM.color.set(o.earIn); if (rig.earInM.emissive) { rig.earInM.emissive.set(o.earIn).multiplyScalar(0.15); rig.earInM.userData.baseEmissive = rig.earInM.emissive.clone(); } }
    if (o.snoutFinish) tagFinish(rig.snoutM, o.snoutFinish);
    if (o.faceGloss) rig.faceM.userData.glossAlpha = true;
    if (o.shirtGloss) rig.shirtM.userData.glossAlpha = true;
    return null;
  },
  // ---- moletom (Matheus): tronco um pouco mais cheio, barra canelada, bolso canguru 3D, punhos ----
  kitHoodie(o, rig) {
    const g = new THREE.Group(); rig.torso.scale.set(1.05, 1.0, 0.85 * 1.06);
    const knit = kmat(o.rib || '#101013', { k: 0.05 });
    const hem = M(band(torsoR(0.43) * 1.05 + 0.005, 0.045, 40), knit, g, 0.006); hem.position.y = 0.435; hem.scale.z = 0.86;
    const pocketPts = []; for (let i = 0; i <= 6; i++) { const y = 0.5 + i * 0.035; pocketPts.push([torsoR(y) * 1.05 + 0.02 - (i === 0 || i === 6 ? 0.012 : 0), y]); }
    if (o.pocket !== false) { const pk = M(lathe(pocketPts, 14, -0.62, 1.24), kmat(o.color || '#1a1a1d'), g, 0); pk.scale.z = 0.86 * 1.0; }
    return g;
  },
  // ---- camiseta (Felipe): barra dobrada e gola canelada; shorts esportivo com bainha arredondada e faixas ----
  kitTee(o, rig) {
    const g = new THREE.Group(); rig.torso.scale.set(1.03, 1.0, 0.85 * 1.03);
    const hem = M(band(torsoR(0.43) * 1.03 + 0.005, 0.03, 40), kmat(o.color || '#2c2c30'), g, 0); hem.position.y = 0.43; hem.scale.z = 0.86;
    if (o.shorts) {
      rig.shorts.visible = false;
      const sm = kmat(o.shorts);
      if (sculptOn()) { // fundo arredondado + perninha do shorts presa em cada perna (acompanha o passo)
        const sh = M(shortsGeo(seg(40)), sm, g, 0.012); sh.scale.z = 0.86; sh.name = 'shorts2';
        const lg = shortsLegGeo(seg(20)); for (const leg of rig.legs) { const l = M(lg, sm, leg, 0.01); l.name = 'shorts-perna'; }
      } else {
      const sh = M(lathe([[0.0, 0.6], [0.3, 0.6], [0.44, 0.59], [0.455, 0.5], [0.47, 0.38], [0.475, 0.3], [0.46, 0.27], [0.43, 0.27]], 40), sm, g, 0.012); sh.scale.z = 0.86;
      }
      if (o.stripe) { const st = kmat(o.stripe); for (const s of [-1, 1]) { const p = M(lathe([[0.458, 0.58], [0.472, 0.45], [0.48, 0.3]], 4, s > 0 ? Math.PI / 2 - 0.05 : -Math.PI / 2 - 0.05, 0.1), st, g, 0); p.scale.z = 0.86; p.scale.x = 1.01; } }
    }
    return g;
  },
  // ---- fone no pescoço (Felipe): arco atrás + conchas no peito ----
  kitNeckPhones(o, rig) {
    const g = new THREE.Group(); const m = kmat(o.color || '#1c1c20'), acc = kmat(o.accent || PAL.teal.base);
    const arc = M(new THREE.TorusGeometry(0.3, 0.03, seg(8), seg(28), Math.PI * 1.15), m, g, 0); arc.rotation.set(Math.PI / 2, 0, Math.PI * 0.42 + Math.PI); arc.position.y = 1.13; arc.scale.set(1, 0.86, 1);
    for (const s of [-1, 1]) {
      const cup = new THREE.Group(); cup.position.set(s * 0.2, 1.06, torsoR(1.06) * 0.88 + 0.04); cup.rotation.set(-1.0, s * 0.45, 0); g.add(cup);
      M(lathe([[0.0, -0.035], [0.08, -0.034], [0.1, -0.02], [0.102, 0.012], [0.09, 0.03], [0.0, 0.032]], 18), m, cup, 0.006);
      const r = M(band(0.088, 0.012, 18), acc, cup, 0); r.position.y = 0.03;
    }
    return g;
  },
});

// ---------- olhos 2.0: córnea de verniz por cima (só Alta e prévias): reflexo de estúdio de verdade no olho ----------
export function addCornea(rig) {
  if (!(rig.ts > 1 || vinylFull())) return;
  const m = toon('#000000', { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }); m.userData.vinylKind = [1.4, 2.2, 0, 0];
  for (const e of rig.eyes) {
    const c = new THREE.Mesh(new THREE.SphereGeometry(0.142, seg(20), seg(12), 0, TAU, 0, Math.PI * 0.42), m);
    c.rotation.x = Math.PI / 2; c.scale.set(0.96, 1.21, 0.62); c.position.z = 0.004; c.renderOrder = 3; c.name = 'cornea'; e.add(c);
  }
}
export { webTex };
if (v2On()) MODEL_HOOKS.push((rig) => addCornea(rig));
// helpers internos do kit, para os lotes seguintes (kit2.js)
export const KIT = { M, onHead, smooth, hideAll, ktex, emboss, matteAll, resolveTex, lathe, band, webPaths, drawSpiderEmblem };
