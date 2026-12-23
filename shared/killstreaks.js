// ============================================================
//  Killstreaks online (servidor autoritativo). Mesmas regras/números do cliente offline (main.js: STREAK_LAP, PREDATOR, HELI).
//  Abates sem morrer: o ciclo dá 3 (Olho da granja, só no cliente), 5 (Míssil), 7 (Gavião), 10 (Chopper da granja), 13 (Grelha da granja) e volta depois do 15; cada 15 = nuke.
//  Abates do Gavião, do Chopper, da Grelha e do nuke não contam pra sequência.
// ============================================================
export const STREAK_LAP = 15;
export const streakCycle = (kills) => (kills <= 0 ? 0 : ((kills - 1) % STREAK_LAP) + 1);
// o que a sequência `kills` libera (o 15 fecha o ciclo e só dá o nuke)
export function streakRewards(kills) {
  const out = [], c = streakCycle(kills);
  if (c === 3) out.push('uav'); else if (c === 5) out.push('missile'); else if (c === 7) out.push('heli'); else if (c === 10) out.push('gunner'); else if (c === 13) out.push('ac130');
  if (kills > 0 && kills % STREAK_LAP === 0) out.push('nuke');
  return out;
}
export const PREDATOR = { radius: 26, maxDmg: 460, selfMul: 0.4, knock: 20, lift: 14, speed: 28, boost: 1.85, life: 16, height: 98, laptop: 0.7, back: 8 };
export const HELI = { hp: 280, life: 30, height: 17, hit: 3.1, dmg: 16, rate: 0.22, spin: 0.42, points: 25, miss: 0.3 }; // miss = chance de errar o tiro (passa do lado)
// Chopper da granja (Chopper Gunner): você pilota a arma de um helicóptero que roda o mapa em círculo por 60 s.
// Dobro da vida do Gavião. Minigun esquenta (heat por tiro, esfria sozinha; no talo trava até zerar). Sniper: 1 tiro forte com zoom.
export const GUNNER = {
  hp: HELI.hp * 2, life: 60, height: 24, spin: 0.3, orbit: 1.15, range: 170, hit: HELI.hit * 1.15,
  mini: { dmg: 20, headMul: 1.3, rate: 0.075, spread: 0.014, heat: 0.032, cool: 0.5, fov: 62 },
  sniper: { dmg: 140, headMul: 1.5, rate: 0.9, spread: 0, fov: 20 },
};
export const NUKE = { delay: 5 }; // Fim da chapa: conta 5 s e estoura. Não usa rádio. O estouro acaba a partida (stepNukes).
// Grelha da granja: avião alto que roda o mapa; quem chamou só aponta as armas (espeto, panela, caldeirão).
export const AC130 = { life: 40, height: 62, spin: 0.16, orbit: 1.45, hp: 420, hit: 4.6,
  espeto: { dmg: 18, rate: 0.12, spread: 0.01, radius: 0 },
  panela: { dmg: 70, rate: 0.8, spread: 0, radius: 3.2 },
  caldeirao: { dmg: 160, rate: 2.8, spread: 0, radius: 6.5 } };
// órbita do Gavião (sem o balanço visual): ângulo inicial + 0,42 rad/s ao redor do centro do mapa
export const heliOrbit = (size) => Math.min(18, Math.max(10, Math.min(size[0] || 24, size[1] || 24) * 0.42));
export function heliPos(h, T) { const a = h.ang + (h.spin ?? HELI.spin) * (T - h.born); return { x: Math.cos(a) * h.orbit, y: h.height ?? HELI.height, z: Math.sin(a) * h.orbit }; } // Chopper: spin/height próprios
// nome no kill feed (evento 'k', ev[8])
// Marimbondo (Dragonfire): drone pilotado pelo jogador com metralhadora e minifoguetes.
export const DRAGONFIRE = {
  hp: 120, life: 35, speed: 14, vertSpeed: 8.5, minHeight: 1.1, maxHeight: 28, hit: 0.95, points: 20,
  gun: { dmg: 26, headMul: 1.3, rate: 0.14, spread: 0.014, range: 130 },
  rocket: { dmg: 145, radius: 7.5, rate: 2.2, speed: 46, maxAmmo: 6 },
};
// Enxame da granja (Swarm): vários drones pequenos aliados que procuram inimigos e explodem no alvo.
export const SWARM = {
  count: 7, maxTotal: 14, life: 25, hp: 45, hit: 0.65,
  speed: 19, diveSpeed: 28, turnRate: 5.5, dmg: 135, radius: 5.5, seekRange: 95, points: 15,
};
// Curto-circuito (EMP): pulso que desativa HUD, mira e eletrônicos/killstreaks inimigos por 18 s.
export const EMP = { life: 18, botStun: 1.4, points: 15 };
export const CARE_PACKAGE = { dropHeight: 34, fallSpeed: 10.5, life: 45, grabRadius: 3.4, enemyStealRadius: 2.8, enemyStealTime: 1.5, dropAhead: 5.5 };
export const JUGGERNAUT = { hp: 400, life: 45, speedMul: 0.72, dmgMul: 0.75 };
export const DOGS = { count: 4, hp: 75, life: 30, speed: 9.0, biteRange: 1.9, biteDmg: 45, biteRate: 0.65 };
// Grupo 1 de killstreaks novos (ids estáveis: rcxd, morteiros, bombing, napalm)
export const RCXD = { cost: 4, life: 20, speed: 15.5, boostSpeed: 23, turnRate: 2.8, radius: 11, maxDmg: 360, selfMul: 0.35, knock: 18, lift: 12, proxRadius: 1.7, hp: 90, hopVel: 6.5 };
export const MORTEIROS = { cost: 6, count: 3, salvos: 3, scatter: 4.5, delay: 0.45, interval: 0.35, radius: 8.5, maxDmg: 280, selfMul: 0.25, knock: 14, lift: 10, fallSpeed: 46, startHeight: 54 };
export const BOMBING = { cost: 7, bombs: 8, stripLen: 36, planeHeight: 28, planeSpeed: 42, bombSpeed: 36, radius: 8.5, maxDmg: 300, selfMul: 0.25, knock: 15, lift: 11 };
export const NAPALM = { cost: 8, canisters: 7, stripLen: 32, planeHeight: 25, planeSpeed: 44, fallSpeed: 38, impactRadius: 6, impactDmg: 150, fireRadius: 4.4, fireDuration: 10, fireTick: 0.35, fireDmg: 28, selfMul: 0.35 };
export const KS_GRUPO1_META = [
  { id: 'rcxd', name: 'Carrinho da Granja', shortName: 'Carrinho da Granja', cost: RCXD.cost, desc: 'Carrinho explosivo controlado pelo chão' },
  { id: 'morteiros', name: 'Morteiros do Celeiro (Morteiros)', shortName: 'Morteiros', cost: MORTEIROS.cost, desc: 'Rajada de morteiros em 3 áreas do mapa' },
  { id: 'bombing', name: 'Voo do Galinheiro (Bombing Run)', shortName: 'Bombing Run', cost: BOMBING.cost, desc: 'Avião solta fileira de bombas numa linha' },
  { id: 'napalm', name: 'Churrasco Aéreo (Napalm Strike)', shortName: 'Napalm Strike', cost: NAPALM.cost, desc: 'Avião solta napalm que queima o chão ao longo do tempo' },
];
export const KS_KILL_NAME = { p: 'Míssil da granja', h: 'Gavião da granja', x: 'Fim da chapa', g: 'Chopper da granja', a: 'Grelha da granja', pk: 'Pokébola', rcxd: 'Carrinho da Granja', morteiros: 'Morteiros do Celeiro (Morteiros)', bombing: 'Voo do Galinheiro (Bombing Run)', napalm: 'Churrasco Aéreo (Napalm Strike)' , cp: 'Caixa da granja (Care Package)', jg: 'Docão Blindado (Juggernaut)', dg: 'Matilha da granja (Attack Dogs)' , df: 'Marimbondo (Dragonfire)', sw: 'Enxame (Swarm)', em: 'Curto-circuito (EMP)' };

// ---------- catálogo de killstreaks e escolha do jogador (menu) ----------
// O jogador equipa sempre exatamente KS_SLOTS (3) killstreaks. A sequência de abates libera os 3 equipados, em ordem crescente de custo.
// A Nuke (Fim da chapa) não entra na escolha: continua surpresa e sai a cada STREAK_LAP (15) abates.
// cost = abates seguidos necessários. Os existentes mantêm o custo do ciclo antigo (UAV 3, míssil 5, Gavião 7, Chopper 10, Grelha 13).
// ready = já tem efeito no jogo. Os novos ficam registrados com id estável; quem implementar o efeito troca ready pra true.
export const KS_SLOTS = 3;
export const KS_CATALOG = [
  { id: 'rcxd', name: 'Carrinho da Granja', cost: 2, ready: true },
  { id: 'uav', name: 'UAV · Olho da granja', cost: 3, ready: true },
  { id: 'carepackage', name: 'Care Package', cost: 4, ready: true },
  { id: 'missile', name: 'Predator Missile · Míssil da granja', cost: 5, ready: true },
  { id: 'morteiros', name: 'Morteiros', cost: 6, ready: true },
  { id: 'heli', name: 'Ataque de Helicóptero · Gavião da granja', cost: 7, ready: true },
  { id: 'dogs', name: 'Attack Dogs', cost: 8, ready: true },
  { id: 'bombing', name: 'Bombing Run', cost: 9, ready: true },
  { id: 'gunner', name: 'Chopper Gunner · Chopper da granja', cost: 10, ready: true },
  { id: 'dragonfire', name: 'Dragonfire (drone)', cost: 11, ready: true },
  { id: 'napalm', name: 'Napalm Strike', cost: 12, ready: true },
  { id: 'ac130', name: 'AC-130 · Grelha da granja', cost: 13, ready: true },
  { id: 'swarm', name: 'Swarm', cost: 14, ready: true },
  { id: 'juggernaut', name: 'Juggernaut', cost: 14, ready: true },
  { id: 'emp', name: 'EMP', cost: 14, ready: true },
];
export const KS_NUKE = { id: 'nuke', name: 'Nuke · Fim da chapa', cost: STREAK_LAP };
export const KS_DEFAULT = ['uav', 'missile', 'heli']; // padrão: os 3 primeiros do ciclo antigo
export const KS_STORE_KEY = 'docao.killstreaks';
export const ksInfo = (id) => KS_CATALOG.find((k) => k.id === id) || null;
// deixa a escolha válida: só ids do catálogo (nunca a nuke), sem repetir, exatamente 3 (completa com o padrão se faltar), em ordem de custo
export function normalizeKsLoadout(list) {
  const out = [];
  if (Array.isArray(list)) for (const id of list) if (ksInfo(id) && !out.includes(id) && out.length < KS_SLOTS) out.push(id);
  for (const id of [...KS_DEFAULT, ...KS_CATALOG.map((k) => k.id)]) if (out.length < KS_SLOTS && !out.includes(id)) out.push(id);
  return out.sort((a, b) => ksInfo(a).cost - ksInfo(b).cost || KS_CATALOG.indexOf(ksInfo(a)) - KS_CATALOG.indexOf(ksInfo(b)));
}
// troca: põe 'id' no lugar de 'slotId' (se 'id' já está equipado em outro slot, os dois trocam de lugar). Sempre 3.
export function swapKsLoadout(loadout, slotId, id) {
  const cur = normalizeKsLoadout(loadout);
  if (!ksInfo(id)) return cur;
  const at = cur.indexOf(slotId); if (at < 0) return cur;
  const other = cur.indexOf(id);
  if (other >= 0) cur[other] = slotId;
  cur[at] = id;
  return normalizeKsLoadout(cur);
}
// o que a sequência 'kills' libera com os 3 equipados (a cada 15, a nuke)
export function streakRewardsFor(kills, loadout) {
  const out = [], c = streakCycle(kills);
  for (const id of normalizeKsLoadout(loadout)) if (ksInfo(id).cost === c) out.push(id);
  if (kills > 0 && kills % STREAK_LAP === 0) out.push('nuke');
  return out;
}
