// ============================================================
//  Killstreak: Marimbondo · Dragonfire (drone controlado pelo jogador)
//  Módulo isolado: recebe dependências via ctx de main.js.
//  Controles: WASD voa · Espaço sobe · Shift/Ctrl/C desce · Mouse mira
//             Botão esquerdo: metralhadora · Botão direito / E: foguete · F: sair
// ============================================================
import { DRAGONFIRE } from './shared/killstreaks.js';

const HUD_CSS = `
#dragonfireHud{
  position:fixed;inset:0;z-index:24;pointer-events:none;user-select:none;
  box-shadow:inset 0 0 0 26px rgba(14,12,10,.78),inset 0 0 0 29px rgba(230,175,74,.55),inset 0 0 90px rgba(0,0,0,.48);
  font-family:var(--font);
}
#dragonfireHud[hidden]{display:none!important}
#dragonfireHud .df-top{
  position:absolute;top:74px;left:50%;transform:translateX(-50%);
  display:flex;align-items:center;gap:14px;padding:6px 14px;
  background:rgba(12,14,16,.84);border:2px solid #e6b84a;border-radius:8px;
  color:#fff2cc;text-shadow:0 1px 0 #000;
}
#dragonfireHud .df-title{font-size:14px;letter-spacing:1px;color:#ffd27a}
#dragonfireHud .df-bar{display:block;width:110px;height:8px;background:#3a1c18;border-radius:2px;overflow:hidden;box-shadow:inset 0 0 0 1px #000}
#dragonfireHud .df-bar span{display:block;height:100%;width:100%;background:linear-gradient(90deg,#ffd27a,#58e68a)}
#dragonfireHud .df-time{font-size:16px;min-width:3ch;text-align:right;font-variant-numeric:tabular-nums}
#dragonfireHud .df-side{
  position:absolute;left:42px;bottom:48px;display:flex;flex-direction:column;gap:4px;
  padding:8px 12px;background:rgba(12,14,16,.78);border:1px solid rgba(230,184,74,.55);border-radius:6px;
  color:#d9f7ff;font-size:12px;text-shadow:0 1px 0 #000;
}
#dragonfireHud .df-reticle{
  position:absolute;left:50%;top:50%;width:44px;height:44px;transform:translate(-50%,-50%);
  border:2px solid rgba(110,235,255,.85);border-radius:50%;
  box-shadow:0 0 10px rgba(80,220,255,.35),inset 0 0 0 1px rgba(0,0,0,.6);
}
#dragonfireHud .df-reticle:before,#dragonfireHud .df-reticle:after{
  content:"";position:absolute;background:#ffe07d;box-shadow:0 0 0 1px #000;
}
#dragonfireHud .df-reticle:before{left:50%;top:-10px;width:2px;height:64px;transform:translateX(-50%)}
#dragonfireHud .df-reticle:after{top:50%;left:-10px;height:2px;width:64px;transform:translateY(-50%)}
#dragonfireHud .df-hint{
  position:absolute;bottom:38px;left:50%;transform:translateX(-50%);
  padding:5px 12px;background:rgba(12,14,16,.8);border-radius:6px;
  color:#ffe8c2;font-size:12px;letter-spacing:.3px;text-shadow:0 1px 0 #000;white-space:nowrap;
}
`;

function buildDroneMesh(THREE, toon) {
  const g = new THREE.Group();
  const add = (geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, toon(color));
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    g.add(m);
    return m;
  };
  // Corpo central estilo fazenda/celeiro (vermelho + madeira escura + focinho amarelo)
  add(new THREE.BoxGeometry(0.64, 0.24, 0.78), 0xc8372d, 0, 0, 0);
  add(new THREE.BoxGeometry(0.54, 0.12, 0.66), 0x2a241e, 0, 0.15, 0.02);
  add(new THREE.BoxGeometry(0.36, 0.16, 0.24), 0xf4c542, 0, -0.02, -0.44);
  // Lente da câmera frontal (ciano brilhante)
  const lens = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0x62f2ff })
  );
  lens.position.set(0, -0.04, -0.54);
  g.add(lens);
  // Canhão inferior + lançadores de minifoguete laterais
  add(new THREE.CylinderGeometry(0.04, 0.04, 0.42, 8), 0x1e2228, 0, -0.18, -0.34, Math.PI / 2, 0, 0);
  for (const s of [-1, 1]) {
    add(new THREE.CylinderGeometry(0.065, 0.065, 0.34, 8), 0x3b332c, s * 0.36, -0.12, -0.18, Math.PI / 2, 0, 0);
    add(new THREE.SphereGeometry(0.055, 8, 6), 0xff5a36, s * 0.36, -0.12, -0.36);
  }
  // 4 braços + rotores giratórios com anel protetor
  const rotors = [];
  const bladeMat = toon(0x181a1f);
  const ringMat = toon(0xe6b84a);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const ax = sx * 0.56, az = sz * 0.52;
    const arm = add(new THREE.BoxGeometry(0.68, 0.06, 0.08), 0x2a241e, ax * 0.5, 0.06, az * 0.5);
    arm.rotation.y = Math.atan2(ax, az);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.028, 6, 16), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(ax, 0.14, az);
    g.add(ring);
    const rotor = new THREE.Group();
    rotor.position.set(ax, 0.15, az);
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.02, 0.06), bladeMat);
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.02, 0.06), bladeMat);
    b2.rotation.y = Math.PI / 2;
    rotor.add(b1, b2);
    g.add(rotor);
    rotors.push(rotor);
  }
  // Luz piscante no topo
  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xff3b30 })
  );
  beacon.position.set(0, 0.25, 0.18);
  g.add(beacon);

  g.userData.rotors = rotors;
  g.userData.beacon = beacon;
  return g;
}

export function createDragonfire(ctx) {
  const { THREE } = ctx;
  const V3 = THREE.Vector3;

  let active = null; // { owner, mesh, pos, vel, yaw, pitch, hp, maxHp, born, until, nextGun, nextRocket, rockets, shots, rocketsFired, kills }
  const rockets = []; // { mesh, owner, pos, dir, born }
  const beams = [];   // { mesh, life, maxLife }

  const beamGeo = new THREE.CylinderGeometry(0.035, 0.035, 1, 6, 1, true);
  const rocketGeo = new THREE.CylinderGeometry(0.06, 0.09, 0.55, 7);
  rocketGeo.rotateX(Math.PI / 2);

  function ensureHud() {
    let el = document.getElementById('dragonfireHud');
    if (!el) {
      if (!document.getElementById('dragonfire-style')) {
        const st = document.createElement('style');
        st.id = 'dragonfire-style';
        st.textContent = HUD_CSS;
        document.head.appendChild(st);
      }
      el = document.createElement('div');
      el.id = 'dragonfireHud';
      el.hidden = true;
      el.innerHTML =
        '<div class="df-top">' +
          '<b class="df-title">MARIMBONDO · DRAGONFIRE</b>' +
          '<i class="df-bar"><span></span></i>' +
          '<small class="df-time">35s</small>' +
        '</div>' +
        '<div class="df-side">' +
          '<span data-df-rockets>Foguetes: 6/6</span>' +
          '<span data-df-alt>Altura: 4m</span>' +
        '</div>' +
        '<div class="df-reticle"></div>' +
        '<div class="df-hint">WASD voa · Espaço/Shift altura · Esq tiro · Dir/E foguete · F sair</div>';
      document.body.appendChild(el);
    }
    return el;
  }

  function paintHud() {
    const el = ensureHud();
    if (!active) { el.hidden = true; return; }
    el.hidden = false;
    const bar = el.querySelector('.df-bar span');
    if (bar) bar.style.width = Math.max(0, (active.hp / active.maxHp) * 100) + '%';
    const time = el.querySelector('.df-time');
    if (time) time.textContent = Math.max(0, Math.ceil(active.until - ctx.getTime())) + 's';
    const rEl = el.querySelector('[data-df-rockets]');
    if (rEl) {
      const cd = Math.max(0, active.nextRocket - ctx.getTime());
      rEl.textContent = cd > 0.1
        ? `Foguetes: ${active.rockets}/${DRAGONFIRE.rocket.maxAmmo} (recarregando ${cd.toFixed(1)}s)`
        : `Foguetes: ${active.rockets}/${DRAGONFIRE.rocket.maxAmmo}`;
    }
    const aEl = el.querySelector('[data-df-alt]');
    if (aEl) {
      const g = ctx.groundAt(active.pos.x, active.pos.z, active.pos.y + 1);
      aEl.textContent = `Altura: ${Math.max(0, Math.round(active.pos.y - g))}m`;
    }
  }

  function spawnBeam(a, b, color = 0xffe066) {
    const d = a.distanceTo(b);
    if (d < 0.05) return;
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 });
    const m = new THREE.Mesh(beamGeo, mat);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.scale.set(1, d, 1);
    const dir = b.clone().sub(a).normalize();
    m.quaternion.setFromUnitVectors(new V3(0, 1, 0), dir);
    ctx.scene.add(m);
    beams.push({ mesh: m, life: 0.12, maxLife: 0.12 });
  }

  function getForward(yaw, pitch) {
    const cp = Math.cos(pitch);
    return new V3(-Math.sin(yaw) * cp, Math.sin(pitch), -Math.cos(yaw) * cp).normalize();
  }

  function grant(owner) {
    const p = owner || ctx.getPlayer();
    const map = ctx.getMap();
    if (!p || !p.alive || !map) return false;
    if (active) end(false);

    const yaw = p.yaw || 0;
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    const sx = p.pos.x + fx * 2.2;
    const sz = p.pos.z + fz * 2.2;
    const gY = ctx.groundAt(sx, sz, p.pos.y + 4);
    const sy = Math.min(gY + 6.5, gY + DRAGONFIRE.maxHeight - 2);

    const mesh = buildDroneMesh(THREE, ctx.toon);
    mesh.position.set(sx, sy, sz);
    ctx.scene.add(mesh);

    const now = ctx.getTime();
    active = {
      owner: p,
      mesh,
      pos: new V3(sx, sy, sz),
      vel: new V3(),
      yaw,
      pitch: -0.18,
      hp: DRAGONFIRE.hp,
      maxHp: DRAGONFIRE.hp,
      born: now,
      until: now + DRAGONFIRE.life,
      nextGun: now,
      nextRocket: now,
      rockets: DRAGONFIRE.rocket.maxAmmo,
      shots: 0,
      rocketsFired: 0,
      kills: 0,
    };
    ctx.setFov(74);
    ctx.flashMsg('Marimbondo (Dragonfire) no ar · F sai');
    if (ctx.sfx && ctx.sfx.radioOk) ctx.sfx.radioOk();
    paintHud();
    return true;
  }

  function end(explode = true, reason = '') {
    if (!active) return;
    const pos = active.pos.clone();
    ctx.scene.remove(active.mesh);
    active = null;
    ctx.setFov(ctx.BASE_FOV);
    const el = document.getElementById('dragonfireHud');
    if (el) el.hidden = true;
    if (explode) {
      ctx.spawnExplosionFx(pos, 1.35, 0xff9a3c);
    }
    if (reason) ctx.flashMsg(reason);
  }

  function fireGun() {
    if (!active) return false;
    const now = ctx.getTime();
    if (now < active.nextGun) return false;
    active.nextGun = now + DRAGONFIRE.gun.rate;
    active.shots++;

    const dir = getForward(active.yaw, active.pitch);
    const sp = DRAGONFIRE.gun.spread;
    dir.x += (Math.random() - 0.5) * sp;
    dir.y += (Math.random() - 0.5) * sp;
    dir.z += (Math.random() - 0.5) * sp;
    dir.normalize();

    const muzzle = active.pos.clone().addScaledVector(dir, 0.7).add(new V3(0, -0.18, 0));
    const endPt = muzzle.clone().addScaledVector(dir, DRAGONFIRE.gun.range);

    const hit = ctx.raycastShot(muzzle, dir, DRAGONFIRE.gun.range, active.owner);
    const visualEnd = hit ? hit.point : endPt;
    spawnBeam(muzzle, visualEnd, 0xffe066);
    if (ctx.sfx && ctx.sfx.bolt) ctx.sfx.bolt();

    if (hit && hit.entity) {
      const dmg = DRAGONFIRE.gun.dmg * (hit.head ? DRAGONFIRE.gun.headMul : 1);
      const died = ctx.damageEntity(hit.entity, dmg, active.owner, hit.head, 'Marimbondo (Dragonfire)', DRAGONFIRE.points);
      if (died) active.kills++;
    }
    return true;
  }

  function fireRocket() {
    if (!active) return false;
    const now = ctx.getTime();
    if (active.rockets <= 0 || now < active.nextRocket) return false;
    active.rockets--;
    active.rocketsFired++;
    active.nextRocket = now + DRAGONFIRE.rocket.rate;

    const dir = getForward(active.yaw, active.pitch);
    const start = active.pos.clone().addScaledVector(dir, 0.85).add(new V3(0, -0.16, 0));

    const mesh = new THREE.Mesh(rocketGeo, ctx.toon(0xff5a36));
    const flame = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 7, 6),
      new THREE.MeshBasicMaterial({ color: 0xfff0a6 })
    );
    flame.position.z = 0.34;
    mesh.add(flame);
    mesh.position.copy(start);
    mesh.lookAt(start.clone().add(dir));
    ctx.scene.add(mesh);

    rockets.push({ mesh, owner: active.owner, pos: start, dir: dir.clone(), born: now });
    if (ctx.sfx && ctx.sfx.toss) ctx.sfx.toss();
    paintHud();
    return true;
  }

  function onMouseMove(dx, dy) {
    if (!active) return false;
    const k = ctx.getSens() * 0.0018;
    active.yaw -= dx * k;
    active.pitch = Math.max(-1.25, Math.min(0.75, active.pitch - dy * k));
    return true;
  }

  function onKeyDown(code, repeat) {
    if (!active) return false;
    if (code === 'KeyF' && !repeat) { end(true, 'Dragonfire encerrado'); return true; }
    if (code === 'KeyE' && !repeat) { fireRocket(); return true; }
    return false;
  }

  function hurt(amount, byEmp = false) {
    if (!active) return false;
    active.hp -= amount;
    if (active.hp <= 0) {
      end(true, byEmp ? 'Dragonfire derrubado por EMP!' : 'Dragonfire destruído!');
      return true;
    }
    paintHud();
    return false;
  }

  function checkBulletHit(origin, dir, maxDist, shooter) {
    if (!active || (shooter && ctx.isFriends(shooter, active.owner))) return null;
    const to = active.pos.clone().sub(origin);
    const t = to.dot(dir);
    if (t < 0 || t > maxDist) return null;
    const closest = origin.clone().addScaledVector(dir, t);
    const d = closest.distanceTo(active.pos);
    if (d <= DRAGONFIRE.hit) return { dist: t, point: closest };
    return null;
  }

  function updateRockets(dt) {
    const now = ctx.getTime();
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      const step = DRAGONFIRE.rocket.speed * dt;
      const next = r.pos.clone().addScaledVector(r.dir, step);
      let explodeAt = null;

      // Checa impacto em inimigos
      for (const e of ctx.getEntities()) {
        if (!e.alive || e === r.owner || ctx.isFriends(e, r.owner)) continue;
        const c = ctx.center(e, 1.0);
        if (c.distanceTo(next) < 1.35) { explodeAt = next; break; }
      }
      // Checa impacto em chão/paredes ou tempo expirado
      const gY = ctx.groundAt(next.x, next.z, r.pos.y + 1);
      if (!explodeAt && (next.y <= gY + 0.25 || ctx.collides(next.x, next.y, next.z) || now - r.born > 5)) {
        explodeAt = next;
      }

      if (explodeAt) {
        ctx.scene.remove(r.mesh);
        rockets.splice(i, 1);
        ctx.spawnExplosionFx(explodeAt, 1.9, 0xff7b2e);
        const kills = ctx.blastArea(explodeAt, r.owner, DRAGONFIRE.rocket.radius, DRAGONFIRE.rocket.dmg, 'Marimbondo (Dragonfire)', DRAGONFIRE.points);
        if (active && kills) active.kills += kills;
      } else {
        r.pos.copy(next);
        r.mesh.position.copy(next);
      }
    }
  }

  function updateBeams(dt) {
    for (let i = beams.length - 1; i >= 0; i--) {
      const b = beams[i];
      b.life -= dt;
      if (b.life <= 0) {
        ctx.scene.remove(b.mesh);
        b.mesh.material.dispose();
        beams.splice(i, 1);
      } else {
        b.mesh.material.opacity = Math.max(0, b.life / b.maxLife);
      }
    }
  }

  function update(dt) {
    updateRockets(dt);
    updateBeams(dt);
    if (!active) return;

    const now = ctx.getTime();
    const p = active.owner;
    if (!p || !p.alive || now >= active.until) {
      end(true, now >= active.until ? 'Bateria do Dragonfire acabou' : '');
      return;
    }

    const keys = ctx.getKeys();
    const fx = -Math.sin(active.yaw), fz = -Math.cos(active.yaw);
    const rx = Math.cos(active.yaw), rz = -Math.sin(active.yaw);
    let mx = 0, mz = 0, my = 0;
    if (keys.KeyW || keys.ArrowUp) { mx += fx; mz += fz; }
    if (keys.KeyS || keys.ArrowDown) { mx -= fx; mz -= fz; }
    if (keys.KeyD || keys.ArrowRight) { mx += rx; mz += rz; }
    if (keys.KeyA || keys.ArrowLeft) { mx -= rx; mz -= rz; }
    if (keys.Space) my += 1;
    if (keys.ShiftLeft || keys.ShiftRight || keys.ControlLeft || keys.KeyC) my -= 1;

    const len = Math.hypot(mx, mz);
    const spd = DRAGONFIRE.speed;
    const targetVx = len > 0 ? (mx / len) * spd : 0;
    const targetVz = len > 0 ? (mz / len) * spd : 0;
    const targetVy = my * DRAGONFIRE.vertSpeed;

    const smooth = Math.min(1, dt * 8);
    active.vel.x += (targetVx - active.vel.x) * smooth;
    active.vel.z += (targetVz - active.vel.z) * smooth;
    active.vel.y += (targetVy - active.vel.y) * smooth;

    const next = active.pos.clone().addScaledVector(active.vel, dt);
    const map = ctx.getMap();
    const hx = ((map && map.size && map.size[0]) || 48) * 0.5 - 1.2;
    const hz = ((map && map.size && map.size[1]) || 48) * 0.5 - 1.2;
    next.x = Math.max(-hx, Math.min(hx, next.x));
    next.z = Math.max(-hz, Math.min(hz, next.z));

    const ground = ctx.groundAt(next.x, next.z, active.pos.y + 1.5);
    const hitWall = ctx.collides(next.x, next.y, next.z);
    const hitGround = next.y < ground + 0.45;
    const moveSpd = active.vel.length();

    if (hitWall || (hitGround && active.vel.y < -3.5)) {
      if (moveSpd > 6.5 || hitWall) {
        // Batida forte: explode e encerra o drone
        end(true, 'Dragonfire bateu e explodiu!');
        return;
      }
      next.y = ground + DRAGONFIRE.minHeight;
      active.vel.y = 0;
    } else {
      next.y = Math.max(ground + DRAGONFIRE.minHeight, Math.min(ground + DRAGONFIRE.maxHeight, next.y));
    }

    active.pos.copy(next);
    active.mesh.position.copy(next);
    active.mesh.position.y += Math.sin(now * 5) * 0.06;
    active.mesh.rotation.set(0, active.yaw, 0);

    // Gira rotores e pisca o LED
    for (const rot of active.mesh.userData.rotors || []) rot.rotation.y += dt * 32;
    if (active.mesh.userData.beacon) {
      active.mesh.userData.beacon.visible = Math.floor(now * 6) % 2 === 0;
    }

    // Câmera FPV ligeiramente à frente da lente do drone (esconde a carcaça própria na câmera de perto)
    const fwd = getForward(active.yaw, active.pitch);
    ctx.camera.position.copy(active.pos).addScaledVector(fwd, 0.55).add(new V3(0, -0.05, 0));
    ctx.camera.rotation.order = 'YXZ';
    ctx.camera.rotation.set(active.pitch, active.yaw, -active.vel.x * 0.004 * Math.cos(active.yaw));

    // Tiros e foguetes
    if (ctx.isMouseDown()) fireGun();
    if (ctx.isRightDown()) fireRocket();

    paintHud();
  }

  function clear() {
    end(false);
    for (const r of rockets) ctx.scene.remove(r.mesh);
    rockets.length = 0;
    for (const b of beams) { ctx.scene.remove(b.mesh); b.mesh.material.dispose(); }
    beams.length = 0;
  }

  return {
    grant,
    end,
    update,
    clear,
    fireGun,
    fireRocket,
    onMouseMove,
    onKeyDown,
    hurt,
    checkBulletHit,
    isActive: () => !!active,
    getOwner: () => (active ? active.owner : null),
    aim: (yaw, pitch) => {
      if (!active) return;
      if (yaw != null) active.yaw = yaw;
      if (pitch != null) active.pitch = Math.max(-1.25, Math.min(0.75, pitch));
    },
    getState: () => active ? {
      hp: active.hp,
      maxHp: active.maxHp,
      pos: [active.pos.x, active.pos.y, active.pos.z],
      yaw: active.yaw,
      pitch: active.pitch,
      rockets: active.rockets,
      shots: active.shots,
      rocketsFired: active.rocketsFired,
      kills: active.kills,
      left: Math.max(0, active.until - ctx.getTime()),
    } : null,
  };
}
