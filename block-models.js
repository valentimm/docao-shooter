// ============================================================
//  Modelos GLB decorativos em mapa de bloco (cliente). Ver shared/block-models.js.
//  Baixa cada GLB uma vez (cache por src), troca o material por toon de cor chapada
//  (tint por nome de material) e desenha todas as cópias de um src como InstancedMesh:
//  uma chamada de desenho por parte do modelo, não por cópia. Os contornos (iguais aos
//  das caixas) saem numa LineSegments só. A colisão não mora aqui: são as caixas `hide`.
// ============================================================
import * as THREE from 'three';
import { toon } from './docao.js';
import { mergeGeometries } from './vendor/BufferGeometryUtils.js';

const partsBySrc = new Map();
const matByColor = new Map();
let loaderP = null;
const getLoader = () => (loaderP ||= import('./vendor/GLTFLoader.js').then(({ GLTFLoader }) => new GLTFLoader()));

function loadParts(src) {
  if (!partsBySrc.has(src)) {
    const p = getLoader().then((l) => l.loadAsync(new URL(src, import.meta.url).href)).then(({ scene }) => {
      scene.updateMatrixWorld(true);
      const parts = [];
      scene.traverse((o) => {
        if (!o.isMesh) return;
        const edges = new THREE.EdgesGeometry(o.geometry, 30);
        parts.push({ geo: o.geometry, name: o.material?.name || '', color: '#' + (o.material?.color || new THREE.Color(0xffffff)).getHexString(), matrix: o.matrixWorld.clone(), edges: edges.attributes.position.array });
        edges.dispose();
      });
      return parts;
    });
    p.catch(() => partsBySrc.delete(src));
    partsBySrc.set(src, p);
  }
  return partsBySrc.get(src);
}

const mergedBySrc = new Map();
let vcMatP = null;
const vcMat = () => (vcMatP ||= toon('#ffffff', { vertexColors: true }));
// partes do GLB numa geometria só (matriz de cada parte aplicada, cor da parte/tint em cada vértice)
function mergedParts(src, parts, tint) {
  const k = src + '|' + JSON.stringify(tint);
  if (mergedBySrc.has(k)) return mergedBySrc.get(k);
  const geos = parts.map((part) => {
    let g = part.geo.index ? part.geo.toNonIndexed() : part.geo.clone();
    for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a);
    if (!g.attributes.normal) g.computeVertexNormals();
    g.applyMatrix4(part.matrix);
    const c = new THREE.Color(tint[part.name] || part.color), n = g.attributes.position.count, col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
  });
  const geo = mergeGeometries(geos, false); geos.forEach((g) => g.dispose());
  geo.computeBoundingBox(); const out = { geo, h: geo.boundingBox.max.y - geo.boundingBox.min.y };
  mergedBySrc.set(k, out); return out;
}
function flatMat(color) {
  const k = new THREE.Color(color).getHexString();
  if (!matByColor.has(k)) matByColor.set(k, toon('#' + k));
  return matByColor.get(k);
}

const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
function placeMatrix(m) {
  const s = m.scale ?? 1;
  if (Array.isArray(s)) _s.set(s[0], s[1], s[2]); else _s.setScalar(s);
  _q.setFromEuler(_e.set(0, m.rot || 0, 0));
  return new THREE.Matrix4().compose(_p.set(m.x, m.y || 0, m.z), _q, _s);
}

// Pendura os modelos de map.models no grupo do mundo. Assíncrono: o mapa já é jogável antes
// (a colisão é das caixas). Devolve a promessa com o número de cópias desenhadas.
export function mountBlockModels(map, group) {
  const list = map.models || [];
  if (!list.length || (typeof window !== 'undefined' && window.__noBlockModels)) return Promise.resolve(0);
  const holder = new THREE.Group();
  holder.name = 'blockModels';
  group.add(holder);
  const sets = new Map();
  for (const m of list) {
    const k = m.src + '|' + JSON.stringify(m.tint || {}) + '|' + (m.edges === false ? 0 : 1) + (m.shadow === false ? '|ns' : '');
    if (!sets.has(k)) sets.set(k, []);
    sets.get(k).push(m);
  }
  const edgeChunks = [];
  return Promise.all([...sets.values()].map(async (items) => {
    const parts = await loadParts(items[0].src);
    const place = items.map(placeMatrix);
    const tint = items[0].tint || {};
    const pushEdges = (part) => {
      if (items[0].edges === false) return;
      const v = new THREE.Vector3();
      for (const pm of place) {
        const mat = pm.clone().multiply(part.matrix), src = part.edges, out = new Float32Array(src.length);
        for (let i = 0; i < src.length; i += 3) { v.set(src[i], src[i + 1], src[i + 2]).applyMatrix4(mat); out[i] = v.x; out[i + 1] = v.y; out[i + 2] = v.z; }
        edgeChunks.push(out);
      }
    };
    // map.mergeModelParts: as partes do GLB viram 1 geometria com cor por vértice → 1 InstancedMesh (1 draw call) por modelo em vez de 1 por parte
    const merged = map.mergeModelParts && parts.length > 1 ? mergedParts(items[0].src, parts, tint) : null;
    if (merged) {
      const im = new THREE.InstancedMesh(merged.geo, vcMat(), items.length);
      place.forEach((pm, i) => im.setMatrixAt(i, pm));
      im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere();
      const sc = Math.max(...items.map((m) => (Array.isArray(m.scale) ? m.scale[1] : m.scale) || 1));
      im.castShadow = items[0].shadow !== false && merged.h * sc > 0.5; im.receiveShadow = true; im.raycast = () => {};
      im.name = 'modelo:' + items[0].src.split('/').pop(); im.userData.sharedRes = true; holder.add(im);
    }
    for (const part of parts) {
      if (merged) { pushEdges(part); continue; }
      const im = new THREE.InstancedMesh(part.geo, flatMat(tint[part.name] || part.color), items.length);
      place.forEach((pm, i) => im.setMatrixAt(i, pm.clone().multiply(part.matrix)));
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere();
      if (!part.geo.boundingBox) part.geo.computeBoundingBox();
      const bb = part.geo.boundingBox, sc = Math.max(...items.map((m) => (Array.isArray(m.scale) ? m.scale[1] : m.scale) || 1)) * part.matrix.getMaxScaleOnAxis();
      im.castShadow = items[0].shadow !== false && (bb.max.y - bb.min.y) * sc > 0.5; // peça baixa (pneu, cone, pedrinha) não entra no passe de sombra; shadow:false no modelo = nunca
      im.receiveShadow = true;
      im.raycast = () => {}; // tiro e mira batem nas caixas de colisão, não na malha
      im.name = 'modelo:' + items[0].src.split('/').pop(); // só pra perfil/depuração
      im.userData.sharedRes = true; // geometria e material ficam no cache entre mapas
      holder.add(im);
      pushEdges(part);
    }
    return items.length;
  })).then((counts) => {
    if (edgeChunks.length) {
      let n = 0; for (const a of edgeChunks) n += a.length;
      const arr = new Float32Array(n); let o = 0; for (const a of edgeChunks) { arr.set(a, o); o += a.length; }
      const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(arr, 3));
      const lines = new THREE.LineSegments(eg, new THREE.LineBasicMaterial({ color: 0x2a1410 }));
      lines.raycast = () => {};
      holder.add(lines);
    }
    return counts.reduce((a, b) => a + b, 0);
  });
}
