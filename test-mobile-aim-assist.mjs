// Teste rápido da assistência de mira do celular (emulação de toque). Uso: SITE=http://localhost:8124/ node test-mobile-aim-assist.mjs
import { chromium } from 'playwright';
const SITE = process.env.SITE || 'http://localhost:8124/';
const ok = (c, m) => { console.log((c ? 'OK   ' : 'FALHA ') + m); if (!c) process.exitCode = 1; };
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function session(touch) {
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: touch, isMobile: touch, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p);
  await p.addInitScript(() => { localStorage.setItem('docao.name', 'Matheus'); });
  await p.goto(SITE + (touch ? '' : '')); await p.waitForTimeout(3000);
  await p.evaluate(() => document.getElementById('playBtn').click()); await p.waitForTimeout(2000);
  return { ctx, p, cdp };
}
// põe um bot parado a `dist` m à frente, `offDeg` graus à direita da mira (yaw 0), na altura do peito
const setup = (p, dist, offDeg) => p.evaluate(([dist, offDeg]) => {
  const g = window.__docao, pl = g.player; pl.invulnUntil = 1e9;
  for (const e of g.entities) if (!e.isPlayer) { e.frozen = true; e.invulnUntil = 0; e.pos.set(500, 0, 500); }
  const bot = g.entities.find((e) => !e.isPlayer); bot.alive = true; window.__tbot = bot;
  const a = offDeg * Math.PI / 180;
  // procura um ponto do mapa com linha de visão livre até o bot (o mapa tem paredes)
  for (let x = -16; x <= 16; x += 2) for (let z = -6; z <= 30; z += 2) {
    pl.pos.set(x, pl.pos.y, z); pl.vel.set(0, 0, 0); bot.pos.set(x - Math.sin(a) * dist, pl.pos.y, z - Math.cos(a) * dist);
    if (g.visible(bot) && Math.hypot(bot.pos.x, bot.pos.z) < 60) { pl.yaw = 0; pl.pitch = Math.atan2(1.15 - 1.6, dist); return { x, z }; }
  }
  return null;
}, [dist, offDeg]);
const st = (p) => p.evaluate(() => ({ yaw: window.__docao.player.yaw, slow: window.__touchAssist && window.__touchAssist.slow, tgt: !!(window.__touchAssist && window.__touchAssist.target) }));
{ // ---- celular
  const { ctx, p, cdp } = await session(true);
  ok(await p.evaluate(() => !!window.__touchAssist && window.__touchAssist.on), 'celular: assistência ligada por padrão');
  // 1) sem tocar em nada: não mexe
  await setup(p, 12, -4); await p.waitForTimeout(600); // inimigo 4° à direita (x negativo = direita? conferimos pelo sinal)
  const idle = await p.evaluate(() => window.__docao.player.yaw); ok(Math.abs(idle) < 1e-6, `sem dedo na mira/ATIRA a mira não se mexe (yaw ${idle})`);
  // 2) segura ATIRA sem mexer: puxa um pouco, devagar
  console.log('ponto', JSON.stringify(await setup(p, 12, 4))); const y0 = await p.evaluate(() => window.__docao.player.yaw);
  const tgtYaw = await p.evaluate(() => { const g = window.__docao, pl = g.player, b = window.__tbot; return Math.atan2(-(b.pos.x - pl.pos.x), -(b.pos.z - pl.pos.z)); });
  const fb = await p.evaluate(() => { const r = document.getElementById('tb_fire').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: fb[0], y: fb[1], id: 1 }] }); await p.waitForTimeout(1000);
  const y1 = await p.evaluate(() => window.__docao.player.yaw);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  const moved = Math.abs(y1 - y0), err0 = Math.abs(tgtYaw - y0);
  console.log(`erro inicial ${(err0 * 57.3).toFixed(2)}°, puxou ${(moved * 57.3).toFixed(2)}° em 1 s, na direção do alvo: ${Math.sign(y1 - y0) === Math.sign(tgtYaw - y0)}`);
  ok(moved > 0.002 && moved < err0 * 0.35 && Math.sign(y1 - y0) === Math.sign(tgtYaw - y0), 'segurando ATIRA puxa de leve pro inimigo (≤ ~26% do erro por segundo, sem travar)');
  // 3) freio: perto do inimigo o dedo anda menos
  await setup(p, 12, 0); await p.waitForTimeout(150); const slowNear = (await st(p)).slow;
  await setup(p, 12, 12); await p.waitForTimeout(150); const slowFar = (await st(p)).slow;
  ok(slowNear < 0.7 && slowFar === 1, `freio: ${slowNear.toFixed(2)} em cima do inimigo, ${slowFar} longe da mira`);
  // 4) longe (45 m) sem ajuda; 5) atrás de parede sem puxão
  await setup(p, 44, 0); await p.waitForTimeout(150); ok((await st(p)).slow === 1, 'a 44 m não ajuda');
  // 6) desligando no Ajustes
  await p.evaluate(() => { const el = document.querySelector('[data-touch-aim]'); el.checked = false; el.dispatchEvent(new Event('change')); });
  await setup(p, 12, 0); await p.waitForTimeout(150); ok((await st(p)).slow === 1, 'com a opção desligada não ajuda');
  await ctx.close();
}
{ // ---- desktop: nada muda
  const { ctx, p } = await session(false);
  ok(await p.evaluate(() => !window.__touchAssist), 'desktop: sem assistência (objeto nem existe)');
  await ctx.close();
}
await b.close();
