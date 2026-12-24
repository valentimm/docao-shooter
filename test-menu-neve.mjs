// Neve do menu: canvas atrás das pranchetas, flocos andam, param com o menu
// escondido e não animam com prefers-reduced-motion. Uso: node test-menu-neve.mjs
import { createServer } from 'node:http';
import { mkdirSync, readFileSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { webkit } from 'playwright';

const ROOT = new URL('.', import.meta.url).pathname;
const SITE_PORT = Number(process.env.SITE_PORT) || 8177;
const SHOTS = process.env.SHOTS || '/workspace/prints-natal';
mkdirSync(SHOTS, { recursive: true });
const SITE = `http://127.0.0.1:${SITE_PORT}/index.html`;
const fails = [];
const ok = (c, m) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + m); if (!c) fails.push(m); };

const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp',
  '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.ogg': 'audio/ogg',
};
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
await new Promise((r) => site.listen(SITE_PORT, '127.0.0.1', r));

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(page, fn, ms = 15000, arg) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    try { if (await page.evaluate(fn, arg)) return true; } catch { /* ainda carregando */ }
    await wait(100);
  }
  return false;
}

const browser = await webkit.launch({ headless: true });
const errors = [];

// ---- menu normal: neve anima, imagem carrega, fica atrás dos painéis
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.setDefaultTimeout(25000);
page.on('pageerror', (e) => errors.push('pageerror ' + e.message));
await page.goto(SITE, { waitUntil: 'load' });
ok(await until(page, () => !!(window.__menuNeve && window.__menuNeve.canvas && window.__menuNeve.flakes().length)), 'neve montou no menu');
await wait(800);

const snow = await page.evaluate(() => {
  const c = document.getElementById('menuNeve');
  const cs = c && getComputedStyle(c);
  const panel = document.querySelector('#menu > .menu-panel');
  const pe = cs && cs.pointerEvents;
  return {
    exists: !!c,
    pe,
    z: cs && cs.zIndex,
    panelZ: panel && getComputedStyle(panel).zIndex,
    running: !!(window.__menuNeve && window.__menuNeve.running),
    n: window.__menuNeve ? window.__menuNeve.flakes().length : 0,
    hidden: document.getElementById('menu').classList.contains('hidden'),
  };
});
ok(snow.exists, 'canvas #menuNeve existe');
ok(snow.pe === 'none', `pointer-events none (foi ${snow.pe})`);
ok(Number(snow.panelZ) > Number(snow.z), `painel na frente da neve (painel z=${snow.panelZ}, neve z=${snow.z})`);
ok(snow.running, 'animação ligada com o menu visível');
ok(snow.n >= 48 && snow.n <= 140, `quantidade de flocos no desktop (${snow.n})`);

const a = await page.evaluate(() => window.__menuNeve.flakes().map((f) => f.y));
await wait(400);
const b = await page.evaluate(() => window.__menuNeve.flakes().map((f) => f.y));
const moved = a.some((y, i) => Math.abs(y - b[i]) > 0.4);
ok(moved, 'flocos se movem entre dois quadros');

const img = await page.evaluate(() => new Promise((resolve) => {
  const el = new Image();
  el.onload = () => resolve({ w: el.naturalWidth, h: el.naturalHeight, ok: true });
  el.onerror = () => resolve({ w: 0, h: 0, ok: false });
  el.src = './assets/menu/fazendinha-entardecer.webp?v=fazenda-dia';
}));
ok(img.ok && img.w > 0, `fundo de Natal carregou (${img.w}×${img.h})`);

await page.screenshot({ path: `${SHOTS}/a-menu-neve-1280.png` });
await wait(700);
await page.screenshot({ path: `${SHOTS}/b-menu-neve-1280-depois.png` });

await page.selectOption('#modeSel', 'pocilga');
await wait(500);
ok(await page.evaluate(() => !document.getElementById('menuPit').classList.contains('hidden')), 'menu do Pistoleiro aparece');
await page.screenshot({ path: `${SHOTS}/c-menu-pistoleiro-1280.png` });

// esconde o menu: a animação para e os flocos ficam parados
await page.evaluate(() => document.getElementById('menu').classList.add('hidden'));
await wait(200);
const stopped = await page.evaluate(() => !window.__menuNeve.running);
ok(stopped, 'animação para quando o menu esconde');
const c1 = await page.evaluate(() => window.__menuNeve.flakes().map((f) => f.y));
await wait(400);
const c2 = await page.evaluate(() => window.__menuNeve.flakes().map((f) => f.y));
ok(c1.every((y, i) => y === c2[i]), 'flocos não andam com o menu escondido');
await page.evaluate(() => document.getElementById('menu').classList.remove('hidden'));
await wait(200);
ok(await page.evaluate(() => !!window.__menuNeve.running), 'animação volta quando o menu reaparece');
await page.close();

// ---- reduced motion: não anima
const reduced = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
await reduced.goto(SITE, { waitUntil: 'load' });
ok(await until(reduced, () => !!(window.__menuNeve && window.__menuNeve.canvas)), 'neve montou com reduced-motion');
await wait(500);
const rm = await reduced.evaluate(() => ({
  reduced: !!(window.__menuNeve && window.__menuNeve.reduced),
  running: !!(window.__menuNeve && window.__menuNeve.running),
}));
ok(rm.reduced && !rm.running, `reduced-motion não anima (reduced=${rm.reduced}, running=${rm.running})`);
const r1 = await reduced.evaluate(() => window.__menuNeve.flakes().map((f) => f.y));
await wait(400);
const r2 = await reduced.evaluate(() => window.__menuNeve.flakes().map((f) => f.y));
ok(r1.length && r1.every((y, i) => y === r2[i]), 'flocos ficam parados com reduced-motion');
await reduced.close();

// ---- 1440×900: segundo enquadramento
const wide = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await wide.goto(SITE, { waitUntil: 'load' });
ok(await until(wide, () => !!(window.__menuNeve && window.__menuNeve.running)), 'neve anima em 1440×900');
await wait(800);
await wide.screenshot({ path: `${SHOTS}/d-menu-neve-1440.png` });
await wide.selectOption('#modeSel', 'pocilga');
await wait(400);
await wide.screenshot({ path: `${SHOTS}/e-menu-pistoleiro-1440.png` });
await wide.close();

const grave = errors.filter((e) => !/favicon|WebGL|WebSocket|ws:|Failed to fetch|AudioContext|AbortError/i.test(e));
ok(grave.length === 0, 'sem erros graves no console ' + (grave[0] || ''));

await browser.close();
site.close();
console.log(fails.length ? `\n${fails.length} FALHA(S)` : '\nTUDO OK');
process.exit(fails.length ? 1 : 0);
