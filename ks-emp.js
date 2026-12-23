// ============================================================
//  Killstreak: Curto-circuito · EMP
//  Pulso eletromagnético que desativa HUD, mira e eletrônicos/killstreaks dos inimigos.
//  Nunca trava nem desativa o jogo de quem usou.
//  Módulo isolado: recebe dependências via ctx de main.js.
// ============================================================
import { EMP } from './shared/killstreaks.js';

const EMP_CSS = `
#empHud{
  position:fixed;top:158px;left:50%;transform:translateX(-50%);z-index:20;
  display:flex;align-items:center;gap:10px;padding:6px 12px;
  background:rgba(8,18,24,.9);border:2px solid #48e5ff;border-radius:8px;
  pointer-events:none;user-select:none;font-family:var(--font);
  box-shadow:0 0 16px rgba(72,229,255,.32);
}
#empHud[hidden]{display:none!important}
#empHud b{font-size:13px;color:#7cf0ff;letter-spacing:.5px}
#empHud small{font-size:15px;color:#fff;font-variant-numeric:tabular-nums}
#empFlash{
  position:fixed;inset:0;z-index:28;pointer-events:none;opacity:0;
  background:radial-gradient(circle,rgba(120,240,255,.12),rgba(40,180,255,.45));
}
#empJamOverlay{
  position:fixed;inset:0;z-index:26;pointer-events:none;user-select:none;
  background:repeating-linear-gradient(0deg,rgba(72,229,255,.06) 0 2px,rgba(0,0,0,.09) 2px 4px);
  box-shadow:inset 0 0 70px rgba(40,190,255,.38);
}
#empJamOverlay[hidden]{display:none!important}
#empJamOverlay .emp-jam-tag{
  position:absolute;top:24px;left:50%;transform:translateX(-50%);
  padding:6px 14px;background:rgba(8,14,20,.88);border:2px solid #48e5ff;border-radius:6px;
  font-family:var(--font);font-size:14px;color:#9cf4ff;letter-spacing:1px;text-shadow:0 1px 0 #000;
}
body.emp-jammed #crosshair{visibility:hidden!important}
body.emp-jammed #uav{display:none!important}
body.emp-jammed #streakBar{opacity:.12!important;filter:grayscale(1) blur(1px)}
body.emp-jammed #hud{opacity:.18!important;filter:grayscale(1) contrast(1.4)}
`;

export function createEmp(ctx) {
  const { THREE } = ctx;
  const V3 = THREE.Vector3;

  let friendlyUntil = 0;  // EMP ativo disparado pelo jogador local (para mostrar badge)
  let localJamUntil = 0;  // EMP inimigo afetando o jogador local
  let lastDestroyed = 0;
  let lastAffected = 0;

  const waves = [];   // { dome, ring, born, life, maxR }
  const sparks = [];  // { mesh, life, maxLife, vel }
  const sparkGeo = new THREE.BoxGeometry(0.11, 0.11, 0.11);

  function ensureStyle() {
    if (!document.head || document.getElementById('emp-style')) return;
    const st = document.createElement('style');
    st.id = 'emp-style';
    st.textContent = EMP_CSS;
    document.head.appendChild(st);
  }

  function ensureFriendlyHud() {
    ensureStyle();
    let el = document.getElementById('empHud');
    if (!el) {
      el = document.createElement('div');
      el.id = 'empHud';
      el.hidden = true;
      el.innerHTML = '<b>CURTO-CIRCUITO</b><small data-emp-time>18s</small>';
      document.body.appendChild(el);
    }
    return el;
  }

  function ensureJamOverlay() {
    ensureStyle();
    let el = document.getElementById('empJamOverlay');
    if (!el) {
      el = document.createElement('div');
      el.id = 'empJamOverlay';
      el.hidden = true;
      el.innerHTML = '<div class="emp-jam-tag">CURTO-CIRCUITO INIMIGO · HUD E ELETRÔNICOS FORA DO AR (<span data-emp-jam>18s</span>)</div>';
      document.body.appendChild(el);
    }
    return el;
  }

  function pulseFlash() {
    ensureStyle();
    let el = document.getElementById('empFlash');
    if (!el) {
      el = document.createElement('div');
      el.id = 'empFlash';
      document.body.appendChild(el);
    }
    el.style.transition = 'none';
    el.style.opacity = '0.85';
    requestAnimationFrame(() => {
      el.style.transition = 'opacity .65s ease-out';
      el.style.opacity = '0';
    });
  }

  function spawnWave(origin) {
    const map = ctx.getMap();
    const maxR = Math.max((map && map.size && map.size[0]) || 48, (map && map.size && map.size[1]) || 48) * 1.15;

    const domeMat = new THREE.MeshBasicMaterial({
      color: 0x48e5ff,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false,
      wireframe: true,
    });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), domeMat);
    dome.position.copy(origin);
    ctx.scene.add(dome);

    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x8ef6ff,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.86, 1.0, 48), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(origin.x, ctx.groundAt(origin.x, origin.z, origin.y + 2) + 0.25, origin.z);
    ctx.scene.add(ring);

    waves.push({ dome, ring, born: ctx.getTime(), life: 1.4, maxR });
  }

  function spawnSparks(pos, count = 4) {
    for (let i = 0; i < count; i++) {
      if (sparks.length > 64) break;
      const mat = new THREE.MeshBasicMaterial({ color: i % 2 ? 0x5ceeff : 0xd8fcff, transparent: true, opacity: 0.95 });
      const m = new THREE.Mesh(sparkGeo, mat);
      m.position.set(
        pos.x + (Math.random() - 0.5) * 0.9,
        pos.y + 0.5 + Math.random() * 1.3,
        pos.z + (Math.random() - 0.5) * 0.9
      );
      ctx.scene.add(m);
      sparks.push({
        mesh: m,
        vel: new V3((Math.random() - 0.5) * 2.5, 1.2 + Math.random() * 2, (Math.random() - 0.5) * 2.5),
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6,
      });
    }
  }

  function setLocalJam(on) {
    if (document.body) document.body.classList.toggle('emp-jammed', on);
    const ov = ensureJamOverlay();
    ov.hidden = !on;
    if (ctx.onLocalEmpChanged) ctx.onLocalEmpChanged(on);
  }

  function trigger(caster) {
    const p = caster || ctx.getPlayer();
    const localPlayer = ctx.getPlayer();
    const now = ctx.getTime();
    const origin = p ? p.pos.clone().add(new V3(0, 2.2, 0)) : new V3(0, 4, 0);

    spawnWave(origin);
    pulseFlash();
    if (ctx.sfx && ctx.sfx.zap) ctx.sfx.zap();
    if (ctx.sfx && ctx.sfx.boom) ctx.sfx.boom(0.65);

    // 1) Destrói killstreaks/eletrônicos inimigos
    const destroyed = ctx.destroyEnemyStreaks ? ctx.destroyEnemyStreaks(p) : 0;
    lastDestroyed = destroyed;

    // 2) Marca todos os inimigos como afetados por EMP (nunca afeta quem usou ou aliados)
    let affected = 0;
    for (const e of ctx.getEntities()) {
      if (!e.alive || e === p || (p && ctx.isFriends(e, p))) continue;
      e.empUntil = now + EMP.life;
      if (!e.isPlayer) {
        // Bots levam um tranco elétrico curto e ficam desorientados durante o EMP
        e.stunUntil = Math.max(e.stunUntil || 0, now + EMP.botStun);
      }
      spawnSparks(e.pos, 6);
      affected++;
    }
    lastAffected = affected;

    if (p && localPlayer && p === localPlayer) {
      // Quem usou o EMP NUNCA tem HUD/mira travados — vê só o badge amigo
      friendlyUntil = now + EMP.life;
      const extra = destroyed > 0 ? ` · ${destroyed} eletrônico${destroyed > 1 ? 's' : ''} destruído${destroyed > 1 ? 's' : ''}` : '';
      ctx.flashMsg(`Curto-circuito ativado!${extra}`);
      if (destroyed > 0 && ctx.feedbackAward) ctx.feedbackAward(destroyed * EMP.points);
    } else if (localPlayer && (!p || !ctx.isFriends(localPlayer, p))) {
      // EMP inimigo atingiu o jogador local
      localJamUntil = now + EMP.life;
      localPlayer.empUntil = localJamUntil;
      setLocalJam(true);
      ctx.flashMsg('Curto-circuito inimigo · HUD e eletrônicos fora do ar!');
    }

    paintHud();
    return { destroyed, affected };
  }

  // Gancho para testar o efeito de EMP inimigo na tela do jogador local
  function triggerEnemyEmpOnLocal(seconds = EMP.life) {
    const localPlayer = ctx.getPlayer();
    const now = ctx.getTime();
    spawnWave(localPlayer ? localPlayer.pos.clone().add(new V3(0, 3, 0)) : new V3(0, 3, 0));
    pulseFlash();
    if (ctx.sfx && ctx.sfx.zap) ctx.sfx.zap();
    localJamUntil = now + seconds;
    if (localPlayer) localPlayer.empUntil = localJamUntil;
    setLocalJam(true);
    paintHud();
    return true;
  }

  function paintHud() {
    const now = ctx.getTime();
    const fHud = ensureFriendlyHud();
    if (friendlyUntil > now) {
      fHud.hidden = false;
      const tm = fHud.querySelector('[data-emp-time]');
      if (tm) tm.textContent = Math.ceil(friendlyUntil - now) + 's';
    } else {
      fHud.hidden = true;
    }

    const jamOv = ensureJamOverlay();
    if (localJamUntil > now) {
      jamOv.hidden = false;
      const jt = jamOv.querySelector('[data-emp-jam]');
      if (jt) jt.textContent = Math.ceil(localJamUntil - now) + 's';
    } else if (!jamOv.hidden) {
      setLocalJam(false);
    }
  }

  let sparkAccum = 0;

  function update(dt) {
    const now = ctx.getTime();

    // Atualiza ondas 3D do pulso EMP
    for (let i = waves.length - 1; i >= 0; i--) {
      const w = waves[i];
      const k = (now - w.born) / w.life;
      if (k >= 1) {
        ctx.scene.remove(w.dome);
        ctx.scene.remove(w.ring);
        w.dome.geometry.dispose();
        w.dome.material.dispose();
        w.ring.geometry.dispose();
        w.ring.material.dispose();
        waves.splice(i, 1);
      } else {
        const r = Math.max(0.5, k * w.maxR);
        w.dome.scale.setScalar(r);
        w.dome.material.opacity = (1 - k) * 0.34;
        w.ring.scale.setScalar(r);
        w.ring.material.opacity = (1 - k) * 0.85;
      }
    }

    // Faíscas elétricas em inimigos sob EMP
    sparkAccum += dt;
    if (sparkAccum >= 0.25) {
      sparkAccum = 0;
      for (const e of ctx.getEntities()) {
        if (e.alive && e.empUntil > now) spawnSparks(e.pos, 1);
      }
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life -= dt;
      if (s.life <= 0) {
        ctx.scene.remove(s.mesh);
        s.mesh.material.dispose();
        sparks.splice(i, 1);
      } else {
        s.mesh.position.addScaledVector(s.vel, dt);
        s.mesh.material.opacity = Math.max(0, s.life / s.maxLife);
      }
    }

    if (localJamUntil > 0 && now >= localJamUntil) {
      localJamUntil = 0;
      setLocalJam(false);
    }
    paintHud();
  }

  function clear() {
    friendlyUntil = 0;
    localJamUntil = 0;
    setLocalJam(false);
    const fHud = document.getElementById('empHud');
    if (fHud) fHud.hidden = true;
    for (const w of waves) {
      ctx.scene.remove(w.dome); ctx.scene.remove(w.ring);
      w.dome.geometry.dispose(); w.dome.material.dispose();
      w.ring.geometry.dispose(); w.ring.material.dispose();
    }
    waves.length = 0;
    for (const s of sparks) { ctx.scene.remove(s.mesh); s.mesh.material.dispose(); }
    sparks.length = 0;
  }

  return {
    grant: trigger,
    trigger,
    triggerEnemyEmpOnLocal,
    update,
    clear,
    isFriendlyActive: () => friendlyUntil > ctx.getTime(),
    isLocalJammed: () => localJamUntil > ctx.getTime(),
    getState: () => {
      const now = ctx.getTime();
      const jammedEnemies = ctx.getEntities().filter((e) => e.alive && e.empUntil > now && !e.isPlayer).length;
      return {
        friendlyActive: friendlyUntil > now,
        friendlyLeft: Math.max(0, friendlyUntil - now),
        localJammed: localJamUntil > now,
        localJamLeft: Math.max(0, localJamUntil - now),
        waves: waves.length,
        jammedEnemies,
        lastDestroyed,
        lastAffected,
      };
    },
  };
}
