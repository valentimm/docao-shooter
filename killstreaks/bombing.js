// ============================================================
//  Killstreak: Voo do Galinheiro · id: 'bombing'
//  Avião agrícola sobrevoa devagar uma linha escolhida no tablet
//  e solta uma fileira pesada de bombas ao longo dela.
// ============================================================
import { BOMBING, KS_KILL_NAME } from '../shared/killstreaks.js';
import { openTacticalTarget } from './tactical-map.js?v=notebook-mapa';

export function makeFarmPlane(THREE, toon, outline, palette) {
  const g = new THREE.Group();
  const add = (geo, col, x, y, z) => {
    const m = new THREE.Mesh(geo, toon(col));
    m.position.set(x, y, z);
    g.add(m);
    outline(m, 0.02);
    return m;
  };
  // Fuselagem low-poly apontando pro -Z
  add(new THREE.BoxGeometry(1.05, 0.85, 4.4), palette.body, 0, 0, 0);
  add(new THREE.BoxGeometry(0.85, 0.55, 1.3), palette.nose, 0, -0.05, -2.55);
  // Cabine
  add(new THREE.BoxGeometry(0.75, 0.48, 1.15), 0x8cd3f5, 0, 0.55, -0.2);
  // Asas principais (biplano/monoplano robusto de fazenda)
  add(new THREE.BoxGeometry(6.4, 0.14, 1.25), palette.wing, 0, 0.25, -0.45);
  add(new THREE.BoxGeometry(2.3, 0.12, 0.65), palette.wing, 0, 0.2, 2.05);
  // Cauda vertical
  add(new THREE.BoxGeometry(0.14, 1.15, 0.85), palette.accent, 0, 0.72, 1.95);
  // Hélice giratória na frente
  const prop = new THREE.Group();
  prop.position.set(0, -0.05, -3.28);
  const b1 = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.14, 0.06), toon(0x23201e));
  const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.65, 0.06), toon(0x23201e));
  prop.add(b1, b2);
  g.add(prop);
  g.userData.prop = prop;
  g.scale.setScalar(1.85);
  return g;
}

function makeBombMesh(THREE, toon, outline) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), toon(0x2b2724));
  body.scale.set(0.88, 0.88, 1.65);
  outline(body, 0.016);
  g.add(body);
  // Faixas de aviso vermelha e amarela
  const stripeRed = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.14, 10), toon(0xe63946));
  stripeRed.rotation.x = Math.PI / 2;
  stripeRed.position.z = -0.08;
  g.add(stripeRed);
  const stripeGold = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.1, 10), toon(0xf2b33d));
  stripeGold.rotation.x = Math.PI / 2;
  stripeGold.position.z = 0.1;
  g.add(stripeGold);
  // 4 aletas estabilizadoras em cruz
  for (let i = 0; i < 4; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.34, 0.28), toon(0x4a433d));
    fin.position.z = 0.48;
    fin.rotation.z = (i * Math.PI) / 2;
    g.add(fin);
  }
  const flare = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xffc857 })
  );
  flare.position.z = 0.62;
  g.add(flare);
  g.userData.flare = flare;
  g.scale.setScalar(1.55);
  return g;
}

function makeStripRing(THREE, radius, color) {
  const g = new THREE.Group();
  const rim = new THREE.Mesh(
    new THREE.RingGeometry(radius * 0.84, radius, 40),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })
  );
  const fill = new THREE.Mesh(
    new THREE.CircleGeometry(radius * 0.84, 32),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false })
  );
  rim.rotation.x = -Math.PI / 2;
  fill.rotation.x = -Math.PI / 2;
  g.add(rim, fill);
  return g;
}

export function createBombingController(ctx) {
  const planes = [];
  const bombs = [];
  const scorches = [];
  let impacts = 0;
  let runs = 0;

  function addScorch(pos) {
    const m = new ctx.THREE.Mesh(
      new ctx.THREE.CircleGeometry(4.2, 20),
      new ctx.THREE.MeshBasicMaterial({ color: 0x1a130e, transparent: true, opacity: 0.62, depthWrite: false })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(pos.x, pos.y + 0.05, pos.z);
    ctx.scene.add(m);
    scorches.push({ mesh: m, born: ctx.getTime(), life: 9 });
  }

  function launchLine(center, dir, owner = ctx.getPlayer()) {
    if (!center || !dir || !owner) return false;
    const len = Math.hypot(dir.x, dir.z) || 1;
    const dx = dir.x / len, dz = dir.z / len;
    const halfSpan = 56;
    const startPos = new ctx.V3(center.x - dx * halfSpan, BOMBING.planeHeight, center.z - dz * halfSpan);
    const endPos = new ctx.V3(center.x + dx * halfSpan, BOMBING.planeHeight, center.z + dz * halfSpan);

    const mesh = makeFarmPlane(ctx.THREE, ctx.toon, ctx.outline, {
      body: 0xd99b26,
      nose: 0x3a3530,
      wing: 0xb83b2a,
      accent: 0xf4e3b2,
    });
    mesh.position.copy(startPos);
    mesh.lookAt(endPos);
    ctx.scene.add(mesh);

    // Pontos de bomba ao longo da linha escolhida
    const drops = [];
    const n = BOMBING.bombs;
    for (let i = 0; i < n; i++) {
      const t = n > 1 ? (i / (n - 1)) - 0.5 : 0;
      const bx = center.x + dx * t * BOMBING.stripLen;
      const bz = center.z + dz * t * BOMBING.stripLen;
      const by = ctx.groundAt(bx, bz, 12);
      const ring = makeStripRing(ctx.THREE, BOMBING.radius * 0.72, 0xff6b35);
      ring.position.set(bx, by + 0.08, bz);
      ctx.scene.add(ring);
      drops.push({
        distFromStart: halfSpan + t * BOMBING.stripLen,
        x: bx, y: by + 0.15, z: bz,
        ring, dropped: false,
      });
    }

    planes.push({
      owner, mesh, pos: startPos.clone(), dir: new ctx.V3(dx, 0, dz),
      traveled: 0, totalDist: halfSpan * 2, drops, nextSmoke: 0,
    });
    runs++;
    ctx.playTone('sawtooth', 120, 78, 0.7, 0.1);
    ctx.flashMsg('Voo do Galinheiro sobrevoando!');
    return true;
  }

  function start() {
    const map = ctx.getMap();
    const p = ctx.getPlayer();
    if (!map || !p || !p.alive) return false;
    ctx.releasePointerForMap();
    openTacticalTarget({
      mode: 'line',
      stripLen: BOMBING.stripLen,
      accent: '#ff7847',
      title: 'VOO DO GALINHEIRO',
      map,
      player: p,
      enemies: ctx.getVisibleEnemyDots(),
    }).then(({ center, dir }) => {
      launchLine(center, dir, p);
      ctx.relockPointerAfterMap();
    }).catch(() => {
      ctx.refundStreak('bombing');
      ctx.relockPointerAfterMap();
    });
    return true;
  }

  function update(dt) {
    const now = ctx.getTime();
    for (let i = planes.length - 1; i >= 0; i--) {
      const pl = planes[i];
      const step = BOMBING.planeSpeed * dt;
      pl.pos.addScaledVector(pl.dir, step);
      pl.traveled += step;
      pl.mesh.position.copy(pl.pos);
      pl.mesh.rotation.z = Math.sin(now * 2.4) * 0.05;
      if (pl.mesh.userData.prop) pl.mesh.userData.prop.rotation.z += dt * 32;

      if (now >= pl.nextSmoke) {
        pl.nextSmoke = now + 0.12;
        ctx.spawnSmoke(pl.pos.clone().addScaledVector(pl.dir, -3.2), 0xebe6dd, 1.05);
      }

      for (const d of pl.drops) {
        if (d.ring) {
          const pulse = 0.94 + Math.sin(now * 11 + d.distFromStart) * 0.06;
          d.ring.scale.set(pulse, pulse, pulse);
        }
        if (!d.dropped && pl.traveled >= d.distFromStart - 3.5) {
          d.dropped = true;
          const bMesh = makeBombMesh(ctx.THREE, ctx.toon, ctx.outline);
          const bStart = new ctx.V3(pl.pos.x, pl.pos.y - 1.4, pl.pos.z);
          const target = new ctx.V3(d.x, d.y, d.z);
          bMesh.position.copy(bStart);
          bMesh.lookAt(target);
          ctx.scene.add(bMesh);
          ctx.playIncoming(target);
          bombs.push({
            owner: pl.owner,
            mesh: bMesh,
            ring: d.ring,
            pos: bStart,
            target,
            dir: target.clone().sub(bStart).normalize(),
            born: now,
            nextSmoke: now,
          });
        }
      }

      if (pl.traveled >= pl.totalDist) {
        for (const d of pl.drops) {
          if (!d.dropped && d.ring) ctx.scene.remove(d.ring);
        }
        ctx.scene.remove(pl.mesh);
        planes.splice(i, 1);
      }
    }

    for (let i = bombs.length - 1; i >= 0; i--) {
      const b = bombs[i];
      const step = BOMBING.bombSpeed * dt;
      const dist = b.pos.distanceTo(b.target);
      if (b.mesh.userData.flare) b.mesh.userData.flare.scale.setScalar(0.8 + Math.random() * 0.5);
      if (now >= b.nextSmoke) {
        b.nextSmoke = now + 0.07;
        ctx.spawnSmoke(b.pos.clone(), 0x4a4038, 0.55);
      }
      if (dist <= step + 0.45 || now - b.born > 5.5) {
        ctx.blast(b.target.clone(), b.owner, {
          radius: BOMBING.radius,
          maxDmg: BOMBING.maxDmg,
          selfMul: BOMBING.selfMul,
          knock: BOMBING.knock,
          lift: BOMBING.lift,
          label: KS_KILL_NAME.bombing,
          noReward: true,
        });
        ctx.flashLight(new ctx.V3(b.target.x, b.target.y + 1.8, b.target.z), 0xff7b24, 34, 22, 0.35);
        ctx.spawnSmoke(new ctx.V3(b.target.x, b.target.y + 1.4, b.target.z), 0x2b241f, 1.5);
        addScorch(b.target);
        impacts++;
        ctx.scene.remove(b.mesh);
        if (b.ring) ctx.scene.remove(b.ring);
        bombs.splice(i, 1);
        continue;
      }
      b.pos.addScaledVector(b.dir, step);
      b.mesh.position.copy(b.pos);
    }

    for (let i = scorches.length - 1; i >= 0; i--) {
      const sc = scorches[i];
      const age = now - sc.born;
      if (age >= sc.life) {
        ctx.scene.remove(sc.mesh);
        scorches.splice(i, 1);
      } else {
        sc.mesh.material.opacity = 0.62 * (1 - age / sc.life);
      }
    }
  }

  function clear() {
    for (const pl of planes) {
      for (const d of pl.drops) if (!d.dropped && d.ring) ctx.scene.remove(d.ring);
      ctx.scene.remove(pl.mesh);
    }
    planes.length = 0;
    for (const b of bombs) {
      ctx.scene.remove(b.mesh);
      if (b.ring) ctx.scene.remove(b.ring);
    }
    bombs.length = 0;
    for (const sc of scorches) ctx.scene.remove(sc.mesh);
    scorches.length = 0;
  }

  return {
    start,
    launchLine,
    update,
    clear,
    getState: () => ({
      activePlanes: planes.length,
      activeBombs: bombs.length,
      impacts,
      runs,
    }),
  };
}
