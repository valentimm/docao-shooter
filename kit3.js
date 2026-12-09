// ============================================================
//  Docão Shooter 2.0 · KIT, LOTE 4 (personagens clássicos: Super Porco, Ninja, Capitão Costelinha, Homem-Porco-Aranha,
//  Lanterna Vermelha, Neymar). Só cliente. Peças de figurino que vestem o boneco: capa, máscara, chapéu de 3 pontas,
//  tapa-olho, gancho, casaca, katana nas costas.
// ============================================================
import * as THREE from 'three';
import { PARTS, FACE_MASKS, SHIRT_DETAILS, torsoR } from './docao.js';
import { seg } from './poly.js';
import { mergeGeometries } from './vendor/BufferGeometryUtils.js';
import { KIT, kmat, headPatch, SHIRT_GLOSS } from './kit.js';
import { KIT2 } from './kit2.js';

const { M, onHead, emboss, matteAll, lathe, band } = KIT;
const { plate, poly, line, star, stitch, seam, softShade } = KIT2;
const TAU = Math.PI * 2, V3 = THREE.Vector3;
// contorno denso a partir de poucos pontos (θ, y) — o headPatch precisa de borda com bastante vértice
function densify(pts, k = 4) { const out = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; for (let j = 0; j < k; j++) out.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]); } return out; }
// suaviza um contorno fechado (Chaikin)
function chaikin(pts, n = 2) { let p = pts; for (let it = 0; it < n; it++) { const q = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } p = q; } return p; }

// ============================================================
//  MÁSCARAS / PINTURA DO ROSTO
// ============================================================
Object.assign(FACE_MASKS, {
  // ninja: capuz preto cobrindo cabeça e boca; só a faixa dos olhos fica à mostra (com a pele do Docão)
  v2ninja: { color: '#17171c', cutY: 0.9, noMouth: true,
    draw(x, { P, tone }) {
      // dobras do pano
      for (let i = 0; i < 12; i++) { const th = -Math.PI + (i + 0.5) * TAU / 12; emboss(x, line(x, [P(th, 2.05), P(th + 0.1, 1.95)]), { line: 'rgba(0,0,0,0.6)', shadow: 'rgba(0,0,0,0.2)', light: 'rgba(120,120,150,0.25)', w: 3 }); }
      for (const s of [-1, 1]) emboss(x, line(x, [P(s * 0.25, 1.36), P(s * 0.7, 1.2), P(s * 0.9, 1.0)]), { line: 'rgba(0,0,0,0.55)', shadow: 'rgba(0,0,0,0.2)', light: 'rgba(120,120,150,0.3)', w: 3 });
      // janela dos olhos (pele), com borda de pano em relevo
      const win = () => { x.beginPath(); const N = 30; for (let i = 0; i <= N; i++) { const th = -0.9 + 1.8 * i / N; x.lineTo(...P(th, 1.93 - 0.06 * Math.pow(th / 0.9, 2))); } for (let i = N; i >= 0; i--) { const th = -0.9 + 1.8 * i / N; x.lineTo(...P(th, 1.56 + 0.1 * Math.pow(th / 0.9, 2) - 0.03 * Math.cos(th * 3))); } x.closePath(); };
      x.fillStyle = tone || '#ee9c22'; win(); x.fill();
      emboss(x, win, { line: '#0b0b0f', shadow: 'rgba(0,0,0,0.35)', light: 'rgba(140,140,170,0.35)', w: 6 });
    },
  },
  // pirata: barba (peça) + faixa do tapa-olho cruzando a cabeça
  v2pirate: { color: '#000', cutY: 2.3, cutX: Math.PI,
    over(x, { P }) {
      const strap = () => { x.beginPath(); for (let i = 0; i <= 40; i++) { const th = -Math.PI + i * TAU / 40; const y = 1.74 + 0.2 * Math.cos(th + 0.33) + 0.04 * Math.cos(2 * th); x.lineTo(...P(th, y)); } };
      emboss(x, strap, { line: '#141416', shadow: 'rgba(0,0,0,0.3)', light: 'rgba(255,255,255,0.25)', w: 7 });
    },
  },
});

// ============================================================
//  ESTAMPAS DO TRONCO
// ============================================================
Object.assign(SHIRT_DETAILS, {
  // Super Porco: azul, escudo dourado com estrela em relevo, cinto vermelho pintado
  v2superSuit(x, d, PT, W, H) {
    x.fillStyle = '#1446b8'; x.fillRect(0, 0, W, H);
    const [cx, cy] = PT(0, 0.88);
    const shield = poly(x, [[cx - 70, cy - 52], [cx + 70, cy - 52], [cx + 86, cy - 26], [cx, cy + 66], [cx - 86, cy - 26]]);
    plate(x, shield, '#f2c94c', { line: '#7d1f19', w: 4 });
    plate(x, poly(x, [[cx - 54, cy - 40], [cx + 54, cy - 40], [cx + 66, cy - 22], [cx, cy + 46], [cx - 66, cy - 22]]), '#d8261c', { line: '#7d1f19', w: 2.5 });
    plate(x, star(x, cx, cy - 6, 30), '#f2c94c', { line: '#7d1f19', w: 2.5 });
    for (const s of [-1, 1]) seam(x, line(x, [PT(s * 0.4, 1.12), PT(s * 1.2, 1.02)]));
    softShade(x, ...PT(0, 0.55), 160, 50, 0.2);
  },
  // Ninja: quimono cruzado (gola em V larga), alça da katana em diagonal e faixas vermelhas nas costas
  v2ninjaGi(x, d, PT, W, H) {
    x.fillStyle = '#17171c'; x.fillRect(0, 0, W, H);
    const L = { line: '#000', shadow: 'rgba(0,0,0,0.3)', light: 'rgba(130,130,160,0.3)', w: 4 };
    emboss(x, line(x, [PT(-0.42, 1.14), PT(0.18, 0.62)]), L); emboss(x, line(x, [PT(0.42, 1.14), PT(0.04, 0.8)]), L); // lapelas
    plate(x, poly(x, [PT(-0.42, 1.14), PT(-0.28, 1.14), PT(0.24, 0.66), PT(0.18, 0.62)]), '#22222a', { line: '#000', light: 'rgba(130,130,160,0.3)', w: 2.5 });
    // alça da katana: do ombro direito à cintura esquerda (frente) e cruzando as costas
    plate(x, poly(x, [PT(-0.7, 1.12), PT(-0.55, 1.13), PT(0.75, 0.58), PT(0.62, 0.55)]), '#5a1410', { line: '#2a0806', w: 2.5 });
    for (const y of [1.0, 0.86, 0.72]) plate(x, poly(x, [PT(Math.PI - 0.5, y), PT(Math.PI, y - 0.02), PT(Math.PI, y - 0.06), PT(Math.PI - 0.5, y - 0.04)]), '#b3261e', { line: '#5a1410', w: 2 }), plate(x, poly(x, [PT(-Math.PI, y - 0.02), PT(-Math.PI + 0.5, y), PT(-Math.PI + 0.5, y - 0.04), PT(-Math.PI, y - 0.06)]), '#b3261e', { line: '#5a1410', w: 2 });
  },
  // Lanterna Vermelha: túnica de seda, botões de nó (pankou) dourados em relevo, nuvens douradas na barra
  v2tangSuit(x, d, PT, W, H) {
    x.fillStyle = d.color || '#c8102e'; x.fillRect(0, 0, W, H);
    // brocado sutil
    x.save(); x.globalAlpha = 0.12; x.strokeStyle = '#ffd27a'; x.lineWidth = 2;
    for (let r = 0; r < 7; r++) for (let i = 0; i < 18; i++) { const [px, py] = PT(-Math.PI + (i + (r % 2) * 0.5) * TAU / 18, 1.05 - r * 0.08); x.beginPath(); x.arc(px, py, 9, 0, TAU); x.moveTo(px - 13, py); x.lineTo(px + 13, py); x.stroke(); }
    x.restore();
    const G = d.gold || '#f2c14e';
    emboss(x, line(x, [PT(0.02, 1.12), PT(0.1, 1.0), PT(0.42, 0.98)]), { line: G, shadow: 'rgba(80,0,0,0.35)', light: 'rgba(255,240,190,0.6)', w: 4 }); // abertura da gola
    for (const y of [1.0, 0.88, 0.76, 0.64]) {
      const [cx, cy] = PT(0.12, y);
      emboss(x, () => { x.beginPath(); x.moveTo(cx - 30, cy); x.lineTo(cx + 30, cy); }, { line: G, shadow: 'rgba(80,0,0,0.35)', light: 'rgba(255,240,190,0.6)', w: 5 });
      for (const s of [-1, 1]) plate(x, () => { x.beginPath(); x.arc(cx + s * 30, cy, 7, 0, TAU); }, G, { line: '#8a5a10', w: 2 });
    }
    // nuvens na barra
    const [, by] = PT(0, 0.5);
    for (let i = 0; i < 12; i++) { const bx = (i + 0.5) * W / 12; const cl = () => { x.beginPath(); x.arc(bx - 16, by, 12, Math.PI, 0); x.arc(bx, by - 8, 14, Math.PI, 0); x.arc(bx + 16, by, 12, Math.PI, 0); x.closePath(); }; plate(x, cl, G, { line: '#8a5a10', w: 2 }); }
    plate(x, poly(x, [PT(-Math.PI, 0.45), PT(Math.PI, 0.45), PT(Math.PI, 0.41), PT(-Math.PI, 0.41)]), G, { line: '#8a5a10', w: 2 });
  },
  // Neymar: camisa amarela com gola V e laterais verdes, escudo com estrelas (sem marca registrada)
  v2jerseyBR(x, d, PT, W, H) {
    const Y = '#f7d417', G = '#0f8a3c', B = '#1d3f9a';
    x.fillStyle = Y; x.fillRect(0, 0, W, H);
    for (const s of [-1, 1]) plate(x, poly(x, [PT(s * 1.45, 1.1), PT(s * 1.68, 1.1), PT(s * 1.68, 0.42), PT(s * 1.45, 0.42)]), G, { line: '#085a26', w: 2.5 });
    plate(x, poly(x, [PT(-0.34, 1.14), PT(0, 0.94), PT(0.34, 1.14), PT(0.24, 1.14), PT(0, 1.0), PT(-0.24, 1.14)]), G, { line: '#085a26', w: 2.5 });
    // escudo no peito (lado esquerdo do boneco)
    const [cx, cy] = PT(0.42, 0.88);
    plate(x, () => { x.beginPath(); x.moveTo(cx - 22, cy - 22); x.lineTo(cx + 22, cy - 22); x.lineTo(cx + 22, cy + 6); x.quadraticCurveTo(cx + 20, cy + 22, cx, cy + 30); x.quadraticCurveTo(cx - 20, cy + 22, cx - 22, cy + 6); x.closePath(); }, B, { line: Y, w: 3 });
    x.fillStyle = Y; x.font = '900 18px "Arial Black", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('BR', cx, cy + 2);
    for (let i = 0; i < 5; i++) plate(x, star(x, cx - 20 + i * 10, cy - 34, 5), G, { line: '#085a26', w: 1, shadow: 'rgba(0,0,0,0)' });
    stitch(x, line(x, [PT(-Math.PI, 0.47), PT(Math.PI, 0.47)]), 'rgba(0,0,0,0.25)');
  },
  // Capitão: camisa listrada mais nítida (as listras do closet continuam) + costuras
  v2pirateShirt(x, d, PT, W, H) {
    for (const s of [-1, 1]) stitch(x, line(x, [PT(s * 1.57, 1.0), PT(s * 1.57, 0.42)]), 'rgba(0,0,0,0.25)');
    const [cx, cy] = PT(0, 1.1); x.fillStyle = '#f4f4f4'; x.beginPath(); x.moveTo(cx - 40, cy - 6); x.lineTo(cx + 40, cy - 6); x.lineTo(cx, cy + 46); x.closePath(); x.fill(); // decote em V
    emboss(x, () => { x.beginPath(); x.moveTo(cx - 40, cy - 6); x.lineTo(cx, cy + 46); x.lineTo(cx + 40, cy - 6); }, { line: 'rgba(0,0,0,0.4)', shadow: 'rgba(0,0,0,0.15)', light: 'rgba(255,255,255,0.4)', w: 3 });
    for (let i = 0; i < 3; i++) { x.strokeStyle = '#8a6a3a'; x.lineWidth = 2; x.beginPath(); x.moveTo(cx - 14 + i * 2, cy + 6 + i * 12); x.lineTo(cx + 14 - i * 2, cy + 12 + i * 12); x.stroke(); } // cordão
  },
});
for (const k of ['v2superSuit', 'v2ninjaGi', 'v2jerseyBR']) SHIRT_GLOSS[k] = (x, d, PT, W, H) => { matteAll(x, W, H, 0.08); };

// ============================================================
//  PEÇAS
// ============================================================
Object.assign(PARTS, {
  // ---- capa de verdade: lençol que sai dos ombros, abre para baixo, com dobras e forro ----
  kitCape(o, rig) {
    if (rig.tail) rig.tail.visible = false;
    const g = new THREE.Group();
    const cols = seg(20), rows = seg(10), y0 = 1.12, y1 = o.bottom || 0.16, pos = [], uv = [], idx = [];
    for (let j = 0; j <= rows; j++) {
      const v = j / rows, y = y0 + (y1 - y0) * v, span = (o.span || 1.0) + 0.55 * Math.sqrt(v);
      const base = j === 0 ? 0.34 : Math.max(torsoR(Math.min(1.15, Math.max(0.42, y))) * 1.0 + 0.06, 0.34 + 0.3 * Math.sqrt(v));
      for (let i = 0; i <= cols; i++) {
        const u = i / cols, a = Math.PI + (u - 0.5) * 2 * span;
        const r = base + (0.035 * Math.sin(u * TAU * 3.5) + 0.06 * v) * Math.min(1, v * 3) + 0.04 * v * v;
        pos.push(Math.sin(a) * r, y, Math.cos(a) * r * 0.9 - 0.02 * v); uv.push(u, 1 - v);
      }
    }
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = j * (cols + 1) + i, b = a + 1, c = a + cols + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const out = o.tex ? kmat('#ffffff', { map: KIT.resolveTex(o.tex, rig), glossAlpha: true }) : kmat(o.color || '#d8261c'); out.side = THREE.FrontSide;
    const lin = kmat(o.lining || o.color || '#f2c94c', { k: 0.08 }); lin.side = THREE.BackSide;
    // garante que a "frente" do material de fora olha para fora (atrás do boneco)
    const n = geo.attributes.normal; const mid = (Math.floor(rows / 2) * (cols + 1) + Math.floor(cols / 2)) * 3;
    if (n.array[mid + 2] > 0) { const ix = geo.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } geo.computeVertexNormals(); }
    M(geo, out, g, 0.01).name = 'capa'; M(geo, lin, g, 0).name = 'forro';
    // gola/presilhas: dois botões dourados no ombro
    if (o.clasp) for (const s of [-1, 1]) { const c = M(new THREE.SphereGeometry(0.05, seg(12), seg(8)), kmat(o.clasp, { k: 0.1 }), g, 0.006); c.position.set(s * 0.27, 1.1, 0.16); c.scale.z = 0.6; }
    return g;
  },
  // ---- máscara de dominó (faixa sobre os olhos, que segue a cabeça; os olhos ficam por cima) ----
  kitDomino(o, rig) {
    const g = new THREE.Group();
    const P = [[-0.82, 1.8], [-0.66, 1.93], [-0.34, 1.96], [-0.1, 1.88], [0, 1.85], [0.1, 1.88], [0.34, 1.96], [0.66, 1.93], [0.82, 1.8], [0.74, 1.64], [0.52, 1.55], [0.26, 1.56], [0.08, 1.64], [0, 1.66], [-0.08, 1.64], [-0.26, 1.56], [-0.52, 1.55], [-0.74, 1.64]];
    M(headPatch(chaikin(P, 2), { off0: 0.003, off1: 0.022, edge: 0.4, rings: 4 }), kmat(o.color || '#15151a', { k: 0.05 }), g, 0).name = 'domino';
    return onHead(g);
  },
  // ---- tricórnio pirata: copa + aba virada para cima em 3 lados, debrum dourado, caveirinha ----
  kitTricorn(o, rig) {
    for (const t of rig.tuft || []) t.visible = false;
    const g = new THREE.Group(); const m = kmat(o.color || '#15151a', { k: 0.05 }), gold = kmat(o.trim || '#d4a82a', { k: 0.1 });
    M(lathe([[0.001, 0.3], [0.15, 0.29], [0.26, 0.25], [0.31, 0.14], [0.33, 0.02], [0.34, 0.0]], 36), m, g, 0.012);
    const brimG = (r0, r1, n = 48) => {
      const geo = new THREE.RingGeometry(r0, r1, seg(n), 3); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const X = p.getX(i), Z = p.getZ(i), r = Math.hypot(X, Z), a = Math.atan2(X, Z); const t = (r - 0.32) / 0.32; const up = 0.5 - 0.5 * Math.cos(3 * a); p.setY(i, 0.01 + Math.pow(Math.max(0, t), 1.3) * 0.3 * up); const k = 1 - 0.15 * (1 - up) * Math.max(0, t); p.setX(i, X * k); p.setZ(i, Z * k); }
      geo.computeVertexNormals(); return geo;
    };
    const mm = m.clone(); mm.side = THREE.DoubleSide;
    const ab = M(brimG(0.32, 0.64), mm, g, 0.01); ab.name = 'aba';
    const under = M(brimG(0.32, 0.63), mm, g, 0); under.position.y = -0.02; // espessura da aba (feltro)
    const db = M(brimG(0.6, 0.665), gold, g, 0); db.name = 'debrum'; db.position.y = 0.004;
    if (o.skull !== false) { // caveirinha na frente (esfera + dois olhos escuros)
      const s = M(new THREE.SphereGeometry(0.05, seg(12), seg(10)), kmat('#f4f2ea'), g, 0.004); s.position.set(0, 0.17, 0.315); s.scale.set(1, 0.95, 0.6);
      for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 5), new THREE.MeshBasicMaterial({ color: '#141416' })); e.position.set(sx * 0.018, 0.175, 0.342); g.add(e); }
    }
    g.position.set(0, 1.9, -0.02); g.rotation.set(-0.12, 0, 0.1); return onHead(g);
  },
  // ---- tapa-olho: tampa almofadada sobre o olho (o olho some) ----
  kitEyepatch(o, rig) {
    const i = o.eye === 'left' ? 1 : 0; const e = rig.eyes[i]; if (e) e.visible = false;
    const th = (i === 0 ? -1 : 1) * 0.33;
    const g = new THREE.Group(); const pts = []; for (let k = 0; k < 32; k++) { const a = k / 32 * TAU; pts.push([th + Math.cos(a) * 0.3, 1.73 + Math.sin(a) * 0.13 - (Math.sin(a) < 0 ? 0.03 * Math.sin(a) : 0)]); }
    M(headPatch(pts, { off0: 0.004, off1: 0.04, edge: 0.5, rings: 4 }), kmat(o.color || '#141416', { k: 0.03 }), g, 0).name = 'tapaolho';
    return onHead(g);
  },
  // ---- gancho do capitão: troca o punho por punho de couro + gancho cromado ----
  kitHook(o, rig) {
    const i = o.hand === 'right' ? 0 : 1; const { fist, thumb } = rig.fists[i], arm = rig.arms[i];
    fist.visible = false; thumb.visible = false;
    const g = new THREE.Group(); g.position.copy(fist.position); arm.add(g);
    M(lathe([[0.0, 0.06], [0.11, 0.06], [0.13, 0.02], [0.12, -0.05], [0.08, -0.08], [0.0, -0.085]], 18), kmat(o.cuff || '#3a2412', { k: 0.05 }), g, 0.008);
    const steel = kmat('#c9ced6', { k: 0.05 });
    const shaft = M(new THREE.CylinderGeometry(0.018, 0.022, 0.1, seg(8)), steel, g, 0.004); shaft.position.y = -0.12;
    const hook = M(new THREE.TorusGeometry(0.065, 0.017, seg(8), seg(16), Math.PI * 1.25), steel, g, 0.004); hook.position.set(0.04, -0.21, 0); hook.rotation.set(0, Math.PI / 2, -Math.PI * 0.35);
    const tip = M(new THREE.ConeGeometry(0.017, 0.05, seg(8)), steel, g, 0); tip.position.set(0.0, -0.17, 0.065); tip.rotation.x = -0.6;
    g.name = 'gancho';
    return null;
  },
  // ---- casaca: abas compridas atrás (aberta na frente), barra dourada e botões ----
  kitCoat(o, rig) {
    if (rig.tail) rig.tail.visible = false;
    const g = new THREE.Group(); const m = o.tex ? kmat('#ffffff', { map: KIT.resolveTex(o.tex, rig), glossAlpha: true }) : kmat(o.color || '#1c2a5a'); m.side = THREE.DoubleSide; const gold = kmat(o.trim || '#d4a82a', { k: 0.1 });
    const open = o.open == null ? 0.55 : o.open, bot = o.bottom || 0.14, fl = o.flare || 0.62, top = o.top || 0.64;
    const pts = []; for (let i = 0; i <= 5; i++) { const t = i / 5, y = top + (bot - top) * t; pts.push([0.47 + (fl - 0.47) * Math.pow(t, 1.2) + (i === 0 ? 0 : 0.01), y]); }
    const sh = M(lathe(pts, 40, open, TAU - 2 * open), m, g, 0.012); sh.scale.z = 0.88;
    if (o.lining) { const lm = kmat(o.lining); lm.side = THREE.BackSide; const li = M(lathe(pts.map(([r, y]) => [r - 0.008, y]), 40, open, TAU - 2 * open), lm, g, 0); li.scale.z = 0.88; m.side = THREE.FrontSide; }
    const hem = M(lathe([[fl - 0.005, bot + 0.03], [fl + 0.012, bot], [fl - 0.005, bot - 0.02]], 40, open, TAU - 2 * open), gold, g, 0); hem.scale.z = 0.88;
    if (o.buttons !== false && open > 0.1) for (const s of [-1, 1]) for (const y of [0.5, 0.36]) { const b = M(new THREE.SphereGeometry(0.03, seg(10), seg(8)), gold, g, 0); const a = s * (open + 0.08), r = 0.52 + (0.5 - y) * 0.3; b.position.set(Math.sin(a) * r, y, Math.cos(a) * r * 0.88); }
    return g;
  },
  // ---- katana nas costas: bainha, tsuba e cabo trançado (por cima do ombro direito) ----
  kitKatanaBack(o, rig) {
    const g = new THREE.Group(); const sheath = kmat(o.sheath || '#141416', { k: 0.04 }), wrap = kmat(o.wrap || '#b3261e'), gold = kmat(o.guard || '#c9a23a', { k: 0.08 });
    const s = M(new THREE.CapsuleGeometry(0.035, 0.85, 4, seg(10)), sheath, g, 0.006); s.scale.z = 0.7;
    const t = M(new THREE.CylinderGeometry(0.075, 0.075, 0.022, seg(16)), gold, g, 0); t.position.y = 0.47;
    const h = M(new THREE.CylinderGeometry(0.03, 0.032, 0.24, seg(10)), wrap, g, 0.005); h.position.y = 0.6;
    const p = M(new THREE.SphereGeometry(0.034, seg(10), seg(8)), gold, g, 0); p.position.y = 0.73;
    g.position.set(0.05, 0.82, -(torsoR(0.82) * 0.85 + 0.07)); g.rotation.set(0.12, 0, -0.75);
    return g;
  },
});
void band; void V3;
