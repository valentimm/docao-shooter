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
  for (const fn of listeners) fn(loadout.slice());
}
export function onKsLoadoutChange(fn) { listeners.add(fn); }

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
  root.querySelector('.ksm-hint').textContent = open ? 'Escolha um slot e depois o killstreak que entra no lugar. Sempre 3.' : 'Sempre 3 killstreaks. O Fim da chapa (15) continua surpresa.';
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
  root.setAttribute('aria-label', 'Killstreaks');
  root.innerHTML = '<div class="ksm-head"><span class="ksm-title">Killstreaks · 3</span><button type="button" class="ksm-toggle" aria-expanded="false">↻ TROCAR</button></div>' +
    '<div class="ksm-slots" role="group" aria-label="Killstreaks equipados"></div><p class="ksm-hint"></p>' +
    '<div class="ksm-list" role="group" aria-label="Lista de killstreaks" hidden></div>' +
    '<p class="ksm-nuke">☠ Nuke · Fim da chapa: surpresa, a cada 15 abates seguidos.</p>';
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
