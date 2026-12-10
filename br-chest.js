// ============================================================
//  Battle Royale: baú de loot. A arma do chão (sistema 'gg' de sempre, tecla F) fica em cima de
//  um baú de madeira com ferragens na cor da raridade, brilho saindo da tampa, anel no chão e
//  um feixe de luz pra achar de longe. Só visual: pegar a arma continua igual.
//  O grupo tem a origem na altura da arma (a mesma posição que o servidor manda).
// ============================================================
import * as THREE from 'three';

const G = {}; // geometrias compartilhadas (54 baús na Ilha)
function geo() {
  if (G.base) return G;
  G.base = new THREE.BoxGeometry(0.92, 0.46, 0.58);
  G.plank = new THREE.BoxGeometry(0.94, 0.05, 0.6);
  G.band = new THREE.BoxGeometry(0.07, 0.5, 0.62);
  G.lid = new THREE.BoxGeometry(0.94, 0.14, 0.6);
  G.lidBand = new THREE.BoxGeometry(0.07, 0.16, 0.62);
  G.lock = new THREE.BoxGeometry(0.14, 0.16, 0.05);
  G.glow = new THREE.PlaneGeometry(0.86, 0.52);
  G.ring = new THREE.RingGeometry(0.62, 0.86, 32);
  G.beam = new THREE.CylinderGeometry(0.1, 0.24, 7, 14, 1, true);
  G.beam.translate(0, 3.5, 0);
  return G;
}
const M = {}; // materiais por cor
function mats(color) {
  if (M[color]) return M[color];
  const c = new THREE.Color(color);
  M[color] = {
    wood: new THREE.MeshLambertMaterial({ color: 0xa8662e }),
    dark: new THREE.MeshLambertMaterial({ color: 0x6a3816 }),
    band: new THREE.MeshBasicMaterial({ color: c }), // ferragem na cor da raridade (não escurece na sombra)
    lock: new THREE.MeshBasicMaterial({ color: 0xffe28a }),
    glow: new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }),
    ring: new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.55, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }),
    beam: new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false }), // mistura normal: aparece até contra o céu claro
  };
  return M[color];
}

// gun: o grupo da arma (gira sozinho). above: altura da arma acima do chão daquele ponto.
export function makeBRChest(gun, color = '#ffd27a', above = 1.1, tier = 'comum') {
  const g = geo(), m = mats(color);
  const root = new THREE.Group(); root.name = 'br-chest';
  const chest = new THREE.Group(); chest.position.y = -above; root.add(chest);
  const base = new THREE.Mesh(g.base, m.wood); base.position.y = 0.23; base.castShadow = true; base.receiveShadow = true; chest.add(base);
  for (const y of [0.1, 0.24, 0.38]) { const p = new THREE.Mesh(g.plank, m.dark); p.position.y = y; p.scale.y = 0.4; chest.add(p); } // frestas entre as tábuas
  for (const x of [-0.36, 0, 0.36]) { const b = new THREE.Mesh(g.band, m.band); b.position.set(x, 0.24, 0); chest.add(b); }
  // tampa entreaberta (dobradiça atrás): a luz da raridade escapa pela fresta
  const hinge = new THREE.Group(); hinge.position.set(0, 0.47, -0.3); hinge.rotation.x = -0.55; chest.add(hinge);
  const lid = new THREE.Mesh(g.lid, m.wood); lid.position.set(0, 0.07, 0.3); lid.castShadow = true; hinge.add(lid);
  for (const x of [-0.36, 0, 0.36]) { const b = new THREE.Mesh(g.lidBand, m.band); b.position.set(x, 0.07, 0.3); hinge.add(b); }
  const lock = new THREE.Mesh(g.lock, m.lock); lock.position.set(0, 0.36, 0.3); chest.add(lock);
  const glow = new THREE.Mesh(g.glow, m.glow); glow.rotation.x = -Math.PI / 2; glow.position.y = 0.475; chest.add(glow);
  const ring = new THREE.Mesh(g.ring, m.ring); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; chest.add(ring);
  const beam = new THREE.Mesh(g.beam, m.beam); beam.position.y = 0.48; beam.renderOrder = 3; chest.add(beam);
  if (tier === 'epica' || tier === 'rara') beam.scale.set(1.3, 1.25, 1.3); // raridade alta: feixe mais grosso e alto
  // a arma flutua logo acima da tampa (nunca enterrada no baú quando cai no chão)
  const top = -above + 0.62;
  const spin = new THREE.Group(); spin.position.y = Math.max(0, top + 0.28); spin.add(gun); root.add(spin);
  gun.scale.setScalar(1.25);
  const phase = Math.random() * 6.28;
  root.userData.spin = spin;
  root.userData.tick = (t) => {
    const k = 0.5 + 0.5 * Math.sin(t * 3 + phase);
    spin.position.y = Math.max(0, top + 0.28) + k * 0.08;
    ring.scale.setScalar(0.92 + k * 0.16);
  };
  return root;
}
