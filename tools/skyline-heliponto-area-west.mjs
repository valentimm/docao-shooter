// Estrutura base do Lounge e Escritório (interior oeste; detalhes externos de v1 ficam em skyline-v1-detail.glb)
export function buildWestArea(mc, planta) {
  // Piso de madeira do Lounge (térreo, deixando poço do elevador x=765..809, z=835..877 aberto)
  mc.addBoxPx(3, 598, 653, 765, 1020, -0.5, 0.0);
  mc.addBoxPx(3, 765, 653, 944, 835, -0.5, 0.0);
  mc.addBoxPx(3, 809, 835, 944, 877, -0.5, 0.0);
  mc.addBoxPx(3, 765, 877, 944, 1020, -0.5, 0.0);

  // Núcleo do Lounge em L (poço do elevador x=765..809, z=835..877 livre)
  mc.addBoxPx(3, 765, 779, 854, 835, 0.0, 9.0);
  mc.addBoxPx(3, 809, 877, 854, 983, 0.0, 9.0);
  mc.addBoxPx(3, 809, 835, 854, 877, 2.6, 9.0);
  // Bloco Lounge-Cozinha (coberto)
  mc.addPolyPx(1, [[800, 1020], [944, 1020], [944, 1148], [764, 1148], [764, 1084], [800, 1084]], 0.0, 3.9);

  // Pisos do 1º andar interno (Escritório + Corredor 1F)
  mc.addBoxPx(3, 598, 790, 764, 1020, 3.65, 3.9);
  mc.addBoxPx(3, 854, 741, 924, 1020, 3.65, 3.9);
  mc.addBoxPx(3, 764, 983, 924, 1020, 3.65, 3.9);

  // Laje de cobertura do Lounge + Escritório + Corredor 1F (altura real medida: 9.0..9.25 m)
  mc.addBoxPx(1, 598, 653, 944, 1020, 8.95, 9.25);

  // Paredes internas do Lounge e Escritório (excluindo as fachadas externas de v1 construídas em v1-detail.glb)
  const westInternalWallIds = new Set([
    'w_lounge_north', 'w_lounge_east', 'w_lounge_stair_n',
    'w_elev_n', 'w_elev_s', 'w_core_west_mid', 'w_alcove_step', 'w_core_south',
    'w_niche_w', 'w_niche_s',
    'w_f1w_office_north', 'w_f1w_office_east', 'w_f1w_corr_east'
  ]);
  for (const w of planta.walls) {
    if (!westInternalWallIds.has(w.id)) continue;
    const baseY = w.floor === 'floor1_west' ? 3.9 : 0.0;
    mc.addWallWithOpenings(1, 8, w, baseY);
  }
  // Complemento superior das paredes internas norte/leste do Lounge até 9.0 m
  mc.addBoxPx(1, 598, 650, 944, 656, 7.5, 9.0);
  // Escada interna do Lounge (térreo -> corredor 1F)
  const stInt = planta.stairs.find(s => s.id === 'st_lounge_interior');
  if (stInt) mc.addStairsPx(14, stInt.rect, 0.0, 3.9, stInt.ascend_dir, stInt.steps);

  // Móveis internos do Lounge / Escritório
  for (const f of planta.furniture) {
    if (f.id === 'furn_lounge_piano') mc.addPolyPx(10, f.polygon, 0.0, 1.0);
    else if (f.id === 'furn_lounge_bar_L') mc.addPolyPx(10, f.polygon, 0.0, 1.05);
    else if (f.id === 'furn_gym_table') mc.addBoxPx(5, f.rect[0], f.rect[1], f.rect[2], f.rect[3], 0.0, 0.85);
  }
  // Mesa de reunião do Escritório (visível em v2/f_0080)
  mc.addBoxPx(3, 682, 905, 738, 955, 3.9 + 0.68, 3.9 + 0.78);
  mc.addBoxPx(11, 694, 916, 726, 944, 3.9, 3.9 + 0.68);
}
