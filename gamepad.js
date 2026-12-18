// Suporte a controle (Gamepad API, mapeamento padrão: Xbox, PlayStation, Switch Pro e genéricos) do Docão Shooter.
// Este módulo só LÊ o controle e transforma em ações. Quem aplica as ações no jogo é o main.js (ganchos),
// reaproveitando os mesmos caminhos do teclado e do mouse. Sem controle conectado, ou com o controle parado,
// nada é enviado: teclado, mouse e toque seguem exatamente como antes.

export const BTN = {
  A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, BACK: 8, START: 9, L3: 10, R3: 11,
  UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15,
};
export const MOVE_DEADZONE = 0.18;
export const LOOK_DEADZONE = 0.15;
export const TRIGGER_ON = 0.3, TRIGGER_OFF = 0.2; // gatilho analógico: liga em 0,3 e só solta abaixo de 0,2 (sem piscar no meio)
export const LOOK_YAW_RATE = 3.0;    // rad/s com o analógico direito no talo (sensibilidade 1×)
export const LOOK_PITCH_RATE = 2.2;
export const SENS_MIN = 0.3, SENS_MAX = 3, SENS_DEFAULT = 1;
export const SENS_KEY = 'docao.padSens';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Zona morta RADIAL: dentro do círculo de raio dz tudo vira zero (sem drift na diagonal);
// fora, reescala de dz..1 para 0..1 mantendo a direção.
export function radialDeadzone(x, y, dz) {
  x = Number(x) || 0; y = Number(y) || 0;
  const m = Math.hypot(x, y);
  if (m <= dz || m === 0) return { x: 0, y: 0, mag: 0 };
  const mag = clamp((Math.min(m, 1) - dz) / (1 - dz), 0, 1);
  return { x: (x / m) * mag, y: (y / m) * mag, mag };
}

// Movimento: resposta quase linear (leve curva) para andar devagar com o analógico pela metade.
export function moveCurve(mag) {
  mag = clamp(mag, 0, 1);
  return mag * (0.55 + 0.45 * mag);
}

// Mira: exponencial leve. Perto do centro é fina (curva^1.7), no talo chega a 1 (giro rápido).
export function lookCurve(mag) {
  mag = clamp(mag, 0, 1);
  return Math.pow(mag, 1.7);
}

export function applyStickCurve(stick, curve) {
  if (!stick.mag) return { x: 0, y: 0, mag: 0 };
  const m = curve(stick.mag);
  return { x: (stick.x / stick.mag) * m, y: (stick.y / stick.mag) * m, mag: m };
}

export function buttonValue(b) {
  if (b == null) return 0;
  if (typeof b === 'number') return b;
  if (typeof b.value === 'number' && b.value > 0) return b.value;
  return b.pressed ? 1 : 0;
}

// Bordas: down = apertado agora · pressed = acabou de apertar · released = acabou de soltar.
export function edge(prevDown, down) {
  prevDown = !!prevDown; down = !!down;
  return { down, pressed: down && !prevDown, released: !down && prevDown };
}

export function triggerDown(value, wasDown) {
  return wasDown ? value >= TRIGGER_OFF : value >= TRIGGER_ON;
}

export function normSens(v) {
  const n = parseFloat(v);
  if (!Number.isFinite(n)) return SENS_DEFAULT;
  return clamp(Math.round(n * 10) / 10, SENS_MIN, SENS_MAX);
}

// Escolhe o controle: o primeiro padrão com eixos; senão o primeiro com pelo menos 2 eixos.
export function pickGamepad(list) {
  if (!list) return null;
  let fallback = null;
  for (const g of list) {
    if (!g || g.connected === false) continue;
    if (g.mapping === 'standard' && g.axes && g.axes.length >= 2) return g;
    if (!fallback && g.axes && g.axes.length >= 2 && g.buttons && g.buttons.length >= 4) fallback = g;
  }
  return fallback;
}

export function padKind(id) {
  const s = String(id || '').toLowerCase();
  if (/dualsense|dualshock|playstation|sony|054c|wireless controller/.test(s)) return 'ps';
  if (/nintendo|switch|pro controller|057e/.test(s)) return 'nintendo';
  return 'xbox';
}

// Lê um snapshot do controle e devolve o estado lógico (botões com bordas, analógicos já tratados).
export function readPad(gp, prev) {
  prev = prev || {};
  const btns = gp.buttons || [], axes = gp.axes || [];
  const prevDown = prev.down || {};
  const down = {};
  const pressed = {}, released = {};
  const n = Math.max(btns.length, 16);
  for (let i = 0; i < n; i++) {
    const v = buttonValue(btns[i]);
    const d = (i === BTN.LT || i === BTN.RT) ? triggerDown(v, !!prevDown[i]) : v >= 0.5;
    const e = edge(prevDown[i], d);
    down[i] = e.down; pressed[i] = e.pressed; released[i] = e.released;
  }
  // analógico esquerdo também vira direcional digital (menus), com histerese
  const lx = Number(axes[0]) || 0, ly = Number(axes[1]) || 0;
  const stickDir = (val, was, neg) => { const a = neg ? -val : val; return was ? a > 0.35 : a > 0.55; };
  const sd = prev.stickDir || {};
  const stick = {
    left: stickDir(lx, sd.left, true), right: stickDir(lx, sd.right, false),
    up: stickDir(ly, sd.up, true), down: stickDir(ly, sd.down, false),
  };
  const move = applyStickCurve(radialDeadzone(lx, ly, MOVE_DEADZONE), moveCurve);
  const look = applyStickCurve(radialDeadzone(axes[2], axes[3], LOOK_DEADZONE), lookCurve);
  const active = move.mag > 0 || look.mag > 0 || Object.keys(down).some((k) => down[k]);
  return { down, pressed, released, stickDir: stick, prevStickDir: sd, move, look, active, kind: padKind(gp.id), index: gp.index };
}

// Direções de menu (D-pad ou analógico esquerdo) com repetição ao segurar.
export function menuDirections(st) {
  const sd = st.stickDir, ps = st.prevStickDir || {};
  const hit = (btn, dir) => !!st.pressed[btn] || (!!sd[dir] && !ps[dir]);
  return { up: hit(BTN.UP, 'up'), down: hit(BTN.DOWN, 'down'), left: hit(BTN.LEFT, 'left'), right: hit(BTN.RIGHT, 'right') };
}

// ---------------- runtime ----------------
export function createGamepad(hooks) {
  const H = hooks || {};
  let prev = null, padIndex = null, xUse = false, raf = 0, running = false;
  let sens = SENS_DEFAULT;
  try { sens = normSens(localStorage.getItem(SENS_KEY) ?? SENS_DEFAULT); } catch (e) { /* sem storage */ }
  const held = { fire: false, ads: false, jump: false, crouch: false, nade: false, use: false, revive: false, lb: false, score: false };
  const stats = { frames: 0, sent: 0 };

  function releaseHeld() {
    for (const k of Object.keys(held)) {
      if (!held[k]) continue;
      held[k] = false;
      if (k === 'fire') H.fire && H.fire(false);
      else if (k === 'ads') H.ads && H.ads(false);
      else if (k === 'score') H.score && H.score(false);
      else H.hold && H.hold(k, false);
    }
  }
  function setHold(name, on) {
    on = !!on;
    if (held[name] === on) return;
    held[name] = on;
    if (name === 'fire') H.fire && H.fire(on);
    else if (name === 'ads') H.ads && H.ads(on);
    else if (name === 'score') H.score && H.score(on);
    else H.hold && H.hold(name, on);
  }
  const tap = (code) => { stats.sent++; H.tap && H.tap(code); };

  function onConnect(gp) {
    padIndex = gp.index;
    prev = null;
    H.toast && H.toast('🎮 Controle conectado');
    H.status && H.status(true, padKind(gp.id));
  }
  function onDisconnect() {
    releaseHeld();
    padIndex = null; prev = null;
    H.lookStop && H.lookStop();
    H.toast && H.toast('🎮 Controle desconectado');
    H.status && H.status(false, null);
  }

  function playFrame(st, dt, ctx) {
    const B = BTN, p = st.pressed, r = st.released, d = st.down;
    // analógicos
    setMove(st.move.x, st.move.y);
    if (st.look.mag > 0) H.look && H.look(st.look.x, st.look.y, dt, sens);
    // gatilhos
    setHold('fire', d[B.RT]);
    setHold('ads', d[B.LT]);
    // segurar
    setHold('jump', d[B.A]);
    setHold('crouch', d[B.B] && ctx.alive);
    setHold('nade', d[B.RB]);
    setHold('score', d[B.BACK]);
    // X: interagir (segurar E: pegar, plantar, porta...) quando há algo, senão recarregar
    if (p[B.X]) { if (ctx.interact) { xUse = true; setHold('use', true); tap('KeyE'); } else { xUse = false; tap('KeyR'); } } // E no aperto: portas, loot e o pulo do avião do BR são no keydown
    if (!d[B.X] && held.use) { setHold('use', false); if (xUse) H.tapUp && H.tapUp('KeyE'); xUse = false; }
    // L3: reviver aliado caído (segurar) quando o modo tem isso; senão inspecionar a arma
    if (ctx.revive) { setHold('revive', d[B.L3]); }
    else { if (held.revive) setHold('revive', false); if (p[B.L3]) tap('KeyI'); }
    // toques
    if (p[B.A] && !ctx.alive) tap('Space'); // renascer
    if (p[B.Y]) H.swap && H.swap(1);
    if (p[B.R3]) tap('KeyV');
    if (p[B.START]) tap('Escape');
    // LB: poder do modo (Survival: segura, a compra da loja é segurar F)
    if (ctx.surv) setHold('lb', d[B.LB]);
    else if (held.lb) setHold('lb', false);
    if (p[B.LB] && !ctx.surv && !ctx.spectating) {
      if (ctx.br) tap('KeyQ');
      else if (ctx.inv) tap('KeyG');
      else tap('KeyF');
    }
    // D-pad
    const dirs = menuDirections(st);
    if (ctx.spectating) {
      if (p[B.LB] || dirs.left) tap('KeyQ');
      if (p[B.RB] || dirs.right) tap('KeyE');
      return;
    }
    if (dirs.up) tap('Digit1');
    if (dirs.right) tap('Digit2');
    if (dirs.down) tap('Digit3');
    if (dirs.left) tap(ctx.inv ? 'KeyX' : (ctx.comp ? 'Digit4' : 'Digit4'));
  }

  function menuFrame(st, ctx) {
    const B = BTN, p = st.pressed;
    const dirs = menuDirections(st);
    if (ctx.ui === 'class') {
      if (dirs.up || dirs.left) tap('ArrowUp');
      if (dirs.down || dirs.right) tap('ArrowDown');
      if (p[B.A] && !ctx.alive) tap('Space');
      if (p[B.B] || p[B.START]) tap('Escape');
      if (p[B.X]) tap('KeyU');
      return;
    }
    if (ctx.ui === 'pause') {
      if (dirs.up) tap('ArrowUp');
      if (dirs.down) tap('ArrowDown');
      if (p[B.A]) tap('Enter');
      if (p[B.B] || p[B.START] || p[B.BACK]) tap('Escape');
      return;
    }
    if (ctx.ui === 'softpause') { if (p[B.A] || p[B.B] || p[B.START]) H.resumeSoft && H.resumeSoft(); return; }
    // resultado / telas soltas: Start ou B voltam
    if (p[B.START] || p[B.B]) tap('Escape');
  }

  let lastMove = '0,0', engaged = false;
  function setMove(x, y) {
    const k = x + ',' + y;
    if (k === lastMove) return;
    lastMove = k;
    H.move && H.move(x, y);
  }
  function frame() {
    stats.frames++;
    const list = H.getGamepads ? H.getGamepads() : (navigator.getGamepads ? navigator.getGamepads() : []);
    let gp = null;
    if (padIndex != null && list) { const g = list[padIndex]; if (g && g.connected !== false) gp = g; }
    if (!gp) {
      const found = pickGamepad(list);
      if (found) { if (padIndex != null) releaseHeld(); onConnect(found); gp = found; }
      else if (padIndex != null) onDisconnect();
    }
    if (!gp) return;
    const st = readPad(gp, prev);
    const dt = H.dt ? H.dt() : 1 / 60;
    prev = st;
    const ctx = H.context ? H.context() : { ui: 'none' };
    if (ctx.ui === 'play') {
      if (ctx.typing) { releaseHeld(); setMove(0, 0); return; }
      playFrame(st, dt, ctx);
    } else {
      releaseHeld();
      setMove(0, 0);
      if (ctx.ui !== 'none' && ctx.ui !== 'menu') menuFrame(st, ctx);
    }
  }

  function loop() { if (!running) return; try { frame(); } catch (e) { /* nunca derruba o jogo */ } raf = requestAnimationFrame(loop); }
  function start() { if (running) return; running = true; raf = requestAnimationFrame(loop); }
  function stop() { running = false; cancelAnimationFrame(raf); }

  if (typeof addEventListener === 'function') {
    addEventListener('gamepadconnected', (e) => { if (padIndex == null && e.gamepad) onConnect(e.gamepad); });
    addEventListener('gamepaddisconnected', (e) => { if (e.gamepad && e.gamepad.index === padIndex) onDisconnect(); });
    addEventListener('blur', () => releaseHeld());
  }

  return {
    start, stop, frame, releaseHeld,
    get sens() { return sens; },
    setSens(v) { sens = normSens(v); try { localStorage.setItem(SENS_KEY, String(sens)); } catch (e) { /* sem storage */ } return sens; },
    get connected() { return padIndex != null; },
    held, stats,
  };
}
