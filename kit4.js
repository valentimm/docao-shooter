// ============================================================
//  Docão Shooter 2.0 · KIT, LOTE 5 (Ásia: Panda, Monge Shaolin, Terracota, Dança do Leão, Imperador Dragão, Kung Fu).
//  Só cliente. Texturas novas (pelo, barro, plaquinhas), estampas e peças: patinhas, bastão nas costas.
// ============================================================
import * as THREE from 'three';
import { PARTS, FACE_MASKS, SHIRT_DETAILS } from './docao.js';
import { seg } from './poly.js';
import { mergeGeometries } from './vendor/BufferGeometryUtils.js';
import { KIT, kmat, SHIRT_GLOSS, TEX_KINDS } from './kit.js';
import { KIT2 } from './kit2.js';

const { M, ktex, emboss, matteAll, lathe } = KIT;
const { plate, poly, line, stitch, softShade } = KIT2;
const TAU = Math.PI * 2;
const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const shade = (hex, k) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); };

// ---------- texturas ----------
// pelo de pelúcia: fiozinhos curvos claros/escuros (fosco, com brilho só nas pontas)
function furStrands(x, W, H, base, dark, n = 2600) {
  const r = rng(29); x.lineCap = 'round';
  for (let i = 0; i < n; i++) { const px = r() * W, py = r() * H, a = Math.PI / 2 + (r() - 0.5) * 0.9, L = 7 + r() * 9; const c = r() < 0.55 ? dark : shade(base, 1.18);
    x.strokeStyle = c; x.globalAlpha = 0.35 + r() * 0.35; x.lineWidth = 1.6 + r() * 1.4; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a) * L * 0.5 + 3, py + Math.sin(a) * L * 0.5, px + Math.cos(a) * L, py + Math.sin(a) * L); x.stroke(); }
  x.globalAlpha = 1;
}
TEX_KINDS.fur = (base, dark, ts) => ktex('fur' + base + dark, 512, 512, ts, (x, W, H) => { x.fillStyle = base; x.fillRect(0, 0, W, H); furStrands(x, W, H, base, dark); matteAll(x, W, H, 0.02); });
// barro: pintinhas, manchas de queima e trincas finas
function claySpeckle(x, W, H, base, dark, P) {
  const r = rng(41);
  for (let i = 0; i < 900; i++) { x.fillStyle = r() < 0.5 ? shade(base, 0.82) : shade(base, 1.12); x.globalAlpha = 0.5; const s = 1 + r() * 2.2; x.fillRect(r() * W, r() * H, s, s); }
  x.globalAlpha = 1;
  for (let i = 0; i < 9; i++) { const g = x.createRadialGradient(0, 0, 1, 0, 0, 60); const cx = r() * W, cy = r() * H; x.save(); x.translate(cx, cy); g.addColorStop(0, 'rgba(70,30,15,0.18)'); g.addColorStop(1, 'rgba(70,30,15,0)'); x.fillStyle = g; x.fillRect(-60, -60, 120, 120); x.restore(); }
  x.strokeStyle = dark; x.lineWidth = 1.4; x.globalAlpha = 0.55;
  for (let i = 0; i < 7; i++) { let px = r() * W, py = r() * H; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 5; k++) { px += (r() - 0.5) * 40; py += 8 + r() * 16; x.lineTo(px, py); } x.stroke(); }
  x.globalAlpha = 1; void P;
}
TEX_KINDS.clay = (base, dark, ts) => ktex('clay' + base + dark, 512, 512, ts, (x, W, H) => { x.fillStyle = base; x.fillRect(0, 0, W, H); claySpeckle(x, W, H, base, dark); matteAll(x, W, H, 0.0); });
// plaquinhas de armadura lamelar (linhas de placas arredondadas com rebite)
function lamellarRows(x, W, H, base, dark, rows = 7, cols = 18, y0 = 0, y1 = H) {
  const h = (y1 - y0) / rows, w = W / cols;
  for (let j = 0; j < rows; j++) for (let i = -1; i <= cols; i++) {
    const px = i * w + (j % 2) * w / 2, py = y0 + j * h;
    plate(x, () => { x.beginPath(); x.roundRect(px + 2, py + 2, w - 4, h + 4, 8); }, base, { line: dark, light: 'rgba(255,220,190,0.35)', w: 2.5, shadow: 'rgba(40,15,5,0.35)' });
    const g = x.createRadialGradient(px + w / 2 - 1, py + h * 0.3 - 1, 0.5, px + w / 2, py + h * 0.3, 4); g.addColorStop(0, '#f2c6a2'); g.addColorStop(1, dark); x.fillStyle = g; x.beginPath(); x.arc(px + w / 2, py + h * 0.3, 3.6, 0, TAU); x.fill();
  }
}
TEX_KINDS.lamellar = (base, dark, ts) => ktex('lam' + base + dark, 512, 256, ts, (x, W, H) => { x.fillStyle = dark; x.fillRect(0, 0, W, H); lamellarRows(x, W, H, base, dark, 4, 14); claySpeckle(x, W, H, base, dark); matteAll(x, W, H, 0.05); });

// saia de manto: seda com brocado em cima e ondas lishui coloridas embaixo
TEX_KINDS.lishui = (base, dark, ts) => ktex('lishui' + base + dark, 512, 256, ts, (x, W, H) => {
  x.fillStyle = base; x.fillRect(0, 0, W, H);
  x.save(); x.globalAlpha = 0.2; x.strokeStyle = dark; x.lineWidth = 2.5; const rr = rng(5);
  for (let i = 0; i < 40; i++) { const px = rr() * W, py = rr() * H * 0.5; x.beginPath(); x.arc(px, py, 7, Math.PI, 0); x.arc(px + 12, py, 5, Math.PI, 0); x.stroke(); }
  x.restore();
  const ly = H * 0.55, cols = ['#1f4cc0', '#c8102e', '#f4f4f4', '#2a8a5a', '#6a3aa0'];
  x.save(); x.beginPath(); x.rect(0, ly, W, H - ly); x.clip();
  for (let i = -8; i < 40; i++) { x.fillStyle = cols[((i % 5) + 5) % 5]; x.beginPath(); x.moveTo(i * 16, H); x.lineTo(i * 16 + 8, H); x.lineTo(i * 16 + 8 + 50, ly); x.lineTo(i * 16 + 50, ly); x.closePath(); x.fill(); }
  x.restore();
  for (let i = 0; i < 10; i++) { const bx = (i + 0.5) * W / 10; plate(x, () => { x.beginPath(); x.arc(bx, ly + 3, 18, Math.PI, 0); x.arc(bx + 7, ly + 3, 7, 0, Math.PI, true); x.closePath(); }, '#f4f4f4', { line: '#1f4cc0', w: 2 }); }
  matteAll(x, W, H, 0.35);
});

// ============================================================
//  ROSTO
// ============================================================
Object.assign(FACE_MASKS, {
  // guerreiro de barro: o Docão vira estatueta (pele de terracota com pintinhas e trincas; boca e olhos continuam)
  v2clay: { skin: '#c07850', color: '#000', cutY: 2.3, cutX: Math.PI,
    over(x, { P, W, H }) { const r = rng(7);
      for (let i = 0; i < 1400; i++) { x.fillStyle = r() < 0.5 ? '#a4603e' : '#d89470'; x.globalAlpha = 0.55; const s = 1 + r() * 2; x.fillRect(r() * W, r() * H, s, s); }
      x.globalAlpha = 0.5; x.strokeStyle = '#6a3420'; x.lineWidth = 1.5;
      for (const [th, y] of [[0.7, 1.95], [-0.95, 1.6], [2.2, 1.8], [-2.4, 1.3], [0.9, 1.15]]) { let [px, py] = P(th, y); x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 4; k++) { px += (r() - 0.5) * 30; py += 10 + r() * 12; x.lineTo(px, py); } x.stroke(); }
      x.globalAlpha = 1;
    } },
});

// ============================================================
//  ESTAMPAS DO TRONCO
// ============================================================
Object.assign(SHIRT_DETAILS, {
  // panda: barriga branca, "colete" preto nos ombros (como o panda de verdade), pelo pintado
  v2pandaBody(x, d, PT, W, H) {
    x.fillStyle = '#f4f4f2'; x.fillRect(0, 0, W, H); furStrands(x, W, H, '#f4f4f2', '#c9c6bc', 1800);
    const band = () => { x.beginPath(); const N = 48; for (let i = 0; i <= N; i++) { const th = -Math.PI + i * TAU / N; const dip = 0.16 * Math.pow(Math.cos(th / 2), 2); x.lineTo(...PT(th, 0.9 + dip * 0.6 - 0.18 * Math.pow(Math.sin(th / 2), 4))); } x.lineTo(...PT(Math.PI, 1.2)); x.lineTo(...PT(-Math.PI, 1.2)); x.closePath(); };
    x.save(); band(); x.clip(); x.fillStyle = '#17171b'; x.fillRect(0, 0, W, H); furStrands(x, W, H, '#17171b', '#3a3a44', 1400); x.restore();
    softShade(x, ...PT(0, 0.62), 150, 80, 0.16, '120,110,100');
  },
  // monge: túnica açafrão + kasaya (pano vinho) cruzando do ombro esquerdo, com dobras em relevo
  v2kasaya(x, d, PT, W, H) {
    const O = '#ef8a1f', R = '#b4351a';
    x.fillStyle = O; x.fillRect(0, 0, W, H);
    const drape = poly(x, [PT(0.15, 1.14), PT(0.95, 1.14), PT(1.4, 0.9), PT(0.9, 0.42), PT(-0.9, 0.42), PT(-0.55, 0.62)]);
    plate(x, drape, R, { line: '#6a1a0a', light: 'rgba(255,180,120,0.35)', w: 3.5 });
    for (let i = 0; i < 5; i++) emboss(x, line(x, [PT(0.3 + i * 0.16, 1.1), PT(-0.5 + i * 0.28, 0.46)]), { line: 'rgba(80,10,0,0.45)', shadow: 'rgba(0,0,0,0.12)', light: 'rgba(255,170,110,0.4)', w: 3 });
    for (const [a, b] of [[0.6, 1.1], [0.1, 0.85], [-0.4, 0.62]]) stitch(x, line(x, [PT(a, b), PT(a + 0.5, b - 0.06)]), 'rgba(255,200,140,0.35)');
  },
  // terracota: armadura lamelar (plaquinhas de barro em relevo) com faixa de couro no peito
  v2lamellar(x, d, PT, W, H) {
    const B = '#c47a52', D = '#5e311c';
    x.fillStyle = D; x.fillRect(0, 0, W, H);
    const [, y0] = PT(0, 1.06), [, y1] = PT(0, 0.44); lamellarRows(x, W, H, B, D, 7, 24, y0, y1);
    claySpeckle(x, W, H, B, D);
    plate(x, poly(x, [PT(-Math.PI, 1.15), PT(Math.PI, 1.15), PT(Math.PI, 1.05), PT(-Math.PI, 1.05)]), '#8f4e30', { line: D, w: 2.5 }); // gola de couro
    for (const s of [-1, 1]) plate(x, poly(x, [PT(s * 0.5, 1.1), PT(s * 0.62, 1.1), PT(-s * 0.1, 0.62), PT(-s * 0.22, 0.62)]), '#8f4e30', { line: D, w: 2.5 });
  },
  // dança do leão: vermelho com escamas douradas, ziguezague e pelo na barra
  v2lionSuit(x, d, PT, W, H) {
    const R = '#d8261c', G = '#f2c14e';
    x.fillStyle = R; x.fillRect(0, 0, W, H);
    for (let r = 0; r < 7; r++) for (let i = 0; i < 26; i++) { const [px, py] = PT(-Math.PI + (i + (r % 2) * 0.5) * TAU / 26, 1.08 - r * 0.075); emboss(x, () => { x.beginPath(); x.arc(px, py - 6, 15, 0.12 * Math.PI, 0.88 * Math.PI); }, { line: G, shadow: 'rgba(90,0,0,0.3)', light: 'rgba(255,240,190,0.55)', w: 2.6 }); }
    const [, zy] = PT(0, 0.52); plate(x, () => { x.beginPath(); x.moveTo(0, zy + 18); for (let i = 0; i <= 32; i++) x.lineTo(i * W / 32, zy + (i % 2 ? -14 : 10)); x.lineTo(W, zy + 30); x.lineTo(0, zy + 30); x.closePath(); }, G, { line: '#8a5a10', w: 2.5 });
    softShade(x, ...PT(0, 0.8), 140, 60, 0.12);
  },
  // imperador: seda dourada com dragão em relevo e ondas (lishui) multicoloridas na barra
  v2dragonRobe(x, d, PT, W, H) {
    const G = '#e8b923', R = '#c8102e';
    x.fillStyle = G; x.fillRect(0, 0, W, H);
    // brocado: nuvenzinhas tom sobre tom
    x.save(); x.globalAlpha = 0.18; x.strokeStyle = '#a8741a'; x.lineWidth = 2.5; const rr = rng(3);
    for (let i = 0; i < 70; i++) { const px = rr() * W, py = rr() * H * 0.75; x.beginPath(); x.arc(px, py, 8, Math.PI, 0); x.arc(px + 14, py, 6, Math.PI, 0); x.stroke(); }
    x.restore();
    // lishui: listras diagonais coloridas + cristas de onda
    const [, ly] = PT(0, 0.56); const cols = ['#1f4cc0', '#c8102e', '#f4f4f4', '#2a8a5a', '#6a3aa0'];
    x.save(); x.beginPath(); x.rect(0, ly, W, H - ly); x.clip();
    for (let i = -10; i < 60; i++) { x.fillStyle = cols[((i % 5) + 5) % 5]; x.beginPath(); x.moveTo(i * 22, H); x.lineTo(i * 22 + 11, H); x.lineTo(i * 22 + 11 + 60, ly); x.lineTo(i * 22 + 60, ly); x.closePath(); x.fill(); }
    x.restore();
    for (let i = 0; i < 16; i++) { const bx = (i + 0.5) * W / 16; plate(x, () => { x.beginPath(); x.arc(bx, ly + 4, 22, Math.PI, 0); x.arc(bx + 9, ly + 4, 9, 0, Math.PI, true); x.closePath(); }, '#f4f4f4', { line: '#1f4cc0', w: 2 }); }
    // dragão: corpo em S do quadril até o peito, escamas, barriga clara, cabeça com chifre e bigodes
    const pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40; pts.push(PT(-1.15 + 1.6 * t, 0.64 + 0.36 * t + 0.1 * Math.sin(t * TAU * 1.2))); }
    const body = () => { x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); };
    x.lineCap = 'round'; x.lineJoin = 'round';
    x.strokeStyle = 'rgba(80,0,0,0.35)'; x.lineWidth = 52; x.save(); x.translate(0, 3); body(); x.stroke(); x.restore();
    x.strokeStyle = '#6a0a14'; x.lineWidth = 50; body(); x.stroke(); x.strokeStyle = R; x.lineWidth = 42; body(); x.stroke();
    x.strokeStyle = '#ffe08a'; x.lineWidth = 11; x.save(); x.translate(0, 12); body(); x.stroke(); x.restore();
    for (let i = 2; i < 38; i += 2) { const [px, py] = pts[i]; x.strokeStyle = '#ff8a6a'; x.lineWidth = 2; x.beginPath(); x.arc(px, py - 4, 8, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke(); }
    for (const k of [10, 24]) { const [px, py] = pts[k]; for (let c = 0; c < 3; c++) { x.strokeStyle = '#6a0a14'; x.lineWidth = 3; x.beginPath(); x.moveTo(px, py + 14); x.lineTo(px - 10 + c * 10, py + 30); x.stroke(); } }
    const [hx, hy] = pts[40];
    plate(x, () => { x.beginPath(); x.ellipse(hx + 10, hy - 2, 38, 28, -0.2, 0, TAU); }, R, { line: '#6a0a14', w: 3 });
    plate(x, poly(x, [[hx + 8, hy - 18], [hx + 2, hy - 46], [hx + 18, hy - 22]]), '#f6f0e0', { line: '#8a6a3a', w: 2 });
    x.fillStyle = '#15151a'; x.beginPath(); x.arc(hx + 16, hy - 6, 4.5, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(hx + 17, hy - 7, 1.5, 0, TAU); x.fill();
    x.strokeStyle = '#ffe08a'; x.lineWidth = 2.5; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(hx + 34, hy + 4); x.bezierCurveTo(hx + 60, hy + 4 + s * 10, hx + 50, hy + 26 + s * 6, hx + 72, hy + 22 + s * 14); x.stroke(); }
    // pérola flamejante
    const [qx, qy] = PT(0.9, 1.06); plate(x, () => { x.beginPath(); x.arc(qx, qy, 12, 0, TAU); }, '#f4f4f4', { line: R, w: 2.5 });
  },
});
for (const k of ['v2kasaya', 'v2pandaBody']) SHIRT_GLOSS[k] = (x, d, PT, W, H) => { matteAll(x, W, H, 0.02); };
SHIRT_GLOSS.v2lamellar = (x, d, PT, W, H) => { matteAll(x, W, H, 0.05); };

// ============================================================
//  PEÇAS
// ============================================================
Object.assign(PARTS, {
  // ---- patinhas: almofadinhas na frente da mão (panda, leão) ----
  kitPawPads(o, rig) {
    const pad = kmat(o.color || '#4a4a52', { k: 0.05 }), geos = [];
    for (const [dx, dy, r] of [[-0.06, 0.05, 0.026], [0, 0.07, 0.028], [0.06, 0.05, 0.026], [0, -0.02, 0.05]]) { const g = new THREE.SphereGeometry(r, seg(10), seg(8)); g.scale(1, 0.85, 0.45); g.translate(dx, dy, 0.15); geos.push(g); }
    const geo = mergeGeometries(geos);
    rig.fists.forEach(({ fist }) => { const m = M(geo, pad, fist, 0); m.name = 'patinha'; });
    if (o.feet !== false) { const fg = []; for (const [dx, r] of [[-0.07, 0.03], [0, 0.034], [0.07, 0.03]]) { const g = new THREE.SphereGeometry(r, seg(10), seg(8)); g.scale(1, 0.6, 1); g.translate(dx, -0.33, 0.29); fg.push(g); } const fgeo = mergeGeometries(fg); for (const leg of rig.legs) M(fgeo, o.toes ? kmat(o.toes) : pad, leg, 0); }
    return null;
  },
  // ---- bastão de monge nas costas (bo) com ponteiras de latão ----
  kitStaffBack(o, rig) {
    const g = new THREE.Group(); const wood = kmat(o.color || '#8a5a2b', { k: 0.05 }), brass = kmat(o.tip || '#d4a82a', { k: 0.1 });
    M(new THREE.CylinderGeometry(0.03, 0.03, 1.7, seg(10)), wood, g, 0.006);
    for (const y of [-0.85, 0.85]) { const c = M(new THREE.CylinderGeometry(0.038, 0.038, 0.1, seg(10)), brass, g, 0.004); c.position.y = y * 0.95; }
    for (const y of [-0.25, 0.25]) { const c = M(new THREE.CylinderGeometry(0.034, 0.034, 0.12, seg(10)), kmat(o.wrap || '#c8102e'), g, 0); c.position.y = y; }
    g.position.set(0, 0.95, -0.52); g.rotation.set(0.1, 0, 0.95);
    return g;
  },
  // ---- juba de pelo nos punhos e tornozelos (leão): anel fofinho ----
  kitFurRings(o, rig) {
    const m = kmat('#ffffff', { map: TEX_KINDS.fur(o.color || '#f2c14e', o.dark || '#b8860b', rig.ts || 1), glossAlpha: true });
    const ring = new THREE.TorusGeometry(0.16, 0.055, seg(8), seg(20)); ring.rotateX(Math.PI / 2);
    rig.arms.forEach((a) => { const r = M(ring, m, a, 0); r.position.y = -0.44; r.scale.set(0.95, 1, 0.95); });
    for (const leg of rig.legs) { const r = M(ring, m, leg, 0); r.position.y = -0.22; r.scale.set(1.08, 1.2, 1.08); }
    return null;
  },
});
void lathe;
