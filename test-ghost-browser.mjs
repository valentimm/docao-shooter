// Fantasma no WebKit: grava uma corrida, e na seguinte o Docão está no lugar.
// Uso: node test-ghost-browser.mjs
import { createServer } from 'node:http';
import { readFileSync, readdirSync, mkdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { extname, join, normalize } from 'node:path';
import { webkit } from 'playwright';
import { PIT, scriptRun as pitScript, rankedRun as pitRanked } from './shared/pocilga.js';
import { scriptRun as granjaScript, rankedRun as granjaRanked, GRANJA } from './shared/granja.js';
import { encodeGhost, scriptGhost, bytesToBase64, sampleAt } from './shared/ghost.js';
import { pitSave } from './server/src/pocilga.js';

const ROOT = new URL('.', import.meta.url).pathname;
const API_PORT = 8791;
const SITE_PORT = 8158;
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
  return { db, env: { DB: { prepare: (sql) => wrap(sql) } } };
}
const { db, env } = memory();
db.prepare('INSERT INTO accounts (nick, nick_key, pass_hash, created_at) VALUES (?, ?, ?, ?)').run('Joao', 'joao', 'x', 1);
db.prepare('INSERT INTO accounts (nick, nick_key, pass_hash, created_at) VALUES (?, ?, ?, ?)').run('Paulo', 'paulo', 'x', 1);
const idOf = (nick) => db.prepare('SELECT id FROM accounts WHERE nick = ?').get(nick).id;

const pitEvents = pitScript({ finish: 18.6 });
const pitRaw = pitRanked(pitEvents).raw;
const pitSamples = scriptGhost('pocilga', pitRaw, { weapon: 4 });
const pitGhost = bytesToBase64(await encodeGhost(pitSamples));
const pitSaved = await pitSave(env, idOf('Joao'), pitEvents, 'pocilga', pitGhost);
ok(pitSaved.status === 200 && pitSaved.body.ghost && pitSaved.body.ghost.ok, `semeou o fantasma da Pocilga (${pitSaved.body.ghost && pitSaved.body.ghost.bytes} B)`);

const farmEvents = granjaScript({ finish: 48 });
const farmRaw = granjaRanked(farmEvents).raw;
const farmSamples = scriptGhost('granja', farmRaw, { weapon: 6 });
const farmGhost = bytesToBase64(await encodeGhost(farmSamples));
const farmSaved = await pitSave(env, idOf('Paulo'), farmEvents, 'granja', farmGhost);
ok(farmSaved.status === 200 && farmSaved.body.ghost && farmSaved.body.ghost.ok, `semeou o fantasma da Granja (${farmSaved.body.ghost && farmSaved.body.ghost.bytes} B)`);

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS' };
const { handleAccountRoute } = await import('./server/src/auth.js');
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json', ...cors } });
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const api = createServer(async (req, res) => {
  if (req.method === 'OPTIONS') { res.writeHead(204, cors); res.end(); return; }
  const url = new URL(req.url, `http://127.0.0.1:${API_PORT}`);
  if (url.pathname === '/health') { res.writeHead(200, cors); res.end('{"ok":true}'); return; }
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const body = Buffer.concat(chunks);
  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v);
  const request = new Request(url, { method: req.method, headers, body: req.method === 'GET' || req.method === 'HEAD' ? undefined : body });
  let response;
  try { response = await handleAccountRoute(request, env, url, json); }
  catch (e) { response = json({ error: String(e && e.message || e) }, 500); }
  if (!response) response = json({ error: 'não achei' }, 404);
  const buf = Buffer.from(await response.arrayBuffer());
  const out = { ...cors, 'Content-Type': response.headers.get('Content-Type') || 'application/json' };
  res.writeHead(response.status, out);
  res.end(buf);
});
const site = createServer((req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${SITE_PORT}`);
  const path = normalize(join(ROOT, decodeURIComponent(url.pathname)));
  if (!path.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
  try {
    const data = readFileSync(path.endsWith('/') ? path + 'index.html' : path);
    res.writeHead(200, { 'Content-Type': types[extname(path)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(data);
  } catch (e) { res.writeHead(404); res.end(); }
});
await new Promise((r) => api.listen(API_PORT, '127.0.0.1', r));
await new Promise((r) => site.listen(SITE_PORT, '127.0.0.1', r));

const gate = PIT.gates[0];
const path = PIT.path.filter((p) => !p.scenic).map((p) => ({ x: p.x, y: p.y || 0, z: p.z }));
const farmGate = GRANJA.gates[0];

const browser = await webkit.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.setDefaultTimeout(25000);
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
await page.addInitScript(() => {
  localStorage.setItem('docao.name', 'Joao');
  localStorage.setItem('docao.primary', '0');
  localStorage.setItem('docao.pitMap', 'pocilga');
  localStorage.setItem('docao.mode', 'pocilga');
});
await page.goto(SITE, { waitUntil: 'load', timeout: 60000 });
await page.waitForSelector('#modeSel');
await page.selectOption('#modeSel', 'pocilga');
await page.waitForSelector('#pitGhostRank');
const menu = await page.evaluate(() => {
  const rank = document.getElementById('pitGhostRank');
  const pb = document.getElementById('pitGhostPb');
  const note = document.querySelector('.pit-ghost') ? document.querySelector('.pit-ghost').innerText : '';
  return { rankOff: !rank || rank.disabled, pbOff: !pb || pb.disabled, note };
});
ok(!menu.rankOff && /Joao/.test(menu.note) && menu.pbOff && /Ainda não há um melhor tempo neste navegador/.test(menu.note), `toggle do #1 ligado e o pessoal desligado (${menu.note.replace(/\s+/g, ' ').slice(0, 180)})`);
await page.locator('#pitGhostRank').scrollIntoViewIfNeeded();
await page.screenshot({ path: `${SHOTS}/ghost-menu-1280x800.png` });
await page.setViewportSize({ width: 1440, height: 900 });
await page.locator('#pitGhostRank').scrollIntoViewIfNeeded();
await page.screenshot({ path: `${SHOTS}/ghost-menu-1440x900.png` });
await page.setViewportSize({ width: 1280, height: 800 });

await page.click('#playBtn');
await page.waitForFunction(() => window.__docao && window.__docao.state === 'playing' && window.__docao.pit && window.__docao.pit.on);
await page.evaluate(() => { window.__stopAt = window.__docao.time; });

const recorded = await page.evaluate((path) => {
  const p = window.__docao.player;
  const place = (q, yaw) => {
    p.pos.set(q.x, q.y, q.z);
    p.vel.set(0, 0, 0);
    p.yaw = yaw;
    p.pitch = -0.08;
  };
  let acc = 0;
  const marks = [0];
  for (let i = 1; i < path.length; i++) {
    acc += Math.hypot(path[i].x - path[i - 1].x, path[i].z - path[i - 1].z);
    marks.push(acc);
  }
  const pace = 6;
  let dist = 0;
  let startedAt = null;
  for (let step = 0; step < 800 && (startedAt == null || window.__docao.pit.clock < 12); step++) {
    dist = Math.min(marks[marks.length - 1] - 0.2, pace * step * 0.05);
    let seg = 1;
    while (seg < marks.length - 1 && marks[seg] < dist) seg++;
    const a = path[seg - 1], b = path[seg];
    const span = (marks[seg] - marks[seg - 1]) || 1;
    const k = Math.max(0, Math.min(1, (dist - marks[seg - 1]) / span));
    const q = { x: a.x + (b.x - a.x) * k, y: (a.y || 0) + ((b.y || 0) - (a.y || 0)) * k, z: a.z + (b.z - a.z) * k };
    place(q, Math.atan2(b.x - a.x, b.z - a.z));
    window.__docao.pitStep(0.05);
    if (startedAt == null && window.__docao.pit.started) startedAt = step;
  }
  return { started: window.__docao.pit.started, clock: window.__docao.pit.clock, n: window.__docao.pit.samples, samples: window.__docao.pitSamples() };
}, path);
ok(recorded.started && recorded.clock >= 11.5 && recorded.n > 200, `a corrida gravou ${recorded.n} amostras em ${recorded.clock && recorded.clock.toFixed(2)} s`);

const sealed = await page.evaluate(() => window.__docao.pitSeal());
ok(sealed && sealed.bytes > 0 && sealed.bytes < 12288, `gravação local ${sealed && sealed.bytes} B`);
console.log('MEDIDA corrida-teste bytes', sealed && sealed.bytes, 'amostras', recorded.n, 'dur', recorded.clock && +recorded.clock.toFixed(3));

await page.evaluate(() => localStorage.setItem('docao.ghost.choice.pocilga', 'pb'));
await page.evaluate(() => window.__docao.pitRestart());
await page.waitForFunction(() => window.__docao.pit.ghost && window.__docao.pit.ghost.on, null, { timeout: 15000 });

const near = (list, t) => {
  let best = list[0], bd = 1e9;
  for (const s of list) if (Math.abs(s.t - t) < bd) { bd = Math.abs(s.t - t); best = s; }
  return best;
};
const want5 = near(recorded.samples, 5);
const want10 = near(recorded.samples, 10);

async function playUntil(t) {
  return page.evaluate(async ({ gate, t }) => {
    const p = window.__docao.player;
    p.pos.set(gate.x, gate.y, gate.z);
    p.vel.set(0, 0, 0);
    p.yaw = Math.PI;
    p.pitch = -0.08;
    let guard = 0;
    while (!window.__docao.pit.started && guard++ < 8) window.__docao.pitStep(0.05);
    const left = t - window.__docao.pit.clock;
    if (left > 0) window.__docao.pitStep(left);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    return window.__docao.pit.ghost;
  }, { gate, t });
}

const at5 = await playUntil(want5.t);
const d5 = at5 && Math.hypot(at5.x - want5.x, at5.z - want5.z);
ok(at5 && at5.visible && d5 < 0.08 && Math.abs(at5.y - want5.y) < 0.2, `fantasma aos 5 s (${d5 != null ? d5.toFixed(3) : '—'} m, hud ${at5 && at5.hud})`);

async function frameGhost() {
  await page.evaluate(() => {
    const g = window.__docao.pit.ghost;
    const p = window.__docao.player.pos;
    const dx = g.x - p.x, dz = g.z - p.z;
    const len = Math.hypot(dx, dz) || 1;
    window.__cam = {
      p: [g.x - dx / len * 3.2, g.y + 1.7, g.z - dz / len * 3.2],
      t: [g.x, g.y + 0.9, g.z],
      fov: 48,
    };
  });
  await page.waitForTimeout(250);
}
await frameGhost();
const fpsOf = () => page.evaluate(() => new Promise((resolve) => {
  const t0 = performance.now();
  let n = 0;
  const loop = (t) => {
    n++;
    if (t - t0 >= 1200) {
      const info = window.__docao.renderer.info.render;
      resolve({ fps: +(n / ((t - t0) / 1000)).toFixed(1), calls: info.calls, triangles: info.triangles });
    } else requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}));
const withGhost = await fpsOf();
await page.evaluate(() => window.__docao.pitGhostVisible(false));
const withoutGhost = await fpsOf();
await page.evaluate(() => { window.__docao.pitGhostVisible(true); window.__docao.pitStep(0); });
console.log('MEDIDA fps com', JSON.stringify(withGhost), 'sem', JSON.stringify(withoutGhost));
await page.screenshot({ path: `${SHOTS}/ghost-corrida-1280x800.png` });
await page.screenshot({ path: `${SHOTS}/ghost-hud-1280x800.png` });
await page.setViewportSize({ width: 1440, height: 900 });
await page.waitForTimeout(200);
await page.screenshot({ path: `${SHOTS}/ghost-corrida-1440x900.png` });
await page.screenshot({ path: `${SHOTS}/ghost-hud-1440x900.png` });
await page.setViewportSize({ width: 1280, height: 800 });

const ahead = await page.evaluate((q) => {
  const p = window.__docao.player;
  p.pos.set(q.x, q.y, q.z);
  p.vel.set(0, 0, 0);
  window.__docao.pitStep(0.02);
  return window.__docao.pit.ghost;
}, want10);
ok(ahead && typeof ahead.delta === 'number' && ahead.delta < -0.2, `na frente o HUD fica negativo (${ahead && ahead.hud})`);
await page.screenshot({ path: `${SHOTS}/ghost-hud-frente-1280x800.png` });

const at10 = await playUntil(want10.t);
const d10 = at10 && Math.hypot(at10.x - want10.x, at10.z - want10.z);
ok(at10 && at10.visible && d10 < 0.08, `fantasma aos 10 s (${d10 != null ? d10.toFixed(3) : '—'} m)`);

const finished = await page.evaluate((pack) => {
  const p = window.__docao.player;
  const g = window.__docao;
  const go = (x, y, z) => { p.pos.set(x, y, z); p.vel.set(0, 0, 0); g.pitStep(0.05); };
  for (const gate of pack.gates) go(gate.x, gate.y || 0, gate.z);
  const shot = {};
  for (const t of g.pit.targets) {
    if (t.phase === 'dead' || t.phase === 'fall') { shot[t.id] = t.phase; continue; }
    const extra = t.zombie ? 3.2 : 2.2;
    let spot = { x: t.x, y: t.y || 0, z: t.z - extra, yaw: Math.PI };
    if (t.face === 1) spot = { x: t.x, y: t.y || 0, z: t.z + extra, yaw: 0 };
    else if (t.face === 'x') spot = { x: t.x + extra, y: t.y || 0, z: t.z, yaw: Math.PI / 2 };
    else if (t.face === '-x') spot = { x: t.x - extra, y: t.y || 0, z: t.z, yaw: -Math.PI / 2 };
    p.pos.set(spot.x, spot.y, spot.z); p.vel.set(0, 0, 0); p.yaw = spot.yaw;
    const eyeY = spot.y + 1.6;
    const aimY = (t.y || 0) + 0.95;
    const dir = new g.V3(t.x - spot.x, aimY - eyeY, t.z - spot.z).normalize();
    const origin = new g.V3(spot.x, eyeY, spot.z);
    if (t.zombie) g.pitStrike(t.id);
    else if (t.kind === 'enemy') g.fire(p, origin, dir, p.weapon, 0, origin.clone());
    const now = g.pit.targets.find((x) => x.id === t.id);
    shot[t.id] = now ? now.phase : '?';
    g.pitStep(0.02);
  }
  const line = pack.line;
  go((line.x0 + line.x1) / 2, 0, line.z);
  g.pitStep(0.05);
  const pit = g.pit;
  return { done: pit.done, card: pit.card, missed: pit.missed, hud: pit.ghost && pit.ghost.hud, text: document.getElementById('pitCard') ? document.getElementById('pitCard').innerText : '', shot };
}, { gates: PIT.gates.filter((g) => g.pop || g.id === 'baixo').map((g) => ({ x: g.x, y: g.y || 0, z: g.z })), line: { x0: 28.7, x1: 35.05, z: -21.5 } });
if (!finished.done) console.log('chegada', JSON.stringify({ missed: finished.missed, phases: finished.shot }));
await page.waitForFunction(() => /Contra o fantasma/.test(document.getElementById('pitCard') ? document.getElementById('pitCard').innerText : ''), null, { timeout: 8000 }).catch(() => {});
const card = await page.evaluate(() => document.getElementById('pitCard') ? document.getElementById('pitCard').innerText : '');
ok(finished.done && /Contra o fantasma/.test(card), `resultado mostra a diferença (${card.replace(/\s+/g, ' ').slice(0, 240)})`);
await page.evaluate(() => { window.__cam = null; });
await page.screenshot({ path: `${SHOTS}/ghost-resultado-1280x800.png` });
await page.setViewportSize({ width: 1440, height: 900 });
await page.waitForTimeout(200);
await page.screenshot({ path: `${SHOTS}/ghost-resultado-1440x900.png` });

const page2 = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page2.on('pageerror', (e) => errors.push('granja ' + e));
await page2.addInitScript(() => {
  localStorage.setItem('docao.name', 'Paulo');
  localStorage.setItem('docao.primary', '0');
  localStorage.setItem('docao.pitMap', 'granja');
  localStorage.setItem('docao.mode', 'pocilga');
  localStorage.setItem('docao.ghost.choice.granja', 'rank');
});
await page2.goto(SITE, { waitUntil: 'load', timeout: 60000 });
await page2.waitForSelector('#modeSel');
await page2.selectOption('#modeSel', 'pocilga');
await page2.waitForSelector('#pitGhostRank');
await page2.click('#pitMaps button[data-pit-map=granja]');
await page2.waitForFunction(() => /Paulo/.test(document.querySelector('.pit-ghost') ? document.querySelector('.pit-ghost').innerText : ''));
const farmMenu = await page2.evaluate(() => ({ off: document.getElementById('pitGhostRank').disabled, note: document.querySelector('.pit-ghost').innerText }));
ok(!farmMenu.off && /Paulo/.test(farmMenu.note), `Granja tem o próprio toggle (${farmMenu.note.replace(/\s+/g, ' ').slice(0, 140)})`);
await page2.locator('#pitGhostRank').scrollIntoViewIfNeeded();
await page2.screenshot({ path: `${SHOTS}/ghost-menu-granja-1280x800.png` });
await page2.click('#playBtn');
await page2.waitForFunction(() => window.__docao && window.__docao.state === 'playing' && window.__docao.pit && window.__docao.pit.map === 'granja');
await page2.waitForFunction(() => window.__docao.pit.ghost && window.__docao.pit.ghost.on, null, { timeout: 15000 });
await page2.evaluate(() => { window.__stopAt = window.__docao.time; });
const farmAt = await page2.evaluate((gate) => {
  const p = window.__docao.player;
  p.pos.set(gate.x, gate.y || 0, gate.z);
  p.vel.set(0, 0, 0);
  let guard = 0;
  while (!window.__docao.pit.started && guard++ < 8) window.__docao.pitStep(0.05);
  const left = 5 - window.__docao.pit.clock;
  if (left > 0) window.__docao.pitStep(left);
  return window.__docao.pit.ghost;
}, farmGate);
const expectFarm = sampleAt(farmSamples, 5);
const farmD = farmAt && expectFarm ? Math.hypot(farmAt.x - expectFarm.x, farmAt.z - expectFarm.z) : 99;
ok(farmAt && farmAt.visible && /Paulo/.test(farmAt.hud || '') && farmD < 0.15, `fantasma da Granja aos 5 s (${farmD.toFixed(3)} m, ${farmAt && farmAt.hud})`);

await browser.close();
await new Promise((r) => api.close(r));
await new Promise((r) => site.close(r));
if (errors.length) console.log('erros de página', errors.slice(0, 8).join(' | '));
ok(errors.length === 0, `sem erro de página (${errors.length})`);
console.log(fails.length ? `FALHAS ${fails.length}` : 'ghost browser ok');
if (fails.length) process.exit(1);
