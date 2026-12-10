// ============================================================
//  Recap do Docão Shooter · stories estilo Instagram (só cliente, sem tocar em regra de jogo).
//  Botão "RECAP" no cabeçalho do menu abre o quadro 9:16: barras segmentadas, avanço automático,
//  toque/clique na metade direita avança e na esquerda volta, segurar pausa, X fecha.
//  Teclado: setas, espaço (pausa) e Esc. Nada abre sozinho: só pelo botão.
// ============================================================
const IMG = './assets/recap/';
const SKIN = (f, name) => `<figure class="rc-skin rc-a"><img src="${IMG}${f}.webp" alt="" loading="lazy" decoding="async" draggable="false"><figcaption>${name}</figcaption></figure>`;
const TL = (d, t) => `<li class="rc-a"><b>${d}</b><span>${t}</span></li>`;
const PILLS = (a) => a.map((x) => `<i>${x}</i>`).join('');
const PERSON = (n, a, c) => `<article class="rc-person rc-a ${c || ''}"><h3>${n}</h3><p class="rc-pills">${PILLS(a)}</p></article>`;
const NUM = (to, label, sub, c) => `<div class="rc-num rc-a ${c || ''}"><strong class="rc-count" data-to="${to}">${to}</strong><span>${label}</span>${sub ? `<small>${sub}</small>` : ''}</div>`;

const SLIDES = [
  { ms: 8000, cls: 'rc-cover', html: `
    <img class="rc-logo rc-a" src="./assets/ui2/logo.svg" alt="Docão Shooter 2.0" draggable="false">
    <img class="rc-hero rc-a" src="${IMG}hero-wave.webp" alt="" draggable="false">
    <h2 class="rc-h1 rc-a">🐷 Recap do<br>Docão Shooter</h2>
    <p class="rc-sticker rc-a">Obrigado, chiqueiro!</p>
    <p class="rc-lead rc-a">Em menos de dois meses, o Docão Shooter saiu de uma primeira versão e virou um jogo com passe de batalha, vários modos e visual novo. Nada disso teria acontecido sem quem ajudou a construir e sem quem jogou.</p>` },
  { ms: 9000, cls: 'rc-barn', html: `
    <h2 class="rc-h2 rc-a">📅 A linha do tempo</h2>
    <ol class="rc-tl">
      ${TL('20/10', 'primeira versão, já com modo online, Dominação e os mapas Vizinhança Cheers e Bar Cheers.')}
      ${TL('22/10', 'Modo Invasão (zumbis), chat e voz da sala, campus HOTMILK com Exploração, menu fazendinha e agachar.')}
      ${TL('23/10', 'contas e ranking, Brechó da Porca Véia, Truco Paulista e a Quermesse do Capataz, o hub Jogos do Docão.')}
      ${TL('25 a 30/10', 'Docão Minado, Docoins, X1 no Curral, skins do Time Tech, UNO e Corrida Armada.')}
    </ol>` },
  { ms: 8000, cls: 'rc-olive rc-roomy', html: `
    <h2 class="rc-h2 rc-a">📅 A linha do tempo</h2>
    <ol class="rc-tl">
      ${TL('31/10', 'Docão Escondido.')}
      ${TL('03/11', 'Survival na HOTMILK à Noite.')}
      ${TL('11/11', 'modo competitivo do botijão.')}
      ${TL('17/11', 'Gunfight e o mapa Breeze Standoff.')}
      ${TL('24/11', 'Modo história da HOTMILK.')}
      ${TL('26/11', 'Pistoleiro da Pocilga e Dust 2.')}
    </ol>` },
  { ms: 9000, cls: 'rc-sky rc-roomy', html: `
    <h2 class="rc-h2 rc-a">📅 A linha do tempo</h2>
    <ol class="rc-tl">
      ${TL('28/11', 'Docão no celular e Xadrez do Docão.')}
      ${TL('02/12', 'menu de Natal e “esqueci minha senha”.')}
      ${TL('04/12', 'Passe de Batalha, Temporada 1: Ano do Porco.')}
      ${TL('08/12', 'sons novos e Passe Marvel, com o passe indo a 45 níveis.')}
      ${TL('09/12', 'Docão Shooter 2.0, com skins refeitas, logo e interface novos, e o Docão esculpido, que agora pisca.')}
    </ol>` },
  { ms: 7000, cls: 'rc-night', html: `
    <h2 class="rc-h2 rc-a">🔢 Os números</h2>
    <div class="rc-nums">
      ${NUM(400, 'commits', '', 'n1')}
      ${NUM(137, 'PRs mergeados', '', 'n2')}
      ${NUM(51, 'dias', '', 'n2')}
      ${NUM(29, 'armas', '', 'n3')}
      ${NUM(23, 'mapas', '', 'n3')}
      ${NUM(13, 'modos', 'mais o Survival', 'n3')}
    </div>` },
  { ms: 7000, cls: 'rc-pink', html: `
    <h2 class="rc-h2 rc-a">🔢 Os números</h2>
    <div class="rc-big rc-a"><strong class="rc-count" data-to="196">196</strong><span>itens no Brechó</span></div>
    <div class="rc-split rc-a">
      <p><b class="rc-count" data-to="45">45</b>fantasias</p>
      <p><b class="rc-count" data-to="58">58</b>skins de arma</p>
      <p><b class="rc-count" data-to="37">37</b>skins de faca</p>
      <p><b class="rc-count" data-to="9">9</b>danças</p>
    </div>
    <div class="rc-pass rc-a"><strong class="rc-count" data-to="45">45</strong><span>Um passe de batalha com <b>45 níveis</b>, que vai até <b>05/01/2027</b>.</span></div>` },
  { ms: 9000, cls: 'rc-orange', html: `
    <h2 class="rc-h2 rc-a">🙏 Quem ajudou a construir</h2>
    ${PERSON('Paulo', ['campus HOTMILK e Exploração', 'Docão Minado', 'X1', 'roleta de skins', 'modo competitivo', 'chefões da Invasão', 'Modo história', 'Xadrez do Docão'])}
    ${PERSON('João', ['snipers e killstreaks', 'granadas', 'míssil pilotado', 'Pátio Ferrugem', 'Survival', 'Gunfight', 'Pistoleiro da Pocilga', 'menu de Natal'], 'alt')}` },
  { ms: 9000, cls: 'rc-barn', html: `
    <h2 class="rc-h2 rc-a">🙏 Quem ajudou a construir</h2>
    ${PERSON('Felipe', ['agachar', 'recoil controlável', 'Corrida Armada', 'arsenal', 'skin Asiimov', 'Breeze Standoff', 'Dust 2', 'tela inicial', 'caixote de Natal'])}
    ${PERSON('Janor', ['chat, voz e convites da sala', 'Truco Paulista', 'UNO do Docão'], 'alt')}
    ${PERSON('Hiro', ['o menu com visual de fazendinha'])}` },
  { ms: 9000, cls: 'rc-cream', html: `
    <h2 class="rc-h2 rc-a">👕 Quem virou skin</h2>
    <p class="rc-note rc-a">Obrigado também a quem emprestou a cara pro Docão:</p>
    <div class="rc-grid g4 rc-skins-all">
      ${SKIN('s-hiro', 'DocHiro')}${SKIN('s-ony', 'DocOny')}${SKIN('s-janor', 'JanorDoc')}${SKIN('s-felipe', 'Docão Felipe')}
      ${SKIN('s-matheus', 'Docão Matheus')}${SKIN('s-bigzao', 'Bigzão')}${SKIN('s-sarkao', 'SARKAO')}${SKIN('s-boizao', 'Boizão')}
      ${SKIN('s-elbig', 'Él Big')}${SKIN('s-thalao', 'Thalao')}${SKIN('s-yuri', 'DocYuri')}
    </div>` },
  { ms: 7000, cls: 'rc-night rc-awards', html: `
    <h2 class="rc-h2 rc-a">🏆 Prêmios do chiqueiro</h2>
    <div class="rc-award rc-a"><span class="rc-emoji">🧎</span><small>Quem mais abaixou</small><strong>Pedroka</strong></div>
    <div class="rc-award rc-a b"><span class="rc-emoji">🏕️</span><small>Quem mais campou</small><strong>Big</strong></div>` },
  { ms: 9000, cls: 'rc-end', html: `
    <h2 class="rc-h2 rc-a">❤️ E a quem jogou</h2>
    <img class="rc-hero s rc-a" src="${IMG}hero-idle.webp" alt="" draggable="false">
    <p class="rc-lead big rc-a">Obrigado a todo mundo que entrou no jogo, chamou os amigos, testou, achou bug e mandou ideia. Cada partida e cada sugestão ajudou o Docão a chegar até aqui.</p>
    <p class="rc-sticker rc-a">Bora continuar!</p>
    <button type="button" class="rc-back rc-a" data-rc-close>Voltar ao menu</button>` },
];

let root, stage, bars, slides, tapEl, prevEl, nextEl, openBtn, lastFocus;
let idx = 0, t = 0, last = 0, raf = 0, held = false, hold = false, userPause = false, isOpen = false;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function build() {
  root = document.createElement('div');
  root.id = 'recap'; root.className = 'rc-root'; root.hidden = true;
  root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Recap do Docão Shooter');
  root.innerHTML = `
    <button type="button" class="rc-side prev" aria-label="Quadro anterior">‹</button>
    <div class="rc-frame">
      <div class="rc-stage">
        ${SLIDES.map((s) => `<section class="rc-slide ${s.cls}" aria-hidden="true"><div class="rc-bg" aria-hidden="true"></div><div class="rc-body">${s.html}</div></section>`).join('')}
        <div class="rc-tap" aria-hidden="true"></div>
        <div class="rc-top">
          <div class="rc-bars" aria-hidden="true">${SLIDES.map(() => '<i><b></b></i>').join('')}</div>
          <div class="rc-who">
            <span class="rc-ava"><img src="./assets/ui2/icon.svg" alt="" draggable="false"></span>
            <span class="rc-name">docaoshooter</span><span class="rc-dot">·</span><span class="rc-sub">recap</span>
            <span class="rc-paused" aria-hidden="true">⏸</span>
            <button type="button" class="rc-x" aria-label="Fechar recap" data-rc-close>✕</button>
          </div>
        </div>
      </div>
    </div>
    <button type="button" class="rc-side next" aria-label="Próximo quadro">›</button>`;
  document.body.appendChild(root);
  stage = root.querySelector('.rc-stage');
  slides = [...root.querySelectorAll('.rc-slide')];
  bars = [...root.querySelectorAll('.rc-bars b')];
  tapEl = root.querySelector('.rc-tap');
  prevEl = root.querySelector('.rc-side.prev'); nextEl = root.querySelector('.rc-side.next');

  root.addEventListener('click', (e) => {
    if (e.target.closest('[data-rc-close]')) { close(); return; }
    if (e.target === root) close(); // clique no fundo desfocado fecha
  });
  prevEl.addEventListener('click', () => go(idx - 1));
  nextEl.addEventListener('click', () => go(idx + 1));

  // toque/clique: curto = navega (metade direita avança, esquerda volta); segurar = pausa; arrastar pra baixo = fecha
  let down = null;
  tapEl.addEventListener('pointerdown', (e) => {
    down = { x: e.clientX, y: e.clientY, at: performance.now(), id: e.pointerId };
    hold = true; syncPause();
    try { tapEl.setPointerCapture(e.pointerId); } catch (_) {}
  });
  const end = (e, cancel) => {
    if (!down) return;
    const d = down; down = null; hold = false; syncPause();
    if (cancel) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y, dur = performance.now() - d.at;
    if (dy > 90 && Math.abs(dx) < 70) { close(); return; }
    if (dur < 260 && Math.hypot(dx, dy) < 14) {
      const r = tapEl.getBoundingClientRect();
      go(e.clientX < r.left + r.width / 2 ? idx - 1 : idx + 1);
    }
  };
  tapEl.addEventListener('pointerup', (e) => end(e, false));
  tapEl.addEventListener('pointercancel', (e) => end(e, true));
  tapEl.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('visibilitychange', syncPause);
}

function onKey(e) {
  if (!isOpen) return;
  const k = e.key;
  if (k === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); }
  else if (k === 'ArrowRight') { e.preventDefault(); e.stopImmediatePropagation(); go(idx + 1); }
  else if (k === 'ArrowLeft') { e.preventDefault(); e.stopImmediatePropagation(); go(idx - 1); }
  else if (k === ' ' && !(e.target.closest && e.target.closest('button'))) { e.preventDefault(); e.stopImmediatePropagation(); userPause = !userPause; syncPause(); }
}

const syncPause = () => {
  const p = hold || userPause || document.hidden;
  held = p;
  if (root) root.classList.toggle('is-paused', hold || userPause);
};

function countUp(slide) {
  slide.querySelectorAll('.rc-count').forEach((el) => {
    const to = +el.dataset.to;
    if (reduced()) { el.textContent = to; return; }
    const t0 = performance.now(), dur = 1100, delay = 250;
    el.textContent = '0';
    const step = (now) => {
      const k = Math.min(1, Math.max(0, (now - t0 - delay) / dur));
      el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1 && isOpen && slide.classList.contains('on')) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

function go(n) {
  if (n < 0) n = 0; // volta do primeiro quadro: recomeça ele
  if (n >= SLIDES.length) { t = SLIDES[idx].ms; paint(); return; } // no último fica parado (o botão "Voltar ao menu" fecha)
  const changed = n !== idx || !slides[n].classList.contains('on');
  idx = n; t = 0; last = performance.now();
  slides.forEach((s, i) => { const on = i === idx; if (on && changed) { s.classList.remove('on'); void s.offsetWidth; } s.classList.toggle('on', on); s.setAttribute('aria-hidden', on ? 'false' : 'true'); });
  if (changed) countUp(slides[idx]);
  prevEl.disabled = false; nextEl.disabled = idx >= SLIDES.length - 1;
  paint();
}

function paint() {
  const dur = SLIDES[idx].ms;
  bars.forEach((b, i) => { b.style.transform = `scaleX(${i < idx ? 1 : i === idx ? Math.min(1, t / dur) : 0})`; });
}

function tick(now) {
  if (!isOpen) return;
  const dt = Math.min(1000, Math.max(0, now - last)); // sem prender em 100 ms: em aparelho lento o tempo do quadro segue o relógio
  last = now;
  if (!held) {
    t += dt;
    if (t >= SLIDES[idx].ms) { if (idx < SLIDES.length - 1) go(idx + 1); else { t = SLIDES[idx].ms; paint(); } }
    else paint();
  }
  raf = requestAnimationFrame(tick);
}

export function openRecap() {
  if (isOpen) return;
  if (!root) build();
  lastFocus = document.activeElement;
  isOpen = true; hold = false; userPause = false; syncPause();
  root.hidden = false; document.documentElement.classList.add('rc-open');
  slides.forEach((s) => s.classList.remove('on'));
  go(0);
  last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
  root.querySelector('.rc-x').focus({ preventScroll: true });
}

export function closeRecap() { close(); }
function close() {
  if (!isOpen) return;
  isOpen = false; cancelAnimationFrame(raf);
  root.hidden = true; document.documentElement.classList.remove('rc-open');
  try { lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true }); } catch (_) {}
}

document.addEventListener('keydown', onKey, true);
openBtn = document.getElementById('recapBtn');
if (openBtn) openBtn.addEventListener('click', (e) => { e.preventDefault(); openRecap(); });
// Só aparece se a chave 'recap' estiver ligada no banco (GET /api/recap). Falha ou desligado: botão continua escondido.
if (openBtn) {
  openBtn.hidden = true;
  import('./config.js').then(({ HTTP_URL }) => fetch(HTTP_URL + '/api/recap', { cache: 'no-store' }))
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => { if (d && d.enabled === true) openBtn.hidden = false; })
    .catch(() => {});
}
window.__recap = { open: openRecap, close, go: (n) => go(n), get index() { return idx; }, get open_() { return isOpen; } };
