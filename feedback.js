// HUD de acerto, pontos e medalhas. Módulo solto: não importa o jogo.

let points = 0;
let firstBlood = false;
let streakCount = 0;
let lastKillAt = 0;
let revenge = false;
let hitTimer = 0;
let streakTimer = 0;
const pending = new Set();

const STREAK_MS = 5000; // abates seguidos: cada um reinicia esses 5 segundos (estilo Combat Arms)
const HIT_MS = 140;
const POP_MS = 800;
const MEDAL_MS = 2600;
const MEDAL_CAP = 4;

function $(id) {
  if (typeof document === 'undefined' || !document.getElementById) return null;
  return document.getElementById(id);
}

function now() {
  return (typeof performance !== 'undefined' && typeof performance.now === 'function')
    ? performance.now()
    : Date.now();
}

function later(fn, ms) {
  const id = setTimeout(() => {
    pending.delete(id);
    fn();
  }, ms);
  pending.add(id);
  return id;
}

function clearPending() {
  for (const id of pending) clearTimeout(id);
  pending.clear();
  if (hitTimer) {
    clearTimeout(hitTimer);
    hitTimer = 0;
  }
  if (streakTimer) {
    clearTimeout(streakTimer);
    streakTimer = 0;
  }
}

function empty(id) {
  const node = $(id);
  if (!node) return;
  if (typeof node.replaceChildren === 'function') node.replaceChildren();
  else while (node.firstChild) node.removeChild(node.firstChild);
}

export function resetFeedback() {
  points = 0;
  firstBlood = false;
  streakCount = 0;
  lastKillAt = 0;
  revenge = false;
  clearPending();
  empty('medals');
  empty('points');
  const streak = $('streak');
  if (streak) {
    streak.className = '';
    if (streak.replaceChildren) streak.replaceChildren();
  }
  const hit = $('hitmarker');
  if (hit) {
    hit.className = '';
    if (hit.style) hit.style.opacity = '';
  }
}

export function feedbackPoints() {
  return points;
}

function showHit(kill, head, wall = false) {
  const el = $('hitmarker');
  if (!el || !el.classList) return;
  if (hitTimer) {
    clearTimeout(hitTimer);
    pending.delete(hitTimer);
    hitTimer = 0;
  }
  el.className = '';
  void el.offsetWidth;
  el.classList.add('show');
  if (kill) el.classList.add('kill');
  if (head) el.classList.add('head');
  if (wall) el.classList.add('wall'); // acerto pela parede: hitmarker laranja
  if (el.style) el.style.opacity = '1';
  hitTimer = later(() => {
    el.classList.remove('show');
    if (el.style) el.style.opacity = '';
    hitTimer = 0;
  }, HIT_MS);
}

function popPoints(amount, extra) {
  const box = $('points');
  if (!box || typeof document === 'undefined') return;
  const node = document.createElement('div');
  node.className = 'pop' + (extra ? ' ' + extra : '');
  node.textContent = '+' + amount;
  box.appendChild(node);
  later(() => node.remove(), POP_MS);
}

const STREAKS = {
  2: { title: 'Dupla na chapa', sub: 'dois seguidos' },
  3: { title: 'Trio frito', sub: 'três seguidos' },
  4: { title: 'Ultra na brasa', sub: 'quatro seguidos' },
  5: { title: 'Fantástico', sub: 'show de torresmo' },
  6: { title: 'Incrível', sub: 'a granja inteira' },
};

function showStreak(n) {
  const el = $('streak');
  if (!el) return;
  const tier = STREAKS[Math.min(n, 6)];
  if (streakTimer) {
    clearTimeout(streakTimer);
    pending.delete(streakTimer);
    streakTimer = 0;
  }
  el.className = 's' + Math.min(n, 6);
  if (el.replaceChildren) el.replaceChildren();
  else while (el.firstChild) el.removeChild(el.firstChild);
  const title = document.createElement('b');
  const sub = document.createElement('small');
  sub.textContent = '×' + n;
  const win = document.defaultView;
  const SVG = 'http://www.w3.org/2000/svg';
  // Mantém o feedback simples caso o documento não ofereça suporte a SVG.
  if (!document.createElementNS || !win) {
    title.textContent = tier.title;
    el.append(title, sub);
  } else {
    const level = Math.min(n, 6);
    const offsets = [1, -3, -5, -2, 2, -2, -4, -1, 2, -3, 0, -2, 1, -3];
    const inner = document.createElement('div');
    inner.className = 'dm28-inner';
    title.setAttribute('aria-label', tier.title);
    let index = 0;
    tier.title.split(' ').forEach((word, w) => {
      if (w) {
        const space = document.createTextNode(' ');
        title.append(space);
      }
      const group = document.createElement('span');
      group.className = 'dm28-word';
      group.setAttribute('aria-hidden', 'true');
      for (const ch of word) {
        const letter = document.createElement('span');
        letter.className = 'dm28-letter';
        letter.textContent = ch;
        letter.style.setProperty('--dy', offsets[index % offsets.length] + 'px');
        letter.style.setProperty('--delay', (index * 22) + 'ms');
        group.append(letter);
        index++;
      }
      title.append(group);
    });
    inner.append(title, sub);

    const sparks = (side) => {
      const svg = document.createElementNS(SVG, 'svg');
      svg.setAttribute('class', 'dm28-spark dm28-' + side);
      svg.setAttribute('viewBox', '0 0 32 48');
      svg.setAttribute('fill', 'none');
      svg.setAttribute('stroke', 'currentColor');
      svg.setAttribute('stroke-width', '3.2');
      svg.setAttribute('stroke-linecap', 'round');
      svg.setAttribute('aria-hidden', 'true');
      const marks = [
        ['path', { d: 'M25 5 18 13' }],
        ['path', { d: 'M20 23H8' }],
        ['path', { d: 'M25 39 17 44' }],
        ['circle', { cx: '7', cy: '9', r: '1.8', fill: 'currentColor', stroke: 'none' }],
        ['circle', { cx: '5', cy: '37', r: '1.5', fill: 'currentColor', stroke: 'none' }]
      ];
      marks.slice(0, Math.max(2, level - 1)).forEach(([tag, attrs]) => {
        const mark = document.createElementNS(SVG, tag);
        for (const [key, value] of Object.entries(attrs)) mark.setAttribute(key, value);
        svg.append(mark);
      });
      // O contêiner externo permite animar a faísca sem perder o espelhamento.
      const wrap = document.createElement('span');
      wrap.className = 'dm28-sparks dm28-sparks-' + side;
      wrap.append(svg);
      return wrap;
    };
    el.append(sparks('left'), inner, sparks('right'));
  }
  void el.offsetWidth;
  el.classList.add('show');
  streakTimer = later(() => {
    el.className = '';
    if (el.replaceChildren) el.replaceChildren();
    streakTimer = 0;
  }, 1600);
}

function pushMedal(title, sub) {
  const box = $('medals');
  if (!box || typeof document === 'undefined') return;
  while (box.children.length >= MEDAL_CAP && box.firstElementChild) box.firstElementChild.remove();
  const card = document.createElement('div');
  card.className = 'medal';
  const titleEl = document.createElement('b');
  titleEl.textContent = title;
  const subEl = document.createElement('small');
  subEl.textContent = sub;
  card.append(titleEl, subEl);
  box.appendChild(card);
  later(() => card.remove(), MEDAL_MS);
}

// pontos de abate que não contam na sequência (o helicóptero, por exemplo)
export function feedbackAward(amount) {
  const n = Math.max(0, Math.round(amount) || 0);
  if (!n) return;
  points += n;
  popPoints(n, 'kill');
}

// medalha avulsa (Collateral: várias mortes numa bala só)
export function feedbackMedal(title, sub) {
  points += 50;
  pushMedal(title, sub);
}

export function feedbackHit(info) {
  const head = !!(info && info.head);
  const wall = !!(info && info.wall);
  points += 10;
  showHit(false, head, wall);
  popPoints(10, head ? 'head' : '');
}

export function feedbackKill(info) {
  const head = !!(info && info.head);
  const dist = info ? info.dist : undefined;
  const isRevenge = !!(info && info.revenge);
  const wall = !!(info && info.wall);
  points += head ? 150 : 100;
  revenge = isRevenge;
  showHit(true, head, wall);
  popPoints(head ? 150 : 100, head ? 'kill head' : 'kill');

  const seen = new Set();
  const award = (title, sub) => {
    if (seen.has(title)) return;
    seen.add(title);
    pushMedal(title, sub);
  };

  if (!firstBlood) {
    firstBlood = true;
    award('Primeiro torresmo', 'o café da manhã foi servido');
  }
  if (head) award('No focinho', 'direto na cabeça');
  if (typeof dist === 'number' && Number.isFinite(dist) && dist >= 35) award('Do telhado', 'de bem longe');
  if (typeof dist === 'number' && Number.isFinite(dist) && dist <= 5) award('Na brasa', 'quase encostado');
  if (isRevenge) award('Devolução', 'olho por olho');
  if (wall) award('Pela parede', 'atravessou a parede');

  const t = now();
  streakCount = lastKillAt && t - lastKillAt <= STREAK_MS ? streakCount + 1 : 1;
  lastKillAt = t;
  if (streakCount >= 2) showStreak(streakCount);
  return streakCount;
}

export function tickFeedback(dt) {
  void dt;
}
