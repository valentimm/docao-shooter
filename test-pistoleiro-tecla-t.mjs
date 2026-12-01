// Tecla T no Pistoleiro: recomeça a corrida pelo mesmo caminho do R e do botão Reiniciar.
// Uso: node test-pistoleiro-tecla-t.mjs
import { createServer } from 'node:http';
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { extname, join, normalize } from 'node:path';
import { webkit } from 'playwright';
import { PIT, FINISH_LINE } from './shared/pocilga.js';
import { GRANJA } from './shared/granja.js';
import { handleAccountRoute } from './server/src/auth.js';

const ROOT = new URL('.', import.meta.url).pathname;
const API_PORT = 8804;
const SITE_PORT = 8164;
const SHOTS = process.env.SHOTS || '/opt/cursor/artifacts';
mkdirSync(SHOTS, { recursive: true });
const SITE = `http://127.0.0.1:${SITE_PORT}/index.html?server=${encodeURIComponent(`ws://127.0.0.1:${API_PORT}`)}&devSkins=0`;
const fails = [];
const ok = (c, m) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + m); if (!c) fails.push(m); };
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');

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
  const env = { DB: { prepare: (sql) => wrap(sql), async batch(list) {
    db.exec('BEGIN');
    try {
      const out = [];
      for (const s of list) {
        const st = db.prepare(s.sql);
        const args = bound(s.sql, s.args || []);
        if (/^\s*SELECT/i.test(s.sql)) out.push({ results: st.all(...args) });
        else { const r = st.run(...args); out.push({ meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } }); }
      }
      db.exec('COMMIT');
      return out;
    } catch (e) { try { db.exec('ROLLBACK'); } catch { /* já fechada */ } throw e; }
  } } };
  return { db, env };
}

const { env } = memory();
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Allow-Methods': 'GET,POST,PUT,OPTIONS' };
const json = (o, status = 200, extra = {}) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json', ...cors, ...extra } });
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.ogg': 'audio/ogg' };
const api = createServer(async (req, res) => {
  if (req.method === 'OPTIONS') { res.writeHead(204, cors); res.end(); return; }
  const url = new URL(req.url, `http://127.0.0.1:${API_PORT}`);
  if (url.pathname === '/health') { res.writeHead(200, { ...cors, 'Content-Type': 'application/json' }); res.end(JSON.stringify({ ok: true })); return; }
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const body = Buffer.concat(chunks);
  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v);
  const request = new Request(url, { method: req.method, headers, body: req.method === 'GET' || req.method === 'HEAD' ? undefined : body });
  let response;
  try { response = await handleAccountRoute(request, env, url, json); }
  catch (e) { response = json({ error: e.message }, 500); }
  if (!response) response = json({ error: 'não achei' }, 404);
  const buf = Buffer.from(await response.arrayBuffer());
  res.writeHead(response.status, { ...cors, 'Content-Type': response.headers.get('Content-Type') || 'application/json' });
  res.end(buf);
});
const site = createServer((req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${SITE_PORT}`);
  let path = normalize(join(ROOT, decodeURIComponent(url.pathname)));
  if (path.endsWith('/')) path += 'index.html';
  if (!path.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
  try {
    const data = readFileSync(path);
    res.writeHead(200, { 'Content-Type': types[extname(path)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(data);
  } catch { res.writeHead(404); res.end('nao achei'); }
});
await new Promise((r) => api.listen(API_PORT, '127.0.0.1', r));
await new Promise((r) => site.listen(SITE_PORT, '127.0.0.1', r));

const NICK = 'TeclaT';
const PASS = 'tecla-teste';
const reg = await (await fetch(`http://127.0.0.1:${API_PORT}/api/auth/register`, {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nick: NICK, password: PASS }),
})).json();
ok(!!reg.token, `conta de teste criada (${reg.error || 'ok'})`);

const errors = [];
const browser = await webkit.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on('pageerror', (e) => errors.push(String(e.message || e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
await page.addInitScript((token) => {
  localStorage.setItem('docao.auth', token);
  localStorage.setItem('docao.name', 'TeclaT');
  localStorage.setItem('docao.mode', 'pocilga');
  localStorage.setItem('docao.pitMap', 'pocilga');
  localStorage.setItem('docao.pocilga.best', JSON.stringify({ final: 9999, raw: 9999, penalty: 0, civs: 0, stars: 1, at: 1 }));
  localStorage.setItem('docao.granja.best', JSON.stringify({ final: 9999, raw: 9999, penalty: 0, civs: 0, stars: 1, at: 1 }));
}, reg.token || '');
await page.goto(SITE, { waitUntil: 'load', timeout: 60000 });
await page.waitForSelector('#modeSel', { timeout: 20000 });
await page.waitForFunction(() => window.__docao, null, { timeout: 40000 });
await page.waitForFunction((nick) => {
  const name = document.getElementById('nameInput');
  return !!(name && name.value === nick && name.readOnly);
}, NICK, { timeout: 20000 });
const logged = await page.evaluate((nick) => {
  const name = document.getElementById('nameInput');
  return !!(name && name.value === nick && name.readOnly);
}, NICK);
ok(logged, 'a conta entrou antes da corrida');
await page.evaluate(() => {
  window.__pitPosts = 0;
  const orig = window.fetch;
  window.fetch = function (url, opts) {
    const u = String(url);
    const method = (opts && opts.method) || 'GET';
    if (u.includes('/api/pocilga/run') && String(method).toUpperCase() === 'POST') window.__pitPosts++;
    return orig.apply(this, arguments);
  };
});
await page.selectOption('#modeSel', 'pocilga');
await page.waitForTimeout(300);
const menu = await page.locator('#pitBlurb').innerText();
ok(/T recomeça a qualquer momento/.test(menu) && /<b>T<\/b>|T/.test(menu), 'o menu da Pocilga cita a tecla T');
await page.screenshot({ path: `${SHOTS}/tecla-t-depois-menu.png` });
await page.click('#playBtn');
await page.waitForFunction(() => window.__docao && window.__docao.state === 'playing' && window.__docao.pit && window.__docao.pit.on, null, { timeout: 20000 });
await page.waitForTimeout(400);
const audio0 = await page.evaluate(() => window.__audio ? window.__audio.count : 0);
const hint0 = await page.evaluate(() => {
  const el = document.getElementById('pitCodHint');
  const cod = document.getElementById('pitCod');
  return { text: el ? el.textContent : '', shown: !!(cod && !cod.classList.contains('hidden') && el) };
});
ok(hint0.shown && hint0.text === 'T recomeça', `o placar do Pistoleiro mostra a dica (${hint0.text})`);
await page.screenshot({ path: `${SHOTS}/tecla-t-depois-hud.png` });

const go = (x, y, z, yaw = Math.PI) => page.evaluate(({ x, y, z, yaw }) => {
  const p = window.__docao.player;
  p.pos.set(x, y, z); p.vel.set(0, 0, 0); p.yaw = yaw; p.pitch = -0.08;
}, { x, y, z, yaw });
const view = () => page.evaluate(() => {
  const p = window.__docao.player;
  const pit = window.__docao.pit;
  let best = null;
  try { best = JSON.parse(localStorage.getItem('docao.pocilga.best') || 'null'); } catch (e) { best = null; }
  return {
    state: window.__docao.state,
    mode: window.__docao.mode,
    x: p.pos.x, y: p.pos.y, z: p.pos.z,
    alive: p.alive, hp: p.hp, w: p.weapon,
    mag: p.mag[p.weapon], reserve: p.reserve[p.weapon],
    started: pit.started, done: pit.done, clock: pit.clock, card: pit.card,
    posts: window.__pitPosts || 0,
    best: best && best.final,
    locks: window.__lockCalls || 0,
    audio: window.__audio ? window.__audio.count : 0,
    pause: document.getElementById('pause').classList.contains('hidden'),
    chat: document.getElementById('chat').classList.contains('open'),
    hint: document.getElementById('pitCodHint') ? document.getElementById('pitCodHint').textContent : '',
    up: pit.targets.filter((t) => !t.zombie).every((t) => t.phase === 'up'),
    fallen: pit.targets.filter((t) => t.phase === 'fall' || t.phase === 'dead').map((t) => t.id),
  };
});
const pressT = () => page.keyboard.press('KeyT');
const nearSpawn = (s) => Math.hypot(s.x - PIT.spawn[0], s.z - PIT.spawn[1]) < 0.6;

let s = await view();
ok(!s.started && s.posts === 0 && s.best === 9999 && nearSpawn(s), `largada sem recorde (${JSON.stringify({ started: s.started, posts: s.posts, best: s.best })})`);

await go(14.6, 0, -15);
await page.evaluate(() => { const p = window.__docao.player; p.mag[4] = 3; p.reserve[4] = 9; });
await page.waitForTimeout(200);
const beforeShot = await view();
ok(!beforeShot.started && beforeShot.mag === 3 && Math.abs(beforeShot.z - PIT.spawn[1]) > 1, 'antes da primeira bola dá pra sair da largada sem ligar o relógio');
await pressT();
await page.waitForTimeout(350);
s = await view();
ok(!s.started && nearSpawn(s) && s.mag === 12 && s.reserve === 60 && s.posts === 0 && s.best === 9999 && s.up, `T antes do primeiro tiro volta pra largada sem gravar (${JSON.stringify({ z: +s.z.toFixed(2), mag: s.mag, posts: s.posts, best: s.best })})`);

const gate = PIT.gates.find((g) => g.id === 'start');
await go(gate.x, gate.y, gate.z);
await page.waitForFunction(() => window.__docao.pit.started, null, { timeout: 4000 });
await page.waitForTimeout(280);
const shot = await page.evaluate(() => {
  const g = window.__docao;
  const t = g.pit.targets.find((x) => x.id === 'e1');
  const p = g.player;
  p.pos.set(t.x, t.y || 0, t.z - 2.2); p.vel.set(0, 0, 0); p.yaw = Math.PI; p.pitch = 0;
  const eyeY = (t.y || 0) + 1.6;
  const dir = new g.V3(t.x - p.pos.x, (t.y || 0) + 0.95 - eyeY, t.z - p.pos.z).normalize();
  g.fire(p, new g.V3(p.pos.x, eyeY, p.pos.z), dir, p.weapon, 0, new g.V3(p.pos.x, eyeY, p.pos.z));
  p.mag[4] = 2;
  return g.pit.targets.find((x) => x.id === 'e1').phase;
});
await page.waitForTimeout(200);
s = await view();
ok(s.started && s.clock > 0 && shot === 'fall' && s.mag === 2 && s.posts === 0, `no meio da corrida o relógio anda e um Barriguinha cai (${shot}, ${s.clock.toFixed(2)} s)`);
await pressT();
await page.waitForTimeout(400);
s = await view();
ok(!s.started && !s.done && nearSpawn(s) && s.mag === 12 && s.up && !s.fallen.length && s.posts === 0 && s.best === 9999 && s.clock === 0, `T no meio zera relógio, munição e alvos sem recorde (${JSON.stringify({ started: s.started, mag: s.mag, fallen: s.fallen, posts: s.posts, best: s.best, clock: s.clock })})`);
await page.screenshot({ path: `${SHOTS}/tecla-t-depois-reinicio.png` });

await go(gate.x, gate.y, gate.z);
await page.waitForFunction(() => window.__docao.pit.started, null, { timeout: 4000 });
await page.evaluate(() => { const p = window.__docao.player; p.alive = false; p.hp = 0; });
await page.waitForTimeout(200);
await pressT();
await page.waitForTimeout(400);
s = await view();
ok(s.alive && s.hp === 100 && !s.started && nearSpawn(s) && s.state === 'playing', `T depois de morrer recomeça vivo na largada (${JSON.stringify({ alive: s.alive, hp: s.hp, started: s.started, state: s.state })})`);

await go(gate.x, gate.y, gate.z);
await page.waitForFunction(() => window.__docao.pit.started, null, { timeout: 4000 });
await page.evaluate(() => {
  const input = document.createElement('input');
  input.id = 'tProbe';
  document.body.appendChild(input);
  input.focus();
});
await page.keyboard.press('KeyT');
await page.waitForTimeout(200);
s = await view();
const typed = await page.evaluate(() => document.getElementById('tProbe').value);
ok(s.started && typed.toLowerCase() === 't', `T com foco num campo digita e não recomeça (${typed}, started ${s.started})`);
await page.evaluate(() => {
  const box = document.createElement('div');
  box.id = 'tEdit';
  box.contentEditable = 'true';
  box.tabIndex = 0;
  document.body.appendChild(box);
  box.focus();
});
await page.keyboard.press('KeyT');
await page.waitForTimeout(150);
s = await view();
ok(s.started && !s.chat, 'T num campo editável não recomeça nem abre o chat');
await page.evaluate(() => { document.getElementById('nameInput').focus(); });
await page.keyboard.press('KeyT');
await page.waitForTimeout(150);
s = await view();
ok(s.started, 'T no campo de nome não recomeça');
await page.evaluate(() => { document.getElementById('tProbe').remove(); document.getElementById('tEdit').remove(); document.activeElement && document.activeElement.blur(); });

const mods = await page.evaluate(() => {
  const before = { locks: window.__lockCalls || 0, started: window.__docao.pit.started };
  const send = (extra) => document.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyT', key: 't', bubbles: true, cancelable: true, ...extra }));
  send({ ctrlKey: true });
  send({ metaKey: true });
  send({ altKey: true });
  send({ repeat: true });
  return { before, after: { locks: window.__lockCalls || 0, started: window.__docao.pit.started } };
});
ok(mods.after.started && mods.after.locks === mods.before.locks, `Ctrl, Cmd, Alt e repeat não recomeçam (${JSON.stringify(mods)})`);
await page.keyboard.down('Control');
await page.keyboard.press('KeyT').catch(() => {});
await page.keyboard.up('Control');
await page.waitForTimeout(200);
s = await view();
ok(s.started && s.mode === 'pocilga' && !s.chat, `Ctrl+T do teclado não recomeça a Pocilga (started ${s.started}, chat ${s.chat})`);

const once = await page.evaluate(() => {
  const before = window.__lockCalls || 0;
  const send = (repeat) => document.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyT', key: 't', repeat, bubbles: true, cancelable: true }));
  send(false);
  send(true);
  send(true);
  send(true);
  return { delta: (window.__lockCalls || 0) - before, started: window.__docao.pit.started };
});
ok(once.delta === 1 && !once.started, `segurar T recomeça uma vez só (locks +${once.delta}, started ${once.started})`);
await page.waitForTimeout(250);

const baixo = PIT.gates.find((g) => g.id === 'baixo');
await go(gate.x, gate.y, gate.z);
await page.waitForFunction(() => window.__docao.pit.started, null, { timeout: 4000 });
await go(baixo.x, baixo.y, (baixo.z0 + baixo.z1) / 2);
await page.waitForFunction(() => window.__docao.pit.pops.includes('pulo'), null, { timeout: 4000 });
await page.waitForTimeout(250);
const missed = await page.evaluate(() => {
  const g = window.__docao;
  const shoot = (t) => {
    const p = g.player;
    const extra = t.zombie ? 4.2 : (t.face === 'x' || t.face === '-x') ? 2.4 : 2.25;
    let spot = { x: t.x, y: t.y || 0, z: t.z - extra, yaw: Math.PI };
    if (t.face === 1) spot = { x: t.x, y: t.y || 0, z: t.z + extra, yaw: 0 };
    else if (t.face === 'x') spot = { x: t.x + extra, y: t.y || 0, z: t.z, yaw: Math.PI / 2 };
    else if (t.face === '-x') spot = { x: t.x - extra, y: t.y || 0, z: t.z, yaw: -Math.PI / 2 };
    p.pos.set(spot.x, spot.y, spot.z); p.vel.set(0, 0, 0); p.yaw = spot.yaw; p.pitch = 0;
    const eyeY = spot.y + 1.6;
    const aimY = (t.y || 0) + (t.zombie ? 0.9 : 0.95);
    const dir = new g.V3(t.x - spot.x, aimY - eyeY, t.z - spot.z).normalize();
    const origin = new g.V3(spot.x, eyeY, spot.z);
    g.fire(p, origin, dir, p.weapon, 0, origin.clone());
    return g.pit.targets.find((x) => x.id === t.id).phase;
  };
  const enemies = g.pit.targets.filter((t) => t.kind === 'enemy');
  const out = {};
  for (const t of enemies) out[t.id] = shoot(t);
  for (const t of enemies) if (out[t.id] !== 'fall' && out[t.id] !== 'dead') out[t.id] = shoot(g.pit.targets.find((x) => x.id === t.id));
  return Object.entries(out).filter(([, phase]) => phase !== 'fall' && phase !== 'dead').map(([id, phase]) => id + ':' + phase);
});
ok(!missed.length, `os Barriguinhas caem pra fechar a corrida${missed.length ? ' (' + missed.join(',') + ')' : ''}`);
const postsBeforeFinish = (await view()).posts;
await go((FINISH_LINE.x0 + FINISH_LINE.x1) / 2, 0, FINISH_LINE.z, Math.PI);
await page.waitForFunction(() => window.__docao.pit.done && window.__docao.pit.card, null, { timeout: 8000 });
await page.waitForTimeout(500);
s = await view();
ok(s.done && s.card && s.best < 9999 && s.posts > postsBeforeFinish, `corrida terminada grava o tempo (${JSON.stringify({ best: s.best, posts: s.posts, was: postsBeforeFinish })})`);
const card = await page.locator('#pitCard').innerText();
ok(/R ou T/.test(card) && /DE NOVO/.test(card), 'o cartaz da chegada cita R e T');
await page.screenshot({ path: `${SHOTS}/tecla-t-depois-cartaz.png` });
const postsAtFinish = s.posts;
await pressT();
await page.waitForTimeout(500);
s = await view();
ok(!s.started && !s.card && nearSpawn(s) && s.posts === postsAtFinish && s.w === 4, `T depois de terminar recomeça e não manda outro recorde (${JSON.stringify({ started: s.started, posts: s.posts, w: s.w })})`);

await page.keyboard.press('Escape');
await page.waitForTimeout(200);
const paused = await view();
ok(paused.state === 'paused' && !paused.pause, 'Esc abre a pausa no Pistoleiro');
await go(14.2, 0, -12);
await pressT();
await page.waitForTimeout(400);
s = await view();
ok(s.state === 'playing' && s.pause && !s.started && nearSpawn(s), `T na pausa usa o Reiniciar (${JSON.stringify({ state: s.state, pause: s.pause, z: +s.z.toFixed(2) })})`);

const audio1 = s.audio;
ok(audio1 === audio0 && audio1 <= 1, `continua um só AudioContext (${audio0} → ${audio1})`);

await page.keyboard.press('Escape');
await page.waitForTimeout(250);
await page.click('#quitBtn');
await page.waitForFunction(() => window.__docao.state === 'menu', null, { timeout: 8000 });
await page.click('#pitMaps button[data-pit-map=granja]');
await page.waitForTimeout(300);
const granjaMenu = await page.locator('#pitBlurb').innerText();
ok(/Carabina/.test(granjaMenu) && /T recomeça/.test(granjaMenu), 'o menu da Granja também cita T');
await page.click('#playBtn');
await page.waitForFunction(() => window.__docao && window.__docao.state === 'playing' && window.__docao.mapId === 'granja' && window.__docao.pit.on, null, { timeout: 20000 });
await go(-90, 0.05, 0, -Math.PI / 2);
await page.waitForTimeout(200);
await pressT();
await page.waitForTimeout(400);
const farm = await page.evaluate((spawn) => {
  const p = window.__docao.player;
  const pit = window.__docao.pit;
  return {
    x: p.pos.x, z: p.pos.z, w: p.weapon, started: pit.started,
    up: pit.targets.filter((t) => t.kind === 'enemy').every((t) => t.phase === 'up'),
    dist: Math.hypot(p.pos.x - spawn[0], p.pos.z - spawn[1]),
  };
}, GRANJA.spawn);
ok(!farm.started && farm.w === 6 && farm.dist < 0.6 && !farm.up, `T na Granja volta pra largada de Carabina (${JSON.stringify(farm)})`);

await page.keyboard.press('Escape');
await page.waitForTimeout(250);
await page.click('#quitBtn');
await page.waitForFunction(() => window.__docao.state === 'menu', null, { timeout: 8000 });
await page.selectOption('#modeSel', 'dm');
await page.waitForTimeout(200);
await page.click('#playBtn');
await page.waitForFunction(() => window.__docao && window.__docao.state === 'playing' && window.__docao.mode === 'dm', null, { timeout: 20000 });
await page.waitForTimeout(300);
const dmBefore = await page.evaluate(() => ({ x: window.__docao.player.pos.x, z: window.__docao.player.pos.z, pit: document.body.classList.contains('pit-on') }));
await pressT();
await page.waitForTimeout(300);
const dmAfter = await page.evaluate(() => ({
  x: window.__docao.player.pos.x, z: window.__docao.player.pos.z,
  mode: window.__docao.mode, state: window.__docao.state,
  chat: document.getElementById('chat').classList.contains('open'),
  pit: document.body.classList.contains('pit-on'),
  hint: !!(document.getElementById('pitCod') && !document.getElementById('pitCod').classList.contains('hidden')),
}));
ok(dmAfter.mode === 'dm' && dmAfter.state === 'playing' && dmAfter.chat && !dmAfter.pit && !dmAfter.hint && Math.hypot(dmAfter.x - dmBefore.x, dmAfter.z - dmBefore.z) < 0.2, `no mata-mata T abre o chat e não recomeça nada (${JSON.stringify(dmAfter)})`);

const noisy = errors.filter((e) => !/WebGL|gpu|GPU|context lost|favicon|422|audio device/i.test(e));
ok(!noisy.length, 'sem erro de página' + (noisy.length ? ': ' + noisy.slice(0, 4).join(' | ') : ''));
console.log(fails.length ? `FALHOU ${fails.length}` : 'TUDO OK');
await browser.close();
await new Promise((r) => api.close(r));
await new Promise((r) => site.close(r));
process.exit(fails.length ? 1 : 0);
