// ============================================================
//  Pistoleiro da Granja — circuito solo da Carabina da Granja.
//  O nome do mapa mora só em GRANJA_TITLE.
//
//  Inspiração (sem copiar asset): o Pit do CoD4 (seções cronometradas,
//  shoot/no-shoot, recarga entre salas), kill house / shoothouse (corredor
//  curto, alvo perto, refém) e as pistas de bolt-action / quickscope
//  (pente de 5, placa longe na luneta, alvo em trilho).
//
//  Conta do chão, com a corrida de shared/rules.js (SPEED) e a Carabina
//  de verdade (não uma cópia dos números):
//    recarga 2,9 s × SPEED 6,8 m/s = 19,72 m.
//    Cada trecho entre seções tem 20,00 m no plano, ou a rampa
//    hypot(20, 4) = 20,40 m. Correndo sem luneta, o ferrolho acaba
//    no fim do trecho (20 / 6,8 = 2,94 s; a rampa, 3,00 s).
//    Uma seção de 5 tiros: 4 intervalos de 0,58 s + a luneta abrindo
//    (adsIn × scopeAt ≈ 0,186 s) = 2,51 s. 2,51 × 6,8 = 17,04 m.
//    As seções de tiro têm 18 m (2,65 s), acima dessa cadeia.
//  O piso do ranking fica bem abaixo dessa corrida perfeita, no mesmo
//  espírito do rankMin 10 da Pocilga (PRs #104 e #105).
// ============================================================
import { SPEED, WEAPONS } from './rules.js';
import { BOARD, rayAabb, formatPit, suggestion } from './pocilga.js';
import { BONUS_CUT, bonusShape, readBonus } from './granja-bonus.js';

export const GRANJA_TITLE = 'Pistoleiro da Granja';
export const MAP = 'granja';

const GUN = WEAPONS.find((w) => w.key === 'carabina');
const GUN_IDX = WEAPONS.findIndex((w) => w.key === 'carabina');
const ROUND = (n) => Math.round(n * 1000) / 1000;

// 20 m no plano: um pouco acima de SPEED * reload (19,72 m).
export const LINK_M = 20;
export const RAMP_RISE = 4;
export const RAMP_M = ROUND(Math.hypot(LINK_M, RAMP_RISE));
export const SECTION_M = 18;
// Cadeia mínima de um pente: o primeiro tiro espera a luneta, os outros o ferrolho.
export const BOLT_CHAIN = ROUND((GUN.mag - 1) * GUN.rate + GUN.adsIn * GUN.scopeAt);
export const BOLT_M = ROUND(BOLT_CHAIN * SPEED);
export const RELOAD_M = ROUND(SPEED * GUN.reload);

// Quickscope: luneta já aberta (o cliente manda o tempo desde o overlay)
// e o tiro sai em até 0,35 s. O raio do acerto é conferido; o tempo de
// luneta entra no diário, como o resto do relógio. Corte pequeno, com teto.
export const QS_MAX = 0.35;
export const QS_MIN = 0.02;
export const QS_CUT = 0.1;
export const QS_CAP = 1.5;

const faceYaw = (face) => {
  if (face === 'x') return Math.PI / 2;
  if (face === '-x') return -Math.PI / 2;
  if (face === 1) return 0;
  return Math.PI;
};

export const GRANJA = {
  mode: 'pocilga',
  map: MAP,
  title: GRANJA_TITLE,
  localKey: 'docao.granja.best',
  gun: GUN,
  pistol: GUN_IDX,
  weapon: GUN_IDX,
  knife: null,
  infiniteReserve: true,
  civPenalty: 3,
  bonusCut: BONUS_CUT,
  qsCut: QS_CUT,
  qsCap: QS_CAP,
  qsMax: QS_MAX,
  // Corrida perfeita 41,881 s (284,792 m / 6,8). Salas fechadas: cada reta
  // acaba numa parede a menos de 35 m. 3 estrelas em 58 s, 2 em 74 s.
  // Piso 20 s: metade do modelo, só recusa relógio impossível.
  rankMin: 20,
  star3: 58,
  star2: 74,
  sprint: 1,
  rise: 0.18,
  lead: 12,
  spawn: [-102, 0],
  spawnYaw: -Math.PI / 2,
  tower: { x: -100.4, z: -5.6, y: 0 },
  // Sacada do campo: o jogador olha para +x. O pasto é o retângulo a leste do parapeito.
  balcony: { x: -70, z0: 14, z1: 44, eye: 1.62 },
  lines: [
    'Carabina da Granja. Cinco no pente: recarrega andando entre as seções.',
    'Placa do Barriguinha cai. Azul, sem arma: é civil e soma tempo.',
    'Luneta e tiro rápido contam um descontinho. No curral, de perto, pode ir sem mirar.',
    'No campo a placa é grande de propósito. Cabe na luneta.',
  ],
  hudIdle: 'Carabina · cinco no pente',
  leadIdle: 'Barriguinha na placa cai. Azul é civil. Recarrega no caminho.',
  // Cada reta acaba numa parede de fundo. O pasto só aparece na sacada.
  path: [
    { x: -102, z: 0, y: 0 },
    { x: -96, z: 0, y: 0, approach: true },
    { x: -72, z: 0, y: 0, section: 'celeiro' },
    { x: -72, z: 8.8, y: 0, link: 'norte' },
    { x: -80, z: 8.8, y: 0, link: 'norte' },
    { x: -80, z: 12, y: 0, link: 'norte' },
    { x: -70, z: 12, y: 0, section: 'campo' },
    { x: -70, z: 44, y: 0, section: 'campo' },
    { x: -90, z: 44, y: 0, link: 'oeste' },
    { x: -90, z: 12, y: 0, section: 'curral' },
    { x: -110, z: 12, y: RAMP_RISE, link: 'sobe' },
    { x: -110, z: -16, y: RAMP_RISE, section: 'varal' },
    { x: -90, z: -16, y: 0, link: 'desce' },
    { x: -90, z: -44, y: 0, section: 'silo' },
    { x: -70, z: -44, y: 0, link: 'sul' },
    { x: -70, z: -70, y: 0, section: 'tulha' },
    { x: -70, z: -74, y: 0, finish: true },
  ],
  gates: [
    { id: 'start', x: -96, z: 0, y: 0, x0: -96.8, x1: -95.2, z0: -2.2, z1: 2.2, pop: 'celeiro1' },
    { id: 'celeiro2', x: -84, z: 0, y: 0, x0: -84.7, x1: -83.3, z0: -2.2, z1: 2.2, pop: 'celeiro2' },
    { id: 'campo', x: -70, z: 16, y: 0, x0: -72.2, x1: -67.8, z0: 15.2, z1: 16.8, pop: 'campo', say: 'Campo aberto!' },
    { id: 'curral1', x: -90, z: 40, y: 0, x0: -90.7, x1: -89.3, z0: 39.2, z1: 40.8, pop: 'curral1', say: 'Curral apertado!' },
    { id: 'curral2', x: -90, z: 28, y: 0, x0: -90.7, x1: -89.3, z0: 27.2, z1: 28.8, pop: 'curral2' },
    { id: 'curral3', x: -90, z: 18, y: 0, x0: -90.7, x1: -89.3, z0: 17.2, z1: 18.8, pop: 'curral3' },
    { id: 'varal1', x: -110, z: 8, y: RAMP_RISE, x0: -111.4, x1: -108.6, z0: 7.2, z1: 8.8, pop: 'varal1', say: 'Eles se mexem!' },
    { id: 'varal2', x: -110, z: -4, y: RAMP_RISE, x0: -111.4, x1: -108.6, z0: -4.8, z1: -3.2, pop: 'varal2' },
    { id: 'silo1', x: -90, z: -20, y: 0, x0: -91.6, x1: -88.4, z0: -20.8, z1: -19.2, pop: 'silo1' },
    { id: 'silo2', x: -90, z: -32, y: 0, x0: -91.6, x1: -88.4, z0: -32.8, z1: -31.2, pop: 'silo2' },
    { id: 'tulha1', x: -70, z: -50, y: 0, x0: -72.2, x1: -67.8, z0: -50.8, z1: -49.2, pop: 'tulha1' },
    { id: 'tulha2', x: -70, z: -60, y: 0, x0: -72.2, x1: -67.8, z0: -60.8, z1: -59.2, pop: 'tulha2' },
  ],
  bays: [
    { id: 'celeiro1', section: 'celeiro', targets: [
      { id: 's1a', kind: 'enemy', name: 'Barriguinha da porteira', x: -92, z: -4.8, y: 0, face: '-x' },
      { id: 's1b', kind: 'enemy', name: 'Barriguinha do feno', x: -86, z: 4.8, y: 2.35, face: '-x' },
    ] },
    { id: 'celeiro2', section: 'celeiro', targets: [
      { id: 's1c', kind: 'enemy', name: 'Barriguinha do trilho', x: -80, z: -4.6, y: 0, face: '-x', move: { axis: 'z', min: -5.8, max: -3.2, speed: 0.9, phase: 0.4 } },
      { id: 's1d', kind: 'enemy', name: 'Barriguinha do mezanino', x: -74, z: 4.4, y: 1.7, face: '-x' },
      { id: 's1e', kind: 'enemy', name: 'Barriguinha da saída', x: -69.2, z: -4.2, y: 0, face: '-x' },
    ] },
    { id: 'campo', section: 'campo', targets: [
      // Sacada em x=-70. scale ≈ dist * 0,042 / 1,85 (~2,4° na luneta).
      // z de -12 a 70: 82 m de abertura, bem longe um do outro.
      { id: 's2a', kind: 'enemy', name: 'Barriguinha da cerca', x: 20, z: -12, y: 0.5, face: '-x', scale: 2.04, far: true },
      { id: 's2b', kind: 'enemy', name: 'Barriguinha que cruza o pasto', x: 48, z: 10, y: 1.3, face: '-x', scale: 2.68, far: true, move: { axis: 'z', min: 6.5, max: 13.5, speed: 0.32, phase: 0.2 } },
      { id: 's2c', kind: 'enemy', name: 'Barriguinha do milho', x: 32, z: 32, y: 0.45, face: '-x', scale: 2.31, far: true },
      { id: 's2d', kind: 'enemy', name: 'Barriguinha do horizonte', x: 78, z: 52, y: 2.05, face: '-x', scale: 3.36, far: true },
      { id: 's2e', kind: 'enemy', name: 'Barriguinha do norte', x: 55, z: 70, y: 1.05, face: '-x', scale: 2.84, far: true },
    ] },
    { id: 'curral1', section: 'curral', targets: [
      { id: 's3a', kind: 'enemy', name: 'Barriguinha da entrada', x: -89.72, z: 38, y: 0, face: 1, close: true },
      { id: 's3b', kind: 'enemy', name: 'Barriguinha da direita', x: -90.28, z: 32, y: 0, face: 1, close: true },
    ] },
    { id: 'curral2', section: 'curral', targets: [
      { id: 's3c', kind: 'enemy', name: 'Barriguinha do meio', x: -89.72, z: 26, y: 0.2, face: 1, close: true },
      { id: 's3d', kind: 'enemy', name: 'Barriguinha da esquerda', x: -90.28, z: 20, y: 0, face: 1, close: true },
    ] },
    { id: 'curral3', section: 'curral', targets: [
      { id: 's3e', kind: 'enemy', name: 'Barriguinha da boca', x: -89.72, z: 14, y: 0, face: 1, close: true },
    ] },
    { id: 'varal1', section: 'varal', targets: [
      { id: 's4a', kind: 'enemy', name: 'Barriguinha do varal', x: -110.4, z: 8, y: RAMP_RISE, face: 1, move: { axis: 'x', min: -111.0, max: -109.8, speed: 0.85, phase: 0.3 } },
      { id: 's4b', kind: 'enemy', name: 'Barriguinha do pêndulo', x: -107.8, z: 2, y: RAMP_RISE, face: 1, move: { kind: 'pendulum', axis: 'x', amp: 0.45, len: 1.4, speed: 1.2, phase: 0.5 } },
    ] },
    { id: 'varal2', section: 'varal', targets: [
      { id: 's4c', kind: 'enemy', name: 'Barriguinha que sobe', x: -112.4, z: -4, y: RAMP_RISE, face: 1, move: { kind: 'bob', min: RAMP_RISE, max: RAMP_RISE + 2.05, speed: 1.15, phase: 0.8 } },
      { id: 's4d', kind: 'enemy', name: 'Barriguinha que gira', x: -107.6, z: -10, y: RAMP_RISE, face: 1, move: { kind: 'spin', speed: 0.6, phase: 0.2 } },
      { id: 's4e', kind: 'enemy', name: 'Barriguinha do outro trilho', x: -112.6, z: -14, y: RAMP_RISE, face: 1, move: { axis: 'x', min: -113.4, max: -111.6, speed: 1.05, phase: 1.4 } },
    ] },
    { id: 'silo1', section: 'silo', targets: [
      { id: 's5a', kind: 'enemy', name: 'Barriguinha do silo', x: -93.5, z: -22, y: 0, face: 1 },
      { id: 's5b', kind: 'enemy', name: 'Barriguinha do telhado', x: -86.5, z: -24, y: 1.75, face: 1 },
      { id: 'c1', kind: 'civil', name: 'Leitão do balde', x: -93.2, z: -28, y: 0, face: 1 },
    ] },
    { id: 'silo2', section: 'silo', targets: [
      { id: 's5c', kind: 'enemy', name: 'Barriguinha que passa', x: -86.8, z: -32, y: 0, face: 1, move: { axis: 'z', min: -33.2, max: -30.8, speed: 0.8, phase: 0.4 } },
      { id: 's5d', kind: 'enemy', name: 'Barriguinha da sombra', x: -93.4, z: -36, y: 0, face: 1 },
      { id: 'c2', kind: 'civil', name: 'Porquinha da cerca', x: -86.2, z: -40, y: 0, face: 1 },
      { id: 's5e', kind: 'enemy', name: 'Barriguinha do moinho', x: -93.0, z: -43, y: 1.55, face: 1 },
    ] },
    { id: 'tulha1', section: 'tulha', targets: [
      { id: 's6a', kind: 'enemy', name: 'Barriguinha da tulha', x: -73.2, z: -50, y: 0, face: 1 },
      { id: 's6b', kind: 'enemy', name: 'Barriguinha do alto', x: -66.6, z: -56, y: 1.7, face: 1 },
    ] },
    { id: 'tulha2', section: 'tulha', targets: [
      { id: 's6c', kind: 'enemy', name: 'Barriguinha do vão', x: -73.4, z: -62, y: 0, face: 1 },
      { id: 's6d', kind: 'enemy', name: 'Barriguinha da viga', x: -66.8, z: -66, y: 0.85, face: 1 },
      { id: 's6e', kind: 'enemy', name: 'Barriguinha da faixa', x: -73.0, z: -70, y: 0, face: 1 },
    ] },
  ],
};
export const PIT = GRANJA;

export const FINISH_LINE = { x0: -75.6, x1: -64.4, z: -74, depth: 0.7 };

export function pitTargets() {
  const out = [];
  for (const b of GRANJA.bays) for (const t of b.targets) out.push({ ...t, bay: b.id });
  return out;
}
export function pitTarget(id) { return pitTargets().find((t) => t.id === id) || null; }
export function pitEnemies() { return pitTargets().filter((t) => t.kind === 'enemy'); }
export function pitCivils() { return pitTargets().filter((t) => t.kind === 'civil'); }
export function pitMovers() { return pitTargets().filter((t) => t.move); }

export function poseAt(t, time) {
  const base = { x: t.x, y: t.y || 0, z: t.z, yaw: 0 };
  if (!t.move) return base;
  const m = t.move;
  const u = Math.sin((time || 0) * m.speed + (m.phase || 0));
  if (m.kind === 'bob') {
    const y = (m.min + m.max) / 2 + (m.max - m.min) / 2 * u;
    return { x: t.x, y, z: t.z, yaw: 0 };
  }
  if (m.kind === 'pendulum') {
    const ang = (m.amp || 0.5) * u;
    const L = m.len || 1.5;
    const swing = L * Math.sin(ang);
    const lift = L * (1 - Math.cos(Math.abs(ang)));
    const alongZ = m.axis === 'z';
    return {
      x: t.x + (alongZ ? 0 : swing),
      y: (t.y || 0) + lift,
      z: t.z + (alongZ ? swing : 0),
      yaw: 0,
    };
  }
  if (m.kind === 'spin') return { x: t.x, y: t.y || 0, z: t.z, yaw: (time || 0) * m.speed + (m.phase || 0) };
  const along = (m.min + m.max) / 2 + (m.max - m.min) / 2 * u;
  if (m.axis === 'y') return { x: t.x, y: along, z: t.z, yaw: 0 };
  return m.axis === 'x'
    ? { x: along, y: t.y || 0, z: t.z, yaw: 0 }
    : { x: t.x, y: t.y || 0, z: along, yaw: 0 };
}

export function moverAt(t, time) {
  return poseAt(t, time);
}

// Caixa da placa já na pose. groupY é a altura do pé da placa.
export function plateAabb(x, z, groupY, face, scale = 1, yawExtra = 0) {
  const w = BOARD.w * scale;
  const h = BOARD.h * scale;
  const d = BOARD.d;
  const yaw = faceYaw(face) + (yawExtra || 0);
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const hx = w / 2, hz = d / 2;
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const lx of [-hx, hx]) for (const lz of [-hz, hz]) {
    const wx = x + lx * c + lz * s;
    const wz = z - lx * s + lz * c;
    minX = Math.min(minX, wx); maxX = Math.max(maxX, wx);
    minZ = Math.min(minZ, wz); maxZ = Math.max(maxZ, wz);
  }
  const y0 = (groupY || 0) + BOARD.y;
  return { minX, maxX, minY: y0, maxY: y0 + h, minZ, maxZ };
}

export function boardAabb(t, _ground = 0, time = 0) {
  const pose = poseAt(t, time);
  return plateAabb(pose.x, pose.z, pose.y, t.face, t.scale || 1, pose.yaw);
}

export { rayAabb, formatPit, suggestion, BOARD };

function segLen(a, b) {
  return Math.hypot(b.x - a.x, (b.y || 0) - (a.y || 0), b.z - a.z);
}

export function pathParts() {
  const out = [];
  for (let i = 1; i < GRANJA.path.length; i++) {
    const a = GRANJA.path[i - 1], b = GRANJA.path[i];
    out.push({
      len: ROUND(segLen(a, b)),
      approach: !!b.approach,
      section: b.section || null,
      link: b.link || null,
      finish: !!b.finish,
      y0: a.y || 0,
      y1: b.y || 0,
    });
  }
  return out;
}

export function pathStats() {
  let run = 0;
  for (const p of pathParts()) if (!p.approach) run += p.len;
  return { run: ROUND(run), dash: 0, total: ROUND(run) };
}

export function perfectClock() {
  let move = 0;
  const secs = new Map(), links = new Map();
  for (const p of pathParts()) {
    if (p.approach) continue;
    move += p.len;
    if (p.section) secs.set(p.section, (secs.get(p.section) || 0) + p.len);
    if (p.link) links.set(p.link, (links.get(p.link) || 0) + p.len);
  }
  let extra = 0;
  for (const len of secs.values()) extra += Math.max(0, BOLT_CHAIN - len / SPEED);
  for (const len of links.values()) extra += Math.max(0, GUN.reload - len / SPEED);
  return ROUND(move / SPEED + extra);
}

export function minPlausible() { return perfectClock(); }

export function rankFloor() {
  const hard = Number.isFinite(GRANJA.rankMin) ? GRANJA.rankMin : 16;
  return ROUND(Math.max(0, hard));
}

export function onFinishLine(pos) {
  if (!pos) return false;
  const L = FINISH_LINE;
  if (L.along === 'x') return pos.z >= L.z0 && pos.z <= L.z1 && Math.abs((pos.x || 0) - L.x) <= L.depth && Math.abs(pos.y || 0) < 6.2;
  return pos.x >= L.x0 && pos.x <= L.x1 && Math.abs((pos.z || 0) - L.z) <= L.depth && Math.abs(pos.y || 0) < 6.2;
}

export function onSprint() { return false; }

export function inGate(pos, gate) {
  if (!pos || !gate) return false;
  if (Math.abs((pos.y || 0) - gate.y) >= 2.2) return false;
  if (gate.x0 != null) return pos.x >= gate.x0 && pos.x <= gate.x1 && pos.z >= gate.z0 && pos.z <= gate.z1;
  const dx = pos.x - gate.x, dz = pos.z - gate.z;
  return dx * dx + dz * dz <= gate.r * gate.r;
}

export function fillPops(have, bay) {
  const order = GRANJA.bays.map((b) => b.id);
  const idx = order.indexOf(bay);
  if (idx < 0) return null;
  const next = Array.isArray(have) ? have.slice() : [];
  for (let i = 0; i <= idx; i++) if (!next.includes(order[i])) next.push(order[i]);
  return next;
}

export function zombiesAwake() { return false; }

export function pitRescue(x, y, z) {
  let best = null, bd = 1e9;
  for (let i = 1; i < GRANJA.path.length; i++) {
    const a = GRANJA.path[i - 1], b = GRANJA.path[i];
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z)));
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      const q = { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, y: (a.y || 0) + ((b.y || 0) - (a.y || 0)) * t };
      const d = Math.hypot(q.x - x, q.z - z);
      if (d < bd) { bd = d; best = q; }
    }
  }
  if (!best || bd <= 9.2) return null;
  return best;
}

export function samplePath(step = 0.4) {
  const out = [];
  for (let i = 1; i < GRANJA.path.length; i++) {
    const a = GRANJA.path[i - 1], b = GRANJA.path[i];
    const len = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    const n = Math.max(1, Math.ceil(len / step));
    for (let k = i === 1 ? 0 : 1; k <= n; k++) {
      const t = k / n;
      out.push({
        x: a.x + (b.x - a.x) * t,
        z: a.z + (b.z - a.z) * t,
        y: (a.y || 0) + ((b.y || 0) - (a.y || 0)) * t,
      });
    }
  }
  return out;
}

export function starsOf(final, civs, finished) {
  if (!finished) return 0;
  if (final <= GRANJA.star3 && civs === 0) return 3;
  if (final <= GRANJA.star2) return 2;
  return 1;
}

const empty = (reason) => ({
  ok: false, ranked: false, reason, started: false, finished: false,
  raw: null, penalty: 0, final: null, civs: 0, stars: 0, missed: pitEnemies().map((t) => t.id),
  down: [], pops: [], suggestion: suggestion(0), blocked3: false,
  bonus: 0, bonusZone: null, qs: 0, grabs: 0,
});

function finite(n) { return typeof n === 'number' && Number.isFinite(n); }

function shotRay(e) {
  if (![e.ox, e.oy, e.oz, e.dx, e.dy, e.dz].every(finite)) return null;
  if (e.ox < -220 || e.ox > 220 || e.oz < -160 || e.oz > 160 || e.oy < -1 || e.oy > 16) return null;
  const len = Math.hypot(e.dx, e.dy, e.dz);
  if (!(len > 1e-8)) return null;
  return { ox: e.ox, oy: e.oy, oz: e.oz, dx: e.dx / len, dy: e.dy / len, dz: e.dz / len };
}

function hitLands(t, e) {
  const ray = shotRay(e);
  if (!ray) return false;
  const pose = poseAt(t, e.t);
  const box = plateAabb(pose.x, pose.z, pose.y, t.face, t.scale || 1, pose.yaw);
  const dist = rayAabb(ray.ox, ray.oy, ray.oz, ray.dx, ray.dy, ray.dz, box, GUN.range);
  return dist != null;
}

export function inspectRun(events) {
  if (!Array.isArray(events) || events.length < 2 || events.length > 160) return empty('diário');
  const targets = new Map(pitTargets().map((t) => [t.id, t]));
  const bayOrder = GRANJA.bays.map((b) => b.id);
  let prev = -1, started = false, finishT = null;
  const pops = [], down = new Map(), civHit = new Set(), qsIds = new Set();
  for (const e of events) {
    if (!e || typeof e.k !== 'string' || typeof e.t !== 'number' || !Number.isFinite(e.t)) return empty('diário');
    if (e.t < -1e-9 || e.t > 900 || e.t + 1e-9 < prev) return empty('ordem');
    prev = e.t;
    if (e.k === 'start') {
      if (started || e.t !== 0) return empty('ordem');
      started = true;
      continue;
    }
    if (!started) return empty('ordem');
    if (e.k === 'pop') {
      if (typeof e.bay !== 'string' || !bayOrder.includes(e.bay)) return empty('diário');
      if (pops.includes(e.bay)) return empty('ordem');
      const filled = fillPops(pops, e.bay);
      pops.length = 0;
      for (const id of filled) pops.push(id);
      continue;
    }
    if (e.k === 'hit') {
      const t = targets.get(e.id);
      if (!t) return empty('diário');
      if (e.w !== GRANJA.pistol) continue;
      if (!hitLands(t, e)) continue;
      if (t.kind === 'enemy') {
        if (!down.has(t.id)) down.set(t.id, e.t);
        if (!qsIds.has(t.id) && e.ads > QS_MIN && e.ads <= QS_MAX + 1e-9) qsIds.add(t.id);
      } else civHit.add(t.id);
      continue;
    }
    if (e.k === 'finish') {
      if (finishT != null) return empty('ordem');
      if (!onFinishLine({ x: e.x, y: e.y || 0, z: e.z })) return empty('linha');
      finishT = e.t;
      continue;
    }
    if (e.k === 'bonus') {
      if (!bonusShape(e)) return empty('diário');
      continue;
    }
    return empty('diário');
  }
  const missed = pitEnemies().filter((t) => !down.has(t.id)).map((t) => t.id);
  const finished = finishT != null && missed.length === 0 && pops.length === GRANJA.bays.length;
  const civs = civHit.size;
  const penalty = civs * GRANJA.civPenalty;
  const bonus = readBonus(events, GRANJA.pistol);
  const qs = finished || down.size ? -Math.min(QS_CAP, qsIds.size * QS_CUT) : 0;
  const final = finished ? ROUND(finishT + penalty + bonus.delta + qs) : null;
  const stars = starsOf(final, civs, finished);
  const reason = !started ? 'largada' : finishT == null ? 'andamento' : missed.length ? 'alvo' : pops.length < GRANJA.bays.length ? 'sala' : 'ok';
  return {
    ok: finished, ranked: false, reason, started, finished,
    raw: finished ? finishT : null, penalty: finished ? penalty : civs * GRANJA.civPenalty,
    final, civs, grabs: 0, stars, missed, down: [...down.keys()], pops: pops.slice(),
    suggestion: suggestion(stars), blocked3: civs > 0,
    bonus: bonus.delta, bonusZone: bonus.zone, qs,
  };
}

export function rankedRun(events) {
  const run = inspectRun(events);
  if (!run.finished) return run;
  const floor = rankFloor();
  const cut = (Number.isFinite(GRANJA.bonusCut) ? GRANJA.bonusCut : 0) + (Number.isFinite(GRANJA.qsCap) ? GRANJA.qsCap : 0);
  if (!(run.raw + 1e-6 >= floor) || !(run.final + 1e-6 >= floor)) return { ...run, ranked: false, reason: 'rápido' };
  if (run.final + 1e-6 < run.raw - cut) return { ...run, ranked: false, reason: 'rápido' };
  return { ...run, ranked: true, reason: 'ok' };
}

function aimFrom(eye, t, pose) {
  const scale = t.scale || 1;
  const cy = pose.y + BOARD.y + BOARD.h * scale * 0.45;
  const dx = pose.x - eye.x, dy = cy - eye.y, dz = pose.z - eye.z;
  const len = Math.hypot(dx, dy, dz) || 1;
  return { ox: eye.x, oy: eye.y, oz: eye.z, dx: dx / len, dy: dy / len, dz: dz / len };
}

function eyeFor(t, pose) {
  const y = Math.max(1.45, (pose.y || 0) + 1.15);
  if (t.far) return { x: GRANJA.balcony.x, y: GRANJA.balcony.eye, z: pose.z };
  if (t.face === '-x') return { x: pose.x - 3.05, y, z: pose.z };
  if (t.face === 'x') return { x: pose.x + 3.05, y, z: pose.z };
  if (t.face === 1) return { x: pose.x, y, z: pose.z + 3.05 };
  if (t.face === -1) return { x: pose.x, y, z: pose.z - 3.05 };
  return { x: pose.x - 3, y, z: pose.z };
}

export function scriptRun({ finish = 48, civs = [], skip = [], rifle = false, ads = null } = {}) {
  const events = [{ k: 'start', t: 0 }];
  let t = 0.35;
  for (const b of GRANJA.bays) {
    events.push({ k: 'pop', bay: b.id, t: ROUND(t) });
    t += 0.12;
    for (const tgt of b.targets) {
      if (tgt.kind === 'enemy' && skip.includes(tgt.id)) continue;
      if (tgt.kind === 'civil' && !civs.includes(tgt.id)) continue;
      const pose = poseAt(tgt, t);
      const ev = { k: 'hit', id: tgt.id, w: rifle ? 0 : GRANJA.pistol, t: ROUND(t), ...aimFrom(eyeFor(tgt, pose), tgt, pose) };
      if (ads != null && tgt.kind === 'enemy') ev.ads = ads;
      events.push(ev);
      t += 0.1;
    }
  }
  const fx = FINISH_LINE.x0 != null ? (FINISH_LINE.x0 + FINISH_LINE.x1) / 2 : FINISH_LINE.x;
  const fz = FINISH_LINE.z != null ? FINISH_LINE.z : (FINISH_LINE.z0 + FINISH_LINE.z1) / 2;
  events.push({ k: 'finish', t: ROUND(Math.max(t, finish)), x: fx, z: fz });
  return events;
}

// Salas fechadas, no espírito de pitPieces(): parede alta dos dois lados,
// teto, e uma porta por sala. O pasto (x > -66, z -16..74) é cercado e
// não se anda nele. O tiro da sacada vai para +x e não cruza essas salas.
export function granjaPieces() {
  const out = [];
  const add = (x0, y0, z0, x1, y1, z1, extra) => out.push({
    b: [Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)],
    ...extra,
  });
  const wall = (x0, z0, x1, z1, h = 4.6, y0 = 0, tone = 'wood') => add(x0, y0, z0, x1, y0 + h, z1, { tone });
  const slab = (x0, z0, x1, z1, y, tone = 'wood', th = 0.28) => add(x0, y - th, z0, x1, y, z1, { floor: true, tone });
  const roof = (x0, z0, x1, z1, y = 5.5) => slab(x0, z0, x1, z1, y, 'roof', 0.34);
  const ramp = (x0, z0, x1, z1, yLo, yHi, axis, dir) => add(x0, yLo, z0, x1, yHi, z1, { ramp: { axis, dir }, tone: 'ramp' });
  const lintel = (x0, z0, x1, z1, y0 = 2.55, h = 4.6) => add(x0, y0, z0, x1, h, z1, { tone: 'wood' });

  const B = 6.0;
  const H = 4.6;

  // Celeiro fechado, ~40 × 15 m, teto a 5,6 m. A única saída é a porta norte.
  wall(-107.2, -8.0, -67.4, -7.3, B, 0, 'barn');
  wall(-107.2, 7.3, -74.4, 8.0, B, 0, 'barn');
  wall(-69.6, 7.3, -67.4, 8.0, B, 0, 'barn');
  lintel(-74.4, 7.3, -69.6, 8.0, 2.6, B);
  wall(-73.8, 0.9, -73.1, 7.3, B, 0, 'barn');
  wall(-70.9, 0.9, -70.2, 7.3, B, 0, 'barn');
  wall(-107.2, -7.3, -106.5, 7.3, B, 0, 'barn');
  wall(-68.1, -7.3, -67.4, 7.3, B, 0, 'barn');
  roof(-106.5, -7.3, -68.1, 7.3, 5.6);

  // Vestíbulo norte e corredor em L até a boca da sacada. Cada perna acaba em parede.
  wall(-70.3, 7.3, -69.6, 10.2, H);
  wall(-78.4, 9.5, -69.6, 10.2, H);
  wall(-81.6, 7.3, -80.9, 13.8, H);
  wall(-79.1, 7.3, -74.4, 8.0, H);
  wall(-81.6, 13.1, -78.4, 13.8, H);
  roof(-73.6, 8.0, -70.3, 9.5, 4.25);
  roof(-80.9, 8.0, -73.6, 9.5, 4.25);
  roof(-80.9, 9.5, -78.4, 13.1, 4.25);

  // Corredor leste até a sacada. A parede do fundo fecha a vista do pasto.
  wall(-78.4, 9.5, -77.7, 11.1, H);
  wall(-78.4, 10.4, -68.6, 11.1, H);
  wall(-80.9, 13.1, -71.8, 13.8, H);
  wall(-68.6, 13.1, -68.0, 14.6, H);
  wall(-68.6, 10.4, -68.0, 13.8, H);
  roof(-80.2, 11.1, -68.6, 13.1, 4.25);

  // Sacada. Só o parapeito leste é baixo. O resto é parede de 4,8 m.
  wall(-74.8, 13.4, -74.1, 42.2, 4.8);
  wall(-74.8, 45.6, -74.1, 46.4, 4.8);
  wall(-74.1, 45.6, -66.6, 46.3, 4.8);
  wall(-67.2, 14.0, -66.6, 45.6, 1.05, 0, 'fence');
  lintel(-74.6, 42.2, -74.1, 45.6, 2.6, 4.8);

  // Corredor oeste. A parede do fundo fica em x=-93. A porta do curral é ao sul.
  wall(-93.2, 42.3, -91.6, 43.0, H);
  wall(-88.4, 42.3, -74.1, 43.0, H);
  wall(-93.2, 45.0, -74.1, 45.7, H);
  wall(-93.6, 42.3, -92.9, 45.7, H);
  lintel(-91.6, 42.3, -88.4, 43.0, 2.6, H);
  roof(-92.9, 43.0, -74.1, 45.0, 4.25);

  // Curral: vão interno 1,85 m (x=-90,925 a -89,075), 4,4 m de altura, com teto.
  wall(-91.55, 13.8, -90.925, 42.3, 4.4);
  wall(-91.55, 10.2, -90.925, 10.8, 4.4);
  wall(-89.075, 10.2, -88.4, 42.3, 4.4);
  wall(-91.6, 9.5, -88.4, 10.2, 4.4);
  lintel(-91.55, 10.8, -90.925, 13.8, 2.6, 4.4);
  roof(-90.925, 13.8, -89.075, 42.3, 4.15);
  roof(-90.925, 10.2, -89.075, 10.8, 4.15);

  // Rampa oeste, fechada. No topo a parede de fundo e a porta sul pro varal.
  wall(-112.2, 12.9, -91.55, 13.6, 8.8);
  wall(-112.2, 10.4, -111.6, 11.1, 8.8);
  wall(-108.6, 10.4, -91.55, 11.1, 8.8);
  wall(-112.6, 10.4, -111.9, 13.6, 8.8);
  ramp(-110.0, 11.1, -90.0, 12.9, 0, RAMP_RISE, 'x', -1);
  lintel(-111.6, 10.4, -108.6, 11.1, RAMP_RISE + 2.3, 8.8);
  roof(-111.9, 11.1, -90.35, 12.9, 8.5);

  // Varal: galeria fechada a 4 m, paredes de 4,6 m acima da laje.
  slab(-114.6, -15.0, -105.4, 11.0, RAMP_RISE, 'wood', 0.34);
  slab(-114.6, 11.0, -108.8, 12.6, RAMP_RISE, 'wood', 0.34);
  slab(-114.6, -17.6, -108.8, -15.0, RAMP_RISE, 'wood', 0.34);
  wall(-115.2, -17.6, -114.5, 12.6, 4.6, RAMP_RISE);
  wall(-105.5, -14.6, -104.8, 10.6, 4.6, RAMP_RISE);
  wall(-105.5, -17.6, -104.8, -17.2, 4.6, RAMP_RISE);
  wall(-105.5, 13.0, -104.8, 13.7, 4.6, RAMP_RISE);
  wall(-114.6, 12.6, -111.6, 13.3, 4.6, RAMP_RISE);
  wall(-108.6, 12.6, -105.4, 13.3, 4.6, RAMP_RISE);
  wall(-114.6, -18.3, -105.5, -17.6, 4.6, RAMP_RISE);
  lintel(-111.6, 12.6, -108.6, 13.3, RAMP_RISE + 2.6, RAMP_RISE + 4.6);
  roof(-114.5, -17.6, -105.5, 12.6, RAMP_RISE + 4.7);

  // Rampa de descida, para leste, fechada. A porta sul entra no silo.
  wall(-111.6, -17.6, -91.6, -16.9, 8.8);
  wall(-88.4, -17.6, -87.6, -16.9, 4.4);
  wall(-108.4, -15.1, -86.8, -14.4, 8.8);
  lintel(-111.4, -15.1, -108.4, -14.4, RAMP_RISE + 2.3, 8.8);
  wall(-87.6, -17.6, -86.9, -14.4, 8.8);
  ramp(-110.0, -16.9, -90.0, -15.1, 0, RAMP_RISE, 'x', -1);
  lintel(-91.6, -17.6, -88.4, -16.9, 2.6, 8.6);
  roof(-110.0, -16.9, -87.6, -15.1, 8.5);

  // Silo: sala de ~11 × 30 m, teto a 5,2 m. Porta leste no fim, pro corredor sul.
  wall(-96.0, -14.4, -91.6, -13.7, 5.4);
  wall(-88.4, -14.4, -84.0, -13.7, 5.4);
  lintel(-91.6, -14.4, -88.4, -13.7, 2.6, 5.4);
  wall(-96.0, -46.4, -84.0, -45.7, 5.4);
  wall(-96.0, -45.7, -95.3, -17.2, 5.4);
  wall(-96.0, -14.6, -95.3, -13.7, 5.4);
  wall(-84.7, -45.7, -84.0, -45.5, 5.4);
  wall(-84.7, -42.2, -84.0, -14.4, 5.4);
  lintel(-84.7, -45.5, -84.0, -42.2, 2.6, 5.4);
  roof(-95.3, -45.7, -84.7, -14.4, 5.2);
  add(-102.2, 0, -22.4, -96.6, 8.2, -18.6, { tone: 'silo' });

  // Corredor sul. Parede de fundo a leste. Porta sul pra tulha.
  wall(-84.0, -45.8, -71.8, -45.1, H);
  wall(-68.2, -45.8, -66.8, -45.1, H);
  wall(-84.0, -42.9, -66.8, -42.2, H);
  lintel(-71.8, -45.8, -68.2, -45.1, 2.6, H);
  wall(-66.8, -45.8, -66.1, -42.2, H);
  lintel(-71.8, -42.9, -68.2, -42.2, 2.6, H);
  roof(-84.0, -45.1, -66.8, -42.9, 4.25);

  // Tulha fechada. A faixa fica dentro; a parede sul é o fim do mapa jogável.
  wall(-76.4, -42.2, -71.8, -41.5, B, 0, 'barn');
  wall(-68.2, -42.2, -63.6, -41.5, B, 0, 'barn');
  lintel(-71.8, -42.2, -68.2, -41.5, 2.6, B);
  wall(-76.4, -76.6, -63.6, -75.9, B, 0, 'barn');
  wall(-76.4, -75.9, -75.7, -45.6, B, 0, 'barn');
  wall(-64.3, -75.9, -63.6, -45.6, B, 0, 'barn');
  roof(-75.7, -75.9, -64.3, -42.2, 5.6);

  // Pasto cercado. Muros altos atrás e nas laterais; morros no fundo.
  // Nada disso cruza o tiro: fica além das placas (x > 88 ou |z| fora do alvo).
  wall(-66.6, -18.4, 89.2, -17.6, 6.6, 0, 'hill');
  wall(-66.6, 74.2, 89.2, 75.0, 6.6, 0, 'hill');
  wall(88.4, -18.4, 89.2, 75.0, 7.2, 0, 'hill');
  add(90.2, 0, -14, 101.5, 15, 2, { tone: 'hill' });
  add(91.0, 0, 18, 103.2, 19, 36, { tone: 'hill' });
  add(90.4, 0, 46, 102.4, 14, 62, { tone: 'hill' });
  add(91.2, 0, 64, 101.8, 17, 78, { tone: 'hill' });
  return out;
}
