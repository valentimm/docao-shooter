// ============================================================
//  Fantasma do ranking do Pistoleiro (Pocilga e Granja).
//  Amostras ~20 Hz, quantizadas, em delta, e comprimidas se couber.
//  Sem DOM, sem Three.js. O servidor e o cliente usam o mesmo codec.
// ============================================================
import { SPEED } from './rules.js';
import { PIT as POCILGA } from './pocilga.js';
import { GRANJA } from './granja.js';

export const GHOST_TOP = 10;
export const GHOST_DT = 0.05;
export const GHOST_HZ = 20;
export const GHOST_MAX_BYTES = 12288;
export const GHOST_TIME_SLACK = 0.35;
export const GHOST_OPACITY = 0.28;
export const GHOST_TINT = '#b7c6d6';
export const GHOST_FADE = 0.8;

const PAD = 12;
const RATE_MIN = 8;
const RATE_MAX = 40;
const GAP_MAX = 1;
const SLACK_M = 0.25;

const PATHS = { pocilga: POCILGA.path, granja: GRANJA.path };
const SPRINT = { pocilga: POCILGA.sprint || 1, granja: GRANJA.sprint || 1 };

function boundsOf(path) {
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity, minY = 0, maxY = 0;
  for (const p of path) {
    minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
    minZ = Math.min(minZ, p.z); maxZ = Math.max(maxZ, p.z);
    minY = Math.min(minY, p.y || 0); maxY = Math.max(maxY, p.y || 0);
  }
  return {
    minX: minX - PAD, maxX: maxX + PAD,
    minZ: minZ - PAD, maxZ: maxZ + PAD,
    minY: minY - 4, maxY: maxY + 8,
  };
}

export const MAP_BOUNDS = {
  pocilga: boundsOf(PATHS.pocilga),
  granja: boundsOf(PATHS.granja),
};

export function coursePath(map) {
  return PATHS[map] || null;
}

export function speedCap(map) {
  const sprint = SPRINT[map] || 1;
  return { horiz: SPEED * sprint * 1.25, vert: 18 };
}

function boxOf(map) { return MAP_BOUNDS[map] || null; }

function qCm(m) { return Math.round(m * 100); }
function qAng(r) {
  const a = Math.atan2(Math.sin(r), Math.cos(r));
  return Math.round(a * 100);
}

function zig(n) { return n >= 0 ? n * 2 : -n * 2 - 1; }
function zag(n) { return (n & 1) ? -((n + 1) >> 1) : (n >> 1); }

function writeVar(out, n) {
  let v = zig(n | 0);
  while (v > 127) { out.push((v & 127) | 128); v = Math.floor(v / 128); }
  out.push(v & 127);
}
function readVar(bytes, i) {
  let v = 0, shift = 0, guard = 0;
  while (i < bytes.length && guard < 5) {
    const b = bytes[i++];
    v += (b & 127) * (2 ** shift);
    if ((b & 128) === 0) return [zag(v), i];
    shift += 7;
    guard++;
  }
  return null;
}

function writeI16(out, n) {
  const v = n < 0 ? (n + 65536) & 65535 : n & 65535;
  out.push(v & 255, (v >> 8) & 255);
}
function readI16(bytes, i) {
  const v = bytes[i] | (bytes[i + 1] << 8);
  return [(v & 32768) ? v - 65536 : v, i + 2];
}

function flagsOf(s) {
  const w = Math.max(0, Math.min(63, s.weapon | 0));
  return (s.shot ? 1 : 0) | (s.reload ? 2 : 0) | (w << 2);
}
function readFlags(f) {
  return { shot: (f & 1) ? 1 : 0, reload: (f & 2) ? 1 : 0, weapon: (f >> 2) & 63 };
}

// Pacote cru: tempos, posições em cm e ângulos em centésimos de radiano, em delta.
export function packSamples(samples) {
  if (!Array.isArray(samples) || samples.length < 2) return null;
  const first = samples[0];
  const out = [0x47, 1, 0, 0];
  writeI16(out, samples.length);
  writeI16(out, qCm(first.x));
  writeI16(out, qCm(first.z));
  writeI16(out, qCm(first.y || 0));
  writeI16(out, qAng(first.yaw || 0));
  writeI16(out, qAng(first.pitch || 0));
  out.push(flagsOf(first));
  let px = qCm(first.x), pz = qCm(first.z), py = qCm(first.y || 0);
  let pyaw = qAng(first.yaw || 0), ppitch = qAng(first.pitch || 0);
  let pt = 0;
  for (let i = 1; i < samples.length; i++) {
    const s = samples[i];
    const tMs = Math.round(s.t * 1000);
    const prevMs = Math.round(pt * 1000);
    const x = qCm(s.x), z = qCm(s.z), y = qCm(s.y || 0);
    const yaw = qAng(s.yaw || 0), pitch = qAng(s.pitch || 0);
    out.push(flagsOf(s));
    writeVar(out, tMs - prevMs);
    writeVar(out, x - px);
    writeVar(out, z - pz);
    writeVar(out, y - py);
    writeVar(out, yaw - pyaw);
    writeVar(out, pitch - ppitch);
    px = x; pz = z; py = y; pyaw = yaw; ppitch = pitch; pt = s.t;
  }
  return Uint8Array.from(out);
}

export function unpackSamples(bytes) {
  if (!bytes || bytes.length < 16 || bytes[0] !== 0x47 || bytes[1] !== 1) return null;
  let i = 4;
  let count; [count, i] = readI16(bytes, i);
  if (count < 2 || count > 8000) return null;
  let x, z, y, yaw, pitch;
  [x, i] = readI16(bytes, i);
  [z, i] = readI16(bytes, i);
  [y, i] = readI16(bytes, i);
  [yaw, i] = readI16(bytes, i);
  [pitch, i] = readI16(bytes, i);
  if (i >= bytes.length) return null;
  const f0 = readFlags(bytes[i++]);
  const out = [{
    t: 0, x: x / 100, y: y / 100, z: z / 100,
    yaw: yaw / 100, pitch: pitch / 100, ...f0,
  }];
  let px = x, pz = z, py = y, pyaw = yaw, ppitch = pitch, tMs = 0;
  for (let n = 1; n < count; n++) {
    if (i >= bytes.length) return null;
    const f = readFlags(bytes[i++]);
    const dt = readVar(bytes, i); if (!dt) return null; i = dt[1];
    const dx = readVar(bytes, i); if (!dx) return null; i = dx[1];
    const dz = readVar(bytes, i); if (!dz) return null; i = dz[1];
    const dy = readVar(bytes, i); if (!dy) return null; i = dy[1];
    const dyaw = readVar(bytes, i); if (!dyaw) return null; i = dyaw[1];
    const dpitch = readVar(bytes, i); if (!dpitch) return null; i = dpitch[1];
    tMs += dt[0]; px += dx[0]; pz += dz[0]; py += dy[0]; pyaw += dyaw[0]; ppitch += dpitch[0];
    out.push({
      t: tMs / 1000, x: px / 100, y: py / 100, z: pz / 100,
      yaw: pyaw / 100, pitch: ppitch / 100, ...f,
    });
  }
  return out;
}

async function deflateRaw(bytes) {
  if (typeof CompressionStream !== 'function') return null;
  const cs = new CompressionStream('deflate-raw');
  const stream = new Blob([bytes]).stream().pipeThrough(cs);
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
async function inflateRaw(bytes) {
  if (typeof DecompressionStream !== 'function') return null;
  const ds = new DecompressionStream('deflate-raw');
  const stream = new Blob([bytes]).stream().pipeThrough(ds);
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

// Devolve o pacote final. byte 2 = 1 quando o miolo está em deflate-raw.
export async function encodeGhost(samples) {
  const raw = packSamples(samples);
  if (!raw) return null;
  const packed = raw.slice(4);
  let body = packed;
  let mode = 0;
  try {
    const z = await deflateRaw(packed);
    if (z && z.length + 16 < packed.length) { body = z; mode = 1; }
  } catch (e) { /* segue cru */ }
  const out = new Uint8Array(4 + body.length);
  out[0] = 0x47; out[1] = 1; out[2] = mode; out[3] = 0;
  out.set(body, 4);
  return out;
}

export async function decodeGhost(bytes) {
  if (!bytes || bytes.length < 16 || bytes[0] !== 0x47 || bytes[1] !== 1) return null;
  const mode = bytes[2];
  let payload = bytes.subarray(4);
  if (mode === 1) {
    try { payload = await inflateRaw(payload); } catch (e) { return null; }
    if (!payload) return null;
  } else if (mode !== 0) return null;
  const wrapped = new Uint8Array(4 + payload.length);
  wrapped[0] = 0x47; wrapped[1] = 1;
  wrapped.set(payload, 4);
  return unpackSamples(wrapped);
}

export function bytesToBase64(bytes) {
  if (!bytes) return '';
  if (typeof Buffer !== 'undefined') return Buffer.from(bytes).toString('base64');
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
export function base64ToBytes(s) {
  if (typeof s !== 'string' || !s.length || s.length > 20000) return null;
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(s)) return null;
  if (typeof Buffer !== 'undefined') return new Uint8Array(Buffer.from(s, 'base64'));
  try {
    const bin = atob(s);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i) & 255;
    return out;
  } catch (e) { return null; }
}

function finite(n) { return typeof n === 'number' && Number.isFinite(n); }

export function validateSamples(samples, { map, seconds } = {}) {
  const box = boxOf(map);
  if (!box) return { ok: false, reason: 'mapa' };
  if (!Array.isArray(samples) || samples.length < 2) return { ok: false, reason: 'amostras' };
  if (samples.length > 8000) return { ok: false, reason: 'amostras' };
  if (!finite(seconds) || seconds < 0) return { ok: false, reason: 'duração' };
  const cap = speedCap(map);
  const first = samples[0];
  if (!first || !finite(first.t) || Math.abs(first.t) > 1e-3) return { ok: false, reason: 'duração' };
  let prev = first;
  if (!inside(prev, box)) return { ok: false, reason: 'mapa' };
  for (let i = 1; i < samples.length; i++) {
    const s = samples[i];
    if (!s || !finite(s.t) || !finite(s.x) || !finite(s.y) || !finite(s.z)) return { ok: false, reason: 'amostras' };
    const dt = s.t - prev.t;
    if (!(dt > 0) || dt > GAP_MAX) return { ok: false, reason: 'amostras' };
    if (!inside(s, box)) return { ok: false, reason: 'mapa' };
    const horiz = Math.hypot(s.x - prev.x, s.z - prev.z);
    const vert = Math.abs((s.y || 0) - (prev.y || 0));
    if (horiz > cap.horiz * dt + SLACK_M) return { ok: false, reason: 'teleporte' };
    if (vert > cap.vert * dt + SLACK_M) return { ok: false, reason: 'teleporte' };
    prev = s;
  }
  const span = prev.t - first.t;
  if (Math.abs(span - seconds) > GHOST_TIME_SLACK) return { ok: false, reason: 'duração' };
  const rate = span > 0 ? (samples.length - 1) / span : 0;
  if (rate < RATE_MIN || rate > RATE_MAX) return { ok: false, reason: 'amostras' };
  return { ok: true, reason: 'ok', seconds: span, samples: samples.length };
}

function inside(s, box) {
  return s.x >= box.minX && s.x <= box.maxX && s.z >= box.minZ && s.z <= box.maxZ && (s.y || 0) >= box.minY && (s.y || 0) <= box.maxY;
}

export async function validateGhost(bytes, opts) {
  if (!bytes || bytes.length > GHOST_MAX_BYTES) return { ok: false, reason: 'tamanho', bytes: bytes ? bytes.length : 0 };
  let samples = null;
  try { samples = await decodeGhost(bytes); } catch (e) { samples = null; }
  if (!samples) return { ok: false, reason: 'gravação', bytes: bytes.length };
  const verdict = validateSamples(samples, opts);
  return { ...verdict, bytes: bytes.length };
}

export function shouldUpload(final, leaderBest) {
  if (!(final >= 0) || !Number.isFinite(final)) return false;
  if (leaderBest == null) return true;
  return final <= leaderBest + 1e-6;
}

// Manda a gravação se o tempo entra no top guardado e supera o melhor da própria conta.
export function shouldUploadTop(final, rows, ownBest, top = GHOST_TOP) {
  if (!(final >= 0) || !Number.isFinite(final)) return false;
  if (ownBest != null && !(final < ownBest - 1e-9)) return false;
  const list = Array.isArray(rows) ? rows.slice(0, top) : [];
  if (list.length < top) return true;
  const worst = list[list.length - 1] && list[list.length - 1].best;
  return !(worst >= 0) || final <= worst + 1e-6;
}

export function projectPath(path, x, z, hint = null) {
  if (!path || path.length < 2) return 0;
  let bestD = Infinity, bestArc = 0, acc = 0;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i];
    const abx = b.x - a.x, abz = b.z - a.z;
    const ab2 = abx * abx + abz * abz || 1;
    const seg = Math.hypot(abx, (b.y || 0) - (a.y || 0), abz);
    const u = Math.max(0, Math.min(1, ((x - a.x) * abx + (z - a.z) * abz) / ab2));
    const dx = x - (a.x + abx * u), dz = z - (a.z + abz * u);
    let d = dx * dx + dz * dz;
    const arc = acc + seg * u;
    if (hint != null && arc < hint - 3) d += 25;
    if (d < bestD) { bestD = d; bestArc = arc; }
    acc += seg;
  }
  return bestArc;
}

export function stampArcs(samples, path) {
  let hint = 0;
  return samples.map((s) => {
    const arc = projectPath(path, s.x, s.z, hint);
    hint = arc;
    return { ...s, arc };
  });
}

export function liveDelta(samples, arc, playerTime) {
  if (!samples || !samples.length || !Number.isFinite(arc) || !Number.isFinite(playerTime)) return null;
  if (arc <= samples[0].arc) return playerTime - samples[0].t;
  const last = samples[samples.length - 1];
  if (arc >= last.arc) return playerTime - last.t;
  let lo = 0, hi = samples.length - 1;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (samples[mid].arc <= arc) lo = mid; else hi = mid;
  }
  const a = samples[lo], b = samples[hi];
  const span = (b.arc - a.arc) || 1;
  const k = (arc - a.arc) / span;
  return playerTime - (a.t + (b.t - a.t) * k);
}

function lerpAng(a, b, k) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * k;
}

export function sampleAt(samples, t) {
  if (!samples || !samples.length || !Number.isFinite(t)) return null;
  const last = samples[samples.length - 1];
  if (t <= samples[0].t) return { ...samples[0], fade: 1, done: false };
  if (t >= last.t) {
    const fade = Math.max(0, 1 - (t - last.t) / GHOST_FADE);
    return { ...last, fade, done: true };
  }
  let lo = 0, hi = samples.length - 1;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (samples[mid].t <= t) lo = mid; else hi = mid;
  }
  const a = samples[lo], b = samples[hi];
  const k = (t - a.t) / ((b.t - a.t) || 1);
  const shot = (a.shot && k < 0.65) || (b.shot && k >= 0.35) ? 1 : 0;
  return {
    t,
    x: a.x + (b.x - a.x) * k,
    y: (a.y || 0) + ((b.y || 0) - (a.y || 0)) * k,
    z: a.z + (b.z - a.z) * k,
    yaw: lerpAng(a.yaw || 0, b.yaw || 0, k),
    pitch: lerpAng(a.pitch || 0, b.pitch || 0, k),
    shot, reload: a.reload || b.reload ? 1 : 0,
    weapon: k < 0.5 ? a.weapon : b.weapon,
    fade: 1, done: false,
  };
}

export function formatDelta(sec) {
  if (!Number.isFinite(sec)) return '—';
  const v = Math.round(sec * 10) / 10;
  const n = Math.abs(v).toFixed(1);
  if (v > 0) return `+${n}`;
  if (v < 0) return `-${n}`;
  return '0.0';
}
export function formatGhostTime(sec) {
  if (!(sec >= 0) || !Number.isFinite(sec)) return '—';
  return sec.toFixed(3);
}

// Corrida sintética ao longo do eixo do mapa, na velocidade pedida.
export function scriptGhost(map, seconds, { weapon = 4, speed = null } = {}) {
  const path = coursePath(map);
  if (!path || !(seconds > 0)) return null;
  const segs = [];
  let acc = 0;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i];
    if (b.scenic) continue;
    const len = Math.hypot(b.x - a.x, (b.y || 0) - (a.y || 0), b.z - a.z);
    segs.push({ a, b, acc, len });
    acc += len;
  }
  if (!(acc > 0)) return null;
  const cap = speedCap(map).horiz * 0.92;
  const pace = Math.min(cap, speed == null ? acc / seconds : speed);
  const dur = seconds;
  const n = Math.max(2, Math.round(dur / GHOST_DT));
  const samples = [];
  for (let i = 0; i <= n; i++) {
    const t = Math.min(dur, i * GHOST_DT);
    const dist = Math.min(acc, pace * t);
    let seg = segs[segs.length - 1];
    for (const s of segs) if (dist <= s.acc + s.len + 1e-6) { seg = s; break; }
    const k = seg.len ? Math.max(0, Math.min(1, (dist - seg.acc) / seg.len)) : 0;
    const x = seg.a.x + (seg.b.x - seg.a.x) * k;
    const y = (seg.a.y || 0) + ((seg.b.y || 0) - (seg.a.y || 0)) * k;
    const z = seg.a.z + (seg.b.z - seg.a.z) * k;
    const yaw = Math.atan2(seg.b.x - seg.a.x, seg.b.z - seg.a.z);
    samples.push({
      t: Math.round(t * 1000) / 1000, x, y, z, yaw, pitch: -0.08,
      shot: i % 37 === 8 ? 1 : 0, reload: i % 90 === 20 ? 1 : 0, weapon,
    });
  }
  samples[samples.length - 1].t = Math.round(dur * 1000) / 1000;
  return samples;
}
