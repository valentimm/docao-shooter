// Teste no navegador da Ilha Pururuca (precisa do servidor: npm run dev; SITE=http://localhost:8123/ por padrão).
// Confere: card no seletor de mapas, mapa carrega sem erro, sólidos do cliente = mapSolids do servidor (shared/physics.js),
// modelos GLB instanciados, grafo dos bots monta (tempo), FPS aproximado (headless/swiftshader: só referência) e o jogador anda do spawn até a cratera.
// Uso: node test-ilha-pururuca-browser.mjs   (SHOTS=pasta salva screenshots opcionais pra conferência; por padrão não salva)
import { chromium } from 'playwright';
import { mapSolids } from './shared/physics.js';
import { getMap } from './maps.js';
const ID = 'ilha-pururuca';
let fails = 0; const ok = (c, msg) => { console.log((c ? 'OK    ' : 'FALHA ') + msg); if (!c) fails++; };
const errors = [];
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const VW = +(process.env.VW || 1280), VH = Math.round(VW * 9 / 16);
const page = await browser.newPage({ viewport: { width: VW, height: VH } });
await page.addInitScript((q) => { try { localStorage.setItem('docao.gfx', q); } catch (e) { /* sem storage */ } }, process.env.GFX || 'low');
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push('[pageerror] ' + e.message));
await page.goto(process.env.SITE || 'http://localhost:8123/', { waitUntil: 'load' });
await page.waitForFunction(() => window.__docao && window.__thumbsReady, null, { timeout: 120000 });
const ev = (f, a) => page.evaluate(f, a);
await page.waitForTimeout(800);
await ev(() => { const m = document.getElementById('passNewsModal'); if (m && !m.classList.contains('hidden')) document.getElementById('passNewsSkip')?.click(); }); // fecha o aviso do passe se aparecer
await page.waitForTimeout(300);
const shot = async (n) => { if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${n}.png` }); };

// ---- seletor de mapas ----
await page.click('#mapBtn'); await page.waitForTimeout(400);
const card = await ev((id) => { const c = document.querySelector(`#mapGrid .mapcard[data-map="${id}"]`); return c ? c.textContent.trim() : null; }, ID);
ok(!!card, `card no seletor de mapas: ${card}`);
await shot('ilha-menu');
await page.click(`#mapGrid .mapcard[data-map="${ID}"]`); await page.waitForTimeout(300);
ok(await ev(() => localStorage.getItem('docao.map')) === ID, 'escolher o card salva o mapa (docao.map)');

// ---- partida ----
await ev((id) => { const D = window.__docao; D.startGame(id); D.player.invulnUntil = 1e9; }, ID);
await page.waitForFunction(() => window.__docao.time > 0.3, null, { timeout: 60000 });
const box6 = (s) => [s.min.x, s.min.y, s.min.z, s.max.x, s.max.y, s.max.z].map((v) => +(+v).toFixed(3)).concat(s.ramp ? [JSON.stringify(s.ramp)] : []);
const info = await ev((f) => { const box6 = eval(f); const D = window.__docao; return { id: D.map.id, state: D.state, navMs: Math.round(D.navMs), nodes: D.nav.good.length, solids: D.solids.map(box6), raw: JSON.stringify(D.solids.slice(0, 1)) }; }, box6.toString());
ok(info.id === ID, `partida abriu na ${info.id} (estado ${info.state})`);
ok(info.navMs < 5000 && info.nodes > 1200, `grafo dos bots no navegador: ${info.nodes} nós em ${info.navMs} ms`);
const srv = mapSolids(getMap(ID));
const norm = (arr) => arr.map((s) => JSON.stringify(s)).sort().join('|');
const srvN = srv.map(box6);
ok(info.solids.length === srv.length && norm(info.solids) === norm(srvN), `sólidos do cliente = mapSolids do servidor (${info.solids.length} × ${srv.length}; ex.: ${info.raw.slice(0, 90)})`);

// ---- modelos GLB: todos carregados e instanciados (1 InstancedMesh por parte de cada GLB, não por cópia) ----
await page.waitForFunction(() => { let h = null; window.__docao.entities.find((e) => e.model && e.model.group.parent).model.group.parent.traverse((o) => { if (o.name === 'blockModels') h = o; }); return h && h.children.some((c) => c.isInstancedMesh); }, null, { timeout: 60000 });
await page.waitForTimeout(1500);
const mdl = await ev(() => { let h = null; window.__docao.entities.find((e) => e.model && e.model.group.parent).model.group.parent.traverse((o) => { if (o.name === 'blockModels') h = o; }); const ims = h.children.filter((c) => c.isInstancedMesh); const srcs = new Set(window.__docao.map.models.map((m) => m.src)); return { meshes: ims.length, copies: window.__docao.map.models.length, srcs: srcs.size, tris: ims.reduce((a, m) => a + (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3 * m.count, 0) }; });
ok(mdl.meshes > 0 && mdl.meshes < mdl.copies, `modelos instanciados: ${mdl.copies} cópias de ${mdl.srcs} GLB em ${mdl.meshes} InstancedMesh (${Math.round(mdl.tris)} triângulos)`);

// ---- FPS aproximado com bots jogando ----
const fps = await ev(() => new Promise((res) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else res(n / ((performance.now() - t0) / 1000)); }; requestAnimationFrame(f); }));
console.log(`info  FPS aproximado (headless, swiftshader, ${VW}×${VH}, gráfico ${process.env.GFX || 'low'}): ${fps.toFixed(1)}`);
await shot('ilha-jogo');

// ---- jogador anda do spawn (-20,-30) até a cratera pelo lado sul/oeste ----
await ev(() => {
  const D = window.__docao, p = D.player; D.entities.forEach((e) => { if (!e.isPlayer) e.frozen = true; });
  const pts = [[0, -20], [0, -8.5], [-11, -8.5], [-11, -1.6], [-11, 5.6], [-7.5, 5.6], [-7.5, 2]];
  const W = window.__walk = { pi: 0, t0: D.time, done: false };
  p.pos.set(-14, 0.1, -15); p.vel.set(0, 0, 0); p.pitch = 0; D.holdMove(true);
  const tick = () => {
    if (Math.hypot(pts[W.pi][0] - p.pos.x, pts[W.pi][1] - p.pos.z) < 0.45) { if (W.pi === pts.length - 1) { D.holdMove(false); W.done = true; W.ok = true; } else W.pi++; }
    if (!W.done && D.time - W.t0 > 60) { D.holdMove(false); W.done = true; W.ok = false; }
    if (!W.done) { p.yaw = Math.atan2(-(pts[W.pi][0] - p.pos.x), -(pts[W.pi][1] - p.pos.z)); requestAnimationFrame(tick); }
    W.t = D.time - W.t0; W.x = p.pos.x; W.y = p.pos.y; W.z = p.pos.z;
  }; tick();
});
await page.waitForFunction(() => window.__walk.done, null, { timeout: 900000, polling: 500 });
const walk = await ev(() => { const W = window.__walk; return { ok: W.ok, t: W.t, ponto: W.pi + 1, x: W.x, y: W.y, z: W.z }; });
ok(walk.ok && Math.abs(walk.y - 8) < 0.3, `jogador andou do spawn até a cratera: ${JSON.stringify(Object.fromEntries(Object.entries(walk).map(([k, v]) => [k, typeof v === 'number' ? +v.toFixed(1) : v])))}`);
await shot('ilha-cratera');
ok(errors.length === 0, `sem erros no console${errors.length ? ': ' + errors.slice(0, 5).join(' | ') : ''}`);
await browser.close();
console.log(fails ? `\n${fails} FALHA(S)` : '\nTUDO OK');
process.exit(fails ? 1 : 0);
