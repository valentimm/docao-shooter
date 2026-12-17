// ============================================================
//  Battle Royale: PODERES RAROS dos baús + SKINS DE PARAQUEDAS (regras puras, sem DOM/Three/rede).
//  Servidor (server/src/game.js) é a autoridade: sorteia o drop quando um baú é aberto, guarda o poder
//  no slot próprio do jogador (separado das armas: 1 arma + 1 poder), confere cargas/recarga e resolve a mira.
//  Cliente (br-powers-view.js) só desenha: item mítico no chão, HUD do slot, língua, teia, estalo e esfarelar.
// ============================================================
import { HITBOXES, raySphere } from './physics.js';

// códigos de "arma" no kill feed (negativos como o gás/zona)
export const W_VENOM = -31, W_TEIA = -32, W_THANOS = -33, W_CICLOPE = -34;

export const POWERS = {
  venom: {
    id: 'venom', name: 'Língua do Venom', short: 'Língua', icon: '👅', color: '#8a2be2', glow: '#c0164a',
    charges: 3, cd: 3.5, pad: 0.25, range: 24, dmg: 30, stun: 0.7, slow: 1.6, pullTo: 2.4, w: W_VENOM,
    line: 'Língua simbionte: dano, puxa o inimigo até você e deixa ele tonto.',
  },
  teia: {
    id: 'teia', name: 'Teia do Homem-Aranha', short: 'Teia', icon: '🕸️', color: '#f4f4f4', glow: '#3b6cff',
    charges: 4, cd: 2.0, pad: 0.25, range: 42, wrap: 2.6, wrapSlow: 0.12, zipMax: 26, zipMin: 12, w: W_TEIA,
    line: 'Na parede/chão/árvore: te puxa até lá. No inimigo: enrola ele em teia.',
  },
  ciclope: {
    id: 'ciclope', name: 'Visor do Ciclope', short: 'Visor', icon: '🕶️', color: '#ff1a1a', glow: '#ff6a6a',
    charges: 3, cd: 3.0, range: 60, dmg: 45, knock: 15, pierce: true, w: W_CICLOPE,
    line: 'Raio óptico rubi: atravessa inimigos até a parede, dano alto e empurrão forte.',
  },
  thanos: {
    id: 'thanos', name: 'Manopla do Thanos', short: 'Manopla', icon: '🧤', color: '#e8b923', glow: '#9b30ff',
    charges: 1, cd: 0, range: 1000, pad: 0.35, padPerM: 0.012, w: W_THANOS,
    line: 'Uso único: mira em alguém e estala. Acertou: vira pó e vai direto pro Gulag.',
  },
};
export const POWER_IDS = Object.keys(POWERS);
export const powerOf = (id) => POWERS[id] || null;

// Chance de um baú soltar poder quando a arma dele é pega (cada baú abre uma vez só).
// 54 baús na Ilha: ~12 poderes por partida se todo baú for aberto; a Manopla sai em ~1 de cada 40 baús.
export const POWER_DROP = [
  { id: 'thanos', chance: 0.025 },
  { id: 'venom', chance: 0.07 },
  { id: 'teia', chance: 0.08 },
  { id: 'ciclope', chance: 0.06 },
];
export const POWER_DROP_TOTAL = POWER_DROP.reduce((s, d) => s + d.chance, 0);
export function rollPowerDrop(rng = Math.random) {
  let x = rng();
  for (const d of POWER_DROP) { if (x < d.chance) return d.id; x -= d.chance; }
  return '';
}
export const POWER_GRAB_R = 1.6;

// slot de poder: { id, n (cargas), cd (T em que libera) }
export function newPowerSlot(id) { const P = powerOf(id); return P ? { id, n: P.charges, cd: 0 } : null; }
export function canUsePower(slot, T) { return !!(slot && powerOf(slot.id) && slot.n > 0 && T >= (slot.cd || 0)); }
export function spendPower(slot, T) { const P = powerOf(slot.id); slot.n -= 1; slot.cd = T + (P ? P.cd : 0); return slot.n > 0; }
export const packPowerSlot = (slot) => (slot ? [slot.id, slot.n | 0, Math.round((slot.cd || 0) * 100) / 100] : ['', 0, 0]);

// Mira: primeiro alvo (esferas de acerto do Docão, iguais às do tiro) na direção d antes de bater na parede.
// cands: [{ ent, pos:{x,y,z} (pés), scale (agachar) }]. pad/padPerM engordam a esfera (a Manopla perdoa um pouco a mira de longe).
export function aimTarget(o, d, cands, { range = 50, wallD = Infinity, pad = 0, padPerM = 0 } = {}) {
  const lim = Math.min(range, wallD);
  let best = null;
  for (const c of cands) {
    const sc = c.scale || 1;
    for (const [y, r] of HITBOXES) {
      const cc = { x: c.pos.x, y: c.pos.y + y * sc, z: c.pos.z };
      const approx = Math.hypot(cc.x - o.x, cc.y - o.y, cc.z - o.z);
      const tt = raySphere(o, d, cc, r + pad + padPerM * approx);
      if (tt > 0 && tt <= lim && (!best || tt < best.tt)) best = { ent: c.ent, tt };
    }
  }
  return best;
}
// Visor do Ciclope: todos os alvos na linha do feixe até a parede (o raio atravessa gente, não atravessa parede)
export function beamTargets(o, d, cands, { range = 60, wallD = Infinity, pad = 0.1 } = {}) {
  const lim = Math.min(range, wallD), out = [];
  for (const c of cands) {
    const sc = c.scale || 1; let hit = -1;
    for (const [y, r] of HITBOXES) { const tt = raySphere(o, d, { x: c.pos.x, y: c.pos.y + y * sc, z: c.pos.z }, r + pad); if (tt > 0 && tt <= lim && (hit < 0 || tt < hit)) hit = tt; }
    if (hit > 0) out.push({ ent: c.ent, tt: hit });
  }
  return out.sort((a, b) => a.tt - b.tt);
}
export function beamKnock(d, k = POWERS.ciclope.knock) { const h = Math.hypot(d.x, d.z) || 1; return { x: (d.x / h) * k, y: 4, z: (d.z / h) * k }; }
// Língua: velocidade que leva o alvo até ficar a pullTo m na frente de quem lançou (com pulinho pra soltar do chão)
export function venomPull(caster, target, pullTo = POWERS.venom.pullTo) {
  const dx = caster.x - target.x, dz = caster.z - target.z, d = Math.hypot(dx, dz) || 1;
  const go = Math.max(0, d - pullTo), k = Math.min(18, 2.2 * go + 3);
  return { x: (dx / d) * k, y: 4.5, z: (dz / d) * k };
}
// Teia na parede: puxão de grapple até o ponto de ancoragem
export function webZip(from, anchor, P = POWERS.teia) {
  const dx = anchor.x - from.x, dy = anchor.y - from.y, dz = anchor.z - from.z, d = Math.hypot(dx, dy, dz) || 1;
  const sp = Math.max(P.zipMin, Math.min(P.zipMax, d * 1.6));
  return { x: (dx / d) * sp, y: Math.max(5, (dy / d) * sp + 5), z: (dz / d) * sp };
}

// ---------------- skins de paraquedas ----------------
// id curto (vai na rede como índice). item = id no Brechó (slot 'p'). A 0 é grátis e padrão.
export const CHUTE_SKINS = [
  { id: 'classico', item: 'p0', name: 'Clássico Pururuca', emoji: '🪂', price: 0, style: 'gores', colors: ['#ffd27a', '#d8261c'], line: 'O de sempre: gomos amarelo e vermelho.' },
  { id: 'rei', item: 'p1', name: 'Rei Docão Dourado', emoji: '👑', price: 900, style: 'rei', colors: ['#f3c64a', '#b8860b'], line: 'Lona de ouro com coroa e joias. Chega de rei.' },
  { id: 'chamas', item: 'p2', name: 'Chamas do Churrasco', emoji: '🔥', price: 700, style: 'chamas', colors: ['#ff4a12', '#ffb020'], line: 'Lona em brasa com labaredas saindo da borda.' },
  { id: 'arcoiris', item: 'p3', name: 'Arco-Íris da Granja', emoji: '🌈', price: 600, style: 'arcoiris', colors: ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#8e24aa'], line: 'Seis gomos de cor, do vermelho ao roxo.' },
  { id: 'camuflado', item: 'p4', name: 'Camuflado do Acampamento', emoji: '🪖', price: 500, style: 'camuflado', colors: ['#4b5d2e', '#7a8b4a', '#3a2e1e', '#a89a6a'], line: 'Manchas de mato pra cair sem ninguém ver.' },
  { id: 'neon', item: 'p5', name: 'Neon Cyber', emoji: '💠', price: 800, style: 'neon', colors: ['#0b0b18', '#00f0ff', '#ff2bd6'], line: 'Lona escura com circuito ciano e rosa brilhando.' },
  { id: 'anjo', item: 'p6', name: 'Asas de Anjo', emoji: '😇', price: 850, style: 'anjo', colors: ['#ffffff', '#ffe9a8'], line: 'Lona branca, auréola dourada e duas asas de pena.' },
  { id: 'morcego', item: 'p7', name: 'Asas de Morcego', emoji: '🦇', price: 850, style: 'morcego', colors: ['#2a1036', '#7a1f3d'], line: 'Lona roxa-escura com asas de morcego recortadas.' },
  { id: 'porquinho', item: 'p8', name: 'Porquinho Cheers', emoji: '🐷', price: 650, style: 'porquinho', colors: ['#f4a6c0', '#e66fa8'], line: 'Cara de porquinho com orelhas e focinho. Cheers!' },
];
export const chuteIndex = (id) => Math.max(0, CHUTE_SKINS.findIndex((c) => c.id === id));
export const chuteAt = (i) => (typeof i === 'string' ? CHUTE_SKINS.find((c) => c.id === i) : CHUTE_SKINS[i | 0]) || CHUTE_SKINS[0];
export const isChuteId = (id) => typeof id === 'string' && CHUTE_SKINS.some((c) => c.id === id);
export const chuteByItem = (item) => CHUTE_SKINS.find((c) => c.item === item) || null;
