// ============================================================
//  Quartel (QG do Docão) v1 — o hub social no cliente.
//  main.js só chama: initQuartel(hooks) · quartelStart/Stop · quartelTick(dt) · quartelKey(e) · quartelNet(m) · quartelOn().
//  Aqui mora: o botão do menu, a entrada pelo diretório (/api/quartel/join, 3 por instância), o HUD (galera,
//  prompt [E], JOGAR, sair, minimapa), as zonas (Brechó, Arsenal, Mural, Cantina, Estande, Telão, X1, Embarque),
//  o embarque em grupo (Pronto / Partiu!), o telão do ranking e os porquinhos NPC que deixam a vila viva.
//  Não mexe em skins, arsenal, Survival nem História: só ABRE as telas que já existem.
//  O Docão é um porco (nunca javali); os bots são as Barriguinhas.
// ============================================================
import * as THREE from 'three';
import { HTTP_URL } from './config.js';
import { QUARTEL, zoneAt, zonePrompt, ZONE_ACTIONS, EMBARQUE_MODES, embarqueMode } from './shared/quartel.js';
import { QUARTEL_ZONES as MAP_ZONES, QUARTEL_BOUNDS, VILA_OUTLINE, VILA_TREINO_BOUNDS, VILA_PISTOLEIRO_BOUNDS } from './maps-quartel.js?v=vila-live-1';
import { makeDocao, updateCheers3D } from './docao.js';
import { SKINS } from './skins.js';
import { loadRank } from './account.js';
import { initBingoVila, bingoOpen, bingoKey, bingoVilaStop, openBingo } from './bingo-vila.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const FROM_KEY = 'docao.fromQuartel';
const COMBAT_KEYS = new Set(['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'KeyR', 'KeyV', 'KeyC', 'KeyZ', 'KeyI', 'KeyG', 'KeyX', 'KeyF', 'KeyN', 'KeyM', 'KeyH']);
let H = null; // ganchos do main.js
const Q = { on: false, label: '', code: '', avoid: [], members: [], launch: null, myReady: '', pick: 'dm', zone: null, panel: '', npcs: [], telao: null, telaoTex: null, mapT: 0, rankT: 0, entering: false, openedModal: '', zones: MAP_ZONES };
export const quartelOn = () => Q.on;
export const quartelPanelOpen = () => !!Q.panel || bingoOpen();

// ---------- montagem (uma vez) ----------
function el(tag, attrs = {}, html = '') { const n = document.createElement(tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (html) n.innerHTML = html; return n; }
function buildMenuCard() {
  const btn = $('quartelBtn');
  if (!btn || btn.dataset.quartelBound) return;
  btn.dataset.quartelBound = '1';
  btn.addEventListener('click', () => enterQuartel());
  placeCornerEntry(btn);
}
// Entrada do Quartel no canto inferior esquerdo (desktop): ancorada na borda esquerda da tela, alinhada com os painéis da esquerda.
function placeCornerEntry(btn) {
  const menu = $('menu'), board = menu && menu.querySelector('.ticket-board');
  if (!menu) return;
  let raf = 0;
  // Ancorada na borda esquerda da tela, com a mesma margem dos painéis da esquerda. Não depende do caixote/mala.
  const place = () => {
    raf = 0;
    if (innerWidth <= 720 || document.documentElement.classList.contains('is-touch')) { btn.classList.remove('qc-compact'); btn.style.removeProperty('--qc-left'); btn.style.removeProperty('--qc-bottom'); return; }
    btn.classList.remove('qc-compact');
    const rail = $('menuSideRail');
    let edge = 26;
    if (rail && rail.getClientRects().length) { const rl = rail.getBoundingClientRect().left; if (rl >= 8 && rl <= 48) edge = rl; }
    // o padding esquerdo do botão entra na conta, pra seta começar alinhada com os painéis
    const pad = parseFloat(getComputedStyle(btn).paddingLeft) || 0;
    btn.style.setProperty('--qc-left', Math.round(edge - pad) + 'px');
    btn.style.setProperty('--qc-bottom', '18px');
  };
  const schedule = () => { if (!raf) raf = requestAnimationFrame(place); };
  place();
  addEventListener('resize', schedule);
  if (window.ResizeObserver && board) new ResizeObserver(schedule).observe(board);
  if (window.MutationObserver) new MutationObserver(schedule).observe(menu, { attributes: true, attributeFilter: ['style', 'class', 'data-crate-state'] });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule);
  setTimeout(schedule, 400); setTimeout(schedule, 1500);
}
function buildHud() {
  if ($('quartelHud')) return;
  const hud = el('div', { id: 'quartelHud', class: 'quartel-hud hidden', 'aria-label': 'Quartel' });
  hud.innerHTML = [
    '<section class="q-party q-card" aria-label="Galera da instância"><header><b id="qLabel">QUARTEL</b><span id="qCount">1/3</span></header><ul id="qParty"></ul></section>',
    '<section class="q-map q-card" aria-label="Mapa do Quartel"><canvas id="qMap" width="176" height="176"></canvas><button type="button" id="qLeave" class="q-btn q-ghost">Sair do Quartel</button></section>',
    '<div id="qPrompt" class="q-prompt hidden"></div>',
    '<div id="qLaunch" class="q-launch hidden"></div>',
    '<div class="q-play"><button type="button" id="qPlay" class="q-btn q-primary">JOGAR</button><small><kbd>Q</kbd> embarque rápido · <kbd>B</kbd> dança · <kbd>T</kbd> chat</small></div>',
    '<div id="qPanel" class="q-panel q-card hidden" role="dialog" aria-modal="true"></div>',
  ].join('');
  document.body.appendChild(hud);
  $('qLeave').addEventListener('click', () => leaveQuartel());
  $('qPlay').addEventListener('click', () => openPanel('embarque'));
  $('qPanel').addEventListener('click', onPanelClick);
}
function buildOverButton() {
  const menuBtn = $('menuBtn'); if (!menuBtn || $('qBackBtn')) return;
  const b = el('button', { type: 'button', id: 'qBackBtn', class: 'hidden' }, 'Voltar pro Quartel');
  menuBtn.insertAdjacentElement('afterend', b);
  b.addEventListener('click', () => { try { sessionStorage.removeItem(FROM_KEY); } catch (e) { /* */ } H.leave(true); enterQuartel(); });
}
export function initQuartel(hooks) {
  H = hooks; buildMenuCard(); buildHud(); buildOverButton(); initBingoVila(hooks);
  window.__quartel = Q; // testes e depuração
  // tela de fim de partida: quem veio do Quartel ganha o botão de voltar
  const over = $('gameover');
  if (over && window.MutationObserver) new MutationObserver(() => { const b = $('qBackBtn'); if (b) b.classList.toggle('hidden', !fromQuartel() || over.classList.contains('hidden')); }).observe(over, { attributes: true, attributeFilter: ['class'] });
  // depois de fechar Brechó/Passe/Ranking: um clique no jogo recaptura o mouse
  document.addEventListener('mousedown', (ev) => { if (!Q.on || Q.panel || document.pointerLockElement) return; if (ev.target && ev.target.id === 'game' && !modalOpen()) H.relock(); }, true);
}
const fromQuartel = () => { try { return sessionStorage.getItem(FROM_KEY) === '1'; } catch (e) { return false; } };
const modalOpen = () => ['closetModal', 'passModal', 'rankModal'].some((id) => $(id) && !$(id).classList.contains('hidden'));

// ---------- entrar / sair ----------
function menuErr(msg) { const e = $('quartelMenuErr'); if (e) e.textContent = msg || ''; }
export async function enterQuartel(avoid = []) {
  if (Q.entering) return;
  Q.entering = true; menuErr('');
  const btn = $('quartelBtn'); if (btn) btn.classList.add('busy');
  try {
    Q.label = 'Quartel'; Q.code = ''; Q.avoid = avoid;
    if (H && H.startLocal) { H.startLocal(); return; }
  } catch (e) { menuErr((e && e.message) || 'Não deu pra entrar no Quartel agora.'); }
  finally { Q.entering = false; if (btn) btn.classList.remove('busy'); }
}
// a sala recusou (lotou entre o diretório e o WebSocket): tenta outra instância
export function quartelRetry(code, detail) {
  if (!/Sala cheia/i.test(detail || '') || Q.avoid.length > 4) return false;
  H.leave(true); enterQuartel([...Q.avoid, code]); return true;
}
export function leaveQuartel() { closePanel(false); H.leave(false); }

// ---------- liga / desliga (início e fim da "partida" do Quartel) ----------
export function quartelStart() {
  Q.on = true; Q.members = []; Q.launch = null; Q.myReady = ''; Q.zone = null; Q.mapT = 0; Q.rankT = 0;
  Q.zones = (H.currentMap() && H.currentMap().quartelZones) || MAP_ZONES;
  try { sessionStorage.removeItem(FROM_KEY); } catch (e) { /* */ }
  document.body.classList.add('quartel-on'); $('quartelHud').classList.remove('hidden');
  $('qLabel').textContent = (Q.label || 'Quartel').toUpperCase();
  buildTelao(); spawnNpcs(); paintParty();
  H.flash('Bem-vindo ao ' + (Q.label || 'Quartel') + ' · ande até uma barraca e aperte E');
}
export function quartelStop() {
  if (!Q.on) return; Q.on = false; closePanel(false); bingoVilaStop();
  document.body.classList.remove('quartel-on', 'quartel-modal'); const hud = $('quartelHud'); if (hud) hud.classList.add('hidden');
  for (const n of Q.npcs) { H.scene.remove(n.model.group); disposeTree(n.model.group); } Q.npcs = [];
  if (Q.telao && Q.telao.parent) Q.telao.parent.remove(Q.telao); if (Q.telao && Q.telao.userData.own) disposeTree(Q.telao); Q.telao = null; Q.telaoTex = null;
}
function disposeTree(o) { o.traverse((m) => { if (m.geometry) m.geometry.dispose(); }); }

// ---------- rede ----------
export function quartelNet(m) {
  if (m.t === 'qparty') { Q.members = m.members || []; Q.launch = m.launch || null; const me = Q.members.find((x) => x.id === H.myId()); Q.myReady = me ? me.ready : ''; paintParty(); if (Q.panel === 'embarque') paintEmbarque(); paintLaunch(); return; }
  if (m.t === 'qgo' && m.code) {
    try { sessionStorage.setItem(FROM_KEY, '1'); } catch (e) { /* */ }
    const md = embarqueMode(m.mode); H.leave(true); H.joinRoom(m.code);
    H.toast('Partiu ' + (md ? md.label : 'partida') + (m.with > 1 ? ' com a galera (' + m.with + ')' : '') + '!');
  }
}

// ---------- HUD ----------
function paintParty() {
  const ul = $('qParty'); if (!ul) return;
  const me = H.myId(), L = Q.members.length ? Q.members : [{ id: me, name: H.myName(), ready: '' }];
  ul.innerHTML = L.map((x) => { const md = embarqueMode(x.ready); return '<li' + (x.id === me ? ' class="me"' : '') + '><span class="q-dot"></span><span class="q-name">' + esc(x.name) + (x.id === me ? ' <i>(você)</i>' : '') + '</span>' + (md ? '<span class="q-ready">✓ ' + esc(md.label) + '</span>' : '') + '</li>'; }).join('');
  $('qCount').textContent = L.length + '/' + QUARTEL.MAX;
}
function paintLaunch() {
  const box = $('qLaunch'); if (!box) return;
  const L = Q.launch; if (!L) { box.classList.add('hidden'); return; }
  const md = embarqueMode(L.mode); box.classList.remove('hidden');
  box.textContent = 'Todo mundo pronto: ' + (md ? md.label : '') + ' em ' + Math.ceil(L.in) + '…';
}
function paintPrompt() {
  const p = $('qPrompt'); if (!p) return;
  const txt = Q.panel ? '' : zonePrompt(Q.zone);
  p.textContent = txt; p.classList.toggle('hidden', !txt); p.classList.toggle('soon', !!(Q.zone && ZONE_ACTIONS[Q.zone.id] && ZONE_ACTIONS[Q.zone.id].soon));
}
const ZONE_COLORS = { coreto: '#E7B043', estande: '#B5523E', pistoleiro: '#2f80ed', x1: '#7B3FA0', brecho: '#8CCBEF', arsenal: '#C89358', mural: '#7F9142', cantina: '#E7B043', telao: '#8CCBEF', embarque: '#B5523E' };
function paintMap() {
  const cv = $('qMap'); if (!cv) return; const g = cv.getContext('2d'); const W = cv.width, Hh = cv.height;
  const B0 = QUARTEL_BOUNDS, B = { x0: B0.x0 ?? B0.minX, x1: B0.x1 ?? B0.maxX, z0: B0.z0 ?? B0.minZ, z1: B0.z1 ?? B0.maxZ }, sx = (W - 16) / (B.x1 - B.x0), sz = (Hh - 16) / (B.z1 - B.z0), s = Math.min(sx, sz);
  const X = (x) => 8 + (x - B.x0) * s, Z = (z) => 8 + (z - B.z0) * s;
  g.clearRect(0, 0, W, Hh); g.fillStyle = '#7f9142'; g.strokeStyle = '#3D2412'; g.lineWidth = 3;
  g.beginPath(); g.roundRect ? g.roundRect(4, 4, W - 8, Hh - 8, 12) : g.rect(4, 4, W - 8, Hh - 8); g.fill(); g.stroke();
  if (VILA_OUTLINE) { // chão do mapa segue o contorno em degraus; o que saiu fica na cor de fora
    g.fillStyle = '#8fc262'; g.fillRect(5, 5, W - 10, Hh - 10);
    g.beginPath(); VILA_OUTLINE.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.closePath();
    g.fillStyle = '#7f9142'; g.fill(); g.strokeStyle = '#3D2412'; g.lineWidth = 2; g.stroke();
  }
  g.font = '700 10px Fredoka, system-ui, sans-serif'; g.textAlign = 'center';
  for (const z of Q.zones) { const x = X(z.pos[0]), y = Z(z.pos[2]); g.fillStyle = ZONE_COLORS[z.id] || '#FFF4DA'; g.beginPath(); g.arc(x, y, Q.zone === z ? 7 : 5, 0, Math.PI * 2); g.fill(); g.lineWidth = 2; g.stroke(); g.fillStyle = '#FFF4DA'; g.fillText(z.label.split(' ')[0], x, y - 8); }
  for (const e of H.entities()) { if (!e || e.isPlayer || !e.alive || !e.remote) continue; g.fillStyle = '#FFF4DA'; g.beginPath(); g.arc(X(e.pos.x), Z(e.pos.z), 4, 0, Math.PI * 2); g.fill(); g.stroke(); }
  const p = H.player(); if (p && p.alive) { const x = X(p.pos.x), y = Z(p.pos.z); g.save(); g.translate(x, y); g.rotate(-p.yaw); g.fillStyle = '#B5523E'; g.beginPath(); g.moveTo(0, -8); g.lineTo(6, 6); g.lineTo(0, 3); g.lineTo(-6, 6); g.closePath(); g.fill(); g.stroke(); g.restore(); }
}

// ---------- painéis (Embarque e Cantina) ----------
function openPanel(kind) {
  Q.panel = kind; H.freeMouse(); const p = $('qPanel'); p.classList.remove('hidden'); p.dataset.kind = kind;
  if (kind === 'embarque') paintEmbarque(); else if (kind === 'cantina') paintCantina();
  paintPrompt();
}
function closePanel(relock = true) {
  if (!Q.panel) return; Q.panel = ''; const p = $('qPanel'); if (p) { p.classList.add('hidden'); p.innerHTML = ''; }
  if (relock && Q.on) H.relock(); paintPrompt();
}
function paintEmbarque() {
  const p = $('qPanel'); const me = H.myId();
  const L = Q.members.length ? Q.members : [{ id: me, name: H.myName(), ready: '' }];
  const sel = Q.myReady || Q.pick, ready = !!Q.myReady;
  const mates = L.filter((x) => x.ready && x.ready === sel).length;
  const local = !(H && H.isOnline && H.isOnline());
  p.innerHTML = '<header><h2>Embarque</h2><button type="button" class="q-x" data-q="close" aria-label="Fechar">✕</button></header>' +
    '<p class="q-sub">Escolha o modo e marque <b>Pronto</b>. Quem estiver pronto no mesmo modo vai junto pra mesma sala.</p>' +
    '<div class="q-seg" role="radiogroup" aria-label="Modo">' + EMBARQUE_MODES.map((m) => '<button type="button" role="radio" aria-checked="' + (m.id === sel) + '" data-q="mode" data-mode="' + m.id + '"' + (ready && m.id !== sel ? ' disabled' : '') + '>' + esc(m.label) + '</button>').join('') + '</div>' +
    '<ul class="q-list">' + L.map((x) => { const md = embarqueMode(x.ready); return '<li><span class="q-name">' + esc(x.name) + (x.id === me ? ' <i>(você)</i>' : '') + '</span><span class="' + (md ? 'q-ok' : 'q-wait') + '">' + (md ? '✓ ' + esc(md.label) : 'no Quartel') + '</span></li>'; }).join('') + '</ul>' +
    '<div class="q-actions">' + (local ? '' : '<button type="button" class="q-btn ' + (ready ? 'q-ghost' : 'q-second') + '" data-q="ready">' + (ready ? 'Cancelar pronto' : 'Pronto') + '</button>') +
    '<button type="button" class="q-btn q-primary" data-q="go"' + (local || ready ? '' : ' disabled') + '>' + (mates > 1 ? 'Partiu com ' + mates + '!' : 'Partiu!') + '</button></div>' +
    '<p class="q-note">' + (L.length < 2 ? 'Tá sozinho? Partiu! abre a sala com bots. ' : 'Todo mundo pronto no mesmo modo = sai sozinho em ' + QUARTEL.LAUNCH_DELAY + ' s. ') + '<kbd>Esc</kbd> fecha.</p>';
}
const CANTINA = [
  { id: 'truco', label: 'Truco', sub: 'truco paulista, com bots ou sala' },
  { id: 'uno', label: 'UNO', sub: 'de 2 a 6 na mesa' },
  { id: 'xadrez', label: 'Xadrez', sub: 'online com Elo' },
  { id: 'snooker', label: 'Snooker', sub: 'sinuca do Docão' },
];
function paintCantina() {
  $('qPanel').innerHTML = '<header><h2>Cantina</h2><button type="button" class="q-x" data-q="close" aria-label="Fechar">✕</button></header>' +
    '<p class="q-sub">Os jogos de mesa abrem nas telas de sempre (você sai do Quartel e volta pelo menu).</p>' +
    '<div class="q-grid">' + CANTINA.map((c) => '<button type="button" class="q-tile" data-q="cantina" data-game="' + c.id + '"><b>' + esc(c.label) + '</b><small>' + esc(c.sub) + '</small></button>').join('') + '</div>';
}
function onPanelClick(ev) {
  const b = ev.target.closest('[data-q]'); if (!b || b.disabled) return;
  const k = b.dataset.q;
  if (k === 'close') closePanel();
  else if (k === 'mode') { Q.pick = b.dataset.mode; paintEmbarque(); }
  else if (k === 'ready') { const on = !Q.myReady; H.send({ t: 'qready', mode: Q.pick, on }); Q.myReady = on ? Q.pick : ''; paintEmbarque(); }
  else if (k === 'go') {
    if (!(H && H.isOnline && H.isOnline())) {
      const m = Q.pick || 'dm';
      closePanel(false); H.leave(false);
      setTimeout(() => { const s = $('modeSel'); if (s) { s.value = m; s.dispatchEvent(new Event('change', { bubbles: true })); } const p = $('playBtn'); if (p) p.click(); }, 60);
      return;
    }
    if (!Q.myReady) return; H.send({ t: 'qgo' }); b.disabled = true; b.textContent = 'Abrindo a sala…';
  }
  else if (k === 'cantina') openCantinaGame(b.dataset.game);
}
function openCantinaGame(id) {
  closePanel(false);
  if (id === 'xadrez' || id === 'snooker') { const u = new URL('./' + id + '.html', location.href); const sv = new URLSearchParams(location.search).get('server'); if (sv) u.searchParams.set('server', sv); H.leave(true); location.href = u.toString(); return; }
  H.leave(false); setTimeout(() => { const b = $(id === 'truco' ? 'modeTruco' : 'modeUno'); if (b) b.click(); }, 60);
}

// ---------- ações das zonas ----------
function act(zone) {
  if (!zone) return;
  switch (zone.id) {
    case 'coreto': H.startEmote(); break;
    case 'estande': break; // Treino funciona ao vivo ao entrar na área
    case 'x1': H.flash('Arena X1 em breve no Quartel. Por enquanto, X1 pelo menu.'); break;
    case 'brecho': H.freeMouse(); Q.openedModal = 'closet'; $('closetBtn') && $('closetBtn').click(); break;
    case 'mural': H.freeMouse(); Q.openedModal = 'pass'; $('passBtn') && $('passBtn').click(); break;
    case 'telao': H.freeMouse(); Q.openedModal = 'rank'; $('rankBtn') && $('rankBtn').click(); break;
    case 'arsenal': H.leave(false); setTimeout(() => { const b = document.querySelector('[data-menu-view="arsenal"]'); if (b) b.click(); }, 60); break;
    case 'cantina': openPanel('cantina'); break;
    case 'embarque': openPanel('embarque'); break;
    case 'bingo': openBingo('cartela'); break; // banco da cartela do palco de bingo: E abre a cartela
    default: break;
  }
}
// teclado no Quartel: true = tecla tratada/engolida (o main.js não usa)
export function quartelKey(e) {
  if (!Q.on) return false;
  if (bingoOpen()) return bingoKey(e);
  if (Q.panel) { if (e.code === 'Escape') { closePanel(); return true; } return e.code !== 'Tab'; }
  if (H && H.vilaCombat && H.vilaCombat()) return false;
  if (e.code === 'KeyE' && !e.repeat) { if (Q.zone) act(Q.zone); return true; }
  if (e.code === 'KeyQ' && !e.repeat) { openPanel('embarque'); return true; }
  return COMBAT_KEYS.has(e.code);
}

// ---------- telão (ranking ao vivo) ----------
function drawTelao(rows) {
  const tex = Q.telaoTex; if (!tex) return; const cv = tex.image, g = cv.getContext('2d');
  g.fillStyle = '#1f140b'; g.fillRect(0, 0, cv.width, cv.height);
  g.fillStyle = '#E7B043'; g.font = '700 54px Fredoka, system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('RANKING DA PORCADA', cv.width / 2, 70);
  g.font = '600 38px Fredoka, system-ui, sans-serif'; g.textAlign = 'left';
  if (!rows) { g.fillStyle = '#FFF4DA'; g.fillText('Carregando…', 60, 160); }
  else if (!rows.length) { g.fillStyle = '#FFF4DA'; g.fillText('Ninguém no ranking ainda. Seja o primeiro!', 60, 160); }
  else rows.slice(0, 5).forEach((r, i) => { const y = 145 + i * 62; g.fillStyle = i === 0 ? '#E7B043' : '#FFF4DA'; g.fillText((i + 1) + '. ' + String(r.nick || '').slice(0, 18), 60, y); g.textAlign = 'right'; g.fillText(String(r.kills | 0) + ' abates', cv.width - 60, y); g.textAlign = 'left'; });
  g.fillStyle = '#8CCBEF'; g.font = '600 28px Fredoka, system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('chegue perto e aperte E pra ver tudo', cv.width / 2, cv.height - 24);
  tex.needsUpdate = true;
}
function buildTelao() {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512;
  const tex = new THREE.CanvasTexture(cv); if ('colorSpace' in tex) tex.colorSpace = THREE.SRGBColorSpace; Q.telaoTex = tex;
  const named = H.scene.getObjectByName('quartel-telao-screen');
  if (named && named.isMesh) { named.material = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }); Q.telao = null; }
  else { // mapa sem a malha nomeada: painel próprio em cima da zona do telão
    const z = Q.zones.find((x) => x.id === 'telao'); if (!z) return;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 4.8), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    m.position.set(z.pos[0], (z.pos[1] || 0) + 3.0, z.pos[2] - 2.15); m.rotation.y = z.facing || 0; m.name = 'quartel-telao-screen'; m.userData.own = true;
    H.scene.add(m); Q.telao = m;
  }
  drawTelao(null); refreshRank(); paintBoard();
}
// quadro do Embarque (malha 'quartel-embarque-board' do mapa): placa fixa com o que fazer ali
function paintBoard() {
  const b = H.scene.getObjectByName('quartel-embarque-board'); if (!b || !b.isMesh) return;
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const g = cv.getContext('2d');
  g.fillStyle = '#FFF4DA'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#3D2412'; g.lineWidth = 10; g.strokeRect(5, 5, 502, 246);
  g.fillStyle = '#B5523E'; g.font = '700 56px Fredoka, system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('EMBARQUE', 256, 92);
  g.fillStyle = '#3D2412'; g.font = '600 30px Fredoka, system-ui, sans-serif'; g.fillText('escolha o modo e marque Pronto', 256, 150); g.fillText('a galera pronta vai junto · E', 256, 200);
  const tex = new THREE.CanvasTexture(cv); if ('colorSpace' in tex) tex.colorSpace = THREE.SRGBColorSpace;
  b.material = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
}
function refreshRank() { Q.rankT = 60; loadRank('all', 'kills').then((rows) => { if (Q.on) drawTelao(rows || []); }).catch(() => { if (Q.on) drawTelao([]); }); }

// ---------- porquinhos NPC (a vila nunca parece vazia) ----------
const NPC_SKINS = ['classico', 'caipira', 'surfista', 'chef'];
function spawnNpcs() {
  const want = 2; const ids = SKINS.map((s) => s.id);
  for (let i = 0; i < want; i++) {
    const skin = ids.includes(NPC_SKINS[i]) ? NPC_SKINS[i] : ids[(i * 7 + 3) % ids.length];
    let model; try { model = makeDocao(skin, { withGun: false, pose: 'idle' }); } catch (e) { continue; }
    model.group.scale.setScalar(0.92); H.scene.add(model.group);
    const n = { model, t: Math.random() * 4, target: null, wait: 1 + i, pos: new THREE.Vector3(i ? 6 : -6, 0, i ? -4 : 3), yaw: 0 };
    model.group.position.copy(n.pos); Q.npcs.push(n);
  }
}
function stepNpcs(dt) {
  const humans = 1 + H.entities().filter((e) => e && e.remote && e.alive && !e.bot).length;
  Q.npcs.forEach((n, i) => {
    const show = i < Math.max(0, QUARTEL.MAX - humans); n.model.group.visible = show; if (!show) return;
    n.t += dt;
    if (!n.target) { n.wait -= dt; if (n.wait <= 0) { const z = Q.zones[Math.floor(Math.random() * Q.zones.length)]; n.target = new THREE.Vector3(z.pos[0] + (Math.random() - 0.5) * 3, 0, z.pos[2] + (Math.random() - 0.5) * 3 + 2); } }
    else {
      const dx = n.target.x - n.pos.x, dz = n.target.z - n.pos.z, d = Math.hypot(dx, dz);
      if (d < 0.4) { n.target = null; n.wait = 3 + Math.random() * 5; }
      else { const sp = Math.min(d, 1.6 * dt); n.pos.x += dx / d * sp; n.pos.z += dz / d * sp; const want = Math.atan2(dx, dz); let dy = want - n.yaw; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI; n.yaw += dy * Math.min(1, dt * 6); }
    }
    const walking = !!n.target, g = n.model.group, c3 = !!n.model.cheers3d;
    g.position.set(n.pos.x, H.groundAt(n.pos.x, n.pos.z) + (c3 ? 0 : walking ? Math.abs(Math.sin(n.t * 9)) * 0.06 : Math.sin(n.t * 2) * 0.015), n.pos.z); g.rotation.y = n.yaw;
    if (c3) updateCheers3D(n.model, dt, { speed: walking ? 1.6 : 0, onGround: true, emote: '' }); // Docão 3D: idle/walk como na partida
    else { const legs = n.model.legs; if (Array.isArray(legs)) legs.forEach((l, k) => { if (l && l.rotation) l.rotation.x = walking ? Math.sin(n.t * 9 + k * Math.PI) * 0.5 : 0; }); }
  });
}

// ---------- quadro a quadro ----------
export function quartelTick(dt) {
  if (!Q.on) return;
  const inCombatArea = (pos) => !!(pos && ((pos.x >= VILA_TREINO_BOUNDS.minX && pos.x <= VILA_TREINO_BOUNDS.maxX && pos.z >= VILA_TREINO_BOUNDS.minZ && pos.z <= VILA_TREINO_BOUNDS.maxZ) || (pos.x >= VILA_PISTOLEIRO_BOUNDS.minX && pos.x <= VILA_PISTOLEIRO_BOUNDS.maxX && pos.z >= VILA_PISTOLEIRO_BOUNDS.minZ && pos.z <= VILA_PISTOLEIRO_BOUNDS.maxZ)));
  for (const e of H.entities()) {
    const m = e && e.model; if (!m || !m.guns) continue;
    if (e.dummy || inCombatArea(e.pos)) continue; // Treino e Pistoleiro mantêm armas visíveis
    for (const g of m.guns) { if (g && g.visible) g.visible = false; if (g && g.userData && g.userData.twin) g.userData.twin.visible = false; if (g && g.userData && g.userData.extra) g.userData.extra.visible = false; }
  }
  const p = H.player();
  const z = p && p.alive ? zoneAt([p.pos.x, p.pos.y, p.pos.z], Q.zones) : null;
  if (z !== Q.zone) { Q.zone = z; paintPrompt(); }
  Q.mapT -= dt; if (Q.mapT <= 0) { Q.mapT = 0.1; paintMap(); }
  if (Q.launch) { Q.launch.in = Math.max(0, Q.launch.in - dt); paintLaunch(); }
  Q.rankT -= dt; if (Q.rankT <= 0) refreshRank();
  const mo = modalOpen(); document.body.classList.toggle('quartel-modal', mo); if (Q.openedModal && !mo) Q.openedModal = '';
  stepNpcs(dt);
}
