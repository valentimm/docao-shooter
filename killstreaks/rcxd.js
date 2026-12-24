// ============================================================
//  Killstreak: Carrinho da Granja · id: 'rcxd'
//  Carrinho explosivo de controle remoto dirigido pelo chão.
// ============================================================
import { RCXD, KS_KILL_NAME } from '../shared/killstreaks.js';

const HUD_ID = 'rcxdHud';
const STYLE_ID = 'rcxdHudStyle';

function ensureHud() {
  if (typeof document === 'undefined') return null;
  if (!document.getElementById(STYLE_ID)) {
    const st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = `
#${HUD_ID}{
  position:fixed;inset:0;z-index:25;pointer-events:none;user-select:none;
  font-family:var(--font, system-ui, sans-serif);color:#F6E7C8;
  box-shadow:inset 0 0 0 10px rgba(24,18,14,.55), inset 0 0 60px rgba(0,0,0,.38);
}
#${HUD_ID}[hidden]{display:none!important}
#${HUD_ID} .rcxd-top{
  position:absolute;top:14px;left:50%;transform:translateX(-50%);
  display:flex;flex-direction:column;align-items:center;gap:5px;
  background:rgba(74,46,30,.92);padding:6px 20px 7px;border-radius:4px;
  border:2px solid #C9A26B;border-bottom:3px solid #F2B33D;
  box-shadow:0 2px 0 rgba(0,0,0,.35);
}
#${HUD_ID} .rcxd-top b{font-size:16px;letter-spacing:1.5px;color:#F2B33D;text-shadow:0 1px 0 #000}
#${HUD_ID} .rcxd-bar{width:200px;height:7px;background:rgba(0,0,0,.55);border-radius:4px;overflow:hidden;border:1px solid #C9A26B}
#${HUD_ID} .rcxd-bar span{display:block;height:100%;width:100%;background:#F2B33D;transition:width .06s linear}
#${HUD_ID} .rcxd-bot{
  position:absolute;bottom:22px;left:50%;transform:translateX(-50%);
  background:rgba(74,46,30,.92);padding:6px 16px;border-radius:4px;
  border:2px solid #C9A26B;border-top:3px solid #F2B33D;color:#F6E7C8;
  box-shadow:0 2px 0 rgba(0,0,0,.35);
  font-size:13px;font-weight:700;
  text-shadow:0 1px 0 #000;white-space:nowrap;
}
/* Enquanto o carrinho está ativo, o banner do modo (topo) e o placar de abates (embaixo) saem pra não se sobrepor ao HUD do carrinho */
body.in-rcxd #topbar,body.in-rcxd #score{visibility:hidden}
body.in-rcxd #crosshair,body.in-rcxd #bottomright,body.in-rcxd #streakBar,body.in-rcxd #nukeReady{visibility:hidden}
`;
    document.head.appendChild(st);
  }
  let el = document.getElementById(HUD_ID);
  if (!el) {
    el = document.createElement('div');
    el.id = HUD_ID;
    el.hidden = true;
    el.innerHTML = `
      <div class="rcxd-top">
        <b>CARRINHO DA GRANJA</b>
        <div class="rcxd-bar"><span></span></div>
      </div>
      <div class="rcxd-bot">WASD dirigir · Mouse/A-D virar · Shift turbo · Espaço pulo · Clique / F detonar</div>
    `;
    document.body.appendChild(el);
  }
  return el;
}

function makeRcxdMesh(THREE, toon, outline) {
  const g = new THREE.Group();
  const add = (geo, col, x, y, z, parent = g) => {
    const m = new THREE.Mesh(geo, toon(col));
    m.position.set(x, y, z);
    parent.add(m);
    outline(m, 0.016);
    return m;
  };
  // Chassi de carrinho de fazenda (madeira + vermelho celeiro)
  add(new THREE.BoxGeometry(0.76, 0.24, 1.18), 0xb83b2a, 0, 0.24, 0);
  add(new THREE.BoxGeometry(0.68, 0.14, 0.72), 0x7c4f2b, 0, 0.40, 0.08);
  // Focinho de porco na frente (para-choque temático)
  const snout = add(new THREE.CylinderGeometry(0.14, 0.16, 0.16, 10), 0xf4a4a4, 0, 0.24, -0.62);
  snout.rotation.x = Math.PI / 2;
  // Dinamite explosiva amarrada em cima
  for (const dx of [-0.14, 0, 0.14]) {
    const dyn = add(new THREE.CylinderGeometry(0.065, 0.065, 0.56, 8), 0xd92626, dx, 0.50, 0.05);
    dyn.rotation.x = Math.PI / 2;
  }
  // Cinta metálica + luz piscante + antena RC
  add(new THREE.BoxGeometry(0.46, 0.12, 0.12), 0x2c2824, 0, 0.50, 0.05);
  const led = new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xff2a2a })
  );
  led.position.set(0, 0.62, 0.05);
  g.add(led);
  const ant = add(new THREE.CylinderGeometry(0.012, 0.018, 0.75, 6), 0x222222, -0.26, 0.72, 0.44);
  ant.rotation.x = 0.18;
  // 4 rodas robustas
  const wheels = [];
  const wGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.16, 12);
  for (const [wx, wz] of [[-0.44, -0.38], [0.44, -0.38], [-0.44, 0.38], [0.44, 0.38]]) {
    const pivot = new THREE.Group();
    pivot.position.set(wx, 0.18, wz);
    const tire = new THREE.Mesh(wGeo, toon(0x23211f));
    tire.rotation.z = Math.PI / 2;
    outline(tire, 0.014);
    pivot.add(tire);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.18, 8), toon(0xe6b84c));
    hub.rotation.z = Math.PI / 2;
    pivot.add(hub);
    g.add(pivot);
    wheels.push(pivot);
  }
  g.userData.wheels = wheels;
  g.userData.led = led;
  return g;
}

export function createRcxdController(ctx) {
  let car = null;
  let detonations = 0;
  let hopQueued = false; // Espaço apertado: o main.js zera keys.Space antes do carrinho atualizar, então guardamos o toque aqui

  function showHud(on) {
    const el = ensureHud();
    if (el) el.hidden = !on;
    if (typeof document !== 'undefined') document.body.classList.toggle('in-rcxd', !!on);
  }

  function clear() {
    if (!car) return;
    ctx.scene.remove(car.mesh);
    car = null;
    showHud(false);
    hopQueued = false;
    ctx.restoreCameraFov();
  }

  function start() {
    const p = ctx.getPlayer();
    const map = ctx.getMap();
    if (!p || !p.alive || !map || car) return false;
    const fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw);
    const halfX = Math.abs(map.size[0] || 24) - 1.2;
    const halfZ = Math.abs(map.size[1] || 24) - 1.2;
    let sx = Math.max(-halfX, Math.min(halfX, p.pos.x + fx * 1.9));
    let sz = Math.max(-halfZ, Math.min(halfZ, p.pos.z + fz * 1.9));
    let sy = ctx.groundAt(sx, sz, p.pos.y + 1.5);
    if (ctx.collides(sx, sy + 0.35, sz)) {
      sx = p.pos.x; sz = p.pos.z; sy = p.pos.y;
    }
    const mesh = makeRcxdMesh(ctx.THREE, ctx.toon, ctx.outline);
    mesh.position.set(sx, sy, sz);
    mesh.rotation.y = p.yaw;
    ctx.scene.add(mesh);

    const now = ctx.getTime();
    car = {
      owner: p,
      mesh,
      pos: new ctx.V3(sx, sy, sz),
      velY: 0,
      onGround: true,
      yaw: p.yaw,
      speed: 0,
      born: now,
      until: now + RCXD.life,
      nextBeep: now,
      nextDust: now,
      steerMouse: 0,
    };
    showHud(true);
    ctx.flashMsg('Carrinho da Granja ativo · Clique ou F para detonar');
    ctx.playTone('square', 420, 660, 0.08, 0.12);
    return true;
  }

  function detonate(reason = 'manual') {
    if (!car) return false;
    const pos = car.pos.clone();
    pos.y += 0.35;
    const owner = car.owner;
    clear();
    detonations++;
    ctx.blast(pos, owner, {
      radius: RCXD.radius,
      maxDmg: RCXD.maxDmg,
      selfMul: RCXD.selfMul,
      knock: RCXD.knock,
      lift: RCXD.lift,
      label: KS_KILL_NAME.rcxd,
      noReward: true,
    });
    if (reason === 'proximity') ctx.flashMsg('Carrinho da Granja detonou no alvo!');
    return true;
  }

  function poseCamera() {
    if (!car) return;
    const fx = -Math.sin(car.yaw), fz = -Math.cos(car.yaw);
    const camPos = new ctx.V3(
      car.pos.x - fx * 3.3,
      car.pos.y + 1.55,
      car.pos.z - fz * 3.3
    );
    // Evita câmera atrás de parede ou abaixo do chão
    const gAtCam = ctx.groundAt(camPos.x, camPos.z, camPos.y + 1.5);
    if (camPos.y < gAtCam + 0.55) camPos.y = gAtCam + 0.55;
    ctx.camera.position.copy(camPos);
    ctx.camera.lookAt(car.pos.x + fx * 4.5, car.pos.y + 0.55, car.pos.z + fz * 4.5);
  }

  function update(dt) {
    if (!car) return;
    const now = ctx.getTime();
    const p = ctx.getPlayer();
    if (!p || !p.alive) { clear(); return; }

    const keys = ctx.getKeys();
    const left = Math.max(0, car.until - now);
    if (left <= 0) { detonate('timeout'); return; }

    // Aceleração e direção
    const throttle = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
    const steerKey = (keys.KeyA || keys.ArrowLeft ? 1 : 0) - (keys.KeyD || keys.ArrowRight ? 1 : 0);
    const boosting = !!(keys.ShiftLeft || keys.ShiftRight);
    const maxSpd = boosting ? RCXD.boostSpeed : RCXD.speed;
    const targetSpd = throttle !== 0 ? throttle * maxSpd * (throttle < 0 ? 0.6 : 1) : 0;
    car.speed += (targetSpd - car.speed) * Math.min(1, dt * (throttle !== 0 ? 6.5 : 4.5));

    const turnScale = Math.abs(car.speed) > 0.5 ? (car.speed >= 0 ? 1 : -1) : 0.7;
    car.yaw += (steerKey * RCXD.turnRate * dt + car.steerMouse) * turnScale;
    car.steerMouse = 0;

    // Pulo curto (Espaço). Usa o toque guardado no keydown; keys.Space fica só como reserva.
    const wantHop = hopQueued || !!keys.Space;
    hopQueued = false;
    if (wantHop && car.onGround) {
      car.velY = RCXD.hopVel;
      car.onGround = false;
      ctx.playTone('triangle', 220, 420, 0.09, 0.08);
    }

    // Movimento horizontal com deslize em paredes
    const fx = -Math.sin(car.yaw), fz = -Math.cos(car.yaw);
    const map = ctx.getMap();
    const halfX = Math.abs(map.size[0] || 24) - 0.8;
    const halfZ = Math.abs(map.size[1] || 24) - 0.8;
    const dx = fx * car.speed * dt;
    const dz = fz * car.speed * dt;

    const nx = Math.max(-halfX, Math.min(halfX, car.pos.x + dx));
    const nz = Math.max(-halfZ, Math.min(halfZ, car.pos.z + dz));
    const probeY = car.pos.y + 0.45;
    if (!ctx.collides(nx, probeY, car.pos.z)) car.pos.x = nx;
    else car.speed *= 0.4;
    if (!ctx.collides(car.pos.x, probeY, nz)) car.pos.z = nz;
    else car.speed *= 0.4;

    // Gravidade e chão
    car.velY -= 22 * dt;
    car.pos.y += car.velY * dt;
    const gy = ctx.groundAt(car.pos.x, car.pos.z, car.pos.y + 0.8);
    if (car.pos.y <= gy) {
      car.pos.y = gy;
      car.velY = 0;
      car.onGround = true;
    }

    // Animação das rodas e LED
    car.mesh.position.copy(car.pos);
    car.mesh.rotation.y = car.yaw;
    const wheelSpin = car.speed * dt * 4.5;
    for (const w of car.mesh.userData.wheels) w.rotation.x -= wheelSpin;
    const blinkFast = left < 4 ? 18 : 7;
    const ledOn = Math.sin(now * blinkFast) > 0;
    car.mesh.userData.led.material.color.setHex(ledOn ? 0xff2222 : 0x550808);

    // Poeira quando anda rápido
    if (Math.abs(car.speed) > 4 && car.onGround && now >= car.nextDust) {
      car.nextDust = now + (boosting ? 0.04 : 0.08);
      ctx.spawnSmoke(new ctx.V3(car.pos.x - fx * 0.65, car.pos.y + 0.14, car.pos.z - fz * 0.65), boosting ? 0xffb366 : 0xd8cdb8, 0.35);
    }

    // Bip progressivo de bateria
    if (now >= car.nextBeep) {
      car.nextBeep = now + (left < 4 ? 0.25 : 0.85);
      ctx.playTone('sine', left < 4 ? 980 : 720, left < 4 ? 1120 : 760, 0.05, 0.06);
    }

    // HUD bateria
    const bar = document.querySelector(`#${HUD_ID} .rcxd-bar span`);
    if (bar) {
      const pct = Math.max(0, Math.min(100, (left / RCXD.life) * 100));
      bar.style.width = pct.toFixed(1) + '%';
      bar.style.background = left < 4 ? '#ff3b30' : boosting ? '#ffd27a' : '#ff9f3a';
    }

    // Detonação por proximidade em inimigo
    for (const e of ctx.getEntities()) {
      if (!e || !e.alive || e === car.owner || ctx.isFriendly(e, car.owner)) continue;
      const dist = Math.hypot(e.pos.x - car.pos.x, e.pos.z - car.pos.z);
      if (dist <= RCXD.proxRadius && Math.abs(e.pos.y - car.pos.y) < 1.8) {
        detonate('proximity');
        return;
      }
    }

    poseCamera();
  }

  function onMouseMove(e) {
    if (!car) return false;
    car.steerMouse -= (e.movementX || 0) * 0.0028;
    return true;
  }

  function onMouseDown(e) {
    if (!car) return false;
    if (e.button === 0) {
      detonate('manual');
    }
    return true;
  }

  function onKeyDown(e) {
    if (!car) return false;
    if (e.code === 'Space' && !e.repeat) hopQueued = true;
    if ((e.code === 'KeyF' || e.code === 'KeyE') && !e.repeat) {
      e.preventDefault();
      detonate('manual');
      return true;
    }
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'ShiftLeft', 'ShiftRight'].includes(e.code)) {
      return true;
    }
    return false;
  }

  return {
    isActive: () => !!car,
    start,
    update,
    detonate,
    clear,
    onMouseMove,
    onMouseDown,
    onKeyDown,
    getState: () => ({
      active: !!car,
      pos: car ? { x: +car.pos.x.toFixed(2), y: +car.pos.y.toFixed(2), z: +car.pos.z.toFixed(2) } : null,
      speed: car ? +car.speed.toFixed(2) : 0,
      left: car ? +Math.max(0, car.until - ctx.getTime()).toFixed(2) : 0,
      detonations,
    }),
  };
}
