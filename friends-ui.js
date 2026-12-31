// ============================================================
//  Amigos, Presença Online, Convites e Party — Frontend (Home V1).
//  Fala apenas com o Worker HTTP (/api/friends/*, /api/presence, /api/invites, /api/party/*).
//  Zero Durable Objects. Polling leve (45s fechado / 10s aberto / pausado em aba oculta).
// ============================================================
import { HTTP_URL } from './config.js';
import { getToken, getAccount, onAccount, DEV_LOCAL } from './account.js';

const POLL_CLOSED_MS = 45000;
const POLL_OPEN_MS = 10000;

const MODE_LABELS = {
  dm: 'Mata-mata',
  dom: 'Zona de Captura', dom3: 'Dominação',
  bomb: 'Bomba',
  comp: 'Competitivo',
  br: 'Battle Royale',
  arms: 'Corrida Armada',
  inv: 'Invasão',
  survival: 'Sobrevivência',
  historia: 'História',
  gf: 'Duelo',
  x1: 'X1',
  treino: 'Treino',
};

const PRESENCE_GROUPS = [
  { key: 'playing', label: 'Em partida' },
  { key: 'lobby',   label: 'No lobby' },
  { key: 'online',  label: 'Online' },
  { key: 'offline', label: 'Offline' },
];

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const modeLabel = (m) => (m && MODE_LABELS[m]) || (m ? m.toUpperCase() : '');

let hooks = {
  openAcct: () => {},
  joinRoom: () => {},
  getStatus: () => ({ status: 'menu', room_code: null, mode: null, onHome: true }),
};

let navBtn = null;
let badgeEl = null;
let drawerEl = null;
let bodyEl = null;
let onlinePillEl = null;
let toastHostEl = null;

let isOpen = false;
let state = null;
let pollTimer = null;
let lastPollAt = 0;
let inFlight = false;
let feedback = null; // { text, kind: 'ok'|'err'|'info' }
let confirmRemoveId = 0;
const seenInviteIds = new Set();
let lastJoinedPartyKey = '';
let lastSyncedPartyRoom = '';

function isLoggedIn() {
  return !DEV_LOCAL && !!getToken() && !!getAccount();
}

async function api(path, method = 'GET', body = null) {
  const tok = getToken();
  if (!tok || DEV_LOCAL) return { ok: false, status: 401, data: { error: 'Faça login para usar Amigos.' } };
  const opts = {
    method,
    headers: { Authorization: 'Bearer ' + tok },
  };
  if (body !== null) {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }
  try {
    const r = await fetch(HTTP_URL + path, opts);
    const data = await r.json().catch(() => ({}));
    return { ok: r.ok, status: r.status, data };
  } catch (e) {
    return { ok: false, status: 0, data: { error: 'Sem conexão com o servidor.' } };
  }
}

function setFeedback(text, kind = 'info') {
  feedback = text ? { text, kind } : null;
  renderDrawer();
}

function positionDrawer() {
  if (!drawerEl || !navBtn) return;
  const header = document.querySelector('#menu .menu-header');
  const hRect = header ? header.getBoundingClientRect() : null;
  const top = hRect && hRect.height > 0 ? Math.round(hRect.bottom) : 64;
  drawerEl.style.setProperty('--friends-top', top + 'px');

  const btnRect = navBtn.getBoundingClientRect();
  const drawerW = Math.min(drawerEl.offsetWidth || 420, window.innerWidth - 24);
  const margin = 12;
  let left = Math.round(btnRect.left + btnRect.width / 2 - drawerW / 2);
  left = Math.max(margin, Math.min(window.innerWidth - drawerW - margin, left));
  drawerEl.style.setProperty('--friends-left', left + 'px');
}

function updateBadge() {
  if (!badgeEl) return;
  if (!isLoggedIn() || !state) {
    badgeEl.hidden = true;
    badgeEl.textContent = '0';
    return;
  }
  const n = (state.incoming?.length || 0) + (state.invites?.length || 0);
  badgeEl.textContent = String(n);
  badgeEl.hidden = n <= 0;
}

function showToast({ title, sub, actions = [], ttl = 9000 }) {
  if (!toastHostEl) return;
  const el = document.createElement('div');
  el.className = 'friends-toast';
  el.innerHTML = `
    <div class="friends-toast-title">${esc(title)}</div>
    ${sub ? `<div class="friends-toast-sub">${esc(sub)}</div>` : ''}
    ${actions.length ? '<div class="friends-toast-actions"></div>' : ''}
  `;
  const remove = () => { if (el.parentNode) el.remove(); };
  if (actions.length) {
    const row = el.querySelector('.friends-toast-actions');
    for (const a of actions) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'fbtn ' + (a.cls || '');
      b.textContent = a.label;
      b.onclick = () => { remove(); a.onClick?.(); };
      row.appendChild(b);
    }
  }
  toastHostEl.appendChild(el);
  if (ttl > 0) setTimeout(remove, ttl);
}

function handleIncomingSignals(next) {
  if (!next) return;
  const st = hooks.getStatus();

  // 1) Convites novos: toast discreto na Home ou no lobby (nunca atrapalha tiroteio ativo)
  for (const inv of next.invites || []) {
    if (seenInviteIds.has(inv.id)) continue;
    seenInviteIds.add(inv.id);
    if (st.status === 'playing') continue;
    const isParty = inv.kind === 'party';
    const sub = isParty
      ? `${inv.from_nick} te convidou para entrar na party.`
      : `${inv.from_nick} te chamou para a sala ${inv.room_code}${inv.mode ? ' (' + modeLabel(inv.mode) + ')' : ''}.`;
    showToast({
      title: isParty ? 'Convite de Party' : 'Convite de Partida',
      sub,
      ttl: 18000,
      actions: [
        { label: 'Aceitar', cls: 'fbtn-gold', onClick: () => respondInvite(inv.id, true) },
        { label: 'Recusar', cls: 'fbtn-danger', onClick: () => respondInvite(inv.id, false) },
      ],
    });
  }

  // 2) Party: se o líder entrou/criou uma sala nova e eu sou membro (não líder)
  const pt = next.party;
  if (pt && !pt.is_leader && pt.room_code) {
    const key = `${pt.id}:${pt.room_code}:${pt.updated_at || 0}`;
    if (key !== lastJoinedPartyKey && st.room_code !== pt.room_code) {
      lastJoinedPartyKey = key;
      if (st.status === 'menu' && st.onHome) {
        closeDrawer();
        showToast({
          title: 'Entrando com a party!',
          sub: `Sala ${pt.room_code}${pt.mode ? ' · ' + modeLabel(pt.mode) : ''}`,
          ttl: 5000,
        });
        hooks.joinRoom(pt.room_code);
      } else {
        showToast({
          title: 'Sua party entrou numa sala',
          sub: `Sala ${pt.room_code}${pt.mode ? ' · ' + modeLabel(pt.mode) : ''}`,
          ttl: 16000,
          actions: [
            { label: 'Entrar com a party', cls: 'fbtn-gold', onClick: () => { closeDrawer(); hooks.joinRoom(pt.room_code); } },
          ],
        });
      }
    }
  } else if (!pt) {
    lastJoinedPartyKey = '';
  }
}

function applyState(next) {
  if (!next || !next.ok) return;
  state = next;
  updateBadge();
  handleIncomingSignals(next);
  if (isOpen) renderDrawer();
}

function friendSubText(f) {
  if (f.presence === 'playing') return 'Em partida' + (f.mode ? ' · ' + modeLabel(f.mode) : '');
  if (f.presence === 'lobby') return 'No lobby' + (f.mode ? ' · ' + modeLabel(f.mode) : '');
  if (f.presence === 'online') return 'Online na Home';
  return 'Offline';
}

function renderDrawer() {
  if (!bodyEl) return;
  if (!isLoggedIn()) {
    if (onlinePillEl) onlinePillEl.hidden = true;
    bodyEl.innerHTML = `
      <div class="friends-guest">
        <p>Entre na sua conta para adicionar amigos, ver quem está online, chamar para partidas e jogar em party.</p>
        <button type="button" class="fbtn fbtn-gold" data-act="open-acct">Entrar / Criar conta</button>
      </div>
    `;
    return;
  }

  const st = hooks.getStatus();
  const s = state || { friends: [], incoming: [], outgoing: [], invites: [], party: null };
  const onlineCount = (s.friends || []).filter((f) => f.presence !== 'offline').length;
  if (onlinePillEl) {
    onlinePillEl.hidden = false;
    onlinePillEl.textContent = `${onlineCount} online`;
  }

  const partyMemberIds = new Set((s.party?.members || []).map((m) => m.account_id));
  const parts = [];

  // Form adicionar amigo
  parts.push(`
    <form class="friends-add-form" id="friendsAddForm" autocomplete="off">
      <input type="text" id="friendsAddInput" maxlength="20" placeholder="Adicionar amigo por apelido…" aria-label="Apelido do amigo">
      <button type="submit" class="fbtn fbtn-gold">Adicionar</button>
    </form>
  `);

  if (feedback) {
    parts.push(`<div class="friends-msg ${esc(feedback.kind)}">${esc(feedback.text)}</div>`);
  }

  // Convites recebidos
  if (s.invites && s.invites.length) {
    const rows = s.invites.map((inv) => {
      const label = inv.kind === 'party'
        ? 'Convite para party'
        : `Partida · Sala ${esc(inv.room_code)}${inv.mode ? ' (' + esc(modeLabel(inv.mode)) + ')' : ''}`;
      return `
        <div class="friends-row">
          <div class="friends-row-main">
            <div class="friends-info">
              <div class="friends-nick">${esc(inv.from_nick)}</div>
              <div class="friends-sub">${label}</div>
            </div>
          </div>
          <div class="friends-actions">
            <button type="button" class="fbtn fbtn-green" data-act="inv-yes" data-id="${esc(inv.id)}">Aceitar</button>
            <button type="button" class="fbtn fbtn-danger" data-act="inv-no" data-id="${esc(inv.id)}">Recusar</button>
          </div>
        </div>
      `;
    }).join('');
    parts.push(`
      <div class="friends-sec">
        <div class="friends-sec-head"><span class="gold">Convites (${s.invites.length})</span></div>
        <div class="friends-card invite-card">${rows}</div>
      </div>
    `);
  }

  // Pedidos de amizade recebidos
  if (s.incoming && s.incoming.length) {
    const rows = s.incoming.map((req) => `
      <div class="friends-row">
        <div class="friends-row-main">
          <div class="friends-info">
            <div class="friends-nick">${esc(req.nick)}</div>
            <div class="friends-sub">Quer ser seu amigo</div>
          </div>
        </div>
        <div class="friends-actions">
          <button type="button" class="fbtn fbtn-green" data-act="req-yes" data-id="${req.account_id}">Aceitar</button>
          <button type="button" class="fbtn fbtn-danger" data-act="req-no" data-id="${req.account_id}">Recusar</button>
        </div>
      </div>
    `).join('');
    parts.push(`
      <div class="friends-sec">
        <div class="friends-sec-head"><span class="gold">Pedidos de amizade (${s.incoming.length})</span></div>
        <div class="friends-card">${rows}</div>
      </div>
    `);
  }

  // Party atual
  if (s.party) {
    const pt = s.party;
    const memRows = (pt.members || []).map((m) => `
      <div class="friends-row">
        <div class="friends-row-main">
          <span class="friends-dot ${esc(m.presence)}"></span>
          <div class="friends-info">
            <div class="friends-nick">${m.is_leader ? '👑 ' : ''}${esc(m.nick)}</div>
            <div class="friends-sub">${esc(friendSubText(m))}</div>
          </div>
        </div>
      </div>
    `).join('');
    const roomBanner = pt.room_code ? `
      <div class="friends-party-room">
        <span>Sala <b>${esc(pt.room_code)}</b>${pt.mode ? ' · ' + esc(modeLabel(pt.mode)) : ''}</span>
        ${st.room_code !== pt.room_code ? `<button type="button" class="fbtn fbtn-gold" data-act="join-party-room" data-code="${esc(pt.room_code)}">Entrar com a party</button>` : '<span style="color:#86efac;font-weight:700">Você está aqui</span>'}
      </div>
    ` : `<div class="friends-sub">${pt.is_leader ? 'Crie ou entre numa sala para puxar a party junto.' : 'Aguardando o líder entrar em uma sala…'}</div>`;

    parts.push(`
      <div class="friends-sec">
        <div class="friends-sec-head">
          <span class="gold">Party (${pt.members.length})</span>
          <button type="button" class="fbtn fbtn-danger" data-act="party-leave">Sair da party</button>
        </div>
        <div class="friends-card party-card">
          ${roomBanner}
          ${memRows}
        </div>
      </div>
    `);
  } else {
    parts.push(`
      <div class="friends-sec">
        <div class="friends-sec-head">
          <span>Party</span>
          <button type="button" class="fbtn fbtn-blue" data-act="party-create">Criar party</button>
        </div>
      </div>
    `);
  }

  // Lista de amigos agrupada por status
  const friendList = s.friends || [];
  if (!friendList.length) {
    parts.push(`<div class="friends-empty">Você ainda não tem amigos adicionados.<br>Digite o apelido acima para mandar um pedido!</div>`);
  } else {
    const groupsHtml = [];
    for (const grp of PRESENCE_GROUPS) {
      const items = friendList.filter((f) => f.presence === grp.key);
      if (!items.length) continue;
      const rows = items.map((f) => {
        const canInviteMatch = !!st.room_code;
        const inMyParty = partyMemberIds.has(f.account_id);
        const confirming = confirmRemoveId === f.account_id;
        return `
          <div class="friends-row">
            <div class="friends-row-main">
              <span class="friends-dot ${esc(f.presence)}"></span>
              <div class="friends-info">
                <div class="friends-nick">${esc(f.nick)}</div>
                <div class="friends-sub">${esc(friendSubText(f))}</div>
              </div>
            </div>
            <div class="friends-actions">
              ${canInviteMatch ? `<button type="button" class="fbtn fbtn-gold" data-act="inv-match" data-id="${f.account_id}" data-nick="${esc(f.nick)}" title="Chamar para sua sala">Chamar</button>` : ''}
              ${!inMyParty ? `<button type="button" class="fbtn fbtn-blue" data-act="inv-party" data-id="${f.account_id}" data-nick="${esc(f.nick)}" title="Convidar para party">Party</button>` : ''}
              <button type="button" class="fbtn ${confirming ? 'fbtn-danger' : 'fbtn-ghost'}" data-act="remove-friend" data-id="${f.account_id}" title="Remover amigo">${confirming ? 'Confirmar?' : '×'}</button>
            </div>
          </div>
        `;
      }).join('');
      groupsHtml.push(`<div class="friends-group-label">${grp.label} (${items.length})</div>${rows}`);
    }
    parts.push(`
      <div class="friends-sec">
        <div class="friends-sec-head"><span>Seus amigos (${friendList.length})</span></div>
        ${groupsHtml.join('')}
      </div>
    `);
  }

  // Pedidos enviados (discreto no rodapé)
  if (s.outgoing && s.outgoing.length) {
    const rows = s.outgoing.map((req) => `
      <div class="friends-row">
        <div class="friends-row-main">
          <div class="friends-info">
            <div class="friends-nick">${esc(req.nick)}</div>
            <div class="friends-sub">Pedido enviado</div>
          </div>
        </div>
        <div class="friends-actions">
          <button type="button" class="fbtn fbtn-ghost" data-act="cancel-req" data-id="${req.account_id}">Cancelar</button>
        </div>
      </div>
    `).join('');
    parts.push(`
      <div class="friends-sec">
        <div class="friends-sec-head"><span>Pedidos enviados (${s.outgoing.length})</span></div>
        ${rows}
      </div>
    `);
  }

  bodyEl.innerHTML = parts.join('');

  // Impede que digitar no input dispare atalhos do jogo
  const addInput = bodyEl.querySelector('#friendsAddInput');
  if (addInput) {
    addInput.addEventListener('keydown', (e) => e.stopPropagation());
  }
  const addForm = bodyEl.querySelector('#friendsAddForm');
  if (addForm) {
    addForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const nick = addInput ? addInput.value.trim() : '';
      if (!nick) return;
      const r = await api('/api/friends/request', 'POST', { nick });
      if (!r.ok) {
        setFeedback(r.data.error || 'Não deu para enviar o pedido.', 'err');
      } else {
        applyState(r.data);
        setFeedback(r.data.accepted ? `Agora você e ${r.data.target_nick} são amigos!` : `Pedido enviado para ${r.data.target_nick}.`, 'ok');
      }
    });
  }
}

async function respondInvite(inviteId, accept) {
  const r = await api('/api/invites/' + encodeURIComponent(inviteId) + '/respond', 'POST', { accept });
  if (!r.ok) {
    setFeedback(r.data.error || 'Não deu para responder o convite.', 'err');
    await pollNow(false);
    return;
  }
  applyState(r.data);
  if (accept && r.data.kind === 'match' && r.data.room_code) {
    closeDrawer();
    hooks.joinRoom(r.data.room_code);
  } else if (accept && r.data.kind === 'party') {
    setFeedback('Você entrou na party!', 'ok');
    if (r.data.room_code) {
      const st = hooks.getStatus();
      if (st.room_code !== r.data.room_code) {
        showToast({
          title: 'A party já está numa sala',
          sub: `Sala ${r.data.room_code}`,
          ttl: 12000,
          actions: [{ label: 'Entrar agora', cls: 'fbtn-gold', onClick: () => { closeDrawer(); hooks.joinRoom(r.data.room_code); } }],
        });
      }
    }
  }
}

async function handleActionClick(e) {
  const btn = e.target.closest('[data-act]');
  if (!btn) return;
  const act = btn.dataset.act;

  if (act === 'open-acct') {
    closeDrawer();
    hooks.openAcct();
    return;
  }
  if (act === 'join-party-room') {
    const code = btn.dataset.code;
    if (code) { closeDrawer(); hooks.joinRoom(code); }
    return;
  }
  if (act === 'req-yes' || act === 'req-no') {
    const r = await api('/api/friends/respond', 'POST', { account_id: Number(btn.dataset.id), accept: act === 'req-yes' });
    if (r.ok) { applyState(r.data); setFeedback(act === 'req-yes' ? 'Amizade aceita!' : 'Pedido recusado.', 'ok'); }
    else setFeedback(r.data.error || 'Erro ao responder pedido.', 'err');
    return;
  }
  if (act === 'cancel-req') {
    const r = await api('/api/friends/remove', 'POST', { account_id: Number(btn.dataset.id) });
    if (r.ok) { applyState(r.data); setFeedback('Pedido cancelado.', 'info'); }
    return;
  }
  if (act === 'remove-friend') {
    const id = Number(btn.dataset.id);
    if (confirmRemoveId !== id) {
      confirmRemoveId = id;
      renderDrawer();
      return;
    }
    confirmRemoveId = 0;
    const r = await api('/api/friends/remove', 'POST', { account_id: id });
    if (r.ok) { applyState(r.data); setFeedback('Amigo removido.', 'info'); }
    return;
  }
  if (act === 'inv-yes' || act === 'inv-no') {
    await respondInvite(btn.dataset.id, act === 'inv-yes');
    return;
  }
  if (act === 'inv-match') {
    const st = hooks.getStatus();
    if (!st.room_code) { setFeedback('Entre em uma sala primeiro.', 'err'); return; }
    const r = await api('/api/invites', 'POST', { to: Number(btn.dataset.id), kind: 'match', room_code: st.room_code, mode: st.mode });
    if (r.ok) { applyState(r.data); setFeedback(`Convite de partida enviado para ${btn.dataset.nick}.`, 'ok'); }
    else setFeedback(r.data.error || 'Não deu para enviar o convite.', 'err');
    return;
  }
  if (act === 'inv-party') {
    const r = await api('/api/invites', 'POST', { to: Number(btn.dataset.id), kind: 'party' });
    if (r.ok) { applyState(r.data); setFeedback(`Convite de party enviado para ${btn.dataset.nick}.`, 'ok'); }
    else setFeedback(r.data.error || 'Não deu para convidar.', 'err');
    return;
  }
  if (act === 'party-create') {
    const r = await api('/api/party', 'POST', {});
    if (r.ok) {
      applyState(r.data);
      setFeedback('Party criada! Convide amigos na lista abaixo.', 'ok');
      const st = hooks.getStatus();
      if (st.room_code) syncPartyRoom(st.room_code, st.mode);
    } else setFeedback(r.data.error || 'Não deu para criar a party.', 'err');
    return;
  }
  if (act === 'party-leave') {
    const r = await api('/api/party/leave', 'POST', {});
    if (r.ok) { lastSyncedPartyRoom = ''; applyState(r.data); setFeedback('Você saiu da party.', 'info'); }
    else setFeedback(r.data.error || 'Não deu para sair da party.', 'err');
  }
}

async function pollNow(sendPresence = true) {
  if (!isLoggedIn() || document.visibilityState !== 'visible' || inFlight) return;
  inFlight = true;
  lastPollAt = Date.now();
  try {
    let r;
    if (sendPresence) {
      const st = hooks.getStatus();
      r = await api('/api/presence', 'POST', {
        status: st.status || 'menu',
        room_code: st.room_code || null,
        mode: st.mode || null,
      });
    } else {
      r = await api('/api/friends/state', 'GET');
    }
    if (r.ok) applyState(r.data);
  } finally {
    inFlight = false;
  }
}

function schedulePoll() {
  clearInterval(pollTimer);
  pollTimer = null;
  if (!isLoggedIn() || document.visibilityState !== 'visible') return;
  const interval = isOpen ? POLL_OPEN_MS : POLL_CLOSED_MS;
  pollTimer = setInterval(() => { pollNow(true); }, interval);
}

export function openDrawer() {
  if (!drawerEl || !navBtn) return;
  isOpen = true;
  confirmRemoveId = 0;
  feedback = null;
  positionDrawer();
  drawerEl.classList.add('open');
  drawerEl.setAttribute('aria-hidden', 'false');
  navBtn.setAttribute('aria-expanded', 'true');
  renderDrawer();
  if (isLoggedIn()) {
    pollNow(true);
    schedulePoll();
  }
}

export function closeDrawer() {
  if (!drawerEl || !navBtn || !isOpen) return;
  isOpen = false;
  confirmRemoveId = 0;
  drawerEl.classList.remove('open');
  drawerEl.setAttribute('aria-hidden', 'true');
  navBtn.setAttribute('aria-expanded', 'false');
  schedulePoll();
}

export function notifyPresenceNow() {
  if (!isLoggedIn() || document.visibilityState !== 'visible') return;
  pollNow(true);
}

export async function syncPartyRoom(roomCode, mode) {
  if (!isLoggedIn()) return;
  if (!state?.party?.is_leader) return;
  const code = roomCode ? String(roomCode).trim().toUpperCase() : null;
  const m = code && mode ? String(mode).trim().toLowerCase() : null;
  const sig = `${state.party.id}:${code || ''}:${m || ''}`;
  if (sig === lastSyncedPartyRoom) return;
  lastSyncedPartyRoom = sig;
  const r = await api('/api/party/room', 'POST', { room_code: code, mode: m });
  if (r.ok) applyState(r.data);
}

export function initFriendsUI(opts = {}) {
  hooks = { ...hooks, ...opts };
  navBtn = document.getElementById('friendsNavBtn');
  badgeEl = document.getElementById('friendsBadge');
  drawerEl = document.getElementById('friendsDrawer');
  bodyEl = document.getElementById('friendsDrawerBody');
  onlinePillEl = document.getElementById('friendsOnlinePill');
  toastHostEl = document.getElementById('friendsToastHost');

  if (!navBtn || !drawerEl || !bodyEl) return;

  navBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (isOpen) closeDrawer();
    else openDrawer();
  });

  const closeBtn = document.getElementById('friendsCloseBtn');
  if (closeBtn) closeBtn.addEventListener('click', () => closeDrawer());

  bodyEl.addEventListener('click', handleActionClick);
  drawerEl.addEventListener('mousedown', (e) => e.stopPropagation());

  document.addEventListener('click', (e) => {
    if (!isOpen) return;
    if (drawerEl.contains(e.target) || navBtn.contains(e.target)) return;
    closeDrawer();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) {
      e.preventDefault();
      e.stopPropagation();
      closeDrawer();
    }
  }, true);

  window.addEventListener('resize', () => {
    if (isOpen) positionDrawer();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      if (isLoggedIn() && Date.now() - lastPollAt >= POLL_OPEN_MS) pollNow(true);
      schedulePoll();
    } else {
      clearInterval(pollTimer);
      pollTimer = null;
    }
  });

  onAccount(() => {
    if (!isLoggedIn()) {
      state = null;
      lastSyncedPartyRoom = '';
      lastJoinedPartyKey = '';
      seenInviteIds.clear();
      updateBadge();
      if (isOpen) renderDrawer();
      schedulePoll();
    } else {
      pollNow(true);
      schedulePoll();
    }
  });

  if (isLoggedIn()) {
    pollNow(true);
    schedulePoll();
  } else {
    updateBadge();
  }
}
