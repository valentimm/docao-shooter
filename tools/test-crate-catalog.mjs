// node tools/test-crate-catalog.mjs (Edge ou Chromium do Playwright)
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { BOX_ID, BOX_PRICE, NATAL_BOX_ID, NATAL_ODDS, ODDS, lootItems, lootPool, rollBox } from '../shared/lootbox.js';
import { candyCaneDraw, candyCaneHit } from '../weapon-anims.js';
import { SEASON_NEWS } from '../shared/battlepass.js';
import { PROMO_ID } from '../shared/promo.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = resolve(root, '.cache/brecho-caixotes');
mkdirSync(output, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp3': 'audio/mpeg' };
const server = createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const path = resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
  if (!path.startsWith(root.endsWith(sep) ? root : root + sep)) { res.writeHead(403).end(); return; }
  try {
    const body = readFileSync(path);
    res.writeHead(200, { 'Content-Type': types[extname(path)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const url = `${origin}/?server=${origin.replace('http', 'ws')}`;
const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const prizes = lootItems();
const canes = lootPool(2000, NATAL_BOX_ID);
assert.equal(canes.length, 4);
assert.equal(new Set(canes.map(item => item.finish)).size, 4);
assert(canes.every(item => item.knife === 'candy-cane'));
assert.equal(NATAL_ODDS.reduce((sum, tier) => sum + tier.bp, 0), 10000);
for (const [index, cane] of canes.entries()) {
  let draws = 0;
  assert.equal(rollBox(() => draws++ === 0 ? .995 : index / 4, { prizes: canes, odds: NATAL_ODDS }), cane);
}
const rest = candyCaneDraw(1);
assert(candyCaneDraw(0).y < rest.y && candyCaneDraw(.63).y > rest.y);
for (const kind of ['slash', 'stab']) {
  assert.deepEqual(candyCaneHit(kind, 0), rest);
  assert.deepEqual(candyCaneHit(kind, 1), rest);
}
assert(candyCaneHit('slash', .54).x < -.3 && candyCaneHit('stab', .50).z < -.25);
const chanceFormat = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 3 });
const errors = [];
let browser;
const afterLayout = page => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));

async function startPage({ authenticated = false } = {}) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(({ news, promo, authenticated }) => {
    localStorage.setItem(`docao.pass.news.${news}`, '1');
    localStorage.setItem(`docao.promo.${promo}.guest`, '1');
    localStorage.setItem('docao.gfx', 'low');
    if (authenticated) localStorage.setItem('docao.auth', 'teste-caixotes-token-valido');
  }, { news: SEASON_NEWS.id, promo: PROMO_ID, authenticated });
  return page;
}

async function enter(page, params = '') {
  await page.goto(url + params, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => window.__gunThumbs > 0, null, { timeout: 120000 });
  await page.locator('#closetBtn').click();
  await page.locator('#closetTabBox').click();
}

try {
  browser = await chromium.launch({ executablePath: process.env.CHROME || (existsSync(edge) ? edge : undefined), args: ['--enable-unsafe-swiftshader'] });
  const page = await startPage();
  const devRequests = [];
  await page.route('**/api/**', route => { devRequests.push(route.request().url()); return route.abort(); });
  await enter(page);
  const all = page.locator('#cratePrizes [data-prize]');
  const visible = page.locator('#cratePrizes [data-prize]:visible');
  const owned = page.locator('#cratePrizes .crate-owned:not([hidden])');
  const filter = page.locator('#crateFilter');
  const scenario = page.locator('#crateScenario');
  const devOptions = page.locator('#crateDev');
  const open = page.locator('#closetOpenBox');
  const balance = page.locator('#crateBalance');
  assert.equal(await balance.innerText(), '27 caixotes');
  assert.equal(await devOptions.isVisible(), true);
  assert.equal(await page.locator('#closetBuyBox').isVisible(), false);
  assert.equal(await scenario.isVisible(), false, 'os cenários começam recolhidos');
  const collection = page.locator(`[data-collection="${BOX_ID}"]`);
  assert.equal(await collection.getAttribute('aria-pressed'), 'true');
  assert.equal(await collection.innerText(), 'Caixote da Primeira Safra');
  const icons = page.locator('#closetBox img.crate-icon, #closetTabBox img.crate-icon');
  assert.equal(await icons.count(), 4);
  assert(await icons.evaluateAll(images => images.every(img => img.naturalWidth > 0)));
  assert.equal(await page.locator('#closetCanvas').isVisible(), false);
  assert.equal(await all.count(), prizes.length);
  const startingCount = await owned.count();
  assert(startingCount > 0 && startingCount < prizes.length);
  assert.equal(await page.locator('#crateProgress').evaluate(el => el.value), startingCount);
  assert.equal(await page.locator('.crate-owned:visible').count(), startingCount);
  assert.equal(await open.isEnabled(), true);
  await page.locator('#closetTabLook').focus();
  await page.keyboard.press('Shift+Tab');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'closetCloseBox');
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'closetTabLook');
  await page.locator('#closetTabBox').click();
  for (const card of await all.all()) {
    await card.evaluate(el => el.scrollIntoView({ block: 'nearest' }));
    const id = await card.getAttribute('data-prize');
    const item = prizes.find(it => it.id === id);
    assert.equal(await card.locator('.crate-prize-name').textContent(), item.name);
    const { bp } = ODDS.find(tier => tier.weight === item.weight);
    const chance = chanceFormat.format(bp / 10000 / lootPool(item.weight).length);
    assert.equal(await card.locator('.crate-prize-chance').textContent(), `Chance ${chance}`);
    const img = card.locator('img');
    await page.waitForFunction(id => document.querySelector(`[data-prize="${id}"] img`).naturalWidth > 0, id);
    assert(await img.evaluate(el => {
      const canvas = document.createElement('canvas');
      canvas.width = 48; canvas.height = 40;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(el, 0, 0, canvas.width, canvas.height);
      return ctx.getImageData(0, 0, canvas.width, canvas.height).data.some((channel, i) => i % 4 === 3 && channel > 8);
    }), `miniatura de ${id} tem conteúdo`);
  }
  const colors = await all.evaluateAll(cards => cards.map(card => ({
    tier: card.dataset.tier, bar: getComputedStyle(card.firstElementChild, '::before').backgroundColor,
    background: getComputedStyle(card.firstElementChild).backgroundImage,
  })));
  assert.equal(new Set(colors.map(card => card.bar)).size, ODDS.length, 'uma cor de barra por raridade');
  for (const tier of new Set(colors.map(card => card.tier))) {
    assert.equal(new Set(colors.filter(card => card.tier === tier).map(card => card.background)).size, 1, 'posse mantém o fundo da raridade');
  }
  console.log(`${prizes.length} miniaturas carregadas, incluindo facas e luvas`);
  const preview = page.locator('#cratePreview');
  for (const kind of ['gun', 'knife', 'glove']) {
    const item = prizes.find(entry => kind === 'glove' ? entry.part?.type === 'glove' : entry[kind]);
    const button = page.locator(`[data-prize="${item.id}"] button`);
    if (kind === 'gun') {
      await button.focus();
      await page.keyboard.press('Enter');
    } else await button.click();
    assert.equal(await preview.locator('h3').textContent(), item.name);
    const canvas = preview.locator('canvas');
    assert(await canvas.isVisible(), `prévia 3D de ${kind}`);
    assert(await canvas.evaluate(el => {
      const rotate = key => el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      rotate('ArrowLeft');
      const side = el.toDataURL();
      rotate('ArrowUp');
      return side !== el.toDataURL();
    }), 'girar a prévia redesenha o modelo');
    if (kind === 'gun') {
      await page.screenshot({ path: resolve(output, 'previa-skin-3d.png') });
      await page.keyboard.press('Escape');
    } else await preview.getByRole('button', { name: 'Fechar prévia' }).click();
    await preview.waitFor({ state: 'hidden' });
    await canvas.waitFor({ state: 'detached' });
    assert(await button.evaluate(el => document.activeElement === el), 'devolve foco para o card');
  }
  assert.equal(await balance.innerText(), '27 caixotes');
  assert.equal(await owned.count(), startingCount);
  console.log('Inspeção 3D de armas, facas e luvas passou');
  await page.locator(`[data-collection="${NATAL_BOX_ID}"]`).click();
  assert.equal(await all.count(), lootItems(NATAL_BOX_ID).length);
  const caneImages = new Set();
  for (const cane of canes) {
    const card = page.locator(`[data-prize="${cane.id}"]`);
    await card.scrollIntoViewIfNeeded();
    assert.equal(await card.getAttribute('data-tier'), 'gold');
    assert.equal(await card.locator('.crate-prize-chance').textContent(), 'Chance 0,125%');
    const thumb = card.locator('img');
    await page.waitForFunction(id => document.querySelector(`[data-prize="${id}"] img`).naturalWidth > 0, cane.id);
    caneImages.add(await thumb.getAttribute('src'));
    await card.getByRole('button').click();
    assert(await preview.locator('canvas').isVisible());
    assert.equal(await preview.locator('h3').textContent(), cane.name);
    if (cane === canes.at(-1)) await page.screenshot({ path: resolve(output, 'bengala-doce-arco-iris.png') });
    await page.keyboard.press('Escape');
    await preview.waitFor({ state: 'hidden' });
  }
  assert.equal(caneImages.size, canes.length, 'as quatro pinturas rendem miniaturas diferentes');
  await collection.click();
  console.log('Quatro variantes douradas do Caixote de Natal passaram');
  await filter.selectOption('owned');
  assert.equal(await visible.count(), startingCount);
  await filter.selectOption('missing');
  assert.equal(await visible.count(), prizes.length - startingCount);
  await filter.selectOption('all');

  for (const [width, height, name] of [[1440, 900, 'desktop'], [1280, 720, 'compacto'], [2560, 1080, 'ultrawide'], [390, 844, 'celular'], [844, 390, 'paisagem']]) {
    await page.setViewportSize({ width, height });
    await page.locator('#closetPanel').evaluate(el => { el.scrollTop = 0; });
    await afterLayout(page);
    const panel = await page.locator('#closetPanel').boundingBox();
    assert(panel.x >= 0 && panel.y >= 0 && panel.x + panel.width <= width + 1 && panel.y + panel.height <= height + 1, name);
    assert(await page.locator('#closetPanel').evaluate(el => el.scrollWidth <= el.clientWidth + 1), `sem estouro horizontal: ${name}`);
    const shelf = await page.locator('.crate-shelf').boundingBox();
    const details = await page.locator('#crateDetails').boundingBox();
    if (width > 650) assert(shelf.x + shelf.width < details.x && shelf.y === details.y, `coleções à esquerda em ${name}`);
    else assert(shelf.y + shelf.height < details.y, `coleções acima dos detalhes em ${name}`);
    const grid = await page.locator('#cratePrizeRegion').evaluate(el => ({ height: el.clientHeight, content: el.scrollHeight }));
    assert(grid.content > grid.height, 'prêmios rolam dentro do painel');
    if (width >= 1280) {
      assert(grid.height >= (height >= 900 ? 275 : 140), `grade usa a altura disponível em ${name} (${grid.height}px)`);
      assert(await page.locator('#closetPanel').evaluate(el => el.scrollHeight <= el.clientHeight + 1), `DEV recolhido mantém a rolagem só na grade em ${name}`);
    }
    if (height >= 720) {
      const action = await open.boundingBox();
      assert(action.y + action.height <= panel.y + panel.height - 9, `abertura visível em ${name} (${action.y + action.height}px)`);
    }
    await page.screenshot({ path: resolve(output, `${name}.png`) });
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.locator('#crateWheelToggle').click();
  assert.equal(await page.locator('[data-wheel-pick]').count(), startingCount, 'a roleta DEV usa a mochila simulada');
  const devPicks = page.locator('[data-wheel-pick]:enabled');
  for (let i = 0; i < 3; i++) await devPicks.first().click();
  assert.equal(await page.locator('#closetSpin').isEnabled(), true);
  await page.locator('#closetSpin').click();
  await page.locator('#closetBuyYes').click();
  await page.waitForSelector('#closetRevealActs:not(.hidden)');
  await page.locator('#closetRevealOk').click();
  assert.equal(await balance.innerText(), '27 caixotes', 'roleta DEV não consome caixote');
  await page.locator('#crateWheelToggle').click();
  await devOptions.locator('summary').click();
  assert.equal(await scenario.isVisible(), true, 'o resumo abre os cenários');
  await scenario.selectOption('complete');
  assert.equal(await owned.count(), prizes.length);
  await filter.selectOption('missing');
  assert.match(await page.locator('#crateEmpty').innerText(), /todas as skins/);
  await scenario.selectOption('empty');
  assert.equal(await balance.innerText(), '0 caixotes');
  assert.equal(await open.isDisabled(), true);
  await filter.selectOption('owned');
  assert.match(await page.locator('#crateEmpty').innerText(), /ainda não tem/);
  await scenario.selectOption('fresh');
  assert.equal(await balance.innerText(), '1 caixote');
  await devOptions.locator('summary').click();
  assert.equal(await scenario.isVisible(), false, 'o resumo recolhe o cenário sem perder a escolha');
  await open.click();
  await page.waitForSelector('#closetRevealActs:not(.hidden)');
  await page.locator('#closetRevealOk').click();
  assert.equal(await owned.count(), 1);
  assert.equal(await visible.count(), 1);
  assert.equal(await balance.innerText(), '0 caixotes');
  assert.equal(await open.isDisabled(), true);
  for (const id of ['closetTabLook', 'closetTabShop', 'closetTabChal']) {
    await page.locator('#' + id).click();
    assert.equal(await page.locator('#closetCanvas').isVisible(), true, id);
  }
  await enter(page);
  assert.equal(await balance.innerText(), '27 caixotes', 'recarregar reinicia a simulação');
  assert.deepEqual(devRequests, []);
  await page.close();
  console.log('Cenários DEV, filtros, abertura, responsividade e demais abas passaram');

  const online = await startPage({ authenticated: true });
  const account = { nick: 'Teste Caixotes', coins: 500, boxes: 5, boxBought: false };
  const items = [prizes[0].id, prizes[0].id, prizes[1].id, 'h1'];
  let nextPrize = prizes.find(it => it.weight === 500 && !items.includes(it.id));
  const wheelPrize = prizes.find(it => it.weight === 2000 && it.gun === 'rifle');
  let wheelRequest;
  await online.route('**/api/**', route => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    let json = {};
    if (path === '/api/me') json = { account, items };
    if (path === '/api/lootbox/buy') {
      assert.equal(request.method(), 'POST');
      account.coins -= BOX_PRICE; account.boxes++; account.boxBought = true;
      json = account;
    }
    if (path === '/api/lootbox/open') {
      assert.equal(request.method(), 'POST');
      const item = nextPrize;
      account.boxes--; items.push(item.id);
      json = { item, boxes: account.boxes, coins: account.coins };
    }
    if (path === '/api/lootbox/wheel') {
      assert.equal(request.method(), 'POST');
      wheelRequest = request.postDataJSON();
      for (const id of wheelRequest.items) items.splice(items.indexOf(id), 1);
      items.push(wheelPrize.id);
      json = { item: wheelPrize, spent: wheelRequest.items, coins: account.coins };
    }
    return route.fulfill({ json });
  });
  await online.goto(url + '&devSkins=0', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await online.waitForFunction(async () => (await import('./account.js')).getAccount()?.nick === 'Teste Caixotes');
  await online.locator('#closetBtn').click();
  await online.locator('#closetTabBox').click();
  await afterLayout(online);
  const buy = online.locator('#closetBuyBox');
  assert.equal(await online.locator('#crateOnlineExtras').evaluate(el => el.open), false);
  assert.equal(await buy.isVisible(), true, 'a compra aparece sem expandir Mais caixotes');
  assert.equal(await buy.innerText(), `Comprar 1 caixote · ${BOX_PRICE} Docoins`);
  for (const width of [1440, 390]) {
    await online.setViewportSize({ width, height: 900 });
    await afterLayout(online);
    const balance = await online.locator('.crate-balance').boundingBox();
    const button = await buy.boundingBox();
    const shelf = await online.locator('.crate-shelf').boundingBox();
    const heading = await online.locator('#crateShelfTitle').boundingBox();
    assert(button.y >= balance.y + balance.height && button.y + button.height <= heading.y);
    assert(button.x >= shelf.x && button.x + button.width <= shelf.x + shelf.width);
  }
  await online.setViewportSize({ width: 1440, height: 900 });
  await afterLayout(online);
  assert.equal(await online.locator('#crateDev').isVisible(), false);
  const onlinePrizeHeight = await online.locator('#cratePrizeRegion').evaluate(el => el.clientHeight);
  assert(onlinePrizeHeight > 325, 'a grade da conta autenticada usa a altura disponível');
  await online.screenshot({ path: resolve(output, 'conta.png') });
  const ownedOnline = online.locator('#cratePrizes .crate-owned:not([hidden])');
  assert.equal(await ownedOnline.count(), 2, 'cópias repetidas contam como uma skin');
  await buy.click();
  await online.locator('#closetBuyNo').click();
  assert.equal(account.boxes, 5);
  await buy.click();
  await online.locator('#closetBuyYes').click();
  await online.waitForFunction(() => document.getElementById('crateBalance').textContent === '6 caixotes');
  assert.equal(await buy.isDisabled(), true);
  assert.equal(await buy.innerText(), 'Caixote de hoje já comprado');
  const wheelToggle = online.locator('#crateWheelToggle');
  await wheelToggle.click();
  assert.equal(await online.locator('[data-wheel-pick]').count(), 2, 'só skins possuídas da coleção entram na roleta');
  const first = online.locator(`[data-wheel-pick="${prizes[0].id}"]`);
  const second = online.locator(`[data-wheel-pick="${prizes[1].id}"]`);
  assert.match(await first.innerText(), /2 de 2 disponíveis/);
  const rarity = await first.evaluate(card => card.style.getPropertyValue('--crate-prize-color'));
  const art = await first.locator('img').getAttribute('src');
  await first.click();
  assert.match(await first.innerText(), /1 de 2 disponíveis/);
  const slot = online.locator('[data-wheel-slot="0"]');
  assert.equal(await slot.locator('img').getAttribute('src'), art);
  assert.equal(await slot.evaluate(card => card.style.getPropertyValue('--crate-prize-color')), rarity);
  await first.click();
  assert.equal(await first.count(), 0, 'a última cópia sai da lista');
  await second.click();
  assert.equal(await second.count(), 0);
  assert.match(await online.locator('#crateWheel').innerText(), /Todas as cópias disponíveis estão na roleta/);
  const selectedSkins = online.locator('[data-wheel-slot]');
  await selectedSkins.last().click();
  assert.match(await second.innerText(), /1 de 1 disponível/, 'remover da roleta devolve a cópia');
  while (await selectedSkins.count()) await selectedSkins.last().click();
  await wheelToggle.click();
  const audioEvents = () => online.evaluate(() => window.__audio.log.filter(row => row.kind.startsWith('crate-')));
  const openOnline = online.locator('#closetOpenBox');
  const reveal = online.locator('#closetLootShow');
  await online.emulateMedia({ reducedMotion: 'no-preference' });
  await openOnline.click();
  await online.waitForFunction(() => window.__audio.has('crate-tick'));
  await online.waitForSelector('#closetRevealActs:not(.hidden)');
  assert.equal(await reveal.getAttribute('data-tier'), 'green');
  await online.waitForFunction(() => window.__audio.peakOf('crate-drop-green') > 0);
  const events = await audioEvents();
  const ticks = events.filter(event => event.kind === 'crate-tick' && event.node === 'noise');
  const drop = events.find(event => event.kind === 'crate-drop-green');
  assert(ticks.length > 3 && ticks.at(-1).at < drop.at, 'cliques tocam ao longo do giro, antes da revelação');
  assert(ticks.some(event => event.peak > 0), 'os cliques chegaram ao áudio do jogo');
  assert.equal(await online.evaluate(() => window.__audio.count), 1, 'o caixote usa o mesmo contexto de áudio');
  await online.keyboard.press('Escape');
  assert.equal(await online.locator('#crateBalance').innerText(), '5 caixotes');
  assert.equal(await ownedOnline.count(), 3);
  console.log('Inventário autenticado simulado, compra diária e fluxo de abertura passaram');

  await online.emulateMedia({ reducedMotion: 'reduce' });
  for (const [weight, tier] of [[750, 'blue'], [1000, 'red'], [1250, 'orange'], [2000, 'gold']]) {
    nextPrize = prizes.find(it => it.weight === weight);
    await openOnline.click();
    await online.waitForSelector('#closetRevealActs:not(.hidden)');
    assert.equal(await reveal.getAttribute('data-tier'), tier);
    await online.waitForFunction(tier => window.__audio.peakOf('crate-drop-' + tier) > 0, tier);
    await online.keyboard.press('Escape');
  }
  const beforeMute = await audioEvents();
  assert.equal(beforeMute.filter(event => event.kind === 'crate-tick').length, events.filter(event => event.kind === 'crate-tick').length, 'movimento reduzido toca só o prêmio');

  await online.locator('#closetCloseBox').click();
  await online.locator('#menuSound').click();
  await online.locator('#closetBtn').click();
  await online.locator('#closetTabBox').click();
  await openOnline.click();
  await online.waitForSelector('#closetRevealActs:not(.hidden)');
  assert.equal((await audioEvents()).length, beforeMute.length, 'o botão de silenciar impede efeitos do caixote');
  await online.keyboard.press('Escape');
  const balanceBeforeWheel = await online.locator('#crateBalance').innerText();
  await wheelToggle.click();
  await first.click();
  await first.click();
  await second.click();
  await online.locator('[data-wheel-slot="2"]').click();
  assert.equal(await online.locator('#closetSpin').isDisabled(), true);
  await second.click();
  await online.locator('#closetSpin').click();
  await online.locator('#closetBuyNo').click();
  assert.equal(wheelRequest, undefined, 'cancelar não consome as skins');
  await online.locator('#closetSpin').click();
  await online.locator('#closetBuyYes').click();
  await online.waitForSelector('#closetRevealActs:not(.hidden)');
  assert.deepEqual(wheelRequest, { collection: BOX_ID, items: [prizes[0].id, prizes[0].id, prizes[1].id] });
  assert.match(await online.locator('#closetRevealText').innerText(), new RegExp(wheelPrize.name));
  assert.equal(await online.locator('#crateBalance').innerText(), balanceBeforeWheel);
  assert.equal(await online.locator('#closetSpin').isDisabled(), true);
  assert.deepEqual(errors, []);
  console.log('Áudio da fita, cinco sons de revelação, movimento reduzido e silêncio passaram');
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
