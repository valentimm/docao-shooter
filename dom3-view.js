// ============================================================
//  Dominação (3 bandeiras A, B, C) — Visual 3D + HUD
//  Conceito 2: mastro claro em base de pedra, cabeça low-poly rosa
//  do Docão no topo, pano de um lado só (legível dos dois lados)
//  com carinha do porquinho + letra, e círculo pintado no chão.
// ============================================================
import * as THREE from 'three';
import { toon, outlineMat } from './docao.js';
import { DOM3, inFlag, dom3FlagView } from './shared/dom3.js';

const COLORS = {
  neutral:   { bg: '#f5f7fa', text: '#111827', ring: '#ffffff', border: '#1f2937' },
  ours:      { bg: '#1d4ed8', text: '#ffffff', ring: '#3b82f6', border: '#dbeafe' },
  enemy:     { bg: '#dc2626', text: '#ffffff', ring: '#ef4444', border: '#fee2e2' },
  contested: { bg: '#eab308', text: '#111827', ring: '#facc15', border: '#fef08a' },
};

function addOutlined(parent, geo, mat, outlineTh = 0.018) {
  const m = new THREE.Mesh(geo, mat);
  const o = new THREE.Mesh(geo, outlineMat(outlineTh));
  m.add(o);
  parent.add(m);
  return m;
}

function drawPigIcon(ctx, cx, cy, r) {
  ctx.save();
  ctx.fillStyle = '#f69eb4';
  ctx.strokeStyle = '#2b1206';
  ctx.lineWidth = r * 0.14;
  ctx.lineJoin = 'round';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + s * r * 0.42, cy - r * 0.72);
    ctx.lineTo(cx + s * r * 0.92, cy - r * 0.98);
    ctx.lineTo(cx + s * r * 0.85, cy - r * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(cx, cy, r * 0.95, r * 0.86, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#f9acc0';
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx, cy + r * 0.2, r * 0.46, r * 0.32, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#f07f9c';
  ctx.fill();
  ctx.lineWidth = r * 0.1;
  ctx.stroke();
  ctx.fillStyle = '#4a1c24';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + s * r * 0.16, cy + r * 0.2, r * 0.08, r * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#1f1215';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(cx + s * r * 0.36, cy - r * 0.18, r * 0.11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx + s * r * 0.36 + r * 0.03, cy - r * 0.21, r * 0.035, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1f1215';
  }
  ctx.restore();
}

function makeFlagTexture(letter, sideKey) {
  const pal = COLORS[sideKey] || COLORS.neutral;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext('2d');
  ctx.fillStyle = pal.bg;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#1f2937';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, c.width - 14, c.height - 14);
  if (sideKey === 'contested') {
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 10;
    ctx.strokeRect(18, 18, c.width - 36, c.height - 36);
  }
  drawPigIcon(ctx, 148, 160, 74);
  ctx.fillStyle = pal.text;
  ctx.font = '900 185px "Fredoka", "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 12;
  ctx.strokeStyle = sideKey === 'neutral' ? 'rgba(255,255,255,0.6)' : 'rgba(15,23,42,0.45)';
  ctx.strokeText(letter, 358, 168);
  ctx.fillText(letter, 358, 168);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makePigTopper() {
  const g = new THREE.Group();
  const pinkMat = toon('#f9a8be');
  const snoutMat = toon('#ef7d9b');
  const darkMat = toon('#2b1206');
  const eyeMat = toon('#181014');
  const glintMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });

  const headGeo = new THREE.IcosahedronGeometry(0.36, 1);
  headGeo.scale(1.06, 0.96, 0.92);
  addOutlined(g, headGeo, pinkMat, 0.02);

  const snoutGeo = new THREE.CylinderGeometry(0.15, 0.17, 0.14, 10);
  snoutGeo.rotateX(Math.PI / 2);
  snoutGeo.scale(1.18, 0.85, 1);
  const snout = addOutlined(g, snoutGeo, snoutMat, 0.014);
  snout.position.set(0, -0.05, 0.30);

  const nosGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.03, 8);
  nosGeo.rotateX(Math.PI / 2);
  for (const s of [-1, 1]) {
    const n = new THREE.Mesh(nosGeo, darkMat);
    n.position.set(s * 0.065, -0.05, 0.375);
    g.add(n);
  }

  const eyeGeo = new THREE.SphereGeometry(0.048, 8, 8);
  const glintGeo = new THREE.SphereGeometry(0.016, 6, 6);
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(eyeGeo, eyeMat);
    e.position.set(s * 0.14, 0.08, 0.295);
    g.add(e);
    const gl = new THREE.Mesh(glintGeo, glintMat);
    gl.position.set(s * 0.14 + 0.014, 0.098, 0.335);
    g.add(gl);
  }

  const earGeo = new THREE.ConeGeometry(0.13, 0.24, 4);
  earGeo.scale(1, 1, 0.55);
  for (const s of [-1, 1]) {
    const ear = addOutlined(g, earGeo, pinkMat, 0.015);
    ear.position.set(s * 0.25, 0.28, 0.02);
    ear.rotation.z = -s * 0.48;
    ear.rotation.x = 0.15;
  }

  const haloGeo = new THREE.SphereGeometry(0.50, 12, 10);
  const haloMat = new THREE.MeshBasicMaterial({
    color: '#facc15',
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
    side: THREE.BackSide,
  });
  const halo = new THREE.Mesh(haloGeo, haloMat);
  halo.visible = false;
  g.add(halo);

  return { group: g, halo };
}

function makeFlagPole3D(flag, texCache) {
  const root = new THREE.Group();
  root.position.set(flag.x, flag.y || 0, flag.z);

  const stoneMat = toon('#9ca3af');
  const stoneDark = toon('#6b7280');
  const poleMat = toon('#e5e7eb');
  const ringMetal = toon('#94a3b8');

  const baseGeo = new THREE.CylinderGeometry(0.24, 0.30, 0.24, 8);
  const base = addOutlined(root, baseGeo, stoneMat, 0.016);
  base.position.y = 0.12;
  const capGeo = new THREE.CylinderGeometry(0.18, 0.23, 0.08, 8);
  const cap = addOutlined(root, capGeo, stoneDark, 0.012);
  cap.position.y = 0.28;

  const poleH = 3.35;
  const poleGeo = new THREE.CylinderGeometry(0.065, 0.075, poleH, 10);
  const pole = addOutlined(root, poleGeo, poleMat, 0.014);
  pole.position.y = 0.24 + poleH * 0.5;

  const collarGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.07, 10);
  for (const cy of [2.12, 3.22]) {
    const c = addOutlined(root, collarGeo, ringMetal, 0.01);
    c.position.y = cy;
  }

  const pig = makePigTopper();
  pig.group.position.set(0, 3.82, 0);
  const faceAng = Math.atan2(-flag.x, -flag.z);
  pig.group.rotation.y = faceAng;
  root.add(pig.group);

  const clothPivot = new THREE.Group();
  clothPivot.position.set(0, 2.68, 0);
  clothPivot.rotation.y = faceAng + Math.PI * 0.25;
  root.add(clothPivot);

  const w = 1.48, h = 0.94;
  const getTex = (sideKey) => {
    const k = flag.id + ':' + sideKey;
    if (!texCache.has(k)) texCache.set(k, makeFlagTexture(flag.id, sideKey));
    return texCache.get(k);
  };

  const frontMat = new THREE.MeshLambertMaterial({ map: getTex('neutral'), side: THREE.FrontSide });
  const backMat = new THREE.MeshLambertMaterial({ map: getTex('neutral'), side: THREE.FrontSide });

  const segGeo = new THREE.PlaneGeometry(w, h, 8, 2);
  const frontMesh = new THREE.Mesh(segGeo, frontMat);
  frontMesh.position.set(w * 0.5 + 0.06, 0, 0.014);
  clothPivot.add(frontMesh);

  const backMesh = new THREE.Mesh(segGeo, backMat);
  backMesh.position.set(w * 0.5 + 0.06, 0, -0.014);
  backMesh.rotation.y = Math.PI;
  clothPivot.add(backMesh);

  const basePos = Float32Array.from(segGeo.attributes.position.array);

  const r = flag.radius || DOM3.RADIUS;
  const ringGeo = new THREE.RingGeometry(r - 0.16, r, 48);
  ringGeo.rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.position.y = 0.035;
  root.add(ringMesh);

  const discGeo = new THREE.CircleGeometry(r - 0.16, 48);
  discGeo.rotateX(-Math.PI / 2);
  const discMat = new THREE.MeshBasicMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.08,
    depthWrite: false,
  });
  const discMesh = new THREE.Mesh(discGeo, discMat);
  discMesh.position.y = 0.025;
  root.add(discMesh);

  return {
    id: flag.id,
    root,
    pig,
    clothPivot,
    segGeo,
    basePos,
    frontMat,
    backMat,
    ringMat,
    discMat,
    lastTexKey: 'neutral',
    getTex,
  };
}

function makeSvgRing(r = 16, sw = 3.2) {
  const c = 2 * Math.PI * r;
  const cs = c.toFixed(2);
  return {
    circumference: c,
    html: '<svg class="d3-ring" viewBox="0 0 38 38"><circle cx="19" cy="19" r="' + r + '" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="' + sw + '"/><circle class="d3-prog" cx="19" cy="19" r="' + r + '" fill="none" stroke="#3b82f6" stroke-width="' + sw + '" stroke-linecap="round" stroke-dasharray="' + cs + '" stroke-dashoffset="' + cs + '"/></svg>',
  };
}

export function createDom3View(scene, state) {
  const texCache = new Map();
  const group = new THREE.Group();
  group.name = 'dom3-flags';
  scene.add(group);

  const poles = state.flags.map((f) => {
    const p = makeFlagPole3D(f, texCache);
    group.add(p.root);
    return p;
  });

  const hudRoot = document.getElementById('hud') || document.body;
  for (const id of ['dom3Hud', 'dom3Cap', 'dom3Marks']) {
    const old = document.getElementById(id);
    if (old) old.remove();
  }

  const ringSpec = makeSvgRing(16, 3.4);
  const hudBar = document.createElement('div');
  hudBar.id = 'dom3Hud';
  const pills = new Map();
  for (const f of state.flags) {
    const el = document.createElement('div');
    el.className = 'dom3-pill s-neutral';
    el.innerHTML = '<span class="d3-bg"></span><span class="d3-lbl">' + f.id + '</span>' + ringSpec.html;
    hudBar.appendChild(el);
    pills.set(f.id, { el, prog: el.querySelector('.d3-prog') });
  }
  hudRoot.appendChild(hudBar);

  const capBox = document.createElement('div');
  capBox.id = 'dom3Cap';
  capBox.className = 'hidden';
  capBox.className = 'hidden d3-cap-ring';
  capBox.innerHTML =
    '<div class="d3-cr-dial">' +
      '<svg viewBox="0 0 120 120" aria-hidden="true">' +
        '<circle class="d3-cr-track" cx="60" cy="60" r="50"/>' +
        '<circle class="d3-cr-prog" cx="60" cy="60" r="50"/>' +
      '</svg>' +
      '<div class="d3-cr-disc"><span class="d3-cr-letter"></span></div>' +
    '</div>' +
    '<div class="d3-cr-verb"><span class="d3-cr-word"></span><span class="d3-cr-x"></span></div>';
  hudRoot.appendChild(capBox);

  const marksLayer = document.createElement('div');
  marksLayer.id = 'dom3Marks';
  const marks = new Map();
  for (const f of state.flags) {
    const m = document.createElement('div');
    m.className = 'dom3-mark s-neutral';
    m.innerHTML = '<div class="d3-badge"><span class="d3-bg"></span><span class="d3-lbl">' + f.id + '</span>' + ringSpec.html + '</div><span class="d3-dist"></span>';
    marksLayer.appendChild(m);
    marks.set(f.id, {
      el: m,
      prog: m.querySelector('.d3-prog'),
      dist: m.querySelector('.d3-dist'),
    });
  }
  hudRoot.appendChild(marksLayer);

  const tmpV = new THREE.Vector3();
  let animT = 0;

  function setRing(circleEl, progress, strokeColor) {
    const off = ringSpec.circumference * (1 - Math.max(0, Math.min(1, progress)));
    circleEl.style.strokeDashoffset = off.toFixed(2);
    circleEl.style.stroke = strokeColor;
  }


  // Indicador de captura: só aparece enquanto o jogador está dentro da zona.
  function capPick(curState, player, myTeam, matchOver) {
    if (matchOver || !player || !player.alive) return null;
    const f = curState.flags.find((flag) => inFlag(flag, player.pos));
    if (!f) return null;
    const v = dom3FlagView(f, myTeam);
    const p = Math.max(0, Math.min(1, v.progress || 0));
    const mates = (f.counts && f.counts[myTeam]) || 0;
    if (v.contested) return { id: f.id, kind: 'contested', p, mates };
    if (v.ownerSide === 'ours') {
      if (p > 0.001 && v.capSide === 'enemy') return { id: f.id, kind: 'losing', p, mates };
      return null;
    }
    return { id: f.id, kind: 'capturing', p, mates: Math.max(1, mates) };
  }

  const CAP_VERB = { capturing: 'Capturando', losing: 'Perdendo', contested: 'Contestada' };
  const ringCapC = 2 * Math.PI * 50;
  capBox.querySelector('.d3-cr-prog').style.strokeDasharray = ringCapC.toFixed(2);

  function update(dt, curState, player, camera, matchOver) {
    if (!curState) return;
    animT += dt;
    const myTeam = player && (player.team === 0 || player.team === 1) ? player.team : 1;

    hudBar.classList.toggle('hidden', !!matchOver);
    marksLayer.classList.toggle('hidden', !!matchOver || !player || !camera);

    let insideFlag = null;
    let insideView = null;

    const tlEl = document.getElementById('tl');
    const tlRect = tlEl ? tlEl.getBoundingClientRect() : null;

    for (let i = 0; i < curState.flags.length; i++) {
      const f = curState.flags[i];
      const v = dom3FlagView(f, myTeam);
      const pole = poles[i];

      if (pole) {
        const posAttr = pole.segGeo.attributes.position;
        const arr = posAttr.array;
        const base = pole.basePos;
        const halfW = 0.74;
        for (let vi = 0; vi < arr.length; vi += 3) {
          const lx = base[vi];
          const tEdge = (lx + halfW) / (2 * halfW);
          arr[vi + 2] = Math.sin(animT * 4.2 - tEdge * 3.8 + i * 1.4) * 0.09 * tEdge;
        }
        posAttr.needsUpdate = true;

        const texKey = v.contested ? 'contested' : v.ownerSide;
        if (pole.lastTexKey !== texKey) {
          const tex = pole.getTex(texKey);
          pole.frontMat.map = tex;
          pole.backMat.map = tex;
          pole.frontMat.needsUpdate = true;
          pole.backMat.needsUpdate = true;
          pole.lastTexKey = texKey;
        }

        pole.pig.halo.visible = v.contested;
        if (v.contested) {
          const s = 1 + Math.sin(animT * 8) * 0.08;
          pole.pig.halo.scale.setScalar(s);
        }

        const ringHex = v.contested
          ? '#facc15'
          : v.status === 'capturing'
            ? '#3b82f6'
            : v.status === 'losing'
              ? '#ef4444'
              : v.ownerSide === 'ours'
                ? '#3b82f6'
                : v.ownerSide === 'enemy'
                  ? '#ef4444'
                  : '#ffffff';
        pole.ringMat.color.set(ringHex);
        pole.discMat.color.set(ringHex);
        pole.discMat.opacity = v.contested
          ? 0.16 + Math.sin(animT * 8) * 0.06
          : v.progress > 0
            ? 0.14
            : 0.07;
      }

      const pill = pills.get(f.id);
      const ringColor = v.contested
        ? '#facc15'
        : v.capSide === 'ours'
          ? '#3b82f6'
          : v.capSide === 'enemy'
            ? '#ef4444'
            : 'transparent';
      if (pill) {
        pill.el.className = 'dom3-pill s-' + v.ownerSide + (v.contested ? ' is-contested' : '');
        setRing(pill.prog, v.contested ? Math.max(v.progress, 0.001) : v.progress, ringColor);
      }

      const isInside = !!(player && player.alive && inFlag(f, player.pos));
      if (isInside) {
        insideFlag = f;
        insideView = v;
      }

      const mk = marks.get(f.id);
      if (mk && player && camera && !matchOver) {
        if (isInside) {
          mk.el.classList.add('hidden');
        } else {
          mk.el.classList.remove('hidden');
          mk.el.className = 'dom3-mark s-' + v.ownerSide + (v.contested ? ' is-contested' : '');
          setRing(mk.prog, v.contested ? Math.max(v.progress, 0.001) : v.progress, ringColor);

          tmpV.set(f.x, (f.y || 0) + 4.35, f.z).project(camera);
          const behind = tmpV.z > 1;
          let x = tmpV.x, y = tmpV.y;
          if (behind) { x = -x; y = -y; }
          const off = behind || Math.abs(x) > 0.92 || Math.abs(y) > 0.86;
          if (off) {
            const k = 0.90 / Math.max(Math.abs(x) / 0.92, Math.abs(y) / 0.86, 1e-3);
            x *= k; y *= k;
            if (behind && Math.abs(y) < 0.86) y = -0.82;
          }
          let px = (x + 1) * 0.5 * window.innerWidth;
          let py = (1 - y) * 0.5 * window.innerHeight;
          if (off && tlRect && px < tlRect.right + 28 && py < tlRect.bottom + 28) {
            if (py < tlRect.bottom + 28 && Math.abs(y) < 0.86) py = tlRect.bottom + 38;
            else px = tlRect.right + 38;
          }
          mk.el.style.left = px.toFixed(1) + 'px';
          mk.el.style.top = py.toFixed(1) + 'px';
          mk.el.dataset.off = off ? '1' : '0';
          const d = Math.hypot(f.x - player.pos.x, f.z - player.pos.z);
          mk.dist.textContent = Math.round(d) + 'm';
        }
      }
    }

    const capSt = capPick(curState, player, myTeam, matchOver);
    if (capSt) {
    const C = ringCapC;
    capBox.classList.remove('hidden');
    capBox.dataset.kind = capSt.kind;
    capBox.querySelector('.d3-cr-letter').textContent = capSt.id;
    capBox.querySelector('.d3-cr-word').textContent = CAP_VERB[capSt.kind];
    const x = capBox.querySelector('.d3-cr-x');
    x.textContent = capSt.kind === 'capturing' && capSt.mates > 1 ? '×' + capSt.mates : '';
    const prog = capBox.querySelector('.d3-cr-prog');
    prog.style.strokeDashoffset = (C * (1 - capSt.p)).toFixed(2);
    } else {
      capBox.classList.add('hidden');
    }
  }

  function dispose() {
    scene.remove(group);
    group.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          if (m && !m.userData?.shared) m.dispose();
        }
      }
    });
    for (const tex of texCache.values()) tex.dispose();
    texCache.clear();
    hudBar.remove();
    capBox.remove();
    marksLayer.remove();
  }

  return { update, dispose, group };
}
