// =====================================================================
//  Telas integradas do header: Passe, Arsenal e Brechó
//  Mantém o header fixo da home (logo, abas, RECAP, VER OUTROS JOGOS e
//  os 3 botões redondos) e alterna só o conteúdo abaixo dele.
//  Ranking, Amigos, Conta e o resto da home continuam como hoje.
// =====================================================================
import { getAccount } from './account.js';
import { CURRENCY, COIN_ICON } from './shared/closet.js';

const $ = (id) => document.getElementById(id);

let activeTela = ''; // '' | 'passe' | 'arsenal' | 'brecho' | 'ranking'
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
    ranking: btns.ranking,
  };
  for (const key of ['', 'passe', 'arsenal', 'brecho', 'ranking']) {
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

function closeRankSilently() {
  const modal = $('rankModal');
  if (modal && !modal.classList.contains('hidden')) modal.classList.add('hidden');
}

// Ranking aberto pela home vira tela integrada (concept 3). Fora da home
// (telão do Quartel, com o menu fechado) continua o modal de antes.
function rankAsTela() {
  const menu = $('menu');
  return !!menu && !menu.classList.contains('hidden');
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
  if (prev === 'ranking' || ($('rankModal') && !$('rankModal').classList.contains('hidden'))) closeRankSilently();
}

function openPasseTela() {
  if (activeTela === 'passe') return;
  closeBrechoSilently();
  closeArsenalSilently();
  closeRankSilently();
  applyTelaState('passe');
  const trigger = $('passBtn');
  if (trigger) trigger.click();
  decoratePass();
}

function openArsenalTela() {
  if (activeTela === 'arsenal') return;
  closePassSilently();
  closeBrechoSilently();
  closeRankSilently();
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
  closeRankSilently();
  applyTelaState('brecho');
  const trigger = $('closetBtn');
  if (trigger) trigger.click();
  decorateBrecho();
}

function openRankingTela() {
  if (activeTela === 'ranking') return;
  closePassSilently();
  closeBrechoSilently();
  closeArsenalSilently();
  applyTelaState('ranking');
  const trigger = $('rankBtn');
  if (trigger) trigger.click();
  decorateRank();
}

// Destaque da coluna pela qual o ranking está ordenado + seta do modo ativo (via CSS)
function decorateRank() {
  const body = $('rankBody');
  if (!body) return;
  const sortBtn = document.querySelector('#rankModal .rank-sort button.active');
  const pit = !!body.querySelector('td.stars') || !!document.querySelector('#rankModal .rank-sort.hidden');
  if (pit) delete body.dataset.sort;
  else body.dataset.sort = sortBtn ? sortBtn.dataset.sort : 'kills';
  // Números com separador de milhar pt-BR, como no concept (7243 -> 7.243)
  if (!pit) {
    for (const tr of body.querySelectorAll('tbody tr')) {
      const tds = tr.children;
      for (const i of [2, 3, 5]) {
        const td = tds[i];
        if (td && /^\d{4,}$/.test(td.textContent.trim())) td.textContent = Number(td.textContent.trim()).toLocaleString('pt-BR');
      }
    }
  }
}

// ---------- Decoração leve do Passe (sem mexer nos IDs ou handlers) · concept 1: trilha horizontal ----------
function decoratePass() {
  const panel = document.querySelector('#passModal .pass-panel');
  if (!panel) return;

  // 1. Cabeçalho: kicker + título à esquerda; abas 1–30 / 31–45 e "Como ganhar XP" à direita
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
    pages.setAttribute('role', 'tablist');
    pages.innerHTML =
      '<button type="button" class="ht-pass-tab on" data-ht-pass-page="1">1–30 · Ano do Porco</button>' +
      '<button type="button" class="ht-pass-tab" data-ht-pass-page="2">31–45 · Passe Marvel</button>';
    pages.addEventListener('click', (e) => {
      const b = e.target.closest('[data-ht-pass-page]');
      if (!b) return;
      passPage = b.dataset.htPassPage;
      syncPassPage();
      scrollTrackTo(passPage === '2' ? 30 : 0, true);
    });
    right.appendChild(pages);
    const rules = document.createElement('button');
    rules.type = 'button';
    rules.className = 'ht-pass-rules';
    rules.setAttribute('aria-expanded', 'false');
    rules.innerHTML = '<i aria-hidden="true">?</i>Como ganhar XP';
    rules.addEventListener('click', (e) => {
      e.stopPropagation();
      const foot = panel.querySelector('.pass-foot');
      if (!foot) return;
      const open = foot.classList.toggle('ht-open');
      rules.setAttribute('aria-expanded', String(open));
    });
    right.appendChild(rules);

    titleRow.innerHTML = '';
    titleRow.appendChild(left);
    titleRow.appendChild(right);
  }

  // 2. "Resgatar tudo" vai para a coluna ao lado do progresso (vira "Nada para resgatar" quando não há nada)
  // (o #passHead é reescrito a cada render, então o botão fica ao lado dele, dentro de um grupo)
  const head = $('passHead');
  const claimAll = $('passClaimAll');
  if (head && claimAll && !head.parentElement.classList.contains('ht-pass-prog')) {
    const prog = document.createElement('div');
    prog.className = 'ht-pass-prog';
    head.parentElement.insertBefore(prog, head);
    prog.appendChild(head);
    prog.appendChild(claimAll);
  }

  // 3. Setas laterais da trilha
  const wrap = panel.querySelector('.pass-track-wrap');
  if (wrap && !wrap.querySelector('.ht-pass-arrow')) {
    for (const dir of [-1, 1]) {
      const a = document.createElement('button');
      a.type = 'button';
      a.className = 'ht-pass-arrow ' + (dir < 0 ? 'l' : 'r');
      a.setAttribute('aria-label', dir < 0 ? 'Recompensas anteriores' : 'Próximas recompensas');
      a.textContent = dir < 0 ? '‹' : '›';
      a.addEventListener('click', () => {
        const t = $('passTrack');
        if (t) t.scrollBy({ left: dir * Math.max(240, t.clientWidth * 0.75), behavior: 'smooth' });
      });
      wrap.appendChild(a);
    }
    const t = $('passTrack');
    if (t) t.addEventListener('scroll', syncArrows, { passive: true });
  }

  syncPassPage();
  syncPassTexts();
}

function trackCards() {
  const t = $('passTrack');
  return t ? [...t.querySelectorAll('.pass-card')] : [];
}

// Leva o nível de índice "index" para perto do centro, deixando alguns níveis anteriores à esquerda (como no concept: 9 a 16 com o 13 no meio)
function scrollTrackTo(index, smooth = true) {
  const t = $('passTrack');
  const cards = trackCards();
  const c = cards[index];
  if (!t || !c) return;
  const w = c.offsetWidth;
  const left = index <= 0 ? 0 : c.offsetLeft - w * 3.5 - Math.max(0, (t.clientWidth - w * 8) / 2);
  t.scrollTo({ left: Math.max(0, left), behavior: smooth ? 'smooth' : 'auto' });
}

function syncArrows() {
  const t = $('passTrack');
  const wrap = t && t.closest('.pass-track-wrap');
  if (!wrap) return;
  const l = wrap.querySelector('.ht-pass-arrow.l'), r = wrap.querySelector('.ht-pass-arrow.r');
  if (l) l.classList.toggle('off', t.scrollLeft <= 2);
  if (r) r.classList.toggle('off', t.scrollLeft + t.clientWidth >= t.scrollWidth - 2);
}

let passCentered = false;
function syncPassPage() {
  const track = $('passTrack');
  if (track) {
    const cards = track.querySelectorAll('.pass-card');
    const hasPage2 = cards.length > 30;
    const pagesWrap = document.querySelector('#passModal .ht-pass-pages');
    if (pagesWrap) pagesWrap.style.display = hasPage2 ? '' : 'none';
    if (!hasPage2) passPage = '1';
    // Trilha única horizontal com os 45 níveis (as abas só levam até o começo de cada trecho)
    delete track.dataset.passPage;
    // Linha do tempo: até onde o jogador chegou (último nível resgatado ou liberado)
    let reached = -1;
    cards.forEach((card, idx) => {
      if (card.classList.contains('got') || card.classList.contains('open')) reached = idx;
      const lock = card.querySelector('.pass-lock');
      if (lock && !lock.classList.contains('ht-missing') && !/^🔒 NÍVEL/.test(lock.textContent.trim())) lock.textContent = '🔒 NÍVEL ' + (idx + 1);
    });
    if (cards.length) {
      const w = cards[0].offsetWidth || 1;
      track.style.setProperty('--ht-line-left', (cards[0].offsetLeft + w / 2) + 'px');
      track.style.setProperty('--ht-line-width', ((cards.length - 1) * w) + 'px');
      const frac = reached < 0 ? 0 : Math.min(cards.length - 1, reached + 0.5);
      track.style.setProperty('--ht-line-done', (frac * w) + 'px');
    }
    const modal = $('passModal');
    if (cards.length && !passCentered && modal && !modal.classList.contains('hidden')) {
      passCentered = true;
      const next = [...cards].findIndex((c) => c.classList.contains('next'));
      const target = next >= 0 ? next : Math.max(0, reached);
      requestAnimationFrame(() => { scrollTrackTo(target, false); syncArrows(); });
    }
    syncArrows();
  }
  document.querySelectorAll('#passModal [data-ht-pass-page]').forEach((b) => {
    b.classList.toggle('on', b.dataset.htPassPage === passPage);
  });
}

// Textos no formato do concept (sem mexer na lógica do Passe)
function syncPassTexts() {
  const title = $('passTitle');
  if (title) {
    const clean = title.textContent.replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu, '').trim();
    if (clean && clean !== title.textContent) title.textContent = clean;
  }
  const season = $('passSeason');
  if (season) {
    const endsEl = document.querySelector('#passHead .pass-xp-top span');
    const ends = endsEl ? endsEl.textContent.trim() : '';
    if (!season.dataset.htBase) season.dataset.htBase = season.textContent;
    const txt = season.dataset.htBase.replace(/:\s*/, ' · ') + (ends ? ' · ' + ends : '');
    if (season.textContent !== txt) season.textContent = txt;
  }
  const small = document.querySelector('#passHead .pass-level small:last-child');
  if (small && /^de /.test(small.textContent)) small.textContent = small.textContent.replace(/^de /, '/ ');
  // bônus do dia em texto curto, como no concept ("4× XP · Natal na Pocilga até 31/12")
  const bonus = document.querySelector('#passHead .pass-2x');
  if (bonus && !bonus.dataset.htShort) {
    const t = bonus.textContent;
    const short = /4×/.test(t) ? '🎄 4× XP · Natal na Pocilga até 31/12' : /2×/.test(t) ? '⚡ 2× XP hoje' : '';
    if (short) { bonus.textContent = short; bonus.dataset.htShort = '1'; }
  }
  // próximo nível bloqueado: mostra quanto falta de XP, como no concept ("Faltam 532 XP")
  const nextCard = document.querySelector('#passTrack .pass-card.next');
  const topB = document.querySelector('#passHead .pass-xp-top b');
  if (nextCard && topB && nextCard.classList.contains('locked')) {
    const m = topB.textContent.match(/([\d.]+)\s*\/\s*([\d.]+)\s*XP/);
    const lock = nextCard.querySelector('.pass-lock');
    if (m && lock) {
      const into = +m[1].replace(/\./g, ''), need = +m[2].replace(/\./g, '');
      const txt = 'Faltam ' + Math.max(0, need - into).toLocaleString('pt-BR') + ' XP';
      if (lock.textContent !== txt) { lock.textContent = txt; lock.classList.add('ht-missing'); }
    }
  }
  const claim = $('passClaimAll');
  if (claim && claim.disabled && claim.textContent !== 'Nada para resgatar') claim.textContent = 'Nada para resgatar';
  // layout v4: o 4× XP fica 14px à esquerda do "Resgatar tudo", então acompanha a largura do botão
  const prog = document.querySelector('#passModal .ht-pass-prog');
  if (claim && prog) {
    const w = Math.round(claim.getBoundingClientRect().width);
    if (w > 0 && prog.style.getPropertyValue('--ht-passe-claim-w') !== w + 'px') prog.style.setProperty('--ht-passe-claim-w', w + 'px');
  }

  // Destaque da direita: por padrão a próxima recompensa; se o jogador clicar em outro nível, mostra o escolhido
  const detail = $('passDetail');
  if (detail) {
    const selCard = document.querySelector('#passTrack .pass-card.sel');
    const kicker = detail.querySelector('.pass-kicker');
    if (kicker && selCard) {
      const n = selCard.querySelector('.pass-num')?.textContent.trim();
      const label = selCard.classList.contains('next') ? 'Próxima recompensa · nível ' + n : 'Nível ' + n;
      if (kicker.textContent !== label) kicker.textContent = label;
    }
    const h3 = detail.querySelector('h3');
    if (h3 && h3.firstChild && h3.firstChild.nodeType === 3) {
      const t = h3.firstChild.textContent.replace(/^\s*[\u{1F300}-\u{1FAFF}\u2600-\u27BF]\uFE0F?\s*/u, '');
      if (t !== h3.firstChild.textContent) h3.firstChild.textContent = t;
    }
  }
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
      if (btn.dataset.v1Click === 'rankBtn') {
        e.preventDefault();
        e.stopImmediatePropagation();
        openRankingTela();
        return;
      }
      // Amigos, Conta: fecha tela ativa e deixa o fluxo original agir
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
        if (activeTela === 'ranking') closeRankSilently();
        applyTelaState('passe');
        decoratePass();
      } else if (activeTela === 'passe') {
        applyTelaState('');
        passCentered = false;
        const foot = document.querySelector('#passModal .pass-foot');
        if (foot) foot.classList.remove('ht-open');
      }
    }).observe(passModal, { attributes: true, attributeFilter: ['class'] });
  }

  // Observa re-render da trilha do Passe para manter página e rótulos
  const passTrack = $('passTrack');
  if (passTrack) {
    new MutationObserver(() => { syncPassPage(); syncPassTexts(); }).observe(passTrack, { childList: true, subtree: true });
    const passDetail = $('passDetail');
    if (passDetail) new MutationObserver(() => syncPassTexts()).observe(passDetail, { childList: true, subtree: true });
    const passHeadEl = $('passHead');
    if (passHeadEl) new MutationObserver(() => syncPassTexts()).observe(passHeadEl, { childList: true, subtree: true });
  }

  // Observa #closetModal (cobre Desafios, Caixotes, Esc, etc.)
  const closetModal = $('closetModal');
  if (closetModal) {
    new MutationObserver(() => {
      const open = !closetModal.classList.contains('hidden');
      if (open) {
        if (activeTela === 'passe') closePassSilently();
        if (activeTela === 'arsenal') closeArsenalSilently();
        if (activeTela === 'ranking') closeRankSilently();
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

  // Observa #rankModal (cobre a aba Ranking, VER RANKING da Conta, Esc, etc.)
  const rankModal = $('rankModal');
  if (rankModal) {
    new MutationObserver(() => {
      const open = !rankModal.classList.contains('hidden');
      if (open) {
        if (!rankAsTela()) return;
        if (activeTela === 'passe') closePassSilently();
        if (activeTela === 'brecho') closeBrechoSilently();
        if (activeTela === 'arsenal') closeArsenalSilently();
        applyTelaState('ranking');
        decorateRank();
      } else if (activeTela === 'ranking') {
        applyTelaState('');
      }
    }).observe(rankModal, { attributes: true, attributeFilter: ['class'] });
    const rankBodyEl = $('rankBody');
    if (rankBodyEl) new MutationObserver(() => { if (activeTela === 'ranking') decorateRank(); }).observe(rankBodyEl, { childList: true, subtree: true });
    const rankSortEl = rankModal.querySelector('.rank-sort');
    if (rankSortEl) new MutationObserver(() => { if (activeTela === 'ranking') decorateRank(); }).observe(rankSortEl, { attributes: true, subtree: true, attributeFilter: ['class'] });
  }

  // Esc na tela do Ranking volta para Jogar
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || activeTela !== 'ranking') return;
    closeAllTelas();
  }, true);

  // Volta para Jogar vindo de Passe, Arsenal ou Brechó: a Home entra com a mesma
  // transição leve das outras telas (htStageIn). Não roda se Ranking, Conta ou
  // Amigos abriram por cima, nem na primeira carga.
  {
    const homeBlocks = () => [...document.querySelectorAll('#menu .ticket-board, #menu .menu-side-rail, #menu .showcase-actions, #menu .menu-key-hints, #menu .loadout-dock, #menu .elo-dock, #menu #quartelBtn')];
    const covered = () => ['acctModal'].some((id) => { const el = $(id); return el && !el.classList.contains('hidden'); })
      || !!document.querySelector('#friendsDrawer.open');
    const clear = () => homeBlocks().forEach((el) => el.classList.remove('ht-stage-in'));
    let prevTela = activeTela;
    new MutationObserver(() => {
      const now = activeTela;
      const was = prevTela;
      prevTela = now;
      if (now || !was) return;
      setTimeout(() => {
        if (activeTela || covered() || menu.classList.contains('hidden')) return;
        const blocks = homeBlocks();
        clear();
        void menu.offsetWidth;
        blocks.forEach((el) => el.classList.add('ht-stage-in'));
        setTimeout(clear, 320);
      }, 0);
    }).observe(document.body, { attributes: true, attributeFilter: ['data-header-tela'] });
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
