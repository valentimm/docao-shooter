// ============================================================
//  Reverência 谢谢 (gesto final do Passe de Batalha, nível 30).
//  Balão de texto em cima da cabeça + musiquinha pentatônica sintetizada aqui mesmo (WebAudio, sem arquivo de áudio).
//  A melodia é nossa: 9 notas na escala pentatônica de Ré (Ré, Mi, Fá#, Lá, Si), no jeitão do "tan tan tan" de filme de kung fu,
//  com um timbre de corda dedilhada (tipo guzheng) e um gonguinho no fim.
// ============================================================
import * as THREE from 'three';

export const XIEXIE_DANCE = 'reverencia';
export const XIEXIE_TEXT = '谢谢';

// [nota MIDI, início (s), duração (s)]. 9 notas: ta-ta ta-ta ta-ta-ta ta taaan.
const D5 = 74, E5 = 76, FS5 = 78, A5 = 81, B5 = 83, A4 = 69;
export const XIEXIE_TUNE = [
  [A5, 0.00, 0.16], [A5, 0.20, 0.16],
  [FS5, 0.40, 0.16], [FS5, 0.60, 0.16],
  [E5, 0.80, 0.12], [FS5, 0.95, 0.12], [E5, 1.10, 0.18],
  [D5, 1.35, 0.22],
  [A4, 1.65, 0.9],
];
export const XIEXIE_TUNE_LEN = 2.6;
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

export function createXiexieSfx() {
  let actx = null, master = null;
  function pluck(t, midi, dur, vol) {
    const f = hz(midi), g = actx.createGain(), lp = actx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(f * 6, t); lp.frequency.exponentialRampToValueAtTime(f * 1.5, t + dur + 0.25);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.35);
    lp.connect(g); g.connect(master);
    for (const [type, mul, det, v] of [['triangle', 1, 0, 1], ['sawtooth', 1, 6, 0.22], ['sine', 2, 0, 0.35]]) {
      const o = actx.createOscillator(), og = actx.createGain();
      o.type = type; o.frequency.setValueAtTime(f * mul, t); o.detune.setValueAtTime(det, t);
      og.gain.value = v; o.connect(og); og.connect(lp); o.start(t); o.stop(t + dur + 0.4);
    }
  }
  function gong(t, vol) {
    const g = actx.createGain(); g.connect(master);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
    for (const [f, v] of [[110, 1], [163, 0.5], [231, 0.35], [347, 0.18]]) {
      const o = actx.createOscillator(), og = actx.createGain(); o.type = 'sine';
      o.frequency.setValueAtTime(f * 1.02, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.6);
      og.gain.value = v; o.connect(og); og.connect(g); o.start(t); o.stop(t + 1.7);
    }
  }
  return {
    bind(ctx, out) { actx = ctx || null; master = actx ? out || null : null; },
    ready() { return !!(actx && master); },
    // vol 0..1 (o chamador já aplica a distância). Devolve false se o áudio ainda não destravou.
    play(vol = 1) {
      if (!actx || !master || actx.state === 'closed') return false;
      const v = Math.max(0, Math.min(1, vol)); if (v < 0.03) return false;
      try {
        const t0 = actx.currentTime + 0.03;
        for (const [m, at, d] of XIEXIE_TUNE) pluck(t0 + at, m, d, 0.32 * v);
        gong(t0 + 1.65, 0.28 * v);
        return true;
      } catch (e) { return false; }
    },
  };
}

// Balão branco com rabinho e 谢谢 em vermelho. Sprite: sempre de frente pra câmera.
let bubbleTex = null;
function makeBubbleTex() {
  if (bubbleTex) return bubbleTex;
  const c = document.createElement('canvas'); c.width = 256; c.height = 160;
  const x = c.getContext('2d');
  x.fillStyle = '#fffaf0'; x.strokeStyle = '#1d1410'; x.lineWidth = 8; x.lineJoin = 'round';
  x.beginPath(); x.roundRect(10, 8, 236, 108, 40); x.moveTo(104, 112); x.lineTo(128, 150); x.lineTo(150, 112);
  x.fill(); x.stroke();
  x.fillStyle = '#fffaf0'; x.fillRect(108, 104, 38, 14); // tampa a borda entre o balão e o rabinho
  x.font = '900 76px "Noto Sans CJK SC", "Noto Serif CJK SC", "PingFang SC", "Microsoft YaHei", "Hiragino Sans GB", sans-serif';
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.lineWidth = 6; x.strokeStyle = '#f2c14e'; x.strokeText(XIEXIE_TEXT, 128, 64);
  x.fillStyle = '#c8102e'; x.fillText(XIEXIE_TEXT, 128, 64);
  bubbleTex = new THREE.CanvasTexture(c); bubbleTex.colorSpace = THREE.SRGBColorSpace;
  return bubbleTex;
}
export function makeXiexieBubble() {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeBubbleTex(), transparent: true, depthWrite: false, depthTest: false }));
  s.scale.set(1.1, 0.69, 1); s.renderOrder = 20; s.visible = false; s.userData.noPaint = true;
  return s;
}
// t = segundos desde o começo do gesto. O balão "pula" quando a cabeça desce e some no fim.
// base = posição do chão do Docão (o balão fica na cena, fora do boneco, pra não inclinar junto com a reverência).
export function poseXiexieBubble(sprite, t, base, total = 3.2) {
  if (!sprite) return;
  const on = t >= 0.55 && t <= total - 0.15; sprite.visible = on; if (!on) return;
  const k = Math.min(1, (t - 0.55) / 0.18), pop = k < 1 ? 0.6 + 0.5 * Math.sin(k * Math.PI / 2) : 1;
  sprite.scale.set(1.1 * pop, 0.69 * pop, 1);
  const b = base || { x: 0, y: 0, z: 0 };
  sprite.position.set(b.x, b.y + 2.55 + Math.sin(t * 4) * 0.03, b.z);
}
