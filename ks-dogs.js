// ============================================================
//  Killstreak: Porquinhos da Granja — id: 'dogs'
//  Módulo autocontido. Solta até 4 porquinhos aliados low-poly de quatro patas (estilo dos antigos attack dogs)
//  que perseguem e atacam inimigos pelo mapa por tempo limitado.
// ============================================================
import * as THREE from 'three';
import { DOGS } from './shared/killstreaks.js';
import { MELEE } from './shared/rules.js';

const PIGLET_NAME = 'Porquinhos da Granja';

// Área de acerto do porquinho de quatro patas: três esferas ao longo do corpo (traseira, tronco, cabeça),
// no eixo do porquinho (local +Z = frente), giradas pelo yaw dele. Cada item: [altura, raio, avanço em Z].
const HIT_SPHERES = [[0.36, 0.33, -0.30], [0.37, 0.35, 0.06], [0.44, 0.30, 0.50], [0.48, 0.19, 0.80]];

const puffGeo = new THREE.SphereGeometry(0.09, 6, 5);

function raySphereT(o, d, c, r) {
  const ox = o.x - c.x, oy = o.y - c.y, oz = o.z - c.z;
  const b = ox * d.x + oy * d.y + oz * d.z;
  const h = b * b - (ox * ox + oy * oy + oz * oz - r * r);
  if (h < 0) return null;
  const q = Math.sqrt(h), t0 = -b - q, t1 = -b + q;
  if (t1 < 0) return null;
  return t0 >= 0 ? t0 : 0;
}


// Porquinho aliado de quatro patas: animal low-poly feito de caixas, no estilo dos antigos attack dogs.
// Rosa de porco, focinho achatado com narinas, orelhas de porco, rabinho enrolado e lenço verde de aliado no pescoço.
// Sem presas: é porquinho, nunca javali. +Z é a frente.
function makePigletMesh() {
  const g = new THREE.Group();
  const pink = new THREE.MeshLambertMaterial({ color: 0xf7a8b8 });
  const pinkDark = new THREE.MeshLambertMaterial({ color: 0xe68ba0 }); // patas e rabinho, um tom abaixo
  const snoutM = new THREE.MeshLambertMaterial({ color: 0xee8aa0 });
  const earIn = new THREE.MeshLambertMaterial({ color: 0xd9708a });
  const nostrilM = new THREE.MeshLambertMaterial({ color: 0x6e2a3c });
  const hoofM = new THREE.MeshLambertMaterial({ color: 0x8a4a5a });
  const scarf = new THREE.MeshBasicMaterial({ color: 0x4de880 }); // verde de aliado
  const eye = new THREE.MeshBasicMaterial({ color: 0x111111 });
  const box = (w, h, d, m, x, y, z, parent = g) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); parent.add(o); return o; };

  // Tronco gordinho e comprido
  box(0.52, 0.42, 0.86, pink, 0, 0.43, -0.02);

  // Pescoço curto ligando tronco e cabeça
  box(0.40, 0.34, 0.18, pink, 0, 0.46, 0.42);

  // Lenço/bandana verde de aliado no pescoço + ponta pendurada no peito
  box(0.56, 0.12, 0.16, scarf, 0, 0.50, 0.40);
  box(0.12, 0.18, 0.04, scarf, 0, 0.36, 0.485);

  // Cabeça (+Z é a frente)
  const head = box(0.44, 0.38, 0.40, pink, 0, 0.55, 0.62);

  // Focinho achatado (disco curto e largo) com duas narinas
  box(0.26, 0.19, 0.12, snoutM, 0, 0.50, 0.87);
  for (const sx of [-0.06, 0.06]) box(0.045, 0.065, 0.02, nostrilM, sx, 0.50, 0.935);

  // Olhos e orelhas de porco (triangulares, caídas pra frente)
  for (const sx of [-1, 1]) {
    box(0.055, 0.06, 0.03, eye, sx * 0.14, 0.62, 0.815);
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.25, 4), pink);
    ear.position.set(sx * 0.15, 0.77, 0.58);
    ear.rotation.set(0.75, Math.PI / 4, -sx * 0.35);
    ear.scale.set(1, 1, 0.45);
    g.add(ear);
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.14, 4), earIn);
    inner.position.set(sx * 0.15, 0.765, 0.605);
    inner.rotation.copy(ear.rotation);
    inner.scale.set(1, 1, 0.45);
    g.add(inner);
  }

  // Rabinho enrolado (espiral low-poly de bloquinhos, subindo e voltando pra frente)
  const tail = new THREE.Group();
  tail.position.set(0, 0.50, -0.45);
  g.add(tail);
  const curl = [[0.00, -0.04], [0.05, -0.09], [0.11, -0.11], [0.16, -0.08], [0.18, -0.02], [0.15, 0.02], [0.10, 0.01]];
  for (const [ty, tz] of curl) box(0.07, 0.07, 0.07, pinkDark, 0, ty, tz, tail);

  // 4 patas articuladas no quadril (curtas e grossas, com casquinho)
  const legs = [];
  for (const [lx, lz] of [[-0.16, 0.28], [0.16, 0.28], [-0.16, -0.30], [0.16, -0.30]]) {
    const hip = new THREE.Group();
    hip.position.set(lx, 0.26, lz);
    g.add(hip);
    box(0.14, 0.26, 0.15, pinkDark, 0, -0.13, 0, hip);
    box(0.145, 0.05, 0.155, hoofM, 0, -0.235, 0.002, hip);
    legs.push(hip);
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
  const fx = []; // efeitos de morte em andamento
  let totalHurt = 0, totalDead = 0;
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
    // Antes: size − 1,5 m. Isso cortava faixas andáveis junto às paredes externas (ex.: a passagem ao sul do
    // caixote na Vizinhança, em z ≈ −25), e o porquinho ficava preso na borda invisível tentando seguir a rota.
    // As paredes externas já bloqueiam pela colisão; aqui só impede sair do mapa.
    const hx = Math.max(4, (map.size[0] || 24) - 0.35);
    const hz = Math.max(4, (map.size[1] || 24) - 0.35);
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
      const mesh = makePigletMesh();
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
      deps.flashMsg(`${PIGLET_NAME} soltos · ${DOGS.count} porquinhos (${DOGS.life}s)`);
      const hud = ensureDogsHud();
      hud.hidden = false;
      hud.textContent = `${PIGLET_NAME.toUpperCase()} · ${dogs.filter((d) => d.owner === owner && d.alive).length} porquinhos · ${DOGS.life}s`;
    }
    return spawned;
  }


  // Só inimigos do dono ferem o porquinho: o próprio dono e os aliados dele não.
  function hostile(d, attacker) {
    if (!attacker || !d.owner) return false;
    if (attacker === d.owner) return false;
    return !deps.friends(attacker, d.owner);
  }

  function spawnDeathFx(d) {
    const group = new THREE.Group();
    const parts = [];
    const cols = [0xffb3c6, 0xff8fab, 0xfff1f5, 0x4de880];
    for (let i = 0; i < 12; i++) {
      const m = new THREE.Mesh(puffGeo, new THREE.MeshBasicMaterial({ color: cols[i % cols.length], transparent: true }));
      const a = (i / 12) * Math.PI * 2 + Math.random() * 0.4;
      m.position.set(Math.cos(a) * 0.2, 0.22 + Math.random() * 0.3, Math.sin(a) * 0.3);
      group.add(m);
      parts.push({ m, v: new THREE.Vector3(Math.cos(a) * (1.4 + Math.random()), 1.6 + Math.random() * 1.4, Math.sin(a) * (1.4 + Math.random())) });
    }
    group.position.copy(d.pos);
    deps.scene.add(group);
    fx.push({ group, parts, t: 0, life: 0.55 });
  }

  function updateFx(dt) {
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i];
      f.t += dt;
      const k = Math.min(1, f.t / f.life);
      for (const p of f.parts) {
        p.m.position.addScaledVector(p.v, dt);
        p.v.y -= 5 * dt;
        p.m.material.opacity = 1 - k;
        p.m.scale.setScalar(1 + k * 0.8);
      }
      if (k >= 1) {
        deps.scene.remove(f.group);
        for (const p of f.parts) p.m.material.dispose();
        fx.splice(i, 1);
      }
    }
  }

  // Aplica dano vindo de 'attacker'. Devolve true se o porquinho morreu agora.
  function hurt(d, amount, attacker) {
    if (!d || !d.alive || !(amount > 0) || !hostile(d, attacker)) return false;
    d.hp -= amount;
    totalHurt++;
    if (d.hp <= 0) {
      d.hp = 0;
      d.alive = false;
      totalDead++;
      spawnDeathFx(d);
      removeDog(d);
      if (deps.sfx && deps.sfx.pop) deps.sfx.pop(0.6);
      return true;
    }
    return false;
  }

  // Tiro em linha reta (hitscan ou trecho de projétil). maxDist = até onde a bala foi (parede/corpo).
  // Devolve { dog, dist, point } do porquinho inimigo mais perto no caminho, ou null.
  function checkBulletHit(origin, dir, maxDist, shooter) {
    if (!dogs.length || !shooter) return null;
    let best = null;
    for (const d of dogs) {
      if (!d.alive || !hostile(d, shooter)) continue;
      for (const [y, r, f] of HIT_SPHERES) {
        const c = { x: d.pos.x + Math.sin(d.yaw) * f, y: d.pos.y + y, z: d.pos.z + Math.cos(d.yaw) * f };
        const t = raySphereT(origin, dir, c, r);
        if (t === null || t > maxDist) continue;
        if (!best || t < best.dist) best = { dog: d, dist: t, point: new THREE.Vector3(origin.x + dir.x * t, origin.y + dir.y * t, origin.z + dir.z * t) };
      }
    }
    return best;
  }

  // Golpe de faca/corpo a corpo: porquinho inimigo dentro do alcance e do cone da faca.
  function checkMelee(attacker, eye, dir, kind) {
    if (!dogs.length || !attacker) return null;
    const K = MELEE[kind] || MELEE.slash;
    let best = null;
    for (const d of dogs) {
      if (!d.alive || !hostile(d, attacker)) continue;
      const c = new THREE.Vector3(d.pos.x + Math.sin(d.yaw) * 0.06, d.pos.y + 0.38, d.pos.z + Math.cos(d.yaw) * 0.06);
      const dist = Math.max(0, eye.distanceTo(c) - 0.5);
      if (dist > K.range) continue;
      const v = c.clone().sub(eye), L = v.length();
      if (L > 0.3 && v.divideScalar(L).dot(dir) < Math.cos(Math.min(1.4, K.cone + 0.45))) continue;
      if (deps.los && L > 0.3 && !deps.los(eye, c)) continue;
      if (!best || dist < best.dist) best = { dog: d, dist, dmg: K.dmg, point: c };
    }
    return best;
  }

  // Explosão: dano cai com a distância, igual às outras explosões. Devolve quantos porquinhos morreram.
  function blast(c, owner, o) {
    if (!dogs.length || !owner || !o) return 0;
    let killed = 0;
    for (const d of dogs.slice()) {
      if (!d.alive || !hostile(d, owner)) continue;
      const dist = Math.hypot(d.pos.x - c.x, d.pos.y + 0.36 - c.y, d.pos.z - c.z);
      if (dist >= o.radius) continue;
      if (deps.los && !deps.los(c, new THREE.Vector3(d.pos.x, d.pos.y + 0.36, d.pos.z))) continue;
      const dmg = o.maxDmg * (0.35 + 0.65 * (1 - dist / o.radius));
      if (hurt(d, dmg, owner)) killed++;
    }
    return killed;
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

  // ---- Movimento: colisão com o corpo do porquinho, descida de beiradas, rota pelo grafo dos bots e desatolamento ----
  const PIG_R = 0.3;        // raio do corpo do porquinho (jogador: 0,42). Com o raio do jogador, um passo de 1 quadro (0,077 m)
  const PIG_H = 0.85;       // ao sair da beirada de um caixote/muro ainda encosta na lateral e a descida era recusada.
  const MAX_STEP_UP = 1.25; // mesmo limite de subida de antes
  const hits = (x, y, z) => !!deps.collides && deps.collides(x, y, z, PIG_H, PIG_R);

  // Onde o porquinho ficaria andando até (x, z) a partir da altura y. null = bloqueado.
  function probe(x, z, y) {
    const pt = clampToMap(x, z);
    // groundAt devolve o topo mais alto até a altura pedida + 0,45 (STEP). Pedindo y + 1,4 ele enxergava lajes/tetos
    // até y + 1,85: embaixo de uma laje baixa o "chão" virava o topo da laje e todo passo era recusado (preso).
    // Com y + 0,8 ele só enxerga até y + 1,25, o mesmo limite de subida.
    const ny = deps.groundAt(pt.x, pt.z, y + 0.8);
    if (ny - y > MAX_STEP_UP) return null;
    if (hits(pt.x, ny, pt.z)) return null;
    return { x: pt.x, y: ny, z: pt.z };
  }

  // Caminhada livre entre dois pontos (amostra a cada 0,25 m, mesma regra de subida/descida do passo)
  function clearLine(a, b) {
    const dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz), n = Math.max(1, Math.ceil(L / 0.25));
    let y = a.y;
    for (let i = 1; i <= n; i++) {
      const p = probe(a.x + dx * i / n, a.z + dz * i / n, y);
      if (!p) return false;
      y = p.y;
    }
    if (Math.abs(y - b.y) >= 0.6) return false;
    // Destino mais alto (subindo escada/rampa): a linha reta não pode descer no caminho. Sem isso, no meio da escada o
    // porquinho "via" o topo da plataforma em linha reta, cortava pela lateral da escada e caía de volta no chão,
    // repetindo a subida sem nunca chegar (ficava preso embaixo do alvo).
    if (b.y > a.y + 0.3) {
      let yy = a.y;
      for (let i = 1; i <= n; i++) {
        const p = probe(a.x + dx * i / n, a.z + dz * i / n, yy);
        if (!p || p.y < yy - 0.3) return false;
        yy = p.y;
      }
    }
    return true;
  }

  // Tenta andar 'step' metros na direção (dx, dz); se bater, desliza para os lados (mantém o lado que vinha contornando).
  function tryMove(dog, dx, dz, dt, speed = DOGS.speed, noDrop = false) {
    const step = speed * dt;
    const len = Math.hypot(dx, dz) || 1;
    const ux = dx / len, uz = dz / len;
    const side = dog.side || 1;
    const rot = (a) => [ux * Math.cos(a) - uz * Math.sin(a), uz * Math.cos(a) + ux * Math.sin(a)];
    const tries = [[ux, uz], rot(side * 0.78), rot(-side * 0.78), rot(side * Math.PI / 2), rot(-side * Math.PI / 2)];
    for (let i = 0; i < tries.length; i++) {
      const [tx, tz] = tries[i];
      const p = probe(dog.pos.x + tx * step, dog.pos.z + tz * step, dog.pos.y);
      // Subindo para um ponto mais alto da rota: não aceita passo que cai da escada/rampa pela lateral
      if (p && noDrop && p.y < dog.pos.y - 0.3) continue;
      if (p) {
        dog.pos.set(p.x, p.y, p.z);
        dog.yaw = Math.atan2(tx, tz);
        if (i > 0) dog.side = i % 2 === 1 ? side : -side;
        return true;
      }
    }
    return false;
  }

  // Tira o porquinho de dentro de geometria (nasceu encostado em parede/caixa): vai para o ponto livre mais perto.
  function freeIfEmbedded(dog) {
    if (!hits(dog.pos.x, dog.pos.y, dog.pos.z)) return false;
    for (let r = 0.15; r <= 2.4; r += 0.15) {
      let best = null, bd = Infinity;
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2 + dog.id;
        const pt = clampToMap(dog.pos.x + Math.sin(a) * r, dog.pos.z + Math.cos(a) * r);
        const ny = deps.groundAt(pt.x, pt.z, dog.pos.y + 1.0);
        if (Math.abs(ny - dog.pos.y) > 1.0 || hits(pt.x, ny, pt.z)) continue;
        const d = Math.hypot(pt.x - dog.pos.x, pt.z - dog.pos.z);
        if (d < bd) { bd = d; best = { x: pt.x, y: ny, z: pt.z }; }
      }
      if (best) { dog.pos.set(best.x, best.y, best.z); return true; }
    }
    return false;
  }

  // Rota pelo grafo de navegação dos bots (quando o jogo passa deps.getNav). Devolve o ponto para onde andar.
  function routeGoal(dog, goal, now) {
    const nav = deps.getNav && deps.getNav();
    if (!nav || !nav.path) return goal;
    const stale = !dog.path || now >= dog.repathAt || !dog.pathGoal || Math.hypot(dog.pathGoal.x - goal.x, dog.pathGoal.z - goal.z) > 2.5;
    if (stale) {
      dog.repathAt = now + 0.6 + (dog.id % 4) * 0.1;
      dog.pathGoal = { x: goal.x, y: goal.y, z: goal.z };
      dog.path = nav.path(dog.pos, goal) || [];
      dog.pathIdx = 0;
    }
    const P = dog.path;
    if (!P || P.length < 2) return goal;
    while (dog.pathIdx < P.length - 1 && Math.hypot(P[dog.pathIdx].x - dog.pos.x, P[dog.pathIdx].z - dog.pos.z) < 0.3 && Math.abs(P[dog.pathIdx].y - dog.pos.y) < 1.0) dog.pathIdx++;
    let idx = Math.min(dog.pathIdx, P.length - 1);
    // Não pula pontos quando o próximo ponto da rota está mais alto (escada/rampa): o atalho cortava a lateral da escada
    for (let j = P[idx].y > dog.pos.y + 0.3 ? idx : Math.min(P.length - 1, idx + 3); j > idx; j--) {
      if (clearLine(dog.pos, P[j])) { idx = j; break; }
    }
    dog.pathIdx = idx;
    if (idx >= P.length - 1 && clearLine(dog.pos, goal)) return goal;
    return P[idx];
  }

  // Desatolamento: parado há tempo demais, procura uma saída (descer da beirada, contornar) e anda até ela por um instante.
  function pickEscape(dog, gx, gz) {
    let best = null, bs = -Infinity;
    const base = Math.atan2(gx, gz);
    for (const r of [0.9, 1.5, 2.2]) {
      for (let i = 0; i < 16; i++) {
        const a = base + (i / 16) * Math.PI * 2;
        const x = dog.pos.x + Math.sin(a) * r, z = dog.pos.z + Math.cos(a) * r;
        const p = probe(x, z, dog.pos.y);
        if (!p) continue;
        if (Math.hypot(p.x - dog.pos.x, p.z - dog.pos.z) < 0.6) continue; // saída tem que tirar do lugar
        if (!clearLine(dog.pos, p)) continue;
        const score = -Math.hypot(p.x - gx, p.z - gz) - Math.abs(p.y - dog.pos.y) * 0.2 - r * 0.1;
        if (score > bs) { bs = score; best = p; }
      }
    }
    return best;
  }

  // Separação suave entre porquinhos: quem está perto demais se afasta aos poucos, sem empurrão brusco.
  const SEP_DIST = 1.2;     // distância desejada entre centros (corpo ~0,56 de largura e ~1,4 de comprimento)
  const SEP_SPEED = 5.0;    // m/s máximos do afastamento (anda a 4,6 m/s: precisa conseguir abrir espaço enquanto correm juntos)
  function separate(dt) {
    const pushX = dogs.map(() => 0), pushZ = dogs.map(() => 0);
    for (let i = 0; i < dogs.length; i++) {
      const a = dogs[i];
      if (!a.alive) continue;
      for (let j = i + 1; j < dogs.length; j++) {
        const b = dogs[j];
        if (!b.alive || Math.abs(a.pos.y - b.pos.y) > 0.8) continue;
        let dx = a.pos.x - b.pos.x, dz = a.pos.z - b.pos.z;
        let d = Math.hypot(dx, dz);
        if (d >= SEP_DIST) continue;
        if (d < 1e-3) { const ang = (a.id * 2.399) % (Math.PI * 2); dx = Math.sin(ang); dz = Math.cos(ang); d = 1; }
        // quanto mais perto, mais rápido se afastam (mas sempre aos poucos, no máximo SEP_SPEED)
        const w = (SEP_DIST - d) / SEP_DIST;
        const v = SEP_SPEED * Math.min(1, w * 1.6) * dt;
        pushX[i] += dx / d * v; pushZ[i] += dz / d * v;
        pushX[j] -= dx / d * v; pushZ[j] -= dz / d * v;
      }
    }
    for (let i = 0; i < dogs.length; i++) {
      const a = dogs[i];
      let sx = pushX[i], sz = pushZ[i];
      const L = Math.hypot(sx, sz);
      if (L < 1e-5) continue;
      const maxPush = SEP_SPEED * dt;
      if (L > maxPush) { sx *= maxPush / L; sz *= maxPush / L; }
      // tenta o afastamento; se tiver parede, desliza pela parede em vez de atravessar
      let p = probe(a.pos.x + sx, a.pos.z + sz, a.pos.y);
      if (!p && Math.abs(sx) > 1e-5) p = probe(a.pos.x + sx, a.pos.z, a.pos.y);
      if (!p && Math.abs(sz) > 1e-5) p = probe(a.pos.x, a.pos.z + sz, a.pos.y);
      if (p && Math.abs(p.y - a.pos.y) < 0.6) a.pos.set(p.x, p.y, p.z);
    }
  }

  function update(dt) {
    updateFx(dt);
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
      let wantsMove = false, gx = d.pos.x, gz = d.pos.z;
      freeIfEmbedded(d);
      if (d.escUntil && now < d.escUntil && d.esc) {
        // seguindo uma saída escolhida pelo desatolamento
        const ex = d.esc.x - d.pos.x, ez = d.esc.z - d.pos.z;
        if (Math.hypot(ex, ez) > 0.25) { moving = tryMove(d, ex, ez, dt); wantsMove = true; gx = d.esc.x; gz = d.esc.z; }
        else d.escUntil = 0;
      }
      if (!wantsMove && target) {
        const dx = target.pos.x - d.pos.x;
        const dz = target.pos.z - d.pos.z;
        const dist = Math.hypot(dx, dz);
        const dy = Math.abs(target.pos.y - d.pos.y);

        // Perto no plano, mas em outro andar (em cima de caixa/plataforma/telhado, ou o alvo em cima): não fica parado, procura como chegar
        if (dist > DOGS.biteRange * 0.85 || dy >= 1.2) {
          const wp = routeGoal(d, target.pos, now);
          let wx = wp.x - d.pos.x, wz = wp.z - d.pos.z;
          if (Math.hypot(wx, wz) < 0.05) { wx = dx; wz = dz; }
          if (Math.hypot(wx, wz) > 0.05) { moving = tryMove(d, wx, wz, dt, DOGS.speed, wp.y > d.pos.y + 0.3); wantsMove = true; gx = target.pos.x; gz = target.pos.z; }
        } else {
          d.yaw = Math.atan2(dx, dz);
        }

        if (dist <= DOGS.biteRange && dy < 2.2 && now >= d.nextBite) {
          d.nextBite = now + DOGS.biteRate;
          d.lunge = 0.22;
          totalBites++;
          const killed = deps.damageEnemy(target, DOGS.biteDmg, d.owner);
          if (killed) totalKills++;
          if (deps.sfx && deps.sfx.pop) deps.sfx.pop(0.5);
        }
      } else if (!wantsMove && !target && d.owner && d.owner.alive) {
        // Sem inimigos vivos: acompanha o dono em patrulha
        const dx = d.owner.pos.x - d.pos.x;
        const dz = d.owner.pos.z - d.pos.z;
        if (Math.hypot(dx, dz) > 3.5) {
          const wp = routeGoal(d, d.owner.pos, now);
          let wx = wp.x - d.pos.x, wz = wp.z - d.pos.z;
          if (Math.hypot(wx, wz) < 0.05) { wx = dx; wz = dz; }
          moving = tryMove(d, wx, wz, dt, DOGS.speed, wp.y > d.pos.y + 0.3); wantsMove = true; gx = d.owner.pos.x; gz = d.owner.pos.z;
        }
      }

      // Sem progresso rumo ao destino (parado, indo e voltando na frente de um obstáculo, circulando): escolhe uma saída
      if (wantsMove) {
        const gd = Math.hypot(gx - d.pos.x, gz - d.pos.z) + Math.abs((target ? target.pos.y : (d.owner ? d.owner.pos.y : 0)) - d.pos.y);
        if (!d.prog || d.prog.gx !== gx || d.prog.gz !== gz || gd < d.prog.best - 0.4) d.prog = { t: now, best: gd, gx, gz };
        else if (now - d.prog.t > 1.2 && !(d.escUntil && now < d.escUntil)) {
          const esc = pickEscape(d, gx, gz);
          if (esc) { d.esc = esc; d.escUntil = now + 0.9; d.path = null; }
          d.side = -(d.side || 1);
          d.prog = { t: now, best: gd, gx, gz };
        }
      } else d.prog = null;


      // Animação de trote das quatro patas, rabinho e bote
      d.phase += dt * (moving ? 14 : 4);
      d.lunge = Math.max(0, d.lunge - dt);
      const { legs, tail, head } = d.mesh.userData;
      if (legs && legs.length === 4) {
        const amp = moving ? 0.6 : 0.04;
        // diagonal: dianteira esquerda + traseira direita juntas, e o outro par em oposição
        legs[0].rotation.x = Math.sin(d.phase) * amp;
        legs[3].rotation.x = Math.sin(d.phase) * amp;
        legs[1].rotation.x = Math.sin(d.phase + Math.PI) * amp;
        legs[2].rotation.x = Math.sin(d.phase + Math.PI) * amp;
      }
      if (tail) { tail.rotation.z = Math.sin(d.phase * 0.9) * 0.35; tail.rotation.y = Math.sin(d.phase * 0.6) * 0.25; }
      // bote: a cabeça abaixa e o corpo avança um pouco; trote: balanço curto
      if (head) head.rotation.x = d.lunge > 0 ? Math.sin((d.lunge / 0.22) * Math.PI) * 0.35 : 0;
      d.mesh.rotation.x = d.lunge > 0 ? -Math.sin((d.lunge / 0.22) * Math.PI) * 0.12 : 0;
      const hop = d.lunge > 0 ? Math.sin((d.lunge / 0.22) * Math.PI) * 0.12 : (moving ? Math.abs(Math.sin(d.phase)) * 0.035 : 0);
      d.mesh.position.set(d.pos.x, d.pos.y + hop, d.pos.z);
      d.mesh.rotation.y = d.yaw;
    }

    separate(dt);

    // HUD compacto enquanto houver porquinhos do jogador ativos
    const hud = ensureDogsHud();
    const myDogs = player ? dogs.filter((d) => d.owner === player && d.alive) : [];
    if (myDogs.length > 0) {
      const rem = Math.max(0, Math.ceil(Math.max(...myDogs.map((d) => d.until - now))));
      hud.hidden = false;
      hud.textContent = `${PIGLET_NAME.toUpperCase()} · ${myDogs.length} porquinhos · ${rem}s`;
    } else {
      hud.hidden = true;
    }
  }

  function reset() {
    while (dogs.length) removeDog(dogs[0]);
    while (fx.length) { const f = fx.pop(); deps.scene.remove(f.group); for (const p of f.parts) p.m.material.dispose(); }
    totalHurt = 0; totalDead = 0;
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
      totalHurt,
      totalDead,
      dogs: dogs.map((d) => ({
        id: d.id,
        hp: d.hp,
        pos: [Number(d.pos.x.toFixed(2)), Number(d.pos.y.toFixed(2)), Number(d.pos.z.toFixed(2))],
        target: d.targetName,
        remaining: Number(Math.max(0, d.until - now).toFixed(1)),
      })),
    };
  }

  return { spawnPack, update, reset, getState, hurt, checkBulletHit, checkMelee, blast };
}
