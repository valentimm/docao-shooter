// =====================================================================
//  Telas integradas do header: Passe, Arsenal e Brechó
//  Mantém o header fixo da home (logo, abas, RECAP, VER OUTROS JOGOS e
//  os 3 botões redondos) e alterna só o conteúdo abaixo dele.
//  Ranking, Amigos, Conta e o resto da home continuam como hoje.
// =====================================================================
import { getAccount } from './account.js';
import { CURRENCY, COIN_ICON } from './shared/closet.js';

const $ = (id) => document.getElementById(id);

let activeTela = ''; // '' | 'passe' | 'arsenal' | 'brecho'
let passPage = '1';

function navButtons() {
  const nav = document.querySelector('#menu .v1-nav');
  if (!nav) return {};
  return {
    jogar: nav.querySelector('[data-menu-view="match"]'),
    passe: nav.querySelector('[data-v1-click="passBtn"]'),
    arsenal: nav.querySelector('[data-menu-view="arsenal"]'),
    brecho: nav.querySelector('[data-v1-click="closetBtn"]'),
    ranking: nav.querySelector('[data-v1-click="rankBtn"]'),
    amigos: nav.querySelector('#friendsNavBtn'),
    conta: nav.querySelector('[data-v1-click="acctBtn"]'),
  };
}

function syncHeaderNav() {
  const btns = navButtons();
  const map = {
    '': btns.jogar,
    passe: btns.passe,
    arsenal: btns.arsenal,
    brecho: btns.brecho,
  };
  for (const key of ['', 'passe', 'arsenal', 'brecho']) {
    const b = map[key];
    if (!b) continue;
    const isOn = activeTela === key;
    b.classList.toggle('ht-active', isOn);
    b.classList.toggle('ht-inactive', !isOn);
    if (key === 'arsenal') b.setAttribute('aria-expanded', String(isOn));
  }
}

function applyTelaState(next) {
  activeTela = next || '';
  const menu = $('menu');
  if (activeTela) {
    document.body.dataset.headerTela = activeTela;
    if (menu) menu.dataset.headerTela = activeTela;
  } else {
    delete document.body.dataset.headerTela;
    if (menu) delete menu.dataset.headerTela;
  }
  syncHeaderNav();
}

function closePassSilently() {
  const modal = $('passModal');
  if (modal && !modal.classList.contains('hidden')) {
    const closeBtn = $('passClose');
    if (closeBtn) closeBtn.click();
    else modal.classList.add('hidden');
  }
}

function closeBrechoSilently() {
  const modal = $('closetModal');
  if (modal && !modal.classList.contains('hidden')) {
    const closeBtn = $('closetClose');
    if (closeBtn) closeBtn.click();
    else modal.classList.add('hidden');
  }
}

function closeArsenalSilently() {
  const sec = $('menu-arsenal');
  const match = $('menu-match');
  const menu = $('menu');
  if (sec && !sec.hidden) sec.hidden = true;
  if (match) match.hidden = false;
  if (menu && menu.dataset.view === 'arsenal') menu.dataset.view = 'match';
}

function closeAllTelas() {
  const prev = activeTela;
  applyTelaState('');
  if (prev === 'passe' || ($('passModal') && !$('passModal').classList.contains('hidden'))) closePassSilently();
  if (prev === 'brecho' || ($('closetModal') && !$('closetModal').classList.contains('hidden'))) closeBrechoSilently();
  if (prev === 'arsenal' || ($('menu-arsenal') && !$('menu-arsenal').hidden)) closeArsenalSilently();
}

function openPasseTela() {
  if (activeTela === 'passe') return;
  closeBrechoSilently();
  closeArsenalSilently();
  applyTelaState('passe');
  const trigger = $('passBtn');
  if (trigger) trigger.click();
  decoratePass();
}

function openArsenalTela() {
  if (activeTela === 'arsenal') return;
  closePassSilently();
  closeBrechoSilently();
  const menu = $('menu');
  for (const name of ['match', 'operator', 'settings']) {
    const el = $('menu-' + name);
    if (el) el.hidden = true;
  }
  const sec = $('menu-arsenal');
  if (sec) sec.hidden = false;
  if (menu) menu.dataset.view = 'arsenal';
  applyTelaState('arsenal');
  const app = $('arsenalApp');
  if (app) app.focus({ preventScroll: true });
}

function openBrechoTela() {
  if (activeTela === 'brecho') return;
  closePassSilently();
  closeArsenalSilently();
  applyTelaState('brecho');
  const trigger = $('closetBtn');
  if (trigger) trigger.click();
  decorateBrecho();
}

// ---------- Decoração leve do Passe (sem mexer nos IDs ou handlers) ----------
function decoratePass() {
  const panel = document.querySelector('#passModal .pass-panel');
  if (!panel) return;

  // 1. Organiza cabeçalho: kicker + título à esquerda, páginas (1–30 / 31–45) + Resgatar Tudo à direita
  const titleRow = panel.querySelector('.pass-title-row');
  if (titleRow && !titleRow.querySelector('.ht-pass-title-left')) {
    const left = document.createElement('div');
    left.className = 'ht-pass-title-left';
    const season = $('passSeason');
    const title = $('passTitle');
    if (season) left.appendChild(season);
    if (title) left.appendChild(title);

    const right = document.createElement('div');
    right.className = 'ht-pass-title-right';
    const pages = document.createElement('div');
    pages.className = 'ht-pass-pages';
    pages.innerHTML =
      '<button type="button" class="ht-chip on" data-ht-pass-page="1">1–30 · Ano do Porco</button>' +
      '<button type="button" class="ht-chip" data-ht-pass-page="2">31–45 · Passe Marvel</button>';
    pages.addEventListener('click', (e) => {
      const b = e.target.closest('[data-ht-pass-page]');
      if (!b) return;
      passPage = b.dataset.htPassPage;
      syncPassPage();
    });
    right.appendChild(pages);
    const claimAll = $('passClaimAll');
    if (claimAll) right.appendChild(claimAll);

    titleRow.innerHTML = '';
    titleRow.appendChild(left);
    titleRow.appendChild(right);
  }

  // 2. Agrupa .pass-mid (prévia esquerda) e .pass-track-wrap (grade direita) em .ht-pass-stage
  const body = $('passBody');
  if (body && !body.querySelector('.ht-pass-stage')) {
    const mid = body.querySelector('.pass-mid');
    const trackWrap = body.querySelector('.pass-track-wrap');
    if (mid && trackWrap) {
      const stage = document.createElement('div');
      stage.className = 'ht-pass-stage';
      body.insertBefore(stage, mid);
      stage.appendChild(mid);
      stage.appendChild(trackWrap);
    }
  }

  syncPassPage();
}

function syncPassPage() {
  const track = $('passTrack');
  if (track) {
    const cards = track.querySelectorAll('.pass-card');
    const hasPage2 = cards.length > 30;
    const pagesWrap = document.querySelector('#passModal .ht-pass-pages');
    if (pagesWrap) pagesWrap.style.display = hasPage2 ? '' : 'none';
    if (!hasPage2) passPage = '1';
    track.dataset.passPage = passPage;
    // Garante rótulo "🔒 NÍVEL X" nos cards bloqueados
    cards.forEach((card, idx) => {
      const lock = card.querySelector('.pass-lock');
      if (lock && lock.textContent.trim() === '🔒') {
        lock.textContent = '🔒 NÍVEL ' + (idx + 1);
      }
    });
  }
  document.querySelectorAll('#passModal [data-ht-pass-page]').forEach((b) => {
    b.classList.toggle('on', b.dataset.htPassPage === passPage);
  });
}

// ---------- Decoração leve do Brechó (sem mexer nos IDs ou handlers) ----------
function decorateBrecho() {
  const panel = $('closetPanel');
  if (!panel) return;
  if (!panel.querySelector('.ht-brecho-head')) {
    const head = document.createElement('div');
    head.className = 'ht-brecho-head';

    const left = document.createElement('div');
    left.className = 'ht-brecho-title-left';
    const kicker = document.createElement('span');
    kicker.className = 'ht-kicker';
    kicker.textContent = 'LOJA E VISUAL DO DOCÃO';
    const title = $('closetTitle');
    left.appendChild(kicker);
    if (title) left.appendChild(title);

    const right = document.createElement('div');
    right.className = 'ht-brecho-right';
    const tabs = panel.querySelector('.otabs');
    if (tabs) right.appendChild(tabs);
    const coins = document.createElement('div');
    coins.className = 'ht-coins';
    coins.id = 'htBrechoCoins';
    right.appendChild(coins);

    head.appendChild(left);
    head.appendChild(right);
    panel.insertBefore(head, panel.firstChild);
  }
  syncBrechoCoins();
}

function syncBrechoCoins() {
  const pill = $('htBrechoCoins');
  if (!pill) return;
  const a = getAccount();
  if (!a) {
    pill.style.display = 'none';
    return;
  }
  pill.style.display = '';
  if (a.dev) {
    pill.innerHTML = COIN_ICON + ' <b>∞</b> ' + CURRENCY;
  } else {
    pill.innerHTML = COIN_ICON + ' <b>' + (a.coins | 0) + '</b> ' + CURRENCY;
  }
}

// ---------- Inicialização e ouvintes ----------
function initHeaderTelas() {
  const menu = $('menu');
  if (!menu) return;

  decoratePass();
  decorateBrecho();
  syncHeaderNav();

  // Intercepta cliques no header (fase de captura) para Passe, Arsenal, Brechó e Jogar
  const nav = menu.querySelector('.v1-nav');
  if (nav) {
    nav.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn || !nav.contains(btn)) return;

      if (btn.dataset.menuView === 'match') {
        if (activeTela) {
          e.preventDefault();
          e.stopImmediatePropagation();
          closeAllTelas();
        }
        return;
      }
      if (btn.dataset.v1Click === 'passBtn') {
        e.preventDefault();
        e.stopImmediatePropagation();
        openPasseTela();
        return;
      }
      if (btn.dataset.menuView === 'arsenal') {
        e.preventDefault();
        e.stopImmediatePropagation();
        openArsenalTela();
        return;
      }
      if (btn.dataset.v1Click === 'closetBtn') {
        e.preventDefault();
        e.stopImmediatePropagation();
        openBrechoTela();
        return;
      }
      // Ranking, Amigos, Conta: fecha tela ativa e deixa o fluxo original agir
      if (activeTela) closeAllTelas();
    }, true);
  }

  // Ajustes (engrenagem) ou Recap fecham tela ativa antes de abrir
  const settingsBtn = menu.querySelector('.settings-cap');
  if (settingsBtn) {
    settingsBtn.addEventListener('click', () => {
      if (activeTela) closeAllTelas();
    }, true);
  }
  const recapBtn = $('recapBtn');
  if (recapBtn) {
    recapBtn.addEventListener('click', () => {
      if (activeTela) closeAllTelas();
    }, true);
  }

  // Ações internas do Arsenal que voltam para a Home (Tiroteio, Truco, Fechar caixa)
  const arsenalApp = $('arsenalApp');
  if (arsenalApp) {
    arsenalApp.addEventListener('click', (e) => {
      const act = e.target.closest('[data-action]');
      if (!act) return;
      const name = act.dataset.action;
      if (name === 'shoot' || name === 'truco' || name === 'close') {
        if (activeTela === 'arsenal') applyTelaState('');
      }
    });
  }

  // Tecla Esc no Arsenal integrado
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || activeTela !== 'arsenal') return;
    const app = $('arsenalApp');
    const step = app ? app.dataset.step : '1';
    e.preventDefault();
    e.stopImmediatePropagation();
    if (step === '3') {
      const back = app.querySelector('[data-action="weapons"]');
      if (back) back.click();
    } else if (step === '2') {
      const back = app.querySelector('[data-action="classes"]');
      if (back) back.click();
    } else {
      closeAllTelas();
    }
  }, true);

  // Observa #passModal (cobre Missão Global, Ver no Passe, Natal na Pocilga, Esc, etc.)
  const passModal = $('passModal');
  if (passModal) {
    new MutationObserver(() => {
      const open = !passModal.classList.contains('hidden');
      if (open) {
        if (activeTela === 'brecho') closeBrechoSilently();
        if (activeTela === 'arsenal') closeArsenalSilently();
        applyTelaState('passe');
        decoratePass();
      } else if (activeTela === 'passe') {
        applyTelaState('');
      }
    }).observe(passModal, { attributes: true, attributeFilter: ['class'] });
  }

  // Observa re-render da trilha do Passe para manter página e rótulos
  const passTrack = $('passTrack');
  if (passTrack) {
    new MutationObserver(() => syncPassPage()).observe(passTrack, { childList: true });
  }

  // Observa #closetModal (cobre Desafios, Caixotes, Esc, etc.)
  const closetModal = $('closetModal');
  if (closetModal) {
    new MutationObserver(() => {
      const open = !closetModal.classList.contains('hidden');
      if (open) {
        if (activeTela === 'passe') closePassSilently();
        if (activeTela === 'arsenal') closeArsenalSilently();
        applyTelaState('brecho');
        decorateBrecho();
      } else if (activeTela === 'brecho') {
        applyTelaState('');
      }
    }).observe(closetModal, { attributes: true, attributeFilter: ['class'] });
  }

  const closetWallet = $('closetWallet');
  if (closetWallet) {
    new MutationObserver(() => syncBrechoCoins()).observe(closetWallet, { childList: true, subtree: true, characterData: true });
  }

  // Se o menu fechar (entrou em partida/lobby/quartel), fecha qualquer tela do header
  new MutationObserver(() => {
    if (menu.classList.contains('hidden') && activeTela) closeAllTelas();
  }).observe(menu, { attributes: true, attributeFilter: ['class'] });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHeaderTelas, { once: true });
} else {
  initHeaderTelas();
}
