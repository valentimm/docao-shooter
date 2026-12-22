// ============================================================
//  Amigos, Presença Online, Convites e Party (Worker HTTP + Cloudflare D1).
//  Zero chamadas a Durable Objects: toda coordenação roda em D1 + polling leve.
// ============================================================
import { tokenFrom, accountFromToken } from './auth.js';
import { cleanNick, nickKey } from '../../shared/nick.js';

export const ONLINE_TTL = 100;         // s sem heartbeat => offline
export const PRESENCE_WRITE_MIN = 35;  // s mínimos entre escritas idênticas de presença
export const INVITE_TTL = 120;         // s de validade de convites (2 min)

const ROOM_CODE_RE = /^[A-Z]{4}$/;
const MODE_RE = /^[a-z0-9_-]{1,20}$/;
const VALID_STATUS = new Set(['menu', 'lobby', 'playing']);
const REQ_WINDOW = 3600, REQ_MAX = 20;   // até 20 pedidos de amizade por hora
const INV_WINDOW = 600, INV_MAX = 30;    // até 30 convites a cada 10 min

const now = () => Math.floor(Date.now() / 1000);
const pair = (x, y) => (x < y ? [x, y] : [y, x]);
const normCode = (raw) => {
  if (raw == null || raw === '') return null;
  const s = String(raw).trim().toUpperCase();
  return ROOM_CODE_RE.test(s) ? s : null;
};
const normMode = (raw) => {
  if (raw == null || raw === '') return null;
  const s = String(raw).trim().toLowerCase();
  return MODE_RE.test(s) ? s : null;
};
const normStatus = (raw) => (VALID_STATUS.has(raw) ? raw : 'menu');

async function readJson(req) {
  try {
    const t = await req.text();
    if (!t || t.length > 4096) return null;
    const o = JSON.parse(t);
    return o && typeof o === 'object' && !Array.isArray(o) ? o : null;
  } catch (e) { return null; }
}

const schemaReady = new WeakMap();
// Garante que as tabelas da migração 0022 existam mesmo antes da migração manual (idempotente; 1x por isolate).
export function ensureFriendsSchema(env) {
  if (!schemaReady.has(env.DB)) {
    schemaReady.set(env.DB, env.DB.batch([
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS friendships (
        a_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
        b_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
        status TEXT NOT NULL,
        requested_by INTEGER NOT NULL,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        PRIMARY KEY (a_id, b_id)
      )`),
      env.DB.prepare('CREATE INDEX IF NOT EXISTS idx_friendships_a ON friendships(a_id, status)'),
      env.DB.prepare('CREATE INDEX IF NOT EXISTS idx_friendships_b ON friendships(b_id, status)'),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS presence (
        account_id INTEGER PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,
        last_seen INTEGER NOT NULL,
        status TEXT NOT NULL DEFAULT 'menu',
        room_code TEXT,
        mode TEXT
      )`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS parties (
        id TEXT PRIMARY KEY,
        leader_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
        room_code TEXT,
        mode TEXT,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      )`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS party_members (
        party_id TEXT NOT NULL REFERENCES parties(id) ON DELETE CASCADE,
        account_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
        joined_at INTEGER NOT NULL,
        PRIMARY KEY (party_id, account_id)
      )`),
      env.DB.prepare('CREATE UNIQUE INDEX IF NOT EXISTS idx_party_members_acct ON party_members(account_id)'),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS friend_invites (
        id TEXT PRIMARY KEY,
        from_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
        to_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
        kind TEXT NOT NULL,
        room_code TEXT,
        mode TEXT,
        party_id TEXT,
        status TEXT NOT NULL DEFAULT 'pending',
        created_at INTEGER NOT NULL,
        expires_at INTEGER NOT NULL
      )`),
      env.DB.prepare('CREATE INDEX IF NOT EXISTS idx_friend_invites_to ON friend_invites(to_id, status, expires_at)'),
    ]).catch((e) => { schemaReady.delete(env.DB); throw e; }));
  }
  return schemaReady.get(env.DB);
}

async function rlCheckAndHit(env, key, windowSec, max) {
  const t = now();
  const r = await env.DB.prepare('SELECT count, window_start FROM rate_limits WHERE key = ?1').bind(key).first();
  if (r && t - r.window_start < windowSec && r.count >= max) return false;
  await env.DB.prepare(
    `INSERT INTO rate_limits (key, count, window_start) VALUES (?1, 1, ?2)
     ON CONFLICT(key) DO UPDATE SET
       count = CASE WHEN ?2 - window_start >= ?3 THEN 1 ELSE count + 1 END,
       window_start = CASE WHEN ?2 - window_start >= ?3 THEN ?2 ELSE window_start END`
  ).bind(key, t, windowSec).run();
  return true;
}

function presenceState(row, t) {
  if (!row || !row.last_seen || t - row.last_seen > ONLINE_TTL) return 'offline';
  if (row.status === 'playing') return 'playing';
  if (row.status === 'lobby') return 'lobby';
  return 'online';
}

const PRESENCE_RANK = { playing: 0, lobby: 1, online: 2, offline: 3 };

async function areFriends(env, id1, id2) {
  const [a, b] = pair(id1, id2);
  const row = await env.DB.prepare(
    "SELECT status FROM friendships WHERE a_id = ?1 AND b_id = ?2 AND status = 'accepted'"
  ).bind(a, b).first();
  return !!row;
}

async function leaveParty(env, acctId) {
  const mem = await env.DB.prepare('SELECT party_id FROM party_members WHERE account_id = ?1').bind(acctId).first();
  if (!mem) return false;
  const partyId = mem.party_id;
  await env.DB.prepare('DELETE FROM party_members WHERE party_id = ?1 AND account_id = ?2').bind(partyId, acctId).run();
  const party = await env.DB.prepare('SELECT id, leader_id FROM parties WHERE id = ?1').bind(partyId).first();
  if (!party) return true;
  const { results: rest } = await env.DB.prepare(
    'SELECT account_id FROM party_members WHERE party_id = ?1 ORDER BY joined_at ASC, account_id ASC'
  ).bind(partyId).all();
  if (!rest || !rest.length) {
    await env.DB.batch([
      env.DB.prepare('DELETE FROM parties WHERE id = ?1').bind(partyId),
      env.DB.prepare("UPDATE friend_invites SET status = 'declined' WHERE party_id = ?1 AND status = 'pending'").bind(partyId),
    ]);
  } else if (party.leader_id === acctId) {
    await env.DB.prepare('UPDATE parties SET leader_id = ?1, updated_at = ?2 WHERE id = ?3')
      .bind(rest[0].account_id, now(), partyId).run();
  }
  return true;
}

async function createOrGetParty(env, acctId) {
  const cur = await env.DB.prepare('SELECT party_id FROM party_members WHERE account_id = ?1').bind(acctId).first();
  if (cur) {
    const existing = await env.DB.prepare('SELECT id, leader_id, room_code, mode FROM parties WHERE id = ?1').bind(cur.party_id).first();
    if (existing) return existing;
    await env.DB.prepare('DELETE FROM party_members WHERE account_id = ?1').bind(acctId).run();
  }
  const id = crypto.randomUUID();
  const t = now();
  await env.DB.batch([
    env.DB.prepare('INSERT INTO parties (id, leader_id, room_code, mode, created_at, updated_at) VALUES (?1, ?2, NULL, NULL, ?3, ?3)').bind(id, acctId, t),
    env.DB.prepare('INSERT INTO party_members (party_id, account_id, joined_at) VALUES (?1, ?2, ?3)').bind(id, acctId, t),
  ]);
  return { id, leader_id: acctId, room_code: null, mode: null };
}

export async function buildFriendsState(env, acctId) {
  const t = now();
  const [fRes, invRes, pRow] = await Promise.all([
    env.DB.prepare(
      `SELECT f.a_id, f.b_id, f.status, f.requested_by, f.created_at,
              a.id AS other_id, a.nick AS other_nick,
              p.last_seen, p.status AS p_status, p.room_code, p.mode
       FROM friendships f
       JOIN accounts a ON a.id = CASE WHEN f.a_id = ?1 THEN f.b_id ELSE f.a_id END
       LEFT JOIN presence p ON p.account_id = a.id
       WHERE f.a_id = ?1 OR f.b_id = ?1`
    ).bind(acctId).all(),
    env.DB.prepare(
      `SELECT i.id, i.from_id, i.kind, i.room_code, i.mode, i.party_id, i.created_at, i.expires_at,
              a.nick AS from_nick
       FROM friend_invites i
       JOIN accounts a ON a.id = i.from_id
       WHERE i.to_id = ?1 AND i.status = 'pending' AND i.expires_at > ?2
       ORDER BY i.created_at DESC
       LIMIT 20`
    ).bind(acctId, t).all(),
    env.DB.prepare(
      `SELECT pt.id, pt.leader_id, pt.room_code, pt.mode, pt.updated_at
       FROM party_members pm
       JOIN parties pt ON pt.id = pm.party_id
       WHERE pm.account_id = ?1`
    ).bind(acctId).first(),
  ]);

  const friends = [];
  const incoming = [];
  const outgoing = [];
  for (const r of fRes.results || []) {
    if (r.status === 'accepted') {
      const pres = presenceState({ last_seen: r.last_seen, status: r.p_status }, t);
      friends.push({
        account_id: r.other_id,
        nick: r.other_nick,
        presence: pres,
        room_code: pres === 'offline' ? null : (r.room_code || null),
        mode: pres === 'offline' ? null : (r.mode || null),
        last_seen: r.last_seen || 0,
      });
    } else if (r.status === 'pending') {
      const item = { account_id: r.other_id, nick: r.other_nick, created_at: r.created_at };
      if (r.requested_by === acctId) outgoing.push(item);
      else incoming.push(item);
    }
  }
  friends.sort((x, y) => (PRESENCE_RANK[x.presence] - PRESENCE_RANK[y.presence]) || x.nick.localeCompare(y.nick, 'pt-BR'));
  incoming.sort((x, y) => y.created_at - x.created_at);
  outgoing.sort((x, y) => y.created_at - x.created_at);

  let party = null;
  if (pRow) {
    const { results: mRows } = await env.DB.prepare(
      `SELECT pm.account_id, pm.joined_at, a.nick, p.last_seen, p.status AS p_status, p.room_code, p.mode
       FROM party_members pm
       JOIN accounts a ON a.id = pm.account_id
       LEFT JOIN presence p ON p.account_id = pm.account_id
       WHERE pm.party_id = ?1
       ORDER BY pm.joined_at ASC, pm.account_id ASC`
    ).bind(pRow.id).all();
    party = {
      id: pRow.id,
      leader_id: pRow.leader_id,
      is_leader: pRow.leader_id === acctId,
      room_code: pRow.room_code || null,
      mode: pRow.mode || null,
      updated_at: pRow.updated_at || 0,
      members: (mRows || []).map((m) => {
        const pres = presenceState({ last_seen: m.last_seen, status: m.p_status }, t);
        return {
          account_id: m.account_id,
          nick: m.nick,
          is_leader: m.account_id === pRow.leader_id,
          presence: pres,
          room_code: pres === 'offline' ? null : (m.room_code || null),
          mode: pres === 'offline' ? null : (m.mode || null),
        };
      }),
    };
  }

  return {
    ok: true,
    me: { id: acctId },
    friends,
    incoming,
    outgoing,
    invites: (invRes.results || []).map((i) => ({
      id: i.id,
      from_id: i.from_id,
      from_nick: i.from_nick,
      kind: i.kind,
      room_code: i.room_code || null,
      mode: i.mode || null,
      party_id: i.party_id || null,
      created_at: i.created_at,
      expires_at: i.expires_at,
    })),
    party,
    server_time: t,
  };
}

async function cleanupExpiredInvites(env) {
  if (Math.random() > 0.05) return;
  try {
    await env.DB.prepare('DELETE FROM friend_invites WHERE expires_at < ?1').bind(now() - 3600).run();
  } catch (e) { /* ok */ }
}

// Devolve Response ou null se a rota não pertence ao módulo de amigos/presença/party.
export async function handleFriendsRoute(req, env, url, json) {
  const p = url.pathname, m = req.method;
  const invRespond = p.match(/^\/api\/invites\/([A-Za-z0-9_-]{8,64})\/respond$/);
  const isFriendRoute =
    p === '/api/friends/state' ||
    p === '/api/friends/request' ||
    p === '/api/friends/respond' ||
    p === '/api/friends/remove' ||
    p === '/api/presence' ||
    p === '/api/invites' ||
    !!invRespond ||
    p === '/api/party' ||
    p === '/api/party/leave' ||
    p === '/api/party/room';
  if (!isFriendRoute) return null;
  if (!env.DB) return json({ error: 'Amigos indisponível no momento.' }, 503);

  try {
    const tok = tokenFrom(req);
    const acct = await accountFromToken(env, tok);
    if (!acct) return json({ error: 'Entre na sua conta para usar Amigos.' }, 401);

    await ensureFriendsSchema(env);
    cleanupExpiredInvites(env);

    // GET /api/friends/state
    if (p === '/api/friends/state' && m === 'GET') {
      return json(await buildFriendsState(env, acct.id));
    }

    // POST /api/presence { status, room_code, mode }
    if (p === '/api/presence' && m === 'POST') {
      const b = await readJson(req) || {};
      const status = normStatus(b.status);
      const room_code = status === 'menu' ? null : normCode(b.room_code);
      const mode = status === 'menu' ? null : normMode(b.mode);
      const t = now();
      const cur = await env.DB.prepare('SELECT last_seen, status, room_code, mode FROM presence WHERE account_id = ?1').bind(acct.id).first();
      const same = cur && cur.status === status && (cur.room_code || null) === room_code && (cur.mode || null) === mode;
      let wrote = false;
      if (!cur || !same || t - (cur.last_seen | 0) >= PRESENCE_WRITE_MIN) {
        await env.DB.prepare(
          `INSERT INTO presence (account_id, last_seen, status, room_code, mode) VALUES (?1, ?2, ?3, ?4, ?5)
           ON CONFLICT(account_id) DO UPDATE SET last_seen = ?2, status = ?3, room_code = ?4, mode = ?5`
        ).bind(acct.id, t, status, room_code, mode).run();
        wrote = true;
      }
      const state = await buildFriendsState(env, acct.id);
      return json({ ...state, wrote });
    }

    // POST /api/friends/request { nick }
    if (p === '/api/friends/request' && m === 'POST') {
      const b = await readJson(req);
      const rawNick = cleanNick(b && b.nick);
      const key = nickKey(rawNick);
      if (!key) return json({ error: 'Digite um apelido válido.' }, 400);
      if (!(await rlCheckAndHit(env, 'fr:' + acct.id, REQ_WINDOW, REQ_MAX))) {
        return json({ error: 'Muitos pedidos enviados. Espere um pouco e tente de novo.' }, 429);
      }
      const target = await env.DB.prepare('SELECT id, nick FROM accounts WHERE nick_key = ?1').bind(key).first();
      if (!target) return json({ error: 'Apelido não encontrado.' }, 404);
      if (target.id === acct.id) return json({ error: 'Você não pode adicionar a si mesmo.' }, 400);

      const [a, bId] = pair(acct.id, target.id);
      const cur = await env.DB.prepare('SELECT status, requested_by FROM friendships WHERE a_id = ?1 AND b_id = ?2').bind(a, bId).first();
      const t = now();
      let accepted = false;
      if (cur) {
        if (cur.status === 'accepted') return json({ error: 'Vocês já são amigos.' }, 409);
        if (cur.requested_by === acct.id) return json({ error: 'Pedido já enviado para este jogador.' }, 409);
        // O outro já tinha mandado pedido -> aceita direto!
        await env.DB.prepare("UPDATE friendships SET status = 'accepted', updated_at = ?1 WHERE a_id = ?2 AND b_id = ?3").bind(t, a, bId).run();
        accepted = true;
      } else {
        await env.DB.prepare(
          "INSERT INTO friendships (a_id, b_id, status, requested_by, created_at, updated_at) VALUES (?1, ?2, 'pending', ?3, ?4, ?4)"
        ).bind(a, bId, acct.id, t).run();
      }
      const state = await buildFriendsState(env, acct.id);
      return json({ ...state, accepted, target_nick: target.nick });
    }

    // POST /api/friends/respond { account_id, accept }
    if (p === '/api/friends/respond' && m === 'POST') {
      const b = await readJson(req);
      const otherId = b ? (b.account_id | 0) : 0;
      if (otherId <= 0 || otherId === acct.id) return json({ error: 'Pedido inválido.' }, 400);
      const [a, bId] = pair(acct.id, otherId);
      const cur = await env.DB.prepare(
        "SELECT status, requested_by FROM friendships WHERE a_id = ?1 AND b_id = ?2 AND status = 'pending'"
      ).bind(a, bId).first();
      if (!cur || cur.requested_by !== otherId) return json({ error: 'Pedido não encontrado.' }, 404);
      if (b.accept === true) {
        await env.DB.prepare("UPDATE friendships SET status = 'accepted', updated_at = ?1 WHERE a_id = ?2 AND b_id = ?3").bind(now(), a, bId).run();
      } else {
        await env.DB.prepare('DELETE FROM friendships WHERE a_id = ?1 AND b_id = ?2').bind(a, bId).run();
      }
      return json(await buildFriendsState(env, acct.id));
    }

    // POST /api/friends/remove { account_id }
    if (p === '/api/friends/remove' && m === 'POST') {
      const b = await readJson(req);
      const otherId = b ? (b.account_id | 0) : 0;
      if (otherId <= 0 || otherId === acct.id) return json({ error: 'Jogador inválido.' }, 400);
      const [a, bId] = pair(acct.id, otherId);
      await env.DB.prepare('DELETE FROM friendships WHERE a_id = ?1 AND b_id = ?2').bind(a, bId).run();
      return json(await buildFriendsState(env, acct.id));
    }

    // POST /api/invites { to, kind: 'match'|'party', room_code?, mode? }
    if (p === '/api/invites' && m === 'POST') {
      const b = await readJson(req);
      const toId = b ? (b.to | 0) : 0;
      const kind = b && (b.kind === 'match' || b.kind === 'party') ? b.kind : '';
      if (toId <= 0 || toId === acct.id || !kind) return json({ error: 'Convite inválido.' }, 400);
      if (!(await rlCheckAndHit(env, 'inv:' + acct.id, INV_WINDOW, INV_MAX))) {
        return json({ error: 'Muitos convites enviados. Espere um pouco.' }, 429);
      }
      if (!(await areFriends(env, acct.id, toId))) {
        return json({ error: 'Você só pode convidar quem está na sua lista de amigos.' }, 403);
      }
      let room_code = null, mode = null, party_id = null;
      if (kind === 'match') {
        room_code = normCode(b.room_code);
        mode = normMode(b.mode);
        if (!room_code) return json({ error: 'Entre em uma sala antes de chamar para a partida.' }, 400);
      } else {
        const pt = await createOrGetParty(env, acct.id);
        party_id = pt.id;
        room_code = pt.room_code || null;
        mode = pt.mode || null;
        // Se o amigo já está na mesma party, não precisa convidar
        const already = await env.DB.prepare('SELECT 1 AS x FROM party_members WHERE party_id = ?1 AND account_id = ?2').bind(party_id, toId).first();
        if (already) return json({ error: 'Esse amigo já está na sua party.' }, 409);
      }
      const id = crypto.randomUUID(), t = now(), exp = t + INVITE_TTL;
      await env.DB.batch([
        env.DB.prepare("UPDATE friend_invites SET status = 'declined' WHERE from_id = ?1 AND to_id = ?2 AND kind = ?3 AND status = 'pending'").bind(acct.id, toId, kind),
        env.DB.prepare(
          "INSERT INTO friend_invites (id, from_id, to_id, kind, room_code, mode, party_id, status, created_at, expires_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, 'pending', ?8, ?9)"
        ).bind(id, acct.id, toId, kind, room_code, mode, party_id, t, exp),
      ]);
      const state = await buildFriendsState(env, acct.id);
      return json({ ...state, invite_id: id, party_id });
    }

    // POST /api/invites/:id/respond { accept }
    if (invRespond && m === 'POST') {
      const invId = invRespond[1];
      const b = await readJson(req) || {};
      const accept = b.accept === true;
      const inv = await env.DB.prepare('SELECT * FROM friend_invites WHERE id = ?1 AND to_id = ?2').bind(invId, acct.id).first();
      if (!inv || inv.status !== 'pending') return json({ error: 'Convite não encontrado.' }, 404);
      const t = now();
      if (inv.expires_at <= t) {
        await env.DB.prepare("UPDATE friend_invites SET status = 'declined' WHERE id = ?1").bind(invId).run();
        return json({ error: 'Este convite expirou.' }, 410);
      }
      if (!accept) {
        await env.DB.prepare("UPDATE friend_invites SET status = 'declined' WHERE id = ?1").bind(invId).run();
        const state = await buildFriendsState(env, acct.id);
        return json({ ...state, accepted: false });
      }
      if (inv.kind === 'match') {
        await env.DB.prepare("UPDATE friend_invites SET status = 'accepted' WHERE id = ?1").bind(invId).run();
        const state = await buildFriendsState(env, acct.id);
        return json({ ...state, accepted: true, kind: 'match', room_code: inv.room_code, mode: inv.mode || null });
      }
      // kind === 'party'
      const pt = await env.DB.prepare('SELECT id, room_code, mode FROM parties WHERE id = ?1').bind(inv.party_id).first();
      if (!pt) {
        await env.DB.prepare("UPDATE friend_invites SET status = 'declined' WHERE id = ?1").bind(invId).run();
        return json({ error: 'Essa party não existe mais.' }, 410);
      }
      const curMem = await env.DB.prepare('SELECT party_id FROM party_members WHERE account_id = ?1').bind(acct.id).first();
      if (curMem && curMem.party_id !== pt.id) {
        await leaveParty(env, acct.id);
      }
      await env.DB.batch([
        env.DB.prepare("UPDATE friend_invites SET status = 'accepted' WHERE id = ?1").bind(invId),
        env.DB.prepare('INSERT OR IGNORE INTO party_members (party_id, account_id, joined_at) VALUES (?1, ?2, ?3)').bind(pt.id, acct.id, t),
      ]);
      const state = await buildFriendsState(env, acct.id);
      return json({ ...state, accepted: true, kind: 'party', party_id: pt.id, room_code: pt.room_code || null, mode: pt.mode || null });
    }

    // POST /api/party
    if (p === '/api/party' && m === 'POST') {
      await createOrGetParty(env, acct.id);
      return json(await buildFriendsState(env, acct.id));
    }

    // POST /api/party/leave
    if (p === '/api/party/leave' && m === 'POST') {
      await leaveParty(env, acct.id);
      return json(await buildFriendsState(env, acct.id));
    }

    // POST /api/party/room { room_code, mode }
    if (p === '/api/party/room' && m === 'POST') {
      const b = await readJson(req) || {};
      const mem = await env.DB.prepare('SELECT party_id FROM party_members WHERE account_id = ?1').bind(acct.id).first();
      if (!mem) return json({ error: 'Você não está em uma party.' }, 404);
      const pt = await env.DB.prepare('SELECT id, leader_id FROM parties WHERE id = ?1').bind(mem.party_id).first();
      if (!pt || pt.leader_id !== acct.id) return json({ error: 'Só o líder da party pode mudar a sala.' }, 403);
      const room_code = normCode(b.room_code);
      const mode = room_code ? normMode(b.mode) : null;
      await env.DB.prepare('UPDATE parties SET room_code = ?1, mode = ?2, updated_at = ?3 WHERE id = ?4')
        .bind(room_code, mode, now(), pt.id).run();
      return json(await buildFriendsState(env, acct.id));
    }

    return json({ error: 'Método não permitido.' }, 405);
  } catch (e) {
    console.error('amigos', e && e.message);
    return json({ error: 'Algo deu errado. Tente de novo.' }, 500);
  }
}
