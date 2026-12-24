// ============================================================
//  Portas automáticas (Galpão do Chiqueiro — Death Room).
//  Determinístico, sem DOM e sem Three.js: o servidor roda a 20 Hz e decide;
//  o cliente usa o mesmo estado no modo offline/exploração e sincroniza via
//  `adoors` no start e eventos `['adoor', id, 1|0]` nos snapshots.
// ============================================================
export const AUTO_DOOR = {
  openDist: 2.5,   // m: distância da abertura que dispara a contagem pra abrir
  openDelay: 0.15,  // s: espera antes de abrir depois que alguém chega a <= openDist
  closeDist: 3.0,  // m: ninguém a <= closeDist (nem na abertura) pra começar a fechar
  closeDelay: 2.0, // s: espera sem ninguém por perto antes de fechar
  clearPad: 0.55,  // m: folga de corpo na abertura pra não fechar em cima de ninguém
};

// Distância horizontal de (x, z) até o retângulo [x0..x1] × [z0..z1]
function distToRect(x, z, d) {
  const dx = x < d.x0 ? d.x0 - x : x > d.x1 ? x - d.x1 : 0;
  const dz = z < d.z0 ? d.z0 - z : z > d.z1 ? z - d.z1 : 0;
  return Math.hypot(dx, dz);
}

function entityOnFloor(e, d) {
  if (!e || !e.alive || !e.pos) return false;
  // Quem está no corredor de cima (y ≈ 4,1 m) não aciona as portas do térreo (y = 0..3 m)
  return e.pos.y >= d.y0 - 0.5 && e.pos.y < d.y1 + 0.2;
}

function inOpening(e, d) {
  const p = AUTO_DOOR.clearPad;
  return e.pos.x >= d.x0 - p && e.pos.x <= d.x1 + p && e.pos.z >= d.z0 - p && e.pos.z <= d.z1 + p;
}

export function createAutoDoors(map) {
  const defs = (map && Array.isArray(map.autoDoors)) ? map.autoDoors : [];
  if (!defs.length) return null;
  const doors = defs.map((def) => ({
    id: def.id,
    def,
    open: false,
    timer: 0,
    solid: {
      min: { x: def.x0, y: def.y0, z: def.z0 },
      max: { x: def.x1, y: def.y1, z: def.z1 },
      ramp: null,
      cover: true, // bloqueia bala sem penetração (shared/penetration.js)
      door: true,
      autoDoorId: def.id,
    },
  }));
  const byId = new Map(doors.map((d) => [d.id, d]));

  function step(ents, dt) {
    const events = [];
    if (!(dt > 0)) return events;
    for (const d of doors) {
      const def = d.def;
      if (!d.open) {
        let near = false;
        for (const e of ents) {
          if (!entityOnFloor(e, def)) continue;
          if (distToRect(e.pos.x, e.pos.z, def) <= AUTO_DOOR.openDist) { near = true; break; }
        }
        if (near) {
          d.timer += dt;
          if (d.timer >= AUTO_DOOR.openDelay - 1e-6) {
            d.open = true;
            d.timer = 0;
            events.push(['adoor', d.id, 1]);
          }
        } else {
          d.timer = 0;
        }
      } else {
        let hold = false;
        for (const e of ents) {
          if (!entityOnFloor(e, def)) continue;
          if (inOpening(e, def) || distToRect(e.pos.x, e.pos.z, def) <= AUTO_DOOR.closeDist) { hold = true; break; }
        }
        if (hold) {
          d.timer = 0;
        } else {
          d.timer += dt;
          if (d.timer >= AUTO_DOOR.closeDelay - 1e-6) {
            d.open = false;
            d.timer = 0;
            events.push(['adoor', d.id, 0]);
          }
        }
      }
    }
    return events;
  }

  function solids() {
    const out = [];
    for (const d of doors) if (!d.open) out.push(d.solid);
    return out;
  }

  function pack() {
    return doors.map((d) => [d.id, d.open ? 1 : 0]);
  }

  function applyPack(arr) {
    if (!Array.isArray(arr)) return;
    for (const row of arr) {
      if (!Array.isArray(row)) continue;
      const d = byId.get(row[0]);
      if (d) { d.open = !!row[1]; d.timer = 0; }
    }
  }

  function setOpen(id, isOpen) {
    const d = byId.get(id);
    if (!d) return false;
    d.open = !!isOpen;
    d.timer = 0;
    return true;
  }

  return { doors, byId, step, solids, pack, applyPack, setOpen };
}
