// Menu: troca dos 3 killstreaks equipados. Sempre exatamente 3; a Nuke fica fora (surpresa no 15).
// Escolha salva em localStorage (docao.killstreaks). Vale nas partidas offline; o online segue o ciclo antigo do servidor.
import { KS_CATALOG, KS_STORE_KEY, ksInfo, normalizeKsLoadout, swapKsLoadout } from './shared/killstreaks.js';

let loadout = null;
const listeners = new Set();

export function getKsLoadout() {
  if (!loadout) {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(KS_STORE_KEY) || 'null'); } catch { raw = null; }
    loadout = normalizeKsLoadout(raw);
  }
  return loadout.slice();
}
function save(next) {
  loadout = normalizeKsLoadout(next);
  try { localStorage.setItem(KS_STORE_KEY, JSON.stringify(loadout)); } catch {}
  render();
  renderPause();
  for (const fn of listeners) fn(loadout.slice());
}
export function onKsLoadoutChange(fn) { listeners.add(fn); }
// outra aba mudou a escolha: relê e redesenha os dois seletores (home e pausa)
if (typeof window !== 'undefined') window.addEventListener('storage', (e) => { if (e.key === KS_STORE_KEY) { loadout = null; render(); renderPause(); for (const fn of listeners) fn(getKsLoadout()); } });

let root = null, selected = null, open = false;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shortName = (id) => (ksInfo(id)?.name || id).split(' · ')[0];

function render() {
  if (!root) return;
  const cur = getKsLoadout();
  if (!selected || !cur.includes(selected)) selected = cur[0];
  root.querySelector('.ksm-slots').innerHTML = cur.map((id, i) => {
    const k = ksInfo(id);
    return '<button type="button" class="ksm-slot' + (id === selected ? ' sel' : '') + '" data-slot="' + id + '" aria-pressed="' + (id === selected) + '" title="' + esc(k.name) + '">' +
      '<small>SLOT ' + (i + 1) + '</small><b>' + esc(shortName(id)) + '</b><span>' + k.cost + ' abates' + (k.ready ? '' : ' · em breve') + '</span></button>';
  }).join('');
  root.querySelector('.ksm-list').innerHTML = KS_CATALOG.map((k) => {
    const on = cur.includes(k.id);
    return '<button type="button" class="ksm-item' + (on ? ' on' : '') + '" data-ks="' + k.id + '" aria-pressed="' + on + '">' +
      '<i>' + k.cost + '</i><b>' + esc(shortName(k.id)) + '</b>' + (k.ready ? '' : '<em>em breve</em>') + (on ? '<u>✓</u>' : '') + '</button>';
  }).join('');
  root.querySelector('.ksm-list').hidden = !open; if (open) root.scrollIntoView({ block: 'nearest' });
  const t = root.querySelector('.ksm-toggle');
  t.textContent = open ? 'FECHAR' : '↻ TROCAR';
  t.setAttribute('aria-expanded', String(open));
  root.querySelector('.ksm-hint').textContent = open ? 'Escolha um slot e depois o reforço que entra no lugar. Sempre 3.' : 'Sempre 3 reforços. O Fim da chapa (15) continua surpresa.';
}

export function mountKsMenu() {
  if (root || typeof document === 'undefined') return;
  const host = document.getElementById('menu-match');
  if (!host) return;
  const style = document.createElement('style');
  style.id = 'ksm-style';
  style.textContent = [
    '#ksMenu{box-sizing:border-box;width:100%;max-width:100%;min-width:0;margin:0;padding:8px 11px;background:var(--v1-glass,rgba(12,20,42,.66));border:1px solid var(--v1-border,rgba(255,255,255,.15));border-radius:6px;color:#f8fafc;font-family:var(--v1-body,sans-serif)}',
    '#ksMenu .ksm-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 6px}',
    '#ksMenu .ksm-title{color:var(--v1-accent,#9fc3ff);font-family:var(--v1-display,sans-serif);font-weight:700;font-size:12px;line-height:1;letter-spacing:1.4px;text-transform:uppercase}',
    '#ksMenu .ksm-toggle{margin:0;padding:3px 8px;min-height:0;width:auto;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);border-radius:4px;color:#f8fafc;font:700 11px var(--v1-display,sans-serif);letter-spacing:1px;cursor:pointer;box-shadow:none;text-shadow:none}',
    '#ksMenu .ksm-toggle:hover{background:rgba(255,255,255,.16)}',
    '#ksMenu .ksm-slots{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}',
    '#ksMenu .ksm-slot{box-sizing:border-box;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:2px;margin:0;padding:6px 7px;min-height:0;width:auto;text-align:left;background:var(--v1-glass-input,rgba(8,14,30,.78));border:1px solid rgba(255,255,255,.18);border-radius:4px;color:#f8fafc;cursor:pointer;box-shadow:none;text-shadow:none}',
    '#ksMenu .ksm-slot small{font:700 9px var(--v1-display,sans-serif);letter-spacing:1.2px;color:var(--v1-text-2,rgba(226,232,240,.84))}',
    '#ksMenu .ksm-slot b{font:700 12px var(--v1-body,sans-serif);line-height:1.15}',
    '#ksMenu .ksm-slot span{font-size:10px;color:var(--v1-text-2,rgba(226,232,240,.84))}',
    '#ksMenu .ksm-slot.sel{border-color:var(--v1-accent,#9fc3ff);box-shadow:0 0 0 1px var(--v1-accent,#9fc3ff) inset}',
    '#ksMenu .ksm-hint{margin:6px 0 0;font-size:10.5px;line-height:1.3;color:var(--v1-text-2,rgba(226,232,240,.84))}',
    '#ksMenu .ksm-list{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin-top:7px}',
    '#ksMenu .ksm-list[hidden]{display:none}',
    '#ksMenu .ksm-item{box-sizing:border-box;min-width:0;flex-wrap:wrap;position:relative;display:flex;align-items:center;gap:5px;margin:0;padding:5px 6px;min-height:0;width:auto;text-align:left;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.14);border-radius:4px;color:#f8fafc;cursor:pointer;box-shadow:none;text-shadow:none}',
    '#ksMenu .ksm-item:hover{background:rgba(255,255,255,.12)}',
    '#ksMenu .ksm-item i{flex:none;min-width:18px;font:800 12px var(--v1-display,sans-serif);font-style:normal;text-align:center;color:var(--v1-accent,#9fc3ff)}',
    '#ksMenu .ksm-item b{font:600 11px var(--v1-body,sans-serif);line-height:1.1;min-width:0;overflow-wrap:anywhere}',
    '#ksMenu .ksm-item em{font-size:8.5px;font-style:normal;opacity:.7;text-transform:uppercase;letter-spacing:.5px}',
    '#ksMenu .ksm-item u{margin-left:auto;text-decoration:none;font-size:11px}',
    '#ksMenu .ksm-item.on{border-color:var(--v1-accent,#9fc3ff);background:rgba(159,195,255,.14);cursor:default}',
    '#ksMenu .ksm-nuke{margin:6px 0 0;font-size:10.5px;color:var(--v1-text-2,rgba(226,232,240,.84))}',
  ].join('\n');
  document.head.appendChild(style);
  root = document.createElement('div');
  root.id = 'ksMenu';
  root.setAttribute('aria-label', 'Reforços');
  root.innerHTML = '<div class="ksm-head"><span class="ksm-title">Reforços · 3</span><button type="button" class="ksm-toggle" aria-expanded="false">↻ TROCAR</button></div>' +
    '<div class="ksm-slots" role="group" aria-label="Reforços equipados"></div><p class="ksm-hint"></p>' +
    '<div class="ksm-list" role="group" aria-label="Lista de reforços" hidden></div>' +
    '<p class="ksm-nuke">☠ Fim da chapa: surpresa, a cada 15 abates seguidos.</p>';
  const team = document.getElementById('menuTeam');
  if (team && team.parentElement === host) team.after(root); else host.appendChild(root);
  root.addEventListener('click', (ev) => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.classList.contains('ksm-toggle')) { open = !open; render(); return; }
    if (b.dataset.slot) { selected = b.dataset.slot; open = true; render(); return; }
    if (b.dataset.ks) {
      const cur = getKsLoadout();
      if (cur.includes(b.dataset.ks)) return; // já equipado: não dá pra tirar (sempre 3)
      const next = swapKsLoadout(cur, selected, b.dataset.ks);
      selected = b.dataset.ks;
      save(next);
    }
  });
  render();
}

// ---------------- Pausa: mesmo seletor, mesma escolha (docao.killstreaks) da home ----------------
// Painel #pauseKs no meio da pausa, fechado por padrão: abre só com #pause.ks-on (item Killstreaks). Slots + lista: escolhe o slot e depois o killstreak que entra.
let pauseRoot = null, pauseSelected = null;

function renderPause() {
  if (!pauseRoot) return;
  const cur = getKsLoadout();
  if (!pauseSelected || !cur.includes(pauseSelected)) pauseSelected = cur[0];
  pauseRoot.querySelector('.pks-slots').innerHTML = cur.map((id, i) => {
    const k = ksInfo(id);
    return '<button type="button" class="pks-slot' + (id === pauseSelected ? ' sel' : '') + '" data-slot="' + id + '" aria-pressed="' + (id === pauseSelected) + '" title="' + esc(k.name) + '">' +
      '<small>Slot ' + (i + 1) + ' · ' + k.cost + ' abates</small><b>' + esc(shortName(id)) + '</b></button>';
  }).join('');
  pauseRoot.querySelector('.pks-list').innerHTML = KS_CATALOG.map((k) => {
    const on = cur.includes(k.id);
    return '<button type="button" class="pks-item' + (on ? ' on' : '') + '" data-ks="' + k.id + '" aria-pressed="' + on + '">' +
      '<i>' + k.cost + '</i><b>' + esc(shortName(k.id)) + '</b>' + (k.ready ? '' : '<em>em breve</em>') + (on ? '<u>✓</u>' : '') + '</button>';
  }).join('');
  const slotNo = cur.indexOf(pauseSelected) + 1;
  pauseRoot.querySelector('.pks-hint').textContent = 'Slot ' + slotNo + ' escolhido (' + shortName(pauseSelected) + '). Clique no reforço que entra no lugar. Sempre 3.';
}

export function mountPauseKsMenu() {
  if (pauseRoot || typeof document === 'undefined') return;
  const board = document.querySelector('#pause .pause-board');
  if (!board) return;
  const style = document.createElement('style');
  style.id = 'pks-style';
  style.textContent = [
    '#pause .pause-brief{display:none !important}',
    '#pause .pause-options{display:none !important}',
    '#pause.options-on .pause-options{display:block !important}',
    '#pause.loadout-on .pause-options, #pause.loadout-on #pauseKs{display:none !important}',
    '#pause #pauseKs{display:none !important;grid-column:2;align-self:start;margin-top:28px;max-height:calc(100vh - 56px);overflow:auto;box-sizing:border-box;width:100%;max-width:560px;padding:16px 18px;background:rgba(74,46,30,.82);border:1px solid rgba(255,255,255,.18);border-left:3px solid #F2B33D;box-shadow:0 14px 36px rgba(0,0,0,.45);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);color:#F6E7C8}',
    '#pause.ks-on #pauseKs{display:block !important}',
    '#pause.options-on #pauseKs, #pause.loadout-on #pauseKs, #pause #pauseKs[hidden]{display:none !important}',
    '#pause #pauseKs h3{margin:0 0 12px;padding-bottom:10px;border-bottom:1px solid rgba(201,162,107,.45);color:#F6E7C8;font:800 22px/1.1 var(--t3-display,var(--font,sans-serif));letter-spacing:1.4px;text-transform:uppercase}',
    '#pause #pauseKs .pks-slots{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}',
    '#pause #pauseKs .pks-slot{box-sizing:border-box;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:4px;margin:0;padding:8px 10px;min-height:0;width:auto;text-align:left;background:rgba(30,18,11,.45);border:1px solid rgba(201,162,107,.55);border-radius:0;color:#F6E7C8;cursor:pointer;box-shadow:none;text-shadow:none}',
    '#pause #pauseKs .pks-slot:hover{background:rgba(30,18,11,.65);border-color:#C9A26B}',
    '#pause #pauseKs .pks-slot small{font:700 10px/1.1 var(--t3-display,sans-serif);letter-spacing:1px;text-transform:uppercase;color:rgba(246,231,200,.72)}',
    '#pause #pauseKs .pks-slot b{font:800 14px/1.15 var(--t3-display,sans-serif);letter-spacing:.4px;text-transform:uppercase;color:#F6E7C8}',
    '#pause #pauseKs .pks-slot.sel{border-color:#F2B33D;box-shadow:0 0 0 1px #F2B33D inset;background:rgba(242,179,61,.14)}',
    '#pause #pauseKs .pks-slot.sel small{color:#F2B33D}',
    '#pause #pauseKs .pks-hint, #pause #pauseKs .pks-note{margin:9px 0 0;font:600 12.5px/1.35 var(--t3-display,sans-serif);letter-spacing:.3px;color:rgba(246,231,200,.78)}',
    '#pause #pauseKs .pks-list{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:10px}',
    '#pause #pauseKs .pks-item{box-sizing:border-box;min-width:0;position:relative;display:flex;align-items:center;gap:6px;margin:0;padding:6px 8px;min-height:0;width:auto;text-align:left;background:rgba(30,18,11,.38);border:1px solid rgba(201,162,107,.4);border-radius:0;color:#F6E7C8;cursor:pointer;box-shadow:none;text-shadow:none}',
    '#pause #pauseKs .pks-item:hover{background:rgba(242,179,61,.16);border-color:#C9A26B}',
    '#pause #pauseKs .pks-item i{flex:none;min-width:18px;font:800 14px var(--t3-display,sans-serif);font-style:normal;text-align:center;color:#F2B33D}',
    '#pause #pauseKs .pks-item b{font:700 12px/1.15 var(--t3-display,sans-serif);letter-spacing:.3px;min-width:0;overflow-wrap:anywhere;color:#F6E7C8}',
    '#pause #pauseKs .pks-item em{font-size:8.5px;font-style:normal;opacity:.7;text-transform:uppercase;letter-spacing:.5px}',
    '#pause #pauseKs .pks-item u{margin-left:auto;text-decoration:none;font-size:12px;color:#F2B33D}',
    '#pause #pauseKs .pks-item.on{border-color:#F2B33D;background:rgba(242,179,61,.12);cursor:default}',
    '#pause #pauseKs .pks-note{margin-top:10px;padding-top:8px;border-top:1px solid rgba(201,162,107,.35);color:rgba(246,231,200,.66)}',
    '#pause #pauseKsBtn.is-on{color:#F2B33D !important}',
    '@media (max-height:760px){#pause #pauseKs{margin-top:18px;padding:12px 14px}#pause #pauseKs h3{font-size:19px !important;margin-bottom:9px}#pause #pauseKs .pks-item{padding:5px 7px}}',
    '@media (max-width:900px){#pause #pauseKs{grid-column:1 / -1;max-width:none}#pause #pauseKs .pks-list{grid-template-columns:repeat(2,minmax(0,1fr))}}',
  ].join('\n');
  document.head.appendChild(style);
  pauseRoot = document.createElement('section');
  pauseRoot.id = 'pauseKs';
  pauseRoot.setAttribute('aria-label', 'Reforços');
  pauseRoot.innerHTML = '<h3>Reforços</h3>' +
    '<div class="pks-slots" role="group" aria-label="Reforços equipados"></div>' +
    '<p class="pks-hint"></p>' +
    '<div class="pks-list" role="group" aria-label="Lista de reforços"></div>' +
    '<p class="pks-note">Vale na hora, nesta partida. O que você já ganhou continua guardado. A mesma escolha fica salva na home. ☠ Fim da chapa: surpresa, a cada 15 abates seguidos.</p>';
  const opts = document.getElementById('pauseOptions');
  if (opts && opts.parentElement === board) opts.after(pauseRoot); else board.appendChild(pauseRoot);
  pauseRoot.addEventListener('click', (ev) => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.slot) { pauseSelected = b.dataset.slot; renderPause(); return; }
    if (b.dataset.ks) {
      const cur = getKsLoadout();
      if (cur.includes(b.dataset.ks)) { pauseSelected = b.dataset.ks; renderPause(); return; } // já equipado: não dá pra tirar (sempre 3)
      const next = swapKsLoadout(cur, pauseSelected, b.dataset.ks);
      pauseSelected = b.dataset.ks;
      save(next);
    }
  });
  renderPause();
}

export function refreshPauseKsMenu() { renderPause(); }
