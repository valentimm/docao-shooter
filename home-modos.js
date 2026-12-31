// Blocos de modo da home. Jogo Rápido abre uma página só de jogar,
// com o visual da tela de sala, mas sem criar sala.
// Os outros blocos escolhem o modo e começam a partida pelo botão de jogar que saiu da tela.
(function () {
  const dock = document.getElementById('homeModeDock');
  if (!dock) return;

  // Battle Royale, Pistoleiro, Zumbis e Campanha ficam só nos blocos da home.
  const HOME_MODES = new Set(['br', 'pocilga', 'inv', 'historia']);
  const EXTRA_PLAY_MODES = [
    { value: 'pocilga', label: 'Pistoleiro' },
    { value: 'explore', label: 'Exploração' },
  ];

  const lobby = document.getElementById('lobby');
  const createBtn = document.getElementById('lobbyCreateBtn');
  const createBtnHtml = createBtn ? createBtn.innerHTML : '';

  function setSelect(id, value) {
    const sel = document.getElementById(id);
    if (!sel) return false;
    if (![...sel.options].some((opt) => opt.value === value)) return false;
    sel.value = value;
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }

  function setMode(value) {
    return setSelect('modeSel', value);
  }

  function lobbyOptionValues() {
    const sel = document.getElementById('lobbyMode');
    if (!sel) return new Set();
    return new Set([...sel.options].map((opt) => opt.value));
  }

  const MODE_MAPS = {
    br: 'br-pururuca',
    pocilga: 'pocilga',
    inv: 'rodizio',
    historia: 'hotmilk-noite',
    dom3: 'nuketown',
  };

  const parkedHomeOptions = new Map();
  const parkedPlayOptions = new Map();

  function lockedMode() {
    return lobby && lobby.dataset.lockedMode ? lobby.dataset.lockedMode : '';
  }

  function syncLobbyModes() {
    const sel = document.getElementById('lobbyMode');
    if (!sel) return;
    const quick = lobby && lobby.dataset.quickPlay === '1';
    const locked = lockedMode();
    if (quick) {
      EXTRA_PLAY_MODES.forEach((mode) => {
        if (![...sel.options].some((opt) => opt.value === mode.value)) {
          sel.add(new Option(mode.label, mode.value));
        }
      });
    } else {
      [...sel.options].forEach((opt) => {
        if (EXTRA_PLAY_MODES.some((mode) => mode.value === opt.value)) opt.remove();
      });
    }
    // Prop Hunt e Treino saem da seleção do Jogar. O modo continua no jogo.
    const hideFromQuick = quick;
    [...sel.options].forEach((opt) => {
      if (!hideFromQuick || (opt.value !== 'hide' && opt.value !== 'treino')) return;
      if (!parkedPlayOptions.has(opt.value)) parkedPlayOptions.set(opt.value, opt.textContent);
      opt.remove();
    });
    if (!hideFromQuick && parkedPlayOptions.has('treino')) {
      if (![...sel.options].some((opt) => opt.value === 'treino')) {
        sel.add(new Option(parkedPlayOptions.get('treino'), 'treino'));
      }
      parkedPlayOptions.delete('treino');
    }
    if (!quick) parkedPlayOptions.delete('hide');
    [...sel.options].forEach((opt) => {
      if (opt.value === 'dm' && opt.textContent !== 'Todos Contra Todos') opt.textContent = 'Todos Contra Todos';
    });
    let tdm = [...sel.options].find((opt) => opt.value === 'tdm');
    if (!tdm) tdm = new Option('Mata-Mata em Equipe', 'tdm');
    if (sel.options[0] !== tdm) sel.insertBefore(tdm, sel.options[0] || null);
    // No Mac, option hidden/disabled continua aparecendo cinza no menu nativo.
    // Por isso os modos da home saem do select, e voltam quando a lista precisa deles.
    [...sel.options].forEach((opt) => {
      const drop = quick && !locked && HOME_MODES.has(opt.value);
      if (!drop) return;
      if (!parkedHomeOptions.has(opt.value)) parkedHomeOptions.set(opt.value, opt.textContent);
      opt.remove();
    });
    if (!quick || locked) {
      parkedHomeOptions.forEach((label, value) => {
        if ([...sel.options].some((opt) => opt.value === value)) return;
        if (locked && value !== locked && HOME_MODES.has(value)) return;
        sel.add(new Option(label, value));
      });
    }
    [...sel.options].forEach((opt) => {
      if (opt.hidden) opt.hidden = false;
      if (opt.disabled && HOME_MODES.has(opt.value)) opt.disabled = false;
    });
    const lock = !!locked;
    if (sel.disabled !== lock) sel.disabled = lock;
  }

  function showLockedMap(mode) {
    const mapId = MODE_MAPS[mode];
    const map = document.getElementById('lobbyMap');
    if (!mapId || !map) return;
    if (![...map.options].some((opt) => opt.value === mapId)) {
      map.add(new Option(mapId, mapId));
    }
    if (map.value !== mapId) {
      map.value = mapId;
      map.dispatchEvent(new Event('change', { bubbles: true }));
    }
    const name = document.getElementById('lobbyMapName');
    const labels = {
      'br-pururuca': 'Ilha Pururuca · Battle Royale',
      pocilga: 'Pistoleiro da Pocilga',
      rodizio: 'Rodízio do Docão',
      'hotmilk-noite': 'HOTMILK à Noite',
      nuketown: 'De Volta pro Chiqueiro',
    };
    if (name && labels[mapId] && name.textContent !== labels[mapId]) name.textContent = labels[mapId];
    const swap = document.getElementById('lobbyMapSwap');
    if (swap) {
      swap.disabled = true;
      swap.textContent = 'Fixo';
    }
  }

  function prepareQuickRoom() {
    const menuMode = document.getElementById('modeSel');
    const allowed = lobbyOptionValues();
    EXTRA_PLAY_MODES.forEach((mode) => allowed.add(mode.value));
    if (!menuMode) return;
    const current = menuMode.value;
    if (HOME_MODES.has(current) || (allowed.size && !allowed.has(current))) {
      setMode('dm');
    }
  }

  function releaseQuickPlayChrome() {
    if (!lobby) return;
    delete lobby.dataset.quickPlay;
    delete lobby.dataset.lockedMode;
    const modeSelLock = document.getElementById('lobbyMode');
    if (modeSelLock) modeSelLock.disabled = false;
    restoreBackButton();
    setJoinLoading(false);
    syncLobbyModes();
  }

  function paintQuickPlay() {
    if (!lobby || lobby.dataset.quickPlay !== '1') return;
    if (lobby.dataset.phase === 'waiting' || lobby.dataset.phase === 'playing') {
      releaseQuickPlayChrome();
      return;
    }
    const title = document.getElementById('lobbyTitle');
    if (title && title.textContent !== 'Jogar') title.textContent = 'Jogar';
    const sub = document.getElementById('lobbySubtitle');
    if (sub && sub.textContent !== 'Escolha o modo e comece a partida') {
      sub.textContent = 'Escolha o modo e comece a partida';
    }
    const cfg = lobby.querySelector('#hostCtl .lv4-sec-lbl');
    if (cfg && cfg.textContent !== 'Configurações da partida') cfg.textContent = 'Configurações da partida';
    if (createBtn) {
      const html = 'JOGAR<small>SOLO · CONTRA BOTS</small>';
      if (createBtn.innerHTML !== html) createBtn.innerHTML = html;
    }
    ensureJoinButton();
    placeBackInHeader();
    syncLobbyModes();
    if (lockedMode()) showLockedMap(lockedMode());
  }


  const JOIN_HTML = 'JUNTAR A PORCADA<small>ONLINE</small>';
  const JOIN_LOADING = '<span class="quick-join-spin" aria-hidden="true"></span><span>CRIANDO SALA…</span>';

  function setJoinLoading(on) {
    const btn = document.getElementById('quickJoinPorcada');
    if (!btn) return;
    btn.disabled = !!on;
    btn.classList.toggle('is-loading', !!on);
    btn.setAttribute('aria-busy', on ? 'true' : 'false');
    const html = on ? JOIN_LOADING : JOIN_HTML;
    if (btn.innerHTML !== html) btn.innerHTML = html;
  }

  function watchJoinCreate() {
    const started = Date.now();
    const tick = () => {
      const btn = document.getElementById('quickJoinPorcada');
      if (!btn || !btn.classList.contains('is-loading')) return;
      if (!lobby || lobby.dataset.phase === 'waiting' || lobby.dataset.phase === 'playing') {
        setJoinLoading(false);
        return;
      }
      if (createBtn && !createBtn.disabled && Date.now() - started > 250) {
        setJoinLoading(false);
        return;
      }
      if (Date.now() - started > 20000) {
        setJoinLoading(false);
        return;
      }
      setTimeout(tick, 120);
    };
    setTimeout(tick, 80);
  }

  function ensureJoinButton() {
    if (!createBtn || document.getElementById('quickJoinPorcada')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'quickJoinPorcada';
    btn.className = 'lv4-btn';
    btn.innerHTML = JOIN_HTML;
    createBtn.insertAdjacentElement('afterend', btn);
    btn.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (!lobby || lobby.dataset.quickPlay !== '1' || !createBtn) return;
      if (btn.classList.contains('is-loading')) return;
      // Cria a sala direto com as configurações desta página, sem passar pela Nova sala.
      setJoinLoading(true);
      lobby.dataset.creatingRoom = '1';
      createBtn.click();
      delete lobby.dataset.creatingRoom;
      watchJoinCreate();
    });
  }

  function placeBackInHeader() {
    const leave = document.getElementById('leaveLobby');
    const hdr = lobby && lobby.querySelector('.lv4-hdr');
    if (!leave || !hdr) return;
    let row = document.getElementById('quickTopRow');
    if (!row) {
      row = document.createElement('div');
      row.id = 'quickTopRow';
      hdr.parentElement.insertBefore(row, hdr);
    }
    row.hidden = false;
    if (leave.parentElement !== row) row.appendChild(leave);
    let train = document.getElementById('quickTrainBtn');
    if (!train) {
      train = document.createElement('button');
      train.type = 'button';
      train.id = 'quickTrainBtn';
      train.innerHTML = '<span>Quero treinar</span><span class="quick-train-arrow" aria-hidden="true">→</span>';
      train.addEventListener('click', (event) => {
        event.preventDefault();
        startTraining();
      });
    }
    if (train.parentElement !== row) row.appendChild(train);
    if (leave.dataset.quickBack !== '1') {
      leave.dataset.quickBack = '1';
      leave.dataset.prevHtml = leave.innerHTML;
    }
    if (!leave.querySelector('.quick-back-arrow')) {
      leave.innerHTML = '<span class="quick-back-arrow" aria-hidden="true">←</span><span>Voltar</span>';
    }
  }

  function restoreBackButton() {
    const leave = document.getElementById('leaveLobby');
    const row = lobby && lobby.querySelector('.lv4-lv');
    if (!leave || !row) return;
    if (leave.dataset.quickBack === '1') {
      if (leave.dataset.prevHtml != null) leave.innerHTML = leave.dataset.prevHtml;
      delete leave.dataset.quickBack;
      delete leave.dataset.prevHtml;
    }
    if (leave.parentElement !== row) row.appendChild(leave);
    const top = document.getElementById('quickTopRow');
    if (top) top.hidden = true;
  }

  function clearQuickPlay() {
    if (!lobby) return;
    if (lobby.dataset.quickPlay === '1') delete lobby.dataset.quickPlay;
    delete lobby.dataset.lockedMode;
    const modeSelLock = document.getElementById('lobbyMode');
    if (modeSelLock) modeSelLock.disabled = false;
    if (createBtn && createBtnHtml && createBtn.innerHTML !== createBtnHtml) createBtn.innerHTML = createBtnHtml;
    const cfg = lobby.querySelector('#hostCtl .lv4-sec-lbl');
    if (cfg && cfg.textContent === 'Configurações da partida') cfg.textContent = 'Configurações da sala';
    const title = document.getElementById('lobbyTitle');
    if (title && title.textContent === 'Jogar') title.textContent = 'Nova sala';
    const sub = document.getElementById('lobbySubtitle');
    if (sub && sub.textContent === 'Escolha o modo e comece a partida') sub.textContent = 'Configure e crie a sala';
    restoreBackButton();
    syncLobbyModes();
  }

  function openPlayPage(mode) {
    if (mode) {
      setMode(mode);
    } else {
      prepareQuickRoom();
    }
    if (lobby) lobby.dataset.quickPlay = '1';
    const online = document.getElementById('onlineBtn');
    if (online) online.click();
    const lobbyMode = document.getElementById('lobbyMode');
    if (mode && lobbyMode && [...lobbyMode.options].some((opt) => opt.value === mode)) {
      lobbyMode.value = mode;
      lobbyMode.dispatchEvent(new Event('change', { bubbles: true }));
    }
    if (lobby) {
      if (mode && HOME_MODES.has(mode)) lobby.dataset.lockedMode = mode;
      else delete lobby.dataset.lockedMode;
    }
    paintQuickPlay();
    const lobbyModeAfter = document.getElementById('lobbyMode');
    if (mode && lobbyModeAfter && [...lobbyModeAfter.options].some((opt) => opt.value === mode) && lobbyModeAfter.value !== mode) {
      lobbyModeAfter.value = mode;
      lobbyModeAfter.dispatchEvent(new Event('change', { bubbles: true }));
    }
    if (mode && HOME_MODES.has(mode)) showLockedMap(mode);
  }

  function applyChosenMap(mapId) {
    if (!mapId) return;
    const menu = document.getElementById('menu');
    const mapBtn = document.getElementById('mapBtn');
    const modal = document.getElementById('mapModal');
    if (!menu || !mapBtn || !modal) return;
    lobby.classList.add('hidden');
    menu.classList.remove('hidden');
    mapBtn.click();
    const card = modal.querySelector('.mapcard[data-map="' + CSS.escape(mapId) + '"]');
    if (card) card.click();
    modal.classList.add('hidden');
  }

  function startTraining() {
    setMode('treino');
    const name = document.getElementById('lobbyName')?.value;
    if (name) {
      const field = document.querySelector('.nameField');
      if (field && field.id !== 'lobbyName') {
        field.value = name;
        field.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }
    clearQuickPlay();
    // O treino começa a partida por baixo, mas a tela de sala continua aberta se não for escondida.
    if (lobby) lobby.classList.add('hidden');
    const play = document.getElementById('playBtn');
    if (play) play.click();
  }

  function startQuickPlay() {
    const mode = document.getElementById('lobbyMode')?.value || 'dm';
    const mapId = document.getElementById('lobbyMap')?.value || '';
    const diff = document.getElementById('lobbyDiff')?.value;
    const time = document.getElementById('lobbyTime')?.value;
    const max = parseInt(document.getElementById('lobbyMax')?.value || '', 10);
    const fill = document.getElementById('lobbyBots')?.value;
    const name = document.getElementById('lobbyName')?.value;

    setMode(mode);
    if (diff) setSelect('botDiff', diff);
    if (time) setSelect('timeSel', time);
    const format = document.getElementById('lobbyFormat');
    const teamSize = ['tdm', 'dom', 'dom3', 'arms', 'bomb'].includes(mode) && format ? parseInt(format.value, 10) : NaN;
    const players = Number.isFinite(teamSize) ? Math.max(1, Math.min(6, teamSize)) * 2 : max;
    if (mode === 'comp') setSelect('compSide', document.getElementById('lobbySide')?.value);
    if (mode === 'gf') setSelect('gfSide', document.getElementById('lobbyGf')?.value);
    if (fill === '0') {
      // Sem bots: o select solo não tem 0, então deixa a quantidade atual.
    } else if (Number.isFinite(players)) {
      const count = String(Math.max(1, Math.min(29, players - 1)));
      const bots = document.getElementById('botCount');
      if (bots && ![...bots.options].some((opt) => opt.value === count)) {
        bots.add(new Option(count, count));
        [...bots.options].sort((a, b) => Number(a.value) - Number(b.value)).forEach((opt) => bots.add(opt));
      }
      setSelect('botCount', count);
    }
    if (name) {
      const field = document.querySelector('.nameField');
      if (field && field.id !== 'lobbyName') {
        field.value = name;
        field.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }

    applyChosenMap(mapId);
    clearQuickPlay();
    const play = document.getElementById('playBtn');
    if (play) play.click();
  }

  const lobbyMode = document.getElementById('lobbyMode');
  if (lobbyMode) lobbyMode.addEventListener('change', () => {
    syncLobbyModes();
    paintQuickPlay();
    queueMicrotask(() => paintQuickPlay());
  });

  if (lobby) {
    new MutationObserver(() => {
      if (lobby.classList.contains('hidden')) {
        if (lobby.dataset.quickPlay === '1') clearQuickPlay();
        return;
      }
      if (lobby.dataset.quickPlay === '1') paintQuickPlay();
      else syncLobbyModes();
    }).observe(lobby, { attributes: true, attributeFilter: ['class'] });
    const titleEl = document.getElementById('lobbyTitle');
    const subEl = document.getElementById('lobbySubtitle');
    const repaintTitle = () => {
      if (lobby.dataset.quickPlay === '1') paintQuickPlay();
    };
    if (titleEl) new MutationObserver(repaintTitle).observe(titleEl, { childList: true, characterData: true, subtree: true });
    if (subEl) new MutationObserver(repaintTitle).observe(subEl, { childList: true, characterData: true, subtree: true });
    new MutationObserver(() => {
      if (lobby.dataset.quickPlay === '1') paintQuickPlay();
    }).observe(lobby, { attributes: true, attributeFilter: ['data-phase'] });
    const leaveBtn = document.getElementById('leaveLobby');
    if (leaveBtn) {
      new MutationObserver(() => {
        if (lobby.dataset.quickPlay === '1') placeBackInHeader();
      }).observe(leaveBtn, { childList: true, characterData: true, subtree: true });
    }
  }

  if (createBtn) {
    createBtn.addEventListener('click', (event) => {
      if (!lobby || lobby.dataset.quickPlay !== '1') return;
      if (lobby.dataset.creatingRoom === '1') return;
      event.preventDefault();
      event.stopImmediatePropagation();
      startQuickPlay();
    }, true);
  }

  const leave = document.getElementById('leaveLobby');
  if (leave) {
    leave.addEventListener('click', () => {
      if (lobby && lobby.dataset.quickPlay === '1') clearQuickPlay();
    }, true);
  }

  syncLobbyModes();

  dock.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-home-mode]');
    if (!btn) return;
    const kind = btn.getAttribute('data-home-mode');
    if (kind === 'vila') {
      const vila = document.getElementById('quartelBtn');
      if (vila) vila.click();
      return;
    }
    if (kind === 'quick') {
      openPlayPage('');
      return;
    }
    openPlayPage(kind);
  });
})();
