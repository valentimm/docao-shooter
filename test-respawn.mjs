// Smoke: renascimento com botão (5 s + clique). Uso: SITE=http://localhost:8124/ [ONLINE=1] node test-respawn.mjs
import { chromium } from 'playwright';
import { SEASON_NEWS } from './shared/battlepass.js';
import { PROMO_ID } from './shared/promo.js';
const SITE = process.env.SITE || 'http://localhost:8124/', SHOT = process.env.SHOT || '';
const fails = []; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + m); if (!c) fails.push(m); };
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errs = []; page.on('pageerror', (e) => errs.push(e.message));
await page.addInitScript(({ news, promo }) => {
  localStorage.setItem(`docao.pass.news.${news}`, '1');
  localStorage.setItem(`docao.promo.${promo}.guest`, '1');
  localStorage.setItem('docao.gfx', 'low');
  localStorage.setItem('docao.map', 'arena');
}, { news: SEASON_NEWS.id, promo: PROMO_ID });
await page.goto(SITE, { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => !!window.__docao, null, { timeout: 120000 });
const G = (fn, a) => page.evaluate(fn, a);
async function checkSpawnShot(label) {
  const initial = await G(() => {
    const g = window.__docao, p = g.player;
    return { weapon: p.weapon, ammo: p.mag[p.weapon], until: p.invulnUntil, protected: p.invulnUntil > g.time };
  });
  ok(initial.protected, `proteção ativa ${label}`);
  await G(() => window.__docao.triggerDown());
  try {
    await page.waitForFunction(({ weapon, ammo }) => window.__docao.player.mag[weapon] < ammo, initial, { timeout: 10000 });
  } finally { await G(() => window.__docao.triggerUp()); }
  ok(await G(until => {
    const g = window.__docao;
    return g.player.invulnUntil <= g.time && g.player.invulnUntil < until;
  }, initial.until), `disparo encerra a proteção antes do prazo ${label}`);
  ok(await G(() => !document.getElementById('protmsg') && !/protegido/i.test(document.getElementById('centermsg').textContent)), 'sem aviso de protegido');
}
await page.selectOption('#modeSel', 'dm'); await page.selectOption('#botCount', '4');
await page.click('#playBtn'); await page.waitForFunction(() => window.__docao.player?.alive);
await G(() => { for (const b of window.__docao.entities) if (!b.isPlayer) { b.frozen = true; b.passive = true; } });
await checkSpawnShot('no início da partida');
await G(() => { const g = window.__docao; g.player.invulnUntil = 0; g.kill(g.player); });
const t0 = await G(() => window.__docao.time);
await page.waitForFunction((t) => window.__docao.time >= t + 2, t0, { timeout: 30000 });
let st = await G(() => ({ alive: window.__docao.player.alive, dis: document.getElementById('respawnBtn').disabled, txt: document.getElementById('respawnBtn').textContent, vis: !document.getElementById('deathpick').classList.contains('hidden'), msg: document.getElementById('centermsg').textContent }));
console.log(st); ok(!st.alive && st.dis && /Nascer em/.test(st.txt) && st.vis, 'antes de 5 s: morto, botão desativado com contagem');
await page.waitForFunction((t) => window.__docao.time >= t + 6.5, t0, { timeout: 30000 });
st = await G(() => ({ alive: window.__docao.player.alive, dis: document.getElementById('respawnBtn').disabled, txt: document.getElementById('respawnBtn').textContent, msg: document.getElementById('centermsg').textContent }));
console.log(st); ok(!st.alive && !st.dis, 'depois de 5 s: botão ativo e sem renascer sozinho');
if (SHOT) await page.screenshot({ path: SHOT });
const tb = await G(() => { const g = window.__docao, b = g.entities.find((e) => !e.isPlayer); b.frozen = false; b.invulnUntil = 0; g.kill(b); return g.time; });
await page.click('#respawnBtn'); await page.waitForFunction(() => window.__docao.player?.alive);
ok(await G(() => window.__docao.player.alive), 'clicar em RENASCER renasce');
await checkSpawnShot('depois de renascer');
await page.waitForFunction((t) => window.__docao.time >= t + 5.5, tb, { timeout: 40000 });
ok(await G(() => window.__docao.entities.filter((e) => !e.isPlayer).every((e) => e.alive)), 'bot renasceu sozinho em 5 s');
ok(!errs.length, 'sem erros na página ' + errs.join(' | '));
await browser.close(); console.log(fails.length ? `${fails.length} FALHA(S)` : 'TUDO OK'); process.exit(fails.length ? 1 : 0);
