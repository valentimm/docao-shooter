// ============================================================
//  Killstreak: Churrasco Aéreo (Napalm Strike) · id: 'napalm'
//  Avião solta napalm numa linha, deixando fogo no chão que
//  causa dano contínuo (DoT) a quem passa.
// ============================================================
import { NAPALM, KS_KILL_NAME } from '../shared/killstreaks.js';
import { openTacticalTarget } from './tactical-map.js';
import { makeFarmPlane } from './bombing.js';

function makeCanister(THREE, toon, outline) {
  const g = new THREE.Group();
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.72, 10), toon(0xff6b1a));
  c.rotation.x = Math.PI / 2;
  outline(c, 0.015);
  g.add(c);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), toon(0xffd24c));
  cap.position.z = -0.36;
  g.add(cap);
  return g;
}

function makeFirePatch(THREE, radius) {
  const g = new THREE.Group();
  const scorch = new THREE.Mesh(
    new THREE.CircleGeometry(radius * 0.92, 20),
    new THREE.MeshBasicMaterial({ color: 0x1e110a, transparent: true, opacity: 0.72, depthWrite: false })
  );
  scorch.rotation.x = -Math.PI / 2;
  scorch.position.y = 0.04;
  g.add(scorch);

  const glow = new THREE.Mesh(
    new THREE.CircleGeometry(radius * 0.72, 18),
    new THREE.MeshBasicMaterial({ color: 0xff5a12, transparent: true, opacity: 0.36, depthWrite: false })
  );
  glow.rotation.x = -Math.PI / 2;
  glow.position.y = 0.06;
  g.add(glow);

  const flames = [];
  const colors = [0xff3b0a, 0xff7b14, 0xffc83b];
  for (let i = 0; i < 9; i++) {
    const ang = (i / 9) * Math.PI * 2 + (i % 2) * 0.35;
    const dist = i === 0 ? 0 : (0.28 + (i % 3) * 0.22) * radius;
    const h = 1.05 + (i % 3) * 0.45;
    const r = 0.42 + (i % 2) * 0.22;
    const mat = new THREE.MeshBasicMaterial({ color: colors[i % colors.length], transparent: true, opacity: 0.9 });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), mat);
    cone.position.set(Math.cos(ang) * dist, h * 0.48, Math.sin(ang) * dist);
    g.add(cone);
    flames.push({ mesh: cone, baseH: h, phase: i * 1.37 });
  }
  g.userData.flames = flames;
  g.userData.scorch = scorch;
  g.userData.glow = glow;
  return g;
}

export function createNapalmController(ctx) {
  const planes = [];
  const canisters = [];
  const fires = [];
  let burnTicks = 0;
  let strikes = 0;

  function spawnFireZone(pos, owner) {
    const y = ctx.groundAt(pos.x, pos.z, 12);
    const mesh = makeFirePatch(ctx.THREE, NAPALM.fireRadius);
    mesh.position.set(pos.x, y, pos.z);
    ctx.scene.add(mesh);
    ctx.flashLight(new ctx.V3(pos.x, y + 1.2, pos.z), 0xff7a1a, 24, 14, 0.5);
    fires.push({
      owner,
      pos: new ctx.V3(pos.x, y, pos.z),
      mesh,
      born: ctx.getTime(),
      until: ctx.getTime() + NAPALM.fireDuration,
      nextTick: ctx.getTime() + 0.12,
      nextEmber: ctx.getTime(),
    });
  }

  function launchLine(center, dir, owner = ctx.getPlayer()) {
    if (!center || !dir || !owner) return false;
    const len = Math.hypot(dir.x, dir.z) || 1;
    const dx = dir.x / len, dz = dir.z / len;
    const halfSpan = 56;
    const startPos = new ctx.V3(center.x - dx * halfSpan, NAPALM.planeHeight, center.z - dz * halfSpan);
    const endPos = new ctx.V3(center.x + dx * halfSpan, NAPALM.planeHeight, center.z + dz * halfSpan);

    const mesh = makeFarmPlane(ctx.THREE, ctx.toon, ctx.outline, {
      body: 0xc92a1e,
      nose: 0x241d1a,
      wing: 0xff8c24,
      accent: 0xffd24c,
    });
    mesh.position.copy(startPos);
    mesh.lookAt(endPos);
    ctx.scene.add(mesh);

    const drops = [];
    const n = NAPALM.canisters;
    for (let i = 0; i < n; i++) {
      const t = n > 1 ? (i / (n - 1)) - 0.5 : 0;
      const fx = center.x + dx * t * NAPALM.stripLen;
      const fz = center.z + dz * t * NAPALM.stripLen;
      const fy = ctx.groundAt(fx, fz, 12);
      drops.push({
        distFromStart: halfSpan + t * NAPALM.stripLen,
        x: fx, y: fy + 0.1, z: fz, dropped: false,
      });
    }

    planes.push({
      owner, mesh, pos: startPos.clone(), dir: new ctx.V3(dx, 0, dz),
      traveled: 0, totalDist: halfSpan * 2, drops, nextSmoke: 0,
    });
    strikes++;
    ctx.playTone('sawtooth', 165, 110, 0.45, 0.09);
    ctx.flashMsg('Churrasco Aéreo (Napalm Strike) a caminho!');
    return true;
  }

  function start() {
    const map = ctx.getMap();
    const p = ctx.getPlayer();
    if (!map || !p || !p.alive) return false;
    ctx.releasePointerForMap();
    openTacticalTarget({
      mode: 'line',
      stripLen: NAPALM.stripLen,
      accent: '#ff9a2e',
      title: 'CHURRASCO AÉREO (NAPALM STRIKE)',
      map,
      player: p,
      enemies: ctx.getVisibleEnemyDots(),
    }).then(({ center, dir }) => {
      launchLine(center, dir, p);
      ctx.relockPointerAfterMap();
    }).catch(() => {
      ctx.refundStreak('napalm');
      ctx.relockPointerAfterMap();
    });
    return true;
  }

  function update(dt) {
    const now = ctx.getTime();
    // 1. Aviões
    for (let i = planes.length - 1; i >= 0; i--) {
      const pl = planes[i];
      const step = NAPALM.planeSpeed * dt;
      pl.pos.addScaledVector(pl.dir, step);
      pl.traveled += step;
      pl.mesh.position.copy(pl.pos);
      if (pl.mesh.userData.prop) pl.mesh.userData.prop.rotation.z += dt * 40;

      if (now >= pl.nextSmoke) {
        pl.nextSmoke = now + 0.1;
        ctx.spawnSmoke(pl.pos.clone().addScaledVector(pl.dir, -2.5), 0xffb366, 0.85);
      }

      for (const d of pl.drops) {
        if (!d.dropped && pl.traveled >= d.distFromStart - 4) {
          d.dropped = true;
          const cMesh = makeCanister(ctx.THREE, ctx.toon, ctx.outline);
          const cStart = new ctx.V3(pl.pos.x, pl.pos.y - 1.1, pl.pos.z);
          const target = new ctx.V3(d.x, d.y, d.z);
          cMesh.position.copy(cStart);
          cMesh.lookAt(target);
          ctx.scene.add(cMesh);
          canisters.push({
            owner: pl.owner, mesh: cMesh, pos: cStart, target,
            dir: target.clone().sub(cStart).normalize(), born: now,
          });
        }
      }

      if (pl.traveled >= pl.totalDist) {
        ctx.scene.remove(pl.mesh);
        planes.splice(i, 1);
      }
    }

    // 2. Recipientes de napalm caindo
    for (let i = canisters.length - 1; i >= 0; i--) {
      const c = canisters[i];
      const step = NAPALM.fallSpeed * dt;
      const dist = c.pos.distanceTo(c.target);
      if (dist <= step + 0.4 || now - c.born > 3.5) {
        ctx.blast(c.target.clone(), c.owner, {
          radius: NAPALM.impactRadius,
          maxDmg: NAPALM.impactDmg,
          selfMul: NAPALM.selfMul,
          knock: 8,
          lift: 5,
          label: KS_KILL_NAME.napalm,
          noReward: true,
        });
        spawnFireZone(c.target, c.owner);
        ctx.scene.remove(c.mesh);
        canisters.splice(i, 1);
        continue;
      }
      c.pos.addScaledVector(c.dir, step);
      c.mesh.position.copy(c.pos);
    }

    // 3. Zonas de fogo persistente no chão (DoT)
    for (let i = fires.length - 1; i >= 0; i--) {
      const f = fires[i];
      const left = f.until - now;
      if (left <= 0) {
        ctx.scene.remove(f.mesh);
        fires.splice(i, 1);
        continue;
      }
      const fade = left < 2 ? left / 2 : 1;
      for (const fl of f.mesh.userData.flames) {
        const flick = 0.72 + Math.sin(now * 16 + fl.phase) * 0.28 + Math.cos(now * 23 + fl.phase * 2) * 0.14;
        fl.mesh.scale.set(0.85 + flick * 0.2, Math.max(0.15, flick * fade), 0.85 + flick * 0.2);
        fl.mesh.material.opacity = 0.88 * fade;
      }
      f.mesh.userData.glow.material.opacity = (0.3 + Math.sin(now * 12) * 0.08) * fade;
      f.mesh.userData.scorch.material.opacity = 0.72 * fade;

      if (now >= f.nextEmber) {
        f.nextEmber = now + 0.22;
        const rx = f.pos.x + (Math.random() - 0.5) * NAPALM.fireRadius * 1.3;
        const rz = f.pos.z + (Math.random() - 0.5) * NAPALM.fireRadius * 1.3;
        ctx.spawnSmoke(new ctx.V3(rx, f.pos.y + 0.8, rz), 0x3b2a22, 0.75 * fade);
      }

      if (now >= f.nextTick) {
        f.nextTick = now + NAPALM.fireTick;
        for (const e of ctx.getEntities()) {
          if (!e || !e.alive) continue;
          if (e !== f.owner && ctx.isFriendly(e, f.owner)) continue;
          const d = Math.hypot(e.pos.x - f.pos.x, e.pos.z - f.pos.z);
          if (d <= NAPALM.fireRadius && Math.abs(e.pos.y - f.pos.y) < 2.6) {
            const dmg = e === f.owner ? NAPALM.fireDmg * NAPALM.selfMul : NAPALM.fireDmg;
            if (dmg > 0) {
              ctx.damage(e, dmg, f.owner, f.pos, KS_KILL_NAME.napalm, true);
              burnTicks++;
            }
          }
        }
      }
    }
  }

  function clear() {
    for (const pl of planes) ctx.scene.remove(pl.mesh);
    planes.length = 0;
    for (const c of canisters) ctx.scene.remove(c.mesh);
    canisters.length = 0;
    for (const f of fires) ctx.scene.remove(f.mesh);
    fires.length = 0;
  }

  return {
    start,
    launchLine,
    update,
    clear,
    getState: () => ({
      activePlanes: planes.length,
      activeCanisters: canisters.length,
      activeFires: fires.length,
      burnTicks,
      strikes,
    }),
  };
}
