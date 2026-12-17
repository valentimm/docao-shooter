// ============================================================
//  Battle Royale: PODERES RAROS (cliente). Só desenha e pede: quem decide é o servidor (server/src/game.js).
//  · item mítico no chão (brilho dourado-roxo, feixe e o ícone 3D do poder) · slot de poder no HUD (1 arma + 1 poder)
//  · Língua do Venom (tubo simbionte ondulado) · Teia do Homem-Aranha (fio + casulo) · Visor do Ciclope (raio rubi)
//  · Manopla do Thanos (estalo dourado, joias do infinito) e a animação de ESFARELAR (o corpo vira pó e some no vento).
//  Som procedural (WebAudio do jogo: tone/noise vêm do main.js).
// ============================================================
import * as THREE from 'three';
import { POWERS, powerOf, POWER_GRAB_R, W_VENOM, W_TEIA, W_THANOS, W_CICLOPE } from './shared/br-powers.js';

const V3 = THREE.Vector3;
export const POWER_KILLS = {
  [W_VENOM]: { verb: 'devorou', id: 'venom' }, [W_TEIA]: { verb: 'enrolou', id: 'teia' },
  [W_CICLOPE]: { verb: 'fulminou', id: 'ciclope' }, [W_THANOS]: { verb: 'estalou os dedos e', tail: 'virou pó', id: 'thanos' },
};
const GEM_COLORS = [0x9b30ff, 0x1e90ff, 0xff2020, 0xffa500, 0x22cc44, 0xffe04a]; // poder, espaço, realidade, alma, tempo, mente

function iconMesh(pw) {
  const g = new THREE.Group();
  if (pw === 'venom') {
    const pts = []; for (let i = 0; i <= 12; i++) { const s = i / 12; pts.push(new V3(Math.sin(s * 9) * 0.08, s * 0.55 - 0.2, Math.cos(s * 6) * 0.06 + s * 0.12)); }
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.06, 6), new THREE.MeshLambertMaterial({ color: 0x2a0a3a, emissive: 0x220033 })));
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color: 0xc0164a })); tip.position.copy(pts[12]); g.add(tip);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), new THREE.MeshLambertMaterial({ color: 0x0d0d14 })); head.position.y = -0.28; g.add(head);
    for (const sx of [-1, 1]) { const eye = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); eye.scale.set(1.4, 0.7, 0.4); eye.position.set(sx * 0.07, -0.24, 0.13); g.add(eye); }
  } else if (pw === 'teia') {
    const v = []; const R = 0.36;
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; v.push(0, 0, 0, Math.cos(a) * R, Math.sin(a) * R, 0); }
    for (const r of [0.12, 0.22, 0.32]) for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, b = ((i + 1) / 8) * Math.PI * 2; v.push(Math.cos(a) * r, Math.sin(a) * r, 0, Math.cos(b) * r, Math.sin(b) * r, 0); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    g.add(new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xffffff })));
    const spider = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: 0xd8261c })); g.add(spider);
  } else if (pw === 'ciclope') {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.12), new THREE.MeshLambertMaterial({ color: 0x2a2a35 })); g.add(frame);
    const lens = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.04), new THREE.MeshBasicMaterial({ color: 0xff1a1a })); lens.position.z = 0.065; g.add(lens);
    for (const sx of [-1, 1]) { const arm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.34), new THREE.MeshLambertMaterial({ color: 0xf2c94c })); arm.position.set(sx * 0.31, 0, -0.16); g.add(arm); }
  } else if (pw === 'thanos') {
    const gold = new THREE.MeshLambertMaterial({ color: 0xe8b923, emissive: 0x3a2600 });
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.36, 0.16), gold); g.add(palm);
    for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.2, 0.09), gold); f.position.set(-0.12 + i * 0.08, 0.27, 0); g.add(f); }
    const th = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.09), gold); th.position.set(0.21, 0.04, 0); th.rotation.z = -0.6; g.add(th);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.18, 12), gold); cuff.position.y = -0.26; g.add(cuff);
    for (let i = 0; i < 5; i++) { const gem = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: GEM_COLORS[i] })); gem.position.set(-0.12 + i * 0.08, 0.33, 0.06); g.add(gem); }
    const big = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: GEM_COLORS[5] })); big.position.set(0, -0.02, 0.09); g.add(big);
  }
  return g;
}
// item no chão: aura mítica dourado-roxa (anel, feixe, orbe) + ícone girando
const IG = {};
function itemGeos() {
  if (IG.ring) return IG;
  IG.ring = new THREE.RingGeometry(0.55, 0.85, 40); IG.ring2 = new THREE.RingGeometry(0.88, 0.98, 40);
  IG.beam = new THREE.CylinderGeometry(0.14, 0.32, 9, 16, 1, true); IG.beam.translate(0, 4.5, 0);
  IG.orb = new THREE.SphereGeometry(0.42, 18, 12);
  return IG;
}
function makeItem(pw) {
  const P = powerOf(pw), g = itemGeos(), root = new THREE.Group(); root.name = 'br-power-' + pw;
  const add = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
  const ring = new THREE.Mesh(g.ring, add(0x9b30ff, 0.7)); ring.rotation.x = -Math.PI / 2; ring.position.y = -0.85; root.add(ring);
  const ring2 = new THREE.Mesh(g.ring2, add(0xffd24a, 0.8)); ring2.rotation.x = -Math.PI / 2; ring2.position.y = -0.84; root.add(ring2);
  const beam = new THREE.Mesh(g.beam, new THREE.MeshBasicMaterial({ color: 0xc77dff, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false })); beam.position.y = -0.85; beam.renderOrder = 3; root.add(beam);
  const orb = new THREE.Mesh(g.orb, add(new THREE.Color(P.glow).getHex(), 0.28)); root.add(orb);
  const spin = new THREE.Group(); spin.add(iconMesh(pw)); spin.scale.setScalar(1.25); root.add(spin);
  root.userData.tick = (t) => { spin.rotation.y = t * 1.6; spin.position.y = Math.sin(t * 2.6) * 0.08; const k = 0.5 + 0.5 * Math.sin(t * 4); ring.scale.setScalar(0.9 + k * 0.2); orb.material.opacity = 0.18 + k * 0.18; ring2.material.color.setHex(k > 0.5 ? 0xffd24a : 0xff9de0); };
  return root;
}

export function createBRPowers(api) {
  const { scene, camera } = api;
  const root = new THREE.Group(); root.name = 'br-powers'; scene.add(root);
  const items = new Map(); const fx = [];
  let slot = null; // { id, n, cd }
  let active = false;
  // ---------- HUD do slot ----------
  const hud = document.createElement('div'); hud.id = 'brPow'; hud.className = 'hidden';
  hud.innerHTML = '<div class="bp-ico"></div><div class="bp-txt"><b class="bp-name"></b><span class="bp-sub"></span><i class="bp-cd"><u></u></i></div><kbd class="bp-key">Q</kbd>';
  document.body.appendChild(hud);
  const css = document.createElement('style');
  css.textContent = '#brPow{position:fixed;right:16px;bottom:150px;z-index:7;display:flex;gap:10px;align-items:center;min-width:220px;padding:8px 12px;border-radius:14px;background:linear-gradient(135deg,#2a0e3fe6,#3a2a08e6);border:2px solid #ffd24a;box-shadow:0 0 18px #9b30ff99,inset 0 0 12px #ffd24a44;color:#fff;font:600 13px/1.2 system-ui,sans-serif;pointer-events:none;text-shadow:0 1px 2px #000}'
    + '#brPow.hidden{display:none}#brPow.empty{opacity:.55;border-color:#fff4;box-shadow:none;background:#0008}#brPow .bp-ico{font-size:30px;width:40px;text-align:center;filter:drop-shadow(0 0 6px #ffd24a)}#brPow .bp-txt{display:flex;flex-direction:column;gap:2px;flex:1}'
    + '#brPow .bp-name{color:#ffe28a;font-size:14px}#brPow .bp-sub{color:#e9d6ff;font-size:12px}#brPow .bp-cd{display:block;height:5px;border-radius:3px;background:#fff3;overflow:hidden}#brPow .bp-cd u{display:block;height:100%;width:0;background:linear-gradient(90deg,#9b30ff,#ffd24a)}'
    + '#brPow .bp-key{font:700 15px system-ui;background:#ffd24a;color:#2a0e3f;border-radius:6px;padding:4px 9px;box-shadow:0 2px 0 #8a6a14}#brPow.ready .bp-ico{animation:bpPulse 1.2s infinite}@keyframes bpPulse{50%{transform:scale(1.15)}}'
    + 'html.t-ingame #brPow{bottom:auto;top:64px;right:12px;min-width:180px}html.t-ingame #brPow .bp-key{display:none}'
    + '#brPowFlash{position:fixed;inset:0;pointer-events:none;z-index:8;opacity:0;background:radial-gradient(circle,#ffd24a00 30%,#ffd24acc 100%);transition:opacity .5s}#brPowFlash.red{background:radial-gradient(circle,#ff1a1a00 35%,#ff1a1a99 100%)}#brPowFlash.web{background:radial-gradient(circle,#ffffff00 35%,#ffffffaa 100%)}#brPowFlash.venom{background:radial-gradient(circle,#2a0a3a00 30%,#2a0a3add 100%)}';
  document.head.appendChild(css);
  const flashEl = document.createElement('div'); flashEl.id = 'brPowFlash'; document.body.appendChild(flashEl);
  const screenFlash = (cls, ms = 450) => { flashEl.className = cls || ''; flashEl.style.transition = 'none'; flashEl.style.opacity = '1'; void flashEl.offsetWidth; flashEl.style.transition = 'opacity ' + ms + 'ms'; flashEl.style.opacity = '0'; };
  const $ = (s) => hud.querySelector(s);
  let hudKey = '';
  function paintHud(T) {
    if (!active) { hud.classList.add('hidden'); return; }
    const me = api.getPlayer(); hud.classList.toggle('hidden', !(me && me.alive && api.island()));
    const P = slot && powerOf(slot.id);
    const left = slot ? Math.max(0, slot.cd - T) : 0;
    const key = P ? slot.id + slot.n + (left > 0 ? Math.ceil(left * 10) : 'r') : 'none';
    if (key === hudKey) return; hudKey = key;
    hud.classList.toggle('empty', !P); hud.classList.toggle('ready', !!P && left <= 0);
    if (!P) { $('.bp-ico').textContent = '✨'; $('.bp-name').textContent = 'Sem poder'; $('.bp-sub').textContent = 'Abra baús: poderes raros podem cair'; $('.bp-cd u').style.width = '0'; return; }
    $('.bp-ico').textContent = P.icon; $('.bp-name').textContent = P.name;
    const pips = '●'.repeat(slot.n) + '○'.repeat(Math.max(0, P.charges - slot.n));
    $('.bp-sub').textContent = (P.charges > 1 ? pips + ' ' + slot.n + '/' + P.charges + ' usos' : 'Uso único · mire em alguém') + (left > 0 ? ' · recarga ' + left.toFixed(1) + 's' : '');
    $('.bp-cd u').style.width = left > 0 && P.cd ? Math.round((1 - left / P.cd) * 100) + '%' : '100%';
  }
  // ---------- efeitos ----------
  const tmp = new V3();
  function sprite(color, size) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, '#fff'); gr.addColorStop(0.3, color); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); s.scale.setScalar(size); return s;
  }
  function sparks(at, color, n = 18, speed = 5, life = 0.6) {
    const pos = new Float32Array(n * 3), vel = []; for (let i = 0; i < n; i++) { pos.set([at.x, at.y, at.z], i * 3); vel.push(new V3(Math.random() - 0.5, Math.random() * 0.8, Math.random() - 0.5).normalize().multiplyScalar(speed * (0.4 + Math.random()))); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color, size: 0.12, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); root.add(pts);
    let t = 0; fx.push((dt) => { t += dt; const a = geo.attributes.position.array; for (let i = 0; i < n; i++) { vel[i].y -= 9 * dt; a[i * 3] += vel[i].x * dt; a[i * 3 + 1] += vel[i].y * dt; a[i * 3 + 2] += vel[i].z * dt; } geo.attributes.position.needsUpdate = true; pts.material.opacity = Math.max(0, 1 - t / life); if (t >= life) { root.remove(pts); geo.dispose(); return false; } return true; });
  }
  function glowAt(at, color, size, life) { const s = sprite(color, size); s.position.copy(at); root.add(s); let t = 0; fx.push((dt) => { t += dt; s.material.opacity = Math.max(0, 1 - t / life); s.scale.setScalar(size * (1 + t / life)); if (t >= life) { root.remove(s); return false; } return true; }); }
  const entPos = (id, y = 1.0) => { const e = api.entOf(id); return e && e.pos ? new V3(e.pos.x, e.pos.y + y, e.pos.z) : null; };
  function tongue(casterId, o, end, hitId) {
    const mat = new THREE.MeshLambertMaterial({ color: 0x1a0624, emissive: 0x2a0040 }); let mesh = null;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshBasicMaterial({ color: 0xc0164a })); root.add(tip);
    let t = 0; const OUT = 0.14, HOLD = 0.14, BACK = 0.28;
    const from = o.clone().add(new V3(0, -0.25, 0));
    fx.push((dt) => {
      t += dt; const c = entPos(casterId, 1.35); if (c) from.copy(c);
      const tgt = hitId ? (entPos(hitId, 1.1) || end) : end;
      const k = t < OUT ? t / OUT : t < OUT + HOLD ? 1 : Math.max(0, 1 - (t - OUT - HOLD) / BACK);
      const dir = tgt.clone().sub(from), L = dir.length(); const side = new V3(-dir.z, 0, dir.x).normalize(); const up = new V3(0, 1, 0);
      const pts = []; for (let i = 0; i <= 18; i++) { const s = (i / 18) * k; const amp = Math.sin(s / Math.max(k, 0.01) * Math.PI) * Math.min(0.45, L * 0.05);
        pts.push(from.clone().addScaledVector(dir, s).addScaledVector(side, Math.sin(s * 14 + t * 30) * amp).addScaledVector(up, Math.cos(s * 11 + t * 24) * amp * 0.6)); }
      if (mesh) { root.remove(mesh); mesh.geometry.dispose(); }
      mesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 36, 0.075, 7), mat); root.add(mesh); tip.position.copy(pts[pts.length - 1]);
      if (t >= OUT + HOLD + BACK) { root.remove(mesh); mesh.geometry.dispose(); root.remove(tip); return false; } return true;
    });
    if (hitId) setTimeout(() => { const p = entPos(hitId, 1.1) || end; sparks(p, 0x6a00a0, 26, 4, 0.7); sparks(p, 0xc0164a, 12, 3, 0.5); }, OUT * 1000);
  }
  function webLine(casterId, o, end, hitId, wrap) {
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95 });
    const geo = new THREE.CylinderGeometry(0.025, 0.025, 1, 5); geo.translate(0, 0.5, 0); geo.rotateX(Math.PI / 2);
    const line = new THREE.Mesh(geo, mat); root.add(line);
    const anchor = end.clone(); let t = 0; const life = hitId ? 0.45 : 0.9;
    if (!hitId) { glowAt(anchor, '#ffffff', 0.9, 0.5); sparks(anchor, 0xffffff, 10, 2, 0.4); }
    fx.push((dt) => {
      t += dt; const c = entPos(casterId, 1.2) || o; const tgt = hitId ? (entPos(hitId, 1.0) || anchor) : anchor;
      const k = Math.min(1, t / 0.09); const d = tgt.clone().sub(c); line.position.copy(c); line.lookAt(tgt); line.scale.set(1, 1, Math.max(0.01, d.length() * k));
      mat.opacity = t > life - 0.2 ? Math.max(0, (life - t) / 0.2) : 0.95;
      if (t >= life) { root.remove(line); geo.dispose(); return false; } return true;
    });
    if (hitId && wrap > 0) cocoon(hitId, wrap);
  }
  function cocoon(id, secs) {
    const g = new THREE.Group();
    const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.85 })); shell.scale.set(0.95, 1.55, 0.95); g.add(shell);
    const fill = new THREE.Mesh(new THREE.SphereGeometry(0.58, 12, 10), new THREE.MeshBasicMaterial({ color: 0xf4f4f4, transparent: true, opacity: 0.28, depthWrite: false })); fill.scale.set(0.95, 1.55, 0.95); g.add(fill);
    for (let i = 0; i < 6; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.02, 4, 20), new THREE.MeshBasicMaterial({ color: 0xffffff })); r.rotation.set(Math.PI / 2 + (Math.random() - 0.5) * 0.7, Math.random() * 3, 0); r.position.y = -0.7 + i * 0.28; r.scale.setScalar(0.85 + Math.sin(i) * 0.1); g.add(r); }
    root.add(g); let t = 0;
    fx.push((dt) => { t += dt; const p = entPos(id, 0.9); const e = api.entOf(id); if (p) g.position.copy(p); g.rotation.y += dt * 0.6; g.visible = !!(e && e.alive && e.model && e.model.group.visible !== false) || (e === api.getPlayer() && e.alive); shell.material.opacity = t > secs - 0.4 ? Math.max(0, (secs - t) / 0.4) * 0.85 : 0.85; if (t >= secs || (e && !e.alive)) { root.remove(g); return false; } return true; });
  }
  function beam(casterId, o, end, ids) {
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd0d0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    const outer = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1, 14, 1, true), new THREE.MeshBasicMaterial({ color: 0xff1a1a, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    const g = new THREE.Group(); for (const m of [core, outer]) { m.geometry.translate(0, 0.5, 0); m.geometry.rotateX(Math.PI / 2); g.add(m); } root.add(g);
    const from = o.clone(); const d = end.clone().sub(from); g.position.copy(from); g.lookAt(end); g.scale.set(1, 1, d.length());
    glowAt(from.clone().addScaledVector(d.clone().normalize(), 0.5), '#ff3030', 1.4, 0.35); glowAt(end, '#ff5050', 2.2, 0.5); sparks(end, 0xff3a1a, 30, 6, 0.6);
    for (const id of ids || []) { const p = entPos(id, 1.0); if (p) { sparks(p, 0xff2020, 22, 6, 0.5); glowAt(p, '#ff6060', 1.6, 0.4); } }
    let t = 0; const life = 0.42;
    fx.push((dt) => { t += dt; const k = Math.max(0, 1 - t / life); const w = 1 + Math.sin(t * 60) * 0.25; g.scale.x = g.scale.y = w * (0.4 + k); outer.material.opacity = 0.55 * k; core.material.opacity = k; if (t >= life) { root.remove(g); return false; } return true; });
  }
  function snapFx(casterId, o, end, hitId) {
    const hand = o.clone().add(new V3(0, -0.3, 0)); const c = entPos(casterId, 1.3); if (c) hand.copy(c);
    glowAt(hand, '#ffd24a', 2.6, 0.7); glowAt(hand, '#ff9de0', 1.4, 0.5);
    const gems = GEM_COLORS.map((col) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: col })); root.add(m); return m; });
    let t = 0; fx.push((dt) => { t += dt; gems.forEach((m, i) => { const a = t * 6 + (i / 6) * Math.PI * 2, r = 0.35 + t * 0.6; m.position.set(hand.x + Math.cos(a) * r, hand.y + Math.sin(t * 4 + i) * 0.15, hand.z + Math.sin(a) * r); m.scale.setScalar(Math.max(0.01, 1 - t / 1.1)); }); if (t >= 1.1) { gems.forEach((m) => root.remove(m)); return false; } return true; });
    // rastro dourado fininho até o alvo (ou até onde a mira foi)
    const geo = new THREE.BufferGeometry().setFromPoints([hand, end]); const ln = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: hitId ? 0xffd24a : 0xb08a3a, transparent: true, opacity: 0.9 })); root.add(ln);
    let u = 0; fx.push((dt) => { u += dt; ln.material.opacity = Math.max(0, 0.9 - u * 2); if (u > 0.45) { root.remove(ln); geo.dispose(); return false; } return true; });
  }
  // ESFARELAR: pega os vértices do boneco (posição no mundo + cor da peça) e vira uma nuvem de pó que se solta aos poucos e some no vento
  function crumble(id, feet) {
    const e = api.entOf(id), grp = e && e.model && e.model.group; const P = [], C = [];
    const v = new V3(), ash = new THREE.Color(0x2b2420), gold = new THREE.Color(0xd9a93a);
    if (grp && grp.visible !== false && !(e === api.getPlayer())) {
      grp.updateMatrixWorld(true);
      grp.traverse((o) => { if (!o.isMesh || !o.geometry || !o.geometry.attributes || !o.geometry.attributes.position || !o.visible) return; const pa = o.geometry.attributes.position, step = Math.max(1, Math.floor(pa.count / 260)); const mc = o.material && !Array.isArray(o.material) && o.material.color ? o.material.color : new THREE.Color(0xd9967a);
        for (let i = 0; i < pa.count; i += step) { v.fromBufferAttribute(pa, i).applyMatrix4(o.matrixWorld); if (feet && Math.abs(v.x - feet.x) > 2.5) continue; P.push(v.x, v.y, v.z); C.push(mc.r, mc.g, mc.b); } });
    }
    if (P.length < 900 && feet) { // sem boneco (eu mesmo, ou já sumiu): um corpinho de pó no lugar
      for (let i = 0; i < 1400; i++) { const h = Math.random() * 1.75, r = (h > 1.25 ? 0.32 : 0.42) * Math.sqrt(Math.random()), a = Math.random() * 6.283; P.push(feet.x + Math.cos(a) * r, feet.y + h, feet.z + Math.sin(a) * r); const c = new THREE.Color(Math.random() < 0.6 ? 0xe89aa8 : 0xd8261c); C.push(c.r, c.g, c.b); }
    }
    const n = Math.min(4000, P.length / 3); if (!n) return;
    const pos = new Float32Array(P.slice(0, n * 3)), col = new Float32Array(C.slice(0, n * 3)), base = new Float32Array(col);
    let y0 = Infinity, y1 = -Infinity; for (let i = 0; i < n; i++) { y0 = Math.min(y0, pos[i * 3 + 1]); y1 = Math.max(y1, pos[i * 3 + 1]); }
    const delay = new Float32Array(n), vel = new Float32Array(n * 3), wind = new V3(1.2 + Math.random(), 0, (Math.random() - 0.5) * 1.5);
    for (let i = 0; i < n; i++) { const hy = (pos[i * 3 + 1] - y0) / Math.max(0.1, y1 - y0); delay[i] = 0.25 + Math.random() * 1.6 * 0.6 + (1 - hy) * 0.5 * Math.random() + hy * 0.35; // começa pelas pontas e vai tomando o corpo
      vel[i * 3] = wind.x * (0.5 + Math.random()) + (Math.random() - 0.5) * 0.6; vel[i * 3 + 1] = 0.5 + Math.random() * 1.3; vel[i * 3 + 2] = wind.z * (0.5 + Math.random()) + (Math.random() - 0.5) * 0.6; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({ size: 0.055, vertexColors: true, transparent: true, depthWrite: false });
    const pts = new THREE.Points(geo, mat); root.add(pts);
    const gl = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.03, color: 0xffd24a, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false })); root.add(gl);
    if (e) e.crumbleUntil = api.time() + 4.2;
    let t = 0; const LIFE = 4.0, tc = new THREE.Color();
    fx.push((dt) => {
      t += dt; const a = geo.attributes.position.array, cc = geo.attributes.color.array;
      for (let i = 0; i < n; i++) {
        const u = t - delay[i]; const j = i * 3;
        const k = Math.min(1, Math.max(0, (t - 0.05) / 0.5)); // o corpo escurece primeiro (pó)
        if (u <= 0) { tc.setRGB(base[j], base[j + 1], base[j + 2]).lerp(ash, 0.25 * k); cc[j] = tc.r; cc[j + 1] = tc.g; cc[j + 2] = tc.b; continue; }
        a[j] += (vel[j] + Math.sin(u * 3 + i) * 0.4) * dt; a[j + 1] += vel[j + 1] * dt * (1 + u * 0.6); a[j + 2] += (vel[j + 2] + Math.cos(u * 2.6 + i) * 0.4) * dt;
        tc.setRGB(base[j], base[j + 1], base[j + 2]).lerp(i % 5 === 0 ? gold : ash, Math.min(1, 0.35 + u * 0.9)); cc[j] = tc.r; cc[j + 1] = tc.g; cc[j + 2] = tc.b;
      }
      geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true;
      mat.opacity = t > LIFE - 1.2 ? Math.max(0, (LIFE - t) / 1.2) : 1; gl.material.opacity = Math.min(0.8, t) * mat.opacity;
      mat.size = 0.055 + Math.min(0.03, t * 0.01);
      if (t >= LIFE) { root.remove(pts); root.remove(gl); geo.dispose(); return false; } return true;
    });
    window.__brCrumbles = (window.__brCrumbles || 0) + 1;
  }
  // ---------- sons (procedurais) ----------
  const S = {
    venom: (v) => { api.noise(0.25, 700, 0.5 * v, 'lowpass'); api.tone('sawtooth', 90, 45, 0.35, 0.25 * v); api.tone('sine', 300, 120, 0.2, 0.12 * v, 0.05); },
    teia: (v) => { api.noise(0.12, 5200, 0.35 * v, 'highpass'); api.tone('triangle', 1400, 600, 0.1, 0.1 * v); },
    ciclope: (v) => { api.tone('sawtooth', 1600, 180, 0.45, 0.22 * v); api.tone('square', 220, 90, 0.45, 0.12 * v); api.noise(0.4, 2400, 0.35 * v, 'bandpass'); },
    snap: (v) => { api.noise(0.05, 6000, 0.9 * v, 'highpass'); api.tone('sine', 1800, 1200, 0.06, 0.25 * v); api.tone('sine', 55, 40, 1.2, 0.35 * v, 0.08); api.tone('triangle', 660, 990, 0.9, 0.08 * v, 0.1); },
    dust: (v) => { api.noise(2.2, 1800, 0.25 * v, 'bandpass'); },
    pick: (v) => { api.tone('triangle', 520, 1040, 0.18, 0.18 * v); api.tone('triangle', 780, 1560, 0.22, 0.12 * v, 0.08); },
  };
  const vol = (p) => (p ? api.distVol(p) : 0.7);
  const P = {
    get active() { return active; },
    start() { active = true; root.visible = true; slot = null; hudKey = ''; P.clear(); },
    stop() { active = false; root.visible = false; slot = null; P.clear(); hud.classList.add('hidden'); },
    clear() { for (const [, it] of items) root.remove(it.mesh); items.clear(); },
    slot: () => slot,
    items: () => [...items.values()].map((i) => ({ id: i.id, pw: i.pw, x: i.x, y: i.y, z: i.z })),
    near(p) {
      if (!p || !p.pos) return null; let best = null, bd = POWER_GRAB_R * POWER_GRAB_R;
      for (const it of items.values()) { const dx = p.pos.x - it.x, dz = p.pos.z - it.z, d = dx * dx + dz * dz; if (d <= bd && Math.abs(p.pos.y - it.y) <= 1.9) { best = it; bd = d; } }
      return best;
    },
    offer(p) { const it = P.near(p); if (!it) return ''; const W = powerOf(it.pw); return 'F pega o poder: ' + W.icon + ' ' + W.name + (slot ? ' (troca só o poder)' : ''); },
    grab(p) { const it = P.near(p); if (!it) return false; api.netEv(['bpg', it.id]); return true; },
    use() {
      const T = api.time(); const me = api.getPlayer();
      if (!me || !me.alive || !api.island()) return false;
      if (!slot) { api.flashMsg('Sem poder · abra baús pra achar um'); return false; }
      if (T < slot.cd) { api.flashMsg('Recarregando ' + (slot.cd - T).toFixed(1) + 's'); return false; }
      const o = camera.position, d = new V3(); camera.getWorldDirection(d);
      api.netEv(['bpu', [+o.x.toFixed(3), +o.y.toFixed(3), +o.z.toFixed(3)], [+d.x.toFixed(4), +d.y.toFixed(4), +d.z.toFixed(4)]]);
      slot.cd = Math.max(slot.cd, T + 0.3); return true;
    },
    speedMul(p) { const T = api.time(); return p.brWebUntil > T ? POWERS.teia.wrapSlow : p.brSlowUntil > T ? 0.45 : 1; },
    zipping(p) { return p.brZipUntil > api.time(); },
    onEvent(ev) {
      const k = ev[0], T = api.time();
      if (k === 'bpd') { const [, id, pw, x, y, z] = ev; if (!powerOf(pw)) return; const old = items.get(id); if (old) root.remove(old.mesh); const mesh = makeItem(pw); mesh.position.set(x, y, z); root.add(mesh); items.set(id, { id, pw, x, y, z, mesh }); const me = api.getPlayer(); if (me && me.pos && Math.hypot(me.pos.x - x, me.pos.z - z) < 4) { glowAt(new V3(x, y, z), '#ffd24a', 2.2, 0.6); sparks(new V3(x, y, z), 0xc77dff, 24, 4, 0.8); S.pick(0.4); } }
      else if (k === 'bpx') { const it = items.get(ev[1]); if (it) { root.remove(it.mesh); items.delete(ev[1]); } }
      else if (k === 'bpc') P.clear();
      else if (k === 'bpw') { const had = slot && slot.id; slot = ev[1] && powerOf(ev[1]) ? { id: ev[1], n: ev[2] | 0, cd: +ev[3] || 0 } : null; hudKey = ''; if (slot && had !== slot.id) { S.pick(0.7); screenFlash('', 500); } }
      else if (k === 'bps') { const me = api.getPlayer(); if (!me) return; const kind = ev[1], secs = +ev[2] || 0;
        if (kind === 'venom') { me.brSlowUntil = T + secs; me.stunUntil = Math.max(me.stunUntil || 0, T + (+ev[3] || 0)); screenFlash('venom', 700); api.flashMsg('A Língua do Venom te puxou!'); }
        else if (kind === 'teia') { me.brWebUntil = T + secs; screenFlash('web', 900); api.flashMsg('Enrolado na teia! ' + secs.toFixed(1) + 's'); }
        else if (kind === 'zip') me.brZipUntil = T + secs;
      }
      else if (k === 'bpf') { const [, by, kind, oA, eA, hit] = ev; const o = new V3(...oA), end = new V3(...eA), v = vol(o), mine = by === api.myId();
        if (kind === 'venom') { tongue(by, o, end, hit); S.venom(v); }
        else if (kind === 'teia') { webLine(by, o, end, hit, +ev[6] || 0); S.teia(v); }
        else if (kind === 'ciclope') { beam(by, o, end, ev[6]); S.ciclope(v); if (mine) screenFlash('red', 300); }
        window.__brPowerFx = (window.__brPowerFx || []); window.__brPowerFx.push([kind, by, hit, oA, eA]);
      }
      else if (k === 'bpt') { const [, by, hit, oA, eA, feet] = ev; const o = new V3(...oA), end = new V3(...eA);
        snapFx(by, o, end, hit); S.snap(vol(o)); if (by === api.myId()) screenFlash('', 700);
        if (hit) { const f = feet ? new V3(...feet) : end; crumble(hit, f); S.dust(vol(f));
          if (hit === api.myId()) api.flashMsg('🫰 Você virou pó…'); else if (by === api.myId()) api.flashMsg('🫰 ' + (api.nameOf(hit) || 'Alvo') + ' virou pó!'); }
        else if (by === api.myId()) api.flashMsg('🫰 Errou o estalo!');
        window.__brPowerFx = (window.__brPowerFx || []); window.__brPowerFx.push(['thanos', by, hit]);
      }
    },
    update(dt, T) {
      if (!active) return;
      dt *= P.slowmo; // fotos/testes: câmera lenta dos efeitos (1 = normal)
      for (const it of items.values()) it.mesh.userData.tick(T);
      for (let i = fx.length - 1; i >= 0; i--) if (!fx[i](dt)) fx.splice(i, 1);
      for (const e of api.ents()) if (e && e.crumbleUntil > T && e.model && e.model.group) e.model.group.visible = false; // o corpo virou pó: some de verdade
      paintHud(T);
    },
    // testes/fotos: dispara o efeito localmente
    _crumble: crumble, _fx: fx, slowmo: 1,
  };
  return P;
}
