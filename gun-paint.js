// Pintura de skin de arma (caixote). Não mexe na camuflagem de abates: quem equipa skin, a camuflagem da partida espera.
import * as THREE from 'three';
import { toon, outline, canvasTex, drawLogo } from './docao.js';
import { resetWeaponCamo } from './weapon-camo.js';

const TEX = 64;

function rgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function paintPixels(ctx, colorAt) {
  const image = ctx.createImageData(TEX, TEX);
  const data = image.data;
  for (let y = 0; y < TEX; y++) {
    for (let x = 0; x < TEX; x++) {
      const c = colorAt(x, y);
      const i = (y * TEX + x) * 4;
      data[i] = c[0]; data[i + 1] = c[1]; data[i + 2] = c[2]; data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
}

function makeTex(draw) {
  const c = document.createElement('canvas');
  c.width = c.height = TEX;
  paintPixels(c.getContext('2d'), draw);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.repeat.set(2, 2);
  tex.needsUpdate = true;
  return tex;
}

const G1 = rgb('#243018'), G2 = rgb('#3d5228'), G3 = rgb('#5c7340'), G4 = rgb('#1a2412');
const camoTex = makeTex((x, y) => {
  const n = Math.sin(x * 0.55 + y * 0.2) + Math.cos(y * 0.48 - x * 0.15) + Math.sin((x + y) * 0.22);
  if (n > 1.1) return G3;
  if (n > 0.15) return G2;
  if (n > -0.7) return G1;
  return G4;
});

const R1 = rgb('#3e2416'), R2 = rgb('#8a4a28'), R3 = rgb('#c46a32'), R4 = rgb('#d8a15a');
const rustTex = makeTex((x, y) => {
  const n = Math.sin(x * 0.9 + y * 0.35) * Math.cos(y * 0.7 + x * 0.2);
  if (n > 0.45) return R4;
  if (n > 0.05) return R3;
  if (n > -0.35) return R2;
  return R1;
});

const W1 = rgb('#0c3044'), W2 = rgb('#147a92'), W3 = rgb('#2eb8a0'), W4 = rgb('#f4f7f2');
const wavesTex = makeTex((x, y) => {
  const t = (y / TEX + Math.sin(x / 7) * 0.08) % 1;
  const u = t < 0 ? t + 1 : t;
  if (u < 0.12) return W4;
  if (u < 0.4) return W2;
  if (u < 0.62) return W3;
  return W1;
});

const rainbowTex = makeTex((x) => {
  const c = new THREE.Color().setHSL((x / TEX) % 1, 0.82, 0.52);
  return [Math.round(c.r * 255), Math.round(c.g * 255), Math.round(c.b * 255)];
});

const O1 = rgb('#0c0c10'), O2 = rgb('#1a1a20'), O3 = rgb('#3a2158'), O4 = rgb('#b388ff');
const obsidianTex = makeTex((x, y) => {
  const n = Math.sin(x * 0.72 + y * 0.18) + Math.cos(y * 0.58 - x * 0.36);
  const vein = (x + y * 2) % 17 < 2;
  if (vein && n > -0.2) return O4;
  if (n > 0.75) return O3;
  if (n > -0.15) return O2;
  return O1;
});

const J1 = rgb('#e2a23c'), J2 = rgb('#c47a22'), J3 = rgb('#1a120c'), J4 = rgb('#f0c56a');
const ONCA = [[10, 14], [30, 8], [48, 18], [16, 34], [38, 30], [54, 40], [8, 52], [28, 50], [46, 54]];
const oncaTex = makeTex((x, y) => {
  for (const [cx, cy] of ONCA) {
    const d = Math.hypot(x - cx, y - cy);
    if (d < 2.6) return J4;
    if (d < 5.1) return J3;
  }
  return Math.sin(x * 0.31) * Math.cos(y * 0.27) > 0 ? J1 : J2;
});

function cheersTex() {
  const c = document.createElement('canvas');
  c.width = c.height = TEX;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, TEX, TEX);
  g.addColorStop(0, '#ff5a46');
  g.addColorStop(0.42, '#d8261c');
  g.addColorStop(1, '#7a100c');
  x.fillStyle = g;
  x.fillRect(0, 0, TEX, TEX);
  x.fillStyle = '#ffd7cf';
  x.fillRect(0, 0, TEX, 3);
  drawLogo(x, TEX / 2, TEX * 0.56, TEX * 0.42, '#fff6e8', '#4a0c08');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.repeat.set(2, 2);
  tex.needsUpdate = true;
  return tex;
}

function gemTex(base, light, dark) {
  const B = rgb(base), L = rgb(light), D = rgb(dark);
  return makeTex((x, y) => {
    const edge = x % 21 < 2 || y % 21 < 2;
    if (edge) return D;
    return ((Math.floor(x / 21) + Math.floor(y / 21)) % 2 === 0) ? L : B;
  });
}
const sapphireTex = gemTex('#1d4ed8', '#d7e6ff', '#0c1c4d');
const emeraldTex = gemTex('#0f9d58', '#d8ffe8', '#084028');
const rubyTex = gemTex('#d0123a', '#ffd0d8', '#4a0818');

function loreTex() {
  const c = document.createElement('canvas');
  c.width = c.height = TEX;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, TEX, TEX);
  g.addColorStop(0, '#f6e7a8');
  g.addColorStop(0.5, '#e2b34a');
  g.addColorStop(1, '#a56b2f');
  x.fillStyle = g;
  x.fillRect(0, 0, TEX, TEX);
  x.fillStyle = '#1f8f4a';
  for (const [cx, cy, r] of [[14, 18, 7], [34, 12, 5], [48, 28, 8], [22, 40, 6], [40, 48, 7]]) {
    x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill();
  }
  drawLogo(x, TEX / 2, TEX * 0.62, TEX * 0.28, '#fff6e8', '#4a3010');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.repeat.set(2, 2);
  tex.needsUpdate = true;
  return tex;
}

// ---------- Passe de Batalha · Ano do Porco 🏮 ----------
function canvasPaint(draw) {
  const c = document.createElement('canvas');
  c.width = c.height = TEX;
  draw(c.getContext('2d'), TEX);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.repeat.set(2, 2);
  tex.needsUpdate = true;
  return tex;
}
// XMas Pack: laca vermelha, fitas verdes de bengala doce, neve e azevinho.
const natalTex = canvasPaint((x, S) => {
  const base = x.createLinearGradient(0, 0, S, S);
  base.addColorStop(0, '#c62832'); base.addColorStop(0.55, '#a41122'); base.addColorStop(1, '#721020');
  x.fillStyle = base; x.fillRect(0, 0, S, S);
  x.save(); x.translate(S / 2, S / 2); x.rotate(-Math.PI / 4);
  for (let p = -S * 2; p <= S * 2; p += 25) {
    x.fillStyle = '#17613b'; x.fillRect(p - 8, -S * 2, 16, S * 4);
    x.fillStyle = '#f4ead7'; x.fillRect(p - 2, -S * 2, 4, S * 4);
    x.fillStyle = '#2e8750'; x.fillRect(p + 5, -S * 2, 2, S * 4);
  }
  x.restore();
  for (const [cx, cy] of [[12, 13], [43, 40]]) {
    x.save(); x.translate(cx, cy); x.rotate(-0.42);
    x.fillStyle = '#0d482f';
    for (const [dx, dy, angle] of [[-5, -3, -0.75], [1, -6, 0.6], [-1, 2, -0.15], [6, -1, 0.85]]) {
      x.save(); x.translate(dx, dy); x.rotate(angle); x.beginPath(); x.ellipse(0, 0, 3, 7, 0, 0, Math.PI * 2); x.fill(); x.restore();
    }
    x.fillStyle = '#f1d27b'; x.fillRect(-1, -2, 2, 10);
    x.fillStyle = '#f13b3b';
    for (const [bx, by] of [[4, 3], [7, 5], [2, 7]]) { x.beginPath(); x.arc(bx, by, 2, 0, Math.PI * 2); x.fill(); }
    x.fillStyle = '#fff0d5'; x.beginPath(); x.arc(3.5, 2.5, 0.7, 0, Math.PI * 2); x.fill();
    x.restore();
  }
  x.fillStyle = '#fffaf0';
  for (const [sx, sy, r] of [[5, 31, 1.3], [27, 8, 1], [56, 18, 1.4], [31, 54, 1.3], [51, 59, 0.9], [19, 43, 0.8]]) {
    x.beginPath(); x.arc(sx, sy, r, 0, Math.PI * 2); x.fill();
  }
  x.strokeStyle = '#fffaf0'; x.lineWidth = 1.3; x.lineCap = 'round';
  for (const [sx, sy] of [[28, 28], [56, 49]]) {
    x.beginPath(); x.moveTo(sx - 3, sy); x.lineTo(sx + 3, sy); x.moveTo(sx, sy - 3); x.lineTo(sx, sy + 3);
    x.moveTo(sx - 2, sy - 2); x.lineTo(sx + 2, sy + 2); x.moveTo(sx + 2, sy - 2); x.lineTo(sx - 2, sy + 2); x.stroke();
  }
});
const candyBarrelTex = canvasPaint((x, S) => {
  x.fillStyle = '#17613b'; x.fillRect(0, 0, S, S);
  x.save(); x.translate(S / 2, S / 2); x.rotate(-0.62);
  for (let p = -S; p < S * 2; p += 19) { x.fillStyle = '#d9282d'; x.fillRect(p, -S, 9, S * 3); x.fillStyle = '#fff4df'; x.fillRect(p + 9, -S, 5, S * 3); }
  x.restore();
  x.fillStyle = '#f0cc76'; x.fillRect(0, 4, S, 2); x.fillRect(0, S - 6, S, 2);
});
candyBarrelTex.repeat.set(1, 1);
function cloud(x, cx, cy, r, color) { // nuvenzinha da sorte: três arcos e um rabinho em espiral
  x.strokeStyle = color; x.lineWidth = 2; x.beginPath();
  x.arc(cx - r, cy, r * 0.7, Math.PI, 0); x.arc(cx + r * 0.3, cy - r * 0.2, r * 0.9, Math.PI, 0); x.arc(cx + r * 1.4, cy, r * 0.6, Math.PI, 0.4);
  x.stroke(); x.beginPath(); x.arc(cx - r * 1.2, cy + r * 0.5, r * 0.35, 0, Math.PI * 1.6); x.stroke();
}
// Laca Imperial: vermelho laqueado, filetes e nuvens douradas
const lacaTex = canvasPaint((x, S) => {
  const g = x.createLinearGradient(0, 0, 0, S); g.addColorStop(0, '#e2382c'); g.addColorStop(0.5, '#b3121b'); g.addColorStop(1, '#7a0a10');
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  x.fillStyle = '#f2c14e'; x.fillRect(0, 2, S, 2); x.fillRect(0, S - 4, S, 2);
  cloud(x, 18, 24, 6, '#f2c14e'); cloud(x, 46, 46, 6, '#f2c14e');
});
// Jade Celestial: verde de jade com veios claros
const JA = rgb('#0f7a52'), JB = rgb('#22a06b'), JC = rgb('#6fd3a2'), JD = rgb('#d8f5e6');
const jadeTex = makeTex((x, y) => {
  const n = Math.sin(x * 0.21 + Math.sin(y * 0.17) * 2.2) + 0.6 * Math.cos(y * 0.33 - x * 0.12);
  if (Math.abs(n - 0.9) < 0.07) return JD;
  if (n > 0.6) return JC;
  if (n > -0.3) return JB;
  return JA;
});
// Bombinha: rolinho de bombinha vermelha com faixas douradas e o 福 da sorte
const bombinhaTex = canvasPaint((x, S) => {
  x.fillStyle = '#d8261c'; x.fillRect(0, 0, S, S);
  for (const y of [0, S / 2]) { x.fillStyle = '#f2c14e'; x.fillRect(0, y + 3, S, 3); x.fillRect(0, y + S / 2 - 6, S, 3); }
  x.fillStyle = '#ffe08a'; x.font = '900 18px "Noto Sans CJK SC", "Noto Serif CJK SC", "PingFang SC", "Microsoft YaHei", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText('福', S / 4, S / 4); x.fillText('福', (3 * S) / 4, (3 * S) / 4);
  x.fillStyle = '#1d1410'; for (const [cx, cy] of [[48, 14], [16, 46]]) { x.beginPath(); x.arc(cx, cy, 2.5, 0, Math.PI * 2); x.fill(); }
});
// Porcelana Ming: branco com flores e ramos azuis
const porcelanaTex = canvasPaint((x, S) => {
  x.fillStyle = '#f6f4ee'; x.fillRect(0, 0, S, S);
  x.strokeStyle = '#1f4fa8'; x.lineWidth = 2;
  x.beginPath(); x.moveTo(0, 40); x.bezierCurveTo(16, 24, 32, 56, 64, 30); x.stroke();
  for (const [cx, cy, r] of [[14, 16, 6], [44, 48, 7], [52, 14, 4]]) {
    x.fillStyle = '#2b62c4'; for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; x.beginPath(); x.arc(cx + Math.cos(a) * r * 0.6, cy + Math.sin(a) * r * 0.6, r * 0.45, 0, Math.PI * 2); x.fill(); }
    x.fillStyle = '#f6f4ee'; x.beginPath(); x.arc(cx, cy, r * 0.3, 0, Math.PI * 2); x.fill();
  }
  x.fillStyle = '#1f4fa8'; x.fillRect(0, 0, S, 3); x.fillRect(0, S - 3, S, 3);
});
// Nuvem da Sorte: azul-petróleo com nuvens douradas
const nuvemTex = canvasPaint((x, S) => {
  x.fillStyle = '#0f4c5c'; x.fillRect(0, 0, S, S);
  cloud(x, 16, 18, 5, '#f2c14e'); cloud(x, 44, 30, 6, '#f2c14e'); cloud(x, 22, 50, 5, '#ffe08a');
});
// Dragão Imperial: escamas vermelhas com borda dourada
const DR = rgb('#b3121b'), DR2 = rgb('#e2382c'), DG = rgb('#f2c14e'), DK = rgb('#5a0a0e');
const dragaoTex = makeTex((x, y) => {
  const s = 8, row = Math.floor(y / s), ox = row % 2 ? s / 2 : 0;
  const cx = Math.floor((x + ox) / s) * s + s / 2 - ox, cy = row * s;
  const d = Math.hypot(x - cx, (y - cy) * 1.1);
  if (d > s * 0.62 && d < s * 0.78) return DG;
  if (d >= s * 0.78) return DK;
  return y - cy < s * 0.35 ? DR2 : DR;
});

// ---------- Skins de Natal (Caixote de Natal): uma pintura própria por arma ----------
const xnDot = (x, cx, cy, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); };
const xnStar = (x, cx, cy, r, c) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fill(); };
const xnTree = (x, cx, cy, s, c) => { x.fillStyle = c; for (let k = 0; k < 3; k++) { const w = s * (0.5 + k * 0.25), y = cy + k * s * 0.32; x.beginPath(); x.moveTo(cx, y - s * 0.35); x.lineTo(cx - w / 2, y + s * 0.2); x.lineTo(cx + w / 2, y + s * 0.2); x.closePath(); x.fill(); } x.fillStyle = '#6b3f1d'; x.fillRect(cx - s * 0.07, cy + s * 0.84, s * 0.14, s * 0.18); };
const xnbengalaTex = canvasPaint((x, S) => {
  x.fillStyle = '#fff7ee'; x.fillRect(0, 0, S, S);
  x.save(); x.translate(S / 2, S / 2); x.rotate(-Math.PI / 4);
  for (let p = -S * 2; p <= S * 2; p += 14) { x.fillStyle = '#d81e2c'; x.fillRect(p, -S * 2, 7, S * 4); }
  x.restore();
  for (const [a, b] of [[8, 40], [40, 12], [56, 52]]) xnDot(x, a, b, 1.2, '#f2c14e');
});
const xnpinheiroTex = canvasPaint((x, S) => {
  x.fillStyle = '#0f4a2a'; x.fillRect(0, 0, S, S);
  for (const [a, b] of [[14, 16], [46, 22], [28, 48], [56, 52]]) xnTree(x, a, b, 11, '#3f9a55');
  for (const [a, b] of [[30, 10], [8, 46], [44, 40]]) xnDot(x, a, b, 2.2, '#f2c14e');
  for (const [a, b] of [[22, 30], [58, 8], [12, 60], [36, 60]]) xnDot(x, a, b, 1, '#ffffff');
});
const xnnevascaTex = canvasPaint((x, S) => {
  const g = x.createLinearGradient(0, 0, S, S); g.addColorStop(0, '#dff4ff'); g.addColorStop(1, '#8fc6ea');
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  x.strokeStyle = '#ffffff'; x.lineWidth = 1.2; x.lineCap = 'round';
  for (const [cx, cy] of [[16, 18], [46, 40], [20, 52], [52, 12]]) for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; x.beginPath(); x.moveTo(cx - Math.cos(a) * 5, cy - Math.sin(a) * 5); x.lineTo(cx + Math.cos(a) * 5, cy + Math.sin(a) * 5); x.stroke(); }
  x.strokeStyle = '#b9def5'; x.lineWidth = 2;
  for (let k = -S; k < S * 2; k += 18) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k + S, S); x.stroke(); }
});
const xnnoiteTex = canvasPaint((x, S) => {
  const g = x.createLinearGradient(0, 0, 0, S); g.addColorStop(0, '#0b1440'); g.addColorStop(1, '#1d2c6b');
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  xnDot(x, 46, 16, 8, '#ffe9a3'); xnDot(x, 50, 13, 7, '#0e1a4d');
  for (const [a, b, r] of [[12, 12, 2.4], [26, 30, 1.8], [8, 44, 2], [38, 50, 2.2], [56, 40, 1.8], [20, 58, 1.4]]) xnStar(x, a, b, r, '#ffd76a');
  for (const [a, b] of [[32, 8], [50, 30], [58, 58], [14, 26], [44, 60]]) xnDot(x, a, b, 0.9, '#ffffff');
});
const xnazevinhoTex = canvasPaint((x, S) => {
  x.fillStyle = '#0d3b24'; x.fillRect(0, 0, S, S);
  for (const [cx, cy, rot] of [[16, 18, -0.4], [46, 22, 0.5], [28, 46, 0.2], [54, 52, -0.6]]) {
    x.save(); x.translate(cx, cy); x.rotate(rot); x.fillStyle = '#2f8a45';
    for (const [dx, dy, a] of [[-5, -3, -0.8], [2, -6, 0.6], [-1, 3, -0.1], [6, 0, 0.9]]) { x.save(); x.translate(dx, dy); x.rotate(a); x.beginPath(); x.ellipse(0, 0, 3, 7, 0, 0, Math.PI * 2); x.fill(); x.restore(); }
    xnDot(x, 0, 0, 2.2, '#d81e2c'); xnDot(x, 3, 2, 2, '#b3121b'); xnDot(x, -2, 3, 1.8, '#e23a3a');
    x.restore();
  }
  for (const [a, b] of [[34, 12], [8, 56], [40, 34], [60, 8]]) xnDot(x, a, b, 1, '#ffffff');
});
const xnpresenteTex = canvasPaint((x, S) => {
  x.fillStyle = '#c8202c'; x.fillRect(0, 0, S, S);
  x.fillStyle = '#f2c14e';
  for (let p = 0; p < S; p += 16) { x.fillRect(p + 6, 0, 4, S); x.fillRect(0, p + 6, S, 4); }
  x.fillStyle = '#fff1b8';
  for (let p = 0; p < S; p += 16) { x.fillRect(p + 7, 0, 1, S); x.fillRect(0, p + 7, S, 1); }
});
const xngengibreTex = canvasPaint((x, S) => {
  x.fillStyle = '#b5713a'; x.fillRect(0, 0, S, S);
  x.strokeStyle = '#fff8ee'; x.lineWidth = 2.4; x.lineJoin = 'round';
  for (const y of [10, 32, 54]) { x.beginPath(); for (let k = 0; k <= 8; k++) x.lineTo(k * 8, y + (k % 2 ? 5 : -5)); x.stroke(); }
  for (const [a, b, c] of [[8, 22, '#d81e2c'], [30, 20, '#2f8a45'], [52, 24, '#f2c14e'], [18, 44, '#f2c14e'], [42, 42, '#d81e2c'], [58, 46, '#2f8a45']]) xnDot(x, a, b, 2, c);
});
const xnmeiaTex = canvasPaint((x, S) => {
  x.fillStyle = '#c8202c'; x.fillRect(0, 0, S, S);
  x.fillStyle = 'rgba(255,255,255,.10)'; for (let p = 0; p < S; p += 6) x.fillRect(p, 0, 2, S);
  x.fillStyle = '#f6f1e6'; x.fillRect(0, 0, S, 12);
  x.fillStyle = '#e3dccd'; for (let p = 0; p < S; p += 8) { x.beginPath(); x.arc(p + 4, 12, 4, 0, Math.PI); x.fill(); }
  x.fillStyle = '#1f7a3a'; x.fillRect(0, 30, S, 5); x.fillRect(0, 44, S, 5);
  x.fillStyle = '#f6f1e6'; x.fillRect(0, 37, S, 2);
});
const xnbolinhaTex = canvasPaint((x, S) => {
  const g = x.createLinearGradient(0, 0, S, S); g.addColorStop(0, '#f4f7fb'); g.addColorStop(0.35, '#aeb8c6'); g.addColorStop(0.6, '#e9eef5'); g.addColorStop(1, '#8d99a8');
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  x.save(); x.translate(S / 2, S / 2); x.rotate(-0.5);
  for (let p = -S * 2; p <= S * 2; p += 22) { x.fillStyle = '#c8202c'; x.fillRect(p, -S * 2, 6, S * 4); x.fillStyle = '#f2c14e'; x.fillRect(p + 7, -S * 2, 2, S * 4); }
  x.restore();
});
const xnlareiraTex = canvasPaint((x, S) => {
  x.fillStyle = '#1a1210'; x.fillRect(0, 0, S, S);
  for (const [a, b, r, c] of [[10, 50, 9, '#7a1d0c'], [30, 56, 11, '#a32a0e'], [52, 48, 9, '#7a1d0c'], [20, 40, 6, '#e0602a'], [44, 36, 5, '#e0602a'], [32, 30, 4, '#ffb347'], [12, 24, 3, '#ff8a2a'], [54, 20, 3, '#ffb347']]) xnDot(x, a, b, r, c);
  for (const [a, b] of [[24, 14], [40, 8], [6, 8], [60, 36]]) xnDot(x, a, b, 1, '#ffd27a');
});
const xnestrelaTex = canvasPaint((x, S) => {
  const g = x.createRadialGradient(S / 2, S / 2, 4, S / 2, S / 2, S * 0.7); g.addColorStop(0, '#1d2c6b'); g.addColorStop(1, '#070b26');
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  xnStar(x, 20, 20, 9, '#ffd76a'); xnStar(x, 48, 44, 7, '#f2c14e');
  for (const [a, b, r] of [[46, 12, 3], [10, 46, 3], [34, 34, 2.2], [58, 26, 2]]) xnStar(x, a, b, r, '#fff1b8');
  for (const [a, b] of [[30, 8], [8, 8], [56, 58], [26, 56]]) xnDot(x, a, b, 0.9, '#ffffff');
});
const xntrenoTex = canvasPaint((x, S) => {
  const g = x.createLinearGradient(0, 0, 0, S); g.addColorStop(0, '#e0303a'); g.addColorStop(0.5, '#b3121b'); g.addColorStop(1, '#7a0a12');
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  x.strokeStyle = '#f2c14e'; x.lineWidth = 2;
  x.beginPath(); x.moveTo(0, 10); x.lineTo(S, 10); x.moveTo(0, 54); x.lineTo(S, 54); x.stroke();
  x.lineWidth = 1.4;
  for (const cx of [10, 32, 54]) { x.beginPath(); x.arc(cx, 32, 7, Math.PI * 0.1, Math.PI * 1.4); x.stroke(); x.beginPath(); x.arc(cx + 9, 32, 4, Math.PI, Math.PI * 2.3); x.stroke(); }
  for (const [a, b] of [[20, 20], [44, 44], [60, 20]]) xnDot(x, a, b, 1.4, '#fff1b8');
});
const xnnoelTex = canvasPaint((x, S) => {
  const g = x.createLinearGradient(0, 0, 0, S); g.addColorStop(0, '#e0303a'); g.addColorStop(0.55, '#b3121b'); g.addColorStop(1, '#7a0a12');
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  x.fillStyle = '#f6f1e6'; x.fillRect(0, 0, S, 10); x.fillRect(0, S - 8, S, 8);
  x.fillStyle = '#fff8ee'; for (let p = 0; p < S; p += 8) { x.beginPath(); x.arc(p + 4, 10, 4, 0, Math.PI); x.fill(); }
  x.fillStyle = '#1a1a1e'; x.fillRect(0, 28, S, 8);
  x.fillStyle = '#f2c14e'; x.fillRect(28, 26, 10, 12);
  x.fillStyle = '#1f7a3a';
  for (const [a, b] of [[10, 46], [42, 50], [54, 18]]) { x.beginPath(); x.ellipse(a, b, 4, 8, 0.5, 0, Math.PI * 2); x.fill(); }
  xnDot(x, 18, 48, 2, '#d81e2c'); xnDot(x, 48, 20, 2, '#d81e2c');
});
const xnduendeTex = canvasPaint((x, S) => {
  x.fillStyle = '#146b34'; x.fillRect(0, 0, S, S);
  x.fillStyle = '#1f8f4a';
  for (let y = 0; y < S; y += 10) for (let x0 = (y / 10) % 2 ? 5 : 0; x0 < S; x0 += 10) x.fillRect(x0, y, 6, 6);
  x.fillStyle = '#c8202c'; x.fillRect(0, 0, S, 7); x.fillRect(0, S - 7, S, 7);
  x.fillStyle = '#f2c14e';
  for (const [a, b] of [[12, 18], [36, 28], [52, 16], [22, 46], [48, 50]]) { x.beginPath(); x.arc(a, b, 2.4, 0, Math.PI * 2); x.fill(); }
  x.strokeStyle = '#f6f1e6'; x.lineWidth = 1.4;
  for (const [cx, cy] of [[16, 36], [44, 40]]) { x.beginPath(); x.moveTo(cx - 4, cy); x.lineTo(cx + 4, cy); x.moveTo(cx, cy - 4); x.lineTo(cx, cy + 4); x.stroke(); }
});
const xnneveTex = canvasPaint((x, S) => {
  const g = x.createLinearGradient(0, 0, S, S); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#d7ebf7');
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  x.strokeStyle = '#ffffff'; x.lineWidth = 1.1; x.lineCap = 'round';
  for (const [cx, cy] of [[14, 16], [42, 22], [24, 44], [52, 50], [8, 54]]) for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; x.beginPath(); x.moveTo(cx - Math.cos(a) * 4.5, cy - Math.sin(a) * 4.5); x.lineTo(cx + Math.cos(a) * 4.5, cy + Math.sin(a) * 4.5); x.stroke(); }
  for (const [a, b] of [[30, 10], [58, 34], [18, 30]]) xnDot(x, a, b, 1.1, '#eef7ff');
});
const xnlareirapTex = canvasPaint((x, S) => {
  x.fillStyle = '#2a1610'; x.fillRect(0, 0, S, S);
  x.fillStyle = '#6a3018';
  for (let y = 0; y < S; y += 10) for (let x0 = (y / 10) % 2 ? 8 : 0; x0 < S; x0 += 16) x.fillRect(x0, y, 14, 8);
  for (const [a, b, r, c] of [[12, 48, 8, '#7a1d0c'], [34, 52, 10, '#a32a0e'], [50, 44, 8, '#e0602a'], [22, 34, 5, '#ffb347'], [44, 28, 4, '#ff8a2a'], [16, 18, 3, '#ffd27a']]) xnDot(x, a, b, r, c);
});
const xnmeianoelTex = canvasPaint((x, S) => {
  x.fillStyle = '#c8202c'; x.fillRect(0, 0, S, S);
  x.fillStyle = 'rgba(255,255,255,.08)'; for (let p = 0; p < S; p += 5) x.fillRect(p, 0, 2, S);
  x.fillStyle = '#f6f1e6'; x.fillRect(0, 0, S, 14);
  x.fillStyle = '#efe6d4'; for (let p = 0; p < S; p += 7) { x.beginPath(); x.arc(p + 3.5, 14, 3.6, 0, Math.PI); x.fill(); }
  x.fillStyle = '#1f7a3a'; x.fillRect(0, 24, S, 5); x.fillRect(0, 40, S, 5);
  x.fillStyle = '#f2c14e'; x.fillRect(0, 31, S, 2); x.fillRect(0, 47, S, 2);
  x.fillStyle = '#f6f1e6'; x.fillRect(0, 54, S, 10);
  xnStar(x, 18, 36, 4, '#f2c14e'); xnStar(x, 46, 36, 3.2, '#fff1b8');
  xnDot(x, 32, 20, 1.6, '#f2c14e');
});
const PASS_GLOW = { laca: ['#8a1410', 0.2], jade: ['#1f8f5a', 0.24], bombinha: ['#8a1410', 0.18], porcelana: ['#2b62c4', 0.08], nuvem: ['#0f4c5c', 0.15], dragao: ['#e0602a', 0.32], giftbox: ['#b53b28', 0.12], xnbengala: ['#d81e2c', 0.08], xnpinheiro: ['#1f7a3a', 0.1], xnnevasca: ['#8fd3ff', 0.22], xnnoite: ['#2a3f9a', 0.16], xnazevinho: ['#1f7a3a', 0.1], xnpresente: ['#c8202c', 0.1], xngengibre: ['#b5713a', 0.08], xnmeia: ['#c8202c', 0.08], xnbolinha: ['#cfd8e6', 0.2], xnlareira: ['#ff6a1a', 0.34], xnestrela: ['#2a3f9a', 0.16], xntreno: ['#c8202c', 0.16], xnnoel: ['#c8202c', 0.16], xnduende: ['#1f7a3a', 0.14], xnneve: ['#8fd3ff', 0.18], xnlareirap: ['#ff6a1a', 0.32], xnmeianoel: ['#c8202c', 0.2] };

const TEX_OF = { laca: lacaTex, jade: jadeTex, bombinha: bombinhaTex, porcelana: porcelanaTex, nuvem: nuvemTex, dragao: dragaoTex, natal: natalTex, xnbengala: xnbengalaTex, xnpinheiro: xnpinheiroTex, xnnevasca: xnnevascaTex, xnnoite: xnnoiteTex, xnazevinho: xnazevinhoTex, xnpresente: xnpresenteTex, xngengibre: xngengibreTex, xnmeia: xnmeiaTex, xnbolinha: xnbolinhaTex, xnlareira: xnlareiraTex, xnestrela: xnestrelaTex, xntreno: xntrenoTex, xnnoel: xnnoelTex, xnduende: xnduendeTex, xnneve: xnneveTex, xnlareirap: xnlareirapTex, xnmeianoel: xnmeianoelTex, giftbox: true, camo: camoTex, rust: rustTex, waves: wavesTex, rainbow: rainbowTex, obsidian: obsidianTex, onca: oncaTex, cheers: cheersTex(), sapphire: sapphireTex, emerald: emeraldTex, ruby: rubyTex, lore: loreTex() };

const ASIIMOV_WHITE = '#f0f2ee', ASIIMOV_ORANGE = '#ff5315', ASIIMOV_DARK = '#20252c';

function asiimovTexture(width, height, base, draw) {
  const texture = canvasTex(width, height, (ctx) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, width, height);
    const poly = (color, points) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      ctx.closePath();
      ctx.fill();
    };
    draw(poly, ctx);
  });
  texture.channel = 1;
  return texture;
}

const ASIIMOV_TEXTURES = {
  body: asiimovTexture(512, 128, ASIIMOV_WHITE, (poly) => {
    poly(ASIIMOV_ORANGE, [[0, 0], [136, 0], [86, 128], [0, 128]]);
    poly(ASIIMOV_DARK, [[0, 0], [104, 0], [91, 24], [0, 24]]);
    poly(ASIIMOV_WHITE, [[112, 0], [119, 0], [69, 128], [62, 128]]);
    poly(ASIIMOV_DARK, [[451, 0], [512, 0], [512, 128], [354, 128]]);
    poly(ASIIMOV_WHITE, [[486, 0], [497, 0], [400, 128], [389, 128]]);
    poly(ASIIMOV_ORANGE, [[179, 37], [222, 37], [208, 60], [166, 60]]);
    poly(ASIIMOV_ORANGE, [[236, 37], [273, 37], [252, 71], [215, 71]]);
    poly(ASIIMOV_ORANGE, [[287, 37], [327, 37], [348, 3], [367, 3], [324, 73], [265, 73]]);
    poly(ASIIMOV_DARK, [[148, 85], [185, 85], [160, 105], [138, 105]]);
    poly(ASIIMOV_ORANGE, [[193, 85], [205, 85], [193, 105], [181, 105]]);
  }),
  stock: asiimovTexture(256, 128, ASIIMOV_WHITE, (poly) => {
    poly(ASIIMOV_DARK, [[0, 0], [46, 0], [17, 128], [0, 128]]);
    poly(ASIIMOV_DARK, [[69, 92], [122, 36], [156, 36], [103, 92]]);
    poly(ASIIMOV_DARK, [[116, 92], [169, 36], [186, 36], [133, 92]]);
    poly(ASIIMOV_ORANGE, [[224, 0], [256, 0], [256, 128], [184, 128]]);
  }),
  mag: asiimovTexture(128, 128, ASIIMOV_DARK, (poly) => {
    poly(ASIIMOV_WHITE, [[0, 97], [128, 107], [128, 128], [0, 128]]);
    poly(ASIIMOV_ORANGE, [[0, 104], [128, 114], [128, 128], [0, 128]]);
    poly(ASIIMOV_ORANGE, [[59, 46], [78, 46], [67, 64], [48, 64]]);
  }),
};

// Caixa de Presente: mapas largos com UV contínuo, igual ao fluxo da Asiimov.
const GIFTBOX_TEXTURES = {
  body: asiimovTexture(512, 128, '#b96c3e', (poly, x) => {
    const ginger = x.createLinearGradient(0, 0, 0, 128);
    ginger.addColorStop(0, '#d08a55'); ginger.addColorStop(0.5, '#b96c3e'); ginger.addColorStop(1, '#8e482c');
    x.fillStyle = ginger; x.fillRect(0, 0, 512, 128);
    poly('#f8f1df', [[0, 0], [512, 0], [512, 19], [482, 21], [465, 14], [446, 25], [421, 17], [398, 22], [378, 13], [347, 24], [323, 17], [298, 23], [270, 15], [244, 24], [218, 16], [193, 23], [167, 13], [143, 22], [116, 15], [92, 24], [68, 15], [43, 23], [22, 14], [0, 20]]);
    poly('#8d482e', [[0, 117], [512, 117], [512, 128], [0, 128]]);
    poly('#17613b', [[16, 28], [37, 28], [54, 128], [30, 128]]);
    poly('#d9282d', [[39, 28], [49, 28], [67, 128], [57, 128]]);
    x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = '#fff7e8'; x.lineWidth = 9;
    x.beginPath(); x.arc(272, 49, 15, 0, Math.PI * 2); x.moveTo(272, 64); x.lineTo(272, 94); x.moveTo(272, 72); x.lineTo(249, 83); x.moveTo(272, 72); x.lineTo(295, 83); x.moveTo(272, 94); x.lineTo(254, 112); x.moveTo(272, 94); x.lineTo(290, 112); x.stroke();
    x.fillStyle = '#d9282d';
    for (const [cx, cy] of [[272, 75], [272, 89]]) { x.beginPath(); x.arc(cx, cy, 4, 0, Math.PI * 2); x.fill(); }
    x.fillStyle = '#f4d27a'; x.beginPath(); x.arc(267, 47, 2, 0, Math.PI * 2); x.arc(277, 47, 2, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#17613b';
    x.beginPath(); x.ellipse(365, 83, 9, 20, -0.7, 0, Math.PI * 2); x.ellipse(388, 82, 9, 20, 0.7, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#d9282d'; x.beginPath(); x.arc(377, 86, 7, 0, Math.PI * 2); x.fill();
  }),
  stock: asiimovTexture(256, 128, '#bf7447', (poly, x) => {
    const ginger = x.createLinearGradient(0, 0, 0, 128);
    ginger.addColorStop(0, '#d08a55'); ginger.addColorStop(1, '#8e482c');
    x.fillStyle = ginger; x.fillRect(0, 0, 256, 128);
    poly('#f8f1df', [[0, 0], [256, 0], [256, 18], [226, 22], [204, 14], [180, 24], [157, 15], [132, 23], [108, 14], [82, 22], [58, 15], [34, 23], [0, 15]]);
    poly('#17613b', [[12, 26], [31, 26], [63, 128], [42, 128]]);
    poly('#d9282d', [[36, 26], [47, 26], [80, 128], [68, 128]]);
    x.strokeStyle = '#fff7e8'; x.lineWidth = 7; x.lineCap = 'round';
    x.beginPath(); x.moveTo(99, 82); x.bezierCurveTo(125, 62, 143, 99, 168, 78); x.bezierCurveTo(188, 61, 207, 94, 232, 74); x.stroke();
  }),
  mag: asiimovTexture(128, 128, '#c7192b', (poly, x) => {
    poly('#f8f1df', [[8, 0], [29, 0], [102, 128], [81, 128]]);
    poly('#f8f1df', [[66, 0], [85, 0], [128, 76], [128, 111]]);
    poly('#17613b', [[0, 0], [7, 0], [80, 128], [69, 128]]);
    poly('#f0cc76', [[0, 117], [128, 117], [128, 128], [0, 128]]);
  }),
};
const GIFTBOX_PARTS = { ...GIFTBOX_TEXTURES, barrel: candyBarrelTex };

// UV separado para a pintura. A coordenada horizontal vai da frente à traseira
// nos dois modelos, inclusive por cima da arma, onde o padrão contorna a quina.
function asiimovUV(geometry, forward) {
  if (geometry.hasAttribute('uv1')) return;
  const { width, height, depth } = geometry.parameters;
  const position = geometry.getAttribute('position');
  const normal = geometry.getAttribute('normal');
  const uv = new THREE.Float32BufferAttribute(position.count * 2, 2);
  for (let i = 0; i < position.count; i++) {
    const u = 0.5 - forward * position.getZ(i) / depth;
    const v = 0.5 + position.getY(i) / height;
    const top = normal.getY(i) > 0;
    uv.setXY(i, u, top ? 1 - 0.02 * Math.abs(2 * position.getX(i) / width) : v);
  }
  geometry.setAttribute('uv1', uv);
}

function skip(obj) {
  if (!obj) return true;
  if (obj.name === 'red-dot' || obj.name === 'gold-dress' || obj.name === 'lore-dress' || obj.name === 'noel-dress' || obj.name === 'duende-dress' || obj.name === 'stocking-dress') return true;
  const u = obj.userData;
  return !!(u && (u.noCamo || u.noPaint || u.isOutline || u.loreBit));
}

function restoreMesh(mesh) {
  const mat = mesh.material;
  if (!mat || !mat.userData || !mat.userData.paintSrc) return;
  mesh.material = mat.userData.paintSrc;
  mat.dispose();
}

function walk(obj, fn) {
  if (!obj || skip(obj)) return;
  if (obj.isMesh) fn(obj);
  const children = obj.children;
  if (!children) return;
  for (let i = 0; i < children.length; i++) walk(children[i], fn);
}

function dropDress(root, key) {
  const dress = root.userData && root.userData[key];
  if (!dress) return;
  root.remove(dress);
  const mats = new Set();
  dress.traverse((o) => {
    if (o.userData && o.userData.isOutline) return;
    if (o.geometry && o.geometry.dispose) o.geometry.dispose();
    if (o.isMesh && o.material && !mats.has(o.material)) {
      mats.add(o.material);
      if (o.material.map && o.material.map.dispose) o.material.map.dispose();
      if (o.material.dispose) o.material.dispose();
    }
  });
  root.userData[key] = null;
}

function clearPaint(root) {
  dropDress(root, 'goldDress');
  dropDress(root, 'loreDress');
  dropDress(root, 'noelDress');
  dropDress(root, 'duendeDress');
  dropDress(root, 'stockingDress');
  walk(root, restoreMesh);
  if (root.userData) root.userData.gunPaint = '';
}

function ownMaterial(mesh) {
  const mat = mesh.material;
  if (!mat || mat.isMeshBasicMaterial || Array.isArray(mat) || !mat.color) return null;
  if (mat.userData && mat.userData.paintOwn) return mat;
  const clone = mat.clone();
  clone.userData = { paintOwn: true, paintSrc: mat };
  mesh.material = clone;
  return clone;
}

function paintMesh(mesh, paint, rifleForward) {
  const mat = ownMaterial(mesh);
  if (!mat) return;
  if (paint === 'giftbox') {
    const part = mesh.userData.gunPart;
    const texture = GIFTBOX_PARTS[part] || (part === 'grip' ? GIFTBOX_TEXTURES.stock : null)
      || (part === 'scope' || part === 'mount' ? candyBarrelTex : null);
    if (!texture) return;
    if (part === 'body' || part === 'stock' || part === 'mag' || part === 'grip') {
      asiimovUV(mesh.geometry, rifleForward || -1);
    }
    mat.color.set('#ffffff');
    mat.map = texture;
  } else if (paint === 'asiimov') {
    const texture = ASIIMOV_TEXTURES[mesh.userData.gunPart];
    if (texture) asiimovUV(mesh.geometry, rifleForward);
    mat.color.set(texture ? '#ffffff' : ASIIMOV_DARK);
    mat.map = texture || null;
  } else if (paint === 'gold') {
    mat.color.set('#e8c56b');
    mat.map = null;
    if (mat.emissive && mat.emissive.set) { mat.emissive.set('#c4892a'); mat.emissiveIntensity = 0.38; }
  } else if (paint === 'lore') {
    const hex = LORE_PART[mesh.userData.gunPart];
    if (!hex) return;
    mat.color.set(hex);
    mat.map = null;
    if (mat.emissive && mat.emissive.set) { mat.emissive.set('#c4892a'); mat.emissiveIntensity = mesh.userData.gunPart === 'body' ? 0.28 : 0.1; }
  } else {
    mat.color.set('#ffffff');
    mat.map = TEX_OF[paint];
    if (paint === 'obsidian' && mat.emissive && mat.emissive.set) { mat.emissive.set('#5a2d91'); mat.emissiveIntensity = 0.34; }
    else if (paint === 'cheers' && mat.emissive && mat.emissive.set) { mat.emissive.set('#8a1410'); mat.emissiveIntensity = 0.22; }
    else if (paint === 'sapphire' && mat.emissive && mat.emissive.set) { mat.emissive.set('#3d6dff'); mat.emissiveIntensity = 0.28; }
    else if (paint === 'emerald' && mat.emissive && mat.emissive.set) { mat.emissive.set('#1f8f4a'); mat.emissiveIntensity = 0.28; }
    else if (paint === 'ruby' && mat.emissive && mat.emissive.set) { mat.emissive.set('#d0123a'); mat.emissiveIntensity = 0.28; }
    else if (PASS_GLOW[paint] && mat.emissive && mat.emissive.set) { mat.emissive.set(PASS_GLOW[paint][0]); mat.emissiveIntensity = PASS_GLOW[paint][1]; }
    else if (mat.emissive && mat.emissive.set) { mat.emissive.set('#000000'); mat.emissiveIntensity = 0.06; }
  }
  mat.needsUpdate = true;
}

function goldMark() {
  const tex = canvasTex(64, 64, (x, W, H) => {
    x.fillStyle = '#f3d78a';
    x.beginPath();
    x.roundRect(2, 2, W - 4, H - 4, 10);
    x.fill();
    drawLogo(x, W / 2, H / 2, H * 0.55, '#8a1420');
  });
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.04, 0.04), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide }));
  plate.userData.noPaint = true;
  return plate;
}

function addGoldDress(group) {
  const dress = new THREE.Group();
  dress.name = 'gold-dress';
  dress.userData.noPaint = true;
  const gold = toon('#f3d78a'), skin = toon('#f7a531'), snoutC = toon('#f58a6e'), nose = toon('#3a0806');
  const put = (mesh, x, y, z) => { mesh.position.set(x, y, z); dress.add(mesh); outline(mesh, 0.003); return mesh; };
  const disc = put(new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.01, 14), gold), -0.062, 0.01, -0.06);
  disc.rotation.z = Math.PI / 2;
  const pig = put(new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.014, 12), snoutC), -0.072, 0.01, -0.06);
  pig.rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) put(new THREE.Mesh(new THREE.SphereGeometry(0.006, 8, 6), nose), -0.08, s * 0.008, -0.06);
  for (const s of [-1, 1]) {
    const ear = put(new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), skin), -0.068, 0.04, -0.06 + s * 0.018);
    ear.scale.set(0.45, 1.3, 0.7);
  }
  const plate = goldMark();
  plate.position.set(-0.076, 0.0, 0.04);
  plate.rotation.y = -Math.PI / 2;
  dress.add(plate);
  group.add(dress);
  return dress;
}

// Mesmas cores da Docão Lore da Torresmo. O dragão, o focinho e o C! vão no enfeite.
const LORE_PART = { body: '#e2b34a', stock: '#a56b2f', mag: '#8f1d22', barrel: '#3a2c1c' };

function lorePlate() {
  const tex = canvasTex(64, 64, (x, W, H) => {
    x.fillStyle = '#d8261c';
    x.beginPath();
    x.roundRect(2, 2, W - 4, H - 4, 12);
    x.fill();
    drawLogo(x, W / 2, H * 0.56, H * 0.42, '#fff0cc');
  });
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.06), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide }));
  plate.userData.noPaint = true;
  plate.userData.loreBit = true;
  return plate;
}

// Dragão, anéis, focinho, orelha e o C! no mesmo desenho da sniper, encaixado no fuzil.
// u > 0 aponta pra boca, nos dois modelos (1ª pessoa e mundo).
function addLoreRifle(group) {
  const front = group.userData.rifleForward < 0 ? -1 : 1;
  const mid = front < 0 ? -0.08 : 0.02;
  const zOf = (u) => mid + front * u;
  const dress = new THREE.Group();
  dress.name = 'lore-dress';
  dress.userData.noPaint = true;
  const gold = toon('#f3d78a'), emerald = toon('#1f8f4a'), deep = toon('#0e5a32');
  const snoutC = toon('#f58a6e'), skin = toon('#f7a531'), earIn = toon('#e8682a');
  const nose = toon('#3a0806'), eyeC = toon('#d8261c');
  const side = -0.07;
  const put = (geo, mat, x, y, z, ol = 0.003) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    dress.add(mesh);
    if (ol) outline(mesh, ol);
    return mesh;
  };
  for (const u of [-0.02, 0.08, 0.16, 0.24]) {
    const seg = put(new THREE.SphereGeometry(0.03, 10, 8), u > 0.1 ? emerald : deep, side, 0.02, zOf(u));
    seg.scale.set(0.78, 0.62, 1.25);
    const spike = put(new THREE.ConeGeometry(0.007, 0.022, 5), gold, side - 0.01, 0.046, zOf(u), 0);
    spike.rotation.z = 0.7;
  }
  const headU = 0.32;
  const head = put(new THREE.SphereGeometry(0.042, 12, 10), emerald, side - 0.006, 0.036, zOf(headU));
  head.scale.set(0.95, 0.7, 1.15);
  const jaw = put(new THREE.ConeGeometry(0.016, 0.05, 8), deep, side - 0.006, 0.024, zOf(headU + 0.045));
  jaw.rotation.x = front > 0 ? -Math.PI / 2 : Math.PI / 2;
  for (const s of [-1, 1]) {
    const horn = put(new THREE.ConeGeometry(0.007, 0.04, 6), gold, side + s * 0.014, 0.072, zOf(headU - 0.01), 0);
    horn.rotation.z = s * -0.35;
    horn.rotation.x = front > 0 ? 0.35 : -0.35;
  }
  put(new THREE.SphereGeometry(0.008, 8, 6), eyeC, side - 0.032, 0.046, zOf(headU + 0.01), 0);
  const wing = put(new THREE.SphereGeometry(0.03, 8, 6), emerald, side - 0.034, 0.06, zOf(headU - 0.03));
  wing.scale.set(1.6, 0.28, 0.7);
  wing.rotation.z = 0.8;
  for (const u of [0.46, 0.56]) {
    const ring = put(new THREE.TorusGeometry(0.028, 0.005, 6, 14), gold, 0, 0.02, zOf(u), 0);
    ring.rotation.y = Math.PI / 2;
  }
  const cheekZ = zOf(-0.34);
  const disc = put(new THREE.CylinderGeometry(0.042, 0.042, 0.01, 16), gold, side + 0.008, 0.01, cheekZ);
  disc.rotation.z = Math.PI / 2;
  const pig = put(new THREE.CylinderGeometry(0.028, 0.03, 0.016, 14), snoutC, side - 0.004, 0.01, cheekZ);
  pig.rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) put(new THREE.SphereGeometry(0.006, 8, 6), nose, side - 0.014, 0.01 + s * 0.008, cheekZ + front * 0.006, 0);
  for (const s of [-1, 1]) {
    const ear = put(new THREE.SphereGeometry(0.02, 8, 6), skin, side - 0.006, 0.05, cheekZ + s * 0.024);
    ear.scale.set(0.45, 1.35, 0.7);
    const inner = put(new THREE.SphereGeometry(0.01, 8, 6), earIn, side - 0.014, 0.054, cheekZ + s * 0.024, 0);
    inner.scale.set(0.3, 0.9, 0.45);
  }
  const tail = put(new THREE.TorusGeometry(0.018, 0.005, 6, 12, Math.PI * 1.6), skin, side - 0.006, 0.02, zOf(-0.14), 0);
  tail.rotation.x = Math.PI / 2;
  const plate = lorePlate();
  plate.position.set(side - 0.016, 0.012, zOf(-0.2));
  plate.rotation.y = -Math.PI / 2;
  dress.add(plate);
  group.add(dress);
  return dress;
}

function gunBounds(group) {
  const box = new THREE.Box3().setFromObject(group);
  if (box.isEmpty()) return { cx: 0, cy: 0.06, cz: 0, sx: 0.12, sy: 0.1, sz: 0.4 };
  const size = box.getSize(new THREE.Vector3());
  const mid = box.getCenter(new THREE.Vector3());
  group.worldToLocal(mid);
  return { cx: mid.x, cy: mid.y, cz: mid.z, sx: Math.max(0.06, size.x), sy: Math.max(0.05, size.y), sz: Math.max(0.12, size.z) };
}

function addNoelDress(group) {
  const b = gunBounds(group);
  const dress = new THREE.Group();
  dress.name = 'noel-dress';
  dress.userData.noPaint = true;
  const red = toon('#c8202c'), fur = toon('#f6f1e6'), gold = toon('#f2c14e'), green = toon('#1f7a3a'), dark = toon('#1a1a1e');
  const put = (geo, mat, x, y, z, ol = 0.003) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    dress.add(mesh);
    if (ol) outline(mesh, ol);
    return mesh;
  };
  const hatY = b.cy + b.sy * 0.55;
  const brim = put(new THREE.CylinderGeometry(0.038, 0.04, 0.012, 14), fur, b.cx, hatY, b.cz - b.sz * 0.08);
  brim.rotation.x = 0.15;
  const cone = put(new THREE.ConeGeometry(0.032, 0.07, 12), red, b.cx + 0.01, hatY + 0.038, b.cz - b.sz * 0.1);
  cone.rotation.z = -0.45;
  cone.rotation.x = 0.2;
  put(new THREE.SphereGeometry(0.014, 10, 8), fur, b.cx + 0.034, hatY + 0.068, b.cz - b.sz * 0.12, 0.002);
  const belt = put(new THREE.BoxGeometry(b.sx * 0.7, 0.012, 0.018), dark, b.cx, b.cy, b.cz, 0);
  put(new THREE.BoxGeometry(0.016, 0.016, 0.02), gold, b.cx, b.cy, b.cz, 0);
  const gift = (x, y, z, c) => {
    put(new THREE.BoxGeometry(0.028, 0.024, 0.028), c, x, y, z);
    put(new THREE.BoxGeometry(0.006, 0.026, 0.03), gold, x, y, z, 0);
    put(new THREE.BoxGeometry(0.03, 0.026, 0.006), gold, x, y, z, 0);
  };
  gift(b.cx - b.sx * 0.42, b.cy + 0.01, b.cz + b.sz * 0.12, red);
  gift(b.cx + b.sx * 0.4, b.cy - 0.005, b.cz - b.sz * 0.16, green);
  group.add(dress);
  return dress;
}

function addDuendeDress(group) {
  const b = gunBounds(group);
  const dress = new THREE.Group();
  dress.name = 'duende-dress';
  dress.userData.noPaint = true;
  const green = toon('#1f8f4a'), deep = toon('#0f5a2c'), gold = toon('#f2c14e'), red = toon('#c8202c'), cream = toon('#f6f1e6');
  const put = (geo, mat, x, y, z, ol = 0.003) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    dress.add(mesh);
    if (ol) outline(mesh, ol);
    return mesh;
  };
  const hatY = b.cy + b.sy * 0.52;
  const brim = put(new THREE.CylinderGeometry(0.03, 0.034, 0.01, 12), deep, b.cx, hatY, b.cz);
  brim.rotation.x = 0.1;
  const cone = put(new THREE.ConeGeometry(0.026, 0.09, 10), green, b.cx, hatY + 0.048, b.cz - 0.01);
  cone.rotation.x = -0.35;
  put(new THREE.SphereGeometry(0.012, 10, 8), gold, b.cx, hatY + 0.092, b.cz - 0.028, 0.002);
  put(new THREE.TorusGeometry(0.01, 0.003, 6, 10), gold, b.cx + b.sx * 0.28, b.cy, b.cz + b.sz * 0.1, 0);
  put(new THREE.SphereGeometry(0.01, 8, 6), red, b.cx - b.sx * 0.3, b.cy + 0.01, b.cz - b.sz * 0.08, 0.002);
  put(new THREE.SphereGeometry(0.008, 8, 6), cream, b.cx - b.sx * 0.22, b.cy + 0.018, b.cz + b.sz * 0.18, 0);
  group.add(dress);
  return dress;
}

function addStockingDress(group) {
  const b = gunBounds(group);
  const dress = new THREE.Group();
  dress.name = 'stocking-dress';
  dress.userData.noPaint = true;
  const red = toon('#c8202c'), fur = toon('#f6f1e6'), gold = toon('#f2c14e'), green = toon('#1f7a3a');
  const put = (geo, mat, x, y, z, ol = 0.003) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    dress.add(mesh);
    if (ol) outline(mesh, ol);
    return mesh;
  };
  const cuff = put(new THREE.CylinderGeometry(0.034, 0.036, 0.028, 14), fur, b.cx, b.cy + 0.01, b.cz - b.sz * 0.28);
  cuff.rotation.x = Math.PI / 2;
  put(new THREE.TorusGeometry(0.034, 0.006, 8, 14), gold, b.cx, b.cy + 0.01, b.cz - b.sz * 0.22, 0).rotation.x = Math.PI / 2;
  put(new THREE.TorusGeometry(0.03, 0.005, 8, 14), green, b.cx, b.cy, b.cz - b.sz * 0.05, 0).rotation.y = Math.PI / 2;
  const toe = put(new THREE.SphereGeometry(0.028, 12, 10), red, b.cx, b.cy - 0.01, b.cz + b.sz * 0.32);
  toe.scale.set(1.05, 0.85, 1.25);
  put(new THREE.SphereGeometry(0.018, 10, 8), fur, b.cx, b.cy - 0.012, b.cz + b.sz * 0.4, 0.002);
  const loop = put(new THREE.TorusGeometry(0.012, 0.0035, 6, 12), gold, b.cx, b.cy + 0.04, b.cz - b.sz * 0.34, 0);
  loop.rotation.y = Math.PI / 2;
  group.add(dress);
  return dress;
}

export function applyGunPaint(root, paint) {
  if (!root) return;
  const rifleForward = root.userData.rifleForward;
  const next = paint === 'gold' || TEX_OF[paint] || (paint === 'asiimov' && rifleForward) ? paint : '';
  const dressed = (next !== 'gold' || root.userData.goldDress) && (next !== 'lore' || root.userData.loreDress)
    && (next !== 'xnnoel' || root.userData.noelDress) && (next !== 'xnduende' || root.userData.duendeDress)
    && (next !== 'xnmeianoel' || root.userData.stockingDress);
  if ((root.userData.gunPaint || '') === next && dressed) return;
  clearPaint(root);
  resetWeaponCamo(root);
  root.userData.gunPaint = next;
  if (!next) return;
  walk(root, (o) => paintMesh(o, next, rifleForward));
  if (next === 'gold') root.userData.goldDress = addGoldDress(root);
  if (next === 'lore') root.userData.loreDress = addLoreRifle(root);
  if (next === 'xnnoel') root.userData.noelDress = addNoelDress(root);
  if (next === 'xnduende') root.userData.duendeDress = addDuendeDress(root);
  if (next === 'xnmeianoel') root.userData.stockingDress = addStockingDress(root);
}
