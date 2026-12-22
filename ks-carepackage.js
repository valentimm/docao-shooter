// ============================================================
//  Killstreak: Caixa da granja (Care Package) — id: 'carepackage'
//  Módulo autocontido. Uma caixa cai de paraquedas num ponto do mapa;
//  ao abrir (tecla E), entrega um killstreak aleatório (ou bônus).
//  Se um inimigo chegar e ficar perto, ele rouba o conteúdo.
// ============================================================
import * as THREE from 'three';
import { CARE_PACKAGE } from './shared/killstreaks.js';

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
        background:rgba(16,12,10,.86);border:2px solid #e6c34a;color:#fff2d6;
        font-family:var(--font);font-size:15px;letter-spacing:.4px;
        text-shadow:0 2px 0 #000;box-shadow:0 8px 22px rgba(0,0,0,.45);
      }
      #cpPrompt[hidden]{display:none!important}
      #cpPrompt small{display:block;font-size:11px;color:#9df5b6;text-align:center;margin-top:2px}
    `;
    document.head.appendChild(st);
  }
  return el;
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

  function spawn(owner, customPos = null) {
    if (!owner || !deps.getMap()) return null;
    const ahead = CARE_PACKAGE.dropAhead;
    const rawX = customPos ? customPos.x : owner.pos.x - Math.sin(owner.yaw) * ahead;
    const rawZ = customPos ? customPos.z : owner.pos.z - Math.cos(owner.yaw) * ahead;
    const pt = clampToMap(rawX, rawZ);
    const gy = deps.groundAt(pt.x, pt.z, (owner.pos.y || 0) + 6);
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
    if (owner.isPlayer) {
      deps.flashMsg('Caixa da granja (Care Package) a caminho!');
    }
    return crate;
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
      deps.flashMsg(`Care Package aberto: ${reward.label}!`);
    } else {
      // Inimigo (bot) pegou a caixa: ele fica com o conteúdo!
      const cap = Math.max(claimer.hpCap || 100, 180);
      claimer.hpCap = cap;
      claimer.hp = cap;
      claimer.cpBuffUntil = deps.getTime() + 18;
      if (deps.sfx && deps.sfx.pop) deps.sfx.pop(0.6);
      deps.flashMsg(`${claimer.name || 'Inimigo'} roubou o Care Package (${reward.label})!`);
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
      prompt.innerHTML = `[E] Abrir Caixa da granja · Care Package<small>${near.reward.label}</small>`;
    } else {
      prompt.hidden = true;
    }
  }

  function reset() {
    while (crates.length) removeCrate(crates[0]);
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
    };
  }

  return { spawn, update, tryOpen, nearestFor, claimCrate, reset, getState };
}
