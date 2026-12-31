// ============================================================
//  Quartel (QG do Docão) — regras puras do hub social v1 (cliente, servidor e testes usam o mesmo arquivo).
//  - Instâncias de no máximo QUARTEL_MAX (3) jogadores. O diretório (server/src/quartel-dir.js) enche a
//    instância mais cheia que ainda tem vaga (o Quartel nunca parece vazio) e abre outra quando todas lotam.
//  - Sem armas e sem dano: o modo 'quartel' só anda, dança e conversa.
//  - Embarque: quem marca "Pronto" no mesmo modo vai junto pra MESMA sala de partida.
//  O Docão é um porco (nunca javali); os bots são as Barriguinhas.
// ============================================================
export const QUARTEL_MAX = 3;
export const QUARTEL = {
  mode: 'quartel', MAP: 'quartel', MAX: QUARTEL_MAX,
  TICK_MS: 100, // ~10 Hz: 3 porquinhos andando não precisam de 20 Hz
  SEND_HZ: 10, INTERP: 0.2,
  RESERVE_MS: 8000, // vaga reservada pra quem acabou de pegar o código (até o WebSocket abrir)
  LAUNCH_DELAY: 3, // s de contagem quando todo mundo da instância está pronto
};
export const isQuartel = (m) => m === QUARTEL.mode;

// ---------- diretório de instâncias ----------
// list: [{ code, players, reserved }] → código da instância com vaga (a mais cheia primeiro, empate = a mais antiga) ou null
export function pickInstance(list, max = QUARTEL_MAX, avoid = []) {
  let best = null;
  for (let i = 0; i < list.length; i++) {
    const x = list[i]; if (!x || avoid.includes(x.code)) continue;
    const n = (x.players | 0) + (x.reserved | 0);
    if (n >= max) continue;
    if (!best || n > best.n) best = { code: x.code, n };
  }
  return best ? best.code : null;
}
// número amigável da instância ("Quartel #2") a partir da ordem em que foram abertas
export const instanceLabel = (idx) => 'Quartel #' + ((idx | 0) + 1);

// ---------- zonas ----------
export const ZONE_ACTIONS = {
  coreto: { verb: 'Dançar no coreto', key: 'E' },
  estande: { verb: 'Treinar no Estande', key: 'E' },
  x1: { verb: 'Arena X1', key: 'E', soon: true },
  brecho: { verb: 'Abrir o Brechó', key: 'E' },
  arsenal: { verb: 'Abrir o Arsenal', key: 'E' },
  mural: { verb: 'Ver Passe e desafios', key: 'E' },
  cantina: { verb: 'Jogar na Cantina', key: 'E' },
  telao: { verb: 'Ver o ranking', key: 'E' },
  embarque: { verb: 'Embarcar pra partida', key: 'E' },
  bingo: { verb: 'Abrir a cartela do bingo', key: 'E' },
};
const dist2 = (a, b) => { const dx = a[0] - b[0], dz = a[2] - b[2]; return dx * dx + dz * dz; };
// zona mais perto dentro do raio (pos = [x, y, z]); null fora de todas
export function zoneAt(pos, zones) {
  if (!pos || !Array.isArray(zones)) return null;
  let best = null, bd = Infinity;
  for (const z of zones) {
    if (!z || z.passive || !Array.isArray(z.pos)) continue;
    const d = dist2(pos, z.pos), r = +z.radius || 3;
    if (d <= r * r && d < bd) { bd = d; best = z; }
  }
  return best;
}
export function zonePrompt(zone) {
  if (!zone) return '';
  const a = ZONE_ACTIONS[zone.id] || { verb: zone.label, key: 'E' };
  return a.soon ? zone.label + ' · em breve' : '[' + a.key + '] ' + a.verb;
}
// bússola: zona → direção relativa à câmera (rad, 0 = em frente, + = direita) e distância
export function bearing(from, yaw, to) {
  const dx = to[0] - from[0], dz = to[2] - from[2];
  const ang = Math.atan2(-dx, -dz); // yaw do jogo: 0 olha pra -Z
  let rel = ang - yaw; while (rel > Math.PI) rel -= 2 * Math.PI; while (rel < -Math.PI) rel += 2 * Math.PI;
  return { rel: -rel, dist: Math.hypot(dx, dz) };
}

// ---------- embarque ----------
export const EMBARQUE_MODES = [
  { id: 'dm', label: 'Mata-mata', max: 8 },
  { id: 'br', label: 'Battle Royale', max: 20 },
  { id: 'arms', label: 'Corrida Armada', max: 8 },
  { id: 'dom', label: 'Zona de Captura', max: 8 },
  { id: 'inv', label: 'Invasão', max: 4 },
];
export const embarqueMode = (id) => EMBARQUE_MODES.find((m) => m.id === id) || null;
// corpo do POST /api/rooms (mesma rota do menu) pra sala da galera; bots completam a sala
export function embarqueRoom(modeId, n = 1) {
  const m = embarqueMode(modeId) || EMBARQUE_MODES[0];
  return { mode: m.id, map: m.id === 'br' ? 'br-pururuca' : 'random', max: Math.max(m.max, n | 0), fillBots: true, botDiff: 'medio', expect: Math.max(1, n | 0), fromQuartel: true };
}
// members: [{ id, ready }] (ready = id do modo ou '') → { modo: [ids] }
export function readyGroups(members) {
  const g = {};
  for (const x of members || []) if (x && x.ready && embarqueMode(x.ready)) (g[x.ready] = g[x.ready] || []).push(x.id);
  return g;
}
// todo mundo da instância pronto no mesmo modo (2+): sai sozinho depois da contagem
export function allReadyMode(members) {
  const L = (members || []).filter(Boolean); if (L.length < 2) return '';
  const m = L[0].ready; if (!m || !embarqueMode(m)) return '';
  return L.every((x) => x.ready === m) ? m : '';
}
