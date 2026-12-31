// Menu de mapas novo (conceito 1): painel ao lado da coluna Jogar.
// Temporada 1 · Ano do Porco em cima, Clássicos embaixo, Aleatório e Aleatório · Temporada 1 no topo.
// Os cards continuam sendo button.mapcard[data-map], porque home-modos.js clica neles pelo seletor.

export const SEASON_RANDOM = 'random-season';
export const SEASON_MAP_IDS = ['nuketown', 'shoot-house', 'shipment', 'crossroads-strike', 'babylon', 'skyline'];
const SEASON_SET = new Set(SEASON_MAP_IDS);
// Mapas guardados no repositório, mas ocultos no jogo para o PR da Temporada 1 (31/12/2026).
export const HIDDEN_MAP_IDS = new Set(['raid', 'mansao2', 'skyline-heliponto', 'galpao-assalto']);
export const isHiddenMapId = (id) => HIDDEN_MAP_IDS.has(id);

export const isSeasonRandom = (id) => id === SEASON_RANDOM;
export const isSeasonMapId = (id) => SEASON_SET.has(id);

export function seasonMapsIn(pool) {
  const byId = new Map(pool.map((m) => [m.id, m]));
  return SEASON_MAP_IDS.filter((id) => !HIDDEN_MAP_IDS.has(id)).map((id) => byId.get(id)).filter(Boolean);
}

export function classicMapsIn(pool) {
  return pool.filter((m) => !SEASON_SET.has(m.id) && !HIDDEN_MAP_IDS.has(m.id));
}

// João, 30/12/2026: nestes modos, só estes Clássicos e os mapas da Temporada 1.
export const CLASSIC_LIMITED_MODES = new Set(['dm', 'tdm', 'dom', 'dom3']);
export const PVP_CLASSIC_MAP_IDS = ['arena', 'celeiro-industrial', 'mercadao', 'vizinhanca-cheers', 'hotmilk', 'posto-nevasca', 'morro-leitao'];
const PVP_CLASSIC_SET = new Set(PVP_CLASSIC_MAP_IDS);
export const isClassicLimitedMode = (mode) => CLASSIC_LIMITED_MODES.has(mode);
export const isMapAllowedForMode = (mode, id) => !HIDDEN_MAP_IDS.has(id) && (!isClassicLimitedMode(mode) || id === 'random' || id === SEASON_RANDOM || SEASON_SET.has(id) || PVP_CLASSIC_SET.has(id));
export function mapsAllowedForMode(mode, pool) {
  return pool.filter((m) => isMapAllowedForMode(mode, m.id));
}

export function pickSeasonMap(pool, avoidId) {
  const list = seasonMapsIn(pool);
  if (!list.length) return null;
  const others = avoidId ? list.filter((m) => m.id !== avoidId) : list;
  const use = others.length ? others : list;
  return use[Math.floor(Math.random() * use.length)].id;
}

export function nextSeasonMap(pool, currentId) {
  const list = seasonMapsIn(pool);
  if (!list.length) return null;
  const i = list.findIndex((m) => m.id === currentId);
  return list[(i + 1) % list.length].id;
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function thumbStyle(thumbs, id, m) {
  // Mapa com foto de capa (GLB: Breeze, Dust 2, Cobertura) usa a foto; a render aérea deles sai sem o modelo.
  const url = (m && m.thumbUrl) || (thumbs && thumbs[id]);
  return url ? ' style="background-image:url(' + url + ')"' : '';
}

function cardHtml(id, name, opts) {
  const { thumb = '', tag = '', small = false, active = false, random = false, season = false } = opts || {};
  const cls = ['mapcard', 'dm23-card', small ? 'dm23-small' : '', active ? 'active' : '', random ? 'random' : '', season ? 'dm23-season' : ''].filter(Boolean).join(' ');
  const pic = random
    ? '<span class="thumb dm23-q">?</span>'
    : '<span class="thumb"' + thumb + '></span>';
  const sub = opts && opts.sub ? '<small>' + esc(opts.sub) + '</small>' : '';
  return '<button type="button" class="' + cls + '" data-map="' + esc(id) + '">' + pic + (tag ? '<span class="dm23-tag">' + esc(tag) + '</span>' : '') + '<span class="mtxt"><b>' + esc(name) + '</b>' + sub + '</span></button>';
}

export function renderMapMenu(grid, cfg) {
  const pool = cfg.pool || [];
  const current = cfg.current;
  const thumbs = cfg.thumbs || {};
  const allowSeasonRandom = !!cfg.allowSeasonRandom;
  const showRandom = cfg.showRandom !== false;
  const season = seasonMapsIn(pool);
  const classics = classicMapsIn(pool);
  let html = '';
  if (showRandom || (allowSeasonRandom && season.length)) {
    html += '<div class="dm23-randrow">';
    if (showRandom) html += cardHtml('random', 'Aleatório', { random: true, sub: 'Qualquer mapa', active: current === 'random' });
    if (allowSeasonRandom && season.length) html += cardHtml(SEASON_RANDOM, 'Aleatório · Temporada 1', { random: true, season: true, sub: 'Só mapas da temporada', active: current === SEASON_RANDOM });
    html += '</div>';
  }
  if (season.length) {
    html += '<div class="dm23-sec"><span class="dm23-tag">Temporada 1</span><h3>Ano do Porco</h3><span class="dm23-line"></span><span class="dm23-count">' + season.length + (season.length === 1 ? ' mapa' : ' mapas') + '</span></div>';
    html += '<div class="dm23-grid">';
    for (const m of season) html += cardHtml(m.id, m.name, { thumb: thumbStyle(thumbs, m.id, m), tag: 'T1', active: current === m.id });
    html += '</div>';
  }
  if (classics.length) {
    html += '<div class="dm23-sec"><h3>Clássicos</h3><span class="dm23-line"></span><span class="dm23-count">' + classics.length + (classics.length === 1 ? ' mapa' : ' mapas') + '</span></div>';
    html += '<div class="dm23-grid dm23-classics">';
    for (const m of classics) html += cardHtml(m.id, m.name, { thumb: thumbStyle(thumbs, m.id, m), small: true, active: current === m.id });
    html += '</div>';
  }
  grid.innerHTML = html;
  grid.classList.add('dm23-grid-root');
  const modal = document.getElementById('mapModal');
  if (modal) modal.classList.add('dm23');
}

export function bindMapMenuClose() {
  const modal = document.getElementById('mapModal');
  if (!modal || modal.dataset.dm23Close === '1') return;
  modal.dataset.dm23Close = '1';
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.add('hidden');
  });
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (modal.classList.contains('hidden')) return;
    e.preventDefault();
    e.stopPropagation();
    modal.classList.add('hidden');
  }, true);
}

export function placeMapPanel() {
  const modal = document.getElementById('mapModal');
  if (!modal) return;
  const lobby = document.getElementById('lobby');
  const lobbyOpen = lobby && !lobby.classList.contains('hidden');
  const col = lobbyOpen ? lobby.querySelector('.lobby-side') : document.querySelector('#menu .ticket-board');
  let left = 408;
  if (col) {
    const r = col.getBoundingClientRect();
    if (r.width > 40) left = Math.round(r.right + 16);
  }
  modal.style.setProperty('--dm23-left', left + 'px');
}
