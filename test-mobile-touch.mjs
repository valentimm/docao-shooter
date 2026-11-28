// Teste do modo celular: emula um celular deitado (toque de verdade via CDP) e confere joystick, olhar, pulo, tiro, recarga, mira, troca de arma e pausa.
// Uso: SITE=http://localhost:8124/ node test-mobile-touch.mjs
import { chromium } from 'playwright';
const SITE = process.env.SITE || 'http://localhost:8124/';
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport:{width:844,height:390}, hasTouch:true, isMobile:true, deviceScaleFactor:2, });
const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p);
const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{localStorage.setItem('docao.name','Matheus');});
await p.goto(SITE); await p.waitForTimeout(3000);
await p.evaluate(()=>document.getElementById('playBtn').click()); await p.waitForTimeout(2000);
const st = () => p.evaluate(()=>{const g=window.__docao,pl=g.player;return {x:+pl.pos.x.toFixed(2),z:+pl.pos.z.toFixed(2),y:+pl.pos.y.toFixed(2),yaw:+pl.yaw.toFixed(3),pitch:+pl.pitch.toFixed(3),mag:pl.mag??null,og:pl.onGround}});
let pts = []; // active touches
const send = (type) => cdp.send('Input.dispatchTouchEvent',{type, touchPoints: pts.map(t=>({x:t.x,y:t.y,id:t.id}))});
const ok=(c,m)=>console.log((c?'OK   ':'FALHA ')+m);
// joystick: arrasta pra cima
const s0 = await st();
pts=[{id:1,x:100,y:300}]; await send('touchStart'); pts=[{id:1,x:100,y:240}]; await send('touchMove'); await p.waitForTimeout(900);
const s1 = await st(); 
pts=[]; await send('touchEnd'); await p.waitForTimeout(300);
const d=Math.hypot(s1.x-s0.x,s1.z-s0.z); ok(d>1.0, `joystick anda (${d.toFixed(2)} m)`);
// olhar
const y0=(await st()).yaw;
pts=[{id:2,x:500,y:200}]; await send('touchStart'); for(let i=1;i<=6;i++){pts=[{id:2,x:500+i*20,y:200+i*5}]; await send('touchMove'); await p.waitForTimeout(20);} pts=[]; await send('touchEnd');
const y1=await st(); ok(Math.abs(y1.yaw-y0)>0.2, `arrastar mira: yaw ${y0} -> ${y1.yaw}, pitch ${y1.pitch}`);
// pulo
pts=[{id:3,x:690,y:335}]; await send('touchStart'); await p.waitForTimeout(150); const jy=await st(); pts=[]; await send('touchEnd');
ok(jy.y>s0.y+0.05 || !jy.og, `pulo: y ${s0.y} -> ${jy.y}`);
await p.waitForTimeout(800);
// fogo: segura o botão
const ammo0 = await p.evaluate(()=>document.getElementById('mag').textContent);
pts=[{id:4,x:772,y:330}]; await send('touchStart'); await p.waitForTimeout(500); pts=[]; await send('touchEnd');
const ammo1 = await p.evaluate(()=>document.getElementById('mag').textContent);
ok(ammo1!==ammo0, `ATIRA gasta munição: ${ammo0} -> ${ammo1}`);
// recarregar
const rb = await p.evaluate(()=>{const r=document.getElementById('tb_reload').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]});
pts=[{id:5,x:rb[0],y:rb[1]}]; await send('touchStart'); await p.waitForTimeout(80); pts=[]; await send('touchEnd'); await p.waitForTimeout(2800);
ok((await p.evaluate(()=>document.getElementById('mag').textContent))==='30', 'RECARREGA enche o pente');
// ads
const ab = await p.evaluate(()=>{const r=document.getElementById('tb_ads').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]});
pts=[{id:6,x:ab[0],y:ab[1]}]; await send('touchStart'); await p.waitForTimeout(80); pts=[]; await send('touchEnd'); await p.waitForTimeout(600);
const fov1 = await p.evaluate(()=>window.__docao.camera.fov); ok(fov1<70, `MIRA liga o zoom (fov ${fov1})`);
pts=[{id:6,x:ab[0],y:ab[1]}]; await send('touchStart'); await p.waitForTimeout(80); pts=[]; await send('touchEnd'); await p.waitForTimeout(600);
ok((await p.evaluate(()=>window.__docao.camera.fov))>=70, 'MIRA desliga');
// troca de arma
const w0=await p.evaluate(()=>document.getElementById('wtitle').textContent);
const sb = await p.evaluate(()=>{const r=document.getElementById('tb_swap').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]});
pts=[{id:7,x:sb[0],y:sb[1]}]; await send('touchStart'); await p.waitForTimeout(80); pts=[]; await send('touchEnd'); await p.waitForTimeout(500);
const w1=await p.evaluate(()=>document.getElementById('wtitle').textContent); ok(w0!==w1, `TROCA ARMA: ${w0} -> ${w1}`);
// pausa
const pb = await p.evaluate(()=>{const r=document.getElementById('tb_pause').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]});
pts=[{id:8,x:pb[0],y:pb[1]}]; await send('touchStart'); await p.waitForTimeout(80); pts=[]; await send('touchEnd'); await p.waitForTimeout(600);
ok((await p.evaluate(()=>window.__docao.state))==='paused','pausa pelo botão');
ok(errs.length===0, 'sem erros de página '+errs.slice(0,3).join(' | '));
await b.close();
