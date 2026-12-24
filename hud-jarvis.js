// HUD opcional "Visor" (inspirado na visão holográfica de um capacete).
// Opcional: o HUD padrão (madeira de celeiro) continua sendo o padrão.
// Liga por Ajustes (menu ou pausa), por ?hud=jarvis / ?hud=padrao, e guarda a escolha em localStorage.
// Não altera a lógica do jogo: só lê o que o HUD atual já mostra e desenha uma camada por cima.
(() => {
  const KEY = 'docao.hud';
  const read = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const save = (v) => { try { localStorage.setItem(KEY, v); } catch (e) { /* sem storage */ } };
  let pref = read() === 'jarvis' ? 'jarvis' : 'padrao';
  try {
    const q = new URLSearchParams(location.search).get('hud');
    if (q === 'jarvis' || q === 'visor') { pref = 'jarvis'; save(pref); }
    else if (q === 'padrao' || q === '0' || q === 'off') { pref = 'padrao'; save(pref); }
  } catch (e) { /* sem URL */ }

  const body = document.body;
  const hud = document.getElementById('hud');
  if (!hud) return;

  // ---------- camada decorativa: moldura do visor + bússola ----------
  const layer = document.createElement('div');
  layer.id = 'jvLayer';
  layer.setAttribute('aria-hidden', 'true');
  // canto do visor (opção A): curva grande + curva interna fina + contorno escuro; detalhes âmbar da C
  const cornerSvg = (cls) => `<svg class="jv-corner ${cls}" viewBox="0 0 220 220" aria-hidden="true">` +
    '<path class="ol" d="M5 208 V125 A120 120 0 0 1 125 5 H208"/>' +
    '<path class="ln" d="M5 208 V125 A120 120 0 0 1 125 5 H208"/>' +
    '<path class="thin" d="M21 176 V125 A104 104 0 0 1 125 21 H176"/>' +
    '<path class="amb" d="M62 40 A120 120 0 0 1 104 9"/>' +
    '<path class="ambf" d="M196 9 L212 9 L212 25 Z"/>' +
    '</svg>';
  const ticks = (cls) => {
    let t = '';
    for (let i = 0; i < 9; i++) t += `<i class="${i % 2 ? 'sh' : ''}"></i>`;
    return `<div class="jv-ticks ${cls}">${t}</div>`;
  };
  layer.innerHTML = '<div class="jv-vig"></div>' + cornerSvg('tl') + cornerSvg('tr') + cornerSvg('bl') + cornerSvg('br') + ticks('l') + ticks('r') +
    '<div class="jv-compass"><div class="jv-compass-win"><div class="jv-compass-strip"></div></div><i class="jv-compass-mark"></i><b class="jv-compass-deg"></b></div>';
  body.appendChild(layer);

  // fita da bússola: 3 voltas para poder rolar sem emenda
  const PX = 3; // px por grau
  const strip = layer.querySelector('.jv-compass-strip');
  const degEl = layer.querySelector('.jv-compass-deg');
  {
    let html = '';
    for (let d = -360; d < 720; d += 5) {
      const n = ((d % 360) + 360) % 360;
      const major = n % 30 === 0;
      const card = { 0: 'N', 45: 'NE', 90: 'L', 135: 'SE', 180: 'S', 225: 'SO', 270: 'O', 315: 'NO' }[n];
      html += `<i class="${major ? 'maj' : ''}" style="left:${(d + 360) * PX}px"></i>`;
      if (major) html += `<span style="left:${(d + 360) * PX}px">${card || n}</span>`;
    }
    strip.innerHTML = html;
    strip.style.width = 1080 * PX + 'px';
  }

  // ---------- controles nos Ajustes (menu) e na pausa ----------
  const controls = [];
  const mkSelect = () => {
    const lab = document.createElement('label');
    lab.className = 'range-ticket jv-setting';
    lab.innerHTML = '<span class="field-caption">HUD da partida</span>' +
      '<select data-jv-hud aria-label="HUD da partida"><option value="padrao">Padrão (madeira de celeiro)</option><option value="jarvis">Visor holográfico (opcional)</option></select>' +
      '<small>O HUD padrão continua sendo o de sempre. O visor só muda o visual da partida.</small>';
    return lab;
  };
  const settings = document.getElementById('menu-settings');
  if (settings) {
    const gfx = settings.querySelector('.gfx-ticket');
    const el = mkSelect();
    if (gfx && gfx.parentNode) gfx.parentNode.insertBefore(el, gfx); else settings.appendChild(el);
    controls.push(el.querySelector('select'));
  }
  const pauseOpts = document.getElementById('pauseOptions');
  if (pauseOpts) {
    const lab = document.createElement('label');
    lab.className = 'checkline jv-pause';
    lab.innerHTML = '<input type="checkbox" data-jv-hud-toggle> <span>HUD visor holográfico <small>(opcional)</small></span>';
    const anchor = pauseOpts.querySelector('[data-reduced-anim]');
    const anchorLab = anchor && anchor.closest('label');
    if (anchorLab && anchorLab.parentNode) anchorLab.parentNode.insertBefore(lab, anchorLab.nextSibling); else pauseOpts.appendChild(lab);
    controls.push(lab.querySelector('input'));
  }
  const syncControls = () => {
    for (const c of controls) {
      if (c.tagName === 'SELECT') c.value = pref;
      else c.checked = pref === 'jarvis';
    }
  };
  for (const c of controls) {
    c.addEventListener('change', () => {
      pref = (c.tagName === 'SELECT' ? c.value === 'jarvis' : c.checked) ? 'jarvis' : 'padrao';
      save(pref);
      syncControls();
      apply();
    });
  }

  // ---------- estilo próprio (carregado uma vez) ----------
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = 'hud-jarvis.css?v=2';
  document.head.appendChild(css);

  // ---------- dados reais lidos do HUD atual ----------
  const $ = (id) => document.getElementById(id);
  const ammoInfo = document.createElement('div');
  ammoInfo.id = 'jvAmmoInfo';
  const gearLine = document.createElement('div');
  gearLine.id = 'jvGearLine';
  const br = $('bottomright');
  if (br) { br.appendChild(ammoInfo); br.appendChild(gearLine); }

  const isShown = (el) => !!el && !el.classList.contains('hidden') && getComputedStyle(el).display !== 'none';
  const SHORT = { rifle: 'Fuzil', pistol: 'Pistola', knife: 'Faca', sniper: 'Sniper' };
  const shortName = (slot) => {
    const k = (slot && slot.dataset.key) || '';
    if (SHORT[k]) return SHORT[k];
    const t = ((slot && slot.title) || '').replace(/\s+/g, ' ').trim();
    return t.split(' ')[0] || t;
  };

  let lastGear = '';
  function updateGear() {
    const parts = [];
    for (const [id, key] of [['slot1', '1'], ['slot2', '2'], ['slot3', '3']]) {
      const s = $(id);
      if (!s || s.classList.contains('hidden') || !s.dataset.key) continue;
      const nm = shortName(s);
      parts.push(`<span class="jv-w${s.classList.contains('active') ? ' on' : ''}"><b>${key}</b> ${nm}</span>`);
    }
    const extras = [];
    const nades = $('nades');
    if (nades && $('gear') && !$('gear').classList.contains('hidden')) {
      const cups = [...nades.querySelectorAll('.cupicon')];
      const left = cups.filter((c) => c.classList.contains('on')).length;
      extras.push(`<span class="jv-x"><b>Q</b> ${cups.length ? left : ''}</span>`);
    }
    const smoke = $('smokeN'), stun = $('stunN');
    if (smoke && isShown($('tac'))) extras.push(`<span class="jv-x"><b>4</b> ×${smoke.textContent.trim()}</span>`);
    if (stun && isShown($('tac'))) extras.push(`<span class="jv-x"><b>5</b> ×${stun.textContent.trim()}</span>`);
    const html = parts.join('<i>·</i>') + (extras.length ? '<i class="gap"></i>' + extras.join('') : '');
    if (html !== lastGear) { gearLine.innerHTML = html; lastGear = html; }
  }

  function updateHp() {
    const fill = $('hpfill');
    if (!fill || !hpbar) return;
    const w = fill.style.width || (fill.offsetWidth / Math.max(1, hpbar.clientWidth) * 100 + '%');
    if (hpbar.style.getPropertyValue('--jv-hp') !== w) hpbar.style.setProperty('--jv-hp', w);
    const pct = Math.max(0, Math.min(1, (parseFloat(w) || 0) / 100));
    const off = (RING_ARC * (1 - pct)).toFixed(2);
    if (hpFg.getAttribute('stroke-dashoffset') !== off) hpFg.setAttribute('stroke-dashoffset', off);
    const lbl = hpRing.querySelector('.lbl');
    if (lbl) lbl.style.display = hpbar.classList.contains('downed') ? 'none' : '';
  }

  let lastAmmo = '';
  function updateAmmo() {
    const mag = $('mag'), res = $('reserve');
    if (!mag) return;
    const m = mag.textContent.trim();
    const r = res ? res.textContent.trim() : '';
    const key = m + '|' + r;
    if (key === lastAmmo) return;
    lastAmmo = key;
    // barrinhas: só quando o pente é um número pequeno e conhecido
    const n = /^\d+$/.test(m) ? parseInt(m, 10) : -1;
    let bars = '';
    if (n >= 0 && n <= 40) for (let i = 0; i < n; i++) bars += '<i></i>';
    ammoInfo.innerHTML = bars;
    ammoInfo.classList.toggle('empty', !bars);
  }

  // vida: anel circular da opção A em volta do número real
  const hpbar = $('hpbar');
  const hpSeg = document.createElement('div');
  hpSeg.id = 'jvHpSegs';
  const RING_R = 54, RING_C = 2 * Math.PI * RING_R, RING_ARC = RING_C * 0.78;
  const hpRing = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  hpRing.id = 'jvHpRing';
  hpRing.setAttribute('viewBox', '0 0 140 140');
  hpRing.setAttribute('aria-hidden', 'true');
  {
    let tk = '';
    for (let i = 0; i <= 16; i++) {
      const a = (129.6 + (280.8 * i) / 16) * Math.PI / 180;
      const r1 = 63, r2 = i % 4 === 0 ? 69 : 67;
      tk += `<line x1="${(70 + r1 * Math.cos(a)).toFixed(1)}" y1="${(70 + r1 * Math.sin(a)).toFixed(1)}" x2="${(70 + r2 * Math.cos(a)).toFixed(1)}" y2="${(70 + r2 * Math.sin(a)).toFixed(1)}"/>`;
    }
    const arcLen = RING_C * 0.8;
    hpRing.innerHTML = `<circle class="out" cx="70" cy="70" r="63" stroke-dasharray="${arcLen.toFixed(2)} ${RING_C.toFixed(2)}" transform="rotate(126 70 70)"/>` +
      `<circle class="bg" cx="70" cy="70" r="${RING_R}" stroke-dasharray="${RING_ARC.toFixed(2)} ${RING_C.toFixed(2)}" transform="rotate(129.6 70 70)"/>` +
      `<circle class="fg" cx="70" cy="70" r="${RING_R}" stroke-dasharray="${RING_ARC.toFixed(2)} ${RING_C.toFixed(2)}" transform="rotate(129.6 70 70)"/>` +
      `<g class="tk">${tk}</g><text class="lbl" x="70" y="99" text-anchor="middle">VIDA</text>`;
  }
  if (hpbar) { hpbar.appendChild(hpSeg); hpbar.appendChild(hpRing); }
  const hpFg = hpRing.querySelector('.fg');

  function updateCompass() {
    const g = window.__docao;
    const cam = g && g.camera;
    if (!cam) return;
    const e = cam.matrixWorld.elements;
    // direção para onde a câmera olha = -Z da matriz
    const fx = -e[8], fz = -e[10];
    let deg = Math.atan2(fx, -fz) * 180 / Math.PI; // 0 = -Z, 90 = +X
    deg = ((deg % 360) + 360) % 360;
    const win = layer.querySelector('.jv-compass-win');
    const w = win.clientWidth || 360;
    strip.style.transform = `translateX(${(w / 2 - (deg + 360) * PX).toFixed(1)}px)`;
    const t = String(Math.round(deg) % 360).padStart(3, '0') + '°';
    if (degEl.textContent !== t) degEl.textContent = t;
  }

  function apply() {
    const g = window.__docao;
    const playing = !!g && (g.state === 'playing' || g.state === 'paused' || !hud.classList.contains('hidden'));
    const blocked = body.classList.contains('survmode');
    const on = pref === 'jarvis' && !blocked;
    body.classList.toggle('hud-jarvis', on);
    layer.hidden = !(on && !hud.classList.contains('hidden'));
    void playing;
  }

  let last = 0;
  function tick(ts) {
    apply();
    if (body.classList.contains('hud-jarvis') && !layer.hidden) {
      updateGear();
      updateAmmo();
      updateHp();
      if (ts - last > 40) { updateCompass(); last = ts; }
    }
    requestAnimationFrame(tick);
  }
  syncControls();
  apply();
  requestAnimationFrame(tick);
})();
