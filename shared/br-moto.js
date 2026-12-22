// ============================================================
//  Motos do Battle Royale: regras puras (spawn, física, atropelo, vida).
//  O servidor manda; o cliente só desenha e manda o input de quem está montado.
// ============================================================

export const W_MOTO = -8; // kill feed: explosão / atropelo da moto
export const MOTO = {
  count: 2,
  hp: 280, // mais vida que o porco (100)
  speed: 18.5, // bem mais rápida que SPEED (6,8)
  reverse: 7,
  accel: 18,
  brake: 24,
  drag: 5,
  turn: 2.8,
  radius: 0.7,
  height: 1.2,
  hitR: 1.05,
  hitY: 0.72,
  mountR: 2.5,
  ramMin: 7.2,
  ramFrac: 0.25, // 1/4 da vida
  ramKnock: 17,
  ramLift: 7.5,
  ramCd: 1.15,
  boomDmg: 90,
  boomRadius: 7,
  boomNear: 42,
  spawnPad: 4.8,
  minGap: 28,
  fuel: 40, // segundos de uso no total, somando todos os pilotos
};

const r2 = (v) => Math.round(v * 100) / 100;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const CAR = /kenney-car\/(sedan|suv|truck|tractor)\.glb/i;

export function motoFwd(yaw) { return { x: -Math.sin(yaw), z: -Math.cos(yaw) }; }
export function motoRight(yaw) { return { x: Math.cos(yaw), z: -Math.sin(yaw) }; }
export function motoCenter(m) { return { x: m.x, y: m.y + MOTO.hitY, z: m.z }; }

export function motoAnchors(map) {
  const out = [];
  for (const m of map.models || []) {
    if (!m || !CAR.test(m.src || '')) continue;
    if ((m.y || 0) > 8) continue; // só o chão da ilha
    out.push({ x: m.x, z: m.z, kind: 'car' });
  }
  for (const o of map.boxes || []) {
    const b = o && o.b; if (!b) continue;
    const h = b[4] - b[1], w = b[3] - b[0], d = b[5] - b[2];
    if (h < 2.6 || w < 3.2 || d < 3.2) continue;
    if (b[1] > 8) continue; // Gulag / andares altos
    out.push({ x: (b[0] + b[3]) / 2, z: (b[2] + b[5]) / 2, kind: 'predio' });
  }
  return out;
}

export function motoSpotOk(P, x, z, size) {
  const [hx, hz] = size || [100, 76];
  if (Math.abs(x) > hx - 4 || Math.abs(z) > hz - 4) return false;
  if (x < -92) return false; // mar
  const y = P.groundAt(x, z, 12);
  if (!Number.isFinite(y) || y < -1 || y > 14) return false;
  if (P.overlapping(x, y, z, 0.04, MOTO.height, MOTO.radius)) return false;
  return true;
}

function motoCanRoll(P, spot) {
  const m = { x: spot.x, y: spot.y, z: spot.z, yaw: spot.yaw, spd: 8, alive: true };
  for (let i = 0; i < 8; i++) stepMoto(m, { throttle: 1, steer: 0 }, 0.05, P);
  return Math.hypot(m.x - spot.x, m.z - spot.z) > 1.2;
}

function tryNear(anchor, P, size, rng) {
  for (let i = 0; i < 10; i++) {
    const a = rng() * Math.PI * 2, dist = MOTO.spawnPad + rng() * 3.2;
    const x = anchor.x + Math.cos(a) * dist, z = anchor.z + Math.sin(a) * dist;
    if (!motoSpotOk(P, x, z, size)) continue;
    const spot = { x: r2(x), y: r2(P.groundAt(x, z, 12)), z: r2(z), yaw: r2(a - Math.PI / 2), near: anchor.kind }; // nasce olhando pra longe do carro/prédio
    if (!motoCanRoll(P, spot)) continue;
    return spot;
  }
  return null;
}

export function pickMotoSpawns(map, P, rng = Math.random) {
  const anchors = motoAnchors(map);
  for (let i = anchors.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [anchors[i], anchors[j]] = [anchors[j], anchors[i]]; }
  const picked = [];
  for (const a of anchors) {
    if (picked.length >= MOTO.count) break;
    const spot = tryNear(a, P, map.size, rng); if (!spot) continue;
    if (picked.some((p) => Math.hypot(p.x - spot.x, p.z - spot.z) < MOTO.minGap)) continue;
    picked.push(spot);
  }
  // fallback: se o mapa não tiver âncora livre, espalha no chão aberto
  let guard = 0;
  while (picked.length < MOTO.count && guard++ < 80) {
    const [hx, hz] = map.size || [100, 76];
    const x = (rng() * 2 - 1) * (hx - 10), z = (rng() * 2 - 1) * (hz - 10);
    if (!motoSpotOk(P, x, z, map.size)) continue;
    if (picked.some((p) => Math.hypot(p.x - x, p.z - z) < MOTO.minGap)) continue;
    const spot = { x: r2(x), y: r2(P.groundAt(x, z, 12)), z: r2(z), yaw: r2(rng() * Math.PI * 2), near: 'chao' };
    if (!motoCanRoll(P, spot)) continue;
    picked.push(spot);
  }
  return picked;
}

export function createMotos(spawns) {
  return (spawns || []).map((s, i) => ({
    id: i + 1, x: s.x, y: s.y, z: s.z, yaw: s.yaw || 0, spd: 0, hp: MOTO.hp, fuel: MOTO.fuel, rider: 0, alive: true, hitAt: {},
  }));
}

export function packMotos(list) {
  return (list || []).map((m) => [m.id, r2(m.x), r2(m.y), r2(m.z), r2(m.yaw), Math.max(0, Math.round(m.hp)), m.rider | 0, m.alive ? 1 : 0, r2(m.spd || 0), r2(motoFuel(m))]);
}

export function unpackMotos(rows) {
  return (rows || []).map(([id, x, y, z, yaw, hp, rider, alive, spd, fuel]) => ({ id, x, y, z, yaw, hp, rider: rider | 0, alive: !!alive, spd: spd || 0, fuel: Number.isFinite(fuel) ? fuel : MOTO.fuel, hitAt: {} }));
}

export function motoFuel(m) { return m && Number.isFinite(m.fuel) ? Math.max(0, m.fuel) : MOTO.fuel; }
export function motoHasFuel(m) { return motoFuel(m) > 0.02; }
export function drainMotoFuel(m, dt) {
  if (!m) return 0;
  m.fuel = Math.max(0, motoFuel(m) - Math.max(0, dt || 0));
  return m.fuel;
}

export function nearestMoto(list, pos, maxR = MOTO.mountR) {
  let best = null, bestD = maxR * maxR;
  for (const m of list || []) {
    if (!m.alive || m.rider || !motoHasFuel(m)) continue;
    const d = (m.x - pos.x) ** 2 + (m.z - pos.z) ** 2;
    if (d > bestD || Math.abs((m.y || 0) - (pos.y || 0)) > 2.2) continue;
    best = m; bestD = d;
  }
  return best;
}

export function motoOfRider(list, id) { return (list || []).find((m) => m.alive && m.rider === id) || null; }

// input: throttle -1..1, steer -1..1. A mira não vira a moto: olhar em volta fica livre pra atirar.
export function stepMoto(m, input, dt, P) {
  if (!m || !m.alive) return m;
  const th = motoHasFuel(m) ? clamp(input && input.throttle || 0, -1, 1) : 0;
  const st = clamp(input && input.steer || 0, -1, 1);
  const want = th >= 0 ? th * MOTO.speed : th * MOTO.reverse;
  const rate = Math.abs(want) > Math.abs(m.spd) ? MOTO.accel : (th === 0 ? MOTO.drag : MOTO.brake);
  if (m.spd < want) m.spd = Math.min(want, m.spd + rate * dt);
  else m.spd = Math.max(want, m.spd - rate * dt);
  const speedK = clamp(Math.abs(m.spd) / 6, 0.25, 1);
  m.yaw -= st * MOTO.turn * speedK * dt * (m.spd < 0 ? -1 : 1); // +steer = direita (o yaw da câmera diminui pra direita)
  const f = motoFwd(m.yaw), dist = m.spd * dt;
  const nx = m.x + f.x * dist, nz = m.z + f.z * dist;
  const gy = P.groundAt(nx, nz, m.y + 1.2);
  if (!P.overlapping(nx, gy, nz, 0.02, MOTO.height, MOTO.radius)) { m.x = nx; m.z = nz; m.y = gy; }
  else {
    // raspa: tenta só um eixo
    const gx = P.groundAt(nx, m.z, m.y + 1.2), gz = P.groundAt(m.x, nz, m.y + 1.2);
    if (!P.overlapping(nx, gx, m.z, 0.02, MOTO.height, MOTO.radius)) { m.x = nx; m.y = gx; m.spd *= 0.55; }
    else if (!P.overlapping(m.x, gz, nz, 0.02, MOTO.height, MOTO.radius)) { m.z = nz; m.y = gz; m.spd *= 0.55; }
    else m.spd *= 0.2;
  }
  return m;
}

export function dismountSpot(m, P) {
  const r = motoRight(m.yaw);
  for (const s of [1, -1, 1.6, -1.6]) {
    const x = m.x + r.x * 1.35 * Math.sign(s), z = m.z + r.z * 1.35 * Math.sign(s);
    const y = P.groundAt(x, z, m.y + 1);
    if (!P.overlapping(x, y, z, 0.03, 2, 0.42)) return { x, y, z };
  }
  return { x: m.x, y: m.y, z: m.z };
}

export function ramVictims(m, ents, now) {
  if (!m.alive || Math.abs(m.spd) < MOTO.ramMin) return [];
  const hit = [];
  for (const e of ents || []) {
    if (!e || !e.alive || e.id === m.rider) continue;
    if (now - (m.hitAt[e.id] || -99) < MOTO.ramCd) continue;
    const dx = e.pos.x - m.x, dz = e.pos.z - m.z;
    if (dx * dx + dz * dz > (MOTO.radius + 0.55) ** 2) continue;
    if (Math.abs((e.pos.y || 0) - m.y) > 1.8) continue;
    hit.push(e);
  }
  return hit;
}

export function ramDamage(hpCap = 100) { return Math.max(1, Math.round((hpCap > 0 ? hpCap : 100) * MOTO.ramFrac)); }

export function ramKnock(m, victim) {
  const f = motoFwd(m.yaw), sign = m.spd < 0 ? -1 : 1;
  let dx = f.x * sign, dz = f.z * sign;
  const ox = victim.pos.x - m.x, oz = victim.pos.z - m.z, ol = Math.hypot(ox, oz);
  if (ol > 0.05) { dx = dx * 0.45 + (ox / ol) * 0.55; dz = dz * 0.45 + (oz / ol) * 0.55; }
  const l = Math.hypot(dx, dz) || 1;
  return { x: (dx / l) * MOTO.ramKnock, y: MOTO.ramLift, z: (dz / l) * MOTO.ramKnock };
}

// esfera da moto no hitscan (mesmo tipo de teste do Gavião)
export function rayMoto(o, d, m, far = 200) {
  if (!m || !m.alive) return null;
  const c = motoCenter(m), r = MOTO.hitR;
  const ox = o.x - c.x, oy = o.y - c.y, oz = o.z - c.z;
  const b = ox * d.x + oy * d.y + oz * d.z, disc = b * b - (ox * ox + oy * oy + oz * oz - r * r);
  if (disc < 0) return null;
  const t = -b - Math.sqrt(disc);
  if (t < 0.05 || t > far) return null;
  return t;
}
