// Travadas pontuais (eventos) no meio da partida: explosão de granada (luz nova), Docão novo entrando na cena,
// e partida começada logo após abrir o site (miniaturas dos mapas ainda renderizando).
// Uso (raiz do repo): node tools/perf-events.mjs <rótulo> [query] [desktop|mobile]
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { chromium } from 'playwright';
const [label = 'run', query = '', device = 'desktop'] = process.argv.slice(2);
const OUT = process.env.OUT || '/workspace/perf-shooter/results'; mkdirSync(OUT, { recursive: true });
const PORT = Number(process.env.PORT || 8196), SITE = `http://127.0.0.1:${PORT}/`;
const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: process.cwd(), stdio: 'ignore' });
await sleep(700);
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-vsync', '--disable-frame-rate-limit'] });
const mobile = device === 'mobile';
const ctxOpts = mobile ? { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 720 } };
const q = new URLSearchParams(query); if (mobile) q.set('touch', '1');
const init = () => {
  localStorage.setItem('docao.name', 'Perf'); localStorage.setItem('docao.mode', 'dm');
  const P = window.__perf = { compile: 0, links: 0, del: 0 };
  for (const C of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) { if (!C) continue; const p = C.prototype;
    for (const n of ['compileShader', 'linkProgram', 'getProgramParameter', 'getShaderParameter', 'getProgramInfoLog', 'getShaderInfoLog']) { const f = p[n]; p[n] = function (...a) { const t = performance.now(); try { return f.apply(this, a); } finally { P.compile += performance.now() - t; } }; }
    const lp = p.linkProgram; p.linkProgram = function (...a) { P.links++; return lp.apply(this, a); };
    const dp = p.deleteProgram; p.deleteProgram = function (...a) { P.del++; return dp.apply(this, a); };
  }
};
const errs = [];
async function open(waitThumbs) {
  const ctx = await browser.newContext(ctxOpts); const page = await ctx.newPage(); page.on('pageerror', (e) => errs.push(e.message));
  await page.addInitScript(init);
  await page.goto(SITE + '?' + q.toString(), { waitUntil: 'load', timeout: 60000 });
  await page.waitForFunction(() => window.__docao && document.getElementById('playBtn'), null, { timeout: 60000 });
  if (waitThumbs) await page.waitForFunction(() => window.__thumbsReady, null, { timeout: 240000 });
  return { ctx, page };
}
// frames medidos depois de uma ação: maior frame, compilação e programas novos
const FRAMES = `async (n) => { const P = window.__perf; const c0 = P.compile, l0 = P.links, d0 = P.del; let last = performance.now(), max = 0, sum = 0;
  for (let i = 0; i < n; i++) { await new Promise((r) => requestAnimationFrame(r)); const now = performance.now(); max = Math.max(max, now - last); sum += now - last; last = now; }
  return { maxFrameMs: +max.toFixed(1), avgFrameMs: +(sum / n).toFixed(1), compileMs: +(P.compile - c0).toFixed(1), newPrograms: P.links - l0, deletedPrograms: P.del - d0 }; }`;
const res = { label, device, query };
// --- 1) eventos no meio da partida (miniaturas já prontas) ---
{
  const { ctx, page } = await open(true);
  await page.evaluate(async () => { document.getElementById('playBtn').click(); await new Promise((r) => { const w = () => (window.__docao.state === 'playing' ? r() : setTimeout(w, 20)); w(); }); });
  await page.evaluate(() => { const D = window.__docao; setInterval(() => { const p = D.player; if (p) { p.invulnUntil = 1e12; p.hp = 100; } }, 50); });
  await sleep(5000);
  const base = await page.evaluate(`(${FRAMES})(40)`); res.baseline40 = base;
  const burstAt = `(k) => { const D = window.__docao, c = D.camera.position, d = new D.camera.position.constructor(); D.camera.getWorldDirection(d); for (let i = 0; i < k; i++) D.fxBurst(c.x + d.x * 6 + i, c.y - 1, c.z + d.z * 6); }`;
  res.burst1 = await page.evaluate(`(async () => { (${burstAt})(1); return (${FRAMES})(12); })()`); await sleep(1500);
  res.burst2 = await page.evaluate(`(async () => { (${burstAt})(1); return (${FRAMES})(12); })()`); await sleep(1500);
  res.burstDouble = await page.evaluate(`(async () => { (${burstAt})(2); return (${FRAMES})(12); })()`); await sleep(1500);
  res.burstTriple = await page.evaluate(`(async () => { (${burstAt})(3); return (${FRAMES})(12); })()`); await sleep(1500);
  // 1ª troca para cada arma (1ª pessoa): o que compila na hora
  res.weaponSwitch = await page.evaluate(`(async () => { const D = window.__docao, fp = D.fpView, p = D.player; if (!fp || !p) return null; const P = window.__perf; const w0 = p.weapon;
    const c0 = P.compile, l0 = P.links; let max = 0, worst = -1;
    for (let i = 0; i < fp.guns.length; i++) { p.weapon = i; const f = await (${FRAMES})(2); if (f.maxFrameMs > max) { max = f.maxFrameMs; worst = i; } }
    p.weapon = w0; await (${FRAMES})(2); return { guns: fp.guns.length, compileMs: +(P.compile - c0).toFixed(1), newPrograms: P.links - l0, maxFrameMs: max, worstGun: worst }; })()`);
  await sleep(1000);
  // Docão novo entrando (jogador online chegando / bot novo): montagem do modelo + primeiro quadro
  res.joins = await page.evaluate(`(async () => { const { makeDocao } = await import('/docao.js'); const { SKINS } = await import('/skins.js'); const D = window.__docao, scene = D.camera.parent;
    const ids = SKINS.slice(1, 7).map((s) => s.id); const out = [];
    for (const id of ids) { const t = performance.now(); const m = makeDocao(id); const build = performance.now() - t; const c = D.camera.position, d = new c.constructor(); D.camera.getWorldDirection(d); m.group.position.set(c.x + d.x * 4, c.y - 1.6, c.z + d.z * 4); scene.add(m.group);
      const f = await (${FRAMES})(4); out.push({ id, buildMs: +build.toFixed(1), ...f }); await new Promise((r) => setTimeout(r, 300)); scene.remove(m.group); }
    const again = []; for (const id of ids) { const t = performance.now(); makeDocao(id); again.push(performance.now() - t); }
    return { first: out, rebuildAvgMs: +(again.reduce((a, b) => a + b, 0) / again.length).toFixed(1) }; })()`);
  await ctx.close();
}
// --- 2) partida começada logo após abrir (2 s depois do load): o que compila/apaga nos primeiros 12 s de jogo ---
{
  const { ctx, page } = await open(false);
  await sleep(2000);
  res.quickStart = await page.evaluate(`(async () => { const P = window.__perf; document.getElementById('playBtn').click(); const t = performance.now();
    await new Promise((r) => { const w = () => (window.__docao.state === 'playing' ? r() : setTimeout(w, 20)); w(); }); const startMs = performance.now() - t;
    await (${FRAMES})(3); const f = await (async () => { const c0 = P.compile, l0 = P.links, d0 = P.del, t0 = performance.now(); let last = t0, max = 0, n = 0, over = 0; while (performance.now() - t0 < 12000) { await new Promise((r) => requestAnimationFrame(r)); const now = performance.now(); const dt = now - last; max = Math.max(max, dt); n++; last = now; } return { frames: n, maxFrameMs: +max.toFixed(1), compileMs: +(P.compile - c0).toFixed(1), newPrograms: P.links - l0, deletedPrograms: P.del - d0 }; })();
    return { startMs: Math.round(startMs), thumbsReadyDuringPlay: !!window.__thumbsReady, ...f }; })()`);
  await ctx.close();
}
res.errors = errs.slice(0, 5);
await browser.close(); srv.kill();
writeFileSync(`${OUT}/events-${label}-${device}.json`, JSON.stringify(res, null, 1));
console.log(JSON.stringify(res, null, 1));
