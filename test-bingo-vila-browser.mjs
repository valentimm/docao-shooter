// Bingo na Vila (local) no navegador: entra no Quartel, abre o BINGO, conduz uma rodada, marca a cartela, vê o telão.
// Uso: node tools/serve-dev.mjs 8643  +  flock /tmp/docao-browser.lock node test-bingo-vila-browser.mjs [site] [webkit|chromium] [pastaPrints]
import { webkit, chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const SITE = process.argv[2] || 'http://127.0.0.1:8643/', ENGINE = process.argv[3] || 'webkit', OUT = process.argv[4] || '/workspace/docao-bingo-vila/shots';
mkdirSync(OUT, { recursive: true });
const fails = []; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + m); if (!c) fails.push(m); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = ENGINE === 'chromium' ? await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }) : await webkit.launch();
const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
const errs = []; page.on('pageerror', (e) => errs.push(e.message));
await page.addInitScript(() => { localStorage.setItem('docao.name', 'João'); localStorage.setItem('docao.gfx', 'low'); if (!sessionStorage.getItem('bvtest')) { localStorage.removeItem('docao.bingo.vila'); sessionStorage.setItem('bvtest', '1'); } });
await page.goto(SITE, { waitUntil: 'load', timeout: 120000 }); await wait(2500);
const dismiss = async () => { for (let i = 0; i < 20; i++) { const open = await page.evaluate(() => { let any = false; for (const m of document.querySelectorAll('.overlay:not(.hidden)')) { const b = m.querySelector('button'); if (b) { b.click(); any = true; } } return any; }); if (!open && i > 6) break; await wait(500); } };
const G = (fn, a) => page.evaluate(fn, a);
const until = async (fn, ms = 30000, a) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await page.evaluate(fn, a).catch(() => false)) return true; await wait(250); } return false; };
const game = () => G(() => window.__bingoVila.S.game);

await dismiss(); await page.click('#quartelBtn');
ok(await until(() => window.__docao && window.__docao.state === 'playing' && window.__quartel && window.__quartel.on, 90000), 'entrou no Quartel');
await wait(2000);
ok(await G(() => { const b = document.getElementById('qBingoBtn'); return !!b && b.getClientRects().length > 0; }), 'botão BINGO aparece no HUD da Vila');
await page.click('#qBingoBtn'); await wait(500);
ok(await G(() => !document.getElementById('bingoVila').classList.contains('hidden')), 'BINGO abre a mesa de bingo');
let g = await game();
ok(g.cards.length === 1 && g.cards[0].name === 'João', 'cada jogador ganha a própria cartela (' + g.cards.map((c) => c.name).join(',') + ')');
await page.screenshot({ path: OUT + '/1-telao-inicio.png' });

// condução: cartelas extras, modo linha
await page.click('[data-bv-tab="conducao"]'); await wait(200);
await page.fill('#bvNames', 'Ana\nPelosi');
await page.click('[data-bv="addCards"]'); await wait(200);
g = await game(); ok(g.cards.length === 3, 'condutor gera cartelas por nome (' + g.cards.length + ')');
await page.click('[data-bv="mode"][data-mode="line"]'); await wait(200);
g = await game(); ok(g.mode === 'line', 'modo Linha');
await page.screenshot({ path: OUT + '/2-conducao.png' });

// sortear → pendente só pro condutor → revelar
await page.click('[data-bv="draw"]'); await wait(200);
g = await game(); ok(g.pending != null && g.drawn.length === 0, 'sortear deixa o número pendente (' + g.pending + ')');
ok(await G(() => !!document.querySelector('.bv-pending')), 'condutor vê o pendente "Só você está vendo"');
await page.click('[data-bv="reveal"]'); await wait(300);
g = await game(); ok(g.drawn.length === 1 && g.pending == null, 'revelar coloca o número no jogo (' + g.last + ')');

// minha cartela: marcação manual
await page.click('[data-bv-tab="cartela"]'); await wait(300);
const mine = g.cards.find((c) => c.name === 'João');
// força um número da minha cartela
const target = mine.numbers.find((n) => n != null && !g.drawn.includes(n));
await G((n) => { window.__bingoVila.dispatch({ t: 'draw', number: n }); window.__bingoVila.dispatch({ t: 'reveal' }); }, target);
await wait(200);
await page.click('[data-bv="cell"][data-n="' + target + '"]'); await wait(200);
g = await game(); ok(g.cards.find((c) => c.name === 'João').marks.includes(target), 'toque marca número sorteado na minha cartela');
const notDrawn = mine.numbers.find((n) => n != null && !g.drawn.includes(n));
await page.click('[data-bv="cell"][data-n="' + notDrawn + '"]'); await wait(200);
g = await game(); ok(!g.cards.find((c) => c.name === 'João').marks.includes(notDrawn), 'número que não saiu não marca');
await page.screenshot({ path: OUT + '/3-cartela.png' });
// 3 toques no centro: automática
for (let i = 0; i < 3; i++) { await G(() => document.querySelector('[data-bv="egg"]').click()); await wait(80); }
g = await game(); ok(g.cards.find((c) => c.name === 'João').autoMark === true, '3 toques no centro ligam a marcação automática');

// linha completa com automática → bingo
await G(() => { for (const c of window.__bingoVila.S.game.cards) if (!c.autoMark) window.__bingoVila.dispatch({ t: 'automark', cardId: c.id, autoMark: true }); });
const row = mine.numbers.slice(0, 5);
for (const n of row) { await G((n) => { const S = window.__bingoVila.S; if (S.game.drawn.includes(n) || (S.game.tiebreak && S.game.tiebreak.status !== 'resolved')) return; window.__bingoVila.dispatch({ t: 'draw', number: n }); window.__bingoVila.dispatch({ t: 'reveal' }); }, n); }
await wait(300);
const st = await G(() => document.querySelector('.bv-status') && document.querySelector('.bv-status').textContent);
console.log('   status da cartela:', st, 'desempate:', JSON.stringify((await game()).tiebreak && (await game()).tiebreak.status));
await page.click('[data-bv-tab="telao"]'); await wait(1200);
await page.screenshot({ path: OUT + '/4-telao.png' });
ok(await G(() => document.querySelectorAll('.bv-bn.on').length === window.__bingoVila.S.game.drawn.length), 'telão marca os números sorteados no painel');

// reação e som
await page.click('[data-bv="react"][data-id="clap"]'); await wait(300);
ok(await G(() => document.querySelectorAll('.bv-react').length > 0), 'reação com emoji sobe na tela');

// Esc fecha e as teclas não andam com o bingo aberto
await page.keyboard.press('Escape'); await wait(300);
ok(await G(() => document.getElementById('bingoVila').classList.contains('hidden') && window.__quartel.on), 'Esc fecha o bingo e continua na Vila');
// persistência
await page.reload({ waitUntil: 'load' }); await wait(2500);
await dismiss();
await dismiss(); await page.click('#quartelBtn'); await until(() => window.__quartel && window.__quartel.on, 90000); await wait(1500);
await page.click('#qBingoBtn'); await wait(400);
g = await game(); ok(g.cards.length === 3 && g.drawn.length > 0, 'o bingo continua depois de recarregar (guardado no navegador)');
ok(errs.length === 0, 'sem erros de página' + (errs.length ? ': ' + errs.join(' | ') : ''));
await browser.close();
console.log(fails.length ? fails.length + ' FALHA(S)' : 'TUDO OK');
process.exit(fails.length ? 1 : 0);
