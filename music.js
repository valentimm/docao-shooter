// Trilha do jogo (barramento Música do mixer). Uma faixa por cena, com crossfade.
// - Só baixa a faixa quando a cena pede (lazy); decodifica uma vez e guarda.
// - Nivelada pela loudness integrada do manifesto: menu em -20 LUFS, partida mais baixo (-25).
// - Cena '' = silêncio (Invasão usa a trilha de terror própria, invasion-music.js).
// - duck(): abaixa por alguns segundos (trenó do Papai Noel com o Jingle Bells).
import { MUSIC } from './sfx-manifest.js';
import { noteAudio } from './audio.js';

const BASE = './assets/audio/music/';
const LEVEL = { menu: -20, match: -25 };
// Ajuste por faixa (dB), por cima do nível da cena. Menu: -4 dB a pedido do Matheus (2026-12-08).
const TRACK_DB = { menu: -7 };
const FADE = 2.2;

export function createMusic() {
  let ctx = null, out = null;
  const bufs = {}, loading = {};
  let cur = null;     // { id, src, g }
  let want = '', wantKind = 'match';
  let duckG = null;

  function bind(c, dest) {
    if (ctx === c) return;
    ctx = c;
    duckG = c.createGain(); duckG.gain.value = 1; duckG.connect(dest);
    out = duckG;
    if (want) set(want, wantKind, true);
  }
  function load(id) {
    if (bufs[id] || loading[id] || !MUSIC[id] || !ctx) return loading[id];
    loading[id] = fetch(BASE + MUSIC[id].f + '?v=1').then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error('http'))))
      .then((ab) => new Promise((res, rej) => { const p = ctx.decodeAudioData(ab, res, rej); if (p && p.catch) p.catch(rej); }))
      .then((b) => { bufs[id] = b; return b; })
      .catch(() => { bufs[id] = null; return null; });
    return loading[id];
  }
  const level = (id, kind) => Math.pow(10, ((LEVEL[kind] ?? LEVEL.match) + (TRACK_DB[id] || 0) - (MUSIC[id] ? MUSIC[id].i : -18)) / 20);

  function stopCur(fade = FADE) {
    if (!cur || !ctx) return;
    const c = cur; cur = null;
    const t = ctx.currentTime;
    try { c.g.gain.cancelScheduledValues(t); c.g.gain.setValueAtTime(c.g.gain.value, t); c.g.gain.linearRampToValueAtTime(0.0001, t + fade); c.src.stop(t + fade + 0.05); } catch (e) { /* já parou */ }
    setTimeout(() => { try { c.g.disconnect(); } catch (e) { /* solto */ } }, (fade + 0.3) * 1000);
  }
  function start(id, kind) {
    const b = bufs[id]; if (!b || !ctx || want !== id) return;
    const t = ctx.currentTime;
    const g = ctx.createGain(); g.gain.value = 0.0001;
    const src = ctx.createBufferSource(); src.buffer = b; src.loop = true;
    src.connect(g); g.connect(out);
    // começa num ponto aleatório nas faixas de partida (não fica sempre a mesma introdução)
    const off = kind === 'menu' ? 0 : Math.random() * b.duration * 0.6;
    src.start(t, off);
    g.gain.linearRampToValueAtTime(level(id, kind), t + FADE);
    cur = { id, kind, src, g };
    noteAudio('music', 'buffer');
  }
  // id = faixa do manifesto ou '' pra silêncio; kind = 'menu' | 'match'
  function set(id, kind = 'match', force = false) {
    if (!force && id === want && kind === wantKind) return;
    want = id || ''; wantKind = kind;
    if (!ctx) return;
    if (cur && cur.id === want) { // mesma faixa, só muda o nível (menu -> partida)
      const t = ctx.currentTime;
      try { cur.g.gain.cancelScheduledValues(t); cur.g.gain.setValueAtTime(cur.g.gain.value, t); cur.g.gain.linearRampToValueAtTime(level(want, kind), t + 1.2); cur.kind = kind; } catch (e) { /* segue */ }
      return;
    }
    stopCur();
    if (!want) return;
    if (bufs[want]) start(want, kind);
    else { const p = load(want); const target = want; if (p) p.then(() => { if (want === target && (!cur || cur.id !== target)) start(target, wantKind); }); }
  }
  function duck(seconds = 6, amount = 0.25) {
    if (!duckG || !ctx) return;
    const t = ctx.currentTime;
    try {
      duckG.gain.cancelScheduledValues(t); duckG.gain.setValueAtTime(duckG.gain.value, t);
      duckG.gain.linearRampToValueAtTime(amount, t + 0.4); duckG.gain.setValueAtTime(amount, t + seconds);
      duckG.gain.linearRampToValueAtTime(1, t + seconds + 1.5);
    } catch (e) { /* segue */ }
  }
  return { bind, set, duck, preload: load, get current() { return cur ? cur.id : ''; }, get wanted() { return want; } };
}

// Cena -> faixa. Mapas sem entrada usam 'faroeste'.
export const MAP_MUSIC = {
  'duas-pocilgas': 'fazenda', 'x1-chiqueiro': 'fazenda', 'x1-curral': 'fazenda',
  'bar-cheers': 'bar', rodizio: 'bar',
  'posto-nevasca': 'natal',
  'vizinhanca-cheers': 'jazz', mercadao: 'jazz', hotmilk: 'jazz',
  'fazenda-assombrada': '', 'hotmilk-noite': '', estande: '', // noite e treino: só ambiente
};
export const musicForMap = (id) => (id in MAP_MUSIC ? MAP_MUSIC[id] : 'faroeste');
