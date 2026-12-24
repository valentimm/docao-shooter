// HUD do canto inferior esquerdo — concept 9 (aprovado em 23/12/2026):
// foto redonda da skin à esquerda da barra de vida, e embaixo da barra uma linha discreta
// "5 ABATES  0 MORTES  850 PONTOS  5 SEGUIDOS". Sem cartões, molduras ou placas.
// Só visual: lê o texto que o jogo já escreve em #score e a skin do jogador; não mexe na lógica.
import * as THREE from 'three';
import { makeDocao } from './docao.js';

const bl = document.getElementById('bottomleft');
const hpbar = document.getElementById('hpbar');
const score = document.getElementById('score');
if (bl && hpbar && score) init();

function init() {
  // ---------- foto da skin ----------
  const pic = document.createElement('div');
  pic.id = 'blPic';
  pic.setAttribute('aria-hidden', 'true');
  const img = document.createElement('img');
  img.alt = '';
  pic.appendChild(img);
  bl.insertBefore(pic, bl.firstChild);

  let thumbRenderer = null, thumbScene = null, thumbCam = null;
  const thumbs = new Map();
  function skinThumb(id) {
    if (thumbs.has(id)) return thumbs.get(id);
    let url = '';
    try {
      if (!thumbRenderer) {
        thumbRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
        thumbRenderer.setClearColor(0x000000, 0);
        thumbScene = new THREE.Scene();
        thumbScene.add(new THREE.HemisphereLight(0xffffff, 0x8f7a55, 1.8));
        const sun = new THREE.DirectionalLight(0xffffff, 2); sun.position.set(2, 3, 3); thumbScene.add(sun);
        thumbCam = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
      }
      const m = makeDocao(id, { withGun: false, pose: 'idle' });
      m.group.rotation.y = 0.12;
      thumbScene.add(m.group);
      m.group.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(m.group);
      const S = 144;
      thumbRenderer.setPixelRatio(1);
      thumbRenderer.setSize(S, S, false);
      // enquadra cabeça + ombros/peito, como a foto do concept (relativo ao topo do modelo, pra acompanhar chapéus)
      const top = box.max.y;
      const cy = top - 1.1;
      const dist = 3.0;
      thumbCam.position.set(0, cy, box.max.z + dist);
      thumbCam.lookAt(0, cy, 0);
      thumbRenderer.render(thumbScene, thumbCam);
      url = thumbRenderer.domElement.toDataURL('image/png');
      thumbScene.remove(m.group);
    } catch (e) { url = ''; }
    thumbs.set(id, url);
    return url;
  }

  let lastSkin = null;
  function updateSkin() {
    const g = window.__docao;
    const p = g && g.player;
    const id = (p && p.skinId) || '';
    if (!id || id === lastSkin) return;
    lastSkin = id;
    const url = skinThumb(id);
    if (url) { img.src = url; pic.classList.add('has'); } else pic.classList.remove('has');
    pic.dataset.skin = id;
  }

  // ---------- linha de abates / mortes / pontos / seguidos ----------
  const row = document.createElement('div');
  row.id = 'blStats';
  row.setAttribute('aria-hidden', 'true');
  score.appendChild(row);

  // abates seguidos = o mesmo número do contador de killstreak (#streakCount), que zera ao morrer
  const seguidos = () => { const n = document.querySelector('#streakCount b'); return n ? (parseInt(n.textContent, 10) || 0) : 0; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let lastKey = '';
  function updateStats() {
    // o jogo escreve textContent em #score a cada quadro (apagando a linha); o texto original fica em data-raw
    let text;
    if (score.childNodes.length === 1 && score.firstChild === row) text = score.dataset.raw || '';
    else {
      text = [...score.childNodes].filter((n) => n !== row).map((n) => n.textContent).join('');
      score.dataset.raw = text;
    }
    if (document.body.classList.contains('hud-jarvis')) {
      // HUD visor (opcional) mantém o placar original
      if (score.dataset.raw != null && (score.childNodes.length !== 1 || score.firstChild === row || score.firstChild.nodeType !== 3)) {
        for (const n of [...score.childNodes]) if (n !== row) score.removeChild(n);
        score.insertBefore(document.createTextNode(score.dataset.raw), row);
      }
      if (row.parentNode === score) score.removeChild(row);
      score.classList.remove('c9-stats', 'c9-empty');
      lastKey = '';
      return;
    }
    const m = /^Abates:\s*(\d+)\s*·\s*Mortes:\s*(\d+)(?:\s*·\s*Pontos:\s*(\d+))?\s*$/.exec(text.trim());
    let html = '';
    if (m) {
      const st = (n, l) => '<span class="st"><b>' + esc(n) + '</b><small>' + l + '</small></span>';
      html = st(m[1], 'ABATES') + st(m[2], 'MORTES') + (m[3] != null ? st(m[3], 'PONTOS') : '');
      // seguidos sempre aparece, mesmo com 0 ou 1 (João, 24/12/2026)
      const k = seguidos();
      html += '<span class="st stk"><b>' + k + '</b><small>SEGUIDOS</small></span>';
    } else if (text.trim()) {
      html = '<span class="plain">' + esc(text.trim()) + '</span>';
    }
    if (html !== lastKey || score.childNodes.length !== 1 || score.lastChild !== row) {
      lastKey = html;
      if (row.innerHTML !== html) row.innerHTML = html;
      for (const n of [...score.childNodes]) if (n !== row) score.removeChild(n);
      if (score.lastChild !== row) score.appendChild(row);
      score.classList.toggle('c9-stats', !!m);
      score.classList.toggle('c9-empty', !html);
    }
  }

  function tick() {
    updateSkin();
    updateStats();
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  // O jogo escreve $('score').textContent dentro do loop dele (rAF). Se o loop rodar DEPOIS deste tick no mesmo
  // quadro, o texto antigo "Abates: 4 · Mortes: 0 · Pontos: 600" voltava e era ele que aparecia na tela (a ordem
  // dos rAF muda conforme o navegador e o caminho até a partida). O MutationObserver refaz a linha logo depois
  // de qualquer escrita no #score, ainda antes de o quadro ser pintado, então a linha nova aparece sempre.
  if (typeof MutationObserver === 'function') {
    const mo = new MutationObserver(() => updateStats());
    mo.observe(score, { childList: true, characterData: true, subtree: true });
  }
}
