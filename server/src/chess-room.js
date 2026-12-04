// Fila única do Xadrez do Docão. Um Durable Object para a quermesse inteira.
// Quem entra pega o oponente de elo mais perto que já está esperando.
import { DurableObject } from 'cloudflare:workers';
import { play, startGame } from '../../xadrez/rules.js';
import { chessResult, closestWaiter } from '../../xadrez/match.js';
import { recordChessElo } from './auth.js';
import { cleanName } from '../../shared/names.js';
import { ELO_START } from '../../shared/elo.js';

const PROMOS = new Set(['Q', 'R', 'B', 'N']);

function readIdentity(req) {
  let info = {};
  try { info = JSON.parse(req.headers.get('x-docao-chess') || '{}'); } catch { info = {}; }
  const acct = info.acct | 0;
  const nick = cleanName(info.nick || 'Docão');
  const games = Math.max(0, info.games | 0);
  const rating = acct > 0 && Number.isFinite(+info.rating) ? Math.max(0, info.rating | 0) : ELO_START;
  return { acct: acct > 0 ? acct : 0, nick, rating, games: acct > 0 ? games : 0 };
}

export class ChessRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.env = env;
    this.players = new Map();
    this.queue = [];
    this.matches = new Map();
    this.nextId = 1;
    this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    this.ctx.blockConcurrencyWhile(async () => {
      const saved = await this.ctx.storage.get('xadrez');
      if (!saved) return;
      this.nextId = saved.nextId || 1;
      for (const p of saved.players || []) this.players.set(p.id, { ...p });
      this.queue = (saved.queue || []).filter((id) => this.players.has(id));
      for (const m of saved.matches || []) this.matches.set(m.id, { ...m });
    });
  }

  persist() {
    return this.ctx.storage.put('xadrez', {
      nextId: this.nextId,
      queue: this.queue,
      players: [...this.players.values()],
      matches: [...this.matches.values()],
    });
  }

  player(id) { return this.players.get(id) || null; }
  byAcct(acct) {
    if (!acct) return null;
    for (const p of this.players.values()) if (p.acct === acct) return p;
    return null;
  }
  socketOf(id) {
    return this.ctx.getWebSockets().find((ws) => (ws.deserializeAttachment() || {}).id === id) || null;
  }
  send(id, obj) {
    const ws = this.socketOf(id);
    if (ws) try { ws.send(JSON.stringify(obj)); } catch { /* fechando */ }
  }
  card(p) { return { nick: p.nick, rating: p.rating | 0 }; }
  seatOf(match, id) { return match.whiteId === id ? 'w' : 'b'; }

  bind(server, player) {
    for (const old of this.ctx.getWebSockets()) {
      const a = old.deserializeAttachment();
      if (old !== server && a && a.id === player.id) {
        old.serializeAttachment(null);
        try { old.close(4001, 'Outra aba'); } catch { /* já fechado */ }
      }
    }
    server.serializeAttachment({ id: player.id });
  }

  tellSeat(p, fresh) {
    const match = p.matchId ? this.matches.get(p.matchId) : null;
    if (!match || match.settled) return;
    const white = this.player(match.whiteId);
    const black = this.player(match.blackId);
    if (!white || !black) return;
    this.send(p.id, {
      t: 'seat',
      color: this.seatOf(match, p.id),
      fresh: !!fresh,
      rated: !!match.rated,
      state: match.state,
      white: this.card(white),
      black: this.card(black),
    });
  }

  async enqueue(p) {
    p.matchId = null;
    p.since = Date.now();
    if (!this.queue.includes(p.id)) this.queue.push(p.id);
    const waiting = this.queue.filter((id) => id !== p.id).map((id) => this.player(id)).filter(Boolean);
    const other = closestWaiter(p, waiting);
    if (!other) {
      this.send(p.id, { t: 'search', rating: p.rating | 0, games: p.games | 0 });
      await this.persist();
      return;
    }
    this.queue = this.queue.filter((id) => id !== p.id && id !== other.id);
    await this.startMatch(other, p);
  }

  async startMatch(waiter, joiner) {
    const joinerWhite = Math.random() < 0.5;
    const white = joinerWhite ? joiner : waiter;
    const black = joinerWhite ? waiter : joiner;
    const match = {
      id: this.nextId++,
      whiteId: white.id,
      blackId: black.id,
      state: startGame(),
      rated: white.acct > 0 && black.acct > 0,
      settled: false,
    };
    white.matchId = match.id;
    black.matchId = match.id;
    this.matches.set(match.id, match);
    this.tellSeat(white, true);
    this.tellSeat(black, true);
    await this.persist();
  }

  async settle(match, result, reason) {
    if (!match || match.settled) return;
    match.settled = true;
    const white = this.player(match.whiteId);
    const black = this.player(match.blackId);
    let deltas = [];
    if (match.rated && white && black) {
      try {
        const saved = await recordChessElo(this.env, white.acct, black.acct, result);
        deltas = (saved && saved.deltas) || [];
        for (const d of deltas) {
          const who = d.id === white.acct ? white : d.id === black.acct ? black : null;
          if (who) { who.rating = d.after; who.games = (who.games | 0) + 1; }
        }
      } catch (err) { console.error('xadrez elo', err && err.message); }
    }
    const note = (p) => {
      if (!p) return;
      p.matchId = null;
      const d = deltas.find((x) => x.id === p.acct) || null;
      this.send(p.id, {
        t: 'over',
        result,
        reason: reason || '',
        rated: !!match.rated,
        saved: deltas.length > 0,
        elo: d ? { before: d.before, after: d.after, delta: d.delta } : null,
      });
    };
    note(white);
    note(black);
    this.matches.delete(match.id);
    await this.persist();
  }

  async onMove(p, msg) {
    const match = p.matchId ? this.matches.get(p.matchId) : null;
    if (!match || match.settled || match.state.over) return;
    if (this.seatOf(match, p.id) !== match.state.turn) {
      this.send(p.id, { t: 'reject', state: match.state });
      return;
    }
    const move = { from: msg.from | 0, to: msg.to | 0, promo: PROMOS.has(msg.promo) ? msg.promo : null };
    const next = play(match.state, move);
    if (next === match.state) {
      this.send(p.id, { t: 'reject', state: match.state });
      return;
    }
    match.state = next;
    const foeId = match.whiteId === p.id ? match.blackId : match.whiteId;
    this.send(foeId, { t: 'move', move, state: next });
    const result = chessResult(next);
    if (result) await this.settle(match, result, '');
    else await this.persist();
  }

  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname !== '/ws') return new Response('not found', { status: 404 });
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    this.ctx.acceptWebSocket(server);
    const proto = req.headers.get('x-docao-proto') ? { 'Sec-WebSocket-Protocol': 'docao' } : {};
    const who = readIdentity(req);
    let player = this.byAcct(who.acct);
    if (!player) {
      player = { id: this.nextId++, acct: who.acct, nick: who.nick, rating: who.rating, games: who.games, since: Date.now(), matchId: null };
      this.players.set(player.id, player);
    } else {
      player.nick = who.nick;
      if (!player.matchId) { player.rating = who.rating; player.games = who.games; }
    }
    this.bind(server, player);
    const live = player.matchId && this.matches.get(player.matchId) && !this.matches.get(player.matchId).settled;
    if (live) { this.tellSeat(player, false); await this.persist(); }
    else await this.enqueue(player);
    return new Response(null, { status: 101, webSocket: client, headers: proto });
  }

  async webSocketMessage(ws, msg) {
    const a = ws.deserializeAttachment();
    if (!a || typeof msg !== 'string' || msg.length > 4000) return;
    let m; try { m = JSON.parse(msg); } catch { return; }
    const p = this.player(a.id);
    if (!p || m.t == null) return;
    if (m.t === 'move') { await this.onMove(p, m); return; }
    if (m.t === 'resign') {
      const match = p.matchId ? this.matches.get(p.matchId) : null;
      if (match && !match.settled) await this.settle(match, this.seatOf(match, p.id) === 'w' ? 'b' : 'w', 'saiu');
      return;
    }
    if (m.t === 'again') {
      if (p.matchId && this.matches.get(p.matchId) && !this.matches.get(p.matchId).settled) return;
      await this.enqueue(p);
    }
  }

  async webSocketClose(ws) { await this.drop(ws); }
  async webSocketError(ws) { await this.drop(ws); }

  async drop(ws) {
    const a = ws.deserializeAttachment();
    if (!a) return;
    ws.serializeAttachment(null);
    if (this.socketOf(a.id)) return;
    const p = this.player(a.id);
    if (!p) return;
    this.queue = this.queue.filter((id) => id !== p.id);
    const match = p.matchId ? this.matches.get(p.matchId) : null;
    if (match && !match.settled) await this.settle(match, this.seatOf(match, p.id) === 'w' ? 'b' : 'w', 'saiu');
    this.players.delete(p.id);
    await this.persist();
  }
}
