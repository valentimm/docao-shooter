// Neve do menu inicial: cai atrás das pranchetas, acima do fundo, e para
// quando a partida começa pra não gastar quadro no jogo.
const AREA_PER_FLAKE = 12000;
const MIN_FLAKES = 48;
const MAX_FLAKES = 140;
const MAX_DPR = 2;
const LAYERS = [
  { share: 0.42, r: [1.1, 1.9], vy: [18, 32], opacity: [0.4, 0.62], wind: [8, 14] },
  { share: 0.36, r: [2.0, 3.2], vy: [34, 52], opacity: [0.58, 0.82], wind: [12, 20] },
  { share: 0.22, r: [3.4, 5.0], vy: [56, 80], opacity: [0.78, 0.98], wind: [16, 26] },
];

function rand(a, b) { return a + Math.random() * (b - a); }
function flakeCount(w, h) {
  return Math.round(Math.min(MAX_FLAKES, Math.max(MIN_FLAKES, (w * h) / AREA_PER_FLAKE)));
}

function makeFlakes(w, h) {
  const n = flakeCount(w, h);
  const flakes = [];
  let remain = n;
  for (let i = 0; i < LAYERS.length; i++) {
    const layer = LAYERS[i];
    const k = i === LAYERS.length - 1 ? remain : Math.max(1, Math.round(n * layer.share));
    remain -= k;
    for (let j = 0; j < k; j++) {
      flakes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: rand(layer.r[0], layer.r[1]),
        vy: rand(layer.vy[0], layer.vy[1]),
        opacity: rand(layer.opacity[0], layer.opacity[1]),
        phase: Math.random() * Math.PI * 2,
        freq: rand(0.55, 1.15),
        wind: rand(layer.wind[0], layer.wind[1]),
      });
    }
  }
  return flakes;
}

function menuAberto(menu) {
  return !!(menu && !menu.classList.contains('hidden'));
}

export function startMenuSnow(menu = document.getElementById('menu')) {
  if (startMenuSnow.api) return startMenuSnow.api;
  if (!menu) return null;

  let canvas = document.getElementById('menuNeve');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'menuNeve';
    canvas.setAttribute('aria-hidden', 'true');
    menu.insertBefore(canvas, menu.firstChild);
  }
  canvas.style.pointerEvents = 'none';
  const ctx = canvas.getContext('2d', { alpha: true });

  let w = 0, h = 0, flakes = [], raf = 0, running = false, lastT = 0;
  let reduced = false;
  const media = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;

  function size() {
    const nextW = Math.max(1, menu.clientWidth || innerWidth);
    const nextH = Math.max(1, menu.clientHeight || innerHeight);
    const dpr = Math.min(devicePixelRatio || 1, MAX_DPR);
    const resized = nextW !== w || nextH !== h || canvas.width !== Math.round(nextW * dpr) || canvas.height !== Math.round(nextH * dpr);
    w = nextW; h = nextH;
    if (resized) {
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!flakes.length || Math.abs(flakeCount(w, h) - flakes.length) > 8) flakes = makeFlakes(w, h);
    }
  }

  function step(dt, now) {
    const t = now / 1000;
    for (const f of flakes) {
      f.y += f.vy * dt;
      f.x += Math.sin(t * f.freq + f.phase) * f.wind * dt;
      if (f.y - f.r > h) { f.y = -f.r - rand(0, 36); f.x = Math.random() * w; }
      if (f.x < -24) f.x = w + 12;
      else if (f.x > w + 24) f.x = -12;
    }
  }

  function paint() {
    ctx.clearRect(0, 0, w, h);
    for (const f of flakes) {
      ctx.beginPath();
      ctx.fillStyle = `rgba(255,252,248,${f.opacity * 0.32})`;
      ctx.arc(f.x, f.y, f.r * 2.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.fillStyle = `rgba(255,255,255,${f.opacity})`;
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function deveRodar() { return !reduced && !document.hidden && menuAberto(menu); }

  function parar() {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    running = false;
    lastT = 0;
  }

  function quadro(now) {
    raf = 0;
    if (!deveRodar()) { running = false; lastT = 0; return; }
    running = true;
    const dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0;
    lastT = now;
    if (dt > 0) step(dt, now);
    paint();
    raf = requestAnimationFrame(quadro);
  }

  function ligar() {
    size();
    if (!flakes.length) flakes = makeFlakes(w, h);
    if (reduced || document.hidden || !menuAberto(menu)) {
      parar();
      paint();
      return;
    }
    if (!raf) { lastT = 0; raf = requestAnimationFrame(quadro); }
  }

  function syncMotion() {
    reduced = !!(media && media.matches);
    if (reduced) parar();
    ligar();
  }

  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => ligar()) : null;
  if (ro) ro.observe(menu);
  else addEventListener('resize', ligar);
  addEventListener('visibilitychange', ligar);
  if (media) {
    if (media.addEventListener) media.addEventListener('change', syncMotion);
    else if (media.addListener) media.addListener(syncMotion);
  }
  const mo = new MutationObserver(() => ligar());
  mo.observe(menu, { attributes: true, attributeFilter: ['class'] });

  syncMotion();

  const api = {
    canvas,
    get running() { return running; },
    get reduced() { return reduced; },
    flakes() { return flakes.map((f) => ({ x: f.x, y: f.y, r: f.r, opacity: f.opacity })); },
  };
  startMenuSnow.api = api;
  window.__menuNeve = api;
  return api;
}
