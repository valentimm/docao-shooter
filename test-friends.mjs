// ============================================================
//  Teste focado de Amigos, Presença Online, Convites e Party
//  (D1 em memória com node:sqlite — sem Worker nem rede).
//  Rodar: node test-friends.mjs
// ============================================================
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync } from 'node:fs';
import { mock } from 'node:test';
import { sha256hex } from './server/src/auth.js';
import { handleFriendsRoute, ensureFriendsSchema, ONLINE_TTL, PRESENCE_WRITE_MIN, INVITE_TTL } from './server/src/friends.js';

let passed = 0, failed = 0;
function ok(cond, msg) {
  if (cond) { passed++; console.log('  ✓', msg); }
  else { failed++; console.error('  ✗ FALHOU:', msg); }
}

const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });

function makeEnv(applyAllMigrations = true) {
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys = ON;');
  const migDir = new URL('./server/migrations/', import.meta.url);
  const files = readdirSync(migDir).filter((f) => f.endsWith('.sql')).sort();
  for (const f of files) {
    if (!applyAllMigrations && f.startsWith('0022_')) continue;
    db.exec(readFileSync(new URL('./server/migrations/' + f, import.meta.url), 'utf8'));
  }
  const bound = (sql, args) => {
    if (!args.length) return [];
    if (/\?\d/.test(sql)) {
      const o = {};
      args.forEach((v, i) => { o[i + 1] = v; });
      return [o];
    }
    return args;
  };
  const wrap = (sql, args = []) => ({
    sql, args,
    bind(...a) { return wrap(sql, a); },
    async all() { return { results: db.prepare(sql).all(...bound(sql, args)) }; },
    async first() { return db.prepare(sql).get(...bound(sql, args)) || null; },
    async run() {
      const r = db.prepare(sql).run(...bound(sql, args));
      return { meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } };
    },
  });
  const env = {
    DB: {
      prepare: (sql) => wrap(sql),
      async batch(list) {
        db.exec('BEGIN');
        try {
          const out = [];
          for (const s of list) {
            const st = db.prepare(s.sql);
            out.push(/^\s*SELECT/i.test(s.sql)
              ? { results: st.all(...bound(s.sql, s.args)) }
              : { meta: { changes: Number(st.run(...bound(s.sql, s.args)).changes) } });
          }
          db.exec('COMMIT');
          return out;
        } catch (e) { db.exec('ROLLBACK'); throw e; }
      },
    },
  };
  let nextId = 1;
  async function createUser(nick) {
    const id = nextId++;
    const key = nick.toLowerCase();
    const token = 'tok_' + key + '_' + 'a'.repeat(24);
    const t = Math.floor(Date.now() / 1000);
    db.prepare('INSERT INTO accounts (id, nick, nick_key, pass_hash, created_at) VALUES (?, ?, ?, ?, ?)').run(id, nick, key, 'x', t);
    db.prepare('INSERT INTO sessions (token_hash, account_id, created_at, expires_at) VALUES (?, ?, ?, ?)').run(await sha256hex(token), id, t, t + 86400 * 30);
    return { id, nick, token };
  }
  async function call(method, path, token, body = null) {
    const headers = {};
    if (token) headers.Authorization = 'Bearer ' + token;
    if (body !== null) headers['Content-Type'] = 'application/json';
    const url = new URL('https://api.test' + path);
    const req = new Request(url.toString(), { method, headers, body: body !== null ? JSON.stringify(body) : undefined });
    const res = await handleFriendsRoute(req, env, url, json);
    const data = res ? await res.json() : null;
    return { status: res ? res.status : 0, data };
  }
  return { db, env, createUser, call };
}

let clockMs = Date.parse('2026-12-22T15:00:00Z');
const setClock = (ms) => { clockMs = ms; try { mock.timers.reset(); } catch {} mock.timers.enable({ apis: ['Date'], now: clockMs }); };
const advanceSec = (sec) => setClock(clockMs + sec * 1000);

setClock(clockMs);

console.log('1) Schema idempotente sem migration 0022 aplicada');
{
  const { env, createUser, call } = makeEnv(false);
  const u1 = await createUser('DocaoUm');
  await ensureFriendsSchema(env);
  const r = await call('GET', '/api/friends/state', u1.token);
  ok(r.status === 200 && r.data.ok && Array.isArray(r.data.friends), 'ensureFriendsSchema cria tabelas automaticamente e /api/friends/state responde 200');
}

console.log('2) Autenticação, pedidos, aceite, recusa, auto-aceite e remoção de amizade');
const { env, createUser, call } = makeEnv(true);
const A = await createUser('Matheus');
const B = await createUser('Paulo');
const C = await createUser('Joao');

{
  const unauth = await call('GET', '/api/friends/state', '');
  ok(unauth.status === 401, 'sem token retorna 401');

  const selfReq = await call('POST', '/api/friends/request', A.token, { nick: 'matheus' });
  ok(selfReq.status === 400, 'impede adicionar a si mesmo');

  const missing = await call('POST', '/api/friends/request', A.token, { nick: 'NaoExiste999' });
  ok(missing.status === 404, 'apelido inexistente retorna 404');

  const req1 = await call('POST', '/api/friends/request', A.token, { nick: 'paulo' });
  ok(req1.status === 200 && req1.data.accepted === false && req1.data.outgoing.length === 1, 'pedido de A -> B criado');

  const dup = await call('POST', '/api/friends/request', A.token, { nick: 'Paulo' });
  ok(dup.status === 409, 'pedido duplicado retorna 409');

  const stB = await call('GET', '/api/friends/state', B.token);
  ok(stB.data.incoming.length === 1 && stB.data.incoming[0].nick === 'Matheus', 'B enxerga pedido recebido de A');

  // Recusa
  const dec = await call('POST', '/api/friends/respond', B.token, { account_id: A.id, accept: false });
  ok(dec.status === 200 && dec.data.incoming.length === 0 && dec.data.friends.length === 0, 'recusa remove pedido pendente');

  // Reenvia e auto-aceita quando o outro também manda pedido
  await call('POST', '/api/friends/request', A.token, { nick: 'Paulo' });
  const auto = await call('POST', '/api/friends/request', B.token, { nick: 'Matheus' });
  ok(auto.status === 200 && auto.data.accepted === true && auto.data.friends.length === 1, 'pedido cruzado B -> A aceita amizade direto');

  // Pedido normal + aceite explícito A <-> C
  await call('POST', '/api/friends/request', A.token, { nick: 'Joao' });
  const accC = await call('POST', '/api/friends/respond', C.token, { account_id: A.id, accept: true });
  ok(accC.status === 200 && accC.data.friends.length === 1 && accC.data.friends[0].nick === 'Matheus', 'aceite explícito torna A e C amigos');

  // Remoção e nova amizade
  const rem = await call('POST', '/api/friends/remove', A.token, { account_id: C.id });
  ok(rem.status === 200 && rem.data.friends.length === 1 && !rem.data.friends.some((f) => f.account_id === C.id), 'remover amigo apaga amizade');
  await call('POST', '/api/friends/request', A.token, { nick: 'Joao' });
  await call('POST', '/api/friends/respond', C.token, { account_id: A.id, accept: true });
}

console.log('3) Presença online / lobby / em partida / offline + supressão de write');
{
  const p1 = await call('POST', '/api/presence', B.token, { status: 'playing', room_code: 'abcd', mode: 'br' });
  ok(p1.status === 200 && p1.data.wrote === true, 'primeira presença grava no D1');

  advanceSec(10);
  const p2 = await call('POST', '/api/presence', B.token, { status: 'playing', room_code: 'ABCD', mode: 'br' });
  ok(p2.status === 200 && p2.data.wrote === false, 'heartbeat idêntico em <35s evita write desnecessário no D1');

  const stA = await call('GET', '/api/friends/state', A.token);
  const bInA = stA.data.friends.find((f) => f.account_id === B.id);
  ok(bInA && bInA.presence === 'playing' && bInA.room_code === 'ABCD' && bInA.mode === 'br', 'A vê B em partida na sala ABCD (br)');

  advanceSec(PRESENCE_WRITE_MIN);
  const p3 = await call('POST', '/api/presence', B.token, { status: 'playing', room_code: 'ABCD', mode: 'br' });
  ok(p3.status === 200 && p3.data.wrote === true, 'após 35s o heartbeat volta a atualizar last_seen');

  advanceSec(ONLINE_TTL + 5);
  const stA2 = await call('GET', '/api/friends/state', A.token);
  const bOff = stA2.data.friends.find((f) => f.account_id === B.id);
  ok(bOff && bOff.presence === 'offline' && bOff.room_code === null && bOff.mode === null, 'após >100s sem heartbeat amigo aparece offline');
}

console.log('4) Convites de partida (validação, aceite e expiração)');
{
  const D = await createUser('Estranho');
  const forb = await call('POST', '/api/invites', A.token, { to: D.id, kind: 'match', room_code: 'WXYZ', mode: 'dm' });
  ok(forb.status === 403, 'não permite convidar quem não é amigo');

  const noRoom = await call('POST', '/api/invites', A.token, { to: B.id, kind: 'match' });
  ok(noRoom.status === 400, 'convite de partida exige room_code válido');

  const inv = await call('POST', '/api/invites', A.token, { to: B.id, kind: 'match', room_code: 'WXYZ', mode: 'dom' });
  ok(inv.status === 200 && !!inv.data.invite_id, 'convite de partida criado');

  const stB = await call('GET', '/api/friends/state', B.token);
  ok(stB.data.invites.length === 1 && stB.data.invites[0].room_code === 'WXYZ', 'B recebe convite da sala WXYZ');

  const acc = await call('POST', `/api/invites/${inv.data.invite_id}/respond`, B.token, { accept: true });
  ok(acc.status === 200 && acc.data.accepted === true && acc.data.kind === 'match' && acc.data.room_code === 'WXYZ', 'aceitar convite de partida devolve room_code');

  // Expiração
  const invExp = await call('POST', '/api/invites', A.token, { to: B.id, kind: 'match', room_code: 'ZZZZ', mode: 'dm' });
  advanceSec(INVITE_TTL + 5);
  const expRes = await call('POST', `/api/invites/${invExp.data.invite_id}/respond`, B.token, { accept: true });
  ok(expRes.status === 410, 'convite expirado retorna 410');
}

console.log('5) Party sem limite de tamanho, sala da party e transferência de liderança');
{
  // Convite de party cria party automaticamente para A
  const invB = await call('POST', '/api/invites', A.token, { to: B.id, kind: 'party' });
  ok(invB.status === 200 && !!invB.data.party && invB.data.party.is_leader === true, 'convidar pra party cria party automaticamente se não estava em uma');
  await call('POST', `/api/invites/${invB.data.invite_id}/respond`, B.token, { accept: true });

  advanceSec(1);
  const invC = await call('POST', '/api/invites', A.token, { to: C.id, kind: 'party' });
  await call('POST', `/api/invites/${invC.data.invite_id}/respond`, C.token, { accept: true });

  // Adiciona mais 4 amigos (total 7 na party) — sem limite de tamanho!
  for (let i = 1; i <= 4; i++) {
    const u = await createUser('Amigo' + i);
    await call('POST', '/api/friends/request', A.token, { nick: u.nick });
    await call('POST', '/api/friends/respond', u.token, { account_id: A.id, accept: true });
    advanceSec(1);
    const invU = await call('POST', '/api/invites', A.token, { to: u.id, kind: 'party' });
    const accU = await call('POST', `/api/invites/${invU.data.invite_id}/respond`, u.token, { accept: true });
    ok(accU.status === 200 && accU.data.accepted === true, `membro extra #${i} entrou na party (sem limite de tamanho)`);
  }

  const stA = await call('GET', '/api/friends/state', A.token);
  ok(stA.data.party && stA.data.party.members.length === 7, 'party aceita 7 membros sem limite fixo');

  // Sala da party: só líder pode alterar
  const badRoom = await call('POST', '/api/party/room', B.token, { room_code: 'PRTY', mode: 'br' });
  ok(badRoom.status === 403, 'membro comum não pode alterar sala da party');

  const setRoom = await call('POST', '/api/party/room', A.token, { room_code: 'PRTY', mode: 'br' });
  ok(setRoom.status === 200 && setRoom.data.party.room_code === 'PRTY' && setRoom.data.party.mode === 'br', 'líder atualiza sala da party para PRTY (br)');

  const stB = await call('GET', '/api/friends/state', B.token);
  ok(stB.data.party.room_code === 'PRTY' && stB.data.party.is_leader === false, 'membros enxergam sala da party no state');

  const clearRoom = await call('POST', '/api/party/room', A.token, { room_code: null, mode: null });
  ok(clearRoom.status === 200 && clearRoom.data.party.room_code === null, 'líder limpa sala da party ao sair da sala');

  // Líder sai -> liderança passa para o membro mais antigo (B)
  const leaveA = await call('POST', '/api/party/leave', A.token, {});
  ok(leaveA.status === 200 && leaveA.data.party === null, 'A saiu da party');

  const stB2 = await call('GET', '/api/friends/state', B.token);
  ok(stB2.data.party && stB2.data.party.leader_id === B.id && stB2.data.party.is_leader === true, 'liderança transferida para B (membro mais antigo)');

  // Party solo que esvazia é apagada
  const solo = await createUser('SoloParty');
  const pSolo = await call('POST', '/api/party', solo.token, {});
  const soloId = pSolo.data.party.id;
  await call('POST', '/api/party/leave', solo.token, {});
  const leftover = await env.DB.prepare('SELECT id FROM parties WHERE id = ?1').bind(soloId).first();
  ok(!leftover, 'party vazia é apagada do banco');
}

console.log('6) Checagem do HTML (botão Amigos entre Ranking e Conta)');
{
  const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
  const iRank = html.indexOf('data-v1-click="rankBtn"');
  const iFriends = html.indexOf('id="friendsNavBtn"');
  const iAcct = html.indexOf('data-v1-click="acctBtn"');
  ok(iRank > 0 && iFriends > iRank && iAcct > iFriends, 'botão Amigos está depois de Ranking e antes de Conta na nav.v1-nav');
  ok(html.includes('id="friendsDrawer"') && html.includes('friends.css'), 'index.html inclui #friendsDrawer e friends.css');
}

mock.timers.reset();
console.log(`\nResultado: ${passed} OK, ${failed} falhas`);
if (failed > 0) process.exit(1);
