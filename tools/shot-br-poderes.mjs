// Fotos + smoke do BR: skins de paraquedas, poderes raros dos baús (Venom, Teia, Ciclope, Thanos) e o esfarelar.
// Precisa de: cd server && npx wrangler dev --var ALLOW_TEST:1  +  node tools/serve-dev.mjs <porta>
// Uso: node tools/shot-br-poderes.mjs [urlDoSite] [urlDoServidor] [pastaDasFotos]
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const SITE = process.argv[2] || 'http://127.0.0.1:8124/', SERVER = process.argv[3] || 'ws://127.0.0.1:8787', OUT = process.argv[4] || 'screenshots/br-poderes';
mkdirSync(OUT, { recursive: true });
const fails = []; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + m); if (!c) fails.push(m); };
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const A = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
const errs = []; A.on('pageerror', (e) => errs.push(e.message));
await A.addInitScript(() => { localStorage.setItem('docao.name', 'Matheus'); localStorage.setItem('docao.gfx', 'low'); localStorage.setItem('docao.chute', 'rei'); });
await A.goto(SITE + '?server=' + encodeURIComponent(SERVER), { waitUntil: 'load', timeout: 90000 }); await A.waitForTimeout(2000);
await A.evaluate(() => { const m = document.getElementById('passNewsModal'); if (m && !m.classList.contains('hidden')) document.getElementById('passNewsSkip')?.click(); });
const G = (fn, a) => A.evaluate(fn, a); const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(fn, ms, a) { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await G(fn, a)) return true; await wait(200); } return false; }
const shot = async (name) => { await A.screenshot({ path: OUT + '/' + name }); console.log('foto', OUT + '/' + name); };

// ---------- Brechó: skins de paraquedas ----------
await A.click('#closetBtn').catch(() => {}); await A.waitForTimeout(800);
await A.click('#closetTabShop').catch(() => {}); await A.waitForTimeout(500);
const nCards = await G(() => document.querySelectorAll('.closet-sec.chutes .closet-card').length);
ok(nCards === 9, 'Brechó lista 9 skins de paraquedas (' + nCards + ')');
await G(() => document.querySelector('.closet-sec.chutes').scrollIntoView({ block: 'start' }));
await A.click('.closet-sec.chutes [data-try="p1"]').catch(() => {}); await A.waitForTimeout(1500);
await shot('01-loja-skins-paraquedas.png');
await A.click('#closetTabLook').catch(() => {}); await A.waitForTimeout(500);
await G(() => { const b = document.querySelector('[data-chute-pick]'); if (b) b.closest('.closet-slot').scrollIntoView({ block: 'center' }); });
await A.click('[data-chute-pick="chamas"]').catch(() => {}); await A.waitForTimeout(1500);
ok(await G(() => localStorage.getItem('docao.chute') === 'chamas'), 'Personalizar: escolher paraquedas guarda a escolha');
await shot('02-personalizar-paraquedas.png');
await A.click('[data-chute-pick="rei"]').catch(() => {});
await A.click('#closetClose').catch(() => {}); await A.waitForTimeout(400);

// ---------- BR ----------
await A.selectOption('#modeSel', 'br'); await A.click('#playBtn');
ok(await until(() => window.__docao.state === 'playing' && window.__docao.br && window.__docao.br.active, 90000), 'BR solo começou');
const send = (m) => G((mm) => window.__docao.online.net.send(Object.assign({ t: 'testBr' }, mm)), m);
await send({ op: 'replane', s: 6 }); await send({ op: 'god', on: true });
await until(() => { const b = window.__docao.br; return b.st(window.__docao.online.myId) === 'plane' && b.canJump(window.__docao.time); }, 60000);
await send({ op: 'jumpNow' });
ok(await until(() => window.__docao.br.st(window.__docao.online.myId) === 'air', 15000), 'saltou');
await A.mouse.move(640, 360); await A.click('#game').catch(() => {});
await G(() => document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', key: ' ', bubbles: true }))); await wait(120); await G(() => document.dispatchEvent(new KeyboardEvent('keyup', { code: 'Space', key: ' ', bubbles: true })));
ok(await until(() => window.__docao.br.chuteLocal, 8000), 'abriu o paraquedas');
await wait(600);
// foto de fora: câmera em 3ª pessoa olhando o meu paraquedas (Rei Docão Dourado) e os dos bots no ar
const tp = await G(async () => { const g = window.__docao, THREE_ = g.camera.constructor; const p = g.player.pos; const cam = g.camera.clone(); cam.position.set(p.x + 4.2, p.y + 2.6, p.z + 4.2); cam.lookAt(p.x, p.y + 2.4, p.z); cam.updateMatrixWorld(); g.renderer.render(g.scene, cam); return g.renderer.domElement.toDataURL('image/png'); });
await A.evaluate((u) => { const i = document.createElement('img'); i.id = '__tp'; i.src = u; i.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:99999;object-fit:cover'; document.body.appendChild(i); }, tp); await wait(300);
await shot('03-paraquedas-rei-no-ar.png');
await G(() => document.getElementById('__tp').remove());
// primeira pessoa: olhando pra cima, a lona aberta
await G(() => { window.__docao.player.pitch = 1.25; }); await wait(400); await shot('04-paraquedas-visao-1a-pessoa.png'); await G(() => { window.__docao.player.pitch = 0; });
ok(await G(() => window.__docao.br.myChute === 5 || window.__docao.br.myChute === 1), 'meu paraquedas segue a skin escolhida (' + await G(() => window.__docao.br.myChute) + ')');
// pousa
ok(await until(() => window.__docao.br.st(window.__docao.online.myId) === 'ground', 90000), 'pousou');
await wait(800);

// ---------- poderes ----------
const meId = await G(() => window.__docao.online.myId);
await send({ op: 'gun', w: 0 }); await wait(400);
// praça aberta no meio da ilha (13 m livres pra frente): fica bom pra ver os poderes
await send({ op: 'place', id: meId, p: [7, 0.05, -23] }); await wait(700);
await G(() => { const p = window.__docao.player; p.yaw = 0; p.pitch = 0; }); await wait(500);
const freshBots = () => G(() => window.__docao.entities.filter((e) => e.bot && e.alive && window.__docao.br.st(e.netId) === 'ground').map((e) => e.netId));
let bots = await freshBots();
console.log('bots em terra', bots.length);
await G(() => { window.__docao.brPowers.slowmo = 0.35; });
// coloca um bot a d metros na frente (na mira) e mira nele
async function botAhead(id, d, side = 0) {
  return G(([id, d, side]) => { const g = window.__docao, p = g.player; p.yaw = 0; p.pitch = 0; const fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw); const q = [p.pos.x + fx * d + fz * side, p.pos.y, p.pos.z + fz * d - fx * side]; g.online.net.send({ t: 'testBr', op: 'place', id, p: q, calm: true }); return q; }, [id, d, side]);
}
async function aimAt(id, y = 1.0) { await G(([id, y]) => { const g = window.__docao, e = g.online.ents.get(id), p = g.player; if (!e) return; const c = g.camera.position; const dx = e.pos.x - c.x, dy = e.pos.y + y - c.y, dz = e.pos.z - c.z; p.yaw = Math.atan2(-dx, -dz); p.pitch = Math.atan2(dy, Math.hypot(dx, dz)); }, [id, y]); }
const pressQ = () => G(() => { document.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyQ', key: 'q', bubbles: true })); setTimeout(() => document.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyQ', key: 'q', bubbles: true })), 60); });
// item mítico no chão (como cai do baú)
await send({ op: 'powerDrop', pw: 'thanos' }); await wait(800);
await G(() => { const g = window.__docao, p = g.player; const pp = g.player.pos, it = g.brPowers.items().slice().sort((a, b) => Math.hypot(a.x - pp.x, a.z - pp.z) - Math.hypot(b.x - pp.x, b.z - pp.z))[0]; if (it) { const c = g.camera.position; p.yaw = Math.atan2(-(it.x - c.x), -(it.z - c.z)); p.pitch = Math.atan2(it.y - c.y, Math.hypot(it.x - c.x, it.z - c.z)) + 0.15; } });
await wait(500); await shot('05-poder-mitico-no-chao.png');
await G(() => { const g = window.__docao, pp = g.player.pos, it = g.brPowers.items().slice().sort((a, b) => Math.hypot(a.x - pp.x, a.z - pp.z) - Math.hypot(b.x - pp.x, b.z - pp.z))[0]; if (it) g.online.evq.push(['bpg', it.id]); }); await wait(900);
console.log('itens no chão depois de pegar:', await G(() => window.__docao.brPowers.items().length), JSON.stringify(await G(() => [window.__docao.player.pos, window.__docao.brPowers.items()])));
await G(() => { const p = window.__docao.player; p.yaw = 0; p.pitch = 0; });
ok(await G(() => window.__docao.brPowers.items().length >= 1), 'item de poder aparece no chão');
// Língua do Venom
await send({ op: 'power', pw: 'venom' }); await until(() => { const s = window.__docao.brPowers.slot(); return !!s && s.id === 'venom'; }, 3000);
bots = await freshBots();
ok(await G(() => { const s = window.__docao.brPowers.slot(); return !!(s && s.id === 'venom' && s.n === 3); }), 'HUD: slot com a Língua do Venom (3 usos)');
await botAhead(bots[0], 9, 0.6); await wait(700); await aimAt(bots[0]); await wait(250);
await pressQ(); await wait(450); await shot('06-lingua-do-venom.png');
if (process.env.DBG) console.log('DBG', JSON.stringify(await G((id) => { const g = window.__docao, e = g.online.ents.get(id), c = g.camera.position; return { bot: e && e.pos, alive: e && e.alive, cam: [c.x, c.y, c.z], me: g.player.pos, yaw: g.player.yaw, pitch: g.player.pitch, fx: (window.__brPowerFx || []).slice(-1) }; }, bots[0])));
ok(await until(() => (window.__brPowerFx || []).some((f) => f[0] === 'venom' && f[2]), 4000), 'Língua do Venom acertou (efeito chegou do servidor)');
await wait(1500);
bots = await freshBots();
// Teia do Homem-Aranha (no inimigo: casulo)
await send({ op: 'power', pw: 'teia' }); await wait(300);
await botAhead(bots[1], 7, -0.4); await wait(700); await aimAt(bots[1]); await wait(250);
await pressQ(); await wait(500); await shot('07-teia-homem-aranha.png');
if (process.env.DBG) console.log('DBG', JSON.stringify(await G((id) => { const g = window.__docao, e = g.online.ents.get(id), c = g.camera.position; return { bot: e && e.pos, alive: e && e.alive, cam: [c.x, c.y, c.z], me: g.player.pos, yaw: g.player.yaw, pitch: g.player.pitch, fx: (window.__brPowerFx || []).slice(-1) }; }, bots[1])));
ok(await until(() => (window.__brPowerFx || []).some((f) => f[0] === 'teia' && f[2]), 4000), 'Teia enrolou o inimigo');
await wait(900); await shot('08-teia-casulo.png');
bots = await freshBots();
// Visor do Ciclope: dois na linha
await send({ op: 'power', pw: 'ciclope' }); await wait(300);
await botAhead(bots[2], 6, 0); await botAhead(bots[3], 11, 0); await wait(800); await aimAt(bots[3], 1.0); await wait(250);
await pressQ(); await wait(200); await shot('09-visor-do-ciclope.png');
ok(await until(() => (window.__brPowerFx || []).some((f) => f[0] === 'ciclope'), 4000), 'Visor do Ciclope disparou');
await wait(1500);
bots = await freshBots();
// Manopla do Thanos: mira direta, sem lista
await send({ op: 'power', pw: 'thanos' }); await wait(400);
await shot('10-hud-arma-e-manopla.png');
ok(await G(() => !document.getElementById('brPow').classList.contains('hidden') && document.querySelector('#brPow .bp-name').textContent.includes('Manopla')), 'HUD mostra a Manopla junto da arma');
const victim = bots[0];
await botAhead(victim, 8, 0); await wait(900); await aimAt(victim); await wait(300);
await pressQ(); await wait(350); await shot('11-manopla-estalo.png');
await wait(500); await shot('12-esfarelar-1.png');
await wait(900); await shot('13-esfarelar-2.png');
await wait(1200); await shot('14-esfarelar-3.png');
ok(await G(() => (window.__brCrumbles || 0) >= 1), 'animação de esfarelar rodou');
ok(await until((id) => ['gq', 'gf', 'out'].includes(window.__docao.br.st(id)), 5000, victim), 'alvo da Manopla foi pro Gulag (ou eliminado)');
ok(await G(() => (window.__feedLog || []).some((l) => l.includes('Manopla do Thanos'))), 'feed: abate da Manopla');
// errar o estalo
await send({ op: 'power', pw: 'thanos' }); await wait(400); await G(() => { window.__docao.player.pitch = 1.4; }); await wait(200);
await pressQ(); ok(await until(() => !window.__docao.brPowers.slot(), 4000), 'errou o estalo: Manopla consumida');
ok(errs.length === 0, 'sem erro de página (' + errs.join(' | ').slice(0, 300) + ')');
await browser.close(); console.log(fails.length ? fails.length + ' FALHA(S)' : 'Tudo certo'); process.exit(fails.length ? 1 : 0);
