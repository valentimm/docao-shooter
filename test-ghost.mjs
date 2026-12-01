// Fantasma do ranking: codec, validação e o #1 no D1.
// Uso: node test-ghost.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { PIT, scriptRun as pitScript, rankedRun as pitRanked } from './shared/pocilga.js';
import { scriptRun as granjaScript, rankedRun as granjaRanked } from './shared/granja.js';
import {
  GHOST_MAX_BYTES, GHOST_OPACITY, GHOST_TINT, MAP_BOUNDS,
  encodeGhost, decodeGhost, packSamples, scriptGhost, validateSamples, validateGhost,
  shouldUpload, shouldUploadTop, sampleAt, stampArcs, liveDelta, formatDelta, formatGhostTime, coursePath,
  bytesToBase64, base64ToBytes, projectPath, GHOST_TOP,
} from './shared/ghost.js';
import { pitGhost, pitGhostSeed, pitRank, pitSave } from './server/src/pocilga.js';
import { handleAccountRoute, sha256hex } from './server/src/auth.js';

const fails = [];
const ok = (c, m) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + m); if (!c) fails.push(m); };
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');

ok(GHOST_OPACITY >= 0.2 && GHOST_OPACITY <= 0.35, `opacidade do contorno ${GHOST_OPACITY}`);
ok(GHOST_TINT === '#b7c6d6', 'tom prateado azulado');
ok(PIT.rankMin === 10, 'o piso da Pocilga continua 10 s');

function memory() {
  const db = new DatabaseSync(':memory:');
  const migs = readdirSync(new URL('./server/migrations/', import.meta.url)).filter((f) => f.endsWith('.sql')).sort();
  for (const f of migs) db.exec(read('./server/migrations/' + f));
  const bound = (sql, args) => {
    if (!args.length) return [];
    if (/\?\d/.test(sql)) { const o = {}; args.forEach((v, i) => { o[i + 1] = v; }); return [o]; }
    return args;
  };
  const wrap = (sql, args = []) => ({ sql, args, bind(...a) { return wrap(sql, a); },
    async all() { return { results: db.prepare(sql).all(...bound(sql, args)) }; },
    async first() { return db.prepare(sql).get(...bound(sql, args)) || null; },
    async run() { const r = db.prepare(sql).run(...bound(sql, args)); return { meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } }; } });
  const env = { DB: { prepare: (sql) => wrap(sql) } };
  return { db, env, migs };
}

const mig = read('./server/migrations/0016_pocilga_ghost.sql');
ok(/CREATE TABLE IF NOT EXISTS pocilga_ghosts/.test(mig) && /PRIMARY KEY \(map, account_id\)/.test(mig) && /ghost TEXT NOT NULL/.test(mig), 'migração 0016 guarda uma gravação por jogador');
ok(!/\b(DROP|TRUNCATE|DELETE FROM)\b/i.test(mig.replace(/--.*$/gm, '')), '0016 não apaga tempo nem conta');

const { db, env, migs } = memory();
ok(migs.includes('0016_pocilga_ghost.sql'), '0016 entra na lista, depois da 0015');

function rnd(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
const r = rnd(7);
const box = MAP_BOUNDS.pocilga;
const fuzzy = [];
for (let i = 0; i < 80; i++) {
  fuzzy.push({
    t: i * 0.05,
    x: box.minX + 2 + r() * (box.maxX - box.minX - 4),
    y: r() * 4,
    z: box.minZ + 2 + r() * (box.maxZ - box.minZ - 4),
    yaw: (r() - 0.5) * 6,
    pitch: (r() - 0.5) * 1.2,
    shot: r() > 0.85 ? 1 : 0,
    reload: r() > 0.92 ? 1 : 0,
    weapon: r() > 0.5 ? 4 : 6,
  });
}
const packed = packSamples(fuzzy);
const back = await decodeGhost(await encodeGhost(fuzzy));
let maxPos = 0, maxAng = 0, flagMiss = 0;
for (let i = 0; i < fuzzy.length; i++) {
  maxPos = Math.max(maxPos, Math.abs(back[i].x - fuzzy[i].x), Math.abs(back[i].y - fuzzy[i].y), Math.abs(back[i].z - fuzzy[i].z));
  const dyaw = Math.atan2(Math.sin(back[i].yaw - fuzzy[i].yaw), Math.cos(back[i].yaw - fuzzy[i].yaw));
  const dpitch = Math.atan2(Math.sin(back[i].pitch - fuzzy[i].pitch), Math.cos(back[i].pitch - fuzzy[i].pitch));
  maxAng = Math.max(maxAng, Math.abs(dyaw), Math.abs(dpitch));
  if (back[i].shot !== fuzzy[i].shot || back[i].reload !== fuzzy[i].reload || back[i].weapon !== fuzzy[i].weapon) flagMiss++;
}
ok(back && back.length === fuzzy.length && maxPos <= 0.005 && maxAng <= 0.005 && flagMiss === 0, `ida e volta dentro da quantização (pos ${maxPos.toFixed(4)} m, ang ${maxAng.toFixed(4)} rad, flags ${flagMiss})`);

const legal = scriptGhost('pocilga', 18.6, { weapon: 4 });
const legalBytes = await encodeGhost(legal);
const legalRaw = packSamples(legal);
const legalOk = validateSamples(legal, { map: 'pocilga', seconds: legal[legal.length - 1].t });
ok(legalOk.ok && legalBytes && legalBytes.length <= 4096, `corrida de ${legal[legal.length - 1].t}s cabe (${legalBytes.length} B comprimidos, ${legalRaw.length} B crus, ${legal.length} amostras)`);
console.log('MEDIDA pocilga-18.6s bytes', legalBytes.length, 'cru', legalRaw.length, 'amostras', legal.length, 'dur', legal[legal.length - 1].t);

const long = scriptGhost('granja', 60, { weapon: 6 });
const longBytes = await encodeGhost(long);
const longRaw = packSamples(long);
const longOk = await validateGhost(longBytes, { map: 'granja', seconds: long[long.length - 1].t });
ok(longOk.ok && longBytes.length <= GHOST_MAX_BYTES, `corrida de 60s da Granja (${longBytes.length} B, cru ${longRaw.length})`);
console.log('MEDIDA granja-60s bytes', longBytes.length, 'cru', longRaw.length, 'amostras', long.length, 'dur', long[long.length - 1].t);

const mid = scriptGhost('pocilga', 45, { weapon: 4 });
const midBytes = await encodeGhost(mid);
console.log('MEDIDA pocilga-45s bytes', midBytes.length, 'cru', packSamples(mid).length);

const badTime = validateSamples(legal, { map: 'pocilga', seconds: legal[legal.length - 1].t + 5 });
ok(!badTime.ok && badTime.reason === 'duração', 'duração fora da margem recusa');
const jumped = legal.map((s, i) => i === 40 ? { ...s, x: s.x + 4 } : s);
ok(validateSamples(jumped, { map: 'pocilga', seconds: legal[legal.length - 1].t }).reason === 'teleporte', 'teleporte recusa');
const outside = legal.map((s, i) => i === 10 ? { ...s, x: 500 } : s);
ok(validateSamples(outside, { map: 'pocilga', seconds: legal[legal.length - 1].t }).reason === 'mapa', 'fora do mapa recusa');
const huge = await validateGhost(new Uint8Array(GHOST_MAX_BYTES + 50), { map: 'pocilga', seconds: 18 });
ok(!huge.ok && huge.reason === 'tamanho', 'gravação gigante recusa');
const granjaLegal = scriptGhost('granja', 42, { weapon: 6 });
ok((await validateGhost(await encodeGhost(granjaLegal), { map: 'granja', seconds: granjaLegal[granjaLegal.length - 1].t })).ok, 'Granja aceita corrida na velocidade do jogo');
ok(!(await validateGhost(await encodeGhost(legal), { map: 'granja', seconds: legal[legal.length - 1].t })).ok, 'gravação da Pocilga não passa no mapa da Granja');

const at = sampleAt(legal, 5);
const exact = legal.find((s) => Math.abs(s.t - 5) < 1e-6);
ok(at && exact && Math.hypot(at.x - exact.x, at.z - exact.z) < 0.02, 'interpolação em cima da amostra de 5 s');
const midS = sampleAt(legal, 5.025);
ok(midS && Math.hypot(midS.x - exact.x, midS.z - exact.z) < 1.2, 'interpolação entre amostras anda pouco');

const path = coursePath('pocilga');
const stamped = stampArcs(legal, path);
const behind = liveDelta(stamped, projectPath(path, stamped[100].x, stamped[100].z, stamped[100].arc), stamped[140].t);
ok(behind > 0.5, `atrás do fantasma dá delta positivo (${behind && behind.toFixed(2)})`);
const ahead = liveDelta(stamped, projectPath(path, stamped[140].x, stamped[140].z, stamped[140].arc), stamped[100].t);
ok(ahead < -0.5, `na frente dá delta negativo (${ahead && ahead.toFixed(2)})`);
ok(formatDelta(0.41) === '+0.4' && formatDelta(-0.16) === '-0.2' && formatGhostTime(18.6) === '18.600', 'texto do HUD');
ok(shouldUpload(18.6, null) && shouldUpload(18.6, 20) && !shouldUpload(21, 18.6), 'sobe gravação só se empata ou bate o #1 conhecido');
const dezTempos = [20, 22, 24, 26, 28, 30, 32, 34, 36, 40].map((best) => ({ best }));
ok(GHOST_TOP === 10 && shouldUploadTop(38, dezTempos, null) && !shouldUploadTop(42, dezTempos, null) && !shouldUploadTop(30, dezTempos, 18), 'gravação entra no top 10 e só se supera o próprio melhor');

const b64 = bytesToBase64(legalBytes);
ok(b64.length > legalBytes.length && base64ToBytes(b64).length === legalBytes.length, `base64 ${b64.length} B para ${legalBytes.length} B`);
console.log('MEDIDA d1 base64', b64.length, 'binario', legalBytes.length);

db.prepare('INSERT INTO accounts (nick, nick_key, pass_hash, created_at) VALUES (?, ?, ?, ?)').run('Joao', 'joao', 'x', 1);
db.prepare('INSERT INTO accounts (nick, nick_key, pass_hash, created_at) VALUES (?, ?, ?, ?)').run('Paulo', 'paulo', 'x', 1);
const idOf = (nick) => db.prepare('SELECT id FROM accounts WHERE nick = ?').get(nick).id;
const ghostOf = (nick, map) => db.prepare('SELECT g.account_id, g.best_ms, length(g.ghost) AS n, g.bytes FROM pocilga_ghosts g JOIN accounts a ON a.id = g.account_id WHERE a.nick = ? AND g.map = ?').get(nick, map);

const run40 = pitScript({ finish: 40 });
const raw40 = pitRanked(run40).raw;
const ghost40 = bytesToBase64(await encodeGhost(scriptGhost('pocilga', raw40, { weapon: 4 })));
const first = await pitSave(env, idOf('Joao'), run40, 'pocilga', ghost40);
ok(first.status === 200 && first.body.saved && first.body.ghost && first.body.ghost.ok, `recorde novo guarda a gravação (${first.body.ghost && first.body.ghost.bytes} B)`);
ok(ghostOf('Joao', 'pocilga') && ghostOf('Joao', 'pocilga').bytes === first.body.ghost.bytes, 'a linha do D1 fica com o #1');
console.log('MEDIDA d1 escrita base64', ghost40.length, 'binario', first.body.ghost.bytes);

const pauloRaw = pitRanked(pitScript({ finish: 55 })).raw;
const pauloFirst = bytesToBase64(await encodeGhost(scriptGhost('pocilga', pauloRaw, { weapon: 4 })));
const pauloIn = await pitSave(env, idOf('Paulo'), pitScript({ finish: 55 }), 'pocilga', pauloFirst);
ok(pauloIn.status === 200 && pauloIn.body.ghost && pauloIn.body.ghost.ok && ghostOf('Paulo', 'pocilga') && ghostOf('Joao', 'pocilga').n === ghost40.length, 'o segundo do top também guarda a própria gravação');
const worse = await pitSave(env, idOf('Paulo'), pitScript({ finish: 70 }), 'pocilga', pauloFirst);
ok(worse.status === 200 && worse.body.ghost && worse.body.ghost.reason === 'recorde' && ghostOf('Paulo', 'pocilga').best_ms === 55000, 'corrida pior não substitui o próprio fantasma');

const board = await pitRank(env, idOf('Joao'), 10, 'pocilga');
ok(!('ghost' in board) && board.rows[0].ghostId && !JSON.stringify(board).includes(ghost40.slice(0, 32)), 'o ranking traz o id e não os bytes');
console.log('MEDIDA d1 leitura ranking json', JSON.stringify(board).length);

const served = await pitGhost(env, 'pocilga', board.rows.find((r) => r.nick === 'Joao').ghostId);
ok(served.nick === 'Joao' && served.ghost === ghost40 && served.bytes === first.body.ghost.bytes, 'o fantasma só sai quando o id é pedido');
console.log('MEDIDA d1 leitura fantasma base64', served.ghost.length, 'json', JSON.stringify(served).length);

const fast = await pitSave(env, idOf('Paulo'), pitScript({ finish: 1 }), 'pocilga', ghost40);
ok(fast.status === 422 && ghostOf('Joao', 'pocilga').n === ghost40.length, 'tempo abaixo do piso não mexe no fantasma');

const jumpedB64 = bytesToBase64(await encodeGhost(jumped));
const cheat = await pitSave(env, idOf('Paulo'), pitScript({ finish: 30 }), 'pocilga', jumpedB64);
ok(cheat.status === 200 && cheat.body.saved && cheat.body.ghost && !cheat.body.ghost.ok && db.prepare('SELECT best_ms FROM pocilga_times t JOIN accounts a ON a.id = t.account_id WHERE a.nick = ? AND t.map = ?').get('Paulo', 'pocilga').best_ms === 30000 && !ghostOf('Paulo', 'pocilga') && ghostOf('Joao', 'pocilga'), `gravação inválida não derruba o tempo nem o fantasma dos outros (${cheat.body.ghost && cheat.body.ghost.reason})`);

const events28 = pitScript({ finish: 22 });
const raw28 = pitRanked(events28).raw;
const good30 = bytesToBase64(await encodeGhost(scriptGhost('pocilga', raw28, { weapon: 4 })));
const again = await pitSave(env, idOf('Joao'), events28, 'pocilga', good30);
ok(again.status === 200 && again.body.ghost && again.body.ghost.ok && ghostOf('Joao', 'pocilga').account_id === idOf('Joao'), 'quem melhora o próprio tempo troca só a própria gravação');

const gRaw = granjaRanked(granjaScript({ finish: 48 })).raw;
const gB64 = bytesToBase64(await encodeGhost(scriptGhost('granja', gRaw, { weapon: 6 })));
const farm = await pitSave(env, idOf('Paulo'), granjaScript({ finish: 48 }), 'granja', gB64);
const farmBoard = await pitRank(env, idOf('Paulo'), 5, 'granja');
ok(farm.status === 200 && farm.body.ghost && farm.body.ghost.ok && farmBoard.rows[0].ghostId && (await pitGhost(env, 'granja', farmBoard.rows[0].ghostId)).nick === 'Paulo' && ghostOf('Joao', 'pocilga'), 'cada mapa tem os próprios fantasmas');

const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
const token = 'ghosttoken00000000000000000001';
const exp = Math.floor(Date.now() / 1000) + 3600;
db.prepare('INSERT INTO sessions (token_hash, account_id, created_at, expires_at) VALUES (?, ?, ?, ?)').run(await sha256hex(token), idOf('Paulo'), exp - 10, exp);
const posted = await handleAccountRoute(new Request('http://local/api/pocilga/run', {
  method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
  body: JSON.stringify({ events: granjaScript({ finish: 44 }), map: 'granja', ghost: bytesToBase64(await encodeGhost(scriptGhost('granja', granjaRanked(granjaScript({ finish: 44 })).raw, { weapon: 6 }))) }),
}), env, new URL('http://local/api/pocilga/run'), json);
const postedBody = await posted.json();
ok(posted.status === 200 && postedBody.ghost && postedBody.ghost.ok, 'o POST do recorde novo troca a gravação');
const listed = await handleAccountRoute(new Request('http://local/api/pocilga/rank?map=granja'), env, new URL('http://local/api/pocilga/rank?map=granja'), json);
const listedBody = await listed.json();
ok(listed.status === 200 && listedBody.rows[0].ghostId && !JSON.stringify(listedBody).includes(gB64.slice(0, 24)), 'GET do ranking devolve o id e não os bytes');
const got = await handleAccountRoute(new Request(`http://local/api/pocilga/ghost?map=granja&id=${encodeURIComponent(listedBody.rows[0].ghostId)}`), env, new URL(`http://local/api/pocilga/ghost?map=granja&id=${listedBody.rows[0].ghostId}`), json);
const gotBody = await got.json();
ok(got.status === 200 && gotBody.nick === 'Paulo' && typeof gotBody.ghost === 'string' && gotBody.ghost.length > 100, 'GET do fantasma entrega uma gravação por id');
const missing = await handleAccountRoute(new Request('http://local/api/pocilga/ghost?map=pocilga'), env, new URL('http://local/api/pocilga/ghost?map=pocilga'), json);
ok(missing.status === 400, 'sem id o fantasma não é servido');
const blocked = await pitGhostSeed(env);
ok(blocked.status === 404, 'sem ALLOW_TEST a semeadura não existe');
env.ALLOW_TEST = '1';
const seeded = await pitGhostSeed(env);
ok(seeded.status === 200 && seeded.body.rows.length === 10, 'ALLOW_TEST semeia dez jogadores de teste');
const anaMs = ghostOf('AnaQuadro', 'pocilga').best_ms;
const anaPior = await pitSave(env, idOf('AnaQuadro'), pitScript({ finish: 40 }), 'pocilga', ghost40);
const anaCount = db.prepare('SELECT COUNT(*) AS c FROM pocilga_ghosts g JOIN accounts a ON a.id = g.account_id WHERE a.nick = ? AND g.map = ?').get('AnaQuadro', 'pocilga').c;
ok(anaPior.status === 200 && anaPior.body.ghost && anaPior.body.ghost.reason === 'recorde' && ghostOf('AnaQuadro', 'pocilga').best_ms === anaMs && anaCount === 1, 'o mesmo jogador fica com um só fantasma, o melhor');
const dez = await pitRank(env, null, 10, 'pocilga');
ok(dez.rows.length === 10 && new Set(dez.rows.map((r) => r.nick)).size === 10 && dez.rows.every((r) => r.ghostId) && !JSON.stringify(dez).includes(ghost40.slice(0, 24)), 'o ranking lista dez jogadores com id e sem os bytes');

console.log(fails.length ? `FALHAS ${fails.length}` : 'ghost ok');
if (fails.length) process.exit(1);
