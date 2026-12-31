// ============================================================
//  Modo de Edição do Mapa Skyline (Docão Shooter)
//  Atalho: tecla O (apenas no mapa Skyline)
//  Edita caixas (addBox/addRamp), vidros (addGlass), colisores ocultos (addHide)
//  e peças dos GLBs (skyline-arch.glb / skyline-floor.glb), com suporte a
//  objetos compostos (ex.: hidromassagem inteira) e peça única (tecla C),
//  colisão sincronizada e persistência por peça em localStorage.
// ============================================================
import * as THREE from 'three';

const STORAGE_KEY = 'docao.skyline.edits.v1';
// Mapas com editor (lista central; os arquivos de cada mapa não precisam mudar).
// 'skyline' e 'nuketown' mantêm o comportamento antigo; os demais usam o comportamento da Vila Atômica.
export const EDITOR_MAP_IDS = ['skyline', 'nuketown', 'skyline-heliponto', 'shoot-house', 'shipment', 'crossroads-strike', 'babylon', 'raid', 'mansao2'];
const EDITOR_MAP_SET = new Set(EDITOR_MAP_IDS);
const MIN_SIZE = 0.05;
const MAX_UNDO = 200;

const MODES = [
  { id: 'move', key: '1', label: 'Mover' },
  { id: 'scale-both', key: '2', label: 'Tamanho (centro)' },
  { id: 'scale-pos', key: '3', label: 'Esticar (+ lado)' },
  { id: 'scale-neg', key: '4', label: 'Esticar (- lado)' },
];

const STEPS = [0.02, 0.10, 0.50];

const POOL_COLORS = new Set(['#5998b8', '#3a86a8']);
const SLAB_COLORS = new Set([
  '#cfc7ba', '#73706b', '#ddd7cd', '#cfc8bc', '#e3dacb',
  '#f3eee6', '#eee9e0', '#f5f1ea', '#f4f1ea', '#f6f2eb',
  '#f5f0e8', '#f2ede4',
]);

function round3(n) {
  return Math.round(n * 1000) / 1000;
}

function validBox(b) {
  return Array.isArray(b) && b.length === 6 && b.every((v) => typeof v === 'number' && Number.isFinite(v))
    && b[3] > b[0] + 0.005 && b[4] > b[1] + 0.005 && b[5] > b[2] + 0.005;
}

// Peças GLB podem ser planas (decalque, lâmina): basta não estar invertida em nenhum eixo.
function validGlbBox(b) {
  return Array.isArray(b) && b.length === 6 && b.every((v) => typeof v === 'number' && Number.isFinite(v))
    && b[3] >= b[0] - 1e-6 && b[4] >= b[1] - 1e-6 && b[5] >= b[2] - 1e-6
    && (b[3] - b[0]) + (b[4] - b[1]) + (b[5] - b[2]) > 0.005;
}

function boxesEqual(a, b) {
  if (!a || !b) return false;
  for (let i = 0; i < 6; i++) if (Math.abs(a[i] - b[i]) > 1e-4) return false;
  return true;
}

function unionBoxes(list) {
  if (!list || !list.length) return null;
  const u = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  for (const b of list) {
    if (!b) continue;
    if (b[0] < u[0]) u[0] = b[0];
    if (b[1] < u[1]) u[1] = b[1];
    if (b[2] < u[2]) u[2] = b[2];
    if (b[3] > u[3]) u[3] = b[3];
    if (b[4] > u[4]) u[4] = b[4];
    if (b[5] > u[5]) u[5] = b[5];
  }
  return Number.isFinite(u[0]) ? u.map(round3) : null;
}

function faceTouches(a, b, eps = 0.015, minOverlap = 0.008) {
  const ox = Math.min(a[3], b[3]) - Math.max(a[0], b[0]);
  const oy = Math.min(a[4], b[4]) - Math.max(a[1], b[1]);
  const oz = Math.min(a[5], b[5]) - Math.max(a[2], b[2]);
  if (ox < -eps || oy < -eps || oz < -eps) return false;
  const pos = (ox >= minOverlap ? 1 : 0) + (oy >= minOverlap ? 1 : 0) + (oz >= minOverlap ? 1 : 0);
  return pos >= 2;
}

function boxContained(inner, outer, margin = 0.05) {
  return inner[0] >= outer[0] - margin && inner[3] <= outer[3] + margin
    && inner[1] >= outer[1] - margin && inner[4] <= outer[4] + margin
    && inner[2] >= outer[2] - margin && inner[5] <= outer[5] + margin;
}

function isStructuralBox(b, o) {
  const [x0, y0, z0, x1, y1, z1] = b;
  const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
  const area = dx * dz;
  const col = (o && o.c ? String(o.c) : '').toLowerCase();
  if (POOL_COLORS.has(col)) return true;
  if (dy <= 0.50 && (area >= 14 || Math.max(dx, dz) >= 9.0)) return true;
  if (dy <= 0.42 && Math.abs(y1) < 0.05 && y0 < -0.20 && SLAB_COLORS.has(col)) return true;
  if (dy <= 0.45 && Math.abs(y1 - 3.6) < 0.06 && y0 > 3.1 && SLAB_COLORS.has(col)) return true;
  if (dy >= 2.2) return true;
  if (Math.max(dx, dz) >= 7.5 && !(o && o.glass)) return true;
  if (y0 >= 6.0) return true;
  return false;
}

function crossesFloorPlane(a, b) {
  if ((a[4] <= 0.02 && b[1] >= 0.0) || (b[4] <= 0.02 && a[1] >= 0.0)) return true;
  if ((a[4] <= 3.62 && b[1] >= 3.60) || (b[4] <= 3.62 && a[1] >= 3.60)) return true;
  return false;
}

function boxFootprintMatch(hb, u) {
  const ox = Math.min(hb[3], u[3]) - Math.max(hb[0], u[0]);
  const oy = Math.min(hb[4], u[4]) - Math.max(hb[1], u[1]);
  const oz = Math.min(hb[5], u[5]) - Math.max(hb[2], u[2]);
  if (ox <= 0.05 || oy <= 0.05 || oz <= 0.05) return false;
  const areaH = (hb[3] - hb[0]) * (hb[5] - hb[2]);
  const areaU = (u[3] - u[0]) * (u[5] - u[2]);
  if (areaH <= 1e-4 || areaU <= 1e-4) return false;
  return (ox * oz) / Math.min(areaH, areaU) >= 0.65;
}

function isStructuralGlb(id, b) {
  const [x0, y0, z0, x1, y1, z1] = b;
  const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
  const isFloor = id.startsWith('skyline-floor');
  const maxXZ = Math.max(dx, dz);
  const area = dx * dz;
  if (dx < 0.005 || dy < 0.005 || dz < 0.005) return true;
  if (maxXZ > 10.5 || area > 45 || dy > 5.2) return true;
  if (isFloor) {
    if (dy <= 0.14) return true;
    if (dy >= 2.4 && Math.min(dx, dz) <= 0.6) return true;
    if (maxXZ > 7.5) return true;
  } else {
    if (maxXZ > 10.0 && dy > 2.0) return true;
  }
  return false;
}

// Interseção raio-AABB (retorna distância t e face atingida)
function rotY(lx, lz, ry) {
  const c = Math.cos(ry), sn = Math.sin(ry);
  return [c * lx + sn * lz, -sn * lx + c * lz];
}

function invRotY(wx, wz, ry) {
  const c = Math.cos(ry), sn = Math.sin(ry);
  return [c * wx - sn * wz, sn * wx + c * wz];
}

function boxRy(o) {
  return o && o.ry ? o.ry : 0;
}

function obbCorners(b, ry) {
  const cx = (b[0] + b[3]) * 0.5, cz = (b[2] + b[5]) * 0.5;
  const hx = (b[3] - b[0]) * 0.5, hz = (b[5] - b[2]) * 0.5;
  const out = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const [wx, wz] = rotY(sx * hx, sz * hz, ry || 0);
    out.push([cx + wx, cz + wz]);
  }
  return out;
}

function projOverlap(cornersA, cornersB, ax, az) {
  let amin = Infinity, amax = -Infinity, bmin = Infinity, bmax = -Infinity;
  for (const [x, z] of cornersA) {
    const p = x * ax + z * az;
    if (p < amin) amin = p; if (p > amax) amax = p;
  }
  for (const [x, z] of cornersB) {
    const p = x * ax + z * az;
    if (p < bmin) bmin = p; if (p > bmax) bmax = p;
  }
  return Math.min(amax, bmax) - Math.max(amin, bmin);
}

function orientedTouch(a, ryA, b, ryB, eps = 0.04, minOverlap = 0.008) {
  if (!ryA && !ryB) return faceTouches(a, b, eps, minOverlap);
  const oy = Math.min(a[4], b[4]) - Math.max(a[1], b[1]);
  if (oy < -eps) return false;
  const ca = obbCorners(a, ryA), cb = obbCorners(b, ryB);
  const axes = [];
  for (const ry of [ryA || 0, ryB || 0]) {
    const c = Math.cos(ry), sn = Math.sin(ry);
    axes.push([c, -sn], [sn, c]);
  }
  let xzPos = 0;
  for (const [ax, az] of axes) {
    const ov = projOverlap(ca, cb, ax, az);
    if (ov < -eps) return false;
    if (ov >= minOverlap) xzPos++;
  }
  const pos = (oy >= minOverlap ? 1 : 0) + (xzPos >= 1 ? 1 : 0) + (xzPos >= 2 ? 1 : 0);
  return pos >= 2;
}

function rayOrientedBox(ro, rd, b, ry) {
  if (!ry) return rayAABB(ro, rd, b);
  const cx = (b[0] + b[3]) * 0.5, cz = (b[2] + b[5]) * 0.5;
  const [lox, loz] = invRotY(ro.x - cx, ro.z - cz, ry);
  const [ldx, ldz] = invRotY(rd.x, rd.z, ry);
  return rayAABB({ x: lox + cx, y: ro.y, z: loz + cz }, { x: ldx, y: rd.y, z: ldz }, b);
}

function rayAABB(ro, rd, b) {
  let tmin = -Infinity, tmax = Infinity;
  let hitFace = '+x';
  for (let axis = 0; axis < 3; axis++) {
    const o = axis === 0 ? ro.x : axis === 1 ? ro.y : ro.z;
    const d = axis === 0 ? rd.x : axis === 1 ? rd.y : rd.z;
    const mn = b[axis], mx = b[axis + 3];
    if (Math.abs(d) < 1e-8) {
      if (o < mn || o > mx) return null;
    } else {
      let t1 = (mn - o) / d;
      let t2 = (mx - o) / d;
      let f1 = axis === 0 ? '-x' : axis === 1 ? '-y' : '-z';
      let f2 = axis === 0 ? '+x' : axis === 1 ? '+y' : '+z';
      if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; const ft = f1; f1 = f2; f2 = ft; }
      if (t1 > tmin) { tmin = t1; hitFace = f1; }
      if (t2 < tmax) tmax = t2;
      if (tmin > tmax) return null;
    }
  }
  if (tmax < 0.05) return null;
  const t = tmin >= 0.05 ? tmin : tmax;
  return { t, face: hitFace };
}

function computeInstancedWorldBox(im, mat) {
  if (!im.geometry.boundingBox) im.geometry.computeBoundingBox();
  const bb = im.geometry.boundingBox.clone().applyMatrix4(mat);
  return [round3(bb.min.x), round3(bb.min.y), round3(bb.min.z), round3(bb.max.x), round3(bb.max.y), round3(bb.max.z)];
}

function computeGlbDeltaMatrix(origBox, newBox) {
  const ox = Math.max(1e-4, origBox[3] - origBox[0]);
  const oy = Math.max(1e-4, origBox[4] - origBox[1]);
  const oz = Math.max(1e-4, origBox[5] - origBox[2]);
  const nx = Math.max(Math.min(MIN_SIZE, ox), newBox[3] - newBox[0]);
  const ny = Math.max(Math.min(MIN_SIZE, oy), newBox[4] - newBox[1]);
  const nz = Math.max(Math.min(MIN_SIZE, oz), newBox[5] - newBox[2]);
  const sx = nx / ox, sy = ny / oy, sz = nz / oz;
  const ocx = (origBox[0] + origBox[3]) * 0.5;
  const ocy = (origBox[1] + origBox[4]) * 0.5;
  const ocz = (origBox[2] + origBox[5]) * 0.5;
  const ncx = (newBox[0] + newBox[3]) * 0.5;
  const ncy = (newBox[1] + newBox[4]) * 0.5;
  const ncz = (newBox[2] + newBox[5]) * 0.5;
  const m = new THREE.Matrix4();
  m.makeScale(sx, sy, sz);
  m.setPosition(ncx - ocx * sx, ncy - ocy * sy, ncz - ocz * sz);
  return m;
}

export function createSkylineEditor(ctx) {
  let active = false;
  let editMode = 'scale-pos';
  let groupMode = true;
  let step = 0.10;
  let showHidden = false;
  let resetArmed = false;
  let resetTimer = null;
  let addPickerOpen = false;
  let addFilter = '';

  let origBoxes = null;
  let glbOriginals = new Map();
  let groupCache = null;

  let edits = loadStorage(null);
  const undoStack = [];

  let selected = null;
  let ui = null;
  let overlay = null;
  let hiddenGroup = null;
  let lastNotice = '';
  let noticeTimer = null;

  const raycaster = new THREE.Raycaster();
  const _mat = new THREE.Matrix4();
  const _vec2 = new THREE.Vector2();

  function loadStorage(map) {
    try {
      const raw = localStorage.getItem(storageKeyFor(map));
      if (!raw) return { v: 1, boxes: {}, glbs: {}, deleted: {}, rys: {}, added: [], deletedGlbs: {}, glbRys: {} };
      const parsed = JSON.parse(raw);
      return {
        v: 1,
        boxes: parsed && typeof parsed.boxes === 'object' && parsed.boxes ? parsed.boxes : {},
        glbs: parsed && typeof parsed.glbs === 'object' && parsed.glbs ? parsed.glbs : {},
        deleted: parsed && typeof parsed.deleted === 'object' && parsed.deleted ? parsed.deleted : {},
        rys: parsed && typeof parsed.rys === 'object' && parsed.rys ? parsed.rys : {},
        added: parsed && Array.isArray(parsed.added) ? parsed.added : [],
        deletedGlbs: parsed && typeof parsed.deletedGlbs === 'object' && parsed.deletedGlbs ? parsed.deletedGlbs : {},
        glbRys: parsed && typeof parsed.glbRys === 'object' && parsed.glbRys ? parsed.glbRys : {},
      };
    } catch {
      return { v: 1, boxes: {}, glbs: {}, deleted: {}, rys: {}, added: [], deletedGlbs: {}, glbRys: {} };
    }
  }

  function saveStorage(explicit = false) {
    try {
      const key = storageKeyFor(ctx.getCurrentMap());
      const boxCount = Object.keys(edits.boxes).length;
      const glbCount = Object.keys(edits.glbs).length;
      const delCount = Object.keys(edits.deleted || {}).length;
      const ryCount = Object.keys(edits.rys || {}).length;
      const addedCount = Array.isArray(edits.added) ? edits.added.length : 0;
      const delGlbCount = Object.keys(edits.deletedGlbs || {}).length;
      const glbRyCount = Object.keys(edits.glbRys || {}).length;
      if (boxCount === 0 && glbCount === 0 && delCount === 0 && ryCount === 0 && addedCount === 0 && delGlbCount === 0 && glbRyCount === 0) {
        localStorage.removeItem(key);
      } else {
        localStorage.setItem(key, JSON.stringify(edits));
      }
      if (explicit) setNotice('Ajustes salvos no navegador');
      return true;
    } catch {
      setNotice('Erro ao salvar no navegador');
      return false;
    }
  }

  function setNotice(msg) {
    lastNotice = msg;
    if (noticeTimer) clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { lastNotice = ''; renderUi(); }, 2400);
    renderUi();
  }

  function isSkyline() {
    const m = ctx.getCurrentMap();
    return !!(m && m.id === 'skyline');
  }

  // Comportamento da Vila Atômica (grupos por toque orientado, props, catálogo do próprio mapa).
  function nukeStyle(map) {
    return !!(map && map.id !== 'skyline' && EDITOR_MAP_SET.has(map.id));
  }

  function editorMapLabel(map) {
    if (!map) return 'SKYLINE';
    if (map.id === 'nuketown') return 'DE VOLTA PRO CHIQUEIRO';
    if (map.id === 'skyline') return 'SKYLINE';
    return String(map.name || map.id).toUpperCase();
  }

  function editorOnMessage(map) {
    if (map && map.id === 'nuketown') return 'Modo edição do De Volta pro Chiqueiro ligado (O para sair)';
    if (!map || map.id === 'skyline') return 'Modo edição do Skyline ligado (O para sair)';
    return 'Modo edição de ' + (map.name || map.id) + ' ligado (O para sair)';
  }

  function exploreOn() {
    if (typeof ctx.getMode === 'function') return ctx.getMode() === 'explore';
    try { return !!(window.__docao && window.__docao.mode === 'explore'); } catch { return false; }
  }

  function isEditableMap(map) {
    return !!(map && EDITOR_MAP_SET.has(map.id) && Array.isArray(map.boxes));
  }

  function editorAllowed() {
    const m = ctx.getCurrentMap();
    if (!m || !isEditableMap(m)) return false;
    if (m.id === 'skyline') return true;
    // Vila Atômica e mapas novos: só no modo Explorar (mapa vazio), igual à Vila Atômica.
    return exploreOn();
  }

  function storageKeyFor(map) {
    if (map && map.id === 'nuketown') return 'docao.nuketown.edits.v1';
    if (map && map.id && map.id !== 'skyline' && EDITOR_MAP_SET.has(map.id)) return 'docao.' + map.id + '.edits.v1';
    return STORAGE_KEY;
  }

  function ensureBasePropOwners(map) {
    if (!map || !nukeStyle(map) || !Array.isArray(map.props) || !map.__editorOrigProps || !map.__editorOrigBoxes) return;
    if (map.__editorPropOwner && map.__editorPropOwner.length >= map.__editorBasePropCount) return;
    const baseBoxCount = Number.isInteger(map.__editorBaseBoxCount) ? map.__editorBaseBoxCount : map.__editorOrigBoxes.length;
    const basePropCount = Number.isInteger(map.__editorBasePropCount) ? map.__editorBasePropCount : map.__editorOrigProps.length;
    const origProps = map.__editorOrigProps;
    const obList = map.__editorOrigBoxes;
    const owners = [];
    for (let pi = 0; pi < basePropCount; pi++) {
      const pt = propPoint(origProps[pi]);
      if (!pt) { owners.push(-1); continue; }
      let best = -1, bestVol = Infinity;
      for (let i = 0; i < baseBoxCount; i++) {
        const b = obList[i];
        if (!b) continue;
        const vol = Math.max(0.001, (b[3] - b[0]) * (b[4] - b[1]) * (b[5] - b[2]));
        if (vol >= bestVol) continue;
        if (pointInOrientedBox(pt[0], pt[2], pt[1], b, origRyOf(map, i), 0.45)) {
          best = i; bestVol = vol;
        }
      }
      owners.push(best);
    }
    map.__editorPropOwner = owners;
  }

  function ensureOrigBoxes(map) {
    if (!map || !isEditableMap(map)) return;
    if (!Number.isInteger(map.__editorBaseBoxCount)) {
      map.__editorBaseBoxCount = map.boxes.length;
    }
    if (!Number.isInteger(map.__editorBasePropCount)) {
      map.__editorBasePropCount = Array.isArray(map.props) ? map.props.length : 0;
    }
    if (!map.__editorOrigBoxes || map.__editorOrigBoxes.length !== map.boxes.length) {
      map.__editorOrigBoxes = map.boxes.map((o) => [...o.b]);
    }
    if (!map.__editorOrigRy || map.__editorOrigRy.length !== map.boxes.length) {
      map.__editorOrigRy = map.boxes.map((o) => (o && o.ry ? o.ry : 0));
    }
    if (origBoxes !== map.__editorOrigBoxes) groupCache = null;
    origBoxes = map.__editorOrigBoxes;
    if (nukeStyle(map) && Array.isArray(map.props) && !map.__editorOrigProps) {
      map.__editorOrigProps = map.props.map((pr) => JSON.parse(JSON.stringify(pr)));
    }
    if (nukeStyle(map)) ensureBasePropOwners(map);
  }

  function cloneBoxDef(o) {
    const out = {};
    for (const [k, v] of Object.entries(o)) {
      if (k === 'editorDeleted') continue;
      if (k === 'b' && Array.isArray(v)) out.b = v.map(round3);
      else if (v && typeof v === 'object') out[k] = JSON.parse(JSON.stringify(v));
      else out[k] = v;
    }
    return out;
  }

  function appendAddedEntryToMap(map, entry) {
    if (!map || !isEditableMap(map) || !entry || !Array.isArray(entry.boxes)) return null;
    const entryGlbs = Array.isArray(entry.glbs) ? entry.glbs : [];
    if (!entry.boxes.length && !((map.id === 'skyline' || genericGlbOn(map)) && entryGlbs.length)) return null;
    const startBoxIdx = map.boxes.length;
    const boxIds = [];
    for (const rawBox of entry.boxes) {
      if (!rawBox || !validBox(rawBox.b)) continue;
      const cloned = cloneBoxDef(rawBox);
      const idx = map.boxes.length;
      map.boxes.push(cloned);
      map.__editorOrigBoxes.push([...cloned.b]);
      map.__editorOrigRy.push(boxRy(cloned));
      boxIds.push(idx);
    }
    if (!boxIds.length && !((map.id === 'skyline' || genericGlbOn(map)) && entryGlbs.length)) return null;
    let propCount = 0;
    if (Array.isArray(map.props) && Array.isArray(entry.props)) {
      for (const pe of entry.props) {
        if (!pe || !pe.prop) continue;
        const pClone = JSON.parse(JSON.stringify(pe.prop));
        delete pClone.editorGone;
        map.props.push(pClone);
        if (map.__editorOrigProps) map.__editorOrigProps.push(JSON.parse(JSON.stringify(pClone)));
        const localOwner = Number.isInteger(pe.ownerLocal) && pe.ownerLocal >= 0 && pe.ownerLocal < boxIds.length
          ? boxIds[pe.ownerLocal]
          : boxIds[0];
        if (map.__editorPropOwner) map.__editorPropOwner.push(localOwner);
        propCount++;
      }
    }
    if (!Array.isArray(map.__editorAddedGroups)) map.__editorAddedGroups = [];
    const grp = {
      id: 'grp:add:' + entry.id,
      addId: entry.id,
      name: entry.name || 'Objeto adicionado',
      boxIds,
      propCount,
      glbIds: (map.id === 'skyline' || genericGlbOn(map)) ? entryGlbs.map((_, k) => 'add:' + entry.id + ':' + k) : [],
    };
    map.__editorAddedGroups.push(grp);
    return grp;
  }

  function applyAddedObjects(map) {
    if (!map || !isEditableMap(map)) return;
    ensureOrigBoxes(map);
    const baseBoxCount = map.__editorBaseBoxCount;
    const basePropCount = map.__editorBasePropCount;
    if (map.boxes.length > baseBoxCount) map.boxes.length = baseBoxCount;
    if (map.__editorOrigBoxes.length > baseBoxCount) map.__editorOrigBoxes.length = baseBoxCount;
    if (map.__editorOrigRy.length > baseBoxCount) map.__editorOrigRy.length = baseBoxCount;
    if (Array.isArray(map.props) && map.props.length > basePropCount) map.props.length = basePropCount;
    if (map.__editorOrigProps && map.__editorOrigProps.length > basePropCount) map.__editorOrigProps.length = basePropCount;
    if (map.__editorPropOwner && map.__editorPropOwner.length > basePropCount) map.__editorPropOwner.length = basePropCount;
    map.__editorAddedGroups = [];
    const list = edits && Array.isArray(edits.added) ? edits.added : [];
    for (const entry of list) {
      appendAddedEntryToMap(map, entry);
    }
    origBoxes = map.__editorOrigBoxes;
    groupCache = null;
  }


  const NUKE_FENCE_COLORS = new Set(['#dfe6ea', '#edf1f3', '#f4f7f9', '#967752', '#7d6243', '#a88862', '#d6d0c4', '#e2dcd0']);

  function sameFenceAngle(a, b) {
    let d = Math.abs((a || 0) - (b || 0)) % Math.PI;
    if (d > Math.PI / 2) d = Math.PI - d;
    return d <= 0.1;
  }

  // Cerca e muro do contorno: um trecho reto inteiro vira um objeto, mesmo sendo longo.
  // O limite de 18 m descartava esses trechos, e cada estaca ficava solta.
  function addNuketownFenceGroups(map, groups, byBox, addedBoxSet) {
    const ids = [];
    for (let i = 0; i < map.boxes.length; i++) {
      if (addedBoxSet && addedBoxSet.has(i)) continue;
      const o = map.boxes[i];
      if (!o || o.hide || o.ramp || !origBoxes[i]) continue;
      const col = o.c ? String(o.c).toLowerCase() : '';
      if (NUKE_FENCE_COLORS.has(col)) ids.push(i);
    }
    const parent = ids.map((_, i) => i);
    const find = (i) => (parent[i] === i ? i : (parent[i] = find(parent[i])));
    const uni = (a, b) => { a = find(a); b = find(b); if (a !== b) parent[b] = a; };
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        const a = ids[i], b = ids[j];
        if (!sameFenceAngle(origRyOf(map, a), origRyOf(map, b))) continue;
        if (orientedTouch(origBoxes[a], origRyOf(map, a), origBoxes[b], origRyOf(map, b), 0.12)) uni(i, j);
      }
    }
    const comps = new Map();
    for (let k = 0; k < ids.length; k++) {
      const r = find(k);
      if (!comps.has(r)) comps.set(r, []);
      comps.get(r).push(ids[k]);
    }
    const runs = [...comps.values()].filter((c) => c.length >= 2);
    const claimed = new Set();
    for (const run of runs) for (const id of run) claimed.add(id);

    for (let g = groups.length - 1; g >= 0; g--) {
      const group = groups[g];
      const kept = group.boxIds.filter((id) => !claimed.has(id));
      if (kept.length === group.boxIds.length) continue;
      for (const id of group.boxIds) if (claimed.has(id)) byBox.delete(id);
      if (kept.length < 2 && !(group.glbIds && group.glbIds.length)) {
        groups.splice(g, 1);
        for (const id of kept) byBox.delete(id);
        continue;
      }
      group.boxIds = kept;
      group.members = [
        ...kept.map((id) => ({ kind: 'box', id })),
        ...(group.glbIds || []).map((id) => ({ kind: 'glb', id })),
      ];
      for (const id of kept) byBox.set(id, group);
    }

    for (const run of runs) {
      const boxIds = [...run].sort((a, b) => a - b);
      const group = {
        id: 'grp:fence:' + boxIds[0],
        name: 'Cerca ou muro',
        boxIds,
        glbIds: [],
        members: boxIds.map((id) => ({ kind: 'box', id })),
        hasCollision: true,
      };
      groups.push(group);
      for (const id of boxIds) byBox.set(id, group);
    }
  }

  function buildCompositeGroups(map) {
    if (!map || !isEditableMap(map)) return { groups: [], byBox: new Map(), byGlb: new Map() };
    ensureOrigBoxes(map);
    if (groupCache && groupCache.boxCount === origBoxes.length && groupCache.glbCount === glbOriginals.size) {
      return groupCache;
    }

    const addedBoxSet = new Set();
    if (isEditableMap(map) && Array.isArray(map.__editorAddedGroups)) {
      for (const ag of map.__editorAddedGroups) {
        for (const id of ag.boxIds) addedBoxSet.add(id);
      }
    }

    const candidates = [];
    for (let i = 0; i < map.boxes.length; i++) {
      if (addedBoxSet.has(i)) continue;
      const o = map.boxes[i];
      const b = origBoxes[i];
      if (!o || !b || o.hide || o.ramp) continue;
      if (nukeStyle(map)) {
        const dx = b[3] - b[0], dy = b[4] - b[1], dz = b[5] - b[2];
        const ground = dy <= 0.55 && dx * dz >= 40;
        if (!ground) candidates.push(i);
      } else if (!isStructuralBox(b, o)) candidates.push(i);
    }

    const visited = new Set();
    const rawGroups = [];
    for (const idx of candidates) {
      if (visited.has(idx)) continue;
      const q = [idx];
      visited.add(idx);
      const comp = [];
      while (q.length) {
        const cur = q.shift();
        comp.push(cur);
        const bc = origBoxes[cur];
        for (const nxt of candidates) {
          if (!visited.has(nxt) && (nukeStyle(map)
            ? orientedTouch(bc, origRyOf(map, cur), origBoxes[nxt], origRyOf(map, nxt))
            : faceTouches(bc, origBoxes[nxt]))) {
            visited.add(nxt);
            q.push(nxt);
          }
        }
      }
      const u = unionBoxes(comp.map((i) => origBoxes[i]));
      if (!u) continue;
      const sx = u[3] - u[0], sy = u[4] - u[1], sz = u[5] - u[2];
      const hasGlass = comp.some((i) => map.boxes[i] && map.boxes[i].glass);
      if (comp.length >= 2) {
        if (nukeStyle(map)) {
          const span = Math.max(sx, sz);
          if (span > 18 || sy > 8) continue;
        } else {
          if (!hasGlass && (sx > 10 || sz > 10 || sy > 4.5)) continue;
          if (hasGlass && (Math.min(sx, sz) > 2.5 || Math.max(sx, sz) > 15)) continue;
        }
      }
      rawGroups.push({ comp, u });
    }

    // Funde peças ou subconjuntos contidos dentro da caixa envolvente de um objeto composto (ex.: interior da hidromassagem)
    const multi = rawGroups.filter((g) => g.comp.length >= 2);
    const absorbed = new Set();
    for (let a = 0; a < multi.length; a++) {
      if (absorbed.has(a)) continue;
      for (let b = 0; b < rawGroups.length; b++) {
        const gb = rawGroups[b];
        if (gb === multi[a]) continue;
        if (boxContained(gb.u, multi[a].u, 0.05)) {
          multi[a].comp.push(...gb.comp);
          const mi = multi.indexOf(gb);
          if (mi >= 0) absorbed.add(mi);
        }
      }
    }

    const groups = [];
    const byBox = new Map();
    const byGlb = new Map();

    function finalizeGroup(initialBoxIds, initialGlbIds, allowRamps) {
      const boxIds = [...new Set(initialBoxIds)].sort((x, y) => x - y);
      const glbIds = [...new Set(initialGlbIds)].sort();
      const seedBoxes = [
        ...boxIds.map((i) => origBoxes[i]),
        ...glbIds.map((gid) => glbOriginals.get(gid) && glbOriginals.get(gid).origBox),
      ].filter(Boolean);
      const u = unionBoxes(seedBoxes);
      if (!u) return;
      const sx = u[3] - u[0], sy = u[4] - u[1], sz = u[5] - u[2];

      // Anexa colisores ocultos (e rampas, quando Skyline) pertencentes ao objeto
      for (let i = 0; i < map.boxes.length; i++) {
        if (addedBoxSet.has(i) || byBox.has(i) || boxIds.includes(i)) continue;
        const o = map.boxes[i];
        const hb = origBoxes[i];
        if (!o || !hb) continue;
        const isHide = !!o.hide && !o.ramp;
        const isRamp = !!o.ramp;
        if (!isHide && !(allowRamps && isRamp)) continue;
        const hsx = hb[3] - hb[0], hsy = hb[4] - hb[1], hsz = hb[5] - hb[2];
        const padSize = allowRamps ? 0.55 : 0.35;
        if (hsx > sx + padSize || hsy > sy + padSize || hsz > sz + padSize) continue;
        const containMargin = isRamp ? 0.28 : 0.15;
        if (boxContained(hb, u, containMargin) || (allowRamps && boxFootprintMatch(hb, u))) {
          boxIds.push(i);
        }
      }
      boxIds.sort((x, y) => x - y);

      // Anexa peças visuais do GLB localizadas dentro do conjunto (ex.: ripas de cedro da hidromassagem)
      for (const [gid, orig] of glbOriginals) {
        if (byGlb.has(gid) || glbIds.includes(gid)) continue;
        const gb = orig.origBox;
        if (!nukeStyle(map) && isStructuralGlb(gid, gb)) continue;
        const gsx = gb[3] - gb[0], gsy = gb[4] - gb[1], gsz = gb[5] - gb[2];
        if (gsx > sx + 0.35 || gsy > sy + 0.35 || gsz > sz + 0.35) continue;
        if (boxContained(gb, u, 0.12)) glbIds.push(gid);
      }
      glbIds.sort();

      const members = [
        ...boxIds.map((id) => ({ kind: 'box', id })),
        ...glbIds.map((id) => ({ kind: 'glb', id })),
      ];
      if (members.length < 2) return;

      const colors = new Set(boxIds.map((i) => (map.boxes[i] && map.boxes[i].c ? String(map.boxes[i].c).toLowerCase() : '')));
      const hasGlass = boxIds.some((i) => map.boxes[i] && map.boxes[i].glass);
      const hasRamp = boxIds.some((i) => map.boxes[i] && map.boxes[i].ramp);
      let name = 'Objeto composto';
      if (colors.has('#965624') && (colors.has('#b8d7e6') || colors.has('#f8f6f2'))) {
        name = 'Hidromassagem';
      } else if (hasRamp) {
        name = 'Escada';
      } else if (hasGlass) {
        name = 'Guarda-corpo';
      } else if (boxIds.length >= 10 && sy < 0.5) {
        name = 'Pérgola';
      }

      const group = {
        id: boxIds.length ? ('grp:' + boxIds[0]) : ('grp:glb:' + glbIds[0]),
        name,
        boxIds,
        glbIds,
        members,
        hasCollision: boxIds.length > 0,
      };
      groups.push(group);
      for (const id of boxIds) byBox.set(id, group);
      for (const id of glbIds) byGlb.set(id, group);
    }

    // Passagem 1: conjuntos formados por 2+ caixas visíveis não-estruturais
    for (let a = 0; a < multi.length; a++) {
      if (absorbed.has(a)) continue;
      finalizeGroup(multi[a].comp, [], !nukeStyle(map));
    }

    // Passagem 2 (Skyline): conjuntos de peças GLB não-estruturais + caixas simples remanescentes + rampas/colisores ocultos
    if (!nukeStyle(map) && glbOriginals.size > 0) {
      const remItems = [];
      for (const [gid, orig] of glbOriginals) {
        if (byGlb.has(gid)) continue;
        if (!isStructuralGlb(gid, orig.origBox)) {
          remItems.push({ kind: 'glb', id: gid, b: orig.origBox });
        }
      }
      for (const i of candidates) {
        if (byBox.has(i)) continue;
        const b = origBoxes[i];
        const dx = b[3] - b[0], dz = b[5] - b[2];
        if (dx * dz >= 14) continue;
        remItems.push({ kind: 'box', id: i, b });
      }

      const vis2 = new Set();
      const rawGlbGroups = [];
      for (let i = 0; i < remItems.length; i++) {
        if (vis2.has(i)) continue;
        const q = [i];
        vis2.add(i);
        const comp = [];
        while (q.length) {
          const cur = q.shift();
          comp.push(remItems[cur]);
          const bc = remItems[cur].b;
          for (let j = 0; j < remItems.length; j++) {
            if (!vis2.has(j) && !crossesFloorPlane(bc, remItems[j].b) && faceTouches(bc, remItems[j].b, 0.025, 0.005)) {
              vis2.add(j);
              q.push(j);
            }
          }
        }
        const u = unionBoxes(comp.map((it) => it.b));
        if (!u) continue;
        const sx = u[3] - u[0], sy = u[4] - u[1], sz = u[5] - u[2];
        if (comp.length >= 2 && (sx > 10.5 || sz > 10.5 || sy > 5.0)) continue;
        rawGlbGroups.push({ comp, u });
      }

      const multi2 = rawGlbGroups.filter((g) => g.comp.length >= 2);
      const abs2 = new Set();
      for (let a = 0; a < multi2.length; a++) {
        if (abs2.has(a)) continue;
        for (let b = 0; b < rawGlbGroups.length; b++) {
          const gb = rawGlbGroups[b];
          if (gb === multi2[a]) continue;
          if (boxContained(gb.u, multi2[a].u, 0.08)) {
            multi2[a].comp.push(...gb.comp);
            const mi = multi2.indexOf(gb);
            if (mi >= 0) abs2.add(mi);
          }
        }
      }

      for (let a = 0; a < multi2.length; a++) {
        if (abs2.has(a)) continue;
        const bIds = multi2[a].comp.filter((x) => x.kind === 'box').map((x) => x.id);
        const gIds = multi2[a].comp.filter((x) => x.kind === 'glb').map((x) => x.id);
        finalizeGroup(bIds, gIds, true);
      }
    }

    if (map.id === 'skyline' && Array.isArray(map.__editorAddedGroups)) {
      for (const ag of map.__editorAddedGroups) {
        const boxIds = ag.boxIds.filter((id) => id >= 0 && id < map.boxes.length);
        const glbIds = [...(ag.glbIds || [])];
        if (!boxIds.length && !glbIds.length) continue;
        const group = {
          id: ag.id,
          name: ag.name || 'Objeto adicionado',
          boxIds,
          glbIds,
          members: [...boxIds.map((id) => ({ kind: 'box', id })), ...glbIds.map((id) => ({ kind: 'glb', id }))],
          hasCollision: boxIds.length > 0,
          isAdded: true,
        };
        groups.push(group);
        for (const id of boxIds) byBox.set(id, group);
        for (const id of glbIds) byGlb.set(id, group);
      }
    }

    if (nukeStyle(map)) {
      addNuketownFenceGroups(map, groups, byBox, addedBoxSet);
      if (Array.isArray(map.__editorAddedGroups)) {
        for (const ag of map.__editorAddedGroups) {
          const boxIds = ag.boxIds.filter((id) => id >= 0 && id < map.boxes.length);
          const glbIdsAdd = genericGlbOn(map) ? [...(ag.glbIds || [])] : [];
          if (!boxIds.length && !glbIdsAdd.length) continue;
          const group = {
            id: ag.id,
            name: ag.name || 'Objeto adicionado',
            boxIds,
            glbIds: glbIdsAdd,
            members: [...boxIds.map((id) => ({ kind: 'box', id })), ...glbIdsAdd.map((id) => ({ kind: 'glb', id }))],
            hasCollision: boxIds.length > 0,
            isAdded: true,
          };
          groups.push(group);
          for (const id of boxIds) byBox.set(id, group);
          for (const id of glbIdsAdd) byGlb.set(id, group);
        }
      }
    }

    // Peça GLB + colisor oculto dedicado que ainda não entrou em nenhum grupo
    // (ex.: carro/coluna da Mansão, painel do Chiqueiro). Só liga quando a caixa
    // invisível cobre boa parte da peça e a peça não é um terreno grande.
    if (genericGlbOn(map) && glbOriginals.size) {
      const vol = (b) => Math.max(1e-4, b[3] - b[0]) * Math.max(1e-4, b[4] - b[1]) * Math.max(1e-4, b[5] - b[2]);
      const interVol = (a, b) => {
        const dx = Math.min(a[3], b[3]) - Math.max(a[0], b[0]);
        const dy = Math.min(a[4], b[4]) - Math.max(a[1], b[1]);
        const dz = Math.min(a[5], b[5]) - Math.max(a[2], b[2]);
        if (dx <= 0 || dy <= 0 || dz <= 0) return 0;
        return dx * dy * dz;
      };
      const claims = new Map(); // hide index -> [{ gid, share }]
      for (let i = 0; i < map.boxes.length; i++) {
        if (addedBoxSet.has(i) || byBox.has(i)) continue;
        const o = map.boxes[i];
        const hb = origBoxes[i];
        if (!o || !hb || !o.hide || o.ramp) continue;
        const hv = vol(hb);
        const cands = [];
        for (const [gid, orig] of glbOriginals) {
          if (byGlb.has(gid) || !orig || !orig.origBox) continue;
          // Partes de um GLB (Templo) são pedaços de um objeto maior: o colisor não pertence a uma parte só.
          if (String(gid).includes(':part:')) continue;
          const gb = orig.origBox;
          const span = Math.max(gb[3] - gb[0], gb[5] - gb[2]);
          if (span > 12) continue;
          const iv = interVol(hb, gb);
          if (iv <= 0) continue;
          const cover = iv / hv;
          const share = iv / vol(gb);
          if (cover >= 0.5 && share >= 0.15) cands.push({ gid, share });
        }
        if (!cands.length) continue;
        cands.sort((a, b) => b.share - a.share);
        if (cands.length > 1 && cands[1].share > cands[0].share * 0.5) continue;
        if (!claims.has(cands[0].gid)) claims.set(cands[0].gid, []);
        claims.get(cands[0].gid).push(i);
      }
      for (const [gid, boxIdsRaw] of claims) {
        if (byGlb.has(gid)) continue;
        const boxIds = [...new Set(boxIdsRaw)].filter((i) => !byBox.has(i)).sort((a, b) => a - b);
        if (!boxIds.length) continue;
        const group = {
          id: 'grp:glb:' + gid,
          name: 'Peça GLB',
          boxIds,
          glbIds: [gid],
          members: [...boxIds.map((id) => ({ kind: 'box', id })), { kind: 'glb', id: gid }],
          hasCollision: true,
        };
        groups.push(group);
        for (const id of boxIds) byBox.set(id, group);
        byGlb.set(gid, group);
      }
    }

    groupCache = { boxCount: origBoxes.length, glbCount: glbOriginals.size, groups, byBox, byGlb };
    return groupCache;
  }

  function findGroupFor(kind, id) {
    const map = ctx.getCurrentMap();
    if (!map || !isEditableMap(map)) return null;
    const gc = buildCompositeGroups(map);
    if (kind === 'box') return gc.byBox.get(id) || null;
    if (kind === 'glb') return gc.byGlb.get(id) || null;
    return null;
  }


  // ---------- Skyline: visual dos GLBs acompanha apagar / girar / adicionar ----------
  // Peças originais: id "skyline-arch.glb#N". Cópias adicionadas: id "add:<addId>:<k>".
  let skylineClones = new Map(); // cloneId -> { id, addId, k, srcId, mesh, baseBox, baseRy }
  let skylineHolder = null;

  function isSkylineMap(map) { return !!(map && map.id === 'skyline'); }
  function isCloneId(id) { return typeof id === 'string' && id.startsWith('add:'); }

  function glbRyOf(id) {
    const v = edits.glbRys ? edits.glbRys[id] : undefined;
    return Number.isFinite(v) ? v : 0;
  }

  function glbDeleted(id) {
    return !!(edits.deletedGlbs && edits.deletedGlbs[id]);
  }

  function rememberGlbRy(id, ry) {
    if (!edits.glbRys) edits.glbRys = {};
    if (!Number.isFinite(ry) || Math.abs(ry) < 1e-6) delete edits.glbRys[id];
    else edits.glbRys[id] = ry;
  }

  function glbInfoOf(id) {
    if (isCloneId(id)) {
      if (genericClones.has(id)) { const c = genericClones.get(id); return { origMatrix: c.slots[0].orig, origBox: c.origBox, baseBox: c.baseBox, srcId: c.srcId, baseRy: 0 }; }
      return skylineClones.get(id) || null;
    }
    const o = glbOriginals.get(id);
    return o ? { origMatrix: o.origMatrix, origBox: o.origBox, baseRy: 0 } : null;
  }

  function glbMeshOf(id, parts) {
    if (isCloneId(id)) { const c = skylineClones.get(id); return c ? c.mesh : null; }
    const info = parts ? parts.get(id) : null;
    return info ? info.mesh : null;
  }

  // Matriz da peça: original -> caixa salva (mover/esticar) -> giro em Y em torno do centro da caixa.
  function computeGlbMatrix(id) {
    const info = glbInfoOf(id);
    if (!info) return null;
    const saved = edits.glbs[id];
    const cur = validBox(saved) ? saved : info.origBox;
    let m;
    if (isCloneId(id)) {
      const src = glbOriginals.get(info.srcId);
      if (!src) return null;
      const dx = (info.baseBox[0] + info.baseBox[3]) * 0.5 - (src.origBox[0] + src.origBox[3]) * 0.5;
      const dz = (info.baseBox[2] + info.baseBox[5]) * 0.5 - (src.origBox[2] + src.origBox[5]) * 0.5;
      m = new THREE.Matrix4().makeTranslation(dx, 0, dz).multiply(src.origMatrix);
      if (validBox(saved) && !boxesEqual(saved, info.baseBox)) {
        m = computeGlbDeltaMatrix(info.baseBox, saved).multiply(m);
      }
    } else {
      m = info.origMatrix.clone();
      if (validBox(saved) && !boxesEqual(saved, info.origBox)) {
        m = computeGlbDeltaMatrix(info.origBox, saved).multiply(info.origMatrix);
      }
    }
    const ry = glbRyOf(id);
    if (ry) {
      const cx = (cur[0] + cur[3]) * 0.5, cz = (cur[2] + cur[5]) * 0.5;
      const R = new THREE.Matrix4().makeTranslation(cx, 0, cz)
        .multiply(new THREE.Matrix4().makeRotationY(ry))
        .multiply(new THREE.Matrix4().makeTranslation(-cx, 0, -cz));
      m = R.multiply(m);
    }
    return m;
  }

  function refreshGlbMesh(id, parts) {
    const mesh = glbMeshOf(id, parts);
    if (!mesh) return;
    if (glbDeleted(id)) {
      mesh.visible = false;
      mesh.setMatrixAt(0, new THREE.Matrix4().makeScale(0, 0, 0));
    } else {
      mesh.visible = true;
      const m = computeGlbMatrix(id);
      if (m) mesh.setMatrixAt(0, m);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }

  function clearSkylineClones() {
    for (const c of skylineClones.values()) {
      if (c.mesh && c.mesh.parent) c.mesh.parent.remove(c.mesh);
    }
    skylineClones = new Map();
  }

  function syncSkylineClones(worldGroup) {
    const holder = worldGroup && worldGroup.getObjectByName('blockModels');
    if (!holder) return;
    if (skylineHolder !== holder) { skylineClones = new Map(); skylineHolder = holder; }
    clearSkylineClones();
    const parts = collectGlbParts(worldGroup);
    const list = Array.isArray(edits.added) ? edits.added : [];
    for (const entry of list) {
      if (!entry || !Array.isArray(entry.glbs)) continue;
      entry.glbs.forEach((g, k) => {
        if (!g || !g.srcId || !validBox(g.b)) return;
        const src = parts.get(g.srcId);
        if (!src) return;
        const mesh = src.mesh.clone();
        mesh.name = 'editorClone:' + g.srcId;
        mesh.raycast = () => {};
        mesh.frustumCulled = false;
        holder.add(mesh);
        const id = 'add:' + entry.id + ':' + k;
        skylineClones.set(id, {
          id, addId: entry.id, k, srcId: g.srcId, mesh,
          baseBox: g.b.map(round3), origBox: g.b.map(round3), baseRy: Number.isFinite(g.ry) ? g.ry : 0,
        });
      });
    }
    for (const id of skylineClones.keys()) refreshGlbMesh(id, parts);
  }

  function selectedMembers() {
    if (!selected) return [];
    if (selected.kind === 'group' && selected.members) return selected.members.map((m) => ({ kind: m.kind, id: m.id }));
    if (selected.kind === 'box' || selected.kind === 'glb') return [{ kind: selected.kind, id: selected.id }];
    return [];
  }

  // Chamado ANTES de buildWorld(map) no carregamento do Skyline

  function applyDeletedFlags(map) {
    if (!map || !Array.isArray(map.boxes)) return;
    const deleted = (isEditableMap(map) && edits && edits.deleted) ? edits.deleted : {};
    for (let i = 0; i < map.boxes.length; i++) {
      if (!map.boxes[i]) continue;
      map.boxes[i].editorDeleted = !!deleted[String(i)];
    }
  }

  function selectedBoxIds() {
    if (!selected) return [];
    if (selected.kind === 'group') return selected.members.filter((m) => m.kind === 'box').map((m) => m.id);
    if (selected.kind === 'box') return [selected.id];
    return [];
  }

  function deleteSelected() {
    const map = ctx.getCurrentMap();
    if (!map || !isEditableMap(map)) return false;
    const sky = glbOpsOn(map);
    const ids = selectedBoxIds().filter((id) => map.boxes[id] && !map.boxes[id].editorDeleted);
    const glbIds = sky
      ? selectedMembers().filter((m) => m.kind === 'glb' && !glbDeleted(m.id) && glbInfoOf(m.id)).map((m) => m.id)
      : [];
    if (!ids.length && !glbIds.length) { setNotice('Selecione um objeto para apagar'); return false; }
    if (!edits.deleted) edits.deleted = {};
    if (!edits.deletedGlbs) edits.deletedGlbs = {};
    pushUndo({ kind: 'delete', ids: [...ids], glbIds: [...glbIds], sel: cloneSelectionRef(selected) });
    for (const id of ids) {
      edits.deleted[String(id)] = true;
      map.boxes[id].editorDeleted = true;
    }
    for (const id of glbIds) edits.deletedGlbs[id] = true;
    saveStorage(false);
    if (nukeStyle(map)) syncNuketownProps(map);
    const wg = ctx.rebuildSkylineWorld();
    onMapLoaded(map, wg);
    selected = null;
    updateOverlay();
    if (showHidden) rebuildHiddenWireframes();
    const total = ids.length + glbIds.length;
    setNotice(total > 1 ? 'Objeto apagado (' + total + ' peças)' : 'Objeto apagado');
    renderUi();
    return true;
  }

  function restoreDeleted(ids, glbIds = []) {
    const map = ctx.getCurrentMap();
    if (!map || !Array.isArray(ids)) return false;
    if (!edits.deleted) edits.deleted = {};
    for (const id of ids) {
      delete edits.deleted[String(id)];
      if (map.boxes[id]) map.boxes[id].editorDeleted = false;
    }
    if (edits.deletedGlbs && Array.isArray(glbIds)) {
      for (const id of glbIds) delete edits.deletedGlbs[id];
    }
    saveStorage(false);
    if (nukeStyle(map)) syncNuketownProps(map);
    const wg = ctx.rebuildSkylineWorld();
    onMapLoaded(map, wg);
    updateOverlay();
    if (showHidden) rebuildHiddenWireframes();
    renderUi();
    return true;
  }


  function origRyOf(map, i) {
    if (map && map.__editorOrigRy && Number.isFinite(map.__editorOrigRy[i])) return map.__editorOrigRy[i];
    return boxRy(map && map.boxes ? map.boxes[i] : null);
  }

  function applySavedRys(map) {
    if (!map || !isEditableMap(map) || !Array.isArray(map.boxes)) return;
    const rys = edits && edits.rys ? edits.rys : {};
    for (let i = 0; i < map.boxes.length; i++) {
      if (!map.boxes[i]) continue;
      const saved = rys[String(i)];
      map.boxes[i].ry = Number.isFinite(saved) ? saved : origRyOf(map, i);
    }
  }

  function rememberRy(map, id) {
    if (!edits.rys) edits.rys = {};
    const cur = boxRy(map.boxes[id]);
    const orig = origRyOf(map, id);
    if (Math.abs(cur - orig) < 1e-5) delete edits.rys[String(id)];
    else edits.rys[String(id)] = cur;
  }

  function rotateSelected(deg) {
    const map = ctx.getCurrentMap();
    if (!map || !isEditableMap(map) || !selected) {
      if (map && isEditableMap(map)) setNotice('Selecione um objeto para girar');
      return false;
    }
    const sky = glbOpsOn(map);
    const ids = selectedBoxIds().filter((id) => map.boxes[id] && !map.boxes[id].editorDeleted);
    const glbIds = sky
      ? selectedMembers().filter((m) => m.kind === 'glb' && !glbDeleted(m.id) && glbInfoOf(m.id)).map((m) => m.id)
      : [];
    if (!ids.length && !glbIds.length) { setNotice('Selecione um objeto para girar'); return false; }
    let sx = 0, sz = 0, n = 0;
    for (const id of ids) {
      const b = map.boxes[id].b;
      sx += (b[0] + b[3]) * 0.5;
      sz += (b[2] + b[5]) * 0.5;
      n++;
    }
    for (const id of glbIds) {
      const b = getMemberBox('glb', id);
      if (!b) continue;
      sx += (b[0] + b[3]) * 0.5;
      sz += (b[2] + b[5]) * 0.5;
      n++;
    }
    const gx = sx / n, gz = sz / n;
    const delta = deg * Math.PI / 180;
    const prev = ids.map((id) => ({ id, b: [...map.boxes[id].b], ry: boxRy(map.boxes[id]) }));
    const prevGlb = glbIds.map((id) => ({ id, b: getMemberBox('glb', id), ry: glbRyOf(id) }));
    pushUndo({ kind: 'rotate', items: prev, glbItems: prevGlb, sel: cloneSelectionRef(selected) });
    for (const id of glbIds) {
      const b = getMemberBox('glb', id);
      if (!b) continue;
      const cx = (b[0] + b[3]) * 0.5, cz = (b[2] + b[5]) * 0.5;
      const hx = (b[3] - b[0]) * 0.5, hz = (b[5] - b[2]) * 0.5;
      const [dx, dz] = rotY(cx - gx, cz - gz, delta);
      const nx = gx + dx, nz = gz + dz;
      const nb = [nx - hx, b[1], nz - hz, nx + hx, b[4], nz + hz].map(round3);
      const info = glbInfoOf(id);
      if (info && boxesEqual(nb, info.origBox)) delete edits.glbs[id];
      else edits.glbs[id] = nb;
      rememberGlbRy(id, glbRyOf(id) + delta);
    }
    for (const id of ids) {
      const o = map.boxes[id];
      const b = o.b;
      const cx = (b[0] + b[3]) * 0.5, cz = (b[2] + b[5]) * 0.5;
      const hx = (b[3] - b[0]) * 0.5, hz = (b[5] - b[2]) * 0.5;
      const [dx, dz] = rotY(cx - gx, cz - gz, delta);
      const nx = gx + dx, nz = gz + dz;
      o.b = [nx - hx, b[1], nz - hz, nx + hx, b[4], nz + hz].map(round3);
      o.ry = boxRy(o) + delta;
      const orig = origBoxes && origBoxes[id];
      if (orig && boxesEqual(o.b, orig)) delete edits.boxes[String(id)];
      else edits.boxes[String(id)] = [...o.b];
      rememberRy(map, id);
    }
    saveStorage(false);
    syncNuketownProps(map);
    const wg = ctx.rebuildSkylineWorld();
    onMapLoaded(map, wg);
    updateOverlay();
    if (showHidden) rebuildHiddenWireframes();
    const shown = ids.length ? boxRy(map.boxes[ids[0]]) : glbRyOf(glbIds[0]);
    setNotice('Giro ' + (deg > 0 ? '+' : '') + deg + '° · agora ' + (shown * 180 / Math.PI).toFixed(1) + '°');
    renderUi();
    return true;
  }

  function applySavedBoxes(map) {
    if (!map || !isEditableMap(map)) return;
    ensureOrigBoxes(map);
    edits = loadStorage(map);
    if (isEditableMap(map)) applyAddedObjects(map);
    for (const [k, b] of Object.entries(edits.boxes)) {
      const idx = Number(k);
      if (Number.isInteger(idx) && idx >= 0 && idx < map.boxes.length && validBox(b)) {
        map.boxes[idx].b = b.map(round3);
      }
    }
    applySavedRys(map);
    applyDeletedFlags(map);
    if (nukeStyle(map)) syncNuketownProps(map);
  }



  function classifyNuketownGroup(map, grp) {
    const colVol = new Map();
    const bList = [];
    for (const id of grp.boxIds) {
      const o = map.boxes[id];
      const b = origBoxes[id];
      if (!o || !b) continue;
      bList.push(b);
      if (!o.hide && o.c) {
        const c = String(o.c).toLowerCase();
        const v = Math.max(0.0001, (b[3] - b[0]) * (b[4] - b[1]) * (b[5] - b[2]));
        colVol.set(c, (colVol.get(c) || 0) + v);
      }
    }
    const u = unionBoxes(bList);
    if (!u) return null;
    const sx = u[3] - u[0], sy = u[4] - u[1], sz = u[5] - u[2];
    const maxSpan = Math.max(sx, sz);
    if (Math.max(sx, sy, sz) < 0.25) return null; // micro-fragmento (ex.: folhinha)

    const sortedCols = [...colVol.entries()].sort((a, b) => b[1] - a[1]);
    const top1 = sortedCols[0] ? sortedCols[0][0] : '#9aa7b4';
    const top2 = sortedCols[1] ? sortedCols[1][0] : null;
    const hasCol = (hex) => colVol.has(hex);

    // Verifica props ligados a este grupo
    const boxSet = new Set(grp.boxIds);
    const propTypes = new Set();
    if (Array.isArray(map.props) && Array.isArray(map.__editorPropOwner)) {
      const basePropCount = Number.isInteger(map.__editorBasePropCount) ? map.__editorBasePropCount : map.props.length;
      for (let pi = 0; pi < basePropCount; pi++) {
        if (boxSet.has(map.__editorPropOwner[pi]) && map.props[pi]) {
          propTypes.add(map.props[pi].t);
        }
      }
    }

    let name = grp.name || 'Objeto';
    let order = 50;
    let isFenceLike = false;

    if (grp.id && grp.id.startsWith('grp:fence:')) {
      if (u[1] > 2.5 && sy < 0.6) {
        name = 'Pérgola branca';
        order = 36;
      } else if (hasCol('#967752') || hasCol('#7d6243') || hasCol('#a88862')) {
        name = 'Cerca de madeira';
        order = 12;
        isFenceLike = true;
      } else if (hasCol('#d6d0c4') || hasCol('#e2dcd0')) {
        name = 'Muro claro';
        order = 13;
        isFenceLike = true;
      } else {
        name = 'Cerca branca';
        order = 11;
        isFenceLike = true;
      }
    } else if (hasCol('#e6a825') && maxSpan >= 8) {
      name = 'Ônibus escolar'; order = 1;
    } else if (hasCol('#962b30') && maxSpan >= 10) {
      name = 'Caminhão vermelho'; order = 2;
    } else if (hasCol('#e5c243') && maxSpan >= 3.2 && maxSpan <= 6.5) {
      name = 'Carro amarelo'; order = 3;
    } else if (hasCol('#429963') && maxSpan >= 3.2 && maxSpan <= 6.5) {
      name = 'Carro verde'; order = 4;
    } else if ((hasCol('#3f5737') || (hasCol('#17191d') && grp.boxIds.length >= 30)) && maxSpan >= 3.0 && maxSpan <= 6.5) {
      name = 'Jipe militar'; order = 5;
    } else if (propTypes.has('sign') || (hasCol('#c44536') && sy >= 2.5)) {
      name = 'Placa De Volta pro Chiqueiro'; order = 15;
    } else if (hasCol('#c42230') && sy >= 1.3 && sy <= 2.4 && maxSpan < 1.3) {
      name = 'Manequim'; order = 16;
    } else if (hasCol('#303338') && sy >= 3.0 && maxSpan < 1.2) {
      name = 'Poste de luz'; order = 17;
    } else if (hasCol('#a8a69e') && sy >= 3.0 && maxSpan >= 4.5) {
      name = 'Bunker'; order = 18;
    } else if (hasCol('#e6cc55') && hasCol('#62a866') && sy < 0.6) {
      name = 'Lona de piquenique'; order = 22;
    } else if (hasCol('#fefeff') && sy >= 0.7 && sy <= 1.6 && maxSpan < 1.3) {
      name = 'Cadeira branca'; order = 23;
    } else if (hasCol('#cc6a28') && maxSpan < 2.5) {
      name = 'Poltrona laranja'; order = 24;
    } else if (hasCol('#8c6036') && sy >= 1.4 && maxSpan < 3.5) {
      name = 'Estante de madeira'; order = 25;
    } else if ((hasCol('#6e341f') || hasCol('#72973e')) && grp.boxIds.length >= 15) {
      name = 'Vaso com samambaia'; order = 26;
    } else if (hasCol('#dcd8cc') && hasCol('#ffffff') && sy < 0.35) {
      name = 'Luminária de teto'; order = 28;
    } else if (hasCol('#e2ca78') && sy >= 2.5) {
      name = 'Gazebo / Abrigo'; order = 35;
    } else if (hasCol('#52b778') && grp.boxIds.length >= 50) {
      name = 'Garagem Verde'; order = 40;
    } else if (hasCol('#c99742') && grp.boxIds.length >= 50) {
      name = 'Garagem Amarela'; order = 41;
    } else if (hasCol('#4e3522') && grp.boxIds.length <= 4 && sy >= 0.6 && sy <= 1.5) {
      name = 'Corrimão / Balustre'; order = 45;
    } else if (hasCol('#eef1f2') && u[1] > 5) {
      name = 'Frontão do telhado'; order = 46;
    } else if ((hasCol('#485058') || hasCol('#3c434a')) && grp.boxIds.length >= 20) {
      name = 'Trecho da torre'; order = 48;
    }

    return {
      key: name,
      name,
      order,
      isFenceLike,
      group: grp,
      u,
      sx, sy, sz,
      maxSpan,
      pieces: grp.boxIds.length,
      swatch: top1,
      swatch2: top2,
    };
  }

  function buildNuketownCatalog(map) {
    if (!map || !nukeStyle(map)) return [];
    ensureOrigBoxes(map);
    const gc = buildCompositeGroups(map);
    const baseBoxCount = Number.isInteger(map.__editorBaseBoxCount) ? map.__editorBaseBoxCount : map.boxes.length;
    const byKey = new Map();

    for (const grp of gc.groups) {
      if (grp.isAdded) continue;
      if (!grp.boxIds || !grp.boxIds.length) continue;
      if (grp.boxIds.some((id) => id >= baseBoxCount)) continue;
      const info = classifyNuketownGroup(map, grp);
      if (!info) continue;

      const cur = byKey.get(info.key);
      if (!cur) {
        byKey.set(info.key, { ...info, count: 1 });
      } else {
        cur.count += 1;
        // Escolhe o exemplar mais prático como modelo:
        // - para cercas/muros: trecho mais próximo de 5m (fácil de posicionar)
        // - para outros: exemplar com mais peças
        let replace = false;
        if (info.isFenceLike) {
          const scoreNew = Math.abs(info.maxSpan - 5.0);
          const scoreCur = Math.abs(cur.maxSpan - 5.0);
          if (scoreNew < scoreCur) replace = true;
        } else if (info.pieces > cur.pieces) {
          replace = true;
        }
        if (replace) {
          byKey.set(info.key, { ...info, count: cur.count });
        }
      }
    }

    return [...byKey.values()].sort((a, b) => (a.order - b.order) || a.name.localeCompare(b.name, 'pt-BR'));
  }


  // Catálogo do Skyline. Âncoras em coordenadas da planta (o mapa jogado espelha Z),
  // tiradas dos comentários do skyline-map.js. O grupo/peça mais perto da âncora vira o modelo.
  const SKYLINE_CATALOG = [
    { name: 'Hidromassagem', x: 3.1, z: 18.1, order: 1 },
    { name: 'Piano de cauda', x: -15.35, z: 13.5, order: 2 },
    { name: 'Sofá branco em L (pátio)', x: -15.0, z: -14.2, order: 3 },
    { name: 'Sofá branco em L (fogueira)', x: 27.9, z: 4.1, order: 4 },
    { name: 'Sofá vermelho (suíte)', x: 14.78, z: 11.85, order: 5 },
    { name: 'Sofá em L (sala do pânico)', x: 16.5, z: 0.4, order: 6 },
    { name: 'Mesa de jantar (cozinha)', x: 4.5, z: -20.9, order: 7 },
    { name: 'Mesa de jantar (pérgola)', x: 31.45, z: 10.2, order: 8, ground: true },
    { name: 'Mesa de conferência (escritório)', x: -15.6, z: 1.5, order: 9 },
    { name: 'Ilha da cozinha', x: 3.95, z: -14.15, order: 10 },
    { name: 'Cama da suíte', x: 18.05, z: 9.03, order: 11 },
    { name: 'Fogueira', x: 30.1, z: 1.5, order: 12 },
    { name: 'Churrasqueira', x: -12.0, z: -19.95, order: 13 },
    { name: 'Pérgola', x: 31.5, z: 10.1, order: 14 },
    { name: 'Pavilhão / gazebo', x: -31.8, z: 12.3, order: 15 },
    { name: 'Floreira', x: -24.5, z: 10.4, order: 16 },
    { name: 'Guarda-corpo de vidro', x: 3.2, z: 22.95, order: 17 },
    { name: 'Quadro', x: -11.43, z: 5.15, order: 18 },
    { name: 'Escada do lounge', x: -9.8, z: 14.6, order: 20 },
    { name: 'Escada do heliponto norte', x: -26.4, z: 5.9, order: 21 },
    { name: 'Escada do heliponto sul', x: -21.5, z: -8.0, order: 22 },
    { name: 'Escada do jardim', x: 25.0, z: -9.5, order: 23 },
    { name: 'Escada da sala do pânico', x: 11.3, z: -3.3, order: 24 },
  ];

  function skylineCatalogCandidates(map) {
    const gc = buildCompositeGroups(map);
    const baseBoxCount = Number.isInteger(map.__editorBaseBoxCount) ? map.__editorBaseBoxCount : map.boxes.length;
    const out = [];
    const groupedBoxes = new Set();
    const groupedGlbs = new Set();
    for (const grp of gc.groups) {
      if (grp.isAdded) continue;
      if ((grp.boxIds || []).some((id) => id >= baseBoxCount)) continue;
      const boxes = [];
      for (const id of grp.boxIds || []) {
        groupedBoxes.add(id);
        if (origBoxes[id]) boxes.push(origBoxes[id]);
      }
      const glbs = [];
      for (const id of grp.glbIds || []) {
        groupedGlbs.add(id);
        const o = glbOriginals.get(id);
        if (o) glbs.push(o.origBox);
      }
      const u = unionBoxes([...boxes, ...glbs]);
      if (!u) continue;
      out.push({ boxIds: [...(grp.boxIds || [])], glbIds: [...(grp.glbIds || [])], u });
    }
    for (let i = 0; i < baseBoxCount; i++) {
      if (groupedBoxes.has(i)) continue;
      const o = map.boxes[i];
      const b = origBoxes[i];
      if (!o || !b) continue;
      if (!o.hide && !o.ramp && isStructuralBox(b, o)) continue;
      const dx = b[3] - b[0], dz = b[5] - b[2];
      if (dx * dz >= 30) continue;
      out.push({ boxIds: [i], glbIds: [], u: [...b] });
    }
    for (const [gid, orig] of glbOriginals) {
      if (groupedGlbs.has(gid)) continue;
      const b = orig.origBox;
      if (isStructuralGlb(gid, b)) continue;
      const dy = b[4] - b[1];
      if (dy < 0.15) continue; // tapetes, pisos e decalques
      out.push({ boxIds: [], glbIds: [gid], u: [...b] });
    }
    return out;
  }

  function buildSkylineCatalog(map) {
    if (!map || map.id !== 'skyline') return [];
    ensureOrigBoxes(map);
    const cands = skylineCatalogCandidates(map);
    const items = [];
    for (const def of SKYLINE_CATALOG) {
      let best = null, bestD = Infinity;
      for (const c of cands) {
        const cx = (c.u[0] + c.u[3]) * 0.5;
        const cz = -((c.u[2] + c.u[5]) * 0.5); // volta para a coordenada da planta
        let d = Math.hypot(cx - def.x, cz - def.z);
        // Peça solta e minúscula (friso, moldura) não vence um objeto de verdade.
        const vol = (c.u[3] - c.u[0]) * (c.u[4] - c.u[1]) * (c.u[5] - c.u[2]);
        if (c.boxIds.length + c.glbIds.length < 2 && vol < 0.3) d += 3;
        if (def.ground && c.u[1] > 1.5) d += 5; // mesa fica no chão, não é a cobertura da pérgola
        if (d < bestD) { bestD = d; best = c; }
      }
      if (!best || bestD > 2.2) continue;
      const sx = best.u[3] - best.u[0], sy = best.u[4] - best.u[1], sz = best.u[5] - best.u[2];
      if (Math.max(sx, sz) > 12 || sy > 6) continue;
      let swatch = '#cfc8bc';
      const vis = best.boxIds.map((i) => map.boxes[i]).find((o) => o && !o.hide && o.c);
      if (vis) swatch = String(vis.c);
      items.push({
        key: def.name,
        name: def.name,
        order: def.order,
        boxIds: best.boxIds,
        glbIds: best.glbIds,
        u: best.u,
        sx, sy, sz,
        pieces: best.boxIds.length + best.glbIds.length,
        swatch,
        swatch2: null,
        dist: bestD,
      });
    }
    return items.sort((a, b) => a.order - b.order);
  }

  function addSkylineObjectFromCatalog(catalogKey) {
    const map = ctx.getCurrentMap();
    if (!map || map.id !== 'skyline') return false;
    const catalog = buildSkylineCatalog(map);
    const item = catalog.find((it) => it.key === catalogKey);
    if (!item) { setNotice('Objeto não encontrado no catálogo'); return false; }
    const u = item.u;
    const origCx = (u[0] + u[3]) * 0.5;
    const origCz = (u[2] + u[5]) * 0.5;
    let targetCx = origCx + 2.5;
    let targetCz = origCz + 2.5;
    if (ctx.camera && ctx.camera.position) {
      const cp = ctx.camera.position;
      let fx = 0, fz = -1;
      if (typeof ctx.camera.getWorldDirection === 'function') {
        const dir = new THREE.Vector3();
        ctx.camera.getWorldDirection(dir);
        const len = Math.hypot(dir.x, dir.z);
        if (len > 1e-3) { fx = dir.x / len; fz = dir.z / len; }
      }
      const dist = Math.max(3.5, Math.min(10.0, Math.max(item.sx, item.sz) * 0.65 + 2.5));
      targetCx = cp.x + fx * dist;
      targetCz = cp.z + fz * dist;
      if (Math.hypot(targetCx - origCx, targetCz - origCz) < 0.8) {
        targetCx += -fz * 2.0;
        targetCz += fx * 2.0;
      }
    }
    const dx = round3(targetCx - origCx);
    const dz = round3(targetCz - origCz);

    const newBoxes = [];
    for (const id of item.boxIds) {
      const origO = map.boxes[id];
      const ob = origBoxes[id];
      if (!origO || !ob) continue;
      const cloned = cloneBoxDef(origO);
      cloned.b = [round3(ob[0] + dx), round3(ob[1]), round3(ob[2] + dz), round3(ob[3] + dx), round3(ob[4]), round3(ob[5] + dz)];
      const oRy = origRyOf(map, id);
      if (Math.abs(oRy) > 1e-6) cloned.ry = oRy;
      else delete cloned.ry;
      newBoxes.push(cloned);
    }
    const newGlbs = [];
    for (const gid of item.glbIds) {
      const o = glbOriginals.get(gid);
      if (!o) continue;
      const ob = o.origBox;
      newGlbs.push({
        srcId: gid,
        b: [round3(ob[0] + dx), round3(ob[1]), round3(ob[2] + dz), round3(ob[3] + dx), round3(ob[4]), round3(ob[5] + dz)],
        ry: 0,
      });
    }
    if (!newBoxes.length && !newGlbs.length) return false;

    if (!Array.isArray(edits.added)) edits.added = [];
    const addId = 'a' + Date.now().toString(36) + '_' + (edits.added.length + 1);
    const entry = { id: addId, name: item.name, boxes: newBoxes, glbs: newGlbs };
    const prevSel = cloneSelectionRef(selected);
    edits.added.push(entry);
    const addedGrp = appendAddedEntryToMap(map, entry);
    if (!addedGrp) {
      edits.added.pop();
      return false;
    }
    groupCache = null;
    pushUndo({
      kind: 'add',
      addId,
      boxIds: [...addedGrp.boxIds],
      glbIds: [...(addedGrp.glbIds || [])],
      propCount: 0,
      name: item.name,
      sel: prevSel,
    });
    saveStorage(false);
    const wg = ctx.rebuildSkylineWorld();
    onMapLoaded(map, wg);
    addPickerOpen = false;
    if (addedGrp.boxIds.length) selectByRef('box', addedGrp.boxIds[0], '+y', false);
    else if (addedGrp.glbIds && addedGrp.glbIds.length) {
      // Os modelos GLB remontam de forma assíncrona depois do rebuild: seleciona a cópia quando ela existir.
      const wantId = addedGrp.glbIds[0];
      if (!selectByRef('glb', wantId, '+y', false)) pendingGlbSelect = wantId;
    }
    if (showHidden) rebuildHiddenWireframes();
    setNotice(item.name + ' adicionado (' + (addedGrp.boxIds.length + (addedGrp.glbIds || []).length) + ' peças)');
    renderUi();
    return true;
  }

  function addObjectFromCatalog(catalogKey) {
    const map = ctx.getCurrentMap();
    if (map && map.id === 'skyline') return addSkylineObjectFromCatalog(catalogKey);
    if (!map || !nukeStyle(map)) return false;
    const catalog = buildNuketownCatalog(map);
    const item = catalog.find((it) => it.key === catalogKey);
    if (!item) { setNotice('Objeto não encontrado no catálogo'); return false; }

    const grp = item.group;
    const srcIds = grp.boxIds;
    const u = item.u;
    const origCx = (u[0] + u[3]) * 0.5;
    const origCz = (u[2] + u[5]) * 0.5;

    // Calcula destino perto do jogador (na frente da câmera) ou deslocado do original
    let targetCx = origCx + 2.5;
    let targetCz = origCz + 2.5;
    if (ctx.camera && ctx.camera.position) {
      const cp = ctx.camera.position;
      let fx = 0, fz = -1;
      if (typeof ctx.camera.getWorldDirection === 'function') {
        const dir = new THREE.Vector3();
        ctx.camera.getWorldDirection(dir);
        const len = Math.hypot(dir.x, dir.z);
        if (len > 1e-3) { fx = dir.x / len; fz = dir.z / len; }
      }
      const dist = Math.max(3.5, Math.min(10.0, Math.max(item.sx, item.sz) * 0.65 + 2.5));
      targetCx = cp.x + fx * dist;
      targetCz = cp.z + fz * dist;
      // Garante que não nasça exatamente em cima do original
      if (Math.hypot(targetCx - origCx, targetCz - origCz) < 0.8) {
        targetCx += -fz * 2.0;
        targetCz += fx * 2.0;
      }
    }

    const dx = round3(targetCx - origCx);
    const dz = round3(targetCz - origCz);

    const newBoxes = [];
    const idToLocal = new Map();
    for (let k = 0; k < srcIds.length; k++) {
      const id = srcIds[k];
      const origO = map.boxes[id];
      const ob = origBoxes[id];
      if (!origO || !ob) continue;
      const cloned = cloneBoxDef(origO);
      cloned.b = [
        round3(ob[0] + dx),
        round3(ob[1]),
        round3(ob[2] + dz),
        round3(ob[3] + dx),
        round3(ob[4]),
        round3(ob[5] + dz),
      ];
      const oRy = origRyOf(map, id);
      if (Math.abs(oRy) > 1e-6) cloned.ry = oRy;
      else delete cloned.ry;
      idToLocal.set(id, newBoxes.length);
      newBoxes.push(cloned);
    }
    if (!newBoxes.length) return false;

    const newProps = [];
    if (Array.isArray(map.props) && Array.isArray(map.__editorOrigProps) && Array.isArray(map.__editorPropOwner)) {
      const basePropCount = Number.isInteger(map.__editorBasePropCount) ? map.__editorBasePropCount : map.__editorOrigProps.length;
      for (let pi = 0; pi < basePropCount; pi++) {
        const owner = map.__editorPropOwner[pi];
        if (!idToLocal.has(owner)) continue;
        const srcProp = map.__editorOrigProps[pi];
        if (!srcProp) continue;
        const pClone = JSON.parse(JSON.stringify(srcProp));
        delete pClone.editorGone;
        if ('x' in pClone && Number.isFinite(pClone.x)) pClone.x = round3(pClone.x + dx);
        if ('z' in pClone && Number.isFinite(pClone.z)) pClone.z = round3(pClone.z + dz);
        if ('z0' in pClone && Number.isFinite(pClone.z0)) pClone.z0 = round3(pClone.z0 + dz);
        if ('z1' in pClone && Number.isFinite(pClone.z1)) pClone.z1 = round3(pClone.z1 + dz);
        newProps.push({ ownerLocal: idToLocal.get(owner), prop: pClone });
      }
    }

    if (!Array.isArray(edits.added)) edits.added = [];
    const addId = 'a' + Date.now().toString(36) + '_' + (edits.added.length + 1);
    const entry = {
      id: addId,
      name: item.name,
      boxes: newBoxes,
      props: newProps,
    };

    const prevSel = cloneSelectionRef(selected);
    edits.added.push(entry);
    const addedGrp = appendAddedEntryToMap(map, entry);
    if (!addedGrp) {
      edits.added.pop();
      return false;
    }

    groupCache = null;
    pushUndo({
      kind: 'add',
      addId,
      boxIds: [...addedGrp.boxIds],
      propCount: addedGrp.propCount,
      name: item.name,
      sel: prevSel,
    });

    saveStorage(false);
    syncNuketownProps(map);
    const wg = ctx.rebuildSkylineWorld();
    onMapLoaded(map, wg);
    addPickerOpen = false;
    selectByRef('box', addedGrp.boxIds[0], '+y', false);
    if (showHidden) rebuildHiddenWireframes();
    setNotice(item.name + ' adicionado (' + addedGrp.boxIds.length + ' peças)');
    renderUi();
    return true;
  }

  // ---------- Duplicar (Ctrl/Cmd + D) ----------
  // Copia o objeto selecionado (caixa, rampa, vidro, colisor, grupo; no Skyline também peças GLB)
  // para edits.added, levemente deslocado, e seleciona a cópia. Undo usa o mesmo caminho de "add".
  function duplicateSelected() {
    const map = ctx.getCurrentMap();
    if (!map || !isEditableMap(map)) return false;
    if (!selected) { setNotice('Selecione um objeto para duplicar'); return false; }
    ensureOrigBoxes(map);
    const sky = glbOpsOn(map);
    const members = selectedMembers();
    const ids = [...new Set(members.filter((m) => m.kind === 'box').map((m) => m.id))]
      .filter((id) => map.boxes[id] && !map.boxes[id].editorDeleted && validBox(map.boxes[id].b));
    const glbIds = sky
      ? [...new Set(members.filter((m) => m.kind === 'glb').map((m) => m.id))].filter((id) => !glbDeleted(id) && glbInfoOf(id))
      : [];
    const skippedGlb = !sky && members.some((m) => m.kind === 'glb');
    if (!ids.length && !glbIds.length) {
      setNotice(skippedGlb ? 'Peça GLB não pode ser duplicada neste mapa' : 'Selecione um objeto para duplicar');
      return false;
    }
    const curBoxes = ids.map((id) => map.boxes[id].b);
    const glbBoxes = glbIds.map((id) => getMemberBox('glb', id)).filter(Boolean);
    const u = unionBoxes([...curBoxes, ...glbBoxes]);
    if (!u) return false;
    const sx = u[3] - u[0], sz = u[5] - u[2];
    // Desloca um pouco mais que o tamanho do objeto (mín. 0,5 m, máx. 3 m) para a cópia não nascer dentro do original.
    const dx = round3(Math.max(0.5, Math.min(3.0, sx + 0.4)));
    const dz = round3(Math.max(0.5, Math.min(3.0, sz + 0.4)));

    const newBoxes = [];
    const idToLocal = new Map();
    for (const id of ids) {
      const src = map.boxes[id];
      const cloned = cloneBoxDef(src);
      const b = src.b;
      cloned.b = [round3(b[0] + dx), round3(b[1]), round3(b[2] + dz), round3(b[3] + dx), round3(b[4]), round3(b[5] + dz)];
      const ry = boxRy(src);
      if (Math.abs(ry) > 1e-6) cloned.ry = ry;
      else delete cloned.ry;
      idToLocal.set(id, newBoxes.length);
      newBoxes.push(cloned);
    }
    const newGlbs = [];
    for (const gid of glbIds) {
      const b = getMemberBox('glb', gid);
      if (!b) continue;
      const cloneMap = genericGlbOn(map) ? genericClones : skylineClones;
      const srcId = isCloneId(gid) ? (cloneMap.get(gid) || {}).srcId : gid;
      if (!srcId || !glbOriginals.get(srcId)) continue;
      newGlbs.push({
        srcId,
        b: [round3(b[0] + dx), round3(b[1]), round3(b[2] + dz), round3(b[3] + dx), round3(b[4]), round3(b[5] + dz)],
        ry: glbRyOf(gid),
      });
    }
    if (!newBoxes.length && !newGlbs.length) return false;

    const newProps = [];
    if (nukeStyle(map) && Array.isArray(map.props) && Array.isArray(map.__editorPropOwner)) {
      for (let pi = 0; pi < map.props.length; pi++) {
        const owner = map.__editorPropOwner[pi];
        if (!idToLocal.has(owner)) continue;
        const srcProp = map.props[pi];
        if (!srcProp || srcProp.editorGone) continue;
        const pClone = JSON.parse(JSON.stringify(srcProp));
        delete pClone.editorGone;
        if ('x' in pClone && Number.isFinite(pClone.x)) pClone.x = round3(pClone.x + dx);
        if ('z' in pClone && Number.isFinite(pClone.z)) pClone.z = round3(pClone.z + dz);
        if ('x0' in pClone && Number.isFinite(pClone.x0)) pClone.x0 = round3(pClone.x0 + dx);
        if ('x1' in pClone && Number.isFinite(pClone.x1)) pClone.x1 = round3(pClone.x1 + dx);
        if ('z0' in pClone && Number.isFinite(pClone.z0)) pClone.z0 = round3(pClone.z0 + dz);
        if ('z1' in pClone && Number.isFinite(pClone.z1)) pClone.z1 = round3(pClone.z1 + dz);
        newProps.push({ ownerLocal: idToLocal.get(owner), prop: pClone });
      }
    }

    if (!Array.isArray(edits.added)) edits.added = [];
    const addId = 'd' + Date.now().toString(36) + '_' + (edits.added.length + 1);
    const baseName = selected.kind === 'group' ? String(selected.label || 'Objeto').replace(/ \(\d+ peças\)$/, '') : (selected.label || 'Objeto');
    const entry = { id: addId, name: baseName + ' (cópia)', boxes: newBoxes, props: newProps };
    if (sky && newGlbs.length) entry.glbs = newGlbs;
    const prevSel = cloneSelectionRef(selected);
    edits.added.push(entry);
    const addedGrp = appendAddedEntryToMap(map, entry);
    if (!addedGrp) {
      edits.added.pop();
      setNotice('Não deu para duplicar este objeto');
      return false;
    }
    groupCache = null;
    pushUndo({
      kind: 'add',
      addId,
      boxIds: [...addedGrp.boxIds],
      glbIds: [...(addedGrp.glbIds || [])],
      propCount: addedGrp.propCount || 0,
      name: 'Cópia',
      sel: prevSel,
    });
    saveStorage(false);
    if (nukeStyle(map)) syncNuketownProps(map);
    const wg = ctx.rebuildSkylineWorld();
    onMapLoaded(map, wg);
    if (addedGrp.boxIds.length) selectByRef('box', addedGrp.boxIds[0], '+y', false);
    else if (addedGrp.glbIds && addedGrp.glbIds.length) {
      // Os modelos GLB remontam de forma assíncrona depois do rebuild: seleciona a cópia quando ela existir.
      const wantId = addedGrp.glbIds[0];
      if (!selectByRef('glb', wantId, '+y', false)) pendingGlbSelect = wantId;
    }
    if (showHidden) rebuildHiddenWireframes();
    const pieces = addedGrp.boxIds.length + (addedGrp.glbIds || []).length;
    setNotice('Objeto duplicado (' + pieces + (pieces === 1 ? ' peça' : ' peças') + ') · mova a cópia com as setas');
    renderUi();
    return true;
  }

  function propPoint(pr) {
    if (!pr) return null;
    if (pr.t === 'decal') return null;
    if (Number.isFinite(pr.x) && Number.isFinite(pr.z)) return [pr.x, pr.z, Number.isFinite(pr.y) ? pr.y : 0];
    if (Number.isFinite(pr.x) && Number.isFinite(pr.z0) && Number.isFinite(pr.z1)) return [pr.x, (pr.z0 + pr.z1) * 0.5, Number.isFinite(pr.y) ? pr.y : 0];
    return null;
  }

  function pointInOrientedBox(x, y, z, b, ry, pad) {
    if (y < b[1] - pad || y > b[4] + pad) return false;
    const cx = (b[0] + b[3]) * 0.5, cz = (b[2] + b[5]) * 0.5;
    const [lx, lz] = invRotY(x - cx, z - cz, ry || 0);
    return Math.abs(lx) <= (b[3] - b[0]) * 0.5 + pad && Math.abs(lz) <= (b[5] - b[2]) * 0.5 + pad;
  }

  function syncNuketownProps(map) {
    if (!map || !nukeStyle(map) || !Array.isArray(map.props) || !map.__editorOrigProps || !origBoxes) return;
    const origProps = map.__editorOrigProps;
    if (!map.__editorPropOwner || map.__editorPropOwner.length !== origProps.length) {
      const owners = [];
      for (let pi = 0; pi < origProps.length; pi++) {
        const pt = propPoint(origProps[pi]);
        if (!pt) { owners.push(-1); continue; }
        let best = -1, bestVol = Infinity;
        for (let i = 0; i < origBoxes.length; i++) {
          const b = origBoxes[i];
          if (!b) continue;
          const vol = Math.max(0.001, (b[3] - b[0]) * (b[4] - b[1]) * (b[5] - b[2]));
          if (vol >= bestVol) continue;
          if (pointInOrientedBox(pt[0], pt[2], pt[1], b, boxRy(map.boxes[i]), 0.45)) {
            best = i; bestVol = vol;
          }
        }
        owners.push(best);
      }
      map.__editorPropOwner = owners;
    }
    for (let pi = 0; pi < map.props.length; pi++) {
      const src = origProps[pi];
      const dst = map.props[pi];
      const owner = map.__editorPropOwner[pi];
      if (dst) dst.editorGone = owner >= 0 && !!(map.boxes[owner] && map.boxes[owner].editorDeleted);
      if (!src || !dst || owner < 0 || !origBoxes[owner] || !map.boxes[owner]) {
        if (src && dst) {
          if ('x' in src) dst.x = src.x;
          if ('y' in src) dst.y = src.y;
          if ('z' in src) dst.z = src.z;
          if ('z0' in src) dst.z0 = src.z0;
          if ('z1' in src) dst.z1 = src.z1;
        }
        continue;
      }
      const ob = origBoxes[owner], nb = map.boxes[owner].b;
      const ocx = (ob[0] + ob[3]) * 0.5, ocz = (ob[2] + ob[5]) * 0.5;
      const ncx = (nb[0] + nb[3]) * 0.5, ncz = (nb[2] + nb[5]) * 0.5;
      const dy = (nb[1] + nb[4]) * 0.5 - (ob[1] + ob[4]) * 0.5;
      const delta = boxRy(map.boxes[owner]) - origRyOf(map, owner);
      const place = (x, z) => {
        const [rx, rz] = rotY(x - ocx, z - ocz, delta);
        return [ncx + rx, ncz + rz];
      };
      if ('x' in src && 'z' in src) {
        const [px, pz] = place(src.x, src.z);
        dst.x = px; dst.z = pz;
      } else if ('x' in src && 'z0' in src && 'z1' in src) {
        const mid = (src.z0 + src.z1) * 0.5;
        const half = (src.z1 - src.z0) * 0.5;
        const [px, pz] = place(src.x, mid);
        dst.x = px;
        dst.z0 = pz - half;
        dst.z1 = pz + half;
      } else {
        const dx = ncx - ocx, dz = ncz - ocz;
        if ('x' in src) dst.x = src.x + dx;
        if ('z' in src) dst.z = src.z + dz;
        if ('z0' in src) dst.z0 = src.z0 + dz;
        if ('z1' in src) dst.z1 = src.z1 + dz;
      }
      if ('y' in src) dst.y = src.y + dy;
      if ('rot' in src) dst.rot = src.rot + delta;
    }
  }


  // ---------- Mapas novos: peças GLB por instância de modelo ----------
  // id estável: "<mapId>:model:<índice em map.models>" (modelo com partes juntadas ou de parte única)
  // ou "<mapId>:model:<índice>:part:<parte>" (modelo com partes separadas, ex.: Templo do Torrezão).
  // Cópias adicionadas/duplicadas: "add:<addId>:<k>" (mesmo esquema do Skyline antigo).
  const GENERIC_GLB_MAPS = new Set(['babylon', 'shipment', 'crossroads-strike', 'raid', 'mansao2']);
  let genericPieces = new Map(); // id -> { id, mi, part, slots:[{mesh, inst, orig}], origBox, file }
  let genericClones = new Map(); // cloneId -> { id, srcId, slots:[{mesh, inst:0, orig}], baseBox, origBox }
  let genericHolder = null;
  let genericEdgesHidden = false;
  let pendingGlbSelect = null;

  function genericGlbOn(map) {
    return !!(map && GENERIC_GLB_MAPS.has(map.id) && Array.isArray(map.models) && map.models.length);
  }
  function glbOpsOn(map) { return isSkylineMap(map) || genericGlbOn(map); }
  function isGenericGlbId(id) { return typeof id === 'string' && (id.includes(':model:') || (isCloneId(id) && genericClones.has(id))); }

  function modelSetKey(m) {
    return m.src + '|' + JSON.stringify(m.tint || {}) + '|' + (m.edges === false ? 0 : 1) + (m.shadow === false ? '|ns' : '');
  }
  function modelPlaceMatrix(m) {
    const s = m.scale ?? 1;
    const sv = Array.isArray(s) ? new THREE.Vector3(s[0], s[1], s[2]) : new THREE.Vector3(s, s, s);
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, m.rot || 0, 0));
    return new THREE.Matrix4().compose(new THREE.Vector3(m.x, m.y || 0, m.z), q, sv);
  }
  function matClose(a, b, eps = 2e-3) {
    for (let i = 0; i < 16; i++) if (Math.abs(a.elements[i] - b.elements[i]) > eps) return false;
    return true;
  }

  function buildGenericPieces(map, holder) {
    genericPieces = new Map();
    if (!holder || !map || !Array.isArray(map.models)) return;
    const sets = new Map();
    map.models.forEach((m, mi) => {
      if (!m || !m.src) return;
      const k = modelSetKey(m);
      if (!sets.has(k)) sets.set(k, []);
      sets.get(k).push(mi);
    });
    const meshes = holder.children.filter((c) => c.isInstancedMesh && c.name && c.name.startsWith('modelo:') && !c.userData.editorClone);
    const used = new Set();
    const tmp = new THREE.Matrix4();
    for (const idxs of sets.values()) {
      const file = String(map.models[idxs[0]].src).split('/').pop();
      const cands = meshes.filter((c) => !used.has(c) && c.name === 'modelo:' + file && c.count === idxs.length);
      if (!cands.length) continue;
      // Vários conjuntos com o mesmo arquivo e o mesmo tamanho (ex.: tint diferente): casa pela matriz de colocação.
      const byFile = [...sets.values()].filter((o) => String(map.models[o[0]].src).split('/').pop() === file && o.length === idxs.length);
      let chosen = cands;
      // Partes juntadas (mergeModelParts) usam material com cor por vértice; partes separadas não.
      const isMerged = cands.every((c) => c.geometry && c.geometry.attributes.color);
      if (isMerged && byFile.length > 1 && cands.length > 1) {
        const merged = cands;
        if (merged.length >= 1) {
          const want = idxs.map((mi) => modelPlaceMatrix(map.models[mi]));
          const score = (c) => {
            let s = 0;
            for (let i = 0; i < idxs.length; i++) { c.getMatrixAt(i, tmp); if (matClose(tmp, want[i])) s++; }
            return s;
          };
          chosen = [merged.slice().sort((a, b) => score(b) - score(a))[0]];
        }
      }
      for (const c of chosen) used.add(c);
      const multiPart = chosen.length > 1;
      idxs.forEach((mi, inst) => {
        chosen.forEach((mesh, part) => {
          const orig = new THREE.Matrix4();
          mesh.getMatrixAt(inst, orig);
          const id = map.id + ':model:' + mi + (multiPart ? ':part:' + part : '');
          genericPieces.set(id, {
            id, mi, part: multiPart ? part : -1, file,
            slots: [{ mesh, inst, orig }],
            origBox: computeInstancedWorldBox(mesh, orig),
          });
        });
      });
    }
  }

  function genericInfoOf(id) {
    if (isCloneId(id)) return genericClones.get(id) || null;
    return genericPieces.get(id) || null;
  }

  function genericMatrixForSlot(id, slot) {
    const info = genericInfoOf(id);
    if (!info) return null;
    const saved = edits.glbs[id];
    const cur = validGlbBox(saved) ? saved : info.origBox;
    let m;
    if (isCloneId(id)) {
      const src = genericPieces.get(info.srcId);
      if (!src) return null;
      const dx = (info.baseBox[0] + info.baseBox[3]) * 0.5 - (src.origBox[0] + src.origBox[3]) * 0.5;
      const dy = (info.baseBox[1] + info.baseBox[4]) * 0.5 - (src.origBox[1] + src.origBox[4]) * 0.5;
      const dz = (info.baseBox[2] + info.baseBox[5]) * 0.5 - (src.origBox[2] + src.origBox[5]) * 0.5;
      m = new THREE.Matrix4().makeTranslation(dx, dy, dz).multiply(slot.orig);
      if (validGlbBox(saved) && !boxesEqual(saved, info.baseBox)) m = computeGlbDeltaMatrix(info.baseBox, saved).multiply(m);
    } else {
      m = slot.orig.clone();
      if (validGlbBox(saved) && !boxesEqual(saved, info.origBox)) m = computeGlbDeltaMatrix(info.origBox, saved).multiply(m);
    }
    const ry = glbRyOf(id);
    if (ry) {
      const cx = (cur[0] + cur[3]) * 0.5, cz = (cur[2] + cur[5]) * 0.5;
      const R = new THREE.Matrix4().makeTranslation(cx, 0, cz)
        .multiply(new THREE.Matrix4().makeRotationY(ry))
        .multiply(new THREE.Matrix4().makeTranslation(-cx, 0, -cz));
      m = R.multiply(m);
    }
    return m;
  }

  function refreshGenericPiece(id) {
    const info = genericInfoOf(id);
    if (!info) return;
    const gone = glbDeleted(id);
    const touched = new Set();
    for (const slot of info.slots) {
      if (gone) slot.mesh.setMatrixAt(slot.inst, new THREE.Matrix4().makeScale(0, 0, 0));
      else {
        const m = genericMatrixForSlot(id, slot);
        if (m) slot.mesh.setMatrixAt(slot.inst, m);
      }
      touched.add(slot.mesh);
    }
    for (const mesh of touched) { mesh.instanceMatrix.needsUpdate = true; mesh.computeBoundingSphere(); }
  }

  function clearGenericClones() {
    for (const c of genericClones.values()) for (const s of c.slots) if (s.mesh && s.mesh.parent) s.mesh.parent.remove(s.mesh);
    genericClones = new Map();
  }

  function syncGenericClones(map, holder) {
    clearGenericClones();
    const list = Array.isArray(edits.added) ? edits.added : [];
    for (const entry of list) {
      if (!entry || !Array.isArray(entry.glbs)) continue;
      entry.glbs.forEach((g, k) => {
        if (!g || !g.srcId || !validGlbBox(g.b)) return;
        const srcId = genericPieces.has(g.srcId) ? g.srcId : null;
        const src = srcId ? genericPieces.get(srcId) : null;
        if (!src) return;
        const slots = src.slots.map((s) => {
          const mesh = new THREE.InstancedMesh(s.mesh.geometry, s.mesh.material, 1);
          mesh.name = 'editorClone:' + srcId;
          mesh.userData.editorClone = true;
          mesh.userData.sharedRes = true;
          mesh.raycast = () => {};
          mesh.frustumCulled = false;
          mesh.castShadow = s.mesh.castShadow;
          mesh.receiveShadow = s.mesh.receiveShadow;
          mesh.setMatrixAt(0, s.orig);
          holder.add(mesh);
          return { mesh, inst: 0, orig: s.orig.clone() };
        });
        const id = 'add:' + entry.id + ':' + k;
        genericClones.set(id, { id, addId: entry.id, k, srcId, slots, baseBox: g.b.map(round3), origBox: g.b.map(round3) });
      });
    }
  }

  function applyGenericGlbs(map, worldGroup) {
    const holder = worldGroup && worldGroup.getObjectByName('blockModels');
    glbOriginals = new Map();
    if (!holder) { genericPieces = new Map(); return; }
    if (genericHolder !== holder) { genericClones = new Map(); genericHolder = holder; genericEdgesHidden = false; }
    buildGenericPieces(map, holder);
    syncGenericClones(map, holder);
    for (const [id, p] of genericPieces) {
      glbOriginals.set(id, { origMatrix: p.slots[0].orig.clone(), origBox: p.origBox.slice(), generic: true });
      refreshGenericPiece(id);
    }
    for (const id of genericClones.keys()) refreshGenericPiece(id);
    // Contornos são uma LineSegments única com tudo assado: se alguma peça GLB mudou, esconde para não ficar contorno fantasma.
    const edited = Object.keys(edits.glbs || {}).length || Object.keys(edits.deletedGlbs || {}).length || Object.keys(edits.glbRys || {}).length || genericClones.size;
    for (const ch of holder.children) {
      if (!ch.isLineSegments) continue;
      if (edited) { ch.visible = false; genericEdgesHidden = true; }
      else if (genericEdgesHidden) { ch.visible = true; }
    }
    if (!edited) genericEdgesHidden = false;
    groupCache = null;
  }

  function collectGlbParts(worldGroup) {
    const parts = new Map();
    if (!worldGroup) return parts;
    const holder = worldGroup.getObjectByName('blockModels');
    if (!holder) return parts;
    const counts = new Map();
    for (const ch of holder.children) {
      if (!ch.isInstancedMesh || !ch.name || !ch.name.startsWith('modelo:')) continue;
      const src = ch.name.slice('modelo:'.length);
      const n = counts.get(src) || 0;
      counts.set(src, n + 1);
      const id = src + '#' + n;
      parts.set(id, { id, src, index: n, mesh: ch });
    }
    return parts;
  }

  function applySavedGlbs(worldGroup) {
    if (!worldGroup) return;
    const curMapG = ctx.getCurrentMap();
    if (genericGlbOn(curMapG)) {
      applyGenericGlbs(curMapG, worldGroup);
      if (pendingGlbSelect) {
        const want = pendingGlbSelect;
        pendingGlbSelect = null;
        selectByRef('glb', want, '+y', false);
      }
      if (skylineClones.size) clearSkylineClones();
      if (selected && selected.kind === 'group' && selected.primary) {
        const refreshed = findGroupFor(selected.primary.kind, selected.primary.id);
        if (refreshed) {
          selected.members = refreshed.members;
          selected.boxCount = refreshed.boxIds.length;
          selected.glbCount = refreshed.glbIds.length;
          selected.label = refreshed.name + ' (' + refreshed.members.length + ' peças)';
        }
      }
      return;
    }
    const parts = collectGlbParts(worldGroup);
    if (!parts.size) return;
    glbOriginals = new Map();
    let anyEdited = false;
    const sky = isSkylineMap(ctx.getCurrentMap());
    for (const [id, info] of parts) {
      const origMat = new THREE.Matrix4();
      info.mesh.getMatrixAt(0, origMat);
      const origBox = computeInstancedWorldBox(info.mesh, origMat);
      glbOriginals.set(id, { origMatrix: origMat.clone(), origBox });
      const saved = edits.glbs[id];
      const extra = sky && (Math.abs(glbRyOf(id)) > 1e-6 || glbDeleted(id));
      if (sky) {
        info.mesh.visible = true;
        if ((validBox(saved) && !boxesEqual(saved, origBox)) || extra) {
          refreshGlbMesh(id, parts);
          anyEdited = true;
        } else {
          info.mesh.setMatrixAt(0, origMat);
          info.mesh.instanceMatrix.needsUpdate = true;
        }
        continue;
      }
      if (validBox(saved) && !boxesEqual(saved, origBox)) {
        const delta = computeGlbDeltaMatrix(origBox, saved);
        const finalMat = delta.multiply(origMat);
        info.mesh.setMatrixAt(0, finalMat);
        info.mesh.instanceMatrix.needsUpdate = true;
        info.mesh.computeBoundingSphere();
        anyEdited = true;
      }
    }
    if (sky) {
      syncSkylineClones(worldGroup);
      if (skylineClones.size) anyEdited = true;
    } else if (skylineClones.size) {
      clearSkylineClones();
    }
    groupCache = null;
    if (selected && selected.kind === 'group' && selected.primary) {
      const refreshed = findGroupFor(selected.primary.kind, selected.primary.id);
      if (refreshed) {
        selected.members = refreshed.members;
        selected.boxCount = refreshed.boxIds.length;
        selected.glbCount = refreshed.glbIds.length;
        selected.label = refreshed.name + ' (' + refreshed.members.length + ' peças)';
      }
    }
    if (anyEdited) rebuildGlbEdges(worldGroup);
  }

  function rebuildGlbEdges(worldGroup) {
    const holder = worldGroup && worldGroup.getObjectByName('blockModels');
    if (!holder) return;
    const oldLines = holder.children.filter((c) => c.isLineSegments);
    for (const l of oldLines) {
      holder.remove(l);
      if (l.geometry) l.geometry.dispose();
      if (l.material) l.material.dispose();
    }
    const chunks = [];
    const v = new THREE.Vector3();
    for (const ch of holder.children) {
      if (!ch.isInstancedMesh || ch.name !== 'modelo:skyline-arch.glb') continue;
      const eg = new THREE.EdgesGeometry(ch.geometry, 30);
      const src = eg.attributes.position.array;
      const out = new Float32Array(src.length);
      ch.getMatrixAt(0, _mat);
      for (let i = 0; i < src.length; i += 3) {
        v.set(src[i], src[i + 1], src[i + 2]).applyMatrix4(_mat);
        out[i] = v.x; out[i + 1] = v.y; out[i + 2] = v.z;
      }
      chunks.push(out);
      eg.dispose();
    }
    if (chunks.length) {
      let total = 0; for (const a of chunks) total += a.length;
      const arr = new Float32Array(total);
      let off = 0; for (const a of chunks) { arr.set(a, off); off += a.length; }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
      const lines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0x2a1410 }));
      lines.raycast = () => {};
      holder.add(lines);
    }
  }

  function onMapLoaded(map, worldGroup) {
    if (!map || !isEditableMap(map)) {
      if (active) setActive(false);
      return;
    }
    ensureOrigBoxes(map);
    const p = worldGroup && worldGroup.userData && worldGroup.userData.modelsReady;
    if (p && typeof p.then === 'function') {
      p.then(() => {
        if (ctx.getWorldGroup() === worldGroup) {
          applySavedGlbs(worldGroup);
          updateOverlay();
          renderUi();
        }
      });
    } else {
      applySavedGlbs(worldGroup);
    }
  }

  function getMemberBox(kind, id) {
    const map = ctx.getCurrentMap();
    if (!map || !isEditableMap(map)) return null;
    if (kind === 'box') {
      const o = map.boxes[id];
      return o ? [...o.b] : null;
    }
    if (kind === 'glb') {
      const orig = glbInfoOf(id);
      if (!orig) return null;
      return edits.glbs[id] ? [...edits.glbs[id]] : [...orig.origBox];
    }
    return null;
  }

  function getMemberOrigBox(kind, id) {
    if (kind === 'box') return origBoxes && origBoxes[id] ? [...origBoxes[id]] : null;
    if (kind === 'glb') {
      const orig = glbInfoOf(id);
      return orig ? [...orig.origBox] : null;
    }
    return null;
  }

  function getSelectedBox() {
    if (!selected) return null;
    if (selected.kind === 'group') {
      const boxes = [];
      for (const m of selected.members) {
        const mb = getMemberBox(m.kind, m.id);
        if (mb) boxes.push(mb);
      }
      return unionBoxes(boxes);
    }
    return getMemberBox(selected.kind, selected.id);
  }

  function getSelectedOrigBox() {
    if (!selected) return null;
    if (selected.kind === 'group') {
      const boxes = [];
      for (const m of selected.members) {
        const mb = getMemberOrigBox(m.kind, m.id);
        if (mb) boxes.push(mb);
      }
      return unionBoxes(boxes);
    }
    return getMemberOrigBox(selected.kind, selected.id);
  }

  function cloneSelectionRef(sel) {
    if (!sel) return null;
    if (sel.kind === 'group') {
      return { kind: 'group', primary: sel.primary ? { ...sel.primary } : null, face: sel.face || '+y' };
    }
    return { kind: sel.kind, id: sel.id, face: sel.face || '+y' };
  }

  function commitBatch(items, recordUndo = true) {
    const map = ctx.getCurrentMap();
    if (!map || !isEditableMap(map) || !Array.isArray(items) || !items.length) return false;

    const changed = [];
    let anyBox = false;
    let anyGlb = false;

    for (const it of items) {
      const clean = it.next.map(round3);
      if (!(it.kind === 'glb' && genericGlbOn(map) ? validGlbBox(clean) : validBox(clean))) return false;
      const prev = getMemberBox(it.kind, it.id);
      if (!prev) continue;
      if (boxesEqual(prev, clean)) continue;
      changed.push({ kind: it.kind, id: it.id, prev, next: clean });
      if (it.kind === 'box') anyBox = true;
      else if (it.kind === 'glb') anyGlb = true;
    }

    if (!changed.length) return false;

    if (recordUndo) {
      pushUndo({
        kind: 'batch',
        items: changed.map((c) => ({ kind: c.kind, id: c.id, prev: [...c.prev], next: [...c.next] })),
        sel: cloneSelectionRef(selected),
      });
    }

    for (const c of changed) {
      if (c.kind === 'box') {
        const o = map.boxes[c.id];
        if (!o) continue;
        o.b = [...c.next];
        const orig = origBoxes && origBoxes[c.id];
        if (orig && boxesEqual(c.next, orig)) delete edits.boxes[String(c.id)];
        else edits.boxes[String(c.id)] = [...c.next];
      } else if (c.kind === 'glb') {
        const orig = glbInfoOf(c.id);
        if (!orig) continue;
        if (boxesEqual(c.next, orig.origBox)) delete edits.glbs[c.id];
        else edits.glbs[c.id] = [...c.next];
      }
    }

    saveStorage(false);

    if (anyBox) {
      if (nukeStyle(map)) syncNuketownProps(map);
      const wg = ctx.rebuildSkylineWorld();
      onMapLoaded(map, wg);
      if (showHidden) rebuildHiddenWireframes();
    } else if (anyGlb) {
      const wg = ctx.getWorldGroup();
      if (genericGlbOn(map)) {
        for (const c of changed) {
          if (c.kind === 'glb') refreshGenericPiece(c.id);
        }
        updateOverlay();
        renderUi();
        return true;
      }
      const parts = collectGlbParts(wg);
      for (const c of changed) {
        if (c.kind !== 'glb') continue;
        const orig = glbOriginals.get(c.id);
        const info = parts.get(c.id);
        if (!orig || !info) continue;
        const delta = computeGlbDeltaMatrix(orig.origBox, c.next);
        const finalMat = delta.multiply(orig.origMatrix);
        info.mesh.setMatrixAt(0, finalMat);
        info.mesh.instanceMatrix.needsUpdate = true;
        info.mesh.computeBoundingSphere();
      }
      if (isSkylineMap(map)) {
        for (const c of changed) {
          if (c.kind !== 'glb') continue;
          if (isCloneId(c.id) || Math.abs(glbRyOf(c.id)) > 1e-6) refreshGlbMesh(c.id, parts);
        }
      }
      rebuildGlbEdges(wg);
    }

    updateOverlay();
    renderUi();
    return true;
  }

  function commitBoxValue(kind, id, newBox, recordUndo = true) {
    return commitBatch([{ kind, id, next: newBox }], recordUndo);
  }

  function pushUndo(entry) {
    undoStack.push(entry);
    if (undoStack.length > MAX_UNDO) undoStack.shift();
  }

  function restoreSelectionRef(selRef) {
    if (!selRef) return;
    if (selRef.kind === 'group' && selRef.primary) {
      selectByRef(selRef.primary.kind, selRef.primary.id, selRef.face, false);
    } else if (selRef.kind === 'box' || selRef.kind === 'glb') {
      selectByRef(selRef.kind, selRef.id, selRef.face, true);
    }
  }

  function undo() {
    if (!undoStack.length) { setNotice('Nada para desfazer'); return false; }
    const last = undoStack.pop();
    if (last.kind === 'rotate') {
      const map = ctx.getCurrentMap();
      if (!map) return false;
      for (const it of last.items) {
        const o = map.boxes[it.id];
        if (!o) continue;
        o.b = [...it.b];
        o.ry = it.ry;
        const orig = origBoxes && origBoxes[it.id];
        if (orig && boxesEqual(o.b, orig)) delete edits.boxes[String(it.id)];
        else edits.boxes[String(it.id)] = [...o.b];
        rememberRy(map, it.id);
      }
      for (const it of last.glbItems || []) {
        const info = glbInfoOf(it.id);
        if (!info || !it.b) continue;
        if (boxesEqual(it.b, info.origBox)) delete edits.glbs[it.id];
        else edits.glbs[it.id] = [...it.b];
        rememberGlbRy(it.id, it.ry);
      }
      saveStorage(false);
      if (nukeStyle(map)) syncNuketownProps(map);
      const wg = ctx.rebuildSkylineWorld();
      onMapLoaded(map, wg);
      if (last.sel) restoreSelectionRef(last.sel);
      updateOverlay();
      renderUi();
      setNotice('Giro desfeito');
      return true;
    }
    if (last.kind === 'add') {
      const map = ctx.getCurrentMap();
      if (!map || !isEditableMap(map)) return false;
      const list = Array.isArray(edits.added) ? edits.added : [];
      const lastAdded = list.length ? list[list.length - 1] : null;
      if (lastAdded && lastAdded.id === last.addId) {
        list.pop();
        for (const id of last.boxIds) {
          delete edits.boxes[String(id)];
          if (edits.rys) delete edits.rys[String(id)];
          if (edits.deleted) delete edits.deleted[String(id)];
        }
        for (const id of last.glbIds || []) {
          delete edits.glbs[id];
          if (edits.glbRys) delete edits.glbRys[id];
          if (edits.deletedGlbs) delete edits.deletedGlbs[id];
        }
        const nBoxes = last.boxIds.length;
        if (nBoxes > 0) {
          map.boxes.splice(map.boxes.length - nBoxes, nBoxes);
          map.__editorOrigBoxes.splice(map.__editorOrigBoxes.length - nBoxes, nBoxes);
          map.__editorOrigRy.splice(map.__editorOrigRy.length - nBoxes, nBoxes);
        }
        const nProps = last.propCount || 0;
        if (nProps > 0 && Array.isArray(map.props)) {
          map.props.splice(map.props.length - nProps, nProps);
          if (map.__editorOrigProps) map.__editorOrigProps.splice(map.__editorOrigProps.length - nProps, nProps);
          if (map.__editorPropOwner) map.__editorPropOwner.splice(map.__editorPropOwner.length - nProps, nProps);
        }
        if (Array.isArray(map.__editorAddedGroups) && map.__editorAddedGroups.length) {
          map.__editorAddedGroups.pop();
        }
        groupCache = null;
      } else {
        if (!edits.deleted) edits.deleted = {};
        for (const id of last.boxIds) {
          edits.deleted[String(id)] = true;
          if (map.boxes[id]) map.boxes[id].editorDeleted = true;
        }
        if (!edits.deletedGlbs) edits.deletedGlbs = {};
        for (const id of last.glbIds || []) edits.deletedGlbs[id] = true;
      }
      saveStorage(false);
      if (nukeStyle(map)) syncNuketownProps(map);
      const wg = ctx.rebuildSkylineWorld();
      onMapLoaded(map, wg);
      selected = null;
      if (last.sel) restoreSelectionRef(last.sel);
      updateOverlay();
      if (showHidden) rebuildHiddenWireframes();
      setNotice((last.name || 'Objeto') + ' removido (desfeito)');
      renderUi();
      return true;
    }
    if (last.kind === 'delete') {
      const ok = restoreDeleted(last.ids, last.glbIds || []);
      if (ok) {
        if (last.sel) restoreSelectionRef(last.sel);
        setNotice('Objeto apagado restaurado');
      }
      return ok;
    }
    if (last.kind === 'batch') {
      const ok = commitBatch(last.items.map((it) => ({ kind: it.kind, id: it.id, next: it.prev })), false);
      if (ok) {
        if (last.sel) restoreSelectionRef(last.sel);
        setNotice(last.items.length > 1
          ? 'Último ajuste desfeito (' + last.items.length + ' peças)'
          : 'Último ajuste desfeito');
      }
      return ok;
    }
    const ok = commitBoxValue(last.kind, last.id, last.prev, false);
    if (ok) {
      if (!selected || selected.kind !== last.kind || selected.id !== last.id) {
        selectByRef(last.kind, last.id, '+y', true);
      }
      setNotice('Último ajuste desfeito');
    }
    return ok;
  }

  function resetSelected() {
    const mapNow = ctx.getCurrentMap();
    if (mapNow && isEditableMap(mapNow) && selected) {
      const ids = selectedBoxIds();
      for (const id of ids) {
        if (!mapNow.boxes[id]) continue;
        mapNow.boxes[id].ry = origRyOf(mapNow, id);
        rememberRy(mapNow, id);
      }
      if (glbOpsOn(mapNow)) {
        for (const m of selectedMembers()) {
          if (m.kind === 'glb') rememberGlbRy(m.id, 0);
        }
      }
    }
    if (!selected) return false;
    if (selected.kind === 'group') {
      const items = [];
      for (const m of selected.members) {
        const orig = getMemberOrigBox(m.kind, m.id);
        if (orig) items.push({ kind: m.kind, id: m.id, next: orig });
      }
      const ok = commitBatch(items, true);
      if (!ok && mapNow && isEditableMap(mapNow)) {
        syncNuketownProps(mapNow);
        const wg = ctx.rebuildSkylineWorld();
        onMapLoaded(mapNow, wg);
        saveStorage(false);
        updateOverlay();
        renderUi();
      }
      if (ok) setNotice('Objeto restaurado ao original (' + items.length + ' peças)');
      else setNotice('Objeto já está no original');
      return ok;
    }
    const orig = getSelectedOrigBox();
    if (!orig) return false;
    const ok = commitBoxValue(selected.kind, selected.id, orig, true);
    if (!ok && mapNow && isEditableMap(mapNow)) {
      syncNuketownProps(mapNow);
      const wg = ctx.rebuildSkylineWorld();
      onMapLoaded(mapNow, wg);
      saveStorage(false);
      updateOverlay();
      renderUi();
    }
    if (ok) setNotice('Peça restaurada ao original');
    else setNotice('Peça já está no original');
    return ok;
  }

  function resetAll() {
    const map = ctx.getCurrentMap();
    if (!map || !isEditableMap(map)) return false;
    ensureOrigBoxes(map);
    edits = { v: 1, boxes: {}, glbs: {}, deleted: {}, rys: {}, added: [], deletedGlbs: {}, glbRys: {} };
    if (isEditableMap(map)) applyAddedObjects(map);
    for (let i = 0; i < map.boxes.length; i++) {
      if (origBoxes[i]) map.boxes[i].b = [...origBoxes[i]];
    }
    applySavedRys(map);
    applyDeletedFlags(map);
    selected = null;
    addPickerOpen = false;
    undoStack.length = 0;
    try { localStorage.removeItem(storageKeyFor(map)); } catch {}
    if (nukeStyle(map)) syncNuketownProps(map);
    const wg = ctx.rebuildSkylineWorld();
    onMapLoaded(map, wg);
    updateOverlay();
    if (showHidden) rebuildHiddenWireframes();
    resetArmed = false;
    setNotice('Mapa restaurado ao original');
    return true;
  }

  function computeTransformedGroupItems(axis, nextGroupMin, nextGroupMax, currentGroupBox) {
    const oldMin = currentGroupBox[axis];
    const oldMax = currentGroupBox[axis + 3];
    const oldSpan = Math.max(1e-4, oldMax - oldMin);
    const newSpan = Math.max(MIN_SIZE, nextGroupMax - nextGroupMin);
    const scale = newSpan / oldSpan;
    const isPureShift = Math.abs(scale - 1) < 1e-6;
    const delta = nextGroupMin - oldMin;

    const items = [];
    for (const m of selected.members) {
      const mb = getMemberBox(m.kind, m.id);
      if (!mb) continue;
      const nb = [...mb];
      if (isPureShift) {
        nb[axis] = mb[axis] + delta;
        nb[axis + 3] = mb[axis + 3] + delta;
      } else {
        let a = nextGroupMin + (mb[axis] - oldMin) * scale;
        let b = nextGroupMin + (mb[axis + 3] - oldMin) * scale;
        const minSpan = Math.min(MIN_SIZE, Math.max(0.006, mb[axis + 3] - mb[axis]));
        if (b - a < minSpan) {
          const mid = (a + b) * 0.5;
          a = mid - minSpan * 0.5;
          b = mid + minSpan * 0.5;
        }
        nb[axis] = a;
        nb[axis + 3] = b;
      }
      items.push({ kind: m.kind, id: m.id, next: nb });
    }
    return items;
  }

  function applyAdjust(axis, sign, modeOverride = null, stepOverride = null) {
    if (!selected) { setNotice('Selecione uma peça primeiro (clique esquerdo)'); return false; }
    const b = getSelectedBox();
    if (!b) return false;
    const m = modeOverride || editMode;
    const d = (stepOverride != null ? stepOverride : step) * sign;
    const nb = [...b];

    if (m === 'move') {
      nb[axis] += d;
      nb[axis + 3] += d;
    } else if (m === 'scale-both') {
      const cur = nb[axis + 3] - nb[axis];
      const nextSize = Math.max(MIN_SIZE, cur + d);
      const mid = (nb[axis] + nb[axis + 3]) * 0.5;
      nb[axis] = mid - nextSize * 0.5;
      nb[axis + 3] = mid + nextSize * 0.5;
    } else if (m === 'scale-pos') {
      nb[axis + 3] = Math.max(nb[axis] + MIN_SIZE, nb[axis + 3] + d);
    } else if (m === 'scale-neg') {
      nb[axis] = Math.min(nb[axis + 3] - MIN_SIZE, nb[axis] - d);
    }

    const mapNow = ctx.getCurrentMap();
    if (mapNow && nukeStyle(mapNow) && axis !== 1 && m !== 'move') {
      if (selected.kind === 'group') {
        const items = rotatedGroupScale(axis, m, d);
        if (items && items.length) return commitBatch(items, true);
      } else if (selected.kind === 'box') {
        const ry = boxRy(mapNow.boxes[selected.id]);
        if (ry && (m === 'scale-pos' || m === 'scale-neg')) {
          fixOneSideCenter(b, nb, ry, axis, m);
        }
      }
    }

    if (selected.kind === 'group') {
      const items = computeTransformedGroupItems(axis, nb[axis], nb[axis + 3], b);
      return commitBatch(items, true);
    }
    return commitBoxValue(selected.kind, selected.id, nb, true);
  }

  function fixOneSideCenter(prev, next, ry, axis, mode) {
    const oldSize = prev[axis + 3] - prev[axis];
    const newSize = next[axis + 3] - next[axis];
    const actual = newSize - oldSize;
    const localShift = mode === 'scale-pos' ? actual * 0.5 : -actual * 0.5;
    const naive = mode === 'scale-pos' ? actual * 0.5 : -actual * 0.5;
    let lx = 0, lz = 0;
    if (axis === 0) lx = localShift;
    else lz = localShift;
    const [wx, wz] = rotY(lx, lz, ry);
    const cx = (next[0] + next[3]) * 0.5;
    const cz = (next[2] + next[5]) * 0.5;
    let wantX = cx, wantZ = cz;
    if (axis === 0) wantX = cx - naive + wx;
    else wantZ = cz - naive + wz;
    if (axis === 2) {
      // naive center shift is along world z
      wantZ = cz - naive + wz;
      wantX = cx + wx;
    }
    const dx = wantX - cx, dz = wantZ - cz;
    next[0] += dx; next[3] += dx;
    next[2] += dz; next[5] += dz;
  }

  function selectedRy() {
    const map = ctx.getCurrentMap();
    if (!map || !selected) return 0;
    if (selected.kind === 'box') return boxRy(map.boxes[selected.id]);
    if (selected.kind === 'glb') return glbRyOf(selected.id);
    const prim = selected.primary;
    if (prim && prim.kind === 'box') return boxRy(map.boxes[prim.id]);
    if (selected.members) {
      const m = selected.members.find((x) => x.kind === 'box');
      if (m) return boxRy(map.boxes[m.id]);
    }
    return 0;
  }

  function rotatedGroupScale(axis, mode, d) {
    const ry = selectedRy();
    const members = selected.members || [];
    let minL = Infinity, maxL = -Infinity;
    const locals = [];
    for (const m of members) {
      if (m.kind !== 'box') continue;
      const mb = getMemberBox(m.kind, m.id);
      if (!mb) continue;
      const cx = (mb[0] + mb[3]) * 0.5, cz = (mb[2] + mb[5]) * 0.5;
      const [lx, lz] = invRotY(cx, cz, ry);
      const hx = (mb[3] - mb[0]) * 0.5, hz = (mb[5] - mb[2]) * 0.5;
      const half = axis === 0 ? hx : hz;
      const c = axis === 0 ? lx : lz;
      minL = Math.min(minL, c - half);
      maxL = Math.max(maxL, c + half);
      locals.push({ m, mb, lx, lz, cx, cz });
    }
    if (!locals.length || !Number.isFinite(minL)) return null;
    let nextMin = minL, nextMax = maxL;
    if (mode === 'scale-both') {
      const cur = maxL - minL;
      const nextSize = Math.max(MIN_SIZE, cur + d);
      const mid = (minL + maxL) * 0.5;
      nextMin = mid - nextSize * 0.5;
      nextMax = mid + nextSize * 0.5;
    } else if (mode === 'scale-pos') {
      nextMax = Math.max(minL + MIN_SIZE, maxL + d);
    } else if (mode === 'scale-neg') {
      nextMin = Math.min(maxL - MIN_SIZE, minL - d);
    }
    const oldSpan = Math.max(1e-4, maxL - minL);
    const scale = Math.max(MIN_SIZE, nextMax - nextMin) / oldSpan;
    const items = [];
    for (const it of locals) {
      const nb = [...it.mb];
      const c = axis === 0 ? it.lx : it.lz;
      const nc = nextMin + (c - minL) * scale;
      const deltaLocal = nc - c;
      const [wx, wz] = rotY(axis === 0 ? deltaLocal : 0, axis === 2 ? deltaLocal : 0, ry);
      nb[0] += wx; nb[3] += wx;
      nb[2] += wz; nb[5] += wz;
      const size = nb[axis + 3] - nb[axis];
      const nextSize = Math.max(MIN_SIZE, size * scale);
      const mid = (nb[axis] + nb[axis + 3]) * 0.5;
      nb[axis] = mid - nextSize * 0.5;
      nb[axis + 3] = mid + nextSize * 0.5;
      items.push({ kind: it.m.kind, id: it.m.id, next: nb });
    }
    return items;
  }

  function setExactDimension(axis, targetSize) {
    if (!selected || !Number.isFinite(targetSize)) return false;
    const b = getSelectedBox();
    if (!b) return false;
    const clamped = Math.max(MIN_SIZE, targetSize);
    const nb = [...b];
    if (editMode === 'scale-pos') {
      nb[axis + 3] = nb[axis] + clamped;
    } else if (editMode === 'scale-neg') {
      nb[axis] = nb[axis + 3] - clamped;
    } else {
      const mid = (nb[axis] + nb[axis + 3]) * 0.5;
      nb[axis] = mid - clamped * 0.5;
      nb[axis + 3] = mid + clamped * 0.5;
    }
    if (selected.kind === 'group') {
      const items = computeTransformedGroupItems(axis, nb[axis], nb[axis + 3], b);
      return commitBatch(items, true);
    }
    return commitBoxValue(selected.kind, selected.id, nb, true);
  }

  function setExactCenter(axis, targetCenter) {
    if (!selected || !Number.isFinite(targetCenter)) return false;
    const b = getSelectedBox();
    if (!b) return false;
    const half = (b[axis + 3] - b[axis]) * 0.5;
    const nb = [...b];
    nb[axis] = targetCenter - half;
    nb[axis + 3] = targetCenter + half;
    if (selected.kind === 'group') {
      const items = computeTransformedGroupItems(axis, nb[axis], nb[axis + 3], b);
      return commitBatch(items, true);
    }
    return commitBoxValue(selected.kind, selected.id, nb, true);
  }

  function describeBox(o, idx) {
    if (o.glass) return { label: 'Vidro #' + idx, subkind: 'glass', hasCollision: true };
    if (o.hide) return { label: (o.ramp ? 'Rampa oculta #' : 'Colisor oculto #') + idx, subkind: 'hide', hasCollision: true };
    if (o.ramp) return { label: 'Rampa #' + idx, subkind: 'ramp', hasCollision: true };
    return { label: 'Caixa #' + idx, subkind: 'box', hasCollision: true };
  }

  function selectByRef(kind, id, face = '+y', forceSingle = null) {
    const map = ctx.getCurrentMap();
    if (!map || !isEditableMap(map)) return false;

    const useGroup = forceSingle === null ? groupMode : !forceSingle;
    if (useGroup) {
      const grp = findGroupFor(kind, id);
      if (grp) {
        selected = {
          kind: 'group',
          groupId: grp.id,
          id: grp.id,
          label: grp.name + ' (' + grp.members.length + ' peças)',
          subkind: 'group',
          primary: { kind, id },
          members: grp.members,
          boxCount: grp.boxIds.length,
          glbCount: grp.glbIds.length,
          hasCollision: grp.hasCollision,
          face,
        };
        updateOverlay();
        renderUi();
        return true;
      }
    }

    if (kind === 'box') {
      const o = map.boxes[id];
      if (!o) return false;
      const d = describeBox(o, id);
      selected = { kind: 'box', id, label: d.label, subkind: d.subkind, hasCollision: true, face };
      updateOverlay();
      renderUi();
      return true;
    }
    if (kind === 'glb') {
      if (!glbOriginals.has(id) && !skylineClones.has(id) && !genericClones.has(id)) return false;
      let shortName = id.startsWith('skyline-arch') ? 'GLB Arquitetura' : 'GLB Piso/Detalhe';
      let partNum = id.split('#')[1] || '0';
      if (isGenericGlbId(id)) {
        const gi = isCloneId(id) ? genericClones.get(id) : genericPieces.get(id);
        const src = isCloneId(id) && gi ? genericPieces.get(gi.srcId) : gi;
        shortName = 'GLB ' + (src ? src.file.replace(/\.glb$/, '') : '') + (isCloneId(id) ? ' (cópia)' : '');
        partNum = src ? String(src.mi) + (src.part >= 0 ? '.' + src.part : '') : '0';
      }
      selected = { kind: 'glb', id, label: shortName + ' #' + partNum, subkind: 'glb', hasCollision: false, face };
      updateOverlay();
      renderUi();
      return true;
    }
    return false;
  }

  function setGroupMode(on, silent = false) {
    groupMode = !!on;
    if (selected) {
      if (!groupMode && selected.kind === 'group' && selected.primary) {
        selectByRef(selected.primary.kind, selected.primary.id, selected.face, true);
      } else if (groupMode && (selected.kind === 'box' || selected.kind === 'glb')) {
        selectByRef(selected.kind, selected.id, selected.face, false);
      } else {
        updateOverlay();
        renderUi();
      }
    } else {
      renderUi();
    }
    if (!silent) {
      setNotice(groupMode
        ? 'Seleção: Objeto inteiro (C para peça única)'
        : 'Seleção: Peça única (C para objeto inteiro)');
    }
    return groupMode;
  }

  function toggleGroupMode() {
    return setGroupMode(!groupMode, false);
  }

  function pickAt(ndcX = 0, ndcY = 0) {
    const map = ctx.getCurrentMap();
    const wg = ctx.getWorldGroup();
    if (!map || !isEditableMap(map) || !ctx.camera) return null;

    _vec2.set(ndcX, ndcY);
    raycaster.setFromCamera(_vec2, ctx.camera);
    const ro = raycaster.ray.origin;
    const rd = raycaster.ray.direction;

    let bestBox = null;
    for (let i = 0; i < map.boxes.length; i++) {
      const o = map.boxes[i];
      if (o.editorDeleted) continue;
      if (o.hide && !showHidden) continue;
      const hit = rayOrientedBox(ro, rd, o.b, boxRy(o));
      if (hit && (!bestBox || hit.t < bestBox.t)) {
        bestBox = { kind: 'box', id: i, t: hit.t, face: hit.face };
      }
    }

    let bestGlb = null;
    const parts = map.id === 'skyline' ? collectGlbParts(wg) : new Map();
    const pickParts = new Map(parts);
    if (map.id === 'skyline') {
      for (const [cid, c] of skylineClones) pickParts.set(cid, { mesh: c.mesh });
    }
    if (genericGlbOn(map)) {
      for (const [id, p] of genericPieces) for (const s of p.slots) pickParts.set(id + '|slot' + s.inst + '|' + s.mesh.id, { mesh: s.mesh, inst: s.inst, pieceId: id });
      for (const [id, c] of genericClones) for (const s of c.slots) pickParts.set(id + '|clone|' + s.mesh.id, { mesh: s.mesh, inst: 0, pieceId: id });
    }
    for (const [idRaw, info] of pickParts) {
      const id = info.pieceId || idRaw;
      if ((map.id === 'skyline' || genericGlbOn(map)) && glbDeleted(id)) continue;
      if (!info.mesh || !info.mesh.visible) continue;
      const hits = [];
      THREE.InstancedMesh.prototype.raycast.call(info.mesh, raycaster, hits);
      if (info.inst !== undefined) {
        for (let h = hits.length - 1; h >= 0; h--) if (hits[h].instanceId !== info.inst) hits.splice(h, 1);
      }
      if (hits.length && (!bestGlb || hits[0].distance < bestGlb.t)) {
        const n = hits[0].face ? hits[0].face.normal : null;
        let face = '+y';
        if (n) {
          const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
          if (ax >= ay && ax >= az) face = n.x >= 0 ? '+x' : '-x';
          else if (ay >= ax && ay >= az) face = n.y >= 0 ? '+y' : '-y';
          else face = n.z >= 0 ? '+z' : '-z';
        }
        bestGlb = { kind: 'glb', id, t: hits[0].distance, face };
      }
    }

    let chosen = null;
    if (bestBox && bestGlb) {
      chosen = bestBox.t <= bestGlb.t + 0.06 ? bestBox : bestGlb;
    } else {
      chosen = bestBox || bestGlb;
    }

    if (chosen) {
      selectByRef(chosen.kind, chosen.id, chosen.face);
      return selected;
    } else {
      selected = null;
      updateOverlay();
      renderUi();
      return null;
    }
  }

  function clearGroup(g) {
    if (!g) return;
    while (g.children.length) {
      const ch = g.children.pop();
      if (ch.geometry) ch.geometry.dispose();
      if (ch.material) {
        if (Array.isArray(ch.material)) ch.material.forEach((m) => m.dispose());
        else ch.material.dispose();
      }
    }
  }

  function ensureOverlay() {
    if (!overlay) {
      overlay = new THREE.Group();
      overlay.name = 'skylineEditorOverlay';
      overlay.renderOrder = 999;
      ctx.scene.add(overlay);
    }
    if (!hiddenGroup) {
      hiddenGroup = new THREE.Group();
      hiddenGroup.name = 'skylineEditorHidden';
      hiddenGroup.renderOrder = 995;
      ctx.scene.add(hiddenGroup);
    }
  }

  function updateOverlay() {
    ensureOverlay();
    clearGroup(overlay);
    if (!active || !selected) return;
    const b = getSelectedBox();
    if (!b) return;

    let dx = Math.max(0.01, b[3] - b[0]);
    let dy = Math.max(0.01, b[4] - b[1]);
    let dz = Math.max(0.01, b[5] - b[2]);
    let cx = (b[0] + b[3]) * 0.5;
    const cy = (b[1] + b[4]) * 0.5;
    let cz = (b[2] + b[5]) * 0.5;
    const mapOv = ctx.getCurrentMap();
    if (mapOv && isEditableMap(mapOv) && selected.kind === 'group' && selected.members) {
      const ry = selectedRy();
      let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
      for (const m of selected.members) {
        if (m.kind !== 'box') continue;
        const mb = getMemberBox(m.kind, m.id);
        if (!mb) continue;
        for (const [wx, wz] of obbCorners(mb, boxRy(mapOv.boxes[m.id]))) {
          const [lx, lz] = invRotY(wx, wz, ry);
          minX = Math.min(minX, lx); maxX = Math.max(maxX, lx);
          minZ = Math.min(minZ, lz); maxZ = Math.max(maxZ, lz);
        }
      }
      if (Number.isFinite(minX)) {
        dx = Math.max(0.01, maxX - minX);
        dz = Math.max(0.01, maxZ - minZ);
        const [wcx, wcz] = rotY((minX + maxX) * 0.5, (minZ + maxZ) * 0.5, ry);
        cx = wcx; cz = wcz;
      }
    }

    const pad = 0.02;
    const boxGeo = new THREE.BoxGeometry(dx + pad, dy + pad, dz + pad);

    const fill = new THREE.Mesh(boxGeo, new THREE.MeshBasicMaterial({
      color: selected.hasCollision ? 0x00e5ff : 0xffca28,
      transparent: true,
      opacity: selected.kind === 'group' ? 0.12 : 0.16,
      depthWrite: false,
      side: THREE.DoubleSide,
    }));
    fill.position.set(cx, cy, cz);
    const overlayRy = selectedRy();
    if (overlayRy) fill.rotation.y = overlayRy;
    fill.raycast = () => {};
    overlay.add(fill);

    const edges = new THREE.EdgesGeometry(boxGeo);
    const wire = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({
      color: selected.hasCollision ? 0x00f5ff : 0xffd54f,
      depthTest: false,
      transparent: true,
      opacity: 0.95,
    }));
    wire.position.set(cx, cy, cz);
    if (overlayRy) wire.rotation.y = overlayRy;
    wire.renderOrder = 1000;
    wire.raycast = () => {};
    overlay.add(wire);

    // Contorno sutil das peças individuais quando um objeto composto está selecionado
    if (selected.kind === 'group' && selected.members && selected.members.length > 1) {
      const pts = [];
      for (const m of selected.members) {
        const mb = getMemberBox(m.kind, m.id);
        if (!mb) continue;
        const mapSel = ctx.getCurrentMap();
        const ryM = m.kind === 'box' && mapSel ? boxRy(mapSel.boxes[m.id]) : (m.kind === 'glb' ? glbRyOf(m.id) : 0);
        const [x0, y0, z0, x1, y1, z1] = mb;
        const ccx = (x0 + x1) * 0.5, ccz = (z0 + z1) * 0.5;
        const corner = (x, y, z) => {
          if (!ryM) return [x, y, z];
          const [wx, wz] = rotY(x - ccx, z - ccz, ryM);
          return [ccx + wx, y, ccz + wz];
        };
        const C = [
          corner(x0,y0,z0), corner(x1,y0,z0), corner(x1,y0,z1), corner(x0,y0,z1),
          corner(x0,y1,z0), corner(x1,y1,z0), corner(x1,y1,z1), corner(x0,y1,z1),
        ];
        const edgesIdx = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
        for (const [a, b] of edgesIdx) pts.push(...C[a], ...C[b]);
      }
      if (pts.length) {
        const mGeo = new THREE.BufferGeometry();
        mGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
        const mLines = new THREE.LineSegments(mGeo, new THREE.LineBasicMaterial({
          color: 0x80f8ff, depthTest: false, transparent: true, opacity: 0.35,
        }));
        mLines.renderOrder = 999;
        mLines.raycast = () => {};
        overlay.add(mLines);
      }
    }

    const axLen = Math.min(2.2, Math.max(0.6, Math.max(dx, dy, dz) * 0.45));
    const addAxis = (toX, toY, toZ, color) => {
      const g = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(cx, cy, cz),
        new THREE.Vector3(cx + toX, cy + toY, cz + toZ),
      ]);
      const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color, depthTest: false }));
      l.renderOrder = 1001;
      l.raycast = () => {};
      overlay.add(l);
    };
    addAxis(dx * 0.5 + axLen, 0, 0, 0xff5252);
    addAxis(0, dy * 0.5 + axLen, 0, 0x69f0ae);
    addAxis(0, 0, dz * 0.5 + axLen, 0x448aff);

    if (editMode === 'scale-pos' || editMode === 'scale-neg') {
      const s = editMode === 'scale-pos' ? 1 : -1;
      const addFace = (w, h, px, py, pz, rx, ry, color) => {
        const pg = new THREE.PlaneGeometry(w, h);
        const pm = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({
          color, transparent: true, opacity: 0.24, depthWrite: false, side: THREE.DoubleSide,
        }));
        pm.position.set(px, py, pz);
        pm.rotation.set(rx, ry, 0);
        pm.raycast = () => {};
        overlay.add(pm);
      };
      addFace(dz, dy, cx + s * (dx * 0.5 + 0.025), cy, cz, 0, Math.PI / 2, 0xff5252);
      addFace(dx, dz, cx, cy + s * (dy * 0.5 + 0.025), cz, Math.PI / 2, 0, 0x69f0ae);
      addFace(dx, dy, cx, cy, cz + s * (dz * 0.5 + 0.025), 0, 0, 0x448aff);
    }
  }

  function rebuildHiddenWireframes() {
    ensureOverlay();
    clearGroup(hiddenGroup);
    if (!active || !showHidden) return;
    const map = ctx.getCurrentMap();
    if (!map || !isEditableMap(map)) return;
    const pts = [];
    for (const o of map.boxes) {
      if (!o.hide) continue;
      const [x0, y0, z0, x1, y1, z1] = o.b;
      const segs = [
        [x0,y0,z0, x1,y0,z0], [x1,y0,z0, x1,y0,z1], [x1,y0,z1, x0,y0,z1], [x0,y0,z1, x0,y0,z0],
        [x0,y1,z0, x1,y1,z0], [x1,y1,z0, x1,y1,z1], [x1,y1,z1, x0,y1,z1], [x0,y1,z1, x0,y1,z0],
        [x0,y0,z0, x0,y1,z0], [x1,y0,z0, x1,y1,z0], [x1,y0,z1, x1,y1,z1], [x0,y0,z1, x0,y1,z1],
      ];
      for (const s of segs) pts.push(...s);
    }
    if (!pts.length) return;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const lines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({
      color: 0xffab40, transparent: true, opacity: 0.55,
    }));
    lines.raycast = () => {};
    hiddenGroup.add(lines);
  }

  function mountUi() {
    if (ui) return;
    const style = document.createElement('style');
    style.id = 'skylineEditorStyle';
    style.textContent = `
      #skyEdBar {
        position: fixed; top: 12px; left: 50%; transform: translateX(-50%);
        z-index: 950; display: none; align-items: center; gap: 10px;
        padding: 7px 14px; border-radius: 10px;
        background: rgba(14, 18, 24, 0.86); border: 1px solid rgba(0, 229, 255, 0.45);
        color: #f3f7fa; font: 600 12px/1.3 system-ui, -apple-system, sans-serif;
        box-shadow: 0 8px 24px rgba(0,0,0,0.4); backdrop-filter: blur(8px);
        pointer-events: none; user-select: none;
      }
      #skyEdBar.on { display: flex; }
      #skyEdBar .dot { width: 8px; height: 8px; border-radius: 50%; background: #00e5ff; box-shadow: 0 0 8px #00e5ff; }
      #skyEdBar .muted { color: #9fb0c0; font-weight: 500; }
      #skyEdPanel {
        position: fixed; top: 56px; right: 14px; width: 296px; max-height: calc(100vh - 76px);
        overflow-y: auto; z-index: 950; display: none; flex-direction: column; gap: 10px;
        padding: 12px; border-radius: 12px;
        background: rgba(14, 18, 24, 0.90); border: 1px solid rgba(255,255,255,0.16);
        color: #f3f7fa; font: 500 12px/1.35 system-ui, -apple-system, sans-serif;
        box-shadow: 0 12px 32px rgba(0,0,0,0.5); backdrop-filter: blur(10px);
        user-select: none;
      }
      #skyEdPanel.on { display: flex; }
      #skyEdPanel h3 { margin: 0; font-size: 13px; font-weight: 700; display: flex; justify-content: space-between; align-items: center; gap: 6px; }
      #skyEdPanel .badge { font-size: 10px; padding: 2px 7px; border-radius: 99px; font-weight: 700; white-space: nowrap; }
      #skyEdPanel .badge.ok { background: rgba(105, 240, 174, 0.16); color: #69f0ae; border: 1px solid rgba(105,240,174,0.4); }
      #skyEdPanel .badge.warn { background: rgba(255, 202, 40, 0.16); color: #ffd54f; border: 1px solid rgba(255,202,40,0.4); }
      #skyEdPanel .sec { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 8px; padding: 8px; display: flex; flex-direction: column; gap: 6px; }
      #skyEdPanel .sec-title { font-size: 10px; text-transform: uppercase; letter-spacing: 0.7px; color: #9fb0c0; font-weight: 700; }
      #skyEdPanel .modes { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; }
      #skyEdPanel button {
        background: rgba(255,255,255,0.08); color: #f3f7fa; border: 1px solid rgba(255,255,255,0.14);
        border-radius: 6px; padding: 5px 8px; font: 600 11px/1.2 system-ui, sans-serif; cursor: pointer;
        transition: background 0.12s, border-color 0.12s;
      }
      #skyEdPanel button:hover { background: rgba(255,255,255,0.16); }
      #skyEdPanel button.active { background: rgba(0, 229, 255, 0.22); border-color: #00e5ff; color: #e0fbff; }
      #skyEdPanel button.danger { background: rgba(255, 82, 82, 0.16); border-color: rgba(255, 82, 82, 0.45); color: #ff8a80; }
      #skyEdPanel button.danger.armed { background: #d32f2f; border-color: #ff8a80; color: #fff; }
      #skyEdPanel .steps { display: flex; gap: 5px; }
      #skyEdPanel .steps button { flex: 1; }
      #skyEdPanel .row { display: grid; grid-template-columns: 82px 24px 1fr 24px; align-items: center; gap: 4px; }
      #skyEdPanel .row label { font-size: 11px; font-weight: 600; display: flex; align-items: center; gap: 5px; }
      #skyEdPanel .ax { width: 8px; height: 8px; border-radius: 2px; display: inline-block; }
      #skyEdPanel .ax-x { background: #ff5252; }
      #skyEdPanel .ax-y { background: #69f0ae; }
      #skyEdPanel .ax-z { background: #448aff; }
      #skyEdPanel input[type="number"] {
        width: 100%; box-sizing: border-box; background: rgba(0,0,0,0.45); color: #fff;
        border: 1px solid rgba(255,255,255,0.18); border-radius: 5px; padding: 3px 6px;
        font: 600 11px/1.2 ui-monospace, monospace; text-align: right;
      }
      #skyEdPanel .actions { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; }
      #skyEdPanel .keys { font-size: 10.5px; color: #a7b8c9; line-height: 1.45; }
      #skyEdPanel .keys b { color: #e8f1f8; }
      #skyEdPanel .notice { font-size: 11px; color: #69f0ae; font-weight: 600; min-height: 15px; }
      #skyEdPanel button.primary { background: rgba(0, 229, 255, 0.18); border-color: rgba(0, 229, 255, 0.55); color: #e0fbff; }
      #skyEdPanel button.primary:hover { background: rgba(0, 229, 255, 0.30); }
      #skyEdPanel .add-head { display: flex; justify-content: space-between; align-items: center; gap: 6px; }
      #skyEdPanel .add-search {
        width: 100%; box-sizing: border-box; background: rgba(0,0,0,0.35); color: #f3f7fa;
        border: 1px solid rgba(255,255,255,0.16); border-radius: 6px; padding: 5px 8px;
        font: 500 11px/1.2 system-ui, sans-serif; outline: none;
      }
      #skyEdPanel .add-search:focus { border-color: #00e5ff; }
      #skyEdPanel .add-list { display: flex; flex-direction: column; gap: 4px; max-height: 220px; overflow-y: auto; padding-right: 2px; }
      #skyEdPanel .add-item {
        display: flex; align-items: center; gap: 8px; text-align: left; padding: 5px 7px; width: 100%;
      }
      #skyEdPanel .add-swatch {
        width: 14px; height: 14px; border-radius: 4px; flex: 0 0 14px;
        border: 1px solid rgba(255,255,255,0.32); box-shadow: inset 0 0 0 1px rgba(0,0,0,0.2);
      }
      #skyEdPanel .add-name { flex: 1; font-size: 11px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      #skyEdPanel .add-meta { font-size: 10px; color: #9fb0c0; white-space: nowrap; }
    `;
    document.head.appendChild(style);

    const bar = document.createElement('div');
    bar.id = 'skyEdBar';
    document.body.appendChild(bar);

    const panel = document.createElement('div');
    panel.id = 'skyEdPanel';
    panel.addEventListener('mousedown', (e) => e.stopPropagation());
    panel.addEventListener('click', (e) => e.stopPropagation());
    document.body.appendChild(panel);

    ui = { bar, panel };
  }

  function renderUi() {
    if (!ui) return;
    const on = active && editorAllowed() && ctx.getState() === 'playing';
    ui.bar.classList.toggle('on', on);
    ui.panel.classList.toggle('on', on);
    if (!on) return;

    const locked = !!document.pointerLockElement;
    const curMap = ctx.getCurrentMap();
    const isNuketown = !!(curMap && isEditableMap(curMap));
    const skyCatalog = !!(curMap && curMap.id === 'skyline');
    const addedCount = Array.isArray(edits.added) ? edits.added.length : 0;
    const editCount = Object.keys(edits.boxes).length + Object.keys(edits.glbs).length + Object.keys(edits.deleted || {}).length + addedCount;
    const scopeLabel = groupMode ? 'Objeto inteiro' : 'Peça única';
    ui.bar.innerHTML = `
      <span class="dot"></span>
      <span>MODO EDIÇÃO ${editorMapLabel(ctx.getCurrentMap())}</span>
      <span class="muted">· ${scopeLabel} [C] · ${locked ? 'Clique esq: selecionar · Botão dir / Tab: cursor no painel' : 'Cursor livre · Botão dir / Tab: voltar pra câmera'} · O: sair</span>
    `;

    const b = getSelectedBox();
    const selHtml = selected && b ? (() => {
      const w = round3(b[3] - b[0]);
      const h = round3(b[4] - b[1]);
      const l = round3(b[5] - b[2]);
      const cx = round3((b[0] + b[3]) * 0.5);
      const cy = round3((b[1] + b[4]) * 0.5);
      const cz = round3((b[2] + b[5]) * 0.5);
      let badge = '';
      if (selected.kind === 'group') {
        const badgeCls = selected.hasCollision ? 'ok' : 'warn';
        const detail = selected.boxCount && selected.glbCount
          ? selected.boxCount + ' cx + ' + selected.glbCount + ' GLB'
          : (selected.glbCount ? selected.glbCount + ' GLB' : selected.boxCount + ' peças');
        badge = '<span class="badge ' + badgeCls + '">Objeto inteiro · ' + detail + '</span>';
      } else {
        badge = selected.hasCollision
          ? '<span class="badge ok">Visual + Colisão</span>'
          : '<span class="badge warn">GLB (só visual)</span>';
      }
      const groupHint = selected.kind === 'group'
        ? '<div style="font-size:10.5px;color:#80f8ff">Movendo todas as peças juntas. Aperte <b>C</b> para editar só a peça clicada.</div>'
        : (!selected.hasCollision
          ? '<div style="font-size:10.5px;color:#ffd54f">Dica: peças GLB usam caixas ocultas para colisão. Use <b>G</b> (Colisores) se quiser mover a colisão junto.</div>'
          : '');
      return `
        <h3><span>${selected.label}</span>${badge}</h3>
        ${groupHint}
        <div class="sec">
          <div class="sec-title">Tamanho (metros)</div>
          <div class="row">
            <label><span class="ax ax-x"></span>Largura X</label>
            <button data-act="dim" data-axis="0" data-sign="-1">-</button>
            <input type="number" step="${step}" data-input="dim" data-axis="0" value="${w.toFixed(2)}">
            <button data-act="dim" data-axis="0" data-sign="1">+</button>
          </div>
          <div class="row">
            <label><span class="ax ax-z"></span>Compr. Z</label>
            <button data-act="dim" data-axis="2" data-sign="-1">-</button>
            <input type="number" step="${step}" data-input="dim" data-axis="2" value="${l.toFixed(2)}">
            <button data-act="dim" data-axis="2" data-sign="1">+</button>
          </div>
          <div class="row">
            <label><span class="ax ax-y"></span>Altura Y</label>
            <button data-act="dim" data-axis="1" data-sign="-1">-</button>
            <input type="number" step="${step}" data-input="dim" data-axis="1" value="${h.toFixed(2)}">
            <button data-act="dim" data-axis="1" data-sign="1">+</button>
          </div>
        </div>
        <div class="sec">
          <div class="sec-title">Posição do centro (metros)</div>
          <div class="row">
            <label><span class="ax ax-x"></span>Pos X</label>
            <button data-act="pos" data-axis="0" data-sign="-1">-</button>
            <input type="number" step="${step}" data-input="pos" data-axis="0" value="${cx.toFixed(2)}">
            <button data-act="pos" data-axis="0" data-sign="1">+</button>
          </div>
          <div class="row">
            <label><span class="ax ax-z"></span>Pos Z</label>
            <button data-act="pos" data-axis="2" data-sign="-1">-</button>
            <input type="number" step="${step}" data-input="pos" data-axis="2" value="${cz.toFixed(2)}">
            <button data-act="pos" data-axis="2" data-sign="1">+</button>
          </div>
          <div class="row">
            <label><span class="ax ax-y"></span>Pos Y</label>
            <button data-act="pos" data-axis="1" data-sign="-1">-</button>
            <input type="number" step="${step}" data-input="pos" data-axis="1" value="${cy.toFixed(2)}">
            <button data-act="pos" data-axis="1" data-sign="1">+</button>
          </div>
        </div>
      `;
    })() : `
      <h3><span>Nenhuma peça selecionada</span><span class="badge ok">${editCount} ajuste${editCount === 1 ? '' : 's'}</span></h3>
      <div style="font-size:11px;color:#b8c7d6">Aponte para uma parede, piso, vidro ou objeto e aperte o <b>botão esquerdo</b> para selecionar.</div>
    `;

    const modeBtns = MODES.map((m) =>
      `<button data-mode="${m.id}" class="${editMode === m.id ? 'active' : ''}">[${m.key}] ${m.label}</button>`
    ).join('');

    const stepBtns = STEPS.map((s) =>
      `<button data-step="${s}" class="${Math.abs(step - s) < 1e-4 ? 'active' : ''}">${s.toFixed(2)}m</button>`
    ).join('');

    const escHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    let addPickerHtml = '';
    if (isNuketown && addPickerOpen) {
      const cat = skyCatalog ? buildSkylineCatalog(curMap) : buildNuketownCatalog(curMap);
      const q = addFilter.trim().toLowerCase();
      const filtered = q ? cat.filter((it) => it.name.toLowerCase().includes(q)) : cat;
      const itemsHtml = filtered.length ? filtered.map((it) => {
        const bg = it.swatch2
          ? `linear-gradient(135deg, ${it.swatch} 50%, ${it.swatch2} 50%)`
          : it.swatch;
        const dims = `${it.sx.toFixed(1)}×${it.sy.toFixed(1)}×${it.sz.toFixed(1)}m`;
        return `<button class="add-item" data-add-key="${escHtml(it.key)}" title="${escHtml(it.name)} (${it.pieces} peças · ${dims})">
          <span class="add-swatch" style="background:${bg}"></span>
          <span class="add-name">${escHtml(it.name)}</span>
          <span class="add-meta">${dims}</span>
        </button>`;
      }).join('') : '<div style="font-size:11px;color:#9fb0c0;padding:4px 2px">Nenhum objeto encontrado</div>';
      addPickerHtml = `
        <div class="sec">
          <div class="add-head">
            <span class="sec-title">Adicionar objeto do mapa (${filtered.length})</span>
            <button data-cmd="closeAdd" style="padding:2px 6px;font-size:10px">Fechar</button>
          </div>
          <input class="add-search" type="text" data-add-search="1" placeholder="${skyCatalog ? 'Filtrar (ex.: hidro, piano, sofá, escada)...' : 'Filtrar (ex.: carro, cerca, ônibus)...'}" value="${escHtml(addFilter)}">
          <div class="add-list">${itemsHtml}</div>
        </div>
      `;
    }

    ui.panel.innerHTML = `
      ${selHtml}
      <div class="sec">
        <div class="sec-title">Seleção [C]</div>
        <div class="modes">
          <button data-scope="group" class="${groupMode ? 'active' : ''}">[C] Objeto inteiro</button>
          <button data-scope="single" class="${!groupMode ? 'active' : ''}">[C] Peça única</button>
        </div>
        <div class="sec-title" style="margin-top:4px">Modo de ajuste</div>
        <div class="modes">${modeBtns}</div>
        <div class="sec-title" style="margin-top:4px">Passo (Shift = 0.50m · Alt = 0.02m)</div>
        <div class="steps">${stepBtns}</div>
      </div>
      ${addPickerHtml}
      <div class="sec">
        <div class="actions">
          <button data-cmd="undo">Desfazer [Z] (${undoStack.length})</button>
          <button data-cmd="duplicate" ${selected ? '' : 'disabled'}>Duplicar [Ctrl+D]</button>
          <button data-cmd="save">Salvar agora [K]</button>
          ${isNuketown ? `<button data-cmd="toggleAdd" class="primary ${addPickerOpen ? 'active' : ''}" style="grid-column:1 / -1">+ Adicionar objeto [I]</button>` : ''}
          <button data-cmd="resetOne" ${selected ? '' : 'disabled'}>${selected && selected.kind === 'group' ? 'Restaurar objeto' : 'Restaurar peça'}</button>
          ${isNuketown ? `<button data-cmd="deleteOne" ${selected ? '' : 'disabled'}>Apagar objeto [Backspace]</button>` : ''}
          ${isNuketown ? `<button data-cmd="rotNeg" ${selected ? '' : 'disabled'}>Girar -5° [</button><button data-cmd="rotPos" ${selected ? '' : 'disabled'}>Girar +5° ]</button>` : ''}
          <button data-cmd="toggleHidden" class="${showHidden ? 'active' : ''}">Colisores [G]</button>
          <button data-cmd="resetAll" class="danger ${resetArmed ? 'armed' : ''}" style="grid-column:1 / -1">
            ${resetArmed ? 'Clique de novo para voltar ao original' : `Voltar mapa ao original (${editCount})`}
          </button>
        </div>
        ${lastNotice ? `<div class="notice">${lastNotice}</div>` : ''}
      </div>
      <div class="keys">
        <b>← / →</b> Largura X · <b>↑ / ↓</b> Comprimento Z · <b>Q / E</b> Altura Y<br>
        <b>1</b> Mover · <b>2</b> Centro · <b>3</b> Só +lado · <b>4</b> Só -lado<br>
        <b>C</b> Objeto inteiro / Peça única · <b>Ctrl+D</b> Duplicar · <b>Z</b> Desfazer · <b>Backspace</b> ${ctx.getCurrentMap() && isEditableMap(ctx.getCurrentMap()) ? 'Apagar objeto' : 'Limpar'} · <b>O</b> Sair${ctx.getCurrentMap() && isEditableMap(ctx.getCurrentMap()) ? '<br><b>[</b> Girar -5° · <b>]</b> Girar +5° · Shift 15° · Alt 1°' : ''}
      </div>
    `;

    ui.panel.querySelectorAll('button[data-scope]').forEach((btn) => {
      btn.onclick = () => { setGroupMode(btn.dataset.scope === 'group', false); };
    });
    ui.panel.querySelectorAll('button[data-mode]').forEach((btn) => {
      btn.onclick = () => { editMode = btn.dataset.mode; updateOverlay(); renderUi(); };
    });
    ui.panel.querySelectorAll('button[data-step]').forEach((btn) => {
      btn.onclick = () => { step = Number(btn.dataset.step); renderUi(); };
    });
    ui.panel.querySelectorAll('button[data-act]').forEach((btn) => {
      btn.onclick = () => {
        const axis = Number(btn.dataset.axis);
        const sign = Number(btn.dataset.sign);
        const act = btn.dataset.act;
        if (act === 'pos') applyAdjust(axis, sign, 'move');
        else applyAdjust(axis, sign, editMode === 'move' ? 'scale-both' : editMode);
      };
    });
    ui.panel.querySelectorAll('input[data-input]').forEach((inp) => {
      inp.onchange = () => {
        const axis = Number(inp.dataset.axis);
        const val = parseFloat(inp.value);
        if (inp.dataset.input === 'dim') setExactDimension(axis, val);
        else setExactCenter(axis, val);
      };
    });
    ui.panel.querySelectorAll('button[data-cmd]').forEach((btn) => {
      btn.onclick = () => {
        const c = btn.dataset.cmd;
        if (c === 'undo') undo();
        else if (c === 'save') saveStorage(true);
        else if (c === 'duplicate') duplicateSelected();
        else if (c === 'toggleAdd') {
          addPickerOpen = !addPickerOpen;
          if (!addPickerOpen) addFilter = '';
          renderUi();
        }
        else if (c === 'closeAdd') {
          addPickerOpen = false;
          addFilter = '';
          renderUi();
        }
        else if (c === 'resetOne') resetSelected();
        else if (c === 'deleteOne') deleteSelected();
        else if (c === 'rotNeg') rotateSelected(-5);
        else if (c === 'rotPos') rotateSelected(5);
        else if (c === 'toggleHidden') { showHidden = !showHidden; rebuildHiddenWireframes(); renderUi(); }
        else if (c === 'resetAll') {
          if (!resetArmed) {
            resetArmed = true;
            if (resetTimer) clearTimeout(resetTimer);
            resetTimer = setTimeout(() => { resetArmed = false; renderUi(); }, 4000);
            renderUi();
          } else {
            resetAll();
          }
        }
      };
    });
    ui.panel.querySelectorAll('button[data-add-key]').forEach((btn) => {
      btn.onclick = () => { addObjectFromCatalog(btn.dataset.addKey); };
    });
    const searchInp = ui.panel.querySelector('input[data-add-search]');
    if (searchInp) {
      searchInp.oninput = (ev) => {
        addFilter = ev.target.value;
        const pos = ev.target.selectionStart;
        renderUi();
        const nextInp = ui.panel.querySelector('input[data-add-search]');
        if (nextInp) {
          nextInp.focus();
          if (typeof pos === 'number') nextInp.setSelectionRange(pos, pos);
        }
      };
    }
  }

  function setActive(on) {
    if (on && (!editorAllowed() || ctx.getState() !== 'playing')) return false;
    active = !!on;
    mountUi();
    if (!active) {
      selected = null;
      resetArmed = false;
      addPickerOpen = false;
      addFilter = '';
      clearGroup(overlay);
      clearGroup(hiddenGroup);
    } else {
      const mOn = ctx.getCurrentMap();
      ensureOrigBoxes(mOn);
      // Mapa só com colisores ocultos (visual todo em GLB, ex.: slot skyline-heliponto): mostra os colisores, senão não há o que clicar.
      if (mOn && isEditableMap(mOn) && mOn.id !== 'skyline' && mOn.boxes.length && mOn.boxes.every((o) => !o || o.hide)) {
        showHidden = true;
        setNotice('Este mapa tem o visual em GLB: mostrando os colisores ocultos (G alterna)');
      }
      updateOverlay();
      if (showHidden) rebuildHiddenWireframes();
      if (ctx.flashMsg) ctx.flashMsg(editorOnMessage(ctx.getCurrentMap()));
    }
    renderUi();
    return active;
  }

  function togglePointerLock() {
    if (document.pointerLockElement) {
      document.exitPointerLock();
    } else if (ctx.lockPointer) {
      ctx.lockPointer();
    }
    setTimeout(renderUi, 60);
  }

  document.addEventListener('pointerlockchange', () => {
    if (active) renderUi();
  });

  function onKeyDown(e) {
    if (ctx.getState() !== 'playing' || !editorAllowed()) return false;
    if (ctx.isChatTyping && ctx.isChatTyping()) return false;

    if (e.code === 'KeyO' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      setActive(!active);
      return true;
    }
    if (!active) return false;

    const tgtTag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
    if (tgtTag === 'INPUT' || tgtTag === 'TEXTAREA') {
      if (e.code === 'Escape') {
        e.target.blur();
        if (addPickerOpen) { addPickerOpen = false; addFilter = ''; renderUi(); }
      }
      return true;
    }

    if (e.code === 'KeyI' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const map = ctx.getCurrentMap();
      if (map && isEditableMap(map)) {
        e.preventDefault();
        addPickerOpen = !addPickerOpen;
        if (addPickerOpen && document.pointerLockElement) document.exitPointerLock();
        if (!addPickerOpen) addFilter = '';
        renderUi();
        return true;
      }
    }

    // Ctrl/Cmd+D duplica o objeto selecionado (antes do repasse do D de andar).
    if (e.code === 'KeyD' && (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey) {
      e.preventDefault();
      if (!e.repeat) duplicateSelected();
      return true;
    }

    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space', 'ShiftLeft', 'ShiftRight', 'ControlLeft', 'KeyN', 'Escape', 'KeyP'].includes(e.code)) {
      return false;
    }

    if (e.code === 'Tab') {
      e.preventDefault();
      if (!e.repeat) togglePointerLock();
      return true;
    }

    if (e.code === 'KeyC' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      toggleGroupMode();
      return true;
    }

    if (e.code === 'Digit1' || e.code === 'Numpad1') { e.preventDefault(); editMode = 'move'; updateOverlay(); renderUi(); return true; }
    if (e.code === 'Digit2' || e.code === 'Numpad2') { e.preventDefault(); editMode = 'scale-both'; updateOverlay(); renderUi(); return true; }
    if (e.code === 'Digit3' || e.code === 'Numpad3') { e.preventDefault(); editMode = 'scale-pos'; updateOverlay(); renderUi(); return true; }
    if (e.code === 'Digit4' || e.code === 'Numpad4') { e.preventDefault(); editMode = 'scale-neg'; updateOverlay(); renderUi(); return true; }

    const effStep = e.shiftKey ? 0.50 : e.altKey ? 0.02 : step;

    if (e.code === 'ArrowRight') { e.preventDefault(); applyAdjust(0, +1, null, effStep); return true; }
    if (e.code === 'ArrowLeft')  { e.preventDefault(); applyAdjust(0, -1, null, effStep); return true; }

    if (e.code === 'ArrowUp')   { e.preventDefault(); applyAdjust(2, +1, null, effStep); return true; }
    if (e.code === 'ArrowDown') { e.preventDefault(); applyAdjust(2, -1, null, effStep); return true; }

    if (e.code === 'KeyE' || e.code === 'PageUp')   { e.preventDefault(); applyAdjust(1, +1, null, effStep); return true; }
    if (e.code === 'KeyQ' || e.code === 'PageDown') { e.preventDefault(); applyAdjust(1, -1, null, effStep); return true; }

    if (e.code === 'KeyZ' && !e.repeat) { e.preventDefault(); undo(); return true; }

    if ((e.code === 'BracketLeft' || e.code === 'BracketRight') && !e.repeat) {
      const map = ctx.getCurrentMap();
      if (map && isEditableMap(map)) {
        e.preventDefault();
        const mag = e.shiftKey ? 15 : e.altKey ? 1 : 5;
        rotateSelected(e.code === 'BracketRight' ? mag : -mag);
        return true;
      }
    }
    if (e.code === 'KeyK' && !e.repeat) { e.preventDefault(); saveStorage(true); return true; }

    if (e.code === 'KeyG' && !e.repeat) {
      e.preventDefault();
      showHidden = !showHidden;
      rebuildHiddenWireframes();
      setNotice(showHidden ? 'Colisores ocultos visíveis' : 'Colisores ocultos escondidos');
      return true;
    }

    if ((e.code === 'Backspace' || e.code === 'Delete') && !e.repeat) {
      const map = ctx.getCurrentMap();
      if (map && isEditableMap(map)) {
        e.preventDefault();
        deleteSelected();
        return true;
      }
      if (e.code === 'Delete') return false;
      e.preventDefault();
      selected = null;
      updateOverlay();
      renderUi();
      return true;
    }

    return false;
  }

  function onMouseDown(e) {
    if (!active || ctx.getState() !== 'playing' || !editorAllowed()) return false;
    if (e.button === 0) {
      e.preventDefault();
      if (document.pointerLockElement) {
        pickAt(0, 0);
      } else {
        const rect = ctx.canvas.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        pickAt(nx, ny);
      }
      return true;
    }
    if (e.button === 2) {
      e.preventDefault();
      togglePointerLock();
      return true;
    }
    return false;
  }

  return {
    get active() { return active; },
    get selected() { return selected; },
    get editMode() { return editMode; },
    get groupMode() { return groupMode; },
    get step() { return step; },
    get showHidden() { return showHidden; },
    get undoCount() { return undoStack.length; },
    get editCount() { return Object.keys(edits.boxes).length + Object.keys(edits.glbs).length + Object.keys(edits.deleted || {}).length + (Array.isArray(edits.added) ? edits.added.length : 0); },
    setActive,
    setGroupMode,
    toggleGroupMode,
    getCompositeGroups: () => buildCompositeGroups(ctx.getCurrentMap()).groups,
    getNuketownCatalog: () => buildNuketownCatalog(ctx.getCurrentMap()),
    getSkylineCatalog: () => buildSkylineCatalog(ctx.getCurrentMap()),
    addObjectFromCatalog,
    setMode: (m) => { if (MODES.some((x) => x.id === m)) { editMode = m; updateOverlay(); renderUi(); } },
    setStep: (s) => { if (Number.isFinite(s) && s > 0) { step = s; renderUi(); } },
    setShowHidden: (on) => { showHidden = !!on; rebuildHiddenWireframes(); renderUi(); },
    applySavedBoxes,
    onMapLoaded,
    onKeyDown,
    onMouseDown,
    pickAt,
    selectByRef,
    getSelectedBox,
    applyAdjust,
    setExactDimension,
    setExactCenter,
    undo,
    duplicateSelected,
    canEditMap: (map) => isEditableMap(map),
    save: () => saveStorage(true),
    resetSelected,
    resetAll,
    syncUi: () => renderUi(),
    STORAGE_KEY,
  };
}
