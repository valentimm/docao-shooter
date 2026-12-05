// Prints do visual de um mapa nos mesmos ângulos (antes/depois). Câmera livre via window.__cam.
// uso: SITE=http://localhost:8431/ OUT=/tmp/shots TAG=antes node tools/shot-visual.mjs [mapa] [query extra]
import { chromium } from 'playwright';
const SITE = process.env.SITE || 'http://localhost:8124/';
const OUT = process.env.OUT || 'screenshots', TAG = process.env.TAG || 'shot';
const id = process.argv[2] || 'x1-curral', extra = process.argv[3] || '';
const V = { // [câmera x,y,z, alvo x,y,z]
  'x1-curral': {
    '1-visao-geral': [0, 15, 16.5, 0, 0, 0.5],
    '2-spawn-oeste': [-9.2, 1.62, -2.2, 0, 0.9, 0.3],
    '3-caixote-meio': [-3.6, 2.1, -4.4, 0, 0.7, 0],
    '4-canto-barril': [3.2, 2.0, 1.2, 7.2, 0.6, 5.4],
    '5-lateral-baixa': [0.5, 1.4, 8.0, -1.5, 0.9, -4],
  },
};
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; page.on('pageerror', (e) => errs.push(e.message));
await page.goto(SITE + extra, { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction(() => !!window.__docao, null, { timeout: 120000 }); await page.waitForTimeout(1500);
await page.evaluate((id) => { const D = window.__docao; window.__cam = null; D.startGame(id); D.player.invulnUntil = 1e9; D.player.pos.set(0, -50, 0); D.entities.forEach((e) => { if (!e.isPlayer) { e.frozen = true; } }); document.getElementById('hud').style.visibility = 'hidden'; const st = document.createElement('style'); st.textContent = '* { visibility: hidden !important } #game { visibility: visible !important }'; document.head.appendChild(st); }, id);
// bots fixos nos mesmos lugares em todas as rodadas (escala)
await page.evaluate(() => { const D = window.__docao; const spots = [[-2.6, 5.4, 2.6], [5.6, -1.2, -2.4]]; let k = 0; D.entities.forEach((e) => { if (e.isPlayer) return; const s = spots[k++]; if (s) { e.pos.set(s[0], 0, s[1]); e.yaw = s[2]; if (e.vel) e.vel.set(0, 0, 0); } else e.pos.set(0, -80, 0); }); });
for (const [nome, a] of Object.entries(V[id])) {
  await page.evaluate((a) => { window.__cam = { p: a.slice(0, 3), t: a.slice(3, 6), fov: 70 }; }, a); await page.waitForTimeout(1600);
  const f = `${OUT}/${TAG}-${nome}.png`; await page.screenshot({ path: f }); console.log(f);
}
const stats = await page.evaluate(() => { const r = window.__docao.renderer.info.render; return { calls: r.calls, tris: r.triangles }; });
console.log('render.info (último quadro):', JSON.stringify(stats));
console.log(errs.length ? 'ERROS: ' + errs.join(' | ') : 'sem erros'); await browser.close();
