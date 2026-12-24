// ============================================================
//  Passe de Batalha 🏮 (menu): trilha horizontal com os 45 níveis (1–30 Ano do Porco, 31–45 Passe Marvel), barra de XP e botão de resgatar.
//  Nada aqui decide XP ou prêmio: o servidor soma o XP e entrega o que foi resgatado. A tela só mostra e pede.
//  Prévia 3D própria (mesmo esquema do Brechó: um renderizador criado uma vez, laço de desenho só com a janela aberta).
// ============================================================
import * as THREE from 'three';
import { makeDocao, blinkTick } from './docao.js';
import './costumes.js';
import { poseVictory, resetVictoryPose } from './victory-dance.js';
import { getAccount, getPass, getItems, onAccount, refreshStats, claimPass } from './account.js';
import { SEASON, PASS_NAME, MAX_LEVEL, XP, REWARDS, rewardView, progressOf, claimedSet, seasonLeftDays, seasonActive, SEASON_ENDS_LABEL, SEASON_NEWS, xpMultiplier, GLOBAL_MISSION } from './shared/battlepass.js';
import { itemById, encodeLook, DEFAULT_LOOK } from './shared/closet.js';
import { HTTP_URL } from './config.js';
import { XIEXIE_DANCE, XIEXIE_TIME, makeXiexieBubble, poseXiexieBubble, createXiexieSfx } from './xiexie-emote.js';
import { sharedAudio, resumeAudio, audioMix } from './audio.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let thumbOf = () => '';
export function setPassThumbSource(fn) { thumbOf = typeof fn === 'function' ? fn : () => ''; }

let sel = 0, busy = false, three = null, raf = 0;
const shots = new Map(); // id do item → dataURL do Docão vestido (feito uma vez)
const sfx = createXiexieSfx();

const lookFor = (it) => {
  if (!it) return 'classico';
  if (it.costume) return encodeLook({ ...DEFAULT_LOOK, items: { c: it.id } });
  if (it.part) return encodeLook({ ...DEFAULT_LOOK, items: { [it.slot]: it.id } });
  return 'classico';
};
// Miniatura no tamanho do card (ou da prévia grande), já enquadrada e em pelo menos 2×.
const trimmed = new Map();
function passThumbBox() {
  const el = document.querySelector('#passTrack .pass-thumb');
  if (el) {
    const r = el.getBoundingClientRect();
    if (r.width >= 8 && r.height >= 8) return { w: r.width, h: r.height };
  }
  return { w: 94, h: 96 };
}
// Miniaturas da trilha: gerar todas as fotos 3D dentro do clique travava a tela por segundos.
// Agora o card entra com um <img> vazio e as fotos são feitas uma por quadro, depois que o Passe já apareceu.
function cachedGunThumb(it) { return trimmed.get(`${it.id}:card`) || ''; }
const thumbQueue = []; let thumbJob = 0;
function queueThumb(it, kind) { if (!thumbQueue.some((q) => q.it.id === it.id && q.kind === kind)) thumbQueue.push({ it, kind, box: kind === 'gun' ? passThumbBox() : null }); } // armas: guarda o tamanho que o card teria na hora do render, igual ao jeito antigo
function scheduleThumbs() {
  if (thumbJob || !thumbQueue.length) return;
  thumbJob = requestAnimationFrame(() => {
    thumbJob = 0;
    // com o Passe fechado, segue adiantando as fotos no menu (uma por quadro), nunca durante a partida
    if ($('passModal').classList.contains('hidden') && !menuIdle()) { thumbJob = setTimeout(() => { thumbJob = 0; scheduleThumbs(); }, 1500); return; }
    if (!$('passModal').classList.contains('hidden')) prioritizeVisible();
    const q = thumbQueue.shift();
    let url = '';
    try { url = q.kind === 'gun' ? gunThumb(q.it, 'card', q.box) : snapshot(q.it); } catch (e) { url = ''; }
    for (const img of document.querySelectorAll('#passTrack img[data-pass-wait]')) {
      if (img.dataset.passWait !== q.it.id) continue;
      if (url) { img.src = url; img.removeAttribute('data-pass-wait'); }
      else { const sp = document.createElement('span'); sp.className = 'pass-emoji'; sp.textContent = img.closest('.pass-card')?.querySelector('.pass-kind') ? '🎁' : '🎁'; img.replaceWith(sp); }
    }
    scheduleThumbs();
  });
}
function menuIdle() { const menu = $('menu'); return !!menu && !menu.classList.contains('hidden') && getComputedStyle(menu).display !== 'none' && !document.hidden; }
function prioritizeVisible() { // primeiro as cartas que estão na tela
  const track = $('passTrack'); if (!track || thumbQueue.length < 2) return;
  const tr = track.getBoundingClientRect();
  const vis = new Set();
  for (const img of track.querySelectorAll('img[data-pass-wait]')) { const r = img.closest('.pass-card').getBoundingClientRect(); if (r.right > tr.left && r.left < tr.right) vis.add(img.dataset.passWait); }
  thumbQueue.sort((a, b) => (vis.has(b.it.id) ? 1 : 0) - (vis.has(a.it.id) ? 1 : 0));
}
let prewarmStarted = false;
function prewarmThumbs() { // adianta as fotos da trilha enquanto o jogador está no menu, pra o Passe abrir já com elas prontas
  if (prewarmStarted) return; prewarmStarted = true;
    const wait = () => {
    if (!getAccount() || !menuIdle()) { setTimeout(wait, 1500); return; }
    try { startThree(); } catch (e) { return; }
    for (const r of REWARDS) {
      const v = rewardView(r), it = v && v.item ? itemById(v.item) : null; if (!it) continue;
      // armas ficam de fora: a foto delas depende do tamanho do card, que só existe com o Passe aberto (entram na fila ao abrir)
      if ((it.costume || it.part || it.dance) && three && !shots.get(it.id)) queueThumb(it, 'shot');
    }
    scheduleThumbs();
  };
  setTimeout(wait, 3000);
}
function gunThumb(it, kind = 'card', box0 = null) {
  const key = `${it.id}:${kind}`;
  if (trimmed.has(key)) return trimmed.get(key);
  const box = kind === 'big' ? { w: 210, h: 140 } : (box0 || passThumbBox());
  const src = thumbOf(it, box);
  if (!src) return '';
  trimmed.set(key, src);
  return src;
}
// Multiplicador de XP do dia: o servidor manda em p.mult; sem ele (prévia local), calcula pelo dia de Brasília.
const xpMult = (p) => (p && p.mult > 0 ? p.mult | 0 : xpMultiplier());
const msg = (t, ok = false) => { const m = $('passMsg'); if (!m) return; m.textContent = t || ''; m.style.color = ok ? '#2a6f4a' : ''; };

// ---------- 3D: prévia grande + fotinhos dos cards ----------
function startThree() {
  if (three) return;
  const canvas = $('passCanvas'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(3, Math.max(2, window.devicePixelRatio || 1))); renderer.setSize(260, 300, false);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 260 / 300, 0.1, 50); cam.position.set(0, 1.35, 6.0); cam.lookAt(0, 1.15, 0);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8f7a55, 1.8)); const sun = new THREE.DirectionalLight(0xffffff, 2); sun.position.set(2, 3, 3); scene.add(sun);
  const bubble = makeXiexieBubble(); scene.add(bubble);
  three = { renderer, scene, cam, model: null, key: '', dance: '', t: 0, last: 0, bubble, yaw: 0.35 };
}
function snapshot(it) { // foto do Docão pro card: desenhada em 3× e reduzida com suavização até (tamanho do card × DPR, no mínimo 2×)
  if (shots.has(it.id) || !three) return shots.get(it.id) || '';
  const r = three.renderer, prev = three.model, prevPr = r.getPixelRatio(); if (prev) prev.group.visible = false;
  const m = makeDocao(lookFor(it), { withGun: false, pose: 'idle' }); m.group.rotation.y = 0.3; three.scene.add(m.group);
  if (it.dance) { m.danceBase = { x: 0, y: 0, z: 0, yaw: 0.5 }; poseVictory(m, it.dance, 1.4); }
  three.bubble.visible = false;
  const tw = 112, th = 96, SS = 3, dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3); // sempre em pelo menos 2×: nítido em tela comum e retina
  const cp = three.cam.position.clone(), prevAspect = three.cam.aspect;
  r.setPixelRatio(1); r.setSize(tw * SS, th * SS, false);
  three.cam.aspect = tw / th; three.cam.updateProjectionMatrix();
  // enquadramento padrão; capacetes altos (chifres, aletas) afastam a câmera pra não cortar a ponta
  const top = new THREE.Box3().setFromObject(m.group).max.y; let cy = 1.05, dist = 3.8;
  if (top > 2.3) { cy = (top + 0.04) / 2; dist = Math.max(dist, ((top + 0.12) / 2) / Math.tan(THREE.MathUtils.degToRad(three.cam.fov / 2))); }
  three.cam.position.set(0, cy + 0.1, dist); three.cam.lookAt(0, cy, 0);
  r.render(three.scene, three.cam);
  let url = '';
  try {
    const o = document.createElement('canvas'); o.width = Math.round(tw * dpr); o.height = Math.round(th * dpr);
    const ox = o.getContext('2d'); ox.imageSmoothingEnabled = true; ox.imageSmoothingQuality = 'high';
    ox.drawImage(r.domElement, 0, 0, o.width, o.height); url = o.toDataURL('image/png');
  } catch (e) { url = r.domElement.toDataURL('image/png'); }
  r.setPixelRatio(prevPr); r.setSize(260, 300, false);
  three.cam.aspect = prevAspect || (260 / 300); three.cam.updateProjectionMatrix();
  three.cam.position.copy(cp); three.cam.lookAt(0, 1.15, 0);
  three.scene.remove(m.group); if (prev) prev.group.visible = true; shots.set(it.id, url);
  m.group.traverse((n) => { if (n.geometry) n.geometry.dispose(); }); // 45 fotos seguidas não deixam geometria pendurada na placa de vídeo
  return url;
}
function showModel() {
  if (!three) return; const v = rewardView(REWARDS[sel]); const it = v && v.item ? itemById(v.item) : null;
  const want = it && !it.gun && !it.knife ? lookFor(it) + '|' + it.id : '';
  $('passCanvas').classList.toggle('hidden', !want); $('passBig').classList.toggle('hidden', !!want);
  if (!want) {
    const url = it && (it.gun || it.knife) ? gunThumb(it, 'big') : '';
    $('passBig').innerHTML = url ? `<img src="${esc(url)}" data-gun="${it.id}" alt="${esc(it.name)}">` : `<span>${v ? v.emoji : '🎁'}</span>`;
    return;
  }
  if (three.key === want && three.model) return;
  if (three.model) three.scene.remove(three.model.group); three.key = want;
  three.model = makeDocao(lookFor(it), { withGun: false, pose: 'idle', hd: true }); three.scene.add(three.model.group);
  three.dance = it.dance || ''; three.t = 0;
}
function loop(now) {
  if (!three || $('passModal').classList.contains('hidden')) { raf = 0; return; }
  const dt = Math.min(0.05, three.last ? (now - three.last) / 1000 : 0.016); three.last = now;
  const m = three.model;
  if (m) {
    blinkTick(m, dt);
    if (three.dance) {
      three.t += dt; const T = three.dance === XIEXIE_DANCE ? XIEXIE_TIME : 3.2, u = three.t % (T + 0.8);
      m.danceBase = { x: 0, y: 0, z: 0, yaw: three.yaw };
      if (u < T) poseVictory(m, three.dance, u); else { resetVictoryPose(m); m.group.rotation.y = three.yaw; }
      if (three.dance === XIEXIE_DANCE) poseXiexieBubble(three.bubble, u < T ? u : 99, { x: 0, y: 0, z: 0 }); else three.bubble.visible = false;
    } else { m.group.rotation.y = three.yaw + Math.sin(now / 1400) * 0.35; three.bubble.visible = false; }
  }
  three.renderer.render(three.scene, three.cam); raf = requestAnimationFrame(loop);
}

// ---------- telas ----------
function cardThumb(v) {
  const it = v.item ? itemById(v.item) : null;
  if (it && (it.gun || it.knife)) { const url = cachedGunThumb(it); if (url) return `<img src="${esc(url)}" data-gun="${it.id}" alt="" class="gun">`; if (thumbOf) { queueThumb(it, 'gun'); return `<img data-pass-wait="${esc(it.id)}" data-gun="${esc(it.id)}" alt="" class="gun">`; } }
  if (it && (it.costume || it.part || it.dance)) { const url = shots.get(it.id) || ''; if (url) return `<img src="${esc(url)}" alt="">`; if (three) { queueThumb(it, 'shot'); return `<img data-pass-wait="${esc(it.id)}" alt="">`; } }
  return `<span class="pass-emoji">${v.emoji}</span>`;
}
function render() {
  const a = getAccount(), p = getPass();
  $('passGuest').classList.toggle('hidden', !!a); $('passMain').classList.toggle('hidden', !a);
  if (!a) return;
  if (!p) { $('passOff').classList.remove('hidden'); $('passBody').classList.add('hidden'); return; }
  $('passOff').classList.add('hidden'); $('passBody').classList.remove('hidden');
  paintHow(p);
  paintGlobal(p);
  const pr = progressOf(p.xp), claimed = claimedSet(p.claimed), left = seasonLeftDays();
  $('passHead').innerHTML = `<div class="pass-level"><small>NÍVEL</small><b>${pr.level}</b><small>de ${MAX_LEVEL}</small></div>`
    + `<div class="pass-xp"><div class="pass-xp-top"><b>${pr.level >= MAX_LEVEL ? 'Passe completo! 🎉' : `Nível ${pr.level + 1}: ${pr.into} / ${pr.need} XP`}</b><span>${p.active ? `Termina em ${left} dia${left === 1 ? '' : 's'}` : 'Temporada encerrada · ainda dá pra resgatar'}</span></div>`
    + `<div class="pass-bar"><i style="width:${pr.pct}%"></i></div>`
    + `<small>XP total: <b>${pr.xp}</b> / ${MAX_LEVEL * 1000} · sem teto de XP${(p.today | 0) ? ` · partidas hoje: ${p.today | 0} XP` : ''}</small>${xpMult(p) > 1 ? `<div class="pass-2x${xpMult(p) >= 4 ? ' pass-4x' : ''}">${xpBanner(xpMult(p))}</div>` : ''}</div>`;
  const pend = REWARDS.filter((r) => r.level <= pr.level && !claimed.has(r.level)).length;
  $('passClaimAll').disabled = !pend; $('passClaimAll').textContent = pend ? `RESGATAR TUDO (${pend})` : 'NADA PARA RESGATAR';
  $('passTrack').innerHTML = REWARDS.map((r, i) => {
    const v = rewardView(r), got = claimed.has(r.level), open = r.level <= pr.level;
    const state = got ? 'got' : open ? 'open' : 'locked';
    const btn = got ? '<span class="pass-done">✓ RESGATADO</span>' : open ? `<button type="button" data-claim="${r.level}">RESGATAR</button>` : '<span class="pass-lock">🔒</span>';
    return `<div class="pass-card ${state}${v.final ? ' final' : ''}${i === sel ? ' sel' : ''}${r.level === pr.level + 1 ? ' next' : ''}" data-pick="${i}" role="button" tabindex="0" aria-label="Nível ${r.level}: ${esc(v.name)}">`
      + `<div class="pass-num">${r.level}</div><div class="pass-thumb">${cardThumb(v)}</div><div class="pass-name">${esc(v.name)}</div><div class="pass-kind">${esc(v.kind)}</div>${btn}</div>`;
  }).join('');
  scheduleThumbs();
  renderDetail();
}
function renderDetail() {
  const r = REWARDS[sel], v = rewardView(r), p = getPass(); if (!v || !p) return;
  const claimed = claimedSet(p.claimed), it = v.item ? itemById(v.item) : null;
  const got = claimed.has(r.level), open = r.level <= progressOf(p.xp).level;
  const status = got ? '✓ Já é seu' : open ? 'Liberado! Resgate na trilha' : `Libera no nível ${r.level}`;
  let extra = '';
  if (it && it.dance) extra = `<p class="closet-note">No jogo: escolha em <b>Brechó → Personalizar → Dança da vitória</b> e aperte <b>B</b> (no celular, o botão 💃 DANÇA). Todo mundo da sala vê o balão e ouve a musiquinha.</p>`
    + (got ? `<button type="button" id="passUseDance" class="ticket-btn alt">USAR NO B</button>` : '') + `<button type="button" id="passPlay" class="ticket-btn ghost">▶ VER O GESTO</button>`;
  else if (it && (it.gun || it.knife)) extra = '<p class="closet-note">Equipe no Brechó → Personalizar ou no Arsenal.</p>';
  else if (it) extra = '<p class="closet-note">Equipe no Brechó → Personalizar.</p>';
  $('passDetail').innerHTML = `<small class="pass-kicker">NÍVEL ${r.level} · ${esc(v.kind.toUpperCase())}</small><h3>${v.emoji} ${esc(v.name)}</h3>${v.line ? `<p>${esc(v.line)}</p>` : ''}<p class="pass-status ${got ? 'got' : open ? 'open' : ''}">${status}</p>${extra}`;
  showModel();
}
function playXiexie() {
  if (!three || !three.model) return; three.t = 0;
  const ctx = sharedAudio(); if (!ctx) return; resumeAudio();
  if (!sfx.ready()) { const out = ctx.createGain(); out.gain.value = 0.5; out.connect(audioMix(ctx)?.efeitos || ctx.destination); sfx.bind(ctx, out); }
  sfx.play(1);
}
export function openPass(level) {
  msg(''); $('passModal').classList.remove('hidden');
  const p = getPass(); const lvl = level | 0 || (p ? Math.min(MAX_LEVEL, progressOf(p.xp).level + 1) : 1);
  sel = Math.max(0, Math.min(REWARDS.length - 1, lvl - 1));
  if (getAccount()) { startThree(); render(); if (!raf) raf = requestAnimationFrame(loop); refreshStats().then(() => { if (!$('passModal').classList.contains('hidden')) render(); }); }
  else render();
  scheduleThumbs();
  requestAnimationFrame(() => { const c = document.querySelector(`#passTrack [data-pick="${sel}"]`); if (c) c.scrollIntoView({ block: 'nearest', inline: 'center' }); });
}
function closePass() { $('passModal').classList.add('hidden'); if (raf) cancelAnimationFrame(raf); raf = 0; }
async function doClaim(level) {
  if (busy) return; busy = true; msg('Resgatando…');
  const r = await claimPass(level); busy = false;
  if (r.error) { msg(r.error); render(); return; }
  const names = (r.rewards && r.rewards.length ? r.rewards : (r.granted || []).map((n) => rewardView(REWARDS[n - 1]))).filter(Boolean).map((v) => `${v.emoji} ${v.name}`);
  msg(names.length === 1 ? `Resgatou: ${names[0]}!` : `Resgatou ${names.length} prêmios! ${names.slice(0, 4).join(' · ')}${names.length > 4 ? '…' : ''}`, true);
  render();
}
export function passBadge() { // quantos níveis liberados esperando resgate (para o botão do menu)
  const p = getPass(); if (!p) return 0; const c = claimedSet(p.claimed), lvl = progressOf(p.xp).level;
  return REWARDS.filter((r) => r.level <= lvl && !c.has(r.level)).length;
}
function paintButton() {
  const b = $('passBtn'); if (!b) return; const n = getAccount() ? passBadge() : 0;
  const icon = b.classList.contains('farm-plaque') ? '<img class="farm-icon" src="./assets/menu/icon-passe.svg" alt="">' : SEASON.emoji;
  b.innerHTML = `${icon} <span class="farm-label">PASSE</span>${n ? ` <i class="pass-dot">${n}</i>` : ''}`;
}
// Missão Global · 1.000 abates online: progresso somado de todos os jogadores + situação da recompensa (entregue pelo servidor).
const fmtN = (n) => (n | 0).toLocaleString('pt-BR');
function paintGlobal(p) {
  const el = $('passGlobal'); if (!el) return;
  const g = p && p.global;
  el.classList.toggle('hidden', !g);
  if (!g) { el.innerHTML = ''; return; }
  const goal = g.goal | 0 || GLOBAL_MISSION.goal, k = Math.min(goal, Math.max(0, g.kills | 0)), xp = g.xp | 0 || GLOBAL_MISSION.xp;
  const pct = Math.min(100, Math.round((k / goal) * 100)), done = !!g.done || k >= goal;
  const status = g.claimed ? `Concluída · +${fmtN(xp)} XP recebidos` : done ? `Concluída · +${fmtN(xp)} XP` : `Recompensa: +${fmtN(xp)} XP para cada jogador`;
  el.classList.toggle('done', done);
  el.innerHTML = `<div class="pass-global-top"><b>🌍 ${esc(GLOBAL_MISSION.title)}</b><span class="pass-global-status${g.claimed ? ' got' : ''}">${status}</span></div>`
    + `<div class="pass-bar pass-global-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${goal}" aria-valuenow="${k}"><i style="width:${pct}%"></i></div>`
    + `<div class="pass-global-bot"><b>${fmtN(k)} / ${fmtN(goal)}</b><small>Todo abate de player ou bot feito por qualquer jogador em partidas online soma junto. Treino e partidas offline não contam. Ao chegar em ${fmtN(goal)}, cada conta recebe +${fmtN(xp)} XP no Passe (valor fixo).</small></div>`;
}
// Faixa do bônus de XP do dia: 2× até 22/12 (avisando o 4× de amanhã) e 4× no Natal na Pocilga (23/12 a 31/12).
function xpBanner(m) {
  if (m >= 4) return '🎄 4× XP · NATAL NA POCILGA (até 31/12) · todo XP do Passe quadruplicado!';
  return '⚡ 2× XP HOJE (22/12) · à 0h vira 4× XP no Natal na Pocilga!';
}
// "Como ganhar XP": valores já com o bônus do dia, para bater com o que o servidor credita.
function paintHow(p) {
  const m = xpMult(p), x = (n) => `<b>+${n * m}</b>`;
  $('passHow').innerHTML = `<b>Como ganhar XP</b> (partidas <b>online com conta</b>; Treino não conta):<ul>`
    + (m > 1 ? `<li class="pass-2x${m >= 4 ? ' pass-4x' : ''}">${m >= 4 ? '🎄' : '⚡'} <b>${m}× XP ${m >= 4 ? '· NATAL NA POCILGA (até 31/12)' : 'HOJE (22/12)'}</b>: os valores abaixo já estão ${m >= 4 ? 'quadruplicados' : 'dobrados'}.</li>` : '')
    + `<li>Abate: ${x(XP.kill)} · fim de partida: ${x(XP.finish)} · vitória: ${x(XP.win)}</li>`
    + `<li>Invasão: waves também rendem XP · Pistoleiro: ${x(XP.pit)} por corrida válida</li>`
    + `<li>Desafio do dia completo: ${x(XP.chal)} · primeira entrada do dia: ${x(XP.login)}</li>`
    + `<li><b>Sem teto de XP</b>: ganhe quanto quiser por partida e por dia. Cada nível = 1.000 XP.</li></ul>`;
}
// Contador da Missão Global na placa "MINHA CONTA" do menu (abaixo do Elo competitivo). Aparece para todo mundo, inclusive convidado:
// usa o Passe do /api/me quando há conta e busca o contador público (/api/mission) ao carregar o menu, ao voltar pra aba e ao voltar de partida.
let menuMissionPub = null, menuMissionAt = 0, menuMissionBusy = false;
function paintMenuMission() {
  const el = $('menuMission'); if (!el) return;
  const p = getAccount() ? getPass() : null, pg = p && p.global;
  // o contador só cresce: fica com o maior entre o Passe da conta e a leitura pública mais recente
  const g = pg && menuMissionPub ? ((menuMissionPub.kills | 0) > (pg.kills | 0) || (menuMissionPub.done && !pg.done) ? { ...pg, ...menuMissionPub, claimed: pg.claimed } : pg) : (pg || menuMissionPub);
  el.classList.toggle('hidden', !g);
  if (!g) return;
  const goal = g.goal | 0 || GLOBAL_MISSION.goal, k = Math.min(goal, Math.max(0, g.kills | 0)), xp = g.xp | 0 || GLOBAL_MISSION.xp;
  const done = !!g.done || k >= goal, pct = Math.min(100, Math.round((k / goal) * 100));
  $('menuMissionCount').textContent = `${fmtN(k)} / ${fmtN(goal)}`;
  $('menuMissionStatus').textContent = done ? `Concluída · +${fmtN(xp)} XP` : `+${fmtN(xp)} XP`;
  $('menuMissionFill').style.width = pct + '%';
  const bar = el.querySelector('.menu-mission-bar'); bar.setAttribute('aria-valuemax', String(goal)); bar.setAttribute('aria-valuenow', String(k));
  el.classList.toggle('done', done);
  el.setAttribute('aria-label', `Missão Global: ${fmtN(k)} de ${fmtN(goal)} abates online. Abrir o Passe`);
}
async function refreshMenuMission(force = false) {
  if (menuMissionBusy || (!force && Date.now() - menuMissionAt < 20000)) return;
  menuMissionBusy = true;
  try {
    const r = await fetch(HTTP_URL + '/api/mission', { cache: 'no-store' });
    if (r.ok) { const d = await r.json().catch(() => null); if (d && d.mission) menuMissionPub = d.mission; }
  } catch (e) { /* sem conexão: mantém o último número */ }
  menuMissionBusy = false; menuMissionAt = Date.now();
  paintMenuMission();
}
function initMenuMission() {
  const el = $('menuMission'); if (!el) return;
  el.onclick = () => openPass();
  onAccount(() => paintMenuMission());
  paintMenuMission();
  refreshMenuMission(true);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshMenuMission(); });
  window.addEventListener('focus', () => refreshMenuMission());
  const menu = $('menu');
  if (menu) new MutationObserver(() => { if (!menu.classList.contains('hidden')) refreshMenuMission(); }).observe(menu, { attributes: true, attributeFilter: ['class'] });
}
export function initPass() {
  initMenuMission();
  prewarmThumbs();
  paintButton(); onAccount(() => { paintButton(); if (!$('passModal').classList.contains('hidden')) render(); });
  $('passTitle').textContent = `${PASS_NAME} ${SEASON.emoji}`; $('passSeason').textContent = SEASON.title;
  paintHow(getPass());
  $('passBtn').onclick = () => openPass(); $('passClose').onclick = closePass;
  $('passLogin').onclick = () => { closePass(); const b = $('acctBtn'); if (b) b.click(); };
  $('passClaimAll').onclick = () => doClaim('all');
  $('passModal').addEventListener('click', (e) => {
    const t = e.target; if (t === $('passModal')) { closePass(); return; }
    const c = t.closest('[data-claim]'); if (c) { e.stopPropagation(); doClaim(+c.dataset.claim); return; }
    const pk = t.closest('[data-pick]'); if (pk) { sel = +pk.dataset.pick; document.querySelectorAll('#passTrack .pass-card').forEach((el, i) => el.classList.toggle('sel', i === sel)); renderDetail(); return; }
    if (t.closest('#passPlay')) { playXiexie(); return; }
    if (t.closest('#passUseDance')) { const it = itemById(rewardView(REWARDS[sel]).item); if (it && getItems().includes(it.id)) { try { localStorage.setItem('docao.dance', it.dance); } catch (er) { /* sem storage */ } document.dispatchEvent(new CustomEvent('docao-dance-pick', { detail: it.dance })); msg('Pronto! A Reverência 谢谢 roda no B durante a partida.', true); } }
  });
  $('passTrack').addEventListener('wheel', (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { $('passTrack').scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
  document.addEventListener('click', (e) => { // Brechó → "VER NO PASSE"
    const b = e.target.closest && e.target.closest('[data-open-pass]'); if (!b || b.disabled) return;
    e.stopPropagation(); const close = $('closetClose'); if (close && !$('closetModal').classList.contains('hidden')) close.click(); openPass(+b.dataset.openPass);
  }, true);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('passModal').classList.contains('hidden')) closePass(); });
  initPassNews();
  initNatalPocilga();
}
function newsKey() { return `docao.pass.news.${SEASON_NEWS.id}`; }
function newsSeen() { try { return localStorage.getItem(newsKey()) === '1'; } catch (e) { return true; } }
function markNewsSeen() { try { localStorage.setItem(newsKey(), '1'); } catch (e) { /* sem storage */ } }
function otherModalOpen() {
  return ['promoModal', 'acctMailModal', 'acctModal', 'closetModal', 'passModal', 'natalPocilgaModal'].some((id) => {
    const el = $(id); return el && !el.classList.contains('hidden');
  });
}
function closePassNews() { const m = $('passNewsModal'); if (m) m.classList.add('hidden'); }
function initPassNews() {
  const modal = $('passNewsModal'); if (!modal) return;
  $('passNewsKicker').textContent = SEASON_NEWS.kicker;
  $('passNewsTitle').textContent = SEASON_NEWS.title;
  $('passNewsBody').textContent = SEASON_NEWS.body;
  $('passNewsOk').textContent = SEASON_NEWS.ok;
  $('passNewsSkip').textContent = SEASON_NEWS.skip;
  $('passNewsOk').onclick = () => { closePassNews(); openPass(); };
  $('passNewsSkip').onclick = closePassNews;
  modal.addEventListener('click', (e) => { if (e.target === modal) closePassNews(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.classList.contains('hidden')) closePassNews(); });
  showPassNewsOnce();
}
function showPassNewsOnce() {
  if (newsSeen() || !seasonActive()) return;
  const tryOpen = () => {
    if (newsSeen() || !seasonActive()) return;
    if (otherModalOpen()) { setTimeout(tryOpen, 700); return; }
    markNewsSeen();
    const m = $('passNewsModal'); if (!m) return;
    m.classList.remove('hidden');
    const ok = $('passNewsOk'); if (ok) ok.focus();
  };
  setTimeout(tryOpen, 500);
}

// ---------- Pop-up "Natal na Pocilga" (4× XP, 23/12 a 31/12/2026 BRT): aparece 1 vez por navegador ----------
const NATAL_KEY = 'docao_natal_pocilga_2026_seen';
function natalSeen() { try { return localStorage.getItem(NATAL_KEY) === '1'; } catch (e) { return true; } }
function markNatalSeen() { try { localStorage.setItem(NATAL_KEY, '1'); } catch (e) { /* sem storage */ } }
function closeNatal() { const m = $('natalPocilgaModal'); if (m) m.classList.add('hidden'); }
function natalBlocked() {
  return ['promoModal', 'acctMailModal', 'acctModal', 'closetModal', 'passModal', 'passNewsModal'].some((id) => {
    const el = $(id); return el && !el.classList.contains('hidden');
  });
}
function initNatalPocilga() {
  const modal = $('natalPocilgaModal'); if (!modal) return;
  $('natalPocilgaOk').onclick = () => { closeNatal(); openPass(); };
  modal.addEventListener('click', (e) => { if (e.target === modal) closeNatal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeNatal(); });
  if (natalSeen()) return;
  const tryOpen = () => {
    if (natalSeen()) return;
    if (xpMultiplier() < 4) return; // só de 23/12 a 31/12 (Brasília); antes disso nem marca como visto
    if (natalBlocked()) { setTimeout(tryOpen, 700); return; }
    markNatalSeen();
    modal.classList.remove('hidden');
    $('natalPocilgaOk').focus();
  };
  setTimeout(tryOpen, 900);
}
