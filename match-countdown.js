// ============================================================
//  Countdown de início de partida (offline): 3 s em preto e branco que vai voltando à cor,
//  com só o número grande no meio da tela. O tempo de jogo fica parado durante a contagem.
//  Modos: Mata-mata, Dominação, Corrida Armada, X1 e Treino · Estande do Docão.
//  Fora: online (o servidor controla o início), modos com preparação própria (Bomba,
//  Competitivo, Gunfight, Escondido, Invasão/Survival/História), Pistoleiro, Exploração e BR.
//  ?countdown=0 desliga · ?countdown=1 força mesmo em navegador automatizado (testes).
// ============================================================
export const COUNTDOWN_S = 3;
const MODES = new Set(['dm', 'dom', 'arms', 'x1', 'treino']);
let forced = null;
try { forced = new URLSearchParams(location.search).get('countdown'); } catch (e) { /* sem URL */ }

export function countdownWanted(mode, online) {
  if (online || forced === '0') return false;
  if (forced !== '1' && typeof navigator !== 'undefined' && navigator.webdriver) return false; // suíte de testes existente: começa direto
  return MODES.has(mode);
}

let primed = false, active = false, left = 0, shown = 0, el = null, lastAt = 0;

function ensureEl() {
  if (el) return el;
  el = document.createElement('div'); el.id = 'matchCd'; el.setAttribute('aria-live', 'polite');
  el.innerHTML = '<span></span>';
  document.body.appendChild(el);
  return el;
}

export function countdownActive() { return active; }

export function startCountdown() {
  active = true; left = COUNTDOWN_S; shown = 0; primed = false;
  document.body.classList.add('match-cd');
  paintCountdown();
}

export function cancelCountdown() {
  if (!active && !document.body.classList.contains('match-cd')) return;
  active = false;
  document.body.classList.remove('match-cd');
  document.body.style.removeProperty('--cd-gray');
}

// Avança com o tempo real (mesmo pausado o relógio de parede segue, mas só conta jogando).
// Devolve true no quadro em que a contagem termina.
export function tickCountdown(_dt, running) {
  if (!active) return false;
  if (!primed) { primed = true; lastAt = performance.now(); paintCountdown(); return false; } // começa a contar no 1º quadro desenhado
  const now = performance.now(), real = Math.max(0, (now - lastAt) / 1000); lastAt = now; // tempo de parede: quadro lento não estica a contagem
  if (typeof window !== 'undefined' && window.__cdHold != null) { left = +window.__cdHold; paintCountdown(); return false; } // testes/prints: segura a contagem num valor
  if (running) left -= real; // tempo de parede
  if (left <= 0) { cancelCountdown(); return true; }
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
