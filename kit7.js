// ============================================================
//  Docão Shooter 2.0 · KIT, LOTE 8 (skins padrão: Rei do Pop, Rapper, Bruxinho, Pescador, Choquinho, Fantasminha,
//  Esqueletão, Cavaleiro Galáctico, Nômade do Deserto). Só cliente. Fedora e chapéu de pescador assentados, cachecol
//  listrado com pontas caídas, colete de pesca, cinto de bolsinhas, texturas de osso e de traje destilador.
// ============================================================
import * as THREE from 'three';
import { PARTS, FACE_MASKS, SHIRT_DETAILS, torsoR, headR } from './docao.js';
import { seg } from './poly.js';
import { mergeGeometries } from './vendor/BufferGeometryUtils.js';
import { KIT, kmat, SHIRT_GLOSS, TEX_KINDS } from './kit.js';
import { KIT2 } from './kit2.js';
import { KIT5 } from './kit5.js';

const { M, ktex, emboss, matteAll, lathe, band, onHead } = KIT;
const { plate, poly, line, stitch, softShade } = KIT2;
const { torsoPatch } = KIT5;
const TAU = Math.PI * 2, TZ = 0.85;
const hideTuft = (rig) => { for (const t of rig.tuft || []) t.visible = false; };

// ---------- texturas ----------
// osso desenhado na frente do membro (u = 0/1 é a frente no lathe), com brilho verde em volta
function boneShape(x, cx, y0, y1, w) {
  x.beginPath(); x.moveTo(cx - w * 0.35, y0 + w); x.lineTo(cx - w * 0.35, y1 - w); x.arc(cx - w * 0.45, y1 - w * 0.55, w * 0.5, -Math.PI / 2 - 0.6, Math.PI * 0.9, true); x.arc(cx + w * 0.45, y1 - w * 0.55, w * 0.5, Math.PI * 0.1, -Math.PI / 2 + 0.6, true);
  x.lineTo(cx + w * 0.35, y0 + w); x.arc(cx + w * 0.45, y0 + w * 0.55, w * 0.5, Math.PI / 2 - 0.6, -Math.PI * 0.9, true); x.arc(cx - w * 0.45, y0 + w * 0.55, w * 0.5, -Math.PI * 0.1, Math.PI / 2 + 0.6, true); x.closePath();
}
TEX_KINDS.bone = (base, glow, ts) => ktex('bone' + base + glow, 512, 512, ts, (x, W, H) => {
  x.fillStyle = base; x.fillRect(0, 0, W, H);
  for (const cx of [0, W]) {
    x.save(); x.shadowColor = glow; x.shadowBlur = 22;
    plate(x, () => boneShape(x, cx, H * 0.06, H * 0.5, 46), '#f7f7f2', { line: '#9a9a90', w: 2.5, light: 'rgba(255,255,255,0.7)' });
    for (const dx of [-22, 22]) plate(x, () => boneShape(x, cx + dx, H * 0.54, H * 0.95, 26), '#f7f7f2', { line: '#9a9a90', w: 2, light: 'rgba(255,255,255,0.7)' });
    x.restore();
  }
});
// traje destilador: borracha escura com nervuras horizontais e tubinho lateral
TEX_KINDS.ribbed = (base, tube, ts) => ktex('ribbed' + base + tube, 512, 512, ts, (x, W, H) => {
  x.fillStyle = base; x.fillRect(0, 0, W, H);
  for (let j = 0; j < 22; j++) { const y = (j + 0.5) * H / 22; emboss(x, () => { x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); }, { line: 'rgba(0,0,0,0.55)', shadow: 'rgba(0,0,0,0.2)', light: 'rgba(255,255,255,0.12)', w: 3 }); }
  for (const cx of [W * 0.25, W * 0.75]) emboss(x, () => { x.beginPath(); x.moveTo(cx, 0); x.lineTo(cx, H); }, { line: tube, shadow: 'rgba(0,0,0,0.5)', light: 'rgba(255,255,255,0.5)', w: 8 });
});
// pano de areia gasto: trama, manchas de poeira e barra desfiada embaixo
TEX_KINDS.sand = (base, dark, ts) => ktex('sand' + base + dark, 512, 512, ts, (x, W, H) => {
  x.fillStyle = base; x.fillRect(0, 0, W, H);
  x.save(); x.globalAlpha = 0.12; x.fillStyle = dark; for (let i = 0; i < W; i += 6) x.fillRect(i, 0, 2, H); for (let j = 0; j < H; j += 6) x.fillRect(0, j, W, 2); x.restore();
  let s = 77; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 18; i++) { const g = x.createRadialGradient(0, 0, 1, 0, 0, 70); g.addColorStop(0, 'rgba(90,60,30,0.16)'); g.addColorStop(1, 'rgba(90,60,30,0)'); x.save(); x.translate(r() * W, r() * H); x.fillStyle = g; x.fillRect(-70, -70, 140, 140); x.restore(); }
  x.fillStyle = dark; x.globalAlpha = 0.5; for (let i = 0; i < W; i += 9) x.fillRect(i, H - 10 - r() * 16, 3, 30); x.globalAlpha = 1;
  matteAll(x, W, H, 0.02);
});

// ============================================================
//  ROSTO / ESTAMPAS
// ============================================================
Object.assign(FACE_MASKS, {
  // caveira: osso claro, órbitas fundas com brilho verde, maçãs do rosto, trinca na testa e pontos de dente
  v2skull: { skin: '#efede2', color: '#000', cutY: 2.3, cutX: Math.PI,
    over(x, { P }) {
      for (const s of [-1, 1]) { const [cx, cy] = P(s * 0.33, 1.73); const g = x.createRadialGradient(cx, cy, 30, cx, cy, 78); g.addColorStop(0, 'rgba(40,60,40,0.0)'); g.addColorStop(0.5, 'rgba(30,40,30,0.75)'); g.addColorStop(0.8, 'rgba(141,255,106,0.45)'); g.addColorStop(1, 'rgba(141,255,106,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, 80, 0, Math.PI * 2); x.fill();
        const [bx, by] = P(s * 0.75, 1.42); const h = x.createRadialGradient(bx, by, 4, bx, by, 60); h.addColorStop(0, 'rgba(90,90,80,0.35)'); h.addColorStop(1, 'rgba(90,90,80,0)'); x.fillStyle = h; x.beginPath(); x.arc(bx, by, 60, 0, Math.PI * 2); x.fill(); }
      x.strokeStyle = 'rgba(70,70,62,0.7)'; x.lineWidth = 3; x.lineCap = 'round'; const c = [P(0.25, 2.0), P(0.18, 1.94), P(0.24, 1.9), P(0.16, 1.85)]; x.beginPath(); c.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke();
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const [tx, ty] = P(s * (0.42 + k * 0.08), 1.27 + k * 0.012); x.beginPath(); x.moveTo(tx, ty - 9); x.lineTo(tx, ty + 9); x.stroke(); }
    } },
  // cicatriz em raio na testa
  v2scar: { color: '#000', cutY: 2.3, cutX: Math.PI,
    over(x, { P }) { const pts = [P(0.12, 1.98), P(0.02, 1.92), P(0.1, 1.9), P(-0.02, 1.83)]; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = 'rgba(160,40,30,0.85)'; x.lineWidth = 7; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); x.strokeStyle = 'rgba(255,170,140,0.6)'; x.lineWidth = 2; x.stroke(); } },
});
Object.assign(SHIRT_DETAILS, {
  // jaqueta militar do Rei do Pop: alamares dourados no peito, gola dourada, botões e braçadeira
  v2military(x, d, PT, W, H) {
    const G = d.gold || '#e8b830';
    for (const s of [-1, 1]) softShade(x, ...PT(s * 1.2, 0.75), 90, 170, 0.08);
    plate(x, poly(x, [PT(-Math.PI, 1.15), PT(Math.PI, 1.15), PT(Math.PI, 1.07), PT(-Math.PI, 1.07)]), G, { line: '#8a6a14', w: 2 });
    for (const y of [1.0, 0.9, 0.8, 0.7, 0.6]) for (const s of [-1, 1]) {
      emboss(x, line(x, [PT(s * 0.08, y), PT(s * 0.42, y + 0.01)]), { line: G, shadow: 'rgba(60,0,0,0.4)', light: 'rgba(255,240,190,0.7)', w: 5 });
      emboss(x, () => { const [cx, cy] = PT(s * 0.45, y + 0.01); x.beginPath(); x.arc(cx, cy, 9, 0, TAU); }, { line: G, shadow: 'rgba(60,0,0,0.4)', light: 'rgba(255,240,190,0.7)', w: 3 });
      const [bx, by] = PT(s * 0.08, y); plate(x, () => { x.beginPath(); x.arc(bx, by, 7, 0, TAU); }, G, { line: '#8a6a14', w: 1.5, light: 'rgba(255,255,255,0.6)' });
    }
    const [, ay0] = PT(0, 0.56), [, ay1] = PT(0, 0.5); x.fillStyle = G; x.fillRect(0, ay0, W, ay1 - ay0);
  },
});
SHIRT_GLOSS.v2military = (x, d, PT, W, H) => { matteAll(x, W, H, 0.12); };

// ============================================================
//  PEÇAS
// ============================================================
Object.assign(PARTS, {
  // ---- fedora: copa com vinco central e beliscão na frente, aba quebrada (frente desce, atrás sobe), fita ----
  kitFedora(o, rig) {
    hideTuft(rig);
    const g = new THREE.Group(); const m = kmat(o.color || '#15151a', { k: 0.05 }); m.side = THREE.DoubleSide;
    const R0 = o.r || 0.4;
    const crown = lathe([[R0, 0.0], [R0 - 0.01, 0.12], [R0 - 0.04, 0.24], [R0 - 0.1, 0.3], [0.15, 0.31], [0.001, 0.27]], 36);
    const p = crown.attributes.position;
    for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i); const h = Math.max(0, (Y - 0.16) / 0.15); const dent = Math.exp(-X * X / 0.03) * 0.09 * h * (Z < 0.25 ? 1 : 0.4); const pinch = Z > 0 ? 1 - 0.3 * h * Math.min(1, Z / R0) : 1; p.setXYZ(i, X * pinch, Y - dent, Z); }
    crown.computeVertexNormals(); M(crown, m, g, 0.012).name = 'copa';
    const W = o.brim || 0.66;
    const brimG = () => { const geo = new THREE.RingGeometry(R0 - 0.01, W, seg(48), 2); geo.rotateX(-Math.PI / 2); const q = geo.attributes.position; for (let i = 0; i < q.count; i++) { const X = q.getX(i), Z = q.getZ(i), a = Math.atan2(X, Z), t = Math.max(0, (Math.hypot(X, Z) - R0) / (W - R0)); const c = Math.cos(a); q.setY(i, t * (c > 0 ? -0.07 * c : 0.09 * -c) + t * t * 0.04 * Math.pow(Math.sin(a), 2)); } geo.computeVertexNormals(); return geo; };
    M(brimG(), m, g, 0.01).name = 'aba'; const u = M(brimG(), m, g, 0); u.position.y = -0.02;
    M(lathe([[R0 + 0.006, 0.02], [R0 + 0.004, 0.085]], 36), kmat(o.band || '#f4f4f4'), g, 0);
    g.position.set(0, o.y || 1.82, -0.03); g.rotation.set(o.tilt == null ? -0.1 : o.tilt, 0, o.cock == null ? -0.12 : o.cock); return onHead(g);
  },
  // ---- chapéu de pescador: copa assentada, aba caída com pespontos, anzol e iscas ----
  kitBucketHat(o, rig) {
    hideTuft(rig);
    const g = new THREE.Group(); const m = kmat(o.color || '#8a8a5c', { k: 0.04 }); m.side = THREE.DoubleSide;
    const R0 = 0.41;
    M(lathe([[R0 + 0.15, -0.1], [R0 + 0.07, -0.055], [R0, 0.0], [R0 - 0.01, 0.12], [R0 - 0.06, 0.22], [0.2, 0.26], [0.001, 0.26]], 36), m, g, 0.012).name = 'copa';
    const st = kmat(o.stitch || '#5a5a38');
    for (const [r, y] of [[R0 + 0.09, -0.1], [R0 + 0.035, -0.04]]) M(band(r, 0.005, 36), st, g, 0).position.y = y;
    M(lathe([[R0 + 0.006, 0.01], [R0 + 0.002, 0.07]], 36), kmat(o.band || '#5a5a38'), g, 0);
    const hook = M(new THREE.TorusGeometry(0.035, 0.008, 6, 12, Math.PI * 1.4), kmat('#d0d4da', { k: 0.05 }), g, 0); hook.position.set(0.3, 0.12, 0.25); hook.rotation.y = 0.8;
    const lure = M(new THREE.SphereGeometry(0.03, 8, 6), kmat(o.lure || '#e8322a'), g, 0.003); lure.position.set(-0.28, 0.1, 0.29); lure.scale.set(1, 1.6, 1);
    g.position.set(0, 1.86, -0.03); g.rotation.set(-0.16, 0, 0.05); return onHead(g);
  },
  // ---- cachecol listrado: volta no pescoço + duas pontas caídas no peito com franja ----
  kitScarf(o, rig) {
    const g = new THREE.Group(); const [a, b] = o.colors || ['#8b1a1a', '#d4a537'];
    const tex = KIT.resolveTex(`stripe:${a}:${b}`, rig); const m = kmat('#ffffff', { map: tex }); m.side = THREE.DoubleSide;
    const ring = M(lathe([[torsoR(1.12) + 0.03, 1.2], [torsoR(1.1) + 0.08, 1.13], [torsoR(1.06) + 0.06, 1.05]], 30), kmat(a), g, 0.01); ring.scale.z = TZ;
    const plain = kmat(a);
    for (const [s, len] of [[-1, 0.5], [1, 0.38]]) {
      const tail = torsoPatch((u, v) => [s * 0.22 + (u - 0.5) * 0.24, 1.08 - v * len], 3, 8, 0.05, (u, v) => 0.01 * v);
      const mesh = M(tail, plain, g, 0.008); void mesh;
      const strip = (y0, y1) => torsoPatch((u, v) => [s * 0.22 + (u - 0.5) * 0.24, y0 - v * (y0 - y1)], 3, 1, 0.056);
      for (let k = 0; k < 3; k++) { const y0 = 1.0 - k * len / 3.2; M(strip(y0, y0 - 0.05), kmat(b), g, 0); }
      const fy = 1.08 - len; const fr = []; for (let k = 0; k < 6; k++) { const ang = s * 0.22 + (k / 5 - 0.5) * 0.22, r = torsoR(fy) + 0.055; const pl = new THREE.PlaneGeometry(0.018, 0.07); pl.translate(0, -0.035, 0); pl.rotateY(ang); pl.translate(Math.sin(ang) * r, fy, Math.cos(ang) * r * TZ); fr.push(pl); }
      const fm = kmat(a); fm.side = THREE.DoubleSide; M(mergeGeometries(fr), fm, g, 0);
    }
    return g;
  },
  // ---- colete de pesca: painéis que seguem o tronco, bolsos com aba, argola ----
  kitFishVest(o, rig) {
    const g = new THREE.Group(); const m = kmat(o.color || '#c2ae7e'); m.side = THREE.DoubleSide; const pm = kmat(o.pocket || '#a8925e');
    for (const s of [-1, 1]) M(torsoPatch((u, v) => [s * (0.2 + u * 1.25), 1.1 - v * 0.62 - (1 - u) * 0.0], 8, 6, 0.025), m, g, 0.01);
    M(torsoPatch((u, v) => [Math.PI + (u - 0.5) * 2 * 1.75, 1.1 - v * 0.62], 10, 6, 0.025), m, g, 0.01);
    for (const s of [-1, 1]) for (const [a, y] of [[0.5, 0.82], [0.5, 0.62], [0.95, 0.62]]) {
      M(torsoPatch((u, v) => [s * (a - 0.14 + u * 0.28), y - v * 0.14], 3, 2, 0.045), pm, g, 0.006);
      M(torsoPatch((u, v) => [s * (a - 0.15 + u * 0.3), y + 0.01 - v * 0.045], 3, 1, 0.055), m, g, 0.005);
    }
    const ring = M(new THREE.TorusGeometry(0.025, 0.007, 6, 12), kmat('#c9ced6', { k: 0.05 }), g, 0); const r0 = torsoR(0.98) + 0.05; ring.position.set(Math.sin(0.4) * r0, 0.98, Math.cos(0.4) * r0 * TZ);
    return g;
  },
  // ---- cinto de bolsinhas (utilidades) ----
  kitPouchBelt(o, rig) {
    const g = new THREE.Group(); const bm = kmat(o.color || '#3e2a18'), pm = kmat(o.pouch || o.color || '#5a3b22');
    const y = o.y || 0.56, r = torsoR(y) + 0.025; const b = M(band(r, 0.04, 40), bm, g, 0.006); b.position.y = y; b.scale.set(1, 1.3, TZ);
    for (const a of o.at || [-0.9, -0.45, 0.45, 0.9, Math.PI - 0.6, Math.PI + 0.6]) { const p = M(new THREE.BoxGeometry(0.1, 0.11, 0.06), pm, g, 0.006); p.position.set(Math.sin(a) * (r + 0.03), y - 0.01, Math.cos(a) * (r + 0.03) * TZ); p.rotation.y = a; }
    if (o.buckle) { const k = M(new THREE.BoxGeometry(0.1, 0.08, 0.025), kmat(o.buckle, { k: 0.08 }), g, 0.004); k.position.set(0, y, r * TZ + 0.03); }
    return g;
  },
});
void line; void stitch; void headR;
