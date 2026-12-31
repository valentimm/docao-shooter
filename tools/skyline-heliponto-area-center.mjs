export function buildCenterArea(mc, planta) {
  // Pool deck (leaving pool water basin x=1017..1113, z=725..975 recessed)
  mc.addBoxPx(0, 944, 584, 1017, 1052, -0.6, 0.0);
  mc.addBoxPx(0, 1113, 584, 1184, 1052, -0.6, 0.0);
  mc.addBoxPx(0, 1017, 584, 1113, 655, -0.6, 0.0);
  mc.addBoxPx(0, 1017, 975, 1113, 1052, -0.6, 0.0);
  // Jacuzzi raised wood deck (y=+0.35m, v3/f_0010) + water
  mc.addBoxPx(3, 1017, 655, 1113, 725, -0.6, 0.35);
  mc.addBoxPx(6, 1027, 665, 1103, 715, 0.10, 0.38);
  // Pool basin bottom & water surface
  mc.addBoxPx(0, 1017, 725, 1113, 975, -1.4, -1.1);
  mc.addBoxPx(6, 1019, 727, 1111, 973, -0.25, -0.10);

  // Kitchen marble floor + south bay
  mc.addBoxPx(4, 853, 1052, 1380, 1340, -0.6, 0.0);
  mc.addBoxPx(4, 957, 1340, 1176, 1370, -0.6, 0.0);

  // Kitchen Roof + Pool South Overhang to z=936 (tout.png, v3/f_0035)
  mc.addBoxPx(1, 853, 1052, 1380, 1370, 3.8, 4.2);
  mc.addBoxPx(1, 944, 936, 1184, 1052, 3.8, 4.2);
  // Wood ceiling recess underside over south pool (tout.png)
  mc.addBoxPx(3, 980, 955, 1148, 1035, 3.74, 3.82);

  // Pool-Kitchen feature divider & Kitchen fireplace pillar
  mc.addBoxPx(2, 1017, 1052, 1115, 1078, 0.0, 3.8);
  mc.addBoxPx(5, 927, 1219, 967, 1263, 0.0, 3.8);

  // Kitchen walls
  const kitWallIds = new Set(['w_kitchen_west','w_kitchen_south_w','w_kitchen_bay_w','w_kitchen_bay_s','w_kitchen_bay_e','w_kitchen_south_e','w_kitchen_east']);
  for (const w of planta.walls) {
    if (!kitWallIds.has(w.id)) continue;
    mc.addWallWithOpenings(1, 8, w, 0.0);
  }

  // Kitchen & Pool furniture
  for (const f of planta.furniture) {
    if (f.id === 'furn_kitchen_bar_oval') mc.addPolyPx(5, f.polygon, 0.0, 1.1);
    else if (f.id === 'furn_kitchen_bar_counter') mc.addPolyPx(4, f.polygon, 0.0, 0.95);
    else if (f.id.startsWith('furn_kitchen_')) {
      if (f.polygon) mc.addPolyPx(3, f.polygon, 0.0, f.h_m);
      else mc.addBoxPx(3, f.rect[0], f.rect[1], f.rect[2], f.rect[3], 0.0, f.h_m);
    } else if (f.id === 'furn_pool_lounger') {
      mc.addBoxPx(10, f.rect[0], f.rect[1], f.rect[2], f.rect[3], 0.0, 0.45);
    }
  }
}
