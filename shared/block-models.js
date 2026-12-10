// ============================================================
//  Modelos GLB decorativos dentro de mapas de bloco (opcional).
//  map.models = [{ src, x, y?, z, rot?, scale?, tint?, edges?, collide?: [[x0,y0,z0,x1,y1,z1], ...] }]
//  O visual é só do cliente (block-models.js). A colisão é sempre caixa: cada item de
//  `collide` vira uma caixa `hide` em map.boxes, então world.js (cliente), mapSolids (servidor),
//  o tiro e o nav enxergam exatamente as mesmas caixas. Mapa sem `models` não muda nada.
//  Sem DOM e sem Three.js.
// ============================================================

// caixas de colisão dos modelos, no formato de map.boxes (invisíveis: hide)
export function modelBoxes(models) {
  const out = [];
  for (const m of models || []) for (const b of m.collide || []) out.push({ b: b.map((v) => Math.round(v * 1000) / 1000), hide: true, model: m.src });
  return out;
}

// Peça "cliff_block" do Kenney Nature Kit: cubo de 1 m com a base no chão e centro em x/z.
// Escalada em [sx, sy, sz] continua uma caixa, então a colisão é 1 caixa igual à malha.
export function blockModel(src, x, z, sx, sy, sz = sx, opts = {}) {
  const y = opts.y || 0;
  return { src, x, y, z, scale: [sx, sy, sz], ...opts, collide: [[x - sx / 2, y, z - sz / 2, x + sx / 2, y + sy, z + sz / 2]] };
}
