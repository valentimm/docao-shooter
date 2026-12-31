// ============================================================
//  Countdown de início de partida: 3 s em preto e branco que vai voltando à cor,
//  com só o número grande no meio da tela. O tempo de jogo fica parado durante a contagem.
//  Todos os modos, offline e online. Fora: Exploração e o hub social Quartel (livre).
//  ?countdown=0 desliga · ?countdown=1 força mesmo em navegador automatizado (testes).
// ============================================================
export const COUNTDOWN_S = 3;
const FREE_ROAM = new Set(['explore', 'quartel']);
let forced = null;
try { forced = new URLSearchParams(location.search).get('countdown'); } catch (e) { /* sem URL */ }

export function countdownWanted(mode, online = false) {
  if (forced === '0') return false;
  if (forced !== '1' && typeof navigator !== 'undefined' && navigator.webdriver) return false; // suíte de testes existente: começa direto
  return !!mode && !FREE_ROAM.has(mode);
}

let primed = false, active = false, left = 0, shown = 0, el = null, lastAt = 0;
let waitingMap = false, getWorld = null, waitStarted = 0, synced = false, serverWaiting = false, serverDone = false;
let onReady = null, readySent = false, heartbeat = null, lastBeat = 0, syncExpiredAt = 0;
const settled = new WeakSet(), watched = new WeakSet();

export function watchMapModels(p) {
  if (!p || typeof p.then !== 'function' || watched.has(p)) return p;
  watched.add(p);
  Promise.resolve(p).then(() => settled.add(p), () => settled.add(p));
  return p;
}

function mapModelsReady() {
  const g = getWorld && getWorld();
  const p = g && g.userData && g.userData.modelsReady;
  if (!p || typeof p.then !== 'function') return true;
  watchMapModels(p);
  return settled.has(p);
}

function ensureEl() {
  if (el) return el;
  el = document.createElement('div'); el.id = 'matchCd'; el.setAttribute('aria-live', 'polite');
  el.innerHTML = '<span></span>';
  document.body.appendChild(el);
  return el;
}

export function countdownActive() { return active; }
export function countdownWaiting() { return active && waitingMap; }

function updateVisual() {
  const visible = active && !waitingMap && !serverWaiting;
  if (visible && !document.body.classList.contains('match-cd')) {
    document.body.classList.add('match-cd');
    primed = false;
  } else if (!visible) {
    document.body.classList.remove('match-cd');
    document.body.style.removeProperty('--cd-gray');
  }
  if (visible) paintCountdown();
}

export function startCountdown(options = {}) {
  cancelCountdown();
  active = true; left = COUNTDOWN_S; shown = 0; primed = false;
  getWorld = options.getWorld || null;
  waitStarted = performance.now();
  waitingMap = !mapModelsReady();
  synced = !!options.cd;
  serverWaiting = synced && !!options.cd.loading;
  serverDone = false; syncExpiredAt = 0;
  onReady = options.onReady || null; readySent = false;
  heartbeat = options.heartbeat || null; lastBeat = 0;
  if (synced && !serverWaiting) left = Math.max(0.001, Math.min(COUNTDOWN_S, Number(options.cd.left) || COUNTDOWN_S));
  updateVisual();
}

export function cancelCountdown() {
  if (!active && !document.body.classList.contains('match-cd')) return;
  active = false; waitingMap = false; synced = false; serverWaiting = false; serverDone = false;
  getWorld = null; onReady = null; heartbeat = null; readySent = false;
  document.body.classList.remove('match-cd');
  document.body.style.removeProperty('--cd-gray');
}

// O servidor manda o estado da contagem em cada snapshot.
export function syncOnlineCountdown(cd, endedMatch = false) {
  if (!active || !synced) return;
  if (endedMatch) { cancelCountdown(); return; }
  if (cd) {
    serverWaiting = !!cd.loading;
    left = cd.loading ? COUNTDOWN_S : Math.max(0.001, Math.min(COUNTDOWN_S, Number(cd.left) || 0.001));
    updateVisual();
    return;
  }
  // A sala começou. Se este cliente ainda não viu a contagem, mostra os 3 s assim que o mapa ficar pronto.
  if (waitingMap || !document.body.classList.contains('match-cd')) {
    synced = false; serverWaiting = false; left = COUNTDOWN_S; primed = false;
    updateVisual();
  } else {
    serverDone = true;
  }
}

// Avança com o tempo real (mesmo pausado o relógio de parede segue, mas só conta jogando).
// Devolve true no quadro em que a contagem termina.
export function tickCountdown(_dt, running) {
  if (!active) return false;
  const now = performance.now();
  if (heartbeat && now - lastBeat >= 400) { lastBeat = now; heartbeat(); }
  if (waitingMap) {
    if (!mapModelsReady() && now - waitStarted < 60000) return false;
    waitingMap = false;
    updateVisual();
  }
  if (!readySent && onReady) { readySent = true; onReady(); }
  if (serverWaiting) return false;
  if (serverDone) { cancelCountdown(); return true; }
  if (!primed) { primed = true; lastAt = now; paintCountdown(); return false; } // começa a contar no 1º quadro desenhado
  const real = Math.max(0, (now - lastAt) / 1000); lastAt = now; // tempo de parede: quadro lento não estica a contagem
  if (typeof window !== 'undefined' && window.__cdHold != null) { left = +window.__cdHold; paintCountdown(); return false; } // testes/prints: segura a contagem num valor
  if (running) left -= real; // tempo de parede
  if (left <= 0) {
    if (synced) {
      if (!syncExpiredAt) syncExpiredAt = now;
      if (now - syncExpiredAt < 2000) { left = 0.001; paintCountdown(); return false; }
    }
    cancelCountdown(); return true;
  }
  paintCountdown();
  return false;
}

function paintCountdown() {
  const n = Math.max(1, Math.ceil(left - 1e-6));
  const gray = Math.max(0, Math.min(1, left / COUNTDOWN_S));
  document.body.style.setProperty('--cd-gray', gray.toFixed(3));
  const e = ensureEl();
  if (n !== shown) {
    shown = n;
    const s = e.firstChild; s.textContent = String(n);
    s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop');
  }
}
