// Cobertura do Leitão — slot id 'skyline-heliponto'
// Base estrutural 1:1 (0.070 m/px, +X leste, +Z sul, +Y cima)
// Fonte de dados: assets/maps/skyline-heliponto/skyline-heliponto-data.js
import { PLANTA_DATA, CX, CZ, SCALE } from './assets/maps/skyline-heliponto/skyline-heliponto-data.js';

export function addSkylineHeliponto(MAPS, { B, R, fin }) {
  const wx = (px) => +((px - CX) * SCALE).toFixed(3);
  const wz = (pz) => +((pz - CZ) * SCALE).toFixed(3);
  const F1 = 3.9;
  const F_SUB = -3.6;

  const boxes = [];
  const addHide = (x0, z0, x1, z1, h, y0 = 0) => {
    const minX = Math.min(x0, x1), maxX = Math.max(x0, x1);
    const minZ = Math.min(z0, z1), maxZ = Math.max(z0, z1);
    if (maxX - minX < 0.01 || maxZ - minZ < 0.01 || h <= 0.001) return null;
    const o = B(minX, minZ, maxX, maxZ, h, '#000000', y0);
    o.hide = true;
    boxes.push(o);
    return o;
  };
  const addPxBox = (px0, pz0, px1, pz1, h, y0 = 0) => addHide(wx(px0), wz(pz0), wx(px1), wz(pz1), h, y0);
  const addRampPx = (px0, pz0, px1, pz1, y0, y1, ascendDir) => {
    const axis = (ascendDir === '+X' || ascendDir === '-X') ? 'x' : 'z';
    const dir = (ascendDir === '+X' || ascendDir === '+Z') ? 1 : -1;
    const o = R(wx(Math.min(px0, px1)), wz(Math.min(pz0, pz1)), wx(Math.max(px0, px1)), wz(Math.max(pz0, pz1)), y0, y1, axis, dir, '#000000');
    o.hide = true;
    boxes.push(o);
    return o;
  };

  // === 1. PISOS SÓLIDOS (sem buracos acidentais; abertos apenas nos poços das 2 escadas que descem ao subsolo) ===
  // Térreo oeste + heliponto (círculo aproximado por retângulos sobrepostos que cobrem 100% do disco R=117)
  addPxBox(104, 930, 300, 1104, 0.6, -0.6);
  addPxBox(140, 900, 300, 1134, 0.6, -0.6);
  addPxBox(295, 670, 598, 1138, 0.6, -0.6);
  addPxBox(435, 1138, 853, 1340, 0.6, -0.6);
  // Lounge (deixando o poço do elevador x=765..809, z=835..877 aberto para a rampa de subida!)
  addPxBox(598, 653, 765, 1148, 0.6, -0.6);
  addPxBox(765, 653, 944, 835, 0.6, -0.6);
  addPxBox(875, 835, 944, 877, 0.6, -0.6);
  addPxBox(765, 877, 944, 1148, 0.6, -0.6);
  // Piscina + deck + jacuzzi (+0.35m) + bacia da piscina (caminhável em y=-0.35m para não prender jogador)
  addPxBox(944, 584, 1017, 1052, 0.6, -0.6);
  addPxBox(1113, 584, 1184, 1052, 0.6, -0.6);
  addPxBox(1017, 584, 1113, 655, 0.6, -0.6);
  addPxBox(1017, 975, 1113, 1052, 0.6, -0.6);
  addPxBox(1017, 655, 1113, 725, 0.95, -0.6); // Jacuzzi deck y=+0.35m (degrau <= 0.45m)
  addPxBox(1017, 725, 1113, 975, 0.6, -0.95); // Pool walkable shallow bed y=-0.35m (sai fácil com step 0.45m)
  // Cozinha + bay sul
  addPxBox(853, 1052, 1380, 1340, 0.6, -0.6);
  addPxBox(957, 1340, 1176, 1370, 0.6, -0.6);
  // Suíte + Banheiro (deixando o poço da escada secreta x=1263..1340, z=825..874 aberto!)
  addPxBox(1184, 658, 1452, 825, 0.6, -0.6);
  addPxBox(1184, 825, 1263, 1148, 0.6, -0.6);
  addPxBox(1263, 874, 1485, 1148, 0.6, -0.6);
  addPxBox(1340, 825, 1485, 874, 0.6, -0.6);
  // Jardim Leste + deck NE (+0.35m)
  addPxBox(1485, 670, 1906, 1292, 0.6, -0.6);
  addPxBox(1380, 1148, 1906, 1292, 0.6, -0.6);
  addPxBox(1492, 673, 1568, 798, 0.95, -0.6);

  addPxBox(532, 861, 598, 905, 0.25, F1 - 0.25);
  addPxBox(500, 905, 598, 1020, 0.25, F1 - 0.25);
  addPxBox(598, 790, 764, 1020, 0.25, F1 - 0.25);
  addPxBox(854, 741, 924, 1020, 0.25, F1 - 0.25);
  addPxBox(764, 983, 924, 1020, 0.25, F1 - 0.25);
  // Horizonte: escada + sacada sul deslocadas 60 px (~4,2 m) para o norte, encostadas na fachada sul do prédio (z=1020)
  addPxBox(598, 1020, 666, 1033, 0.25, F1 - 0.25);
  addPxBox(666, 1020, 764, 1093, 0.25, F1 - 0.25);
  addPxBox(666, 1093, 764, 1158, 0.25, F1 - 0.25);
  addPxBox(666, 1158, 798, 1238, 0.25, F1 - 0.25);
  // 1º Andar Leste / Telhado (y = +3.9m, com abertura da claraboia [1285,695,1385,765])
  addPxBox(1184, 658, 1485, 695, 0.25, F1 - 0.25);
  addPxBox(1184, 765, 1485, 825, 0.25, F1 - 0.25);
  addPxBox(1184, 695, 1285, 765, 0.25, F1 - 0.25);
  addPxBox(1385, 695, 1485, 765, 0.25, F1 - 0.25);
  addPxBox(1274, 825, 1370, 1030, 0.25, F1 - 0.25);
  addPxBox(1274, 1030, 1485, 1148, 0.25, F1 - 0.25);

  // Subsolo (y = -3.6m)
  for (const fl of PLANTA_DATA.floors.filter(f => f.floor === 'underground')) {
    addPxBox(fl.rect[0], fl.rect[1], fl.rect[2], fl.rect[3], 0.35, F_SUB - 0.35);
  }

  // === 2. PAREDES COM ABERTURAS COMPROVADAS (closed_glass = sólido; door/passage = vão livre!) ===
  for (const w of PLANTA_DATA.walls) {
    if (w.id === 'w_elev_e' || w.id === 'w_terr_s_stair_e') continue;
    if (w.id === 'w_terr_s_stair_link') continue; // Horizonte: a escada sul ocupou a faixa; esta parede viraria parede invisível na escada
    const baseY = (w.floor === 'floor1_west' || w.floor === 'floor1_east') ? F1 : 0.0;
    const dzShift = (w.id === 'w_terr_s_stair_n' || w.id === 'w_terr_s_stair_s' || w.id === 'w_alcove_step') ? -60 : 0;
    const isH = Math.abs(w.z1 - w.z2) <= Math.abs(w.x1 - w.x2);
    const halfT = Math.max(2, (w.thick || 6) / 2);
    const start = isH ? Math.min(w.x1, w.x2) : Math.min(w.z1, w.z2);
    const end   = isH ? Math.max(w.x1, w.x2) : Math.max(w.z1, w.z2);
    // Only door & passage cut collision; closed_glass remains solid!
    const passOps = (w.openings || []).filter(o => o.type === 'door' || o.type === 'passage').sort((a, b) => a.from - b.from);
    const emit = (a, b, y0, h) => {
      if (b - a < 1 || h <= 0.05) return;
      if (isH) addPxBox(a, w.z1 - halfT + dzShift, b, w.z1 + halfT + dzShift, h, y0);
      else     addPxBox(w.x1 - halfT, a, w.x1 + halfT, b, h, y0);
    };
    let cur = start;
    for (const op of passOps) {
      const a = Math.max(start, op.from), b = Math.min(end, op.to);
      if (a > cur) emit(cur, a, baseY, w.h_m);
      const opH = Math.min(w.h_m, op.h_m || 2.6);
      if (opH < w.h_m - 0.05) emit(a, b, baseY + opH, w.h_m - opH);
      cur = Math.max(cur, b);
    }
    if (cur < end) emit(cur, end, baseY, w.h_m);
  }

  // === 3. SÓLIDOS ESTRUTURAIS (alinhados aos polígonos do GLB; pórtico NW vazado só tem 4 colunas!) ===
  // Cabana NW fechada (s_nw_portico: v1/f_0010, f_0015)
  addPxBox(301, 678, 412, 789, 4.25, 0.0);
  // Pórtico alto norte (pilares x=558..590, z=595..611 e z=675..691)
  addPxBox(558, 595, 590, 611, 11.8, 0.0);
  addPxBox(558, 675, 590, 691, 11.8, 0.0);
  // Pódio sólido sob Patamar Oeste (v1/f_0044, f_0046)
  addPxBox(500, 905, 598, 1020, F1, 0.0);
  // Núcleo do Lounge em L (poço do elevador x=765..809, z=835..877 100% livre!)
  addPxBox(765, 779, 854, 835, 7.6, 0.0);
  addPxBox(809, 877, 854, 983, 7.6, 0.0); addPxBox(809, 835, 854, 877, 5.0, 2.6);
  // Bloco Lounge-Cozinha
  addPxBox(800, 1020, 944, 1148, F1, 0.0);
  addPxBox(764, 1024, 800, 1088, F1, 0.0); // Horizonte: bloco de pedra da escada/sacada sul deslocado 60 px ao norte
  // Divisória Piscina-Cozinha & Lareira Cozinha & Lareira Externa Terraço + móveis principais v1
  addPxBox(1017, 1052, 1115, 1078, 3.8, 0.0);
  addPxBox(927, 1219, 967, 1263, 3.8, 0.0);
  addPxBox(556, 1306, 616, 1344, 7.8, 0.0);
  addPxBox(748, 1236, 772, 1308, 0.85, 0.0);
  addPxBox(515, 1192, 636, 1214, 0.88, 0.0);
  addPxBox(542, 1228, 604, 1260, 0.50, 0.0);
  // Núcleos Leste (SW, SE, NE — subdivididos sem invadir passagens!)
  addPxBox(1184, 970, 1274, 1093, F1, 0.0);
  addPxBox(1235, 1093, 1274, 1143, F1, 0.0);
  addPxBox(1370, 954, 1384, 1031, F1, 0.0);
  addPxBox(1415, 1043, 1600, 1080, F1, 0.0);
  addPxBox(1485, 998, 1512, 1043, F1, 0.0);
  addPxBox(1452, 712, 1485, 806, F1, 0.0);
  addPxBox(1485, 726, 1538, 775, F1, 0.0);
  // Jardineiras elevadas Leste (NE em L e SE)
  addPxBox(1708, 670, 1906, 793, 2.8, 0.0);
  addPxBox(1783, 793, 1906, 998, 2.8, 0.0);
  addPxBox(1781, 1116, 1906, 1288, 2.8, 0.0);

  // Paredes do Subsolo (contenção)
  addPxBox(1110, 904, 1310, 912, 3.0, F_SUB);
  addPxBox(1104, 670, 1112, 910, 3.0, F_SUB);
  addPxBox(1155, 668, 1310, 676, 3.0, F_SUB);
  addPxBox(1304, 670, 1312, 825, 3.0, F_SUB);
  addPxBox(1304, 874, 1312, 910, 3.0, F_SUB);
  addPxBox(945, 626, 1155, 634, 2.4, F_SUB);
  addPxBox(990, 673, 1110, 681, 2.4, F_SUB);
  addPxBox(940, 632, 948, 724, 2.4, F_SUB);
  addPxBox(988, 675, 996, 755, 2.4, F_SUB);
  addPxBox(845, 724, 955, 732, 3.0, F_SUB);
  addPxBox(845, 891, 955, 899, 3.0, F_SUB);
  addPxBox(950, 755, 958, 895, 3.0, F_SUB);

  // Móveis sólidos principais (jardineira com árvore, bar oval, lareira jardim)
  addPxBox(479, 746, 532, 798, 0.85, 0.0);
  addPxBox(1135, 1150, 1212, 1278, 1.1, 0.0);
  addPxBox(1600, 905, 1641, 943, 0.6, 0.0);

  // === 4. ESCADAS E ELEVAÇÃO (rampas invisíveis subíveis de pé!) ===
  for (const st of PLANTA_DATA.stairs) {
    const y0 = st.from === 'underground' ? F_SUB : 0.0;
    const y1 = st.to === 'underground' ? F_SUB : (st.to === 'ground' ? 0.0 : F1);
    let [x0, z0, x1, z1] = st.rect;
    if (st.id === 'st_east_garden') x0 = 1485;
    if (st.id === 'st_heli_north') { x0 = 440; z0 = 862; x1 = 532; z1 = 904; }
    if (st.id === 'st_terraco_south') { z0 -= 60; z1 -= 60; }
    addRampPx(x0, z0, x1, z1, Math.min(y0, y1), Math.max(y0, y1), st.ascend_dir);
  }

  // === 5. LIMITES INVISÍVEIS NO PERÍMETRO EXATO (impedem queda fora do mapa!) ===
  const H_BND = 10.0;
  // Arco do Heliponto (16 segmentos tangentes ao círculo R=117 em (221, 1017))
  for (let i = 0; i < 16; i++) {
    const a = ((129 + (i + 0.5) * (102 / 16)) * Math.PI) / 180;
    const cx = 221 + 121 * Math.cos(a), cz = 1017 + 121 * Math.sin(a);
    addPxBox(cx - 8, cz - 8, cx + 8, cz + 8, H_BND, -1.0);
  }
  // Bordas retas externas (seguindo boundary_polygon)
  addPxBox(287, 670, 295, 926, H_BND, -1.0);   // oeste norte
  addPxBox(287, 1108, 295, 1142, H_BND, -1.0); // oeste sul curto
  addPxBox(295, 1138, 435, 1146, H_BND, -1.0); // degrau sul oeste
  addPxBox(427, 1138, 435, 1344, H_BND, -1.0); // oeste terraço
  addPxBox(435, 1340, 954, 1348, H_BND, -1.0); // sul terraço
  addPxBox(946, 1340, 954, 1378, H_BND, -1.0); // bay cozinha W
  addPxBox(950, 1375, 1184, 1383, H_BND, -1.0);// bay cozinha S
  addPxBox(1180, 1338, 1188, 1378, H_BND, -1.0);// bay cozinha E
  addPxBox(1183, 1341, 1385, 1349, H_BND, -1.0);// sul cozinha E
  addPxBox(1378, 1290, 1386, 1345, H_BND, -1.0);// degrau cozinha-jardim
  addPxBox(1382, 1292, 1910, 1300, H_BND, -1.0);// sul jardim leste
  addPxBox(1906, 666, 1914, 1296, H_BND, -1.0); // borda leste
  addPxBox(1455, 662, 1910, 670, H_BND, -1.0);  // norte jardim leste
  addPxBox(1184, 650, 1455, 658, H_BND, -1.0);  // norte suíte
  addPxBox(1180, 580, 1188, 660, H_BND, -1.0);  // norte piscina E
  addPxBox(942, 576, 1188, 584, H_BND, -1.0);   // norte piscina
  addPxBox(940, 580, 948, 650, H_BND, -1.0);    // norte piscina W
  addPxBox(598, 638, 946, 646, H_BND, -1.0);    // norte lounge
  addPxBox(295, 662, 598, 670, H_BND, -1.0);    // norte heliponto

  // Contenção do 1º andar (Patamar Oeste e Varanda Sul: muretas + barreira invisível até y=10m)
  addPxBox(498, 905, 505, 1020, 6.0, F1);   // Patamar oeste borda W
  addPxBox(498, 1015, 592, 1022, 6.0, F1);  // Patamar oeste borda S
  addPxBox(664, 1232, 802, 1240, 6.0, F1);  // Varanda sul borda S
  addPxBox(664, 1098, 672, 1240, 6.0, F1);  // Varanda sul borda W (sul da escada; Horizonte: escada deslocada 60 px ao norte)
  addPxBox(796, 1020, 802, 1238, 6.0, F1);  // Varanda sul parede E

  // === 6. SPAWNS (12 pontos livres nas zonas oficiais de official_tacmap_spawns.png) ===
  const spawns = [
    ...PLANTA_DATA.spawns.west_points.map(([x, z]) => [wx(x), wz(z), 0.0]),
    ...PLANTA_DATA.spawns.east_points.map(([x, z]) => [wx(x), wz(z), 0.0]),
  ];

  MAPS.push({
    id: 'skyline-heliponto',
    name: 'Horizonte',
    size: [68, 32],
    fall: { y: -12, floor: -30, openNorth: true, openSouth: true, openWest: true, openEast: true, cuts: [[-300, -300, 300, 300]], basins: [[wx(760), wz(625), wx(1350), wz(915), F_SUB]] },
    desc: 'Cobertura de luxo em 3 níveis · Heliponto, piscina e subsolo',
    sub: 'Cobertura de luxo em 3 níveis · Heliponto, piscina e subsolo',
    palette: {
      sky: '#7899c4',
      fog: ['#a8aab2', 145, 340],
      hemi: [0xd6e2f0, 0x6c727e, 0.96],
      sun: [0xffe0b2, 1.38, [-110, 32, -18]],
      ground: '#7e818a',
      wall: '#f2f0ec',
      wallDark: '#c8cacf',
      accent: '#d4a64a',
      floor: '#747680',
      crate: '#7a5233',
      metal: '#2c3038',
    },
    mergeModelParts: true,
    ...fin(boxes),
    spawns,
    pickups: [],
    models: [
      { src: 'assets/maps/skyline-heliponto/skyline-base.glb', x: 0, y: 0, z: 0, scale: 1, rot: 0, shadow: true, edges: false },
      { src: 'assets/maps/skyline-heliponto/skyline-v1-detail.glb', x: 0, y: 0, z: 0, scale: 1, rot: 0, shadow: true, edges: false },
      { src: 'assets/maps/skyline-heliponto/skyline-env.glb', x: 0, y: 0, z: 0, scale: 1, rot: 0, shadow: false, edges: false },
    ],
    view: { pos: [wx(221), 1.6, wz(1017)], target: [wx(598), 2.2, wz(920)] },
    showcase: [wx(221), 0.0, wz(1017)],
  });
}
