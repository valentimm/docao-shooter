// Peças do tabuleiro, cada uma com a cara de um jogo da quermesse.
// Rei: Docão do tiroteio. Dama: manilha do truco. Torre: bolas do snooker.
// Bispo: bandeira do minado. Cavalo: saque do tênis. Peão: carta do UNO.
import * as THREE from 'three';

const TEAMS = {
  w: {
    skin: '#f0a04a', snout: '#e25a28', cloth: '#f6e4bd', accent: '#b73c28',
    hat: '#6b442c', wood: '#c9854a', dark: '#3a2014', card: '#fff8ec', ink: '#9c2b22',
    base: '#f3e0bc', rim: '#b73c28',
  },
  b: {
    skin: '#e08a45', snout: '#c44820', cloth: '#b73c28', accent: '#f0d34a',
    hat: '#241610', wood: '#5a3824', dark: '#1a120c', card: '#2c211c', ink: '#f6e4bd',
    base: '#6e2a22', rim: '#e6c63a',
  },
};

const UNO = ['#d8261c', '#f2c014', '#2f9e44', '#2c5f92'];
const mats = new Map();
const texCache = new Map();

function mat(color, rough = 0.62, metal = 0.03) {
  const key = `${color}/${rough}/${metal}`;
  let m = mats.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
    mats.set(key, m);
  }
  return m;
}

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function tex(key, w, h, draw) {
  if (texCache.has(key)) return texCache.get(key);
  const t = canvasTex(w, h, draw);
  texCache.set(key, t);
  return t;
}

function base(color) {
  const team = TEAMS[color];
  const g = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.1, 18), mat(team.base));
  disc.position.y = 0.05;
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.02, 6, 18), mat(team.rim, 0.45, 0.18));
  band.rotation.x = Math.PI / 2;
  band.position.y = 0.09;
  g.add(disc, band);
  return g;
}

function eye(parent, x, y, z, s = 1) {
  const white = new THREE.Mesh(new THREE.SphereGeometry(0.034 * s, 10, 8), mat('#fffaf0', 0.35, 0));
  white.position.set(x, y, z);
  const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.015 * s, 8, 6), mat('#120604', 0.4, 0));
  pupil.position.z = 0.026 * s;
  white.add(pupil);
  parent.add(white);
}

function ear(parent, x, y, z, lean, skin) {
  const e = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), mat(skin));
  e.scale.set(0.62, 1.2, 0.38);
  e.position.set(x, y, z);
  e.rotation.z = lean;
  parent.add(e);
}

function cardFace(key, draw) {
  const face = tex(key, 256, 360, draw);
  const edge = mat('#f4efe4', 0.8, 0);
  return [
    edge, edge, edge, edge,
    new THREE.MeshStandardMaterial({ map: face, roughness: 0.72 }),
    new THREE.MeshStandardMaterial({ map: face, roughness: 0.72 }),
  ];
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function unoMaterials(color, salt) {
  const circle = UNO[salt % UNO.length];
  const glyph = String((salt % 8) + 1);
  const team = TEAMS[color];
  const key = `uno-${color}-${salt % 8}`;
  return cardFace(key, (ctx, w, h) => {
    ctx.fillStyle = team.card;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = team.rim;
    ctx.lineWidth = 18;
    roundRect(ctx, 16, 16, w - 32, h - 32, 28);
    ctx.stroke();
    ctx.fillStyle = circle;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2 + 16, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fffaf0';
    ctx.font = '700 78px Impact, Arial Black, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(glyph, w / 2, h / 2 + 22);
    ctx.fillStyle = team.ink;
    ctx.font = '700 36px Impact, Arial Black, sans-serif';
    ctx.fillText('UNO', w / 2, 58);
  });
}

function drawSuit(ctx, suit, x, y, s, ink) {
  ctx.fillStyle = ink;
  ctx.strokeStyle = ink;
  if (suit === 'copas') {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.25);
    ctx.bezierCurveTo(x, y - s * 0.15, x - s, y - s * 0.15, x - s, y + s * 0.2);
    ctx.bezierCurveTo(x - s, y + s * 0.55, x, y + s * 0.7, x, y + s);
    ctx.bezierCurveTo(x, y + s * 0.7, x + s, y + s * 0.55, x + s, y + s * 0.2);
    ctx.bezierCurveTo(x + s, y - s * 0.15, x, y - s * 0.15, x, y + s * 0.25);
    ctx.fill();
  } else if (suit === 'ouros') {
    ctx.beginPath();
    ctx.moveTo(x, y - s * 0.15);
    ctx.lineTo(x + s * 0.72, y + s * 0.45);
    ctx.lineTo(x, y + s);
    ctx.lineTo(x - s * 0.72, y + s * 0.45);
    ctx.closePath();
    ctx.fill();
  } else if (suit === 'paus') {
    ctx.beginPath();
    ctx.arc(x, y + s * 0.15, s * 0.32, 0, Math.PI * 2);
    ctx.arc(x - s * 0.36, y + s * 0.48, s * 0.3, 0, Math.PI * 2);
    ctx.arc(x + s * 0.36, y + s * 0.48, s * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x - s * 0.08, y + s * 0.45, s * 0.16, s * 0.5);
  } else {
    ctx.lineWidth = Math.max(4, s * 0.16);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y - s * 0.1);
    ctx.lineTo(x, y + s * 0.85);
    ctx.moveTo(x - s * 0.36, y + s * 0.15);
    ctx.lineTo(x + s * 0.36, y + s * 0.15);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y - s * 0.05);
    ctx.lineTo(x - s * 0.28, y - s * 0.42);
    ctx.lineTo(x + s * 0.28, y - s * 0.42);
    ctx.closePath();
    ctx.fill();
  }
}

function trucoMaterials(color, mark, suit) {
  const team = TEAMS[color];
  const key = `truco-${color}-${mark}-${suit}`;
  return cardFace(key, (ctx, w, h) => {
    ctx.fillStyle = color === 'w' ? '#fff8ec' : '#f3e6cf';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = team.rim;
    ctx.lineWidth = 16;
    roundRect(ctx, 14, 14, w - 28, h - 28, 22);
    ctx.stroke();
    ctx.fillStyle = team.ink;
    ctx.font = '700 54px Impact, Arial Black, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(mark, 36, 58);
    ctx.textAlign = 'right';
    ctx.save();
    ctx.translate(w - 36, h - 58);
    ctx.rotate(Math.PI);
    ctx.textAlign = 'left';
    ctx.fillText(mark, 0, 0);
    ctx.restore();
    drawSuit(ctx, suit, w / 2, h / 2 - 30, 54, team.accent);
  });
}

function makePawn(color, salt) {
  const team = TEAMS[color];
  const g = new THREE.Group();
  g.add(base(color));
  const card = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.58, 0.04), unoMaterials(color, salt));
  card.position.y = 0.44;
  ear(g, -0.12, 0.76, 0.02, 0.45, team.skin);
  ear(g, 0.12, 0.76, 0.02, -0.45, team.skin);
  g.add(card);
  return g;
}

function racket() {
  const g = new THREE.Group();
  const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.016, 8, 18), mat('#f7f4ea', 0.4, 0));
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.28, 8), mat('#c9854a'));
  handle.position.y = -0.28;
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.09, 8), mat('#b73c28'));
  grip.position.y = -0.38;
  for (let i = -2; i <= 2; i++) {
    const h = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.008, 0.008), mat('#f7f4ea', 0.5, 0));
    h.position.y = i * 0.042;
    const v = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.26, 0.008), mat('#f7f4ea', 0.5, 0));
    v.position.x = i * 0.042;
    g.add(h, v);
  }
  g.add(hoop, handle, grip);
  return g;
}

function makeKnight(color) {
  const team = TEAMS[color];
  const g = new THREE.Group();
  g.add(base(color));
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), mat(team.skin));
  body.scale.set(0.9, 0.82, 1.15);
  body.position.set(0, 0.32, 0.02);
  const shirt = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), mat(team.cloth));
  shirt.scale.set(0.95, 0.55, 1);
  shirt.position.set(0, 0.28, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), mat(team.skin));
  head.position.set(0, 0.58, 0.12);
  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), mat(team.snout));
  snout.scale.set(1.05, 0.78, 0.8);
  snout.position.set(0, 0.54, 0.26);
  const n1 = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), mat('#3a0806'));
  n1.position.set(-0.03, 0.54, 0.32);
  const n2 = n1.clone();
  n2.position.x = 0.03;
  eye(g, -0.07, 0.64, 0.22, 0.9);
  eye(g, 0.07, 0.64, 0.22, 0.9);
  ear(g, -0.1, 0.74, 0.08, 0.5, team.skin);
  ear(g, 0.1, 0.74, 0.04, -0.7, team.skin);
  const bat = racket();
  bat.position.set(0.16, 0.78, -0.08);
  bat.rotation.z = -0.7;
  bat.rotation.x = 0.4;
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), mat('#d6e15a', 0.45, 0));
  ball.position.set(-0.16, 0.18, 0.16);
  const seam = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.008, 6, 12), mat('#f7f4ea', 0.4, 0));
  seam.position.copy(ball.position);
  seam.rotation.y = 0.6;
  g.add(body, shirt, head, snout, n1, n2, bat, ball, seam);
  return g;
}

function makeBishop(color) {
  const team = TEAMS[color];
  const g = new THREE.Group();
  g.add(base(color));
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.92, 10), mat(team.wood));
  pole.position.y = 0.56;
  const stripeA = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.08, 10), mat('#1a120c'));
  stripeA.position.y = 0.42;
  const stripeB = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.08, 10), mat('#f0d34a', 0.4, 0.1));
  stripeB.position.y = 0.52;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.2, 10), mat(team.dark));
  cap.position.y = 1.1;
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(0.46, 0.16);
  shape.lineTo(0, 0.34);
  const flag = new THREE.Mesh(
    new THREE.ShapeGeometry(shape),
    new THREE.MeshStandardMaterial({ color: '#c33b28', roughness: 0.55, side: THREE.DoubleSide }),
  );
  flag.position.set(0.05, 0.78, 0);
  const mark = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), mat('#f6e4bd', 0.45, 0));
  mark.position.set(0.2, 0.94, 0.02);
  const can = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.2, 12), mat('#d5dbe2', 0.4, 0.25));
  can.position.set(-0.16, 0.2, 0.12);
  const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.08, 8), mat('#3a2014'));
  valve.position.set(-0.16, 0.32, 0.12);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.012, 6, 10), mat('#e6c63a', 0.4, 0.3));
  ring.position.set(-0.16, 0.38, 0.12);
  ring.rotation.x = Math.PI / 2;
  g.add(pole, stripeA, stripeB, cap, flag, mark, can, valve, ring);
  return g;
}

function ball(color, r) {
  return new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat(color, 0.35, 0.08));
}

function makeRook(color) {
  const team = TEAMS[color];
  const g = new THREE.Group();
  g.add(base(color));
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.46), mat(team.wood));
  body.position.y = 0.46;
  const lip = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.06, 0.52), mat(team.dark));
  lip.position.y = 0.78;
  const colors = ['#c33b28', '#e6c63a', '#2f7d3a', '#2c5f92', '#f4efe4', '#1a120c'];
  colors.forEach((c, i) => {
    const b = ball(c, 0.078);
    const a = (i / colors.length) * Math.PI * 2;
    b.position.set(Math.sin(a) * 0.16, 0.9, Math.cos(a) * 0.16);
    g.add(b);
  });
  const cue = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.02, 0.9, 8), mat('#e0b07a', 0.5, 0));
  cue.position.set(0.32, 0.5, 0.05);
  cue.rotation.z = 0.35;
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.08, 8), mat('#f4efe4', 0.4, 0));
  tip.position.set(0.46, 0.9, 0.05);
  tip.rotation.z = 0.35;
  g.add(body, lip, cue, tip);
  return g;
}

function makeQueen(color) {
  const g = new THREE.Group();
  g.add(base(color));
  const cards = [
    { mark: 'A', suit: 'ouros', rot: -0.46, x: -0.1, y: 0.5 },
    { mark: 'M', suit: 'copas', rot: 0, x: 0, y: 0.56 },
    { mark: '7', suit: 'paus', rot: 0.46, x: 0.1, y: 0.5 },
  ];
  for (const spec of cards) {
    const card = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.7, 0.03),
      trucoMaterials(color, spec.mark, spec.suit),
    );
    card.position.set(spec.x, spec.y, 0);
    card.rotation.y = spec.rot;
    g.add(card);
  }
  const crown = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.025, 6, 14), mat('#e6c63a', 0.35, 0.55));
  crown.rotation.x = Math.PI / 2;
  crown.position.y = 0.98;
  g.add(crown);
  for (let i = 0; i < 5; i++) {
    const tine = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.14, 6), mat('#e6c63a', 0.35, 0.55));
    const a = (i / 5) * Math.PI * 2;
    tine.position.set(Math.sin(a) * 0.1, 1.08, Math.cos(a) * 0.1);
    g.add(tine);
  }
  const gem = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), mat('#b73c28', 0.3, 0.2));
  gem.position.y = 1.02;
  g.add(gem);
  return g;
}

function star() {
  const g = new THREE.Group();
  const gold = mat('#f0d34a', 0.35, 0.45);
  const a = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.045, 0.045), gold);
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.18, 0.045), gold);
  const c = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, 0.18), gold);
  g.add(a, b, c);
  return g;
}

function pistol() {
  const g = new THREE.Group();
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.06), mat('#2a1408'));
  grip.position.y = -0.04;
  grip.rotation.z = 0.4;
  const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.05), mat('#3a2014', 0.4, 0.4));
  barrel.position.set(0.08, 0.03, 0);
  const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.04, 8), mat('#1a120c', 0.3, 0.5));
  muzzle.rotation.z = Math.PI / 2;
  muzzle.position.set(0.17, 0.03, 0);
  g.add(grip, barrel, muzzle);
  return g;
}

function makeKing(color) {
  const team = TEAMS[color];
  const g = new THREE.Group();
  g.add(base(color));
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), mat(team.skin));
  body.scale.set(1, 0.92, 0.86);
  body.position.y = 0.36;
  const shirt = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), mat(team.cloth));
  shirt.scale.set(1.08, 0.7, 0.9);
  shirt.position.y = 0.32;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), mat(team.skin));
  head.position.y = 0.7;
  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 8), mat(team.snout));
  snout.scale.set(1.15, 0.8, 0.72);
  snout.position.set(0, 0.64, 0.15);
  const n1 = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), mat('#3a0806'));
  n1.position.set(-0.03, 0.64, 0.21);
  const n2 = n1.clone();
  n2.position.x = 0.03;
  eye(g, -0.07, 0.76, 0.14);
  eye(g, 0.07, 0.76, 0.14);
  ear(g, -0.12, 0.86, 0.02, 0.55, team.skin);
  ear(g, 0.12, 0.86, 0.02, -0.55, team.skin);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.035, 16), mat(team.hat));
  brim.position.y = 0.92;
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.145, 0.2, 12), mat(team.hat));
  crown.position.y = 1.02;
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.045, 12), mat(team.accent, 0.4, 0.15));
  band.position.y = 0.94;
  const fin = star();
  fin.position.y = 1.22;
  const gun = pistol();
  gun.position.set(0.26, 0.36, 0.06);
  gun.rotation.set(0.2, 0.4, -0.8);
  g.add(body, shirt, head, snout, n1, n2, brim, crown, band, fin, gun);
  return g;
}

const BUILD = {
  P: makePawn,
  N: makeKnight,
  B: makeBishop,
  R: makeRook,
  Q: makeQueen,
  K: makeKing,
};

export function makePiece(type, color, salt = 0) {
  const g = BUILD[type](color, salt);
  g.userData.type = type;
  g.userData.color = color;
  g.traverse((obj) => {
    if (!obj.isMesh) return;
    obj.castShadow = true;
    obj.receiveShadow = true;
  });
  return g;
}
