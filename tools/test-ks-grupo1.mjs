// Teste Playwright dos 4 killstreaks do Grupo 1: rcxd, morteiros, bombing, napalm
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { spawn } from 'node:child_process';

const require = createRequire(import.meta.url);
const { chromium } = require('/workspace/docao-quartel/node_modules/playwright');

const PORT = 8138;
const SITE = `http://127.0.0.1:${PORT}/`;
const SHOTS = '/workspace/docao-ks-grupo1-shots';
mkdirSync(SHOTS, { recursive: true });

const srv = spawn(process.execPath, ['tools/serve-dev.mjs', String(PORT)], {
  cwd: '/workspace/docao-ks-grupo1',
  stdio: ['ignore', 'pipe', 'pipe'],
});
await new Promise((res, rej) => {
  const t = setTimeout(() => res(), 1500);
  srv.stdout.on('data', () => { clearTimeout(t); res(); });
  srv.on('error', rej);
});

const fails = [];
const ok = (c, m) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + m); if (!c) fails.push(m); };

const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const pageErrors = [];
const consoleErrors = [];
page.on('pageerror', (e) => pageErrors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });

const G = (fn, arg) => page.evaluate(fn, arg);
const until = async (fn, ms = 35000, arg = undefined) => {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    if (await page.evaluate(fn, arg)) return true;
    await page.waitForTimeout(120);
  }
  return false;
};
const waitGame = async (sec) => {
  const t0 = await G(() => window.__docao.time);
  await until((target) => window.__docao.time >= target, Math.max(15000, sec * 18000), t0 + sec);
};

try {
  await page.goto(SITE, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__docao && window.__docao.startGame, null, { timeout: 120000, polling: 200 });

  // Fecha qualquer modal promocional e entra no modo Treino (Estande do Docão) com qualidade baixa pro SwiftShader rodar liso
  await G(() => {
    for (const b of document.querySelectorAll('button')) {
      if (/deixa pra l/i.test(b.textContent || '')) b.click();
    }
    const g = window.__docao;
    if (g.setGfx) g.setGfx('low');
    const sel = document.getElementById('modeSel');
    if (sel) sel.value = 'treino';
    g.startGame('estande');
    g.player.invulnUntil = g.time + 9999;
  });
  await waitGame(0.25);

  // ---------------- 1. RC-XD (também testa tecla 7 no Treino!) ----------------
  await G(() => {
    const g = window.__docao;
    g.player.pos.set(10, 0, 26);
    g.player.yaw = 0;
    g.player.pitch = -0.1;
  });
  await page.keyboard.press('Digit7');
  await page.waitForTimeout(100);
  const promptRcxd = await G(() => document.getElementById('nukeReady')?.textContent || '');
  ok(promptRcxd.includes('RC-XD'), `Tecla 7 no Treino guarda RC-XD e mostra prompt: "${promptRcxd}"`);

  await page.keyboard.press('KeyF');
  ok(await until(() => window.__docao.ksGrupo1.getState().rcxd.active === true, 8000), 'RC-XD ativa com F');
  const pos0 = await G(() => window.__docao.ksGrupo1.getState().rcxd.pos);
  await page.keyboard.down('KeyW');
  await waitGame(0.55);
  await page.keyboard.up('KeyW');
  const pos1 = await G(() => window.__docao.ksGrupo1.getState().rcxd.pos);
  const moved = pos0 && pos1 ? Math.hypot(pos1.x - pos0.x, pos1.z - pos0.z) : 0;
  ok(moved > 2.0, `RC-XD dirige pelo chão (moveu ${moved.toFixed(2)}m)`);
  const hudOn = await G(() => !document.getElementById('rcxdHud')?.hidden);
  ok(hudOn, 'RC-XD HUD visível');
  await page.screenshot({ animations: 'disabled', timeout: 90000, path: `${SHOTS}/rcxd.png` });

  // Posiciona alvo aberto na frente do RC-XD e detona
  const rcxdBotName = await G(() => {
    const g = window.__docao;
    const rc = g.ksGrupo1.getState().rcxd.pos;
    const bot = g.entities.find((e) => !e.isPlayer && e.alive);
    bot.pos.set(rc.x, rc.y, rc.z - 2.2);
    bot.hp = 100; bot.invulnUntil = 0;
    g.ksGrupo1.detonateRcxd();
    return bot.name;
  });
  await waitGame(0.15);
  const rcxdRes = await G((name) => {
    const g = window.__docao;
    const bot = g.entities.find((e) => e.name === name);
    return {
      st: g.ksGrupo1.getState().rcxd,
      botAlive: bot?.alive,
      botHp: bot?.hp,
      feed: (window.__feedLog || []).slice(-3),
    };
  }, rcxdBotName);
  ok(rcxdRes.st.detonations === 1 && !rcxdRes.st.active, `RC-XD detonou e encerrou`);
  ok(!rcxdRes.botAlive || rcxdRes.botHp < 100, `RC-XD causou dano/abate no inimigo (alive=${rcxdRes.botAlive}, hp=${rcxdRes.botHp})`);
  ok(rcxdRes.feed.some((s) => s.includes('RC-XD')), `RC-XD no killfeed: ${JSON.stringify(rcxdRes.feed)}`);

  // ---------------- 2. MORTEIROS (tecla 8 no Treino + 3 cliques no mapa tático) ----------------
  await G(() => {
    const g = window.__docao;
    g.player.pos.set(10, 0, 26);
    g.player.yaw = 0;
    g.player.pitch = -0.14;
    const bots = g.entities.filter((e) => !e.isPlayer);
    for (let i = 0; i < Math.min(3, bots.length); i++) {
      bots[i].alive = true; bots[i].hp = 100; bots[i].invulnUntil = 0;
      bots[i].pos.set(8 + i * 3, 0, 12);
    }
  });
  await page.keyboard.press('Digit8');
  await page.waitForTimeout(80);
  await page.keyboard.press('KeyF');
  ok(await until(() => window.__docao.ksGrupo1.isPicking(), 6000), 'Morteiros abre mapa tático');
  // Clica em cima da posição real de um alvo vivo no mapa tático (3x pra garantir abate direto)
  const targetUv = await G(() => {
    const g = window.__docao;
    const dummy = g.entities.find((e) => !e.isPlayer && e.alive);
    const hx = 40, hz = 34;
    return { fx: (dummy.pos.x + hx) / (hx * 2), fy: (hz - dummy.pos.z) / (hz * 2) };
  });
  const mapBox = await page.locator('#ksGrupo1Map canvas').boundingBox();
  for (const dx of [-0.01, 0, 0.01]) {
    await page.mouse.click(mapBox.x + mapBox.width * (targetUv.fx + dx), mapBox.y + mapBox.height * targetUv.fy);
    await page.waitForTimeout(80);
  }
  ok(await until(() => !window.__docao.ksGrupo1.isPicking() && window.__docao.ksGrupo1.getState().morteiros.launched >= 1, 8000), 'Morteiros disparou após marcar 3 pontos');
  ok(await until(() => window.__docao.ksGrupo1.getState().morteiros.activeShells >= 1, 25000), 'Morteiros spawnou projéteis no céu');
  await waitGame(0.45);
  await page.screenshot({ animations: 'disabled', timeout: 90000, path: `${SHOTS}/morteiros.png` });
  ok(await until(() => window.__docao.ksGrupo1.getState().morteiros.impacts >= 2, 30000), 'Morteiros impactou no chão');
  const mortRes = await G(() => ({
    st: window.__docao.ksGrupo1.getState().morteiros,
    feed: (window.__feedLog || []).slice(-5),
  }));
  ok(mortRes.feed.some((s) => s.includes('Morteiros')), `Morteiros no killfeed: ${JSON.stringify(mortRes.feed)}`);

  // ---------------- 3. BOMBING RUN (tecla 9 no Treino + linha no mapa tático) ----------------
  await G(() => {
    const g = window.__docao;
    g.ksGrupo1.clear(false);
    g.player.pos.set(10, 0, 28);
    g.player.yaw = 0;
    g.player.pitch = 0.24; // olha pro céu + horizonte onde o avião passa e solta as bombas
    const bots = g.entities.filter((e) => !e.isPlayer);
    for (let i = 0; i < Math.min(3, bots.length); i++) {
      bots[i].alive = true; bots[i].hp = 100; bots[i].invulnUntil = 0;
      bots[i].pos.set(6 + i * 4, 0, 12);
    }
  });
  await page.keyboard.press('Digit9');
  await page.waitForTimeout(80);
  await page.keyboard.press('KeyF');
  ok(await until(() => window.__docao.ksGrupo1.isPicking(), 6000), 'Bombing Run abre mapa tático');
  const bBox = await page.locator('#ksGrupo1Map canvas').boundingBox();
  await page.mouse.click(bBox.x + bBox.width * 0.625, bBox.y + bBox.height * 0.32);
  await page.waitForTimeout(80);
  await page.mouse.click(bBox.x + bBox.width * 0.80, bBox.y + bBox.height * 0.32);
  ok(await until(() => window.__docao.ksGrupo1.getState().bombing.activePlanes > 0, 8000), 'Bombing Run spawnou avião');
  ok(await until(() => window.__docao.ksGrupo1.getState().bombing.activeBombs > 0 || window.__docao.ksGrupo1.getState().bombing.impacts > 0, 30000), 'Bombing Run soltou bombas');
  await waitGame(0.25);
  await page.screenshot({ animations: 'disabled', timeout: 90000, path: `${SHOTS}/bombing.png` });
  ok(await until(() => window.__docao.ksGrupo1.getState().bombing.impacts >= 3, 35000), 'Bombing Run explodiu fileira de bombas');
  const bombRes = await G(() => ({
    st: window.__docao.ksGrupo1.getState().bombing,
    feed: (window.__feedLog || []).slice(-5),
  }));
  ok(bombRes.feed.some((s) => s.includes('Bombing Run')), `Bombing Run no killfeed: ${JSON.stringify(bombRes.feed)}`);

  // ---------------- 4. NAPALM STRIKE (tecla 0 no Treino + Enter rápido) ----------------
  await G(() => {
    const g = window.__docao;
    g.ksGrupo1.clear(false);
    g.player.pos.set(10, 0, 26);
    g.player.yaw = 0;
    g.player.pitch = -0.18;
  });
  await page.keyboard.press('Digit0');
  await page.waitForTimeout(80);
  await page.keyboard.press('KeyF');
  ok(await until(() => window.__docao.ksGrupo1.isPicking(), 6000), 'Napalm Strike abre mapa tático');
  await page.keyboard.press('Enter');
  ok(await until(() => window.__docao.ksGrupo1.getState().napalm.activePlanes > 0, 8000), 'Napalm Strike spawnou avião');
  ok(await until(() => window.__docao.ksGrupo1.getState().napalm.activeFires >= 3, 35000), 'Napalm Strike criou zonas de fogo no chão');
  // Garante um bot parado no centro da faixa de fogo (x=10, z=14) sem trilho de dummy pra testar DoT
  const napalmBot = await G(() => {
    const g = window.__docao;
    const bot = g.entities.find((e) => !e.isPlayer && !e.move);
    bot.alive = true; bot.hp = 100; bot.invulnUntil = 0;
    bot.pos.set(10, 0, 14);
    return bot.name;
  });
  ok(await until(() => window.__docao.ksGrupo1.getState().napalm.burnTicks > 0, 20000), 'Napalm causou dano contínuo (DoT) pelo fogo no chão');
  const napRes = await G((name) => {
    const g = window.__docao;
    const bot = g.entities.find((e) => e.name === name);
    const anyHurt = g.entities.some((e) => !e.isPlayer && (!e.alive || e.hp < 100 || e.deaths > 0));
    return { st: g.ksGrupo1.getState().napalm, botHp: bot?.hp, botAlive: bot?.alive, botDeaths: bot?.deaths, anyHurt, feed: (window.__feedLog || []).slice(-5) };
  }, napalmBot);
  await page.screenshot({ animations: 'disabled', timeout: 90000, path: `${SHOTS}/napalm.png` });
  ok(napRes.st.burnTicks > 0 && (napRes.botHp < 100 || !napRes.botAlive || napRes.botDeaths > 0 || napRes.anyHurt), `Napalm DoT confirmado: ${JSON.stringify(napRes)}`);

  ok(pageErrors.length === 0, `Zero pageerrors (${pageErrors.length}): ${pageErrors.join(' | ')}`);
  ok(consoleErrors.length === 0, `Zero console.errors (${consoleErrors.length}): ${consoleErrors.join(' | ')}`);
} finally {
  await browser.close();
  srv.kill();
}

if (fails.length) {
  console.error('FALHAS:', fails);
  process.exit(1);
}
console.log('TODOS OS TESTES DO GRUPO 1 PASSARAM!');
