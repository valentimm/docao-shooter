// ============================================================
//  Docão Shooter 2.0 · KIT, LOTE 6 (Brasil, festas e profissões: Peão, Chef do Rodízio, Estrela do Rock, Caipira,
//  Papai Noel, Boizão, Boi Caprichoso). Só cliente. Peças que encostam no corpo (seguem o tronco/cabeça) em vez de
//  boiar por cima: chapéus com copa assentada, lenço de pescoço drapeado no peito, avental, cabeleira esculpida.
// ============================================================
import * as THREE from 'three';
import { PARTS, FACE_MASKS, SHIRT_DETAILS, torsoR, headR, HEAD } from './docao.js';
import { seg } from './poly.js';
import { mergeGeometries } from './vendor/BufferGeometryUtils.js';
import { KIT, kmat, SHIRT_GLOSS, TEX_KINDS, headPatch } from './kit.js';
import { KIT2 } from './kit2.js';

const { M, ktex, emboss, matteAll, lathe, band, onHead } = KIT;
const { plate, poly, line, star, stitch, softShade } = KIT2;
const TAU = Math.PI * 2, V3 = THREE.Vector3, TZ = 0.85;
const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const hideTuft = (rig) => { for (const t of rig.tuft || []) t.visible = false; };

// ---------- geometria que segue o corpo ----------
// retalho sobre o tronco: fn(u, v) → [ângulo, y]; afastado `off` da camiseta
function torsoPatch(fn, nu, nv, off = 0.015, offFn = null) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv, [a, y] = fn(u, v), r = torsoR(Math.min(1.14, Math.max(0.42, y))) + off + (offFn ? offFn(u, v) : 0);
    pos.push(Math.sin(a) * r, y, Math.cos(a) * r * TZ); uv.push(u, 1 - v);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// tubo afinando (mecha de cabelo, franja do lenço)
function taperTube(points, r0, r1, tub = 10, rad = 8, flat = 1) {
  const curve = new THREE.CatmullRomCurve3(points); const geo = new THREE.TubeGeometry(curve, seg(tub), 1, seg(rad), false);
  const p = geo.attributes.position, T = geo.parameters.tubularSegments, R = geo.parameters.radialSegments;
  const frames = curve.computeFrenetFrames(T, false);
  for (let i = 0; i <= T; i++) { const t = i / T, c = curve.getPointAt(t), r = r1 + (r0 - r1) * (1 - Math.pow(t, 2.2)) * (0.85 + 0.15 * Math.sin(Math.min(1, t * 3) * Math.PI / 2)); for (let j = 0; j <= R; j++) { const k = i * (R + 1) + j; const v = new V3(p.getX(k), p.getY(k), p.getZ(k)).sub(c); const nb = frames.binormals[i]; const along = v.dot(nb); v.addScaledVector(nb, along * (flat - 1)); v.multiplyScalar(r); p.setXYZ(k, c.x + v.x, c.y + v.y, c.z + v.z); } }
  // fecha a ponta (cone) e a base
  geo.computeVertexNormals(); return geo;
}
const headPt = (th, y, off = 0) => { const r = headR(y) + off; return new V3(r * Math.sin(th), y, r * HEAD.zs * Math.cos(th)); };

// ---------- texturas ----------
TEX_KINDS.denim = (base, patch, ts) => ktex('denim' + base + patch, 512, 512, ts, (x, W, H) => {
  x.fillStyle = base; x.fillRect(0, 0, W, H);
  x.save(); x.globalAlpha = 0.18; x.strokeStyle = '#ffffff'; x.lineWidth = 1; for (let i = -H; i < W; i += 5) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + H, H); x.stroke(); } x.restore();
  x.save(); x.globalAlpha = 0.12; x.fillStyle = '#000'; for (let i = 0; i < W; i += 11) x.fillRect(i, 0, 2, H); x.restore();
  // costura dupla laranja (lateral)
  for (const sx of [W * 0.25, W * 0.75]) for (const d of [-5, 5]) stitch(x, () => { x.beginPath(); x.moveTo(sx + d, 0); x.lineTo(sx + d, H); }, '#e8a33a');
  if (patch && patch !== '-') { // remendo no joelho
    const px = W * 0.02, py = H * 0.42; plate(x, () => { x.beginPath(); x.rect(px + 30, py, 120, 100); }, patch, { line: 'rgba(0,0,0,0.35)', w: 2 });
    for (let i = 0; i < 5; i++) { x.fillStyle = 'rgba(255,255,255,0.35)'; x.fillRect(px + 30, py + 12 + i * 20, 120, 4); }
    stitch(x, () => { x.beginPath(); x.rect(px + 36, py + 6, 108, 88); }, '#f4e7c0');
  }
  matteAll(x, W, H, 0.04);
});
TEX_KINDS.straw = (base, dark, ts) => ktex('straw' + base + dark, 512, 256, ts, (x, W, H) => {
  x.fillStyle = base; x.fillRect(0, 0, W, H); const r = rng(13);
  for (let j = 0; j < 16; j++) for (let i = 0; i < 32; i++) { const px = i * W / 32 + (j % 2) * W / 64, py = j * H / 16; x.fillStyle = (i + j) % 2 ? dark : 'rgba(255,250,220,0.35)'; x.globalAlpha = 0.45; x.fillRect(px, py + 2, W / 32 - 3, H / 16 - 4); }
  x.globalAlpha = 0.5; x.strokeStyle = dark; x.lineWidth = 1; for (let i = 0; i < 300; i++) { const px = r() * W, py = r() * H; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 10 + r() * 14, py + (r() - 0.5) * 3); x.stroke(); }
  x.globalAlpha = 1; matteAll(x, W, H, 0.0);
});
TEX_KINDS.leather = (base, stud, ts) => ktex('leather' + base + stud, 512, 512, ts, (x, W, H) => {
  x.fillStyle = base; x.fillRect(0, 0, W, H); const r = rng(3);
  for (let i = 0; i < 40; i++) { const g = x.createRadialGradient(0, 0, 1, 0, 0, 50); const cx = r() * W, cy = r() * H; g.addColorStop(0, 'rgba(255,255,255,0.05)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.save(); x.translate(cx, cy); x.fillStyle = g; x.fillRect(-50, -50, 100, 100); x.restore(); }
  if (stud && stud !== '-') for (const yy of [H * 0.2, H * 0.8]) for (let i = 0; i < 16; i++) { const px = (i + 0.5) * W / 16; const g = x.createRadialGradient(px - 3, yy - 3, 1, px, yy, 10); g.addColorStop(0, '#ffffff'); g.addColorStop(0.4, stud); g.addColorStop(1, '#3a3a40'); x.fillStyle = g; x.beginPath(); x.moveTo(px, yy - 11); x.lineTo(px + 9, yy); x.lineTo(px, yy + 11); x.lineTo(px - 9, yy); x.closePath(); x.fill(); }
});
TEX_KINDS.sequin = (base, st, ts) => ktex('sequin' + base + st, 512, 512, ts, (x, W, H) => {
  x.fillStyle = base; x.fillRect(0, 0, W, H); const r = rng(9);
  for (let j = 0; j < 26; j++) for (let i = 0; i < 26; i++) { const px = (i + (j % 2) * 0.5) * W / 26, py = j * H / 26; const g = x.createRadialGradient(px - 3, py - 3, 1, px, py, 11); const k = r(); g.addColorStop(0, k > 0.8 ? '#ffffff' : 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(0,0,40,0.15)'); x.fillStyle = g; x.beginPath(); x.arc(px, py, 9, 0, TAU); x.fill(); }
  if (st && st !== '-') for (let i = 0; i < 6; i++) { const px = (i + 0.5) * W / 6, py = (i % 2 ? 0.3 : 0.72) * H; plate(x, star(x, px, py, 34, 14), st, { line: '#0b2a78', w: 3 }); }
});
// estrela 5 pontas (path) — `star` do KIT2 tem a mesma assinatura (x, cx, cy, R, r)
void star;

// ============================================================
//  ROSTO
// ============================================================
Object.assign(FACE_MASKS, {
  // caipira de festa junina: sardas pintadas de lápis nas bochechas
  v2caipira: { color: '#000', cutY: 2.3, cutX: Math.PI,
    over(x, { P }) {
      const r = rng(21); x.fillStyle = '#7a3a1a';
      for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const [px, py] = P(s * (0.42 + r() * 0.34), 1.5 + r() * 0.12); x.globalAlpha = 0.75; x.beginPath(); x.arc(px, py, 3.2 + r() * 2.2, 0, TAU); x.fill(); }
      x.globalAlpha = 1;
    } },
  // sombra de contato debaixo da aba do chapéu (o chapéu senta na cabeça em vez de flutuar)
  v2hatShade: { color: '#000', cutY: 2.3, cutX: Math.PI,
    over(x, { P, W }) { const [, a] = P(0, 1.9), [, b] = P(0, 1.74); const g = x.createLinearGradient(0, a, 0, b); g.addColorStop(0, 'rgba(60,20,0,0.38)'); g.addColorStop(1, 'rgba(60,20,0,0)'); x.fillStyle = g; x.fillRect(0, Math.min(a, b), W, Math.abs(b - a)); } },
});

// ============================================================
//  ESTAMPAS
// ============================================================
// pala western (frente e costas) com vivo, botões de pressão perolados e bolsos de aba pontuda
function westernYoke(x, PT, W, H, yoke, pipe) {
  for (const back of [0, Math.PI]) {
    const pts = []; for (let i = 0; i <= 12; i++) { const a = -1.5 + 3 * i / 12; const dip = back ? 0.06 : 0.12 * Math.max(0, 1 - Math.abs(a - 0.0 * 1) / 0.6) + 0.04 * Math.cos(a * 2); pts.push(PT(back + a, 1.0 - dip)); }
    const path = () => { x.beginPath(); const [sx, sy] = PT(back - 1.5, 1.15); x.moveTo(sx, sy); for (const [px, py] of pts) x.lineTo(px, py); x.lineTo(...PT(back + 1.5, 1.15)); x.closePath(); };
    if (back === 0) for (const s of [-1, 1]) { x.save(); x.beginPath(); x.rect(...(s < 0 ? [0, 0, PT(0, 1)[0], H] : [PT(0, 1)[0], 0, W, H])); x.clip(); plate(x, path, yoke, { line: pipe, w: 3.5, light: 'rgba(255,255,255,0.3)' }); x.restore(); }
    else { x.save(); x.translate(W / 2, 0); plate(x, path, yoke, { line: pipe, w: 3.5 }); x.translate(-W, 0); plate(x, path, yoke, { line: pipe, w: 3.5 }); x.restore(); }
  }
  emboss(x, line(x, [PT(0, 1.12), PT(0, 0.42)]), { line: 'rgba(0,0,0,0.35)', shadow: 'rgba(0,0,0,0.12)', light: 'rgba(255,255,255,0.35)', w: 3 });
  for (const y of [1.02, 0.9, 0.78, 0.66, 0.54]) { const [cx, cy] = PT(0.05, y); const g = x.createRadialGradient(cx - 2, cy - 2, 1, cx, cy, 8); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#cfc6b6'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, 7, 0, TAU); x.fill(); }
  for (const s of [-1, 1]) { plate(x, poly(x, [PT(s * 0.3, 0.9), PT(s * 0.75, 0.9), PT(s * 0.72, 0.84), PT(s * 0.52, 0.8), PT(s * 0.33, 0.84)]), yoke, { line: pipe, w: 2.5 }); const [cx, cy] = PT(s * 0.52, 0.83); x.fillStyle = '#f4efe2'; x.beginPath(); x.arc(cx, cy, 5, 0, TAU); x.fill(); }
}
Object.assign(SHIRT_DETAILS, {
  // camisa de peão: listras (do item) + pala western
  v2western(x, d, PT, W, H) {
    if (d.plaid) { // xadrez: faixas verticais e horizontais translúcidas
      x.fillStyle = d.plaid[0]; x.fillRect(0, 0, W, H);
      x.save(); x.globalAlpha = 0.55; x.fillStyle = d.plaid[1]; for (let i = 0; i < W; i += 64) x.fillRect(i, 0, 26, H); for (let j = 0; j < H; j += 64) x.fillRect(0, j, W, 26); x.restore();
      x.save(); x.globalAlpha = 0.6; x.fillStyle = d.plaid[2]; for (let i = 40; i < W; i += 64) x.fillRect(i, 0, 5, H); for (let j = 40; j < H; j += 64) x.fillRect(0, j, W, 5); x.restore();
    }
    westernYoke(x, PT, W, H, d.yoke || '#7d1f19', d.pipe || '#f4efe2');
    if (d.patches) for (const [th, y, c] of d.patches) { const [cx, cy] = PT(th, y); plate(x, () => { x.beginPath(); x.rect(cx - 30, cy - 26, 60, 52); }, c, { line: 'rgba(0,0,0,0.3)', w: 2 }); stitch(x, () => { x.beginPath(); x.rect(cx - 24, cy - 20, 48, 40); }, '#f4e7c0'); }
  },
  // dólmã de chef: transpasse duplo, gola padre, botões de nó pretos, bandeirinha do Brasil no peito
  v2chefJacket(x, d, PT, W, H) {
    x.fillStyle = '#f7f6f2'; x.fillRect(0, 0, W, H);
    const edge = [PT(-0.28, 1.1), PT(-0.22, 0.95), PT(-0.2, 0.42)];
    emboss(x, line(x, edge), { line: 'rgba(120,120,130,0.55)', shadow: 'rgba(0,0,0,0.12)', light: 'rgba(255,255,255,0.8)', w: 3.5 });
    for (const y of [0.98, 0.84, 0.7, 0.56]) for (const th of [-0.34, 0.3]) { const [cx, cy] = PT(th, y); plate(x, () => { x.beginPath(); x.arc(cx, cy, 8, 0, TAU); }, '#1a1a1e', { line: '#000', w: 1.5, light: 'rgba(255,255,255,0.4)' }); }
    plate(x, poly(x, [PT(-Math.PI, 1.15), PT(Math.PI, 1.15), PT(Math.PI, 1.07), PT(-Math.PI, 1.07)]), '#f7f6f2', { line: 'rgba(120,120,130,0.5)', w: 2.5 });
    const [fx, fy] = PT(0.62, 0.95); x.fillStyle = '#009c3b'; x.fillRect(fx - 26, fy - 17, 52, 34); x.fillStyle = '#ffdf00'; x.beginPath(); x.moveTo(fx - 22, fy); x.lineTo(fx, fy - 14); x.lineTo(fx + 22, fy); x.lineTo(fx, fy + 14); x.closePath(); x.fill(); x.fillStyle = '#002776'; x.beginPath(); x.arc(fx, fy, 8, 0, TAU); x.fill();
    stitch(x, () => { x.beginPath(); x.rect(fx - 30, fy - 21, 60, 42); }, 'rgba(0,0,0,0.25)');
    for (const s of [-1, 1]) softShade(x, ...PT(s * 1.2, 0.7), 90, 160, 0.06);
  },
  // jaqueta de couro do rock: lapelas, zíper torto, tachinhas nos ombros, estrela enorme nas costas, regata roxa na abertura
  v2rockJacket(x, d, PT, W, H) {
    const B = '#17171c';
    x.fillStyle = B; x.fillRect(0, 0, W, H);
    plate(x, poly(x, [PT(-0.28, 1.13), PT(0.28, 1.13), PT(0.16, 0.72), PT(-0.12, 0.6)]), '#7a3fb5', { line: '#000', w: 3 }); // regata
    plate(x, star(x, ...PT(0.0, 0.92), 30, 13), '#e66fa8', { line: '#fff', w: 2.5 });
    for (const s of [-1, 1]) plate(x, poly(x, [PT(s * 0.28, 1.13), PT(s * 0.6, 1.08), PT(s * 0.38, 0.86), PT(s * 0.2, 0.66)]), '#26262d', { line: '#000', w: 3, light: 'rgba(255,255,255,0.25)' });
    emboss(x, line(x, [PT(0.18, 0.66), PT(0.34, 0.42)]), { line: '#c9ced6', shadow: 'rgba(0,0,0,0.5)', light: 'rgba(255,255,255,0.7)', w: 4 });
    for (let i = 0; i < 9; i++) { const [cx, cy] = PT(-0.65 - i * 0.05, 1.05 - i * 0.002); void cx; void cy; }
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const [cx, cy] = PT(s * (0.75 + i * 0.12), 1.08 - Math.abs(i - 2.5) * 0.004); const g = x.createRadialGradient(cx - 2, cy - 2, 1, cx, cy, 9); g.addColorStop(0, '#fff'); g.addColorStop(0.45, '#c9ced6'); g.addColorStop(1, '#4a4a52'); x.fillStyle = g; x.beginPath(); x.moveTo(cx, cy - 9); x.lineTo(cx + 8, cy); x.lineTo(cx, cy + 9); x.lineTo(cx - 8, cy); x.closePath(); x.fill(); }
    plate(x, star(x, ...PT(Math.PI, 0.8), 120, 50), '#e66fa8', { line: '#fff', w: 5 }); // estrelona nas costas
    x.save(); x.translate(-W, 0); plate(x, star(x, ...PT(Math.PI, 0.8), 120, 50), '#e66fa8', { line: '#fff', w: 5 }); x.restore();
    const [, hy] = PT(0, 0.5); x.fillStyle = '#26262d'; x.fillRect(0, hy, W, 34); stitch(x, () => { x.beginPath(); x.moveTo(0, hy + 6); x.lineTo(W, hy + 6); }, 'rgba(255,255,255,0.18)');
  },
  // terno do Noel: veludo vermelho com faixa de pelo branca na frente
  v2santaCoat(x, d, PT, W, H) {
    x.fillStyle = '#c41e3a'; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 14; i++) softShade(x, ...PT(-Math.PI + i * TAU / 14, 0.8), 30, 220, 0.05);
    const r = rng(5); const [x0] = PT(-0.13, 1), [x1] = PT(0.13, 1);
    x.fillStyle = '#f4f2ec'; x.fillRect(x0, 0, x1 - x0, H);
    for (let i = 0; i < 260; i++) { x.fillStyle = r() < 0.5 ? '#ffffff' : '#d8d4cc'; x.globalAlpha = 0.8; x.beginPath(); x.arc(x0 + r() * (x1 - x0), r() * H, 3 + r() * 4, 0, TAU); x.fill(); } x.globalAlpha = 1;
  },
  // Boi Caprichoso: lantejoulas azuis, estrela branca grande no peito, zigue-zague branco e estrelinhas
  v2caprichoso(x, d, PT, W, H) {
    const img = TEX_KINDS.sequin('#1446b8', '-', 1).image; x.drawImage(img, 0, 0, W, H); x.drawImage(img, W / 2, 0, W, H);
    plate(x, star(x, ...PT(0, 0.8), 70, 30), '#ffffff', { line: '#0b2a78', w: 4 });
    for (const [th, y, s] of [[0.75, 0.98, 16], [-0.75, 0.98, 16], [1.45, 0.72, 18], [-1.45, 0.72, 18], [2.4, 0.62, 14], [-2.4, 0.62, 14]]) plate(x, star(x, ...PT(th, y), s, s * 0.42), '#ffffff', { line: '#0b2a78', w: 2 });
    plate(x, star(x, ...PT(Math.PI, 0.82), 54, 23), '#ffffff', { line: '#0b2a78', w: 3 }); x.save(); x.translate(-W, 0); plate(x, star(x, ...PT(Math.PI, 0.82), 54, 23), '#ffffff', { line: '#0b2a78', w: 3 }); x.restore();
    const [, zy] = PT(0, 0.5); plate(x, () => { x.beginPath(); x.moveTo(0, zy + 20); for (let i = 0; i <= 36; i++) x.lineTo(i * W / 36, zy + (i % 2 ? -12 : 10)); x.lineTo(W, zy + 24); x.lineTo(0, zy + 24); x.closePath(); }, '#ffffff', { line: '#0b2a78', w: 2 });
  },
});
SHIRT_GLOSS.v2western = (x, d, PT, W, H) => { matteAll(x, W, H, 0.06); };
SHIRT_GLOSS.v2chefJacket = (x, d, PT, W, H) => { matteAll(x, W, H, 0.06); };

// ============================================================
//  PEÇAS
// ============================================================
Object.assign(PARTS, {
  // ---- lenço de pescoço: anel que abraça a gola + ponta triangular deitada no peito + nó ----
  kitNeckerchief(o, rig) {
    const g = new THREE.Group(); const m = kmat(o.color || '#1446b8'); m.side = THREE.DoubleSide;
    if (rig.collar && o.hideCollar !== false) rig.collar.visible = false;
    const ring = M(lathe([[torsoR(1.1) + 0.035, 1.16], [torsoR(1.08) + 0.05, 1.1], [torsoR(1.04) + 0.03, 1.04]], 30), m, g, 0.008); ring.scale.z = TZ; void ring;
    const back = o.back ? Math.PI : 0;
    const tri = torsoPatch((u, v) => { const w = (o.w || 0.55) * (1 - v); return [back + (u - 0.5) * 2 * w, 1.08 - v * (o.len || 0.26)]; }, 8, 6, 0.02, (u, v) => 0.012 * Math.sin(u * Math.PI) * (1 - v));
    M(tri, m, g, 0.008);
    if (o.dots) { const dm = kmat(o.dots); const dg = []; for (const [u, v] of [[0.5, 0.25], [0.35, 0.1], [0.65, 0.1], [0.5, 0.55]]) { const a = back + (u - 0.5) * 2 * (o.w || 0.55) * (1 - v), y = 1.08 - v * (o.len || 0.26), r = torsoR(y) + 0.028; const s = new THREE.SphereGeometry(0.022, 8, 6); s.scale(1, 1, 0.3); s.translate(Math.sin(a) * r, y, Math.cos(a) * r * TZ); dg.push(s); } M(mergeGeometries(dg), dm, g, 0); }
    if (o.knot !== false) { const k = M(new THREE.SphereGeometry(0.06, seg(12), seg(8)), m, g, 0.006); const a = back, r = torsoR(1.08) + 0.06; k.position.set(Math.sin(a) * r, 1.08, Math.cos(a) * r * TZ); k.scale.set(1.2, 0.8, 0.7); }
    return g;
  },
  // ---- chapéu de caubói: copa com vinco e beliscão na frente, aba curvada pra cima dos lados, fita com fivela ----
  kitCowboyHat(o, rig) {
    hideTuft(rig);
    const g = new THREE.Group(); const m = o.tex ? kmat('#ffffff', { map: KIT.resolveTex(o.tex, rig), glossAlpha: true }) : kmat(o.color || '#7a4a24', { k: 0.06 }); m.side = THREE.DoubleSide;
    const R0 = o.r || 0.4;
    const crown = lathe([[R0, 0.0], [R0 - 0.005, 0.12], [R0 - 0.03, 0.26], [R0 - 0.08, 0.33], [0.18, 0.36], [0.001, 0.3]], 36);
    const p = crown.attributes.position;
    for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i); const h = Math.max(0, (Y - 0.18) / 0.18); const dent = Math.exp(-X * X / 0.02) * 0.1 * h; const pinch = Z > 0 ? 1 - 0.28 * h * Math.min(1, Z / R0) : 1; p.setXYZ(i, X * pinch, Y - dent, Z * (Z > 0 ? 1 - 0.1 * h : 1)); }
    crown.computeVertexNormals(); M(crown, m, g, 0.012).name = 'copa';
    const brimG = (r0, r1) => { const geo = new THREE.RingGeometry(r0, r1, seg(56), 3); geo.rotateX(-Math.PI / 2); const q = geo.attributes.position; for (let i = 0; i < q.count; i++) { const X = q.getX(i), Z = q.getZ(i), r = Math.hypot(X, Z), a = Math.atan2(X, Z); const t = Math.max(0, (r - R0) / (r1 - R0)); const side = Math.pow(Math.abs(Math.sin(a)), 2); q.setY(i, t * t * (o.curl || 0.24) * side - t * 0.05 * (1 - side) * (Math.cos(a) > 0 ? 1.4 : 0.6)); } geo.computeVertexNormals(); return geo; };
    const W = o.brim || 0.74;
    M(brimG(R0 - 0.01, W), m, g, 0.01).name = 'aba';
    const under = M(brimG(R0 - 0.01, W - 0.01), m, g, 0); under.position.y = -0.025;
    const bandM = kmat(o.band || '#3a2412', { k: 0.05 });
    const b = M(lathe([[R0 + 0.008, 0.02], [R0 + 0.006, 0.09]], 36), bandM, g, 0);
    if (o.buckle) { const bk = M(new THREE.BoxGeometry(0.07, 0.055, 0.02), kmat(o.buckle, { k: 0.1 }), g, 0); bk.position.set(0, 0.055, R0 * 0.96 + 0.01); }
    void b;
    g.position.set(0, o.y || 1.8, -0.03); g.rotation.set(o.tilt == null ? -0.14 : o.tilt, 0, o.cock || 0.06); return onHead(g);
  },
  // ---- chapéu de palha do caipira: aba larga desfiada, frente dobrada pra cima, remendo e fita ----
  kitStrawHat(o, rig) {
    hideTuft(rig);
    const g = new THREE.Group(); const m = kmat('#ffffff', { map: KIT.resolveTex(o.tex || 'straw:#e2c97a:#a8873a', rig), glossAlpha: true }); m.side = THREE.DoubleSide;
    const R0 = 0.4;
    M(lathe([[R0, 0.0], [R0 - 0.01, 0.12], [R0 - 0.05, 0.22], [0.2, 0.27], [0.001, 0.26]], 32), m, g, 0.012);
    const r = rng(17); const W = 0.78;
    const geo = new THREE.RingGeometry(R0 - 0.01, W, seg(64), 3); geo.rotateX(-Math.PI / 2); const q = geo.attributes.position; const jag = [];
    for (let k = 0; k <= seg(64); k++) jag.push(1 - r() * 0.07);
    for (let i = 0; i < q.count; i++) { const X = q.getX(i), Z = q.getZ(i), rr = Math.hypot(X, Z), a = Math.atan2(X, Z); const t = Math.max(0, (rr - R0) / (W - R0)); const front = Math.max(0, Math.cos(a)); const k = jag[Math.round(((a + Math.PI) / TAU) * seg(64)) % jag.length]; const s = t > 0.95 ? k : 1; q.setXYZ(i, X * s, t * t * 0.34 * Math.pow(front, 3) - t * 0.06 * (1 - front), Z * s * (1 - 0.18 * t * Math.pow(front, 3))); }
    geo.computeVertexNormals(); M(geo, m, g, 0.01).name = 'aba';
    const bandM = kmat(o.band || '#b3261e'); M(lathe([[R0 + 0.006, 0.02], [R0 + 0.004, 0.08]], 32), bandM, g, 0);
    const p = M(new THREE.PlaneGeometry(0.13, 0.11), kmat(o.patch || '#2b5c8a'), g, 0); p.position.set(-0.22, 0.13, 0.32); p.rotation.set(-0.1, -0.6, 0.1);
    g.position.set(0, 1.8, -0.03); g.rotation.set(-0.16, 0, -0.08); return onHead(g);
  },
  // ---- toque blanche: faixa justa + cogumelo pregueado ----
  kitChefHat(o, rig) {
    hideTuft(rig);
    const g = new THREE.Group(); const m = kmat(o.color || '#fbfbf8', { k: 0.04 });
    const R0 = 0.4;
    M(lathe([[R0, 0.0], [R0 + 0.01, 0.06], [R0, 0.13]], 36), m, g, 0.01);
    const top = lathe([[R0 - 0.01, 0.12], [R0 + 0.04, 0.3], [R0 + 0.12, 0.5], [R0 + 0.1, 0.62], [0.3, 0.7], [0.001, 0.68]], 48);
    const p = top.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), a = Math.atan2(X, Z); const k = 1 + 0.045 * Math.sin(a * 14) * Math.min(1, (Y - 0.12) / 0.3); p.setX(i, X * k); p.setZ(i, Z * k); }
    top.computeVertexNormals(); M(top, m, g, 0.012).name = 'toque';
    g.position.set(0, 1.8, -0.04); g.rotation.set(-0.1, 0, 0.04); return onHead(g);
  },
  // ---- avental: retalho que segue a barriga, cordão na cintura e laço atrás ----
  kitApron(o, rig) {
    const g = new THREE.Group(); const m = o.tex ? kmat('#ffffff', { map: KIT.resolveTex(o.tex, rig), glossAlpha: true }) : kmat(o.color || '#2a2a2e'); m.side = THREE.DoubleSide;
    const y0 = o.top || 0.72, y1 = o.bottom || 0.16, w = o.w || 0.95;
    const ap = torsoPatch((u, v) => { const y = y0 + (y1 - y0) * v; return [(u - 0.5) * 2 * w * (1 + 0.1 * v), y]; }, 12, 10, 0.02, (u, v) => { const y = y0 + (y1 - y0) * v; return y < 0.42 ? 0.06 * (0.42 - y) / 0.26 + 0.04 : 0; });
    M(ap, m, g, 0.01).name = 'avental';
    const tie = kmat(o.tie || '#f4f4f4'); const r = torsoR(0.6) + 0.03; const b = M(band(r, 0.018, 36), tie, g, 0); b.position.y = 0.6; b.scale.z = TZ;
    for (const s of [-1, 1]) { const l = M(new THREE.TorusGeometry(0.06, 0.016, 6, 12), tie, g, 0); l.position.set(s * 0.06, 0.6, -r * TZ - 0.01); l.scale.set(1, 0.6, 0.4); }
    if (o.pocket) { const pk = torsoPatch((u, v) => [(u - 0.5) * 0.5, 0.56 - v * 0.12], 4, 2, 0.032); M(pk, kmat(o.pocket), g, 0.004); }
    if (o.towel) { const tw = M(new THREE.BoxGeometry(0.12, 0.26, 0.03), kmat(o.towel), g, 0.005); tw.position.set(0.32, 0.48, r * TZ * 0.86 + 0.02); tw.rotation.set(-0.1, 0.4, 0.05); }
    return g;
  },
  // ---- espeto de rodízio nas costas: espada de aço com picanha, linguiça e coraçãozinho ----
  kitSkewerBack(o, rig) {
    const g = new THREE.Group(); const steel = kmat('#c9ced6', { k: 0.05 }), wood = kmat('#6b4423');
    M(new THREE.CylinderGeometry(0.018, 0.012, 1.15, seg(8)), steel, g, 0.004);
    const h = M(new THREE.CylinderGeometry(0.04, 0.04, 0.2, seg(10)), wood, g, 0.005); h.position.y = 0.66;
    const guard = M(new THREE.TorusGeometry(0.05, 0.012, 6, 12), steel, g, 0); guard.position.y = 0.55; guard.rotation.x = Math.PI / 2;
    const meat = kmat('#8a3a1e'), fat = kmat('#f2e2c0'), saus = kmat('#a8461f'), heart = kmat('#5a1a14');
    for (const y of [0.32, 0.16]) { const pc = new THREE.Group(); pc.position.y = y; g.add(pc); const mm = M(new THREE.CylinderGeometry(0.11, 0.11, 0.08, seg(14), 1, false, 0, Math.PI * 1.25), meat, pc, 0.006); mm.rotation.set(Math.PI / 2, 0, 0); mm.scale.set(1, 1, 1); const f = M(new THREE.CylinderGeometry(0.112, 0.112, 0.082, seg(14), 1, true, Math.PI * 1.25, Math.PI * 0.75), fat, pc, 0); f.rotation.set(Math.PI / 2, 0, 0); }
    for (const y of [-0.02, -0.16]) { const s = M(new THREE.CapsuleGeometry(0.045, 0.06, 4, seg(10)), saus, g, 0.005); s.position.y = y; s.rotation.z = Math.PI / 2; }
    for (const y of [-0.28, -0.36]) { const c = M(new THREE.SphereGeometry(0.04, seg(10), seg(8)), heart, g, 0.004); c.position.y = y; }
    g.position.set(-0.05, 0.85, -0.53); g.rotation.set(-0.12, 0, -0.85); return g;
  },
  // ---- cabeleira esculpida do rock: touca que assenta na cabeça + mechas grossas afinando (sem cápsulas) ----
  kitRockHair(o, rig) {
    hideTuft(rig);
    const g = new THREE.Group(); const m = kmat(o.color || '#e66fa8', { k: 0.1 }), m2 = kmat(o.shade || '#c2487f', { k: 0.08 });
    // touca: contorno em (θ, y) — franja serrilhada na testa, desce atrás das orelhas até a nuca
    const out = [];
    const N = 72; for (let i = 0; i < N; i++) { const th = -Math.PI + (i / N) * TAU; const front = Math.max(0, Math.cos(th)); const spikes = 0.06 * Math.abs(Math.sin(th * 9)); out.push([th, 1.86 - (1 - front) * 0.5 - spikes * front + 0.0 * front]); }
    // fecha por cima (topo da cabeça)
    const cap = []; for (const p of out) cap.push(p); for (let i = N - 1; i >= 0; i--) cap.push([out[i][0], 2.035]);
    void cap;
    const skull = new THREE.SphereGeometry(0.66, seg(40), seg(20), 0, TAU, 0, Math.PI * 0.5); skull.scale(1, 0.7, 1); // não usado se houver headPatch
    void skull;
    // touca como casca de lathe deformada pela cabeça
    const shell = []; const R = seg(20), C = seg(40);
    for (let j = 0; j <= R; j++) for (let i = 0; i <= C; i++) { const th = -Math.PI + (i / C) * TAU, front = Math.pow(Math.max(0, Math.cos(th)), 1.5); const yBot = 1.9 - (1 - front) * 0.56 - 0.05 * Math.abs(Math.sin(th * 9)) * front; const v = j / R; const y = 2.04 + (yBot - 2.04) * v; const off = 0.05 + 0.03 * Math.sin(v * Math.PI) + (1 - front) * 0.03 * v; const pt = headPt(th, Math.min(2.035, y), off); if (j === 0) pt.set(0, 2.04 + 0.07, 0); shell.push(pt.x, pt.y, pt.z); }
    const idx = []; for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) { const a = j * (C + 1) + i, b = a + 1, c = a + C + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(shell, 3)); sg.setIndex(idx); sg.computeVertexNormals();
    if (o.cap !== false) M(sg, m, g, 0.012).name = 'touca';
    // mechas: varrem pra trás e caem nos ombros, com pontas viradas pra fora
    const locks = [], locks2 = []; const r = rng(31);
    for (let i = 0; i < 13; i++) { const th = Math.PI + (i - 6) * 0.27, s = Math.sign(Math.sin(th)) || 1; const top = headPt(th, 1.78, 0.06), mid = headPt(th, 1.35, 0.14 + 0.05 * r()), low = headPt(th, 1.05, 0.2); low.y = 1.0 + r() * 0.08; const tip = low.clone().add(new V3(s * 0.12 * Math.abs(Math.sin(th)), -0.08, -0.06)); const geo = taperTube([top, mid, low, tip], 0.13 + 0.03 * r(), 0.015, 10, 8, 0.7); (i % 3 === 1 ? locks2 : locks).push(geo); }
    for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { const th = s * (1.25 + k * 0.28); const a = headPt(th, 1.86, 0.05), b = headPt(th, 1.5, 0.13), c = headPt(th, 1.2, 0.16), d = c.clone().add(new V3(s * 0.12, -0.12, 0.04)); locks.push(taperTube([a, b, c, d], 0.13, 0.015, 10, 8, 0.65)); }
    // topete: 3 pontas pra cima/frente
    if (o.top !== false) for (let k = -1; k <= 1; k++) { const a = headPt(k * 0.35, 1.98, 0.04), b = headPt(k * 0.4, 2.02, 0.16), c = b.clone().add(new V3(k * 0.1, 0.16, 0.12)); locks2.push(taperTube([a, b, c], 0.1, 0.01, 8, 8, 0.7)); }
    M(mergeGeometries(locks), m, g, 0.01).name = 'mechas'; if (locks2.length) M(mergeGeometries(locks2), m2, g, 0.01);
    if (o.headband) { const hb = M(new THREE.TorusGeometry(0.47, 0.03, seg(8), seg(40)), kmat(o.headband), g, 0.006); hb.rotation.x = Math.PI / 2 - 0.3; hb.position.set(0, 1.86, -0.06); }
    return onHead(g);
  },
  // ---- guitarra nas costas: corpo estrela (extrudado), braço e tarraxas ----
  kitGuitarBack(o, rig) {
    if (rig.tail) rig.tail.visible = false;
    const g = new THREE.Group(); const body = kmat(o.color || '#e66fa8'), neck = kmat(o.neck || '#2a1a10'), chrome = kmat('#d8dce4', { k: 0.05 });
    const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.14 : 0.32; const px = Math.cos(a) * r, py = Math.sin(a) * r; if (i) sh.lineTo(px, py); else sh.moveTo(px, py); } sh.closePath();
    const bg = new THREE.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2, curveSegments: 4 }); bg.translate(0, 0, -0.03);
    M(bg, body, g, 0.008);
    const nk = M(new THREE.BoxGeometry(0.07, 0.62, 0.035), neck, g, 0.005); nk.position.set(0, 0.55, 0.0);
    const hd = M(new THREE.BoxGeometry(0.12, 0.14, 0.04), body, g, 0.005); hd.position.set(0, 0.92, 0);
    for (const s of [-1, 1]) for (const k of [0, 1]) { const p = M(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 6), chrome, g, 0); p.position.set(s * 0.08, 0.88 + k * 0.06, 0); p.rotation.z = Math.PI / 2; }
    const pick = M(new THREE.BoxGeometry(0.16, 0.05, 0.02), chrome, g, 0); pick.position.set(0, -0.02, 0.05);
    const strap = M(new THREE.TorusGeometry(0.5, 0.018, 6, seg(28), Math.PI * 0.9), kmat('#15151a'), g, 0); strap.position.set(0, 0.35, 0.1); strap.rotation.set(0, 0, 0.1); strap.visible = false;
    g.position.set(0.02, 0.86, -0.6); g.rotation.set(-0.14, Math.PI, 0.32); return g;
  },
  // ---- corrente que deita na gola + pingente de estrela ----
  kitChain(o, rig) {
    const g = new THREE.Group(); const m = kmat(o.color || '#d4a82a', { k: 0.1 });
    const pts = []; for (let i = 0; i <= 40; i++) { const a = (i / 40) * TAU, y = 1.06 - 0.1 * Math.pow(Math.max(0, Math.cos(a)), 2), r = torsoR(y) + 0.025; pts.push(new V3(Math.sin(a) * r, y, Math.cos(a) * r * TZ)); }
    M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), seg(40), 0.016, seg(6), true), m, g, 0.004);
    const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.035 : 0.08; if (i) sh.lineTo(Math.cos(a) * r, Math.sin(a) * r); else sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const st = M(new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1, curveSegments: 2 }), m, g, 0.004);
    const y = 0.9, r = torsoR(y) + 0.03; st.position.set(0, y, r * TZ); st.rotation.x = -0.2;
    return g;
  },
  // ---- argola de boi no focinho ----
  kitNoseRing(o, rig) {
    const g = new THREE.Group(); const r = M(new THREE.TorusGeometry(o.r || 0.08, 0.016, seg(8), seg(20)), kmat(o.color || '#d4a82a', { k: 0.1 }), g, 0.004);
    r.position.set(0, o.y || 1.32, o.z || 0.72); r.rotation.x = 0.25; return onHead(g);
  },
  // ---- franja de fitas (ombros/barra): fitinhas coloridas penduradas ----
  kitFringe(o, rig) {
    const cols = (o.colors || ['#ffffff', '#1446b8']).map((c) => { const m = kmat(c); m.side = THREE.DoubleSide; return m; });
    const n = o.n || 14, geos = cols.map(() => []);
    for (let k = 0; k < n; k++) { const a = (k / n) * TAU; const len = (o.len || 0.2) + 0.05 * Math.sin(k * 1.7); const r = o.r || 0.215; const p = new THREE.PlaneGeometry(0.06, len, 1, 2); p.translate(0, -len / 2, 0); const q = p.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, -q.getY(i) * 0.25); p.rotateY(a); p.translate(Math.sin(a) * r, o.y || -0.02, Math.cos(a) * r); geos[k % cols.length].push(p); }
    const merged = geos.map((l) => (l.length ? mergeGeometries(l) : null));
    rig.arms.forEach((piv) => merged.forEach((geo, i) => { if (geo) M(geo, cols[i], piv, 0).name = 'franja'; }));
    return null;
  },
});
void headPatch; void softShade;
export const KIT5 = { torsoPatch, taperTube, headPt };
