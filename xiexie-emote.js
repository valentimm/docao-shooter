// ============================================================
//  Reverência 谢谢 (gesto final do Passe de Batalha, nível 30).
//  Balão de texto em cima da cabeça + o gongo (arquivo em assets/audio/reverencia.mp3: gongo CC0 + melodia original, ver assets/audio/CREDITS.md).
//  O arquivo é pré-carregado na abertura da página pra tocar sem atraso.
// ============================================================
import * as THREE from 'three';
import { XIEXIE_TIME } from './shared/emote.js';

export const XIEXIE_DANCE = 'reverencia';
export const XIEXIE_TEXT = '谢谢';
export const XIEXIE_FILE = './assets/audio/reverencia.mp3?v=gongo-cc0';
export { XIEXIE_TIME };

const raw = (typeof fetch === 'function')
  ? fetch(XIEXIE_FILE).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(XIEXIE_FILE + ' ' + r.status)))).catch((e) => { console.warn('reverência:', e && e.message); return null; })
  : Promise.resolve(null);

export function createXiexieSfx() {
  let actx = null, master = null, buf = null, decoding = null;
  function ensureBuf() {
    if (buf) return Promise.resolve(buf);
    if (!actx) return Promise.resolve(null);
    if (!decoding) {
      decoding = raw.then((ab) => {
        if (!ab || !actx) return null;
        return actx.decodeAudioData(ab.slice(0)).then((b) => { buf = b; return b; });
      }).catch((e) => { console.warn('reverência (decodificar):', e && e.message); return null; });
    }
    return decoding;
  }
  function start(vol) {
    const s = actx.createBufferSource(); s.buffer = buf;
    const g = actx.createGain(); g.gain.value = Math.min(1.4, vol);
    s.connect(g); g.connect(master); s.start();
    s.onended = () => { try { g.disconnect(); } catch (e) { /* já solto */ } };
    return true;
  }
  return {
    bind(ctx, out) { actx = ctx || null; master = actx ? out || null : null; if (actx) ensureBuf(); },
    ready() { return !!(actx && master && buf); },
    // vol 0..1 (o chamador já aplica a distância). Se o buffer ainda não chegou, toca assim que decodificar.
    play(vol = 1) {
      if (!actx || !master || actx.state === 'closed') return false;
      const v = Math.max(0, Math.min(1, vol)); if (v < 0.03) return false;
      try {
        if (buf) return start(v);
        ensureBuf().then((b) => { if (b && actx && master && actx.state !== 'closed') start(v); });
        return false;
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
export function poseXiexieBubble(sprite, t, base, total = XIEXIE_TIME) {
  if (!sprite) return;
  const on = t >= 0.55 && t <= total - 0.15; sprite.visible = on; if (!on) return;
  const k = Math.min(1, (t - 0.55) / 0.18), pop = k < 1 ? 0.6 + 0.5 * Math.sin(k * Math.PI / 2) : 1;
  sprite.scale.set(1.1 * pop, 0.69 * pop, 1);
  const b = base || { x: 0, y: 0, z: 0 };
  sprite.position.set(b.x, b.y + 2.55 + Math.sin(t * 4) * 0.03, b.z);
}
