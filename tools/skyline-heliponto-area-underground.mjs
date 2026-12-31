export function buildUndergroundArea(mc, planta) {
  const Y_SUB = -3.6;
  const H_SUB = 3.0;
  // Underground floors (Panic Room, Duct North, Duct West, Elevator Hall, Shaft)
  for (const fl of planta.floors.filter(f => f.floor === 'underground')) {
    mc.addBoxPx(12, fl.rect[0], fl.rect[1], fl.rect[2], fl.rect[3], Y_SUB - 0.3, Y_SUB);
    // Ceiling slab (except under stair wells)
    if (fl.id !== 'ug_elevator_shaft') {
      mc.addBoxPx(12, fl.rect[0], fl.rect[1], fl.rect[2], fl.rect[3], Y_SUB + H_SUB, Y_SUB + H_SUB + 0.3);
    }
  }
  // Panic Room outer walls (leaving openings to bath stair at east x=1263..1310, z=825..874 and north duct at x=1110..1155, z=670)
  mc.addBoxPx(12, 1110, 904, 1310, 912, Y_SUB, Y_SUB + H_SUB); // south
  mc.addBoxPx(12, 1104, 670, 1112, 910, Y_SUB, Y_SUB + H_SUB); // west
  mc.addBoxPx(12, 1155, 668, 1310, 676, Y_SUB, Y_SUB + H_SUB); // north (east of duct)
  mc.addBoxPx(12, 1304, 670, 1312, 825, Y_SUB, Y_SUB + H_SUB); // east (north of stair)
  mc.addBoxPx(12, 1304, 874, 1312, 910, Y_SUB, Y_SUB + H_SUB); // east (south of stair)
  // Duct walls
  mc.addBoxPx(12, 945, 626, 1155, 634, Y_SUB, Y_SUB + 2.4); // duct north
  mc.addBoxPx(12, 990, 673, 1110, 681, Y_SUB, Y_SUB + 2.4); // duct south
  mc.addBoxPx(12, 940, 632, 948, 724, Y_SUB, Y_SUB + 2.4); // duct west
  mc.addBoxPx(12, 988, 675, 996, 755, Y_SUB, Y_SUB + 2.4); // duct east
  // Elevator hall walls
  mc.addBoxPx(12, 845, 724, 955, 732, Y_SUB, Y_SUB + H_SUB);
  mc.addBoxPx(12, 845, 891, 955, 899, Y_SUB, Y_SUB + H_SUB);
  mc.addBoxPx(12, 950, 755, 958, 895, Y_SUB, Y_SUB + H_SUB);

  // Secret Bookcase Stair (Bathroom ground 0.0 -> Panic Room -3.6, +X ascends)
  const stB = planta.stairs.find(s => s.id === 'st_bath_panic');
  if (stB) mc.addStairsPx(14, stB.rect, Y_SUB, 0.0, stB.ascend_dir, stB.steps);
  // Elevator walkable ramp/steps (Underground -3.6 -> Lounge ground 0.0, -X ascends)
  const stE = planta.stairs.find(s => s.id === 'st_elev_shaft');
  if (stE) mc.addStairsPx(11, stE.rect, Y_SUB, 0.0, stE.ascend_dir, 18);
}
