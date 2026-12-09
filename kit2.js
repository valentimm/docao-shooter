// ============================================================
//  Docão Shooter 2.0 · KIT, LOTE 2 (Marvel c33–c43). Só cliente.
//  Mesmas regras do kit.js: relevo de verdade na pintura (emboss), máscaras que seguem a cabeça, poucas malhas novas.
// ============================================================
import * as THREE from 'three';
import { PARTS, FACE_MASKS, SHIRT_DETAILS, torsoR, headPoint } from './docao.js';
import { seg } from './poly.js';
import { mergeGeometries } from './vendor/BufferGeometryUtils.js';
import { KIT, kmat, headPatch, lensOutline, SHIRT_GLOSS } from './kit.js';

const { M, onHead, hideAll, emboss, matteAll, lathe, band } = KIT;
const TAU = Math.PI * 2;
const hideEyes = (rig) => { if (rig.brows) rig.brows.forEach((b) => (b.visible = false)); rig.eyes.forEach((e) => (e.visible = false)); for (const t of rig.tuft || []) t.visible = false; };

// ---------- utilidades de pintura ----------
// forma preenchida com relevo (sombra embaixo, contorno e fio de luz em cima)
function plate(x, path, fill, { line = 'rgba(0,0,0,0.55)', light = 'rgba(255,255,255,0.35)', w = 3.5, shadow = 'rgba(0,0,0,0.28)' } = {}) {
  x.save(); x.translate(0, w * 0.6); x.fillStyle = shadow; path(); x.fill(); x.restore();
  x.fillStyle = fill; path(); x.fill();
  x.lineJoin = 'round'; x.lineCap = 'round';
  x.strokeStyle = line; x.lineWidth = w; path(); x.stroke();
  x.save(); x.translate(0, -w * 0.45); x.strokeStyle = light; x.lineWidth = w * 0.4; path(); x.stroke(); x.restore();
}
const poly = (x, pts) => () => { x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.closePath(); };
const line = (x, pts) => () => { x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); };
function star(x, cx, cy, R, r = R * 0.42, rot = -Math.PI / 2) { return () => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5, k = i % 2 ? r : R; x.lineTo(cx + Math.cos(a) * k, cy + Math.sin(a) * k); } x.closePath(); }; }
// costura em tracejado (lê como roupa de verdade)
function stitch(x, path, c = 'rgba(255,255,255,0.22)') { x.save(); x.strokeStyle = c; x.lineWidth = 2; x.setLineDash([6, 5]); path(); x.stroke(); x.restore(); }
const seam = (x, path, c = 'rgba(0,0,0,0.35)') => emboss(x, path, { line: c, shadow: 'rgba(0,0,0,0.18)', light: 'rgba(255,255,255,0.25)', w: 3 });
// sombra macia em multiply (dobras do tecido)
function softShade(x, cx, cy, rx, ry, a = 0.3, c = '60,30,40') { x.save(); x.globalCompositeOperation = 'multiply'; const g = x.createRadialGradient(cx, cy, 1, cx, cy, Math.max(rx, ry)); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.translate(cx, cy); x.scale(rx / Math.max(rx, ry), ry / Math.max(rx, ry)); x.translate(-cx, -cy); x.beginPath(); x.arc(cx, cy, Math.max(rx, ry), 0, TAU); x.fill(); x.restore(); }

// ============================================================
//  MÁSCARAS
// ============================================================
Object.assign(FACE_MASKS, {
  // Capitão América: capuz azul, "A" branco em relevo, emenda em volta do rosto
  v2cap: { color: '#1d3f9a', cutY: 1.42,
    draw(x, { P }) {
      for (const s of [-1, 1]) seam(x, line(x, [P(s * 0.98, 1.43), P(s * 1.05, 1.75), P(s * 0.8, 2.0)]));
      seam(x, line(x, [P(0, 2.06), P(0, 2.0)]));
      const a = P(0, 2.02), H = 64, w = 34, t = 12; // "A" vazado de verdade
      const A = poly(x, [[a[0], a[1]], [a[0] + w, a[1] + H], [a[0] + w - t * 1.25, a[1] + H], [a[0] + w * 0.62 - t * 0.2, a[1] + H * 0.66], [a[0] - w * 0.62 + t * 0.2, a[1] + H * 0.66], [a[0] - w + t * 1.25, a[1] + H], [a[0] - w, a[1] + H]]);
      plate(x, A, '#f4f4f4', { line: '#0e2058', w: 3 });
      const hole = poly(x, [[a[0], a[1] + H * 0.26], [a[0] + w * 0.3, a[1] + H * 0.52], [a[0] - w * 0.3, a[1] + H * 0.52]]);
      x.fillStyle = '#1d3f9a'; hole(); x.fill(); x.strokeStyle = '#0e2058'; x.lineWidth = 2.5; hole(); x.stroke();
    },
  },
  // Mística: pele azul com escamas em relevo (fileiras de arcos), sobrancelha marcada
  v2mystique: { skin: '#2b66d4', color: '#2b66d4', cutY: 1.4,
    draw(x, { P }) {
      for (let r = 0; r < 9; r++) {
        const y = 2.0 - r * 0.1, n = 26;
        for (let i = 0; i < n; i++) {
          const th = -Math.PI + (i + (r % 2) * 0.5) * TAU / n; if (Math.abs(th) < 0.62 && y < 1.86 && y > 1.1) continue; // rosto liso
          const [cx, cy] = P(th, y); x.strokeStyle = 'rgba(14,40,120,0.55)'; x.lineWidth = 3; x.beginPath(); x.arc(cx, cy - 6, 13, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke();
          x.strokeStyle = 'rgba(140,190,255,0.5)'; x.lineWidth = 1.5; x.beginPath(); x.arc(cx, cy - 8, 12, 0.2 * Math.PI, 0.8 * Math.PI); x.stroke();
        }
      }
      for (const s of [-1, 1]) emboss(x, line(x, [P(s * 0.16, 1.9), P(s * 0.38, 1.94), P(s * 0.56, 1.9)]), { line: '#123a8a', shadow: 'rgba(0,0,40,0.25)', light: 'rgba(160,200,255,0.5)', w: 3.5 });
    },
  },
  // Thanos: pele roxa, sulcos do queixo em relevo
  v2thanos: { skin: '#8a58b8', color: '#8a58b8', cutY: 0.9,
    draw(x, { P }) {
      const L = { line: '#4a2a78', shadow: 'rgba(40,0,60,0.3)', light: 'rgba(220,180,255,0.5)', w: 5 };
      for (let k = 0; k < 4; k++) { const th = 0.12 + k * 0.1; for (const s of [-1, 1]) emboss(x, line(x, [P(s * th, 1.12), P(s * (th + 0.03), 0.98)]), L); }
      emboss(x, line(x, [P(-0.3, 1.88), P(0, 1.84), P(0.3, 1.88)]), L);
    },
  },
  // Doutor Destino: máscara de metal inteira, placas em relevo, grade da boca e rebites
  v2doom: { skin: '#8a9099', color: '#8a9099', cutY: 0.9, noMouth: true,
    draw(x, { P }) {
      const L = { line: '#3a3e46', shadow: 'rgba(0,0,0,0.3)', light: 'rgba(255,255,255,0.55)', w: 4 };
      emboss(x, line(x, [P(0, 2.06), P(0, 1.82)]), L);
      emboss(x, line(x, [P(-0.75, 1.82), P(-0.3, 1.86), P(0, 1.82), P(0.3, 1.86), P(0.75, 1.82)]), L); // sobrancelha da máscara
      for (const s of [-1, 1]) { emboss(x, line(x, [P(s * 0.8, 1.9), P(s * 0.86, 1.4), P(s * 0.6, 1.02)]), L); emboss(x, line(x, [P(s * 1.6, 2.0), P(s * 1.7, 1.0)]), L); }
      // grade da boca: fenda escura com barras
      const g = poly(x, [P(-0.36, 1.18), P(0.36, 1.18), P(0.3, 1.08), P(-0.3, 1.08)]); x.fillStyle = '#15171b'; g(); x.fill(); x.strokeStyle = '#3a3e46'; x.lineWidth = 3; g(); x.stroke();
      x.strokeStyle = '#7a8089'; x.lineWidth = 5; for (let i = -3; i <= 3; i++) { x.beginPath(); x.moveTo(...P(i * 0.09, 1.175)); x.lineTo(...P(i * 0.085, 1.085)); x.stroke(); }
      for (const s of [-1, 1]) for (const y of [1.3, 1.5, 1.7]) { const [px, py] = P(s * 0.74, y); const gr = x.createRadialGradient(px - 2, py - 2, 1, px, py, 7); gr.addColorStop(0, '#f4f6fa'); gr.addColorStop(1, '#5a5f67'); x.fillStyle = gr; x.beginPath(); x.arc(px, py, 6.5, 0, TAU); x.fill(); }
    },
  },
  // Wolverine: capuz azul, "asas" pretas em volta dos olhos subindo para as pontas, faixa amarela
  v2wolverine: { color: '#1b3f9a', cutY: 1.42,
    draw(x, { P }) {
      const y = '#f2c230';
      plate(x, poly(x, [P(-0.42, 2.06), P(0.42, 2.06), P(0.16, 1.86), P(-0.16, 1.86)]), y, { line: '#6a4a00', w: 3 });
      for (const s of [-1, 1]) {
        const wing = () => { x.beginPath(); x.moveTo(...P(s * 0.06, 1.56)); x.quadraticCurveTo(...P(s * 0.3, 1.5), ...P(s * 0.62, 1.58)); x.quadraticCurveTo(...P(s * 0.95, 1.8), ...P(s * 1.02, 2.05)); x.quadraticCurveTo(...P(s * 0.62, 1.9), ...P(s * 0.42, 1.9)); x.quadraticCurveTo(...P(s * 0.16, 1.88), ...P(s * 0.06, 1.74)); x.closePath(); };
        plate(x, wing, '#111114', { line: '#000000', light: 'rgba(120,140,200,0.45)', w: 3 });
      }
    },
  },
  // Deadpool: máscara vermelha inteira, manchas pretas em volta dos olhos com borda em relevo, costuras
  v2deadpool: { skin: '#c1121f', color: '#c1121f', cutY: 0.9, noMouth: true,
    draw(x, { P }) {
      for (const s of [-1, 1]) {
        const [cx, cy] = P(s * 0.36, 1.7);
        plate(x, () => { x.save(); x.translate(cx, cy); x.rotate(s * 0.4); x.beginPath(); x.ellipse(s * 8, -6, 104, 120, 0, 0, TAU); x.restore(); }, '#141416', { line: '#000', light: 'rgba(255,120,120,0.35)', w: 3 });
      }
      for (const s of [-1, 1]) seam(x, line(x, [P(s * 0.86, 1.0), P(s * 0.95, 1.5), P(s * 0.7, 2.04)]), 'rgba(60,0,0,0.55)');
      seam(x, line(x, [P(0, 2.06), P(0, 1.88)]), 'rgba(60,0,0,0.55)');
      seam(x, line(x, [P(-0.3, 1.02), P(0, 0.98), P(0.3, 1.02)]), 'rgba(60,0,0,0.45)');
    },
  },
});

// ============================================================
//  ESTAMPAS DO TRONCO (PT(θ, y): θ=0 frente, y 0.4 barra → 1.15 gola)
// ============================================================
Object.assign(SHIRT_DETAILS, {
  v2capSuit(x, d, PT, W, H) {
    x.fillStyle = '#1d3f9a'; x.fillRect(0, 0, W, H);
    // listras vermelhas e brancas na barriga (frente e lados), contorno em relevo
    const top = 0.74, bot = 0.42, n = 5;
    for (let i = 0; i < n; i++) { const y0 = top - (top - bot) * i / n, y1 = top - (top - bot) * (i + 1) / n; const c = i % 2 ? '#f4f4f4' : '#c8102e';
      x.fillStyle = c; const [a, b] = PT(-1.55, y0), [e, f] = PT(1.55, y1); x.fillRect(a, b, e - a, f - b); }
    seam(x, line(x, [PT(-1.55, top), PT(1.55, top)]));
    for (const s of [-1, 1]) seam(x, line(x, [PT(s * 1.55, top), PT(s * 1.55, bot)]));
    // estrela grande no peito
    const [cx, cy] = PT(0, 0.92); plate(x, star(x, cx, cy, 62), '#f4f4f4', { line: '#0e2058', w: 3.5 });
    // escamas sutis da cota (azul)
    x.strokeStyle = 'rgba(10,30,90,0.35)'; x.lineWidth = 2;
    for (let r = 0; r < 6; r++) for (let i = 0; i < 36; i++) { const [px, py] = PT(-Math.PI + (i + (r % 2) * 0.5) * TAU / 36, 1.1 - r * 0.06); if (Math.abs(px - cx) < 80 && Math.abs(py - cy) < 80) continue; x.beginPath(); x.arc(px, py - 5, 10, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke(); }
  },
  v2cyclopsSuit(x, d, PT, W, H) {
    x.fillStyle = '#1f4fc4'; x.fillRect(0, 0, W, H);
    const Y = '#f2c230';
    for (const s of [-1, 1]) { // painéis amarelos nas laterais
      plate(x, poly(x, [PT(s * 0.95, 1.08), PT(s * 1.35, 1.08), PT(s * 1.35, 0.42), PT(s * 1.1, 0.42)]), Y, { line: '#6a4a00', w: 3 });
    }
    // alças em X douradas
    for (const s of [-1, 1]) plate(x, poly(x, [PT(s * 0.62, 1.12), PT(s * 0.8, 1.1), PT(-s * 0.08, 0.62), PT(-s * 0.26, 0.64)]), Y, { line: '#6a4a00', w: 3 });
    const [cx, cy] = PT(0, 0.8); plate(x, () => { x.beginPath(); x.arc(cx, cy, 26, 0, TAU); }, '#d8261c', { line: '#5a0a08', w: 3 });
    plate(x, () => { x.beginPath(); x.arc(cx, cy, 13, 0, TAU); }, '#f2c230', { line: '#6a4a00', w: 2 });
    stitch(x, line(x, [PT(-Math.PI, 0.5), PT(Math.PI, 0.5)]));
  },
  v2mystiqueSuit(x, d, PT, W, H) {
    x.fillStyle = '#2b66d4'; x.fillRect(0, 0, W, H);
    for (let r = 0; r < 10; r++) for (let i = 0; i < 40; i++) { const [px, py] = PT(-Math.PI + (i + (r % 2) * 0.5) * TAU / 40, 1.12 - r * 0.072); x.strokeStyle = 'rgba(14,40,120,0.5)'; x.lineWidth = 2.5; x.beginPath(); x.arc(px, py - 5, 11, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke(); x.strokeStyle = 'rgba(140,190,255,0.45)'; x.lineWidth = 1.4; x.beginPath(); x.arc(px, py - 7, 10, 0.2 * Math.PI, 0.8 * Math.PI); x.stroke(); }
    // vestido branco em V com cinto de caveiras
    const W2 = '#f4f4f4';
    plate(x, poly(x, [PT(-0.55, 1.12), PT(-0.18, 1.12), PT(0, 0.72), PT(0.18, 1.12), PT(0.55, 1.12), PT(0.62, 0.42), PT(-0.62, 0.42)]), W2, { line: '#8a8f99', w: 3 });
    softShade(x, ...PT(0, 0.55), 90, 40, 0.25, '120,120,150');
    const [bx, by] = PT(0, 0.5); for (let i = -2; i <= 2; i++) { const cx = bx + i * 34; plate(x, () => { x.beginPath(); x.arc(cx, by, 11, 0, TAU); }, '#e8e4da', { line: '#5a5650', w: 2 }); x.fillStyle = '#2a2a2e'; x.beginPath(); x.arc(cx - 4, by - 1, 2.6, 0, TAU); x.arc(cx + 4, by - 1, 2.6, 0, TAU); x.fill(); }
  },
  v2fourSuit(x, d, PT, W, H) {
    x.fillStyle = '#1b3f9a'; x.fillRect(0, 0, W, H);
    // gola e ombros pretos finos (uniforme do Quarteto)
    seam(x, line(x, [PT(-Math.PI, 1.06), PT(Math.PI, 1.06)]), 'rgba(0,0,0,0.5)');
    for (const s of [-1, 1]) stitch(x, line(x, [PT(s * 0.5, 1.06), PT(s * 0.62, 0.45)]));
    const [cx, cy] = PT(0, 0.88);
    plate(x, () => { x.beginPath(); x.arc(cx, cy, 46, 0, TAU); }, '#f4f4f4', { line: '#0b1f5a', w: 4 });
    x.save(); x.font = '900 64px "Arial Black", Impact, Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#1b3f9a'; x.fillText('4', cx, cy + 4); x.restore();
    plate(x, () => { x.beginPath(); x.arc(cx, cy, 46, 0, TAU); x.arc(cx, cy, 38, 0, TAU, true); }, '#0b1f5a', { line: 'rgba(0,0,0,0.3)', w: 1 });
    softShade(x, ...PT(0, 0.6), 160, 50, 0.18);
  },
  v2thanosArmor(x, d, PT, W, H) {
    const G = '#d4a82a', B = '#2a3a8a';
    x.fillStyle = B; x.fillRect(0, 0, W, H);
    // peitoral dourado em gomos + cinto de placas
    for (const s of [-1, 1]) plate(x, poly(x, [PT(s * 0.06, 1.1), PT(s * 0.62, 1.06), PT(s * 0.7, 0.86), PT(s * 0.4, 0.78), PT(s * 0.06, 0.8)]), G, { line: '#6a4a10', w: 3.5 });
    for (const y of [0.72, 0.64, 0.56]) for (const s of [-1, 1]) plate(x, () => { const [a, b] = PT(s * 0.04, y + 0.03), [c, e] = PT(s * 0.3, y - 0.03); x.beginPath(); x.roundRect(Math.min(a, c), b, Math.abs(c - a), e - b, 10); }, s > 0 ? '#3a4ca0' : '#3a4ca0', { line: '#141e50', w: 2.5 });
    plate(x, poly(x, [PT(-1.6, 0.5), PT(1.6, 0.5), PT(1.6, 0.42), PT(-1.6, 0.42)]), G, { line: '#6a4a10', w: 3 });
    const [cx, cy] = PT(0, 0.46); plate(x, () => { x.beginPath(); x.roundRect(cx - 30, cy - 18, 60, 36, 10); }, '#f0c84a', { line: '#6a4a10', w: 3 });
  },
  v2doomArmor(x, d, PT, W, H) {
    const S = '#8a9099', Gr = '#2f7a3a';
    x.fillStyle = S; x.fillRect(0, 0, W, H);
    // túnica verde por baixo (barra e faixa da frente) + placas de metal com rebites
    plate(x, poly(x, [PT(-0.3, 0.8), PT(0.3, 0.8), PT(0.36, 0.4), PT(-0.36, 0.4)]), Gr, { line: '#143a1a', light: 'rgba(160,255,170,0.25)', w: 3 });
    const [bx, by] = PT(0, 0.62); plate(x, () => { x.beginPath(); x.arc(bx, by, 22, 0, TAU); }, '#d4a82a', { line: '#6a4a10', w: 3 });
    const L = { line: '#3a3e46', shadow: 'rgba(0,0,0,0.3)', light: 'rgba(255,255,255,0.55)', w: 3.5 };
    for (const s of [-1, 1]) { emboss(x, line(x, [PT(s * 0.06, 1.1), PT(s * 0.06, 0.82), PT(s * 0.7, 0.86)]), L); emboss(x, line(x, [PT(s * 1.3, 1.1), PT(s * 1.3, 0.4)]), L); }
    for (const s of [-1, 1]) for (const y of [1.0, 0.9]) { const [px, py] = PT(s * 0.6, y); const gr = x.createRadialGradient(px - 2, py - 2, 1, px, py, 7); gr.addColorStop(0, '#f4f6fa'); gr.addColorStop(1, '#5a5f67'); x.fillStyle = gr; x.beginPath(); x.arc(px, py, 6, 0, TAU); x.fill(); }
  },
  v2lokiSuit(x, d, PT, W, H) {
    const Gn = '#1f6a42', G = '#d4a82a', K = '#15151a';
    x.fillStyle = Gn; x.fillRect(0, 0, W, H);
    // couro: painéis pretos laterais, alças douradas cruzadas com placas, escamas sutis no verde
    for (const s of [-1, 1]) plate(x, poly(x, [PT(s * 0.75, 1.12), PT(s * 1.6, 1.12), PT(s * 1.6, 0.42), PT(s * 0.6, 0.42)]), K, { line: '#000', light: 'rgba(160,255,190,0.18)', w: 3 });
    x.strokeStyle = 'rgba(0,40,20,0.35)'; x.lineWidth = 2; for (let r = 0; r < 8; r++) for (let i = 0; i < 12; i++) { const [px, py] = PT(-0.6 + (i + (r % 2) * 0.5) * 0.1, 1.08 - r * 0.075); x.beginPath(); x.arc(px, py - 4, 8, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke(); }
    for (const s of [-1, 1]) plate(x, poly(x, [PT(s * 0.55, 1.12), PT(s * 0.72, 1.1), PT(-s * 0.1, 0.6), PT(-s * 0.26, 0.62)]), G, { line: '#6a4a10', w: 3 });
    for (const [t, y] of [[0.34, 0.94], [-0.34, 0.94]]) { const [px, py] = PT(t, y); plate(x, () => { x.beginPath(); x.ellipse(px, py, 14, 10, 0, 0, TAU); }, '#f0c84a', { line: '#6a4a10', w: 2.5 }); }
    plate(x, poly(x, [PT(-Math.PI, 0.52), PT(Math.PI, 0.52), PT(Math.PI, 0.43), PT(-Math.PI, 0.43)]), K, { line: '#000', w: 2 });
    const [cx, cy] = PT(0, 0.475); plate(x, () => { x.beginPath(); x.roundRect(cx - 24, cy - 16, 48, 32, 8); }, G, { line: '#6a4a10', w: 3 });
  },
  v2witchSuit(x, d, PT, W, H) {
    const R = '#c8102e', D = '#5a0710', G = '#d4a82a';
    x.fillStyle = R; x.fillRect(0, 0, W, H);
    // corset: painéis escuros em V, debrum dourado, costuras
    plate(x, poly(x, [PT(-0.7, 1.12), PT(-0.12, 1.12), PT(0, 0.98), PT(0.12, 1.12), PT(0.7, 1.12), PT(0.5, 0.42), PT(-0.5, 0.42)]), D, { line: G, light: 'rgba(255,220,140,0.45)', w: 3.5 });
    plate(x, poly(x, [PT(-0.36, 0.98), PT(0, 0.86), PT(0.36, 0.98), PT(0.26, 0.42), PT(-0.26, 0.42)]), R, { line: G, light: 'rgba(255,220,140,0.45)', w: 3 });
    for (const t of [-0.12, 0, 0.12]) stitch(x, line(x, [PT(t, 0.86), PT(t * 0.8, 0.44)]), 'rgba(255,210,150,0.3)');
    softShade(x, ...PT(0, 0.5), 120, 40, 0.22);
  },
  v2galactusArmor(x, d, PT, W, H) {
    const P = '#6a3fa8', B = '#2f5fd0', G = '#f2c14e';
    x.fillStyle = P; x.fillRect(0, 0, W, H);
    // peitoral azul com o "M" dourado e o disco central
    plate(x, poly(x, [PT(-0.62, 1.1), PT(0.62, 1.1), PT(0.5, 0.62), PT(0, 0.5), PT(-0.5, 0.62)]), B, { line: '#122a70', w: 3.5 });
    for (const s of [-1, 1]) plate(x, poly(x, [PT(s * 0.6, 1.12), PT(s * 0.46, 1.12), PT(s * 0.06, 0.66), PT(s * 0.16, 0.6)]), G, { line: '#7a5a10', w: 3 });
    const [cx, cy] = PT(0, 0.86); plate(x, () => { x.beginPath(); x.arc(cx, cy, 30, 0, TAU); }, G, { line: '#7a5a10', w: 3 }); plate(x, () => { x.beginPath(); x.arc(cx, cy, 15, 0, TAU); }, '#e04a2a', { line: '#6a1a08', w: 2 });
    plate(x, poly(x, [PT(-Math.PI, 0.5), PT(Math.PI, 0.5), PT(Math.PI, 0.42), PT(-Math.PI, 0.42)]), G, { line: '#7a5a10', w: 2.5 });
    for (const s of [-1, 1]) stitch(x, line(x, [PT(s * 1.3, 1.1), PT(s * 1.3, 0.5)]));
  },
  v2wolverineSuit(x, d, PT, W, H) {
    const Y = '#f2c230', B = '#1b3f9a', K = '#111114';
    x.fillStyle = Y; x.fillRect(0, 0, W, H);
    // laterais azuis com as "garras" pretas subindo (listras de tigre) em relevo
    for (const s of [-1, 1]) {
      plate(x, poly(x, [PT(s * 0.62, 1.12), PT(s * 1.65, 1.12), PT(s * 1.65, 0.42), PT(s * 0.5, 0.42), PT(s * 0.62, 0.62), PT(s * 0.5, 0.8), PT(s * 0.66, 0.96)]), B, { line: '#0b1f5a', w: 3 });
      for (const [y, k] of [[0.98, 1], [0.78, 0.9], [0.58, 0.8]]) plate(x, poly(x, [PT(s * 0.58, y + 0.05), PT(s * 0.58, y - 0.03), PT(s * (0.3 - 0.06 * k), y - 0.01)]), K, { line: '#000', w: 2, light: 'rgba(255,255,255,0.2)' });
    }
    plate(x, poly(x, [PT(-Math.PI, 0.52), PT(Math.PI, 0.52), PT(Math.PI, 0.43), PT(-Math.PI, 0.43)]), K, { line: '#000', w: 2 });
    const [cx, cy] = PT(0, 0.475); plate(x, () => { x.beginPath(); x.roundRect(cx - 32, cy - 20, 64, 40, 12); }, '#c8102e', { line: '#4a0408', w: 3 });
    x.strokeStyle = '#d4a82a'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx - 14, cy - 10); x.lineTo(cx + 14, cy + 10); x.moveTo(cx + 14, cy - 10); x.lineTo(cx - 14, cy + 10); x.stroke();
  },
  v2deadpoolSuit(x, d, PT, W, H) {
    const R = '#c1121f', K = '#141416';
    x.fillStyle = R; x.fillRect(0, 0, W, H);
    for (const s of [-1, 1]) plate(x, poly(x, [PT(s * 0.7, 1.12), PT(s * 1.6, 1.12), PT(s * 1.6, 0.42), PT(s * 0.55, 0.42), PT(s * 0.64, 0.8)]), K, { line: '#000', light: 'rgba(255,100,100,0.25)', w: 3 });
    // alças cruzadas pretas com bolsinhos
    for (const s of [-1, 1]) plate(x, poly(x, [PT(s * 0.55, 1.12), PT(s * 0.7, 1.1), PT(-s * 0.06, 0.6), PT(-s * 0.2, 0.62)]), K, { line: '#000', w: 2.5, light: 'rgba(255,255,255,0.18)' });
    for (const [t, y] of [[0.36, 0.96], [-0.36, 0.96]]) { const [px, py] = PT(t, y); plate(x, () => { x.beginPath(); x.roundRect(px - 14, py - 12, 28, 24, 6); }, '#2a2a2e', { line: '#000', w: 2 }); }
    for (const s of [-1, 1]) stitch(x, line(x, [PT(s * 0.25, 1.1), PT(s * 0.3, 0.6)]), 'rgba(60,0,0,0.5)');
  },
});
// brilho por texel: tecidos foscos com relevo brilhante
for (const k of ['v2capSuit', 'v2cyclopsSuit', 'v2fourSuit', 'v2wolverineSuit', 'v2deadpoolSuit', 'v2witchSuit']) SHIRT_GLOSS[k] = (x, d, PT, W, H) => { matteAll(x, W, H, 0.1); };

// ============================================================
//  PEÇAS
// ============================================================
Object.assign(PARTS, {
  // ---- cinto: barra almofadada + fivela (round | x | plate | dp) ----
  kitBelt(o, rig) {
    const g = new THREE.Group(); const bm = kmat(o.color || '#111114'), fm = kmat(o.buckle || '#d4a82a', { k: 0.1 });
    const y = o.y || 0.585, r = torsoR(y) * (o.scale || 1.0) + 0.02;
    const b = M(band(r, o.w || 0.04, 40), bm, g, 0); b.position.y = y; b.scale.set(1, (o.h || 1) , 0.85);
    const z = r * 0.85 + 0.03; const bk = new THREE.Group(); bk.position.set(0, y, z); g.add(bk);
    const kind = o.kind || 'plate';
    if (kind === 'round' || kind === 'dp') { const d = M(lathe([[0.0, -0.02], [0.075, -0.02], [0.09, -0.005], [0.09, 0.01], [0.075, 0.022], [0.0, 0.024]], 24), fm, bk, 0.006); d.rotation.x = Math.PI / 2; d.scale.setScalar(o.bs || 1);
      if (kind === 'dp') { const h = M(new THREE.CircleGeometry(0.074, seg(24), Math.PI / 2, Math.PI), kmat('#141416'), bk, 0); h.position.z = 0.0245; const bar = M(new THREE.CapsuleGeometry(0.008, 0.13, 3, 6), kmat('#141416'), bk, 0); bar.position.z = 0.025; bar.scale.z = 0.4; } }
    else if (kind === 'x') { const geos = []; for (const a of [0.8, -0.8]) { const c = new THREE.CapsuleGeometry(0.022, 0.12, 4, 8); c.rotateZ(a); c.scale(1, 1, 0.5); geos.push(c); } M(mergeGeometries(geos), fm, bk, 0.005).position.z = 0.012; }
    else { const p = M(new THREE.CapsuleGeometry(0.05, 0.06, 4, 12), fm, bk, 0.006); p.rotation.z = Math.PI / 2; p.scale.set(1, 1.1, 0.45); }
    return g;
  },
  // ---- ombreiras genéricas: cúpula + aro (Thanos, Destino, Galactus) ----
  kitPauldrons(o, rig) {
    const m = kmat(o.color || '#d4a82a'), rm = kmat(o.rim || o.color || '#d4a82a', { k: 0.08 }); const k = o.size || 1;
    const dome = new THREE.SphereGeometry(0.22 * k, seg(20), seg(12), 0, TAU, 0, Math.PI * 0.55);
    rig.arms.forEach((piv) => {
      const sh = M(dome, m, piv, 0.01); sh.position.y = -0.04; sh.scale.set(1.04, 0.85, 1.04);
      const rim = M(band(0.205 * k, 0.022, 24), rm, piv, 0); rim.position.y = -0.055;
      if (o.spike) { const s = M(new THREE.ConeGeometry(0.05, 0.14, 8), rm, piv, 0.006); s.position.y = 0.16 * k; }
    });
    return null;
  },
  // ---- viseira do Ciclope: faixa que segue a cabeça, rubi brilhante com moldura ----
  kitVisor(o, rig) {
    hideEyes(rig);
    const g = new THREE.Group(); const y0 = o.y || 1.74, h = o.h || 0.12, t = o.t || 0.95;
    const pts = []; const N = 18;
    for (let i = 0; i <= N; i++) { const th = -t + 2 * t * i / N; const k = 1 - 0.25 * Math.pow(Math.abs(th) / t, 4); pts.push([th, y0 + h * k + 0.02 * Math.cos(th * 2)]); }
    for (let i = N; i >= 0; i--) { const th = -t + 2 * t * i / N; const k = 1 - 0.25 * Math.pow(Math.abs(th) / t, 4); pts.push([th, y0 - h * k * 0.85 + 0.02 * Math.cos(th * 2)]); }
    const inner = pts.map(([th, y]) => [th * 0.88, y0 + (y - y0) * 0.7]);
    M(headPatch(pts, { off0: 0.004, off1: 0.06, edge: 0.45, rings: 4 }), kmat(o.frame || '#f2c230', { k: 0.1 }), g, 0).name = 'viseira';
    const lens = new THREE.MeshBasicMaterial({ color: o.color || '#ff3344' });
    M(headPatch(inner, { off0: 0.056, off1: 0.075, edge: 0.6, rings: 3 }), lens, g, 0).name = 'rubi';
    // brilho: faixa clara fina em cima do rubi
    const hl = inner.slice(0, N + 1).map(([th, y]) => [th * 0.9, y - 0.006]); const hl2 = [...hl, ...hl.slice().reverse().map(([th, y]) => [th, y - 0.014])];
    M(headPatch(hl2, { off0: 0.077, off1: 0.079, edge: 0.5, rings: 1, tuck: 0 }), new THREE.MeshBasicMaterial({ color: '#ffb0b0' }), g, 0);
    return onHead(g);
  },
  // ---- manopla do infinito 2.0: luva dourada com sino largo e seis joias encravadas ----
  kitGauntlet(o, rig) {
    const i = o.hand === 'right' ? 0 : 1; const { fist, thumb } = rig.fists[i], arm = rig.arms[i];
    const gold = kmat(o.color || '#e8b923', { k: 0.2 }); fist.material = gold; thumb.material = gold; fist.scale.multiplyScalar(1.16);
    for (const c of [...fist.children]) if (c.isMesh && c.geometry && c.geometry.type === 'OctahedronGeometry') c.visible = false;
    M(lathe([[0.15, -0.3], [0.165, -0.36], [0.19, -0.44], [0.205, -0.48], [0.2, -0.5], [0.17, -0.5]], 22), gold, arm, 0.008).name = 'manopla';
    const gems = ['#a14dff', '#3a8dff', '#ff3a3a', '#ff9a1f', '#3ae06a', '#ffe83a'];
    const bez = []; const gg = new THREE.Group(); arm.add(gg);
    const ft = fist.position;
    gems.forEach((c, k) => {
      const p = k < 5 ? new THREE.Vector3((k - 2) * 0.055, ft.y + 0.02 - Math.abs(k - 2) * 0.012, ft.z + 0.17) : new THREE.Vector3(0, -0.43, 0.2);
      const gm = new THREE.Mesh(new THREE.SphereGeometry(k === 5 ? 0.045 : 0.026, seg(10), seg(8)), new THREE.MeshBasicMaterial({ color: c })); gm.position.copy(p); gm.scale.z = 0.7; gg.add(gm);
      const b = new THREE.TorusGeometry(k === 5 ? 0.048 : 0.029, 0.008, 5, 12); b.translate(p.x, p.y, p.z - 0.004); bez.push(b);
    });
    M(mergeGeometries(bez), kmat('#a8741a', { k: 0.05 }), gg, 0);
    return null;
  },
  // ---- capuz pontudo do Wolverine 2.0: duas barbatanas curvas e almofadadas ----
  kitCowlFins(o, rig) {
    const g = new THREE.Group(); const m = kmat(o.color || '#1b3f9a'), bm = kmat(o.accent || '#111114');
    const sh = new THREE.Shape(); sh.moveTo(-0.11, 0); sh.quadraticCurveTo(-0.08, 0.22, 0.06, 0.42); sh.quadraticCurveTo(0.04, 0.2, 0.12, 0); sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.022, bevelSegments: 3, curveSegments: 10 }); geo.translate(0, 0, -0.025);
    for (const s of [-1, 1]) {
      const p = headPoint(s * 0.72, 1.92, -0.03); const f = M(geo, bm, g, 0.008); f.position.copy(p); f.rotation.set(0, s * 0.72, s * -0.35); f.scale.x = s;
      void m;
    }
    return onHead(g);
  },
});

// ============================================================
//  LOTE 3 · amigos (time Tech e Brechó): roupa do dia a dia
// ============================================================
// barba rala 2.0: sombra suave no formato do queixo + fios curtinhos direcionais (no lugar da mancha de pontinhos)
function stubble(x, P, color) {
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const top = (th) => { const e = Math.abs(th) / 0.92; return 1.38 - e * e * 0.12; }, bot = (th) => 1.02 + Math.abs(th) / 0.92 * 0.1;
  // sombra azulada bem leve que some antes da borda (sem contorno duro)
  const [cx, cy] = P(0, 1.1); const g = x.createRadialGradient(cx, cy, 10, cx, cy, 150); g.addColorStop(0, color + '30'); g.addColorStop(0.6, color + '18'); g.addColorStop(1, color + '00');
  x.save(); x.translate(cx, cy); x.scale(1.5, 0.55); x.translate(-cx, -cy); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, 150, 0, TAU); x.fill(); x.restore();
  x.lineWidth = 1.2; x.lineCap = 'round';
  for (let i = 0; i < 1300; i++) {
    const th = (rnd() * 2 - 1) * 0.92, t = rnd(), y = bot(th) + (top(th) - bot(th)) * t;
    const fade = Math.min(1, (1 - t) / 0.35) * Math.min(1, (0.92 - Math.abs(th)) / 0.25); if (rnd() > fade) continue; // rareia nas bordas
    const [px, py] = P(th, y); const a = Math.PI / 2 + th * 0.9 + (rnd() - 0.5) * 0.6;
    x.strokeStyle = color + (fade > 0.7 ? '80' : '55'); x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * 3.2, py + Math.sin(a) * 3.2); x.stroke();
  }
}
Object.assign(FACE_MASKS, {
  // sem máscara (corte fora da cabeça): só pinta a barba rala por cima
  v2stubbleHiro: { color: '#000', cutY: 2.3, cutX: Math.PI, over(x, { P }) { stubble(x, P, '#2a1a10'); } },
});
// camiseta/moletom: malha fininha, costuras dos ombros e laterais, gola com sombra (vai por baixo do logo/estampa da skin)
Object.assign(SHIRT_DETAILS, {
  v2tee(x, d, PT, W, H) {
    x.save(); x.globalAlpha = 0.035; x.strokeStyle = d.dark ? '#ffffff' : '#000000'; x.lineWidth = 1;
    for (let i = 0; i < W; i += 4) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); }
    x.restore();
    const c = d.dark ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.22)';
    for (const s of [-1, 1]) { stitch(x, line(x, [PT(s * 0.38, 1.12), PT(s * 1.3, 1.0)]), c); stitch(x, line(x, [PT(s * 1.57, 1.0), PT(s * 1.57, 0.42)]), c); }
    stitch(x, line(x, [PT(-Math.PI, 0.47), PT(Math.PI, 0.47)]), c);
    // gola careca canelada
    x.save(); x.strokeStyle = d.rib || 'rgba(0,0,0,0.25)'; x.lineWidth = 10; x.beginPath(); for (let i = 0; i <= 40; i++) { const th = -Math.PI + i * TAU / 40; x.lineTo(...PT(th, 1.12 - 0.05 * Math.pow(Math.cos(th / 2), 8))); } x.stroke(); x.restore();
  },
});
SHIRT_GLOSS.v2tee = (x, d, PT, W, H) => { matteAll(x, W, H, 0.06); };
export const KIT2 = { plate, poly, line, star, stitch, seam, softShade, hideEyes };
