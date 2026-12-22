// ============================================================
//  Killstreak: Matilha da granja (Attack Dogs) — id: 'dogs'
//  Módulo autocontido. Solta uma matilha de cães aliados low-poly
//  que perseguem e atacam inimigos pelo mapa por tempo limitado.
// ============================================================
import * as THREE from 'three';
import { DOGS } from './shared/killstreaks.js';

const COATS = [0xc98a4b, 0x8b5a2b, 0xd8b07a, 0x5c4033]; // caramelo, marrom, palha, chocolate

function makeDogMesh(coatHex) {
  const g = new THREE.Group();
  const coat = new THREE.MeshLambertMaterial({ color: coatHex });
  const dark = new THREE.MeshLambertMaterial({ color: 0x2a1d14 });
  const collar = new THREE.MeshBasicMaterial({ color: 0x4de880 }); // coleira aliada verde
  const eye = new THREE.MeshBasicMaterial({ color: 0x111111 });

  // Tronco
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.92), coat);
  body.position.set(0, 0.52, 0);
  g.add(body);

  // Coleira
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.12, 0.14), collar);
  neck.position.set(0, 0.64, 0.42);
  g.add(neck);

  // Cabeça + focinho (+Z é a frente do cão)
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.38), coat);
  head.position.set(0, 0.76, 0.55);
  g.add(head);

  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.24), dark);
  snout.position.set(0, 0.71, 0.8);
  g.add(snout);

  for (const sx of [-0.11, 0.11]) {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.18, 0.1), dark);
    ear.position.set(sx * 1.4, 0.97, 0.52);
    g.add(ear);
    const e = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.04), eye);
    e.position.set(sx, 0.81, 0.74);
    g.add(e);
  }

  // Rabo
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.34), dark);
  tail.position.set(0, 0.68, -0.58);
  tail.rotation.x = 0.45;
  g.add(tail);

  // 4 patas articuladas
  const legGeo = new THREE.BoxGeometry(0.13, 0.36, 0.13);
  const legs = [];
  for (const [lx, lz] of [[-0.15, 0.32], [0.15, 0.32], [-0.15, -0.32], [0.15, -0.32]]) {
    const leg = new THREE.Mesh(legGeo, dark);
    leg.position.set(lx, 0.18, lz);
    g.add(leg);
    legs.push(leg);
  }

  g.userData = { legs, tail, head };
  return g;
}

function ensureDogsHud() {
  let el = document.getElementById('dogsHud');
  if (!el) {
    el = document.createElement('div');
    el.id = 'dogsHud';
    el.hidden = true;
    document.body.appendChild(el);
    const st = document.createElement('style');
    st.textContent = `
      #dogsHud{
        position:fixed;top:66px;right:16px;z-index:19;
        padding:6px 12px;border-radius:8px;pointer-events:none;user-select:none;
        background:rgba(18,14,12,.86);border:2px solid #d6a24a;color:#ffe7b3;
        font-family:var(--font);font-size:13px;letter-spacing:.4px;
        text-shadow:0 1px 0 #000;box-shadow:0 6px 18px rgba(0,0,0,.4);
      }
      #dogsHud[hidden]{display:none!important}
    `;
    document.head.appendChild(st);
  }
  return el;
}

export function createDogsSystem(deps) {
  // deps: { scene, groundAt, collides, getMap, getEntities, getPlayer, friends, damageEnemy, flashMsg, sfx, getTime }
  const dogs = [];
  let nextId = 1;
  let totalBites = 0;
  let totalKills = 0;

  function removeDog(d) {
    if (d.mesh && d.mesh.parent) d.mesh.parent.remove(d.mesh);
    const idx = dogs.indexOf(d);
    if (idx >= 0) dogs.splice(idx, 1);
  }

  function clampToMap(x, z) {
    const map = deps.getMap();
    if (!map || !map.size) return { x, z };
    const hx = Math.max(4, (map.size[0] || 24) - 1.5);
    const hz = Math.max(4, (map.size[1] || 24) - 1.5);
    return {
      x: Math.max(-hx, Math.min(hx, x)),
      z: Math.max(-hz, Math.min(hz, z)),
    };
  }

  function spawnPack(owner) {
    if (!owner || !deps.getMap()) return [];
    const now = deps.getTime();
    const spawned = [];
    for (let i = 0; i < DOGS.count; i++) {
      const ang = (i / DOGS.count) * Math.PI * 2 + (owner.yaw || 0);
      const dist = 2.2 + (i % 2) * 0.9;
      const pt = clampToMap(owner.pos.x + Math.sin(ang) * dist, owner.pos.z + Math.cos(ang) * dist);
      const gy = deps.groundAt(pt.x, pt.z, (owner.pos.y || 0) + 2);
      const mesh = makeDogMesh(COATS[i % COATS.length]);
      mesh.position.set(pt.x, gy, pt.z);
      deps.scene.add(mesh);

      const dog = {
        id: nextId++,
        owner,
        pos: new THREE.Vector3(pt.x, gy, pt.z),
        yaw: ang,
        hp: DOGS.hp,
        alive: true,
        born: now,
        until: now + DOGS.life,
        nextBite: now + 0.35,
        phase: Math.random() * Math.PI * 2,
        lunge: 0,
        targetName: '',
        mesh,
      };
      dogs.push(dog);
      spawned.push(dog);
    }
    if (owner.isPlayer) {
      deps.flashMsg(`Matilha da granja (Attack Dogs) solta · ${DOGS.count} cães (${DOGS.life}s)`);
      const hud = ensureDogsHud();
      hud.hidden = false;
      hud.textContent = `MATILHA DA GRANJA · ATTACK DOGS · ${dogs.filter((d) => d.owner === owner && d.alive).length} cães · ${DOGS.life}s`;
    }
    return spawned;
  }

  function pickTarget(dog, entities) {
    let best = null;
    let bestScore = Infinity;
    for (const e of entities) {
      if (!e.alive || e === dog.owner || deps.friends(e, dog.owner)) continue;
      const d = Math.hypot(e.pos.x - dog.pos.x, e.pos.z - dog.pos.z);
      // Pequeno spread por id do cão para não empilhar tudo no mesmo alvo
      const spread = ((dog.id + (e.id || 0)) % 3) * 1.1;
      const score = d + spread;
      if (score < bestScore) {
        bestScore = score;
        best = e;
      }
    }
    return best;
  }

  function tryMove(dog, dx, dz, dt) {
    const step = DOGS.speed * dt;
    const len = Math.hypot(dx, dz) || 1;
    const ux = dx / len;
    const uz = dz / len;

    // Tenta linha reta; se bater em obstáculo, desliza lateralmente
    const tries = [
      [ux, uz],
      [ux * 0.7 - uz * 0.7, uz * 0.7 + ux * 0.7],
      [ux * 0.7 + uz * 0.7, uz * 0.7 - ux * 0.7],
      [-uz, ux],
      [uz, -ux],
    ];
    for (const [tx, tz] of tries) {
      const nx = dog.pos.x + tx * step;
      const nz = dog.pos.z + tz * step;
      const pt = clampToMap(nx, nz);
      const ny = deps.groundAt(pt.x, pt.z, dog.pos.y + 1.4);
      if (ny - dog.pos.y <= 1.25 && (!deps.collides || !deps.collides(pt.x, ny, pt.z))) {
        dog.pos.set(pt.x, ny, pt.z);
        dog.yaw = Math.atan2(tx, tz);
        return true;
      }
    }
    return false;
  }

  function update(dt) {
    const now = deps.getTime();
    const entities = deps.getEntities();
    const player = deps.getPlayer();

    for (let i = dogs.length - 1; i >= 0; i--) {
      const d = dogs[i];
      if (!d.alive || d.hp <= 0 || now >= d.until) {
        removeDog(d);
        continue;
      }

      const target = pickTarget(d, entities);
      d.targetName = target ? (target.name || 'inimigo') : '';

      let moving = false;
      if (target) {
        const dx = target.pos.x - d.pos.x;
        const dz = target.pos.z - d.pos.z;
        const dist = Math.hypot(dx, dz);

        if (dist > DOGS.biteRange * 0.85) {
          moving = tryMove(d, dx, dz, dt);
        } else {
          d.yaw = Math.atan2(dx, dz);
        }

        if (dist <= DOGS.biteRange && Math.abs(target.pos.y - d.pos.y) < 2.2 && now >= d.nextBite) {
          d.nextBite = now + DOGS.biteRate;
          d.lunge = 0.22;
          totalBites++;
          const killed = deps.damageEnemy(target, DOGS.biteDmg, d.owner);
          if (killed) totalKills++;
          if (deps.sfx && deps.sfx.pop) deps.sfx.pop(0.5);
        }
      } else if (d.owner && d.owner.alive) {
        // Sem inimigos vivos: acompanha o dono em patrulha
        const dx = d.owner.pos.x - d.pos.x;
        const dz = d.owner.pos.z - d.pos.z;
        if (Math.hypot(dx, dz) > 3.5) {
          moving = tryMove(d, dx, dz, dt);
        }
      }

      // Animação de galope, rabo e bote
      d.phase += dt * (moving ? 16 : 5);
      d.lunge = Math.max(0, d.lunge - dt);
      const { legs, tail } = d.mesh.userData;
      if (legs && legs.length === 4) {
        const amp = moving ? 0.65 : 0.06;
        legs[0].rotation.x = Math.sin(d.phase) * amp;
        legs[1].rotation.x = Math.sin(d.phase + Math.PI) * amp;
        legs[2].rotation.x = Math.sin(d.phase + Math.PI) * amp;
        legs[3].rotation.x = Math.sin(d.phase) * amp;
      }
      if (tail) tail.rotation.z = Math.sin(d.phase * 1.3) * 0.5;

      const hop = d.lunge > 0 ? Math.sin((d.lunge / 0.22) * Math.PI) * 0.35 : (moving ? Math.abs(Math.sin(d.phase)) * 0.08 : 0);
      d.mesh.position.set(d.pos.x, d.pos.y + hop, d.pos.z);
      d.mesh.rotation.y = d.yaw;
    }

    // HUD compacto enquanto houver cães do jogador ativos
    const hud = ensureDogsHud();
    const myDogs = player ? dogs.filter((d) => d.owner === player && d.alive) : [];
    if (myDogs.length > 0) {
      const rem = Math.max(0, Math.ceil(Math.max(...myDogs.map((d) => d.until - now))));
      hud.hidden = false;
      hud.textContent = `MATILHA DA GRANJA · ATTACK DOGS · ${myDogs.length} cães · ${rem}s`;
    } else {
      hud.hidden = true;
    }
  }

  function reset() {
    while (dogs.length) removeDog(dogs[0]);
    totalBites = 0;
    totalKills = 0;
    const hud = document.getElementById('dogsHud');
    if (hud) hud.hidden = true;
  }

  function getState() {
    const now = deps.getTime();
    return {
      count: dogs.length,
      totalBites,
      totalKills,
      dogs: dogs.map((d) => ({
        id: d.id,
        hp: d.hp,
        pos: [Number(d.pos.x.toFixed(2)), Number(d.pos.y.toFixed(2)), Number(d.pos.z.toFixed(2))],
        target: d.targetName,
        remaining: Number(Math.max(0, d.until - now).toFixed(1)),
      })),
    };
  }

  return { spawnPack, update, reset, getState };
}
