// ============================================================
//  Killstreak: Enxame da granja · Swarm
//  Vários drones pequenos aliados que caçam inimigos pelo mapa e explodem no alvo.
//  Módulo isolado: recebe dependências via ctx de main.js.
// ============================================================
import { SWARM } from './shared/killstreaks.js';

// Ajustes pedidos: dura 8 s a menos, primeiro os drones ficam voando/circulando no ar,
// e só depois atacam, com menos ataques ao mesmo tempo e mais intervalo entre eles.
const SWARM_LIFE = SWARM.life - 8;   // 25 s -> 17 s
const HOVER_TIME = 3.5;              // tempo mínimo pairando/circulando antes de poder atacar
const HOVER_RADIUS = 4.5;            // raio da órbita enquanto espera
const MAX_ATTACKERS = 2;             // drones mergulhando ao mesmo tempo (antes: todos)
const ATTACK_GAP = 1.3;              // intervalo mínimo entre um ataque liberado e o próximo

const HUD_CSS = `
#swarmHud{
  position:fixed;top:116px;left:50%;transform:translateX(-50%);z-index:20;
  display:flex;align-items:center;gap:10px;padding:6px 12px;
  background:rgba(16,12,8,.9);border:2px solid #f2b705;border-radius:8px;
  pointer-events:none;user-select:none;font-family:var(--font);
  box-shadow:0 4px 14px rgba(0,0,0,.45);
}
#swarmHud[hidden]{display:none!important}
#swarmHud b{font-size:13px;color:#ffd85c;letter-spacing:.4px}
#swarmHud span{font-size:13px;color:#fff2cc}
#swarmHud small{font-size:15px;color:#fff;font-variant-numeric:tabular-nums}
`;

function buildWaspMesh(THREE, toon) {
  const g = new THREE.Group();
  const add = (geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, toon(color));
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    g.add(m);
    return m;
  };
  // Corpo de marimbondo / vespa caçadora low-poly (amarelo + listras pretas)
  add(new THREE.BoxGeometry(0.28, 0.2, 0.62), 0xf4c542, 0, 0, 0);
  add(new THREE.BoxGeometry(0.3, 0.21, 0.12), 0x1b1917, 0, 0, -0.06);
  add(new THREE.BoxGeometry(0.3, 0.21, 0.12), 0x1b1917, 0, 0, 0.16);
  // Asas inclinadas
  add(new THREE.BoxGeometry(0.95, 0.04, 0.26), 0x262320, 0, 0.02, 0.04);
  add(new THREE.BoxGeometry(0.42, 0.04, 0.16), 0xc8372d, 0, 0.06, 0.28);
  // Olho sensor vermelho brilhante na frente
  const eye = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xff3b30 })
  );
  eye.position.set(0, 0, -0.34);
  g.add(eye);
  // Hélice traseira
  const prop = new THREE.Group();
  prop.position.set(0, 0, 0.35);
  prop.add(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.04, 0.04), toon(0xe6e6e6)));
  g.add(prop);

  g.userData.prop = prop;
  g.userData.eye = eye;
  return g;
}

export function createSwarm(ctx) {
  const { THREE } = ctx;
  const V3 = THREE.Vector3;

  let active = null; // { owner, born, until, launched, nextSpawn, kills, explosions, drones: [] }
  const trails = []; // { mesh, life, maxLife }
  const trailGeo = new THREE.SphereGeometry(0.09, 6, 5);

  function ensureHud() {
    let el = document.getElementById('swarmHud');
    if (!el) {
      if (!document.getElementById('swarm-style')) {
        const st = document.createElement('style');
        st.id = 'swarm-style';
        st.textContent = HUD_CSS;
        document.head.appendChild(st);
      }
      el = document.createElement('div');
      el.id = 'swarmHud';
      el.hidden = true;
      el.innerHTML = '<b>ENXAME DA GRANJA</b><span data-sw-cnt>7 drones</span><small data-sw-time>25s</small>';
      document.body.appendChild(el);
    }
    return el;
  }

  function paintHud() {
    const el = ensureHud();
    if (!active) { el.hidden = true; return; }
    el.hidden = false;
    const cnt = el.querySelector('[data-sw-cnt]');
    if (cnt) cnt.textContent = `${active.drones.length} drone${active.drones.length === 1 ? '' : 's'}`;
    const tm = el.querySelector('[data-sw-time]');
    if (tm) tm.textContent = Math.max(0, Math.ceil(active.until - ctx.getTime())) + 's';
  }

  function spawnTrail(pos, diving) {
    if (trails.length > 48) return;
    const mat = new THREE.MeshBasicMaterial({
      color: diving ? 0xff7b2e : 0xffe08a,
      transparent: true,
      opacity: 0.7,
    });
    const m = new THREE.Mesh(trailGeo, mat);
    m.position.copy(pos);
    ctx.scene.add(m);
    trails.push({ mesh: m, life: 0.35, maxLife: 0.35 });
  }

  function spawnDrone() {
    if (!active) return;
    const map = ctx.getMap();
    const hx = ((map && map.size && map.size[0]) || 44) * 0.42;
    const hz = ((map && map.size && map.size[1]) || 44) * 0.42;
    const ang = Math.random() * Math.PI * 2;
    const r = Math.min(hx, hz) * (0.45 + Math.random() * 0.45);
    const sx = Math.cos(ang) * r;
    const sz = Math.sin(ang) * r;
    const gY = ctx.groundAt(sx, sz, 20);
    const sy = gY + 12 + Math.random() * 6;
    // centro da órbita de espera: acima do ponto onde nasceu
    const hoverCx = sx, hoverCz = sz;

    const mesh = buildWaspMesh(THREE, ctx.toon);
    mesh.position.set(sx, sy, sz);
    ctx.scene.add(mesh);

    const dir = new V3(-Math.sin(ang), 0, Math.cos(ang)).normalize();
    active.drones.push({
      mesh,
      pos: new V3(sx, sy, sz),
      dir,
      hp: SWARM.hp,
      target: null,
      orbitAng: ang,
      cruiseH: 10 + Math.random() * 5,
      nextTrail: 0,
      born: ctx.getTime(),
      hoverUntil: ctx.getTime() + HOVER_TIME,
      hoverCx, hoverCz,
      hoverAng: Math.random() * Math.PI * 2,
      attacking: false,
    });
    active.launched++;
  }

  function grant(owner) {
    const p = owner || ctx.getPlayer();
    const map = ctx.getMap();
    if (!p || !map) return false;
    if (active) clear();

    const now = ctx.getTime();
    active = {
      owner: p,
      born: now,
      until: now + SWARM_LIFE,
      nextAttackAt: now + HOVER_TIME,
      launched: 0,
      nextSpawn: now + 0.35,
      kills: 0,
      explosions: 0,
      drones: [],
    };
    // Lança os primeiros 4 drones imediatamente para impacto visual imediato
    for (let i = 0; i < Math.min(4, SWARM.count); i++) spawnDrone();
    ctx.flashMsg('Enxame da granja no ar!');
    if (ctx.sfx && ctx.sfx.radioOk) ctx.sfx.radioOk();
    paintHud();
    return true;
  }

  function pickTarget(drone) {
    if (!active) return null;
    let best = null, bestD = SWARM.seekRange;
    for (const e of ctx.getEntities()) {
      if (!e.alive || e === active.owner || ctx.isFriends(e, active.owner)) continue;
      const c = ctx.center(e, 1.1);
      const d = drone.pos.distanceTo(c);
      if (d < bestD) { bestD = d; best = e; }
    }
    return best;
  }

  function detonateDrone(idx, dealDamage = true, color = 0xff8a2b) {
    if (!active) return;
    const d = active.drones[idx];
    if (!d) return;
    const pos = d.pos.clone();
    ctx.scene.remove(d.mesh);
    active.drones.splice(idx, 1);
    active.explosions++;
    ctx.spawnExplosionFx(pos, 1.45, color);
    if (dealDamage) {
      const k = ctx.blastArea(pos, active.owner, SWARM.radius, SWARM.dmg, 'Enxame da granja', SWARM.points);
      if (k) active.kills += k;
    }
  }

  function checkBulletHit(origin, dir, maxDist, shooter) {
    if (!active || (shooter && ctx.isFriends(shooter, active.owner))) return null;
    let best = null;
    for (let i = 0; i < active.drones.length; i++) {
      const d = active.drones[i];
      const to = d.pos.clone().sub(origin);
      const t = to.dot(dir);
      if (t < 0 || t > maxDist) continue;
      const closest = origin.clone().addScaledVector(dir, t);
      if (closest.distanceTo(d.pos) <= SWARM.hit && (!best || t < best.dist)) {
        best = { index: i, dist: t, point: closest };
      }
    }
    return best;
  }

  function hurtDrone(index, amount) {
    if (!active || !active.drones[index]) return false;
    active.drones[index].hp -= amount;
    if (active.drones[index].hp <= 0) {
      detonateDrone(index, false, 0xffcc55);
      paintHud();
      return true;
    }
    return false;
  }

  function destroyByEmp(caster) {
    if (!active) return 0;
    if (caster && (caster === active.owner || ctx.isFriends(caster, active.owner))) return 0;
    const n = active.drones.length;
    for (let i = active.drones.length - 1; i >= 0; i--) {
      detonateDrone(i, false, 0x5ceeff);
    }
    active = null;
    const el = document.getElementById('swarmHud');
    if (el) el.hidden = true;
    return n;
  }

  function updateTrails(dt) {
    for (let i = trails.length - 1; i >= 0; i--) {
      const t = trails[i];
      t.life -= dt;
      if (t.life <= 0) {
        ctx.scene.remove(t.mesh);
        t.mesh.material.dispose();
        trails.splice(i, 1);
      } else {
        const k = t.life / t.maxLife;
        t.mesh.material.opacity = k * 0.7;
        t.mesh.scale.setScalar(0.5 + (1 - k) * 0.9);
      }
    }
  }

  function update(dt) {
    updateTrails(dt);
    if (!active) return;

    const now = ctx.getTime();
    if (now >= active.until) {
      // Tempo acabou: drones restantes se autodestroem no alto
      for (let i = active.drones.length - 1; i >= 0; i--) detonateDrone(i, false, 0xffb347);
      active = null;
      const el = document.getElementById('swarmHud');
      if (el) el.hidden = true;
      return;
    }

    // Repõe drones até atingir o limite simultâneo e o total máximo
    if (active.drones.length < SWARM.count && active.launched < SWARM.maxTotal && now >= active.nextSpawn) {
      spawnDrone();
      active.nextSpawn = now + 0.65;
    }

    const map = ctx.getMap();
    const hx = ((map && map.size && map.size[0]) || 44) * 0.46;
    const hz = ((map && map.size && map.size[1]) || 44) * 0.46;

    for (let i = active.drones.length - 1; i >= 0; i--) {
      const d = active.drones[i];
      if (!d.target || !d.target.alive) d.target = pickTarget(d);

      let desired;
      let speed = SWARM.speed;
      let diving = false;

      // Fase de espera: circula no ar até passar o tempo de pairar e haver vaga de ataque
      if (!d.attacking) {
        const canAttack = now >= d.hoverUntil && now >= active.nextAttackAt
          && active.drones.filter((o) => o.attacking).length < MAX_ATTACKERS;
        if (canAttack && d.target) {
          d.attacking = true;
          active.nextAttackAt = now + ATTACK_GAP;
        }
      }

      if (!d.attacking) {
        d.hoverAng += dt * 1.1;
        const px = d.hoverCx + Math.cos(d.hoverAng) * HOVER_RADIUS;
        const pz = d.hoverCz + Math.sin(d.hoverAng) * HOVER_RADIUS;
        const py = ctx.groundAt(d.hoverCx, d.hoverCz, 20) + d.cruiseH + Math.sin(now * 2 + d.hoverAng) * 0.4;
        desired = new V3(px, py, pz).sub(d.pos);
        if (desired.lengthSq() < 1e-6) desired.set(0, 0, 1);
        desired.normalize();
        speed = SWARM.speed * 0.45;
      } else if (d.target) {
        const aimPt = ctx.center(d.target, 1.0);
        const dist = d.pos.distanceTo(aimPt);
        // Se está longe ou bloqueado por obstáculo baixo, mantém altitude antes do mergulho
        if (dist > 16 && !ctx.losClear(d.pos, aimPt)) {
          const highPt = aimPt.clone();
          highPt.y = Math.max(aimPt.y + 9, d.pos.y);
          desired = highPt.sub(d.pos).normalize();
        } else {
          diving = true;
          speed = SWARM.diveSpeed;
          desired = aimPt.clone().sub(d.pos).normalize();
        }
        if (dist <= 1.7) {
          detonateDrone(i, true);
          continue;
        }
      } else {
        d.attacking = false; // perdeu o alvo: volta a circular no ar e libera a vaga de ataque
        // Sem alvo: patrulha em círculo acima do mapa
        d.orbitAng += dt * 0.9;
        const px = Math.cos(d.orbitAng) * hx * 0.65;
        const pz = Math.sin(d.orbitAng) * hz * 0.65;
        const py = ctx.groundAt(px, pz, 18) + d.cruiseH;
        desired = new V3(px, py, pz).sub(d.pos).normalize();
      }

      // Curva suave na direção desejada
      d.dir.lerp(desired, Math.min(1, dt * SWARM.turnRate)).normalize();
      const next = d.pos.clone().addScaledVector(d.dir, speed * dt);

      const gY = ctx.groundAt(next.x, next.z, d.pos.y + 1.5);
      if (next.y <= gY + 0.35 || ctx.collides(next.x, next.y, next.z)) {
        // Se bateu perto de um inimigo, detona causando dano; senão desvia para cima
        const nearEnemy = d.target && d.pos.distanceTo(ctx.center(d.target, 1.0)) < SWARM.radius * 0.9;
        if (nearEnemy) {
          detonateDrone(i, true);
          continue;
        }
        next.y = Math.max(gY + 2.5, d.pos.y + 2.2);
        d.dir.y = Math.max(0.35, d.dir.y);
        d.dir.normalize();
      }

      d.pos.copy(next);
      d.mesh.position.copy(next);
      d.mesh.lookAt(next.clone().add(d.dir));
      if (d.mesh.userData.prop) d.mesh.userData.prop.rotation.z += dt * 38;

      if (now >= d.nextTrail) {
        d.nextTrail = now + (diving ? 0.05 : 0.12);
        spawnTrail(d.pos, diving);
      }
    }

    paintHud();
  }

  function clear() {
    if (active) {
      for (const d of active.drones) ctx.scene.remove(d.mesh);
      active = null;
    }
    const el = document.getElementById('swarmHud');
    if (el) el.hidden = true;
    for (const t of trails) { ctx.scene.remove(t.mesh); t.mesh.material.dispose(); }
    trails.length = 0;
  }

  return {
    grant,
    update,
    clear,
    checkBulletHit,
    hurtDrone,
    destroyByEmp,
    isActive: () => !!active,
    getState: () => active ? {
      drones: active.drones.length,
      launched: active.launched,
      explosions: active.explosions,
      kills: active.kills,
      left: Math.max(0, active.until - ctx.getTime()),
      positions: active.drones.map((d) => [d.pos.x, d.pos.y, d.pos.z]),
      attacking: active.drones.filter((d) => d.attacking).length,
      hovering: active.drones.filter((d) => !d.attacking).length,
      life: SWARM_LIFE,
    } : null,
  };
}
