// Banco de samples do jogo (assets/audio/sfx.ogg, um sprite só — ver tools/build-sfx-assets.py).
// - O arquivo é baixado logo no carregamento e decodificado quando o áudio liga (sem AudioContext antes do gesto).
// - play() devolve false se o sample ainda não está pronto: quem chama toca o som sintetizado de reserva.
// - Cada som tem variações (nunca repete a mesma seguida), pitch e ganho levemente aleatórios.
// - Limite de vozes por som e no total: o mais velho é cortado com fade (minigun não empilha 80 tiros).
// - Nivelamento: o manifesto traz a loudness de cada variação; o banco aplica o ganho até o alvo da categoria.
// - 3D: spatial(pos) devolve uma entrada com PannerNode (HRTF no desktop), filtro de distância e oclusão.
import { SFX } from './sfx-manifest.js';
import { noteAudio } from './audio.js';

const URL_SFX = './assets/audio/sfx.ogg?v=2';
// Alvo (LUFS momentânea máx., saída estéreo, sliders no máximo) por categoria. O master do jogo (0,4) já é compensado.
export const TARGET = {
  'shot-heavy': -15, 'shot-shotgun': -17, 'shot-rifle': -18.5, 'shot-pistol': -20, 'shot-smg': -20.5, 'shot-minigun': -24,
  tail: -26, reload: -29, step: -30, jump: -32, land: -26, dry: -28, hit: -24, headshot: -21, ui: -30,
  'crate-tick': -32, 'crate-reveal': -27, knife: -24, boom: -15, launch: -16,
  // armas de brinquedo, escudo, choque, granadas, sabre (mesmos alvos que o sintetizado tinha)
  'shot-besta': -22, 'shot-arco': -22, 'shot-estilingue': -26, estica: -38, splat: -28, 'shot-disco': -22, 'shot-ray': -22,
  'ray-hit': -26, 'ray-bounce': -30, blaster: -28, 'shot-milho': -22, pipoca: -28, 'shot-saco': -24, 'gift-jingle': -30,
  tampa: -26, 'tampa-bash': -24, 'tampa-break': -22, zap: -24, stake: -28, wallpen: -28, toss: -30, bounce: -32, pop: -26,
  'crack-sniper': -25, 'crack-canhao': -24, 'crack-carabina': -26, 'mg-start': -30, 'mg-stop': -30, steam: -28, thump: -26, 'launch-hiss': -34,
  'saber-hum': -39, 'saber-swing': -25, 'saber-clash': -23, 'saber-parry': -27, 'saber-parry2': -23, 'saber-dash': -27,
  'saber-spin': -27, 'saber-throw': -27, 'saber-catch': -29, 'saber-spinhit': -25,
};
const CAT = (id) => {
  if (id in TARGET) return id;
  if (id === 'shot-shotgun' || id === 'shot-semi') return 'shot-shotgun';
  if (id === 'shot-lmg' || id === 'shot-rifle' || id === 'shot-commando' || id === 'shot-revolver' || id === 'shot-revolver2') return 'shot-rifle';
  if (id === 'shot-minigun') return 'shot-minigun';
  if (id === 'shot-smg' || id === 'shot-p90' || id === 'shot-famas' || id === 'shot-prego') return 'shot-smg';
  if (id.startsWith('shot-')) return 'shot-pistol';
  if (id.startsWith('tail-')) return 'tail';
  if (id.startsWith('rl-')) return 'reload';
  if (id.startsWith('step-')) return 'step';
  if (id.startsWith('knife-')) return 'knife';
  if (id.startsWith('ui-')) return 'ui';
  if (id === 'boom' || id === 'boom-low') return 'boom';
  if (id === 'dry-fire') return 'dry';
  if (id === 'crate-tick') return 'crate-tick';
  if (id.startsWith('crate-')) return 'crate-reveal';
  return id in TARGET ? id : 'ui';
};
// Ajuste fino por som (dB) por cima do alvo da categoria
const TRIM = {
  'shot-famas': 1, 'shot-prego': -2, 'shot-p90': -1, 'shot-shotgun': 2, 'shot-semi': 2, 'tail-shotgun': 2, 'shot-minigun': -2,
  'boom-low': -3, 'rl-pump': 0.5, 'rl-ray': -2, 'tail-rifle': 1, 'crate-chips': -2, land: -2.5, 'knife-draw': -5, hit: -2,
};
// Vozes simultâneas por som
const LIMIT = { pipoca: 6, 'shot-milho': 6, 'shot-ray': 5, zap: 3, wallpen: 4, thump: 6, 'saber-swing': 3, 'saber-clash': 3, 'shot-minigun': 6, 'shot-smg': 6, 'shot-p90': 6, 'shot-famas': 5, 'shot-lmg': 5, 'tail-smg': 3, 'tail-rifle': 4, 'tail-pistol': 3, 'tail-shotgun': 3, 'crate-tick': 3, hit: 3, headshot: 2, 'ui-click': 2 };
const DEFAULT_LIMIT = 4, GLOBAL_LIMIT = 48;
const MASTER_GAIN = 0.4; // os samples entram no master do jogo, como o sintetizado

let raw = null, rawP = null;
function fetchRaw() {
  if (rawP || typeof fetch === 'undefined') return rawP;
  rawP = fetch(URL_SFX).then((r) => (r.ok ? r.arrayBuffer() : null)).then((b) => { raw = b; return b; }).catch(() => null);
  return rawP;
}
if (typeof window !== 'undefined' && !window.__noSfxPrefetch) fetchRaw();

export function createSfxBank() {
  let ctx = null, out = null, buf = null, decoding = false, failed = false;
  const last = {};           // última variação tocada por som
  const voices = new Map();  // id -> [{src, g, t}]
  let alive = 0;
  const emitters = new Map(); // chave (objeto de posição) -> emissor 3D reaproveitado
  let occTest = null, occBudget = 0, lastSweep = 0;
  const touch = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

  function decode(c) {
    if (buf || decoding || failed || !c) return;
    const go = (b) => {
      if (!b) { failed = true; return; }
      decoding = true;
      const copy = b.slice(0);
      const ok = (ab) => { buf = ab; decoding = false; noteAudio('sfx-bank', 'decoded'); };
      const bad = () => { decoding = false; failed = true; };
      try { const p = c.decodeAudioData(copy, ok, bad); if (p && p.catch) p.catch(bad); } catch (e) { bad(); }
    };
    if (raw) go(raw); else { const p = fetchRaw(); if (p) p.then(go); else failed = true; }
  }

  function bind(c, dest) { ctx = c; out = dest; decode(c); }
  // Injeção direta (medição offline / testes)
  function inject(c, dest, audioBuffer) { ctx = c; out = dest; buf = audioBuffer; }
  const ready = () => !!(ctx && out && buf);
  const has = (id) => !!SFX[id];

  function gainFor(id, entry) {
    const t = TARGET[CAT(id)] ?? -24;
    return Math.pow(10, (t + (TRIM[id] || 0) - entry.m) / 20) / MASTER_GAIN;
  }

  function pick(id) {
    const list = SFX[id]; if (!list || !list.length) return -1;
    if (list.length === 1) return 0;
    let i = (Math.random() * list.length) | 0;
    if (i === last[id]) i = (i + 1 + ((Math.random() * (list.length - 1)) | 0)) % list.length;
    last[id] = i; return i;
  }

  function steal(id) {
    const lim = LIMIT[id] ?? DEFAULT_LIMIT;
    const arr = voices.get(id) || [];
    const now = ctx.currentTime;
    while (arr.length >= lim || (alive >= GLOBAL_LIMIT && arr.length)) {
      const v = arr.shift(); alive--;
      try { v.g.gain.cancelScheduledValues(now); v.g.gain.setTargetAtTime(0, now, 0.012); v.src.stop(now + 0.06); } catch (e) { /* já parou */ }
    }
    voices.set(id, arr);
    return arr;
  }

  // opts: vol (0..1+), delay (s), rate (multiplicador), pitch (± fração aleatória, padrão 0,04),
  //       jitter (± dB aleatório, padrão 1,5), out (nó de saída, ex. emissor 3D), lp (Hz), variant
  function play(id, opts = {}) {
    if (!ready()) return false;
    const list = SFX[id]; if (!list) return false;
    const vol = opts.vol == null ? 1 : +opts.vol;
    if (!(vol > 0.005)) return true; // inaudível: conta como tocado
    const i = opts.variant != null ? Math.min(list.length - 1, opts.variant) : pick(id);
    const e = list[i];
    try {
      const arr = steal(id);
      const t = ctx.currentTime + Math.max(0, +opts.delay || 0);
      const pj = opts.pitch == null ? 0.04 : opts.pitch;
      const rate = (opts.rate || 1) * (1 + (Math.random() * 2 - 1) * pj);
      const jit = opts.jitter == null ? 1.5 : opts.jitter;
      const g = ctx.createGain();
      g.gain.value = gainFor(id, e) * vol * Math.pow(10, ((Math.random() * 2 - 1) * jit) / 20);
      const src = ctx.createBufferSource(); src.buffer = buf; src.playbackRate.value = rate;
      let head = src;
      if (opts.lp && opts.lp < 18000) {
        const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = opts.lp; src.connect(f); head = f;
      }
      head.connect(g); g.connect(opts.out || out);
      src.start(t, e.o, e.d);
      const end = t + e.d / rate + 0.05;
      const rec = { src, g, end }; arr.push(rec); alive++;
      src.onended = () => {
        const k = arr.indexOf(rec); if (k >= 0) { arr.splice(k, 1); alive--; } // roubada já saiu da lista
        try { g.disconnect(); } catch (er) { /* solto */ }
      };
      noteAudio(undefined, 'sample');
      return true;
    } catch (er) { return false; }
  }

  // ---------------- 3D ----------------
  // O volume por distância continua sendo o do jogo (passos somem em 18 m etc.): o panner só dá direção
  // (rolloff 0). Por cima: filtro de ar (longe = mais abafado) e oclusão (parede no meio = abafa e baixa).
  function setOcclusionTest(fn) { occTest = fn; }
  function listen(cam) {
    if (!ctx || !cam) return;
    const L = ctx.listener; if (!L) return;
    const p = cam.position, m = cam.matrixWorld && cam.matrixWorld.elements;
    let fx = 0, fy = 0, fz = -1, ux = 0, uy = 1, uz = 0;
    if (m) { fx = -m[8]; fy = -m[9]; fz = -m[10]; ux = m[4]; uy = m[5]; uz = m[6]; }
    try {
      if (L.positionX) {
        L.positionX.value = p.x; L.positionY.value = p.y; L.positionZ.value = p.z;
        L.forwardX.value = fx; L.forwardY.value = fy; L.forwardZ.value = fz;
        L.upX.value = ux; L.upY.value = uy; L.upZ.value = uz;
      } else { L.setPosition(p.x, p.y, p.z); L.setOrientation(fx, fy, fz, ux, uy, uz); }
    } catch (e) { /* listener sem suporte: fica estéreo */ }
    listen.p = p;
    occBudget = 24; // testes de oclusão por quadro
    const now = ctx.currentTime;
    if (now - lastSweep > 1) {
      lastSweep = now;
      for (const [k, em] of emitters) if (em.until < now) { try { em.panner.disconnect(); em.lp.disconnect(); em.g.disconnect(); } catch (e) { /* solto */ } emitters.delete(k); }
    }
  }
  // Loop contínuo (zumbido do sabre). Devolve {set(vol, rate), stop()} ou null se ainda não carregou.
  function loop(id, opts = {}) {
    if (!ready()) return null;
    const list = SFX[id]; if (!list || !list.length) return null;
    const e = list[0];
    try {
      const g = ctx.createGain(); const base = gainFor(id, e);
      const vol0 = opts.vol == null ? 1 : +opts.vol;
      const now = ctx.currentTime;
      g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(base * vol0, now + 0.06);
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; src.loopStart = e.o; src.loopEnd = e.o + e.d;
      src.playbackRate.value = opts.rate || 1;
      src.connect(g); g.connect(opts.out || out);
      src.start(now, e.o);
      noteAudio(undefined, 'loop');
      let dead = false;
      return {
        set(vol, rate) {
          if (dead) return; const t = ctx.currentTime;
          try { g.gain.setTargetAtTime(base * vol, t, 0.06); if (rate) src.playbackRate.setTargetAtTime(rate, t, 0.08); } catch (er) { /* sem ajuste */ }
        },
        stop() {
          if (dead) return; dead = true; const t = ctx.currentTime;
          try { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.04); src.stop(t + 0.2); } catch (er) { /* já parou */ }
          src.onended = () => { try { g.disconnect(); } catch (er) { /* solto */ } };
        },
      };
    } catch (er) { return null; }
  }
  function spatial(pos, dest, hold = 5) {
    if (!ctx || !pos || !dest) return null;
    const now = ctx.currentTime;
    let em = emitters.get(pos);
    try {
      if (!em) {
        const panner = ctx.createPanner();
        panner.panningModel = touch ? 'equalpower' : 'HRTF';
        panner.distanceModel = 'inverse'; panner.refDistance = 1; panner.rolloffFactor = 0; panner.maxDistance = 10000;
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 18000;
        const g = ctx.createGain(); g.gain.value = 1;
        panner.connect(lp); lp.connect(g); g.connect(dest);
        em = { panner, lp, g, until: 0, occT: -1, occ: false };
        emitters.set(pos, em);
      }
      em.until = now + hold;
      const y = (pos.y || 0) + 0.9;
      if (em.panner.positionX) { em.panner.positionX.value = pos.x; em.panner.positionY.value = y; em.panner.positionZ.value = pos.z; }
      else em.panner.setPosition(pos.x, y, pos.z);
      const ear = listen.p;
      const d = ear ? Math.hypot(pos.x - ear.x, y - ear.y, pos.z - ear.z) : 0;
      if (occTest && ear && now - em.occT > 0.15 && occBudget > 0) {
        occBudget--; em.occT = now;
        try { em.occ = !!occTest(pos, y); } catch (e) { em.occ = false; }
      }
      const air = Math.max(3500, 18000 - d * 220);
      const f = em.occ ? Math.min(air, 1100) : air;
      em.lp.frequency.setTargetAtTime(f, now, 0.03);
      em.g.gain.setTargetAtTime(em.occ ? 0.62 : 1, now, 0.03);
      return em.panner;
    } catch (e) { return null; }
  }

  return {
    bind, inject, ready, has, play, loop, spatial, listen, setOcclusionTest,
    get voices() { return alive; },
    get emitters() { return emitters.size; },
    get failed() { return failed; },
  };
}
