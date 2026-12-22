// ============================================================
//  Battle Royale (DOC-17): o que o cliente desenha. Regras e autoridade ficam no servidor
//  (server/src/game.js + shared/battle-royale.js); aqui só chega o pacote 'br' e os eventos de pedra.
//  Avião, paraquedas, parede do gás, próxima zona, HUD (tempo, vivos, fase) e minimapa.
// ============================================================
import * as THREE from 'three';
import { makeChute } from './chute-skins.js';
import { BR, planeAt, planeCanJump, zoneAt, unpackPlayers, seatOf, stepRock } from './shared/battle-royale.js';

const N0 = BR.NAMES;
const fmt = (s) => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

export function createBRView(scene) {
  const root = new THREE.Group(); root.name = 'br-view'; root.visible = false; scene.add(root);
  // avião: porquinho voador simples (corpo rosa, asas, cauda); placeholder visual
  const plane = new THREE.Group();
  const pink = new THREE.MeshLambertMaterial({ color: 0xf2a0b5 }), dark = new THREE.MeshLambertMaterial({ color: 0x5b3a46 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.1, 9, 12), pink); body.rotation.x = Math.PI / 2; plane.add(body);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(1.3, 12, 8), pink); nose.position.z = 4.5; plane.add(nose);
  const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.4, 12), dark); snout.rotation.x = Math.PI / 2; snout.position.z = 5.75; plane.add(snout);
  const wing = new THREE.Mesh(new THREE.BoxGeometry(13, 0.25, 2.2), pink); wing.position.set(0, 0, 0.5); plane.add(wing);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.2, 1.2), pink); tail.position.set(0, 0.3, -4.2); plane.add(tail);
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2, 1.4), pink); fin.position.set(0, 1.3, -4.2); plane.add(fin);
  root.add(plane);
  // parede do gás (zona atual) e a próxima zona (só o contorno, bem fraquinho)
  const wallMat = new THREE.MeshBasicMaterial({ color: 0xff6a2a, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false });
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 64, 1, true), wallMat); wall.renderOrder = 5; root.add(wall);
  const nextMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.08, side: THREE.DoubleSide, depthWrite: false });
  const nextWall = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 64, 1, true), nextMat); nextWall.renderOrder = 4; root.add(nextWall);
  const chuteGeo = new THREE.SphereGeometry(1.6, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), chuteMat = new THREE.MeshLambertMaterial({ color: 0xffd27a, side: THREE.DoubleSide });
  const chutes = new Map(), rocks = new Map(), seats = new Map();
  const rockGeo = new THREE.SphereGeometry(0.22, 8, 6), rockMat = new THREE.MeshLambertMaterial({ color: 0x8a8178 });
  // duo: losango verde em cima do parceiro (aparece através da parede)
  const mateMark = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    x.fillStyle = '#7dff7a'; x.strokeStyle = '#0a2a12'; x.lineWidth = 5; x.beginPath(); x.moveTo(32, 4); x.lineTo(56, 30); x.lineTo(32, 60); x.lineTo(8, 30); x.closePath(); x.stroke(); x.fill();
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, depthWrite: false, transparent: true }));
    sp.scale.set(0.55, 0.55, 1); sp.renderOrder = 20; sp.visible = false; root.add(sp); return sp;
  })();
  const seatGeo = new THREE.CapsuleGeometry ? new THREE.CapsuleGeometry(0.35, 0.7, 4, 8) : new THREE.CylinderGeometry(0.35, 0.35, 1.4, 8), seatMat = new THREE.MeshLambertMaterial({ color: 0xf2a0b5 });

  // HUD (DOM próprio; some com o modo)
  const hud = document.createElement('div'); hud.id = 'brHud'; hud.className = 'hidden';
  hud.innerHTML = '<div class="br-top"><b class="br-alive"></b><span class="br-zone"></span></div><div class="br-storm"></div><div class="br-mate hidden"></div><div class="br-tip"></div><canvas class="br-map" width="150" height="150"></canvas>';
  document.body.appendChild(hud);
  const css = document.createElement('style');
  css.textContent = `#brHud{position:fixed;inset:0;pointer-events:none;z-index:6;font:600 14px/1.25 system-ui,sans-serif;color:#fff;text-shadow:0 1px 2px #000a}
#brHud.hidden{display:none}#brHud .br-top{position:absolute;top:12px;left:50%;transform:translateX(-50%);display:flex;gap:12px;align-items:center;background:#0008;padding:6px 12px;border-radius:10px}
#brHud .br-alive{color:#ffd27a}#brHud .br-storm{position:absolute;top:50px;left:50%;transform:translateX(-50%);background:#0008;padding:3px 10px;border-radius:8px;white-space:nowrap;color:#ffb27a;font-size:13px}#brHud .br-storm.hot{color:#ff6a4a}#brHud .br-zone.warn{color:#ff8a5a}#brHud .br-tip{position:absolute;bottom:23%;left:50%;transform:translateX(-50%);background:#0009;padding:6px 14px;border-radius:10px;white-space:nowrap}#brHud .br-tip:empty{display:none}
body.br-on #timer,body.br-on #leader{display:none!important}
#brHud .br-mate{position:absolute;left:12px;top:calc(178px + min(150px,22vh) + 8px);background:#0a2a12d9;border:2px solid #7dff7a;border-radius:10px;padding:5px 10px;color:#d8ffd6;font-size:13px;max-width:220px}#brHud .br-mate.hidden{display:none}#brHud .br-mate.down{border-color:#ff8a5a;color:#ffd2c0;animation:brMatePulse 0.8s ease-in-out infinite alternate}@keyframes brMatePulse{to{background:#5a1a0ad9}}
#brHud .br-map{position:absolute;left:12px;top:178px;width:min(150px,22vh);height:min(150px,22vh);background:#0a1a10cc;border:2px solid #fff4;border-radius:10px}`;
  document.head.appendChild(css);
  const $ = (s) => hud.querySelector(s), mapC = $('.br-map'), mx = mapC.getContext('2d');

  const V = {
    active: false, pack: null, players: new Map(), myId: 0, myChute: 0, size: [60, 60], jumpSent: false, chuteSent: false, chuteLocal: false, duo: false, squadKey: '',
    start(pack, myId, size) { V.active = true; V.myId = myId; V.size = size || V.size; V.jumpSent = V.chuteSent = false; V.chuteLocal = false; root.visible = true; hud.classList.remove('hidden'); document.body.classList.add('br-on'); V.apply(pack); },
    stop() { V.active = false; V.pack = null; V.players.clear(); V.duo = false; V.squadKey = ''; mateMark.visible = false; hud.querySelector('.br-mate').classList.add('hidden'); root.visible = false; hud.classList.add('hidden'); document.body.classList.remove('br-on'); document.body.dataset.brAir = ''; for (const m of [...chutes.values(), ...rocks.values(), ...seats.values()]) root.remove(m.mesh || m); chutes.clear(); rocks.clear(); seats.clear(); },
    apply(pack) { if (!pack) return; V.pack = pack; V.players = unpackPlayers(pack.p); V.duo = !!pack.d; V.squadKey = V.duo ? `${V.myId}:${V.mateOf(V.myId)}` : ''; const me = V.players.get(V.myId); if (me && me.st !== 'plane') V.jumpSent = false; if (me && me.st !== 'air') { V.chuteSent = false; V.chuteLocal = false; } },
    st(id) { const p = V.players.get(id); return p ? p.st : ''; },
    sameSquad(a, b) { if (!V.duo || !a || !b) return false; const pa = V.players.get(a), pb = V.players.get(b); return !!(pa && pb && pa.sq === pb.sq); },
    mateOf(id) { if (!V.duo) return 0; for (const [k] of V.players) if (k !== id && V.sameSquad(k, id)) return k; return 0; },
    me() { return V.players.get(V.myId) || null; },
    planePos(T) { return V.pack ? planeAt(V.pack.r, T) : null; },
    canJump(T) { return !!V.pack && planeCanJump(V.pack.r, T); },
    zone(T) { return V.pack ? zoneAt({ circles: V.pack.c, start: V.pack.zs }, T) : null; },
    seat(id) { return seatOf(V.players, id); },
    rock(id, pos, vel) { const m = new THREE.Mesh(rockGeo, rockMat); root.add(m); rocks.set(id, { mesh: m, r: { x: pos[0], y: pos[1], z: pos[2], vx: vel[0], vy: vel[1], vz: vel[2], vyS: 0, t: 0 } }); m.position.set(pos[0], pos[1], pos[2]); },
    rockGone(id) { const k = rocks.get(id); if (k) { root.remove(k.mesh); rocks.delete(id); } },
    update(dt, T, ctx) {
      if (!V.active || !V.pack) return;
      const P = V.pack, R = P.r, q = planeAt(R, T), done = (T - R.delay) * R.speed > R.len + 30;
      plane.visible = !done && T >= R.delay - 0.5; plane.position.set(q.x, q.y + 2.2, q.z); plane.rotation.y = Math.atan2(R.dx, R.dz);
      const z = V.zone(T);
      wall.position.set(z.cur.x, 30, z.cur.z); wall.scale.set(z.cur.r, 90, z.cur.r);
      nextWall.visible = z.stage !== 'done' && z.next.r < z.cur.r - 0.5; nextWall.position.set(z.next.x, 20, z.next.z); nextWall.scale.set(Math.max(0.1, z.next.r), 50, Math.max(0.1, z.next.r));
      // quem está no avião não aparece; quem está de paraquedas ganha a lona
      const seen = new Set(), gq = new Set();
      for (const [id, p] of V.players) {
        const e = ctx.entOf(id);
        if (p.st === 'gq') gq.add(id);
        if (!e || (!e.model && id !== V.myId)) continue; // eu (1ª pessoa) não tenho boneco, mas a minha lona aparece
        if (e.model && (p.st === 'plane' || p.st === 'out' || p.st === 'gq')) e.model.group.visible = false;
        const chuteOn = id === V.myId ? !!V.chuteLocal : p.chute; // o meu segue o estado local (o servidor de produção ainda não sabe fechar)
        if (p.st === 'air' && chuteOn && e.alive) {
          seen.add(id); const ck = id === V.myId ? (V.myChute | 0) : (p.ck | 0); // skin do paraquedas: a minha é a escolhida aqui; a dos outros vem no pacote do servidor
          let c = chutes.get(id); if (c && c.userData.ck !== ck) { root.remove(c); chutes.delete(id); c = null; }
          if (!c) { c = makeChute(ck); c.userData.ck = ck; root.add(c); chutes.set(id, c); }
          c.position.set(e.pos.x, e.pos.y + 1.3, e.pos.z); c.rotation.y = e.yaw || 0; if (c.userData.tick) c.userData.tick(T);
        }
      }
      for (const [id, c] of chutes) if (!seen.has(id)) { root.remove(c); chutes.delete(id); }
      // arquibancada: bonequinhos rosados no lugar de cada um da fila (o seu fica de fora: é a sua câmera)
      for (const id of gq) if (id !== V.myId) { let m = seats.get(id); if (!m) { m = new THREE.Mesh(seatGeo, seatMat); root.add(m); seats.set(id, m); } const s = V.seat(id); m.position.set(s.x, s.y + 0.8, s.z); }
      for (const [id, m] of seats) if (!gq.has(id) || id === V.myId) { root.remove(m); seats.delete(id); }
      for (const [, k] of rocks) { stepRock(k.r, dt); k.mesh.position.set(k.r.x, k.r.y, k.r.z); }
      // HUD
      const me = V.me(), st = me ? me.st : 'out';
      const al = `🐷 ${P.n} vivos${V.duo && P.ns ? ` · ${P.ns} duplas` : ''}${me && me.kills ? ` · ${me.kills} abates` : ''}`, alEl = $('.br-alive'); if (alEl.textContent !== al) alEl.textContent = al; // só mexe no DOM quando muda
      const zEl = $('.br-zone');
      const zt = z.stage === 'done' ? 'Zona fechada' : z.stage === 'wait' ? `Zona ${z.phase + 1}/${BR.ZONE.plan.length} fecha em ${fmt(z.left)}` : `Zona fechando · ${fmt(z.left)}`;
      if (zEl.textContent !== zt) zEl.textContent = zt; zEl.classList.toggle('warn', z.stage === 'shrink');
      // tempestade: nível (fase) e dano por segundo de quem está fora da zona, que sobe a cada fase
      const sEl = $('.br-storm'), nPh = BR.ZONE.plan.length;
      const stxt = z.stage === 'done' ? `🌪️ Tempestade final · dano ${BR.ZONE.afterDps}/s fora` : z.phase === 0 && z.dps <= 0 ? `🌪️ Tempestade nível 1/${nPh} · dano ${BR.ZONE.plan[0].dps}/s fora ao fechar` : `🌪️ Tempestade nível ${Math.min(nPh, z.phase + 1)}/${nPh} · dano ${Math.max(1, z.dps)}/s fora`;
      if (sEl.textContent !== stxt) sEl.textContent = stxt; sEl.classList.toggle('hot', z.dps >= 7);
      // duo: quadro do parceiro (nome, vida, caído, Gulag) e o losango em cima dele
      const mid = V.mateOf(V.myId), mEl = $('.br-mate'), mate = mid ? ctx.entOf(mid) : null, ms = mid ? V.st(mid) : '';
      if (mid) {
        const state = ms === 'out' ? 'eliminado' : ms === 'gq' || ms === 'gf' ? `no ${N0.gulag}` : ms === 'plane' ? 'no avião' : ms === 'air' ? 'caindo' : mate && mate.down ? `CAÍDO · segure L perto dele${mate.revP ? ` ${Math.round(mate.revP * 100)}%` : ''}` : mate && mate.alive ? `❤ ${Math.max(0, Math.round(mate.hp || 0))}` : '…';
        const line = `🤝 Dupla: ${ctx.nameOf(mid) || '?'} · ${state}`;
        if (mEl.textContent !== line) mEl.textContent = line;
        mEl.classList.remove('hidden'); mEl.classList.toggle('down', !!(mate && mate.down));
        const show = !!(mate && mate.alive && mate.pos && (ms === 'ground' || ms === 'air') && mate.model && mate.model.group.visible !== false);
        mateMark.visible = show; if (show) mateMark.position.set(mate.pos.x, mate.pos.y + (mate.down ? 1.4 : 3.0), mate.pos.z);
      } else { mEl.classList.add('hidden'); mateMark.visible = false; }
      document.body.dataset.brAir = st === 'plane' || st === 'air' ? st : ''; // celular: o botão PULA vira SALTA/PARAQUEDAS na queda
      let tip = '';
      const N = BR.NAMES;
      if (P.o) tip = P.w === V.myId || V.sameSquad(P.w, V.myId) ? `🏆 ${N.victory}${V.duo ? ' (a dupla!)' : ''}!` : `${N.victory}: ${ctx.nameOf(P.w) || '—'}${V.duo && V.mateOf(P.w) ? ` + ${ctx.nameOf(V.mateOf(P.w)) || '?'}` : ''}`;
      else if (st === 'plane') tip = V.canJump(T) ? (V.jumpSent ? 'Saltando…' : 'ESPAÇO ou E salta do avião') : (T < R.delay ? 'Decolando…' : 'Ainda fora da ilha… ESPAÇO salta assim que der');
      else if (st === 'air') tip = V.chuteLocal ? 'Paraquedas aberto · ESPAÇO: abrir/fechar paraquedas · WASD guia' : 'Queda livre · ESPAÇO: abrir/fechar paraquedas (abre sozinho perto do chão)';
      else if (st === 'gq') tip = `${N.gulag}: espera o seu duelo · clique taca pedra (não mata)${P.f ? ` · ${ctx.nameOf(P.f[0])} × ${ctx.nameOf(P.f[1])}` : ''}`;
      else if (st === 'gf') tip = P.f && T < P.f[2] ? `${N.gulag}: prepara… vence e volta pra ilha` : `${N.gulag}: ${fmt(P.f ? P.f[3] - T : 0)}`;
      else if (st === 'out') tip = me && me.place ? `${N.out} · ${me.place}º lugar` : V.duo && mid ? `${N.out} · sua dupla segue viva` : N.out;
      else if (st === 'ground' && ctx.me && ctx.me.alive && z.stage !== 'done' && Math.hypot(ctx.me.pos.x - z.cur.x, ctx.me.pos.z - z.cur.z) > z.cur.r) tip = '⚠️ Fora da zona: volta pro círculo';
      if (st === 'ground' && !tip && ctx.offer) tip = ctx.offer;
      const tipEl = $('.br-tip'); if (tipEl.textContent !== tip) tipEl.textContent = tip;
      if (!(T - lastMapT < 0.1 && T >= lastMapT)) { lastMapT = T; drawMap(T, z, ctx); } // minimapa a ~10 Hz (canvas 2D redesenhado inteiro)
    },
  };
  let lastMapT = -1;
  function drawMap(T, z, ctx) {
    const W = mapC.width, [hx, hz] = V.size, k = (W - 10) / (2 * Math.max(hx, hz));
    const X = (x) => W / 2 + x * k, Y = (zz) => W / 2 + zz * k;
    mx.clearRect(0, 0, W, W);
    mx.fillStyle = '#2f5a35'; mx.fillRect(X(-hx), Y(-hz), 2 * hx * k, 2 * hz * k);
    const R = V.pack.r;
    if (V.st(V.myId) === 'plane') { mx.strokeStyle = '#fff8'; mx.setLineDash([4, 4]); mx.beginPath(); mx.moveTo(X(R.x0), Y(R.z0)); mx.lineTo(X(R.x0 + R.dx * R.len), Y(R.z0 + R.dz * R.len)); mx.stroke(); mx.setLineDash([]); const q = planeAt(R, T); mx.fillStyle = '#f2a0b5'; mx.beginPath(); mx.arc(X(q.x), Y(q.z), 4, 0, 7); mx.fill(); }
    if (z.next && z.stage !== 'done') { mx.strokeStyle = '#ffffffaa'; mx.lineWidth = 1.5; mx.beginPath(); mx.arc(X(z.next.x), Y(z.next.z), z.next.r * k, 0, 7); mx.stroke(); }
    mx.strokeStyle = '#ff7a3a'; mx.lineWidth = 2; mx.beginPath(); mx.arc(X(z.cur.x), Y(z.cur.z), Math.max(1, z.cur.r * k), 0, 7); mx.stroke();
    // duo: parceiro (bolinha verde) · espectador: quem você assiste (branco)
    const mid = V.mateOf(V.myId), mate = mid ? ctx.entOf(mid) : null;
    if (mate && mate.alive && mate.pos && mate.pos.y < BR.GULAG.y - 20 && (V.st(mid) === 'ground' || V.st(mid) === 'air')) { mx.fillStyle = mate.down ? '#ff8a5a' : '#7dff7a'; mx.strokeStyle = '#0a2a12'; mx.lineWidth = 2; mx.beginPath(); mx.arc(X(mate.pos.x), Y(mate.pos.z), 4.5, 0, 7); mx.fill(); mx.stroke(); }
    const w = ctx.watch; if (w && w.alive && w.pos && w !== mate) { mx.save(); mx.translate(X(w.pos.x), Y(w.pos.z)); mx.rotate(-(w.yaw || 0)); mx.fillStyle = '#ffffff'; mx.beginPath(); mx.moveTo(0, -6); mx.lineTo(4, 4); mx.lineTo(-4, 4); mx.closePath(); mx.fill(); mx.restore(); }
    for (const bike of ctx.motos || []) { if (!bike.alive) continue; mx.fillStyle = bike.rider ? '#ffb347' : '#ff5a4a'; mx.beginPath(); mx.arc(X(bike.x), Y(bike.z), 3.4, 0, 7); mx.fill(); }
    const p = ctx.me; if (p && p.alive && p.pos.y < BR.GULAG.y - 20) { mx.save(); mx.translate(X(p.pos.x), Y(p.pos.z)); mx.rotate(-p.yaw); mx.fillStyle = '#ffd27a'; mx.beginPath(); mx.moveTo(0, -6); mx.lineTo(4, 4); mx.lineTo(-4, 4); mx.closePath(); mx.fill(); mx.restore(); }
  }
  return V;
}
