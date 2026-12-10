// Versão online de perf-frames.mjs: cria sala no servidor local (wrangler dev) com bots, joga e cruza travadas com mensagens do servidor.
// Uso: node tools/perf-online.mjs <rótulo> [query] [desktop|mobile] [segundos] [ws://127.0.0.1:8787]
// Mede travadas do cliente (frame a frame): tempo de frame, frames longos, compilação de shader, upload de textura,
// mensagens do servidor por frame e coletas de lixo (queda do heap). Mesmo roteiro para comparar antes/depois.
// Uso (raiz do repo): node tools/perf-frames.mjs <rótulo> [query] [desktop|mobile] [segundos] [server ws]
//   ex.: node tools/perf-frames.mjs v2 "" desktop 25      ·   node tools/perf-frames.mjs antigo "v2=0&sculpt=0&cara=0"
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { chromium } from 'playwright';
const [label = 'run', query = '', device = 'desktop', secsArg = '25', server = 'ws://127.0.0.1:8787'] = process.argv.slice(2);
const SECS = +secsArg; const OUT = process.env.OUT || '/workspace/perf-shooter/results';
mkdirSync(OUT, { recursive: true });
const PORT = Number(process.env.PORT || 8193), SITE = `http://127.0.0.1:${PORT}/`;
const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: process.cwd(), stdio: 'ignore' });
await sleep(700);
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-vsync', '--disable-frame-rate-limit', '--enable-precise-memory-info', '--js-flags=--expose-gc'] });
const mobile = device === 'mobile';
const ctx = await browser.newContext(mobile ? { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 720 } });
const page = await ctx.newPage();
const errs = []; page.on('pageerror', (e) => errs.push(e.message));
await page.addInitScript(() => {
  localStorage.setItem('docao.name', 'Perf'); localStorage.setItem('docao.mode', 'dm'); localStorage.setItem('docao.tutorialSeen', '1');
  const P = window.__perf = { cur: { gl: 0, compile: 0, tex: 0, buf: 0, ws: 0, wsBytes: 0, wsMs: 0 }, programs: 0, links: [] };
  const wrap = (proto, name, key) => { const f = proto[name]; if (!f) return; proto[name] = function (...a) { const t = performance.now(); try { return f.apply(this, a); } finally { const d = performance.now() - t; P.cur[key] += d; P.cur.gl += d; } }; };
  for (const C of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) { if (!C) continue; const p = C.prototype;
    for (const n of ['compileShader', 'linkProgram', 'getProgramParameter', 'getShaderParameter', 'getProgramInfoLog', 'getShaderInfoLog']) wrap(p, n, 'compile');
    for (const n of ['texImage2D', 'texSubImage2D', 'texStorage2D', 'generateMipmap']) wrap(p, n, 'tex');
    for (const n of ['bufferData', 'bufferSubData']) wrap(p, n, 'buf');
    const lp = p.linkProgram; p.linkProgram = function (...a) { P.programs++; P.links.push(performance.now()); return lp.apply(this, a); };
  }
  // mensagens do servidor: conta e cronometra o handler (onmessage)
  const d = Object.getOwnPropertyDescriptor(WebSocket.prototype, 'onmessage');
  Object.defineProperty(WebSocket.prototype, 'onmessage', { set(fn) { d.set.call(this, fn && function (ev) { const t = performance.now(); try { return fn.call(this, ev); } finally { P.cur.ws++; P.cur.wsBytes += (ev.data && ev.data.length) || 0; if (typeof ev.data === 'string' && ev.data.startsWith('{"t":"s"')) (P.snaps || (P.snaps = [])).push(t); P.cur.wsMs += performance.now() - t; } }); }, get() { return d.get.call(this); } });
});
const q = new URLSearchParams(query); if (mobile) q.set('touch', '1'); if (server) q.set('server', server);
const t0 = Date.now();
await page.goto(SITE + '?' + q.toString(), { waitUntil: 'load', timeout: 60000 });
await page.waitForFunction(() => window.__docao && document.getElementById('playBtn'), null, { timeout: 60000 });
const loadMs = Date.now() - t0;
await sleep(1500);
const progMenu = await page.evaluate(() => window.__perf.programs);
// mesmo roteiro: mata-mata, 6 bots, mapa padrão, jogador imortal girando a câmera
const startMs = await page.evaluate(async () => {
  const s = document.getElementById('botCount'); s.value = '6'; s.dispatchEvent(new Event('change'));
  const P = window.__perf; P.frames = []; P.long = [];
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) P.long.push({ t: e.startTime, d: e.duration }); }).observe({ type: 'longtask', buffered: false }); } catch (e) { /* */ }
  let last = performance.now();
  const loop = () => { const now = performance.now(); const c = P.cur; P.frames.push({ t: now, dt: now - last, gl: c.gl, compile: c.compile, tex: c.tex, buf: c.buf, ws: c.ws, wsBytes: c.wsBytes, wsMs: c.wsMs, heap: performance.memory ? performance.memory.usedJSHeapSize : 0, prog: P.programs, st: window.__docao.state });
    last = now; P.cur = { gl: 0, compile: 0, tex: 0, buf: 0, ws: 0, wsBytes: 0, wsMs: 0 }; P.raf = requestAnimationFrame(loop); };
  P.raf = requestAnimationFrame(loop);
  const until = (fn) => new Promise((r) => { const w = () => (fn() ? r() : setTimeout(w, 30)); w(); });
  document.getElementById('onlineBtn').click(); await new Promise((r) => setTimeout(r, 400));
  const sel = (id, v) => { const e = document.getElementById(id); if (e) { e.value = v; e.dispatchEvent(new Event('change')); } };
  sel('roomMap', 'arena'); sel('roomMax', '8'); sel('roomBots', '1');
  document.getElementById('createBtn').click();
  await until(() => window.__docao.online && window.__docao.online.myId > 0); await new Promise((r) => setTimeout(r, 1500));
  const t = performance.now(); P.clickAt = t;
  document.getElementById('startOnline').click();
  await until(() => window.__docao.state === 'playing');
  return performance.now() - t;
});
await page.evaluate(([secs, burstEvery]) => { const D = window.__docao; const t0 = performance.now(); let nextB = burstEvery ? 2000 : Infinity, nb = 0; window.__perf.bursts = [];
  const spin = () => { const p = D.player; const el = performance.now() - t0; if (p) { p.invulnUntil = 1e12; p.hp = 100; p.yaw = (el / 1000) * 0.9; }
    // granada explodindo na frente da câmera a cada N s (1, depois 2 juntas, depois 3): o evento que trocava o número de luzes
    if (el > nextB && D.fxBurst && D.state === 'playing') { const c = D.camera.position, d = new c.constructor(); D.camera.getWorldDirection(d); const k = 1 + (nb++ % 3); for (let i = 0; i < k; i++) D.fxBurst(c.x + d.x * 6 + i, c.y - 1, c.z + d.z * 6); window.__perf.bursts.push(performance.now()); nextB += burstEvery * 1000; }
    if (el < secs * 1000 + 500) setTimeout(spin, 16); }; spin(); }, [SECS, +(process.env.BURST || 0)]);
await sleep(SECS * 1000);
await page.screenshot({ path: `${OUT}/online-${label}-${device}.png` });
const raw = await page.evaluate(() => { cancelAnimationFrame(window.__perf.raf); const D = window.__docao; const R = D.renderer;
  return { snaps: window.__perf.snaps || [], bursts: window.__perf.bursts, frames: window.__perf.frames, long: window.__perf.long, clickAt: window.__perf.clickAt, programsEnd: window.__perf.programs, info: { calls: R.info.render.calls, tris: R.info.render.triangles, geos: R.info.memory.geometries, texs: R.info.memory.textures, programs: R.info.programs.length }, gfx: D.gfx, ents: D.entities.length }; });
await browser.close(); srv.kill();
// ---- análise ----
const play = raw.frames.filter((f) => f.st === 'playing');
const warm = play.slice(0, 1); const wt = warm.length ? warm[0].t : 0;
const steady = play.filter((f) => f.t > wt + 3000); // após 3 s de jogo
const sorted = (a) => a.slice().sort((x, y) => x - y); const pct = (a, p) => { const s = sorted(a); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * p))] : 0; };
const sum = (a, k) => a.reduce((s, f) => s + f[k], 0);
const summarize = (arr) => { const dts = arr.map((f) => f.dt); const med = pct(dts, 0.5);
  const hitch = arr.filter((f) => f.dt > Math.max(50, med * 2));
  let gcs = 0, gcBytes = 0; for (let i = 1; i < arr.length; i++) { const dd = arr[i - 1].heap - arr[i].heap; if (dd > 1.5e6) { gcs++; gcBytes += dd; } }
  const dur = arr.length ? (arr[arr.length - 1].t - arr[0].t) / 1000 : 1;
  return { frames: arr.length, fps: +(arr.length / dur).toFixed(1), medMs: +med.toFixed(1), p95Ms: +pct(dts, 0.95).toFixed(1), p99Ms: +pct(dts, 0.99).toFixed(1), maxMs: +Math.max(0, ...dts).toFixed(1),
    hitches: hitch.length, hitchesWithCompile: hitch.filter((f) => f.compile > 5).length, hitchesWithTex: hitch.filter((f) => f.tex > 5).length, hitchesWithWs: hitch.filter((f) => f.ws > 0).length,
    compileMs: +sum(arr, 'compile').toFixed(1), texMs: +sum(arr, 'tex').toFixed(1), bufMs: +sum(arr, 'buf').toFixed(1), newPrograms: arr.length ? arr[arr.length - 1].prog - arr[0].prog : 0,
    wsMsgs: sum(arr, 'ws'), wsKBps: +(sum(arr, 'wsBytes') / 1024 / dur).toFixed(1), wsHandlerMs: +sum(arr, 'wsMs').toFixed(1), gcDrops: gcs, gcMBps: +(gcBytes / 1e6 / dur).toFixed(2) }; };
const pre = raw.frames.filter((f) => f.t >= raw.clickAt && f.st !== 'playing');
const firstSec = play.filter((f) => f.t <= wt + 3000);
const nearBurst = (raw.bursts || []).map((b) => play.filter((f) => f.t >= b && f.t < b + 1000)).filter((a) => a.length);
const burstStats = nearBurst.length ? { n: nearBurst.length, maxMsAfterBurst: +Math.max(...nearBurst.map((a) => Math.max(...a.map((f) => f.dt)))).toFixed(1), medMaxMsAfterBurst: +pct(nearBurst.map((a) => Math.max(...a.map((f) => f.dt))), 0.5).toFixed(1), compileMsAfterBursts: +nearBurst.reduce((s, a) => s + sum(a, 'compile'), 0).toFixed(1) } : null;
const sn = (raw.snaps || []).filter((t) => t > wt + 3000); const gaps = sn.slice(1).map((t, i) => t - sn[i]);
const hitchF = steady.filter((f) => f.dt > Math.max(50, pct(steady.map((x) => x.dt), 0.5) * 2));
const snapStats = { n: sn.length, gapMedMs: +pct(gaps, 0.5).toFixed(1), gapP99Ms: +pct(gaps, 0.99).toFixed(1), gapMaxMs: +Math.max(0, ...gaps).toFixed(1), gapsOver150: gaps.filter((g) => g > 150).length,
  shareFramesWithMsg: +(steady.filter((f) => f.ws > 0).length / Math.max(1, steady.length)).toFixed(2), shareHitchesWithMsg: +(hitchF.filter((f) => f.ws > 0).length / Math.max(1, hitchF.length)).toFixed(2), handlerMsPerMsgAvg: +(sum(steady, 'wsMs') / Math.max(1, sum(steady, 'ws'))).toFixed(2), handlerMaxMsInFrame: +Math.max(0, ...steady.map((f) => f.wsMs)).toFixed(1) };
const res = { label, device, query, server: snapStats, bursts: burstStats, loadMs, startMs: Math.round(startMs), programsAtMenu: progMenu, programsEnd: raw.programsEnd, startFreezeMaxMs: +Math.max(0, ...pre.map((f) => f.dt), 0).toFixed(1),
  first3s: summarize(firstSec), steady: summarize(steady), longtasks: raw.long.length, longtaskMs: Math.round(raw.long.reduce((s, l) => s + l.d, 0)), info: raw.info, gfx: raw.gfx, ents: raw.ents, errors: errs.slice(0, 5),
  topHitches: steady.concat(firstSec).sort((a, b) => b.dt - a.dt).slice(0, 8).map((f) => ({ atS: +((f.t - wt) / 1000).toFixed(2), dt: +f.dt.toFixed(1), compile: +f.compile.toFixed(1), tex: +f.tex.toFixed(1), buf: +f.buf.toFixed(1), ws: f.ws })) };
writeFileSync(`${OUT}/online-${label}-${device}.json`, JSON.stringify(res, null, 1));
console.log(JSON.stringify(res));
