// ============================================================
//  Física/colisão compartilhada (sem DOM, sem Three.js) — usada pelo servidor online.
//  mapSolids(map) reproduz exatamente as caixas de colisão que world.js cria no cliente
//  (o teste test-online.mjs confere que são idênticas). createPhysics() traz colisão AABB com teto,
//  chão/rampas, movimento, raio contra o mundo (caixas + rampas) e o passo físico do Copo Bomba.
// ============================================================
import { GRAV, STEP, RADIUS, HEIGHT, NADE, POKE } from './rules.js';
import { stanceHeight, stanceScale } from './stance.js';

export const WALL_COLLIDE_H = 40;
export const FALL_FLOOR = -40; // chão fantasma do abismo; a morte acontece bem antes (killFloorY)
export const DEFAULT_KILL_Y = -8; // queda fatal padrão, 8 m abaixo do chão y = 0
// map.fall = { y, margin?, rects?: [[x0,z0,x1,z1]], basins?: [[x0,z0,x1,z1,piso]], abyss? }
export function baselineY(fall, x, z, hx, hz) {
  if (!fall) return 0;
  if (fall.basins) for (const r of fall.basins) if (x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3]) return r[4];
  const abyss = fall.abyss ?? FALL_FLOOR;
  if (fall.margin && (Math.abs(x) > hx - fall.margin || Math.abs(z) > hz - fall.margin)) return abyss;
  if (fall.rects) for (const r of fall.rects) if (x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3]) return abyss;
  return 0;
}
// Plano de morte: fall.y explícito, ou o piso jogável mais baixo (bacias) menos 8 m, ou −8.
export function mapKillFloorY(map) {
  if (map && map.fall && Number.isFinite(map.fall.y)) return map.fall.y;
  let minFloor = 0;
  if (map && map.fall && map.fall.basins) {
    for (const r of map.fall.basins) if (Number.isFinite(r[4]) && r[4] < minFloor) minFloor = r[4];
  }
  return minFloor - Math.abs(DEFAULT_KILL_Y);
}
export function killFloorY(fall, map) {
  if (fall && Number.isFinite(fall.y)) return fall.y;
  return map ? mapKillFloorY(map) : DEFAULT_KILL_Y;
}
export function fellOff(fall, y, map) { return y < killFloorY(fall, map); }
// O servidor precisa aceitar a posição um pouco abaixo do plano de morte, senão devolve o corpo e a queda nunca conta.
export function acceptFloorY(fall, map) {
  const killY = killFloorY(fall, map);
  const abyss = (fall && Number.isFinite(fall.abyss)) ? fall.abyss : FALL_FLOOR;
  return Math.min(abyss, FALL_FLOOR, killY - 8);
}
export function resolveFall(map) {
  const fall = (map && map.fall) || null;
  const y = killFloorY(fall, map);
  return fall ? { ...fall, y } : { y };
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// Célula de relevo (heightmap): ramp = { hf: [h00, h10, h01, h11] } = altura do topo nos cantos
// (x0,z0), (x1,z0), (x0,z1), (x1,z1). O topo é bilinear; max.y = o canto mais alto. Ver shared/structures.js (terrain).
export function hfTop(s, x, z) {
  const [a, b, c, d] = s.ramp.hf;
  const u = clamp((x - s.min.x) / (s.max.x - s.min.x), 0, 1), v = clamp((z - s.min.z) / (s.max.z - s.min.z), 0, 1);
  return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
}
// Encosta de relevo íngreme demais pra subir andando (paredão). Sem isto, um paredão na diagonal da grade
// vira degrauzinhos de ≤ 0,45 m por sub-passo e dá pra subir. 1,3 ≈ 52°: a trilha andável fica bem abaixo.
export const HF_MAX_SLOPE = 1.3;
export const HF_SLIDE = 7; // m/s escorregando no paredão
export function hfSteep(s, x, z) {
  const [a, b, c, d] = s.ramp.hf, w = s.max.x - s.min.x, l = s.max.z - s.min.z;
  const u = clamp((x - s.min.x) / w, 0, 1), v = clamp((z - s.min.z) / l, 0, 1);
  const gx = ((b - a) * (1 - v) + (d - c) * v) / w, gz = ((c - a) * (1 - u) + (d - b) * u) / l;
  return gx * gx + gz * gz > HF_MAX_SLOPE * HF_MAX_SLOPE;
}
export function rotBox(x0, y0, z0, x1, y1, z1, ramp = null, cover = false, ry = 0) {
  if (!ry) return { min: { x: x0, y: y0, z: z0 }, max: { x: x1, y: y1, z: z1 }, ramp, ...(cover ? { cover: true } : {}) };
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, hx = (x1 - x0) / 2, hz = (z1 - z0) / 2;
  const c = Math.cos(ry), s = Math.sin(ry);
  const ex = Math.abs(c) * hx + Math.abs(s) * hz, ez = Math.abs(s) * hx + Math.abs(c) * hz;
  return { min: { x: cx - ex, y: y0, z: cz - ez }, max: { x: cx + ex, y: y1, z: cz + ez }, ramp, ...(cover ? { cover: true } : {}), ry, cx, cz, hx, hz, c, s };
}
const box = rotBox;

// Contorno em degraus (Vila, corte aprovado em 24/12/2026): map.bounds.outline = [[x,z],...] fechado, só arestas alinhadas aos eixos.
// Sem outline, tudo continua como antes (retângulo de mapEdge).
export function mapOutline(map) {
  const b = map && map.bounds, o = b && !Array.isArray(b) && b.outline;
  return Array.isArray(o) && o.length >= 4 ? o : null;
}
function outlineArea(p) { let a = 0; for (let i = 0; i < p.length; i++) { const [x0, z0] = p[i], [x1, z1] = p[(i + 1) % p.length]; a += x0 * z1 - x1 * z0; } return a / 2; }
export function outlineInside(p, x, z) {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, zi] = p[i], [xj, zj] = p[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}
// paredes da borda (1 m pra fora, como as 4 paredes do retângulo). Nas quinas convexas a parede avança 1 m pra fechar a quina;
// nas côncavas para no vértice, pra não entrar na área que fica.
export function outlineWalls(poly, t = 1) {
  const p = outlineArea(poly) < 0 ? poly.slice().reverse() : poly, n = p.length, out = [];
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
  for (let i = 0; i < n; i++) {
    const a = p[i], b = p[(i + 1) % n], prev = p[(i - 1 + n) % n], next = p[(i + 2) % n];
    const dx = Math.sign(b[0] - a[0]), dz = Math.sign(b[1] - a[1]);
    const startConv = cross(prev, a, b) > 0, endConv = cross(a, b, next) > 0;
    const ax = a[0] - (startConv ? dx * t : 0), az = a[1] - (startConv ? dz * t : 0);
    const bx = b[0] + (endConv ? dx * t : 0), bz = b[1] + (endConv ? dz * t : 0);
    const ox = dz * t, oz = -dx * t; // normal pra fora (direita do sentido anti-horário)
    out.push([Math.min(ax, bx, ax + ox, bx + ox), Math.min(az, bz, az + oz, bz + oz), Math.max(ax, bx, ax + ox, bx + ox), Math.max(az, bz, az + oz, bz + oz)]);
  }
  return out;
}
// retângulos [x0, z0, x1, z1] que cobrem o interior do contorno (pro chão)
export function outlineRects(poly) {
  const xs = [...new Set(poly.map((q) => q[0]))].sort((a, b) => a - b), zs = [...new Set(poly.map((q) => q[1]))].sort((a, b) => a - b), out = [];
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < zs.length - 1; j++)
    if (outlineInside(poly, (xs[i] + xs[i + 1]) / 2, (zs[j] + zs[j + 1]) / 2)) out.push([xs[i], zs[j], xs[i + 1], zs[j + 1]]);
  return out;
}
export function outlineIsAxisAligned(poly) {
  for (let i = 0; i < poly.length; i++) {
    const [x0, z0] = poly[i], [x1, z1] = poly[(i + 1) % poly.length];
    if (Math.abs(x1 - x0) > 1e-5 && Math.abs(z1 - z0) > 1e-5) return false;
  }
  return true;
}
// paredes orientadas para contornos inclinados (qualquer polígono simples): retorna caixas { x0, z0, x1, z1, ry }
export function outlineEdgeBoxes(poly, t = 1) {
  const p = outlineArea(poly) < 0 ? poly.slice().reverse() : poly, n = p.length, out = [];
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
  for (let i = 0; i < n; i++) {
    const a = p[i], b = p[(i + 1) % n], prev = p[(i - 1 + n) % n], next = p[(i + 2) % n];
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
    if (L < 1e-4) continue;
    const ux = dx / L, uz = dz / L, nx = uz, nz = -ux; // normal para fora
    const extStart = cross(prev, a, b) > 0 ? t * 0.65 : 0;
    const extEnd = cross(a, b, next) > 0 ? t * 0.65 : 0;
    const w = L + extStart + extEnd;
    const shift = (extEnd - extStart) * 0.5;
    const cx = (a[0] + b[0]) * 0.5 + ux * shift + nx * (t * 0.5);
    const cz = (a[1] + b[1]) * 0.5 + uz * shift + nz * (t * 0.5);
    const ry = Math.atan2(-uz, ux);
    out.push({ x0: cx - w * 0.5, z0: cz - t * 0.5, x1: cx + w * 0.5, z1: cz + t * 0.5, ry });
  }
  return out;
}
// dentro do contorno com folga r das bordas (suporta arestas alinhadas aos eixos e diagonais)
export function outlineAllows(poly, x, z, r) {
  if (!outlineInside(poly, x, z)) return false;
  const r2 = r * r;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    const dx = xj - xi, dz = zj - zi, len2 = dx * dx + dz * dz;
    const t = len2 > 1e-12 ? clamp(((x - xi) * dx + (z - zi) * dz) / len2, 0, 1) : 0;
    const px = xi + t * dx, pz = zi + t * dz;
    if ((x - px) * (x - px) + (z - pz) * (z - pz) < r2) return false;
  }
  return true;
}

// Retângulo da borda do mapa [minX, maxX, minZ, maxZ]. map.bounds { minX, maxX, minZ, maxZ } permite borda fora do centro
// (Vila cortada só no leste e no norte); sem ele, a borda é a de sempre: [-hx, hx] × [-hz, hz].
export function mapEdge(map) {
  const [hx, hz] = map.size, b = map && map.bounds;
  if (b && !Array.isArray(b) && [b.minX, b.maxX, b.minZ, b.maxZ].every(Number.isFinite)) {
    const e = [b.minX, b.maxX, b.minZ, b.maxZ], o = mapOutline(map);
    if (o) e.outline = o;
    return e;
  }
  return [-hx, hx, -hz, hz];
}

export function mapSolids(map) {
  const out = [], [x0, x1, z0, z1] = mapEdge(map), wh = map.wallH || 4;
  const add = (x0, y0, z0, x1, y1, z1, ramp = null, top = null, cover = false, ry = 0) => out.push(box(x0, y0, z0, x1, top ?? y1, z1, ramp, cover, ry));
  const outline = mapOutline(map);
  if (outline) {
    if (outlineIsAxisAligned(outline)) {
      for (const [wx0, wz0, wx1, wz1] of outlineWalls(outline)) add(wx0, 0, wz0, wx1, wh, wz1, null, WALL_COLLIDE_H);
    } else {
      for (const w of outlineEdgeBoxes(outline)) add(w.x0, 0, w.z0, w.x1, wh, w.z1, null, WALL_COLLIDE_H, false, w.ry);
    }
  }
  else {
  add(x0 - 1, 0, z0 - 1, x1 + 1, wh, z0, null, WALL_COLLIDE_H); add(x0 - 1, 0, z1, x1 + 1, wh, z1 + 1, null, WALL_COLLIDE_H);
  add(x0 - 1, 0, z0, x0, wh, z1, null, WALL_COLLIDE_H); add(x1, 0, z0, x1 + 1, wh, z1, null, WALL_COLLIDE_H);
  }
  // Nuketown: limite de 40 m segura o jogador, mas não para o tiro. Vale no servidor e no Survival, que usam mapSolids.
  if (map && (map.id === 'nuketown' || map.noShotBounds)) for (const s of out) s.noShot = true;
  for (const o of map.boxes) { const [x0, y0, z0, x1, y1, z1] = o.b; if (x1 - x0 < 0.01 || y1 - y0 < 0.01 || z1 - z0 < 0.01) continue; add(x0, y0, z0, x1, y1, z1, o.ramp || null, null, !!o.cover, o.ry || 0); }
  for (const p of map.props || []) {
    const y = p.y || 0;
    switch (p.t) {
      case 'keg': { const r = p.r || 0.48, h = p.h || 1.1; add(p.x - r * 0.85, y, p.z - r * 0.85, p.x + r * 0.85, y + h, p.z + r * 0.85); break; }
      case 'cup': if (!p.deco) { const s = p.s || 4; add(p.x - 0.11 * s, y, p.z - 0.11 * s, p.x + 0.11 * s, y + 0.31 * s, p.z + 0.11 * s); } break;
      case 'bus': add(p.x - 5, y, p.z - 1.4, p.x + 5, y + 3.1, p.z + 1.4); break;
      case 'truck': add(p.x - 4, y, p.z - 1.25, p.x + 2, y + 3.2, p.z + 1.25); add(p.x + 2, y, p.z - 1.2, p.x + 4.3, y + 2.6, p.z + 1.2); break;
      case 'log': { const r = p.r || 0.46, h = p.h || 6; add(p.x - r, y, p.z - r, p.x + r, y + h, p.z + r); break; }
      case 'bench': {
        const c = Math.cos(p.rot || 0), s = Math.sin(p.rot || 0), hx = 0.85, z0 = -0.25, z1 = 0.32;
        let x0 = Infinity, x1 = -Infinity, a0 = Infinity, a1 = -Infinity;
        for (const lx of [-hx, hx]) for (const lz of [z0, z1]) {
          const wx = p.x + lx * c + lz * s, wz = p.z - lx * s + lz * c;
          x0 = Math.min(x0, wx); x1 = Math.max(x1, wx); a0 = Math.min(a0, wz); a1 = Math.max(a1, wz);
        }
        add(x0, y, a0, x1, y + 0.95, a1); break;
      }
      case 'flowerbed': { const r = 0.95; add(p.x - r, y, p.z - r, p.x + r, y + 0.62, p.z + r); break; }
      case 'car': {
        const L = 4.05, W = 1.68, seg = 1.9;
        add(p.x - W / 2, y + 0.08, p.z - L / 2, p.x + W / 2, y + 1.12, p.z - L / 2 + seg);
        add(p.x - W / 2, y + 0.08, p.z + L / 2 - seg, p.x + W / 2, y + 1.12, p.z + L / 2);
        add(p.x - 0.72, y + 0.9, p.z - 0.85, p.x + 0.72, y + 1.28, p.z + 0.85); break;
      }
      case 'tree': add(p.x - 0.4, y, p.z - 0.4, p.x + 0.4, y + 3, p.z + 0.4); break;
      case 'silo': { const q = p.r * 0.9; add(p.x - q, y, p.z - q, p.x + q, y + p.h, p.z + q); break; }
      case 'hay': add(p.x - 1, y, p.z - 0.6, p.x + 1, y + 1.2, p.z + 0.6); break;
      case 'stall': add(p.x - 1.2, y, p.z - 0.6, p.x + 1.2, y + 1.0, p.z + 0.6); add(p.x - 1.6, y + 2.6, p.z - 1.1, p.x + 1.6, y + 2.72, p.z + 1.1); break;
      case 'awning': add(p.x0, p.y, p.z0, p.x1, p.y + 0.12, p.z1); break;
      case 'jar': add(p.x - 0.4, y, p.z - 0.4, p.x + 0.4, y + 1.1, p.z + 0.4); break;
      case 'pine': if (!(p.y < -2)) add(p.x - 0.4, y, p.z - 0.4, p.x + 0.4, y + 3.1, p.z + 0.4); break;
      case 'drift': { const r = p.r || 1.1, h = p.h || 0.8; add(p.x - r * 0.45, y, p.z - r * 0.45, p.x + r * 0.45, y + h * 0.5, p.z + r * 0.45); break; }
      case 'dome': { const r = p.r || 2.2, h = (p.h || 1.3) + r * 0.55; add(p.x - r, y, p.z - r, p.x + r, y + h, p.z + r); break; }
      case 'tank': { const r = p.r || 1.15, h = p.h || 2.5; add(p.x - r, y, p.z - r, p.x + r, y + h, p.z + r); break; }
      default: break; // placas, neon, rua, água, estandarte, vidro: sem colisão
    }
  }
  return out;
}

// edge: [minX, maxX, minZ, maxZ] da borda (mapEdge(map)); sem ele vale [-hx, hx] × [-hz, hz].
export function createPhysics(solids, size, fall = null, edge = null) {
  const [hx, hz] = size;
  const [ex0, ex1, ez0, ez1] = edge || [-hx, hx, -hz, hz];
  const eo = edge && edge.outline ? edge.outline : null; // contorno em degraus: além do retângulo, o corpo não passa das bordas do contorno
  const inEdge = (x, z, r) => x >= ex0 + r && x <= ex1 - r && z >= ez0 + r && z <= ez1 - r && (!eo || outlineAllows(eo, x, z, r));
  const GRID = 4, grid = new Map(), NONE = [];
  const key = (ix, iz) => ix * 100003 + iz;
  for (const s of solids) for (let ix = Math.floor((s.min.x - 1) / GRID); ix <= Math.floor((s.max.x + 1) / GRID); ix++)
    for (let iz = Math.floor((s.min.z - 1) / GRID); iz <= Math.floor((s.max.z + 1) / GRID); iz++) { const k = key(ix, iz); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(s); }
  // Sólidos móveis (bondinho e elevador). Poucos, testados direto, fora da grade.
  let movers = [];
  const hfCells = solids.some((s) => s.ramp && s.ramp.hf); // mapa sem relevo: nada muda
  const setMovers = (list) => { movers = list || []; };
  const solidsAt = (x, z) => {
    const base = grid.get(key(Math.floor(x / GRID), Math.floor(z / GRID))) || NONE;
    if (!movers.length) return base;
    let extra = null;
    for (const s of movers) if (x + 1.4 > s.min.x && x - 1.4 < s.max.x && z + 1.4 > s.min.z && z - 1.4 < s.max.z) (extra || (extra = base.slice())).push(s);
    return extra || base;
  };
  function topAt(s, x, z) {
    if (!s.ramp) return s.max.y;
    if (s.ramp.hf) return hfTop(s, x, z);
    let t;
    if (s.ry) {
      const dx = x - s.cx, dz = z - s.cz;
      const lx = dx * s.c - dz * s.s, lz = dx * s.s + dz * s.c;
      t = s.ramp.axis === 'x' ? (lx + s.hx) / (2 * s.hx) : (lz + s.hz) / (2 * s.hz);
    } else {
      t = s.ramp.axis === 'x' ? (x - s.min.x) / (s.max.x - s.min.x) : (z - s.min.z) / (s.max.z - s.min.z);
    }
    t = clamp(t, 0, 1); if (s.ramp.dir < 0) t = 1 - t;
    return s.min.y + t * (s.max.y - s.min.y);
  }
  // Corpo do Docão: cilindro-caixa de raio RADIUS (pés em y, cabeça em y + HEIGHT).
  // overlapping(): o corpo cruza alguma caixa que não dá pra subir (topo acima de pés + STEP)?
  const over = (s, x, z, r = RADIUS) => {
    if (x + r <= s.min.x || x - r >= s.max.x || z + r <= s.min.z || z - r >= s.max.z) return false;
    if (!s.ry) return true;
    const dx = x - s.cx, dz = z - s.cz;
    const lx = dx * s.c - dz * s.s, lz = dx * s.s + dz * s.c;
    const qx = clamp(lx, -s.hx, s.hx) - lx, qz = clamp(lz, -s.hz, s.hz) - lz;
    return qx * qx + qz * qz < r * r;
  };
  // tol: folga (m) no raio, nos pés e na cabeça — o servidor usa uma folguinha pra validar a posição que o cliente manda
  function overlapping(x, y, z, tol = 0, height = HEIGHT, radius = RADIUS) {
    for (const s of solidsAt(x, z)) if (over(s, x, z, radius - tol)) {
      const px = s.ry ? x : clamp(x, s.min.x, s.max.x), pz = s.ry ? z : clamp(z, s.min.z, s.max.z), top = topAt(s, px, pz);
      if (s.ramp && s.ramp.hf) { // relevo: a borda da célula vizinha morro acima pode estar até 0,42 m do centro; vale a inclinação, não o degrau
        if (y + height - tol <= s.min.y) continue;
        if (y + tol < top - STEP - Math.hypot(px - x, pz - z) * HF_MAX_SLOPE) return s;
        if (y + tol < top - 0.06 && hfSteep(s, px, pz)) return s; // paredão de relevo: não sobe andando
        continue;
      }
      if (y + tol < top - STEP && y + height - tol > s.min.y) return s;
    }
    return null;
  }
  // chão sob o corpo: mesma pegada (RADIUS) da colisão. Em mapa com abismo, o piso de referência pode ser o fundo do penhasco ou uma bacia.
  function groundAt(x, z, y, r = RADIUS * 0.6) {
    let g = baselineY(fall, x, z, hx, hz);
    for (const s of solidsAt(x, z)) if (over(s, x, z, r)) {
      const px = s.ry ? x : clamp(x, s.min.x, s.max.x), pz = s.ry ? z : clamp(z, s.min.z, s.max.z);
      // relevo: a borda da célula vizinha conta descontando a inclinação até o centro (não flutua na encosta; na
      // beira de um corte o pé ainda apoia), igual à regra do overlapping()
      const top = s.ramp && s.ramp.hf ? topAt(s, px, pz) - Math.hypot(px - x, pz - z) * HF_MAX_SLOPE : topAt(s, px, pz);
      if (top <= y + STEP && top > g) g = top;
    }
    return g;
  }
  // bloqueia se o corpo cruza uma caixa OU se o degrau/rampa levaria a cabeça pra dentro de uma viga, verga de porta ou laje
  function collides(x, y, z, height = HEIGHT, radius = RADIUS) {
    if (overlapping(x, y, z, 0, height, radius)) return true;
    const g = groundAt(x, z, y, radius); return g > y + 1e-4 && !!overlapping(x, g, z, 0, height, radius);
  }
  // em pé numa encosta de relevo íngreme (paredão)? devolve a direção morro abaixo { x, z } ou null.
  function steepUnder(x, z, y) {
    for (const s of solidsAt(x, z)) if (s.ramp && s.ramp.hf && x >= s.min.x && x <= s.max.x && z >= s.min.z && z <= s.max.z && Math.abs(topAt(s, x, z) - y) < 0.03 && hfSteep(s, x, z)) {
      const e = 0.05, gx = topAt(s, Math.min(s.max.x, x + e), z) - topAt(s, Math.max(s.min.x, x - e), z), gz = topAt(s, x, Math.min(s.max.z, z + e)) - topAt(s, x, Math.max(s.min.z, z - e)), L = Math.hypot(gx, gz) || 1;
      return { x: -gx / L, z: -gz / L };
    }
    return null;
  }
  function ceilingAt(x, z, headY, r = RADIUS * 0.9) {
    let c = Infinity;
    for (const s of solidsAt(x, z)) if (over(s, x, z, r) && s.min.y >= headY - 0.25 && s.min.y < c) c = s.min.y;
    return c;
  }
  // tira o corpo de dentro de uma caixa (sobreposição por arredondamento, empurrão, queda na quina…): menor empurrão
  // horizontal (ou pra baixo, se a cabeça entrou numa viga e há espaço) que deixa o corpo livre. Até 3 caixas por vez.
  const EPS = 1e-3;
  function depenetrate(e) {
    const height = e.bodyH > 0 ? e.bodyH : stanceHeight(e);
    const radius = e.bodyR > 0 ? e.bodyR : RADIUS;
    for (let it = 0; it < 3; it++) {
      const s = overlapping(e.pos.x, e.pos.y, e.pos.z, 0, height, radius); if (!s) return true;
      const { x, y, z } = e.pos, top = topAt(s, s.ry ? x : clamp(x, s.min.x, s.max.x), s.ry ? z : clamp(z, s.min.z, s.max.z));
      let rawC;
      if (s.ry) {
        const dx = x - s.cx, dz = z - s.cz, lx = dx * s.c - dz * s.s, lz = dx * s.s + dz * s.c;
        const lds = [[-s.hx - radius - EPS - lx, 0], [s.hx + radius + EPS - lx, 0], [0, -s.hz - radius - EPS - lz], [0, s.hz + radius + EPS - lz]];
        rawC = lds.map(([dlx, dlz]) => [dlx * s.c + dlz * s.s, 0, -dlx * s.s + dlz * s.c]);
      } else {
        rawC = [
          [s.min.x - radius - EPS - x, 0, 0], [s.max.x + radius + EPS - x, 0, 0],
          [0, 0, s.min.z - radius - EPS - z], [0, 0, s.max.z + radius + EPS - z],
        ];
      }
      const c = rawC.filter((d) => Math.hypot(d[0], d[2]) <= radius + 0.06); // só empurrão curto: nunca atravessa parede
      if (top - y <= 1) c.push([0, top - y + EPS, 0]); // afundou pouco num degrau/rampa/caixa: sobe nela
      if (s.min.y > y + STEP && y - (s.min.y - height - EPS) <= 0.5) c.push([0, s.min.y - height - EPS - y, 0]); // cabeça na viga: desce
      c.sort((a, b) => Math.abs(a[0]) + Math.abs(a[1]) + Math.abs(a[2]) - Math.abs(b[0]) - Math.abs(b[1]) - Math.abs(b[2]));
      let ok = false;
      for (const [dx, dy, dz] of c) {
        const nx = x + dx, nz = z + dz; let ny = y + dy;
        if (!inEdge(nx, nz, radius)) continue;
        const g = groundAt(nx, nz, ny, radius); if (g > ny) ny = g; // degrau/rampa no lugar novo: sobe nele (groundAt só acha até STEP acima)
        if (ny < groundAt(nx, nz, ny, radius) - 1e-4) continue;
        const o = overlapping(nx, ny, nz, 0, height, radius); if (o === s) continue;
        e.pos.x = nx; e.pos.y = ny; e.pos.z = nz; ok = true; if (!o) return true; break; // saiu desta caixa; se caiu em outra, tenta de novo
      }
      if (!ok) return false;
    }
    return !overlapping(e.pos.x, e.pos.y, e.pos.z, 0, height, radius);
  }
  // Movimento (mesmo código no cliente e no servidor): eixo a eixo (x, depois z) = desliza em paredes e quinas;
  // sub-passos ≤ 0,25 m (empurrões fortes não atravessam parede fina); se já estiver dentro de algo, sai primeiro.
  function moveEntity(e, dt) {
    const height = e.bodyH > 0 ? e.bodyH : stanceHeight(e);
    const radius = e.bodyR > 0 ? e.bodyR : RADIUS;
    if (e.hPhase) {
      e.pos.x = clamp(e.pos.x + e.vel.x * dt, ex0 + radius, ex1 - radius);
      e.pos.z = clamp(e.pos.z + e.vel.z * dt, ez0 + radius, ez1 - radius);
      if (!e.fly) e.vel.y += GRAV * dt;
      const ny = e.pos.y + e.vel.y * dt;
      if (collides(e.pos.x, e.pos.y, e.pos.z, height, radius)) {
        e.onGround = false;
        if (e.vel.y > 0) e.pos.y = ny; else e.vel.y = 0;
      } else {
        const g = groundAt(e.pos.x, e.pos.z, e.pos.y, radius);
        if (ny <= g) { e.pos.y = g; e.vel.y = 0; e.onGround = true; }
        else { e.pos.y = ny; e.onGround = false; }
      }
      return false;
    }
    let blocked = false;
    const free = depenetrate(e);
    const dx = e.vel.x * dt, dz = e.vel.z * dt, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / 0.25));
    const canGo = (px, py, pz) => (!eo || outlineAllows(eo, px, pz, radius)) && !collides(px, py, pz, height, radius);
    const hasRot = !!eo && !outlineIsAxisAligned(eo);
    for (let i = 0; i < n; i++) {
      const sx = dx / n, sz = dz / n;
      if (hasRot && free && (sx !== 0 || sz !== 0)) {
        const tx = e.pos.x + sx, tz = e.pos.z + sz;
        if (canGo(tx, e.pos.y, tz)) { e.pos.x = tx; e.pos.z = tz; continue; }
        // desliza na tangente da parede inclinada (OBB ou borda)
        const hit = overlapping(tx, e.pos.y, tz, 0, height, radius);
        let slid = false;
        if (hit && hit.ry) {
          const lx = (tx - hit.cx) * hit.c - (tz - hit.cz) * hit.s, lz = (tx - hit.cx) * hit.s + (tz - hit.cz) * hit.c;
          const penX = hit.hx - Math.abs(lx), penZ = hit.hz - Math.abs(lz);
          // normal local: se penX < penZ, face X (±1, 0), tangente é Z (s, c); senão face Z, tangente é X (c, -s)
          const tgx = penX < penZ ? hit.s : hit.c, tgz = penX < penZ ? hit.c : -hit.s;
          const proj = sx * tgx + sz * tgz;
          if (Math.abs(proj) > 1e-6 && canGo(e.pos.x + tgx * proj, e.pos.y, e.pos.z + tgz * proj)) {
            e.pos.x += tgx * proj; e.pos.z += tgz * proj; slid = true;
          }
        }
        if (!slid) {
          const nx = e.pos.x + sx; if (canGo(nx, e.pos.y, e.pos.z)) e.pos.x = nx; else { blocked = true; e.vel.x = 0; }
          const nz = e.pos.z + sz; if (canGo(e.pos.x, e.pos.y, nz)) e.pos.z = nz; else { blocked = true; e.vel.z = 0; }
        }
        if (blocked) break;
      } else {
        const nx = e.pos.x + sx; if (!free || canGo(nx, e.pos.y, e.pos.z)) e.pos.x = nx; else { blocked = true; e.vel.x = 0; }
        const nz = e.pos.z + sz; if (!free || canGo(e.pos.x, e.pos.y, nz)) e.pos.z = nz; else { blocked = true; e.vel.z = 0; }
        if (blocked) break;
      }
    }
    if (!e.fly) e.vel.y += GRAV * dt; let ny = e.pos.y + e.vel.y * dt;
    if (e.vel.y > 0) { const c = ceilingAt(e.pos.x, e.pos.z, e.pos.y + height, radius); if (ny + height > c) { ny = Math.max(e.pos.y, c - height); e.vel.y = 0; e.bonk = true; } }
    const g = groundAt(e.pos.x, e.pos.z, e.pos.y, radius);
    if (ny <= g) { e.pos.y = g; e.vel.y = 0; e.onGround = true; }
    else if (e.onGround && e.vel.y <= 0 && ny - g < STEP) { e.pos.y = g; e.vel.y = 0; }
    else { e.pos.y = ny; e.onGround = false; }
    // paredão de relevo: não firma o pé (sem pulo) e escorrega morro abaixo — assim não dá pra subir pulando
    if (e.onGround && hfCells) { const d = steepUnder(e.pos.x, e.pos.z, e.pos.y); if (d) {
      e.onGround = false; e.sliding = true; const k = HF_SLIDE * dt;
      if (!collides(e.pos.x + d.x * k, e.pos.y, e.pos.z, height, radius)) e.pos.x += d.x * k;
      if (!collides(e.pos.x, e.pos.y, e.pos.z + d.z * k, height, radius)) e.pos.z += d.z * k;
      const g2 = groundAt(e.pos.x, e.pos.z, e.pos.y, radius); if (g2 < e.pos.y && e.pos.y - g2 < STEP) e.pos.y = g2;
    } else e.sliding = false; }
    e.pos.x = clamp(e.pos.x, ex0 + radius, ex1 - radius); e.pos.z = clamp(e.pos.z, ez0 + radius, ez1 - radius);
    return blocked;
  }
  // raio contra o mundo: chão (y=0) + caixas; rampas são cunhas (resolve a interseção com o plano inclinado)
  function rayWorld(o, d, far) {
    let best = far, hit = false;
    if (d.y < -1e-6) for (const fy of [0, FALL_FLOOR]) {
      const t = (fy - o.y) / d.y; if (t <= 0 || t >= best) continue;
      if (baselineY(fall, o.x + d.x * t, o.z + d.z * t, hx, hz) === fy) { best = t; hit = true; }
    }
    // percorre as células da grade ao longo do raio (passos de meia célula) coletando caixas candidatas
    const seen = new Set(); const n = Math.ceil(far / (GRID * 0.5)) + 1;
    for (let i = 0; i <= n; i++) {
      const t = Math.min(far, i * GRID * 0.5); if (t > best + GRID) break;
      for (const s of solidsAt(o.x + d.x * t, o.z + d.z * t)) {
        if (seen.has(s)) continue; seen.add(s);
        if (s.noShot) continue;
        const r = rayBox(o, d, s); if (r !== null && r < best) { best = r; hit = true; }
      }
    }
    for (const s of movers) { if (s.noShot) continue; const r = rayBox(o, d, s); if (r !== null && r < best) { best = r; hit = true; } }
    return hit ? best : null;
  }
  function rayBox(o, d, s) {
    let t0 = 0, t1 = Infinity;
    if (s.ry) {
      const dx = o.x - s.cx, dz = o.z - s.cz;
      const lo = { x: dx * s.c - dz * s.s, y: o.y, z: dx * s.s + dz * s.c };
      const ld = { x: d.x * s.c - d.z * s.s, y: d.y, z: d.x * s.s + d.z * s.c };
      const mn = { x: -s.hx, y: s.min.y, z: -s.hz }, mx = { x: s.hx, y: s.max.y, z: s.hz };
      for (const ax of ['x', 'y', 'z']) {
        if (Math.abs(ld[ax]) < 1e-9) { if (lo[ax] < mn[ax] || lo[ax] > mx[ax]) return null; continue; }
        let a = (mn[ax] - lo[ax]) / ld[ax], b = (mx[ax] - lo[ax]) / ld[ax]; if (a > b) [a, b] = [b, a];
        t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 > t1) return null;
      }
    } else {
      for (const ax of ['x', 'y', 'z']) {
        if (Math.abs(d[ax]) < 1e-9) { if (o[ax] < s.min[ax] || o[ax] > s.max[ax]) return null; continue; }
        let a = (s.min[ax] - o[ax]) / d[ax], b = (s.max[ax] - o[ax]) / d[ax]; if (a > b) [a, b] = [b, a];
        t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 > t1) return null;
      }
    }
    if (!s.ramp) return t0;
    const f = (t) => (o.y + d.y * t) - topAt(s, o.x + d.x * t, o.z + d.z * t); // >0 acima da cunha
    let f0 = f(t0), f1 = f(t1);
    if (f0 <= 1e-4) return t0;
    if (s.ramp.hf) { // relevo: o topo é bilinear (curva ao longo do raio), acha a 1ª troca de sinal em 4 trechos
      const n = 4; let a = t0, fa = f0;
      for (let i = 1; i <= n; i++) { const b = t0 + (t1 - t0) * i / n, fb = f(b); if (fb <= 0) { t0 = a; f0 = fa; t1 = b; f1 = fb; break; } a = b; fa = fb; }
    }
    if (f1 > 0) return null;
    return t0 + (f0 / (f0 - f1)) * (t1 - t0);
  }
  // igual ao rayWorld, mas devolve a caixa atingida (penetração de parede). { t, s } ou null; s = null é o chão
  function rayWorldS(o, d, far) {
    let best = far, hs = null, hit = false;
    if (d.y < -1e-6) { const t = -o.y / d.y; if (t > 0 && t < best && baselineY(fall, o.x + d.x * t, o.z + d.z * t, hx, hz) === 0) { best = t; hit = true; hs = null; } } // chão y=0 só onde ele existe (abismo/mapa GLB: o chão são as caixas)
    const seen = new Set(); const steps = Math.ceil(far / (GRID * 0.5)) + 1;
    for (let i = 0; i <= steps; i++) {
      const t = Math.min(far, i * GRID * 0.5); if (t > best + GRID) break;
      for (const s of solidsAt(o.x + d.x * t, o.z + d.z * t)) { if (seen.has(s)) continue; seen.add(s); if (s.noShot) continue; const r = rayBox(o, d, s); if (r !== null && r < best) { best = r; hit = true; hs = s; } }
    }
    for (const s of movers) { if (s.noShot) continue; const r = rayBox(o, d, s); if (r !== null && r < best) { best = r; hit = true; hs = s; } }
    return hit ? { t: best, s: hs } : null;
  }
  // igual ao rayWorld, mas devolve também a normal da superfície atingida (disco quica nela). { t, n } ou null
  function rayWorldN(o, d, far) {
    let best = far, n = null;
    if (d.y < -1e-6) { const t = -o.y / d.y; if (t > 0 && t < best && baselineY(fall, o.x + d.x * t, o.z + d.z * t, hx, hz) === 0) { best = t; n = { x: 0, y: 1, z: 0 }; } }
    const seen = new Set(); const steps = Math.ceil(far / (GRID * 0.5)) + 1;
    for (let i = 0; i <= steps; i++) {
      const t = Math.min(far, i * GRID * 0.5); if (t > best + GRID) break;
      for (const s of solidsAt(o.x + d.x * t, o.z + d.z * t)) {
        if (seen.has(s)) continue; seen.add(s);
        if (s.noShot) continue;
        const r = rayBox(o, d, s); if (r === null || r >= best) continue;
        best = r; n = boxNormal(o, d, s, r);
      }
    }
    for (const s of movers) { if (s.noShot) continue; const r = rayBox(o, d, s); if (r === null || r >= best) continue; best = r; n = boxNormal(o, d, s, r); }
    return n ? { t: best, n } : null;
  }
  function boxNormal(o, d, s, t) {
    const p = { x: o.x + d.x * t, y: o.y + d.y * t, z: o.z + d.z * t };
    if (s.ramp) { // cunha: normal do plano de cima (diferença finita no topAt)
      const top = topAt(s, p.x, p.z);
      if (Math.abs(p.y - top) < 0.08) { const e = 0.05, gx = (topAt(s, p.x + e, p.z) - topAt(s, p.x - e, p.z)) / (2 * e), gz = (topAt(s, p.x, p.z + e) - topAt(s, p.x, p.z - e)) / (2 * e), L = Math.hypot(gx, 1, gz); return { x: -gx / L, y: 1 / L, z: -gz / L }; }
    }
    // face de entrada: o eixo cujo plano está mais perto do ponto
    if (s.ry) {
      const dx = p.x - s.cx, dz = p.z - s.cz;
      const lp = { x: dx * s.c - dz * s.s, y: p.y, z: dx * s.s + dz * s.c };
      const ld = { x: d.x * s.c - d.z * s.s, y: d.y, z: d.x * s.s + d.z * s.c };
      const mn = { x: -s.hx, y: s.min.y, z: -s.hz }, mx = { x: s.hx, y: s.max.y, z: s.hz };
      let ax = 'x', bestD = Infinity, sign = 1;
      for (const k of ['x', 'y', 'z']) for (const [v, sg] of [[mn[k], -1], [mx[k], 1]]) { const dd = Math.abs(lp[k] - v); if (dd < bestD && ld[k] * sg < 0) { bestD = dd; ax = k; sign = sg; } }
      const lnx = ax === 'x' ? sign : 0, lny = ax === 'y' ? sign : 0, lnz = ax === 'z' ? sign : 0;
      return { x: lnx * s.c + lnz * s.s, y: lny, z: -lnx * s.s + lnz * s.c };
    }
    let ax = 'x', bestD = Infinity, sign = 1;
    for (const k of ['x', 'y', 'z']) for (const [v, sg] of [[s.min[k], -1], [s.max[k], 1]]) { const dd = Math.abs(p[k] - v); if (dd < bestD && d[k] * sg < 0) { bestD = dd; ax = k; sign = sg; } }
    return { x: ax === 'x' ? sign : 0, y: ax === 'y' ? sign : 0, z: ax === 'z' ? sign : 0 };
  }
  const losClear = (a, b) => { const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, L = Math.hypot(dx, dy, dz); if (L < 1e-6) return true; return rayWorld(a, { x: dx / L, y: dy / L, z: dz / L }, L - 0.3) === null; };
  function nadeBlocked(x, y, z) {
    for (const sd of solidsAt(x, z)) if (over(sd, x, z, NADE.r) && y > sd.min.y - NADE.r) {
      const top = topAt(sd, sd.ry ? x : clamp(x, sd.min.x, sd.max.x), sd.ry ? z : clamp(z, sd.min.z, sd.max.z)); if (y < top - 0.05) return true;
    }
    return false;
  }
  function stepNade(pos, vel, dt, onBounce) {
    vel.y += NADE.grav * dt;
    const nx = pos.x + vel.x * dt; if (nadeBlocked(nx, pos.y, pos.z)) { vel.x *= -0.45; onBounce?.(); } else pos.x = nx;
    const nz = pos.z + vel.z * dt; if (nadeBlocked(pos.x, pos.y, nz)) { vel.z *= -0.45; onBounce?.(); } else pos.z = nz;
    if (vel.y > 0 && nadeBlocked(pos.x, pos.y + vel.y * dt + NADE.r, pos.z)) { vel.y = -vel.y * 0.35; onBounce?.(); }
    const ny = pos.y + vel.y * dt; const g = groundAt(pos.x, pos.z, pos.y - NADE.r + 0.3) + NADE.r;
    if (ny <= g) { pos.y = g; if (Math.abs(vel.y) > 1.5) onBounce?.(); vel.y = Math.abs(vel.y) > 1.2 ? -vel.y * 0.42 : 0; vel.x *= 0.72; vel.z *= 0.72; return true; }
    pos.y = ny; return false;
  }
  // Mesmo passo na preview, no cliente (qualquer FPS) e no servidor (20 Hz).
  function advanceNade(n, dt, onBounce) {
    const age = n.physicsTime || 0;
    dt = Math.min(dt, Math.max(0, (n.poke ? POKE.fuse : NADE.fuse) - age));
    n.physicsTime = age + dt;
    n.physicsLeft = (n.physicsLeft || 0) + dt;
    while (n.physicsLeft + 1e-9 >= NADE.step) {
      stepNade(n.pos, n.vel, NADE.step, onBounce);
      n.physicsLeft = Math.max(0, n.physicsLeft - NADE.step);
    }
  }
  return { solids, solidsAt, topAt, collides, overlapping, depenetrate, groundAt, ceilingAt, steepUnder, moveEntity, rayWorld, rayWorldN, rayWorldS, losClear, nadeBlocked, stepNade, advanceNade, setMovers };
}

export function raySphere(o, d, c, r) {
  const ox = o.x - c.x, oy = o.y - c.y, oz = o.z - c.z;
  const b = ox * d.x + oy * d.y + oz * d.z, cc = ox * ox + oy * oy + oz * oz - r * r, h = b * b - cc;
  if (h < 0) return -1; const sq = Math.sqrt(h); let t = -b - sq; if (t < 0) t = -b + sq; return t;
}
// esferas de acerto do Docão (iguais ao cliente): cabeça e corpo, relativas aos pés
export const HITBOXES = [[1.5, 0.5, true], [0.8, 0.58, false]];

// O mesmo achatamento vertical da animação: elipsoides, sem estreitar o corpo.
export function rayHitboxes(o, d, pos, crouch = 0) {
  const scale = stanceScale(crouch);
  const origin = { x: o.x, y: pos.y + (o.y - pos.y) / scale, z: o.z };
  const length = Math.hypot(d.x, d.y / scale, d.z);
  if (length < 1e-9) return null;
  const dir = { x: d.x / length, y: d.y / scale / length, z: d.z / length };
  let best = null;
  for (const [y, r, head] of HITBOXES) {
    const t = raySphere(origin, dir, { x: pos.x, y: pos.y + y, z: pos.z }, r) / length;
    if (t > 0 && (!best || t < best.t)) best = { t, head };
  }
  return best;
}
