// ============================================================
//  Killstreak: Docão Blindado — id: 'juggernaut'
//  Módulo autocontido. Veste armadura pesada com muita vida extra (400 HP),
//  redução de dano, velocidade reduzida e Minigun do Galpão por tempo limitado ou até morrer.
// ============================================================
import * as THREE from 'three';
import { JUGGERNAUT } from './shared/killstreaks.js';

const JUG_NAME = 'Docão Blindado';

// ---------- capacete (visão de dentro) ----------
// SVG esticado na tela (preserveAspectRatio none), coordenadas em 1600x900.
// Capacete fechado visto por dentro: cúpula escura em volta, a borda interna do capacete descendo em cima,
// almofadas das bochechas nas laterais e a queixeira/protetor de queixo subindo embaixo.
// A abertura (por onde se vê o jogo) tem o topo abaulado como a testa do capacete e a base reta sobre a queixeira.
const HELMET_OPENING = 'M300,150 C560,96 1040,96 1300,150 C1420,176 1470,300 1466,430 C1463,620 1450,740 1400,770 L200,770 C150,740 137,620 134,430 C130,300 180,176 300,150 Z';

function helmetSvg() {
  return `
  <svg class="jg-visor" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <radialGradient id="jgShell" cx=".5" cy=".42" r=".75">
        <stop offset="0" stop-color="#3a3835"/>
        <stop offset=".55" stop-color="#262422"/>
        <stop offset="1" stop-color="#121110"/>
      </radialGradient>
      <linearGradient id="jgDome" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#45423e"/>
        <stop offset=".55" stop-color="#2c2a27"/>
        <stop offset="1" stop-color="#1a1816"/>
      </linearGradient>
      <linearGradient id="jgCheek" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#1d1714"/>
        <stop offset=".75" stop-color="#2a221d"/>
        <stop offset="1" stop-color="#3a2f28"/>
      </linearGradient>
      <linearGradient id="jgCheekR" x1="1" y1="0" x2="0" y2="0">
        <stop offset="0" stop-color="#1d1714"/>
        <stop offset=".75" stop-color="#2a221d"/>
        <stop offset="1" stop-color="#3a2f28"/>
      </linearGradient>
      <linearGradient id="jgGuard" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#34312e"/>
        <stop offset=".25" stop-color="#262320"/>
        <stop offset="1" stop-color="#131110"/>
      </linearGradient>
      <linearGradient id="jgChinPad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#3b302a"/>
        <stop offset="1" stop-color="#1c1613"/>
      </linearGradient>
      <radialGradient id="jgVig" cx=".5" cy=".5" r=".72">
        <stop offset=".55" stop-color="#000" stop-opacity="0"/>
        <stop offset="1" stop-color="#0b0806" stop-opacity=".55"/>
      </radialGradient>
      <linearGradient id="jgGlass" x1="0" y1="0" x2=".7" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity=".12"/>
        <stop offset=".28" stop-color="#fff" stop-opacity=".03"/>
        <stop offset=".45" stop-color="#fff" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="jgTint" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffb347" stop-opacity=".08"/>
        <stop offset="1" stop-color="#ffb347" stop-opacity=".02"/>
      </linearGradient>
      <clipPath id="jgClip"><path d="${HELMET_OPENING}"/></clipPath>
      <filter id="jgBlur5" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="5"/></filter>
      <filter id="jgBlur12" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="12"/></filter>
      <linearGradient id="jgBrow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".8"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
    </defs>

    <!-- casca do capacete em volta da abertura -->
    <path d="M0,0 H1600 V900 H0 Z ${HELMET_OPENING}" fill="url(#jgShell)" fill-rule="evenodd"/>

    <!-- vidro: leve tom âmbar, vinheta e reflexo -->
    <rect width="1600" height="900" fill="url(#jgTint)" clip-path="url(#jgClip)"/>
    <rect width="1600" height="900" fill="url(#jgVig)" clip-path="url(#jgClip)"/>
    <g clip-path="url(#jgClip)"><path d="M180,80 L800,80 L360,660 L120,660 Z" fill="url(#jgGlass)"/></g>
    <!-- sombra que a borda de cima do capacete joga dentro do visor -->
    <g clip-path="url(#jgClip)"><rect x="0" y="90" width="1600" height="110" fill="url(#jgBrow)"/></g>

    <!-- aro interno do visor -->
    <path d="${HELMET_OPENING}" fill="none" stroke="#000" stroke-opacity=".55" stroke-width="34" filter="url(#jgBlur12)" clip-path="url(#jgClip)"/>
    <path d="${HELMET_OPENING}" fill="none" stroke="#0a0908" stroke-width="18"/>
    <path d="${HELMET_OPENING}" fill="none" stroke="#5b554d" stroke-width="3" opacity=".8"/>

    <!-- borda interna da frente do capacete, descendo em curva sobre o topo do visor -->
    <path d="M0,0 H1600 V34 C1180,104 420,104 0,34 Z" fill="url(#jgDome)"/>
    <path d="M0,34 C420,104 1180,104 1600,34" fill="none" stroke="#080706" stroke-width="14"/>
    <path d="M0,26 C420,96 1180,96 1600,26" fill="none" stroke="#777066" stroke-width="3" opacity=".55"/>
    <path d="M0,42 C420,112 1180,112 1600,42 L1600,80 C1180,150 420,150 0,80 Z" fill="#000" opacity=".5" filter="url(#jgBlur12)"/>
    <!-- rebites internos da borda de cima -->
    <g>
      <circle cx="330" cy="52" r="8" fill="#0e0c0b"/><circle cx="330" cy="52" r="5.5" fill="#8d867b"/>
      <circle cx="1270" cy="52" r="8" fill="#0e0c0b"/><circle cx="1270" cy="52" r="5.5" fill="#8d867b"/>
    </g>

    <!-- almofadas das bochechas, encostadas no rosto, vistas por dentro -->
    <path d="M0,250 C70,262 150,300 196,372 C236,436 236,548 206,640 C186,780 120,830 0,860 Z" fill="url(#jgCheek)"/>
    <path d="M1600,250 C1530,262 1450,300 1404,372 C1364,436 1364,548 1394,640 C1414,780 1480,830 1600,860 Z" fill="url(#jgCheekR)"/>
    <path d="M196,372 C236,436 236,548 206,640" fill="none" stroke="#0b0908" stroke-width="8" opacity=".8"/>
    <path d="M1404,372 C1364,436 1364,548 1394,640" fill="none" stroke="#0b0908" stroke-width="8" opacity=".8"/>
    <path d="M60,330 C120,350 170,400 190,470" fill="none" stroke="#8a7458" stroke-width="3" stroke-dasharray="12 9" opacity=".45"/>
    <path d="M1540,330 C1480,350 1430,400 1410,470" fill="none" stroke="#8a7458" stroke-width="3" stroke-dasharray="12 9" opacity=".45"/>
    <path d="M70,700 C110,660 150,660 176,700 C150,780 100,820 40,830" fill="none" stroke="#8a7458" stroke-width="3" stroke-dasharray="12 9" opacity=".35"/>

    <!-- protetor de queixo / queixeira: sobe pela base da tela, com a almofada do queixo no meio -->
    <path d="M0,900 L0,800 C260,748 560,724 800,724 C1040,724 1340,748 1600,800 L1600,900 Z" fill="url(#jgGuard)"/>
    <path d="M0,800 C260,748 560,724 800,724 C1040,724 1340,748 1600,800" fill="none" stroke="#070605" stroke-width="14"/>
    <path d="M0,792 C260,740 560,716 800,716 C1040,716 1340,740 1600,792" fill="none" stroke="#6e675d" stroke-width="3" opacity=".6"/>
    <path d="M560,900 C580,826 680,792 800,792 C920,792 1020,826 1040,900 Z" fill="url(#jgChinPad)"/>
    <path d="M560,900 C580,826 680,792 800,792 C920,792 1020,826 1040,900" fill="none" stroke="#0b0908" stroke-width="7" opacity=".85"/>
    <path d="M610,890 C630,840 700,816 800,816 C900,816 970,840 990,890" fill="none" stroke="#8a7458" stroke-width="3" stroke-dasharray="12 9" opacity=".45"/>
    <!-- furinhos de ventilação na queixeira -->
    <g fill="#070605" opacity=".85">
      <circle cx="300" cy="846" r="9"/><circle cx="350" cy="858" r="9"/><circle cx="400" cy="868" r="9"/>
      <circle cx="1300" cy="846" r="9"/><circle cx="1250" cy="858" r="9"/><circle cx="1200" cy="868" r="9"/>
    </g>
  </svg>`;
}

function ensureJuggHud() {
  let el = document.getElementById('juggHud');
  if (!el) {
    el = document.createElement('div');
    el.id = 'juggHud';
    el.hidden = true;
    el.innerHTML = `
      ${helmetSvg()}
      <div class="jg-badge">
        <b>${JUG_NAME.toUpperCase()}</b>
        <div class="jg-bar"><span></span></div>
        <small></small>
      </div>
    `;
    document.body.appendChild(el);
    const st = document.createElement('style');
    st.textContent = `
      #juggHud{position:fixed;inset:0;z-index:19;pointer-events:none;user-select:none}
      #juggHud[hidden]{display:none!important}
      #juggHud .jg-visor{position:absolute;inset:0;width:100%;height:100%;display:block}
      /* com o capacete, a barra CALOR sobe pra ficar acima da queixeira */
      body:has(#juggHud:not([hidden])) #mgHud{bottom:150px}
      #juggHud .jg-badge{
        position:absolute;top:78px;left:50%;transform:translateX(-50%);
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

// A barra CALOR da minigun (#mgHud) só é repintada pelo HUD durante a partida. Quando o juggernaut
// acaba (tempo, morte, volta ao menu), escondemos aqui; se o jogador continuar vivo com a minigun, o HUD mostra de novo.
function hideMiniHud() {
  const n = document.getElementById('mgHud');
  if (n) n.hidden = true;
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
      deps.flashMsg(`${JUG_NAME} renovado!`);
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
      deps.flashMsg(`${JUG_NAME} · ${JUGGERNAUT.hp} HP + Minigun (${JUGGERNAUT.life}s)`);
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
    hideMiniHud();
    if (notify && ent && ent.isPlayer && ent.alive) {
      deps.flashMsg(`Armadura do ${JUG_NAME} encerrada`);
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
