// ============================================================
//  Bingo do Docão na Vila — regras e estado do jogo (portados de valentimm/bingo-docao: src/shared.js + src/game.js).
//  Módulo puro (sem DOM, sem rede): o cliente da Vila (bingo-vila.js) usa hoje; o servidor da Vila pode usar o
//  mesmo arquivo quando o bingo for sincronizado entre jogadores (basta guardar o estado e aplicar as ações).
//  Diferenças em relação ao repo: as cartelas pertencem a jogadores da Vila (playerId) em vez de links;
//  ficam de fora o picture-in-picture, o download de PNG/zip e a câmera do apresentador.
// ============================================================

export const LETTERS = ['B', 'I', 'N', 'G', 'O'];
export const RANGES = { B: [1, 15], I: [16, 30], N: [31, 45], G: [46, 60], O: [61, 75] };
export function letterOf(n) { if (n <= 15) return 'B'; if (n <= 30) return 'I'; if (n <= 45) return 'N'; if (n <= 60) return 'G'; return 'O'; }

export function shuffle(arr, rng = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function randomColumn(letter, rng) {
  const [lo, hi] = RANGES[letter]; const pool = [];
  for (let i = lo; i <= hi; i++) pool.push(i);
  return shuffle(pool, rng).slice(0, 5);
}
export function generateCardNumbers(rng = Math.random) {
  const cols = LETTERS.map((l) => randomColumn(l, rng)); const nums = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) nums.push(r === 2 && c === 2 ? null : cols[c][r]);
  return nums;
}
export const cardFingerprint = (numbers) => numbers.map((n) => (n == null ? 'X' : String(n))).join(',');
export function generateUniqueCard(existing, rng = Math.random) {
  for (let i = 0; i < 800; i++) { const nums = generateCardNumbers(rng); const fp = cardFingerprint(nums); if (!existing.has(fp)) { existing.add(fp); return nums; } }
  throw new Error('Não foi possível gerar cartela única');
}
export function validateCardNumbers(numbers) {
  if (!Array.isArray(numbers) || numbers.length !== 25) return 'Cartela deve ter 25 casas';
  if (numbers[12] != null) return 'Centro deve ser livre (Cheers!)';
  const used = new Set();
  for (let i = 0; i < 25; i++) {
    if (i === 12) continue;
    const n = numbers[i];
    if (!Number.isInteger(n)) return 'Números inválidos';
    const [lo, hi] = RANGES[LETTERS[i % 5]];
    if (n < lo || n > hi) return 'Número ' + n + ' fora da faixa da coluna ' + LETTERS[i % 5];
    if (used.has(n)) return 'Número repetido: ' + n;
    used.add(n);
  }
  return null;
}
export function parseNames(text) {
  const list = String(text || '').split(/\r?\n|,/).map((s) => s.trim()).filter(Boolean);
  if (list.length > 200) throw new Error('Máximo 200 nomes por vez');
  const counts = Object.create(null);
  return list.map((raw) => { counts[raw] = (counts[raw] || 0) + 1; return counts[raw] === 1 ? raw : raw + ' (' + counts[raw] + ')'; });
}
export function randomId(n = 10, rng = Math.random) { let s = ''; const abc = 'abcdefghijklmnopqrstuvwxyz0123456789'; for (let i = 0; i < n; i++) s += abc[Math.floor(rng() * abc.length)]; return s; }

// ---------- modos ----------
export const LINE_KINDS = ['row', 'col', 'diag'];
export function parseLineKinds(mode) {
  if (mode === 'line') return LINE_KINDS.slice();
  if (typeof mode !== 'string') return null;
  const set = new Set();
  for (const p of mode.split(/[+|,]/).map((s) => s.trim())) if (p === 'row' || p === 'col' || p === 'diag') set.add(p);
  const kinds = LINE_KINDS.filter((k) => set.has(k));
  return kinds.length ? kinds : null;
}
export const isLineMode = (mode) => !!parseLineKinds(mode);
export function winLines(mode) {
  const kinds = parseLineKinds(mode); if (!kinds) return null;
  const L = [];
  if (kinds.includes('row')) for (let r = 0; r < 5; r++) L.push([0, 1, 2, 3, 4].map((c) => r * 5 + c));
  if (kinds.includes('col')) for (let c = 0; c < 5; c++) L.push([0, 1, 2, 3, 4].map((r) => r * 5 + c));
  if (kinds.includes('diag')) L.push([0, 6, 12, 18, 24], [4, 8, 12, 16, 20]);
  return L;
}
export function normalizeMode(mode) {
  if (mode === 'inverted') return 'inverted';
  if (mode === 'full') return 'full';
  const kinds = parseLineKinds(mode); if (!kinds) return 'full';
  return kinds.length === 3 ? 'line' : kinds.join('+');
}
const LBL = { row: 'Horizontal', col: 'Vertical', diag: 'Diagonal' };
const LBL_LC = { row: 'horizontal', col: 'vertical', diag: 'diagonal' };
export function modeLabel(mode) {
  if (mode === 'inverted') return 'Azarão';
  const kinds = parseLineKinds(mode); if (!kinds) return 'Cartela cheia';
  if (kinds.length === 3) return 'Linha';
  return kinds.map((k) => LBL[k]).join(' + ');
}
export function modeTagLabel(mode) {
  if (mode === 'inverted') return 'Modo Azarão';
  const kinds = parseLineKinds(mode); if (!kinds) return 'Modo cartela cheia';
  if (kinds.length === 3) return 'Modo linha';
  return 'Modo ' + kinds.map((k) => LBL_LC[k]).join(' + ');
}

// ---------- análise da cartela ----------
export function drawnMarks(card, drawn) { const ds = new Set(drawn || []); return (card.numbers || []).filter((n) => n != null && ds.has(n)).length; }
export const effectiveAutoMark = (autoMark, mode) => mode === 'inverted' || autoMark === true;
export const cardAutoMark = (card, mode) => effectiveAutoMark(card && card.autoMark, mode);
export function sanitizeMarks(card, drawn) {
  const ds = new Set(drawn || []); const onCard = new Set((card.numbers || []).filter((n) => n != null));
  const out = [], seen = new Set();
  for (const raw of card.marks || []) { const n = Number(raw); if (!Number.isInteger(n) || seen.has(n)) continue; if (!onCard.has(n) || !ds.has(n)) continue; seen.add(n); out.push(n); }
  return out;
}
export function missedDrawnCount(card, drawn) {
  const ds = new Set(drawn || []); const marks = new Set(card.marks || []);
  return (card.numbers || []).filter((n) => n != null && ds.has(n) && !marks.has(n)).length;
}
export function analyzeCard(card, drawn, mode, ctx) {
  const auto = ctx && 'autoMark' in ctx ? effectiveAutoMark(ctx.autoMark, mode) : cardAutoMark(card, mode);
  if (mode === 'inverted') {
    const marks = drawnMarks(card, drawn);
    const zeroCount = ctx && typeof ctx.zeroCount === 'number' ? ctx.zeroCount : null;
    const isZero = marks === 0;
    return { markCount: marks, isBingo: isZero && zeroCount === 1, pelaBoa: isZero && zeroCount === 2, isZero, needed: [], missingForWin: isZero ? 0 : marks, winCells: [], missedDrawn: 0 };
  }
  const drawnSet = new Set(drawn); const playerMarks = new Set(card.marks || []); const marked = new Set();
  card.numbers.forEach((n, i) => { if (i === 12 || (n != null && drawnSet.has(n) && (auto || playerMarks.has(n)))) marked.add(i); });
  let isBingo = false, needed = [], missingForWin = Infinity, winCells = [];
  const patternLines = winLines(mode);
  if (patternLines) {
    let bestMissing = null, bestCount = Infinity;
    for (const line of patternLines) { const miss = line.filter((i) => !marked.has(i)); if (miss.length < bestCount) { bestCount = miss.length; bestMissing = miss; } }
    missingForWin = bestCount; isBingo = bestCount === 0;
    if (bestCount === 1) {
      const set = new Set();
      for (const line of patternLines) { const miss = line.filter((i) => !marked.has(i)); if (miss.length === 1) { const n = card.numbers[miss[0]]; if (n != null) set.add(n); } }
      needed = [...set];
    } else needed = (bestMissing || []).map((i) => card.numbers[i]).filter((n) => n != null);
    if (isBingo) { const w = new Set(); for (const line of patternLines) if (line.every((i) => marked.has(i))) line.forEach((i) => w.add(i)); winCells = [...w]; }
  } else {
    const missingIdx = []; for (let i = 0; i < 25; i++) if (!marked.has(i)) missingIdx.push(i);
    missingForWin = missingIdx.length; isBingo = missingForWin === 0;
    needed = missingIdx.map((i) => card.numbers[i]).filter((n) => n != null);
    if (isBingo) for (let i = 0; i < 25; i++) winCells.push(i);
  }
  return { markCount: marked.size, isBingo, pelaBoa: !isBingo && missingForWin === 1, isZero: drawnMarks(card, drawn) === 0, needed, missingForWin, winCells, missedDrawn: auto ? 0 : missedDrawnCount(card, drawn) };
}
export function analyzeAll(cards, drawn, mode) {
  const list = cards || []; const zeros = list.filter((c) => drawnMarks(c, drawn) === 0);
  return list.map((card) => ({ card, a: analyzeCard(card, drawn, mode, { zeroCount: zeros.length, zeroIds: zeros.map((c) => c.id), autoMark: cardAutoMark(card, mode) }) }));
}
export function windowWinners(cards, drawn, mode, last) {
  if (last == null) return [];
  return analyzeAll(cards, drawn, mode).filter(({ card, a }) => a.isBingo && card.completedOn === last).map(({ card }) => card);
}
export function detectTieWinners(cards, prevDrawn, drawn, mode) {
  const list = cards || [];
  if (mode === 'inverted') {
    const before = list.filter((c) => drawnMarks(c, prevDrawn) === 0);
    const after = list.filter((c) => drawnMarks(c, drawn) === 0);
    if (after.length === 0 && before.length >= 2) return { winners: before, simultaneous: true };
    if (after.length === 1 && before.length >= 2) return { winners: after, simultaneous: false };
    if (after.length === 1 && before.length === 1) return { winners: after, simultaneous: false };
    return { winners: [], simultaneous: false };
  }
  const newly = list.filter((c) => analyzeCard(c, drawn, mode).isBingo && !analyzeCard(c, prevDrawn, mode).isBingo);
  return { winners: newly, simultaneous: newly.length >= 2 };
}
export function statusLabel(a, drawnOn, mode) {
  if (mode === 'inverted') {
    if (a.isBingo) return { text: 'VENCEU', cls: 'bingo' };
    if (a.pelaBoa) return { text: 'RESTAM 2 ZERADAS', cls: 'pela' };
    if (a.isZero) return { text: 'ZERADA', cls: '' };
    return { text: drawnOn + ' marcados', cls: '' };
  }
  if (a.isBingo) return { text: 'BINGO!', cls: 'bingo' };
  if (a.pelaBoa) return { text: 'PELA BOA falta ' + (a.needed.map((n) => letterOf(n) + '-' + n).join(', ') || '?'), cls: 'pela' };
  return { text: 'faltam ' + a.missingForWin, cls: '' };
}
export function sortAnalyzed(analyzed, state) {
  return analyzed.slice().sort((x, y) => {
    const rank = (a) => (state.mode === 'inverted' ? (a.isBingo ? 0 : a.isZero ? 1 : 2) : (a.isBingo ? 0 : a.pelaBoa ? 1 : 2));
    const d = rank(x.a) - rank(y.a); if (d) return d;
    const dx = drawnMarks(x.card, state.drawn), dy = drawnMarks(y.card, state.drawn);
    if (state.mode === 'inverted') { if (dx !== dy) return dx - dy; }
    else {
      if (x.a.missingForWin !== y.a.missingForWin) return x.a.missingForWin - y.a.missingForWin;
      const mx = x.a.missedDrawn || 0, my = y.a.missedDrawn || 0; if (mx !== my) return mx - my;
      if (dy !== dx) return dy - dx;
    }
    return String(x.card.name).localeCompare(String(y.card.name), 'pt-BR');
  });
}

// ---------- easter egg Pelosi ----------
export function normalizePersonName(name) { return String(name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/\s+/g, ' '); }
export const isPelosiName = (name) => /(^|[^a-z0-9])pelosi([^a-z0-9]|$)/.test(normalizePersonName(name));
export function confirmedWinnerCard(game) {
  if (!game) return null;
  const tb = game.tiebreak;
  if (tb && (tb.status === 'pending' || tb.status === 'open')) return null;
  if (tb && tb.status === 'resolved') { if (!tb.winnerId) return null; return (game.cards || []).find((c) => c.id === tb.winnerId) || null; }
  const hits = analyzeAll(game.cards, game.drawn, game.mode).filter((x) => x.a && x.a.isBingo);
  return hits.length === 1 ? hits[0].card : null;
}

// ---------- prêmios ----------
export const PRIZE_LIMITS = { maxPrizes: 20, maxTitle: 80, maxDescription: 200, maxWinner: 60, maxImageChars: 60000 };
export function sanitizePrizeImage(image) {
  if (image == null || image === '') return null;
  if (typeof image !== 'string') throw new Error('Imagem inválida');
  if (!/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(image)) throw new Error('Envie uma imagem JPG, PNG ou WebP');
  if (image.length > PRIZE_LIMITS.maxImageChars) throw new Error('Imagem grande demais — use uma foto menor');
  return image;
}

// ---------- música (Spotify) ----------
export const SPOTIFY_TYPES = ['track', 'album', 'playlist', 'episode'];
export function parseSpotifyInput(raw) {
  const s = String(raw || '').trim();
  if (!s) return { ok: false, error: 'Cole um link do Spotify' };
  const uri = /^spotify:(track|album|playlist|episode):([A-Za-z0-9]+)$/i.exec(s);
  if (uri) { const type = uri[1].toLowerCase(), id = uri[2]; return { ok: true, type, id, embedUrl: 'https://open.spotify.com/embed/' + type + '/' + id }; }
  const legacy = /^spotify:user:[^:]+:playlist:([A-Za-z0-9]+)$/i.exec(s);
  if (legacy) return { ok: true, type: 'playlist', id: legacy[1], embedUrl: 'https://open.spotify.com/embed/playlist/' + legacy[1] };
  let url;
  try { url = new URL(/^https?:\/\//i.test(s) ? s : 'https://' + s); } catch (_) { return { ok: false, error: 'Link inválido' }; }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return { ok: false, error: 'Link inválido' };
  if ((url.hostname || '').replace(/^www\./i, '').toLowerCase() !== 'open.spotify.com') return { ok: false, error: 'Use um link do open.spotify.com' };
  const parts = url.pathname.split('/').filter(Boolean);
  if (parts[0] && /^intl-[a-z]{2}(?:-[a-z]{2})?$/i.test(parts[0])) parts.shift();
  let type = '', id = '';
  if (parts[0] === 'embed' && parts[1] && parts[2]) { type = parts[1]; id = parts[2]; } else if (parts[0] && parts[1]) { type = parts[0]; id = parts[1]; }
  type = String(type).toLowerCase(); id = String(id).split('?')[0].split('#')[0];
  if (!SPOTIFY_TYPES.includes(type) || !/^[A-Za-z0-9]{10,32}$/.test(id)) return { ok: false, error: 'Use uma faixa, álbum, playlist ou episódio do Spotify' };
  return { ok: true, type, id, embedUrl: 'https://open.spotify.com/embed/' + type + '/' + id };
}
export function sanitizeMusic(entry) {
  if (!entry) return null;
  const p = parseSpotifyInput(typeof entry === 'string' ? entry : (entry.embedUrl || entry.url || ''));
  return p.ok ? { type: p.type, id: p.id, embedUrl: p.embedUrl } : null;
}
export const MUSIC_CTL_ACTIONS = ['play', 'pause', 'restart'];

// ---------- sons e reações ----------
export const SFX_CATALOG = [
  { id: 'rimshot', emoji: '🥁', name: 'Ba dum tss' }, { id: 'trombone', emoji: '🎺', name: 'Trombone triste' },
  { id: 'airhorn', emoji: '📢', name: 'Buzina' }, { id: 'laugh', emoji: '😂', name: 'Risada' },
  { id: 'applause', emoji: '👏', name: 'Aplausos' }, { id: 'cricket', emoji: '🦗', name: 'Grilo' },
  { id: 'boing', emoji: '🤸', name: 'Boing' }, { id: 'siren', emoji: '🚨', name: 'Sirene' },
  { id: 'suspense', emoji: '🫣', name: 'Suspense' }, { id: 'tada', emoji: '🎉', name: 'Vitória' },
  { id: 'error', emoji: '❌', name: 'Errou' }, { id: 'fart', emoji: '💨', name: 'Peido' },
];
export const isSfxId = (id) => SFX_CATALOG.some((s) => s.id === id);
export const REACTION_CATALOG = [
  { id: 'clap', emoji: '👏' }, { id: 'joy', emoji: '😂' }, { id: 'scream', emoji: '😱' }, { id: 'fire', emoji: '🔥' },
  { id: 'heart', emoji: '❤️' }, { id: 'cheers', emoji: '🍻' }, { id: 'arua', emoji: '🖕', text: 'pau no cu do aruã' },
];
export function lookupReaction(data) {
  if (!data || typeof data !== 'object') return null;
  const id = String(data.id || '').trim(), emoji = String(data.emoji || '');
  return (id && REACTION_CATALOG.find((r) => r.id === id)) || (emoji && REACTION_CATALOG.find((r) => r.emoji === emoji)) || null;
}

// ============================================================
//  Estado do jogo + ações (a mesma máquina de estados do Durable Object BingoGame)
// ============================================================
export function createGame() {
  return { v: 1, hostId: null, hostName: '', drawn: [], last: null, mode: 'full', cards: [], prizes: [], tiebreak: null, pending: null, music: null, seq: 0, pelosiKey: null };
}
const clone = (g) => JSON.parse(JSON.stringify(g));
const err = (g, msg) => ({ ok: false, error: msg, game: g, events: [] });

function clearCardProgress(game) { for (const c of game.cards || []) { c.marks = []; c.completedOn = null; } }
function applyAutoCompletions(game, prevDrawn) {
  if (game.mode === 'inverted') return;
  for (const card of game.cards || []) {
    if (!cardAutoMark(card, game.mode)) continue;
    const before = analyzeCard(card, prevDrawn, game.mode, { autoMark: true });
    const after = analyzeCard(card, game.drawn, game.mode, { autoMark: true });
    if (after.isBingo && !before.isBingo && game.last != null && (card.completedOn == null || card.completedOn === 0)) card.completedOn = game.last;
  }
}
const mkTie = (game, winners, n) => ({ status: 'pending', mode: game.mode, triggeredBy: n, cardIds: winners.map((c) => c.id), entries: winners.map((c) => ({ cardId: c.id, name: c.name, stone: null, drawnAt: null })), winnerId: null, winnerName: null, releasedAt: null, completedAt: null });
function refreshPendingTie(game) {
  const tb = game.tiebreak;
  if (tb && (tb.status === 'open' || tb.status === 'resolved')) return;
  if (game.mode === 'inverted') return;
  const winners = windowWinners(game.cards, game.drawn, game.mode, game.last);
  if (winners.length >= 2) game.tiebreak = mkTie(game, winners, game.last);
  else if (tb && tb.status === 'pending') game.tiebreak = null;
}
function pelosiEvent(game, events) {
  const card = confirmedWinnerCard(game); if (!card || !isPelosiName(card.name)) return;
  const tb = game.tiebreak;
  if (tb && (tb.status === 'pending' || tb.status === 'open')) return;
  let key;
  if (tb && tb.status === 'resolved') key = 'tb:' + (tb.completedAt || card.id);
  else if (game.mode === 'inverted') key = 'solo:' + String(game.last ?? 'x') + ':' + card.id;
  else { if (card.completedOn !== game.last || game.last == null) return; key = 'solo:' + String(game.last ?? 'x') + ':' + card.id; }
  if (game.pelosiKey === key) return;
  game.pelosiKey = key; events.push({ type: 'pelosi', name: card.name });
}
const findCard = (game, id) => (game.cards || []).find((c) => c.id === id) || null;
const tbLocksCard = (game, card) => { const tb = game.tiebreak; return !!(tb && (tb.status === 'open' || tb.status === 'resolved') && (tb.cardIds || []).includes(card.id)); };

// Aplica uma ação e devolve { ok, error?, game (novo objeto), events }. Nunca altera o estado recebido.
// actor = { id, name, host } — quem pediu. Ações de condução exigem actor.host.
export function applyAction(prev, action, actor = {}, opts = {}) {
  const rng = opts.rng || Math.random, now = opts.now || Date.now();
  const game = clone(prev || createGame()); const events = []; const a = action || {};
  const host = !!actor.host;
  const needHost = () => (host ? null : err(prev, 'Só quem conduz o bingo pode fazer isso'));
  const done = () => { game.seq = (game.seq | 0) + 1; return { ok: true, game, events }; };
  switch (a.t) {
    case 'host': { // quem conduz: o primeiro a assumir, ou troca pelo condutor atual
      if (game.hostId != null && !host) return err(prev, 'Já tem alguém conduzindo o bingo');
      game.hostId = a.id != null ? a.id : actor.id; game.hostName = String(a.name || actor.name || '').slice(0, 40);
      return done();
    }
    case 'join': { // jogador pega a própria cartela (uma por jogador)
      const pid = a.playerId != null ? a.playerId : actor.id;
      if (pid == null) return err(prev, 'Jogador inválido');
      let card = game.cards.find((c) => c.playerId === pid);
      if (!card) {
        const name = String(a.name || actor.name || 'Jogador').slice(0, 60);
        const fps = new Set(game.cards.map((c) => cardFingerprint(c.numbers)));
        card = { id: randomId(10, rng), playerId: pid, name, numbers: generateUniqueCard(fps, rng), marks: [], completedOn: null, autoMark: false, antiZika: false };
        const ds = new Set(game.drawn); if (cardAutoMark(card, game.mode)) card.marks = card.numbers.filter((n) => n != null && ds.has(n));
        game.cards.push(card);
      } else if (a.name) card.name = String(a.name).slice(0, 60);
      return done();
    }
    case 'addCards': { // condutor gera cartelas por nome (gente que não está na Vila, ou teste local)
      const d = needHost(); if (d) return d;
      let names; try { names = parseNames(a.namesText || ''); } catch (e) { return err(prev, e.message); }
      if (!names.length) return err(prev, 'Escreva pelo menos um nome');
      const fps = new Set(game.cards.map((c) => cardFingerprint(c.numbers)));
      for (const name of names) { if (name.length > 60) return err(prev, 'Nome muito longo'); game.cards.push({ id: randomId(10, rng), playerId: null, name: name.slice(0, 60), numbers: generateUniqueCard(fps, rng), marks: [], completedOn: null, autoMark: false, antiZika: false }); }
      return done();
    }
    case 'removeCard': { const d = needHost(); if (d) return d; game.cards = game.cards.filter((c) => c.id !== a.cardId); return done(); }
    case 'draw': {
      const d = needHost(); if (d) return d;
      const tb = game.tiebreak;
      if (tb && (tb.status === 'pending' || tb.status === 'open')) return err(prev, 'Resolva o desempate antes de sortear');
      if (game.pending != null) return err(prev, 'Revele o número pendente antes de sortear outro');
      const set = new Set(game.drawn); const left = []; for (let i = 1; i <= 75; i++) if (!set.has(i)) left.push(i);
      if (!left.length) return err(prev, 'Todos sorteados');
      let n;
      if (a.number != null) { n = Number(a.number); if (!Number.isInteger(n) || n < 1 || n > 75 || set.has(n)) return err(prev, 'Número inválido ou já sorteado'); }
      else n = left[Math.floor(rng() * left.length)];
      game.pending = n; return done();
    }
    case 'reveal': {
      const d = needHost(); if (d) return d;
      const n = game.pending; if (n == null) return err(prev, 'Não há número pendente para revelar');
      const set = new Set(game.drawn);
      if (!Number.isInteger(n) || n < 1 || n > 75 || set.has(n)) { game.pending = null; done(); return err(game, 'Número pendente inválido'); }
      const tb = game.tiebreak; const prevDrawn = game.drawn.slice();
      game.pending = null; game.drawn.push(n); game.last = n;
      if (!tb || tb.status !== 'resolved') {
        if (game.mode === 'inverted') {
          const det = detectTieWinners(game.cards, prevDrawn, game.drawn, game.mode);
          if (det.simultaneous && det.winners.length >= 2) game.tiebreak = mkTie(game, det.winners, n);
        } else { applyAutoCompletions(game, prevDrawn); refreshPendingTie(game); }
      }
      events.push({ type: 'draw', number: n });
      pelosiEvent(game, events);
      return done();
    }
    case 'reset': { const d = needHost(); if (d) return d; game.drawn = []; game.last = null; game.pending = null; game.tiebreak = null; clearCardProgress(game); game.pelosiKey = null; return done(); }
    case 'newGame': { // zera tudo, inclusive cartelas (mantém quem conduz)
      const d = needHost(); if (d) return d;
      const g = createGame(); g.hostId = game.hostId; g.hostName = game.hostName; g.seq = game.seq; Object.assign(game, g); return done();
    }
    case 'mode': {
      const d = needHost(); if (d) return d;
      game.mode = normalizeMode(a.mode); game.tiebreak = null;
      for (const c of game.cards) c.completedOn = null;
      return done();
    }
    case 'mark': {
      const card = findCard(game, a.cardId); if (!card) return err(prev, 'Cartela não encontrada');
      if (card.playerId != null && card.playerId !== actor.id && !host) return err(prev, 'Essa cartela é de outra pessoa');
      if (cardAutoMark(card, game.mode)) return err(prev, 'A marcação é automática nesta cartela');
      if (tbLocksCard(game, card)) return err(prev, 'O desempate já está em andamento');
      const n = Number(a.number);
      if (!Number.isInteger(n) || n < 1 || n > 75) return err(prev, 'Número inválido');
      if (!(card.numbers || []).includes(n)) return err(prev, 'Esse número não está na cartela');
      if (!(game.drawn || []).includes(n)) return err(prev, 'Esse número ainda não saiu');
      card.marks = sanitizeMarks(card, game.drawn);
      const already = card.marks.includes(n); const want = a.marked == null ? !already : !!a.marked;
      const wasBingo = analyzeCard(card, game.drawn, game.mode, { autoMark: false }).isBingo;
      if (want && !already) card.marks.push(n);
      if (!want && already) card.marks = card.marks.filter((x) => x !== n);
      const nowBingo = analyzeCard(card, game.drawn, game.mode, { autoMark: false }).isBingo;
      if (nowBingo) { if (!wasBingo && game.last != null && (card.completedOn == null || card.completedOn === 0)) card.completedOn = game.last; }
      else card.completedOn = null;
      refreshPendingTie(game); pelosiEvent(game, events);
      return done();
    }
    case 'automark': {
      if (game.mode === 'inverted') return err(prev, 'No modo Azarão a marcação é sempre automática');
      const card = findCard(game, a.cardId); if (!card) return err(prev, 'Cartela não encontrada');
      if (card.playerId != null && card.playerId !== actor.id && !host) return err(prev, 'Essa cartela é de outra pessoa');
      if (tbLocksCard(game, card)) return err(prev, 'O desempate já está em andamento');
      const next = !!a.autoMark; if (next === !!card.autoMark) return { ok: true, game: prev, events: [] };
      if (next) {
        const wasBingo = analyzeCard(card, game.drawn, game.mode, { autoMark: false }).isBingo;
        card.autoMark = true; const ds = new Set(game.drawn || []);
        card.marks = (card.numbers || []).filter((n) => n != null && ds.has(n));
        const nowBingo = analyzeCard(card, game.drawn, game.mode, { autoMark: true }).isBingo;
        if (nowBingo) { if (!wasBingo && game.last != null && (card.completedOn == null || card.completedOn === 0)) card.completedOn = game.last; }
        else card.completedOn = null;
      } else card.autoMark = false;
      refreshPendingTie(game); pelosiEvent(game, events);
      return done();
    }
    case 'antiZika': {
      const d = needHost(); if (d) return d;
      const card = findCard(game, a.cardId); if (!card) return err(prev, 'Cartela não encontrada');
      card.antiZika = typeof a.antiZika === 'boolean' ? a.antiZika : !card.antiZika;
      return done();
    }
    case 'tieRelease': {
      const d = needHost(); if (d) return d;
      const tb = game.tiebreak; if (!tb || tb.status !== 'pending') return err(prev, 'Não há desempate para liberar');
      tb.status = 'open'; tb.releasedAt = now; return done();
    }
    case 'tieRoll': { // o dono da cartela empatada sorteia a própria pedra (o condutor pode sortear por ele)
      const tb = game.tiebreak;
      if (!tb || tb.status !== 'open') return err(prev, 'O desempate ainda não foi liberado');
      const entry = (tb.entries || []).find((e) => e.cardId === String(a.cardId || ''));
      if (!entry) return err(prev, 'Esta cartela não está no desempate');
      const card = findCard(game, entry.cardId);
      if (card && card.playerId != null && card.playerId !== actor.id && !host) return err(prev, 'Só o dono da cartela sorteia a pedra');
      if (entry.stone != null) return err(prev, 'Esta cartela já sorteou a pedra');
      const used = new Set((tb.entries || []).map((e) => e.stone).filter((s) => s != null));
      const pool = []; for (let i = 1; i <= 75; i++) if (!used.has(i)) pool.push(i);
      if (!pool.length) return err(prev, 'Sem pedras disponíveis');
      entry.stone = pool[Math.floor(rng() * pool.length)]; entry.drawnAt = now;
      if (!(tb.entries || []).some((e) => e.stone == null)) {
        let best = tb.entries[0]; for (const e of tb.entries) if (e.stone > best.stone) best = e;
        const ties = tb.entries.filter((e) => e.stone === best.stone);
        tb.winnerId = ties.length === 1 ? best.cardId : null; tb.winnerName = ties.length === 1 ? best.name : null;
        tb.status = 'resolved'; tb.completedAt = now;
      }
      pelosiEvent(game, events);
      return done();
    }
    case 'prizeAdd': {
      const d = needHost(); if (d) return d;
      if (game.prizes.length >= PRIZE_LIMITS.maxPrizes) return err(prev, 'Máximo de ' + PRIZE_LIMITS.maxPrizes + ' prêmios');
      let image = null; try { image = sanitizePrizeImage(a.image); } catch (e) { return err(prev, e.message); }
      const n = game.prizes.length + 1;
      game.prizes.push({ id: randomId(8, rng), title: String(a.title || (n + 'º prêmio')).trim().slice(0, PRIZE_LIMITS.maxTitle) || (n + 'º prêmio'), description: String(a.description || '').trim().slice(0, PRIZE_LIMITS.maxDescription), image, claimed: false, winner: '' });
      return done();
    }
    case 'prizeUpdate': {
      const d = needHost(); if (d) return d;
      const p = game.prizes.find((x) => x.id === a.id); if (!p) return err(prev, 'Prêmio não encontrado');
      try {
        if (a.title != null) p.title = String(a.title).trim().slice(0, PRIZE_LIMITS.maxTitle) || 'Prêmio';
        if (a.description != null) p.description = String(a.description).trim().slice(0, PRIZE_LIMITS.maxDescription);
        if (a.winner != null) p.winner = String(a.winner).trim().slice(0, PRIZE_LIMITS.maxWinner);
        if (a.claimed != null) p.claimed = !!a.claimed;
        if (a.image !== undefined) p.image = sanitizePrizeImage(a.image);
      } catch (e) { return err(prev, e.message); }
      return done();
    }
    case 'prizeRemove': { const d = needHost(); if (d) return d; game.prizes = game.prizes.filter((p) => p.id !== a.id); return done(); }
    case 'musicSet': {
      const d = needHost(); if (d) return d;
      const p = parseSpotifyInput(a.url || ''); if (!p.ok) return err(prev, p.error);
      game.music = { type: p.type, id: p.id, embedUrl: p.embedUrl, playing: false }; return done();
    }
    case 'musicClear': { const d = needHost(); if (d) return d; game.music = null; return done(); }
    case 'sfx': { const d = needHost(); if (d) return d; if (!isSfxId(a.id)) return err(prev, 'Som inválido'); events.push({ type: 'sfx', id: a.id }); return { ok: true, game, events }; }
    case 'react': {
      const hit = lookupReaction(a); if (!hit) return err(prev, 'Reação inválida');
      events.push({ type: 'reaction', id: hit.id, emoji: hit.emoji, text: hit.text || '', name: String(actor.name || 'Alguém').slice(0, 40) });
      return { ok: true, game, events };
    }
    default: return err(prev, 'Ação desconhecida');
  }
}

// Visão pública: o número sorteado mas ainda não revelado só aparece pra quem conduz.
export function viewFor(game, isHost) {
  const g = clone(game);
  for (const c of g.cards) c.marks = sanitizeMarks(c, g.drawn);
  if (!isHost) g.pending = null;
  return g;
}
