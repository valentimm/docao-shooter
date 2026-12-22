// ============================================================
//  Mapa tático modular para killstreaks de área/linha
//  (Morteiros, Bombing Run, Napalm Strike).
//  Não altera killstreak-ui.js nem a paleta global da UI.
// ============================================================

const STYLE_ID = 'ksGrupo1MapStyle';
const ROOT_ID = 'ksGrupo1Map';

const CSS = `
#${ROOT_ID}{
  position:fixed;inset:0;z-index:48;
  display:flex;align-items:center;justify-content:center;
  background:rgba(10,12,14,.56);
  backdrop-filter:blur(2px);
  font-family:var(--font, system-ui, sans-serif);
  user-select:none;
}
#${ROOT_ID}[hidden]{display:none!important}
#${ROOT_ID} .ksm-box{
  background:rgba(20,17,15,.94);
  border:2px solid rgba(255,210,122,.48);
  border-radius:10px;
  padding:14px 16px 12px;
  box-shadow:0 16px 48px rgba(0,0,0,.62), inset 0 0 0 1px rgba(0,0,0,.65);
  color:#f5ebd8;
  max-width:92vw;
  display:flex;flex-direction:column;align-items:center;gap:10px;
}
#${ROOT_ID} .ksm-head{
  width:100%;display:flex;align-items:center;justify-content:space-between;gap:16px;
}
#${ROOT_ID} .ksm-title{
  font-weight:800;font-size:15px;letter-spacing:.8px;color:#ffd27a;
  text-shadow:0 1px 0 #000;
}
#${ROOT_ID} .ksm-step{
  font-weight:700;font-size:13px;color:#ffe7c2;
  background:rgba(255,255,255,.08);padding:2px 8px;border-radius:4px;
}
#${ROOT_ID} canvas{
  display:block;border-radius:6px;cursor:crosshair;
  border:2px solid rgba(255,210,122,.32);
  box-shadow:inset 0 0 24px rgba(0,0,0,.35);
}
#${ROOT_ID} .ksm-foot{
  width:100%;display:flex;align-items:center;justify-content:space-between;gap:10px;
  font-size:12px;color:#d8cbb8;
}
#${ROOT_ID} .ksm-btns{display:flex;gap:8px}
#${ROOT_ID} button{
  font:700 12px var(--font, system-ui, sans-serif);
  padding:5px 10px;border-radius:5px;cursor:pointer;
  border:1px solid rgba(255,210,122,.4);
  background:rgba(255,210,122,.14);color:#ffe8c2;
}
#${ROOT_ID} button:hover{background:rgba(255,210,122,.26)}
#${ROOT_ID} button.ksm-cancel{
  border-color:rgba(255,110,90,.45);background:rgba(255,90,70,.14);color:#ffd2cc;
}
`;

let active = null;

function ensureDom() {
  if (typeof document === 'undefined') return null;
  if (!document.getElementById(STYLE_ID)) {
    const st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  let root = document.getElementById(ROOT_ID);
  if (!root) {
    root = document.createElement('div');
    root.id = ROOT_ID;
    root.hidden = true;
    root.innerHTML = `
      <div class="ksm-box">
        <div class="ksm-head">
          <span class="ksm-title"></span>
          <span class="ksm-step"></span>
        </div>
        <canvas></canvas>
        <div class="ksm-foot">
          <span class="ksm-hint"></span>
          <div class="ksm-btns">
            <button type="button" class="ksm-quick">Rápido (Enter)</button>
            <button type="button" class="ksm-cancel">Cancelar (Esc)</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(root);
    const cvs = root.querySelector('canvas');
    cvs.addEventListener('click', onCanvasClick);
    cvs.addEventListener('mousemove', onCanvasMove);
    root.querySelector('.ksm-quick').addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      confirmQuick();
    });
    root.querySelector('.ksm-cancel').addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      closeTacticalTarget();
    });
  }
  return root;
}

function readArea(map) {
  const sx = map && Array.isArray(map.size) ? Number(map.size[0]) : 36;
  const sz = map && Array.isArray(map.size) ? Number(map.size[1]) : 36;
  return {
    halfX: Math.max(8, Number.isFinite(sx) && sx > 0 ? sx : 24),
    halfZ: Math.max(8, Number.isFinite(sz) && sz > 0 ? sz : 24),
    boxes: map && Array.isArray(map.boxes) ? map.boxes : [],
  };
}

function layoutCanvas(canvas, halfX, halfZ) {
  const viewW = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const viewH = typeof window !== 'undefined' ? window.innerHeight : 800;
  const maxW = Math.min(440, Math.max(200, viewW - 64));
  const maxH = Math.min(340, Math.max(160, Math.floor(viewH * 0.46)));
  const worldW = halfX * 2, worldH = halfZ * 2;
  let cssW = maxW, cssH = cssW * (worldH / worldW);
  if (cssH > maxH) { cssH = maxH; cssW = cssH * (worldW / worldH); }
  const dpr = Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 2);
  canvas.style.width = cssW + 'px';
  canvas.style.height = cssH + 'px';
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
}

function worldToPx(x, z, w, h, halfX, halfZ) {
  return [
    ((x + halfX) / (halfX * 2)) * w,
    ((halfZ - z) / (halfZ * 2)) * h,
  ];
}

function eventToWorld(ev, canvas, halfX, halfZ) {
  const r = canvas.getBoundingClientRect();
  if (!(r.width > 0) || !(r.height > 0)) return null;
  const px = Math.min(canvas.width, Math.max(0, (ev.clientX - r.left) * (canvas.width / r.width)));
  const py = Math.min(canvas.height, Math.max(0, (ev.clientY - r.top) * (canvas.height / r.height)));
  return {
    x: (px / canvas.width) * (halfX * 2) - halfX,
    z: halfZ - (py / canvas.height) * (halfZ * 2),
  };
}

function clampWorld(pt, halfX, halfZ) {
  return {
    x: Math.max(-halfX + 1.5, Math.min(halfX - 1.5, pt.x)),
    z: Math.max(-halfZ + 1.5, Math.min(halfZ - 1.5, pt.z)),
  };
}

export function quickTargetFromPlayer(player, map, mode = 'points', count = 3) {
  const area = readArea(map);
  const yaw = player ? player.yaw : 0;
  const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
  const rx = Math.cos(yaw), rz = -Math.sin(yaw);
  const px = player ? player.pos.x : 0;
  const pz = player ? player.pos.z : 0;
  const center = clampWorld({ x: px + fx * 12, z: pz + fz * 12 }, area.halfX, area.halfZ);
  if (mode === 'line') {
    return { center, dir: { x: fx, z: fz } };
  }
  const spots = [];
  for (let i = 0; i < count; i++) {
    const off = (i - (count - 1) / 2) * 5.5;
    spots.push(clampWorld({ x: center.x + rx * off, z: center.z + rz * off }, area.halfX, area.halfZ));
  }
  return spots;
}

function paint() {
  if (!active) return;
  const root = document.getElementById(ROOT_ID);
  if (!root) return;
  const canvas = root.querySelector('canvas');
  layoutCanvas(canvas, active.halfX, active.halfZ);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { width: w, height: h } = canvas;
  const { halfX, halfZ, boxes, accent, mode, points, hover, player, enemies, stripLen } = active;
  const scale = w / Math.max(1, parseFloat(canvas.style.width) || w);

  // Fundo estilo fazenda/gramado tático
  ctx.fillStyle = '#537a42';
  ctx.fillRect(0, 0, w, h);
  const step = 4;
  for (let x = -halfX; x < halfX; x += step) {
    for (let z = -halfZ; z < halfZ; z += step) {
      const alt = (Math.floor((x + halfX) / step) + Math.floor((z + halfZ) / step)) % 2 === 0;
      ctx.fillStyle = alt ? '#608c4c' : '#568044';
      const [l, t] = worldToPx(x, z + step, w, h, halfX, halfZ);
      const [r, b] = worldToPx(x + step, z, w, h, halfX, halfZ);
      ctx.fillRect(l, t, r - l, b - t);
    }
  }

  // Obstáculos do mapa
  for (const box of boxes) {
    if (!box || !Array.isArray(box.b) || box.b.length < 6) continue;
    const x0 = Number(box.b[0]), z0 = Number(box.b[2]), x1 = Number(box.b[3]), z1 = Number(box.b[5]);
    if (![x0, z0, x1, z1].every(Number.isFinite)) continue;
    const [l, t] = worldToPx(Math.min(x0, x1), Math.max(z0, z1), w, h, halfX, halfZ);
    const [r, b] = worldToPx(Math.max(x0, x1), Math.min(z0, z1), w, h, halfX, halfZ);
    ctx.fillStyle = typeof box.c === 'string' && box.c[0] === '#' ? box.c : '#7d532d';
    ctx.globalAlpha = 0.86;
    ctx.fillRect(l, t, Math.max(2, r - l), Math.max(2, b - t));
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(0,0,0,.35)';
    ctx.lineWidth = Math.max(1, scale);
    ctx.strokeRect(l, t, Math.max(2, r - l), Math.max(2, b - t));
  }

  // Alvos / inimigos visíveis (em Treino ou quando UAV estiver ligado)
  if (Array.isArray(enemies)) {
    for (const en of enemies) {
      const [ex, ey] = worldToPx(en.x, en.z, w, h, halfX, halfZ);
      ctx.beginPath();
      ctx.arc(ex, ey, 4 * scale, 0, Math.PI * 2);
      ctx.fillStyle = '#ff3b30';
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.2 * scale;
      ctx.stroke();
    }
  }

  // Posição do jogador
  if (player) {
    const [px, py] = worldToPx(player.pos.x, player.pos.z, w, h, halfX, halfZ);
    const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw);
    const ang = Math.atan2(-fz, fx);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(7 * scale, 0);
    ctx.lineTo(-5 * scale, -4.5 * scale);
    ctx.lineTo(-3 * scale, 0);
    ctx.lineTo(-5 * scale, 4.5 * scale);
    ctx.closePath();
    ctx.fillStyle = '#ffe082';
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1.4 * scale;
    ctx.stroke();
    ctx.restore();
  }

  // Preview por modo
  if (mode === 'points') {
    const rPx = (active.radius || 8.5) / (halfX * 2) * w;
    for (let i = 0; i < points.length; i++) {
      const [mx, my] = worldToPx(points[i].x, points[i].z, w, h, halfX, halfZ);
      ctx.beginPath();
      ctx.arc(mx, my, rPx, 0, Math.PI * 2);
      ctx.fillStyle = accent + '33';
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2 * scale;
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = `bold ${Math.round(12 * scale)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), mx, my);
    }
    if (hover && points.length < active.count) {
      const [hx, hy] = worldToPx(hover.x, hover.z, w, h, halfX, halfZ);
      ctx.beginPath();
      ctx.arc(hx, hy, rPx, 0, Math.PI * 2);
      ctx.setLineDash([5 * scale, 4 * scale]);
      ctx.strokeStyle = '#ffffffcc';
      ctx.lineWidth = 1.6 * scale;
      ctx.stroke();
      ctx.setLineDash([]);
    }
  } else if (mode === 'line') {
    const c = points[0] || hover;
    if (c) {
      let dx = 0, dz = -1;
      if (points[0] && hover) {
        const vx = hover.x - points[0].x, vz = hover.z - points[0].z;
        const len = Math.hypot(vx, vz);
        if (len > 0.5) { dx = vx / len; dz = vz / len; }
      } else if (player) {
        dx = -Math.sin(player.yaw); dz = -Math.cos(player.yaw);
      }
      const halfL = (stripLen || 34) / 2;
      const p0 = { x: c.x - dx * halfL, z: c.z - dz * halfL };
      const p1 = { x: c.x + dx * halfL, z: c.z + dz * halfL };
      const [x0, y0] = worldToPx(p0.x, p0.z, w, h, halfX, halfZ);
      const [x1, y1] = worldToPx(p1.x, p1.z, w, h, halfX, halfZ);
      const [cx, cy] = worldToPx(c.x, c.z, w, h, halfX, halfZ);

      // Faixa de bombardeio/napalm
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.strokeStyle = accent + '44';
      ctx.lineWidth = Math.max(18 * scale, (8 / (halfX * 2)) * w);
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3 * scale;
      ctx.stroke();

      // Seta de direção do avião
      const ang = Math.atan2(y1 - y0, x1 - x0);
      ctx.translate(x1, y1);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(6 * scale, 0);
      ctx.lineTo(-8 * scale, -6 * scale);
      ctx.lineTo(-5 * scale, 0);
      ctx.lineTo(-8 * scale, 6 * scale);
      ctx.closePath();
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(cx, cy, 4 * scale, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.fill();
    }
  }
}

function updateLabels() {
  if (!active) return;
  const root = document.getElementById(ROOT_ID);
  if (!root) return;
  const step = root.querySelector('.ksm-step');
  const hint = root.querySelector('.ksm-hint');
  if (active.mode === 'points') {
    step.textContent = `${active.points.length}/${active.count} alvos`;
    hint.textContent = `Clique em ${active.count} pontos no mapa (ou Enter para mira rápida)`;
  } else {
    step.textContent = active.points.length === 0 ? '1/2 · centro' : '2/2 · direção';
    hint.textContent = active.points.length === 0
      ? 'Clique no centro do ataque (ou Enter para mira rápida)'
      : 'Mova o mouse para girar a rota e clique para confirmar';
  }
}

function finish(result) {
  const cur = active;
  active = null;
  const root = document.getElementById(ROOT_ID);
  if (root) root.hidden = true;
  if (cur) cur.resolve(result);
}

function confirmQuick() {
  if (!active) return;
  const res = quickTargetFromPlayer(active.player, active.map, active.mode, active.count);
  finish(res);
}

function onCanvasMove(ev) {
  if (!active) return;
  const pt = eventToWorld(ev, ev.currentTarget, active.halfX, active.halfZ);
  if (!pt) return;
  active.hover = pt;
  paint();
}

function onCanvasClick(ev) {
  if (!active) return;
  ev.preventDefault();
  ev.stopPropagation();
  const pt = eventToWorld(ev, ev.currentTarget, active.halfX, active.halfZ);
  if (!pt) return;
  if (active.mode === 'points') {
    active.points.push(pt);
    updateLabels();
    paint();
    if (active.points.length >= active.count) finish(active.points.slice());
  } else {
    if (active.points.length === 0) {
      active.points.push(pt);
      updateLabels();
      paint();
    } else {
      const c = active.points[0];
      let dx = pt.x - c.x, dz = pt.z - c.z;
      const len = Math.hypot(dx, dz);
      if (len < 0.5) {
        dx = active.player ? -Math.sin(active.player.yaw) : 0;
        dz = active.player ? -Math.cos(active.player.yaw) : -1;
      } else {
        dx /= len; dz /= len;
      }
      finish({ center: c, dir: { x: dx, z: dz } });
    }
  }
}

export function isTacticalTargetOpen() {
  return !!active;
}

export function handleTacticalKey(e) {
  if (!active) return false;
  if (e.code === 'Escape') {
    e.preventDefault();
    closeTacticalTarget();
    return true;
  }
  if (e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space') {
    e.preventDefault();
    confirmQuick();
    return true;
  }
  return true; // absorve teclas enquanto o mapa tático está aberto
}

export function openTacticalTarget(opts) {
  if (active) closeTacticalTarget();
  const root = ensureDom();
  if (!root) return Promise.reject(new Error('sem dom'));
  const area = readArea(opts.map);
  return new Promise((resolve, reject) => {
    active = {
      resolve, reject,
      mode: opts.mode || 'points',
      count: opts.count || 3,
      radius: opts.radius || 8.5,
      stripLen: opts.stripLen || 34,
      accent: opts.accent || '#ff5a3c',
      map: opts.map,
      halfX: area.halfX,
      halfZ: area.halfZ,
      boxes: area.boxes,
      player: opts.player || null,
      enemies: opts.enemies || [],
      points: [],
      hover: null,
    };
    root.querySelector('.ksm-title').textContent = opts.title || 'MAPA TÁTICO';
    root.hidden = false;
    updateLabels();
    paint();
  });
}

export function closeTacticalTarget() {
  const cur = active;
  active = null;
  const root = typeof document !== 'undefined' ? document.getElementById(ROOT_ID) : null;
  if (root) root.hidden = true;
  if (cur) cur.reject(new Error('cancelado'));
}
