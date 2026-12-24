// Teste no navegador das estruturas complexas (DOC-18) na Ilha Pururuca (a Forja de Hefesto, mapa-vitrine, saiu em 23/12/2026).
// Precisa do servidor estático: npm run dev (porta 8124) ou SITE=http://localhost:PORTA/.
// Confere: card no seletor, mapa carrega sem erro, sólidos do cliente (world.js) = mapSolids do servidor (incluindo
// as alturas de canto do relevo), grafo dos bots, draw calls/triângulos (referência, swiftshader) e o jogador
// (física do cliente, main.js) sobe do túnel pela torre-caracol até a ponte, com a câmera suavizando os degraus.
// Também confere que nos mapas de sempre os sólidos do cliente continuam = mapSolids.
// Uso: node test-estruturas-browser.mjs   (SHOTS=pasta salva screenshots opcionais pra conferência)
import { chromium } from 'playwright';
import { mapSolids } from './shared/physics.js';
import { getMap, MAPS } from './maps.js';
const ID = 'ilha-pururuca';
let fails = 0; const ok = (c, msg) => { console.log((c ? 'OK    ' : 'FALHA ') + msg); if (!c) fails++; };
const errors = [];
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
await page.addInitScript((q) => { try { localStorage.setItem('docao.gfx', q); } catch (e) { /* sem storage */ } }, process.env.GFX || 'low');
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push('[pageerror] ' + e.message));
await page.goto(process.env.SITE || 'http://localhost:8124/', { waitUntil: 'load' });
await page.waitForFunction(() => window.__docao && window.__thumbsReady, null, { timeout: 120000 });
const ev = (f, a) => page.evaluate(f, a);
await page.waitForTimeout(800);
await ev(() => { const m = document.getElementById('passNewsModal'); if (m && !m.classList.contains('hidden')) document.getElementById('passNewsSkip')?.click(); });
await page.waitForTimeout(300);
await ev(() => { const m = document.getElementById('natalPocilgaModal'); if (m && !m.classList.contains('hidden')) document.getElementById('natalPocilgaOk')?.click(); });
await page.waitForTimeout(300);
const shot = async (n) => { if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${n}.png` }); };

await ev(() => document.getElementById('mapBtn').click()); await page.waitForTimeout(400);
const card = await ev((id) => { const c = document.querySelector(`#mapGrid .mapcard[data-map="${id}"]`); return c ? c.textContent.trim() : null; }, ID);
ok(!!card, `card no seletor de mapas: ${card}`);
await ev((id) => document.querySelector(`#mapGrid .mapcard[data-map="${id}"]`).click(), ID); await page.waitForTimeout(300);

await ev((id) => { const D = window.__docao; D.startGame(id); D.player.invulnUntil = 1e9; }, ID);
await page.waitForFunction(() => window.__docao.time > 0.3, null, { timeout: 60000 });
const box6 = (s) => [s.min.x, s.min.y, s.min.z, s.max.x, s.max.y, s.max.z].map((v) => +(+v).toFixed(3)).concat(s.ramp ? [JSON.stringify(s.ramp)] : []);
const info = await ev((f) => { const box6 = eval(f); const D = window.__docao; return { id: D.map.id, navMs: Math.round(D.navMs), nodes: D.nav.good.length, solids: D.solids.map(box6) }; }, box6.toString());
ok(info.id === ID, `partida abriu na ${info.id}`);
ok(info.navMs < 3000 && info.nodes > 1000, `grafo dos bots no navegador: ${info.nodes} nós em ${info.navMs} ms`);
const norm = (arr) => arr.map((s) => JSON.stringify(s)).sort().join('|');
const srvN = mapSolids(getMap(ID)).map(box6);
ok(info.solids.length === srvN.length && norm(info.solids) === norm(srvN), `sólidos do cliente = mapSolids do servidor, com relevo (${info.solids.length} × ${srvN.length})`);
ok(info.solids.filter((s) => s[6] && s[6].includes('hf')).length > 500, 'cliente recebeu as células de relevo (ramp.hf)');

// draw calls e triângulos por quadro (média de 10 quadros; swiftshader = só referência)
const perf = await ev(() => new Promise((res) => { const r = window.__docao.renderer; r.info.autoReset = false; r.info.reset(); let n = 0; const f = () => { if (++n < 11) return requestAnimationFrame(f); const o = { calls: Math.round(r.info.render.calls / 10), tris: Math.round(r.info.render.triangles / 10) }; r.info.autoReset = true; res(o); }; requestAnimationFrame(f); }));
console.log(`info  por quadro na Ilha (gráfico ${process.env.GFX || 'low'}): ${perf.calls} draw calls, ${perf.tris} triângulos`);
await shot('estruturas-ilha-jogo');

// jogador: do sopé sul do vulcão sobe a escada reta até a borda (12 m), com a física do cliente
await ev(() => {
  const D = window.__docao, p = D.player; D.entities.forEach((e) => { if (!e.isPlayer) e.frozen = true; });
  const [vx, vz] = D.map.layout.vulcao.at, pts = [[vx + 1, vz - 22], [vx + 1, vz - 11.5]];
  const W = window.__walk = { pi: 0, t0: D.time, done: false, ease: 0 };
  let top = 0; for (const so of D.solids) if (vx + 1 >= so.min.x && vx + 1 <= so.max.x && vz - 30 >= so.min.z && vz - 30 <= so.max.z && so.max.y < 10) top = Math.max(top, so.ramp && so.ramp.hf ? Math.max(...so.ramp.hf) : so.max.y);
  p.pos.set(vx + 1, top + 0.3, vz - 30); p.vel.set(0, 0, 0); p.pitch = 0; D.holdMove(true);
  const tick = () => {
    if (Math.hypot(pts[W.pi][0] - p.pos.x, pts[W.pi][1] - p.pos.z) < 0.3) { if (W.pi === pts.length - 1) { D.holdMove(false); W.done = true; W.ok = true; } else W.pi++; }
    if (!W.done && D.time - W.t0 > 90) { D.holdMove(false); W.done = true; W.ok = false; }
    W.ease = Math.max(W.ease, Math.abs(p.stepEase || 0));
    if (!W.done) { p.yaw = Math.atan2(-(pts[W.pi][0] - p.pos.x), -(pts[W.pi][1] - p.pos.z)); requestAnimationFrame(tick); }
    W.t = D.time - W.t0; W.x = p.pos.x; W.y = p.pos.y; W.z = p.pos.z;
  }; tick();
});
await page.waitForFunction(() => window.__walk.done, null, { timeout: 900000, polling: 500 });
const walk = await ev(() => { const W = window.__walk; return { ok: W.ok, t: W.t, ponto: W.pi + 1, x: W.x, y: W.y, z: W.z, ease: W.ease }; });
ok(walk.ok && Math.abs(walk.y - 12) < 0.4, `jogador subiu a escada sul até a borda do vulcão: ${JSON.stringify(Object.fromEntries(Object.entries(walk).map(([k, v]) => [k, typeof v === 'number' ? +v.toFixed(2) : v])))}`);
ok(walk.ease > 0.05 && walk.ease <= 0.6, `câmera suaviza o degrau (maior atraso ${walk.ease.toFixed(2)} m, some em ~0,1 s)`);
await shot('estruturas-ilha-borda');

// mapas de sempre: sólidos do cliente = servidor (as mudanças de relevo não mexem neles)
const others = [...MAPS.filter((m) => !m.heavy && !m.glb && m.id !== ID).slice(0, 6).map((m) => m.id), ...(MAPS.some((m) => m.id === 'ilha-pururuca') ? ['ilha-pururuca'] : [])]; // a Ilha entra quando a branch a tem (degraus de caixa: cliente = servidor)
for (const id of others) {
  const c = await ev(([id, f]) => { const box6 = eval(f); const D = window.__docao; D.toMenu(); D.startGame(id); return D.solids.map(box6); }, [id, box6.toString()]);
  const s = mapSolids(getMap(id)).map(box6);
  ok(c.length === s.length && norm(c) === norm(s), `${id}: sólidos do cliente = mapSolids (${c.length})`);
}
ok(errors.length === 0, `sem erros no console${errors.length ? ': ' + errors.slice(0, 5).join(' | ') : ''}`);
await browser.close();
console.log(fails ? `\n${fails} FALHA(S)` : '\nTUDO OK');
process.exit(fails ? 1 : 0);
