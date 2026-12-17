// ============================================================
//  Battle Royale (DOC-17): regras puras, sem DOM, sem Three.js e sem rede.
//  O servidor (server/src/game.js) é a autoridade: avião, zona (gás), armas na parede,
//  Gulag e vitória. O cliente (br-view.js) só desenha o que chega no evento 'br'.
//  Tudo que é nome de tela mora em BR.NAMES (fácil de trocar).
// ============================================================

export const BR = {
  mode: 'br',
  MAP: 'br-pururuca', // mapa composto: Ilha Pururuca + Gulag no céu (maps-br.js)
  BASE_MAP: 'ilha-pururuca',
  GULAG_MAP: 'x1-chiqueiro',
  NAMES: {
    mode: 'Battle Royale',
    gulag: 'Gulag', // nome provisório: troca aqui e vale no jogo todo
    victory: 'Último Porco de Pé',
    out: 'Eliminado',
  },
  MAX: 20,
  MIN_START: 1,
  // avião: rota reta cruzando o mapa. A velocidade se ajusta pra travessia durar ~CROSS s
  // (a 25 m/s o mapa encolhido de ~100 m passaria em 4 s; o teto continua 25 m/s).
  PLANE: { y: 52, lead: 40, cross: 12, minSpeed: 8, maxSpeed: 25, margin: 3, startDelay: 3 },
  FALL: { free: -18, chute: -5, chuteAt: 22, horizFree: 1.5, horizChute: 1.25, maxAir: 45 },
  REDEPLOY_Y: 40, // volta do Gulag: salta de novo desta altura, num ponto da zona atual
  ZONE: {
    // espera → encolhe, 5 fases. frac = raio final em fração do raio inicial (que cobre o mapa todo).
    // Soma: 145 s esperando + 125 s fechando = 4,5 min até fechar tudo, mais o voo (~15 s).
    // (antes: 90/75/60/45/35 de espera e 60/45/40/35/30 fechando = 305 + 210 s = 8,6 min; o Matheus pediu a safe mais rápida)
    plan: [
      { wait: 45, shrink: 35, frac: 0.6, dps: 1 },
      { wait: 35, shrink: 30, frac: 0.36, dps: 2 },
      { wait: 30, shrink: 25, frac: 0.2, dps: 4 },
      { wait: 20, shrink: 20, frac: 0.08, dps: 7 },
      { wait: 15, shrink: 15, frac: 0, dps: 12 },
    ],
    afterDps: 20, // depois de fechar tudo
  },
  GULAG: {
    x: 0, y: 90, z: 0, // a arena (Chiqueirinho) fica no céu, em cima do centro da ilha
    half: 10, wallH: 3.5, standUp: 3.5, standIn: 10.6, standOut: 15,
    intro: 3, fight: 60, soloWait: 30, closesAtPhase: 3, // fecha quando a 4ª fase do gás começa a fechar
    rockCd: 1.6, rockDmg: 5, rockKnock: 5, rockSpeed: 17, rockR: 0.55,
  },
  BEST_SPOT: /ilhota|estacao|est-/, // pontos de arma "nobres": nunca sorteiam arma comum
  // Duo: duplas. Caído (down) com o parceiro de pé: ele levanta segurando a tecla; sem parceiro de pé, sangra.
  DUO: { downHp: 50, bleed: 30, alone: 1.2 },
};
export const normSquad = (v) => (v === 2 || v === '2' || v === 'duo' ? 2 : 1);

export const isBR = (m) => m === BR.mode;
export const W_ZONE = -7; // código de "arma" do gás da zona (feed: "ficou no gás")

// Tabela de raridade: só armas que já existem e que a troca de arma do chão aceita (slot 0/1, sem explosivo).
export const BR_RARITY = [
  { id: 'comum', label: 'Comum', color: '#cfd6dc', weight: 46, guns: [9, 1, 11, 23, 13, 14] }, // MP5K, Calibre 12, Furadeira, Capataz, Besta, Arco
  { id: 'incomum', label: 'Incomum', color: '#6fd36b', weight: 32, guns: [0, 10, 12, 22, 24] }, // Fuzil, P90, Semi, Commando, 2 Capatazes
  { id: 'rara', label: 'Rara', color: '#4aa8ff', weight: 16, guns: [15, 6, 21, 5] }, // FAMAS, Carabina, Metralhadora, Canhão do Barril
  { id: 'epica', label: 'Épica', color: '#c46bff', weight: 6, guns: [2, 16] }, // Sniper, Disco Voador
];
export function rarityOf(w) { return BR_RARITY.find((r) => r.guns.includes(w)) || null; }
export function rollGun(rng = Math.random, best = false) {
  const tiers = best ? BR_RARITY.slice(2) : BR_RARITY;
  const tot = tiers.reduce((s, t) => s + t.weight, 0);
  let x = rng() * tot;
  for (const t of tiers) { x -= t.weight; if (x <= 0) return t.guns[Math.floor(rng() * t.guns.length) % t.guns.length]; }
  const t = tiers[tiers.length - 1]; return t.guns[0];
}

// ---------- pontos de arma na parede ----------
// Lê do mapa: map.wallGuns = [[id, x, z, y, yaw], ...] se existir; senão as placas 'sign' com armaParede.
// `blocked(x, y, z)` (opcional) diz se o ponto cai dentro de parede: a arma sai 0,3 m pro lado livre.
export function wallGunSpots(map, blocked = null) {
  const raw = Array.isArray(map.wallGuns) && map.wallGuns.length
    ? map.wallGuns.map((r) => (Array.isArray(r) ? { id: r[0], x: r[1], z: r[2], y: r[3] || 0, rot: r[4] || 0 } : r))
    : (map.props || []).filter((p) => p && p.armaParede).map((p) => ({ id: p.armaParede, x: p.x, z: p.z, y: p.y || 0, rot: p.rot || 0 }));
  return raw.map((s) => {
    const nx = Math.sin(s.rot), nz = Math.cos(s.rot);
    let x = s.x + nx * 0.3, z = s.z + nz * 0.3;
    if (blocked && blocked(x, s.y, z)) { x = s.x - nx * 0.3; z = s.z - nz * 0.3; }
    return { id: String(s.id), x: r2(x), y: r2(s.y), z: r2(z), rot: s.rot };
  });
}
// A altura da placa é a altura do olho, a arma fica no peito (~1,1 m acima do chão daquele andar)
// Loot fixo: cada ponto da Ilha Pururuca tem sempre a mesma arma, em toda partida
// (cair no mesmo lugar dá a mesma arma). Distribuição parecida com o sorteio antigo (pesos 46/32/16/6):
// 25 comuns · 17 incomuns · 9 raras · 3 épicas. Pontos nobres (estação) só com rara ou épica.
export const BR_FIXED_LOOT = {
  // Estação do Avião (nobre)
  'a-est-1': 2, 'a-est-2': 16, 'a-est-3': 15, 'a-est-cratera': 6,
  'a-tunel-o': 9, 'a-tunel-l': 1,
  // Academia
  'a-cad-1': 9, 'a-cad-2': 23, 'a-cad-3': 0, 'a-cad-4': 11, 'a-cad-5': 14, 'a-cad-6': 10, 'a-cad-7': 13, 'a-cad-8': 22, 'a-cad-9': 12,
  // Vila
  'a-vila-1': 1, 'a-vila-2': 22, 'a-vila-3': 24, 'a-vila-4': 9, 'a-vila-5': 11, 'a-vila-6': 21,
  'a-vila-teto-n': 16, 'a-vila-teto-s': 6, 'a-vila-relogio': 23, 'a-vila-mercado': 14,
  // Fazenda
  'a-faz-celeiro-o': 13, 'a-faz-celeiro-l': 0, 'a-faz-mezanino': 10, 'a-faz-casa-1': 1, 'a-faz-casa-2': 12, 'a-faz-torre': 5,
  // Praia e navio
  'a-praia-quiosque': 9, 'a-praia-farol': 22, 'a-navio-porao': 11, 'a-navio-cabine': 15, 'a-navio-conves': 24,
  // Acampamento
  'a-acamp-quartel-o': 23, 'a-acamp-quartel-s': 14, 'a-acamp-container': 0, 'a-acamp-teto': 10,
  // Pico
  'a-pico-cabana-1': 1, 'a-pico-cabana-2': 5, 'a-pico-patamar': 13,
  // Usina
  'a-usina-o': 9, 'a-usina-l': 10, 'a-usina-mezanino': 12, 'a-usina-teto': 5,
  // Posto, torres, cânion e ferro
  'a-posto-1': 11, 'a-posto-2': 22, 'a-torre-vigia': 14, 'a-torre-guarita': 24,
  'a-canion-mirante': 15, 'a-ferro-galpao': 23, 'a-ferro-container': 13,
};
// ponto que não está na tabela (mapa novo): arma tirada do próprio id, então também não muda de partida pra partida
export function fixedGunFor(id) {
  if (Object.prototype.hasOwnProperty.call(BR_FIXED_LOOT, id)) return BR_FIXED_LOOT[id];
  let h = 2166136261;
  for (const ch of String(id)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  let k = h;
  return rollGun(() => { k = (Math.imul(k, 48271) >>> 0) % 2147483647; return k / 2147483647; }, BR.BEST_SPOT.test(String(id)));
}
export function stockWallGuns(spots, rng = Math.random, groundAt = null) { // o loot é fixo; o rng só é consumido como antes pra não mudar o sorteio da rota, da zona e dos bots
  return spots.map((s) => {
    rollGun(rng, BR.BEST_SPOT.test(s.id));
    const floor = groundAt ? groundAt(s.x, s.z, s.y + 0.2) : Math.max(0, s.y - 1.4);
    const y = Number.isFinite(floor) ? Math.max(floor + 1.0, Math.min(s.y, floor + 1.4)) : s.y;
    return { spot: s.id, x: s.x, y: r2(y), z: s.z, w: fixedGunFor(s.id) };
  });
}

// ---------- avião ----------
export function makeRoute(size, rng = Math.random, top = 0) {
  const [hx, hz] = size;
  const ang = rng() * Math.PI * 2, dx = Math.cos(ang), dz = Math.sin(ang);
  const ox = (rng() - 0.5) * hx * 0.5, oz = (rng() - 0.5) * hz * 0.5; // passa perto do meio, não sempre pelo centro
  // trecho dentro do mapa (com margem) ao longo da reta
  const tIn = segmentInBox(ox, oz, dx, dz, hx - BR.PLANE.margin, hz - BR.PLANE.margin);
  const inside = Math.max(10, tIn[1] - tIn[0]);
  const speed = clamp(inside / BR.PLANE.cross, BR.PLANE.minSpeed, BR.PLANE.maxSpeed);
  const t0 = tIn[0] - BR.PLANE.lead, t1 = tIn[1] + BR.PLANE.lead * 0.25;
  return {
    x0: r2(ox + dx * t0), z0: r2(oz + dz * t0), dx: +dx.toFixed(4), dz: +dz.toFixed(4), y: Math.max(BR.PLANE.y, Math.min(BR.GULAG.y - 25, (top || 0) + 18)), // acima do ponto mais alto do mapa
    speed: r2(speed), len: r2(t1 - t0), inFrom: r2(tIn[0] - t0), inTo: r2(tIn[1] - t0), delay: BR.PLANE.startDelay,
  };
}
function segmentInBox(ox, oz, dx, dz, hx, hz) {
  let a = -1e9, b = 1e9;
  for (const [o, d, h] of [[ox, dx, hx], [oz, dz, hz]]) {
    if (Math.abs(d) < 1e-6) { if (Math.abs(o) > h) return [0, 0]; continue; }
    let t1 = (-h - o) / d, t2 = (h - o) / d; if (t1 > t2) [t1, t2] = [t2, t1];
    a = Math.max(a, t1); b = Math.min(b, t2);
  }
  return b > a ? [a, b] : [0, 0];
}
// distância percorrida pelo avião no instante T (T da partida)
export const routeDist = (R, T) => clamp((T - R.delay) * R.speed, 0, R.len);
export function planeAt(R, T) { const s = routeDist(R, T); return { x: R.x0 + R.dx * s, y: R.y, z: R.z0 + R.dz * s, s }; }
export const planeDone = (R, T) => routeDist(R, T) >= R.len - 1e-6;
export const planeCanJump = (R, T) => { const s = routeDist(R, T); return s >= R.inFrom && s <= R.inTo; };
export const planeEndT = (R) => R.delay + R.len / R.speed;
// onde o jogador sai do avião: o ponto da rota, preso dentro do trecho válido
export function jumpPoint(R, T) {
  const s = clamp(routeDist(R, T), R.inFrom, R.inTo);
  return { x: r2(R.x0 + R.dx * s), y: R.y - 1.5, z: r2(R.z0 + R.dz * s) };
}

// ---------- queda livre / paraquedas ----------
// alt = altura acima do chão. chute: o jogador abriu (tecla) ou abre sozinho abaixo de FALL.chuteAt.
export function airVertical(vy, alt, chute, dt) {
  const target = chute ? BR.FALL.chute : BR.FALL.free;
  return vy + (target - vy) * Math.min(1, (chute ? 3 : 1.5) * dt);
}
export const autoChute = (alt) => alt <= BR.FALL.chuteAt;

// ---------- zona ----------
// finals: pontos bons pra fim de partida (map.finalSpots, [x, z, y]): sorteia um e cada fase anda até ele (o gás termina lá)
export function makeZone(size, rng = Math.random, spots = [], finals = []) {
  const [hx, hz] = size;
  const R0 = Math.hypot(hx, hz) * 1.02;
  const circles = [{ x: 0, z: 0, r: r2(R0) }];
  const fin = finals.filter((f) => Math.abs(f[0]) <= hx && Math.abs(f[1]) <= hz);
  const target = fin.length ? fin[Math.floor(rng() * fin.length) % fin.length] : null; // mapa com finalSpots: o gás termina num deles
  for (const ph of BR.ZONE.plan) {
    const prev = circles[circles.length - 1], r = Math.max(0, ph.frac * R0);
    const room = Math.max(0, prev.r - r);
    // prefere um ponto jogável (spawn do mapa) que caiba; senão sorteia dentro do anterior
    const fits = (s) => Math.hypot(s[0] - prev.x, s[1] - prev.z) <= room * 0.95 && Math.abs(s[0]) <= hx - r * 0.3 && Math.abs(s[1]) <= hz - r * 0.3;
    const ok = spots.filter(fits);
    let c;
    if (target) { // anda em linha reta até o ponto final sorteado (o que couber nesta fase)
      const dx = target[0] - prev.x, dz = target[1] - prev.z, d = Math.hypot(dx, dz), k = d > 0 ? Math.min(1, (room * 0.95) / d) : 0;
      c = { x: prev.x + dx * k, z: prev.z + dz * k };
    } else if (ok.length) { const s = ok[Math.floor(rng() * ok.length) % ok.length]; c = { x: s[0], z: s[1] }; }
    else {
      const a = rng() * Math.PI * 2, d = Math.sqrt(rng()) * room * 0.9;
      c = { x: clamp(prev.x + Math.cos(a) * d, -hx * 0.8, hx * 0.8), z: clamp(prev.z + Math.sin(a) * d, -hz * 0.8, hz * 0.8) };
      if (Math.hypot(c.x - prev.x, c.z - prev.z) > room) c = { x: prev.x, z: prev.z };
    }
    circles.push({ x: r2(c.x), z: r2(c.z), r: r2(r) });
  }
  return { circles, start: 0 }; // start = T em que a 1ª espera começa (fim do avião)
}
// estado da zona no instante T
export function zoneAt(Z, T) {
  const plan = BR.ZONE.plan, C = Z.circles;
  let t = T - Z.start;
  if (t < 0) return { phase: 0, stage: 'wait', cur: C[0], next: C[1], left: -t + plan[0].wait, dps: 0, closing: false };
  for (let i = 0; i < plan.length; i++) {
    const ph = plan[i];
    if (t < ph.wait) return { phase: i, stage: 'wait', cur: C[i], next: C[i + 1], left: ph.wait - t, dps: i === 0 ? 0 : plan[i - 1].dps, closing: false };
    t -= ph.wait;
    if (t < ph.shrink) {
      const k = t / ph.shrink, a = C[i], b = C[i + 1];
      return { phase: i, stage: 'shrink', cur: { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, r: a.r + (b.r - a.r) * k }, next: b, left: ph.shrink - t, dps: ph.dps, closing: true };
    }
    t -= ph.shrink;
  }
  const last = C[C.length - 1];
  return { phase: plan.length, stage: 'done', cur: last, next: last, left: 0, dps: BR.ZONE.afterDps, closing: false };
}
export const zoneTotal = () => BR.ZONE.plan.reduce((s, p) => s + p.wait + p.shrink, 0);
export const outsideZone = (z, x, zz) => Math.hypot(x - z.cur.x, zz - z.cur.z) > z.cur.r;
// dano do gás neste passo (0 dentro da zona)
export const zoneDamage = (z, x, zz, dt) => (outsideZone(z, x, zz) ? Math.max(z.dps, z.stage === 'wait' && z.phase === 0 ? 0 : 1) * dt : 0);

// ---------- partida: quem está onde ----------
// st por jogador: 'plane' (no avião) · 'air' (caindo) · 'ground' (na ilha) · 'gq' (fila/arquibancada do Gulag)
//                 'gf' (duelando no Gulag) · 'out' (eliminado, assiste)
export const ISLAND = new Set(['plane', 'air', 'ground']);
// squads (duo): Map id → número da dupla. Sem squads (solo) cada um é a própria "dupla" (sq = id).
export function createBR({ size, rng = Math.random, spots = [], finals = [], ids = [], T = 0, top = 0, squads = null }) {
  const route = makeRoute(size, rng, top);
  const zone = makeZone(size, rng, spots, finals);
  zone.start = planeEndT(route) + 2;
  const S = { route, zone, players: new Map(), gulag: { queue: [], fight: null, closed: false }, over: false, winner: 0, winSq: 0, outOrder: [], t0: T, rng, duo: !!(squads && squads.size) };
  for (const id of ids) addPlayer(S, id, 'plane', squads && squads.has(id) ? squads.get(id) : 0);
  return S;
}
export function addPlayer(S, id, st = 'plane', sq = 0) {
  if (!S.players.has(id)) S.players.set(id, { id, st, sq: sq || 1000 + id, gulagUsed: false, place: 0, kills: 0, qAt: 0, chute: false, airAt: 0, lastRock: -99 });
  return S.players.get(id);
}
// duplas: pares na ordem da lista (humanos primeiro, depois os bots). Sobrou um: fica sozinho.
export function pairSquads(ids) { const m = new Map(); ids.forEach((id, i) => m.set(id, 1 + Math.floor(i / 2))); return m; }
export const squadOf = (S, id) => { const p = S.players.get(id); return p ? p.sq : 0; };
// parceiro de dupla (0 = solo ou sozinho)
export function mateOf(S, id) {
  if (!S.duo) return 0; const p = S.players.get(id); if (!p) return 0;
  for (const q of S.players.values()) if (q.id !== id && q.sq === p.sq) return q.id;
  return 0;
}
const liveSquads = (S) => new Set([...S.players.values()].filter((p) => p.st !== 'out').map((p) => p.sq)).size;
export const islandIds = (S) => [...S.players.values()].filter((p) => ISLAND.has(p.st)).map((p) => p.id);
export const aliveCount = (S) => [...S.players.values()].filter((p) => p.st !== 'out').length;
function eliminate(S, p, ev) {
  if (p.st === 'out') return;
  p.st = 'out';
  if (S.duo) { // dupla: a colocação é da dupla e só sai quando os dois caem de vez
    const m = S.players.get(mateOf(S, p.id));
    if (m && m.st !== 'out') p.place = 0;
    else { p.place = liveSquads(S) + 1; if (m) m.place = p.place; }
  } else p.place = aliveCount(S) + 1; // quem sobrou + ele
  S.outOrder.push(p.id);
  ev.push(['out', p.id, p.place]);
}
// morreu (qualquer causa). Retorna eventos: ['gulag', id] | ['out', id, place] | ['gwin', win, lose]
export function onDeath(S, id, T, killerId = 0) {
  const ev = [], p = S.players.get(id); if (!p || S.over) return ev;
  const k = killerId && killerId !== id ? S.players.get(killerId) : null; if (k) k.kills++;
  const G = S.gulag;
  if (p.st === 'gf' && G.fight && (G.fight.a === id || G.fight.b === id)) {
    const win = G.fight.a === id ? G.fight.b : G.fight.a;
    G.fight = null; eliminate(S, p, ev); winGulag(S, win, T); // ordem: out, gwin
    ev.push(['gwin', win, id]);
    return ev;
  }
  if (ISLAND.has(p.st) && !p.gulagUsed && !G.closed) {
    p.st = 'gq'; p.gulagUsed = true; p.qAt = T; G.queue.push(id); ev.push(['gulag', id]);
    return ev;
  }
  eliminate(S, p, ev);
  return ev;
}
function winGulag(S, id, T) { const p = S.players.get(id); if (p && p.st !== 'out') { p.st = 'air'; p.chute = false; p.airAt = T; } }
// avança Gulag e fim de partida. hpOf(id) dá a vida de cada duelista (desempate no tempo).
// Eventos: ['fight', a, b, startAt, endsAt] · ['return', id] · ['gwin', win, lose] · ['out', id, place] · ['close'] · ['over', winner]
export function stepBR(S, T, zoneNow, hpOf = () => 0) {
  const ev = []; if (S.over) return ev;
  const G = S.gulag, Gc = BR.GULAG;
  if (!G.closed && zoneNow && (zoneNow.phase > Gc.closesAtPhase || (zoneNow.phase === Gc.closesAtPhase && zoneNow.stage !== 'wait'))) {
    G.closed = true; ev.push(['close']);
    for (const id of G.queue.splice(0)) { const p = S.players.get(id); if (p) eliminate(S, p, ev); }
  }
  if (G.fight && T >= G.fight.endsAt) { // tempo: quem tem mais vida ganha (empate: quem entrou primeiro na fila)
    const { a, b } = G.fight, ha = hpOf(a), hb = hpOf(b);
    const win = hb > ha ? b : a, lose = win === a ? b : a;
    G.fight = null; eliminate(S, S.players.get(lose), ev); winGulag(S, win, T); ev.push(['gwin', win, lose]);
  }
  // par do Gulag: o 1º da fila contra o próximo de outra dupla (no solo, qualquer um)
  const foe = G.queue.length >= 2 ? G.queue.findIndex((x, i) => i > 0 && squadOf(S, x) !== squadOf(S, G.queue[0])) : -1;
  if (!G.fight && foe > 0 && !G.closed) {
    const a = G.queue[0], b = G.queue[foe]; G.queue = G.queue.filter((x) => x !== a && x !== b);
    for (const id of [a, b]) S.players.get(id).st = 'gf';
    G.fight = { a, b, startAt: T + Gc.intro, endsAt: T + Gc.intro + Gc.fight };
    ev.push(['fight', a, b, G.fight.startAt, G.fight.endsAt]);
  }
  if (!G.fight && G.queue.length >= 1 && foe <= 0 && T - S.players.get(G.queue[0]).qAt >= Gc.soloWait) {
    // sozinho na fila tempo demais (ou só a própria dupla): volta pra ilha sem duelar (sala pequena não fica travada esperando par)
    const id = G.queue.shift(); winGulag(S, id, T); ev.push(['return', id]);
  }
  const isl = islandIds(S), islSq = new Set(isl.map((id) => squadOf(S, id)));
  const solo = new Set([...S.players.values()].map((p) => p.sq)).size <= 1; // sala de um jogador (ou uma dupla) só (teste): só acaba quando cai de vez
  if (solo ? (isl.length === 0 && !G.fight && !G.queue.length) : (islSq.size <= 1 && !G.fight)) {
    // acabou: fila restante é eliminada; vence quem sobrou na ilha (ou o último a cair) e, no duo, a dupla dele
    const winner = isl[0] || S.outOrder[S.outOrder.length - 1] || 0, wsq = squadOf(S, winner);
    for (const id of G.queue.splice(0)) { const p = S.players.get(id); if (p && !isl.includes(id) && !(S.duo && p.sq === wsq)) eliminate(S, p, ev); }
    for (const p of S.players.values()) if (p.id === winner || (S.duo && p.sq === wsq)) p.place = 1;
    const wp = S.players.get(winner); if (wp && wp.st !== 'out') wp.st = 'ground';
    S.over = true; S.winner = winner; S.winSq = wsq; ev.push(['over', winner]);
  }
  return ev;
}
// saiu da sala no meio: conta como eliminado (se estava duelando, o outro ganha)
export function onLeave(S, id, T) {
  const p = S.players.get(id); if (!p || p.st === 'out') return [];
  const G = S.gulag, ev = [];
  G.queue = G.queue.filter((x) => x !== id);
  if (G.fight && (G.fight.a === id || G.fight.b === id)) { const win = G.fight.a === id ? G.fight.b : G.fight.a; G.fight = null; eliminate(S, p, ev); winGulag(S, win, T); ev.push(['gwin', win, id]); return ev; }
  eliminate(S, p, ev); return ev;
}
// pode machucar? só quem está na mesma "área" (ilha x Gulag) e de pé
export function canHurt(S, a, b) {
  const pa = S.players.get(a), pb = S.players.get(b);
  if (!pa || !pb) return true;
  const area = (p) => (p.st === 'air' || p.st === 'ground' ? 1 : p.st === 'gf' ? 2 : 0);
  const aa = area(pa), ab = area(pb);
  if (!aa || !ab || aa !== ab) return false;
  if (S.duo && pa.sq === pb.sq) return false; // duo: sem fogo amigo na dupla
  if (aa === 2) { const f = S.gulag.fight; return !!(f && ((f.a === a && f.b === b) || (f.a === b && f.b === a))); }
  return true;
}

// ---------- Gulag: lugares ----------
export const gulagSpawn = (side) => ({ x: BR.GULAG.x + (side ? 7.3 : -7.3), y: BR.GULAG.y, z: BR.GULAG.z + (side ? 1.8 : -1.8), yaw: side ? -Math.PI / 2 : Math.PI / 2 });
// lugar n da arquibancada (anel em volta da arena, 3,5 m acima do chão dela)
export function standSeat(n) {
  const G = BR.GULAG, per = 24, ring = Math.floor(n / per), i = n % per;
  const a = (i / per) * Math.PI * 2 + ring * 0.13, r = G.standIn + 1.2 + (ring % 3) * 1.1;
  // o anel é quadrado (caixas): projeta o círculo no quadrado
  const c = Math.cos(a), s = Math.sin(a), m = Math.max(Math.abs(c), Math.abs(s));
  return { x: r2(G.x + (c / m) * r), y: G.y + G.standUp, z: r2(G.z + (s / m) * r) };
}
// lugares ocupados: quem está na fila/arquibancada, em ordem de id (servidor e cliente contam igual)
export function seatOf(players, id) {
  const gq = [...players.values()].filter((p) => p.st === 'gq').map((p) => p.id).sort((a, b) => a - b);
  return standSeat(Math.max(0, gq.indexOf(id)));
}
// pedra: parábola simples. Retorna a nova posição/velocidade; sem colisão de parede (a arena é aberta por cima).
export const ROCK_G = -14;
export function stepRock(r, dt) { r.vy += ROCK_G * dt; r.x += r.vx * dt; r.y += r.vy * dt; r.z += r.vz * dt; r.t += dt; return r; }
export function rockHits(r, c, rad = BR.GULAG.rockR) { return Math.hypot(r.x - c.x, r.y - c.y, r.z - c.z) <= rad; }
// dano da pedra: nunca mata (deixa pelo menos 1 de vida)
export const rockDamage = (hp) => Math.max(0, Math.min(BR.GULAG.rockDmg, hp - 1));

// ---------- pacote pro cliente ----------
const ST = ['plane', 'air', 'ground', 'gq', 'gf', 'out'];
export function packBR(S, T) {
  const z = zoneAt(S.zone, T), f = S.gulag.fight;
  const pl = [...S.players.values()].map((p) => [p.id, ST.indexOf(p.st), p.place | 0, p.kills | 0, p.chute ? 1 : 0, p.sq | 0, p.ck | 0]); // [6] = skin do paraquedas (índice em CHUTE_SKINS)
  return {
    r: S.route, c: S.zone.circles, zs: S.zone.start,
    p: pl, q: S.gulag.queue.slice(), f: f ? [f.a, f.b, r2(f.startAt), r2(f.endsAt)] : null, gc: S.gulag.closed ? 1 : 0,
    n: aliveCount(S), o: S.over ? 1 : 0, w: S.winner | 0, ph: z.phase,
    d: S.duo ? 1 : 0, ns: liveSquads(S), // duo: duplas vivas
  };
}
export function unpackPlayers(rows) { const m = new Map(); for (const [id, s, place, kills, chute, sq, ck] of rows || []) m.set(id, { st: ST[s] || 'ground', place, kills, chute: !!chute, sq: sq || 1000 + id, ck: ck | 0 }); return m; }

function r2(v) { return Math.round(v * 100) / 100; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
