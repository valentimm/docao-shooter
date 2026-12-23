// Peças de fantasia do Docão. Cada função recebe (opções da skin, rig) e devolve um Object3D
// (userData.anchor = 'head' para prender na cabeça) ou null quando só altera o rig.
// A identidade do Docão (cabeça, focinho, orelhas, bochechas, olhos, contorno) nunca é removida.
import * as THREE from 'three';
import { PARTS, SHIRT_DETAILS, FACE_MASKS, toon, toonWarm, basic, outline, canvasTex, headR, headPoint, HEAD, TORSO_PTS, torsoR, gloveMat, gloveSparkles, addSparkles, drawLogo, headNormal } from './docao.js';
import { seg, polyOn } from './poly.js';

const V3 = THREE.Vector3, V2 = THREE.Vector2, TAU = Math.PI * 2;
const M = (geo, mat, parent, th = 0.01) => { const m = new THREE.Mesh(geo, mat); if (parent) parent.add(m); if (th) outline(m, th); m.castShadow = true; return m; };
const onHead = (g) => { g.userData.anchor = 'head'; return g; };
const hideTuft = (rig) => rig.tuft.forEach((t) => (t.visible = false));
function lathe(pts, opts = {}) { return new THREE.LatheGeometry(pts.map(([r, y]) => new V2(r, y)), seg(opts.seg || 40), opts.phiStart || 0, opts.phiLength || TAU); }
function stripeTex(colors, n = 8, horizontal = false) {
  return canvasTex(256, 256, (x, w, h) => { for (let i = 0; i < n; i++) { x.fillStyle = colors[i % colors.length]; if (horizontal) x.fillRect(0, i * h / n, w, h / n + 1); else x.fillRect(i * w / n, 0, w / n + 1, h); } });
}

Object.assign(PARTS, {
  // ---------- chapéus ----------
  fedora(o, rig) {
    hideTuft(rig); const g = new THREE.Group(); const m = toon(o.color || '#15151a'), band = toon(o.band || '#f4f4f4');
    const crown = M(lathe([[0.001, 0.32], [0.16, 0.31], [0.27, 0.27], [0.31, 0.16], [0.34, 0.02], [0.35, 0.0]]), m, g, 0.012);
    const dent = M(new THREE.SphereGeometry(0.12, seg(16), seg(8)), toon('#0c0c10'), g, 0); dent.scale.set(1.6, 0.25, 0.6); dent.position.set(0, 0.315, -0.02);
    const brim = M(lathe([[0.33, 0.02], [0.5, 0.005], [0.66, 0.03], [0.68, 0.045], [0.66, 0.035], [0.5, -0.015], [0.33, -0.005]], { seg: 48 }), m, g, 0.01);
    brim.scale.z = 0.88;
    M(new THREE.CylinderGeometry(0.345, 0.352, 0.075, seg(40), 1, true), band, g, 0).position.y = 0.06;
    g.position.set(0, 1.9, -0.02); g.rotation.set(-0.1, 0, 0.12); return onHead(g);
  },
  bucketHat(o, rig) {
    hideTuft(rig); const g = new THREE.Group(); const m = toon(o.color || '#8a8a5c', { side: THREE.DoubleSide }), band = toon(o.band || '#5a5a38');
    M(lathe([[0.001, 0.27], [0.25, 0.265], [0.34, 0.22], [0.37, 0.1], [0.38, 0.0], [0.47, -0.07], [0.6, -0.14]], { seg: 44 }), m, g, 0.012);
    const b = M(new THREE.CylinderGeometry(0.375, 0.385, 0.07, seg(40), 1, true), band, g, 0); b.position.y = 0.04;
    for (const s of [-1, 1]) { const eye = M(new THREE.TorusGeometry(0.025, 0.008, seg(6), seg(12)), basic('#c9c9c9'), g, 0); eye.position.set(s * 0.33, 0.15, 0.1); eye.rotation.y = s * 1.3; }
    // anzol decorativo
    const hook = M(new THREE.TorusGeometry(0.035, 0.008, seg(6), seg(12), Math.PI * 1.4), basic('#d0d0d0'), g, 0); hook.position.set(0.27, 0.12, 0.25); hook.rotation.y = 0.8;
    g.position.set(0, 1.86, -0.02); g.rotation.x = -0.08; return onHead(g);
  },
  roundCap(o, rig) { // gorro redondo tradicional com nó no topo
    hideTuft(rig); const g = new THREE.Group(); const m = toon(o.color || '#15151a');
    const dome = M(new THREE.SphereGeometry(0.36, seg(32), seg(16), 0, TAU, 0, Math.PI / 2), m, g, 0.012); dome.scale.set(1, 0.62, 0.95);
    M(new THREE.CylinderGeometry(0.362, 0.362, 0.05, seg(40), 1, true), toon(o.band || '#15151a'), g, 0).position.y = 0.0;
    for (let i = 0; i < 6; i++) { const seam = M(new THREE.TorusGeometry(0.355, 0.006, 4, seg(24), Math.PI / 2), basic('#3a3a44'), g, 0); seam.rotation.y = i * Math.PI / 3; seam.scale.set(1, 0.62, 0.95); }
    M(new THREE.SphereGeometry(0.055, seg(14), seg(10)), toon(o.knot || '#d0202a'), g, 0.008).position.y = 0.23;
    g.position.set(0, 1.86, -0.03); g.rotation.x = -0.15; return onHead(g);
  },
  hood(o, rig) { // capuz de fantasia com orelhas compridas de ponta preta
    hideTuft(rig); const g = new THREE.Group(); const c = o.color || '#ffd23a';
    const m = toonWarm(c, 0.15, { side: THREE.DoubleSide });
    // casca com abertura redonda para o rosto (o rosto do Docão fica 100% visível)
    const shell = M(new THREE.SphereGeometry(0.645, seg(44), seg(30), 0, TAU, 1.12, Math.PI - 1.12), m, g, 0.012);
    shell.rotation.x = Math.PI / 2 - 0.4; shell.scale.set(1.02, 1, 0.96);
    for (const s of [-1, 1]) {
      const ear = new THREE.Group(); ear.position.set(s * 0.22, 0.56, -0.1); ear.rotation.set(-0.2, 0, -s * 0.42); g.add(ear);
      const base = M(new THREE.CylinderGeometry(0.04, 0.12, 0.44, seg(18)), m, ear, 0.01); base.position.y = 0.22; base.scale.z = 0.5;
      const tip = M(new THREE.ConeGeometry(0.04, 0.2, seg(18)), toon(o.tip || '#1a1a1a'), ear, 0.01); tip.position.y = 0.54; tip.scale.z = 0.5;
      const dir = new V3(s * Math.sin(1.2), -0.12, Math.cos(1.2)).normalize(); const pos = dir.clone().multiplyScalar(0.66); pos.x *= 1.02; pos.z *= 0.96;
      const dot = M(new THREE.CircleGeometry(0.09, 20), toon(o.cheeks || '#e8322a'), g, 0); dot.position.copy(pos); dot.lookAt(pos.clone().add(dir));
    }
    g.position.set(0, 1.52, -0.02); return onHead(g);
  },
  longHair(o, rig) { // cabeleira de roqueiro
    hideTuft(rig); const g = new THREE.Group(); const c = o.color || '#3b2414'; const m = toonWarm(c, 0.1);
    const scalp = M(new THREE.SphereGeometry(0.6, seg(36), seg(18), 0, TAU, 0, Math.PI * 0.36), m, g, 0.012);
    scalp.position.set(0, 1.47, -0.06); scalp.rotation.x = -0.42; scalp.scale.set(1.0, 1.0, 0.98);
    let k = 0;
    for (const row of [{ y: 1.78, out: 0.07, len: 0.62 }, { y: 1.62, out: 0.13, len: 0.55 }]) {
      for (let a = -2.05; a <= 2.05; a += 0.27) {
        const th = Math.PI + a; const r = headR(row.y) + row.out;
        const lock = M(new THREE.CapsuleGeometry(0.095, row.len, 4, seg(10)), m, g, 0.01);
        const px = r * Math.sin(th), pz = r * HEAD.zs * Math.cos(th);
        lock.position.set(px * 1.05, row.y - row.len * 0.45, pz * 1.05 - 0.02);
        lock.rotation.set(-Math.cos(th) * 0.28, 0, Math.sin(th) * 0.28 + ((k++ % 3) - 1) * 0.06);
        lock.scale.set(1, 1, 0.75);
      }
    }
    if (o.headband) { const hb = M(new THREE.TorusGeometry(0.5, 0.035, seg(8), seg(40)), toon(o.headband), g, 0.008); hb.rotation.x = Math.PI / 2 - 0.42; hb.position.set(0, 1.84, -0.06); hb.scale.set(1.0, 0.92, 1); }
    return onHead(g);
  },

  // ---------- rosto ----------

  // ---------- mãos e pés ----------
  glove(o, rig) { // luva (ex.: uma luva branca brilhante)
    const sides = o.hand === 'both' ? [0, 1] : [(o.hand || 'right') === 'right' ? 0 : 1];
    for (const i of sides) {
      const { fist, thumb } = rig.fists[i]; const gm = gloveMat(o.color, o);
      fist.material = gm; thumb.material = gm; fist.scale.multiplyScalar(1.04);
      gloveSparkles(fist, o, 0.158);
      const cuff = M(new THREE.TorusGeometry(0.12, 0.03, seg(8), seg(18)), gm, rig.arms[i], 0.008); cuff.rotation.x = Math.PI / 2; cuff.position.y = -0.45;
      if (o.santa) {
        const fur = toonWarm(o.fur || '#f6f1e6', 0.18, {}, '#ffffff');
        const gold = toonWarm('#f2c14e', 0.28, {}, '#fff1b8');
        const fluff = M(new THREE.TorusGeometry(0.135, 0.048, seg(10), seg(20)), fur, rig.arms[i], 0.01); fluff.rotation.x = Math.PI / 2; fluff.position.y = -0.45;
        const stitch = M(new THREE.TorusGeometry(0.118, 0.01, seg(8), seg(18)), gold, rig.arms[i], 0); stitch.rotation.x = Math.PI / 2; stitch.position.y = -0.4;
        const seam = M(new THREE.TorusGeometry(0.09, 0.008, seg(6), seg(16)), gold, fist, 0); seam.rotation.x = Math.PI / 2; seam.position.y = 0.02;
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * TAU;
          const puff = M(new THREE.SphereGeometry(0.028, seg(8), seg(6)), fur, rig.arms[i], 0.004);
          puff.position.set(Math.cos(a) * 0.13, -0.45, Math.sin(a) * 0.13);
        }
      }
    }
    return null;
  },
  shoes(o, rig) { // sapato (mocassim) cobrindo o casco
    const m = toon(o.color || '#111114');
    for (const leg of rig.legs) {
      const sh = M(new THREE.SphereGeometry(0.17, seg(18), seg(12)), m, leg, 0.01); sh.position.set(0, -0.35, 0.07); sh.scale.set(1, 0.58, 1.45);
      const sole = M(new THREE.CylinderGeometry(0.17, 0.17, o.sole ? 0.045 : 0.03, seg(18)), toon(o.sole || '#2a2a2a'), leg, 0); sole.position.set(0, -0.43, 0.07); sole.scale.z = 1.45;
      const strap = M(new THREE.BoxGeometry(0.2, 0.025, 0.05), toon(o.strap || '#2a2a30'), leg, 0); strap.position.set(0, -0.29, 0.2);
    }
    return null;
  },
  socks(o, rig) {
    const m = toon(o.color || '#ffffff');
    for (const leg of rig.legs) { const s = M(new THREE.CylinderGeometry(0.142, 0.142, 0.12, seg(18)), m, leg, 0.008); s.position.y = -0.26; }
    return null;
  },

  // ---------- corpo ----------
  epaulettes(o, rig) { // dragonas douradas nos ombros
    const m = toon(o.color || '#e8b830');
    for (const piv of rig.arms) {
      const pad = M(new THREE.CylinderGeometry(0.17, 0.19, 0.05, seg(24)), m, piv, 0.008); pad.position.y = 0.04;
      for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; const f = M(new THREE.CylinderGeometry(0.012, 0.012, 0.1, 5), m, piv, 0); f.position.set(Math.cos(a) * 0.18, -0.02, Math.sin(a) * 0.18); }
    }
    return null;
  },
  puffer(o, rig) { // jaqueta bufante oversized com capuz nas costas
    const g = new THREE.Group(); const c = o.color || '#202329'; const m = toonWarm(c, 0.12);
    const shell = M(new THREE.LatheGeometry(TORSO_PTS.map((p) => new V2(p.x * 1.05 + 0.01, p.y)), seg(40)), m, g, 0.014); shell.scale.z = 0.88;
    for (let i = 0; i < 4; i++) {
      const y = 0.52 + i * 0.14; const r = torsoR(y) * 1.03 + 0.03;
      const ring = M(new THREE.TorusGeometry(r, 0.06, seg(10), seg(40)), m, g, 0.008); ring.rotation.x = Math.PI / 2; ring.position.y = y; ring.scale.y = 0.88;
    }
    const hood = M(new THREE.TorusGeometry(0.3, 0.11, seg(12), seg(28), Math.PI * 1.2), m, g, 0.01); hood.position.set(0, 1.12, -0.06); hood.rotation.set(Math.PI / 2 + 0.35, 0, Math.PI * -0.1 + Math.PI); 
    const zip = M(new THREE.BoxGeometry(0.03, 0.6, 0.02), basic(o.zipper || '#c9c9c9'), g, 0); zip.position.set(0, 0.76, 0.535); zip.rotation.x = -0.12;
    return g;
  },
  chain(o, rig) { // corrente grossa dourada com medalhão liso
    const g = new THREE.Group(); const gold = toonWarm(o.color || '#f2c230', 0.25, {}, '#ffb000');
    const a = 0.6; const ch = M(new THREE.TorusGeometry(0.34, 0.034, seg(10), seg(40)), gold, g, 0.006); ch.rotation.x = -(Math.PI / 2 - a); ch.position.set(0, 1.06, 0.3);
    
    const med = new THREE.Group(); med.position.set(0, 0.75, 0.62); med.rotation.x = -0.25; g.add(med);
    const coin = M(new THREE.CylinderGeometry(0.1, 0.1, 0.03, seg(32)), gold, med, 0.008); coin.rotation.x = Math.PI / 2;
    M(new THREE.TorusGeometry(0.075, 0.012, seg(6), seg(28)), toonWarm('#ffd860', 0.3), med, 0).position.z = 0.016;
    const bail = M(new THREE.TorusGeometry(0.03, 0.012, seg(6), seg(12)), gold, med, 0); bail.position.y = 0.115;
    return g;
  },
  robe(o, rig) { // túnica longa de estudante de magia, aberta na frente
    if (rig.tail) rig.tail.visible = false; // rabinho fica por baixo da túnica
    const g = new THREE.Group(); const m = toonWarm(o.color || '#1b1b22', 0.1, { side: THREE.DoubleSide });
    const pts = [[0.24, 1.14], [0.42, 1.06], [0.53, 0.92], [0.56, 0.72], [0.59, 0.45], [0.64, 0.12], [0.66, 0.06]];
    const shell = M(lathe(pts, { phiStart: 0.42, phiLength: TAU - 0.84, seg: 44 }), m, g, 0.012); shell.scale.z = 0.92;
    const lin = new THREE.Mesh(lathe(pts.map(([r, y]) => [r * 0.985, y]), { phiStart: 0.42, phiLength: TAU - 0.84, seg: 44 }), toon(o.lining || '#8b1a1a', { side: THREE.BackSide })); lin.scale.z = 0.92; g.add(lin);
    const hood = M(new THREE.TorusGeometry(0.28, 0.08, seg(10), seg(24), Math.PI), m, g, 0.008); hood.position.set(0, 1.1, -0.12); hood.rotation.set(Math.PI / 2 + 0.6, 0, Math.PI);
    return g;
  },
  scarf(o, rig) { // cachecol listrado
    const g = new THREE.Group(); const cols = o.colors || ['#8b1a1a', '#d4a537'];
    const t1 = stripeTex(cols, 16), t2 = stripeTex(cols, 8, true);
    const ring = M(new THREE.TorusGeometry(0.29, 0.075, seg(12), seg(36)), toon('#ffffff', { map: t1 }), g, 0.01); ring.rotation.x = Math.PI / 2; ring.position.y = 1.1; ring.scale.y = 0.9;
    for (const [x, rz, len] of [[0.12, 0.08, 0.46], [0.22, -0.05, 0.38]]) { const tail = M(new THREE.BoxGeometry(0.13, len, 0.04), toon('#ffffff', { map: t2 }), g, 0.008); tail.position.set(x, 1.08 - len / 2, 0.42); tail.rotation.set(-0.25, 0, rz); }
    return g;
  },
  wand(o, rig) { // varinha guardada no cinto
    const g = new THREE.Group(); const m = toon(o.color || '#6b4423');
    M(new THREE.CylinderGeometry(0.012, 0.02, 0.4, seg(8)), m, g, 0.006).position.y = 0;
    M(new THREE.CylinderGeometry(0.024, 0.024, 0.1, seg(8)), toon('#3e2614'), g, 0.006).position.y = -0.15;
    g.position.set(-0.4, 0.58, 0.22); g.rotation.set(0.2, 0, -0.35); return g;
  },
  mandarinCollar(o, rig) {
    const g = new THREE.Group(); const m = toon(o.color || '#b3121b');
    M(new THREE.CylinderGeometry(0.25, 0.28, 0.1, seg(32), 1, true), toon(o.color || '#b3121b', { side: THREE.DoubleSide }), g, 0.008).position.y = 1.13;
    const e = M(new THREE.TorusGeometry(0.25, 0.012, seg(6), seg(32)), toon(o.edge || '#f2c14e'), g, 0); e.rotation.x = Math.PI / 2; e.position.y = 1.18;
    return g;
  },
  vest(o, rig) { // colete de pescador com bolsos
    const g = new THREE.Group(); const c = o.color || '#c2ae7e'; const m = toonWarm(c, 0.1, { side: THREE.DoubleSide }); const dark = toon(o.pocket || '#a8925e');
    const pts = TORSO_PTS.filter((p) => p.y > 0.5 && p.y < 1.1).map((p) => new V2(p.x * 1.05 + 0.02, p.y));
    const shell = M(new THREE.LatheGeometry(pts, seg(40), 0.45, TAU - 0.9), m, g, 0.012); shell.scale.z = 0.88;
    for (const s of [-1, 1]) for (const y of [0.68, 0.9]) {
      const th = s * 0.68; const r = torsoR(y) * 1.05 + 0.03;
      const pk = new THREE.Group(); const pos = new V3(r * Math.sin(th), y, r * 0.88 * Math.cos(th)); pk.position.copy(pos); pk.lookAt(pos.clone().add(new V3(Math.sin(th), 0, 0.88 * Math.cos(th)))); g.add(pk);
      M(new THREE.BoxGeometry(0.17, 0.15, 0.05), dark, pk, 0.008).position.z = 0.02;
      const flap = M(new THREE.BoxGeometry(0.18, 0.05, 0.06), m, pk, 0.006); flap.position.set(0, 0.075, 0.035);
      M(new THREE.SphereGeometry(0.012, seg(6), seg(6)), basic('#444'), pk, 0).position.set(0, 0.065, 0.07);
    }
    const ring = M(new THREE.TorusGeometry(0.03, 0.008, seg(6), seg(12)), basic('#cfcfcf'), g, 0); ring.position.set(-0.3, 1.0, 0.38);
    return g;
  },
  fish(o, rig) { // peixe pendurado no cinto
    const g = new THREE.Group(); const m = toonWarm(o.color || '#7fb3d5', 0.15);
    M(new THREE.CylinderGeometry(0.006, 0.006, 0.16, 4), basic('#e8e8e8'), g, 0).position.y = -0.08;
    const body = M(new THREE.SphereGeometry(0.1, seg(18), seg(12)), m, g, 0.008); body.scale.set(0.55, 1.6, 1); body.position.y = -0.3;
    const tail = M(new THREE.ConeGeometry(0.08, 0.12, 3), m, g, 0.008); tail.position.y = -0.5; tail.scale.z = 0.3;
    for (const s of [-1, 1]) M(new THREE.SphereGeometry(0.014, seg(6), seg(6)), basic('#111'), g, 0).position.set(s * 0.05, -0.2, 0.03);
    const belly = M(new THREE.SphereGeometry(0.06, seg(10), seg(8)), toon('#e8f0f4'), g, 0); belly.scale.set(0.4, 1.6, 0.8); belly.position.set(0, -0.31, 0.04);
    g.position.set(0.43, 0.56, 0.12); g.rotation.z = 0.12; return g;
  },
  boltTail(o, rig) { // rabo em forma de raio (substitui o rabinho enrolado só nessa fantasia)
    if (rig.tail) rig.tail.visible = false;
    const pts = [[0, 0], [0.1, 0], [0.07, 0.17], [0.23, 0.17], [0.15, 0.34], [0.33, 0.34], [0.12, 0.64], [0.16, 0.44], [-0.01, 0.44], [0.07, 0.27], [-0.08, 0.27]];
    const sh = new THREE.Shape(pts.map(([x, y]) => new V2(x, y)));
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: (polyOn() ? 5 : 2) });
    const g = new THREE.Group(); M(geo, toonWarm(o.color || '#ffd23a', 0.15), g, 0.008);
    const base = M(new THREE.BoxGeometry(0.13, 0.08, 0.08), toon(o.base || '#7a4a1c'), g, 0.006); base.position.set(0.05, 0.03, 0.025);
    g.position.set(0, 0.58, -0.4); g.rotation.set(0, Math.PI / 2, 0.25); g.scale.setScalar(1.25); return g;
  },
});

// ---------- estampas novas na camiseta/macacão ----------
Object.assign(SHIRT_DETAILS, {
  bones(x, d, PT, W) { // macacão de esqueleto: costelas, coluna e bacia em branco + brilho verde
    const c = d.color || '#f7f7f2', glow = d.glow || '#8dff6a';
    const line = (pts, w, col) => { x.strokeStyle = col; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.stroke(); };
    for (const [col, extra] of [[glow, 8], [c, 0]]) {
      line([PT(0, 1.08), PT(0, 0.5)], 18 + extra, col); // coluna/esterno
      for (let i = 0; i < 4; i++) { const y = 1.0 - i * 0.1; for (const s of [-1, 1]) line([PT(0, y), PT(s * 0.25, y - 0.015), PT(s * 0.48, y - 0.06)], 13 + extra, col); } // costelas (frente)
      for (const s of [-1, 1]) line([PT(s * 0.18, 0.5), PT(s * 0.38, 0.44), PT(s * 0.32, 0.4)], 15 + extra, col); // bacia
      line([PT(Math.PI, 1.08), PT(Math.PI, 0.45)], 16 + extra, col); // coluna nas costas
      for (let i = 0; i < 5; i++) { const y = 1.0 - i * 0.1; line([PT(Math.PI - 0.3, y), PT(Math.PI + 0.3, y)], 10 + extra, col); }
    }
    for (let i = 0; i < 6; i++) { const p = PT(0, 1.04 - i * 0.1); x.fillStyle = '#1a1a1a'; x.fillRect(p[0] - 9, p[1] - 2, 18, 4); } // vértebras
  },
  tunicWrap(x, d, PT) { // túnica em camadas: lapelas cruzadas
    const c = d.color || '#b89f72', c2 = d.inner || '#efe3c6';
    x.fillStyle = c2; x.beginPath(); x.moveTo(...PT(-0.28, 1.12)); x.lineTo(...PT(0.28, 1.12)); x.lineTo(...PT(0, 0.82)); x.closePath(); x.fill();
    for (const s of [-1, 1]) { x.fillStyle = c; x.beginPath(); x.moveTo(...PT(s * 0.3, 1.12)); x.lineTo(...PT(s * 0.18, 1.12)); x.lineTo(...PT(-s * 0.22, 0.56)); x.lineTo(...PT(-s * 0.36, 0.56)); x.closePath(); x.fill(); }
    x.strokeStyle = 'rgba(60,40,20,.45)'; x.lineWidth = 4; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(...PT(s * 0.18, 1.12)); x.lineTo(...PT(-s * 0.22, 0.56)); x.stroke(); }
  },
  stillsuit(x, d, PT, W) { // traje de deserto: nervuras, painéis, tubos e válvulas
    const rib = d.rib || '#1b1d20', tube = d.tube || '#8a8f96', panel = d.panel || '#3a3e44';
    for (const s of [-1, 1]) { x.fillStyle = panel; x.beginPath(); x.moveTo(...PT(s * 0.12, 1.02)); x.lineTo(...PT(s * 0.5, 0.98)); x.lineTo(...PT(s * 0.52, 0.72)); x.lineTo(...PT(s * 0.14, 0.76)); x.closePath(); x.fill(); }
    x.strokeStyle = rib; x.lineWidth = 5; for (let y = 0.45; y < 1.1; y += 0.045) { const a = PT(-Math.PI, y), b = PT(Math.PI, y); if (Math.abs(y - 0.87) < 0.15) continue; x.beginPath(); x.moveTo(0, a[1]); x.lineTo(W, b[1]); x.stroke(); }
    x.strokeStyle = tube; x.lineWidth = 12; x.lineCap = 'round';
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(...PT(s * 0.08, 0.5)); x.bezierCurveTo(...PT(s * 0.22, 0.7), ...PT(s * 0.06, 0.9), ...PT(s * 0.2, 1.1)); x.stroke(); }
    x.fillStyle = '#c9cdd2'; for (const s of [-1, 1]) for (const y of [0.62, 0.95]) { const p = PT(s * 0.33, y); x.beginPath(); x.arc(p[0], p[1], 10, 0, Math.PI * 2); x.fill(); x.strokeStyle = rib; x.lineWidth = 3; x.stroke(); }
    const b = PT(0, 0.52); x.fillStyle = '#4a4036'; x.fillRect(0, b[1] - 12, W, 24); // cinto
  },
});

Object.assign(PARTS, {
  // ---------- Fantasminha ----------
  ghostSheet(o, rig) { // lençol de fantasma: capuz com abertura pro rosto + manto até perto do chão com barra ondulada e brilho ciano
    hideTuft(rig); const g = new THREE.Group(); const c = o.color || '#f6fbff';
    const sheetM = toonWarm(c, 0.18, { side: THREE.DoubleSide, transparent: true, opacity: o.opacity || 0.93 }, '#bdf6ff');
    const rimM = new THREE.MeshBasicMaterial({ color: o.rim || '#bff8ff', transparent: true, opacity: 0.45, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending });
    // capuz (rosto, focinho, olhos e orelhas aparecem)
    const hoodG = new THREE.Group(); hoodG.position.set(0, 1.52, -0.02); hoodG.userData.anchor = 'head';
    const hoodM = toonWarm(c, 0.18, { side: THREE.DoubleSide }, '#bdf6ff');
    const shell = M(new THREE.SphereGeometry(0.64, seg(44), seg(30), 0, TAU, 0.92, Math.PI - 0.92), hoodM, hoodG, 0.012); shell.rotation.x = Math.PI / 2 - 0.22; shell.scale.set(1.03, 1.02, 0.97);
    // dobrinhas do lençol caindo dos lados do rosto
    for (const sx of [-1, 1]) { const fold = M(new THREE.CapsuleGeometry(0.07, 0.3, 4, seg(10)), hoodM, hoodG, 0.008); fold.position.set(sx * 0.5, -0.32, 0.28); fold.rotation.set(0.2, 0, sx * 0.25); }
    rig.head.add(hoodG);
    // manto com barra ondulada
    const pts = [[0.26, 1.2], [0.48, 1.1], [0.58, 0.92], [0.63, 0.65], [0.68, 0.38], [0.72, 0.2], [0.73, 0.14]];
    const geo = lathe(pts, { seg: 56 }); const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) { const y = pos.getY(i); if (y < 0.4) { const th = Math.atan2(pos.getX(i), pos.getZ(i)); const k = (0.4 - y) / 0.26; pos.setY(i, y + Math.sin(th * 7) * 0.07 * k); const rr = 1 + Math.cos(th * 7) * 0.04 * k; pos.setX(i, pos.getX(i) * rr); pos.setZ(i, pos.getZ(i) * rr); } }
    geo.computeVertexNormals();
    const drape = M(geo, sheetM, g, 0.012); drape.scale.z = 0.9;
    const glow = new THREE.Mesh(geo, rimM); glow.scale.set(1.05, 1.0, 0.95); g.add(glow);
    if (rig.tail) rig.tail.visible = false; // rabinho fica embaixo do lençol
    g.userData.float = true; return g;
  },
  // ---------- Esqueletão ----------
  boneLimbs(o, rig) { // ossos pintados nas mangas e nas pernas do macacão
    const bm = basic(o.color || '#f7f7f2'), glow = new THREE.MeshBasicMaterial({ color: o.glow || '#8dff6a', transparent: true, opacity: 0.55 });
    const bone = (parent, x, y0, y1, z, r = 0.03) => {
      const sh = M(new THREE.CapsuleGeometry(r, y0 - y1, 4, seg(8)), bm, parent, 0.004); sh.position.set(x, (y0 + y1) / 2, z);
      for (const y of [y0, y1]) for (const k of [-1, 1]) M(new THREE.SphereGeometry(r * 1.35, seg(10), seg(8)), bm, parent, 0.004).position.set(x + k * r, y, z);
      const gl = new THREE.Mesh(new THREE.CapsuleGeometry(r * 1.9, y0 - y1, 4, seg(8)), glow); gl.position.set(x, (y0 + y1) / 2, z - 0.012); parent.add(gl);
    };
    for (const piv of rig.arms) bone(piv, 0, -0.05, -0.38, 0.16, 0.026);
    for (const leg of rig.legs) {
      M(new THREE.CapsuleGeometry(0.145, 0.16, 4, seg(14)), toon(o.suit || '#16161a'), leg, 0.01).position.y = -0.17; // perna do macacão
      bone(leg, 0, -0.04, -0.28, 0.15, 0.028);
    }
    return null;
  },
  // ---------- Cavaleiro Galáctico ----------
  sash(o, rig) { // faixa/cinto largo marrom com fivela e pontas
    const g = new THREE.Group(); const m = toon(o.color || '#6b4a2b');
    const r = torsoR(0.56) * 1.02 + 0.03; const band = M(new THREE.CylinderGeometry(r, r * 1.02, 0.14, seg(40), 1, true), toon(o.color || '#6b4a2b', { side: THREE.DoubleSide }), g, 0.008); band.position.y = 0.56; band.scale.z = 0.88;
    const belt = M(new THREE.TorusGeometry(r + 0.01, 0.022, seg(6), seg(40)), toon(o.belt || '#3e2a18'), g, 0); belt.rotation.x = Math.PI / 2; belt.position.y = 0.53; belt.scale.y = 0.88;
    const buckle = M(new THREE.BoxGeometry(0.1, 0.07, 0.03), toon(o.buckle || '#c9c2b0'), g, 0.006); buckle.position.set(0, 0.53, r * 0.88 + 0.02);
    for (const [x, y] of [[0.3, 0.62], [-0.3, 0.62]]) { const pouch = M(new THREE.BoxGeometry(0.09, 0.08, 0.05), m, g, 0.006); pouch.position.set(x, 0.52, r * 0.82); pouch.rotation.y = x > 0 ? 0.5 : -0.5; }
    const tab = M(new THREE.BoxGeometry(0.16, 0.3, 0.03), toon(o.tabard || '#b89f72'), g, 0.006); tab.position.set(0, 0.36, r * 0.88 - 0.01); tab.rotation.x = -0.05;
    return g;
  },
  laserSword(o, rig) { // espada laser presa no cinto (lâmina brilhante)
    const g = new THREE.Group();
    const metal = toon('#c9ccd2'), dark = toon('#2a2c30');
    M(new THREE.CylinderGeometry(0.03, 0.03, 0.22, seg(14)), metal, g, 0.006);
    for (const y of [-0.06, -0.02, 0.02]) M(new THREE.CylinderGeometry(0.033, 0.033, 0.018, seg(14)), dark, g, 0).position.y = y;
    M(new THREE.CylinderGeometry(0.036, 0.03, 0.04, seg(14)), dark, g, 0.005).position.y = 0.12;
    const bladeC = o.blade || '#7DF9FF';
    const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.62, seg(12)), basic('#f2ffff')); blade.position.y = 0.45; g.add(blade);
    const halo = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.66, seg(14)), new THREE.MeshBasicMaterial({ color: bladeC, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })); halo.position.y = 0.45; g.add(halo);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.045, seg(10), seg(8)), halo.material); tip.position.y = 0.78; g.add(tip);
    g.position.set(-0.47, 0.5, 0.12); g.rotation.set(0.35, 0, 2.55); return g; // lâmina pra baixo e pra trás
  },
  armWraps(o, rig) { // faixas enroladas nas mangas (também aparecem nos braços em 1ª pessoa)
    const m = toon(o.color || '#6b4a2b');
    for (const piv of rig.arms) for (const y of o.ys || [-0.14, -0.26, -0.38]) { const w = M(new THREE.TorusGeometry(0.15, 0.022, seg(8), seg(20)), m, piv, 0.004); w.rotation.x = Math.PI / 2; w.position.y = y; }
    return null;
  },
  hoodDown(o, rig) { // capuz abaixado, amontoado nas costas da capa
    const g = new THREE.Group(); const m = toonWarm(o.color || '#5a3b22', 0.1, { side: THREE.DoubleSide });
    const h = M(new THREE.SphereGeometry(0.3, seg(28), seg(16), 0, TAU, 0, Math.PI * 0.62), m, g, 0.01); h.scale.set(1.25, 0.75, 0.55); h.rotation.x = Math.PI * 0.92;
    const inner = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), toon(o.inner || '#3e2716')); inner.scale.set(1.3, 0.55, 1); inner.position.set(0, 0.07, 0.02); inner.rotation.x = -Math.PI / 2 + 0.3; g.add(inner);
    g.position.set(0, 0.98, -0.44); return g;
  },
  // ---------- Nômade do Deserto ----------
  noseTube(o, rig) { // tubo do traje que sobe do colarinho até o lado do focinho (sem cobrir o focinho)
    const g = new THREE.Group(); g.userData.anchor = 'head'; const m = toon(o.color || '#3a3e44');
    for (const s of [-1, 1]) {
      const end = headPoint(s * 0.42, 1.4, 0.03);
      const curve = new THREE.CatmullRomCurve3([new V3(s * 0.2, 1.1, 0.32), headPoint(s * 0.85, 1.16, 0.035), headPoint(s * 0.7, 1.27, 0.03), end]);
      M(new THREE.TubeGeometry(curve, seg(28), 0.02, seg(8), false), m, g, 0.006);
      const plug = M(new THREE.SphereGeometry(0.034, seg(12), seg(10)), toon(o.plug || '#8a8f96'), g, 0.005); plug.position.copy(end);
    }
    return g;
  },
  desertScarf(o, rig) { // lenço de areia enrolado no pescoço com ponta caída
    const g = new THREE.Group(); const m = toonWarm(o.color || '#c9a66b', 0.12);
    for (const [y, r] of [[1.1, 0.3], [1.17, 0.27]]) { const t = M(new THREE.TorusGeometry(r, 0.07, seg(10), seg(32)), m, g, 0.008); t.rotation.x = Math.PI / 2; t.position.y = y; t.scale.y = 0.88; }
    const tail = M(new THREE.BoxGeometry(0.2, 0.42, 0.04), m, g, 0.008); tail.position.set(0.28, 0.9, -0.28); tail.rotation.set(0.25, -0.6, -0.15);
    return g;
  },
});

// ============================================================
//  Skins novas: Boi Caprichoso, Docão Felipe, Docão Matheus
// ============================================================
// cabelo que acompanha o formato da cabeça, com linha do cabelo por ângulo (θ = 0 é a testa)
function hairCap(hairline, off = 0.03, bulge = 0.04, cols = 48, rows = 12) {
  const pos = [], idx = [];
  for (let j = 0; j <= rows; j++) {
    const u = j / rows;
    for (let i = 0; i <= cols; i++) {
      const th = -Math.PI + (i / cols) * TAU; const y0 = hairline(th);
      const y = y0 + (HEAD.y1 - y0) * Math.pow(u, 0.8); const r = headR(y) + off + bulge * Math.sin(Math.PI * Math.min(1, u * 1.3)) * (j === rows ? 0 : 1);
      pos.push(r * Math.sin(th), y + bulge * 0.6 * u, r * HEAD.zs * Math.cos(th));
    }
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = j * (cols + 1) + i, b = a + cols + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); return geo;
}
// mecha cônica ancorada na superfície do cabelo
function tuft(g, m, th, y, out, len, rad, tilt = 0, twist = 0) {
  const p = headPoint(th, y, out), n = headNormal(th, y);
  const c = M(new THREE.ConeGeometry(rad, len, seg(10)), m, g, 0.008);
  c.position.copy(p).addScaledVector(n, len * 0.3);
  const dir = n.clone().add(new V3(0, 0.9 + tilt, 0)).normalize(); dir.applyAxisAngle(new V3(0, 1, 0), twist);
  c.quaternion.setFromUnitVectors(new V3(0, 1, 0), dir); c.scale.z = 0.7; return c;
}
// tubo afinando até a ponta (chifres)
function taperTube(curve, r0, r1, seg = 20, rad = 10) {
  const geo = new THREE.TubeGeometry(curve, seg, 1, rad, false); const p = geo.attributes.position;
  for (let i = 0; i <= seg; i++) {
    const c = curve.getPointAt(i / seg); const r = r0 + (r1 - r0) * Math.pow(i / seg, 0.9);
    for (let k = 0; k <= rad; k++) { const v = i * (rad + 1) + k; p.setXYZ(v, c.x + (p.getX(v) - c.x) * r, c.y + (p.getY(v) - c.y) * r, c.z + (p.getZ(v) - c.z) * r); }
  }
  geo.computeVertexNormals(); return geo;
}
function starPath(x, cx, cy, rx, ry, rot = 0, inner = 0.45) {
  x.beginPath();
  for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5, k = i % 2 ? inner : 1; const px = cx + Math.sin(a) * rx * k, py = cy - Math.cos(a) * ry * k; i ? x.lineTo(px, py) : x.moveTo(px, py); }
  x.closePath();
}

Object.assign(SHIRT_DETAILS, {
  star(x, d, PT) { // estrela grande no peito (+ estrelinhas espalhadas)
    const c = d.color || '#ffffff', y = d.y || 0.8, sz = d.size || 0.17;
    const px = (PT(0.1, y)[0] - PT(0, y)[0]) / (0.1 * torsoR(y)), py = (PT(0, y - 0.05)[1] - PT(0, y + 0.05)[1]) / 0.1;
    const [cx, cy] = PT(d.x || 0, y);
    if (d.outline) { starPath(x, cx, cy, sz * px * 1.18, sz * py * 1.18); x.fillStyle = d.outline; x.fill(); }
    starPath(x, cx, cy, sz * px, sz * py); x.fillStyle = c; x.fill();
    for (const [th, yy, s] of d.small || []) { const [sx, sy] = PT(th, yy); starPath(x, sx, sy, s * px, s * py, th); x.fillStyle = c; x.fill(); }
  },
  zigzag(x, d, PT, W) { // barra em ziguezague (franja festiva)
    const c = d.color || '#ffffff', y = PT(0, d.y || 0.47)[1], h = d.h || 22;
    x.fillStyle = c; x.fillRect(0, y, W, h * 0.6);
    x.beginPath(); x.moveTo(0, y); for (let k = 0; k <= W; k += 32) { x.lineTo(k + 16, y - h); x.lineTo(k + 32, y); } x.closePath(); x.fill();
  },
  backNumber(x, d, PT, W) { // nome + número de camisa nas costas (th = ±π fica na emenda: desenha nas duas pontas)
    const c = d.color || '#f4f4f4';
    x.save(); x.fillStyle = c; x.textAlign = 'center'; x.textBaseline = 'middle';
    if (d.outline) { x.strokeStyle = d.outline; x.lineJoin = 'round'; }
    for (const th of [Math.PI, -Math.PI]) {
      const [nx, ny] = PT(th, d.nameY || 1.02), [cx, cy] = PT(th, d.numY || 0.66);
      x.font = `900 ${d.nameSize || 34}px Arial Black, Arial, sans-serif`;
      if (d.outline) { x.lineWidth = 6; x.strokeText(d.name || '', nx, ny); }
      x.fillText(d.name || '', nx, ny);
      x.font = `900 ${d.numSize || 96}px Arial Black, Arial, sans-serif`;
      if (d.outline) { x.lineWidth = 8; x.strokeText(String(d.number ?? ''), cx, cy); }
      x.fillText(String(d.number ?? ''), cx, cy);
    }
    x.restore();
  },
  jersey(x, d, PT) { // camisa de futebol branca: risquinhas verticais finas, gola V preta, trevo (esq.) e escudo (dir.)
    x.save();
    const cols = d.stripes || ['#2a2a2e', '#c9a23a', '#2a2a2e', '#b8202a'];
    for (let i = 0; i < 28; i++) { const th = -Math.PI + (i + 0.5) * Math.PI * 2 / 28; const a = PT(th, 1.2), b = PT(th, 0.0); x.strokeStyle = cols[i % cols.length]; x.globalAlpha = 0.75; x.lineWidth = 3; x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); }
    x.globalAlpha = 1; x.fillStyle = d.trim || '#111114';
    x.beginPath(); x.moveTo(...PT(-0.42, 1.25)); x.lineTo(...PT(0, 0.9)); x.lineTo(...PT(0.42, 1.25)); x.lineTo(...PT(0.28, 1.25)); x.lineTo(...PT(0, 0.98)); x.lineTo(...PT(-0.28, 1.25)); x.closePath(); x.fill();
    // trevo de 3 folhas (lado direito de quem veste = esquerda de quem olha)
    const [tx, ty] = PT(-0.32, 0.8); x.fillStyle = '#111114';
    for (const [dx, dy, r] of [[-14, 4, 11], [0, -6, 12], [14, 4, 11]]) { x.beginPath(); x.ellipse(tx + dx, ty + dy, r * 0.7, r, dx / 30, 0, Math.PI * 2); x.fill(); }
    x.fillRect(tx - 22, ty + 14, 44, 4); x.fillRect(tx - 22, ty + 20, 44, 3);
    // escudo
    const [cx, cy] = PT(0.32, 0.8);
    x.beginPath(); x.moveTo(cx - 18, cy - 20); x.lineTo(cx + 18, cy - 20); x.lineTo(cx + 18, cy + 4); x.quadraticCurveTo(cx, cy + 26, cx - 18, cy + 4); x.closePath(); x.fillStyle = '#111114'; x.fill();
    x.fillStyle = '#f4f4f4'; x.fillRect(cx - 12, cy - 15, 24, 18); x.fillStyle = '#111114'; x.beginPath(); x.arc(cx, cy - 6, 6, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#d4af37'; x.fillRect(cx - 12, cy - 28, 24, 4);
    x.restore();
  },
  diagStripes(x, d, PT) { // listras diagonais esportivas nas laterais e nos ombros
    const c = d.color || '#1fb89a';
    x.save(); x.strokeStyle = c; x.lineCap = 'round';
    for (const s of [-1, 1]) for (const [th, y0, n] of [[0.95, 0.62, 7], [1.55, 0.5, 9], [2.2, 0.62, 6]]) for (let k = 0; k < n; k++) {
      const a = PT(s * (th - 0.25 + k * 0.07), y0 + k * 0.045), b = PT(s * (th - 0.05 + k * 0.07), y0 + 0.16 + k * 0.045);
      x.lineWidth = 7 + (k % 3) * 3; x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke();
    }
    x.restore();
  },
  polo(x, d, PT) { // camisa polo: filete da gola e um botão
    const c = d.color || '#24160e', btn = d.button || '#e6d3b0';
    x.strokeStyle = c; x.lineWidth = 9; x.lineCap = 'round';
    x.beginPath(); x.moveTo(...PT(0, 1.08)); x.lineTo(...PT(0, 0.88)); x.stroke();
    const [bx, by] = PT(0, 0.9);
    x.fillStyle = btn; x.beginPath(); x.arc(bx, by, 8, 0, TAU); x.fill();
    x.strokeStyle = c; x.lineWidth = 3; x.stroke();
  },
  hoodie(x, d, PT, W) { // moletom: zíper prateado, bolso canguru e barra canelada
    const c = d.color || '#0e0e10', zip = d.zip || '#a8acb2';
    x.strokeStyle = c; x.lineWidth = 5;
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(...PT(s * 0.06, 0.48)); x.lineTo(...PT(s * 0.5, 0.48)); x.lineTo(...PT(s * 0.4, 0.68)); x.lineTo(...PT(s * 0.06, 0.68)); x.stroke(); }
    x.strokeStyle = zip; x.lineWidth = 7; x.beginPath(); x.moveTo(...PT(0, 1.12)); x.lineTo(...PT(0, 0.42)); x.stroke();
    x.fillStyle = zip; const t = PT(0, 0.95); x.fillRect(t[0] - 6, t[1], 12, 22);
    const b = PT(0, 0.44); x.fillStyle = c; x.fillRect(0, b[1] - 10, W, 20);
  },
});

Object.assign(PARTS, {
  // ---------- Boi Caprichoso ----------
  boiHorns(o, rig) { // chifrinhos de boi curvados (brancos), entre as orelhas e a testa
    const g = new THREE.Group(); const m = toonWarm(o.color || '#fbfbf6', 0.12, {}, '#cfe0ff'), tip = toon(o.tip || '#dfe6f2');
    for (const s of [-1, 1]) {
      const b = headPoint(s * 0.72, 1.93, -0.02), n = headNormal(s * 0.72, 1.93);
      const pts = [b, b.clone().addScaledVector(n, 0.13).add(new V3(s * 0.05, 0.03, 0)), b.clone().addScaledVector(n, 0.2).add(new V3(s * 0.08, 0.14, 0.02)), b.clone().addScaledVector(n, 0.17).add(new V3(s * 0.03, 0.27, 0.06))];
      const curve = new THREE.CatmullRomCurve3(pts);
      M(taperTube(curve, 0.075, 0.012), m, g, 0.01);
      const ring = M(new THREE.TorusGeometry(0.07, 0.022, seg(8), seg(18)), toon(o.band || '#1b4fbf'), g, 0.006); ring.position.copy(curve.getPointAt(0.12)); ring.lookAt(ring.position.clone().add(curve.getTangentAt(0.12)));
      void tip;
    }
    return onHead(g);
  },
  ribbonSkirt(o, rig) { // saiote de fitas festivas na cintura (azul, branco e um toque de cor)
    const g = new THREE.Group(); const cols = o.colors || ['#1b4fbf', '#ffffff', '#0b2f86', '#ffffff', '#3d8bff'];
    const r = 0.44, n = 26;
    const band = M(new THREE.TorusGeometry(r, 0.045, seg(8), seg(44)), toon(o.band || '#ffffff'), g, 0.008); band.rotation.x = Math.PI / 2; band.position.y = 0.57; band.scale.y = 0.86;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU; const len = 0.26 + ((i * 7) % 5) * 0.012;
      const rb = M(new THREE.BoxGeometry(0.085, len, 0.018), toon(cols[i % cols.length], { side: THREE.DoubleSide }), g, 0.005);
      rb.position.set(Math.sin(a) * (r + 0.02), 0.56 - len / 2, Math.cos(a) * (r + 0.02) * 0.86); rb.rotation.y = a; rb.rotation.x = 0.16; rb.rotation.order = 'YXZ';
    }
    for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU + 0.3; const st = M(new THREE.SphereGeometry(0.028, seg(8), seg(6)), basic('#ffffff'), g, 0); st.position.set(Math.sin(a) * (r + 0.05), 0.57, Math.cos(a) * (r + 0.05) * 0.86); }
    if (rig.tail) rig.tail.position.z -= 0.08;
    return g;
  },
  // ---------- Docão Felipe ----------
  messyHair(o, rig) { // cabelo volumoso e bagunçado, castanho-escuro
    hideTuft(rig); const g = new THREE.Group(); const m = toonWarm(o.color || '#3a2416', 0.12, { side: THREE.DoubleSide });
    const line = (th) => { const a = Math.abs(th); return a < 0.7 ? 1.98 - a * 0.05 : a < 1.7 ? 1.945 - (a - 0.7) * 0.2 : 1.745 - (a - 1.7) * 0.1; };
    M(hairCap(line, 0.035, 0.1), m, g, 0.014);
    // mechas espetadas em volta e no topo
    const ring = [[0, 1.99, 0.16, 0.1], [0.3, 1.985, 0.17, 0.09], [-0.3, 1.985, 0.15, 0.09], [0.6, 1.96, 0.16, 0.09], [-0.6, 1.96, 0.17, 0.09], [0.95, 1.9, 0.15, 0.085], [-0.95, 1.9, 0.15, 0.085],
      [1.35, 1.86, 0.15, 0.085], [-1.35, 1.86, 0.15, 0.085], [1.8, 1.82, 0.14, 0.08], [-1.8, 1.82, 0.14, 0.08], [2.3, 1.8, 0.14, 0.08], [-2.3, 1.8, 0.14, 0.08], [2.8, 1.82, 0.14, 0.08], [-2.8, 1.82, 0.14, 0.08], [Math.PI, 1.84, 0.14, 0.08]];
    ring.forEach(([th, y, len, rad], i) => tuft(g, m, th, y + 0.03, 0.09, len, rad, -0.5 + (i % 3) * 0.25, (i % 2 ? 0.4 : -0.4)));
    for (let i = 0; i < 14; i++) { const th = 1.45 + (i / 13) * (TAU - 2.9); const a = th > Math.PI ? th - TAU : th; tuft(g, m, a, line(a) + 0.03, 0.05, 0.14, 0.075, -1.2, i % 2 ? 0.3 : -0.3); } // nuca desfiada
    for (const [th, y, len] of [[0.2, 2.03, 0.2], [-0.4, 2.02, 0.18], [1.2, 1.99, 0.18], [-1.2, 2.0, 0.17], [2.6, 1.98, 0.17], [-2.4, 1.99, 0.18], [0.8, 2.02, 0.17]]) tuft(g, m, th, y, 0.08, len, 0.085, 0.6);
    // franja caindo de lado na testa
    for (const [th, rz, len] of [[-0.05, -0.9, 0.24], [0.2, -1.05, 0.22], [-0.3, -0.7, 0.2], [0.45, -1.2, 0.18]]) {
      const p = headPoint(th, 1.985, 0.07); const c = M(new THREE.ConeGeometry(0.075, len, seg(10)), m, g, 0.008); c.position.copy(p); c.rotation.set(0.9, 0, rz); c.scale.z = 0.6;
    }
    return onHead(g);
  },
  squareGlasses(o, rig) { // óculos de armação grossa, retangular e preta (prende na cabeça, como os outros óculos)
    const g = new THREE.Group(); const m = toon(o.color || '#121214'), lensM = new THREE.MeshBasicMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.12, depthWrite: false });
    const W = 0.36, H = 0.3, T = 0.05, R = 0.06;
    const rr = (s, w, h, r) => { s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); };
    const sh = new THREE.Shape(); rr(sh, W, H, R); const hole = new THREE.Path(); rr(hole, W - T * 2, H - T * 2, R * 0.5); sh.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.035, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: (polyOn() ? 5 : 1), curveSegments: seg(6) });
    const ends = [];
    rig.eyes.forEach((e, i) => {
      const s = i === 0 ? -1 : 1; const f = new THREE.Group(); f.position.copy(e.position).addScaledVector(e.userData.n, 0.07); f.lookAt(f.position.clone().add(e.userData.n)); g.add(f);
      M(geo, m, f, 0.008).position.z = -0.02;
      const lens = new THREE.Mesh(new THREE.PlaneGeometry(W - T * 2, H - T * 2), lensM); lens.position.z = 0.0; f.add(lens);
      ends.push({ f, s });
    });
    const a = ends[0].f.position, b = ends[1].f.position; const mid = a.clone().add(b).multiplyScalar(0.5);
    const br = M(new THREE.BoxGeometry(Math.max(0.04, a.distanceTo(b) - W * 0.9), 0.045, 0.04), m, g, 0.006); br.position.copy(mid); br.position.y += 0.06; br.position.z += 0.01;
    for (const { f, s } of ends) { // hastes até as orelhas
      const p0 = new V3(s * W / 2, 0.04, -0.01); f.localToWorld(p0); g.worldToLocal(p0);
      const p1 = headPoint(s * 1.45, 1.76, 0.015);
      const len = p0.distanceTo(p1); const arm = M(new THREE.BoxGeometry(0.035, 0.045, len), m, g, 0.006); arm.position.copy(p0).add(p1).multiplyScalar(0.5); arm.lookAt(p1);
    }
    return onHead(g);
  },
  sleeveStripes(o, rig) { // listras diagonais nas mangas (também em 1ª pessoa)
    const m = toon(o.color || '#1fb89a');
    for (const [i, piv] of rig.arms.entries()) for (const y of [-0.02, -0.08, -0.14]) { const t = M(new THREE.TorusGeometry(0.163, 0.014, seg(6), seg(24)), m, piv, 0); t.rotation.set(Math.PI / 2, 0.45 * (i ? 1 : -1), 0); t.position.y = y; }
    return null;
  },
  watch(o, rig) { // relógio no pulso esquerdo (pulseira colorida + mostrador)
    const i = o.hand === 'right' ? 0 : 1; const piv = rig.arms[i];
    const band = M(new THREE.TorusGeometry(0.135, 0.035, seg(8), seg(20)), toon(o.color || '#2f8a3c'), piv, 0.006); band.rotation.x = Math.PI / 2; band.position.y = -0.38;
    const face = M(new THREE.CylinderGeometry(0.07, 0.07, 0.035, seg(18)), toon(o.face || '#e8e4d8'), piv, 0.006); face.rotation.z = Math.PI / 2; face.position.set((i ? 1 : -1) * 0.16, -0.38, 0);
    return null;
  },
  shortsStripes(o, rig) { // faixas laterais no shorts
    const g = new THREE.Group(); const m = toon(o.color || '#1fb89a');
    for (const s of [-1, 1]) for (const dz of [-0.035, 0.035]) { const b = M(new THREE.BoxGeometry(0.02, 0.22, 0.03), m, g, 0); b.position.set(s * 0.413, 0.47, dz); }
    return g;
  },
  // ---------- Docão Matheus ----------
  quiffHair(o, rig) { // cabelo curto: laterais baixinhas e topete na frente
    hideTuft(rig); const g = new THREE.Group(); const m = toonWarm(o.color || '#2e1c12', 0.12, { side: THREE.DoubleSide }), side = toonWarm(o.side || '#3a281c', 0.1, { side: THREE.DoubleSide });
    const top = (th) => { const a = Math.abs(th); return a < 0.8 ? 1.985 : a < 1.8 ? 1.985 - (a - 0.8) * 0.15 : 1.835 - (a - 1.8) * 0.08; };
    const sides = (th) => { const a = Math.abs(th); return a < 0.9 ? 1.99 : a < 1.7 ? 1.97 - (a - 0.9) * 0.3 : 1.73 - (a - 1.7) * 0.07; };
    M(hairCap(sides, 0.018, 0.0), side, g, 0.01);
    M(hairCap(top, 0.04, 0.05), m, g, 0.013);
    // topete: mechas pra cima e pra trás na frente
    for (const [th, len, rad, tw] of [[0.0, 0.27, 0.12, 0.0], [0.28, 0.24, 0.11, 0.3], [-0.28, 0.22, 0.11, -0.3], [0.55, 0.18, 0.1, 0.4], [-0.55, 0.17, 0.1, -0.4], [0.14, 0.25, 0.1, 0.15]]) {
      const p = headPoint(th, 1.99, 0.06); const c = M(new THREE.ConeGeometry(rad, len, seg(12)), m, g, 0.008);
      c.position.copy(p).add(new V3(0, 0.07, -0.02)); c.rotation.set(-0.55, tw, -th * 0.5); c.scale.z = 0.8;
    }
    return onHead(g);
  },
  beard(o, rig) { // bigode ralo embaixo do focinho (a barba por fazer é pintada no rosto, salvo o.stubble === false)
    const g = new THREE.Group(); const m = toonWarm(o.color || '#3a2618', 0.05);
    for (const s of [-1, 1]) {
      const p = headPoint(s * 0.2, 1.32, 0.035); const c = M(new THREE.CapsuleGeometry(0.024, 0.12, 4, seg(8)), m, g, 0.003);
      c.position.copy(p).add(new V3(0, 0, 0.065)); c.rotation.set(0, 0, s * 1.25); c.scale.z = 0.5;
    }
    if (o.soul) { // mosquinha sob a boca; só quando a skin pede (os outros bigodes não ganham)
      const p = headPoint(0, 1.16, 0.02);
      const patch = M(new THREE.CapsuleGeometry(0.014, 0.03, 3, seg(6)), m, g, 0.003);
      patch.position.copy(p).add(new V3(0, -0.012, 0.02)); patch.scale.set(0.7, 1, 0.4);
    }
    if (o.goatee) { // cavanhaque curto em ponta no queixo + bigode mais grosso (JanorDoc)
      for (const s of [-1, 1]) { const q = headPoint(s * 0.24, 1.3, 0.04); const c = M(new THREE.CapsuleGeometry(0.04, 0.14, 4, seg(8)), m, g, 0.004); c.position.copy(q).add(new V3(0, -0.02, 0.06)); c.rotation.set(0, 0, s * 1.0); c.scale.z = 0.6; }
      const q = headPoint(0, 1.08, 0.03); const gt = M(new THREE.ConeGeometry(0.09, 0.16, seg(12)), m, g, 0.005); gt.position.copy(q).add(new V3(0, -0.04, 0.0)); gt.rotation.x = Math.PI + 0.3; gt.scale.z = 0.5;
    }
    return onHead(g);
  },
  hoodStrings(o, rig) { // cordões brancos do capuz
    const g = new THREE.Group(); const m = toon(o.color || '#f4f4f4');
    for (const [s, len] of [[-1, 0.26], [1, 0.22]]) {
      const top = 1.08, x = s * 0.1; const z = (y) => torsoR(y) * 0.85 + 0.025;
      const curve = new THREE.CatmullRomCurve3([new V3(x, top, z(top) - 0.04), new V3(x * 1.05, top - len * 0.5, z(top - len * 0.5)), new V3(x * 1.1, top - len, z(top - len))]);
      M(new THREE.TubeGeometry(curve, seg(10), 0.014, seg(6), false), m, g, 0.004);
      const tip = M(new THREE.CylinderGeometry(0.02, 0.018, 0.05, seg(8)), toon('#d8d8d8'), g, 0.004); tip.position.copy(curve.getPointAt(1)).add(new V3(0, -0.02, 0));
    }
    return g;
  },
  lanyard(o, rig) { // cordão vermelho no pescoço com crachá branco do logo C!
    const g = new THREE.Group(); const m = toon(o.color || '#d81e2a');
    const z = (y) => torsoR(y) * 0.85 + 0.03; const by = 0.74;
    for (const s of [-1, 1]) {
      const curve = new THREE.CatmullRomCurve3([new V3(0, 1.15, -0.27), new V3(s * 0.24, 1.15, -0.08), new V3(s * 0.25, 1.1, 0.2), new V3(s * 0.16, 0.98, z(0.98)), new V3(s * 0.04, by + 0.13, z(by + 0.13))]);
      M(new THREE.TubeGeometry(curve, seg(24), 0.017, seg(6), false), m, g, 0.004);
    }
    const badge = new THREE.Group(); badge.position.set(0, by, z(by) + 0.01); badge.rotation.x = -0.12; g.add(badge);
    M(new THREE.BoxGeometry(0.17, 0.21, 0.02), toon('#fbfbfb'), badge, 0.006);
    M(new THREE.BoxGeometry(0.05, 0.03, 0.025), toon('#9aa0a6'), badge, 0).position.y = 0.115;
    const tex = canvasTex(128, 160, (x, W, H) => { x.fillStyle = '#fbfbfb'; x.fillRect(0, 0, W, H); x.fillStyle = '#d81e2a'; x.fillRect(0, H - 24, W, 24); drawLogo(x, W / 2, H * 0.44, 74, o.logo || '#d81e2a'); });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.19), new THREE.MeshBasicMaterial({ map: tex })); face.position.z = 0.0115; badge.add(face);
    return g;
  },
  longPants(o, rig) { // calça comprida cobrindo as pernas
    const m = toon(o.color || '#141416');
    for (const leg of rig.legs) M(new THREE.CapsuleGeometry(0.15, 0.16, 4, seg(14)), m, leg, 0.01).position.y = -0.15;
    return null;
  },
  // Faixa presidencial: banda diagonal no peito (ombro direito → quadril esquerdo), verde/amarela/azul, com o brasão no centro.
  faixa(o, rig) {
    const g = new THREE.Group();
    const GREEN = (o.colors && o.colors[0]) || '#009c3b';
    const YELLOW = (o.colors && o.colors[1]) || '#ffdf00';
    const BLUE = (o.colors && o.colors[2]) || '#002776';
    const hug = (x, y, z, lift = 0.03) => {
      const yy = Math.max(0.42, Math.min(1.12, y));
      const R = torsoR(yy);
      const sx = x, sz = z / 0.85, d = Math.hypot(sx, sz);
      if (d < R + lift) { const k = (R + lift) / (d || 1); return new V3(sx * k, y, sz * k * 0.85); }
      return new V3(x, y, z);
    };
    // ombro direito do Docão é −x (a mão direita é arms[0])
    const curve = new THREE.CatmullRomCurve3([
      hug(-0.22, 0.98, -0.46, 0.02),
      new V3(-0.55, 1.08, 0.02),
      hug(-0.28, 0.96, 0.28, 0.035),
      hug(-0.12, 0.82, 0.36, 0.04),
      hug(0.04, 0.70, 0.40, 0.04),
      hug(0.20, 0.56, 0.34, 0.035),
      hug(0.32, 0.44, 0.16, 0.03),
      new V3(0.30, 0.30, 0.28),
      new V3(0.22, 0.16, 0.34),
    ], false, 'centripetal');
    const frames = [];
    let prevB = null;
    const SAMPLES = 32;
    for (let i = 0; i <= SAMPLES; i++) {
      const t = i / SAMPLES;
      const p = curve.getPointAt(t);
      const tan = curve.getTangentAt(t).normalize();
      const radial = new V3(p.x, p.y > 1.05 ? 0.4 : 0, p.z);
      if (radial.lengthSq() < 1e-5) radial.set(0, 0, 1);
      radial.normalize();
      let B = new V3().crossVectors(tan, radial);
      if (B.lengthSq() < 1e-6) B = new V3().crossVectors(tan, new V3(0, 1, 0));
      B.normalize();
      if (prevB && B.dot(prevB) < 0) B.negate();
      let N = new V3().crossVectors(B, tan).normalize();
      if (N.dot(radial) < 0) { N.negate(); B.negate(); }
      if (prevB && B.dot(prevB) < 0) { B.negate(); N.negate(); }
      prevB = B.clone();
      frames.push({ p, tan, B, N });
    }
    const stripe = (offset, half, color, lift) => {
      const pos = [], idx = [];
      frames.forEach((f, i) => {
        const c = f.p.clone().addScaledVector(f.B, offset).addScaledVector(f.N, lift);
        const a = c.clone().addScaledVector(f.B, -half), b = c.clone().addScaledVector(f.B, half);
        pos.push(a.x, a.y, a.z, b.x, b.y, b.z);
        if (i) { const k = (i - 1) * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
      });
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setIndex(idx); geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, toon(color, { side: THREE.DoubleSide }));
      g.add(mesh); outline(mesh, 0.006); mesh.castShadow = true;
    };
    // borda escura + três faixas. O lado +B fica mais alto no peito: verde em cima, amarelo no meio, azul embaixo.
    stripe(0, 0.112, '#1a120c', 0.012);
    stripe(0.07, 0.034, GREEN, 0.022);
    stripe(0, 0.034, YELLOW, 0.024);
    stripe(-0.07, 0.034, BLUE, 0.022);
    // brasão no meio do peito, virado pra fora, estrela pra cima
    let best = frames[0], score = 99;
    for (const f of frames) { const s = Math.abs(f.p.y - 0.72) + Math.abs(f.p.x) * 0.25; if (f.p.z > 0.15 && s < score) { score = s; best = f; } }
    const up = new V3(0, 1, 0);
    let xAxis = new V3().crossVectors(up, best.N).normalize();
    if (xAxis.lengthSq() < 0.2) xAxis = new V3(1, 0, 0);
    const yAxis = new V3().crossVectors(best.N, xAxis).normalize();
    const badge = new THREE.Group();
    badge.position.copy(best.p).addScaledVector(best.N, 0.05);
    badge.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xAxis, yAxis, best.N));
    g.add(badge);
    const starShape = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.045 : 0.105;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      i ? starShape.lineTo(x, y) : starShape.moveTo(x, y);
    }
    starShape.closePath();
    const gold = toon('#e2b33a'), goldDark = toon('#8a6414'), leaf = toon('#1f7a34'), leafDark = toon('#145226');
    M(new THREE.ExtrudeGeometry(starShape, { depth: 0.018, bevelEnabled: false }), gold, badge, 0.006).position.z = -0.01;
    const globe = M(new THREE.SphereGeometry(0.052, seg(18), seg(14)), toon(BLUE), badge, 0.005); globe.position.z = 0.02;
    const band = M(new THREE.TorusGeometry(0.05, 0.011, seg(6), seg(24)), toon('#f7f4ea'), badge, 0.003);
    band.rotation.x = Math.PI / 2; band.scale.y = 0.42; band.position.z = 0.02;
    // Cruzeiro do Sul, bem simples, no globo azul
    for (const [x, y] of [[0.0, 0.028], [0.012, 0.012], [-0.01, 0.006], [0.006, -0.008], [-0.016, 0.022]]) {
      const st = M(new THREE.SphereGeometry(0.007, seg(8), seg(6)), toon('#f7f7f2'), badge, 0);
      st.position.set(x, y, 0.062);
    }
    const top = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.008 : 0.02;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      i ? top.lineTo(x, y) : top.moveTo(x, y);
    }
    top.closePath();
    const topStar = M(new THREE.ExtrudeGeometry(top, { depth: 0.01, bevelEnabled: false }), gold, badge, 0.003);
    topStar.position.set(0, 0.1, 0.01);
    // espada atrás da estrela (só a lâmina, pra ler de longe)
    const sword = M(new THREE.BoxGeometry(0.012, 0.2, 0.008), toon('#d9dde4'), badge, 0.003);
    sword.position.set(0, 0.01, -0.012);
    M(new THREE.BoxGeometry(0.04, 0.012, 0.01), goldDark, badge, 0.003).position.set(0, -0.07, -0.01);
    // ramos: café à esquerda, fumo à direita (leitura do brasão, bem reduzida)
    for (const s of [-1, 1]) {
      const sprig = new THREE.Group(); sprig.position.set(s * 0.09, -0.01, 0.01); sprig.rotation.z = s * 0.7; badge.add(sprig);
      M(new THREE.CylinderGeometry(0.006, 0.008, 0.11, seg(6)), toon('#6b4a2a'), sprig, 0.003).rotation.z = 0.4;
      for (const [yy, sc] of [[0.02, 1], [0.045, 0.85], [-0.01, 0.7]]) {
        const lf = M(new THREE.SphereGeometry(0.022, seg(10), seg(8)), yy > 0 ? leaf : leafDark, sprig, 0.003);
        lf.scale.set(0.45, 1, 0.28); lf.position.set(s * -0.012, yy, 0.01); lf.rotation.z = s * 0.8;
        lf.scale.multiplyScalar(sc);
      }
    }
    return g;
  },
  // ---------- Docão Barriguinha (derrota do Docão Minado: camisa arregaçada, barriga de fora) ----------
  // A barriga é a mesma construção do Barrigão (esfera na frente do tronco), no material de pele que o Docão já usa. Sem malha nova.
  bellyOut(o, rig) {
    const g = new THREE.Group();
    const belly = M(new THREE.SphereGeometry(0.32, seg(28), seg(18)), rig.skinM, g, 0.012);
    belly.scale.set(1.15, 0.82, 0.95); belly.position.set(0, 0.58, 0.4);
    const navel = M(new THREE.TorusGeometry(0.032, 0.01, seg(8), seg(16)), toon('#c45a18'), g, 0);
    navel.position.set(0, 0.55, 0.7); navel.rotation.x = Math.PI / 2 - 0.25;
    const y = 0.84, r = torsoR(y) + 0.04;
    const roll = M(new THREE.TorusGeometry(r, 0.07, seg(12), seg(32)), toon(o.roll || '#c44b36'), g, 0.008);
    roll.rotation.x = Math.PI / 2; roll.position.set(0, y, 0.06); roll.scale.set(1, 0.9, 1);
    const cream = M(new THREE.TorusGeometry(r + 0.01, 0.02, seg(8), seg(28)), toon('#f6e4bd'), g, 0);
    cream.rotation.x = Math.PI / 2; cream.position.set(0, y + 0.01, 0.08); cream.scale.set(1, 0.9, 1);
    const band = M(new THREE.TorusGeometry(r * 0.98, 0.022, seg(8), seg(28)), toon(o.rollDark || '#8e2c1e'), g, 0);
    band.rotation.x = Math.PI / 2; band.position.set(0, y + 0.055, 0.04); band.scale.set(1, 0.9, 1);
    return g;
  },
  // ---------- Docão Bigzão (cabelo ondulado + colar de pérola; óculos reusa squareGlasses) ----------
  wavyHair(o, rig) { // cabelo médio ondulado: casca lisa (igual aos outros cabelos) + ondas grossas deitadas, sem tufo
    hideTuft(rig); const g = new THREE.Group();
    const m = toonWarm(o.color || '#a56b3c', 0.16, { side: THREE.DoubleSide }, '#c4844a');
    const hi = toonWarm(o.highlight || '#d7a15a', 0.22, { side: THREE.DoubleSide }, '#f0c48a');
    const line = (th) => {
      const a = Math.abs(th);
      let y = a < 0.45 ? 1.95 : a < 1.15 ? 1.95 - (a - 0.45) * 0.18 : a < 2.1 ? 1.824 - (a - 1.15) * 0.14 : 1.68;
      if (th < 0 && a < 0.85) y -= 0.03;
      return y;
    };
    M(hairCap(line, 0.038, 0.08), m, g, 0.011);
    const wave = (pts, rad, mat) => M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg(14), rad, seg(8), false), mat, g, 0.005);
    // ondas deitadas no topo, da direita pra esquerda (não são mechas em pé)
    wave([headPoint(0.95, 1.96, 0.06), headPoint(0.35, 2.01, 0.09), headPoint(-0.3, 1.99, 0.08), headPoint(-0.95, 1.93, 0.05)], 0.058, hi);
    wave([headPoint(1.05, 1.9, 0.05), headPoint(0.25, 1.95, 0.075), headPoint(-0.5, 1.92, 0.065), headPoint(-1.1, 1.86, 0.04)], 0.05, m);
    wave([headPoint(0.8, 1.86, 0.045), headPoint(0.05, 1.9, 0.06), headPoint(-0.7, 1.86, 0.045)], 0.042, hi);
    return onHead(g);
  },
  pearl(o) { // cordão fino prateado com uma pérola redonda no peito (não é a corrente grossa)
    const g = new THREE.Group();
    const silver = toonWarm(o.color || '#d5dbe3', 0.45, {}, '#ffffff');
    const gem = toonWarm(o.pearl || '#f7f3ea', 0.3, {}, '#fffdf8');
    const chain = M(new THREE.TorusGeometry(0.23, 0.012, seg(8), seg(40)), silver, g, 0.004);
    chain.rotation.x = -(Math.PI / 2 - 0.78); chain.position.set(0, 1.06, 0.24); chain.scale.z = 0.9;
    const pend = new THREE.Group(); pend.position.set(0, 0.94, 0.52); pend.rotation.x = -0.15; g.add(pend);
    M(new THREE.SphereGeometry(0.058, seg(18), seg(14)), gem, pend, 0.006);
    const shine = M(new THREE.SphereGeometry(0.016, seg(8), seg(6)), basic('#ffffff'), pend, 0); shine.position.set(0.014, 0.018, 0.04);
    const bail = M(new THREE.TorusGeometry(0.018, 0.006, seg(6), seg(10)), silver, pend, 0); bail.position.y = 0.062;
    return g;
  },
  // ---------- DocOny: raquete de beach tennis nas costas (cintura fica pros itens de cinto) ----------
  beachRacket(o) {
    const root = new THREE.Group();
    const g = new THREE.Group();
    const red = toon(o.face || '#e10600'), black = toon(o.rim || '#141416'), green = toon(o.accent || '#2fce4a');
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.2);
    shape.bezierCurveTo(0.24, -0.14, 0.32, 0.06, 0.3, 0.22);
    shape.bezierCurveTo(0.26, 0.44, 0.1, 0.52, 0, 0.52);
    shape.bezierCurveTo(-0.1, 0.52, -0.26, 0.44, -0.3, 0.22);
    shape.bezierCurveTo(-0.32, 0.06, -0.24, -0.14, 0, -0.2);
    const face = M(new THREE.ExtrudeGeometry(shape, { depth: 0.045, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: (polyOn() ? 5 : 1), curveSegments: seg(8) }), red, g, 0.008);
    face.position.z = -0.022;
    let rimPts = shape.getPoints(24).map((p) => new V3(p.x, p.y, 0));
    if (rimPts.length > 2 && rimPts[0].distanceTo(rimPts[rimPts.length - 1]) < 1e-3) rimPts = rimPts.slice(0, -1);
    M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rimPts, true), seg(64), 0.022, seg(7), true), black, g, 0.004);
    const holeM = basic(o.holes || '#f4f1ea');
    for (const [x, y] of [[0, 0.28], [-0.1, 0.16], [0.1, 0.16], [-0.16, 0.02], [0, 0.02], [0.16, 0.02], [-0.1, -0.1], [0.1, -0.1]]) {
      const h = M(new THREE.CylinderGeometry(0.02, 0.02, 0.02, seg(8)), holeM, g, 0);
      h.rotation.x = Math.PI / 2; h.position.set(x, y, 0.028);
    }
    const chevL = M(new THREE.BoxGeometry(0.2, 0.032, 0.016), green, g, 0.003); chevL.position.set(-0.06, 0.1, 0.04); chevL.rotation.z = 0.65;
    const chevR = M(new THREE.BoxGeometry(0.2, 0.032, 0.016), green, g, 0.003); chevR.position.set(0.06, 0.1, 0.04); chevR.rotation.z = -0.65;
    const tip = M(new THREE.BoxGeometry(0.1, 0.028, 0.016), green, g, 0.003); tip.position.set(0.16, 0.4, 0.02); tip.rotation.z = 0.45;
    M(new THREE.CylinderGeometry(0.04, 0.028, 0.09, seg(10)), black, g, 0.004).position.y = -0.26;
    M(new THREE.CylinderGeometry(0.024, 0.026, 0.28, seg(10)), toon(o.handle || '#1c1e22'), g, 0.004).position.y = -0.44;
    M(new THREE.CylinderGeometry(0.03, 0.03, 0.1, seg(10)), toon('#2a2c30'), g, 0).position.y = -0.46;
    const butt = M(new THREE.SphereGeometry(0.03, seg(10), seg(8)), black, g, 0.003); butt.scale.y = 0.65; butt.position.y = -0.58;
    // ombro esquerdo (−x), atrás do tronco: a face sobe ao lado da cabeça, o cabo desce nas costas
    g.position.set(-0.34, 1.18, -0.42); g.rotation.set(0.18, 0.45, -0.55); root.add(g);
    const zb = (y) => -(torsoR(y) * 0.85 + 0.05);
    const strap = new THREE.CatmullRomCurve3([
      new V3(-0.28, 0.72, zb(0.72) - 0.06),
      new V3(-0.46, 0.98, zb(0.98)),
      new V3(-0.5, 1.12, -0.06),
      new V3(-0.28, 0.98, torsoR(0.98) * 0.55),
    ]);
    M(new THREE.TubeGeometry(strap, seg(16), 0.016, seg(6), false), toon('#1a1c20'), root, 0.003);
    return root;
  },
});
// ---------- Docão Coelho (cabeça de coelho + dreads) ----------
Object.assign(PARTS, {
  rabbitHead(o, rig) { // capuz de pelúcia de coelho: abertura pro rosto, orelhonas em pé, dentinhos e bigodes
    hideTuft(rig); if (rig.ears) rig.ears.forEach((e) => (e.visible = false)); // só no Coelho: orelhas de porco somem sob o capuz
    const g = new THREE.Group(); const c = o.color || '#f1ece4';
    const fur = toonWarm(c, 0.2, { side: THREE.DoubleSide }), inner = toonWarm(o.inner || '#f3a6b8', 0.2, { side: THREE.DoubleSide });
    const shell = M(new THREE.SphereGeometry(0.655, seg(44), seg(30), 0, TAU, 1.05, Math.PI - 1.05), fur, g, 0.012);
    shell.rotation.x = Math.PI / 2 - 0.38; shell.scale.set(1.03, 1, 0.97);
    // bochechas fofas dos lados do rosto
    for (const s of [-1, 1]) { const ch = M(new THREE.SphereGeometry(0.17, seg(18), seg(12)), fur, g, 0.01); ch.position.set(s * 0.43, -0.2, 0.3); ch.scale.set(0.8, 1, 0.75); }
    // orelhonas
    for (const s of [-1, 1]) {
      const ear = new THREE.Group(); ear.position.set(s * 0.2, 0.55, -0.12); ear.rotation.set(-0.18, 0, -s * 0.16); g.add(ear);
      const e = M(new THREE.CapsuleGeometry(0.12, 0.62, seg(6), seg(16)), fur, ear, 0.012); e.position.y = 0.4; e.scale.z = 0.42;
      const ei = M(new THREE.CapsuleGeometry(0.075, 0.5, seg(6), seg(14)), inner, ear, 0); ei.position.set(0, 0.4, 0.035); ei.scale.z = 0.25;
      if (s > 0) { ear.rotation.z = -0.5; } // uma orelha meio caída, charme de coelho
    }
    // focinho de coelho: narizinho rosa por cima do focinho do Docão, dentinhos e bigodes
    const head = new THREE.Group(); // coordenadas da cabeça do Docão (o grupo g fica em y=1.52)
    head.position.set(0, -1.52, 0.02); g.add(head);
    const sp = headPoint(0, 1.47);
    const nose = M(new THREE.SphereGeometry(0.06, seg(14), seg(10)), toon(o.nose || '#f07a96'), head, 0.006); nose.position.set(0, 1.58, sp.z + 0.15); nose.scale.set(1.3, 0.8, 0.7);
    const tw = basic('#fbfbf6');
    for (const s of [-1, 1]) {
      const t = M(new THREE.BoxGeometry(0.07, 0.1, 0.03), tw, head, 0.005); t.position.set(s * 0.038, 1.27, sp.z + 0.06); t.rotation.x = -0.15;
      for (const k of [-1, 0, 1]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.003, 0.34, 4), basic('#2a2a2e'), undefined); head.add(w);
        w.position.set(s * 0.36, 1.47 + k * 0.045, sp.z - 0.02); w.rotation.set(0, 0, Math.PI / 2 + s * k * 0.18);
      }
    }
    g.position.set(0, 1.52, -0.02); return onHead(g);
  },
  dreads(o, rig) { // dreadlocks grossos saindo de baixo do capuz, caindo pelas costas e ombros, com contas coloridas
    hideTuft(rig); const g = new THREE.Group(); const m = toonWarm(o.color || '#3a2414', 0.12);
    const beads = (o.beads || ['#d81e2a', '#f2c230', '#2a9a3a']).map((b) => toon(b));
    let k = 0;
    for (const row of [{ y: 1.66, out: 0.16 }, { y: 1.5, out: 0.2 }]) {
      for (let a = -2.1; a <= 2.1 + 1e-6; a += 0.3) {
        const th = Math.PI + a + (row.y < 1.6 ? 0.15 : 0); const p = headPoint(th, row.y, row.out); const n = headNormal(th, row.y);
        const len = 0.55 + ((k * 37) % 7) * 0.05; const sway = ((k % 3) - 1) * 0.05;
        const pts = [p, p.clone().addScaledVector(n, 0.08).add(new V3(sway, -len * 0.35, 0)), p.clone().addScaledVector(n, 0.1).add(new V3(sway * 2, -len * 0.7, 0)), p.clone().addScaledVector(n, 0.08).add(new V3(sway, -len, 0))];
        const curve = new THREE.CatmullRomCurve3(pts);
        M(new THREE.TubeGeometry(curve, seg(14), 0.048, seg(8), false), m, g, 0.008);
        const cap = M(new THREE.SphereGeometry(0.048, seg(10), seg(8)), m, g, 0); cap.position.copy(pts[3]);
        if (k % 2 === 0) { const b = M(new THREE.CylinderGeometry(0.062, 0.062, 0.06, seg(12)), beads[k % beads.length], g, 0.004); b.position.copy(curve.getPointAt(0.55)); }
        k++;
      }
    }
    return onHead(g);
  },
});
// ---------- Docão Boi (cabeça de boi comum, nada de Caprichoso) ----------
Object.assign(PARTS, {
  bullHead(o, rig) { // capuz de boi: pelagem marrom, chifres curvos creme, orelhas de lado, focinho largo escuro com narinas
    hideTuft(rig); if (rig.ears) rig.ears.forEach((e) => (e.visible = false)); // só no Boi: orelhas de porco somem sob o capuz
    const g = new THREE.Group();
    const fur = toonWarm(o.color || '#6b3e22', 0.15, { side: THREE.DoubleSide });
    const dark = toonWarm(o.dark || '#2b1a10', 0.1, { side: THREE.DoubleSide });
    const hornM = toonWarm(o.horn || '#efe2c4', 0.2), tipM = toon(o.hornTip || '#3a3026');
    const shell = M(new THREE.SphereGeometry(0.655, seg(44), seg(30), 0, TAU, 1.05, Math.PI - 1.05), fur, g, 0.012);
    shell.rotation.x = Math.PI / 2 - 0.38; shell.scale.set(1.06, 1, 0.97);
    // topete escuro na testa
    const tuft = M(new THREE.SphereGeometry(0.2, seg(18), seg(12)), dark, g, 0.008); tuft.position.set(0, 0.5, 0.22); tuft.scale.set(1.3, 0.55, 0.8);
    // chifres: base grossa saindo de lado, curvando pra cima e pra frente
    for (const s of [-1, 1]) {
      const curve = new THREE.CatmullRomCurve3([new V3(s * 0.5, 0.38, 0.0), new V3(s * 0.78, 0.46, 0.04), new V3(s * 0.94, 0.66, 0.1), new V3(s * 0.96, 0.86, 0.16)]);
      const n = 16, pts = curve.getPoints(n);
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[i + 1], r = 0.1 * (1 - i / n) + 0.02;
        const piece = M(new THREE.CylinderGeometry(r * 0.92, r, a.distanceTo(b) * 1.15, seg(12)), i > n - 4 ? tipM : hornM, g, 0.006);
        piece.position.copy(a).lerp(b, 0.5); piece.quaternion.setFromUnitVectors(new V3(0, 1, 0), b.clone().sub(a).normalize());
      }
      // orelha de boi: de lado, abaixo do chifre
      const ear = new THREE.Group(); ear.position.set(s * 0.6, 0.18, 0.0); ear.rotation.set(0, s * 0.3, -s * 1.25); g.add(ear);
      const e = M(new THREE.CapsuleGeometry(0.09, 0.2, seg(6), seg(14)), fur, ear, 0.01); e.position.y = 0.16; e.scale.z = 0.4;
      const ei = M(new THREE.CapsuleGeometry(0.055, 0.15, seg(6), seg(12)), toon(o.inner || '#d9a48a'), ear, 0); ei.position.set(0, 0.16, 0.03); ei.scale.z = 0.25;
    }
    // focinho de boi largo por cima do focinho do Docão, com narinas
    const head = new THREE.Group(); head.position.set(0, -1.52, 0.02); g.add(head);
    const sp = headPoint(0, 1.47);
    const muzzle = M(new THREE.SphereGeometry(0.2, seg(22), seg(16)), toonWarm(o.muzzle || '#3a2a22', 0.15), head, 0.01);
    muzzle.position.set(0, 1.42, sp.z + 0.08); muzzle.scale.set(1.35, 0.85, 0.7);
    for (const s of [-1, 1]) { const ns = M(new THREE.SphereGeometry(0.04, seg(12), seg(8)), basic('#120c08'), head, 0); ns.position.set(s * 0.1, 1.45, sp.z + 0.215); ns.scale.set(1, 1.3, 0.5); }
    g.position.set(0, 1.52, -0.02); return onHead(g);
  },
});
// ---------- Docão Él Big: rabinho some pra não cobrir o BIG 67 das costas ----------
Object.assign(PARTS, {
  hideTail(o, rig) { if (rig.tail) rig.tail.visible = false; },
});
// ---------- Docão Neymar (muleta + gesso) ----------
Object.assign(PARTS, {
  crutch(o, rig) { // muleta axilar procedural: duas hastes de alumínio em A, almofada na axila, manopla na altura da mão e ponteira de borracha no chão
    const g = new THREE.Group();
    const metal = toon(o.color || '#c9ccd2'), pad = toon(o.pad || '#1a1c20'), rub = toon(o.tip || '#2a2a2e');
    const top = 0.98, grip = 0.46, join = 0.26;
    for (const z of [-0.07, 0.07]) { // hastes duplas que se juntam embaixo
      const a = new V3(0, top, z), b = new V3(0, join, 0);
      const len = a.distanceTo(b); const rod = M(new THREE.CylinderGeometry(0.018, 0.018, len, seg(10)), metal, g, 0.005);
      rod.position.copy(a).add(b).multiplyScalar(0.5); rod.quaternion.setFromUnitVectors(new V3(0, 1, 0), a.clone().sub(b).normalize());
    }
    const shaft = M(new THREE.CylinderGeometry(0.02, 0.02, join - 0.04, seg(10)), metal, g, 0.005); shaft.position.y = (join + 0.04) / 2;
    const padM = M(new THREE.CapsuleGeometry(0.04, 0.16, 4, seg(10)), pad, g, 0.006); padM.rotation.x = Math.PI / 2; padM.position.y = top + 0.03;
    const gr = M(new THREE.CylinderGeometry(0.026, 0.026, 0.17, seg(10)), pad, g, 0.005); gr.rotation.x = Math.PI / 2; gr.position.y = grip;
    M(new THREE.CylinderGeometry(0.032, 0.036, 0.06, seg(12)), rub, g, 0.005).position.y = 0.03;
    const side = o.hand === 'left' ? 1 : -1; // −x = mão direita do Docão (arms[0])
    g.position.set(side * 0.64, 0, 0.04); g.rotation.z = side * -0.08; // axila → chão, pezinho levemente pra fora
    return g;
  },
  legCast(o, rig) { // gesso branco na canela (perna do lado da muleta)
    const leg = rig.legs[o.leg === 'left' ? 1 : 0]; const m = toon(o.color || '#f4f2ec');
    const c = M(new THREE.CylinderGeometry(0.155, 0.17, 0.3, seg(16)), m, leg, 0.008); c.position.y = -0.2;
    for (const y of [-0.1, -0.2, -0.3]) { const r = M(new THREE.TorusGeometry(0.163, 0.012, seg(6), seg(18)), toon(o.wrap || '#e2ded4'), leg, 0); r.rotation.x = Math.PI / 2; r.position.y = y; }
    return null;
  },
  babyMavi(o, rig) { // bebê Mavi no colo: porquinha embrulhada em manta rosa, apoiada no antebraço oposto à muleta
    const g = new THREE.Group();
    const skin = toon(o.skin || '#ffb3a8'), snoutM = toon(o.snout || '#ff8f86'), blanket = toon(o.blanket || '#f7a8c8'), trimM = toon(o.trim || '#ffffff'), dark = basic('#2a1a14');
    const body = M(new THREE.CapsuleGeometry(0.12, 0.2, seg(6), seg(14)), blanket, g, 0.008); body.rotation.z = Math.PI / 2;
    const fold = M(new THREE.TorusGeometry(0.115, 0.025, seg(8), seg(18)), trimM, g, 0.004); fold.rotation.y = Math.PI / 2; fold.position.x = -0.1;
    const head = new THREE.Group(); head.position.set(-0.2, 0.06, 0.02); g.add(head);
    M(new THREE.SphereGeometry(0.12, seg(18), seg(14)), skin, head, 0.008);
    const sn = M(new THREE.CylinderGeometry(0.045, 0.05, 0.04, seg(14)), snoutM, head, 0.005); sn.rotation.x = Math.PI / 2; sn.position.set(0, -0.02, 0.12);
    for (const s of [-1, 1]) {
      const n = new THREE.Mesh(new THREE.SphereGeometry(0.009, seg(6), seg(6)), dark); n.position.set(s * 0.016, -0.02, 0.142); head.add(n);
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.016, seg(8), seg(8)), dark); e.position.set(s * 0.045, 0.035, 0.105); head.add(e);
      const ear = M(new THREE.ConeGeometry(0.04, 0.07, seg(10)), skin, head, 0.005); ear.position.set(s * 0.075, 0.1, 0); ear.rotation.z = -s * 0.5;
      const ck = new THREE.Mesh(new THREE.SphereGeometry(0.02, seg(8), seg(8)), basic('#ff7f8a')); ck.position.set(s * 0.075, -0.01, 0.095); head.add(ck);
    }
    const bow = new THREE.Group(); bow.position.set(0.03, 0.12, 0.03); head.add(bow); // lacinho da Mavi
    for (const s of [-1, 1]) { const l = M(new THREE.ConeGeometry(0.03, 0.05, seg(8)), toon(o.bow || '#e0408a'), bow, 0.004); l.rotation.z = s * Math.PI / 2; l.position.x = s * 0.028; }
    M(new THREE.SphereGeometry(0.016, seg(8), seg(8)), toon(o.bow || '#e0408a'), bow, 0);
    const side = o.hand === 'right' ? -1 : 1; // +x = braço esquerdo do Docão (oposto à muleta)
    g.position.set(side * 0.34, 0.5, 0.3); g.rotation.set(0, side * 0.35, side * -0.15); if (side < 0) g.scale.x = -1;
    return g;
  },
});

// ---------- Homem-Porco-Aranha + Papai Noel ----------
Object.assign(SHIRT_DETAILS, {
  spiderSides(x, d, PT, W, H) { // painéis azuis nas laterais do traje (peito e costas ficam vermelhos)
    const c = d.color || '#1a3a9c';
    const xOf = (th) => (0.5 + th / Math.PI / 2) * W;
    x.fillStyle = c;
    for (const mid of [-Math.PI / 2, Math.PI / 2]) {
      const x0 = xOf(mid - 0.55), x1 = xOf(mid + 0.55);
      x.fillRect(Math.min(x0, x1), 0, Math.abs(x1 - x0), H);
    }
  },
  webs(x, d, PT, W, H) { // teia preta no peito e nas costas
    const c = d.color || '#111114';
    x.strokeStyle = c; x.lineWidth = 5; x.lineCap = 'round'; x.lineJoin = 'round';
    const webAt = (originTh, originY) => {
      const o = PT(originTh, originY);
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI * 2 / 12;
        x.beginPath(); x.moveTo(...o); x.lineTo(...PT(originTh + Math.cos(a) * 1.15, originY + Math.sin(a) * 0.42)); x.stroke();
      }
      for (const r of [0.12, 0.22, 0.34]) {
        x.beginPath();
        for (let i = 0; i <= 12; i++) {
          const a = i * Math.PI * 2 / 12;
          const p = PT(originTh + Math.cos(a) * r * 2.2, originY + Math.sin(a) * r);
          i ? x.lineTo(...p) : x.moveTo(...p);
        }
        x.stroke();
      }
    };
    webAt(0, 0.82); webAt(Math.PI, 0.82);
    x.lineWidth = 4;
    for (const y of [1.08, 0.96, 0.7, 0.56, 0.44]) { x.beginPath(); x.moveTo(0, PT(0, y)[1]); x.lineTo(W, PT(0, y)[1]); x.stroke(); }
  },
  spider(x, d, PT) { // emblema de aranha no peito e um menor nas costas
    const c = d.color || '#111114';
    const draw = (th, y, sc) => {
      const [cx, cy] = PT(th, y);
      x.fillStyle = c; x.strokeStyle = c; x.lineCap = 'round'; x.lineJoin = 'round';
      x.beginPath(); x.ellipse(cx, cy + 4 * sc, 9 * sc, 14 * sc, 0, 0, Math.PI * 2); x.fill(); // abdômen
      x.beginPath(); x.ellipse(cx, cy - 14 * sc, 8 * sc, 8 * sc, 0, 0, Math.PI * 2); x.fill(); // cabeça
      x.lineWidth = 4.5 * sc;
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
        const y0 = cy - 10 * sc + i * 8 * sc, out = 26 * sc + (i % 2) * 4 * sc, lift = (1.5 - i) * 12 * sc;
        x.beginPath(); x.moveTo(cx + s * 6 * sc, y0);
        x.bezierCurveTo(cx + s * 16 * sc, y0 - lift, cx + s * (out - 4 * sc), y0 + 6 * sc, cx + s * out, y0 + 14 * sc);
        x.stroke();
      }
    };
    draw(0, d.y || 0.84, d.size || 1.15);
    if (d.back !== false) { // emenda das costas (θ = ±π) exige desenhar nos dois lados, como o número da camisa
      const by = d.backY || 0.84, bs = d.backSize || 0.85;
      draw(Math.PI, by, bs); draw(-Math.PI, by, bs);
    }
  },
});
Object.assign(PARTS, {
  spiderEyes(o, rig) { // olhões brancos de máscara do Homem-Aranha; orelhas e focinho ficam visíveis
    hideTuft(rig); if (rig.brows) rig.brows.forEach((b) => (b.visible = false));
    const g = new THREE.Group(); const white = toon(o.color || '#f6f8fc'), rim = toon(o.rim || '#111114');
    for (const [i, e] of rig.eyes.entries()) {
      const s = i === 0 ? -1 : 1;
      const lens = new THREE.Group();
      const shape = M(new THREE.SphereGeometry(0.2, seg(24), seg(16)), white, lens, 0); shape.scale.set(1.2, 1.55, 0.28);
      const ring = M(new THREE.TorusGeometry(0.2, 0.022, seg(8), seg(28)), rim, lens, 0); ring.scale.set(1.2, 1.55, 0.45);
      lens.position.copy(e.position).addScaledVector(e.userData.n, 0.07);
      lens.lookAt(lens.position.clone().add(e.userData.n));
      lens.rotateZ(s * -0.22); lens.rotateX(-0.08);
      g.add(lens);
      (rig.blinkLens || (rig.blinkLens = [])).push(lens); // pisca junto (docao.js blinkTick)
    }
    return onHead(g);
  },
  webLimbs(o, rig) { // teia preta nas mangas e nas pernas
    const m = basic(o.color || '#111114');
    const ring = (parent, y, r) => { const t = M(new THREE.TorusGeometry(r, 0.008, seg(6), seg(20)), m, parent, 0); t.rotation.x = Math.PI / 2; t.position.y = y; };
    for (const piv of rig.arms) {
      for (const y of [-0.08, -0.2, -0.32]) ring(piv, y, 0.16);
      for (const a of [0.4, 1.9]) {
        const curve = new THREE.CatmullRomCurve3([new V3(Math.cos(a) * 0.155, -0.02, Math.sin(a) * 0.155), new V3(Math.cos(a + 0.4) * 0.155, -0.22, Math.sin(a + 0.4) * 0.155), new V3(Math.cos(a + 0.8) * 0.14, -0.42, Math.sin(a + 0.8) * 0.14)]);
        M(new THREE.TubeGeometry(curve, 10, 0.007, 5, false), m, piv, 0);
      }
    }
    for (const leg of rig.legs) {
      for (const y of [-0.04, -0.14, -0.24]) ring(leg, y, 0.155);
      for (const a of [0.3, 2.0]) {
        const curve = new THREE.CatmullRomCurve3([new V3(Math.cos(a) * 0.15, -0.02, Math.sin(a) * 0.15), new V3(Math.cos(a + 0.5) * 0.15, -0.16, Math.sin(a + 0.5) * 0.15), new V3(Math.cos(a + 1.0) * 0.15, -0.3, Math.sin(a + 1.0) * 0.15)]);
        M(new THREE.TubeGeometry(curve, 8, 0.007, 5, false), m, leg, 0);
      }
    }
    return null;
  },
  santaHat(o, rig) { // gorro de Noel: aba de pelinho, cone vermelho caído de lado e pompom
    hideTuft(rig); const g = new THREE.Group();
    const red = toonWarm(o.color || '#c41e3a', 0.12), fur = toonWarm(o.fur || '#f4f4f4', 0.2), pom = toon(o.pompom || '#f7f7f2');
    const brim = M(new THREE.TorusGeometry(0.36, 0.09, seg(12), seg(28)), fur, g, 0.01); brim.rotation.x = Math.PI / 2; brim.position.y = 0.02; brim.scale.set(1.08, 0.95, 1);
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI * 2 / 12; const b = M(new THREE.SphereGeometry(0.075, seg(10), seg(8)), fur, g, 0);
      b.position.set(Math.cos(a) * 0.36, 0.02 + ((i % 2) * 0.02), Math.sin(a) * 0.33);
    }
    const curve = new THREE.CatmullRomCurve3([new V3(0, 0.06, 0), new V3(0.04, 0.28, -0.02), new V3(0.22, 0.42, -0.08), new V3(0.42, 0.26, -0.05)]);
    M(taperTube(curve, 0.30, 0.055, 22, 16), red, g, 0.012);
    M(new THREE.SphereGeometry(0.095, seg(14), seg(10)), pom, g, 0.008).position.copy(curve.getPointAt(1));
    g.position.set(0, 1.90, -0.04); g.rotation.x = -0.1; return onHead(g);
  },
  santaBeard(o, rig) { // barba branca farta em volta do queixo, focinho continua à mostra
    const g = new THREE.Group(); const m = toonWarm(o.color || '#f4f4f4', 0.15);
    for (const s of [-1, 1]) { // bigode ao redor do focinho
      const p = headPoint(s * 0.38, 1.38, 0.05);
      const stache = M(new THREE.SphereGeometry(0.13, seg(14), seg(10)), m, g, 0.006);
      stache.position.copy(p).add(new V3(s * 0.03, -0.05, 0.07)); stache.scale.set(1.15, 0.7, 0.85);
    }
    for (let row = 0; row < 4; row++) {
      const y = 1.26 - row * 0.11, n = 5 - row;
      for (let i = 0; i < n; i++) {
        const th = n === 1 ? 0 : (i / (n - 1) - 0.5) * (0.95 - row * 0.08);
        const p = headPoint(th, y, 0.07);
        const fluff = M(new THREE.SphereGeometry(0.115 - row * 0.012, seg(12), seg(10)), m, g, 0.005);
        fluff.position.copy(p).add(new V3(0, -0.05 - row * 0.02, 0.03));
      }
    }
    return onHead(g);
  },
  furTrim(o, rig) { // pelinho branco na gola, na barra do terno e nos punhos
    const g = new THREE.Group(); const fur = toonWarm(o.color || '#f4f4f4', 0.2);
    const r = torsoR(1.08) + 0.04;
    const col = M(new THREE.TorusGeometry(r, 0.07, seg(10), seg(28)), fur, g, 0.008); col.rotation.x = Math.PI / 2; col.position.y = 1.1; col.scale.y = 0.88;
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI * 2 / 10; const b = M(new THREE.SphereGeometry(0.055, seg(10), seg(8)), fur, g, 0);
      b.position.set(Math.cos(a) * r, 1.1, Math.sin(a) * r * 0.88);
    }
    const r2 = torsoR(0.44) + 0.05;
    const hem = M(new THREE.TorusGeometry(r2, 0.06, seg(10), seg(28)), fur, g, 0.008); hem.rotation.x = Math.PI / 2; hem.position.y = 0.42; hem.scale.y = 0.88;
    for (const piv of rig.arms) {
      const c = M(new THREE.TorusGeometry(0.145, 0.05, seg(8), seg(16)), fur, piv, 0.006); c.rotation.x = Math.PI / 2; c.position.y = -0.44;
    }
    return g;
  },
  santaBelt(o, rig) { // cinto preto largo com fivela dourada retangular
    const g = new THREE.Group();
    const r = torsoR(0.58) * 1.02 + 0.02;
    const belt = M(new THREE.CylinderGeometry(r, r, 0.12, seg(40), 1, true), toon(o.color || '#15151a', { side: THREE.DoubleSide }), g, 0.008);
    belt.position.y = 0.56; belt.scale.z = 0.88;
    const buckle = M(new THREE.BoxGeometry(0.18, 0.15, 0.045), toon(o.buckle || '#d4a82a'), g, 0.006);
    buckle.position.set(0, 0.56, r * 0.88 + 0.025);
    const hole = M(new THREE.BoxGeometry(0.08, 0.07, 0.05), toon(o.color || '#15151a'), g, 0);
    hole.position.set(0, 0.56, r * 0.88 + 0.035);
    return g;
  },
  giftSack(o, rig) { // saco de presentes nas costas, amarrado no topo, com caixas espiando
    if (rig.tail) rig.tail.visible = false;
    const g = new THREE.Group();
    const sack = toonWarm(o.color || '#8a2a1a', 0.15), cord = toon(o.cord || '#d4a82a'), giftM = toon(o.gift || '#2b8fd8'), ribM = toon(o.ribbon || '#f2c94c');
    M(lathe([[0.01, -0.3], [0.22, -0.28], [0.31, -0.12], [0.29, 0.06], [0.22, 0.22], [0.11, 0.32], [0.08, 0.36]]), sack, g, 0.012);
    const neck = M(new THREE.CylinderGeometry(0.07, 0.11, 0.1, seg(12)), sack, g, 0.008); neck.position.y = 0.4;
    const tie = M(new THREE.TorusGeometry(0.085, 0.02, seg(6), seg(14)), cord, g, 0.004); tie.rotation.x = Math.PI / 2; tie.position.y = 0.44;
    const drop = M(new THREE.CapsuleGeometry(0.014, 0.1, 4, seg(8)), cord, g, 0); drop.position.set(0.09, 0.36, 0.03); drop.rotation.z = 0.45;
    const gift = M(new THREE.BoxGeometry(0.16, 0.14, 0.16), giftM, g, 0.005); gift.position.set(-0.06, 0.55, 0.04); gift.rotation.set(0.15, 0.35, 0.1);
    const rib = M(new THREE.BoxGeometry(0.17, 0.028, 0.17), ribM, g, 0); rib.position.copy(gift.position).add(new V3(0, 0.025, 0)); rib.rotation.copy(gift.rotation);
    const gift2 = M(new THREE.BoxGeometry(0.13, 0.12, 0.13), toon(o.gift2 || '#2a9a3a'), g, 0.005); gift2.position.set(0.08, 0.53, -0.03); gift2.rotation.set(-0.2, -0.4, 0.15);
    const rib2 = M(new THREE.BoxGeometry(0.14, 0.024, 0.14), toon('#d8261c'), g, 0); rib2.position.copy(gift2.position).add(new V3(0, 0.02, 0)); rib2.rotation.copy(gift2.rotation);
    g.position.set(0, 0.7, -0.58); g.rotation.x = -0.2; return g;
  },
});

// ---------- Docão Thalao: capuz de orca inflado (nadadeira, focinho, boca vermelha), luvas e pernas bicolores ----------
Object.assign(PARTS, {
  orcaHead(o, rig) { // capuz lustroso de orca: abertura pro rosto do Docão, faixa branca, focinho redondo, boca vermelha e nadadeira nas costas
    hideTuft(rig); if (rig.ears) rig.ears.forEach((e) => (e.visible = false));
    const g = new THREE.Group();
    const ink = toonWarm(o.color || '#141418', 0.22, { side: THREE.DoubleSide });
    const snow = toonWarm(o.white || '#f6f6f4', 0.18, { side: THREE.DoubleSide });
    const lip = toon(o.mouth || '#c81e28');
    const shell = M(new THREE.SphereGeometry(0.7, seg(48), seg(32), 0, TAU, 1.02, Math.PI - 1.02), ink, g, 0.012);
    shell.rotation.x = Math.PI / 2 - 0.36; shell.scale.set(1.12, 1.08, 1.1);
    // manchas brancas nas laterais do capuz (não no meio do rosto)
    for (const s of [-1, 1]) {
      const patch = M(new THREE.SphereGeometry(0.2, seg(18), seg(12)), snow, g, 0);
      patch.position.set(s * 0.58, 0.08, 0.18); patch.scale.set(0.55, 0.85, 0.35); patch.rotation.y = s * -0.55;
    }
    // garganta branca, colada no capuz
    const throat = M(new THREE.SphereGeometry(0.28, seg(22), seg(14)), snow, g, 0);
    throat.position.set(0, -0.34, 0.42); throat.scale.set(0.85, 0.45, 0.55);
    if (rig.snout) rig.snout.material = ink;
    const head = new THREE.Group(); head.position.set(0, -1.52, 0.02); g.add(head);
    const sp = headPoint(0, 1.47);
    // focinho preto envolvendo o do Docão; queixo branco cobre a boca pintada na cara
    const muzzle = M(new THREE.SphereGeometry(0.26, seg(24), seg(18)), ink, head, 0.01);
    muzzle.position.set(0, 1.41, sp.z + 0.10); muzzle.scale.set(1.5, 1.15, 1.35);
    const chin = M(new THREE.SphereGeometry(0.22, seg(20), seg(14)), snow, head, 0);
    chin.position.set(0, 1.22, sp.z + 0.14); chin.scale.set(1.25, 0.9, 0.9);
    // fenda vermelha na frente do focinho, na junta com o queixo branco
    const zLip = sp.z + 0.43;
    const smile = new THREE.QuadraticBezierCurve3(new V3(-0.2, 1.325, zLip - 0.05), new V3(0, 1.285, zLip + 0.02), new V3(0.2, 1.325, zLip - 0.05));
    M(new THREE.TubeGeometry(smile, seg(18), 0.024, seg(8), false), lip, head, 0.003);
    const inner = new THREE.QuadraticBezierCurve3(new V3(-0.15, 1.32, zLip - 0.04), new V3(0, 1.295, zLip + 0.015), new V3(0.15, 1.32, zLip - 0.04));
    M(new THREE.TubeGeometry(inner, 16, 0.01, 6, false), basic('#2a0808'), head, 0);
    // nadadeira no alto das costas do capuz, quase vertical pra silhueta caber atrás
    const fin = new THREE.Group(); fin.position.set(0, 0.62, -0.36); fin.rotation.set(-0.22, 0, 0); g.add(fin);
    const shape = new THREE.Shape();
    shape.moveTo(0, 0); shape.lineTo(0.11, 0); shape.quadraticCurveTo(0.26, 0.2, 0.05, 0.58); shape.lineTo(0, 0.48); shape.closePath();
    const blade = M(new THREE.ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.016, bevelSize: 0.016, bevelSegments: (polyOn() ? 5 : 2) }), ink, fin, 0.01);
    blade.rotation.y = Math.PI / 2; blade.position.z = -0.07;
    const base = M(new THREE.SphereGeometry(0.14, seg(14), seg(10)), ink, fin, 0); base.position.set(0, 0.04, 0.02); base.scale.set(0.7, 0.45, 1.1);
    g.position.set(0, 1.52, -0.02); return onHead(g);
  },
  orcaGloves(o, rig) { // luvas pretas grandes e arredondadas, cara de vinil inflado
    const ink = toonWarm(o.color || '#141418', 0.22);
    for (const i of [0, 1]) {
      const { fist, thumb } = rig.fists[i];
      fist.material = ink; thumb.material = ink;
      fist.scale.multiplyScalar(1.32); thumb.scale.multiplyScalar(1.22);
      const puff = M(new THREE.SphereGeometry(0.17, seg(18), seg(14)), ink, fist, 0.01);
      puff.position.set(0, 0.02, 0.03); puff.scale.set(1.2, 1.0, 1.25);
      const cuff = M(new THREE.TorusGeometry(0.15, 0.05, seg(8), seg(18)), ink, rig.arms[i], 0.008);
      cuff.rotation.x = Math.PI / 2; cuff.position.y = -0.45;
    }
    return null;
  },
  orcaLegs(o, rig) { // pernas curtas e grossas: brancas por dentro, pretas por fora
    const dark = toonWarm(o.dark || '#141418', 0.18);
    const light = toonWarm(o.light || '#f6f6f4', 0.16);
    for (let i = 0; i < rig.legs.length; i++) {
      const leg = rig.legs[i];
      M(new THREE.CapsuleGeometry(0.185, 0.2, 4, seg(14)), light, leg, 0.008).position.y = -0.16;
      // capinha preta deslocada pra fora (legs[0] em −x)
      const pad = M(new THREE.CapsuleGeometry(0.16, 0.2, 4, seg(14)), dark, leg, 0.01);
      pad.position.set(i === 0 ? -0.09 : 0.09, -0.16, 0); pad.scale.set(0.85, 1.05, 1.05);
    }
    return null;
  },
});

// ---------- Passe de Batalha · Temporada 1: Ano do Porco 🏮 ----------
// Peças novas das skins chinesas. Mesmo estilo das outras: toon + contorno, nada de textura pesada.
function paperLantern(o, scale = 1) { // lanterna de papel vermelha com tampas douradas e franja
  const g = new THREE.Group(); const red = toonWarm(o.color || '#d8261c', 0.25), gold = toon(o.gold || '#f2c14e');
  const body = M(new THREE.SphereGeometry(0.16 * scale, seg(20), seg(14)), red, g, 0.008); body.scale.set(1, 0.82, 1);
  for (let i = 0; i < 6; i++) { const rib = M(new THREE.TorusGeometry(0.16 * scale, 0.006 * scale, 4, seg(24), Math.PI), toon('#8a1410'), g, 0); rib.rotation.set(0, i * Math.PI / 6, Math.PI / 2); rib.scale.set(0.82, 1, 1); }
  for (const s of [-1, 1]) { const cap = M(new THREE.CylinderGeometry(0.07 * scale, 0.08 * scale, 0.035 * scale, seg(14)), gold, g, 0.005); cap.position.y = s * 0.135 * scale; }
  const glow = new THREE.Mesh(new THREE.SphereGeometry(0.1 * scale, seg(12), seg(8)), new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0.35 })); g.add(glow);
  for (let i = 0; i < 5; i++) { const f = M(new THREE.CylinderGeometry(0.006 * scale, 0.004 * scale, 0.12 * scale, 4), gold, g, 0); f.position.set((i - 2) * 0.018 * scale, -0.21 * scale, 0); }
  const knot = M(new THREE.SphereGeometry(0.018 * scale, seg(8), seg(6)), gold, g, 0); knot.position.y = -0.16 * scale;
  return g;
}
Object.assign(PARTS, {
  conicalHat(o, rig) { // chapéu cônico de palha (dǒulì), com fita vermelha amarrada no queixo
    hideTuft(rig); const g = new THREE.Group(); const straw = toonWarm(o.color || '#e2c97a', 0.2, { side: THREE.DoubleSide }), band = toon(o.band || '#c8102e');
    M(new THREE.ConeGeometry(0.78, 0.36, seg(44), 1, true), straw, g, 0.012).position.y = 0.16;
    for (let i = 1; i <= 4; i++) { const r = 0.78 * i / 5; const ring = M(new THREE.TorusGeometry(r, 0.006, 4, seg(40)), toon('#b89a52'), g, 0); ring.rotation.x = Math.PI / 2; ring.position.y = 0.34 - 0.36 * i / 5; }
    M(new THREE.SphereGeometry(0.04, seg(10), seg(8)), toon('#b89a52'), g, 0).position.y = 0.34;
    const rib = M(new THREE.CylinderGeometry(0.3, 0.32, 0.05, seg(32), 1, true), band, g, 0); rib.position.y = 0.0;
    for (const s of [-1, 1]) { const tie = M(new THREE.CylinderGeometry(0.008, 0.008, 0.5, 5), band, g, 0); tie.position.set(s * 0.34, -0.24, 0.08); tie.rotation.z = s * 0.12; }
    g.position.set(0, 1.86, -0.02); g.rotation.x = -0.08; return onHead(g);
  },
  beltLantern(o, rig) { // lanterninha pendurada no quadril
    const g = new THREE.Group(); const l = paperLantern(o, 0.75); l.position.y = -0.16; g.add(l);
    M(new THREE.CylinderGeometry(0.006, 0.006, 0.12, 4), toon(o.gold || '#f2c14e'), g, 0).position.y = -0.02;
    g.position.set(0.42, 0.62, 0.18); g.rotation.set(0.1, 0, 0.12); return g;
  },
  lanternPole(o, rig) { // vara de bambu apoiada no ombro, subindo pro lado, com a lanterna pendurada na ponta
    const g = new THREE.Group(); const pole = toon(o.pole || '#6b4423');
    const a = new V3(0.3, 1.02, -0.12), b = new V3(0.95, 1.78, -0.3), mid = a.clone().lerp(b, 0.5), len = a.distanceTo(b);
    const p = M(new THREE.CylinderGeometry(0.02, 0.024, len, seg(8)), pole, g, 0.006); p.position.copy(mid); p.quaternion.setFromUnitVectors(new V3(0, 1, 0), b.clone().sub(a).normalize());
    const cord = M(new THREE.CylinderGeometry(0.005, 0.005, 0.16, 4), toon(o.gold || '#f2c14e'), g, 0); cord.position.copy(b).add(new V3(0, -0.08, 0));
    const l = paperLantern(o, 1); l.position.copy(b).add(new V3(0, -0.32, 0)); g.add(l);
    return g;
  },
  pandaHead(o, rig) { // capuz de panda: rosto do Docão à mostra, orelhas redondas pretas e manchas nos olhos do capuz
    hideTuft(rig); if (rig.ears) rig.ears.forEach((e) => (e.visible = false));
    const g = new THREE.Group(); const fur = toonWarm(o.color || '#f6f6f2', 0.2, { side: THREE.DoubleSide }), dark = toonWarm(o.dark || '#17171b', 0.1, { side: THREE.DoubleSide });
    const shell = M(new THREE.SphereGeometry(0.665, seg(44), seg(30), 0, TAU, 1.05, Math.PI - 1.05), fur, g, 0.012);
    shell.rotation.x = Math.PI / 2 - 0.38; shell.scale.set(1.04, 1, 0.97);
    for (const s of [-1, 1]) {
      const ear = M(new THREE.SphereGeometry(0.17, seg(18), seg(12)), dark, g, 0.01); ear.position.set(s * 0.44, 0.48, -0.06); ear.scale.set(1, 1, 0.55);
      const patch = M(new THREE.SphereGeometry(0.13, seg(16), seg(10)), dark, g, 0.006); patch.position.set(s * 0.5, 0.12, 0.34); patch.scale.set(0.55, 0.9, 0.45); patch.rotation.z = s * 0.5;
      const cheek = M(new THREE.SphereGeometry(0.16, seg(16), seg(12)), fur, g, 0.008); cheek.position.set(s * 0.44, -0.22, 0.3); cheek.scale.set(0.8, 1, 0.75);
    }
    g.position.set(0, 1.52, -0.02); return onHead(g);
  },
  bambooBack(o, rig) { // dois bambus cruzados nas costas, com folhinhas
    if (rig.tail) rig.tail.visible = false;
    const g = new THREE.Group(); const m = toonWarm(o.color || '#5aa83a', 0.2), d = toon(o.dark || '#2f6b22');
    for (const [rz, x] of [[0.35, -0.05], [-0.4, 0.06]]) {
      const stalk = new THREE.Group(); stalk.rotation.z = rz; stalk.position.x = x; g.add(stalk);
      M(new THREE.CylinderGeometry(0.045, 0.05, 1.25, seg(10)), m, stalk, 0.008);
      for (let k = -2; k <= 2; k++) { const n = M(new THREE.TorusGeometry(0.048, 0.012, seg(6), seg(14)), d, stalk, 0); n.rotation.x = Math.PI / 2; n.position.y = k * 0.25; }
      for (const s of [-1, 1]) { const leaf = M(new THREE.SphereGeometry(0.1, seg(10), seg(6)), toon('#7cc85a'), stalk, 0.004); leaf.scale.set(0.25, 1, 0.06); leaf.position.set(s * 0.08, 0.66, 0); leaf.rotation.z = -s * 0.8; }
    }
    g.position.set(0, 0.85, -0.5); g.rotation.x = -0.18; return g;
  },
  bald(o, rig) { hideTuft(rig); }, // monge: sem topete
  monkBeads(o, rig) { // colar de contas grandes de madeira, com conta vermelha no meio
    const g = new THREE.Group(); const wood = toonWarm(o.color || '#5a3018', 0.15), big = toon(o.big || '#c8102e');
    const r = torsoR(1.02) + 0.05, n = 20;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU; const y = 1.08 - 0.34 * Math.max(0, Math.cos(a)) ** 2;
      const b = M(new THREE.SphereGeometry(i === 0 ? 0.055 : 0.04, seg(10), seg(8)), i === 0 ? big : wood, g, 0.004);
      const rr = torsoR(y) + 0.045; b.position.set(Math.sin(a) * rr * (y < 1 ? 1 : r / rr), y, Math.cos(a) * rr * 0.9);
    }
    const tassel = M(new THREE.ConeGeometry(0.035, 0.12, seg(8)), big, g, 0.004); tassel.position.set(0, 0.67, torsoR(0.74) * 0.9 + 0.07);
    return g;
  },
  topknot(o, rig) { // cabelo preso em coque no alto da cabeça (guerreiro de terracota)
    hideTuft(rig); const g = new THREE.Group(); const hair = toonWarm(o.color || '#3a2414', 0.1);
    const cap = M(new THREE.SphereGeometry(0.37, seg(32), seg(16), 0, TAU, 0, Math.PI / 2.1), hair, g, 0.01); cap.scale.set(1.02, 0.55, 0.98);
    const bun = M(new THREE.SphereGeometry(0.13, seg(16), seg(12)), hair, g, 0.008); bun.position.set(0.06, 0.24, -0.04);
    const tie = M(new THREE.TorusGeometry(0.09, 0.025, seg(8), seg(16)), toon(o.tie || '#a65e3c'), g, 0.004); tie.rotation.x = Math.PI / 2; tie.position.set(0.06, 0.16, -0.04);
    g.position.set(0, 1.83, -0.04); g.rotation.x = -0.12; return onHead(g);
  },
  lionHead(o, rig) { // cabeçona de leão chinês: juba dourada fofa, olhos grandes, chifrinho e boca aberta sobre o rosto do Docão
    hideTuft(rig); if (rig.ears) rig.ears.forEach((e) => (e.visible = false));
    const g = new THREE.Group(); const red = toonWarm(o.color || '#d8261c', 0.22, { side: THREE.DoubleSide }), mane = toonWarm(o.mane || '#f2c14e', 0.25), trim = toon(o.trim || '#2a8a5a');
    const shell = M(new THREE.SphereGeometry(0.69, seg(44), seg(30), 0, TAU, 1.0, Math.PI - 1.0), red, g, 0.012);
    shell.rotation.x = Math.PI / 2 - 0.36; shell.scale.set(1.08, 1.04, 1);
    // juba: bolinhas em volta da abertura do rosto e na nuca
    for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; const b = M(new THREE.SphereGeometry(0.12 + (i % 2) * 0.03, seg(12), seg(10)), mane, g, 0.006); b.position.set(Math.cos(a) * 0.62, Math.sin(a) * 0.6 - 0.02, 0.32 - Math.abs(Math.sin(a)) * 0.06); }
    for (let i = 0; i < 7; i++) { const b = M(new THREE.SphereGeometry(0.16, seg(12), seg(10)), mane, g, 0.006); b.position.set((i - 3) * 0.17, -0.18 - Math.abs(i - 3) * 0.04, -0.52); }
    // testa com espelhinho, olhões e sobrancelhas fofas
    const mirror = M(new THREE.CylinderGeometry(0.09, 0.09, 0.03, seg(18)), basic('#e8f4ff'), g, 0.006); mirror.rotation.x = Math.PI / 2 - 0.5; mirror.position.set(0, 0.6, 0.42);
    const horn = M(new THREE.ConeGeometry(0.06, 0.2, seg(10)), toon(o.horn || '#f6f0e0'), g, 0.006); horn.position.set(0, 0.8, 0.22); horn.rotation.x = -0.4;
    for (const s of [-1, 1]) {
      const eye = M(new THREE.SphereGeometry(0.13, seg(16), seg(12)), basic('#fbfbf6'), g, 0.008); eye.position.set(s * 0.25, 0.5, 0.5); eye.scale.set(1, 0.9, 0.6);
      const pupil = M(new THREE.SphereGeometry(0.065, seg(12), seg(10)), basic('#15151a'), g, 0); pupil.position.set(s * 0.25, 0.49, 0.58); pupil.scale.set(1, 1, 0.5);
      const brow = M(new THREE.SphereGeometry(0.12, seg(12), seg(8)), mane, g, 0.005); brow.position.set(s * 0.27, 0.66, 0.46); brow.scale.set(1.3, 0.45, 0.6);
      const ear = M(new THREE.ConeGeometry(0.1, 0.22, seg(12)), red, g, 0.008); ear.position.set(s * 0.52, 0.56, 0.0); ear.rotation.z = -s * 0.7;
      const band = M(new THREE.TorusGeometry(0.1, 0.018, seg(6), seg(14)), trim, g, 0); band.position.copy(ear.position); band.rotation.set(Math.PI / 2, 0, -s * 0.7);
    }
    // lábio de cima (a boca do leão abre por cima do rosto do Docão)
    const lip = M(new THREE.TorusGeometry(0.5, 0.06, seg(10), seg(28), Math.PI), red, g, 0.008); lip.position.set(0, -0.12, 0.42); lip.rotation.set(0.25, 0, Math.PI);
    for (let i = 0; i < 6; i++) { const tooth = M(new THREE.ConeGeometry(0.03, 0.07, seg(6)), basic('#fbfbf6'), g, 0); const a = Math.PI * (0.18 + i * 0.128); tooth.position.set(Math.cos(a) * 0.48, -0.12 - Math.sin(a) * 0.48 + 0.06, 0.46); tooth.rotation.z = Math.PI; }
    g.position.set(0, 1.52, -0.02); return onHead(g);
  },
  emperorHat(o, rig) { // coroa de imperador (miǎnguān): touca preta, tábua no alto e fios de contas na frente e atrás
    hideTuft(rig); const g = new THREE.Group(); const blk = toon(o.color || '#15151a'), gold = toon(o.gold || '#f2c14e'), bead = toon(o.beads || '#c8102e');
    const cap = M(new THREE.CylinderGeometry(0.24, 0.3, 0.26, seg(28)), blk, g, 0.01); cap.position.y = 0.1;
    M(new THREE.TorusGeometry(0.3, 0.02, seg(6), seg(28)), gold, g, 0).rotation.x = Math.PI / 2;
    const board = M(new THREE.BoxGeometry(0.62, 0.04, 0.9), toon(o.board || '#15151a'), g, 0.008); board.position.set(0, 0.27, 0.02); board.rotation.x = 0.06;
    const edge = M(new THREE.BoxGeometry(0.64, 0.015, 0.92), gold, g, 0); edge.position.set(0, 0.25, 0.02); edge.rotation.x = 0.06;
    const pin = M(new THREE.CylinderGeometry(0.018, 0.018, 0.8, seg(6)), gold, g, 0); pin.rotation.z = Math.PI / 2; pin.position.y = 0.12;
    for (const z of [0.46, -0.42]) for (let i = 0; i < 6; i++) {
      const x = -0.25 + i * 0.1;
      for (let k = 0; k < 4; k++) { const b = M(new THREE.SphereGeometry(0.018, seg(8), seg(6)), k % 2 ? gold : bead, g, 0); b.position.set(x, 0.22 - k * 0.055 + (z > 0 ? 0.03 : 0), z); }
    }
    g.position.set(0, 1.9, -0.03); g.rotation.x = -0.12; return onHead(g);
  },
});
Object.assign(SHIRT_DETAILS, {
  lamellar(x, d, PT, W, H) { // armadura de plaquinhas (guerreiro de terracota): fileiras de placas com rebite
    const c = d.color || '#c47a52', e = d.edge || '#5e311c', rv = d.rivet || '#e0a07a';
    const y0 = PT(0, 1.05)[1], y1 = PT(0, 0.5)[1], rows = 7, cols = 22, ph = (y1 - y0) / rows, pw = W / cols;
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
      const px = k * pw + (r % 2 ? pw / 2 : 0), py = y0 + r * ph;
      x.fillStyle = c; x.strokeStyle = e; x.lineWidth = 3; x.beginPath(); x.roundRect(px + 2, py + 2, pw - 4, ph - 2, 5); x.fill(); x.stroke();
      x.fillStyle = rv; x.beginPath(); x.arc(px + pw / 2, py + 7, 3, 0, TAU); x.fill();
    }
    x.fillStyle = e; x.fillRect(0, y1, W, 10);
  },
  dragon(x, d, PT, W) { // dragão bordado enrolado no peito, com nuvenzinhas
    const c = d.color || '#c8102e', belly = d.belly || '#ffe08a';
    x.save(); x.lineCap = 'round'; x.lineJoin = 'round';
    const pts = []; for (let i = 0; i <= 48; i++) { const u = i / 48; pts.push(PT(0.8 * Math.sin(u * Math.PI * 2.5 + 0.3), 0.5 + 0.42 * u)); }
    const path = () => { x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); };
    x.strokeStyle = '#7a0a14'; x.lineWidth = 84; path(); x.stroke();
    x.strokeStyle = c; x.lineWidth = 72; path(); x.stroke();
    x.strokeStyle = belly; x.lineWidth = 20; path(); x.stroke();
    x.strokeStyle = '#7a0a14'; x.lineWidth = 3; for (let i = 1; i < pts.length - 1; i++) { const [px, py] = pts[i]; x.beginPath(); x.arc(px, py, 24, 0.2, Math.PI - 0.2); x.stroke(); }
    for (let i = 2; i < pts.length - 2; i += 3) { const [px, py] = pts[i]; x.fillStyle = belly; x.beginPath(); x.moveTo(px - 6, py - 34); x.lineTo(px + 6, py - 56); x.lineTo(px + 16, py - 32); x.fill(); }
    const [hx0, hy0] = pts[pts.length - 1];
    x.translate(hx0, hy0); x.scale(1.6, 1.6); x.translate(-hx0, -hy0); const hx = hx0, hy = hy0;
    x.fillStyle = c; x.strokeStyle = '#7a0a14'; x.lineWidth = 5; x.beginPath(); x.ellipse(hx + 18, hy - 6, 40, 28, -0.2, 0, TAU); x.fill(); x.stroke();
    x.fillStyle = belly; x.beginPath(); x.moveTo(hx + 30, hy - 28); x.lineTo(hx + 18, hy - 64); x.lineTo(hx + 44, hy - 34); x.fill();
    x.fillStyle = '#fbfbf6'; x.beginPath(); x.arc(hx + 28, hy - 12, 9, 0, TAU); x.fill(); x.fillStyle = d.eye || '#15151a'; x.beginPath(); x.arc(hx + 30, hy - 12, 4.5, 0, TAU); x.fill();
    x.strokeStyle = belly; x.lineWidth = 4; x.beginPath(); x.moveTo(hx + 50, hy); x.quadraticCurveTo(hx + 90, hy + 10, hx + 100, hy - 20); x.stroke();
    x.beginPath(); x.moveTo(hx + 50, hy + 8); x.quadraticCurveTo(hx + 80, hy + 34, hx + 104, hy + 20); x.stroke();
    // pérola flamejante na frente da boca
    x.fillStyle = '#f7f3ea'; x.beginPath(); x.arc(hx + 76, hy - 46, 14, 0, TAU); x.fill(); x.strokeStyle = c; x.lineWidth = 4; x.stroke();
    x.restore();
  },
});

// ============================================================
//  PASSE MARVEL · níveis 31–45 (c31–c45): o Docão vestido de herói e vilão.
//  Tudo desenhado na mão, no mesmo esquema das outras fantasias: textura da camiseta (SHIRT_DETAILS), pintura do rosto (FACE_MASKS) e peças 3D (PARTS).
//  Cor da pele pode mudar via `skinTone` (corpo todo) + FACE_MASKS.skin (rosto). Formato de porquinho, focinho e olhos continuam.
// ============================================================
Object.assign(FACE_MASKS, {
  hulk: { skin: '#5aa82e', color: '#5aa82e', cutY: 0.9, draw(x, { P, pxH, pxV }) { // testa pesada e veias
    x.strokeStyle = '#2f6a1a'; x.lineWidth = 9; x.lineCap = 'round';
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(...P(s * 0.12, 1.86)); x.lineTo(...P(s * 0.5, 1.93)); x.stroke(); }
    x.lineWidth = 5; for (const k of [0, 1, 2]) { x.beginPath(); x.moveTo(...P(-0.3 + k * 0.3, 2.0)); x.lineTo(...P(-0.3 + k * 0.3, 1.94)); x.stroke(); }
  } },
  ironman: { color: '#b3141c', draw(x, { P }) { // capacete vermelho com máscara dourada
    x.fillStyle = '#f2c14e'; x.strokeStyle = '#6a4a00'; x.lineWidth = 6; x.lineJoin = 'round';
    x.beginPath(); x.moveTo(...P(-0.78, 1.96)); x.lineTo(...P(0.78, 1.96)); x.lineTo(...P(0.6, 1.56)); x.lineTo(...P(0.2, 1.4)); x.lineTo(...P(-0.2, 1.4)); x.lineTo(...P(-0.6, 1.56)); x.closePath(); x.fill(); x.stroke();
    x.strokeStyle = '#7a1018'; x.lineWidth = 5; x.beginPath(); x.moveTo(...P(0, 1.96)); x.lineTo(...P(0, 1.62)); x.stroke();
  } },
  cap: { color: '#1d3f9a', draw(x, { P }) { // capuz azul com o A branco na testa
    x.fillStyle = '#f4f4f4'; x.strokeStyle = '#f4f4f4'; x.lineWidth = 9; x.lineJoin = 'round'; x.lineCap = 'round';
    const a = P(0, 1.99), b = [a[0] - 34, a[1] + 78], c = [a[0] + 34, a[1] + 78];
    x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(...b); x.moveTo(a[0], a[1]); x.lineTo(...c); x.moveTo(a[0] - 18, a[1] + 50); x.lineTo(a[0] + 18, a[1] + 50); x.stroke();
    x.strokeStyle = '#f4f4f4'; x.lineWidth = 6; x.beginPath(); x.moveTo(...P(-Math.PI, 1.55)); x.lineTo(...P(Math.PI, 1.55)); x.stroke();
  } },
  mystique: { skin: '#2b66d4', color: '#2b66d4', cutY: 0.9, draw(x, { P }) { // pele azul com escamas mais claras
    x.fillStyle = '#4b86ee'; let s = 5; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 160; i++) { const [px, py] = P((r() * 2 - 1) * Math.PI, 1.0 + r() * 1.04); x.beginPath(); x.arc(px, py, 4 + r() * 4, 0, TAU); x.fill(); }
  } },
  thanos: { skin: '#8a58b8', color: '#8a58b8', cutY: 0.9, draw(x, { P }) { // pele roxa, testa e queixo marcados
    x.strokeStyle = '#4a2a78'; x.lineWidth = 6; x.lineCap = 'round';
    for (const y of [1.9, 1.96]) { x.beginPath(); x.moveTo(...P(-0.5, y)); x.quadraticCurveTo(...P(0, y - 0.07), ...P(0.5, y)); x.stroke(); }
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(...P(s * 0.2, 1.12)); x.lineTo(...P(s * 0.28, 0.98)); x.stroke(); }
    x.beginPath(); x.moveTo(...P(0, 1.0)); x.lineTo(...P(0, 0.92)); x.stroke();
  } },
  doom: { color: '#8a9099', draw(x, { P, pxH }) { // máscara de metal com rebites
    x.strokeStyle = '#4a4f57'; x.lineWidth = 5; x.beginPath(); x.moveTo(...P(0, 2.04)); x.lineTo(...P(0, 1.45)); x.stroke();
    x.fillStyle = '#c9ced6'; for (const s of [-1, 1]) for (const y of [1.62, 1.78, 1.94]) { const [px, py] = P(s * 0.72, y); x.beginPath(); x.arc(px, py, 6, 0, TAU); x.fill(); }
    x.strokeStyle = '#4a4f57'; x.lineWidth = 6; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(...P(s * 0.7, 1.52)); x.lineTo(...P(s * 0.28, 1.46)); x.stroke(); }
  } },
  deadpool: { color: '#c1121f', draw(x, { P }) { // máscara vermelha e manchas pretas em volta dos olhos
    x.fillStyle = '#111114';
    for (const s of [-1, 1]) { x.save(); const [cx, cy] = P(s * 0.34, 1.7); x.translate(cx, cy); x.rotate(s * 0.45); x.beginPath(); x.ellipse(0, 0, 96, 120, 0, 0, TAU); x.fill(); x.restore(); }
    x.strokeStyle = '#7a0a14'; x.lineWidth = 4; for (let i = 0; i < 12; i++) { const th = -Math.PI + i * TAU / 12; x.beginPath(); x.moveTo(...P(th, 2.04)); x.lineTo(...P(th, 1.9)); x.stroke(); }
  } },
  venom: { color: '#0b0b0f', draw(x, { P }) { // máscara preta lustrosa com veias
    x.strokeStyle = '#25252e'; x.lineWidth = 7; x.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const th = -Math.PI + (i + 0.5) * TAU / 9; x.beginPath(); x.moveTo(...P(th, 2.03)); x.bezierCurveTo(...P(th + 0.2, 1.85), ...P(th - 0.2, 1.7), ...P(th, 1.5)); x.stroke(); }
  }, over(x, { P }) { // sorriso de dentes afiados em volta da boca
    x.fillStyle = '#f4f4f4'; x.strokeStyle = '#111114'; x.lineWidth = 3; x.lineJoin = 'round';
    const mouth = (t) => { const u = 1 - t, L = P(-0.5, 1.37), R = P(0.5, 1.37), C = P(0, 1.2); return [u * u * L[0] + 2 * u * t * C[0] + t * t * R[0], u * u * L[1] + 2 * u * t * C[1] + t * t * R[1]]; };
    for (let i = 0; i < 12; i++) { const t0 = i / 12, t1 = (i + 1) / 12, a = mouth(t0), b = mouth(t1); x.beginPath(); x.moveTo(a[0], a[1] - 4); x.lineTo((a[0] + b[0]) / 2, a[1] + 34 + (i % 2) * 12); x.lineTo(b[0], b[1] - 4); x.closePath(); x.fill(); x.stroke(); }
  } },
  wolverine: { color: '#1b3f9a', draw(x, { P }) { // máscara azul com a faixa amarela da testa
    x.fillStyle = '#f2c230'; x.beginPath(); x.moveTo(...P(-0.45, 2.04)); x.lineTo(...P(0.45, 2.04)); x.lineTo(...P(0.18, 1.84)); x.lineTo(...P(-0.18, 1.84)); x.closePath(); x.fill();
  } },
  cyclops: { color: '#1f4fc4', draw(x, { P }) { x.fillStyle = '#f2c230'; x.fillRect(...P(-Math.PI, 1.96), 1024, 14); } },
  scarlet: { color: '#7a0a14', cutY: 1.5, draw(x, { P }) { // cabeça coberta pela peruca escura (peça 3D), só um sombreado
    x.fillStyle = '#5a0710'; x.fillRect(0, 0, 1024, P(0, 1.95)[1]);
  } },
});
Object.assign(SHIRT_DETAILS, {
  muscles(x, d, PT) { // peitoral e abdômen estufados do Hulk
    const dk = d.color || '#2f6a1a', lt = d.light || '#7cc84a';
    x.lineCap = 'round'; x.lineWidth = 7; x.strokeStyle = dk;
    for (const s of [-1, 1]) {
      const [cx, cy] = PT(s * 0.3, 0.92); x.fillStyle = lt + '88'; x.beginPath(); x.ellipse(cx, cy - 6, 86, 46, 0, 0, TAU); x.fill();
      x.beginPath(); x.ellipse(cx, cy + 10, 86, 46, 0, 0.1, Math.PI - 0.1); x.stroke();
      for (const y of [0.74, 0.62, 0.5]) { const [ax, ay] = PT(s * 0.14, y); x.fillStyle = lt + '66'; x.beginPath(); x.ellipse(ax, ay, 40, 24, 0, 0, TAU); x.fill(); x.stroke(); }
    }
    x.beginPath(); x.moveTo(...PT(0, 1.0)); x.lineTo(...PT(0, 0.44)); x.stroke();
  },
  arcReactor(x, d, PT) { // reator no peito + detalhes dourados
    const gold = d.gold || '#f2c14e', cy = d.color || '#a8f4ff';
    x.fillStyle = gold; x.fillRect(0, PT(0, 0.5)[1], 1024, PT(0, 0.44)[1] - PT(0, 0.5)[1] + 10);
    for (const th of [0, Math.PI, -Math.PI]) {
      const [cx, cyy] = PT(th, 0.9); x.fillStyle = '#6a4a00'; x.beginPath(); x.arc(cx, cyy, 44, 0, TAU); x.fill();
      x.fillStyle = gold; x.beginPath(); x.arc(cx, cyy, 38, 0, TAU); x.fill();
      x.fillStyle = cy; x.beginPath(); x.arc(cx, cyy, 28, 0, TAU); x.fill();
      x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(cx, cyy - 22); x.lineTo(cx + 20, cyy + 14); x.lineTo(cx - 20, cyy + 14); x.closePath(); x.fill();
      x.fillStyle = cy; x.beginPath(); x.moveTo(cx, cyy - 10); x.lineTo(cx + 9, cyy + 8); x.lineTo(cx - 9, cyy + 8); x.closePath(); x.fill();
    }
    x.strokeStyle = gold; x.lineWidth = 12; x.lineCap = 'round';
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(...PT(s * 0.5, 1.08)); x.lineTo(...PT(s * 0.2, 0.62)); x.stroke(); }
  },
  capStripes(x, d, PT, W) { // faixas vermelhas e brancas na barriga + estrela branca no peito
    const y0 = PT(0, 0.66)[1], y1 = PT(0, 0.44)[1], n = 6, h = (y1 - y0 + 12) / n;
    for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? '#f4f4f4' : '#c8102e'; x.fillRect(0, y0 + i * h, W, h + 1); }
    const star = (cx, cy, R) => { x.fillStyle = '#f4f4f4'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.42 : R; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); x.fill(); };
    for (const th of [0, Math.PI, -Math.PI]) { const [cx, cy] = PT(th, 0.93); star(cx, cy, 52); }
    x.fillStyle = '#6b4a2a'; x.fillRect(0, y0 - 8, W, 8);
  },
  crossStraps(x, d, PT) { // tiras em V no peito e nas costas (Ciclope, Loki, Deadpool)
    x.strokeStyle = d.color || '#f2c230'; x.lineWidth = d.width || 22; x.lineCap = 'butt';
    for (const th of [0, Math.PI, -Math.PI]) for (const s of [-1, 1]) { x.beginPath(); x.moveTo(...PT(th + s * 0.62, 1.1)); x.lineTo(...PT(th, 0.62)); x.stroke(); }
  },
  fourBadge(x, d, PT) { // círculo branco com o 4 do Quarteto Fantástico
    for (const th of [0, Math.PI, -Math.PI]) {
      const [cx, cy] = PT(th, 0.9); x.fillStyle = '#f4f4f4'; x.beginPath(); x.arc(cx, cy, 58, 0, TAU); x.fill();
      x.strokeStyle = '#111114'; x.lineWidth = 6; x.stroke();
      x.fillStyle = '#111114'; x.font = '900 86px Impact, "Arial Black", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('4', cx, cy + 6);
    }
  },
  mystiqueDress(x, d, PT, W) { // vestido branco curto com cinto de caveira
    const y0 = PT(0, 0.74)[1], y1 = PT(0, 0.42)[1];
    x.fillStyle = '#f4f4f4'; x.fillRect(0, y0, W, y1 - y0 + 12);
    x.fillStyle = '#c8102e'; x.fillRect(0, y0 - 6, W, 8);
    const [cx, cy] = PT(0, 0.74); x.fillStyle = '#e8e8e0'; x.beginPath(); x.ellipse(cx, cy + 4, 20, 22, 0, 0, TAU); x.fill();
    x.fillStyle = '#111114'; for (const s of [-1, 1]) { x.beginPath(); x.arc(cx + s * 8, cy, 5, 0, TAU); x.fill(); } x.fillRect(cx - 6, cy + 12, 12, 8);
  },
  beltBand(x, d, PT, W) { // cinto largo com fivela
    const y = PT(0, d.y || 0.52)[1], h = d.h || 26; x.fillStyle = d.color || '#111114'; x.fillRect(0, y - h / 2, W, h);
    for (const th of [0, Math.PI, -Math.PI]) { const [cx] = PT(th, 0.5); x.fillStyle = d.buckle || '#f2c14e'; x.fillRect(cx - 24, y - h / 2 - 4, 48, h + 8); }
  },
  thanosArmor(x, d, PT, W) { // placas de ouro sobre o azul
    const gold = d.gold || '#d4a82a', edge = '#6a4a00';
    x.fillStyle = gold; x.strokeStyle = edge; x.lineWidth = 5; x.lineJoin = 'round';
    for (const th of [0, Math.PI, -Math.PI]) {
      for (const s of [-1, 1]) { x.beginPath(); x.moveTo(...PT(th + s * 0.08, 1.1)); x.lineTo(...PT(th + s * 0.7, 1.02)); x.lineTo(...PT(th + s * 0.5, 0.78)); x.lineTo(...PT(th + s * 0.08, 0.84)); x.closePath(); x.fill(); x.stroke(); }
    }
    for (const y of [0.66, 0.56, 0.46]) { x.fillStyle = gold; x.fillRect(0, PT(0, y)[1] - 14, W, 22); x.strokeRect(-4, PT(0, y)[1] - 14, W + 8, 22); }
  },
  doomArmor(x, d, PT, W) { // túnica verde por baixo da armadura de metal
    const y0 = PT(0, 0.74)[1], y1 = PT(0, 0.42)[1];
    x.fillStyle = d.green || '#2f7a3a'; x.fillRect(0, y0, W, y1 - y0 + 12);
    x.fillStyle = '#c9ced6'; for (let i = 0; i < 18; i++) { const [px, py] = PT(-Math.PI + (i + 0.5) * TAU / 18, 1.02); x.beginPath(); x.arc(px, py, 6, 0, TAU); x.fill(); }
    x.strokeStyle = '#4a4f57'; x.lineWidth = 6; x.beginPath(); x.moveTo(0, y0); x.lineTo(W, y0); x.stroke();
    x.fillStyle = '#d4a82a'; for (const th of [0, Math.PI, -Math.PI]) { const [cx, cy] = PT(th, 0.9); x.beginPath(); x.arc(cx, cy, 20, 0, TAU); x.fill(); }
  },
  witchSuit(x, d, PT, W) { // espartilho escuro, cinto dourado e símbolo do caos
    x.strokeStyle = d.dark || '#5a0710'; x.lineWidth = 8; x.lineCap = 'round';
    for (const th of [0, Math.PI, -Math.PI]) for (const s of [-1, 1]) { x.beginPath(); x.moveTo(...PT(th + s * 0.2, 1.08)); x.lineTo(...PT(th + s * 0.1, 0.5)); x.stroke(); }
    x.fillStyle = d.gold || '#d4a82a'; x.fillRect(0, PT(0, 0.52)[1] - 12, W, 22);
  },
  galactusArmor(x, d, PT, W) { // armadura azul e vermelha com gema no peito
    x.fillStyle = d.blue || '#2f5fd0'; x.strokeStyle = d.gold || '#f2c14e'; x.lineWidth = 6; x.lineJoin = 'round';
    for (const th of [0, Math.PI, -Math.PI]) {
      x.beginPath(); x.moveTo(...PT(th - 0.72, 1.08)); x.lineTo(...PT(th + 0.72, 1.08)); x.lineTo(...PT(th + 0.5, 0.64)); x.lineTo(...PT(th, 0.5)); x.lineTo(...PT(th - 0.5, 0.64)); x.closePath(); x.fill(); x.stroke();
      const [cx, cy] = PT(th, 0.88); x.fillStyle = '#ff5a3c'; x.beginPath(); x.arc(cx, cy, 30, 0, TAU); x.fill(); x.stroke(); x.fillStyle = '#ffd23f'; x.beginPath(); x.arc(cx, cy, 14, 0, TAU); x.fill(); x.fillStyle = d.blue || '#2f5fd0';
    }
    x.fillStyle = '#c8102e'; x.fillRect(0, PT(0, 0.5)[1] - 14, W, 24);
  },
  venomVeins(x, d, PT, W) { // brilhos e veias na gosma preta
    x.strokeStyle = d.color || '#2a2a34'; x.lineWidth = 9; x.lineCap = 'round';
    for (let i = 0; i < 14; i++) { const th = -Math.PI + (i + 0.3) * TAU / 14; x.beginPath(); x.moveTo(...PT(th, 1.1)); x.bezierCurveTo(...PT(th + 0.25, 0.95), ...PT(th - 0.2, 0.7), ...PT(th + 0.1, 0.46)); x.stroke(); }
  },
});
Object.assign(PARTS, {
  skinTone(o, rig) { // pinta o corpo todo do porquinho (braços, pernas, orelhas, rabinho)
    const c = new THREE.Color(o.color); rig.skinM.color.copy(c); rig.skinM.emissive = c.clone().multiplyScalar(0.3); rig.skinM.userData.baseEmissive = rig.skinM.emissive.clone();
    return null;
  },
  legSkin(o, rig) { // capinha de cor nas pernas (pele colorida) — cascos continuam
    const m = toon(o.color || '#5aa82e');
    for (const leg of rig.legs) M(new THREE.CapsuleGeometry(0.139, 0.2, 4, seg(14)), m, leg, 0.008).position.y = -0.2;
    return null;
  },
  lensEyes(o, rig) { // olhos de máscara (branco, ou colorido) com contorno; estreitos e inclinados pra ficar bravo
    hideTuft(rig); if (rig.brows) rig.brows.forEach((b) => (b.visible = false));
    const g = new THREE.Group(); const white = basic(o.color || '#f6f8fc'), rim = toon(o.rim || '#111114');
    for (const [i, e] of rig.eyes.entries()) {
      const s = i === 0 ? -1 : 1; const lens = new THREE.Group();
      const shape = M(new THREE.SphereGeometry(0.2, seg(24), seg(16)), white, lens, 0); shape.scale.set(o.w || 1.1, o.h || 1.2, 0.28);
      const ring = M(new THREE.TorusGeometry(0.2, o.ring || 0.022, seg(8), seg(28)), rim, lens, 0); ring.scale.set(o.w || 1.1, o.h || 1.2, 0.45);
      lens.position.copy(e.position).addScaledVector(e.userData.n, 0.07);
      lens.lookAt(lens.position.clone().add(e.userData.n)); lens.rotateZ(s * -(o.tilt == null ? 0.3 : o.tilt)); lens.rotateX(-0.08);
      (rig.blinkLens || (rig.blinkLens = [])).push(lens);
      g.add(lens);
    }
    return onHead(g);
  },
  visor(o, rig) { // viseira de rubi do Ciclope: faixa em volta da cabeça + barra na frente dos olhos
    hideTuft(rig); const g = new THREE.Group(); const m = toon(o.color || '#d8261c', { emissive: new THREE.Color(o.color || '#d8261c').multiplyScalar(0.5) });
    const band = M(new THREE.TorusGeometry(0.58, 0.05, seg(8), seg(40)), m, g, 0.008); band.rotation.x = Math.PI / 2; band.scale.set(1, 0.9, 1);
    const bar = M(new THREE.BoxGeometry(0.92, 0.17, 0.1), m, g, 0.01); bar.position.set(0, 0, 0.53); bar.geometry.translate(0, 0, 0);
    const gl = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.05, 0.02), basic('#ffb0a0')); gl.position.set(0, 0, 0.6); g.add(gl);
    g.position.set(0, 1.7, -0.02); return onHead(g);
  },
  capShield(o, rig) { // escudo redondo nas costas
    const g = new THREE.Group();
    const tex = canvasTex(256, 256, (x, w, h) => {
      const c = w / 2; const ring = (r, col) => { x.fillStyle = col; x.beginPath(); x.arc(c, c, r, 0, TAU); x.fill(); };
      ring(128, '#c8102e'); ring(100, '#f4f4f4'); ring(78, '#c8102e'); ring(56, '#1d3f9a');
      x.fillStyle = '#f4f4f4'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 22 : 54; x.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r); } x.closePath(); x.fill();
    });
    const disc = M(new THREE.CylinderGeometry(0.46, 0.46, 0.06, seg(44)), [toon('#b8bcc4'), toon('#ffffff', { map: tex }), toon('#8a8f98')], g, 0.01);
    disc.rotation.x = -Math.PI / 2;
    g.position.set(0, 0.8, -0.5); g.rotation.set(0.12, 0, 0.15); return g;
  },
  wingTips(o, rig) { // asinhas brancas do capuz do Capitão
    const g = new THREE.Group(); const m = toon(o.color || '#f4f4f4');
    for (const s of [-1, 1]) {
      const w = M(new THREE.ConeGeometry(0.1, 0.46, 4), m, g, 0.008); w.scale.z = 0.25; w.position.set(s * 0.6, 0.05, -0.1); w.rotation.set(0.5, 0, -s * 1.2);
      const w2 = M(new THREE.ConeGeometry(0.08, 0.34, 4), m, g, 0.008); w2.scale.z = 0.25; w2.position.set(s * 0.58, -0.04, -0.12); w2.rotation.set(0.6, 0, -s * 1.5);
    }
    g.position.set(0, 1.72, 0); return onHead(g);
  },
  infinityGauntlet(o, rig) { // manopla dourada com as seis joias, na mão esquerda
    const gold = toonWarm('#e8b923', 0.25, {}, '#ffb000'), i = o.hand === 'right' ? 0 : 1; const { fist } = rig.fists[i], arm = rig.arms[i];
    fist.material = gold; fist.scale.multiplyScalar(1.18);
    const cuff = M(new THREE.CylinderGeometry(0.2, 0.17, 0.3, seg(18)), gold, arm, 0.01); cuff.position.y = -0.4;
    const rim = M(new THREE.TorusGeometry(0.2, 0.03, seg(8), seg(20)), toon('#8a6a14'), arm, 0); rim.rotation.x = Math.PI / 2; rim.position.y = -0.26;
    const gems = ['#a14dff', '#3a8dff', '#ff3a3a', '#ff9a1f', '#3ae06a', '#ffe83a'];
    gems.forEach((c, k) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.036, seg(10), seg(8)), basic(c)); m.position.set((k % 3 - 1) * 0.085, -0.5 - Math.floor(k / 3) * 0.1, 0.18); arm.add(m); outline(m, 0.004); });
    return null;
  },
  thanosHelm(o, rig) { // capacete dourado com aletas em leque
    hideTuft(rig); const g = new THREE.Group(); const gold = toonWarm(o.color || '#e8b923', 0.25, {}, '#ffb000'), dk = toon('#8a6a14');
    const dome = M(new THREE.SphereGeometry(0.4, seg(32), seg(16), 0, TAU, 0, Math.PI / 2), gold, g, 0.012); dome.scale.set(1, 0.62, 0.98);
    const band = M(new THREE.CylinderGeometry(0.405, 0.405, 0.09, seg(36), 1, true), dk, g, 0); band.position.y = 0.0;
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
      const f = M(new THREE.ConeGeometry(0.075, 0.62 - k * 0.1, 4), gold, g, 0.01); f.scale.z = 0.4;
      f.position.set(s * (0.42 + k * 0.04), 0.14 + k * 0.1, -0.02 - k * 0.04); f.rotation.set(0, 0, -s * (0.55 + k * 0.4));
    }
    const mid = M(new THREE.ConeGeometry(0.09, 0.4, 4), gold, g, 0.01); mid.scale.z = 0.4; mid.position.set(0, 0.34, -0.02); mid.rotation.x = -0.15;
    g.position.set(0, 1.86, -0.03); g.rotation.x = -0.1; return onHead(g);
  },
  doomHood(o, rig) { // capuz verde aberto na frente
    hideTuft(rig); const g = new THREE.Group(); const m = toonWarm(o.color || '#2f7a3a', 0.15, { side: THREE.DoubleSide });
    const shell = M(new THREE.SphereGeometry(0.66, seg(44), seg(30), 0, TAU, 1.12, Math.PI - 1.12), m, g, 0.012); shell.rotation.x = Math.PI / 2 - 0.4; shell.scale.set(1.02, 1, 0.96);
    const peak = M(new THREE.ConeGeometry(0.2, 0.3, seg(14)), m, g, 0.01); peak.position.set(0, 0.7, -0.14); peak.rotation.x = -0.5;
    g.position.set(0, 1.52, -0.02); return onHead(g);
  },
  lokiHelm(o, rig) { // elmo dourado de chifres longos curvados para trás, cabelo preto
    hideTuft(rig); const g = new THREE.Group(); const gold = toonWarm('#e8b923', 0.25, {}, '#ffb000'), hair = toonWarm('#15151a', 0.1);
    const dome = M(new THREE.SphereGeometry(0.385, seg(32), seg(16), 0, TAU, 0, Math.PI / 2), hair, g, 0.01); dome.scale.set(1, 0.65, 1);
    const band = M(new THREE.TorusGeometry(0.385, 0.045, seg(8), seg(36)), gold, g, 0.008); band.rotation.x = Math.PI / 2;
    const gem = M(new THREE.SphereGeometry(0.05, seg(10), seg(8)), toon('#2fbf6a'), g, 0.004); gem.position.set(0, 0.0, 0.4);
    for (const s of [-1, 1]) {
      const pts = [new V3(s * 0.34, 0.02, 0.05), new V3(s * 0.5, 0.26, -0.02), new V3(s * 0.66, 0.6, -0.1), new V3(s * 0.62, 0.98, -0.22)];
      M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg(24), 0.04, seg(8), false), gold, g, 0.008);
      const tip = M(new THREE.ConeGeometry(0.04, 0.2, seg(8)), gold, g, 0.006); tip.position.copy(pts[3]).add(new V3(-s * 0.02, 0.08, -0.04)); tip.rotation.set(-0.4, 0, s * 0.2);
    }
    g.position.set(0, 1.86, -0.03); g.rotation.x = -0.1; return onHead(g);
  },
  tiara(o, rig) { // tiara vermelha pontuda da Feiticeira Escarlate
    const g = new THREE.Group(); const red = toonWarm(o.color || '#d8101e', 0.3), gold = toon('#e8b923');
    const band = M(new THREE.TorusGeometry(0.4, 0.035, seg(8), seg(40), Math.PI * 1.3), gold, g, 0.006); band.rotation.set(Math.PI / 2, 0, -Math.PI / 2 - Math.PI * 0.65 + Math.PI); band.rotation.z = Math.PI / 2 - Math.PI * 0.65;
    for (let k = 0; k < 7; k++) {
      const a = -0.95 + k * (1.9 / 6), h = 0.3 - Math.abs(k - 3) * 0.055;
      const c = M(new THREE.ConeGeometry(0.05, h, 4), red, g, 0.006); c.position.set(Math.sin(a) * 0.42, h / 2 + 0.02, Math.cos(a) * 0.4); c.rotation.set(Math.cos(a) * 0.2, 0, -Math.sin(a) * 0.35);
    }
    g.position.set(0, 1.86, 0.0); g.rotation.x = -0.35; return onHead(g);
  },
  galactusHelm(o, rig) { // elmo cósmico enorme com aletas laterais
    hideTuft(rig); const g = new THREE.Group(); const m = toonWarm(o.color || '#6a3fa8', 0.25), lt = toonWarm(o.accent || '#8e63d6', 0.25), gold = toon('#f2c14e');
    const dome = M(new THREE.SphereGeometry(0.42, seg(32), seg(16), 0, TAU, 0, Math.PI / 2), m, g, 0.012); dome.scale.set(1.02, 0.75, 1);
    const band = M(new THREE.TorusGeometry(0.42, 0.05, seg(8), seg(36)), gold, g, 0.008); band.rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) {
      const fin = M(new THREE.ConeGeometry(0.32, 1.15, 4), lt, g, 0.012); fin.scale.z = 0.28; fin.rotation.set(0, 0, -s * 0.55); fin.position.set(s * 0.72, 0.46, -0.04);
      const fin2 = M(new THREE.ConeGeometry(0.2, 0.8, 4), m, g, 0.01); fin2.scale.z = 0.28; fin2.rotation.set(0, 0, -s * 0.2); fin2.position.set(s * 0.4, 0.5, -0.06);
    }
    const crest = M(new THREE.ConeGeometry(0.14, 0.62, 4), lt, g, 0.01); crest.scale.z = 0.35; crest.position.set(0, 0.5, -0.04); crest.rotation.x = -0.12;
    g.position.set(0, 1.86, -0.03); g.rotation.x = -0.08; return onHead(g);
  },
  cowlFins(o, rig) { // orelhas pontudas do capuz do Wolverine
    const g = new THREE.Group(); const m = toon(o.color || '#1b3f9a'), y = toon(o.accent || '#f2c230');
    for (const s of [-1, 1]) {
      const f = M(new THREE.ConeGeometry(0.1, 0.5, 4), m, g, 0.01); f.scale.z = 0.4; f.position.set(s * 0.22, 0.34, 0.02); f.rotation.set(-0.5, 0, -s * 0.2);
    }
    g.position.set(0, 1.9, -0.05); return onHead(g);
  },
  claws(o, rig) { // três garras de metal saindo de cada punho
    const m = toonWarm('#e6ebf2', 0.2);
    for (const arm of rig.arms) for (const k of [-1, 0, 1]) {
      const c = M(new THREE.ConeGeometry(0.022, o.len || 0.55, seg(6)), m, arm, 0.004); c.rotation.x = Math.PI / 2 - 0.12; c.position.set(k * 0.07, -0.54, 0.16 + (o.len || 0.55) / 2);
      c.geometry = c.geometry.clone(); c.geometry.rotateX(Math.PI); // ponta pra frente
    }
    return null;
  },
  dpSwords(o, rig) { // duas katanas cruzadas nas costas
    const g = new THREE.Group(); const blade = toonWarm('#d9dde4', 0.15), hilt = toon('#111114'), guard = toon('#c9a02a');
    for (const s of [-1, 1]) {
      const k = new THREE.Group();
      const b = M(new THREE.BoxGeometry(0.035, 0.85, 0.02), blade, k, 0.004); b.position.y = -0.2;
      const h = M(new THREE.CylinderGeometry(0.03, 0.03, 0.2, seg(8)), hilt, k, 0.004); h.position.y = 0.33;
      const gd = M(new THREE.CylinderGeometry(0.06, 0.06, 0.02, seg(12)), guard, k, 0.004); gd.position.y = 0.22;
      k.rotation.z = s * 0.55; g.add(k);
    }
    g.position.set(0, 0.88, -0.5); g.rotation.x = -0.1; return g;
  },
  venomTongue(o, rig) { // língua comprida pra fora
    const g = new THREE.Group(); const m = toon('#e8507a');
    const curve = new THREE.CatmullRomCurve3([new V3(0, 0, 0), new V3(0.02, -0.14, 0.18), new V3(-0.03, -0.34, 0.26), new V3(0.04, -0.58, 0.24)]);
    M(new THREE.TubeGeometry(curve, seg(16), 0.05, seg(8), false), m, g, 0.008);
    const tip = M(new THREE.SphereGeometry(0.052, seg(10), seg(8)), m, g, 0.006); tip.position.set(0.04, -0.58, 0.24);
    g.position.set(0, 1.14, headR(1.14) * HEAD.zs * 0.9); return onHead(g);
  },
});

// Docão Shooter 2.0: kit de peças novas (só cliente). Registra PARTS/FACE_MASKS/SHIRT_DETAILS extras.
import './kit.js';
import './kit2.js';
import './kit3.js';
import './kit4.js';
import './kit5.js';
import './kit6.js';
import './kit7.js';
