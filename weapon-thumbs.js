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

// Recorta a transparência e desenha a arma no retângulo do card, com recorte limitado
// nas pontas (não deixa o rifle virar uma faixa fininha no meio do card).
export function composeThumbInBox(src, boxW, boxH, { minScale = 2, pad = 2, margin = 0.04, maxCrop = 0.34 } = {}) {
  const scale = Math.max(minScale, thumbDpr());
  const tw = Math.max(1, Math.round(boxW * scale));
  const th = Math.max(1, Math.round(boxH * scale));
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
  const o = document.createElement('canvas');
  o.width = tw;
  o.height = th;
  const ox = o.getContext('2d');
  ox.imageSmoothingEnabled = true;
  ox.imageSmoothingQuality = 'high';
  if (x1 < x0) return o.toDataURL('image/png');
  x0 = Math.max(0, x0 - pad);
  y0 = Math.max(0, y0 - pad);
  x1 = Math.min(c.width - 1, x1 + pad);
  y1 = Math.min(c.height - 1, y1 + pad);
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
  const availW = tw * (1 - margin * 2), availH = th * (1 - margin * 2);
  const contain = Math.min(availW / bw, availH / bh);
  const cover = Math.max(availW / bw, availH / bh);
  const s = Math.min(cover, contain / Math.max(1 - maxCrop, 0.45));
  const dw = bw * s, dh = bh * s;
  ox.drawImage(c, x0, y0, bw, bh, (tw - dw) / 2, (th - dh) / 2, dw, dh);
  return o.toDataURL('image/png');
}

// Miniatura no tamanho real do card (CSS × escala), já enquadrada para preencher a área.
export function renderFittedWeaponThumb(group, boxW, boxH, prepare, opts = {}) {
  if (!thumbRenderer) {
    thumbRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    thumbRenderer.setClearColor(0x000000, 0);
  }
  const scale = Math.max(opts.minScale || 2, thumbDpr());
  const tw = Math.max(1, Math.round(boxW * scale));
  const th = Math.max(1, Math.round(boxH * scale));
  // Render folgado e em alta: o enquadramento final é o recorte da silhueta, não a AABB 3D.
  const side = Math.max(tw, th, 192) * 2;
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
  if (keep) scene.add(clone);

  const cam = new THREE.PerspectiveCamera(30, 1, 0.05, 50);
  if (keep) {
    const box = boundsOfVisibleMeshes(clone);
    if (!box.isEmpty()) {
      const center = box.getCenter(new THREE.Vector3());
      const radius = Math.max(box.getSize(new THREE.Vector3()).length() * 0.5, 1e-6);
      const dist = radius / Math.tan(THREE.MathUtils.degToRad(cam.fov * 0.5)) * 1.2;
      const dir = new THREE.Vector3(2.25, 1.375, -3.625).normalize();
      cam.position.copy(center).addScaledVector(dir, dist);
      cam.near = Math.max(dist - radius * 2, radius * 0.01);
      cam.far = dist + radius * 4;
      cam.lookAt(center);
    }
  }
  cam.updateProjectionMatrix();
  thumbRenderer.render(scene, cam);
  const aspect = boxW / Math.max(boxH, 1e-6);
  const maxCrop = opts.maxCrop ?? (aspect > 1.3 ? 0.05 : 0.34);
  const url = composeThumbInBox(thumbRenderer.domElement, boxW, boxH, {
    minScale: opts.minScale || 2,
    margin: opts.margin ?? 0.04,
    maxCrop,
  });
  if (clone.parent) scene.remove(clone);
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
  return {
    show(mount, model, level = 0, prepare) {
      if (clone) {
        pivot.remove(clone);
        clone.traverse(o => { if (o.isMesh) for (const m of Array.isArray(o.material) ? o.material : [o.material]) m.dispose(); });
      }
      resize.disconnect(); host = mount; mount.appendChild(canvas); resize.observe(mount);
      if (!model) return;
      clone = cloneWeapon(model); stripNoCamo(clone);
      clone.visible = true; clone.position.set(0, 0, 0); clone.rotation.set(0, 0, 0);
      clone.traverse(o => {
        if (!o.isMesh) return;
        if (Array.isArray(o.material)) {
          o.material = o.material.map(m => m.clone());
          return;
        }
        const source = o.material;
        o.material = source.clone();
        // Material.clone serializa userData e perde a referência usada para restaurar a pintura.
        if (source.userData.paintSrc) o.material.userData.paintSrc = source.userData.paintSrc;
      });
      if (prepare) prepare(clone);
      const box = boundsOfVisibleMeshes(clone), center = box.getCenter(new THREE.Vector3());
      const size = Math.max(box.getSize(new THREE.Vector3()).length() * .5, .01);
      clone.position.copy(center).multiplyScalar(-1 / size); clone.scale.setScalar(1 / size);
      pivot.rotation.set(.12, 2.5, 0); pivot.add(clone);
      // A mesma camuflagem do jogo, aplicada apenas na cópia da prévia.
      applyWeaponCamo(clone, level); draw();
    },
  };
}
