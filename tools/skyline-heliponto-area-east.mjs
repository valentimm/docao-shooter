export function buildEastArea(mc, planta) {
  // Ground floors: Suite (wood), Bathroom (marble, leaving secret stair well x=1263..1340, z=825..874 open!), East Garden (concrete + grass)
  mc.addBoxPx(3, 1184, 658, 1452, 825, -0.6, 0.0);
  mc.addBoxPx(4, 1184, 825, 1263, 1148, -0.6, 0.0);
  mc.addBoxPx(4, 1263, 874, 1485, 1148, -0.6, 0.0);
  mc.addBoxPx(4, 1340, 825, 1485, 874, -0.6, 0.0);
  mc.addBoxPx(0, 1485, 670, 1906, 1148, -0.6, 0.0);
  mc.addBoxPx(7, 1380, 1148, 1906, 1292, -0.6, 0.0);
  // Raised timber deck NE (v5/f_0020)
  mc.addBoxPx(3, 1492, 673, 1568, 798, -0.6, 0.35);

  // Chamfered East Core hatched blocks & raised East Planters
  for (const id of ['s_east_core_sw', 's_east_core_se', 's_east_core_ne']) {
    const s = planta.solids.find(o => o.id === id);
    if (s) mc.addPolyPx(1, s.polygon, 0.0, s.h_m);
  }
  const pNE = planta.solids.find(o => o.id === 's_east_planter_ne');
  if (pNE) {
    mc.addPolyPx(2, pNE.polygon, 0.0, 1.5);
    mc.addPolyPx(13, pNE.polygon, 1.5, 2.8);
  }
  const pSE = planta.solids.find(o => o.id === 's_east_planter_se');
  if (pSE) {
    mc.addBoxPx(2, pSE.rect[0], pSE.rect[1], pSE.rect[2], pSE.rect[3], 0.0, 1.5);
    mc.addBoxPx(13, pSE.rect[0], pSE.rect[1], pSE.rect[2], pSE.rect[3], 1.5, 2.8);
  }

  // 1st Floor East / Roof slabs (y=3.9m) — North Roof with skylight hole [1285,695,1385,765] (v4/f_0010, v5/f_0008)!
  mc.addBoxPx(0, 1184, 658, 1485, 695, 3.65, 3.9);
  mc.addBoxPx(0, 1184, 765, 1485, 825, 3.65, 3.9);
  mc.addBoxPx(0, 1184, 695, 1285, 765, 3.65, 3.9);
  mc.addBoxPx(0, 1385, 695, 1485, 765, 3.65, 3.9);
  // Center corridor + South terrace
  mc.addBoxPx(0, 1274, 825, 1370, 1030, 3.65, 3.9);
  mc.addBoxPx(0, 1274, 1030, 1485, 1148, 3.65, 3.9);
  // Upper roof over East Roof central corridor (v5/f_0095)
  mc.addBoxPx(1, 1274, 825, 1370, 1030, 7.8, 8.2);
  // Roof parapets around North Roof & skylight curb
  mc.addBoxPx(1, 1184, 658, 1485, 664, 3.9, 4.9);
  mc.addBoxPx(1, 1184, 658, 1190, 825, 3.9, 4.9);
  mc.addBoxPx(1, 1479, 658, 1485, 825, 3.9, 4.9);

  // Suite, Bathroom & East Roof walls
  const eastWallIds = new Set([
    'w_suite_west','w_suite_north','w_suite_east',
    'w_bath_north_div','w_bath_north_e','w_bath_north_stub','w_bath_stair_w','w_bath_stair_s',
    'w_bath_closet_v','w_bath_closet_hook','w_bath_east_bay',
    'w_bath_east_niche_n','w_bath_east_niche_e','w_bath_east_niche_e2','w_bath_east_niche_s',
    'w_suite_ne_stub','w_east_stair_south','w_f1e_corr_w','w_f1e_corr_e'
  ]);
  for (const w of planta.walls) {
    if (!eastWallIds.has(w.id)) continue;
    const baseY = w.floor === 'floor1_east' ? 3.9 : 0.0;
    mc.addWallWithOpenings(1, 8, w, baseY);
  }

  // East Garden Stair (v5/f_0072, f_0075)
  const stE = planta.stairs.find(s => s.id === 'st_east_garden');
  if (stE) mc.addStairsPx(14, stE.rect, 0.0, 3.9, stE.ascend_dir, stE.steps);

  // Suite & East Garden furniture
  for (const f of planta.furniture) {
    if (f.id.startsWith('furn_suite_')) {
      const mat = f.id.includes('sofa') ? 9 : 10;
      mc.addBoxPx(mat, f.rect[0], f.rect[1], f.rect[2], f.rect[3], 0.0, f.h_m);
    } else if (f.id === 'furn_garden_firepit') {
      mc.addBoxPx(5, f.rect[0], f.rect[1], f.rect[2], f.rect[3], 0.0, f.h_m);
    } else if (f.id.startsWith('furn_garden_chair_')) {
      mc.addPolyPx(10, f.polygon, 0.0, f.h_m);
    } else if (f.id === 'furn_garden_fountain_e') {
      mc.addCylinderPx(2, f.cx, f.cz, f.r, 0.0, f.h_m, 8);
    } else if (f.id.startsWith('furn_garden_bench_')) {
      mc.addBoxPx(2, f.rect[0], f.rect[1], f.rect[2], f.rect[3], 0.0, f.h_m);
    }
  }
  // Bathroom & north suite ceiling (y=3.9..4.3) leaving skylight opening over suite lounge
  mc.addBoxPx(1, 1365, 628, 1495, 900, 3.9, 4.3);
  mc.addBoxPx(1, 1195, 628, 1365, 665, 3.9, 4.3);
  mc.addBoxPx(1, 1195, 795, 1365, 900, 3.9, 4.3);
  // Garden south tall white arch/portico (visible in v5/f_0050)
  mc.addBoxPx(1, 1474, 1184, 1492, 1200, 0, 5.8);
  mc.addBoxPx(1, 1474, 1296, 1492, 1312, 0, 5.8);
  mc.addBoxPx(1, 1474, 1184, 1492, 1312, 5.2, 5.9);
}
