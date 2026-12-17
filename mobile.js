// Controles de toque do Docão Shooter (celular/tablet). Só liga quando o <head> do index.html marca window.__touchMode
// (tela de toque como ponteiro principal, ou ?touch=1). No desktop este arquivo não faz nada.
//
// Layout (deitado):  joystick flutuante na metade esquerda · arrastar na direita mira · botão ATIRA grande embaixo à direita
// · PULA / MIRA (zoom) / RECARREGA / TROCA ARMA / AGACHA em volta do ATIRA · botões do modo em coluna acima · pausa/placar/chat/tela cheia no topo.
// Os botões reaproveitam os mesmos caminhos do teclado e do mouse (eventos sintéticos), então toda regra do jogo continua valendo.
(function () {
  if (!window.__touchMode) return;
  const $ = (id) => document.getElementById(id);
  const canvas = $('game');
  const T = () => window.__touch || null;
  const CODE_KEY = { KeyW: 'w', KeyA: 'a', KeyS: 's', KeyD: 'd', KeyR: 'r', KeyQ: 'q', KeyV: 'v', KeyF: 'f', KeyE: 'e', KeyB: 'b', KeyG: 'g', KeyX: 'x', KeyZ: 'z', KeyC: 'c', KeyL: 'l', KeyT: 't', KeyP: 'p', Space: ' ', Tab: 'Tab', Escape: 'Escape', ShiftLeft: 'Shift', Digit1: '1', Digit2: '2', Digit3: '3' };
  const key = (code, down) => document.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, key: CODE_KEY[code] || code, bubbles: true, cancelable: true }));
  const MIN_HOLD = 70; // o jogo lê várias teclas por quadro: um toque mais curto que isso poderia passar batido
  const heldKeys = new Map();
  function keyDown(code) { if (heldKeys.has(code)) return; heldKeys.set(code, performance.now()); key(code, true); }
  function keyUp(code) {
    if (!heldKeys.has(code)) return;
    const wait = Math.max(0, MIN_HOLD - (performance.now() - heldKeys.get(code)));
    heldKeys.delete(code);
    if (wait) setTimeout(() => key(code, false), wait); else key(code, false);
  }
  const keyTap = (code) => { key(code, true); setTimeout(() => key(code, false), MIN_HOLD); };
  const mouse = (type, button) => {
    const ev = new MouseEvent(type, { button, buttons: type === 'mousedown' ? (button === 2 ? 2 : 1) : 0, bubbles: true, cancelable: true });
    (type === 'mousedown' ? canvas : document).dispatchEvent(ev);
  };
  // giro de câmera: o mesmo caminho do mouse (mousemove), marcado como toque; passos de até ~90 px pra não bater no filtro de saltos
  function look(dx, dy) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 90));
    for (let i = 0; i < n; i++) { const ev = new Event('mousemove'); ev.movementX = dx / n; ev.movementY = dy / n; ev.touchLook = true; document.dispatchEvent(ev); }
  }
  const wheel = (dir) => document.dispatchEvent(new WheelEvent('wheel', { deltaY: dir * 100, bubbles: true, cancelable: true }));

  // ---------- estrutura ----------
  const zones = document.createElement('div'); zones.id = 'tzones';
  zones.innerHTML = '<div id="tzMove"></div><div id="tzLook"></div><div id="tjoy" class="idle"><i></i><b></b></div>';
  canvas.insertAdjacentElement('afterend', zones); // antes do #hud: os botões do HUD (Renascer, classes) ficam por cima das zonas
  const ui = document.createElement('div'); ui.id = 'tui';
  ui.innerHTML = '<div id="tTop"></div><div id="tSide"></div><div id="tMain"></div>';
  document.body.appendChild(ui);
  const rot = document.createElement('div'); rot.id = 'trot'; rot.hidden = true;
  rot.innerHTML = '<div class="trot-card"><div class="trot-phone"></div><h2>Gire o celular</h2><p>O Docão Shooter se joga com o celular deitado.<br>Vira ele de lado pra voltar pra partida.</p></div>';
  document.body.appendChild(rot);
  const fsMenu = document.createElement('button'); fsMenu.id = 'tFsMenu'; fsMenu.type = 'button'; fsMenu.textContent = '⛶ Tela cheia'; fsMenu.hidden = true;
  document.body.appendChild(fsMenu);

  // ---------- botões ----------
  const btns = {};
  function addButton(host, id, label, cls, h) {
    const b = document.createElement('button'); b.type = 'button'; b.id = 'tb_' + id; b.className = 'tbtn ' + (cls || '');
    b.innerHTML = label; b.hidden = true; b.setAttribute('aria-label', id);
    let pid = null;
    const press = (ev) => { ev.preventDefault(); if (pid !== null) return; pid = ev.pointerId; try { b.setPointerCapture(pid); } catch (e) { /* sem capture */ } b.classList.add('on'); if (h.down) h.down(ev); if (h.tap && !h.down) h.tap(ev); };
    const release = (ev) => { if (ev.pointerId !== pid) return; pid = null; b.classList.remove('on'); if (h.up) h.up(ev); };
    b.addEventListener('pointerdown', press);
    b.addEventListener('pointerup', release);
    b.addEventListener('pointercancel', release);
    if (h.move) b.addEventListener('pointermove', (ev) => { if (ev.pointerId === pid) h.move(ev); });
    b.addEventListener('contextmenu', (e) => e.preventDefault());
    b.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
    host.appendChild(b); btns[id] = { el: b, h, release: () => { if (pid !== null) { const p = pid; pid = null; b.classList.remove('on'); if (h.up) h.up({ pointerId: p }); } } };
    return b;
  }
  const holdKey = (code) => ({ down: () => keyDown(code), up: () => keyUp(code) });
  const tapKey = (code) => ({ tap: () => keyTap(code) });
  const LOOK_K = 2.4; // px do dedo → "movimento do mouse" (o jogo ainda multiplica pela sensibilidade dos Ajustes)
  const main = $('tMain'), side = $('tSide'), top = $('tTop');

  // atira: segurar dispara; arrastar o dedo em cima do botão também mira
  let fireLast = null;
  addButton(main, 'fire', '<span>ATIRA</span>', 'fire', {
    down: (ev) => { fireLast = { x: ev.clientX, y: ev.clientY }; mouse('mousedown', 0); },
    up: () => { fireLast = null; mouse('mouseup', 0); },
    move: (ev) => { if (!fireLast) return; look((ev.clientX - fireLast.x) * LOOK_K, (ev.clientY - fireLast.y) * LOOK_K); fireLast = { x: ev.clientX, y: ev.clientY }; },
  });
  addButton(main, 'jump', '<span>PULA</span>', 'jump', holdKey('Space'));
  // mira (botão direito): arma de fogo = liga/desliga com um toque; faca, sabre e escudo = segura (é a estocada/defesa)
  let adsOn = false, rmbHeld = false;
  const setAds = (on) => { if (on === adsOn) return; adsOn = on; mouse(on ? 'mousedown' : 'mouseup', 2); btns.ads.el.classList.toggle('lock', on); };
  addButton(main, 'ads', '<span>MIRA</span>', 'ads', {
    down: () => { const c = T() && T().ctx(); if (c && c.melee) { rmbHeld = true; setAds(true); } else setAds(!adsOn); },
    up: () => { if (rmbHeld) { rmbHeld = false; setAds(false); } },
  });
  addButton(main, 'reload', '<span>RECARREGA</span>', 'reload', tapKey('KeyR'));
  addButton(main, 'swap', '<span>TROCA<br>ARMA</span>', 'swap', { tap: () => { const c = T() && T().ctx(); if (c && c.gunner) { gunnerNext = gunnerNext === 'Digit1' ? 'Digit2' : 'Digit1'; keyTap(gunnerNext); } else wheel(1); } });
  let gunnerNext = 'Digit2';
  let crouchOn = false;
  const setCrouch = (on) => { if (on === crouchOn) return; crouchOn = on; key('ShiftLeft', on); btns.crouch.el.classList.toggle('lock', on); };
  addButton(main, 'crouch', '<span>AGACHA</span>', 'crouch', { tap: () => setCrouch(!crouchOn) });

  // coluna de apoio (mostra só o que existe no modo)
  addButton(side, 'nade', '<span>🧨<small>GRANADA</small></span>', 'sm', holdKey('KeyQ'));
  addButton(side, 'knife', '<span>🔪<small>FACA</small></span>', 'sm', tapKey('KeyV'));
  addButton(side, 'streak', '<span>⭐<small>RECOMP.</small></span>', 'sm', tapKey('KeyF'));
  addButton(side, 'use', '<span>✋<small>USAR</small></span>', 'sm', holdKey('KeyE'));
  addButton(side, 'hswap', '<span>🔁<small>TROCAR</small></span>', 'sm', tapKey('KeyE'));
  addButton(side, 'hrot', '<span>↻<small>GIRAR</small></span>', 'sm', tapKey('KeyR'));
  addButton(side, 'hlock', '<span>🔒<small>TRAVAR</small></span>', 'sm', tapKey('KeyL'));
  addButton(side, 'power', '<span>⚡<small>PODER</small></span>', 'sm', tapKey('KeyG'));
  addButton(side, 'brpow', '<span>✨<small>PODER</small></span>', 'sm brpow', tapKey('KeyQ')); // BR: poder raro do baú (Q)
  addButton(side, 'xswap', '<span>⇄<small>TROCA</small></span>', 'sm', tapKey('KeyX'));
  addButton(side, 'panel', '<span>🎒<small>ARMAS</small></span>', 'sm', tapKey('KeyB'));
  addButton(side, 'dance', '<span>💃<small>DANÇA</small></span>', 'sm', tapKey('KeyB'));
  addButton(side, 'special', '<span>✨<small>ESPECIAL</small></span>', 'sm', tapKey('KeyZ'));
  addButton(side, 'dash', '<span>💨<small>INVESTIDA</small></span>', 'sm', tapKey('KeyC'));
  addButton(side, 'exit', '<span>⏏<small>SAIR</small></span>', 'sm', tapKey('KeyF'));
  addButton(side, 'prev', '<span>◀<small>ANTERIOR</small></span>', 'sm', tapKey('KeyQ'));
  addButton(side, 'next', '<span>▶<small>PRÓXIMO</small></span>', 'sm', tapKey('KeyE'));

  // topo: pausa · placar (segura) · chat · tela cheia
  addButton(top, 'pause', '⏸', 'top', tapKey('Escape'));
  addButton(top, 'tab', '📋', 'top', holdKey('Tab'));
  addButton(top, 'chat', '💬', 'top', tapKey('KeyT'));
  const fsOk = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  async function toggleFs() {
    const el = document.documentElement;
    try {
      if (document.fullscreenElement || document.webkitFullscreenElement) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
      const req = el.requestFullscreen || el.webkitRequestFullscreen;
      if (req) await req.call(el, { navigationUI: 'hide' });
      try { if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape'); } catch (e) { /* nem todo navegador deixa travar */ }
    } catch (e) { /* recusou: sem problema */ }
  }
  addButton(top, 'fs', '⛶', 'top', { tap: toggleFs });
  fsMenu.addEventListener('click', toggleFs);

  // as 3 armas do HUD viram botões de toque (1, 2, 3)
  const slots = $('slots');
  if (slots) slots.addEventListener('pointerdown', (ev) => {
    const el = ev.target.closest('.slot'); if (!el) return;
    const n = el.id && el.id.replace('slot', ''); if (!/^[1-3]$/.test(n)) return;
    ev.preventDefault(); keyTap('Digit' + n);
  });

  // ---------- joystick flutuante ----------
  const joy = $('tjoy'), zMove = $('tzMove'), zLook = $('tzLook');
  const mv = { id: null, ox: 0, oy: 0, vx: 0, vy: 0 };
  const R = () => Math.max(40, Math.min(70, innerHeight * 0.15));
  const moveKeys = { KeyW: false, KeyS: false, KeyA: false, KeyD: false };
  function setMoveKeys(w, s, a, d) {
    const want = { KeyW: w, KeyS: s, KeyA: a, KeyD: d };
    for (const k in want) if (want[k] !== moveKeys[k]) { moveKeys[k] = want[k]; key(k, want[k]); }
  }
  function joyShow(x, y) { joy.style.left = x + 'px'; joy.style.top = y + 'px'; joy.classList.remove('idle'); joy.classList.add('live'); }
  function joyKnob(dx, dy) { joy.lastElementChild.style.transform = `translate(${dx}px,${dy}px)`; }
  function joyEnd() { mv.id = null; mv.vx = mv.vy = 0; setMoveKeys(false, false, false, false); joy.classList.remove('live'); joy.classList.add('idle'); joy.style.left = joy.style.top = ''; joyKnob(0, 0); }
  zMove.addEventListener('pointerdown', (ev) => {
    ev.preventDefault(); if (mv.id !== null) return;
    mv.id = ev.pointerId; try { zMove.setPointerCapture(ev.pointerId); } catch (e) { /* sem capture */ }
    const r = R(); mv.ox = Math.max(r + 8, Math.min(innerWidth * 0.5 - r, ev.clientX)); mv.oy = Math.max(r + 8, Math.min(innerHeight - r - 8, ev.clientY));
    joyShow(mv.ox, mv.oy);
  });
  zMove.addEventListener('pointermove', (ev) => {
    if (ev.pointerId !== mv.id) return;
    const r = R(); let dx = ev.clientX - mv.ox, dy = ev.clientY - mv.oy; const len = Math.hypot(dx, dy);
    if (len > r) { // arrastou além do anel: o centro acompanha o dedo (não precisa voltar pro meio pra virar)
      const k = (len - r) / len; mv.ox += dx * k; mv.oy += dy * k; dx = ev.clientX - mv.ox; dy = ev.clientY - mv.oy; joyShow(mv.ox, mv.oy);
    }
    mv.vx = dx / r; mv.vy = dy / r; joyKnob(dx, dy);
    const m = Math.hypot(mv.vx, mv.vy), dead = 0.28;
    if (m < dead) { setMoveKeys(false, false, false, false); return; }
    const nx = mv.vx / m, ny = mv.vy / m, th = 0.38; // diagonal quando os dois eixos passam de ~22°
    setMoveKeys(ny < -th, ny > th, nx < -th, nx > th);
  });
  const moveUp = (ev) => { if (ev.pointerId === mv.id) joyEnd(); };
  zMove.addEventListener('pointerup', moveUp); zMove.addEventListener('pointercancel', moveUp);

  // ---------- arrastar pra olhar ----------
  const lk = { id: null, x: 0, y: 0 };
  zLook.addEventListener('pointerdown', (ev) => {
    ev.preventDefault(); if (lk.id !== null) return;
    lk.id = ev.pointerId; lk.x = ev.clientX; lk.y = ev.clientY; try { zLook.setPointerCapture(ev.pointerId); } catch (e) { /* sem capture */ }
  });
  zLook.addEventListener('pointermove', (ev) => {
    if (ev.pointerId !== lk.id) return;
    const evs = ev.getCoalescedEvents ? ev.getCoalescedEvents() : [ev];
    let dx = 0, dy = 0, px = lk.x, py = lk.y;
    for (const e of (evs.length ? evs : [ev])) { dx += e.clientX - px; dy += e.clientY - py; px = e.clientX; py = e.clientY; }
    lk.x = px; lk.y = py;
    look(dx * LOOK_K, dy * LOOK_K);
  });
  const lookUp = (ev) => { if (ev.pointerId === lk.id) lk.id = null; };
  zLook.addEventListener('pointerup', lookUp); zLook.addEventListener('pointercancel', lookUp);
  for (const z of [zMove, zLook]) { z.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false }); z.addEventListener('contextmenu', (e) => e.preventDefault()); }

  // ---------- sem zoom/rolagem acidental ----------
  for (const t of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(t, (e) => e.preventDefault());
  let lastEnd = 0;
  document.addEventListener('touchend', (e) => { const n = Date.now(); if (n - lastEnd < 320 && document.documentElement.classList.contains('t-play')) e.preventDefault(); lastEnd = n; }, { passive: false }); // duplo toque
  document.addEventListener('touchmove', (e) => { if (document.documentElement.classList.contains('t-play') && !e.target.closest('input,textarea,select,.chatlog,#tabboard,#deathpick,[data-scroll]')) e.preventDefault(); }, { passive: false });

  // ---------- visibilidade conforme o estado ----------
  const mql = matchMedia('(orientation: portrait)');
  let wake = null;
  function releaseAll() {
    joyEnd(); lk.id = null; fireLast = null;
    for (const id in btns) btns[id].release();
    setAds(false); setCrouch(false);
    for (const code of [...heldKeys.keys()]) keyUp(code);
  }
  const vis = (id, on) => { const b = btns[id].el; if (b.hidden === on) b.hidden = !on; };
  let lastKey = '';
  function refresh() {
    const t = T(); if (!t) return;
    const c = t.ctx();
    const portrait = mql.matches;
    const playing = c.state === 'playing';
    const root = document.documentElement;
    if (portrait && c.inGame) { rot.hidden = false; if (playing) keyTap('Escape'); } else rot.hidden = true; // virou em pé no meio da partida: pausa
    const live = playing && !portrait && !c.panel;
    root.classList.toggle('t-play', live);
    root.classList.toggle('t-ingame', c.inGame);
    const guided = c.guided;
    const play = live && c.alive;
    const k = [live, c.alive, guided, c.melee, c.hider, c.inv, c.hist, c.bomb, c.comp, c.saber, c.killcam, c.gunner, c.ac130, c.predator, c.surv, c.training, c.pit, c.explore, c.gf, c.down].join();
    // joystick e arrasto só valem com a partida rodando e o jogador vivo (morto: kill cam sem joystick)
    zones.classList.toggle('on', live);
    zMove.style.display = live && c.alive && !guided ? '' : 'none';
    if (!(live && c.alive && !guided) && mv.id !== null) joyEnd();
    vis('fire', play && !c.hider);
    vis('jump', play && !guided);
    { const jb = btns.jump && btns.jump.el.querySelector('span'), air = document.body.dataset.brAir, lab = air === 'plane' ? 'SALTA' : air === 'air' ? 'PARAQUEDAS' : 'PULA'; if (jb && jb.textContent !== lab) jb.textContent = lab; } // BR: saltar do avião / abrir e fechar o paraquedas
    vis('ads', play && !guided && !c.hider);
    vis('reload', play && !guided && !c.hider);
    vis('swap', play && !c.predator && !c.hider);
    vis('crouch', play && !guided);
    vis('nade', play && !guided && !c.hider && !c.gf);
    vis('knife', play && !guided && !c.hider && !c.gf);
    vis('streak', play && !guided && !c.inv && !c.hider);
    const streakLab = btns.streak.el.querySelector('small');
    if (streakLab) { const want = c.comp ? 'TROCA' : 'RECOMP.'; if (streakLab.textContent !== want) streakLab.textContent = want; }
    vis('use', play && !guided && (c.surv || c.bomb || c.comp || c.inv || c.hist));
    vis('hswap', play && c.hider); vis('hrot', play && c.hider); vis('hlock', play && c.hider);
    vis('power', play && !guided && (c.inv || c.hist || c.comp));
    vis('brpow', play && !guided && !!c.brPower);
    if (c.brPower) { const ic = btns.brpow.el.querySelector('span'), pw = window.__docao && window.__docao.brPowers && window.__docao.brPowers.slot(), want = pw ? ({ venom: '👅', teia: '🕸️', ciclope: '🕶️', thanos: '🧤' }[pw.id] || '✨') : '✨'; if (ic && ic.dataset.ic !== want) { ic.dataset.ic = want; ic.innerHTML = want + '<small>PODER</small>'; } }
    vis('xswap', play && !guided && (c.inv || c.comp));
    vis('panel', playing && !portrait && ((c.killcam && !c.alive && !c.comp) || (play && (c.inv || c.bomb || c.comp))));
    vis('dance', play && !guided && !c.inv && !c.bomb && !c.comp && !c.hider && !c.training);
    vis('special', play && c.saber); vis('dash', play && c.saber);
    vis('exit', play && guided);
    vis('prev', live && !c.alive && (c.gf || c.comp)); vis('next', live && !c.alive && (c.gf || c.comp));
    for (const id of ['pause', 'tab']) vis(id, c.inGame && !portrait && c.state === 'playing');
    vis('chat', c.online && c.inGame && !portrait && c.state === 'playing');
    vis('fs', fsOk && c.inGame && !portrait && c.state === 'playing');
    const otherOverlay = !!document.querySelector('.overlay:not(.hidden):not(#menu):not(#pause)');
    fsMenu.hidden = !(fsOk && (c.state === 'menu' || c.state === 'paused') && !otherOverlay && !portrait) || !!(document.fullscreenElement || document.webkitFullscreenElement);
    if (!live && lastKey.charAt(0) === 't') releaseAll(); // saiu da partida: solta tudo (tecla presa, mira ligada, joystick)
    if (live && wake === null && navigator.wakeLock) { wake = false; navigator.wakeLock.request('screen').then((w) => { wake = w; w.addEventListener('release', () => { wake = null; }); }).catch(() => { wake = null; }); }
    lastKey = (live ? 't' : 'f') + k;
  }
  setInterval(refresh, 100);
  document.addEventListener('visibilitychange', () => { if (document.hidden) releaseAll(); else if (wake !== null && wake !== false) wake = null; });
  addEventListener('blur', releaseAll);
  addEventListener('orientationchange', () => setTimeout(refresh, 150));
  mql.addEventListener && mql.addEventListener('change', refresh);
  window.__touchUi = { refresh, releaseAll };
})();
