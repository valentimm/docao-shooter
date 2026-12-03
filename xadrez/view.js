// Tabuleiro na fazendinha. O pulo sobe de verdade; quem come derruba a outra peça.
import * as THREE from 'three';
import { makePiece } from './pieces.js';

const SURFACE = 0.05;

function squarePos(i) {
  return new THREE.Vector3((i & 7) - 3.5, SURFACE, 3.5 - (i >> 3));
}

function ease(u) {
  return u * u * (3 - 2 * u);
}

export function createView(canvas, { onPick, onImpact } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#e7a56a');
  scene.fog = new THREE.Fog('#e7a56a', 22, 48);
  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 80);
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const boardGroup = new THREE.Group();
  scene.add(boardGroup);

  scene.add(new THREE.HemisphereLight('#ffe0c2', '#6a8a3a', 0.72));
  const sun = new THREE.DirectionalLight('#fff0d2', 1.35);
  sun.position.set(-7, 14, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 32;
  sun.shadow.camera.left = -10;
  sun.shadow.camera.right = 10;
  sun.shadow.camera.top = 10;
  sun.shadow.camera.bottom = -10;
  scene.add(sun, sun.target);

  buildYard(scene);
  buildTable(boardGroup);

  const pieces = new Map();
  const jobs = [];
  let batch = null;
  let focusHold = 0;
  let shake = 0;
  let clock = 0;
  let dist = 14;
  let phi = 0.98;
  let theta = 0.28;
  let phiTarget = 0.98;
  let thetaTarget = 0.28;
  let distTarget = 14;
  let pointerId = null;
  let moved = false;
  let startX = 0;
  let startY = 0;
  let lastX = 0;
  let lastY = 0;

  const selectedRing = ring(0.34, 0.46, '#f0d34a');
  const hoverRing = ring(0.38, 0.46, '#fff6e4');
  hoverRing.material.opacity = 0.45;
  const checkRing = ring(0.3, 0.48, '#e23b2f');
  const trails = [disc(0.42, '#e6c63a', 0.28), disc(0.42, '#e6c63a', 0.28)];
  const moveHints = Array.from({ length: 24 }, () => disc(0.16, '#7ea84a', 0.9));
  const capHints = Array.from({ length: 16 }, () => ring(0.34, 0.46, '#e23b2f'));
  boardGroup.add(selectedRing, hoverRing, checkRing, ...trails, ...moveHints, ...capHints);

  const bitBox = new THREE.BoxGeometry(0.12, 0.16, 0.025);
  const bitBall = new THREE.SphereGeometry(0.06, 8, 6);
  const flashGeo = new THREE.SphereGeometry(0.18, 10, 8);
  const shockGeo = new THREE.RingGeometry(0.2, 0.34, 28);
  const shoutMap = shoutTexture();

  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
  }

  function cancel() {
    for (const job of jobs) job.cancel?.();
    jobs.length = 0;
    batch = null;
  }

  function place(group, square, color) {
    group.position.copy(squarePos(square));
    group.rotation.set(0, color === 'w' ? Math.PI : 0, 0);
    group.scale.set(1, 1, 1);
    group.userData.sq = square;
    group.userData.color = color;
    group.visible = true;
  }

  function spawn(piece, square) {
    const old = pieces.get(piece.id);
    if (old) boardGroup.remove(old.group);
    const group = makePiece(piece.type, piece.color, square & 7);
    group.userData.id = piece.id;
    boardGroup.add(group);
    place(group, square, piece.color);
    pieces.set(piece.id, { group, type: piece.type, color: piece.color });
    return group;
  }

  function present(state, { face = 'w', drop = false, onReady = null } = {}) {
    cancel();
    for (const rec of pieces.values()) boardGroup.remove(rec.group);
    pieces.clear();
    clearHints();
    boardGroup.rotation.y = face === 'b' ? Math.PI : 0;
    showMarks(boardGroup, face);
    setCheck(null);
    setTrail(null, null);
    const born = [];
    for (let i = 0; i < 64; i++) {
      const piece = state.board[i];
      if (piece) born.push({ piece, square: i, group: spawn(piece, i) });
    }
    if (!drop) {
      if (onReady) onReady();
      return;
    }
    batch = { done: onReady };
    for (const item of born) {
      const delay = (item.square >> 3) * 0.035 + (item.square & 7) * 0.018;
      dropIn(item.group, delay);
    }
  }

  function dropIn(group, delay) {
    const to = group.position.clone();
    const from = to.clone();
    from.y += 2.4;
    group.position.copy(from);
    group.visible = false;
    let t = 0;
    let waiting = delay;
    let shown = false;
    jobs.push({
      step(dt) {
        if (waiting > 0) {
          waiting -= dt;
          if (waiting > 0) return true;
        }
        if (!shown) {
          shown = true;
          group.visible = true;
          group.position.copy(from);
        }
        t += dt;
        const u = Math.min(1, t / 0.4);
        const e = u * u;
        group.position.lerpVectors(from, to, e);
        if (u < 1) return true;
        group.position.copy(to);
        land(group);
        return false;
      },
    });
  }

  function land(group) {
    let t = 0;
    jobs.push({
      step(dt) {
        t += dt;
        const u = Math.min(1, t / 0.16);
        const s = Math.sin(u * Math.PI);
        group.scale.set(1 + s * 0.12, 1 - s * 0.26, 1 + s * 0.12);
        if (u < 1) return true;
        group.scale.set(1, 1, 1);
        return false;
      },
    });
  }

  function play(script, onDone) {
    batch = { done: onDone || null };
    for (const hop of script.hops) enqueueHop(hop);
  }

  function enqueueHop(hop) {
    const rec = pieces.get(hop.id);
    if (!rec) return;
    const group = rec.group;
    const from = squarePos(hop.from);
    const to = squarePos(hop.to);
    const face = hop.color === 'w' ? Math.PI : 0;
    let t = 0;
    let hit = false;
    group.userData.sq = hop.to;
    jobs.push({
      step(dt) {
        t += dt;
        const u = Math.min(1, t / hop.dur);
        const e = ease(u);
        group.position.lerpVectors(from, to, e);
        group.position.y = from.y + Math.sin(e * Math.PI) * hop.height;
        group.rotation.set(e * hop.spin, face, Math.sin(e * Math.PI) * 0.22);
        focusHold = Math.max(focusHold, Math.sin(e * Math.PI) * hop.height * 0.45);
        if (hop.capture && !hit && e >= 0.8) {
          hit = true;
          const dir = new THREE.Vector3(to.x - from.x, 0, to.z - from.z);
          if (dir.lengthSq() < 1e-6) dir.set(0, 0, -1);
          dir.normalize().applyQuaternion(boardGroup.getWorldQuaternion(new THREE.Quaternion()));
          fell(hop.victimId, dir);
          if (onImpact) onImpact();
        }
        if (u < 1) return true;
        group.position.copy(to);
        group.rotation.set(0, face, 0);
        if (hop.promo) {
          const next = spawn({ id: hop.id, type: hop.promo, color: hop.color }, hop.to);
          land(next);
        } else land(group);
        return false;
      },
    });
  }

  function fell(id, worldDir) {
    const rec = pieces.get(id);
    if (!rec) return;
    const mesh = rec.group;
    const world = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    mesh.getWorldPosition(world);
    mesh.getWorldQuaternion(quat);
    boardGroup.remove(mesh);
    scene.add(mesh);
    mesh.position.copy(world);
    mesh.quaternion.copy(quat);
    pieces.delete(id);
    const vel = worldDir.clone().multiplyScalar(3.6);
    vel.y = 5.1;
    const spin = new THREE.Vector3((Math.random() - 0.4) * 9, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 9);
    burst(world, rec.type);
    shout(world);
    shock(mesh.userData.sq);
    shake = 0.42;
    let t = 0;
    jobs.push({
      step(dt) {
        t += dt;
        const u = Math.min(1, t / 0.95);
        vel.y -= 14 * dt;
        mesh.position.addScaledVector(vel, dt);
        mesh.rotation.x += spin.x * dt;
        mesh.rotation.y += spin.y * dt;
        mesh.rotation.z += spin.z * dt;
        const s = Math.max(0.04, 1 - Math.max(0, u - 0.35) * 1.5);
        mesh.scale.setScalar(s);
        if (u < 1) return true;
        scene.remove(mesh);
        return false;
      },
    });
  }

  function burst(pos, type) {
    const colors = {
      P: ['#d8261c', '#f2c014', '#2f9e44', '#2c5f92', '#fff6e4', '#f3b1b6'],
      N: ['#d6e15a', '#f7f4ea', '#ee9c22', '#f3b1b6'],
      B: ['#c33b28', '#f0d34a', '#1a120c', '#f6e4bd', '#f3b1b6'],
      R: ['#c33b28', '#e6c63a', '#2f7d3a', '#2c5f92', '#1a120c', '#f4efe4'],
      Q: ['#fff6e4', '#b73c28', '#e6c63a', '#2c5f92', '#f3b1b6'],
      K: ['#ee9c22', '#f6e4bd', '#3a2014', '#b73c28', '#f3b1b6'],
    }[type] || ['#f6e4bd'];
    const flat = type === 'P' || type === 'Q';
    const bits = [];
    for (let i = 0; i < 16; i++) {
      const color = colors[i % colors.length];
      const material = new THREE.MeshBasicMaterial({ color, transparent: true });
      const mesh = new THREE.Mesh(flat && i % 2 === 0 ? bitBox : bitBall, material);
      mesh.position.copy(pos);
      mesh.position.y += 0.4;
      const vel = new THREE.Vector3((Math.random() - 0.5) * 3.4, 2 + Math.random() * 3.2, (Math.random() - 0.5) * 3.4);
      scene.add(mesh);
      bits.push({ mesh, material, vel });
    }
    const flashMat = new THREE.MeshBasicMaterial({ color: '#fff6e4', transparent: true });
    const flash = new THREE.Mesh(flashGeo, flashMat);
    flash.position.copy(pos);
    flash.position.y += 0.45;
    scene.add(flash);
    let t = 0;
    jobs.push({
      step(dt) {
        t += dt;
        const u = Math.min(1, t / 0.85);
        for (const bit of bits) {
          bit.vel.y -= 11 * dt;
          bit.mesh.position.addScaledVector(bit.vel, dt);
          bit.mesh.rotation.x += dt * 7;
          bit.mesh.rotation.y += dt * 5;
          bit.material.opacity = 1 - u;
        }
        flash.scale.setScalar(1 + u * 7);
        flashMat.opacity = 0.85 * (1 - u);
        if (u < 1) return true;
        for (const bit of bits) {
          scene.remove(bit.mesh);
          bit.material.dispose();
        }
        scene.remove(flash);
        flashMat.dispose();
        return false;
      },
    });
  }

  function shout(pos) {
    const material = new THREE.SpriteMaterial({ map: shoutMap, transparent: true, depthWrite: false });
    const sprite = new THREE.Sprite(material);
    sprite.position.copy(pos);
    sprite.position.y += 1.25;
    sprite.scale.set(2.2, 0.55, 1);
    scene.add(sprite);
    const y0 = sprite.position.y;
    let t = 0;
    jobs.push({
      step(dt) {
        t += dt;
        const u = Math.min(1, t / 0.95);
        sprite.position.y = y0 + u * 0.85;
        material.opacity = u < 0.65 ? 1 : 1 - (u - 0.65) / 0.35;
        if (u < 1) return true;
        scene.remove(sprite);
        material.dispose();
        return false;
      },
    });
  }

  function shock(square) {
    if (square == null) return;
    const material = new THREE.MeshBasicMaterial({
      color: '#fff0cc', transparent: true, side: THREE.DoubleSide, depthWrite: false,
    });
    const ringMesh = new THREE.Mesh(shockGeo, material);
    ringMesh.rotation.x = -Math.PI / 2;
    const p = squarePos(square);
    ringMesh.position.set(p.x, 0.12, p.z);
    ringMesh.raycast = () => {};
    boardGroup.add(ringMesh);
    let t = 0;
    jobs.push({
      step(dt) {
        t += dt;
        const u = Math.min(1, t / 0.38);
        const s = 0.4 + u * 2.4;
        ringMesh.scale.set(s, s, s);
        material.opacity = 0.85 * (1 - u);
        if (u < 1) return true;
        boardGroup.remove(ringMesh);
        material.dispose();
        return false;
      },
    });
  }

  function clearHints() {
    selectedRing.visible = false;
    for (const m of moveHints) m.visible = false;
    for (const m of capHints) m.visible = false;
  }

  function showHints(from, moves) {
    clearHints();
    if (from == null) return;
    const at = squarePos(from);
    selectedRing.position.set(at.x, 0.12, at.z);
    selectedRing.visible = true;
    let mi = 0;
    let ci = 0;
    for (const move of moves) {
      const p = squarePos(move.to);
      if (move.capture && ci < capHints.length) {
        capHints[ci].position.set(p.x, 0.13, p.z);
        capHints[ci].visible = true;
        ci += 1;
      } else if (mi < moveHints.length) {
        moveHints[mi].position.set(p.x, 0.08, p.z);
        moveHints[mi].visible = true;
        mi += 1;
      }
    }
  }

  function setTrail(from, to) {
    trails[0].visible = from != null;
    trails[1].visible = to != null;
    if (from != null) {
      const a = squarePos(from);
      trails[0].position.set(a.x, 0.07, a.z);
    }
    if (to != null) {
      const b = squarePos(to);
      trails[1].position.set(b.x, 0.07, b.z);
    }
  }

  function setCheck(square) {
    checkRing.visible = square != null;
    if (square == null) return;
    const p = squarePos(square);
    checkRing.position.set(p.x, 0.11, p.z);
  }

  function pick(ev) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(boardGroup.children, true);
    for (const hit of hits) {
      let obj = hit.object;
      while (obj && obj !== boardGroup) {
        if (obj.userData && obj.userData.sq != null) return obj.userData.sq;
        obj = obj.parent;
      }
    }
    return null;
  }

  function aim(dt) {
    focusHold = THREE.MathUtils.damp(focusHold, 0, 2.4, dt);
    phi = THREE.MathUtils.damp(phi, phiTarget, 5, dt);
    theta = THREE.MathUtils.damp(theta, thetaTarget, 6, dt);
    dist = THREE.MathUtils.damp(dist, distTarget, 5, dt);
    const y = dist * Math.cos(phi);
    const s = dist * Math.sin(phi);
    camera.position.set(s * Math.sin(theta), y, s * Math.cos(theta));
    if (shake > 0.001) {
      camera.position.x += (Math.random() - 0.5) * shake;
      camera.position.y += (Math.random() - 0.5) * shake * 0.55;
      camera.position.z += (Math.random() - 0.5) * shake;
      shake *= Math.exp(-3.2 * dt);
    }
    camera.lookAt(0, 0.35 + focusHold, 0);
  }

  function frame(dt) {
    clock += dt;
    const step = Math.min(0.05, dt);
    for (let i = jobs.length - 1; i >= 0; i--) {
      if (!jobs[i].step(step)) jobs.splice(i, 1);
    }
    if (checkRing.visible) checkRing.material.opacity = 0.4 + Math.sin(clock * 7) * 0.28;
    aim(step);
    renderer.render(scene, camera);
    if (batch && jobs.length === 0) {
      const done = batch.done;
      batch = null;
      if (done) done();
    }
  }

  function busy() {
    return jobs.length > 0;
  }

  function toggleTop() {
    phiTarget = phiTarget < 0.45 ? 0.98 : 0.2;
    thetaTarget = phiTarget < 0.45 ? thetaTarget : 0.28;
  }

  canvas.addEventListener('pointerdown', (ev) => {
    pointerId = ev.pointerId;
    try { canvas.setPointerCapture?.(ev.pointerId); } catch { /* clique sintético não captura o ponteiro */ }
    moved = false;
    startX = ev.clientX;
    startY = ev.clientY;
    lastX = ev.clientX;
    lastY = ev.clientY;
  });
  canvas.addEventListener('pointermove', (ev) => {
    if (pointerId !== ev.pointerId) {
      if (pointerId == null) hover(ev);
      return;
    }
    const dx = ev.clientX - lastX;
    const dy = ev.clientY - lastY;
    if ((ev.clientX - startX) ** 2 + (ev.clientY - startY) ** 2 > 25) moved = true;
    if (moved) {
      thetaTarget -= dx * 0.007;
      theta = thetaTarget;
      phiTarget = THREE.MathUtils.clamp(phiTarget - dy * 0.005, 0.18, 1.25);
      phi = phiTarget;
      hoverRing.visible = false;
    }
    lastX = ev.clientX;
    lastY = ev.clientY;
  });
  canvas.addEventListener('pointerup', (ev) => {
    if (pointerId !== ev.pointerId) return;
    pointerId = null;
    if (!moved && onPick && !busy()) onPick(pick(ev));
  });
  canvas.addEventListener('pointerleave', () => { hoverRing.visible = false; });
  canvas.addEventListener('wheel', (ev) => {
    ev.preventDefault();
    distTarget = THREE.MathUtils.clamp(distTarget + ev.deltaY * 0.008, 8, 22);
  }, { passive: false });
  canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());
  window.addEventListener('resize', resize);
  resize();

  function hover(ev) {
    if (busy()) {
      hoverRing.visible = false;
      return;
    }
    const sq = pick(ev);
    hoverRing.visible = sq != null;
    if (sq == null) return;
    const p = squarePos(sq);
    hoverRing.position.set(p.x, 0.1, p.z);
  }

  return { present, play, frame, busy, showHints, clearHints, setTrail, setCheck, toggleTop, resize };
}

function ring(inner, outer, color) {
  const mesh = new THREE.Mesh(
    new THREE.RingGeometry(inner, outer, 28),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.visible = false;
  mesh.raycast = () => {};
  return mesh;
}

function disc(radius, color, opacity) {
  const mesh = new THREE.Mesh(
    new THREE.CircleGeometry(radius, 22),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.visible = false;
  mesh.raycast = () => {};
  return mesh;
}

function shoutTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const x = c.getContext('2d');
  x.clearRect(0, 0, 512, 128);
  x.font = '700 64px Impact, Arial Black, sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.lineWidth = 14;
  x.strokeStyle = '#2a1408';
  x.strokeText('VIROU BACON', 256, 68);
  x.fillStyle = '#f6e4bd';
  x.fillText('VIROU BACON', 256, 68);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function buildYard(scene) {
  const grass = new THREE.Mesh(
    new THREE.CircleGeometry(36, 48),
    new THREE.MeshStandardMaterial({ color: '#6f9a45', roughness: 1 }),
  );
  grass.rotation.x = -Math.PI / 2;
  grass.position.y = -0.9;
  grass.receiveShadow = true;
  const dirt = new THREE.Mesh(
    new THREE.CircleGeometry(7.2, 32),
    new THREE.MeshStandardMaterial({ color: '#8d6a3f', roughness: 1 }),
  );
  dirt.rotation.x = -Math.PI / 2;
  dirt.position.y = -0.88;
  dirt.receiveShadow = true;
  scene.add(grass, dirt);

  const wall = new THREE.Mesh(new THREE.BoxGeometry(6.4, 3, 3.6), new THREE.MeshStandardMaterial({ color: '#8d3b32', roughness: 0.8 }));
  wall.position.set(-9.5, 0.6, -13);
  wall.castShadow = true;
  wall.receiveShadow = true;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.3, 1.7, 4), new THREE.MeshStandardMaterial({ color: '#6b442c', roughness: 0.85 }));
  roof.position.set(-9.5, 2.7, -13);
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  scene.add(wall, roof);

  for (const [x, z] of [[8.5, -8], [-6.5, 7.5]]) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.3, 8), new THREE.MeshStandardMaterial({ color: '#6b442c', roughness: 0.9 }));
    trunk.position.set(x, -0.2, z);
    const leaves = new THREE.Mesh(new THREE.SphereGeometry(1.05, 12, 10), new THREE.MeshStandardMaterial({ color: '#3f7a32', roughness: 0.9 }));
    leaves.position.set(x, 0.9, z);
    trunk.castShadow = leaves.castShadow = true;
    scene.add(trunk, leaves);
  }
}

function buildTable(group) {
  const wood = new THREE.MeshStandardMaterial({ color: '#6b442c', roughness: 0.78 });
  const frame = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.22, 9.5), wood);
  frame.position.y = -0.11;
  frame.receiveShadow = true;
  frame.castShadow = true;
  group.add(frame);
  for (const [x, z] of [[-4.2, -4.2], [4.2, -4.2], [-4.2, 4.2], [4.2, 4.2]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.7, 0.28), wood);
    leg.position.set(x, -0.55, z);
    leg.castShadow = true;
    group.add(leg);
  }
  const light = new THREE.MeshStandardMaterial({ color: '#f3d7a1', roughness: 0.86 });
  const dark = new THREE.MeshStandardMaterial({ color: '#7a3e2e', roughness: 0.86 });
  const geo = new THREE.BoxGeometry(0.92, 0.05, 0.92);
  for (let i = 0; i < 64; i++) {
    const file = i & 7;
    const rank = i >> 3;
    const mesh = new THREE.Mesh(geo, (file + rank) % 2 === 0 ? dark : light);
    const p = squarePos(i);
    mesh.position.set(p.x, 0.025, p.z);
    mesh.receiveShadow = true;
    mesh.userData.sq = i;
    group.add(mesh);
  }
  const files = 'abcdefgh';
  const marks = { near: [], far: [], left: [], right: [] };
  for (let f = 0; f < 8; f++) {
    const near = label(files[f]);
    near.position.set(f - 3.5, 0.02, 4.4);
    const far = label(files[f]);
    far.position.set(f - 3.5, 0.02, -4.4);
    far.rotation.z = Math.PI;
    marks.near.push(near);
    marks.far.push(far);
    group.add(near, far);
  }
  for (let r = 0; r < 8; r++) {
    const left = label(String(r + 1));
    left.position.set(-4.4, 0.02, 3.5 - r);
    const right = label(String(r + 1));
    right.position.set(4.4, 0.02, 3.5 - r);
    right.rotation.z = Math.PI;
    marks.left.push(left);
    marks.right.push(right);
    group.add(left, right);
  }
  group.userData.marks = marks;
}

function showMarks(group, face) {
  const marks = group.userData.marks;
  if (!marks) return;
  const white = face !== 'b';
  for (const mesh of marks.near) mesh.visible = white;
  for (const mesh of marks.left) mesh.visible = white;
  for (const mesh of marks.far) mesh.visible = !white;
  for (const mesh of marks.right) mesh.visible = !white;
}

function label(text) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const x = c.getContext('2d');
  x.clearRect(0, 0, 128, 128);
  x.fillStyle = '#f6e4bd';
  x.font = '700 78px Impact, Arial Black, sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(text, 64, 70);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.42),
    new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.raycast = () => {};
  return mesh;
}
