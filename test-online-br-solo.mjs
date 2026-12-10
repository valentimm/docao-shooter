// Battle Royale solo (DOC-17): "Jogar" com o modo Battle Royale abre uma sala só sua com bots e começa sozinho.
// Confere a janela de salto com a tecla Espaço numa aba só (com 3 abas no SwiftShader o tempo fica atrasado demais).
// Precisa de: cd server && npx wrangler dev --var ALLOW_TEST:1  +  node tools/serve-dev.mjs 8124
// Uso: node test-online-br-solo.mjs [urlDoSite] [urlDoServidor]
import { chromium } from 'playwright';
const SITE = process.argv[2] || 'http://localhost:8124/', SERVER = process.argv[3] || 'ws://127.0.0.1:8787';
const fails = []; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + m); if (!c) fails.push(m); };
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const A = await (await browser.newContext({ viewport: { width: 800, height: 450 } })).newPage();
const errs = []; A.on('pageerror', (e) => errs.push(e.message));
await A.addInitScript(() => { localStorage.setItem('docao.name', 'Ana'); localStorage.setItem('docao.gfx', 'low'); });
await A.goto(`${SITE}?server=${encodeURIComponent(SERVER)}`, { waitUntil: 'load', timeout: 90000 }); await A.waitForTimeout(1500);
await A.evaluate(() => { const m = document.getElementById('passNewsModal'); if (m && !m.classList.contains('hidden')) document.getElementById('passNewsSkip')?.click(); });
const G = (fn, a) => A.evaluate(fn, a); const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await G(fn)) return true; await wait(200); } return false; }
await A.selectOption('#modeSel', 'br'); await A.click('#playBtn');
ok(await until(() => window.__docao.state === 'playing' && window.__docao.br && window.__docao.br.active, 60000), 'Jogar (solo) abriu a sala com bots e começou sozinho');
ok(await G(() => window.__docao.br.pack.n >= 10 && window.__docao.entities.filter((e) => e.bot).length >= 10), `sala cheia de bots (${await G(() => window.__docao.br.pack.n)} vivos)`);
await G(() => window.__docao.online.net.send({ t: 'testBr', op: 'replane', s: 10 })); // a aba demora pra carregar a ilha: o avião espera
await until(() => { const b = window.__docao.br; return b.pack.r.delay > window.__docao.time && b.st(window.__docao.online.myId) === 'plane'; }, 15000);
await A.mouse.move(400, 225); await A.click('#game').catch(() => {});
await G(() => { const g = window.__docao; window.__brJump = null; let pressed = 0; const tick = () => { const b = g.br, R = b.pack.r, st = b.st(g.online.myId);
  if (st === 'plane') { if (!pressed && b.canJump(g.time)) { pressed = g.time; document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', key: ' ', bubbles: true })); setTimeout(() => document.dispatchEvent(new KeyboardEvent('keyup', { code: 'Space', bubbles: true })), 80); } requestAnimationFrame(tick); }
  else window.__brJump = { st, T: g.time, pressed, ejectT: R.delay + R.inTo / R.speed }; }; tick(); });
await until(() => !!window.__brJump, 60000); const j = await G(() => window.__brJump); console.log('salto', JSON.stringify(j));
ok(j && j.pressed && j.st === 'air' && j.T < j.ejectT - 0.2, 'Espaço dentro da janela: saltou antes do fim da rota');
ok(await until(() => window.__docao.br.me().chute, 90000), 'paraquedas abriu');
ok(await until(() => window.__docao.br.st(window.__docao.online.myId) === 'ground' || !window.__docao.player.alive, 120000), 'pousou na ilha');
ok(errs.length === 0, `sem erro de página (${errs.join(' | ').slice(0, 200)})`);
await browser.close(); console.log(fails.length ? `${fails.length} FALHA(S)` : 'Tudo certo'); process.exit(fails.length ? 1 : 0);
