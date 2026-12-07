// Tela inicial: separação da conta, regras recolhidas, navegação e tamanhos de tela.
// Uso: node tools/test-menu-home.mjs (Edge instalado ou Chromium do Playwright).
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { SEASON_NEWS } from '../shared/battlepass.js';
import { PROMO_ID } from '../shared/promo.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = resolve(root, '.cache/menu-home');
mkdirSync(output, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg' };
const server = createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const path = resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
  if (!path.startsWith(root.endsWith(sep) ? root : root + sep)) { res.writeHead(403).end(); return; }
  try { res.writeHead(200, { 'Content-Type': types[extname(path)] || 'application/octet-stream' }); res.end(readFileSync(path)); }
  catch { res.writeHead(404).end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/?server=ws://127.0.0.1:8795`;
const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
let browser;
try {
  browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME || (existsSync(edge) ? edge : undefined), args: ['--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', e => { errors.push(e.message); console.error('PAGE:', e.message); });
  await page.route('**/api/**', route => route.abort());
  await page.addInitScript(({ news, promo }) => {
    localStorage.setItem(`docao.pass.news.${news}`, '1');
    localStorage.setItem(`docao.promo.${promo}.guest`, '1');
    localStorage.setItem('docao.mode', 'pocilga');
    localStorage.setItem('docao.gfx', 'low');
  }, { news: SEASON_NEWS.id, promo: PROMO_ID });
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => window.__gunThumbs > 0, null, { timeout: 120000 });
  await page.waitForSelector('#menu[data-board-art="scene"]');
  console.log('Tela inicial carregada');
  assert.equal(await page.locator('#menu-match #nameInput').count(), 0);
  assert.equal(await page.locator('#menu-match #acctStrip').count(), 0);
  for (const button of ['#closetBtn', '#passBtn', '#rankBtn']) {
    assert.equal(await page.locator(`${button} img.farm-icon`).count(), 1, `ícone desenhado em ${button}`);
    assert(await page.locator(`${button} img.farm-icon`).evaluate(e => e.complete && e.naturalWidth > 0), `ícone carregado em ${button}`);
  }
  await page.locator('#menuDetails summary').click();
  assert.equal(await page.locator('#menuDetails').evaluate(e => e.open), true);
  assert.match(await page.locator('#menuRules').innerText(), /PISTOLEIRO/);
  assert.equal(await page.locator('#pitBlurb').isVisible(), true);
  await page.screenshot({ path: resolve(output, 'home-detalhes.png') });
  assert((await page.locator('#playBtn').boundingBox()).y < 720, 'detalhes não escondem Jogar');
  await page.locator('#menuDetails summary').focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('#menuDetails').evaluate(e => e.open), false);
  assert.equal(await page.locator('#pitBlurb').isVisible(), false);
  await page.locator('#menuDetails summary').click();
  await page.selectOption('#modeSel', 'dm');
  assert.equal(await page.locator('#menuDetails').evaluate(e => e.open), false);
  assert.match(await page.locator('#menuRulesPreview').innerText(), /Todos contra todos/);
  await page.locator('#acctBtn').click();
  await page.waitForSelector('#acctModal:not(.hidden)');
  await page.locator('#nameInput').fill('Teste da tela');
  await page.locator('#nameInput').press('Enter');
  assert.equal(await page.locator('#menu').isVisible(), true, 'Enter no nome não inicia partida');
  assert.equal(await page.locator('#onlineName').inputValue(), 'Teste da tela');
  assert.equal(await page.evaluate(() => localStorage.getItem('docao.name')), 'Teste da tela');
  await page.locator('#acctClose').click();
  for (const [button, modal, close] of [['#closetBtn', '#closetModal', '#closetClose'], ['#passBtn', '#passModal', '#passClose'], ['#rankBtn', '#rankModal', '#rankClose'], ['#compEloBtn', '#eloModal', '#eloClose']]) {
    await page.locator(button).click();
    await page.waitForSelector(`${modal}:not(.hidden)`);
    await page.locator(close).click();
  }
  await page.selectOption('#modeSel', 'pocilga');
  for (const [width, height] of [[1863, 913], [1280, 720], [2560, 1080], [390, 844]]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(350);
    const geometry = await page.evaluate(() => {
      const rect = s => { const r = document.querySelector(s).getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom }; };
      return { board: rect('#menuSideRail'), menu: rect('.menu-panel'), play: rect('#playBtn'), weapons: rect('#loadoutDock'), boardArt: document.getElementById('menu').dataset.boardArt, bodyWidth: document.documentElement.scrollWidth };
    });
    assert(geometry.board.left >= 0 && geometry.board.right <= width + 1, `quadro dentro da tela ${width}`);
    assert(geometry.play.right <= width + 1, `Jogar dentro da tela ${width}`);
    if (width > 720) {
      assert(geometry.board.left > geometry.menu.right, `quadro separado da comanda ${width}`);
      assert(geometry.play.bottom < height, `Jogar visível sem rolar ${width}`);
      assert(Math.abs(geometry.weapons.left - geometry.menu.right - 18) < 3, `armas continuam junto da comanda ${width}`);
      assert.equal(geometry.boardArt, 'scene', `quadro integrado ao cenário ${width}`);
      assert.equal(await page.locator('#menuSideRail').evaluate(e => getComputedStyle(e).backgroundImage), 'none');
      assert.equal(await page.locator('#menuSideRail').evaluate(e => getComputedStyle(e).overflowY), 'visible', 'quadro não recorta placas nem cria barra de rolagem');
      for (const target of ['#acctBtn', '#compEloBtn']) {
        await page.mouse.move(0, 0);
        const before = await page.locator(target).boundingBox();
        await page.locator(target).hover();
        await page.mouse.down();
        const pressed = await page.locator(target).boundingBox();
        assert(Math.abs(before.x - pressed.x) < .1 && Math.abs(before.y - pressed.y) < .1, `hover e clique mantêm ${target} no lugar em ${width}`);
        assert.equal(await page.locator('#menuSideRail').evaluate(e => e.scrollTop), 0);
        await page.mouse.move(0, 0);
        await page.mouse.up();
      }
    } else {
      assert.notEqual(geometry.boardArt, 'scene', 'paisagem sem quadro duplicado no celular');
    }
    await page.screenshot({ path: resolve(output, `home-${width}.png`) });
  }
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.locator('.arsenal-crate').click();
  await page.waitForSelector('#menu[data-crate-state="inside"][data-view="arsenal"]');
  assert.equal(await page.locator('#menuSideRail').isVisible(), false);
  assert.equal(await page.locator('#dailyPanel').isVisible(), false);
  await page.locator('#arsenalApp [data-action="close"]').click();
  await page.waitForFunction(() => !document.getElementById('menu').hasAttribute('data-crate-state'));
  assert.equal(await page.locator('#acctBtn').isVisible(), true);
  await page.goto(url + '&devSkins=0', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => window.__gunThumbs > 0, null, { timeout: 120000 });
  await page.locator('#acctBtn').click();
  await page.waitForSelector('#acctGuest:not(.hidden)');
  assert.equal(await page.locator('#nameInput').isEditable(), true);
  assert.equal(await page.locator('#nameInput').inputValue(), 'Teste da tela');
  await page.locator('#acctClose').click();
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto(url + '&touch=1', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => window.__gunThumbs > 0, null, { timeout: 120000 });
  await page.locator('#compEloBtn').scrollIntoViewIfNeeded();
  await page.locator('#compEloBtn').click();
  await page.waitForSelector('#eloModal:not(.hidden)');
  await page.locator('#eloClose').click();
  await page.screenshot({ path: resolve(output, 'home-touch-deitado.png') });
  assert.deepEqual(errors, []);
  console.log('OK: ícones desenhados carregam; hover e clique em Conta/Elo não movem placas nem criam rolagem; regras abrem/recolhem; nome persiste; navegação e 4 tamanhos de tela passam.');
  console.log(`Prints: ${output}`);
} finally {
  await browser?.close();
  await new Promise(r => server.close(r));
}
