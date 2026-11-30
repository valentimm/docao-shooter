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
  // Corrida perfeita 40,116 s (272,792 m / 6,8). 3 estrelas em 58 s
  // (+18 s pra mirar andando). 2 estrelas em 74 s. Piso 20 s: metade do
  // modelo, só recusa relógio impossível.
  rankMin: 20,
  star3: 58,
  star2: 74,
  sprint: 1,
  rise: 0.18,
  lead: 12,
  spawn: [-102, 0],
  spawnYaw: -Math.PI / 2,
  tower: { x: -100.4, z: -5.6, y: 0 },
  // Sacada do campo: o jogador olha para +x. O pasto é tudo à leste do parapeito.
  balcony: { x: -70, z0: 20, z1: 44, eye: 1.62 },
  lines: [
    'Carabina da Granja. Cinco no pente: recarrega andando entre as seções.',
    'Placa do Barriguinha cai. Azul, sem arma: é civil e soma tempo.',
    'Luneta e tiro rápido contam um descontinho. No curral, de perto, pode ir sem mirar.',
    'No campo a placa é grande de propósito. Cabe na luneta.',
  ],
  hudIdle: 'Carabina · cinco no pente',
  leadIdle: 'Barriguinha na placa cai. Azul é civil. Recarrega no caminho.',
  // Tudo que se anda fica a oeste da sacada (x = -70). O tiro longo vai para +x
  // e não encontra parede de outra seção. Cada saída entra no corredor seguinte.
  path: [
    { x: -102, z: 0, y: 0 },
    { x: -96, z: 0, y: 0, approach: true },
    { x: -70, z: 0, y: 0, section: 'celeiro' },
    { x: -70, z: 20, y: 0, link: 'norte' },
    { x: -70, z: 44, y: 0, section: 'campo' },
    { x: -90, z: 44, y: 0, link: 'oeste' },
    { x: -122, z: 44, y: 0, section: 'curral' },
    { x: -122, z: 24, y: RAMP_RISE, link: 'sobe' },
    { x: -122, z: -4, y: RAMP_RISE, section: 'varal' },
    { x: -122, z: -24, y: 0, link: 'desce' },
    { x: -94, z: -24, y: 0, section: 'silo' },
    { x: -94, z: -44, y: 0, link: 'sul' },
    { x: -94, z: -72, y: 0, section: 'tulha' },
    { x: -94, z: -78, y: 0, finish: true },
  ],
  gates: [
    { id: 'start', x: -96, z: 0, y: 0, x0: -96.8, x1: -95.2, z0: -2.2, z1: 2.2, pop: 'celeiro1' },
    { id: 'celeiro2', x: -84, z: 0, y: 0, x0: -84.7, x1: -83.3, z0: -2.2, z1: 2.2, pop: 'celeiro2' },
    { id: 'campo', x: -70, z: 20.6, y: 0, x0: -72.4, x1: -67.6, z0: 19.9, z1: 21.4, pop: 'campo', say: 'Campo aberto!' },
    { id: 'curral1', x: -92, z: 44, y: 0, x0: -92.7, x1: -91.3, z0: 43.2, z1: 44.8, pop: 'curral1', say: 'Curral apertado!' },
    { id: 'curral2', x: -104, z: 44, y: 0, x0: -104.7, x1: -103.3, z0: 43.2, z1: 44.8, pop: 'curral2' },
    { id: 'curral3', x: -116, z: 44, y: 0, x0: -116.7, x1: -115.3, z0: 43.2, z1: 44.8, pop: 'curral3' },
    { id: 'varal1', x: -122, z: 22, y: RAMP_RISE, x0: -124.2, x1: -119.8, z0: 21.3, z1: 22.7, pop: 'varal1', say: 'Eles se mexem!' },
    { id: 'varal2', x: -122, z: 10, y: RAMP_RISE, x0: -124.2, x1: -119.8, z0: 9.3, z1: 10.7, pop: 'varal2' },
    { id: 'silo1', x: -120, z: -24, y: 0, x0: -120.7, x1: -119.3, z0: -26.2, z1: -21.8, pop: 'silo1' },
    { id: 'silo2', x: -108, z: -24, y: 0, x0: -108.7, x1: -107.3, z0: -26.2, z1: -21.8, pop: 'silo2' },
    { id: 'tulha1', x: -94, z: -48, y: 0, x0: -96.4, x1: -91.6, z0: -48.7, z1: -47.3, pop: 'tulha1' },
    { id: 'tulha2', x: -94, z: -60, y: 0, x0: -96.4, x1: -91.6, z0: -60.7, z1: -59.3, pop: 'tulha2' },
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
      { id: 's3a', kind: 'enemy', name: 'Barriguinha da entrada', x: -97, z: 43.72, y: 0, face: 'x', close: true },
      { id: 's3b', kind: 'enemy', name: 'Barriguinha da direita', x: -103, z: 44.28, y: 0, face: 'x', close: true },
    ] },
    { id: 'curral2', section: 'curral', targets: [
      { id: 's3c', kind: 'enemy', name: 'Barriguinha do meio', x: -109, z: 43.7, y: 0.2, face: 'x', close: true },
      { id: 's3d', kind: 'enemy', name: 'Barriguinha da esquerda', x: -115, z: 44.3, y: 0, face: 'x', close: true },
    ] },
    { id: 'curral3', section: 'curral', targets: [
      { id: 's3e', kind: 'enemy', name: 'Barriguinha da boca', x: -121, z: 43.78, y: 0, face: 'x', close: true },
    ] },
    { id: 'varal1', section: 'varal', targets: [
      { id: 's4a', kind: 'enemy', name: 'Barriguinha do varal', x: -124.4, z: 18, y: RAMP_RISE, face: 1, move: { axis: 'x', min: -125.4, max: -123.2, speed: 0.85, phase: 0.3 } },
      { id: 's4b', kind: 'enemy', name: 'Barriguinha do pêndulo', x: -119.6, z: 12, y: RAMP_RISE, face: 1, move: { kind: 'pendulum', axis: 'x', amp: 0.45, len: 1.4, speed: 1.2, phase: 0.5 } },
    ] },
    { id: 'varal2', section: 'varal', targets: [
      { id: 's4c', kind: 'enemy', name: 'Barriguinha que sobe', x: -124.2, z: 6, y: RAMP_RISE, face: 1, move: { kind: 'bob', min: RAMP_RISE, max: RAMP_RISE + 2.05, speed: 1.15, phase: 0.8 } },
      { id: 's4d', kind: 'enemy', name: 'Barriguinha que gira', x: -119.8, z: 0, y: RAMP_RISE, face: 1, move: { kind: 'spin', speed: 0.6, phase: 0.2 } },
      { id: 's4e', kind: 'enemy', name: 'Barriguinha do outro trilho', x: -124.5, z: -3, y: RAMP_RISE, face: 1, move: { axis: 'x', min: -125.5, max: -123.4, speed: 1.05, phase: 1.4 } },
    ] },
    { id: 'silo1', section: 'silo', targets: [
      { id: 's5a', kind: 'enemy', name: 'Barriguinha do silo', x: -118, z: -27.6, y: 0, face: '-x' },
      { id: 's5b', kind: 'enemy', name: 'Barriguinha do telhado', x: -114, z: -20.6, y: 1.75, face: '-x' },
      { id: 'c1', kind: 'civil', name: 'Leitão do balde', x: -110, z: -27.8, y: 0, face: '-x' },
    ] },
    { id: 'silo2', section: 'silo', targets: [
      { id: 's5c', kind: 'enemy', name: 'Barriguinha que passa', x: -102, z: -27.4, y: 0, face: '-x', move: { axis: 'z', min: -28.0, max: -26.5, speed: 0.8, phase: 0.4 } },
      { id: 's5d', kind: 'enemy', name: 'Barriguinha da sombra', x: -98, z: -20.8, y: 0, face: '-x' },
      { id: 'c2', kind: 'civil', name: 'Porquinha da cerca', x: -106, z: -20.8, y: 0, face: '-x' },
      { id: 's5e', kind: 'enemy', name: 'Barriguinha do moinho', x: -94.8, z: -27.2, y: 1.55, face: '-x' },
    ] },
    { id: 'tulha1', section: 'tulha', targets: [
      { id: 's6a', kind: 'enemy', name: 'Barriguinha da tulha', x: -97.2, z: -50, y: 0, face: 1 },
      { id: 's6b', kind: 'enemy', name: 'Barriguinha do alto', x: -90.6, z: -56, y: 1.7, face: 1 },
    ] },
    { id: 'tulha2', section: 'tulha', targets: [
      { id: 's6c', kind: 'enemy', name: 'Barriguinha do vão', x: -97.4, z: -62, y: 0, face: 1 },
      { id: 's6d', kind: 'enemy', name: 'Barriguinha da viga', x: -90.8, z: -68, y: 0.85, face: 1 },
      { id: 's6e', kind: 'enemy', name: 'Barriguinha da faixa', x: -96.6, z: -73, y: 0, face: 1 },
    ] },
  ],
};
export const PIT = GRANJA;

export const FINISH_LINE = { x0: -99.2, x1: -88.8, z: -78, depth: 0.7 };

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
  let move = 0, extra = 0;
  for (const p of pathParts()) {
    if (p.approach) continue;
    move += p.len;
    if (p.section) extra += Math.max(0, BOLT_CHAIN - p.len / SPEED);
    if (p.link) extra += Math.max(0, GUN.reload - p.len / SPEED);
  }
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

// Geometria fechada. O pasto (x > -66) não tem parede: o tiro da sacada passa limpo.
export function granjaPieces() {
  const out = [];
  const add = (x0, y0, z0, x1, y1, z1, extra) => out.push({
    b: [Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)],
    ...extra,
  });
  const wall = (x0, z0, x1, z1, h = 3.3, y0 = 0, tone = 'wood') => add(x0, y0, z0, x1, y0 + h, z1, { tone });
  const slab = (x0, z0, x1, z1, y, tone = 'wood', th = 0.28) => add(x0, y - th, z0, x1, y, z1, { floor: true, tone });
  const ramp = (x0, z0, x1, z1, yLo, yHi, axis, dir) => add(x0, yLo, z0, x1, yHi, z1, { ramp: { axis, dir }, tone: 'ramp' });
  // Viga acima da cabeça (2,45 m). O corpo tem 2,0 m e passa por baixo.
  const lintel = (x0, z0, x1, z1) => add(x0, 2.45, z0, x1, 2.9, z1, { tone: 'wood' });

  // Celeiro 28 m × 14 m. Porta oeste e saída norte no fim.
  wall(-100.4, -7.25, -66.2, -6.85, 4.2, 0, 'barn');
  wall(-100.4, -6.85, -100.0, -1.7, 4.2, 0, 'barn');
  wall(-100.4, 1.7, -100.0, 6.85, 4.2, 0, 'barn');
  wall(-66.6, -6.85, -66.2, 6.85, 4.2, 0, 'barn');
  // Abertura norte pro corredor, em x=-71,6 a -68,4.
  wall(-100.4, 6.85, -71.7, 7.25, 3.3, 0, 'barn');
  wall(-68.3, 6.85, -66.2, 7.25, 3.3, 0, 'barn');
  lintel(-71.7, 6.85, -68.3, 7.25);
  wall(-100.15, -4.2, -99.75, -1.9, 3.5, 0, 'wood');
  wall(-100.15, 1.9, -99.75, 4.2, 3.5, 0, 'wood');
  lintel(-99.9, -1.9, -99.5, 1.9);

  // Recarga norte, vão interno 3,2 m em x=-70.
  wall(-71.7, 7.25, -71.3, 20.2, 3.3, 0, 'wood');
  wall(-68.7, 7.25, -68.3, 20.2, 3.3, 0, 'wood');

  // Sacada. Oeste fechado. Leste é parapeito de 1,05 m. Norte é parapeito baixo,
  // com a boca do corredor oeste em altura cheia.
  wall(-73.7, 18.6, -73.3, 42.15, 3.4, 0, 'wood');
  wall(-73.7, 45.85, -73.3, 46.4, 3.3, 0, 'wood');
  wall(-67.35, 20.2, -66.95, 44.6, 1.05, 0, 'fence');
  wall(-73.3, 45.15, -67.2, 45.55, 1.05, 0, 'fence');
  lintel(-73.5, 19.7, -67.6, 20.15);

  // Recarga oeste, saindo da sacada. Vão 3,4 m em z=44. Começa em x=-74 pra não
  // cruzar o tiro que sai da sacada para o norte.
  wall(-94.2, 42.25, -73.6, 42.65, 3.3, 0, 'wood');
  wall(-94.2, 45.35, -73.6, 45.75, 3.3, 0, 'wood');
  lintel(-74.2, 42.65, -73.7, 45.35);

  // Curral: vão interno 1,85 m (faces em z=43,075 e 44,925). Para antes da curva.
  wall(-120.2, 42.65, -92.4, 43.075, 3.2, 0, 'wood');
  wall(-120.2, 44.925, -92.4, 45.35, 3.2, 0, 'wood');
  lintel(-92.8, 43.075, -92.3, 44.925);

  // Curva sul e rampa de subida. Miolo x=-123,7 a -120,3.
  wall(-124.15, 24, -123.75, 45.8, 5.5, 0, 'wood');
  wall(-120.25, 24.2, -119.85, 42.2, 5.5, 0, 'wood');
  wall(-120.25, 45.4, -119.85, 46.2, 3.3, 0, 'wood');
  ramp(-123.7, 24, -120.3, 44, 0, RAMP_RISE, 'z', -1);
  lintel(-123.7, 43.5, -120.3, 43.95);

  // Varal: laje 8,4 m × 28 m, guarda-corpo nas bordas.
  slab(-126.3, -4.2, -117.7, 24.2, RAMP_RISE, 'wood', 0.3);
  wall(-126.55, -4.2, -126.15, 24.2, 1.15, RAMP_RISE, 'fence');
  wall(-117.85, -4.2, -117.45, 24.2, 1.15, RAMP_RISE, 'fence');
  wall(-126.3, 23.8, -123.95, 24.25, 1.15, RAMP_RISE, 'fence');
  wall(-120.05, 23.8, -117.7, 24.25, 1.15, RAMP_RISE, 'fence');
  wall(-126.3, -4.55, -123.95, -4.15, 1.15, RAMP_RISE, 'fence');
  wall(-120.05, -4.55, -117.7, -4.15, 1.15, RAMP_RISE, 'fence');

  // Rampa de descida. A parede leste abre em z=-24 pra entrar no silo.
  wall(-124.15, -24.2, -123.75, -4, 5.4, 0, 'wood');
  wall(-120.25, -22.2, -119.85, -4.2, 5.4, 0, 'wood');
  wall(-120.25, -26.2, -119.85, -24.6, 3.3, 0, 'wood');
  ramp(-123.7, -24, -120.3, -4, 0, RAMP_RISE, 'z', 1);

  // Silo: pátio 28 m × 10,4 m. Porta oeste e porta sul no fim.
  wall(-119.5, -29.35, -95.9, -28.95, 3.3, 0, 'wood');
  wall(-92.1, -29.35, -92.6, -28.95, 3.3, 0, 'wood');
  lintel(-95.9, -29.35, -92.1, -28.95);
  wall(-119.5, -19.05, -92.6, -18.65, 3.3, 0, 'wood');
  wall(-119.9, -28.95, -119.5, -25.7, 3.3, 0, 'wood');
  wall(-119.9, -22.3, -119.5, -19.05, 3.3, 0, 'wood');
  wall(-92.95, -28.95, -92.55, -25.8, 3.3, 0, 'wood');
  wall(-92.95, -22.2, -92.55, -19.05, 3.3, 0, 'wood');
  lintel(-122.15, -25.7, -121.7, -22.3);
  add(-111.2, 0, -18.55, -107.4, 7.4, -16.2, { tone: 'silo' });

  // Recarga sul, vão 3,2 m em x=-94.
  wall(-95.7, -44.2, -95.3, -28.7, 3.3, 0, 'wood');
  wall(-92.7, -44.2, -92.3, -28.7, 3.3, 0, 'wood');
  lintel(-95.3, -26.2, -92.7, -25.75);

  // Tulha 28 m × 11 m. Portal sul e a faixa logo depois.
  wall(-99.7, -80.4, -88.3, -80.0, 3.6, 0, 'barn');
  wall(-99.7, -72.4, -88.3, -72.0, 1.15, 2.45, 'wood');
  wall(-99.95, -80.0, -99.55, -43.6, 3.6, 0, 'barn');
  wall(-88.45, -80.0, -88.05, -43.6, 3.6, 0, 'barn');
  wall(-99.55, -44.05, -95.8, -43.65, 3.6, 0, 'barn');
  wall(-92.2, -44.05, -88.45, -43.65, 3.6, 0, 'barn');
  lintel(-95.8, -44.05, -92.2, -43.65);
  wall(-96.3, -80.35, -95.9, -72.2, 3.4, 0, 'wood');
  wall(-92.1, -80.35, -91.7, -72.2, 3.4, 0, 'wood');
  return out;
}
