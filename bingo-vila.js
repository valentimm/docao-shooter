// ============================================================
//  Bingo do Docão na Vila (presencial) — interface dentro do Quartel.
//  Regras e estado: shared/bingo.js (portado do repo valentimm/bingo-docao).
//  - Botão BINGO no HUD da Vila abre a mesa de bingo: Telão (o painel de TV do repo), Minha cartela e Condução.
//  - Cada jogador tem a própria cartela (uma por pessoa); marcação manual (toque) ou automática (3 toques no centro).
//  - Quem conduz: modo, cartelas, sortear → revelar, desempate, prêmios, sons, música, Anti Zika, reiniciar.
//  Estado LOCAL (guardado no navegador): a Vila desta branch entra sozinha (sem servidor), então ainda não há
//  sincronização entre jogadores. O transporte fica atrás de setTransport(): quando a Vila voltar a ser online,
//  o servidor aplica as mesmas ações (applyAction) e manda o estado; a interface não muda.
//  O palco de bingo com cadeiras ainda não foi construído (planta da Vila não aprovada): nada aqui depende dele.
// ============================================================
import * as B from './shared/bingo.js';

const STORE_KEY = 'docao.bingo.vila';
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const COL_COLORS = { B: '#E31C23', I: '#F07A2A', N: '#F5A623', G: '#3E9B4F', O: '#3498DB' };

let H = null;
const S = { open: false, tab: 'telao', game: null, viewCardId: '', react: [], toast: '', toastT: 0, built: false, eggTaps: [], sfxMuted: false, lastDrawnLen: 0, spinUntil: 0 };
try { S.game = JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); } catch (e) { S.game = null; }
if (!S.game || !Array.isArray(S.game.cards)) S.game = B.createGame();

// ---------- transporte ----------
// Local: aplica a ação aqui mesmo. Online (futuro): manda { t: 'bingo', action } pelo WebSocket da Vila e espera o estado do servidor.
let transport = null;
export function setBingoTransport(fn) { transport = fn; }
const me = () => ({ id: H ? H.myId() : 1, name: H ? H.myName() : 'Você' });
const isHost = () => S.game.hostId == null || S.game.hostId === me().id || !transport; // local: quem está jogando conduz
function dispatch(action) {
  if (transport) { transport(action); return { ok: true }; }
  const actor = { ...me(), host: isHost() };
  const r = B.applyAction(S.game, action, actor);
  if (!r.ok) { toast(r.error); return r; }
  S.game = r.game;
  try { localStorage.setItem(STORE_KEY, JSON.stringify(S.game)); } catch (e) { /* sem storage */ }
  for (const ev of r.events) handleEvent(ev);
  render();
  return r;
}
// estado vindo do servidor (quando houver sincronização)
export function bingoNetState(game, events = []) { S.game = game; for (const ev of events) handleEvent(ev); if (S.open) render(); }

function handleEvent(ev) {
  if (ev.type === 'draw') { S.spinUntil = performance.now() + 900; if (ev.number === 33) showJesus(); }
  else if (ev.type === 'sfx') playSfx(ev.id);
  else if (ev.type === 'reaction') spawnReaction(ev);
  else if (ev.type === 'pelosi') showPelosi(ev.name);
}

function playSfx(id) {
  if (S.sfxMuted) return;
  try { const a = new Audio('./assets/bingo/sfx/' + id + '.mp3'); a.volume = 0.8; a.play().catch(() => {}); } catch (e) { /* */ }
}

// ---------- montagem ----------
function el(tag, attrs = {}, html = '') { const n = document.createElement(tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (html) n.innerHTML = html; return n; }
export function initBingoVila(hooks) {
  H = hooks;
  if (S.built) return; S.built = true;
  const hud = $('quartelHud'); if (!hud) return;
  const btn = el('button', { type: 'button', id: 'qBingoBtn', class: 'q-btn q-second q-bingo-btn', title: 'Bingo do Docão (teste local)' }, 'BINGO');
  hud.appendChild(btn);
  btn.addEventListener('click', () => openBingo());
  const root = el('div', { id: 'bingoVila', class: 'bv hidden', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Bingo do Docão' });
  root.innerHTML = '<div class="bv-box q-card">' +
    '<header class="bv-head"><h2>Bingo do <span>Docão</span></h2><span class="bv-local" title="A Vila desta versão entra sozinha; o bingo ainda não sincroniza entre jogadores">local · sem sincronizar</span>' +
    '<nav class="bv-tabs" role="tablist"><button type="button" data-bv-tab="telao">Telão</button><button type="button" data-bv-tab="cartela">Minha cartela</button><button type="button" data-bv-tab="conducao">Condução</button></nav>' +
    '<button type="button" class="q-x" data-bv="close" aria-label="Fechar">✕</button></header>' +
    '<div class="bv-body" id="bvBody"></div><div class="bv-toast" id="bvToast" hidden></div></div>' +
    '<div class="bv-react-layer" id="bvReactLayer"></div><div class="bv-fx" id="bvFx"></div>';
  document.body.appendChild(root);
  root.addEventListener('click', onClick);
  root.addEventListener('change', onChange);
  root.addEventListener('input', (e) => { if (e.target && e.target.dataset && e.target.dataset.bvLive) livePrize(e.target); });
  window.__bingoVila = { S, dispatch, open: openBingo, close: closeBingo, B };
}
export const bingoOpen = () => S.open;
export function bingoVilaStart() { /* nada por enquanto */ }
export function bingoVilaStop() { if (S.open) closeBingo(false); }

export function openBingo(tab) {
  if (!H) return;
  S.open = true; if (tab) S.tab = tab;
  H.freeMouse();
  // quem abre primeiro assume a condução (local); cada pessoa pega a própria cartela
  if (S.game.hostId == null) { const r = B.applyAction(S.game, { t: 'host' }, { ...me(), host: true }); if (r.ok) S.game = r.game; }
  const r2 = B.applyAction(S.game, { t: 'join' }, me()); if (r2.ok) S.game = r2.game;
  try { localStorage.setItem(STORE_KEY, JSON.stringify(S.game)); } catch (e) { /* */ }
  $('bingoVila').classList.remove('hidden');
  document.body.classList.add('bingo-vila-open');
  render();
}
export function closeBingo(relock = true) {
  if (!S.open) return; S.open = false;
  const root = $('bingoVila'); if (root) root.classList.add('hidden');
  document.body.classList.remove('bingo-vila-open');
  if (relock && H) H.relock();
}
// teclado enquanto o bingo está aberto: true = engolida
export function bingoKey(e) {
  if (!S.open) return false;
  const tag = e.target && e.target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') { if (e.code === 'Escape') e.target.blur(); return false; }
  if (e.code === 'Escape') { closeBingo(); return true; }
  return e.code !== 'Tab';
}

function toast(msg) {
  const t = $('bvToast'); if (!t) return; t.textContent = msg || ''; t.hidden = !msg;
  clearTimeout(S.toastT); S.toastT = setTimeout(() => { t.hidden = true; }, 2600);
}

// ---------- helpers de visão ----------
const myCard = () => S.game.cards.find((c) => c.playerId === me().id) || null;
function viewCard() {
  if (isHost() && S.viewCardId) { const c = S.game.cards.find((x) => x.id === S.viewCardId); if (c) return c; }
  return myCard();
}
function analyzed(card) { return B.analyzeAll(S.game.cards, S.game.drawn, S.game.mode).find((x) => x.card.id === card.id); }
function markedSet(card) {
  const set = new Set();
  if (S.game.mode === 'inverted') { const ds = new Set(S.game.drawn); card.numbers.forEach((n, i) => { if (i === 12 || (n != null && ds.has(n))) set.add(i); }); return set; }
  const auto = B.cardAutoMark(card, S.game.mode); const ds = new Set(S.game.drawn); const pm = new Set(card.marks || []);
  card.numbers.forEach((n, i) => { if (i === 12 || (n != null && ds.has(n) && (auto || pm.has(n)))) set.add(i); });
  return set;
}

function cardHtml(card, opts = {}) {
  const x = analyzed(card); const a = x ? x.a : { winCells: [] };
  const marked = markedSet(card); const win = new Set(a.winCells || []);
  const ds = new Set(S.game.drawn); const manual = S.game.mode !== 'inverted' && !card.autoMark;
  let cells = '';
  for (let i = 0; i < 25; i++) {
    const n = card.numbers[i];
    if (i === 12) { cells += '<button type="button" class="bv-cell free" data-bv="egg" title="3 toques: marcação automática">🐷</button>'; continue; }
    const drawn = ds.has(n); const on = marked.has(i);
    const cls = ['bv-cell', on ? 'on' : '', drawn && !on ? 'drawn' : '', win.has(i) ? 'win' : '', manual && drawn && opts.interactive ? 'tap' : ''].filter(Boolean).join(' ');
    cells += '<button type="button" class="' + cls + '" data-bv="cell" data-n="' + n + '"' + (opts.interactive ? '' : ' disabled') + '>' + n + '</button>';
  }
  const heads = B.LETTERS.map((L) => '<span style="background:' + COL_COLORS[L] + '">' + L + '</span>').join('');
  return '<div class="bv-card' + (a.isBingo ? ' winner' : '') + (a.pelaBoa ? ' pela' : '') + '">' +
    (card.antiZika ? '<img class="bv-seal" src="./assets/bingo/selo-anti-zika.png" alt="Selo Anti Zika">' : '') +
    '<div class="bv-heads">' + heads + '</div><div class="bv-grid">' + cells + '</div></div>';
}

function boardHtml() {
  const ds = new Set(S.game.drawn); let h = '<div class="bv-board">';
  for (const L of B.LETTERS) h += '<span class="bv-bh" style="background:' + COL_COLORS[L] + '">' + L + '</span>';
  for (let r = 0; r < 15; r++) for (const L of B.LETTERS) { const n = B.RANGES[L][0] + r; h += '<span class="bv-bn' + (ds.has(n) ? ' on' : '') + (S.game.last === n ? ' last' : '') + '">' + n + '</span>'; }
  return h + '</div>';
}

function lastHtml(big) {
  const n = S.game.last;
  const spin = performance.now() < S.spinUntil;
  return '<div class="bv-last' + (big ? ' big' : '') + (spin ? ' spin' : '') + '"><small>' + (n == null ? 'Aguardando o sorteio' : 'Último número') + '</small>' +
    '<b><i>' + (n == null ? '—' : B.letterOf(n)) + '</i>' + (n == null ? '' : n) + '</b><em>' + S.game.drawn.length + ' / 75 · ' + esc(B.modeTagLabel(S.game.mode)) + '</em></div>';
}

function tieHtml(role, cardId) {
  const tb = S.game.tiebreak; if (!tb || !tb.status) return '';
  const mine = (tb.entries || []).find((e) => e.cardId === cardId);
  let title = tb.status === 'pending' ? 'Empate!' : tb.status === 'open' ? 'Sorteiem suas pedras' : (tb.winnerName ? 'Venceu: ' + tb.winnerName : 'Pedras iguais: sorteiem de novo');
  let h = '<section class="bv-tie"><p class="bv-kicker">Desempate · pedra maior</p><h3>' + esc(title) + '</h3><div class="bv-tie-grid">';
  for (const e of tb.entries || []) {
    const card = S.game.cards.find((c) => c.id === e.cardId);
    h += '<div class="bv-tie-p' + (tb.status === 'resolved' && tb.winnerId === e.cardId ? ' win' : '') + '"><span>' + esc(e.name) + '</span><b>' + (e.stone == null ? '?' : e.stone) + '</b>' +
      (isHost() && tb.status === 'open' && e.stone == null && role === 'conducao' ? '<button type="button" class="q-btn" data-bv="roll" data-card="' + e.cardId + '">Sortear por ' + esc(card ? card.name : 'ele') + '</button>' : '') + '</div>';
  }
  h += '</div><div class="bv-tie-actions">';
  if (isHost() && tb.status === 'pending' && role === 'conducao') h += '<button type="button" class="q-btn q-primary" data-bv="tieRelease">Liberar desempate</button>';
  if (tb.status === 'pending' && role !== 'conducao') h += '<p>Aguardando quem conduz liberar o desempate.</p>';
  if (mine && tb.status === 'open' && mine.stone == null && role !== 'conducao') h += '<button type="button" class="q-btn q-primary" data-bv="roll" data-card="' + mine.cardId + '">Sortear minha pedra</button>';
  return h + '</div></section>';
}

function prizesHtml(host) {
  const P = S.game.prizes || []; if (!P.length && !host) return '';
  return '<section class="bv-prizes"><h4>Prêmios</h4>' + (P.length ? '<ul>' + P.map((p, i) => '<li class="' + (p.claimed ? 'claimed' : '') + '">' +
    (p.image ? '<img src="' + p.image + '" alt="">' : '<span class="bv-prize-n">' + (i + 1) + 'º</span>') +
    '<div><b>' + esc(p.title) + '</b>' + (p.description ? '<small>' + esc(p.description) + '</small>' : '') + (p.winner ? '<small>🏆 ' + esc(p.winner) + '</small>' : '') + '</div></li>').join('') + '</ul>' : '<p class="bv-muted">Nenhum prêmio ainda.</p>') + '</section>';
}

function musicHtml() {
  const m = S.game.music; if (!m) return '';
  return '<details class="bv-music"><summary>🎵 Música</summary><iframe src="' + esc(m.embedUrl) + '" width="100%" height="152" frameborder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe></details>';
}
function reactBarHtml() {
  return '<div class="bv-react-bar" aria-label="Reações">' + B.REACTION_CATALOG.map((r) => '<button type="button" data-bv="react" data-id="' + r.id + '" title="' + esc(r.text || '') + '">' + r.emoji + '</button>').join('') + '</div>';
}

// ---------- telas ----------
function renderTelao() {
  const winners = B.analyzeAll(S.game.cards, S.game.drawn, S.game.mode).filter((x) => x.a.isBingo);
  return '<div class="bv-telao"><div class="bv-telao-left">' + lastHtml(true) +
    (winners.length && !(S.game.tiebreak && S.game.tiebreak.status !== 'resolved') ? '<p class="bv-win-line">🎉 ' + winners.map((w) => esc(w.card.name)).join(', ') + (S.game.mode === 'inverted' ? ' venceu!' : ' fez BINGO!') + '</p>' : '') +
    tieHtml('telao', null) + prizesHtml(false) + musicHtml() + '</div><div class="bv-telao-right">' + boardHtml() + '</div></div>' + reactBarHtml();
}

function renderCartela() {
  const card = viewCard();
  if (!card) return '<p class="bv-muted">Você ainda não tem cartela.</p>';
  const x = analyzed(card); const a = x.a; const st = B.statusLabel(a, B.drawnMarks(card, S.game.drawn), S.game.mode);
  const manual = S.game.mode !== 'inverted' && !card.autoMark;
  const others = isHost() ? S.game.cards : [];
  return '<div class="bv-cartela"><div class="bv-cartela-side">' + lastHtml(false) +
    '<div class="bv-status ' + st.cls + '">' + esc(st.text) + '</div>' +
    '<p class="bv-owner">Cartela de <b>' + esc(card.name) + '</b>' + (card.playerId === me().id ? ' <i>(você)</i>' : '') + '</p>' +
    '<p class="bv-muted">' + (S.game.mode === 'inverted' ? 'Azarão: marcação automática. Vence quem ficar por último sem nenhum número sorteado.' : manual ? 'Marcação manual: toque nos números que já saíram. 3 toques no centro ligam a automática.' : 'Marcação automática. 3 toques no centro voltam pra manual.') + '</p>' +
    (a.missedDrawn ? '<p class="bv-missed">Você deixou passar ' + a.missedDrawn + ' número' + (a.missedDrawn > 1 ? 's' : '') + ' que já saiu.</p>' : '') +
    (others.length > 1 ? '<label class="bv-viewas">Ver cartela de <select data-bv-change="viewCard">' + others.map((c) => '<option value="' + c.id + '"' + (c.id === card.id ? ' selected' : '') + '>' + esc(c.name) + '</option>').join('') + '</select></label>' : '') +
    prizesHtml(false) + musicHtml() + '</div>' +
    '<div class="bv-cartela-main"><h3 class="bv-name">' + esc(card.name) + '</h3>' + cardHtml(card, { interactive: true }) + tieHtml('cartela', card.id) + '</div></div>' + reactBarHtml();
}

function renderConducao() {
  if (!isHost()) return '<p class="bv-muted">Só ' + esc(S.game.hostName || 'quem conduz') + ' controla o bingo.</p>';
  const g = S.game; const kinds = B.parseLineKinds(g.mode) || [];
  const tb = g.tiebreak; const blocked = (tb && (tb.status === 'pending' || tb.status === 'open')) || g.pending != null;
  const list = B.sortAnalyzed(B.analyzeAll(g.cards, g.drawn, g.mode), g);
  const nBingo = list.filter((x) => x.a.isBingo).length, nPela = list.filter((x) => x.a.pelaBoa).length;
  return '<div class="bv-cond">' +
    '<section class="bv-panel bv-draw"><h4>Sorteio</h4>' +
      '<div class="bv-draw-now">' + (g.pending != null ? '<span class="bv-pending"><small>Só você está vendo</small><b>' + B.letterOf(g.pending) + '-' + g.pending + '</b></span>' : lastHtml(false)) + '</div>' +
      '<div class="bv-row">' + (g.pending != null ? '<button type="button" class="q-btn q-primary" data-bv="reveal">Revelar pra todos</button>' : '<button type="button" class="q-btn q-primary" data-bv="draw"' + (blocked ? ' disabled' : '') + '>Sortear</button>') +
      '<label class="bv-force">ou nº <input type="number" min="1" max="75" data-bv-input="force" id="bvForce"></label><button type="button" class="q-btn" data-bv="drawForce"' + (blocked ? ' disabled' : '') + '>Sortear esse</button></div>' +
      '<div class="bv-hist">' + g.drawn.slice(-12).reverse().map((n) => '<span>' + B.letterOf(n) + n + '</span>').join('') + '</div>' +
      tieHtml('conducao', null) +
    '</section>' +
    '<section class="bv-panel"><h4>Modo</h4><div class="bv-row bv-modes">' +
      [['full', 'Cartela cheia'], ['line', 'Linha'], ['inverted', 'Azarão']].map(([m, l]) => '<button type="button" class="q-btn' + ((m === 'line' ? kinds.length > 0 : g.mode === m) ? ' on' : '') + '" data-bv="mode" data-mode="' + m + '">' + l + '</button>').join('') + '</div>' +
      (kinds.length ? '<div class="bv-row bv-kinds">' + [['row', 'Horizontal'], ['col', 'Vertical'], ['diag', 'Diagonal']].map(([k, l]) => '<label><input type="checkbox" data-bv-change="kind" data-kind="' + k + '"' + (kinds.includes(k) ? ' checked' : '') + '> ' + l + '</label>').join('') + '</div>' : '') +
      '<p class="bv-muted">Agora: ' + esc(B.modeLabel(g.mode)) + '</p>' +
      '<div class="bv-row"><button type="button" class="q-btn" data-bv="reset">Reiniciar rodada</button><button type="button" class="q-btn" data-bv="newGame">Novo bingo (apaga cartelas)</button></div>' +
    '</section>' +
    '<section class="bv-panel bv-cards"><h4>Cartelas <small>' + g.cards.length + ' · ' + nPela + ' pela boa · ' + nBingo + ' bingo</small></h4>' +
      '<div class="bv-row"><textarea id="bvNames" rows="2" placeholder="Nomes, um por linha (gente fora da Vila ou teste)"></textarea><button type="button" class="q-btn" data-bv="addCards">Gerar cartelas</button></div>' +
      '<ul class="bv-card-list">' + list.map(({ card, a }) => { const st = B.statusLabel(a, B.drawnMarks(card, g.drawn), g.mode); return '<li><span class="bv-cn">' + esc(card.name) + (card.playerId != null ? '' : ' <i>(extra)</i>') + '</span><span class="bv-cs ' + st.cls + '">' + esc(st.text) + '</span>' +
        '<span class="bv-cm">' + (g.mode === 'inverted' ? 'auto' : card.autoMark ? 'automática' : 'manual') + '</span>' +
        '<label class="bv-az' + (card.antiZika ? ' on' : '') + '"><input type="checkbox" data-bv-change="antiZika" data-card="' + card.id + '"' + (card.antiZika ? ' checked' : '') + '> Anti Zika</label>' +
        '<button type="button" class="q-btn" data-bv="seeCard" data-card="' + card.id + '">Ver</button>' +
        (card.playerId == null ? '<button type="button" class="q-btn" data-bv="removeCard" data-card="' + card.id + '" aria-label="Remover">✕</button>' : '') + '</li>'; }).join('') + '</ul>' +
    '</section>' +
    '<section class="bv-panel"><h4>Sons <button type="button" class="q-btn" data-bv="mute">' + (S.sfxMuted ? 'Sons 🔇' : 'Sons 🔊') + '</button></h4><div class="bv-sfx">' +
      B.SFX_CATALOG.map((s) => '<button type="button" class="q-btn" data-bv="sfx" data-id="' + s.id + '">' + s.emoji + ' ' + esc(s.name) + '</button>').join('') + '</div></section>' +
    '<section class="bv-panel"><h4>Prêmios</h4>' + (g.prizes.length ? '<ul class="bv-prize-edit">' + g.prizes.map((p) => '<li>' +
      (p.image ? '<img src="' + p.image + '" alt="">' : '') +
      '<input type="text" value="' + esc(p.title) + '" data-bv-live="title" data-id="' + p.id + '" aria-label="Título">' +
      '<input type="text" value="' + esc(p.winner) + '" placeholder="ganhador" data-bv-live="winner" data-id="' + p.id + '" aria-label="Ganhador">' +
      '<label><input type="checkbox" data-bv-change="prizeClaimed" data-id="' + p.id + '"' + (p.claimed ? ' checked' : '') + '> entregue</label>' +
      '<label class="q-btn bv-file">foto<input type="file" accept="image/png,image/jpeg,image/webp" data-bv-change="prizeImage" data-id="' + p.id + '" hidden></label>' +
      '<button type="button" class="q-btn" data-bv="prizeRemove" data-id="' + p.id + '">✕</button></li>').join('') + '</ul>' : '') +
      '<button type="button" class="q-btn" data-bv="prizeAdd">Adicionar prêmio</button></section>' +
    '<section class="bv-panel"><h4>Música (Spotify)</h4><div class="bv-row"><input type="text" id="bvMusic" placeholder="https://open.spotify.com/playlist/…" value="' + esc(g.music ? g.music.embedUrl : '') + '"><button type="button" class="q-btn" data-bv="musicSet">Colocar</button>' +
      (g.music ? '<button type="button" class="q-btn" data-bv="musicClear">Tirar</button>' : '') + '</div><p class="bv-muted">Aparece no Telão e na cartela. Play e pause ficam no próprio player (cada um toca no seu aparelho).</p></section>' +
    '</div>';
}

function render() {
  if (!S.open) return;
  const root = $('bingoVila'); if (!root) return;
  root.querySelectorAll('[data-bv-tab]').forEach((b) => { b.classList.toggle('on', b.dataset.bvTab === S.tab); b.hidden = b.dataset.bvTab === 'conducao' && !isHost(); });
  const body = $('bvBody');
  const active = document.activeElement; const keep = active && body.contains(active) && active.id ? { id: active.id, s: active.selectionStart } : null;
  // não redesenha enquanto alguém digita num campo de prêmio/nome
  body.innerHTML = S.tab === 'cartela' ? renderCartela() : S.tab === 'conducao' ? renderConducao() : renderTelao();
  if (keep) { const n = $(keep.id); if (n) { n.focus(); try { n.setSelectionRange(keep.s, keep.s); } catch (e) { /* */ } } }
  if (performance.now() < S.spinUntil) setTimeout(() => { if (S.open) root.querySelectorAll('.bv-last.spin').forEach((n) => n.classList.remove('spin')); }, Math.max(0, S.spinUntil - performance.now()));
}

// ---------- eventos ----------
function onClick(ev) {
  const tb = ev.target.closest('[data-bv-tab]'); if (tb) { S.tab = tb.dataset.bvTab; render(); return; }
  const b = ev.target.closest('[data-bv]'); if (!b) return;
  const k = b.dataset.bv;
  if (k === 'close') return closeBingo();
  if (k === 'draw') return dispatch({ t: 'draw' });
  if (k === 'drawForce') { const v = $('bvForce'); const n = v && v.value !== '' ? Number(v.value) : null; if (n == null) return toast('Digite um número de 1 a 75'); return dispatch({ t: 'draw', number: n }); }
  if (k === 'reveal') return dispatch({ t: 'reveal' });
  if (k === 'mode') return dispatch({ t: 'mode', mode: b.dataset.mode });
  if (k === 'reset') return dispatch({ t: 'reset' });
  if (k === 'newGame') { S.viewCardId = ''; const r = dispatch({ t: 'newGame' }); if (r.ok) dispatch({ t: 'join' }); return; }
  if (k === 'addCards') { const ta = $('bvNames'); const r = dispatch({ t: 'addCards', namesText: ta ? ta.value : '' }); return r; }
  if (k === 'removeCard') return dispatch({ t: 'removeCard', cardId: b.dataset.card });
  if (k === 'seeCard') { S.viewCardId = b.dataset.card; S.tab = 'cartela'; render(); return; }
  if (k === 'tieRelease') return dispatch({ t: 'tieRelease' });
  if (k === 'roll') return dispatch({ t: 'tieRoll', cardId: b.dataset.card });
  if (k === 'sfx') return dispatch({ t: 'sfx', id: b.dataset.id });
  if (k === 'mute') { S.sfxMuted = !S.sfxMuted; render(); return; }
  if (k === 'react') return dispatch({ t: 'react', id: b.dataset.id });
  if (k === 'prizeAdd') return dispatch({ t: 'prizeAdd' });
  if (k === 'prizeRemove') return dispatch({ t: 'prizeRemove', id: b.dataset.id });
  if (k === 'musicSet') { const i = $('bvMusic'); return dispatch({ t: 'musicSet', url: i ? i.value : '' }); }
  if (k === 'musicClear') return dispatch({ t: 'musicClear' });
  if (k === 'cell') {
    const card = viewCard(); if (!card) return;
    const n = Number(b.dataset.n);
    if (S.game.mode === 'inverted' || card.autoMark) return;
    if (!S.game.drawn.includes(n)) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; }
    return dispatch({ t: 'mark', cardId: card.id, number: n });
  }
  if (k === 'egg') {
    const now = performance.now(); S.eggTaps = S.eggTaps.filter((t) => now - t < 1500); S.eggTaps.push(now);
    if (S.eggTaps.length >= 3) { S.eggTaps = []; const card = viewCard(); if (!card) return; const next = !card.autoMark; const r = dispatch({ t: 'automark', cardId: card.id, autoMark: next }); if (r.ok && S.game.mode !== 'inverted') toast(next ? 'Marcação automática ativada' : 'Marcação manual ativada'); }
  }
}
function onChange(ev) {
  const t = ev.target; const k = t.dataset && t.dataset.bvChange; if (!k) return;
  if (k === 'viewCard') { S.viewCardId = t.value; render(); }
  else if (k === 'antiZika') dispatch({ t: 'antiZika', cardId: t.dataset.card, antiZika: t.checked });
  else if (k === 'prizeClaimed') dispatch({ t: 'prizeUpdate', id: t.dataset.id, claimed: t.checked });
  else if (k === 'kind') {
    const kinds = (B.parseLineKinds(S.game.mode) || []).slice(); const kk = t.dataset.kind;
    const next = t.checked ? [...new Set([...kinds, kk])] : kinds.filter((x) => x !== kk);
    if (!next.length) { t.checked = true; return toast('Escolha pelo menos um tipo de linha'); }
    dispatch({ t: 'mode', mode: next.join('+') });
  } else if (k === 'prizeImage') {
    const f = t.files && t.files[0]; if (!f) return;
    shrinkImage(f).then((url) => dispatch({ t: 'prizeUpdate', id: t.dataset.id, image: url })).catch((e) => toast(e.message || 'Não deu pra usar essa foto'));
  }
}
let liveT = 0;
function livePrize(t) {
  clearTimeout(liveT); const id = t.dataset.id, field = t.dataset.bvLive, value = t.value;
  liveT = setTimeout(() => { const r = B.applyAction(S.game, { t: 'prizeUpdate', [field]: value, id }, { ...me(), host: isHost() }); if (r.ok) { S.game = r.game; try { localStorage.setItem(STORE_KEY, JSON.stringify(S.game)); } catch (e) { /* */ } } }, 350);
}
// foto do prêmio: reduz pra caber no limite do repo (60 mil caracteres em base64)
function shrinkImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let size = 220;
      for (let tries = 0; tries < 6; tries++) {
        const s = Math.min(1, size / Math.max(img.width, img.height));
        const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(img.width * s)); cv.height = Math.max(1, Math.round(img.height * s));
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        const out = cv.toDataURL('image/jpeg', 0.72);
        if (out.length <= B.PRIZE_LIMITS.maxImageChars) return resolve(out);
        size = Math.round(size * 0.75);
      }
      reject(new Error('Imagem grande demais — use uma foto menor'));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Imagem inválida')); };
    img.src = url;
  });
}

// ---------- efeitos ----------
function spawnReaction(ev) {
  const layer = $('bvReactLayer'); if (!layer || !S.open) return;
  const n = el('div', { class: 'bv-react' }, '<span>' + ev.emoji + '</span>' + (ev.text ? '<small>' + esc(ev.text) + '</small>' : '') + '<em>' + esc(ev.name) + '</em>');
  n.style.left = (8 + Math.random() * 80) + '%';
  layer.appendChild(n); setTimeout(() => n.remove(), 3200);
}
function showPelosi(name) {
  const fx = $('bvFx'); if (!fx) return;
  fx.innerHTML = '<div class="bv-pelosi"><div><small>FINALMENTE</small><b>' + esc(String(name || 'Pelosi').toUpperCase()) + ',</b><span>PARABÉNS</span></div></div>';
  setTimeout(() => { fx.innerHTML = ''; }, 5000);
}
function showJesus() {
  const fx = $('bvFx'); if (!fx) return;
  fx.innerHTML = '<div class="bv-jesus"><img src="./assets/bingo/docao-jesus.jpg" alt=""></div>';
  setTimeout(() => { fx.innerHTML = ''; }, 4500);
}
