// ============================================================
//  PASSE DE BATALHA 🏮 · Temporada 1: Ano do Porco
//  Só dados e funções puras: o cliente (trilha no menu) e o Worker (XP, resgate) usam este mesmo arquivo.
//  Quem soma XP e entrega prêmio é SEMPRE o servidor (server/src/battlepass.js). O cliente só mostra e pede o resgate.
//  De graça para todo mundo com conta. Não existe trilha paga.
// ============================================================
import { itemById } from './closet.js';

export const PASS_NAME = 'Passe de Batalha';
export const SEASON = {
  id: 's1',
  title: 'Temporada 1: Ano do Porco',
  short: 'Ano do Porco',
  emoji: '🏮',
  // fuso de Brasília. XP só conta dentro da janela; o resgate do que já foi liberado continua valendo depois.
  startsAt: '2026-12-04T00:00:00.000-03:00',
  endsAt: '2027-01-05T23:59:59.999-03:00',
};
// Texto curto pra UI (fuso de Brasília). A regra de verdade é SEASON.endsAt.
export const SEASON_ENDS_LABEL = '05/01/2027';

// Popup da primeira vez que o menu abre nesta temporada (uma vez por navegador).
export const SEASON_NEWS = {
  id: 's1-launch',
  kicker: 'Temporada 1: Ano do Porco',
  title: 'PRIMEIRO PASSE DA HISTÓRIA 🏮🐷',
  body: 'O Docão virou o porco do Ano do Porco. São 45 níveis de graça: skins chinesas novinhas, a Reverência 谢谢 com musiquinha no nível 30 e, do 31 ao 45, o Passe Marvel com 15 skins de herói e vilão (Hulk, Homem de Ferro, Thanos, Deadpool, Venom e mais). A trilha vai até 05/01/2027. Quem perder essa vai ter que pedir desculpa em chinês.',
  ok: 'VER O PASSE',
  skip: 'DEIXA PRA LÁ',
};

export const MAX_LEVEL = 45; // 1–30: Ano do Porco; 31–45: Passe Marvel (skins c31–c45)
export const XP_PER_LEVEL = 1000;
export const MAX_XP = MAX_LEVEL * XP_PER_LEVEL;

// Regras de XP (quem aplica é o servidor). Partida = sala online com conta, fora do Treino.
// Sem teto de XP: nem por partida nem por dia (removido em 18/12/2026).
export const XP = {
  kill: 6,            // por abate (qualquer alvo)
  finish: 60,         // partida jogada até o fim
  win: 60,            // vitória
  invWaveCoin: 2,     // Invasão: cada Docoin de wave rende 2 XP
  chal: 150,          // cada desafio do dia completo
  login: 100,         // primeira entrada do dia
  pit: 40,            // corrida válida do Pistoleiro
};

// ---------- bônus de XP por dia (fuso de Brasília) ----------
// Dias com XP dobrado, no formato AAAA-MM-DD de Brasília. Vira 1× sozinho à 0h do dia seguinte ao último da lista, sem novo deploy.
// Para outro evento, basta acrescentar a data aqui.
export const DOUBLE_XP_DAYS = ['2026-12-18', '2026-12-19', '2026-12-20', '2026-12-21', '2026-12-22'];
// Natal na Pocilga: XP quadruplicado de 23/12 a 31/12/2026 (Brasília). Vira 4× à 0h de 23/12 e volta a 1× à 0h de 01/01/2027, sem novo deploy.
export const QUAD_XP_DAYS = ['2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31'];
const SP_DATE = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' });
// AAAA-MM-DD da data de Brasília (mesmo fuso que o dia dos desafios/login do Passe).
export function spDateStr(at = Date.now()) {
  const o = {}; for (const p of SP_DATE.formatToParts(new Date(at))) o[p.type] = p.value;
  return `${o.year}-${o.month}-${o.day}`;
}
// Multiplicador de XP do Passe no instante dado: 4 nos dias de QUAD_XP_DAYS, 2 nos dias de DOUBLE_XP_DAYS, 1 nos demais.
export function xpMultiplier(at = Date.now()) {
  const d = typeof at === 'string' ? at : spDateStr(at);
  if (QUAD_XP_DAYS.includes(d)) return 4;
  return DOUBLE_XP_DAYS.includes(d) ? 2 : 1;
}
// Aplica o multiplicador do dia a um ganho de XP (todas as fontes passam por aqui no servidor).
export const withXpBonus = (xp, at = Date.now()) => Math.max(0, xp | 0) * xpMultiplier(at);

// Prêmio de cada nível: { item } (skin/dança/pintura), { coins } ou { boxes }.
export const REWARDS = [
  { level: 1, coins: 100, name: 'Envelope Vermelho', emoji: '🧧' },
  { level: 2, item: 'h18' },
  { level: 3, item: 'a39' },
  { level: 4, boxes: 1 },
  { level: 5, item: 'c25' },
  { level: 6, coins: 150, name: 'Envelope Vermelho', emoji: '🧧' },
  { level: 7, item: 'a40' },
  { level: 8, boxes: 1 },
  { level: 9, item: 'w4' },
  { level: 10, item: 'c26' },
  { level: 11, item: 'a41' },
  { level: 12, coins: 200, name: 'Envelope Vermelho', emoji: '🧧' },
  { level: 13, boxes: 1 },
  { level: 14, item: 'c27' },
  { level: 15, item: 'a42' },
  { level: 16, boxes: 2 },
  { level: 17, coins: 250, name: 'Envelope Vermelho', emoji: '🧧' },
  { level: 18, item: 'c28' },
  { level: 19, item: 'a43' },
  { level: 20, boxes: 2 },
  { level: 21, coins: 300, name: 'Envelope Dourado', emoji: '🧧' },
  { level: 22, item: 'c29' },
  { level: 23, boxes: 2 },
  { level: 24, coins: 400, name: 'Envelope Dourado', emoji: '🧧' },
  { level: 25, item: 'a44' },
  { level: 26, boxes: 3 },
  { level: 27, item: 'k33' },
  { level: 28, item: 'c30' },
  { level: 29, boxes: 3 },
  { level: 30, item: 'd9', final: true },
  { level: 31, item: 'c31' },
  { level: 32, item: 'c32' },
  { level: 33, item: 'c33' },
  { level: 34, item: 'c34' },
  { level: 35, item: 'c35' },
  { level: 36, item: 'c36' },
  { level: 37, item: 'c37' },
  { level: 38, item: 'c38' },
  { level: 39, item: 'c39' },
  { level: 40, item: 'c40' },
  { level: 41, item: 'c41' },
  { level: 42, item: 'c42' },
  { level: 43, item: 'c43' },
  { level: 44, item: 'c44' },
  { level: 45, item: 'c45', final: true },
];
export const rewardAt = (level) => REWARDS.find((r) => r.level === (level | 0)) || null;
export const levelOfItem = (id) => { const r = REWARDS.find((x) => x.item === id); return r ? r.level : 0; };

// Texto e tipo de cada prêmio (para a trilha e para o resgate).
export function rewardView(r) {
  if (!r) return null;
  if (r.item) {
    const it = itemById(r.item); if (!it) return null;
    const kind = it.dance ? 'Gesto' : it.knife ? 'Faca' : it.gun ? 'Skin de arma' : it.costume ? 'Skin do Docão' : 'Acessório';
    return { level: r.level, kind, name: it.name, emoji: it.emoji, item: it.id, line: it.line || '', final: !!r.final };
  }
  if (r.boxes) return { level: r.level, kind: 'Caixote', name: `${r.boxes} Caixote${r.boxes > 1 ? 's' : ''} da Primeira Safra`, emoji: '🌽', boxes: r.boxes };
  return { level: r.level, kind: 'Docoins', name: `${r.name} · ${r.coins} Docoins`, emoji: r.emoji || '🧧', coins: r.coins };
}

export const levelOf = (xp) => Math.max(0, Math.min(MAX_LEVEL, Math.floor((xp | 0) / XP_PER_LEVEL)));
export function progressOf(xp) {
  xp = Math.max(0, xp | 0); const level = levelOf(xp);
  const into = level >= MAX_LEVEL ? XP_PER_LEVEL : xp - level * XP_PER_LEVEL;
  return { xp, level, into, need: XP_PER_LEVEL, pct: Math.round((into / XP_PER_LEVEL) * 100) };
}
const ms = (iso) => new Date(iso).getTime();
export const seasonActive = (now = Date.now()) => now >= ms(SEASON.startsAt) && now <= ms(SEASON.endsAt);
export const seasonLeftDays = (now = Date.now()) => Math.max(0, Math.ceil((ms(SEASON.endsAt) - now) / 86400000));

// XP base de uma gravação de partida (o mesmo item que recordStats recebe), SEM o bônus do dia: o servidor aplica withXpBonus.
// Sem teto por partida. Os limites de 200 abates e 80 Docoins de wave só descartam números absurdos de um registro.
export function matchXp(i) {
  if (!i || !(i.acct > 0) || typeof i.mode !== 'string' || i.mode === 'treino') return 0;
  let xp = Math.max(0, Math.min(200, i.k | 0)) * XP.kill;
  if ((i.m | 0) > 0) xp += XP.finish;
  if ((i.w | 0) > 0) xp += XP.win;
  if (i.mode === 'inv') xp += Math.max(0, Math.min(80, i.c | 0)) * XP.invWaveCoin;
  return Math.max(0, xp);
}
// lista de níveis já resgatados (vinda do servidor) → Set
export const claimedSet = (list) => new Set((Array.isArray(list) ? list : []).map((n) => n | 0).filter((n) => n >= 1 && n <= MAX_LEVEL));
export const claimable = (xp, claimed) => REWARDS.filter((r) => r.level <= levelOf(xp) && !claimed.has(r.level)).map((r) => r.level);

// ---------- Missão Global · 1.000 abates online ----------
// Todos os jogadores somam juntos: cada abate de player ou bot feito por um jogador (com ou sem conta) numa sala online conta.
// Treino e partidas offline não contam, nem zumbis da Invasão/Sobrevivência/História. Ao bater a meta, cada conta recebe
// GLOBAL_MISSION.xp de XP no Passe UMA vez, valor fixo (não dobra no 2× XP). Quem guarda e entrega é o servidor (server/src/battlepass.js).
export const GLOBAL_MISSION = {
  id: 'kills1000',
  title: 'Missão Global · 1.000 abates online',
  goal: 1000,
  xp: 1200,
};
// Progresso mostrado na tela: nunca passa da meta.
export const globalMissionView = (kills, claimed) => { const k = Math.max(0, kills | 0); return { id: GLOBAL_MISSION.id, kills: Math.min(k, GLOBAL_MISSION.goal), goal: GLOBAL_MISSION.goal, xp: GLOBAL_MISSION.xp, done: k >= GLOBAL_MISSION.goal, claimed: !!claimed, pct: Math.min(100, Math.round((k / GLOBAL_MISSION.goal) * 100)) }; };
