// ============================================================
//  Killstreak: Caixa da granja — id: 'carepackage'
//  Módulo autocontido. Ao ativar, o jogador mira no chão e clica pra escolher onde a caixa pousa;
//  o personagem joga um sinalizador de fumaça (mesmo arremesso do Copo Bomba) até o ponto,
//  o sinalizador solta fumaça colorida e a caixa cai de paraquedas ali;
//  ao abrir (tecla E), entrega um killstreak aleatório (ou bônus).
//  Se um inimigo chegar e ficar perto, ele rouba o conteúdo.
// ============================================================
import * as THREE from 'three';
import { CARE_PACKAGE } from './shared/killstreaks.js';
import { makeFPForearm, poseFPForearm } from './docao.js';

const REWARD_TABLE = [
  { id: 'uav', weight: 22, label: 'Olho da granja (UAV)' },
  { id: 'missile', weight: 18, label: 'Míssil da granja (Predator)' },
  { id: 'heli', weight: 15, label: 'Gavião da granja (Helicóptero)' },
  { id: 'juggernaut', weight: 13, label: 'Docão Blindado (Juggernaut)' },
  { id: 'dogs', weight: 13, label: 'Matilha da granja (Attack Dogs)' },
  { id: 'gunner', weight: 6, label: 'Chopper da granja (Chopper Gunner)' },
  { id: 'ac130', weight: 5, label: 'Grelha da granja (AC-130)' },
  { id: 'bonus_supply', weight: 8, label: 'Bônus da Granja (Vida + Munição)' },
];

const TOTAL_W = REWARD_TABLE.reduce((s, r) => s + r.weight, 0);

function rollReward() {
  let r = Math.random() * TOTAL_W;
  for (const item of REWARD_TABLE) {
    r -= item.weight;
    if (r <= 0) return item;
  }
  return REWARD_TABLE[0];
}

function makeCrateMesh() {
  const root = new THREE.Group();

  // Caixa de madeira de fazenda com travas metálicas
  const wood = new THREE.MeshLambertMaterial({ color: 0xa66e38 });
  const woodDark = new THREE.MeshLambertMaterial({ color: 0x6b411c });
  const metal = new THREE.MeshLambertMaterial({ color: 0x3b4046 });
  const gold = new THREE.MeshBasicMaterial({ color: 0xffd25a });

  const box = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.1, 1.35), wood);
  box.position.y = 0.55;
  root.add(box);

  // Ripas e moldura escura
  for (const sy of [0.14, 0.96]) {
    const rim = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.12, 1.42), woodDark);
    rim.position.y = sy;
    root.add(rim);
  }
  // Cintas de aço cruzadas
  const strap1 = new THREE.Mesh(new THREE.BoxGeometry(1.43, 1.14, 0.14), metal);
  strap1.position.y = 0.55;
  root.add(strap1);
  const strap2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.14, 1.43), metal);
  strap2.position.y = 0.55;
  root.add(strap2);

  // Emblema dourado nas laterais e tampa
  const badgeTop = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 0.36), gold);
  badgeTop.position.y = 1.12;
  root.add(badgeTop);

  // Paraquedas low-poly listrado (vermelho celeiro + creme)
  const chute = new THREE.Group();
  chute.position.y = 1.1;
  const canopy = new THREE.Mesh(
    new THREE.SphereGeometry(1.95, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.52),
    new THREE.MeshLambertMaterial({ color: 0xd94b38, side: THREE.DoubleSide })
  );
  canopy.position.y = 2.6;
  chute.add(canopy);

  const stripe = new THREE.Mesh(
    new THREE.SphereGeometry(1.97, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.24),
    new THREE.MeshLambertMaterial({ color: 0xf7ebd2, side: THREE.DoubleSide })
  );
  stripe.position.y = 2.61;
  chute.add(stripe);

  const cordMat = new THREE.MeshBasicMaterial({ color: 0xe6dcc5 });
  for (const [cx, cz] of [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]]) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.75, 4), cordMat);
    cord.position.set(cx * 1.4, 1.45, cz * 1.4);
    cord.rotation.z = -cx * 0.36;
    cord.rotation.x = cz * 0.36;
    chute.add(cord);
  }
  root.add(chute);

  // Luz / sinalizador giratório no topo após pousar
  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0x56f08a })
  );
  beacon.position.y = 1.32;
  root.add(beacon);

  root.userData = { chute, beacon };
  return root;
}

function makeDropMarker() {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.15, 1.45, 24),
    new THREE.MeshBasicMaterial({ color: 0x56f08a, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.08;
  g.add(ring);

  const flare = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.12, 0.38, 6),
    new THREE.MeshLambertMaterial({ color: 0x2f8a4b })
  );
  flare.position.y = 0.19;
  g.add(flare);

  const smoke = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.08, 4.2, 6, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x8ef7b0, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })
  );
  smoke.position.y = 2.2;
  g.add(smoke);

  g.userData = { ring, smoke };
  return g;
}

function ensurePromptUi() {
  let el = document.getElementById('cpPrompt');
  if (!el) {
    el = document.createElement('div');
    el.id = 'cpPrompt';
    el.hidden = true;
    document.body.appendChild(el);
    const st = document.createElement('style');
    st.textContent = `
      #cpPrompt{
        position:fixed;left:50%;bottom:136px;transform:translateX(-50%);z-index:22;
        padding:8px 16px;border-radius:8px;pointer-events:none;user-select:none;
        background:rgba(74,46,30,.92);border:2px solid #C9A26B;color:#F6E7C8;
        font-family:var(--font);font-size:15px;letter-spacing:.4px;
        text-shadow:0 2px 0 #000;box-shadow:0 8px 22px rgba(0,0,0,.45);
      }
      #cpPrompt[hidden]{display:none!important}
      #cpPrompt small{display:block;font-size:11px;color:#F2B33D;text-align:center;margin-top:2px}
    `;
    document.head.appendChild(st);
  }
  return el;
}

// ---------------- Sinalizador de fumaça (arremesso igual ao do Copo Bomba) ----------------
const FLARE_COLOR = 0xff4fa3; // fumaça rosa de sinalização
const AIM_RANGE = 70; // alcance máximo da mira no chão (m)
const AIM_MIN = 2.2; // distância mínima do jogador (m)

function makeFlareMesh(scale = 1) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.26, 8), new THREE.MeshLambertMaterial({ color: 0xd8324f }));
  body.position.y = 0.13;
  g.add(body);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.05, 8), new THREE.MeshLambertMaterial({ color: 0xf6e7c8 }));
  band.position.y = 0.15;
  g.add(band);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.046, 0.04, 8), new THREE.MeshLambertMaterial({ color: 0x3b2a22 }));
  cap.position.y = 0.28;
  g.add(cap);
  g.scale.setScalar(scale);
  return g;
}

let puffTex = null;
function smokeTexture() {
  if (puffTex) return puffTex;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  const gr = x.createRadialGradient(32, 32, 3, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.5, 'rgba(255,255,255,0.75)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr;
  x.fillRect(0, 0, 64, 64);
  puffTex = new THREE.CanvasTexture(c);
  puffTex.colorSpace = THREE.SRGBColorSpace;
  return puffTex;
}

// coluna de fumaça colorida: bolhas que sobem, crescem e somem em ciclo
function makeSmokeColumn() {
  const g = new THREE.Group();
  const puffs = [];
  const tex = smokeTexture();
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: i % 3 === 0 ? 0xff8cc4 : FLARE_COLOR, transparent: true, opacity: 0.8, depthWrite: false }));
    const p = { m, k: i / 16, dx: (Math.random() - 0.5) * 0.5, dz: (Math.random() - 0.5) * 0.5 };
    puffs.push(p);
    g.add(m);
  }
  g.userData = { puffs };
  return g;
}

function animateSmokeColumn(g, t, dt, strength = 1) {
  for (const p of g.userData.puffs) {
    p.k += dt * 0.32;
    if (p.k > 1) p.k -= 1;
    const k = p.k;
    p.m.position.set(p.dx * (0.4 + k * 2.2) + Math.sin(t * 1.7 + k * 9) * 0.18 * k, 0.25 + k * 6.5, p.dz * (0.4 + k * 2.2));
    p.m.scale.setScalar((0.55 + k * 1.9) * strength);
    p.m.material.opacity = 0.85 * (1 - k * 0.85) * Math.min(1, k * 6 + 0.2) * strength;
  }
}

function ensureAimUi() {
  let el = document.getElementById('cpAim');
  if (!el) {
    el = document.createElement('div');
    el.id = 'cpAim';
    el.hidden = true;
    el.innerHTML = '<b>Caixa da granja</b><span>Mire no chão e <em>clique</em> onde a caixa deve pousar</span><small>Botão direito cancela · o killstreak volta pra você</small>';
    document.body.appendChild(el);
    const st = document.createElement('style');
    st.textContent = `
      #cpAim{
        position:fixed;left:50%;top:17%;transform:translateX(-50%);z-index:23;
        padding:10px 20px 9px;border-radius:9px;pointer-events:none;user-select:none;text-align:center;
        background:rgba(74,46,30,.92);border:2px solid #C9A26B;color:#F6E7C8;
        font-family:var(--font);text-shadow:0 2px 0 #000;box-shadow:0 8px 22px rgba(0,0,0,.45);
      }
      #cpAim[hidden]{display:none!important}
      #cpAim b{display:block;font-size:13px;letter-spacing:1.2px;text-transform:uppercase;color:#F2B33D}
      #cpAim span{display:block;font-size:17px;margin-top:2px}
      #cpAim em{font-style:normal;color:#F2B33D;font-weight:800}
      #cpAim small{display:block;font-size:11px;opacity:.85;margin-top:3px}
    `;
    document.head.appendChild(st);
  }
  return el;
}

function makeAimMarker() {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: 0xf2b33d, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false });
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.25, 1.55, 32), mat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.06;
  g.add(ring);
  const inner = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.34, 20), mat);
  inner.rotation.x = -Math.PI / 2;
  inner.position.y = 0.06;
  g.add(inner);
  for (let i = 0; i < 4; i++) {
    const tick = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.7), mat);
    tick.rotation.x = -Math.PI / 2;
    const a = (i * Math.PI) / 2;
    tick.position.set(Math.sin(a) * 1.95, 0.06, Math.cos(a) * 1.95);
    tick.rotation.z = -a;
    g.add(tick);
  }
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 9, 10, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xf2b33d, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })
  );
  beam.position.y = 4.5;
  g.add(beam);
  g.userData = { mat };
  return g;
}


// mão em 1ª pessoa segurando o sinalizador, com o mesmo movimento de braço do arremesso do Copo Bomba
let deps0Skin = () => undefined;
function createFlareHand(fpScene, getSkin) {
  if (getSkin) deps0Skin = getSkin;
  const hand = makeFPForearm(deps0Skin());
  hand.visible = false;
  fpScene.add(hand);
  const flare = makeFlareMesh(0.8);
  flare.visible = false;
  fpScene.add(flare);
  const s = 0.62;
  // pose de "granada na mão": punho no canto inferior direito, antebraço descendo para fora pela borda de baixo
  const HOLD = new THREE.Vector3(0.27, -0.2, -0.56);
  const SHOULDER = new THREE.Vector3(0.5, -0.66, -0.12);
  function poseArm(from, flick) {
    const whip = flick > 0 ? Math.sin(Math.min(1, flick) * Math.PI) : 0;
    const idle = from === 0 && flick === 0 ? Math.sin(performance.now() / 420) : 0;
    const fist = HOLD.clone().add(new THREE.Vector3(
      from * 0.03 - whip * 0.06,
      from * 0.05 + idle * 0.006 + whip * 0.1,
      from * 0.06 - whip * 0.16
    ));
    hand.scale.setScalar(s);
    hand.position.copy(fist);
    hand.rotation.set(0, 0, 0);
    poseFPForearm(hand, fist.clone().lerp(SHOULDER, 1 / s));
    return fist;
  }
  return {
    get visible() { return hand.visible; },
    set visible(v) {
      hand.visible = !!v;
      flare.visible = !!v;
      if (v) {
        const fist = poseArm(0.25, 0);
        flare.position.copy(fist).add(new THREE.Vector3(-0.015, 0.0, -0.035));
        flare.rotation.set(-0.12, -0.3, 0.18);
      }
    },
    flick(k, holdFlare = false) { // k: 0..1 do movimento de arremesso; holdFlare: ainda não soltou
      hand.visible = true;
      const fist = poseArm(0.25 * (1 - k), k);
      flare.visible = !!holdFlare;
      if (holdFlare) {
        flare.position.copy(fist).add(new THREE.Vector3(-0.015, 0.0, -0.035));
        flare.rotation.set(-0.12, -0.3, 0.18);
      }
    },
    hide() { hand.visible = false; flare.visible = false; },
  };
}

export function createCarePackageSystem(deps) {
  // deps: { scene, groundAt, getMap, getEntities, getPlayer, friends, bankStreak, flashMsg, sfx, grantSupplyBonus, getTime }
  const crates = [];
  let nextId = 1;
  let lastOpened = null;

  function clampToMap(x, z) {
    const map = deps.getMap();
    if (!map || !map.size) return { x, z };
    const hx = Math.max(4, (map.size[0] || 24) - 2.5);
    const hz = Math.max(4, (map.size[1] || 24) - 2.5);
    return {
      x: Math.max(-hx, Math.min(hx, x)),
      z: Math.max(-hz, Math.min(hz, z)),
    };
  }

  function removeCrate(c) {
    if (c.mesh && c.mesh.parent) c.mesh.parent.remove(c.mesh);
    if (c.marker && c.marker.parent) c.marker.parent.remove(c.marker);
    const idx = crates.indexOf(c);
    if (idx >= 0) crates.splice(idx, 1);
  }

  function dropCrate(owner, customPos = null) {
    if (!owner || !deps.getMap()) return null;
    const ahead = CARE_PACKAGE.dropAhead;
    const rawX = customPos ? customPos.x : owner.pos.x - Math.sin(owner.yaw) * ahead;
    const rawZ = customPos ? customPos.z : owner.pos.z - Math.cos(owner.yaw) * ahead;
    const pt = clampToMap(rawX, rawZ);
    const gy = customPos && customPos.y != null ? customPos.y : deps.groundAt(pt.x, pt.z, (owner.pos.y || 0) + 6);
    const reward = rollReward();

    const mesh = makeCrateMesh();
    mesh.position.set(pt.x, gy + CARE_PACKAGE.dropHeight, pt.z);
    deps.scene.add(mesh);

    const marker = makeDropMarker();
    marker.position.set(pt.x, gy, pt.z);
    deps.scene.add(marker);

    const now = deps.getTime();
    const crate = {
      id: nextId++,
      owner,
      pos: new THREE.Vector3(pt.x, gy + CARE_PACKAGE.dropHeight, pt.z),
      groundY: gy,
      state: 'falling', // 'falling' | 'landed'
      born: now,
      landedAt: 0,
      until: now + CARE_PACKAGE.life + 5,
      reward,
      mesh,
      marker,
      stealBy: null,
      stealProg: 0,
    };
    crates.push(crate);
    if (owner.isPlayer && customPos && customPos.quiet) { /* aviso já saiu quando o sinalizador caiu */ }
    else if (owner.isPlayer) deps.flashMsg('Caixa da granja a caminho!');
    return crate;
  }

  // Ativar o streak: o jogador escolhe onde a caixa pousa (mira no chão + clique).
  // Com customPos, pula a escolha e já joga o sinalizador naquele ponto.
  function spawn(owner, customPos = null) {
    if (!owner || !deps.getMap()) return null;
    if (customPos) {
      const c = clampToMap(customPos.x, customPos.z);
      startThrow(owner, { x: c.x, y: deps.groundAt(c.x, c.z, (owner.pos.y || 0) + 6), z: c.z });
      return true;
    }
    if (owner.isPlayer) return beginAim(owner);
    const ahead = CARE_PACKAGE.dropAhead;
    return spawn(owner, { x: owner.pos.x - Math.sin(owner.yaw) * ahead, z: owner.pos.z - Math.cos(owner.yaw) * ahead });
  }

  function claimCrate(crate, claimer) {
    if (!crate || !claimer || !claimer.alive) return null;
    const reward = crate.reward;
    const isOwner = claimer === crate.owner;
    const isAlly = isOwner || deps.friends(claimer, crate.owner);

    lastOpened = {
      crateId: crate.id,
      claimerName: claimer.name || 'Jogador',
      isPlayer: !!claimer.isPlayer,
      stolen: !isAlly,
      rewardId: reward.id,
      rewardLabel: reward.label,
      at: deps.getTime(),
    };

    if (claimer.isPlayer) {
      if (reward.id === 'bonus_supply') {
        deps.grantSupplyBonus(claimer);
      } else {
        deps.bankStreak(reward.id);
      }
      if (deps.sfx && deps.sfx.pickup) deps.sfx.pickup();
      deps.flashMsg(`Caixa da granja aberta: ${reward.label}!`);
    } else {
      // Inimigo (bot) pegou a caixa: ele fica com o conteúdo!
      const cap = Math.max(claimer.hpCap || 100, 180);
      claimer.hpCap = cap;
      claimer.hp = cap;
      claimer.cpBuffUntil = deps.getTime() + 18;
      if (deps.sfx && deps.sfx.pop) deps.sfx.pop(0.6);
      deps.flashMsg(`${claimer.name || 'Inimigo'} roubou a Caixa da granja (${reward.label})!`);
    }

    removeCrate(crate);
    return lastOpened;
  }

  function nearestFor(ent, radius = CARE_PACKAGE.grabRadius) {
    if (!ent || !ent.alive) return null;
    let best = null;
    let bestD = radius;
    for (const c of crates) {
      if (c.state !== 'landed') continue;
      const d = Math.hypot(c.pos.x - ent.pos.x, c.pos.z - ent.pos.z);
      if (d <= bestD && Math.abs(c.pos.y - ent.pos.y) < 3.0) {
        bestD = d;
        best = c;
      }
    }
    return best;
  }

  function tryOpen(ent) {
    const c = nearestFor(ent, CARE_PACKAGE.grabRadius);
    if (!c) return false;
    claimCrate(c, ent);
    return true;
  }

  function update(dt) {
    updateAimAndFlare(dt);
    const now = deps.getTime();
    const player = deps.getPlayer();
    const entities = deps.getEntities();

    for (let i = crates.length - 1; i >= 0; i--) {
      const c = crates[i];
      if (now >= c.until) {
        removeCrate(c);
        continue;
      }

      if (c.state === 'falling') {
        c.pos.y -= CARE_PACKAGE.fallSpeed * dt;
        const sway = Math.sin((now - c.born) * 2.8) * 0.14;
        c.mesh.rotation.z = sway;
        c.mesh.rotation.y += dt * 0.45;
        if (c.pos.y <= c.groundY) {
          c.pos.y = c.groundY;
          c.state = 'landed';
          c.landedAt = now;
          c.until = now + CARE_PACKAGE.life;
          c.mesh.rotation.z = 0;
          if (c.mesh.userData.chute) c.mesh.userData.chute.visible = false;
          if (c.marker && c.marker.userData.smoke) c.marker.userData.smoke.visible = false;
          if (deps.sfx && deps.sfx.pop) deps.sfx.pop(0.75);
        }
        c.mesh.position.copy(c.pos);
      } else {
        // Pousada: sinalizador pulsa
        const pulse = 0.75 + 0.35 * Math.sin(now * 6);
        if (c.mesh.userData.beacon) c.mesh.userData.beacon.scale.setScalar(pulse);
        if (c.marker && c.marker.userData.ring) {
          c.marker.userData.ring.scale.setScalar(0.95 + 0.08 * Math.sin(now * 4));
        }

        // Checa inimigo próximo tentando roubar
        let thief = null;
        for (const e of entities) {
          if (!e.alive || e === c.owner || deps.friends(e, c.owner) || e.isPlayer) continue;
          const d = Math.hypot(e.pos.x - c.pos.x, e.pos.z - c.pos.z);
          if (d <= CARE_PACKAGE.enemyStealRadius && Math.abs(e.pos.y - c.pos.y) < 2.5) {
            thief = e;
            break;
          }
        }
        if (thief) {
          if (c.stealBy !== thief) { c.stealBy = thief; c.stealProg = 0; }
          c.stealProg += dt;
          if (c.stealProg >= CARE_PACKAGE.enemyStealTime) {
            claimCrate(c, thief);
            continue;
          }
        } else {
          c.stealBy = null;
          c.stealProg = Math.max(0, c.stealProg - dt * 2);
        }
      }
    }

    // Prompt de HUD quando o jogador está perto de uma caixa pousada
    const prompt = ensurePromptUi();
    const near = player && player.alive ? nearestFor(player, CARE_PACKAGE.grabRadius) : null;
    if (near) {
      prompt.hidden = false;
      prompt.innerHTML = `[E] Abrir Caixa da granja<small>${near.reward.label}</small>`;
    } else {
      prompt.hidden = true;
    }
  }

  // ---------------- Escolha do local + sinalizador ----------------
  // deps extras: { camera, isActive, rayWorld, makeArm, poseArm, playThrowAnim }
  let aim = null; // { owner, marker, target:{x,y,z}|null }
  let thr = null; // arremesso em andamento { owner, target, t, released }
  let throwAnimT = null; // início do movimento de arremesso da mão
  const THROW_ANIM = 0.32;
  const flares = []; // sinalizadores voando
  const smokes = []; // sinalizadores no chão soltando fumaça { mesh, column, x, z, gy, born, crate, owner }
  const canvasEl = () => (typeof document !== 'undefined' ? document.getElementById('game') : null);

  function onAimMouseDown(e) {
    if (!aim) return;
    if (e.button !== 0 && e.button !== 2) return;
    const c = canvasEl();
    if (e.target !== c && !(c && c.contains && c.contains(e.target))) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    swallowUpUntil = performance.now() + 600;
    if (e.button === 0) confirmAim();
    else cancelAim(true);
  }
  let swallowUpUntil = 0;
  function onAimMouseUp(e) {
    if (!aim && performance.now() > swallowUpUntil) return;
    if (e.button !== 0 && e.button !== 2) return;
    e.stopImmediatePropagation();
  }
  function onAimContext(e) { if (aim) { e.preventDefault(); e.stopImmediatePropagation(); } }
  const flareHand = deps.fpScene ? createFlareHand(deps.fpScene, deps.getSkin) : null;
  let listenersOn = false;
  function setListeners(on) {
    if (typeof window === 'undefined' || on === listenersOn) return;
    listenersOn = on;
    const m = on ? 'addEventListener' : 'removeEventListener';
    window[m]('mousedown', onAimMouseDown, true);
    window[m]('mouseup', onAimMouseUp, true);
    window[m]('contextmenu', onAimContext, true);
  }

  function beginAim(owner) {
    if (!owner || !deps.getMap()) return false;
    if (aim) return true;
    const marker = makeAimMarker();
    marker.visible = false;
    deps.scene.add(marker);
    aim = { owner, marker, target: null };
    setListeners(true);
    ensureAimUi().hidden = false;
    deps.flashMsg('Caixa da granja: mire no chão e clique onde ela deve pousar');
    return true;
  }

  function endAim() {
    if (!aim) return;
    if (aim.marker.parent) aim.marker.parent.remove(aim.marker);
    aim = null;
    const ui = document.getElementById('cpAim');
    if (ui) ui.hidden = true;
  }

  function cancelAim(refund) {
    if (!aim) return false;
    const owner = aim.owner;
    endAim();
    if (refund && owner && owner.isPlayer && deps.bankStreak) {
      deps.bankStreak('carepackage');
    }
    return true;
  }

  // ponto do chão onde a mira (centro da tela) bate
  function aimPoint() {
    const cam = deps.camera;
    if (!cam) return null;
    const p = deps.getPlayer();
    const o = cam.position;
    const d = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion).normalize();
    let hit = null;
    if (deps.rayWorld) {
      const t = deps.rayWorld(o, d, AIM_RANGE + 20);
      if (t != null && Number.isFinite(t) && t > 0) hit = o.clone().addScaledVector(d, t);
    }
    if (!hit) {
      // sem raycast: anda pelo raio até cruzar o chão
      for (let t = 0.5; t < AIM_RANGE + 20; t += 0.25) {
        const q = o.clone().addScaledVector(d, t);
        const g = deps.groundAt(q.x, q.z, q.y + 0.5);
        if (q.y <= g + 0.05) { hit = q; break; }
      }
    }
    if (!hit && p) {
      // olhando pro céu/horizonte: usa um ponto à frente
      const x = p.pos.x - Math.sin(p.yaw) * 14, z = p.pos.z - Math.cos(p.yaw) * 14;
      hit = new THREE.Vector3(x, 0, z);
    }
    if (!hit) return null;
    let x = hit.x, z = hit.z;
    if (p) {
      const dx = x - p.pos.x, dz = z - p.pos.z, dist = Math.hypot(dx, dz);
      if (dist > AIM_RANGE) { x = p.pos.x + (dx / dist) * AIM_RANGE; z = p.pos.z + (dz / dist) * AIM_RANGE; }
      else if (dist < AIM_MIN) {
        const ux = dist > 0.01 ? dx / dist : -Math.sin(p.yaw), uz = dist > 0.01 ? dz / dist : -Math.cos(p.yaw);
        x = p.pos.x + ux * AIM_MIN; z = p.pos.z + uz * AIM_MIN;
      }
    }
    const c = clampToMap(x, z);
    const refY = hit.y != null ? hit.y + 1.2 : (p ? p.pos.y + 3 : 6);
    const gy = deps.groundAt(c.x, c.z, refY);
    return { x: c.x, y: gy, z: c.z };
  }

  function confirmAim(pt = null) {
    if (!aim) return false;
    const target = pt ? (() => { const c = clampToMap(pt.x, pt.z); return { x: c.x, y: deps.groundAt(c.x, c.z, (pt.y ?? 0) + 3), z: c.z }; })() : aim.target;
    if (!target) { deps.flashMsg('Mire no chão pra escolher onde a caixa pousa'); return false; }
    const owner = aim.owner;
    endAim();
    startThrow(owner, target);
    return true;
  }

  function startThrow(owner, target) {
    thr = { owner, target, t: deps.getTime(), released: false };
    // vira o jogador de leve? não: o arremesso sai na direção da mira atual, e o sinalizador vai até o ponto escolhido
    // animação própria da mão do sinalizador (não usa a do Copo Bomba, que mostrava a mão do copo junto)
    throwAnimT = deps.getTime();
    if (deps.sfx && deps.sfx.toss) deps.sfx.toss(1);
  }

  function releaseFlare() {
    if (!thr) return;
    const { owner, target } = thr;
    thr.released = true;
    const cam = deps.camera;
    const from = new THREE.Vector3();
    if (cam) {
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion);
      const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion);
      from.copy(cam.position).addScaledVector(right, 0.45).addScaledVector(fwd, 1.5); from.y -= 0.3; // sai da mão no canto inferior direito, longe o bastante pra não aparecer gigante
    } else from.set(owner.pos.x, owner.pos.y + 1.5, owner.pos.z);
    const mesh = makeFlareMesh(1.3);
    mesh.position.copy(from);
    deps.scene.add(mesh);
    const dist = Math.hypot(target.x - from.x, target.z - from.z);
    const T = Math.max(0.55, Math.min(1.9, 0.45 + dist / 22));
    const g = -20;
    const to = new THREE.Vector3(target.x, target.y + 0.05, target.z);
    const vel = new THREE.Vector3((to.x - from.x) / T, (to.y - from.y - 0.5 * g * T * T) / T, (to.z - from.z) / T);
    flares.push({ mesh, pos: from.clone(), vel, target, owner, age: 0, T, spin: 9 });
    thr = null;
  }

  function landFlare(f) {
    if (f.mesh.parent) f.mesh.parent.remove(f.mesh);
    const gy = f.target.y;
    const mesh = makeFlareMesh(1.3);
    mesh.position.set(f.target.x, gy, f.target.z);
    mesh.rotation.z = 0.35;
    deps.scene.add(mesh);
    const column = makeSmokeColumn();
    column.position.set(f.target.x, gy, f.target.z);
    deps.scene.add(column);
    if (deps.sfx && deps.sfx.pop) deps.sfx.pop(0.5);
    smokes.push({ mesh, column, x: f.target.x, z: f.target.z, gy, born: deps.getTime(), dropAt: deps.getTime() + 0.9, crate: null, owner: f.owner, target: f.target });
    if (f.owner && f.owner.isPlayer) deps.flashMsg('Sinalizador no chão · Caixa da granja a caminho!');
  }

  function removeSmoke(s) {
    if (s.mesh && s.mesh.parent) s.mesh.parent.remove(s.mesh);
    if (s.column && s.column.parent) s.column.parent.remove(s.column);
    const i = smokes.indexOf(s);
    if (i >= 0) smokes.splice(i, 1);
  }

  function updateAimAndFlare(dt) {
    const now = deps.getTime();
    const p = deps.getPlayer();
    const active = deps.isActive ? deps.isActive() : true;
    if (aim) {
      if (!p || !p.alive || aim.owner !== p || !active) { cancelAim(false); }
      else {
        const pt = aimPoint();
        aim.target = pt;
        if (pt) {
          aim.marker.visible = true;
          aim.marker.position.set(pt.x, pt.y, pt.z);
          const k = 1 + 0.06 * Math.sin(now * 5);
          aim.marker.scale.set(k, 1, k);
          aim.marker.rotation.y += dt * 0.6;
        } else aim.marker.visible = false;
      }
    }
    if (thr) {
      if (!p || !p.alive || !active) thr = null; // morreu antes de soltar
      else if (!thr.released && now - thr.t >= 0.1) releaseFlare();
    }
    for (let i = flares.length - 1; i >= 0; i--) {
      const f = flares[i];
      f.age += dt;
      f.vel.y += -20 * dt;
      f.pos.addScaledVector(f.vel, dt);
      f.mesh.position.copy(f.pos);
      f.mesh.rotation.x += f.spin * dt;
      f.mesh.rotation.z += f.spin * 0.6 * dt;
      if (f.age >= f.T || (f.age > 0.2 && f.pos.y <= f.target.y + 0.05 && f.vel.y < 0)) {
        flares.splice(i, 1);
        landFlare(f);
      }
    }
    for (let i = smokes.length - 1; i >= 0; i--) {
      const s = smokes[i];
      if (!s.crate && now >= s.dropAt) {
        s.crate = dropCrate(s.owner, { ...s.target, quiet: true });
      }
      const landed = s.crate && s.crate.state === 'landed';
      const fade = landed ? Math.max(0, 1 - (now - s.crate.landedAt) / 2.5) : 1;
      animateSmokeColumn(s.column, now, dt, fade);
      const gone = (s.crate && !crates.includes(s.crate)) || (landed && fade <= 0) || now - s.born > CARE_PACKAGE.life + 12;
      if (gone) removeSmoke(s);
    }
    if (!aim && listenersOn && performance.now() > swallowUpUntil) setListeners(false);
    // mão segurando o sinalizador enquanto escolhe o lugar
    if (flareHand) {
      const flicking = throwAnimT == null ? 0 : Math.min(1, (now - throwAnimT) / THROW_ANIM);
      if (throwAnimT != null && now - throwAnimT >= THROW_ANIM) throwAnimT = null;
      if (flicking > 0 && flicking < 1 && p && p.alive) flareHand.flick(flicking, !!thr && !thr.released);
      else flareHand.visible = !!aim && !!p && p.alive && active;
    }
  }

  function reset() {
    while (crates.length) removeCrate(crates[0]);
    endAim();
    thr = null; throwAnimT = null;
    for (const f of flares.splice(0)) if (f.mesh.parent) f.mesh.parent.remove(f.mesh);
    while (smokes.length) removeSmoke(smokes[0]);
    setListeners(false);
    if (flareHand) flareHand.hide();
    const prompt = document.getElementById('cpPrompt');
    if (prompt) prompt.hidden = true;
  }

  function getState() {
    return {
      crates: crates.map((c) => ({
        id: c.id,
        state: c.state,
        pos: [Number(c.pos.x.toFixed(2)), Number(c.pos.y.toFixed(2)), Number(c.pos.z.toFixed(2))],
        groundY: Number(c.groundY.toFixed(2)),
        rewardId: c.reward.id,
        rewardLabel: c.reward.label,
        stealProg: Number(c.stealProg.toFixed(2)),
      })),
      lastOpened,
      aiming: !!aim,
      aimTarget: aim && aim.target ? [aim.target.x, aim.target.y, aim.target.z].map((v) => Number(v.toFixed(2))) : null,
      throwing: !!thr,
      flares: flares.map((f) => [f.pos.x, f.pos.y, f.pos.z].map((v) => Number(v.toFixed(2)))),
      signals: smokes.map((s) => ({ x: +s.x.toFixed(2), z: +s.z.toFixed(2), dropped: !!s.crate })),
    };
  }

  const isAiming = () => !!aim;
  const isBusy = () => !!aim || !!thr || throwAnimT != null; // escolhendo ou arremessando: a arma fica guardada
  return { spawn, dropCrate, update, tryOpen, nearestFor, claimCrate, reset, getState, isAiming, isBusy, confirmAim, cancelAim };
}
