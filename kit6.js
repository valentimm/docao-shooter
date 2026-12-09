// ============================================================
//  Docão Shooter 2.0 · KIT, LOTE 7 (variações do Docão: Dourado, Faixa Presidencial, Barriguinha, Bigzão, Clube,
//  Boné da Firma, JanorDoc padrão, Clássico). Só cliente. Boné que veste a cabeça (copa com gomos + aba curva),
//  gola polo, crachá com cordão e paletó/blazer pintado com lapela, gravata e lenço de bolso.
// ============================================================
import * as THREE from 'three';
import { PARTS, SHIRT_DETAILS, torsoR, headR, canvasTex, drawLogo } from './docao.js';
import { seg } from './poly.js';
import { mergeGeometries } from './vendor/BufferGeometryUtils.js';
import { KIT, kmat, SHIRT_GLOSS } from './kit.js';
import { KIT2 } from './kit2.js';
import { KIT5 } from './kit5.js';

const { M, emboss, matteAll, lathe, onHead } = KIT;
const { plate, poly, line, stitch, softShade } = KIT2;
const { torsoPatch } = KIT5;
const TAU = Math.PI * 2, V3 = THREE.Vector3, TZ = 0.85;
const hideTuft = (rig) => { for (const t of rig.tuft || []) t.visible = false; };

// ============================================================
//  ESTAMPAS
// ============================================================
Object.assign(SHIRT_DETAILS, {
  // paletó/blazer: camisa em V, gravata, lapelas com entalhe, botões, bolso com lenço, broche opcional
  v2blazer(x, d, PT, W, H) {
    const C = d.color || '#2c333c', L = d.lapel || '#232931', S = d.shirt || '#f4f1ea';
    x.fillStyle = C; x.fillRect(0, 0, W, H);
    if (d.brocade) { x.save(); x.globalAlpha = 0.14; x.strokeStyle = d.brocade; x.lineWidth = 2; for (let r = 0; r < 8; r++) for (let i = 0; i < 20; i++) { const [px, py] = PT(-Math.PI + (i + (r % 2) * 0.5) * TAU / 20, 1.05 - r * 0.075); x.beginPath(); x.moveTo(px, py - 10); x.lineTo(px + 10, py); x.lineTo(px, py + 10); x.lineTo(px - 10, py); x.closePath(); x.stroke(); } x.restore(); }
    for (const s of [-1, 1]) softShade(x, ...PT(s * 1.3, 0.75), 80, 170, 0.08);
    plate(x, poly(x, [PT(-0.3, 1.14), PT(0.3, 1.14), PT(0.02, 0.66)]), S, { line: 'rgba(0,0,0,0.3)', w: 2, light: 'rgba(255,255,255,0.5)' });
    if (d.tie) { plate(x, poly(x, [PT(-0.05, 1.12), PT(0.05, 1.12), PT(0.035, 1.07), PT(-0.035, 1.07)]), d.tie, { line: 'rgba(0,0,0,0.4)', w: 2 }); plate(x, poly(x, [PT(-0.035, 1.07), PT(0.035, 1.07), PT(0.07, 0.78), PT(0.0, 0.72), PT(-0.06, 0.78)]), d.tie, { line: 'rgba(0,0,0,0.4)', w: 2, light: 'rgba(255,255,255,0.3)' }); }
    for (const s of [-1, 1]) plate(x, poly(x, [PT(s * 0.3, 1.14), PT(s * 0.58, 1.1), PT(s * 0.55, 1.0), PT(s * 0.62, 0.98), PT(s * 0.3, 0.74), PT(s * 0.04, 0.64)]), L, { line: 'rgba(0,0,0,0.45)', w: 2.5, light: 'rgba(255,255,255,0.22)' });
    for (const y of [0.6, 0.5]) { const [cx, cy] = PT(0.14, y); plate(x, () => { x.beginPath(); x.arc(cx, cy, 8, 0, TAU); }, d.button || L, { line: 'rgba(0,0,0,0.5)', w: 1.5, light: 'rgba(255,255,255,0.35)' }); }
    const [px, py] = PT(-0.6, 0.9); emboss(x, () => { x.beginPath(); x.moveTo(px - 30, py + 4); x.lineTo(px + 30, py); }, { line: 'rgba(0,0,0,0.4)', shadow: 'rgba(0,0,0,0.15)', light: 'rgba(255,255,255,0.25)', w: 3 });
    if (d.square) plate(x, poly(x, [[px - 22, py + 2], [px - 12, py - 18], [px, py - 8], [px + 10, py - 20], [px + 22, py]]), d.square, { line: 'rgba(0,0,0,0.3)', w: 1.5 });
    if (d.pin === 'br') { const [fx, fy] = PT(0.42, 1.0); x.fillStyle = '#009c3b'; x.fillRect(fx - 12, fy - 8, 24, 16); x.fillStyle = '#ffdf00'; x.beginPath(); x.moveTo(fx - 10, fy); x.lineTo(fx, fy - 7); x.lineTo(fx + 10, fy); x.lineTo(fx, fy + 7); x.closePath(); x.fill(); x.fillStyle = '#002776'; x.beginPath(); x.arc(fx, fy, 4, 0, TAU); x.fill(); }
    stitch(x, line(x, [PT(-Math.PI, 0.45), PT(Math.PI, 0.45)]), 'rgba(0,0,0,0.25)');
    for (const s of [-1, 1]) stitch(x, line(x, [PT(s * 2.2, 1.08), PT(s * 2.4, 0.45)]), 'rgba(0,0,0,0.2)');
  },
  // camisa de time do Clube: raglan marinho, gola V, faixas laterais
  v2clubJersey(x, d, PT, W, H) {
    const N = d.trim || '#12233a';
    for (const s of [-1, 1]) plate(x, poly(x, [PT(s * 0.32, 1.14), PT(s * 1.1, 1.14), PT(s * 1.7, 0.98), PT(s * 1.45, 0.98), PT(s * 0.95, 1.08), PT(s * 0.4, 1.1)]), N, { line: 'rgba(0,0,0,0.25)', w: 2 });
    for (const s of [-1, 1]) plate(x, poly(x, [PT(s * 1.5, 0.98), PT(s * 1.64, 0.98), PT(s * 1.64, 0.42), PT(s * 1.5, 0.42)]), N, { line: 'rgba(0,0,0,0.2)', w: 2 });
    plate(x, poly(x, [PT(-0.3, 1.14), PT(0.3, 1.14), PT(0.0, 0.96)]), N, { line: 'rgba(0,0,0,0.3)', w: 2 });
    plate(x, poly(x, [PT(-0.22, 1.14), PT(0.22, 1.14), PT(0.0, 1.0)]), d.color || '#7DF9FF', { line: 'rgba(0,0,0,0.2)', w: 1.5 });
    x.save(); x.globalAlpha = 0.06; x.fillStyle = '#000'; for (let i = 0; i < W; i += 8) for (let j = 0; j < H; j += 8) if ((i + j) % 16 === 0) x.fillRect(i, j, 4, 4); x.restore();
  },
});
for (const k of ['v2blazer']) SHIRT_GLOSS[k] = (x, d, PT, W, H) => { if (!d.glossy) matteAll(x, W, H, 0.1); };
SHIRT_GLOSS.v2clubJersey = (x, d, PT, W, H) => { matteAll(x, W, H, 0.12); };

// ============================================================
//  PEÇAS
// ============================================================
function capLogoTex(o) {
  return canvasTex(256, 256, (x) => {
    if (o.logo === 'arcs') { x.strokeStyle = o.logoColor || '#2ec4b6'; x.lineWidth = 26; x.lineCap = 'round'; for (const s of [-1, 1]) { x.beginPath(); x.arc(128 + s * 120, 128, 90, s < 0 ? -0.75 : Math.PI - 0.75, s < 0 ? 0.75 : Math.PI + 0.75); x.stroke(); } }
    else drawLogo(x, 128, 128, 170, o.logoColor || '#12233a');
  });
}
Object.assign(PARTS, {
  // ---- boné que veste a cabeça: copa de 6 gomos acompanhando o crânio, aba curva com espessura, botão e logo ----
  kitBallCap(o, rig) {
    hideTuft(rig);
    const g = new THREE.Group(); const m = kmat(o.color || '#7DF9FF', { k: 0.06 }), bm = kmat(o.brim || o.color || '#12233a', { k: 0.05 }); bm.side = THREE.DoubleSide;
    const y0 = 1.74, R0 = headR(y0) + 0.025;
    const prof = [[R0, 0.0], [R0 - 0.005, 0.07], [R0 - 0.05, 0.17], [R0 - 0.13, 0.25], [0.18, 0.31], [0.001, 0.33]];
    const crown = M(lathe(prof, 40), m, g, 0.012); crown.scale.z = 0.95; crown.name = 'copa';
    const seams = []; const curve = (a) => new THREE.CatmullRomCurve3(prof.map(([r, y]) => new V3(Math.sin(a) * (r + 0.004), y, Math.cos(a) * (r + 0.004) * 0.95)));
    for (let i = 0; i < 6; i++) seams.push(new THREE.TubeGeometry(curve(i * TAU / 6 + Math.PI / 6), seg(10), 0.006, 4, false));
    M(mergeGeometries(seams), kmat(o.seam || '#000000', { k: 0 }), g, 0).material.opacity = 1;
    const sw = M(lathe([[R0 + 0.006, 0.0], [R0 + 0.006, 0.03]], 40), kmat(o.band || o.color || '#7DF9FF'), g, 0); sw.scale.z = 0.95;
    const btn = M(new THREE.SphereGeometry(0.035, seg(10), seg(8)), bm, g, 0.004); btn.position.y = 0.33; btn.scale.y = 0.6;
    // aba: faixa curva saindo da frente, descendo nos cantos
    const nu = seg(16), nv = 4, pos = [], idx = []; const span = 1.05, L = o.bill || 0.32;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = (i / nu) * 2 - 1, v = j / nv; const a = u * span * (1 - 0.35 * v); const r = R0 - 0.01 + v * L * (1 - 0.55 * u * u); pos.push(Math.sin(a) * r, -0.005 - v * 0.04 - u * u * 0.07 * v, Math.cos(a) * r * 0.95); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.setIndex(idx); bg.computeVertexNormals();
    M(bg, bm, g, 0.01).name = 'aba'; const under = M(bg, bm, g, 0); under.position.y = -0.022;
    if (o.logo) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), new THREE.MeshBasicMaterial({ map: capLogoTex(o), transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })); const ly = 0.12; const lr = R0 - 0.02; p.position.set(0, ly, lr * 0.95 + 0.012); p.rotation.x = -0.3; g.add(p); }
    g.position.set(0, y0 + (o.lift || 0), -0.01); g.rotation.x = o.tilt == null ? -0.1 : o.tilt; if (o.back) { g.rotation.set(-(o.tilt == null ? -0.1 : o.tilt), Math.PI, 0); } if (o.scale) g.scale.setScalar(o.scale); return onHead(g);
  },
  // ---- gola polo: aro na gola + duas abas dobradas deitadas no peito ----
  kitPoloCollar(o, rig) {
    const g = new THREE.Group(); const m = kmat(o.color || '#24160e'); m.side = THREE.DoubleSide;
    if (rig.collar) rig.collar.visible = false;
    const ring = M(lathe([[torsoR(1.12) + 0.03, 1.17], [torsoR(1.1) + 0.04, 1.12], [torsoR(1.08) + 0.03, 1.08]], 30), m, g, 0.008); ring.scale.z = TZ;
    for (const s of [-1, 1]) M(torsoPatch((u, v) => [s * (0.05 + u * 0.42), 1.12 - v * (0.12 - 0.06 * u) - u * 0.02], 5, 3, 0.025, (u, v) => 0.012 * (1 - v)), m, g, 0.008);
    return g;
  },
  // ---- crachá da firma: cordão no pescoço + cartão com logo e foto ----
  kitLanyard(o, rig) {
    const g = new THREE.Group(); const cm = kmat(o.color || '#12233a');
    const zb = (y, a) => torsoR(y) + a; const yb = o.y || 0.78;
    const pts = [new V3(0, 1.13, -zb(1.12, 0.02) * TZ), new V3(-zb(1.12, 0.02), 1.13, -0.05), new V3(-zb(1.1, 0.03) * 0.75, 1.1, zb(1.1, 0.03) * TZ * 0.6), new V3(-0.06, yb + 0.16, zb(yb + 0.16, 0.03) * TZ), new V3(0, yb + 0.12, zb(yb + 0.12, 0.035) * TZ), new V3(0.06, yb + 0.16, zb(yb + 0.16, 0.03) * TZ), new V3(zb(1.1, 0.03) * 0.75, 1.1, zb(1.1, 0.03) * TZ * 0.6), new V3(zb(1.12, 0.02), 1.13, -0.05)];
    M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), seg(32), 0.014, 5, true), cm, g, 0.004);
    const tex = canvasTex(160, 220, (x) => {
      x.fillStyle = '#fbfbf8'; x.fillRect(0, 0, 160, 220); x.fillStyle = o.accent || '#d8261c'; x.fillRect(0, 0, 160, 52); drawLogo(x, 80, 27, 40, '#f5e6d0');
      x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(80, 104, 34, 0, TAU); x.fill(); x.fillStyle = '#ff8a3d'; x.beginPath(); x.ellipse(80, 112, 16, 11, 0, 0, TAU); x.fill(); x.fillStyle = '#5a2a10'; for (const s of [-1, 1]) { x.beginPath(); x.arc(80 + s * 5, 112, 3, 0, TAU); x.fill(); x.beginPath(); x.arc(80 + s * 13, 94, 4, 0, TAU); x.fill(); }
      x.fillStyle = '#2a2a30'; x.fillRect(24, 156, 112, 10); x.fillStyle = '#9a9aa4'; x.fillRect(36, 176, 88, 7); x.fillRect(36, 192, 64, 7);
    });
    const card = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.012), [kmat('#e8e8e4'), kmat('#e8e8e4'), kmat('#e8e8e4'), kmat('#e8e8e4'), kmat('#ffffff', { map: tex }), kmat('#e8e8e4')]);
    card.position.set(0, yb, zb(yb, 0.045) * TZ); card.rotation.x = -0.12; g.add(card);
    const clip = M(new THREE.BoxGeometry(0.04, 0.035, 0.02), kmat('#c9ced6', { k: 0.05 }), g, 0); clip.position.set(0, yb + 0.12, zb(yb + 0.12, 0.045) * TZ);
    return g;
  },
});
void emboss;
