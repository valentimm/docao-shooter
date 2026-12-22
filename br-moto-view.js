// Motos do Battle Royale: malha low-poly no estilo dos carros Kenney + sync do snapshot.
import * as THREE from 'three';
import { MOTO, unpackMotos, nearestMoto, motoOfRider, stepMoto, drainMotoFuel, motoHasFuel } from './shared/br-moto.js';

function mat(color, extras = {}) { return new THREE.MeshLambertMaterial({ color, ...extras }); }

function add(g, mesh, x, y, z, rx = 0, ry = 0, rz = 0) {
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  g.add(mesh);
  return mesh;
}

function makeWheel() {
  const w = new THREE.Group();
  const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.13, 14), mat(0x1b1d22));
  tire.rotation.z = Math.PI / 2;
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.145, 10), mat(0xc5c8ce));
  rim.rotation.z = Math.PI / 2;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.16, 8), mat(0x4a4e57));
  hub.rotation.z = Math.PI / 2;
  w.add(tire, rim, hub);
  return w;
}

export function makeMotoMesh() {
  const g = new THREE.Group();
  const paint = mat(0xd24a3a);
  const paintDark = mat(0xa33328);
  const metal = mat(0x8d939c);
  const dark = mat(0x24272e);
  const rubber = mat(0x1a1c20);
  const seatM = mat(0x3a2a22);
  const chrome = mat(0xd7dbe2);
  const lamp = mat(0xffe08a);
  const tail = mat(0xff3b30);

  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 1.18), paint), 0, 0.5, -0.02);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.42), paintDark), 0, 0.42, -0.48);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.2, 0.5), paint), 0, 0.72, 0.1);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.28), dark), 0, 0.84, 0.1);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.34), dark), 0, 0.4, 0.02);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.07, 0.08), metal), 0.16, 0.4, 0.02);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.07, 0.08), metal), -0.16, 0.4, 0.02);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 0.4), seatM), 0, 0.7, -0.28);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.12, 0.16), seatM), 0, 0.78, -0.48);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.08, 0.46), paint), 0, 0.62, 0.52);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.07, 0.38), paintDark), 0, 0.58, -0.58);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.46, 0.07), chrome), 0.1, 0.62, 0.5, 0.28);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.46, 0.07), chrome), -0.1, 0.62, 0.5, 0.28);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.05, 0.05), dark), 0, 0.96, 0.4);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.06), rubber), 0.3, 0.96, 0.4);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.06), rubber), -0.3, 0.96, 0.4);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.04), metal), 0.26, 1.04, 0.34);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.04), metal), -0.26, 1.04, 0.34);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.02), chrome), 0.26, 1.12, 0.34);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.02), chrome), -0.26, 1.12, 0.34);
  add(g, new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), lamp), 0, 0.66, 0.74);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.04), tail), 0, 0.62, -0.74);
  add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.42, 8), metal), 0.2, 0.34, -0.28, Math.PI / 2);
  add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.1, 8), dark), 0.2, 0.34, -0.52, Math.PI / 2);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.28, 0.04), metal), 0.16, 0.22, -0.18, 0, 0, 0.4);
  add(g, new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.08), dark), 0, 0.34, 0.18);

  const wF = makeWheel(); wF.position.set(0, 0.31, 0.54); g.add(wF);
  const wB = makeWheel(); wB.position.set(0, 0.31, -0.52); g.add(wB);
  g.userData.wheels = [wF, wB];
  return g;
}

export function createMotoView(scene) {
  const root = new THREE.Group(); root.name = 'br-motos'; root.visible = false; scene.add(root);
  const meshes = new Map();
  const V = {
    active: false, list: [], myId: 0,
    start(rows, myId) { V.active = true; V.myId = myId | 0; root.visible = true; V.apply(rows); },
    stop() { V.active = false; V.list = []; for (const m of meshes.values()) root.remove(m); meshes.clear(); root.visible = false; },
    apply(rows) {
      if (!V.active) return;
      const next = unpackMotos(rows);
      const keep = new Set();
      for (const m of next) {
        keep.add(m.id);
        let mesh = meshes.get(m.id);
        if (!mesh) { mesh = makeMotoMesh(); meshes.set(m.id, mesh); root.add(mesh); }
        const local = V.list.find((x) => x.id === m.id);
        // quem está montado prediz no cliente; o snapshot só corrige se afastou demais
        const pending = local && local.rider === V.myId && m.rider === 0 && m.alive && performance.now() - (local.mountAt || 0) < 450;
        if (local && local.rider === V.myId && m.alive && (m.rider === V.myId || pending)) {
          if (m.rider === V.myId && Math.hypot(local.x - m.x, local.z - m.z) > 2.4) { const keep = local.mountAt; Object.assign(local, m); local.mountAt = keep; }
          else { local.hp = m.hp; local.alive = m.alive; local.fuel = m.fuel; if (m.rider === V.myId) local.rider = m.rider; }
        } else if (local) Object.assign(local, m);
        else V.list.push(m);
      }
      V.list = V.list.filter((m) => keep.has(m.id));
      for (const [id, mesh] of meshes) if (!keep.has(id)) { root.remove(mesh); meshes.delete(id); }
    },
    mine() { return motoOfRider(V.list, V.myId); },
    near(pos) { return nearestMoto(V.list, pos); },
    riding() { return !!V.mine(); },
    drive(input, dt, P) {
      const m = V.mine(); if (!m) return null;
      drainMotoFuel(m, dt);
      const go = motoHasFuel(m) ? input : { throttle: 0, steer: input && input.steer || 0 };
      stepMoto(m, go, dt, P);
      return m;
    },
    update(dt) {
      if (!V.active) return;
      for (const m of V.list) {
        const mesh = meshes.get(m.id); if (!mesh) continue;
        mesh.visible = !!m.alive;
        if (!m.alive) continue;
        mesh.position.set(m.x, m.y, m.z);
        mesh.rotation.y = m.yaw + Math.PI; // a malha nasce com a frente em +Z; o yaw da moto olha pra -Z
        const spin = (m.spd || 0) * dt / 0.31;
        for (const w of mesh.userData.wheels || []) w.rotation.x += spin;
        const hurt = 1 - Math.max(0, m.hp) / MOTO.hp;
        mesh.traverse((o) => { if (o.isMesh && o.material && o.material.emissive) o.material.emissive.setRGB(hurt * 0.35, 0, 0); });
      }
    },
    hitSpheres() { return V.list.filter((m) => m.alive).map((m) => ({ h: m, c: { x: m.x, y: m.y + MOTO.hitY, z: m.z }, r: MOTO.hitR, moto: true })); },
  };
  return V;
}
