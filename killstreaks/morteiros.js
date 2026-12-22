// ============================================================
//  Killstreak: Morteiros do Celeiro (Morteiros) · id: 'morteiros'
//  Sequência de morteiros caindo em 3 áreas apontadas no mapa.
// ============================================================
import { MORTEIROS, KS_KILL_NAME } from '../shared/killstreaks.js';
import { openTacticalTarget } from './tactical-map.js';

function makeMortarShell(THREE, toon, outline) {
  const g = new THREE.Group();
  // Corpo de ferro fundido estilo celeiro + faixa amarela
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.9, 10), toon(0x3a3734));
  body.rotation.x = Math.PI / 2;
  outline(body, 0.015);
  g.add(body);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.36, 10), toon(0xd93b2b));
  nose.rotation.x = -Math.PI / 2;
  nose.position.z = -0.62;
  outline(nose, 0.012);
  g.add(nose);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.14, 10), toon(0xf2c94c));
  band.rotation.x = Math.PI / 2;
  band.position.z = -0.05;
  g.add(band);
  // Aletas traseiras
  for (let i = 0; i < 4; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.26, 0.24), toon(0x282523));
    fin.position.z = 0.48;
    fin.rotation.z = (i * Math.PI) / 2;
    g.add(fin);
  }
  const flame = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xffd27a })
  );
  flame.position.z = 0.62;
  g.add(flame);
  g.scale.setScalar(1.35);
  g.userData.flame = flame;
  return g;
}

function makeWarningRing(THREE, radius, color) {
  const g = new THREE.Group();
  const rim = new THREE.Mesh(
    new THREE.RingGeometry(radius * 0.86, radius, 48),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.88, side: THREE.DoubleSide, depthWrite: false })
  );
  const fill = new THREE.Mesh(
    new THREE.CircleGeometry(radius * 0.86, 36),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })
  );
  rim.rotation.x = -Math.PI / 2;
  fill.rotation.x = -Math.PI / 2;
  g.add(rim);
  g.add(fill);
  return g;
}

export function createMorteirosController(ctx) {
  const pending = [];
  const shells = [];
  const scorches = [];
  let impacts = 0;
  let launched = 0;

  function spawnShell(spot, owner) {
    const y = ctx.groundAt(spot.x, spot.z, 12);
    const target = new ctx.V3(spot.x, y + 0.15, spot.z);
    const start = new ctx.V3(
      spot.x + (Math.random() - 0.5) * 14,
      y + MORTEIROS.startHeight,
      spot.z + (Math.random() - 0.5) * 14
    );
    const dir = target.clone().sub(start).normalize();
    const mesh = makeMortarShell(ctx.THREE, ctx.toon, ctx.outline);
    mesh.position.copy(start);
    mesh.lookAt(target);
    ctx.scene.add(mesh);

    const ring = makeWarningRing(ctx.THREE, MORTEIROS.radius, 0xff5233);
    ring.position.set(target.x, y + 0.08, target.z);
    ctx.scene.add(ring);

    ctx.playIncoming(target);
    shells.push({
      owner, pos: start, dir, target, mesh, ring,
      born: ctx.getTime(), nextSmoke: 0,
    });
  }

  function addScorch(pos) {
    const m = new ctx.THREE.Mesh(
      new ctx.THREE.CircleGeometry(3.2, 18),
      new ctx.THREE.MeshBasicMaterial({ color: 0x1a1512, transparent: true, opacity: 0.55, depthWrite: false })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(pos.x, pos.y + 0.05, pos.z);
    ctx.scene.add(m);
    scorches.push({ mesh: m, born: ctx.getTime(), life: 8 });
  }

  function launchAt(spots, owner = ctx.getPlayer()) {
    if (!Array.isArray(spots) || !spots.length || !owner) return false;
    const now = ctx.getTime();
    const map = ctx.getMap();
    const halfX = map ? Math.abs(map.size[0] || 24) - 1.5 : 22;
    const halfZ = map ? Math.abs(map.size[1] || 24) - 1.5 : 22;
    let idx = 0;
    for (let salvo = 0; salvo < MORTEIROS.salvos; salvo++) {
      for (const base of spots) {
        const ang = Math.random() * Math.PI * 2;
        const r = salvo === 0 ? 0.6 : Math.random() * MORTEIROS.scatter;
        const x = Math.max(-halfX, Math.min(halfX, base.x + Math.cos(ang) * r));
        const z = Math.max(-halfZ, Math.min(halfZ, base.z + Math.sin(ang) * r));
        pending.push({
          at: now + MORTEIROS.delay + idx * MORTEIROS.interval,
          spot: { x, z },
          owner,
        });
        idx++;
      }
    }
    launched++;
    ctx.flashMsg('Morteiros do Celeiro a caminho!');
    return true;
  }

  function start() {
    const map = ctx.getMap();
    const p = ctx.getPlayer();
    if (!map || !p || !p.alive) return false;
    ctx.releasePointerForMap();
    openTacticalTarget({
      mode: 'points',
      count: MORTEIROS.count,
      radius: MORTEIROS.radius,
      accent: '#ff5233',
      title: 'MORTEIROS DO CELEIRO (MORTEIROS)',
      map,
      player: p,
      enemies: ctx.getVisibleEnemyDots(),
    }).then((spots) => {
      launchAt(spots, p);
      ctx.relockPointerAfterMap();
    }).catch(() => {
      ctx.refundStreak('morteiros');
      ctx.relockPointerAfterMap();
    });
    return true;
  }

  function update(dt) {
    const now = ctx.getTime();
    for (let i = pending.length - 1; i >= 0; i--) {
      if (now >= pending[i].at) {
        const item = pending.splice(i, 1)[0];
        spawnShell(item.spot, item.owner);
      }
    }
    for (let i = shells.length - 1; i >= 0; i--) {
      const s = shells[i];
      const step = MORTEIROS.fallSpeed * dt;
      const dist = s.pos.distanceTo(s.target);
      const pulse = 0.94 + Math.sin(now * 14) * 0.06;
      s.ring.scale.set(pulse, pulse, pulse);
      if (s.mesh.userData.flame) s.mesh.userData.flame.scale.setScalar(0.8 + Math.random() * 0.5);
      if (dist <= step + 0.35 || now - s.born > 4) {
        ctx.blast(s.target.clone(), s.owner, {
          radius: MORTEIROS.radius,
          maxDmg: MORTEIROS.maxDmg,
          selfMul: MORTEIROS.selfMul,
          knock: MORTEIROS.knock,
          lift: MORTEIROS.lift,
          label: KS_KILL_NAME.morteiros,
          noReward: true,
        });
        addScorch(s.target);
        impacts++;
        ctx.scene.remove(s.mesh);
        ctx.scene.remove(s.ring);
        shells.splice(i, 1);
        continue;
      }
      s.pos.addScaledVector(s.dir, step);
      s.mesh.position.copy(s.pos);
      if (now >= s.nextSmoke) {
        s.nextSmoke = now + 0.09;
        ctx.spawnSmoke(s.pos.clone(), 0xe0d8cc, 0.7);
      }
    }
    for (let i = scorches.length - 1; i >= 0; i--) {
      const sc = scorches[i];
      const age = now - sc.born;
      if (age >= sc.life) {
        ctx.scene.remove(sc.mesh);
        scorches.splice(i, 1);
      } else if (age > sc.life - 2) {
        sc.mesh.material.opacity = 0.55 * (1 - (age - (sc.life - 2)) / 2);
      }
    }
  }

  function clear() {
    pending.length = 0;
    for (const s of shells) { ctx.scene.remove(s.mesh); ctx.scene.remove(s.ring); }
    shells.length = 0;
    for (const sc of scorches) ctx.scene.remove(sc.mesh);
    scorches.length = 0;
  }

  return {
    start,
    launchAt,
    update,
    clear,
    getState: () => ({
      pending: pending.length,
      activeShells: shells.length,
      impacts,
      launched,
    }),
  };
}
