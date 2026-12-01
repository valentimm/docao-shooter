// Docão fantasma: só a silhueta externa do corpo inteiro, sem preenchimento e sem linhas internas.
import * as THREE from 'three';
import { makeDocao, setPose } from './docao.js';
import { GHOST_OPACITY, GHOST_TINT } from './shared/ghost.js?v=fantasma-silhueta';

const PX = 2.0;

const stencilMat = new THREE.MeshBasicMaterial({
  colorWrite: false,
  depthWrite: false,
  depthTest: true,
  side: THREE.DoubleSide,
  stencilWrite: true,
  stencilRef: 1,
  stencilFunc: THREE.AlwaysStencilFunc,
  stencilZPass: THREE.ReplaceStencilOp,
  stencilFail: THREE.KeepStencilOp,
  stencilZFail: THREE.KeepStencilOp,
});

const rimMat = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  depthTest: true,
  toneMapped: false,
  side: THREE.FrontSide,
  stencilWrite: true,
  stencilRef: 1,
  stencilFunc: THREE.NotEqualStencilFunc,
  stencilZPass: THREE.KeepStencilOp,
  stencilFail: THREE.KeepStencilOp,
  stencilZFail: THREE.KeepStencilOp,
  uniforms: {
    uColor: { value: new THREE.Color(GHOST_TINT) },
    uOpacity: { value: GHOST_OPACITY },
    uPx: { value: PX },
    uRes: { value: new THREE.Vector2(1280, 800) },
  },
  vertexShader: `
    uniform float uPx;
    uniform vec2 uRes;
    void main() {
      vec4 clip = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      vec3 n = normalize(normalMatrix * normal);
      vec2 dir = (projectionMatrix * vec4(n, 0.0)).xy;
      float len = length(dir);
      dir = len > 1e-5 ? dir / len : vec2(1.0, 0.0);
      clip.xy += dir * uPx * clip.w * (2.0 / uRes);
      gl_Position = clip;
    }
  `,
  fragmentShader: `
    uniform vec3 uColor;
    uniform float uOpacity;
    void main() {
      gl_FragColor = vec4(uColor, uOpacity);
    }
  `,
});

function ghostify(group) {
  const fills = [];
  group.traverse((o) => {
    o.raycast = () => {};
    o.castShadow = false;
    o.receiveShadow = false;
    if (o.userData.isOutline) { o.visible = false; return; }
    if (!o.isMesh || !o.material || o.userData.ghostRim) return;
    const list = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of list) if (!fills.includes(m)) fills.push(m);
    o.material = stencilMat;
    o.renderOrder = 2;
    const rim = new THREE.Mesh(o.geometry, rimMat);
    rim.userData.ghostRim = true;
    rim.raycast = () => {};
    rim.castShadow = false;
    rim.receiveShadow = false;
    rim.renderOrder = 3;
    o.add(rim);
  });
  return fills;
}

export function createGhost(parent, weapon) {
  // O rig continua animando. O stencil marca a união de todas as peças;
  // a linha só aparece fora dessa máscara, então olhos e emendas internas somem.
  const model = makeDocao('classico', { withGun: false });
  const fills = ghostify(model.group);
  setPose(model, 'gun');
  const flash = new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xd7e6ff, transparent: true, opacity: 0.35, depthWrite: false }),
  );
  flash.raycast = () => {};
  flash.visible = false;
  flash.renderOrder = 4;
  flash.position.set(0, 1.02, 0.85);
  model.group.add(flash);
  model.group.visible = false;
  model.group.name = 'fantasma';
  model.group.userData.ghost = true;
  model.group.userData.ghostOpacity = GHOST_OPACITY;
  parent.add(model.group);
  return { model, flash, rim: rimMat, fills, pose: 'gun', walk: 0, px: 0, pz: 0, weapon: weapon | 0 };
}

function nearMul(dist) {
  if (!(dist >= 0) || dist >= 1.2) return 1;
  const t = dist / 1.2;
  const s = t * t * (3 - 2 * t);
  return 0.08 + 0.92 * s;
}
function viewSize() {
  const c = document.querySelector('canvas');
  if (!c) return [1280, 800];
  return [c.width || c.clientWidth || 1280, c.height || c.clientHeight || 800];
}
export function poseGhost(view, sample, dt, eye) {
  if (!view) return;
  const g = view.model.group;
  if (!sample || !(sample.fade > 0)) {
    g.visible = false;
    view.flash.visible = false;
    return;
  }
  g.visible = true;
  const speed = dt > 0 ? Math.hypot(sample.x - view.px, sample.z - view.pz) / dt : 0;
  view.walk += Math.min(0.05, dt || 0) * Math.min(speed, 12) * 2.2;
  view.px = sample.x;
  view.pz = sample.z;
  const bob = speed > 0.8 ? Math.abs(Math.sin(view.walk)) * 0.035 : 0;
  g.position.set(sample.x, (sample.y || 0) + bob, sample.z);
  g.rotation.y = (sample.yaw || 0) + Math.PI;
  const pose = sample.reload ? 'reload' : 'gun';
  if (pose !== view.pose) { setPose(view.model, pose); view.pose = pose; }
  if (view.model.legs && view.model.legs[0]) {
    const swing = Math.sin(view.walk) * 0.5 * Math.min(1, speed / 4);
    view.model.legs[0].rotation.x = swing;
    if (view.model.legs[1]) view.model.legs[1].rotation.x = -swing;
  }
  if (view.model.head) view.model.head.rotation.x = -(sample.pitch || 0) * 0.4;
  view.flash.visible = !!sample.shot && sample.fade > 0.25;
  let mul = 1;
  if (eye && Number.isFinite(eye.x)) {
    const dx = (sample.x || 0) - eye.x;
    const dy = ((sample.y || 0) + 0.95) - eye.y;
    const dz = (sample.z || 0) - eye.z;
    mul = nearMul(Math.hypot(dx, dy, dz));
  }
  const size = viewSize();
  view.rim.uniforms.uRes.value.set(size[0], size[1]);
  view.rim.uniforms.uOpacity.value = GHOST_OPACITY * sample.fade * mul;
  view.flash.material.opacity = 0.35 * sample.fade * mul;
}

export function disposeGhost(view) {
  if (!view) return;
  const g = view.model.group;
  if (g.parent) g.parent.remove(g);
  for (const m of view.fills || []) m.dispose();
  if (view.flash) {
    view.flash.geometry.dispose();
    view.flash.material.dispose();
  }
}
