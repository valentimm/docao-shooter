// ============================================================
//  Killstreak: Docão Blindado (Juggernaut) — id: 'juggernaut'
//  Módulo autocontido. Veste armadura pesada com muita vida extra (400 HP),
//  redução de dano, velocidade reduzida e Minigun do Galpão por tempo limitado ou até morrer.
// ============================================================
import * as THREE from 'three';
import { JUGGERNAUT } from './shared/killstreaks.js';

function ensureJuggHud() {
  let el = document.getElementById('juggHud');
  if (!el) {
    el = document.createElement('div');
    el.id = 'juggHud';
    el.hidden = true;
    el.innerHTML = `
      <div class="jg-visor"></div>
      <div class="jg-badge">
        <b>DOCÃO BLINDADO · JUGGERNAUT</b>
        <div class="jg-bar"><span></span></div>
        <small></small>
      </div>
    `;
    document.body.appendChild(el);
    const st = document.createElement('style');
    st.textContent = `
      #juggHud{position:fixed;inset:0;z-index:19;pointer-events:none;user-select:none}
      #juggHud[hidden]{display:none!important}
      #juggHud .jg-visor{
        position:absolute;inset:0;
        box-shadow:inset 0 0 0 10px rgba(30,24,20,.72), inset 0 0 90px rgba(18,12,8,.68);
        border:3px solid rgba(214,162,74,.45);
      }
      #juggHud .jg-badge{
        position:absolute;top:16px;left:50%;transform:translateX(-50%);
        display:flex;flex-direction:column;align-items:center;gap:4px;
        padding:6px 14px;border-radius:8px;
        background:rgba(20,16,14,.86);border:2px solid #d6a24a;
        box-shadow:0 6px 18px rgba(0,0,0,.45);
      }
      #juggHud .jg-badge b{
        font-family:var(--font);font-size:13px;letter-spacing:.9px;color:#ffd98a;
        text-shadow:0 1px 0 #000;
      }
      #juggHud .jg-bar{
        width:180px;height:8px;border-radius:4px;overflow:hidden;
        background:rgba(0,0,0,.6);border:1px solid rgba(255,217,138,.4);
      }
      #juggHud .jg-bar span{
        display:block;height:100%;width:100%;
        background:linear-gradient(90deg,#d97b2b,#ffd25a);
      }
      #juggHud .jg-badge small{
        font-family:var(--font);font-size:11px;color:#f2e6dc;letter-spacing:.4px;
      }
    `;
    document.head.appendChild(st);
  }
  return el;
}

function makeArmorMesh() {
  const g = new THREE.Group();
  const iron = new THREE.MeshLambertMaterial({ color: 0x3a3d42 });
  const brass = new THREE.MeshLambertMaterial({ color: 0xc9963b });
  const visorMat = new THREE.MeshBasicMaterial({ color: 0xffc857 });

  // Peitoral pesado de ferro de celeiro
  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 0.68), iron);
  chest.position.y = 1.05;
  g.add(chest);

  const trim = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.14, 0.72), brass);
  trim.position.y = 1.38;
  g.add(trim);

  // Ombreiras largas
  for (const sx of [-0.62, 0.62]) {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.56), iron);
    pad.position.set(sx, 1.36, 0);
    g.add(pad);
    const rivet = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.6), brass);
    rivet.position.set(sx, 1.36, 0);
    g.add(rivet);
  }

  // Capacete blindado com viseira âmbar
  const helm = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.58, 0.68), iron);
  helm.position.y = 1.72;
  g.add(helm);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.08), visorMat);
  visor.position.set(0, 1.72, -0.34);
  g.add(visor);

  return g;
}

export function createJuggernautSystem(deps) {
  // deps: { getPlayer, getTime, equipHeavyWeapon, restoreWeapon, flashMsg, sfx }
  let active = null; // { ent, born, until, prevSlot0, prevWeapon, prevHpCap, armorMesh }

  function attachArmor(ent) {
    if (!ent || !ent.model || !ent.model.group) return null;
    const mesh = makeArmorMesh();
    ent.model.group.add(mesh);
    return mesh;
  }

  function detachArmor(a) {
    if (a && a.armorMesh && a.armorMesh.parent) {
      a.armorMesh.parent.remove(a.armorMesh);
    }
  }

  function activate(ent) {
    if (!ent || !ent.alive) return false;
    const now = deps.getTime();
    if (active && active.ent === ent) {
      // Renova armadura e tempo
      active.until = now + JUGGERNAUT.life;
      ent.hpCap = JUGGERNAUT.hp;
      ent.hp = JUGGERNAUT.hp;
      deps.flashMsg('Docão Blindado (Juggernaut) renovado!');
      return true;
    }
    if (active) deactivate(false);

    const prevSlot0 = ent.slots ? ent.slots[0] : 0;
    const prevWeapon = ent.weapon;
    const prevHpCap = ent.hpCap || 100;

    ent.juggernaut = true;
    ent.hpCap = JUGGERNAUT.hp;
    ent.hp = JUGGERNAUT.hp;

    if (deps.equipHeavyWeapon) deps.equipHeavyWeapon(ent);
    const armorMesh = attachArmor(ent);

    active = {
      ent,
      born: now,
      until: now + JUGGERNAUT.life,
      prevSlot0,
      prevWeapon,
      prevHpCap,
      armorMesh,
    };

    if (deps.sfx && deps.sfx.pickup) deps.sfx.pickup();
    if (ent.isPlayer) {
      deps.flashMsg(`Docão Blindado (Juggernaut) · ${JUGGERNAUT.hp} HP + Minigun (${JUGGERNAUT.life}s)`);
      const hud = ensureJuggHud();
      hud.hidden = false;
      const bar = hud.querySelector('.jg-bar span');
      if (bar) bar.style.width = '100%';
      const small = hud.querySelector('small');
      if (small) small.textContent = `ARMADURA ${JUGGERNAUT.hp}/${JUGGERNAUT.hp} · ${JUGGERNAUT.life}s`;
    }
    return true;
  }

  function deactivate(notify = true) {
    if (!active) return;
    const a = active;
    active = null;
    detachArmor(a);

    const ent = a.ent;
    if (ent) {
      ent.juggernaut = false;
      ent.hpCap = a.prevHpCap > 100 ? a.prevHpCap : 100;
      if (ent.alive) {
        ent.hp = Math.min(ent.hp, ent.hpCap);
        if (deps.restoreWeapon) deps.restoreWeapon(ent, a.prevSlot0, a.prevWeapon);
      }
    }

    const hud = document.getElementById('juggHud');
    if (hud) hud.hidden = true;
    if (notify && ent && ent.isPlayer && ent.alive) {
      deps.flashMsg('Armadura do Docão Blindado (Juggernaut) encerrada');
    }
  }

  function update(dt) {
    if (!active) return;
    const now = deps.getTime();
    const ent = active.ent;
    if (!ent || !ent.alive) {
      deactivate(false);
      return;
    }
    if (now >= active.until) {
      deactivate(true);
      return;
    }
    if (ent.isPlayer) {
      const hud = ensureJuggHud();
      hud.hidden = false;
      const pct = Math.max(0, Math.min(100, (ent.hp / JUGGERNAUT.hp) * 100));
      const bar = hud.querySelector('.jg-bar span');
      if (bar) bar.style.width = pct.toFixed(1) + '%';
      const rem = Math.max(0, Math.ceil(active.until - now));
      const small = hud.querySelector('small');
      if (small) small.textContent = `ARMADURA ${Math.ceil(ent.hp)}/${JUGGERNAUT.hp} · ${rem}s`;
    }
  }

  function speedMul(ent) {
    return active && active.ent === ent && ent.alive ? JUGGERNAUT.speedMul : 1;
  }

  function damageMul(ent) {
    return active && active.ent === ent && ent.alive ? JUGGERNAUT.dmgMul : 1;
  }

  function isActive(ent) {
    if (!active) return false;
    return ent ? active.ent === ent : true;
  }

  function reset() {
    deactivate(false);
  }

  function getState() {
    if (!active) return { active: false };
    const now = deps.getTime();
    return {
      active: true,
      hp: Math.ceil(active.ent.hp),
      hpCap: active.ent.hpCap,
      remaining: Number(Math.max(0, active.until - now).toFixed(1)),
      speedMul: JUGGERNAUT.speedMul,
      dmgMul: JUGGERNAUT.dmgMul,
      weapon: active.ent.weapon,
    };
  }

  return { activate, deactivate, update, speedMul, damageMul, isActive, reset, getState };
}
