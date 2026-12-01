// Quadro da Pocilga no WebKit: bolinha escolhe o fantasma e a corrida não começa.
// Uso: node test-ghost-browser.mjs
import { createServer } from 'node:http';
import { readFileSync, readdirSync, mkdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { extname, join, normalize } from 'node:path';
import { webkit } from 'playwright';
import { PIT, rankedRun, scriptRun } from './shared/pocilga.js';
import { scriptGhost, sampleAt } from './shared/ghost.js';
import { pitGhostSeed } from './server/src/pocilga.js';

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
  return { db, env: { ALLOW_TEST: '1', DB: { prepare: (sql) => wrap(sql) } } };
}
const { env } = memory();
const seeded = await pitGhostSeed(env);
ok(seeded.status === 200 && seeded.body.rows.length === 10 && seeded.body.rows.every((r) => r.ghost && r.ghost.ok), 'dez fantasmas de teste no D1');
const ana = scriptGhost('pocilga', 12, { weapon: 4 });
ok(rankedRun(scriptRun({ finish: 18.6 })).ranked && rankedRun(scriptRun({ finish: 18.6 })).final === 18.6, '18,6 s continua uma corrida válida da Pocilga');

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS' };
const { handleAccountRoute } = await import('./server/src/auth.js');
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json', ...cors } });
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const api = createServer(async (req, res) => {
  if (req.method === 'OPTIONS') { res.writeHead(204, cors); res.end(); return; }
  const url = new URL(req.url, `http://127.0.0.1:${API_PORT}`);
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
  res.writeHead(response.status, { ...cors, 'Content-Type': response.headers.get('Content-Type') || 'application/json' });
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

async function enter() {
  await page.goto(SITE, { waitUntil: 'load', timeout: 60000 });
  await page.waitForSelector('#modeSel');
  await page.selectOption('#modeSel', 'pocilga');
  await page.waitForTimeout(200);
  ok(!await page.$('.pit-ghost'), 'o menu não tem mais a caixa Fantasma');
  await page.click('#playBtn');
  await page.waitForFunction(() => window.__docao && window.__docao.state === 'playing' && window.__docao.pit && window.__docao.pit.on);
  await page.waitForFunction(() => window.__docao.pit.balls && window.__docao.pit.balls.length >= 10, null, { timeout: 15000 });
}
await enter();
const balls0 = await page.evaluate(() => window.__docao.pit.balls);
ok(balls0.length >= 10 && balls0.every((b) => !b.on) && balls0[0].nick === 'AnaQuadro', `quadro com ${balls0.length} bolinhas, nenhuma acesa`);
await page.evaluate(() => {
  const msg = document.getElementById('centermsg'); if (msg) msg.textContent = '';
  window.__cam = { p: [12.35, 1.72, -16.15], t: [16.02, 1.22, -16.15], fov: 60 };
});
await page.waitForTimeout(280);
await page.screenshot({ path: `${SHOTS}/ghost-placa-dez-1280x800.png` });
await page.evaluate(() => { window.__cam = null; });

async function shoot(index) {
  const before = await page.evaluate(() => window.__docao.player.mag[window.__docao.player.weapon]);
  await page.evaluate((index) => {
    const p = window.__docao.player;
    const b = window.__docao.pit.balls[index];
    p.pos.set(14.6, 0, -18);
    p.vel.set(0, 0, 0);
    const eyeY = 1.6;
    const dx = b.x - p.pos.x, dy = b.y - (p.pos.y + eyeY), dz = b.z - p.pos.z;
    p.yaw = Math.atan2(-dx, -dz);
    p.pitch = Math.atan2(dy, Math.hypot(dx, dz));
    const ready = Math.max(window.__docao.time || 0, p.spawnLock || 0, p.nextFire || 0) + 0.05;
    window.__docao.time = ready;
    window.__docao.triggerDown();
  }, index);
  await page.waitForTimeout(200);
  await page.evaluate(() => window.__docao.triggerUp());
  await page.waitForTimeout(80);
  const after = await page.evaluate(() => ({
    mag: window.__docao.player.mag[window.__docao.player.weapon],
    started: window.__docao.pit.started,
    events: window.__docao.pit.events,
    balls: window.__docao.pit.balls.map((b) => ({ id: b.id, on: b.on, nick: b.nick })),
    hud: (document.getElementById('pitGhostHud') && document.getElementById('pitGhostHud').textContent) || '',
  }));
  return { before, ...after };
}

const first = await shoot(0);
ok(first.mag === first.before && !first.started && first.events === 0 && first.balls.filter((b) => b.on).length === 1 && first.balls[0].on && /AnaQuadro/.test(first.hud) && /ativo/.test(first.hud), `primeira bolinha acende e o relógio não sai (${first.hud})`);
await page.evaluate(() => {
  const msg = document.getElementById('centermsg'); if (msg) msg.textContent = '';
  window.__cam = { p: [12.35, 1.72, -16.15], t: [16.02, 1.22, -16.15], fov: 60 };
});
await page.waitForTimeout(250);
await page.screenshot({ path: `${SHOTS}/ghost-placa-ativa-1280x800.png` });
await page.evaluate(() => { window.__cam = null; });
const second = await shoot(1);
ok(second.mag === second.before && !second.started && second.events === 0 && second.balls.filter((b) => b.on).map((b) => b.nick).join() === 'BetoQuadro', 'atirar em outra troca o fantasma');
const off = await shoot(1);
ok(!off.started && off.events === 0 && off.balls.every((b) => !b.on) && /Sem fantasma/.test(off.hud), 'atirar na bolinha ativa desliga');
await shoot(0);

await page.evaluate(() => {
  const msg = document.getElementById('centermsg'); if (msg) msg.textContent = '';
  window.__cam = { p: [14.15, 1.62, -18.55], t: [15.95, 1.32, -16.05], fov: 52 };
});
await page.waitForTimeout(300);
await page.screenshot({ path: `${SHOTS}/ghost-quadro-1280x800.png` });
await page.setViewportSize({ width: 1440, height: 900 });
await page.waitForTimeout(200);
await page.screenshot({ path: `${SHOTS}/ghost-quadro-1440x900.png` });
await page.setViewportSize({ width: 1280, height: 800 });
await page.evaluate(() => {
  const msg = document.getElementById('centermsg'); if (msg) msg.textContent = '';
  window.__cam = { p: [14.55, 1.38, -16.15], t: [16.02, 1.38, -16.15], fov: 36 };
});
await page.waitForTimeout(250);
await page.screenshot({ path: `${SHOTS}/ghost-quadro-perto-1280x800.png` });
await page.setViewportSize({ width: 1440, height: 900 });
await page.waitForTimeout(200);
await page.screenshot({ path: `${SHOTS}/ghost-quadro-perto-1440x900.png` });
await page.setViewportSize({ width: 1280, height: 800 });
await page.evaluate(() => {
  const msg = document.getElementById('centermsg'); if (msg) msg.textContent = '';
  window.__cam = { p: [13.6, 1.58, -17.9], t: [15.9, 1.35, -15.9], fov: 58 };
});
await page.waitForTimeout(200);
await page.screenshot({ path: `${SHOTS}/ghost-hud-ativo-1280x800.png` });
await page.setViewportSize({ width: 1440, height: 900 });
await page.waitForTimeout(150);
await page.screenshot({ path: `${SHOTS}/ghost-hud-ativo-1440x900.png` });
await page.setViewportSize({ width: 1280, height: 800 });
await page.evaluate(() => { window.__cam = null; });

await page.goto(SITE, { waitUntil: 'load', timeout: 60000 });
await page.selectOption('#modeSel', 'pocilga');
await page.click('#playBtn');
await page.waitForFunction(() => window.__docao && window.__docao.pit && window.__docao.pit.balls && window.__docao.pit.balls.some((b) => b.on), null, { timeout: 20000 });
const kept = await page.evaluate(() => window.__docao.pit.balls.filter((b) => b.on).map((b) => b.nick));
ok(kept.join() === 'AnaQuadro', `a bolinha continua acesa ao entrar de novo (${kept.join()})`);

await page.evaluate(() => { window.__stopAt = window.__docao.time; });
const gate = PIT.gates[0];
async function atClock(t) {
  return page.evaluate(({ gate, t }) => {
    const p = window.__docao.player;
    p.pos.set(gate.x, gate.y || 0, gate.z);
    p.vel.set(0, 0, 0);
    let guard = 0;
    while (!window.__docao.pit.started && guard++ < 8) window.__docao.pitStep(0.05);
    const left = t - window.__docao.pit.clock;
    if (left > 0) window.__docao.pitStep(left);
    return window.__docao.pit.ghost;
  }, { gate, t });
}
const g5 = await atClock(5);
const e5 = sampleAt(ana, 5);
const d5 = g5 && e5 ? Math.hypot(g5.x - e5.x, g5.z - e5.z) : 99;
ok(g5 && g5.visible && d5 < 0.15, `fantasma da Ana aos 5 s (${d5.toFixed(3)} m)`);
await page.evaluate(() => {
  const g = window.__docao.pit.ghost;
  const yaw = g.yaw;
  const face = [Math.sin(yaw), Math.cos(yaw)];
  const right = [Math.cos(yaw), -Math.sin(yaw)];
  const aim = (ox, oy, oz) => {
    window.__cam = { p: [g.x + ox, (g.y || 0) + oy, g.z + oz], t: [g.x, (g.y || 0) + 0.95, g.z], fov: 42 };
  };
  window.__docao._aimGhost = { face, right, aim };
  aim(face[0] * 4, 1.15, face[1] * 4);
});
await page.waitForTimeout(250);
await page.screenshot({ path: `${SHOTS}/ghost-silhueta-frente-1280x800.png` });
const gpu = await page.evaluate(() => new Promise((res) => {
  const r = window.__docao.renderer;
  const t0 = performance.now();
  let n = 0;
  const step = () => {
    n += 1;
    if (performance.now() - t0 < 700) requestAnimationFrame(step);
    else {
      const i = r.info.render;
      const gl = r.getContext();
      res({ fps: +((n / ((performance.now() - t0) / 1000)).toFixed(1)), calls: i.calls, triangles: i.triangles, stencil: !!(gl.getContextAttributes() && gl.getContextAttributes().stencil) });
    }
  };
  requestAnimationFrame(step);
}));
console.log('GPU com fantasma', JSON.stringify(gpu));
await page.evaluate(() => {
  const a = window.__docao._aimGhost;
  a.aim(a.right[0] * 4, 1.05, a.right[1] * 4);
});
await page.waitForTimeout(180);
await page.screenshot({ path: `${SHOTS}/ghost-silhueta-lado-1280x800.png` });
await page.evaluate(() => {
  const a = window.__docao._aimGhost;
  a.aim(-a.face[0] * 4, 1.1, -a.face[1] * 4);
});
await page.waitForTimeout(180);
await page.screenshot({ path: `${SHOTS}/ghost-silhueta-costas-1280x800.png` });
await page.evaluate(() => { window.__cam = null; });
const g10 = await atClock(10);
const e10 = sampleAt(ana, 10);
const d10 = g10 && e10 ? Math.hypot(g10.x - e10.x, g10.z - e10.z) : 99;
ok(g10 && g10.visible && d10 < 0.15, `fantasma da Ana aos 10 s (${d10.toFixed(3)} m)`);
await page.setViewportSize({ width: 1280, height: 800 });
await page.evaluate(() => {
  const g = window.__docao.pit.ghost;
  const p = window.__docao.player;
  const dx = g.x - p.pos.x, dz = g.z - p.pos.z, len = Math.hypot(dx, dz) || 1;
  p.pos.set(g.x - (dx / len) * 0.55, (g.y || 0), g.z - (dz / len) * 0.55);
  p.vel.set(0, 0, 0);
  window.__docao.pitStep(0.02);
  window.__cam = { p: [g.x - (dx / len) * 1.5, (g.y || 0) + 1.35, g.z - (dz / len) * 1.5], t: [g.x, (g.y || 0) + 0.95, g.z], fov: 55 };
});
await page.waitForTimeout(220);
await page.screenshot({ path: `${SHOTS}/ghost-silhueta-perto-1280x800.png` });
await page.evaluate(() => { window.__cam = null; });

for (const g of PIT.gates) {
  if (g.id === 'finish') continue;
  await page.evaluate((g) => {
    const p = window.__docao.player;
    p.pos.set(g.x, g.y || 0, g.z);
    p.vel.set(0, 0, 0);
    window.__docao.pitStep(0.5);
  }, g);
  await page.evaluate(() => window.__docao.pitStep(0.45));
  const ids = await page.evaluate(() => window.__docao.pit.targets.filter((t) => t.kind === 'enemy' && (t.phase === 'up' || t.phase === 'run')).map((t) => t.id));
  for (const id of ids) await page.evaluate((id) => window.__docao.pitStrike(id), id);
}
await page.evaluate(() => {
  const p = window.__docao.player;
  p.pos.set(32, 0, -21.5);
  p.vel.set(0, 0, 0);
  window.__docao.pitStep(0.2);
});
const card = await page.waitForFunction(() => window.__docao.pit.card && document.getElementById('pitCard') && document.getElementById('pitCard').innerText, null, { timeout: 8000 }).then(() => page.locator('#pitCard').innerText()).catch(() => '');
ok(/Contra o fantasma/.test(card), `cartaz de resultado cita o fantasma (${card.split('\\n').find((l) => /fantasma/i.test(l)) || 'sem linha'})`);
await page.screenshot({ path: `${SHOTS}/ghost-resultado-1280x800.png` });
await page.setViewportSize({ width: 1440, height: 900 });
await page.waitForTimeout(200);
await page.screenshot({ path: `${SHOTS}/ghost-resultado-1440x900.png` });
const pbStored = await page.evaluate(() => {
  const o = JSON.parse(localStorage.getItem('docao.ghost.pb.pocilga') || 'null');
  return !!(o && o.ghost && o.best > 0);
});
ok(pbStored, 'o melhor pessoal fica no navegador, sem conta');
await page.evaluate(() => { window.__cam = null; window.__stopAt = null; });
await page.goto(SITE, { waitUntil: 'load', timeout: 60000 });
await page.selectOption('#modeSel', 'pocilga');
await page.click('#playBtn');
await page.waitForFunction(() => window.__docao && window.__docao.pit && window.__docao.pit.balls && window.__docao.pit.balls.some((b) => b.kind === 'pb'), null, { timeout: 20000 });
const listed = await page.evaluate(() => window.__docao.pit.balls.map((b) => ({ kind: b.kind, nick: b.nick, best: b.best, place: b.place, on: b.on })));
const pbBall = listed.filter((b) => b.kind === 'pb');
ok(listed.filter((b) => b.kind === 'rank').length === 10 && pbBall.length === 1 && pbBall[0].place === 6 && pbBall[0].best > 20 && /você/.test(pbBall[0].nick), `o tempo local entra na posição e não tira ninguém do top 10 (${JSON.stringify(listed)})`);
const localIdx = await page.evaluate(() => window.__docao.pit.balls.findIndex((b) => b.kind === 'pb'));
const localShot = await shoot(localIdx);
ok(!localShot.started && localShot.events === 0 && localShot.mag === localShot.before && localShot.balls.filter((b) => b.on).length === 1 && localShot.balls[localIdx].on && /você/.test(localShot.hud) && /ativo/.test(localShot.hud), `a bolinha local liga o fantasma (${localShot.hud})`);
await page.setViewportSize({ width: 1280, height: 800 });
await page.evaluate(() => {
  const msg = document.getElementById('centermsg'); if (msg) msg.textContent = '';
  window.__cam = { p: [12.35, 1.72, -16.15], t: [16.02, 1.22, -16.15], fov: 60 };
});
await page.waitForTimeout(250);
await page.screenshot({ path: `${SHOTS}/ghost-placa-voce-1280x800.png` });
await page.evaluate(() => {
  const msg = document.getElementById('centermsg'); if (msg) msg.textContent = '';
  window.__cam = { p: [14.55, 1.38, -16.15], t: [16.02, 1.2, -16.15], fov: 38 };
});
await page.waitForTimeout(200);
await page.screenshot({ path: `${SHOTS}/ghost-local-hud-1280x800.png` });

await browser.close();
await new Promise((r) => api.close(r));
await new Promise((r) => site.close(r));
if (errors.length) console.log('erros', errors.slice(0, 6).join(' | '));
ok(errors.length === 0, `sem erro de página (${errors.length})`);
console.log(fails.length ? `FALHAS ${fails.length}` : 'ghost browser ok');
if (fails.length) process.exit(1);
