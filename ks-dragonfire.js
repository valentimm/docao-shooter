// ============================================================
//  Killstreak: Marimbondo · Dragonfire (drone controlado pelo jogador)
//  Módulo isolado: recebe dependências via ctx de main.js.
//  Controles: WASD voa · Espaço sobe · Shift/Ctrl/C desce · Mouse mira
//             Botão esquerdo: metralhadora · Botão direito / E: foguete · F: sair
// ============================================================
import { DRAGONFIRE } from './shared/killstreaks.js';

const DF_NAME = 'Marimbondo';
// Câmera de drone: FOV aberto, gimbal com atraso e inclinação leve pra baixo
const DF_CAM = { fov: 92, gimbal: 14, tilt: 0.05 };
const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

const HUD_CSS = `
#dragonfireHud{
  position:fixed;inset:0;z-index:24;pointer-events:none;user-select:none;
  font-family:var(--font);color:#F6E7C8;
  box-shadow:inset 0 0 120px rgba(20,10,4,.42);
}
#dragonfireHud[hidden]{display:none!important}
/* Enquanto pilota o Marimbondo, o HUD normal sai da tela: fica só a câmera do drone */
body.in-dragonfire #hud > :not(#dragonfireHud){visibility:hidden!important}
body.in-dragonfire #streakBar,body.in-dragonfire #streakPrompt,body.in-dragonfire #nukeReady{visibility:hidden!important}
/* moldura de câmera de drone: cantos em L */
#dragonfireHud .df-corner{position:absolute;width:54px;height:54px;border:3px solid rgba(246,231,200,.72);filter:drop-shadow(0 1px 2px rgba(0,0,0,.6))}
#dragonfireHud .df-tl{top:26px;left:26px;border-right:0;border-bottom:0}
#dragonfireHud .df-tr{top:26px;right:26px;border-left:0;border-bottom:0}
#dragonfireHud .df-bl{bottom:26px;left:26px;border-right:0;border-top:0}
#dragonfireHud .df-br{bottom:26px;right:26px;border-left:0;border-top:0}
/* linha de cima: REC + nome + tempo */
#dragonfireHud .df-top{
  position:absolute;top:30px;left:50%;transform:translateX(-50%);
  display:flex;align-items:center;gap:12px;padding:5px 14px;
  background:#4A2E1E;border:2px solid #C9A26B;border-radius:8px;
  box-shadow:0 3px 10px rgba(0,0,0,.4);text-shadow:0 1px 0 rgba(0,0,0,.55);
}
#dragonfireHud .df-rec{display:flex;align-items:center;gap:5px;font-size:11px;letter-spacing:1.5px;color:#F6E7C8}
#dragonfireHud .df-rec i{display:block;width:9px;height:9px;border-radius:50%;background:#e0432f;box-shadow:0 0 6px rgba(224,67,47,.8);animation:dfBlink 1.2s steps(2,end) infinite}
@keyframes dfBlink{50%{opacity:.2}}
body.reduced-motion #dragonfireHud .df-rec i{animation:none}
#dragonfireHud .df-title{font-size:14px;letter-spacing:1.5px;color:#F2B33D}
#dragonfireHud .df-time{font-size:15px;min-width:3ch;text-align:right;font-variant-numeric:tabular-nums}
/* horizonte artificial sutil */
#dragonfireHud .df-horizon{position:absolute;left:50%;top:50%;width:260px;height:2px;margin-left:-130px;opacity:.5;transition:none}
#dragonfireHud .df-horizon span{position:absolute;top:0;height:2px;width:80px;background:rgba(246,231,200,.8);box-shadow:0 0 0 1px rgba(0,0,0,.35)}
#dragonfireHud .df-horizon span:first-child{left:0}
#dragonfireHud .df-horizon span:last-child{right:0}
/* mira */
#dragonfireHud .df-reticle{
  position:absolute;left:50%;top:50%;width:34px;height:34px;transform:translate(-50%,-50%);
  border:2px solid #F2B33D;border-radius:50%;
  box-shadow:0 0 0 1px rgba(0,0,0,.55),inset 0 0 0 1px rgba(0,0,0,.45);
}
#dragonfireHud .df-reticle:before,#dragonfireHud .df-reticle:after{content:"";position:absolute;background:#F6E7C8;box-shadow:0 0 0 1px rgba(0,0,0,.55)}
#dragonfireHud .df-reticle:before{left:50%;top:-10px;width:2px;height:14px;transform:translateX(-50%)}
#dragonfireHud .df-reticle:after{display:none}
#dragonfireHud .df-reticle em,#dragonfireHud .df-reticle u{position:absolute;top:50%;width:14px;height:2px;margin-top:-1px;background:#F6E7C8;box-shadow:0 0 0 1px rgba(0,0,0,.55)}
#dragonfireHud .df-reticle em{left:-10px}
#dragonfireHud .df-reticle u{right:-10px}
#dragonfireHud .df-reticle b{position:absolute;left:50%;top:50%;width:4px;height:4px;margin:-2px 0 0 -2px;border-radius:50%;background:#F2B33D}
/* status embaixo: bateria + foguetes + sair */
#dragonfireHud .df-bottom{
  position:absolute;bottom:30px;left:50%;transform:translateX(-50%);
  display:flex;align-items:center;gap:16px;padding:6px 14px;
  background:#4A2E1E;border:2px solid #C9A26B;border-radius:8px;
  box-shadow:0 3px 10px rgba(0,0,0,.4);text-shadow:0 1px 0 rgba(0,0,0,.55);font-size:13px;
}
#dragonfireHud .df-bat{display:flex;align-items:center;gap:7px;letter-spacing:.5px}
#dragonfireHud .df-bar{display:block;width:96px;height:9px;background:#2a1810;border-radius:3px;overflow:hidden;box-shadow:inset 0 0 0 1px #C9A26B}
#dragonfireHud .df-bar span{display:block;height:100%;width:100%;background:#F2B33D}
#dragonfireHud .df-rk{display:flex;align-items:center;gap:6px;letter-spacing:.5px}
#dragonfireHud .df-rk span{display:flex;gap:3px}
#dragonfireHud .df-rk i{display:inline-block;width:7px;height:14px;border-radius:3px 3px 1px 1px;background:#F2B33D;box-shadow:0 0 0 1px rgba(0,0,0,.45)}
#dragonfireHud .df-rk i.off{background:rgba(246,231,200,.18)}
#dragonfireHud .df-exit{color:#F6E7C8;opacity:.8;font-size:12px;border-left:1px solid rgba(201,162,107,.6);padding-left:14px}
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
        '<i class="df-corner df-tl"></i><i class="df-corner df-tr"></i><i class="df-corner df-bl"></i><i class="df-corner df-br"></i>' +
        '<div class="df-top">' +
          '<span class="df-rec"><i></i>REC</span>' +
          '<b class="df-title">MARIMBONDO</b>' +
          '<small class="df-time">35s</small>' +
        '</div>' +
        '<div class="df-horizon"><span></span><span></span></div>' +
        '<div class="df-reticle"><em></em><u></u><b></b></div>' +
        '<div class="df-bottom">' +
          '<span class="df-bat">BATERIA <i class="df-bar"><span></span></i></span>' +
          '<span class="df-rk">FOGUETES <span data-df-rockets></span></span>' +
          '<span class="df-exit">F sair</span>' +
        '</div>';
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
      const max = DRAGONFIRE.rocket.maxAmmo;
      if (rEl.children.length !== max) rEl.innerHTML = Array.from({ length: max }, () => '<i></i>').join('');
      [...rEl.children].forEach((c, i) => c.classList.toggle('off', i >= active.rockets));
    }
    const hz = el.querySelector('.df-horizon');
    if (hz) {
      // horizonte artificial: acompanha a inclinação da câmera do drone
      hz.style.transform = 'translateY(' + (-active.pitch * 110).toFixed(1) + 'px) rotate(' + (-(active.camRoll || 0) * 57.3).toFixed(2) + 'deg)';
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
      camYaw: yaw,
      camPitch: -0.18,
      camRoll: 0,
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
    document.body.classList.add('in-dragonfire'); // esconde o HUD normal enquanto pilota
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
    document.body.classList.remove('in-dragonfire');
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
      const died = ctx.damageEntity(hit.entity, dmg, active.owner, hit.head, DF_NAME, DRAGONFIRE.points);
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
    if (code === 'KeyF' && !repeat) { end(true, 'Marimbondo encerrado'); return true; }
    if (code === 'KeyE' && !repeat) { fireRocket(); return true; }
    return false;
  }

  function hurt(amount, byEmp = false) {
    if (!active) return false;
    active.hp -= amount;
    if (active.hp <= 0) {
      end(true, byEmp ? 'Marimbondo derrubado por Curto-circuito!' : 'Marimbondo destruído!');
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
        const kills = ctx.blastArea(explodeAt, r.owner, DRAGONFIRE.rocket.radius, DRAGONFIRE.rocket.dmg, DF_NAME, DRAGONFIRE.points);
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
      end(true, now >= active.until ? 'Bateria do Marimbondo acabou' : '');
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
        end(true, 'Marimbondo bateu e explodiu!');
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

    // Câmera de drone: lente grande-angular, gimbal estabilizado com leve atraso e balanço suave
    const fwd = getForward(active.yaw, active.pitch);
    ctx.setFov(DF_CAM.fov); // todo quadro: o updateAds do main.js devolve o FOV base antes daqui
    const crx = Math.cos(active.yaw), crz = -Math.sin(active.yaw);
    const lateral = active.vel.x * crx + active.vel.z * crz;
    const forwardSpd = active.vel.x * fx + active.vel.z * fz;
    // gimbal: a câmera persegue a mira com atraso curto (estabilização)
    const gk = 1 - Math.exp(-dt * DF_CAM.gimbal);
    active.camYaw += angDiff(active.yaw, active.camYaw) * gk;
    active.camPitch += (active.pitch - active.camPitch) * gk;
    // inclinação: banca pro lado do strafe, nariz baixa ao acelerar, mais o balanço de voo
    const sway = Math.sin(now * 1.7) * 0.010 + Math.sin(now * 2.9 + 1.3) * 0.005;
    const targetRoll = -lateral * 0.011 + sway;
    active.camRoll += (targetRoll - active.camRoll) * Math.min(1, dt * 6);
    const noseDip = -forwardSpd * 0.004;
    const bob = Math.sin(now * 2.3) * 0.025 + Math.sin(now * 3.7 + 0.6) * 0.012;
    ctx.camera.position.copy(active.pos).addScaledVector(fwd, 0.55).add(new V3(0, -0.05 + bob, 0));
    ctx.camera.rotation.order = 'YXZ';
    // leve inclinação fixa pra baixo: câmera de drone olhando o chão
    ctx.camera.rotation.set(active.camPitch + noseDip + Math.sin(now * 1.9) * 0.006 - DF_CAM.tilt, active.camYaw, active.camRoll);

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
