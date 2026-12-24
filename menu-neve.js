// Clima do menu inicial (no lugar da neve): de dia, folhas secas levadas pelo
// vento; à noite, vaga-lumes. Fica atrás das pranchetas, acima do fundo, troca
// junto com o botão de tema (#menuTheme, via data-home-theme) e para quando a
// partida começa pra não gastar quadro no jogo.
// Os formatos das folhas são os aprovados na prévia folhas-corrigidas-dia.png:
// oval pontuda, alongada tipo salgueiro e carvalho com lóbulos arredondados.
const MAX_DPR = 2;
const AREA_PER_LEAF = 55000;
const MIN_LEAVES = 22;
const MAX_LEAVES = 40;
const AREA_PER_FLY = 42000;
const MIN_FLIES = 30;
const MAX_FLIES = 56;
const THEME_FADE = 0.65; // s, igual ao esmaecimento do fundo
const SPRITE_SCALE = 3;  // sprites desenhados maiores e reduzidos no quadro

const LEAF_COLORS = [[196, 92, 32], [222, 138, 40], [170, 60, 28], [214, 170, 58], [150, 84, 34]];
const LEAF_SHAPES = ['oval', 'oval', 'salgueiro', 'carvalho', 'carvalho', 'oval'];

function rand(a, b) { return a + Math.random() * (b - a); }
function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
function shade(c, k) { return c.map((v) => Math.max(0, Math.min(255, Math.round(v * k)))); }
function rgba(c, a) { return `rgba(${c[0]},${c[1]},${c[2]},${a})`; }

// ---------------- formatos (x ao longo da nervura, base em x=0, ponta em x=1) ----------------
function outlineSimple(tMaxW, wMax, tipSharp, baseRound, n = 60) {
  const up = [], lo = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    let wdt;
    if (t <= tMaxW) {
      const u = t / tMaxW;
      wdt = wMax * Math.pow(Math.sin(u * Math.PI / 2), baseRound);
    } else {
      const u = (t - tMaxW) / (1 - tMaxW);
      wdt = wMax * Math.pow(Math.cos(u * Math.PI / 2), tipSharp);
    }
    up.push([t, -wdt]); lo.push([t, wdt]);
  }
  return up.concat(lo.reverse());
}

function outlineOak() {
  const top = [[0, -0.06]];
  for (let k = 0; k < 4; k++) {
    const t0 = 0.06 + k * 0.21;
    top.push([t0 + 0.05, -0.13 - 0.03 * Math.sin(k)]);
    top.push([t0 + 0.08, -0.24]);
    top.push([t0 + 0.14, -0.27 + 0.02 * k]);
    top.push([t0 + 0.19, -0.20]);
  }
  top.push([0.93, -0.10], [1, 0]);
  const bot = top.slice(0, -1).slice(1).reverse().map(([x, y]) => [x + 0.03 > 0 && x > 0.1 && x < 0.9 ? x + 0.03 : x, -y]);
  return top.concat(bot);
}

function bezier(p0, p1, p2, n = 14) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t;
    out.push([a * p0[0] + b * p1[0] + c * p2[0], a * p0[1] + b * p1[1] + c * p2[1]]);
  }
  return out;
}

const SHAPES = {
  oval: { pts: () => outlineSimple(0.38, 0.30, 0.75, 0.55), veins: 4, veinAng: 38, wmax: 0.30, smooth: false },
  salgueiro: { pts: () => outlineSimple(0.32, 0.15, 0.9, 0.6), veins: 6, veinAng: 22, wmax: 0.15, smooth: false },
  carvalho: { pts: outlineOak, veins: 3, veinAng: 50, wmax: 0.27, smooth: true },
};

function tracePath(ctx, pts, T, smooth) {
  const P = pts.map(T);
  ctx.beginPath();
  if (!smooth) {
    ctx.moveTo(P[0][0], P[0][1]);
    for (let i = 1; i < P.length; i++) ctx.lineTo(P[i][0], P[i][1]);
  } else {
    // curva suave passando pelos pontos médios (lóbulos arredondados do carvalho)
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let m = mid(P[P.length - 1], P[0]);
    ctx.moveTo(m[0], m[1]);
    for (let i = 0; i < P.length; i++) {
      const n = mid(P[i], P[(i + 1) % P.length]);
      ctx.quadraticCurveTo(P[i][0], P[i][1], n[0], n[1]);
    }
  }
  ctx.closePath();
}

function strokePolyline(ctx, pts, T) {
  const P = pts.map(T);
  ctx.beginPath();
  ctx.moveTo(P[0][0], P[0][1]);
  for (let i = 1; i < P.length; i++) ctx.lineTo(P[i][0], P[i][1]);
  ctx.stroke();
}

// Sprite da folha: comprimento ~ size px (em unidades do sprite). bend curva a folha;
// fold (0..1) escurece uma metade, como se a folha estivesse virando no vento.
function makeLeafSprite(size, color, shape, bend, fold) {
  const L = size * SPRITE_SCALE;
  const pad = Math.ceil(L * 0.55) + 8;
  const dim = Math.ceil(L * 2.1) + 16;
  const cv = document.createElement('canvas');
  cv.width = dim; cv.height = dim;
  const ctx = cv.getContext('2d');
  const ox = pad, oy = dim / 2;
  const T = ([x, y]) => [ox + x * L, oy + y * L + bend * L * (x - 0.5) * (x - 0.5) * 1.2];
  const sh = SHAPES[shape];
  const pts = sh.pts();

  // corpo + contorno
  tracePath(ctx, pts, T, sh.smooth);
  ctx.fillStyle = rgba(color, 1);
  ctx.fill();
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(1.5, L * 0.06);
  ctx.strokeStyle = rgba(shade(color, 0.62), 0.9);
  ctx.stroke();

  // dobra: metade de baixo mais escura
  if (fold > 0) {
    ctx.save();
    tracePath(ctx, pts, T, sh.smooth);
    ctx.clip();
    const mid = [];
    for (let i = 0; i <= 30; i++) mid.push(T([i / 30, 0]));
    ctx.beginPath();
    ctx.moveTo(mid[0][0], mid[0][1]);
    for (const p of mid) ctx.lineTo(p[0], p[1]);
    ctx.lineTo(dim, dim); ctx.lineTo(0, dim);
    ctx.closePath();
    ctx.fillStyle = rgba(shade(color, 1 - 0.28 * fold), 1);
    ctx.fill();
    ctx.restore();
  }

  // nervuras, só dentro da folha
  ctx.save();
  tracePath(ctx, pts, T, sh.smooth);
  ctx.clip();
  const dark = shade(color, 0.55);
  const vw = Math.max(1, L * 0.045);
  ctx.strokeStyle = rgba(dark, 0.95);
  ctx.lineWidth = vw;
  ctx.lineCap = 'round';
  const mid = [];
  for (let i = 0; i <= 30; i++) mid.push(T([i / 30, 0]));
  strokePolyline(ctx, mid, (p) => p);
  ctx.strokeStyle = rgba(dark, 0.7);
  ctx.lineWidth = Math.max(1, vw * 0.6);
  const ang = sh.veinAng * Math.PI / 180;
  for (let k = 0; k < sh.veins; k++) {
    const t0 = 0.15 + k * (0.72 / sh.veins);
    for (const sgn of [-1, 1]) {
      const reach = sh.wmax * 0.85;
      const x1 = t0 + reach * Math.cos(ang) * 1.4;
      const y1 = sgn * reach * Math.sin(ang) * 1.1;
      strokePolyline(ctx, bezier([t0, 0], [(t0 + x1) / 2, y1 * 0.6], [Math.min(x1, 0.95), y1], 6), T);
    }
  }
  ctx.restore();

  // cabinho (pecíolo)
  ctx.strokeStyle = rgba(shade(color, 0.5), 1);
  ctx.lineWidth = Math.max(1.5, L * 0.06);
  ctx.lineCap = 'round';
  strokePolyline(ctx, bezier([-0.01, 0], [-0.16, 0.03 + bend * 0.2], [-0.33, 0.08 + bend * 0.3], 8), T);

  // sombra leve assada no sprite
  const out = document.createElement('canvas');
  out.width = dim; out.height = dim;
  const octx = out.getContext('2d');
  octx.save();
  octx.shadowColor = 'rgba(0,0,0,0.38)';
  octx.shadowBlur = 1.6 * SPRITE_SCALE;
  octx.shadowOffsetX = 1.5 * SPRITE_SCALE;
  octx.shadowOffsetY = 2 * SPRITE_SCALE;
  octx.drawImage(cv, 0, 0);
  octx.restore();

  // centro da folha (x = 0.5) e origem
  return { canvas: out, cx: ox + L * 0.5, cy: oy, dim };
}

function makeFlySprite() {
  const dim = 64;
  const cv = document.createElement('canvas');
  cv.width = dim; cv.height = dim;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(dim / 2, dim / 2, 0, dim / 2, dim / 2, dim / 2);
  g.addColorStop(0, 'rgba(240,255,190,1)');
  g.addColorStop(0.12, 'rgba(222,255,135,0.95)');
  g.addColorStop(0.28, 'rgba(205,250,110,0.45)');
  g.addColorStop(0.6, 'rgba(190,240,100,0.12)');
  g.addColorStop(1, 'rgba(190,240,100,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, dim, dim);
  return cv;
}

function leafCount(w, h) {
  return Math.round(Math.min(MAX_LEAVES, Math.max(MIN_LEAVES, (w * h) / AREA_PER_LEAF)));
}
function flyCount(w, h) {
  return Math.round(Math.min(MAX_FLIES, Math.max(MIN_FLIES, (w * h) / AREA_PER_FLY)));
}

function makeLeaves(w, h) {
  const n = leafCount(w, h);
  const leaves = [];
  for (let i = 0; i < n; i++) {
    const depth = Math.random(); // 0 = longe/pequena, 1 = perto/grande
    leaves.push({
      x: Math.random() * (w + 80) - 40,
      y: Math.random() * h,
      size: 13 + depth * 9,
      depth,
      vx: 55 + depth * 75,
      vy: 6 + depth * 12,
      ang: Math.random() * Math.PI * 2,
      spin: rand(-1.6, 1.6),
      swayPhase: Math.random() * Math.PI * 2,
      swayFreq: rand(0.6, 1.3),
      swayAmp: rand(14, 34),
      flipPhase: Math.random() * Math.PI * 2,
      flipFreq: rand(1.2, 2.6),
      color: Math.floor(Math.random() * LEAF_COLORS.length),
      shape: LEAF_SHAPES[Math.floor(Math.random() * LEAF_SHAPES.length)],
      bend: rand(-0.25, 0.25),
      fold: [0, 0, 0.5, 0.8][Math.floor(Math.random() * 4)],
      opacity: 0.82 + depth * 0.18,
      sprite: null,
    });
  }
  return leaves;
}

// Zonas dos vaga-lumes (frações da tela): grama e cerca da esquerda, beira do lago,
// grama da direita e perto do celeiro, como na prévia opcao1 (noite).
const FLY_ZONES = [
  [0.01, 0.58, 0.21, 0.88, 0.26],
  [0.20, 0.62, 0.39, 0.86, 0.16],
  [0.58, 0.49, 0.80, 0.82, 0.26],
  [0.78, 0.15, 0.99, 0.38, 0.10],
  [0.34, 0.58, 0.44, 0.82, 0.07],
  [0.57, 0.58, 0.68, 0.82, 0.07],
  [0.23, 0.34, 0.33, 0.50, 0.08],
];

function makeFlies(w, h) {
  const n = flyCount(w, h);
  const flies = [];
  for (let i = 0; i < n; i++) {
    let r = Math.random(), z = FLY_ZONES[FLY_ZONES.length - 1];
    for (const zone of FLY_ZONES) { r -= zone[4]; if (r <= 0) { z = zone; break; } }
    flies.push({
      hx: rand(z[0], z[2]) * w,
      hy: rand(z[1], z[3]) * h,
      rx: rand(10, 34),
      ry: rand(6, 20),
      fx: rand(0.12, 0.32),
      fy: rand(0.15, 0.38),
      px: Math.random() * Math.PI * 2,
      py: Math.random() * Math.PI * 2,
      drift: rand(-6, 6),
      blinkPhase: Math.random() * Math.PI * 2,
      blinkFreq: rand(0.25, 0.6),
      size: rand(2.2, 3.6),
      x: 0, y: 0,
    });
  }
  return flies;
}

function menuAberto(menu) {
  return !!(menu && !menu.classList.contains('hidden'));
}

function temaAtual() {
  const t = document.documentElement.dataset.homeTheme
    || (document.getElementById('menu') || {}).dataset?.homeTheme;
  return t === 'noite' ? 'noite' : 'dia';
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

  let w = 0, h = 0, leaves = [], flies = [], raf = 0, running = false, lastT = 0, clock = 0;
  let reduced = false;
  let theme = temaAtual();
  let fade = 1; // 1 = tema atual totalmente visível; durante a troca vai de 0 a 1
  let prevTheme = theme;
  const sprites = new Map();
  const flySprite = makeFlySprite();
  const media = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;

  function spriteFor(l) {
    const key = `${l.shape}|${l.color}|${l.bend.toFixed(2)}|${l.fold}|${Math.round(l.size)}`;
    let s = sprites.get(key);
    if (!s) { s = makeLeafSprite(Math.round(l.size), LEAF_COLORS[l.color], l.shape, l.bend, l.fold); sprites.set(key, s); }
    return s;
  }

  function size() {
    const nextW = Math.max(1, menu.clientWidth || innerWidth);
    const nextH = Math.max(1, menu.clientHeight || innerHeight);
    const dpr = Math.min(devicePixelRatio || 1, MAX_DPR);
    const resized = nextW !== w || nextH !== h || canvas.width !== Math.round(nextW * dpr) || canvas.height !== Math.round(nextH * dpr);
    const oldW = w, oldH = h;
    w = nextW; h = nextH;
    if (resized) {
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!leaves.length || Math.abs(leafCount(w, h) - leaves.length) > 4) leaves = makeLeaves(w, h);
      else if (oldW && oldH) for (const l of leaves) { l.x *= w / oldW; l.y *= h / oldH; }
      if (!flies.length || Math.abs(flyCount(w, h) - flies.length) > 4 || (oldW && oldH && (oldW !== w || oldH !== h))) flies = makeFlies(w, h);
    }
  }

  function step(dt) {
    clock += dt;
    const t = clock;
    for (const l of leaves) {
      l.x += l.vx * dt;
      l.y += (l.vy + Math.sin(t * l.swayFreq + l.swayPhase) * l.swayAmp) * dt;
      l.ang += l.spin * dt;
      if (l.x - l.size * 1.5 > w) { l.x = -l.size * 1.5 - rand(0, 60); l.y = Math.random() * h; }
      if (l.y > h + l.size * 2) l.y = -l.size * 2;
      else if (l.y < -l.size * 2) l.y = h + l.size;
    }
    for (const f of flies) {
      f.hx += f.drift * dt;
      if (f.hx < -20) f.hx = w + 20; else if (f.hx > w + 20) f.hx = -20;
      f.x = f.hx + Math.sin(t * f.fx * Math.PI * 2 + f.px) * f.rx;
      f.y = f.hy + Math.sin(t * f.fy * Math.PI * 2 + f.py) * f.ry;
    }
    if (fade < 1) fade = Math.min(1, fade + dt / THEME_FADE);
  }

  function paintLeaves(alpha) {
    if (alpha <= 0) return;
    for (const l of leaves) {
      const s = l.sprite || (l.sprite = spriteFor(l));
      const flip = 0.55 + 0.45 * Math.abs(Math.cos(clock * l.flipFreq + l.flipPhase));
      const k = 1 / SPRITE_SCALE;
      ctx.save();
      ctx.globalAlpha = alpha * l.opacity;
      ctx.translate(l.x, l.y);
      ctx.rotate(l.ang);
      ctx.scale(flip, 1);
      ctx.drawImage(s.canvas, -s.cx * k, -s.cy * k, s.dim * k, s.dim * k);
      ctx.restore();
    }
  }

  function paintFlies(alpha) {
    if (alpha <= 0) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const f of flies) {
      const pulse = 0.5 + 0.5 * Math.sin(clock * f.blinkFreq * Math.PI * 2 + f.blinkPhase);
      const glow = Math.pow(pulse, 1.6);
      const a = alpha * (0.12 + 0.88 * glow);
      const r = f.size * (4.2 + glow * 1.6);
      ctx.globalAlpha = a;
      ctx.drawImage(flySprite, f.x - r, f.y - r, r * 2, r * 2);
    }
    ctx.restore();
  }

  function paintTheme(name, alpha) {
    if (name === 'noite') paintFlies(alpha); else paintLeaves(alpha);
  }

  function paint() {
    ctx.clearRect(0, 0, w, h);
    if (fade < 1 && prevTheme !== theme) paintTheme(prevTheme, 1 - fade);
    paintTheme(theme, fade < 1 && prevTheme !== theme ? fade : 1);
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
    if (dt > 0) step(dt);
    paint();
    raf = requestAnimationFrame(quadro);
  }

  function ligar() {
    size();
    if (!leaves.length) leaves = makeLeaves(w, h);
    if (!flies.length) flies = makeFlies(w, h);
    if (reduced || document.hidden || !menuAberto(menu)) {
      parar();
      if (reduced) { for (const f of flies) { f.x = f.hx; f.y = f.hy; } }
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

  function syncTheme() {
    const next = temaAtual();
    if (next === theme) return;
    prevTheme = theme;
    theme = next;
    fade = reduced ? 1 : 0;
    if (!running) paint();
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
  const tmo = new MutationObserver(syncTheme);
  tmo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-home-theme'] });
  tmo.observe(menu, { attributes: true, attributeFilter: ['data-home-theme'] });

  syncMotion();

  const api = {
    canvas,
    get running() { return running; },
    get reduced() { return reduced; },
    get theme() { return theme; },
    flakes() { return leaves.map((l) => ({ x: l.x, y: l.y, r: l.size / 2, opacity: l.opacity, shape: l.shape })); },
    leaves() { return leaves.map((l) => ({ x: l.x, y: l.y, size: l.size, shape: l.shape })); },
    flies() { return flies.map((f) => ({ x: f.x, y: f.y, size: f.size })); },
  };
  startMenuSnow.api = api;
  window.__menuNeve = api;
  return api;
}
