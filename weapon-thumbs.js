import * as THREE from 'three';
import { applyWeaponCamo } from './weapon-camo.js';

// Um renderer só para todas as armas, como renderThumb em world.js.
let thumbRenderer = null;

// clone(true) grava o userData em JSON. Ferrolho, mão e corda apontam para
// objetos da própria arma, e isso faria o clone estourar. Troca por uma cópia
// segura só na hora do clone e devolve o userData original em seguida.
function cloneWeapon(group) {
  const saved = [];
  group.traverse((o) => {
    const data = o.userData || {};
    let safe;
    try {
      safe = JSON.parse(JSON.stringify(data));
    } catch {
      safe = {};
      if (data.noCamo) safe.noCamo = true;
    }
    saved.push(o, data);
    o.userData = safe;
  });
  try {
    return group.clone(true);
  } finally {
    for (let i = 0; i < saved.length; i += 2) saved[i].userData = saved[i + 1];
  }
}

// Tira mãos/antebraços (userData.noCamo) e a subárvore inteira. Não descarta
// geometry nem material: eles são os mesmos da arma de verdade.
function stripNoCamo(root) {
  if (root.userData && root.userData.noCamo) return false;
  const drop = [];
  root.traverse((o) => {
    if (o !== root && o.userData && o.userData.noCamo) drop.push(o);
  });
  for (const o of drop) if (o.parent) o.parent.remove(o);
  return true;
}

function shown(obj) {
  for (let o = obj; o; o = o.parent) if (!o.visible) return false;
  return true;
}

function boundsOfVisibleMeshes(root) {
  const box = new THREE.Box3();
  const part = new THREE.Box3();
  root.updateWorldMatrix(true, true);
  root.traverse((obj) => {
    if (!obj.isMesh || !obj.geometry || !shown(obj)) return;
    const geo = obj.geometry;
    if (geo.boundingBox === null) geo.computeBoundingBox();
    if (!geo.boundingBox) return;
    part.copy(geo.boundingBox).applyMatrix4(obj.matrixWorld);
    box.union(part);
  });
  return box;
}

// Miniaturas em tela retina: CSS × DPR (teto 3×). Sem isso o PNG fica pequeno e o CSS estica.
export function thumbDpr() {
  return Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 3);
}

// Recorta a borda transparente e, se precisar, amplia com suavização até minW×minH (pixels de dispositivo).
export function trimThumbToDataURL(src, minW, minH, pad = 6) {
  const c = document.createElement('canvas');
  c.width = src.width;
  c.height = src.height;
  const x = c.getContext('2d');
  x.drawImage(src, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height).data;
  let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
  for (let y = 0; y < c.height; y++) {
    for (let k = 0; k < c.width; k++) {
      if (d[(y * c.width + k) * 4 + 3] > 8) {
        if (k < x0) x0 = k;
        if (k > x1) x1 = k;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < x0) return (src.toDataURL ? src.toDataURL('image/png') : c.toDataURL('image/png'));
  const bw = x1 - x0 + 1 + pad * 2, bh = y1 - y0 + 1 + pad * 2;
  const scale = Math.max(1, (minW || 0) / bw, (minH || 0) / bh);
  const o = document.createElement('canvas');
  o.width = Math.max(1, Math.round(bw * scale));
  o.height = Math.max(1, Math.round(bh * scale));
  const ox = o.getContext('2d');
  ox.imageSmoothingEnabled = true;
  ox.imageSmoothingQuality = 'high';
  ox.drawImage(c, x0 - pad, y0 - pad, bw, bh, 0, 0, o.width, o.height);
  return o.toDataURL('image/png');
}

export function renderWeaponThumb(group, w = 256, h = 160, prepare) {
  if (!thumbRenderer) {
    thumbRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    thumbRenderer.setClearColor(0x000000, 0);
  }
  const dpr = thumbDpr();
  thumbRenderer.setPixelRatio(dpr);
  thumbRenderer.setSize(w, h, false);

  const clone = cloneWeapon(group);
  clone.visible = true;
  clone.position.set(0, 0, 0);
  clone.rotation.set(0, 0, 0);
  if (typeof prepare === 'function') prepare(clone);

  const scene = new THREE.Scene();
  scene.background = null;
  scene.fog = null;
  const hemi = new THREE.HemisphereLight(0xfff4e0, 0x6a5038, 2.1);
  const sun = new THREE.DirectionalLight(0xffffff, 1.8);
  sun.position.set(2, 3, 1);
  const fill = new THREE.DirectionalLight(0xfff2dc, 1.7);
  fill.position.set(-1, 1.4, -3);
  scene.add(hemi, sun, sun.target, fill);

  const keep = stripNoCamo(clone);
  if (keep) scene.add(clone);

  const cam = new THREE.PerspectiveCamera(30, w / h, 0.05, 50);
  if (keep) {
    const box = boundsOfVisibleMeshes(clone);
    if (!box.isEmpty()) {
      const center = box.getCenter(new THREE.Vector3());
      const radius = Math.max(box.getSize(new THREE.Vector3()).length() * 0.5, 1e-6);
      // Enquadra a arma de perto (o enquadramento antigo deixava muita borda; o CSS então esticava a foto cortada).
      const dist = radius / Math.tan(THREE.MathUtils.degToRad(cam.fov * 0.5)) * 1.18;
      const dir = new THREE.Vector3(2.25, 1.375, -3.625).normalize();
      cam.position.copy(center).addScaledVector(dir, dist);
      cam.near = Math.max(dist - radius * 2, radius * 0.01);
      cam.far = dist + radius * 4;
      cam.lookAt(center);
    }
  }
  cam.updateProjectionMatrix();

  thumbRenderer.render(scene, cam);
  const url = trimThumbToDataURL(thumbRenderer.domElement, Math.round(Math.max(w, 224) * dpr), Math.round(Math.max(h, 128) * dpr));
  if (clone.parent) scene.remove(clone);
  return url;
}

// No passe, no mínimo 2× (mesmo em tela 1×) e no máximo 3×, para a pintura não ficar mole no card.
export function thumbScale() {
  return Math.max(2, thumbDpr());
}

// As pinturas do jogo usam textura "pixel" (Nearest, sem mipmap). Em foto pequena isso vira areia.
// Só para a miniatura: cópia do material com textura suavizada (mipmap + anisotropia). A arma do jogo não muda.
function smoothThumbTextures(root, anisotropy) {
  const made = [];
  const cache = new Map();
  const soft = (tex) => {
    if (!tex || !tex.isTexture || tex.minFilter !== THREE.NearestFilter) return tex;
    if (!cache.has(tex)) {
      const c = tex.clone();
      c.minFilter = THREE.LinearMipmapLinearFilter;
      c.magFilter = THREE.LinearFilter;
      c.generateMipmaps = true;
      c.anisotropy = anisotropy;
      c.needsUpdate = true;
      cache.set(tex, c);
      made.push(c);
    }
    return cache.get(tex);
  };
  root.traverse((o) => {
    if (!o.isMesh || !o.material) return;
    const fix = (m) => {
      if (!m || !(m.map || m.emissiveMap)) return m;
      const mc = m.clone();
      if (mc.map) mc.map = soft(mc.map);
      if (mc.emissiveMap) mc.emissiveMap = soft(mc.emissiveMap);
      made.push(mc);
      return mc;
    };
    o.material = Array.isArray(o.material) ? o.material.map(fix) : fix(o.material);
  });
  return made;
}

function silhouetteBounds(src, pad = 2) {
  const c = document.createElement('canvas');
  c.width = src.width;
  c.height = src.height;
  const ctx = c.getContext('2d');
  ctx.drawImage(src, 0, 0);
  const d = ctx.getImageData(0, 0, c.width, c.height).data;
  let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
  for (let y = 0; y < c.height; y++) {
    for (let k = 0; k < c.width; k++) {
      if (d[(y * c.width + k) * 4 + 3] > 8) {
        if (k < x0) x0 = k;
        if (k > x1) x1 = k;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < x0) return null;
  x0 = Math.max(0, x0 - pad);
  y0 = Math.max(0, y0 - pad);
  x1 = Math.min(c.width - 1, x1 + pad);
  y1 = Math.min(c.height - 1, y1 + pad);
  return { c, x0, y0, bw: x1 - x0 + 1, bh: y1 - y0 + 1 };
}

// Desenha a silhueta inteira (sem cortar nada) no card, com folga pequena, reduzindo com suavização.
function drawContained(b, tw, th, margin) {
  const o = document.createElement('canvas');
  o.width = tw;
  o.height = th;
  const ox = o.getContext('2d');
  ox.imageSmoothingEnabled = true;
  ox.imageSmoothingQuality = 'high';
  const s = Math.min(tw * (1 - margin * 2) / b.bw, th * (1 - margin * 2) / b.bh);
  // Redução em duas etapas (metade de cada vez) tira o serrilhado de quem reduz 3–4× de uma vez.
  let cur = b.c, sx = b.x0, sy = b.y0, sw = b.bw, sh = b.bh;
  let w = sw, h = sh;
  const tgtW = b.bw * s, tgtH = b.bh * s;
  while (w * 0.5 > tgtW) {
    const half = document.createElement('canvas');
    half.width = Math.max(1, Math.round(w * 0.5));
    half.height = Math.max(1, Math.round(h * 0.5));
    const hx = half.getContext('2d');
    hx.imageSmoothingEnabled = true;
    hx.imageSmoothingQuality = 'high';
    hx.drawImage(cur, sx, sy, sw, sh, 0, 0, half.width, half.height);
    cur = half; sx = 0; sy = 0; sw = half.width; sh = half.height; w = half.width; h = half.height;
  }
  ox.drawImage(cur, sx, sy, sw, sh, (tw - tgtW) / 2, (th - tgtH) / 2, tgtW, tgtH);
  return { url: o.toDataURL('image/png'), s };
}

// Miniatura no tamanho real do card (CSS × escala), arma inteira e nítida.
// Renderiza em ~3,5× o tamanho final e reduz com suavização. Em card quase quadrado, uma arma comprida
// pode girar na diagonal (câmera inclinada) para ocupar mais do quadrado, sem cortar.
export function renderFittedWeaponThumb(group, boxW, boxH, prepare, opts = {}) {
  if (!thumbRenderer) {
    thumbRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    thumbRenderer.setClearColor(0x000000, 0);
  }
  const scale = Math.max(opts.minScale || 2, thumbDpr());
  const tw = Math.max(1, Math.round(boxW * scale));
  const th = Math.max(1, Math.round(boxH * scale));
  const side = Math.min(Math.round(Math.max(tw, th) * 3.5), thumbRenderer.capabilities.maxTextureSize, 1536);
  thumbRenderer.setPixelRatio(1);
  thumbRenderer.setSize(side, side, false);

  const clone = cloneWeapon(group);
  clone.visible = true;
  clone.position.set(0, 0, 0);
  clone.rotation.set(0, 0, 0);
  if (typeof prepare === 'function') prepare(clone);

  const scene = new THREE.Scene();
  scene.background = null;
  scene.fog = null;
  const hemi = new THREE.HemisphereLight(0xfff4e0, 0x6a5038, 2.1);
  const sun = new THREE.DirectionalLight(0xffffff, 1.8);
  sun.position.set(2, 3, 1);
  const fill = new THREE.DirectionalLight(0xfff2dc, 1.7);
  fill.position.set(-1, 1.4, -3);
  scene.add(hemi, sun, sun.target, fill);

  const keep = stripNoCamo(clone);
  const owned = keep ? smoothThumbTextures(clone, thumbRenderer.capabilities.getMaxAnisotropy()) : [];
  if (keep) scene.add(clone);

  const cam = new THREE.PerspectiveCamera(30, 1, 0.05, 50);
  let place = null;
  if (keep) {
    const box = boundsOfVisibleMeshes(clone);
    if (!box.isEmpty()) {
      const center = box.getCenter(new THREE.Vector3());
      const radius = Math.max(box.getSize(new THREE.Vector3()).length() * 0.5, 1e-6);
      const dist = radius / Math.tan(THREE.MathUtils.degToRad(cam.fov * 0.5)) * 1.2;
      const dir = new THREE.Vector3(2.25, 1.375, -3.625).normalize();
      place = (rollDeg) => {
        cam.position.copy(center).addScaledVector(dir, dist);
        cam.near = Math.max(dist - radius * 2, radius * 0.01);
        cam.far = dist + radius * 4;
        cam.up.set(0, 1, 0).applyAxisAngle(dir, THREE.MathUtils.degToRad(rollDeg));
        cam.lookAt(center);
        cam.updateProjectionMatrix();
      };
    }
  }
  const shoot = (roll) => {
    if (place) place(roll);
    thumbRenderer.render(scene, cam);
    const b = silhouetteBounds(thumbRenderer.domElement);
    return b ? { roll, b, s: Math.min(tw / b.bw, th / b.bh) } : null;
  };
  const margin = opts.margin ?? 0.06;
  let best = shoot(0);
  // Card quase quadrado + arma comprida (sobra muito espaço em cima/embaixo): tenta inclinar.
  if (best && place && boxW / boxH < 1.3 && best.b.bw / best.b.bh > 1.5) {
    for (const roll of [-36, -24, -12, 12, 24, 36]) {
      const r = shoot(roll);
      if (r && r.s > best.s * 1.04) best = r;
    }
  }
  const url = best ? drawContained(best.b, tw, th, margin).url : '';
  if (clone.parent) scene.remove(clone);
  for (const o of owned) o.dispose();
  return url;
}

// Prévia interativa isolada: clones e materiais próprios, sem tocar na arma da partida.
export function createWeaponViewer() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x6a5038, 2.5));
  const sun = new THREE.DirectionalLight(0xffffff, 3);
  sun.position.set(2, 4, -3); scene.add(sun);
  const camera = new THREE.PerspectiveCamera(30, 1, .01, 100);
  const pivot = new THREE.Group(); scene.add(pivot);
  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Prévia 3D da arma. Arraste ou use as setas para girar.');
  let clone, host, drag;
  function draw() {
    if (!host || !host.isConnected || !host.clientWidth || !host.clientHeight) return;
    const width = host.clientWidth, height = host.clientHeight;
    renderer.setSize(width, height, false); camera.aspect = width / height; camera.updateProjectionMatrix();
    const distance = 1.15 / Math.sin(Math.atan(Math.tan(Math.PI / 12) * Math.min(1, camera.aspect)));
    camera.position.set(0, .12, distance); camera.lookAt(0, 0, 0); renderer.render(scene, camera);
  }
  const resize = new ResizeObserver(draw);
  canvas.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (!drag) return;
    pivot.rotation.y += (e.clientX - drag[0]) * .009;
    pivot.rotation.x = THREE.MathUtils.clamp(pivot.rotation.x + (e.clientY - drag[1]) * .009, -1.2, 1.2);
    drag = [e.clientX, e.clientY]; draw();
  });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(event, () => { drag = null; });
  canvas.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault(); e.stopPropagation();
    if (e.key === 'ArrowLeft') pivot.rotation.y -= .15;
    if (e.key === 'ArrowRight') pivot.rotation.y += .15;
    if (e.key === 'ArrowUp') pivot.rotation.x -= .15;
    if (e.key === 'ArrowDown') pivot.rotation.x += .15;
    draw();
  });
  const materials = new Set();
  function clear() {
    resize.disconnect(); canvas.remove(); host = null; drag = null;
    if (clone) pivot.remove(clone);
    clone = null;
    for (const material of materials) material.dispose();
    materials.clear();
  }
  return {
    clear,
    show(mount, model, level = 0, prepare) {
      clear();
      host = mount; mount.appendChild(canvas); resize.observe(mount);
      if (!model) return;
      clone = cloneWeapon(model); stripNoCamo(clone);
      clone.visible = true; clone.position.set(0, 0, 0); clone.rotation.set(0, 0, 0);
      clone.traverse(o => {
        if (!o.isMesh) return;
        if (Array.isArray(o.material)) {
          o.material = o.material.map(m => m.clone());
          for (const material of o.material) materials.add(material);
          return;
        }
        const source = o.material;
        o.material = source.clone();
        materials.add(o.material);
        // Material.clone serializa userData e perde a referência usada para restaurar a pintura.
        if (source.userData.paintSrc) o.material.userData.paintSrc = source.userData.paintSrc;
      });
      if (prepare) prepare(clone);
      const box = boundsOfVisibleMeshes(clone), center = box.getCenter(new THREE.Vector3());
      const size = Math.max(box.getSize(new THREE.Vector3()).length() * .5, .01);
      clone.position.copy(center).multiplyScalar(-1 / size); clone.scale.setScalar(1 / size);
      pivot.rotation.set(.12, 2.5, 0); pivot.add(clone);
      // A mesma camuflagem do jogo, aplicada apenas na cópia da prévia.
      applyWeaponCamo(clone, level);
      clone.traverse(o => {
        if (!o.isMesh) return;
        for (const material of Array.isArray(o.material) ? o.material : [o.material]) {
          materials.add(material);
          const source = material.userData.paintSrc;
          if (source?.userData.thumbOwn) materials.add(source);
        }
      });
      draw();
    },
  };
}
