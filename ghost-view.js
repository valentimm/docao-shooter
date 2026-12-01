// Docão fantasma: só o contorno do rig, sem preenchimento, sem colisão e sem tiro.
import * as THREE from 'three';
import { makeDocao, setPose } from './docao.js';
import { GHOST_OPACITY, GHOST_TINT } from './shared/ghost.js?v=fantasma-outline';

const rimMat = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  depthTest: true,
  toneMapped: false,
  uniforms: {
    uColor: { value: new THREE.Color(GHOST_TINT) },
    uOpacity: { value: GHOST_OPACITY },
    uCut: { value: 0.2 },
  },
  vertexShader: `
    varying vec3 vNorm;
    varying vec3 vView;
    void main() {
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vNorm = normalize(mat3(modelViewMatrix) * normal);
      vView = normalize(-mv.xyz);
      gl_Position = projectionMatrix * mv;
    }
  `,
  fragmentShader: `
    uniform vec3 uColor;
    uniform float uOpacity;
    uniform float uCut;
    varying vec3 vNorm;
    varying vec3 vView;
    void main() {
      float d = abs(dot(normalize(vNorm), normalize(vView)));
      if (d > uCut) discard;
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
    if (!o.isMesh || !o.material) return;
    if (o.userData.isOutline) { o.visible = false; return; }
    const list = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of list) if (!fills.includes(m)) fills.push(m);
    o.material = rimMat;
  });
  return fills;
}

export function createGhost(parent, weapon) {
  // O corpo é o rig do Docão. O preenchimento some; fica o filete da silhueta.
  // A arma inteira do jogo puxa dezenas de malhas; aqui entra só o volume, no mesmo filete.
  const model = makeDocao('classico', { withGun: false });
  const gun = new THREE.Group();
  const long = (weapon | 0) === 6;
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(long ? 0.07 : 0.07, long ? 0.09 : 0.08, long ? 0.46 : 0.26),
    new THREE.MeshBasicMaterial({ color: long ? 0xd7b07a : 0xff9fb6 }),
  );
  body.position.z = long ? 0.08 : 0.04;
  gun.add(body);
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.016, long ? 0.28 : 0.12, 6),
    new THREE.MeshBasicMaterial({ color: 0x2a2d35 }),
  );
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.02, long ? 0.36 : 0.2);
  gun.add(barrel);
  gun.position.set(0.12, 0.92, 0.38);
  model.group.add(gun);
  const fills = ghostify(model.group);
  setPose(model, 'gun');
  const flash = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xd7e6ff, transparent: true, opacity: 0.35, depthWrite: false }),
  );
  flash.raycast = () => {};
  flash.visible = false;
  flash.position.set(0, 1.02, 0.85);
  model.group.add(flash);
  model.group.visible = false;
  model.group.name = 'fantasma';
  model.group.userData.ghost = true;
  model.group.userData.ghostOpacity = GHOST_OPACITY;
  parent.add(model.group);
  return { model, flash, rim: rimMat, fills, pose: 'gun', walk: 0, px: 0, pz: 0 };
}

function nearMul(dist) {
  if (!(dist >= 0) || dist >= 1.2) return 1;
  const t = dist / 1.2;
  const s = t * t * (3 - 2 * t);
  return 0.08 + 0.92 * s;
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
  if (view.rim) view.rim.uniforms.uOpacity.value = GHOST_OPACITY * sample.fade * mul;
  view.flash.material.opacity = 0.4 * sample.fade * mul;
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
