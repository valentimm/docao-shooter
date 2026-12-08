// ============================================================
//  Caixote da Primeira Safra: skins de arma, faca e luva saem daqui, não da loja.
//  O peso do catálogo (weight) é a faixa da sorte. Skin repetida entra de novo na mochila (qty), sem virar Docoin.
//  O 1% é o peso 1250. Sem essa faixa, Rainbow e Obsidian de faca não saíam.
//  Top 4 do placar: 1 caixote cada quando a sala tem mais de 6 jogadores de verdade (sem bot).
// ============================================================
import { ITEMS } from './closet.js';

export const BOX_ID = 'safra1';
export const BOX_NAME = 'Caixote da Primeira Safra';
export const BOX_EMOJI = '🌽';
export const NATAL_BOX_ID = 'natal1';
export const NATAL_BOX_NAME = 'Caixote de Natal';
export const BOX_PRICE = 400; // 1 caixote comprado por dia de Brasília, além do grátis e dos desafios
export const MAP_BOX_TOP = 4; // melhores do placar que ganham caixote
export const MAP_BOX_MIN_HUMANS = 7; // mais de 6 jogadores de verdade
// bp = pontos em 10.000 (72,5% = 7250). A soma é 10.000.
export const ODDS = [
  { weight: 500, bp: 7250 },
  { weight: 750, bp: 1600 },
  { weight: 1000, bp: 1000 },
  { weight: 1250, bp: 100 },
  { weight: 2000, bp: 50 },
];
export const NATAL_ODDS = [{ weight: 500, bp: 9850 }, { weight: 1250, bp: 100 }, { weight: 2000, bp: 50 }];
export const DUPE_RATE = 0.1; // legado (não paga mais Docoin; testes/docs ainda citam a taxa)
export const dupeCoins = (weight) => Math.max(1, Math.round((weight | 0) * DUPE_RATE));
export const lootItems = (collectionId = BOX_ID) => ITEMS.filter((i) => (i.loot || i.collection) && i.weight > 0 && (i.collection ?? BOX_ID) === collectionId);
export const lootPool = (weight, collectionId = BOX_ID) => lootItems(collectionId).filter((i) => i.weight === weight);
export function lootCollection(id = BOX_ID) {
  if (id === BOX_ID) return { id, name: BOX_NAME, prizes: lootItems(id), odds: ODDS };
  if (id === NATAL_BOX_ID) return { id, name: NATAL_BOX_NAME, prizes: lootItems(id), odds: NATAL_ODDS };
  return null;
}

export function tierOf(ticket, odds = ODDS) {
  const n = Math.max(0, Math.min(9999, ticket | 0));
  let acc = 0;
  for (const o of odds) { acc += o.bp; if (n < acc) return o.weight; }
  return odds[odds.length - 1].weight;
}

// rng() devolve um número em [0, 1). O primeiro sorteia a faixa; o segundo, a skin dentro dela.
export function rollBox(rng, collection = lootCollection()) {
  const weight = tierOf(Math.floor(rng() * 10000), collection.odds);
  const pool = collection.prizes.filter((item) => item.weight === weight);
  if (!pool.length) return null;
  return pool[Math.floor(rng() * pool.length)];
}

// Roleta: 3 skins saem da mochila. O piso é o maior peso das três.
// Cada faixa acima do piso sai com o dobro da chance do caixote. O resto fica no piso.
export const WHEEL_SIZE = 3;
export const WHEEL_BOOST = 2;

export function wheelInputs(ids, prizes = lootItems()) {
  if (!Array.isArray(ids) || ids.length !== WHEEL_SIZE) return null;
  const items = [];
  for (const id of ids) {
    if (typeof id !== 'string' || id.length > 8) return null;
    const it = prizes.find((item) => item.id === id);
    if (!it) return null;
    items.push(it);
  }
  return items;
}

export const wheelFloor = (items) => items.reduce((m, it) => Math.max(m, it.weight | 0), 0);

// bp soma 10.000. Sem faixa acima do piso, o resultado é sempre o piso.
export function wheelTable(floor, odds = ODDS) {
  const tiers = odds.filter((o) => o.weight >= floor);
  const row = tiers.find((o) => o.weight === floor);
  if (!row) return null;
  let above = tiers.filter((o) => o.weight > floor).map((o) => ({ weight: o.weight, bp: o.bp * WHEEL_BOOST }));
  let used = above.reduce((s, o) => s + o.bp, 0);
  if (used > 9999) {
    const room = 9999;
    above = above.map((o) => ({ weight: o.weight, bp: Math.floor((o.bp * room) / used) }));
    used = above.reduce((s, o) => s + o.bp, 0);
    above[above.length - 1].bp += room - used;
    used = room;
  }
  return [{ weight: floor, bp: 10000 - used }, ...above];
}

export function wheelTier(floor, ticket, odds = ODDS) {
  const table = wheelTable(floor, odds);
  if (!table) return null;
  const n = Math.max(0, Math.min(9999, ticket | 0));
  let acc = 0;
  for (const o of table) { acc += o.bp; if (n < acc) return o.weight; }
  return table[table.length - 1].weight;
}

export function rollWheel(items, rng, collection = lootCollection()) {
  const floor = wheelFloor(items);
  const weights = new Set(collection.prizes.map((item) => item.weight));
  const tiers = collection.odds.filter((tier) => weights.has(tier.weight));
  const weight = wheelTier(floor, Math.floor(rng() * 10000), tiers);
  if (weight == null || weight < floor) return null;
  const pool = collection.prizes.filter((item) => item.weight === weight);
  if (!pool.length) return null;
  return pool[Math.floor(rng() * pool.length)];
}
