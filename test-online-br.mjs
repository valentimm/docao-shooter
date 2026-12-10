// Battle Royale online (DOC-17), servidor autoritativo. Precisa de: cd server && npx wrangler dev --var ALLOW_TEST:1  +  node tools/serve-dev.mjs 8124
// Uso: node test-online-br.mjs [urlDoSite] [urlDoServidor]
// Fluxo com 3 clientes: avião → salto (Espaço / E / ejetado no fim) → pouso de paraquedas → pega arma da parede (F) →
// morre → Gulag (1v1 no céu) → vencedor volta de paraquedas → 2ª morte elimina → sobra um: "Último Porco de Pé".
import { chromium } from 'playwright';
const SITE = process.argv[2] || 'http://localhost:8124/', SERVER = process.argv[3] || 'ws://127.0.0.1:8787', SHOTS = process.env.SHOTS || 'screenshots';
const errors = [], fails = []; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + m); if (!c) fails.push(m); };
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function client(name, query = '') {
  const ctx = await browser.newContext({ viewport: { width: 800, height: 450 } }); const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`[${name}] ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`[${name}] [pageerror] ${e.message} ${e.stack}`));
  await page.addInitScript((n) => { localStorage.setItem('docao.name', n); localStorage.setItem('docao.gfx', 'low'); }, name);
  await page.goto(`${SITE}?server=${encodeURIComponent(SERVER)}${query}`, { waitUntil: 'load', timeout: 90000 }); await page.waitForTimeout(1200);
  await page.evaluate(() => { const m = document.getElementById('passNewsModal'); if (m && !m.classList.contains('hidden')) document.getElementById('passNewsSkip')?.click(); }); // aviso do passe
  await page.waitForTimeout(300); return page;
}
const snap = (p, o) => p.screenshot({ ...o, timeout: 60000 }).catch(() => {}); // prints só pra conferir: aba lenta não derruba o teste
const G = (p, fn, a) => p.evaluate(fn, a); const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(p, fn, ms = 8000, a) { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await p.evaluate(fn, a)) return true; await wait(150); } return false; }
const st = (p) => G(p, () => { const g = window.__docao; return g.br && g.br.active ? g.br.st(g.online.myId) : ''; });
const stOf = (p, n) => G(p, (n) => { const g = window.__docao, e = g.entities.find((x) => x.name === n); return e && g.br ? g.br.st(e.id) : ''; }, n);
const idOf = (p, n) => G(p, (n) => { const e = window.__docao.entities.find((x) => x.name === n); return e ? e.id : 0; }, n);
const test = (p, m) => G(p, (m) => window.__docao.online.net.send({ t: 'testBr', ...m }), m);
const focus = async (p) => { await p.mouse.move(400, 225); await p.click('#game').catch(() => {}); };

// 1) sala Battle Royale sem bots (o teste controla quem morre)
const A = await client('Ana');
await A.selectOption('#modeSel', 'br');
ok(await G(A, () => document.getElementById('playBtn').textContent.includes('BATTLE ROYALE') && !document.getElementById('menuRules').textContent.includes('undefined')), 'menu: modo "Battle Royale" com regras');
await A.click('#onlineBtn'); ok(await G(A, () => document.getElementById('roomMode').value === 'br'), 'criar sala já vem em Battle Royale');
await A.selectOption('#roomBots', '0'); await A.click('#createBtn');
ok(await until(A, () => window.__docao.online && window.__docao.online.myId > 0), 'Ana criou a sala');
const code = await G(A, () => window.__docao.online.code);
const B = await client('Beto', `&sala=${code}`), C = await client('Caio', `&sala=${code}`);
for (const p of [B, C]) await until(p, () => window.__docao.online && window.__docao.online.myId > 0);
await until(A, () => window.__docao.online.lobby && window.__docao.online.lobby.players.length >= 3, 8000);
await A.click('#startOnline');
for (const p of [A, B, C]) ok(await until(p, () => window.__docao.state === 'playing' && window.__docao.br && window.__docao.br.active, 30000), 'partida BR começou (mapa ' + (await G(p, () => window.__docao.online && window.__docao.online.mapId)) + ')');
ok(await G(A, () => window.__docao.online.mapId === 'br-pururuca' && window.__docao.mode === 'br'), 'mapa fixo: Ilha Pururuca (br-pururuca)');
await test(A, { op: 'replane', s: 20 }); // a ilha demora pra carregar nas 3 abas: o avião espera
let allPlane = true; for (const p of [A, B, C]) allPlane = (await until(p, () => window.__docao.br.st(window.__docao.online.myId) === 'plane', 30000)) && allPlane;
ok(allPlane, 'todo mundo começa no avião');
ok(await G(A, () => !document.getElementById('brHud').classList.contains('hidden') && document.querySelector('#brHud .br-alive').textContent.includes('3 vivos')), 'HUD do BR: 3 vivos');
// 2) salto: Ana com Espaço, Beto com E, Caio fica até o fim e é ejetado
await focus(A); await focus(B);
// A aba no SwiftShader roda a poucos quadros por segundo e processa a rede atrasada, então a janela de salto não dá
// pra pollar daqui. Ana e Beto apertam a tecla (evento de teclado de verdade) ainda no avião; o servidor guarda o
// pedido e salta assim que o avião entra na ilha. Prova de que foi salto e não ejeção: o Caio, que não apertou,
// ainda está no avião no mesmo pacote. (A janela exata com a tecla foi conferida em test-online-br-solo.mjs.)
async function jumpWith(p, key) {
  await G(p, (key) => { const g = window.__docao, net = g.online.net, send0 = net.send.bind(net); window.__brjSent = []; net.send = (m) => { if (m && m.ev && JSON.stringify(m.ev).includes('brj')) window.__brjSent.push([g.time, m.sq]); return send0(m); }; window.__brJump = null; let sent = false, seen = false; const tick = () => { const b = g.br, st = b.st(g.online.myId);
    if (st === 'plane') { seen = true; if (!sent && g.state === 'playing') { sent = true; document.dispatchEvent(new KeyboardEvent('keydown', { code: key, key: key === 'Space' ? ' ' : 'e', bubbles: true })); setTimeout(() => document.dispatchEvent(new KeyboardEvent('keyup', { code: key, bubbles: true })), 80); } requestAnimationFrame(tick); }
    else if (!seen) requestAnimationFrame(tick); else { const caio = g.entities.find((e) => e.name === 'Caio'); window.__brJump = { st, caio: caio ? b.st(caio.id) : '?', sentKey: sent, js: b.jumpSent, wire: window.__brjSent, T: g.time }; } }; tick(); }, key);
  await until(p, () => !!window.__brJump, 120000);
  return G(p, () => window.__brJump);
}
await test(A, { op: 'replane', s: 20 }); // SwiftShader demora pra carregar a ilha nas 3 abas: o avião volta e espera
await focus(A); await focus(B); // pointer lock: sem ele o jogo fica pausado e a tecla não vale
console.log('estado antes do salto', await G(A, () => window.__docao.state), await G(B, () => window.__docao.state));
const [ja, jb] = await Promise.all([jumpWith(A, 'Space'), jumpWith(B, 'KeyE')]);
ok(await until(C, () => window.__docao.br.st(window.__docao.online.myId) !== 'plane', 90000), 'Caio ficou no avião e foi ejetado no fim da rota');
// verdade do servidor: quando cada um saiu do avião (o Caio, ejetado no fim da rota, sai bem depois)
await G(A, () => { window.__brt = null; window.__docao.online.net.ws.addEventListener('message', (ev) => { if (typeof ev.data === 'string' && ev.data.includes('"brt"')) { const m = JSON.parse(ev.data); const f = (m.ev || []).find((x) => x[0] === 'brt'); if (f) window.__brt = f[1]; } }); });
await test(A, { op: 'info' }); await until(A, () => !!window.__brt, 15000);
const brt = await G(A, () => window.__brt) || []; const air = (id) => { const r = brt.find((x) => x[0] === id); return r ? r[2] : NaN; };
const [aId0, bId0, cId0] = [await idOf(A, 'Ana'), await idOf(A, 'Beto'), await idOf(A, 'Caio')];
console.log('salto Ana', JSON.stringify(ja), 'Beto', JSON.stringify(jb), 'servidor (id, estado, saiu em T):', JSON.stringify(brt));
ok(air(aId0) < air(cId0) - 1, `Ana saltou do avião com Espaço antes da ejeção (T ${air(aId0)} × Caio ${air(cId0)})`);
ok(air(bId0) < air(cId0) - 1, `Beto saltou do avião com E antes da ejeção (T ${air(bId0)} × Caio ${air(cId0)})`);
await wait(900); await snap(A, { path: `${SHOTS}/br-02-queda.png` });
ok(await until(A, () => { const g = window.__docao; return g.br.me().chute; }, 60000), 'paraquedas da Ana abriu (sozinho perto do chão)');
await snap(A, { path: `${SHOTS}/br-03-paraquedas.png` });
for (const [p, n] of [[A, 'Ana'], [B, 'Beto'], [C, 'Caio']]) ok(await until(p, () => window.__docao.br.st(window.__docao.online.myId) === 'ground', 90000), `${n} pousou`);
const kit = await G(A, () => window.__docao.player.slots.slice()); ok(kit[0] === kit[1], `começa só com a Pistolinha (slots ${kit})`);
// 3) arma da parede: teleporta pra mais próxima e aperta F
const gun = await G(A, () => { const g = window.__docao, p = g.player; let b = null, bd = 1e9; for (const x of g.groundGuns) { const d = Math.hypot(x.x - p.pos.x, x.z - p.pos.z); if (d < bd) { bd = d; b = x; } } return b && { id: b.id, w: b.w, x: b.x, y: b.y, z: b.z, n: g.groundGuns.length }; });
ok(!!gun && gun.n >= 10, `armas da parede no mapa (${gun && gun.n})`);
await G(A, (q) => { const g = window.__docao, p = g.player, o = g.online; p.pos.set(q.x, q.y, q.z); p.vel.set(0, 0, 0); o.net.send({ t: 'u', sq: p.sq, tp: 1, p: [q.x, q.y, q.z], v: [0, 0, 0], y: p.yaw, pi: 0, g: 1, w: p.weapon }); }, gun);
await wait(500); await focus(A); await A.keyboard.press('KeyF');
ok(await until(A, (w) => window.__docao.player.slots.includes(w), 15000, gun.w), `Ana pegou a arma da parede com F (slots ${await G(A, () => window.__docao.player.slots.slice())}, mirou na w${gun.w})`);
ok(await until(B, (id) => !window.__docao.groundGuns.some((g) => g.id === id), 5000, gun.id), 'a arma sumiu da parede pros outros (uma vez só)');
// 4) Beto morre → Gulag (sozinho na fila); Caio morre → duelo Beto × Caio no céu
const toZone = (p) => G(p, () => { const g = window.__docao, z = g.br.zone(g.time), p = g.player, o = g.online; const y = g.groundAt(z.cur.x, z.cur.z, 40); p.pos.set(z.cur.x, y, z.cur.z); p.vel.set(0, 0, 0); o.net.send({ t: 'u', sq: p.sq, tp: 1, p: [z.cur.x, y, z.cur.z], v: [0, 0, 0], y: p.yaw, pi: 0, g: 1, w: p.weapon }); });
await toZone(A); // o teste é lento: sem isso o gás pega a Ana na parede
const [aId, bId, cId] = [await idOf(A, 'Ana'), await idOf(A, 'Beto'), await idOf(A, 'Caio')];
await test(A, { op: 'soloWait', s: 60 });
await test(A, { op: 'kill', id: bId, by: aId });
ok(await until(B, () => window.__docao.br.st(window.__docao.online.myId) === 'gq', 5000), 'Beto caiu: vai pra arquibancada do Gulag');
ok(await G(B, () => !document.body.classList.contains('dead') && document.getElementById('deathpick').classList.contains('hidden')), 'sem tela de renascer no BR');
await wait(2600); await snap(B, { path: `${SHOTS}/br-04-arquibancada.png` });
await test(A, { op: 'kill', id: cId, by: aId });
ok(await until(B, () => { const g = window.__docao; return g.br.st(g.online.myId) === 'gf' && g.player.alive && g.player.pos.y > 80; }, 8000), 'Gulag: Beto nasce na arena no céu');
ok(await until(C, () => { const g = window.__docao; return g.br.st(g.online.myId) === 'gf' && g.player.alive; }, 8000), 'Gulag: Caio é o adversário');
const gw = await G(B, () => window.__docao.player.slots[0]), cw = await G(C, () => window.__docao.player.slots[0]); ok(gw === cw, `mesma arma pros dois no Gulag (w${gw})`);
await wait(1200); await snap(B, { path: `${SHOTS}/br-05-gulag.png` });
// 5) Beto vence (Caio com 1 de vida e o tempo acaba) → volta de paraquedas; Caio eliminado
await test(A, { op: 'hp', id: cId, hp: 1 }); await test(A, { op: 'fightEnd' });
ok(await until(B, () => { const g = window.__docao; const s = g.br.st(g.online.myId); return (s === 'air' || s === 'ground') && g.player.alive && g.player.pos.y < 60; }, 8000), 'Beto venceu o Gulag e voltou pra ilha de paraquedas');
ok(await until(C, () => window.__docao.br.st(window.__docao.online.myId) === 'out', 5000), 'Caio perdeu o Gulag: eliminado (espectador)');
ok(await until(C, () => document.querySelector('#brHud .br-tip').textContent.includes('Eliminado'), 4000), `Caio vê "Eliminado · 3º lugar" (${await G(C, () => document.querySelector('#brHud .br-tip').textContent)})`);
ok(await until(B, () => window.__docao.br.st(window.__docao.online.myId) === 'ground', 90000), 'Beto pousou de novo');
await toZone(A); await toZone(B);
// 6) zona: adianta o gás e confere o HUD
{ const left = await G(A, () => { const z = window.__docao.br.zone(window.__docao.time); return z.stage === 'wait' ? z.left : 0; }); await test(A, { op: 'zone', s: left + 3 }); }
ok(await until(A, () => document.querySelector('#brHud .br-zone').textContent.includes('fechando'), 4000), `gás fechando aparece no HUD (${await G(A, () => document.querySelector('#brHud .br-zone').textContent)})`);
// 7) Beto morre de novo: eliminado → Ana é a última de pé
await test(A, { op: 'kill', id: bId, by: aId });
for (const [p, n] of [[A, 'Ana'], [B, 'Beto'], [C, 'Caio']]) ok(await until(p, () => window.__docao.state === 'over', 12000), `${n}: partida acabou`);
const win = await G(B, () => document.getElementById('winner').textContent); ok(/Último Porco de Pé/.test(win) && win.includes('Ana'), `tela final: "${win}"`);
ok(await G(A, () => document.getElementById('winner').textContent.includes('Você é o Último Porco de Pé')), 'Ana vê que venceu');
const board = await G(C, () => [...document.querySelectorAll('.brboard tbody tr')].map((r) => r.textContent));
ok(board.length === 3 && board[0].startsWith('1º') && board[0].includes('Ana') && board[1].includes('Beto') && board[2].includes('Caio'), `colocação: ${board.join(' | ')}`);
await wait(800); await snap(C, { path: `${SHOTS}/br-06-fim.png` });
const errs = errors.filter((e) => !/favicon|WebSocket|ERR_|Failed to load resource|net::|AudioContext/.test(e));
ok(errs.length === 0, `sem erros no console (${errs.length})`); for (const e of errs.slice(0, 10)) console.log('  ', e.slice(0, 300));
await browser.close();
console.log(fails.length ? `${fails.length} FALHA(S)` : 'Tudo certo'); process.exit(fails.length ? 1 : 0);
