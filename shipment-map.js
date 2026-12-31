// ============================================================
//  Desembarque do Toucinho (id: 'shipment') — Mapa Completo (Áreas 1 a 5)
//  Escala global aprovada: SCALE = 1.10 sobre 0,105 m/px -> 0,1155 m/px
//  Dimensões jogáveis: 47,1 x 50,4 m (x in [-23.45, +23.56], z in [-25.06, +25.18])
//  Eixos Three.js: +X Leste, -X Oeste, -Z Norte, +Z Sul, +Y Cima
//  Todas as 5 áreas concluídas (Norte, Leste, Sul, Oeste e Centro) + navegação de bots
// ============================================================

export function addShipment(MAPS, { B, R, DAY, fin }) {
  const BASE_SC = 0.105;
  const SCALE = 1.10;
  const DEG = Math.PI / 180;

  // Conversão de pixel do minimapa 512x512 (origem 255,255) para metros BASE (escalados por SCALE no fim)
  const px2m = (px, py) => [(px - 255.0) * BASE_SC, (py - 255.0) * BASE_SC];

  const PAL = {
    // Madeiras claras naturais — baixo contraste como no vídeo (sem aspecto de grade escura)
    woodMain:    '#b59e7b',
    woodLight:   '#bfa986',
    woodDark:    '#a38c6a',
    woodBeam:    '#988161',
    woodInside:  '#826849',
    woodFloor:   '#7a6144',
    doorRed:     '#6e443f',
    doorRedDk:   '#5c3834',
    palletWood:  '#9a7f5b',
    palletDark:  '#7e6546',
    metalStrap:  '#505456',
    rope:        '#c2ac84',
    // Caixotes metálicos/madeira azul-ardósia desbotada (C4, C8)
    crateBlue:   '#374354',
    crateBlueDk: '#2c3645',
    crateFrame:  '#4e5863',
    // Chão (tons harmônicos dessaturados, sem recortes duros)
    sand:        '#9c8a6d',
    sandWarm:    '#a29072',
    gravel:      '#8c8476',
    gravelLt:    '#948b7c',
    grass:       '#7c7d61',
    grassDry:    '#868468',
    mud:         '#867863',
    // Props militares
    barrelGrn:   '#3b4f34',
    jeepBody:    '#5d6a45',
    jeepDark:    '#475235',
    jeepTrim:    '#2a3021',
    jeepGlass:   '#92a9b2',
    jeepCrate:   '#947954',
    // Limites, encosta, bunker e fundo
    fenceWood:   '#6f583d',
    fencePost:   '#58442d',
    cliffGrass:  '#666c4c',
    cliffDirt:   '#86765b',
    cliffRock:   '#7d776a',
    cliffDark:   '#625d53',
    bunker:      '#939084',
    bunkerDk:    '#6e6c62',
    bunkerSlit:  '#1d1d1b',
    crane:       '#484f52',
    craneCab:    '#6c7454',
    sea:         '#869aa5',
    shipHull:    '#8e979e',
    shipDk:      '#677077',
    balloon:     '#c7ccd0',
    tarp:        '#c6baa0',
  };

  // Limite jogável real (28 vértices do contorno no minimapa)
  const OUTLINE_PX = [
    [ 52,  49], [ 90,  38], [288,  38], [288,  43], [323,  43], [328,  38],
    [443,  38], [446,  44], [451,  49], [459,  52], [459, 256], [459, 471],
    [426, 471], [420, 466], [414, 466], [408, 471], [291, 472], [214, 473],
    [188, 473], [181, 467], [173, 467], [167, 472], [116, 472], [ 69, 469],
    [ 54, 465], [ 52, 460], [ 53, 255], [ 53, 120],
  ];
  const OUTLINE = OUTLINE_PX.map(([px, py]) => px2m(px, py));

  const boxes = [];
  const props = [];
  const models = [];

  const bx = (x0, y0, z0, x1, y1, z1, c, extra) => {
    const a0 = Math.min(x0, x1), a1 = Math.max(x0, x1);
    const b0 = Math.min(y0, y1), b1 = Math.max(y0, y1);
    const c0 = Math.min(z0, z1), c1 = Math.max(z0, z1);
    if (a1 - a0 < 0.005 || b1 - b0 < 0.005 || c1 - c0 < 0.005) return null;
    const o = B(a0, c0, a1, c1, b1 - b0, c, b0);
    if (extra) Object.assign(o, extra);
    boxes.push(o);
    return o;
  };

  const rbx = (cx, cz, w, d, y0, h, c, rotRad = 0, extra) => {
    const o = B(cx - w / 2, cz - d / 2, cx + w / 2, cz + d / 2, h, c, y0);
    if (rotRad) o.ry = rotRad;
    if (extra) Object.assign(o, extra);
    boxes.push(o);
    return o;
  };

  const rotGroup = (start, end, pivX, pivZ, ryRad) => {
    const cos = Math.cos(ryRad), sin = Math.sin(ryRad);
    for (let i = start; i < end; i++) {
      const o = boxes[i];
      if (!o || !o.b) continue;
      const cx = (o.b[0] + o.b[3]) * 0.5, cz = (o.b[2] + o.b[5]) * 0.5;
      const hw = (o.b[3] - o.b[0]) * 0.5, hd = (o.b[5] - o.b[2]) * 0.5;
      const dx = cx - pivX, dz = cz - pivZ;
      const nx = pivX + dx * cos + dz * sin;
      const nz = pivZ - dx * sin + dz * cos;
      o.b[0] = nx - hw; o.b[3] = nx + hw;
      o.b[2] = nz - hd; o.b[5] = nz + hd;
      o.ry = (o.ry || 0) + ryRad;
    }
  };

  const cable = (x0, y0, z0, x1, y1, z1, r = 0.04, c = PAL.crane) => {
    props.push({ t: 'cable', x0, y0, z0, x1, y1, z1, r, c });
  };

  const decal = (x0, z0, x1, z1, c, y = 0.008, look = 'dirt', seed = 1, rot = 0) => {
    const w = x1 - x0, d = z1 - z0;
    // Quebra manchas médias/grandes de contraste (lama, grama, cascalho) em sub-manchas orgânicas rotacionadas
    if (c !== PAL.sand && c !== PAL.sea && (w > 4.5 || d > 4.5) && w < 22 && d < 22) {
      const cx = (x0 + x1) * 0.5, cz = (z0 + z1) * 0.5;
      const parts = [
        [-0.22, -0.15, 0.62, 0.58, rot + 0.28],
        [+0.20, +0.16, 0.58, 0.55, rot - 0.34],
        [+0.02, -0.04, 0.52, 0.62, rot + 0.62],
      ];
      for (let i = 0; i < parts.length; i++) {
        const [ox, oz, sx, sz, r] = parts[i];
        const hw = w * sx * 0.5, hd = d * sz * 0.5;
        props.push({ t: 'decal', x0: cx + ox*w - hw, z0: cz + oz*d - hd, x1: cx + ox*w + hw, z1: cz + oz*d + hd, c, y: y + i * 0.0006, look, seed: seed + i, rot: r });
      }
      return;
    }
    props.push({ t: 'decal', x0, z0, x1, z1, c, y, look, seed, rot });
  };

  // Helper de barranco de areia + sacos de areia empilhados (substitui bloco liso com aspecto de concreto)
  const sandbagBerm = (xa, za, xb, zb, alongX = true) => {
    bx(xa, 0, za, xb, 0.92, zb, '#9b8a6d', { flat: true });
    const padX = alongX ? 0.08 : 0.24, padZ = alongX ? 0.24 : 0.08;
    bx(xa - padX, 0, za - padZ, xb + padX, 0.32, zb + padZ, '#a59374', { flat: true, noSolid: true, noShot: true });
    bx(xa - padX*0.50, 0.32, za - padZ*0.50, xb + padX*0.50, 0.58, zb + padZ*0.50, '#9c8b6d', { flat: true, noSolid: true, noShot: true });
    const cols = ['#958467', '#8c7b60', '#a08f72'];
    const len = alongX ? (xb - xa) : (zb - za);
    const n = Math.max(2, Math.round(len / 1.08));
    for (let i = 0; i < n; i++) {
      const t0 = i / n, t1 = (i + 1) / n;
      const hTop = 0.94 + ((i * 37) % 5) * 0.04;
      const col = cols[i % cols.length], col2 = cols[(i + 1) % cols.length];
      if (alongX) {
        const x0 = xa + t0 * len + 0.03, x1 = xa + t1 * len - 0.03;
        bx(x0, 0.60, za - 0.06, x1, hTop, zb + 0.06, col, { flat: true, noSolid: true, noShot: true });
        bx(x0 + 0.08, hTop, za + 0.04, x1 - 0.08, hTop + 0.14, zb - 0.04, col2, { flat: true, noSolid: true, noShot: true });
      } else {
        const z0 = za + t0 * len + 0.03, z1 = za + t1 * len - 0.03;
        bx(xa - 0.06, 0.60, z0, xb + 0.06, hTop, z1, col, { flat: true, noSolid: true, noShot: true });
        bx(xa + 0.04, hTop, z0 + 0.08, xb - 0.04, hTop + 0.14, z1 - 0.08, col2, { flat: true, noSolid: true, noShot: true });
      }
    }
  };

  // Tambor cilíndrico real em pé (GLB instanciado + colisor sólido oculto que barra jogador e tiro)
  const drumStand = (x, z, y = 0, rot = 0, tint = null, solid = true, sc = 1.0) => {
    const m = { src: 'assets/maps/shipment/drum-standing.glb', x, y, z, rot, scale: sc };
    if (tint) m.tint = tint;
    models.push(m);
    if (solid) {
      const hr = 0.25 * sc, hh = 0.98 * sc;
      bx(x - hr, y, z - hr, x + hr, y + hh, z + hr, PAL.barrelGrn, { flat: true });
    }
  };

  // Tambor cilíndrico real deitado (GLB instanciado; eixo local X + colisor sólido)
  const drumLie = (x, z, y = 0, rot = 0, tint = null, solid = true, sc = 1.0) => {
    const m = { src: 'assets/maps/shipment/drum-lying.glb', x, y, z, rot, scale: sc };
    if (tint) m.tint = tint;
    models.push(m);
    if (solid) rbx(x, z, 0.86 * sc, 0.50 * sc, y, 0.58 * sc, PAL.barrelGrn, rot, { flat: true });
  };

  // Célula de terreno heightmap (ramp.hf = [NW, NE, SW, SE])
  const hfCell = (x0, z0, x1, z1, hNW, hNE, hSW, hSE, c, yBase = -1.2, solid = false) => {
    const hMax = Math.max(hNW, hNE, hSW, hSE, yBase + 0.2);
    const o = B(x0, z0, x1, z1, hMax - yBase, c, yBase);
    o.ramp = { hf: [hNW, hNE, hSW, hSE] };
    if (!solid) { o.noSolid = true; o.noShot = true; }
    boxes.push(o);
    return o;
  };

  // ============================================================
  //  1) CHÃO DA ÁREA 1 (SUAVIZADO, DESSATURADO, BORDAS QUEBRADAS)
  // ============================================================
  decal(-23.0, -24.5, +23.2, -11.0, PAL.sand, 0.008, 'dirt', 1);
  // Manchas irregulares e rotacionadas de cascalho/areia ao longo do corredor Norte e canto NE
  decal(-16.5, -17.6,  -5.5, -13.6, PAL.gravelLt, 0.011, 'stone', 2,  0.14);
  decal( -7.5, -16.8,  +5.5, -13.4, PAL.gravel,   0.012, 'dirt',  2, -0.11);
  decal( +3.0, -18.5, +14.0, -14.2, PAL.gravelLt, 0.012, 'stone', 2,  0.18);
  decal(+12.5, -21.2, +21.5, -14.8, PAL.gravel,   0.013, 'dirt',  2, -0.22);
  decal(+15.0, -16.5, +22.2, -10.5, PAL.sandWarm, 0.014, 'dirt',  3,  0.28);
  // Terra pisada / úmida perto da saída de N1 e entre B1/J1
  decal( -9.8, -22.4,  -5.0, -17.4, PAL.mud,      0.013, 'dirt',  3,  0.19);
  decal( +9.2, -20.0, +16.2, -17.0, PAL.mud,      0.014, 'dirt',  3,  0.26);
  // Capim seco dessaturado quebrado em manchas orgânicas nas bordas (sem retângulos verdes lisos!)
  decal( +5.5, -23.8, +12.5, -20.6, PAL.grassDry, 0.014, 'dirt',  3, -0.18);
  decal(+11.0, -23.6, +17.5, -19.8, PAL.grass,    0.015, 'dirt',  4,  0.24);
  decal(+16.2, -23.4, +22.2, -18.0, PAL.grassDry, 0.014, 'dirt',  3, -0.15);
  decal(+18.8, -16.5, +22.6, -11.5, PAL.grass,    0.014, 'dirt',  3,  0.31);
  decal(+19.2, -11.8, +22.8,  -5.5, PAL.grassDry, 0.013, 'dirt',  3, -0.22);
  decal(-21.5, -23.6, -12.5, -19.5, PAL.grassDry, 0.013, 'dirt',  3,  0.16);
  // Manchas de areia clara por cima para quebrar as bordas do cascalho/capim
  decal( -3.5, -17.8,  +4.5, -15.0, PAL.sandWarm, 0.015, 'dirt',  4,  0.35);
  decal(+14.0, -19.5, +19.5, -15.5, PAL.sand,     0.016, 'dirt',  4, -0.32);

  // Corda enrolada no chão em frente a C1/C2 (4 segmentos leves)
  for (let i = 0; i < 4; i++) {
    const a0 = (i / 4) * Math.PI * 2, a1 = ((i + 1) / 4) * Math.PI * 2;
    cable(-7.2 + Math.cos(a0)*0.8, 0.03, -15.4 + Math.sin(a0)*0.5, -7.2 + Math.cos(a1)*0.8, 0.03, -15.4 + Math.sin(a1)*0.5, 0.024, PAL.rope);
  }

  // ============================================================
  //  2) ÁREA 1 DETALHADA — N1, N2, B1, J1, P1
  // ============================================================

  // --- N1: Caixote Norte Aberto (1 nível, sem saída, aberto para Oeste -X) ---
  {
    const [x0, z0] = px2m(210, 38);
    const [x1, z1] = px2m(287, 68);
    const H = 3.20, wt = 0.15, flH = 0.12, rfH = 0.15;

    // Piso interno de tábuas
    bx(x0, 0, z0, x1, flH, z1, PAL.woodFloor, { flat: true });
    for (let x = x0 + 0.3; x < x1 - 0.2; x += 0.65) {
      bx(x, flH, z0 + wt, x + 0.28, flH + 0.012, z1 - wt, PAL.woodDark, { flat: true, noSolid: true, noShot: true });
    }
    // Teto + vigas internas
    bx(x0, H - rfH, z0, x1, H, z1, PAL.woodDark, { flat: true });
    for (let x = x0 + 0.6; x < x1 - 0.3; x += 1.45) {
      bx(x - 0.05, H - rfH - 0.08, z0 + wt, x + 0.05, H - rfH, z1 - wt, PAL.woodBeam, { flat: true, noSolid: true, noShot: true });
    }
    // Paredes Norte (z0), Sul (z1), Fundo Leste (x1) — Oeste (x0) 100% ABERTO!
    bx(x0, flH, z0, x1, H - rfH, z0 + wt, PAL.woodInside, { flat: true });
    bx(x0, flH, z1 - wt, x1, H - rfH, z1, PAL.woodInside, { flat: true });
    bx(x1 - wt, flH, z0 + wt, x1, H - rfH, z1 - wt, PAL.woodInside, { flat: true });

    // Travessa horizontal 50% + montantes + diagonais internas FINAS e discretas (0fd6 #001)
    const yMid = flH + (H - rfH - flH) * 0.50;
    bx(x0, yMid - 0.055, z0 + wt, x1 - wt, yMid + 0.055, z0 + wt + 0.04, PAL.woodBeam, { flat: true, noSolid: true, noShot: true });
    bx(x0, yMid - 0.055, z1 - wt - 0.04, x1 - wt, yMid + 0.055, z1 - wt, PAL.woodBeam, { flat: true, noSolid: true, noShot: true });
    bx(x1 - wt - 0.04, yMid - 0.055, z0 + wt, x1 - wt, yMid + 0.055, z1 - wt, PAL.woodBeam, { flat: true, noSolid: true, noShot: true });

    const nBays = 4, bayW = (x1 - wt - x0) / nBays;
    for (let i = 0; i <= nBays; i++) {
      const mx = x0 + i * bayW;
      bx(mx - 0.045, flH, z0 + wt, mx + 0.045, H - rfH, z0 + wt + 0.042, PAL.woodBeam, { flat: true, noSolid: true, noShot: true });
      bx(mx - 0.045, flH, z1 - wt - 0.042, mx + 0.045, H - rfH, z1 - wt, PAL.woodBeam, { flat: true, noSolid: true, noShot: true });
      if (i < nBays) {
        // Diagonais finas e de baixo contraste no interior de N1
        cable(mx + 0.10, flH + 0.08, z0 + wt + 0.025, mx + bayW - 0.10, yMid - 0.08, z0 + wt + 0.025, 0.022, '#7d674a');
        cable(mx + 0.10, yMid + 0.08, z0 + wt + 0.025, mx + bayW - 0.10, H - rfH - 0.08, z0 + wt + 0.025, 0.022, '#7d674a');
        cable(mx + 0.10, flH + 0.08, z1 - wt - 0.025, mx + bayW - 0.10, yMid - 0.08, z1 - wt - 0.025, 0.022, '#7d674a');
        cable(mx + 0.10, yMid + 0.08, z1 - wt - 0.025, mx + bayW - 0.10, H - rfH - 0.08, z1 - wt - 0.025, 0.022, '#7d674a');
      }
    }
    // Moldura externa da boca Oeste (0fd6 #001)
    bx(x0 - 0.05, 0, z0 - 0.04, x0 + 0.14, H, z0 + wt + 0.03, PAL.woodBeam, { flat: true });
    bx(x0 - 0.05, 0, z1 - wt - 0.03, x0 + 0.14, H, z1 + 0.04, PAL.woodBeam, { flat: true });
    bx(x0 - 0.05, H - rfH - 0.06, z0 - 0.04, x0 + 0.14, H + 0.03, z1 + 0.04, PAL.woodBeam, { flat: true });

    // 2 Tambores cilíndricos verdes dentro de N1 (1 em pé + 1 deitado na parede Sul — 0fd6 #001)
    drumStand(x0 + 2.35, z1 - wt - 0.44, flH, 0.4, null, true, 1.04);
    drumLie  (x0 + 1.32, z1 - wt - 0.46, flH, 0.18, null, true, 1.02);
  }

  // --- N2: Caixote Norte Fechado (1 NÍVEL SÓ, tábuas + molduras discretas de baixo contraste, SEM X grossos! — 1faf #040) ---
  {
    const [x0, z0] = px2m(210, 68);
    const [x1, z1] = px2m(287, 101);
    const H = 3.20;
    bx(x0, 0, z0, x1, H, z1, PAL.woodMain);

    // Molduras horizontais discretas (base, meio, topo) — baixo contraste como em 1faf #040
    bx(x0 - 0.03, 0, z0 - 0.03, x1 + 0.03, 0.14, z1 + 0.04, PAL.woodDark, { flat: true, noSolid: true, noShot: true });
    bx(x0 - 0.03, H - 0.14, z0 - 0.03, x1 + 0.03, H + 0.02, z1 + 0.04, PAL.woodDark, { flat: true, noSolid: true, noShot: true });
    bx(x0 - 0.03, H * 0.5 - 0.055, z0 - 0.03, x1 + 0.03, H * 0.5 + 0.055, z1 + 0.04, PAL.woodDark, { flat: true, noSolid: true, noShot: true });

    // Face Sul (1faf #040): 5 painéis de tábuas verticais com montantes sutis (SEM X!)
    const nBays = 5, bw = (x1 - x0) / nBays;
    for (let i = 0; i <= nBays; i++) {
      const mx = x0 + i * bw;
      bx(mx - 0.05, 0, z1 - 0.02, mx + 0.05, H, z1 + 0.045, PAL.woodBeam, { flat: true, noSolid: true, noShot: true });
      if (i < nBays) {
        bx(mx + bw * 0.16, 0.14, z1, mx + bw * 0.44, H - 0.14, z1 + 0.018, PAL.woodLight, { flat: true, noSolid: true, noShot: true });
        bx(mx + bw * 0.56, 0.14, z1, mx + bw * 0.84, H - 0.14, z1 + 0.018, PAL.woodDark,  { flat: true, noSolid: true, noShot: true });
      }
    }
    // Faces Oeste (x0, Cam 2) e Leste (x1, 0fd6 #009): molduras verticais limpas (SEM X!)
    for (const fx of [x0, x1]) {
      bx(fx - 0.035, 0, z0, fx + 0.04, H, z0 + 0.14, PAL.woodBeam, { flat: true, noSolid: true, noShot: true });
      bx(fx - 0.035, 0, z1 - 0.14, fx + 0.04, H, z1, PAL.woodBeam, { flat: true, noSolid: true, noShot: true });
      bx(fx - 0.035, 0, (z0 + z1) * 0.5 - 0.055, fx + 0.04, H, (z0 + z1) * 0.5 + 0.055, PAL.woodBeam, { flat: true, noSolid: true, noShot: true });
    }
    // Cintas metálicas discretas nas pontas
    for (const sx of [x0 + 0.10, x1 - 0.10]) {
      bx(sx - 0.022, 0, z0 - 0.04, sx + 0.022, H + 0.02, z1 + 0.05, PAL.metalStrap, { flat: true, noSolid: true, noShot: true });
    }
    // Tambor escuro deitado no chão junto à cerca Norte a Leste de N2 (0fd6 #009)
    drumLie(x1 + 1.45, z0 - 2.25, 0, 0.25, { body: '#2c3032', rim: '#1d2022' }, true, 1.05);
  }

  // --- B1: 4 Tambores verdes GASOLINE cilíndricos em arco (NE — 0fd6 #009, #010; altura calibrada ~1,15 m base!) ---
  {
    const [bxC, bzC] = px2m(353.5, 92.5);
    const offsets = [[-1.50, -0.60], [-0.52, -0.12], [0.50, 0.22], [1.48, 0.58]];
    for (let i = 0; i < offsets.length; i++) {
      const [ox, oz] = offsets[i];
      drumStand(bxC + ox, bzC + oz, 0, i * 0.7, null, true, 1.15);
    }
  }

  // --- J1: Jipe Willys militar NE (px 413.4, 93.0; frente apontando ONO ~300° — 0fd6 #010, #011, #012, #056) ---
  {
    const [jx, jz] = px2m(413.4, 93.0);
    const start = boxes.length;
    const L = 4.85, W = 1.88;
    const jRot = -30 * DEG; // frente (-X local) gira para ONO (~300°)

    // Chassi elevado deixando vão livre sob o jipe (sólido e barra tiro!)
    bx(jx - L*0.44, 0.34, jz - W*0.30, jx + L*0.44, 0.54, jz + W*0.30, PAL.jeepTrim);
    // Para-choque dianteiro + placa clara (0fd6 #010)
    bx(jx - L*0.52, 0.36, jz - W*0.48, jx - L*0.44, 0.53, jz + W*0.48, PAL.jeepTrim);
    bx(jx - L*0.535, 0.39, jz - 0.27, jx - L*0.51, 0.50, jz + 0.27, '#ddd8c6', { flat: true, noSolid: true, noShot: true });

    // Capô + grade frontal Willys com 7 fendas + 2 faróis redondos simétricos
    bx(jx - L*0.46, 0.54, jz - W*0.34, jx - L*0.04, 1.16, jz + W*0.34, PAL.jeepBody);
    bx(jx - L*0.48, 0.56, jz - W*0.33, jx - L*0.44, 1.14, jz + W*0.33, PAL.jeepBody);
    for (let s = -3; s <= 3; s++) {
      bx(jx - L*0.495, 0.62, jz + s * 0.080 - 0.020, jx - L*0.465, 1.06, jz + s * 0.080 + 0.020, '#181c15', { flat: true, noSolid: true, noShot: true });
    }
    for (const fz of [-0.34, +0.34]) {
      bx(jx - L*0.495, 0.89, jz + fz - 0.10, jx - L*0.465, 1.09, jz + fz + 0.10, '#1b1f18', { flat: true, noSolid: true, noShot: true });
      bx(jx - L*0.505, 0.92, jz + fz - 0.075, jx - L*0.475, 1.06, jz + fz + 0.075, '#efe8c8', { flat: true, noSolid: true, noShot: true });
    }
    // Para-lamas dianteiros planos (estilo Willys)
    for (const sz of [-1, +1]) {
      const zA = sz < 0 ? jz - W*0.50 : jz + W*0.33;
      const zB = sz < 0 ? jz - W*0.33 : jz + W*0.50;
      bx(jx - L*0.47, 0.86, zA, jx - L*0.14, 0.95, zB, PAL.jeepDark);
      bx(jx - L*0.47, 0.65, zA, jx - L*0.41, 0.88, zB, PAL.jeepDark);
    }

    // Cabine aberta + laterais + traseira + bancos + volante
    bx(jx - L*0.04, 0.50, jz - W*0.45, jx + L*0.46, 0.62, jz + W*0.45, PAL.jeepDark);
    bx(jx - L*0.04, 0.62, jz - W*0.45, jx + L*0.46, 1.02, jz - W*0.36, PAL.jeepBody);
    bx(jx - L*0.04, 0.62, jz + W*0.36, jx + L*0.46, 1.02, jz + W*0.45, PAL.jeepBody);
    bx(jx + L*0.39, 0.62, jz - W*0.45, jx + L*0.46, 1.04, jz + W*0.45, PAL.jeepBody); // tampa traseira
    // Suporte do estepe na traseira (encostado na tampa!)
    bx(jx + L*0.44, 0.66, jz - 0.34, jx + L*0.50, 0.86, jz - 0.14, PAL.jeepTrim);
    // Bancos + painel + volante
    bx(jx - L*0.04, 0.62, jz - W*0.35, jx + L*0.06, 1.08, jz + W*0.35, PAL.jeepTrim);
    bx(jx + L*0.08, 0.62, jz - W*0.33, jx + L*0.22, 0.98, jz - 0.05, '#3b4229');
    bx(jx + L*0.08, 0.62, jz + 0.05,   jx + L*0.22, 0.98, jz + W*0.33, '#3b4229');
    bx(jx - L*0.01, 1.04, jz - 0.22,   jx + L*0.05, 1.26, jz - 0.02, '#1d1f1c', { flat: true, noSolid: true, noShot: true });

    // Para-brisa baixo (0fd6 #010, #011)
    bx(jx - L*0.07, 1.16, jz - W*0.43, jx - L*0.02, 1.23, jz + W*0.43, PAL.jeepDark, { flat: true });
    bx(jx - L*0.07, 1.50, jz - W*0.43, jx - L*0.02, 1.56, jz + W*0.43, PAL.jeepDark, { flat: true });
    bx(jx - L*0.07, 1.16, jz - W*0.43, jx - L*0.02, 1.56, jz - W*0.37, PAL.jeepDark, { flat: true });
    bx(jx - L*0.07, 1.16, jz + W*0.37, jx - L*0.02, 1.56, jz + W*0.43, PAL.jeepDark, { flat: true });
    bx(jx - L*0.07, 1.16, jz - 0.025,  jx - L*0.02, 1.56, jz + 0.025,  PAL.jeepDark, { flat: true });
    bx(jx - L*0.055, 1.22, jz - W*0.37, jx - L*0.035, 1.50, jz - 0.025, PAL.jeepGlass, { flat: true, noSolid: true, noShot: true });
    bx(jx - L*0.055, 1.22, jz + 0.025,  jx - L*0.035, 1.50, jz + W*0.37, PAL.jeepGlass, { flat: true, noSolid: true, noShot: true });

    // 2 Caixotes proporcionais e detalhados na caçamba traseira (0fd6 #012, #056)
    bx(jx + L*0.18, 0.62, jz - 0.56, jx + L*0.38, 1.14, jz - 0.02, PAL.jeepCrate);
    bx(jx + L*0.17, 0.62, jz - 0.57, jx + L*0.39, 0.69, jz - 0.01, PAL.woodBeam, { flat: true, noSolid: true, noShot: true });
    bx(jx + L*0.17, 1.07, jz - 0.57, jx + L*0.39, 1.14, jz - 0.01, PAL.woodBeam, { flat: true, noSolid: true, noShot: true });
    bx(jx + L*0.21, 0.62, jz + 0.05, jx + L*0.39, 1.06, jz + 0.54, PAL.woodDark);
    bx(jx + L*0.20, 0.99, jz + 0.04, jx + L*0.40, 1.06, jz + 0.55, PAL.woodBeam, { flat: true, noSolid: true, noShot: true });

    rotGroup(start, boxes.length, jx, jz, jRot);

    // 4 Rodas redondas reais (GLB) bem encaixadas sob os para-lamas + estepe rente à tampa traseira!
    const cosJ = Math.cos(jRot), sinJ = Math.sin(jRot);
    const jPt = (lx, lz) => [jx + lx * cosJ + lz * sinJ, jz - lx * sinJ + lz * cosJ];
    for (const [lx, lz] of [[-L*0.31, -W*0.43], [-L*0.31, +W*0.43], [+L*0.28, -W*0.43], [+L*0.28, +W*0.43]]) {
      const [wx, wz] = jPt(lx, lz);
      models.push({ src: 'assets/maps/shipment/jeep-wheel.glb', x: wx, y: 0, z: wz, rot: jRot, scale: 0.98 });
    }
    // Estepe encaixado rente na traseira (sem flutuar!)
    {
      const [sx, sz] = jPt(+L*0.48, -0.24);
      models.push({ src: 'assets/maps/shipment/jeep-wheel.glb', x: sx, y: 0.42, z: sz, rot: jRot + Math.PI * 0.5, scale: 0.86 });
    }
  }

  // --- P1: Pilha de 4 paletes de madeira vazados (NE — 0fd6 #012, #013) ---
  {
    const [pxC, pzC] = px2m(419.5, 145.5);
    const pw = 2.22, pd = 2.22;
    // Colisor sólido no miolo (barra jogador e tiros, deixando as 4 camadas vazadas visíveis nas bordas!)
    bx(pxC - pw/2 + 0.24, 0, pzC - pd/2 + 0.24, pxC + pw/2 - 0.24, 0.82, pzC + pd/2 - 0.24, PAL.palletDark, { flat: true });
    for (let layer = 0; layer < 4; layer++) {
      const ly = layer * 0.215;
      const ox = (layer % 2 === 0 ? 0 : 0.04), oz = (layer === 3 ? -0.03 : 0);
      for (const lz of [-pd*0.43, 0, +pd*0.43]) {
        bx(pxC - pw/2 + ox, ly, pzC + lz - 0.06 + oz, pxC + pw/2 + ox, ly + 0.14, pzC + lz + 0.06 + oz, PAL.palletDark, { flat: true, noSolid: true, noShot: true });
      }
      for (let t = 0; t < 6; t++) {
        const tx = pxC - pw/2 + ox + 0.04 + t * ((pw - 0.08) / 6);
        bx(tx, ly + 0.14, pzC - pd/2 + oz, tx + 0.26, ly + 0.205, pzC + pd/2 + oz, (t + layer) % 2 === 0 ? PAL.palletWood : PAL.woodMain, { flat: true, noSolid: true, noShot: true });
      }
    }
  }

  // ============================================================
  //  3) LIMITES NATURAIS DA ÁREA 1 (BARRAM TIRO SÓ NA ALTURA VISÍVEL!)
  // ============================================================
  const addRusticFence = (xa, za, xb, zb, h = 1.80, solid = true) => {
    const dx = xb - xa, dz = zb - za, len = Math.hypot(dx, dz) || 1;
    const rot = Math.atan2(-dz, dx);
    // Colisor de tiro exatamente na altura visível da cerca (tiros por cima passam livres!)
    if (solid) rbx((xa + xb) / 2, (za + zb) / 2, len, 0.14, 0, h, PAL.fenceWood, rot, { flat: true });
    const nPosts = Math.max(2, Math.round(len / 1.65));
    for (let i = 0; i <= nPosts; i++) {
      const t = i / nPosts;
      const px = xa + dx * t, pz = za + dz * t;
      bx(px - 0.07, 0, pz - 0.07, px + 0.07, h + 0.14, pz + 0.07, PAL.fencePost, { flat: true, noSolid: true, noShot: true });
    }
    for (let r = 0; r < 5; r++) {
      const ry = 0.08 + r * (h / 5.2);
      rbx((xa + xb) / 2, (za + zb) / 2, len, 0.09, ry, 0.24, r % 2 === 0 ? PAL.fenceWood : PAL.woodDark, rot, { flat: true, noSolid: true, noShot: true });
    }
    cable(xa, h + 0.10, za, xb, h + 0.10, zb, 0.018, '#2d2f2e');
  };

  // Trecho restante ao lado de N1, emendado à paliçada NW na mesma linha (sem sobreposição).
  addRusticFence(-8.2, OUTLINE[1][1] - 0.07, -4.72, OUTLINE[1][1] - 0.07, 1.78, true);
  addRusticFence( +3.6, -22.85, +14.8, -22.85, 1.85, true);

  // Canto NE + Borda Leste (0fd6 #010, #011, #012): barranco natural sólido na altura visível (y <= 1.7 m)
  for (let z = -22.5; z < 20.0; z += 4.5) {
    const hA = 1.6 + 0.50 * Math.sin(z * 0.23);
    const hB = 1.6 + 0.50 * Math.sin((z + 4.5) * 0.23);
    hfCell(21.55, z, 24.6, z + 4.5, 0.0, hA, 0.0, hB, '#766a52', -1.2, false);
    // Pedras e base do barranco sólidas na altura visível (barram tiros baixos, livres acima!)
    bx(21.85, 0, z, 23.8, Math.min(hA, hB) * 0.85, z + 4.5, '#686257', { flat: true });
  }
  hfCell(14.0, -26.0, 22.8, -22.6, 2.2, 2.6, 0.1, 0.2, '#766a52', -1.2, false);
  bx(14.4, 0, -24.4, 22.6, 1.55, -22.9, '#686257', { flat: true });

  // Cavalos-de-frisa em X à esquerda/atrás de J1 (0fd6 #011)
  const addCzechHedgehog = (cx, cz, y = 0.25) => {
    cable(cx - 0.65, y, cz - 0.55, cx + 0.65, y + 1.35, cz + 0.55, 0.062, PAL.fencePost);
    cable(cx + 0.65, y, cz - 0.55, cx - 0.65, y + 1.35, cz + 0.55, 0.062, PAL.fencePost);
    cable(cx, y, cz + 0.65, cx, y + 1.25, cz - 0.65, 0.062, PAL.fencePost);
  };
  addCzechHedgehog(17.8, -23.6, 0.35);
  addCzechHedgehog(20.6, -23.1, 0.45);
  addCzechHedgehog(22.9, -20.5, 0.55);

  // Estacas + arame farpado ao longo da crista do barranco Leste/NE
  {
    const fencePts = [[15.0, -23.2, 1.0], [18.8, -23.2, 1.1], [21.8, -22.4, 1.3], [22.8, -17.5, 1.5], [22.8, -11.0, 1.5], [22.8, -4.0, 1.4]];
    for (let i = 0; i < fencePts.length; i++) {
      const [fx, fz, fy] = fencePts[i];
      cable(fx, fy - 0.4, fz, fx + 0.12, fy + 1.30, fz, 0.042, PAL.fencePost);
      if (i > 0) {
        const [px, pz, py] = fencePts[i - 1];
        cable(px + 0.08, py + 0.55, pz, fx + 0.08, fy + 0.55, fz, 0.015, '#2b2d2c');
        cable(px + 0.11, py + 1.08, pz, fx + 0.11, fy + 1.08, fz, 0.015, '#2b2d2c');
      }
    }
  }

  // ============================================================
  //  4) CENÁRIO DE FUNDO — MORRO LESTE MAIS ALTO/LARGO + BUNKER IMPONENTE + GUINDASTES LEVES + NAVIO
  // ============================================================

  // --- Encosta Leste/NE mais alta, mais larga e quebrada com terra, rocha e capim seco ---
  {
    const xs = [24.4, 30.5, 37.5, 45.0, 54.0, 65.0, 78.0];
    const zs = [-54.0, -40.0, -28.0, -21.5, -13.0, -3.0, 5.0, 13.0, 21.0, 29.0, 38.0];
    const terrainH = (x, z) => {
      const t = Math.max(0, Math.min(1, (x - 24.4) / (56.0 - 24.4)));
      let h = 1.8 + t * 13.8 + (x > 56 ? (x - 56) * 0.28 : 0);
      // Morros altos e largos ao Norte (z < -25) e ao Sul (z > -10) emoldurando o bunker!
      if (z < -25) h += Math.min(7.5, (-25 - z) * 0.28) * Math.pow(t, 0.85);
      if (z > -10) h += Math.min(6.0, (z + 10) * 0.20) * Math.pow(t, 0.85);
      // Canal suave da rampa do bunker (z around -17.2)
      const dRamp = Math.abs(z - (-17.2));
      if (dRamp < 5.0) h = 1.5 + t * 11.4;
      // Ondulação orgânica forte para não parecer plano liso
      h += 1.05 * Math.sin(x * 0.16 + z * 0.12) + 0.75 * Math.cos(z * 0.19 - x * 0.11);
      return Math.max(1.3, h);
    };
    for (let ix = 0; ix < xs.length - 1; ix++) {
      for (let iz = 0; iz < zs.length - 1; iz++) {
        const x0 = xs[ix], x1 = xs[ix + 1], z0 = zs[iz], z1 = zs[iz + 1];
        const hNW = terrainH(x0, z0), hNE = terrainH(x1, z0);
        const hSW = terrainH(x0, z1), hSE = terrainH(x1, z1);
        const zMid = (z0 + z1) * 0.5;
        // Quebra o verde chapado com faixas orgânicas de terra, rocha e capim seco (mais vegetação no SE!)
        let col = PAL.cliffDirt;
        if (Math.abs(zMid - (-17.2)) < 4.5) col = PAL.cliffDirt;
        else if (zMid > 6.0 && ix <= 2) col = ((ix + iz) % 2 === 0 ? PAL.cliffGrass : PAL.grass);
        else if (ix >= 3) col = (iz % 2 === 0 ? PAL.cliffRock : PAL.cliffDark);
        else if (ix === 2) col = (iz % 2 === 0 ? PAL.cliffDirt : PAL.cliffRock);
        else if (ix === 1) col = (iz % 3 === 0 ? PAL.cliffRock : PAL.cliffGrass);
        else col = (iz % 2 === 0 ? PAL.cliffGrass : PAL.cliffDirt);
        hfCell(x0, z0, x1, z1, hNW, hNE, hSW, hSE, col, -1.5, false);
      }
    }
    // Afloramentos rochosos naturais na encosta ao lado do bunker (quebra a silhueta lisa!)
    bx(34.0, 2.5, -28.0, 40.5, 9.8, -22.5, PAL.cliffRock, { noSolid: true, noShot: true });
    bx(36.0, 3.0, -11.5, 43.0, 9.2,  -5.5, PAL.cliffDark, { noSolid: true, noShot: true });
    bx(43.0, 6.0, -34.0, 52.0, 15.8, -26.0, PAL.cliffRock, { noSolid: true, noShot: true });
    bx(44.0, 5.5,  -7.5, 53.0, 14.5,   1.0, PAL.cliffRock, { noSolid: true, noShot: true });
    // Continuação da muralha/casamata de concreto + toldo verde + arbustos no topo do morro SE (Cam 5 da Área 2: 0fd6 #024!)
    bx(38.0, 7.5, +11.0, 46.5, 13.8, +32.0, '#78746a', { noSolid: true, noShot: true });
    bx(37.6, 13.4, +10.5, 47.0, 14.5, +32.5, '#5f5c54', { noSolid: true, noShot: true });
    bx(37.4, 9.8, +14.0, 38.4, 12.2, +27.5, '#232422', { noSolid: true, noShot: true });
    // Toldo verde-oliva sobre a entrada da casamata SE
    bx(35.0, 10.6, +18.0, 38.2, 10.9, +25.0, PAL.jeepBody,   { noSolid: true, noShot: true });
    cable(35.3, 8.2, +18.3, 35.3, 10.7, +18.3, 0.06, PAL.fencePost);
    cable(35.3, 8.2, +24.7, 35.3, 10.7, +24.7, 0.06, PAL.fencePost);
    // Arbustos/vegetação verde subindo pelo talude SE (quebra o vazio marrom em 0fd6 #024)
    for (const [bx0, by0, bz0, bw, bh, bd] of [
      [28.5, 3.2, +10.0, 3.8, 2.2, 4.2], [31.5, 5.0, +16.5, 4.2, 2.5, 4.8],
      [29.0, 3.6, +23.0, 4.5, 2.4, 5.2], [33.0, 6.2, +27.5, 4.6, 2.6, 5.0],
      [27.5, 2.8, +30.5, 4.0, 2.0, 4.5], [34.0, 6.8, +11.5, 3.6, 2.4, 4.0],
    ]) {
      bx(bx0, by0, bz0, bx0 + bw, by0 + bh, bz0 + bd, PAL.cliffGrass, { noSolid: true, noShot: true });
    }

    // Encosta Norte contínua (z = -52..-24.5, x = -22..+24.4)
    const nxs = [-22.0, -10.0, 2.0, 14.0, 24.4];
    const nzs = [-52.0, -38.0, -24.5];
    const northH = (x, z) => {
      const t = Math.max(0, (-24.5 - z) / 27.5);
      const eastBoost = Math.max(0, (x - 4.0) / 24.0);
      return 0.4 + t * (1.8 + 4.8 * eastBoost) + 0.4 * Math.sin(x * 0.14 + z * 0.16);
    };
    for (let ix = 0; ix < nxs.length - 1; ix++) {
      for (let iz = 0; iz < nzs.length - 1; iz++) {
        const x0 = nxs[ix], x1 = nxs[ix+1], z0 = nzs[iz], z1 = nzs[iz+1];
        hfCell(x0, z0, x1, z1, northH(x0,z0), northH(x1,z0), northH(x0,z1), northH(x1,z1), iz === 0 ? PAL.cliffRock : PAL.cliffDirt, -1.5, false);
      }
    }
  }

  // --- Rampa/Escadaria + Bunker de Concreto MAIS LARGO E MAIS ALTO no quadro (Cams 3 e 6!) ---
  {
    const bzC = -17.2;
    // Rampa com patamares subindo de x=25.0 até x=46.8 (y = 1.5 -> 12.4 m)
    boxes.push(Object.assign(R(25.0, bzC - 3.4, 46.8, bzC + 3.4, 1.4, 12.2, 'x', +1, PAL.cliffDirt), { noSolid: true, noShot: true }));
    boxes.push(Object.assign(R(25.0, bzC - 4.2, 46.8, bzC - 3.3, 1.8, 12.8, 'x', +1, PAL.cliffRock), { noSolid: true, noShot: true }));
    boxes.push(Object.assign(R(25.0, bzC + 3.3, 46.8, bzC + 4.2, 1.8, 12.8, 'x', +1, PAL.cliffRock), { noSolid: true, noShot: true }));
    // Patamares horizontais / degraus visíveis na rampa (1faf #040)
    for (const [rx, ry] of [[31.0, 4.4], [37.0, 7.3], [42.5, 10.1]]) {
      bx(rx - 0.5, ry - 0.3, bzC - 3.3, rx + 0.5, ry + 0.25, bzC + 3.3, PAL.cliffRock, { flat: true, noSolid: true, noShot: true });
    }

    // Bunker imponente (x=46.5..58.5, z=-26.8..-7.6 = 19.2 m de largura, topo em y=18.8 m!)
    const bx0 = 46.5, bx1 = 58.5, by = 11.8, bz0 = bzC - 9.6, bz1 = bzC + 9.6;
    bx(bx0 - 1.6, by - 4.5, bz0 - 2.2, bx1 + 1.2, by + 0.3, bz1 + 2.2, PAL.cliffDark, { noSolid: true, noShot: true });
    bx(bx0, by, bz0, bx1, by + 4.5, bz1, PAL.bunker, { noSolid: true, noShot: true });
    // Laje espessa e saliente do teto + coroamento superior (silhueta da Normandia)
    bx(bx0 - 1.4, by + 4.4, bz0 - 1.4, bx1 + 1.0, by + 6.1, bz1 + 1.4, PAL.bunkerDk, { noSolid: true, noShot: true });
    bx(bx0 - 0.6, by + 6.1, bz0 - 0.5, bx1 + 0.5, by + 7.0, bz1 + 0.5, PAL.bunker,   { noSolid: true, noShot: true });
    // Fenda horizontal profunda e escura de observação voltada para Oeste (-X)
    bx(bx0 - 0.25, by + 2.1, bz0 + 1.6, bx0 + 0.55, by + 3.8, bz1 - 1.6, '#232422', { flat: true, noSolid: true, noShot: true });
    // 2 pilares grossos dividindo a fenda
    bx(bx0 - 0.32, by + 1.9, bz0 + 5.2, bx0 + 0.42, by + 4.0, bz0 + 6.7, PAL.bunker, { flat: true, noSolid: true, noShot: true });
    bx(bx0 - 0.32, by + 1.9, bz1 - 6.7, bx0 + 0.42, by + 4.0, bz1 - 5.2, PAL.bunker, { flat: true, noSolid: true, noShot: true });
    // Ombreiras laterais de concreto
    bx(bx0 - 0.8, by, bz0 - 0.8, bx0 + 2.2, by + 4.5, bz0 + 1.5, PAL.bunkerDk, { noSolid: true, noShot: true });
    bx(bx0 - 0.8, by, bz1 - 1.5, bx0 + 2.2, by + 4.5, bz1 + 0.8, PAL.bunkerDk, { noSolid: true, noShot: true });
  }

  // --- Dois Guindastes Metálicos Treliçados LEVES ao Sul (6 segmentos — menos cables, mesmo visual!) ---
  const addLatticeCrane = (gx, gz, tipX, tipY, tipZ, withLoad = false) => {
    bx(gx - 2.0, 0, gz - 2.0, gx + 2.0, 2.8, gz + 2.0, PAL.craneCab, { noSolid: true, noShot: true });
    bx(gx - 2.4, 0, gz - 2.4, gx + 2.4, 0.8, gz + 2.4, PAL.crane,    { noSolid: true, noShot: true });
    const baseY = 2.4;
    const dx = tipX - gx, dy = tipY - baseY, dz = tipZ - gz;
    const px = -dz / (Math.hypot(dx, dz) || 1), pz = dx / (Math.hypot(dx, dz) || 1);
    const segs = 6;
    const corners = [[-1, -1], [+1, -1], [+1, +1], [-1, +1]];
    const pt = (t, cIdx) => {
      const [su, sv] = corners[cIdx];
      const hw = 0.58 * (1 - t * 0.55);
      return [gx + dx*t + px*su*hw, baseY + dy*t + sv*hw*0.85, gz + dz*t + pz*su*hw];
    };
    for (let c = 0; c < 4; c++) {
      const a = pt(0, c), b = pt(1, c);
      cable(a[0], a[1], a[2], b[0], b[1], b[2], 0.085, PAL.crane);
    }
    for (let s = 0; s < segs; s++) {
      const t0 = s / segs, t1 = (s + 1) / segs;
      for (let c = 0; c < 4; c += 2) {
        const cn = (c + 1) % 4;
        const a0 = pt(t0, c), a1 = pt(t0, cn), b1 = pt(t1, cn), b0 = pt(t1, c);
        cable(a0[0], a0[1], a0[2], a1[0], a1[1], a1[2], 0.055, PAL.crane);
        cable(a0[0], a0[1], a0[2], b1[0], b1[1], b1[2], 0.05,  PAL.crane);
        cable(a1[0], a1[1], a1[2], b0[0], b0[1], b0[2], 0.05,  PAL.crane);
      }
    }
    if (withLoad) {
      const loadY = tipY - 8.2;
      cable(tipX, tipY, tipZ, tipX, loadY + 1.8, tipZ, 0.04, '#2a2d2e');
      bx(tipX - 1.5, loadY, tipZ - 1.5, tipX + 1.5, loadY + 1.8, tipZ + 1.5, PAL.woodMain, { noSolid: true, noShot: true });
    }
  };
  addLatticeCrane(18.5, 31.0, 12.5, 26.0, 17.5, false);
  addLatticeCrane(-6.0, 36.0, -13.0, 26.5, 19.0, true);

  // --- Oeste / Noroeste: Praia, Mar, Navio de Desembarque e Balões (visíveis de N1 em Cam 1!) ---
  decal(-95.0, -70.0, -28.0, +45.0, PAL.sea, 0.005, 'stone', 0);
  addRusticFence(-26.5, -24.0, -26.5, -16.0, 1.35, false);
  {
    const sx = -64.0, sz = -34.0;
    bx(sx - 6.0, 0.0, sz - 18.0, sx + 6.0, 6.2, sz + 18.0, PAL.shipHull, { noSolid: true, noShot: true });
    bx(sx - 4.2, 6.2, sz - 9.0,  sx + 4.2, 11.5, sz + 8.0, PAL.shipDk,   { noSolid: true, noShot: true });
    bx(sx - 1.8, 11.5, sz - 2.0, sx + 1.8, 16.5, sz + 2.2, PAL.shipDk,   { noSolid: true, noShot: true });
    cable(sx, 11.5, sz - 6.5, sx, 21.5, sz - 6.5, 0.16, PAL.crane);
    cable(sx, 16.5, sz - 6.5, sx + 4.0, 14.5, sz - 12.0, 0.09, PAL.crane);
    bx(-56.0, 22.0, -28.0, -51.5, 23.6, -26.4, PAL.balloon, { flat: true, noSolid: true, noShot: true });
    bx(-42.0, 26.5, -12.0, -38.0, 27.9, -10.6, PAL.balloon, { flat: true, noSolid: true, noShot: true });
  }

  // ============================================================
  //  5) ÁREA 5 DETALHADA — CENTRO (MAIN ASSEMBLAGE: C1–C8 e ANEXOS A1–A5)
  // ============================================================

  // Chão texturizado da cruz central (corredor N-S e corredor L-O entre C1..C8)
  decal( -8.5, -10.5,  +8.5, +10.5, PAL.sand,     0.009, 'dirt',  1);
  decal( -3.5,  -9.5,  +3.5,  +9.5, PAL.gravelLt, 0.012, 'stone', 2,  0.08);
  decal( -9.5,  -3.2,  +9.5,  +3.2, PAL.gravel,   0.012, 'stone', 3, -0.10);
  decal( -4.2,  -4.2,  +4.2,  +4.2, PAL.sandWarm, 0.013, 'dirt',  4,  0.22);

  // Helper: painel externo com travessas em X + cinta verde-oliva em arco (para C1, C2, C4, C8)
  const addCratePanelX = (x0, x1, z0, z1, y0, y1, trimCol, faceDir, withSling = true) => {
    const yMid = (y0 + y1) * 0.5;
    if (faceDir === 'N' || faceDir === 'S') {
      const fz = faceDir === 'N' ? z0 - 0.02 : z1 + 0.02;
      bx(x0, y0, fz - 0.012, x1, y0 + 0.11, fz + 0.012, trimCol, { flat: true, noSolid: true, noShot: true });
      bx(x0, y1 - 0.11, fz - 0.012, x1, y1, fz + 0.012, trimCol, { flat: true, noSolid: true, noShot: true });
      bx(x0, yMid - 0.04, fz - 0.012, x1, yMid + 0.04, fz + 0.012, trimCol, { flat: true, noSolid: true, noShot: true });
      bx(x0, y0, fz - 0.015, x0 + 0.11, y1, fz + 0.015, trimCol, { flat: true, noSolid: true, noShot: true });
      bx(x1 - 0.11, y0, fz - 0.015, x1, y1, fz + 0.015, trimCol, { flat: true, noSolid: true, noShot: true });
      cable(x0 + 0.12, y0 + 0.12, fz, x1 - 0.12, y1 - 0.12, fz, 0.032, trimCol);
      cable(x0 + 0.12, y1 - 0.12, fz, x1 - 0.12, y0 + 0.12, fz, 0.032, trimCol);
      if (withSling) {
        const w = x1 - x0;
        const sz = faceDir === 'N' ? fz - 0.04 : fz + 0.04;
        cable(x0 + w*0.18, y1 - 0.08, sz, x0 + w*0.36, y1 - 0.72, sz, 0.035, '#646a4d');
        cable(x0 + w*0.36, y1 - 0.72, sz, x0 + w*0.64, y1 - 0.72, sz, 0.035, '#646a4d');
        cable(x0 + w*0.64, y1 - 0.72, sz, x0 + w*0.82, y1 - 0.08, sz, 0.035, '#646a4d');
      }
    } else {
      const fx = faceDir === 'W' ? x0 - 0.02 : x1 + 0.02;
      const len = z1 - z0, bay = (len - 0.24) / 3;
      bx(fx - 0.012, y0, z0, fx + 0.012, y0 + 0.11, z1, trimCol, { flat: true, noSolid: true, noShot: true });
      bx(fx - 0.012, y1 - 0.11, z0, fx + 0.012, y1, z1, trimCol, { flat: true, noSolid: true, noShot: true });
      bx(fx - 0.012, yMid - 0.04, z0, fx + 0.012, yMid + 0.04, z1, trimCol, { flat: true, noSolid: true, noShot: true });
      for (let i = 0; i <= 3; i++) {
        const mz = z0 + 0.12 + i * bay;
        bx(fx - 0.015, y0, mz - 0.04, fx + 0.015, y1, mz + 0.04, trimCol, { flat: true, noSolid: true, noShot: true });
      }
      for (let i = 0; i < 3; i++) {
        const za = z0 + 0.14 + i * bay, zb = za + bay - 0.04;
        cable(fx, y0 + 0.10, za, fx, y1 - 0.10, zb, 0.030, trimCol);
        cable(fx, y1 - 0.10, za, fx, y0 + 0.10, zb, 0.030, trimCol);
      }
      if (withSling) {
        const sx = faceDir === 'W' ? fx - 0.04 : fx + 0.04;
        cable(sx, y1 - 0.08, z0 + len*0.25, sx, y1 - 0.72, z0 + len*0.42, 0.034, '#646a4d');
        cable(sx, y1 - 0.72, z0 + len*0.42, sx, y1 - 0.72, z0 + len*0.58, 0.034, '#646a4d');
        cable(sx, y1 - 0.72, z0 + len*0.58, sx, y1 - 0.08, z0 + len*0.75, 0.034, '#646a4d');
      }
    }
  };

  // Helper: nível superior de madeira clara com moldura horizontal discreta
  const addUpperWood = (x0, z0, x1, z1, y0, y1, col = PAL.woodLight) => {
    bx(x0, y0, z0, x1, y1, z1, col);
    bx(x0 - 0.025, y0, z0 - 0.025, x1 + 0.025, y0 + 0.12, z1 + 0.025, PAL.woodDark, { flat: true, noSolid: true, noShot: true });
    bx(x0 - 0.025, y1 - 0.12, z0 - 0.025, x1 + 0.025, y1 + 0.01, z1 + 0.025, PAL.woodDark, { flat: true, noSolid: true, noShot: true });
    bx(x0 - 0.025, (y0 + y1)*0.5 - 0.045, z0 - 0.025, x1 + 0.025, (y0 + y1)*0.5 + 0.045, z1 + 0.025, PAL.woodDark, { flat: true, noSolid: true, noShot: true });
  };

  // --- C1: Centro-NO Esquerdo (px 176..206, 157..236 — Nível 1 vinho-ferrugem c/ X; Nível 2 madeira clara + lona bege NW/Oeste — 0fd6 #048, #049, 1faf #058) ---
  {
    const [x0, z0] = px2m(176, 157), [x1, z1] = px2m(206, 236);
    bx(x0, 0, z0, x1, 3.20, z1, PAL.doorRed, { flat: true });
    addCratePanelX(x0, x1, z0, z1, 0, 3.20, PAL.doorRedDk, 'N', true);
    addCratePanelX(x0, x1, z0, z1, 0, 3.20, PAL.doorRedDk, 'W', true);
    addCratePanelX(x0, x1, z0, z1, 0, 3.20, PAL.doorRedDk, 'S', false);
    addUpperWood(x0, z0, x1, z1, 3.20, 6.20, PAL.woodLight);
    // Lona bege clara na quina NW e borda Oeste do 2º nível (0fd6 #048, 1faf #058)
    bx(x0 - 0.05, 4.45, z0 - 0.05, x0 + 1.45, 6.25, z0 + 2.40, PAL.tarp, { flat: true, noSolid: true, noShot: true });
    bx(x0 - 0.05, 5.10, z1 - 2.60, x0 + 1.35, 6.25, z1 + 0.05, PAL.tarp, { flat: true, noSolid: true, noShot: true });
  }

  // --- C2: Centro-NO Direito (px 209..240, 157..236 — Nível 1 ABERTO PARA O SUL (+Z), interior madeira escura c/ X + 1 TAMBOR VERDE INTERNO [1faf #055]; Nível 2 madeira clara + lona Sul) ---
  {
    const [x0, z0] = px2m(209, 157), [x1, z1] = px2m(240, 236);
    const H = 3.20, wt = 0.15, fl = 0.12, rf = 0.15;
    const woodIn = '#6e5134', woodInDk = '#5c432b', woodInFl = '#765b3e';
    bx(x0, 0, z0, x1, fl, z1, woodInFl, { flat: true });
    for (let z = z0 + 0.30; z < z1 - 0.22; z += 0.62) {
      bx(x0 + wt, fl, z, x1 - wt, fl + 0.012, z + 0.28, '#6a5136', { flat: true, noSolid: true, noShot: true });
    }
    bx(x0, H - rf, z0, x1, H, z1, woodInDk, { flat: true });
    for (let z = z0 + 0.55; z < z1 - 0.35; z += 1.40) {
      bx(x0 + wt, H - rf - 0.08, z - 0.05, x1 - wt, H - rf, z + 0.05, '#4c3620', { flat: true, noSolid: true, noShot: true });
    }
    bx(x0, fl, z0, x0 + wt, H - rf, z1, PAL.doorRed, { flat: true });
    bx(x1 - wt, fl, z0, x1, H - rf, z1, PAL.doorRed, { flat: true });
    bx(x0 + wt, fl, z0, x1 - wt, H - rf, z0 + wt, PAL.doorRed, { flat: true });
    addCratePanelX(x0, x1, z0, z1, 0, H, PAL.doorRedDk, 'N', true);
    addCratePanelX(x0, x1, z0, z1, 0, H, PAL.doorRedDk, 'E', true);
    bx(x0 + wt, fl, z0 + wt, x0 + wt + 0.025, H - rf, z1 - 0.04, woodIn, { flat: true, noSolid: true, noShot: true });
    bx(x1 - wt - 0.025, fl, z0 + wt, x1 - wt, H - rf, z1 - 0.04, woodIn, { flat: true, noSolid: true, noShot: true });
    bx(x0 + wt, fl, z0 + wt, x1 - wt, H - rf, z0 + wt + 0.025, woodIn, { flat: true, noSolid: true, noShot: true });
    const yMid = fl + (H - rf - fl) * 0.50;
    bx(x0 + wt, yMid - 0.045, z0 + wt, x0 + wt + 0.045, yMid + 0.045, z1 - 0.08, woodInDk, { flat: true, noSolid: true, noShot: true });
    bx(x1 - wt - 0.045, yMid - 0.045, z0 + wt, x1 - wt, yMid + 0.045, z1 - 0.08, woodInDk, { flat: true, noSolid: true, noShot: true });
    const bay = (z1 - z0 - 0.28) / 3;
    for (let i = 0; i <= 3; i++) {
      const mz = z0 + 0.14 + i * bay;
      bx(x0 + wt, fl, mz - 0.035, x0 + wt + 0.045, H - rf, mz + 0.035, woodInDk, { flat: true, noSolid: true, noShot: true });
      bx(x1 - wt - 0.045, fl, mz - 0.035, x1 - wt, H - rf, mz + 0.035, woodInDk, { flat: true, noSolid: true, noShot: true });
    }
    for (let i = 0; i < 3; i++) {
      const za = z0 + 0.16 + i * bay, zb = za + bay - 0.04;
      for (const lx of [x0 + wt + 0.04, x1 - wt - 0.04]) {
        cable(lx, fl + 0.08, za, lx, H - rf - 0.08, zb, 0.034, woodInDk);
        cable(lx, H - rf - 0.08, za, lx, fl + 0.08, zb, 0.034, woodInDk);
      }
    }
    bx(x0 - 0.02, 0, z1 - 0.05, x0 + wt + 0.01, H, z1 + 0.02, PAL.doorRedDk, { flat: true, noSolid: true, noShot: true });
    bx(x1 - wt - 0.01, 0, z1 - 0.05, x1 + 0.02, H, z1 + 0.02, PAL.doorRedDk, { flat: true, noSolid: true, noShot: true });
    bx(x0 - 0.02, H - rf - 0.01, z1 - 0.05, x1 + 0.02, H + 0.015, z1 + 0.02, PAL.doorRedDk, { flat: true, noSolid: true, noShot: true });
    // 1 Tambor verde GASOLINE dentro de C2 encostado na parede Oeste interna perto da boca Sul (comprovado por 1faf #055!)
    drumStand(x0 + wt + 0.44, z1 - 1.15, fl, 0.3, null, true, 1.06);
    // Nível 2 fechado em madeira clara + lona bege caindo na borda Sul (1faf #055)
    addUpperWood(x0, z0, x1, z1, 3.20, 6.20, PAL.woodLight);
    bx(x0 - 0.05, 4.95, z1 - 2.00, x1 + 0.05, 6.26, z1 + 0.05, PAL.tarp, { flat: true, noSolid: true, noShot: true });
  }

  // --- C3: Centro-NE Esquerdo em 2 trechos (px 273..304, 157..236 — Trecho N: base baixa + 1 grade tubos verdes; Trecho S: caixote alto madeira clara 3.90 m — 0fd6 #049, #050!) ---
  {
    const [x0, z0] = px2m(273, 157), [x1, z1] = px2m(304, 236);
    const zm = z0 + (z1 - z0) * 0.54, baseH = 2.32;
    // Trecho Norte: base baixa madeira clara + 1 grade de tubos verdes ocos (0fd6 #049 esquerda!)
    bx(x0, 0, z0, x1, baseH, zm, PAL.woodMain);
    bx(x0 - 0.02, baseH - 0.10, z0 - 0.02, x1 + 0.02, baseH + 0.01, zm + 0.02, PAL.woodDark, { flat: true, noSolid: true, noShot: true });
    models.push({ src: 'assets/maps/shipment/tube-rack.glb', x: (x0 + x1) * 0.5, y: baseH, z: (z0 + zm) * 0.5, rot: 0, scale: [1.02, 1.0, 1.04] });
    bx(x0 + 0.25, baseH, z0 + 0.25, x1 - 0.25, baseH + 1.42, zm - 0.25, PAL.woodDark, { flat: true });
    // Trecho Sul: caixote mais alto de madeira clara (0..3.95 m — 0fd6 #049, #050!)
    addUpperWood(x0, zm, x1, z1, 0, 2.32, PAL.woodMain);
    addUpperWood(x0, zm, x1, z1, 2.32, 3.95, PAL.woodLight);
  }

  // --- C4: Centro-NE Direito em 2 trechos — 100% MADEIRA CLARA, NÃO AZUL! (px 308..338, 157..236 — 0fd6 #050 direita + 1faf #046 direita!) ---
  {
    const [x0, z0] = px2m(308, 157), [x1, z1] = px2m(338, 236);
    const zm = z0 + (z1 - z0) * 0.44;
    // Trecho Norte (0fd6 #050 direita): pilha de caixotes médios c/ X até 3.85 m
    for (let i = 0; i < 3; i++) {
      const ya = i * 1.12, yb = ya + 1.10;
      bx(x0, ya, z0, x1, yb, zm, '#aa906c');
      bx(x0 - 0.02, yb - 0.06, z0 - 0.02, x1 + 0.02, yb + 0.01, zm + 0.02, PAL.woodBeam, { flat: true, noSolid: true, noShot: true });
      cable(x0 + 0.12, ya + 0.08, z0 - 0.02, x1 - 0.12, yb - 0.08, z0 - 0.02, 0.024, PAL.woodBeam);
      cable(x0 + 0.12, yb - 0.08, z0 - 0.02, x1 - 0.12, ya + 0.08, z0 - 0.02, 0.024, PAL.woodBeam);
    }
    bx(x0 + 0.15, 3.36, z0 + 0.15, x1 - 0.15, 3.92, zm - 0.15, PAL.woodLight);
    // Trecho Sul (1faf #046 direita, "U.S.A."): 1 nível de madeira clara (3.20 m) com 2 cintas verde-oliva na face Leste
    addUpperWood(x0, zm, x1, z1, 0, 3.20, PAL.woodMain);
    const lenS = z1 - zm;
    cable(x1 + 0.04, 3.12, zm + lenS*0.18, x1 + 0.04, 2.35, zm + lenS*0.35, 0.032, '#5e6448');
    cable(x1 + 0.04, 2.35, zm + lenS*0.35, x1 + 0.04, 3.12, zm + lenS*0.52, 0.032, '#5e6448');
    cable(x1 + 0.04, 3.12, zm + lenS*0.58, x1 + 0.04, 2.35, zm + lenS*0.75, 0.032, '#5e6448');
    cable(x1 + 0.04, 2.35, zm + lenS*0.75, x1 + 0.04, 3.12, zm + lenS*0.90, 0.032, '#5e6448');
  }

  // --- C5: Centro-SO Esquerdo (px 177..206, 269..346 — 2 níveis madeira clara natural c/ cintas — 1faf #055, #056, #058 direita!) ---
  {
    const [x0, z0] = px2m(177, 269), [x1, z1] = px2m(206, 346);
    addUpperWood(x0, z0, x1, z1, 0, 2.85, PAL.woodMain);
    addUpperWood(x0, z0, x1, z1, 2.85, 5.65, PAL.woodLight);
    const w = x1 - x0, d = z1 - z0;
    // Cintas verde-oliva na face Sul e face Oeste (1faf #055, #056, #058)
    cable(x0 + w*0.18, 5.55, z1 + 0.04, x0 + w*0.38, 4.75, z1 + 0.04, 0.032, '#5e6448');
    cable(x0 + w*0.38, 4.75, z1 + 0.04, x0 + w*0.62, 4.75, z1 + 0.04, 0.032, '#5e6448');
    cable(x0 + w*0.62, 4.75, z1 + 0.04, x0 + w*0.82, 5.55, z1 + 0.04, 0.032, '#5e6448');
    cable(x0 - 0.04, 5.55, z0 + d*0.25, x0 - 0.04, 4.75, z0 + d*0.45, 0.032, '#5e6448');
    cable(x0 - 0.04, 4.75, z0 + d*0.45, x0 - 0.04, 5.55, z0 + d*0.65, 0.032, '#5e6448');
  }

  // --- C6: Centro-SO Direito — Pilha mais estreita de caixotes menores em 2 níveis + topo recortado (px 210..239, 269..346 — 1faf #055, #056!) ---
  {
    const [x0, z0] = px2m(210, 269), [x1, z1] = px2m(239, 346);
    const zm = z0 + (z1 - z0) * 0.50, xm = (x0 + x1) * 0.5;
    // Trecho Norte: 2 níveis de caixotes madeira média-clara (0..4.85 m)
    addUpperWood(x0, z0, x1, zm, 0, 2.55, '#a88e6a');
    addUpperWood(x0 + 0.12, z0 + 0.10, x1 - 0.12, zm, 2.55, 4.75, '#b09672');
    // Trecho Sul (Cam 7 centro-esquerda: 1faf #056!): pilha estreita de 3 caixotes c/ X + caixote estreito à esquerda + topo menor!
    for (let i = 0; i < 3; i++) {
      const ya = i * 1.18, yb = ya + 1.15;
      bx(x0 + 0.05, ya, zm, x1 - 0.18, yb, z1, '#9f835f');
      bx(x0 + 0.03, yb - 0.06, zm - 0.02, x1 - 0.16, yb + 0.01, z1 + 0.02, PAL.woodBeam, { flat: true, noSolid: true, noShot: true });
      cable(x0 + 0.14, ya + 0.08, z1 + 0.02, x1 - 0.26, yb - 0.08, z1 + 0.02, 0.026, PAL.woodBeam);
      cable(x0 + 0.14, yb - 0.08, z1 + 0.02, x1 - 0.26, ya + 0.08, z1 + 0.02, 0.026, PAL.woodBeam);
    }
    // Caixotes menores empilhados no topo (3.54..4.65 m)
    bx(x0 + 0.15, 3.54, zm + 0.20, xm - 0.05, 4.55, z1 - 0.15, '#a88d68');
    bx(xm + 0.05, 3.54, zm + 0.25, x1 - 0.25, 4.42, z1 - 0.20, '#b29874');
  }

  // --- C7: Centro-SE Esquerdo — Pilha de caixotes menores em 2 níveis + 3 caixotes pequenos no topo (px 273..303, 269..347 — 1faf #051 direita!) ---
  {
    const [x0, z0] = px2m(273, 269), [x1, z1] = px2m(303, 347);
    const zm = z0 + (z1 - z0) * 0.48, xm = (x0 + x1) * 0.5;
    // Trecho Norte: 2 níveis de caixotes madeira média-clara (0..4.65 m)
    addUpperWood(x0, z0, x1, zm, 0, 2.50, '#a68b67');
    addUpperWood(x0 + 0.08, z0 + 0.08, x1 - 0.08, zm, 2.50, 4.60, '#af9571');
    // Trecho Sul (Cam 5 centro-direita: 1faf #051!): 3 caixotes c/ X empilhados (0..3.75 m) + 3 caixotes pequenos no topo (3.75..4.95 m — SEM bloco marrom liso!)
    for (let i = 0; i < 3; i++) {
      const ya = i * 1.24, yb = ya + 1.21;
      bx(x0, ya, zm, x1, yb, z1, '#9e825e');
      bx(x0 - 0.02, yb - 0.06, zm - 0.02, x1 + 0.02, yb + 0.01, z1 + 0.02, PAL.woodBeam, { flat: true, noSolid: true, noShot: true });
      // X na face Sul e face Leste (visíveis em 1faf #051!)
      cable(x0 + 0.10, ya + 0.08, z1 + 0.02, x1 - 0.10, yb - 0.08, z1 + 0.02, 0.026, PAL.woodBeam);
      cable(x0 + 0.10, yb - 0.08, z1 + 0.02, x1 - 0.10, ya + 0.08, z1 + 0.02, 0.026, PAL.woodBeam);
      cable(x1 + 0.02, ya + 0.08, zm + 0.10, x1 + 0.02, yb - 0.08, z1 - 0.10, 0.026, PAL.woodBeam);
      cable(x1 + 0.02, yb - 0.08, zm + 0.10, x1 + 0.02, ya + 0.08, z1 - 0.10, 0.026, PAL.woodBeam);
    }
    // 3 caixotes pequenos bem definidos no topo (3.72..4.92 m — silhueta exata de 1faf #051!)
    bx(x0 + 0.06, 3.72, zm + 0.15, xm - 0.06, 4.88, z1 - 0.15, '#a88d68');
    bx(xm + 0.06, 3.72, zm + 0.15, x1 - 0.06, 4.78, zm + 1.85, '#b19773');
    bx(xm + 0.06, 3.72, zm + 1.95, x1 - 0.06, 4.92, z1 - 0.12, '#a38763');
  }

  // --- C8: Centro-SE Direito — ÚNICO CAIXOTE AZUL-ARDÓSIA ESCURO DO CENTRO (px 308..337, 269..347 — 1faf #046, #047, #051, #052!) ---
  {
    const [x0, z0] = px2m(308, 269), [x1, z1] = px2m(337, 347);
    const zm = z0 + (z1 - z0) * 0.45;
    bx(x0, 0, z0, x1, 3.20, z1, PAL.crateBlue, { flat: true });
    addCratePanelX(x0, x1, z0, z1, 0, 3.20, PAL.crateBlueDk, 'E', true);
    addCratePanelX(x0, x1, z0, z1, 0, 3.20, PAL.crateBlueDk, 'S', true);
    addCratePanelX(x0, x1, z0, z1, 0, 3.20, PAL.crateBlueDk, 'N', true);
    // Nível 2 em 2 trechos (1faf #046, #047, #052): trecho Norte mais alto (2 caixotes até 6.10 m), trecho Sul longo de madeira clara (5.45 m) c/ cinta
    addUpperWood(x0, z0, x1, zm, 3.20, 4.70, PAL.woodMain);
    addUpperWood(x0 + 0.08, z0 + 0.08, x1 - 0.08, zm - 0.08, 4.70, 6.10, PAL.woodLight);
    addUpperWood(x0, zm, x1, z1, 3.20, 5.45, PAL.woodMain);
  }

  // --- Anexos A1..A5 (tambores cilíndricos reais — zero blocos provisórios!) ---
  { const [x, z] = px2m(182, 149); drumStand(x - 0.40, z, 0, 0.2, null, true, 1.08); drumStand(x + 0.42, z, 0, 1.4, null, true, 1.08); }
  { const [x, z] = px2m(332, 152); drumStand(x, z, 0, 1.1, null, true, 1.08); }
  { const [x, z] = px2m(342, 216); drumStand(x, z, 0, 0.6, null, true, 1.08); }
  { const [x, z] = px2m(184, 356); drumStand(x - 0.42, z, 0, 0.5, null, true, 1.10); drumStand(x + 0.42, z, 0, 1.9, null, true, 1.10); }
  { const [x, z] = px2m(333, 355); drumStand(x - 0.40, z, 0, 0.9, null, true, 1.08); drumStand(x + 0.42, z, 0, 2.1, null, true, 1.08); }

  // ============================================================
  //  5B) ÁREA 2 DETALHADA — LESTE E SUDESTE (EAST TRAVERSE + DUNE: E1, E2, O1, J2)
  // ============================================================

  // Chão texturizado da Área 2 (corredor Leste, saída Sul de E2, entorno de O1 e J2)
  decal(+10.5,  -8.5, +22.5, +22.5, PAL.sand,     0.009, 'dirt',  1);
  decal(+10.8,  -6.5, +15.8, +10.5, PAL.gravelLt, 0.012, 'stone', 2,  0.09);
  decal(+14.0,  +4.5, +22.2, +15.5, PAL.gravel,   0.012, 'stone', 2, -0.14);
  decal( +8.5, +13.5, +21.5, +22.8, PAL.sandWarm, 0.013, 'dirt',  2,  0.12);
  decal(+17.5,  +5.0, +22.4, +19.5, PAL.grassDry, 0.014, 'dirt',  3, -0.18);
  decal( +9.5, +19.5, +19.5, +23.2, PAL.grass,    0.014, 'dirt',  3,  0.16);
  decal(+11.2, +15.5, +16.2, +20.2, PAL.mud,      0.015, 'dirt',  4, -0.48); // marcas de pneu sob J2

  // --- E1: Composição em 2 trechos (px 381..411, 220..295 — Trecho N: base baixa + grade tubos verdes [1faf #047]; Trecho S: pilha de caixotes menores c/ X + 3 caixotes topo [1faf #051]!) ---
  {
    const [x0, z0] = px2m(381, 220), [x1, z1] = px2m(411, 295);
    const zm = z0 + (z1 - z0) * 0.52, xm = (x0 + x1) * 0.5, baseH = 2.32;
    // Trecho Norte: base madeira clara + 1 grade de tubos verdes ocos (1faf #047 esquerda!)
    bx(x0, 0, z0, x1, baseH, zm, PAL.woodMain);
    bx(x0 - 0.02, baseH - 0.10, z0 - 0.02, x1 + 0.02, baseH + 0.01, zm + 0.02, PAL.woodDark, { flat: true, noSolid: true, noShot: true });
    models.push({ src: 'assets/maps/shipment/tube-rack.glb', x: xm, y: baseH, z: (z0 + zm) * 0.5, rot: 0, scale: [1.0, 1.0, 1.02] });
    bx(x0 + 0.25, baseH, z0 + 0.25, x1 - 0.25, baseH + 1.42, zm - 0.25, PAL.woodDark, { flat: true });

    // Trecho Sul (Cam 5 direita: 1faf #051!): pilha de caixotes menores em 2 níveis + 3 caixotes pequenos no topo (SEM bloco marrom liso!)
    // Coluna Oeste (esquerda na Cam 5): 2 caixotes altos empilhados (0..3.45 m)
    bx(x0, 0, zm, xm - 0.03, 1.72, z1, '#a68b67');
    bx(x0, 1.72, zm, xm - 0.03, 3.45, z1, '#af9571');
    bx(x0 - 0.02, 1.68, zm - 0.02, xm - 0.01, 1.76, z1 + 0.02, PAL.woodBeam, { flat: true, noSolid: true, noShot: true });
    // Coluna Leste (direita na Cam 5): 3 caixotes c/ X empilhados (0..3.60 m)
    for (let i = 0; i < 3; i++) {
      const ya = i * 1.20, yb = ya + 1.18;
      bx(xm + 0.02, ya, zm, x1, yb, z1, '#9e825e');
      bx(xm, yb - 0.06, zm - 0.02, x1 + 0.02, yb + 0.01, z1 + 0.02, PAL.woodBeam, { flat: true, noSolid: true, noShot: true });
      cable(xm + 0.10, ya + 0.08, z1 + 0.02, x1 - 0.10, yb - 0.08, z1 + 0.02, 0.025, PAL.woodBeam);
      cable(xm + 0.10, yb - 0.08, z1 + 0.02, x1 - 0.10, ya + 0.08, z1 + 0.02, 0.025, PAL.woodBeam);
    }
    // 3 caixotes pequenos no topo (3.45..4.55 m — silhueta exata de 1faf #051 direita!)
    bx(x0 + 0.06, 3.45, zm + 0.15, xm - 0.06, 4.18, z1 - 0.12, '#a88d68');
    bx(xm + 0.06, 3.60, zm + 0.15, xm + 0.88, 4.52, z1 - 0.12, '#a38763');
    bx(xm + 0.92, 3.60, zm + 0.15, x1 - 0.06, 4.56, z1 - 0.12, '#ad936f');
  }

  // --- E2: Caixote Leste Atravessável N-S (+15°, exterior madeira c/ faixa azul, interior madeira escura c/ travessas em X — 0fd6 #014–#019, #024) ---
  {
    const [cx, cz] = px2m(436.0, 256.5);
    const ry = +15 * DEG;
    const start = boxes.length;
    const w = 30.5 * BASE_SC, d = 77.5 * BASE_SC, H = 3.20;
    const wt = 0.15, fl = 0.12, rf = 0.15;
    const x0 = cx - w/2, x1 = cx + w/2, z0 = cz - d/2, z1 = cz + d/2;
    const woodIn = '#6e5134', woodInDk = '#5a4129', woodInFl = '#765b3e';

    // Piso de tábuas transversais escuras (sólido, passo suave de 12 cm base)
    bx(x0, 0, z0, x1, fl, z1, woodInFl, { flat: true });
    for (let z = z0 + 0.30; z < z1 - 0.22; z += 0.62) {
      bx(x0 + wt, fl, z, x1 - wt, fl + 0.012, z + 0.28, '#6a5136', { flat: true, noSolid: true, noShot: true });
    }
    // Teto de tábuas escuras + vigas transversais internas (0fd6 #016)
    bx(x0, H - rf, z0, x1, H, z1, woodInDk, { flat: true });
    for (let z = z0 + 0.55; z < z1 - 0.35; z += 1.40) {
      bx(x0 + wt, H - rf - 0.08, z - 0.05, x1 - wt, H - rf, z + 0.05, '#3f2916', { flat: true, noSolid: true, noShot: true });
    }
    // Paredes laterais Oeste e Leste: exterior madeira desgastada + faixa inferior azul-acinzentada (0fd6 #014, #024)
    bx(x0, fl, z0, x0 + wt, H - rf, z1, PAL.woodMain, { flat: true });
    bx(x1 - wt, fl, z0, x1, H - rf, z1, PAL.woodMain, { flat: true });
    // Faixa inferior azul-acinzentada nas faces externas (como no vídeo: madeira marrom c/ pintura azul na metade de baixo)
    bx(x0 - 0.018, fl, z0 + 0.12, x0 + 0.005, 1.52, z1 - 0.12, PAL.crateBlue, { flat: true, noSolid: true, noShot: true });
    bx(x1 - 0.005, fl, z0 + 0.12, x1 + 0.018, 1.52, z1 - 0.12, PAL.crateBlue, { flat: true, noSolid: true, noShot: true });
    // Montantes externos verticais discretos
    for (let i = 0; i <= 3; i++) {
      const mz = z0 + 0.14 + i * ((d - 0.28) / 3);
      bx(x0 - 0.032, fl, mz - 0.045, x0 + 0.01, H - rf, mz + 0.045, PAL.woodBeam, { flat: true, noSolid: true, noShot: true });
      bx(x1 - 0.01, fl, mz - 0.045, x1 + 0.032, H - rf, mz + 0.045, PAL.woodBeam, { flat: true, noSolid: true, noShot: true });
    }
    // Forro interno de madeira escura + barra horizontal a 50% + montantes (0fd6 #016)
    bx(x0 + wt, fl, z0 + 0.04, x0 + wt + 0.025, H - rf, z1 - 0.04, woodIn, { flat: true, noSolid: true, noShot: true });
    bx(x1 - wt - 0.025, fl, z0 + 0.04, x1 - wt, H - rf, z1 - 0.04, woodIn, { flat: true, noSolid: true, noShot: true });
    const yMid = fl + (H - rf - fl) * 0.50;
    bx(x0 + wt, yMid - 0.055, z0 + 0.08, x0 + wt + 0.05, yMid + 0.055, z1 - 0.08, woodInDk, { flat: true, noSolid: true, noShot: true });
    bx(x1 - wt - 0.05, yMid - 0.055, z0 + 0.08, x1 - wt, yMid + 0.055, z1 - 0.08, woodInDk, { flat: true, noSolid: true, noShot: true });
    for (let i = 0; i <= 3; i++) {
      const mz = z0 + 0.14 + i * ((d - 0.28) / 3);
      bx(x0 + wt, fl, mz - 0.045, x0 + wt + 0.052, H - rf, mz + 0.045, woodInDk, { flat: true, noSolid: true, noShot: true });
      bx(x1 - wt - 0.052, fl, mz - 0.045, x1 - wt, H - rf, mz + 0.045, woodInDk, { flat: true, noSolid: true, noShot: true });
    }
    // Molduras metálicas azul-cinza nas DUAS bocas abertas (Norte e Sul — 0fd6 #014, #019)
    for (const fz of [z0, z1]) {
      const sgn = fz === z0 ? -1 : +1;
      const za = sgn < 0 ? fz - 0.04 : fz - 0.14;
      const zb = sgn < 0 ? fz + 0.14 : fz + 0.04;
      bx(x0 - 0.04, 0, za, x0 + wt + 0.04, H, zb, PAL.crateFrame, { flat: true, noSolid: true, noShot: true });
      bx(x1 - wt - 0.04, 0, za, x1 + 0.04, H, zb, PAL.crateFrame, { flat: true, noSolid: true, noShot: true });
      bx(x0 - 0.04, H - rf - 0.04, za, x1 + 0.04, H + 0.03, zb, PAL.crateFrame, { flat: true, noSolid: true, noShot: true });
      bx(x0 - 0.04, 0, za, x1 + 0.04, fl + 0.01, zb, PAL.crateFrame, { flat: true, noSolid: true, noShot: true });
    }
    rotGroup(start, boxes.length, cx, cz, ry);

    // Travessas diagonais em X nas paredes internas (e externas) de E2 rotacionadas em +15° (0fd6 #014, #016!)
    const rotPt = (px, pz) => {
      const dx = px - cx, dz = pz - cz, c = Math.cos(ry), s = Math.sin(ry);
      return [cx + dx * c + dz * s, cz - dx * s + dz * c];
    };
    const bayLen = (d - 0.28) / 3;
    for (let i = 0; i < 3; i++) {
      const za = z0 + 0.16 + i * bayLen, zb = za + bayLen - 0.04;
      for (const lx of [x0 + wt + 0.045, x1 - wt - 0.045]) {
        const [ax, az] = rotPt(lx, za), [bx1, bz1] = rotPt(lx, zb);
        cable(ax, fl + 0.08, az, bx1, H - rf - 0.08, bz1, 0.042, woodInDk);
        cable(ax, H - rf - 0.08, az, bx1, fl + 0.08, bz1, 0.042, woodInDk);
      }
      // X externo discreto nas laterais
      for (const lx of [x0 - 0.025, x1 + 0.025]) {
        const [ax, az] = rotPt(lx, za), [bx1, bz1] = rotPt(lx, zb);
        cable(ax, fl + 0.10, az, bx1, H - rf - 0.10, bz1, 0.036, PAL.woodBeam);
        cable(ax, H - rf - 0.10, az, bx1, fl + 0.10, bz1, 0.036, PAL.woodBeam);
      }
    }
  }

  // --- O1: 3 Tambores verdes GASOLINE cilíndricos em triângulo ao sul de E2 (0fd6 #017, #019, #021) ---
  {
    const [ox, oz] = px2m(425.5, 350.5);
    drumStand(ox - 0.42, oz - 0.36, 0, 0.3, null, true, 1.12);
    drumStand(ox + 0.46, oz - 0.24, 0, 1.4, null, true, 1.12);
    drumStand(ox + 0.04, oz + 0.48, 0, 2.2, null, true, 1.12);
  }

  // --- J2: Jipe Willys militar SE (px 367.1, 413.1; frente NNE ~32°, traseira SSW ~212° — 0fd6 #024, #025, #026, #027) ---
  {
    const [jx, jz] = px2m(367.1, 413.1);
    const start = boxes.length;
    const L = 4.85, W = 1.88;
    const jRot = -122 * DEG; // frente (-X local) gira para NNE (~32°), traseira (+X local) para SSW (~212°)!

    // Chassi elevado + para-choque dianteiro com placa
    bx(jx - L*0.44, 0.34, jz - W*0.30, jx + L*0.44, 0.54, jz + W*0.30, PAL.jeepTrim);
    bx(jx - L*0.52, 0.36, jz - W*0.48, jx - L*0.44, 0.53, jz + W*0.48, PAL.jeepTrim);
    bx(jx - L*0.535, 0.39, jz - 0.27, jx - L*0.51, 0.50, jz + 0.27, '#ddd8c6', { flat: true, noSolid: true, noShot: true });

    // Capô + grade frontal Willys com 7 fendas + 2 faróis simétricos
    bx(jx - L*0.46, 0.54, jz - W*0.34, jx - L*0.04, 1.16, jz + W*0.34, PAL.jeepBody);
    bx(jx - L*0.48, 0.56, jz - W*0.33, jx - L*0.44, 1.14, jz + W*0.33, PAL.jeepBody);
    for (let s = -3; s <= 3; s++) {
      bx(jx - L*0.495, 0.62, jz + s * 0.080 - 0.020, jx - L*0.465, 1.06, jz + s * 0.080 + 0.020, '#181c15', { flat: true, noSolid: true, noShot: true });
    }
    for (const fz of [-0.34, +0.34]) {
      bx(jx - L*0.495, 0.89, jz + fz - 0.10, jx - L*0.465, 1.09, jz + fz + 0.10, '#1b1f18', { flat: true, noSolid: true, noShot: true });
      bx(jx - L*0.505, 0.92, jz + fz - 0.075, jx - L*0.475, 1.06, jz + fz + 0.075, '#efe8c8', { flat: true, noSolid: true, noShot: true });
    }
    // Para-lamas dianteiros planos
    for (const sz of [-1, +1]) {
      const zA = sz < 0 ? jz - W*0.50 : jz + W*0.33;
      const zB = sz < 0 ? jz - W*0.33 : jz + W*0.50;
      bx(jx - L*0.47, 0.86, zA, jx - L*0.14, 0.95, zB, PAL.jeepDark);
      bx(jx - L*0.47, 0.65, zA, jx - L*0.41, 0.88, zB, PAL.jeepDark);
    }

    // Cabine aberta + laterais + traseira + bancos + volante
    bx(jx - L*0.04, 0.50, jz - W*0.45, jx + L*0.46, 0.62, jz + W*0.45, PAL.jeepDark);
    bx(jx - L*0.04, 0.62, jz - W*0.45, jx + L*0.46, 1.02, jz - W*0.36, PAL.jeepBody);
    bx(jx - L*0.04, 0.62, jz + W*0.36, jx + L*0.46, 1.02, jz + W*0.45, PAL.jeepBody);
    bx(jx + L*0.39, 0.62, jz - W*0.45, jx + L*0.46, 1.04, jz + W*0.45, PAL.jeepBody);
    // Galão militar (jerrycan) verde + suporte do estepe na traseira (0fd6 #024!)
    bx(jx + L*0.45, 0.60, jz + 0.08, jx + L*0.55, 1.08, jz + 0.42, '#4a5535'); // jerrycan na esquerda da traseira
    bx(jx + L*0.44, 0.66, jz - 0.44, jx + L*0.50, 0.86, jz - 0.24, PAL.jeepTrim); // suporte do estepe na direita
    // Para-choque traseiro + placa
    bx(jx + L*0.45, 0.36, jz - W*0.46, jx + L*0.52, 0.50, jz + W*0.46, PAL.jeepTrim);
    bx(jx + L*0.51, 0.39, jz - 0.16, jx + L*0.535, 0.49, jz + 0.16, '#d6d1be', { flat: true, noSolid: true, noShot: true });
    // Bancos + painel + volante
    bx(jx - L*0.04, 0.62, jz - W*0.35, jx + L*0.06, 1.08, jz + W*0.35, PAL.jeepTrim);
    bx(jx + L*0.08, 0.62, jz - W*0.33, jx + L*0.22, 0.98, jz - 0.05, '#3b4229');
    bx(jx + L*0.08, 0.62, jz + 0.05,   jx + L*0.22, 0.98, jz + W*0.33, '#3b4229');
    bx(jx - L*0.01, 1.04, jz - 0.22,   jx + L*0.05, 1.26, jz - 0.02, '#1d1f1c', { flat: true, noSolid: true, noShot: true });

    // Para-brisa baixo (0fd6 #025, #026)
    bx(jx - L*0.07, 1.16, jz - W*0.43, jx - L*0.02, 1.23, jz + W*0.43, PAL.jeepDark, { flat: true });
    bx(jx - L*0.07, 1.48, jz - W*0.43, jx - L*0.02, 1.54, jz + W*0.43, PAL.jeepDark, { flat: true });
    bx(jx - L*0.07, 1.16, jz - W*0.43, jx - L*0.02, 1.54, jz - W*0.37, PAL.jeepDark, { flat: true });
    bx(jx - L*0.07, 1.16, jz + W*0.37, jx - L*0.02, 1.54, jz + W*0.43, PAL.jeepDark, { flat: true });
    bx(jx - L*0.07, 1.16, jz - 0.025,  jx - L*0.02, 1.54, jz + 0.025,  PAL.jeepDark, { flat: true });
    bx(jx - L*0.055, 1.22, jz - W*0.37, jx - L*0.035, 1.48, jz - 0.025, PAL.jeepGlass, { flat: true, noSolid: true, noShot: true });
    bx(jx - L*0.055, 1.22, jz + 0.025,  jx - L*0.035, 1.48, jz + W*0.37, PAL.jeepGlass, { flat: true, noSolid: true, noShot: true });

    // Pequena caixa baixa no chão logo atrás de J2 (0fd6 #024)
    bx(jx + L*0.62, 0, jz - 0.28, jx + L*0.84, 0.32, jz + 0.30, PAL.palletDark, { flat: true, noSolid: true, noShot: true });

    rotGroup(start, boxes.length, jx, jz, jRot);

    // 4 Rodas redondas + estepe na traseira direita (0fd6 #024, #025)
    const cosJ = Math.cos(jRot), sinJ = Math.sin(jRot);
    const jPt = (lx, lz) => [jx + lx * cosJ + lz * sinJ, jz - lx * sinJ + lz * cosJ];
    for (const [lx, lz] of [[-L*0.31, -W*0.43], [-L*0.31, +W*0.43], [+L*0.28, -W*0.43], [+L*0.28, +W*0.43]]) {
      const [wx, wz] = jPt(lx, lz);
      models.push({ src: 'assets/maps/shipment/jeep-wheel.glb', x: wx, y: 0, z: wz, rot: jRot, scale: 0.98 });
    }
    {
      const [sx, sz] = jPt(+L*0.49, -0.34);
      models.push({ src: 'assets/maps/shipment/jeep-wheel.glb', x: sx, y: 0.44, z: sz, rot: jRot + Math.PI * 0.5, scale: 0.88 });
    }
  }

  // --- Limite Leste/Sul da Área 2 (EAST TRAVERSE + DUNE: 0fd6 #017, #021, #024) ---
  // Cavalos-de-frisa em X na saída Sul de E2 (0fd6 #017!)
  addCzechHedgehog(21.9, +5.8, 0.20);
  addCzechHedgehog(22.6, +15.8, 0.40);
  // Estacas + arame farpado continuando da borda Leste (z = 0..+23) até a duna Sul/SE (x = +6..+22, z = +23.2)
  {
    const sePts = [
      [22.8,  +2.0, 1.4], [22.8,  +8.5, 1.4], [22.8, +15.0, 1.3], [22.4, +22.2, 1.2],
      [18.5, +23.2, 1.1], [13.0, +23.2, 1.0], [ 7.5, +23.2, 1.0],
    ];
    for (let i = 0; i < sePts.length; i++) {
      const [fx, fz, fy] = sePts[i];
      cable(fx, fy - 0.4, fz, fx + 0.08, fy + 1.25, fz, 0.042, PAL.fencePost);
      if (i > 0) {
        const [px, pz, py] = sePts[i - 1];
        cable(px + 0.05, py + 0.52, pz, fx + 0.05, fy + 0.52, fz, 0.015, '#2b2d2c');
        cable(px + 0.07, py + 1.04, pz, fx + 0.07, fy + 1.04, fz, 0.015, '#2b2d2c');
      }
    }
  }
  // Duna baixa de areia/terra no canto SE/Sul (DUNE — 0fd6 #021, #022), com colisor só na altura visível!
  hfCell( 6.0, 22.8, 24.4, 27.5, 0.1, 0.2, 1.9, 2.2, PAL.cliffDirt, -1.2, false);
  bx( 6.5, 0, 23.1, 23.6, 1.35, 25.0, PAL.cliffDirt, { flat: true });
  // Base detalhada de caminhão/esteira sob o Guindaste SE (visível em 1faf #047, #048 e 0fd6 #021!)
  bx(15.5, 0, 28.0, 21.5, 1.1, 34.0, '#343838', { noSolid: true, noShot: true });
  bx(16.4, 1.1, 29.0, 20.6, 3.2, 33.0, PAL.craneCab, { noSolid: true, noShot: true });

  // ============================================================
  //  5C) ÁREA 3 DETALHADA — SUL E SUDOESTE (SOUTH FREIGHT + BEACH CRAWLER: S1, S2, O2, K1, K1b)
  // ============================================================

  // Chão texturizado da Área 3 (areia da praia, cascalho, grama seca e lama perto de K1 — 0fd6 #028–#037)
  decal(-21.5, +11.0, +10.5, +23.2, PAL.sand,     0.009, 'dirt',  1);
  decal(-10.0, +12.5,  +9.5, +20.5, PAL.gravelLt, 0.012, 'stone', 2,  0.07);
  decal(-19.5, +15.0,  -6.5, +22.8, PAL.sandWarm, 0.013, 'dirt',  2, -0.10);
  decal( -4.5, +18.0,  +6.5, +23.0, PAL.grassDry, 0.014, 'dirt',  3,  0.14);
  decal(-20.5, +18.0, -13.5, +23.0, PAL.mud,      0.015, 'dirt',  4, -0.22); // poça/lama perto de K1 (0fd6 #035)
  decal(-15.5, +12.0,  -9.0, +18.5, PAL.grass,    0.014, 'dirt',  3,  0.12);

  // --- S1: Contêiner Sul Aberto para Leste (+X) — madeira desgastada + faixa azul + travessas em X + tambor interno (0fd6 #028, 1faf #027) ---
  {
    const [x0, z0] = px2m(214, 412), [x1, z1] = px2m(291, 441);
    const H = 3.20, wt = 0.15, fl = 0.12, rf = 0.15;
    const lenX = x1 - x0;
    const woodIn = '#6e5134', woodInDk = '#5a4129', woodInFl = '#765b3e';

    // Piso sólido + tábuas transversais escuras
    bx(x0, 0, z0, x1, fl, z1, woodInFl, { flat: true });
    for (let x = x0 + 0.30; x < x1 - 0.22; x += 0.62) {
      bx(x, fl, z0 + wt, x + 0.28, fl + 0.012, z1 - wt, '#6a5136', { flat: true, noSolid: true, noShot: true });
    }
    // Estrado/rampa de madeira deitado no chão diante da boca Leste (0fd6 #028)
    bx(x1, 0, z0 + 0.15, x1 + 2.10, 0.09, z1 - 0.15, '#7a5c3d', { flat: true, noSolid: true, noShot: true });
    for (let x = x1 + 0.18; x < x1 + 1.98; x += 0.42) {
      bx(x, 0.09, z0 + 0.20, x + 0.20, 0.105, z1 - 0.20, woodInDk, { flat: true, noSolid: true, noShot: true });
    }
    // Teto + vigas transversais internas
    bx(x0, H - rf, z0, x1, H, z1, woodInDk, { flat: true });
    for (let x = x0 + 0.55; x < x1 - 0.35; x += 1.40) {
      bx(x - 0.05, H - rf - 0.08, z0 + wt, x + 0.05, H - rf, z1 - wt, '#3f2916', { flat: true, noSolid: true, noShot: true });
    }
    // Paredes Norte (-Z), Sul (+Z) e fundo Oeste (-X)
    bx(x0, fl, z0, x1, H - rf, z0 + wt, PAL.woodMain, { flat: true });
    bx(x0, fl, z1 - wt, x1, H - rf, z1, PAL.woodMain, { flat: true });
    bx(x0, fl, z0 + wt, x0 + wt, H - rf, z1 - wt, PAL.woodMain, { flat: true });

    // Faixa inferior azul-acinzentada desbotada e irregular (tinta descascada sobre madeira — 0fd6 #028, 1faf #027)
    {
      const blueA = '#747e82', blueB = '#7e8485', woodFade = '#8d775b';
      const nPlanks = 12, pw = (lenX - 0.24) / nPlanks;
      const heights = [1.38, 1.12, 1.54, 1.24, 1.46, 0.96, 1.58, 1.32, 1.18, 1.50, 1.26, 1.40];
      for (let i = 0; i < nPlanks; i++) {
        const pxa = x0 + 0.12 + i * pw, pxb = pxa + pw - 0.015;
        const h = heights[i % heights.length];
        const col = (i % 5 === 2) ? woodFade : (i % 2 === 0 ? blueA : blueB);
        bx(pxa, fl, z0 - 0.014, pxb, h, z0 + 0.004, col, { flat: true, noSolid: true, noShot: true });
      }
      // Face Oeste com o mesmo azul-acinzentado irregular
      const wPlanks = 5, wz = (z1 - z0 - 0.24) / wPlanks;
      const wH = [1.28, 1.48, 1.14, 1.42, 1.22];
      for (let i = 0; i < wPlanks; i++) {
        const pza = z0 + 0.12 + i * wz, pzb = pza + wz - 0.015;
        bx(x0 - 0.014, fl, pza, x0 + 0.004, wH[i], pzb, i % 2 === 0 ? blueA : blueB, { flat: true, noSolid: true, noShot: true });
      }
    }

    // Forro interno de madeira escura + barra horizontal a 50%
    bx(x0 + wt, fl, z0 + wt, x1 - 0.04, H - rf, z0 + wt + 0.025, woodIn, { flat: true, noSolid: true, noShot: true });
    bx(x0 + wt, fl, z1 - wt - 0.025, x1 - 0.04, H - rf, z1 - wt, woodIn, { flat: true, noSolid: true, noShot: true });
    bx(x0 + wt, fl, z0 + wt, x0 + wt + 0.025, H - rf, z1 - wt, woodIn, { flat: true, noSolid: true, noShot: true });
    const yMid = fl + (H - rf - fl) * 0.50;
    bx(x0 + wt, yMid - 0.055, z0 + wt, x1 - 0.08, yMid + 0.055, z0 + wt + 0.05, woodInDk, { flat: true, noSolid: true, noShot: true });
    bx(x0 + wt, yMid - 0.055, z1 - wt - 0.05, x1 - 0.08, yMid + 0.055, z1 - wt, woodInDk, { flat: true, noSolid: true, noShot: true });
    bx(x0 + wt, yMid - 0.055, z0 + wt, x0 + wt + 0.05, yMid + 0.055, z1 - wt, woodInDk, { flat: true, noSolid: true, noShot: true });

    // Montantes + travessas diagonais em X nas 3 seções (baixo contraste externo + interno escuro)
    const extTrim = '#745e46', mouthTrim = '#5f686e';
    const bay = (lenX - 0.28) / 3;
    for (let i = 0; i <= 3; i++) {
      const mx = x0 + 0.14 + i * bay;
      bx(mx - 0.038, fl, z0 - 0.024, mx + 0.038, H - rf, z0 + 0.008, extTrim, { flat: true, noSolid: true, noShot: true });
      bx(mx - 0.045, fl, z0 + wt, mx + 0.045, H - rf, z0 + wt + 0.05, woodInDk, { flat: true, noSolid: true, noShot: true });
      bx(mx - 0.045, fl, z1 - wt - 0.05, mx + 0.045, H - rf, z1 - wt, woodInDk, { flat: true, noSolid: true, noShot: true });
    }
    for (let i = 0; i < 3; i++) {
      const xa = x0 + 0.16 + i * bay, xb = xa + bay - 0.04;
      // X externo Norte (suave)
      cable(xa, fl + 0.10, z0 - 0.020, xb, H - rf - 0.10, z0 - 0.020, 0.028, extTrim);
      cable(xa, H - rf - 0.10, z0 - 0.020, xb, fl + 0.10, z0 - 0.020, 0.028, extTrim);
      // X interno Norte e Sul
      for (const lz of [z0 + wt + 0.045, z1 - wt - 0.045]) {
        cable(xa, fl + 0.08, lz, xb, H - rf - 0.08, lz, 0.042, woodInDk);
        cable(xa, H - rf - 0.08, lz, xb, fl + 0.08, lz, 0.042, woodInDk);
      }
    }
    // Moldura fina discreta na boca aberta Leste (+X)
    bx(x1 - 0.05, 0, z0 - 0.015, x1 + 0.025, H, z0 + wt + 0.01, mouthTrim, { flat: true, noSolid: true, noShot: true });
    bx(x1 - 0.05, 0, z1 - wt - 0.01, x1 + 0.025, H, z1 + 0.015, mouthTrim, { flat: true, noSolid: true, noShot: true });
    bx(x1 - 0.05, H - rf - 0.01, z0 - 0.015, x1 + 0.025, H + 0.015, z1 + 0.015, mouthTrim, { flat: true, noSolid: true, noShot: true });
    bx(x1 - 0.05, 0, z0 - 0.015, x1 + 0.025, fl + 0.008, z1 + 0.015, mouthTrim, { flat: true, noSolid: true, noShot: true });

    // 1 Tambor verde GASOLINE em pé no canto NE interno de S1 (0fd6 #028, 1faf #028)
    drumStand(x1 - 0.72, z0 + wt + 0.56, fl, 0.4, null, true, 1.06);
  }

  // --- S2: Anexo Fechado de Madeira colado ao Sul de S1 (px 214..291, 441..474) ---
  {
    const [x0, z0] = px2m(214, 441), [x1, z1] = px2m(291, 474);
    const H = 3.20;
    bx(x0, 0, z0, x1, H, z1, PAL.woodMain);
    bx(x0 - 0.03, 0, z0 - 0.03, x1 + 0.03, 0.15, z1 + 0.03, PAL.woodDark, { flat: true, noSolid: true, noShot: true });
    bx(x0 - 0.03, H - 0.15, z0 - 0.03, x1 + 0.03, H + 0.02, z1 + 0.03, PAL.woodDark, { flat: true, noSolid: true, noShot: true });
    bx(x0 - 0.03, H * 0.5 - 0.05, z0 - 0.03, x1 + 0.03, H * 0.5 + 0.05, z1 + 0.03, PAL.woodDark, { flat: true, noSolid: true, noShot: true });
    for (const fx of [x0, x1]) {
      bx(fx - 0.04, 0, z0 + 0.10, fx + 0.04, H, z0 + 0.24, PAL.woodBeam, { flat: true, noSolid: true, noShot: true });
      bx(fx - 0.04, 0, z1 - 0.24, fx + 0.04, H, z1 - 0.10, PAL.woodBeam, { flat: true, noSolid: true, noShot: true });
    }
  }

  // --- O2: 3 Tambores verdes cilíndricos em triângulo no Sul-Centro + 1 tambor isolado ao Sul (0fd6 #032, #033, 1faf #030) ---
  {
    const [ox, oz] = px2m(150.5, 422.5);
    drumStand(ox - 0.44, oz - 0.34, 0, 0.2, null, true, 1.12);
    drumStand(ox + 0.44, oz - 0.18, 0, 1.3, null, true, 1.12);
    drumStand(ox - 0.05, oz + 0.46, 0, 2.4, null, true, 1.12);
    // Tambor verde isolado próximo à borda Sul à esquerda de O2 (0fd6 #032)
    const [sx, sz] = px2m(182.0, 456.0);
    drumStand(sx, sz, 0, 0.9, null, true, 1.10);
  }

  // --- K1: Caixote Duplo Sudoeste (+54°) c/ 2 caixas de munição no topo, tampa inclinada e cintas (0fd6 #035, 1faf #033) ---
  {
    const [cx, cz] = px2m(100.8, 421.5);
    const ry = +54 * DEG;
    const start = boxes.length;
    const w = 22.0 * BASE_SC, d = 32.0 * BASE_SC; // ~2.31 x 3.36 m
    const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2;
    const bodyH = 1.42;

    // Corpo principal sólido (2 compartimentos verticais de madeira escura)
    bx(x0, 0, z0, x1, bodyH, z1, '#6f5133', { flat: true });
    // Moldura de base, topo e divisória central
    bx(x0 - 0.03, 0, z0 - 0.03, x1 + 0.03, 0.12, z1 + 0.03, '#4c351e', { flat: true, noSolid: true, noShot: true });
    bx(x0 - 0.03, bodyH - 0.10, z0 - 0.03, x1 + 0.03, bodyH + 0.02, z1 + 0.03, '#4c351e', { flat: true, noSolid: true, noShot: true });
    bx(x0 - 0.04, 0, cz - 0.06, x1 + 0.04, bodyH, cz + 0.06, '#4c351e', { flat: true, noSolid: true, noShot: true });
    for (const fz of [z0, z1]) {
      bx(x0 - 0.03, 0, fz - 0.05, x1 + 0.03, bodyH, fz + 0.05, '#4c351e', { flat: true, noSolid: true, noShot: true });
    }
    // 2 caixas de munição empilhadas sobre o corpo (0fd6 #035!)
    bx(x0 + 0.06, bodyH, z0 + 0.08, x1 - 0.06, bodyH + 0.34, cz - 0.08, '#8a6842', { flat: true });
    bx(x0 + 0.06, bodyH, cz + 0.08, x1 - 0.06, bodyH + 0.34, z1 - 0.08, '#8a6842', { flat: true });
    // Tampa de tábuas de madeira no topo
    bx(x0 - 0.04, bodyH + 0.34, z0 - 0.04, x1 + 0.04, bodyH + 0.48, z1 + 0.04, '#5e4328', { flat: true });
    // 2 cintas verde-oliva de içamento abraçando o caixote
    for (const sz of [cz - d * 0.24, cz + d * 0.24]) {
      bx(x0 - 0.06, 0.25, sz - 0.07, x1 + 0.06, bodyH + 0.50, sz + 0.07, '#585c43', { flat: true, noSolid: true, noShot: true });
    }
    rotGroup(start, boxes.length, cx, cz, ry);
  }

  // --- K1b: 2 Tambores verdes colados a NO de K1 (px 93.5, 397.5 — 0fd6 #034, #035, 1faf #032) ---
  {
    const [kx, kz] = px2m(93.5, 397.5);
    drumStand(kx - 0.14, kz - 0.42, 0, 0.5, null, true, 1.12);
    drumStand(kx + 0.14, kz + 0.42, 0, 1.8, null, true, 1.12);
  }

  // --- Limite Sul (incluindo recortes reais do OUTLINE) + Fundo Praia da Normandia (SW/Sul — 0fd6 #028–#035) ---
  // Mureta baixa de sacos de areia + estacas de madeira com corda ao longo da borda Sul (x = -21.5..+6.5, z ≈ 22.8..23.4)
  {
    // Sacos de areia baixos acompanhando a borda Sul (colisão só até ~1.05 m para tiros altos passarem livres!)
    const segs = [
      [-21.4, 22.45, -12.8, 23.15], // trecho SW rente à linha do minimapa
      [-11.8, 22.15,  -4.6, 22.85], // recorte central-oeste rente à linha do minimapa
      [ +4.0, 22.45,  +7.2, 23.15], // ligação a Leste de S2
    ];
    for (const [xa, za, xb, zb] of segs) sandbagBerm(xa, za, xb, zb, true);
    // Estacas grossas de madeira + cordas da trincheira da praia (0fd6 #032, #035)
    const southPosts = [
      [-21.2, 22.7], [-17.5, 23.0], [-13.8, 23.0], [-10.0, 22.9], [-6.2, 22.9], [-2.5, 22.8], [+5.2, 23.1],
    ];
    for (let i = 0; i < southPosts.length; i++) {
      const [px0, pz0] = southPosts[i];
      cable(px0, 0, pz0, px0 + 0.05, 1.78, pz0, 0.095, PAL.fencePost);
      if (i > 0 && !(southPosts[i - 1][0] < 0 && px0 > 0)) {
        const [ox0, oz0] = southPosts[i - 1];
        cable(ox0, 1.38, oz0, px0, 1.38, pz0, 0.025, '#8c7d62');
        cable(ox0, 0.85, oz0, px0, 0.85, pz0, 0.020, '#2e302f');
      }
    }
    // Estacas da borda SW (x = -21.5, z = +12..+23) + tenda camuflada fora da borda SW (0fd6 #035)
    for (const pz0 of [13.5, 17.0, 20.2, 22.8]) {
      cable(-21.6, 0, pz0, -21.55, 1.78, pz0, 0.09, PAL.fencePost);
    }
    cable(-21.58, 1.38, 13.5, -21.58, 1.38, 22.8, 0.025, '#8c7d62');
    bx(-25.8, 0, 18.0, -22.2, 1.95, 23.5, '#595d44', { noSolid: true, noShot: true }); // abrigo/tenda camuflada SW
  }

  // Guindaste Treliçado SW grande (alinhado a 0fd6 #028, #032, #035 e #044!)
  addLatticeCrane(-26.8, +9.8, -17.8, +3.8, 17.8, false);
  bx(-29.8, 0, +6.8, -23.8, 1.15, +12.8, '#343838', { noSolid: true, noShot: true });
  bx(-29.0, 1.15, +7.6, -24.6, 3.65, +12.0, PAL.craneCab, { noSolid: true, noShot: true });
  bx(-27.6, 2.25, +7.5, -26.0, 3.10, +7.7, '#a9b39a', { noSolid: true, noShot: true }); // estrela/janela da cabine

  // Caixote de madeira suspenso na ponta da lança do guindaste SW (visível em 0fd6 #035 e #044!)
  {
    const sx = -17.8, sy = 7.4, sz = +3.8, hs = 0.88;
    bx(sx - hs, sy, sz - hs, sx + hs, sy + 1.85, sz + hs, PAL.woodMain, { noSolid: true, noShot: true });
    bx(sx - hs - 0.04, sy + 0.05, sz - hs - 0.04, sx + hs + 0.04, sy + 0.22, sz + hs + 0.04, PAL.woodDark, { noSolid: true, noShot: true });
    bx(sx - hs - 0.04, sy + 1.65, sz - hs - 0.04, sx + hs + 0.04, sy + 1.85, sz + hs + 0.04, PAL.woodDark, { noSolid: true, noShot: true });
    for (const [dx, dz] of [[-hs, -hs], [hs, -hs], [-hs, hs], [hs, hs]]) {
      cable(sx + dx, sy + 1.85, sz + dz, sx, sy + 4.4, sz, 0.035, PAL.crane);
    }
    cable(sx, sy + 4.4, sz, sx, 17.8, sz, 0.045, PAL.crane);
  }

  // Tanque Sherman na praia atrás da borda SW (0fd6 #028, #032, #035 e #044!)
  {
    const tx = -27.5, tz = +15.8, ry = +14 * DEG;
    const st = boxes.length;
    bx(tx - 1.55, 0.0, tz - 2.95, tx - 1.00, 1.10, tz + 2.95, '#2b2d2a', { noSolid: true, noShot: true }); // esteira esq
    bx(tx + 1.00, 0.0, tz - 2.95, tx + 1.55, 1.10, tz + 2.95, '#2b2d2a', { noSolid: true, noShot: true }); // esteira dir
    bx(tx - 1.38, 0.55, tz - 2.75, tx + 1.38, 1.95, tz + 2.75, '#596046', { noSolid: true, noShot: true }); // casco
    bx(tx - 0.92, 1.95, tz - 1.05, tx + 0.92, 2.92, tz + 1.15, '#646b4e', { noSolid: true, noShot: true }); // torre
    bx(tx - 0.12, 2.38, tz - 3.60, tx + 0.12, 2.60, tz - 0.95, '#3b4032', { noSolid: true, noShot: true }); // canhão
    rotGroup(st, boxes.length, tx, tz, ry);
  }

  // Caminhão militar + pilha de caixotes atrás da borda Sul (0fd6 #032)
  {
    const cx0 = -7.2, cz0 = +29.5;
    bx(cx0 - 1.15, 0.45, cz0 - 2.6, cx0 + 1.15, 2.05, cz0 + 0.8, '#5a6147', { noSolid: true, noShot: true }); // carroceria
    bx(cx0 - 1.05, 0.45, cz0 + 0.8, cx0 + 1.05, 2.25, cz0 + 2.5, '#656d50', { noSolid: true, noShot: true }); // cabine
    bx(cx0 - 1.18, 0.0, cz0 - 2.1, cx0 + 1.18, 0.85, cz0 - 1.3, '#222422', { noSolid: true, noShot: true });
    bx(cx0 - 1.18, 0.0, cz0 + 1.2, cx0 + 1.18, 0.85, cz0 + 2.0, '#222422', { noSolid: true, noShot: true });
    // Pilha de caixotes ao lado
    bx(cx0 + 2.4, 0, cz0 - 1.4, cx0 + 6.2, 3.6, cz0 + 1.8, PAL.woodMain, { noSolid: true, noShot: true });
  }

  // Praia baixa + Mar + 3 Navios de Desembarque LST no horizonte Sul/Sudoeste (0fd6 #032–#035, 1faf #029!)
  bx(-90.0, -0.40, +23.5, +40.0, -0.05, +44.0, '#bfa984', { flat: true, noSolid: true, noShot: true }); // faixa de praia Sul
  bx(-115.0, -0.60, +44.0, +65.0, -0.15, +125.0, '#6e8291', { flat: true, noSolid: true, noShot: true }); // mar Normandia
  for (const [nx, nz, nw, nh, nd] of [
    [-38.0, 56.0, 14.0, 10.5, 24.0],
    [-20.0, 62.0, 12.5,  9.8, 22.0],
    [ -2.0, 66.0, 11.5,  8.8, 20.0],
  ]) {
    bx(nx - nw/2, -0.2, nz - nd/2, nx + nw/2, nh * 0.58, nz + nd/2, '#69737b', { noSolid: true, noShot: true });
    bx(nx - nw*0.36, nh*0.58, nz - nd*0.26, nx + nw*0.36, nh, nz + nd*0.34, '#7d8790', { noSolid: true, noShot: true });
    cable(nx, nh, nz, nx, nh + 5.5, nz, 0.14, '#565f66');
  }

  // ============================================================
  //  5D) ÁREA 4 DETALHADA — OESTE E NOROESTE (WEST TRAVERSE + BEACH CRATES: W1, W2, K2, K3, P2)
  // ============================================================

  // Chão texturizado da Área 4 (areia molhada da praia, poças/lama NW, cascalho e grama perto de N2 — 0fd6 #040–#046)
  decal(-21.8, -19.2,  -7.5, +12.0, PAL.sand,     0.009, 'dirt',  1);
  decal(-21.5, -18.5,  -9.5,  +5.0, PAL.sandWarm, 0.012, 'dirt',  2,  0.08);
  decal(-18.5, -14.5, -10.5,  -4.5, PAL.mud,      0.014, 'dirt',  3, -0.18); // poça/lama no corredor NW (0fd6 #042, #045)
  decal(-21.2,  -7.0, -16.8,  +2.5, PAL.mud,      0.014, 'dirt',  3,  0.22); // poça ao lado de W1 (0fd6 #044)
  decal(-14.5,  -7.5,  -8.5,  +9.5, PAL.gravelLt, 0.012, 'stone', 2, -0.06);
  decal(-14.5, -16.5,  -7.5, -10.5, PAL.grassDry, 0.014, 'dirt',  3,  0.14); // grama rala perto de N1/N2 (0fd6 #046)

  // --- W1: Contêiner Oeste Diagonal Atravessável N-S (-25°, exterior vinho-ferrugem desbotado + X + cintas, interior madeira escura c/ X — 0fd6 #040, #041, #044, 1faf #035) ---
  {
    const [cx, cz] = px2m(82.0, 246.5);
    const w = 30.5 * BASE_SC, d = 77.5 * BASE_SC, H = 3.20;
    const wt = 0.15, fl = 0.12, rf = 0.15, ry = -23 * DEG;
    const x0 = cx - w * 0.5, x1 = cx + w * 0.5, z0 = cz - d * 0.5, z1 = cz + d * 0.5;
    const woodIn = '#6e5134', woodInDk = '#5a4129', woodInFl = '#765b3e';
    const extRed = '#7b4944', extRedDk = '#683c38', extTrim = '#5c3531', mouthCol = '#664a46';
    const start = boxes.length;

    // Piso sólido atravessável + tábuas transversais
    bx(x0, 0, z0, x1, fl, z1, woodInFl, { flat: true });
    for (let z = z0 + 0.30; z < z1 - 0.22; z += 0.62) {
      bx(x0 + wt, fl, z, x1 - wt, fl + 0.012, z + 0.28, '#6a5136', { flat: true, noSolid: true, noShot: true });
    }
    // Teto + vigas transversais internas
    bx(x0, H - rf, z0, x1, H, z1, woodInDk, { flat: true });
    for (let z = z0 + 0.55; z < z1 - 0.35; z += 1.40) {
      bx(x0 + wt, H - rf - 0.08, z - 0.05, x1 - wt, H - rf, z + 0.05, '#3d2815', { flat: true, noSolid: true, noShot: true });
    }
    // Paredes estruturais Oeste (-X) e Leste (+X) com acabamento vinho-ferrugem externo
    bx(x0, fl, z0, x0 + wt, H - rf, z1, extRed, { flat: true });
    bx(x1 - wt, fl, z0, x1, H - rf, z1, extRed, { flat: true });
    // Faixas verticais desgastadas (tábuas) na face Oeste e Leste externa (0fd6 #044)
    for (let i = 0; i < 10; i++) {
      const za = z0 + 0.14 + i * ((d - 0.28) / 10), zb = za + (d - 0.28) / 10 - 0.03;
      const col = (i % 3 === 1) ? '#774c47' : (i % 2 === 0 ? '#714440' : extRedDk);
      bx(x0 - 0.012, fl + 0.10, za, x0 + 0.004, H - rf - 0.10, zb, col, { flat: true, noSolid: true, noShot: true });
      bx(x1 - 0.004, fl + 0.10, za, x1 + 0.012, H - rf - 0.10, zb, col, { flat: true, noSolid: true, noShot: true });
    }
    // 2 cintas verde-oliva penduradas na face Oeste externa (0fd6 #044)
    for (const sz of [cz - d * 0.24, cz + d * 0.10]) {
      bx(x0 - 0.032, 0.35, sz - 0.06, x0 + 0.005, H - 0.04, sz + 0.06, '#5e6246', { flat: true, noSolid: true, noShot: true });
    }

    // Forro interno de madeira escura + barra horizontal a 50%
    bx(x0 + wt, fl, z0 + 0.04, x0 + wt + 0.025, H - rf, z1 - 0.04, woodIn, { flat: true, noSolid: true, noShot: true });
    bx(x1 - wt - 0.025, fl, z0 + 0.04, x1 - wt, H - rf, z1 - 0.04, woodIn, { flat: true, noSolid: true, noShot: true });
    const yMid = fl + (H - rf - fl) * 0.50;
    bx(x0 + wt, yMid - 0.055, z0 + 0.08, x0 + wt + 0.05, yMid + 0.055, z1 - 0.08, woodInDk, { flat: true, noSolid: true, noShot: true });
    bx(x1 - wt - 0.05, yMid - 0.055, z0 + 0.08, x1 - wt, yMid + 0.055, z1 - 0.08, woodInDk, { flat: true, noSolid: true, noShot: true });
    // Barra horizontal externa a 50% (0fd6 #044)
    bx(x0 - 0.028, yMid - 0.045, z0 + 0.08, x0 + 0.008, yMid + 0.045, z1 - 0.08, extTrim, { flat: true, noSolid: true, noShot: true });
    bx(x1 - 0.008, yMid - 0.045, z0 + 0.08, x1 + 0.028, yMid + 0.045, z1 - 0.08, extTrim, { flat: true, noSolid: true, noShot: true });

    // Montantes verticais (3 vãos)
    const bay = (d - 0.28) / 3;
    for (let i = 0; i <= 3; i++) {
      const mz = z0 + 0.14 + i * bay;
      bx(x0 - 0.028, fl, mz - 0.04, x0 + 0.008, H - rf, mz + 0.04, extTrim, { flat: true, noSolid: true, noShot: true });
      bx(x1 - 0.008, fl, mz - 0.04, x1 + 0.028, H - rf, mz + 0.04, extTrim, { flat: true, noSolid: true, noShot: true });
      bx(x0 + wt, fl, mz - 0.045, x0 + wt + 0.05, H - rf, mz + 0.045, woodInDk, { flat: true, noSolid: true, noShot: true });
      bx(x1 - wt - 0.05, fl, mz - 0.045, x1 - wt, H - rf, mz + 0.045, woodInDk, { flat: true, noSolid: true, noShot: true });
    }
    // Moldura fina nas bocas abertas Norte (-Z) e Sul (+Z)
    for (const fz of [z0, z1]) {
      const za = fz === z0 ? z0 - 0.02 : z1 - 0.06, zb = fz === z0 ? z0 + 0.06 : z1 + 0.02;
      bx(x0 - 0.02, 0, za, x0 + wt + 0.01, H, zb, mouthCol, { flat: true, noSolid: true, noShot: true });
      bx(x1 - wt - 0.01, 0, za, x1 + 0.02, H, zb, mouthCol, { flat: true, noSolid: true, noShot: true });
      bx(x0 - 0.02, H - rf - 0.01, za, x1 + 0.02, H + 0.015, zb, mouthCol, { flat: true, noSolid: true, noShot: true });
      bx(x0 - 0.02, 0, za, x1 + 0.02, fl + 0.008, zb, mouthCol, { flat: true, noSolid: true, noShot: true });
    }
    rotGroup(start, boxes.length, cx, cz, ry);

    // Travessas diagonais em X rotacionadas pelo mesmo ângulo ry (externas + internas!)
    const cR = Math.cos(ry), sR = Math.sin(ry);
    const rotPt = (lx, lz) => [cx + lx * cR + lz * sR, cz - lx * sR + lz * cR];
    for (let i = 0; i < 3; i++) {
      const za = -d * 0.5 + 0.16 + i * bay, zb = za + bay - 0.04;
      for (const [lx, rad, col] of [
        [-w * 0.5 - 0.022, 0.028, extTrim],
        [+w * 0.5 + 0.022, 0.028, extTrim],
        [-w * 0.5 + wt + 0.045, 0.042, woodInDk],
        [+w * 0.5 - wt - 0.045, 0.042, woodInDk],
      ]) {
        const [ax, az] = rotPt(lx, za), [bx0, bz0] = rotPt(lx, zb);
        cable(ax, fl + 0.08, az, bx0, H - rf - 0.08, bz0, rad, col);
        cable(ax, H - rf - 0.08, az, bx0, fl + 0.08, bz0, rad, col);
      }
    }
  }

  // --- W2: Composição em 2 trechos (px 108..139, 217..294 — Metade N madeira clara c/ lona [0fd6 #048]; Metade S pilha de caixotes menores em 2 níveis + topo [1faf #058]!) ---
  {
    const [x0, z0] = px2m(108, 217), [x1, z1] = px2m(139, 294);
    const zm = z0 + (z1 - z0) * 0.52, xm = (x0 + x1) * 0.5;
    // Trecho Norte: caixote madeira clara (3.20 m) com moldura super discreta + lona bege clara no topo (0fd6 #048)
    bx(x0, 0, z0, x1, 3.20, zm, PAL.woodMain);
    bx(x0 - 0.02, 1.56, z0 - 0.02, x1 + 0.02, 1.64, zm + 0.02, PAL.woodDark, { flat: true, noSolid: true, noShot: true });
    bx(x0 - 0.04, 3.18, z0 - 0.04, x1 + 0.04, 3.29, zm + 0.04, PAL.tarp, { flat: true, noSolid: true, noShot: true });
    bx(x0 - 0.05, 2.35, z0 - 0.05, x1 + 0.05, 3.25, z0 + 0.02, PAL.tarp, { flat: true, noSolid: true, noShot: true });
    bx(x0 - 0.05, 2.55, z0 - 0.04, x0 + 0.02, 3.25, zm, PAL.tarp, { flat: true, noSolid: true, noShot: true });
    bx(x1 - 0.02, 2.55, z0 - 0.04, x1 + 0.05, 3.25, zm, PAL.tarp, { flat: true, noSolid: true, noShot: true });

    // Trecho Sul (face Sul vista de frente na Cam 8: 1faf #058!): pilha de caixotes menores em 2 níveis + caixotes pequenos no topo!
    // Coluna Oeste (esquerda na Cam 8): 3 caixotes empilhados com X (0..3.15 m)
    for (let i = 0; i < 3; i++) {
      const ya = i * 1.05, yb = ya + 1.03;
      bx(x0, ya, zm, xm - 0.03, yb, z1, '#a58a66');
      bx(x0 - 0.02, yb - 0.07, zm - 0.02, xm - 0.01, yb + 0.01, z1 + 0.02, PAL.woodBeam, { flat: true, noSolid: true, noShot: true });
      cable(x0 + 0.08, ya + 0.08, z1 + 0.02, xm - 0.10, yb - 0.08, z1 + 0.02, 0.026, PAL.woodBeam);
      cable(x0 + 0.08, yb - 0.08, z1 + 0.02, xm - 0.10, ya + 0.08, z1 + 0.02, 0.026, PAL.woodBeam);
    }
    // Coluna Leste (direita na Cam 8): 2 caixotes altos empilhados (0..3.40 m)
    bx(xm + 0.02, 0, zm, x1, 1.70, z1, '#aa906c');
    bx(xm + 0.02, 1.70, zm, x1, 3.40, z1, '#b09672');
    bx(xm, 1.66, zm - 0.02, x1 + 0.02, 1.74, z1 + 0.02, PAL.woodBeam, { flat: true, noSolid: true, noShot: true });
    // Topo do trecho Sul: 3 caixotes pequenos empilhados (3.15..4.15 m — silhueta exata da Cam 8!)
    bx(x0 + 0.05, 3.15, zm + 0.25, x0 + 0.85, 4.12, z1 - 0.15, '#9d825f');
    bx(x0 + 0.90, 3.15, zm + 0.25, xm - 0.04, 4.02, z1 - 0.15, '#a88d69');
    bx(xm + 0.06, 3.40, zm + 0.20, x1 - 0.08, 4.08, z1 - 0.15, '#a28763');
  }

  // --- K2: Caixote de Madeira Médio ao Norte de W1 (px 77.6, 133.7, +13°, tampa inclinada + cintas — 0fd6 #042, #043) ---
  {
    const [cx, cz] = px2m(77.6, 133.7);
    const w = 21.0 * BASE_SC, d = 30.0 * BASE_SC, bodyH = 1.32, ry = +13 * DEG;
    const x0 = cx - w * 0.5, x1 = cx + w * 0.5, z0 = cz - d * 0.5, z1 = cz + d * 0.5;
    const start = boxes.length;
    bx(x0, 0, z0, x1, bodyH, z1, PAL.woodMain, { flat: true });
    // Molduras externas discretas
    bx(x0 - 0.03, 0, z0 - 0.03, x1 + 0.03, 0.12, z1 + 0.03, PAL.woodDark, { flat: true, noSolid: true, noShot: true });
    bx(x0 - 0.03, bodyH - 0.11, z0 - 0.03, x1 + 0.03, bodyH + 0.01, z1 + 0.03, PAL.woodDark, { flat: true, noSolid: true, noShot: true });
    for (const mx of [x0, cx, x1]) {
      bx(mx - 0.045, 0, z0 - 0.035, mx + 0.045, bodyH, z1 + 0.035, PAL.woodBeam, { flat: true, noSolid: true, noShot: true });
    }
    // Tampa de palete de madeira no topo (mais alta atrás, efeito inclinado de 0fd6 #043)
    bx(x0 - 0.05, bodyH, z0 - 0.05, x1 + 0.05, bodyH + 0.16, z1 + 0.05, '#6d5133', { flat: true });
    bx(x0 - 0.04, bodyH + 0.16, z0 - 0.04, cx + 0.15, bodyH + 0.30, z1 + 0.04, '#5e4429', { flat: true });
    // 2 cintas verde-oliva abraçando K2 (0fd6 #043)
    for (const sz of [cz - d * 0.24, cz + d * 0.24]) {
      bx(x0 - 0.05, 0.15, sz - 0.06, x1 + 0.05, bodyH + 0.32, sz + 0.06, '#585c43', { flat: true, noSolid: true, noShot: true });
    }
    rotGroup(start, boxes.length, cx, cz, ry);
  }

  // --- K3: Engradado/Caixote de Ripas de Madeira no canto NW (px 95.0, 79.5, +82° — 0fd6 #042, #043) ---
  {
    const [cx, cz] = px2m(95.0, 79.5);
    const w = 19.5 * BASE_SC, d = 28.5 * BASE_SC, H = 1.72, ry = +82 * DEG;
    const x0 = cx - w * 0.5, x1 = cx + w * 0.5, z0 = cz - d * 0.5, z1 = cz + d * 0.5;
    const start = boxes.length;
    // Miolo escuro de madeira (colisão sólida e bloqueio de tiro)
    bx(x0 + 0.06, 0, z0 + 0.06, x1 - 0.06, H, z1 - 0.06, '#5b432a', { flat: true });
    // Moldura + ripas verticais tipo engradado (0fd6 #042, #043 direita)
    bx(x0 - 0.02, 0, z0 - 0.02, x1 + 0.02, 0.12, z1 + 0.02, PAL.woodDark, { flat: true, noSolid: true, noShot: true });
    bx(x0 - 0.02, H - 0.12, z0 - 0.02, x1 + 0.02, H + 0.01, z1 + 0.02, PAL.woodDark, { flat: true, noSolid: true, noShot: true });
    bx(x0 - 0.02, H * 0.5 - 0.05, z0 - 0.02, x1 + 0.02, H * 0.5 + 0.05, z1 + 0.02, PAL.woodDark, { flat: true, noSolid: true, noShot: true });
    for (let i = 0; i <= 5; i++) {
      const rz = z0 + i * (d / 5);
      bx(x0 - 0.03, 0, rz - 0.06, x1 + 0.03, H, rz + 0.06, '#876846', { flat: true, noSolid: true, noShot: true });
    }
    for (let i = 0; i <= 3; i++) {
      const rx = x0 + i * (w / 3);
      bx(rx - 0.06, 0, z0 - 0.03, rx + 0.06, H, z1 + 0.03, '#876846', { flat: true, noSolid: true, noShot: true });
    }
    rotGroup(start, boxes.length, cx, cz, ry);
    // Tambor verde colado a Oeste de K3 (0fd6 #043 direita)
    drumStand(cx - 1.65, cz + 0.20, 0, 0.7, null, true, 1.08);
  }

  // --- P2: Pilha Baixa de Paletes de Madeira no canto NW (px 132..156, 72..94 — 0fd6 #042 centro) ---
  {
    const [x0, z0] = px2m(132, 72), [x1, z1] = px2m(156, 94);
    const H = 0.68;
    // Corpo sólido baixo (barra tiros rasteiros, permite tiros altos)
    bx(x0, 0, z0, x1, H, z1, '#584129', { flat: true });
    // 3 camadas visuais de paletes empilhados
    for (let layer = 0; layer < 3; layer++) {
      const ly = layer * 0.22;
      bx(x0 - 0.03, ly + 0.14, z0 - 0.03, x1 + 0.03, ly + 0.21, z1 + 0.03, '#8c6d48', { flat: true, noSolid: true, noShot: true });
      for (const sx of [x0 + 0.04, (x0 + x1) * 0.5 - 0.07, x1 - 0.18]) {
        bx(sx, ly, z0 - 0.02, sx + 0.14, ly + 0.14, z1 + 0.02, '#47331e', { flat: true, noSolid: true, noShot: true });
      }
    }
  }

  // --- Limite Oeste & Canto NW + Fundo da Praia da Normandia (0fd6 #040–#046, 1faf #035) ---
  {
    // Barranco de areia + sacos de areia empilhados ao longo do limite Oeste (x = -21.95..-21.15, z = -18.5..+13.5)
    sandbagBerm(-21.95, -18.5, -21.25, +13.5, false);
    // Estacas grossas de madeira + cordas ao longo da borda Oeste (0fd6 #042, #043, #044)
    const westPosts = [-18.2, -14.8, -11.4, -8.0, -4.6, -1.2, +2.4, +6.2, +10.0, +13.5];
    for (let i = 0; i < westPosts.length; i++) {
      const pz0 = westPosts[i];
      cable(-21.55, 0, pz0, -21.50, 1.82, pz0, 0.095, PAL.fencePost);
      if (i > 0) {
        cable(-21.52, 1.38, westPosts[i - 1], -21.52, 1.38, pz0, 0.026, '#8c7d62');
        cable(-21.52, 0.85, westPosts[i - 1], -21.52, 0.85, pz0, 0.020, '#2e302f');
      }
    }

    // Continuação dos sacos de areia Oeste até o início do chanfro NW (0fd6 #042, #043)
    {
      const start = boxes.length;
      sandbagBerm(-21.95, OUTLINE[0][1], -21.32, -18.5, false);
      // A base decorativa não deve avançar para dentro do limite nem sobrepor o trecho existente.
      for (let i = start + 1; i < boxes.length; i++) {
        const o = boxes[i];
        if (o.b[3] > -21.32) o.b[3] = -21.32;
        if (o.b[5] > -18.5) o.b[5] = -18.5;
        if (o.b[2] < OUTLINE[0][1]) o.b[2] = OUTLINE[0][1];
      }
      cable(-21.62, 0, -20.15, -21.62, 1.82, -20.15, 0.095, PAL.fencePost);
      cable(OUTLINE[0][0] - 0.22, 0, OUTLINE[0][1], OUTLINE[0][0] - 0.22, 2.08, OUTLINE[0][1], 0.10, PAL.fencePost);
    }

    // Paliçada horizontal no limite Norte real, seguindo o chanfro NW (0fd6 #042–#046)
    {
      const corner = OUTLINE[0], north = OUTLINE[1];
      const end = [-8.2, north[1]];
      const thickness = 0.24, h = 1.88;
      const segments = [[corner, north], [north, end]];
      segments.forEach(([a, b], si) => {
        const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
        const ux = dx / len, uz = dz / len, rot = Math.atan2(-dz, dx);
        // Normal para fora da área jogável: o colisor inteiro fica atrás da linha do minimapa.
        const nx = uz, nz = -ux;
        const at = (t, off) => [a[0] + ux * t + nx * off, a[1] + uz * t + nz * off];
        const [cx, cz] = at(len / 2, thickness / 2);
        rbx(cx, cz, len, thickness, 0, h, '#6a543b', rot, { flat: true });
        for (let y = 0.22; y < 1.85; y += 0.30) {
          const [tx, tz] = at(len / 2, 0.005);
          rbx(tx, tz, len, 0.015, y, 0.04, '#5d4933', rot, { flat: true, noSolid: true, noShot: true });
        }
        const n = Math.max(2, Math.round(len / 2.1));
        for (let i = 1; i <= n; i++) {
          if (si === 1 && i === n) break; // encontro usa o poste da cerca ao lado de N1
          const [px, pz] = at(len * i / n, 0.04);
          cable(px, 0, pz, px, 2.08, pz, 0.09, PAL.fencePost);
        }
      });
    }

    // Pilha de grandes contêineres de madeira (2 níveis) atrás da paliçada NW (0fd6 #042 centro-direita)
    bx(-16.2, 0, -27.00, -10.5, 5.2, -23.06, PAL.woodMain, { noSolid: true, noShot: true });
    bx(-16.25, 2.55, -27.05, -10.45, 2.70, -23.01, PAL.woodDark, { flat: true, noSolid: true, noShot: true });
    bx(-21.5, 0, -26.75, -17.0, 3.2, -23.05, '#7a6246', { noSolid: true, noShot: true });

    // Tanque Sherman Bulldozer logo atrás da mureta Oeste perto de K2 (0fd6 #043 esquerda!)
    {
      const tx = -25.8, tz = -6.8, ry = -8 * DEG;
      const st = boxes.length;
      bx(tx - 1.60, 0.0, tz - 2.95, tx - 1.02, 1.12, tz + 2.95, '#2b2d2a', { noSolid: true, noShot: true });
      bx(tx + 1.02, 0.0, tz - 2.95, tx + 1.60, 1.12, tz + 2.95, '#2b2d2a', { noSolid: true, noShot: true });
      bx(tx - 1.42, 0.55, tz - 2.75, tx + 1.42, 1.98, tz + 2.75, '#535a43', { noSolid: true, noShot: true });
      bx(tx - 0.92, 1.98, tz - 1.05, tx + 0.92, 2.95, tz + 1.15, '#5e654b', { noSolid: true, noShot: true });
      bx(tx + 0.10, 2.40, tz - 0.95, tx + 0.34, 2.62, tz + 3.60, '#383d30', { noSolid: true, noShot: true }); // canhão
      // Lâmina bulldozer preta na frente (voltada para Leste — 0fd6 #043 esquerda!)
      bx(tx + 1.55, 0.0, tz - 1.95, tx + 2.05, 1.38, tz + 1.95, '#262928', { noSolid: true, noShot: true });
      rotGroup(st, boxes.length, tx, tz, ry);
    }

    // Caminhão militar na praia atrás de K2 (0fd6 #043 centro-esquerda)
    bx(-31.5, 0.45, -15.8, -28.2, 2.15, -11.8, '#5a6048', { noSolid: true, noShot: true });
    bx(-31.4, 0.0, -15.2, -28.3, 0.85, -12.4, '#242624', { noSolid: true, noShot: true });

    // Faixa de Praia Oeste + Mar da Normandia + 3 Navios LST cinzas gigantes no horizonte Oeste/NW (0fd6 #042, #043!)
    bx(-46.0, -0.40, -68.0, -21.8, -0.05, +24.0, '#bfa984', { flat: true, noSolid: true, noShot: true }); // praia Oeste
    bx(-130.0, -0.60, -95.0, -46.0, -0.15, +46.0, '#6e8291', { flat: true, noSolid: true, noShot: true }); // mar Oeste
    for (const [nx, nz, nw, nh, nd] of [
      [-74.0, -38.0, 22.0,  9.6, 15.0], // LST NW ("US 214")
      [-70.0, -15.0, 24.0, 10.4, 16.0], // LST centro ("US 33")
      [-76.0,  +9.0, 22.0,  9.4, 14.5], // LST SW
    ]) {
      bx(nx - nw * 0.5, -0.2, nz - nd * 0.5, nx + nw * 0.5, nh * 0.64, nz + nd * 0.5, '#7c858b', { noSolid: true, noShot: true }); // casco cinza
      bx(nx + nw * 0.25, nh * 0.64, nz - nd * 0.42, nx + nw * 0.50, nh * 0.96, nz + nd * 0.42, '#8b9499', { noSolid: true, noShot: true }); // proa alta
      bx(nx - nw * 0.45, nh * 0.64, nz - nd * 0.34, nx - nw * 0.05, nh * 1.08, nz + nd * 0.34, '#6d777e', { noSolid: true, noShot: true }); // superestrutura
      cable(nx - nw * 0.22, nh * 1.08, nz, nx - nw * 0.22, nh * 1.48, nz, 0.16, '#586168'); // mastro
      cable(nx + nw * 0.36, nh * 0.96, nz, nx + nw * 0.55, nh * 1.15, nz, 0.12, '#4d555c'); // canhão antiaéreo
    }
  }

  // ============================================================
  //  6) APLICAÇÃO DO FATOR GLOBAL SCALE = 1.10 (UNIFORME X, Y, Z)
  // ============================================================
  const scaledOutline = OUTLINE.map(([x, z]) => [+(x * SCALE).toFixed(3), +(z * SCALE).toFixed(3)]);
  for (const o of boxes) {
    if (!o) continue;
    if (o.b) o.b = o.b.map((v) => +(v * SCALE).toFixed(3));
    if (o.ramp && o.ramp.hf) o.ramp.hf = o.ramp.hf.map((v) => +(v * SCALE).toFixed(3));
  }
  for (const p of props) {
    if (p.t === 'decal') {
      p.x0 = +(p.x0 * SCALE).toFixed(3); p.x1 = +(p.x1 * SCALE).toFixed(3);
      p.z0 = +(p.z0 * SCALE).toFixed(3); p.z1 = +(p.z1 * SCALE).toFixed(3);
      if (p.y != null) p.y = +(p.y * SCALE).toFixed(3);
    } else if (p.t === 'cable') {
      p.x0 = +(p.x0 * SCALE).toFixed(3); p.y0 = +(p.y0 * SCALE).toFixed(3); p.z0 = +(p.z0 * SCALE).toFixed(3);
      p.x1 = +(p.x1 * SCALE).toFixed(3); p.y1 = +(p.y1 * SCALE).toFixed(3); p.z1 = +(p.z1 * SCALE).toFixed(3);
      if (p.r != null) p.r = +(p.r * SCALE).toFixed(3);
    }
  }
  for (const m of models) {
    m.x = +(m.x * SCALE).toFixed(3);
    m.y = +((m.y || 0) * SCALE).toFixed(3);
    m.z = +(m.z * SCALE).toFixed(3);
    if (Array.isArray(m.scale)) m.scale = m.scale.map((s) => +(s * SCALE).toFixed(3));
    else m.scale = +((m.scale ?? 1) * SCALE).toFixed(3);
  }

  const spawns = [
    [-10.2, -14.2], [ +7.2, -21.0], [+15.5, -15.5], [-16.2, -14.2],
    [ +0.0, -15.2], [ +0.0, +15.2], [-12.5, +14.8], [+14.8, +12.8],
    [-10.2,  +0.0], [+10.2,  +0.0], [ +0.0,  +0.0], [-10.5, +16.2],
  ].map(([x, z]) => [+(x * SCALE).toFixed(2), +(z * SCALE).toFixed(2)]);

  // Waypoints extras para navegação fluida dos bots (cruz central, corredores e contêineres abertos)
  const botWaypoints = [
    [  0.0, 0.1,   0.0], [  0.0, 0.1, -13.5], [  0.0, 0.1, +13.5],
    [-10.2, 0.1,   0.0], [+10.2, 0.1,   0.0],
    [-13.5, 0.1, -14.5], [+13.5, 0.1, -14.5], [-13.5, 0.1, +14.5], [+11.5, 0.1, +12.5],
    [ -3.2, 0.2,  -1.8], [ -3.2, 0.2,  -6.0], // boca e interior de C2
    [-18.32, 0.2, -1.00], [+18.85, 0.2, +0.25], // W1 e E2
    [ -5.8, 0.1, -19.0], [ +0.5, 0.2, +18.5], // N1 e S1
  ];
  for (const [wx, wy, wz] of botWaypoints) {
    boxes.push({ wp: [+(wx * SCALE).toFixed(2), +(wy * SCALE).toFixed(2), +(wz * SCALE).toFixed(2)] });
  }

  const pickups = [
    ['health',  0.0, -14.0],
    ['ammo',   14.2, -14.5],
    ['ammo',  -12.0, -14.0],
    ['health',  0.0, +14.0],
  ].map(([k, x, z]) => [k, +(x * SCALE).toFixed(2), +(z * SCALE).toFixed(2)]);

  const halfX = +(21.45 * SCALE).toFixed(2);
  const halfZ = +(22.90 * SCALE).toFixed(2);
  const hx = (c) => c.replace('#', '').toLowerCase();

  // Dominação (dom3): posições lidas no minimapa de uma partida de Dominação do Shipment 1944 (WWII).
  // A: nordeste, junto da borda norte, a leste do caixote norte.
  // B: cruzamento central do mapa, no centro dos limites reais.
  // C: sudoeste, junto da borda oeste.
  // Coordenadas já em metros finais (SCALE 1.10 aplicado).
  const dom3Flags = [
    { id: 'A', x: 14.03, y: 0, z: -19.52 },
    { id: 'B', x: 0.06, y: 0, z: 0.06 },
    { id: 'C', x: -21.94, y: 0, z: 12.14 },
  ];
  globalThis.__docaoDom3Flags = globalThis.__docaoDom3Flags || {};
  globalThis.__docaoDom3Flags.shipment = dom3Flags;

  MAPS.push({
    id: 'shipment',
    dom3Flags,
    name: 'Desembarque do Toucinho',
    thumbUrl: 'assets/maps/shipment/shipment-capa.jpg',
    desc: 'Pátio apertado de caixotes e tambores na praia de desembarque',
    heavy: true,
    noShotBounds: true,
    cheapBevel: true,
    flatSteps: true,
    flatThin: +(0.25 * SCALE).toFixed(3),
    mergeProps: true,
    mergeModelParts: true,
    size: [halfX, halfZ],
    wallH: +(0.12 * SCALE).toFixed(3),
    wallColor: ['#7a6850', '#63533e'],
    bounds: {
      minX: -halfX, maxX: halfX,
      minZ: -halfZ, maxZ: halfZ,
      outline: scaledOutline,
    },
    palette: DAY({
      sky: '#a6b5c0',
      fog: ['#c2c7c9', 46, 185],
      ground: PAL.sand,
      hemi: ['#e6eaec', '#867860', 1.35],
      sun: ['#ffeed0', 1.28],
      lights: [],
    }),
    style: {
      ground: 'dirt',
      groundColor: PAL.sand,
      outside: '#78735b',
      outsideLook: 'dirt',
      tiles: false,
      wall: 'fence',
      wood: 'fence',
      gray: 'concrete',
      boxes: {
        [hx(PAL.woodMain)]:    'fence',
        [hx(PAL.woodLight)]:   'fence',
        [hx(PAL.woodDark)]:    'wood',
        [hx(PAL.woodBeam)]:    'wood',
        [hx(PAL.woodInside)]:  'fence',
        [hx(PAL.woodFloor)]:   'wood',
        [hx(PAL.doorRed)]:     'fence',
        [hx(PAL.doorRedDk)]:   'wood',
        [hx(PAL.palletWood)]:  'wood',
        [hx(PAL.palletDark)]:  'wood',
        [hx(PAL.crateBlue)]:   'metal',
        [hx(PAL.crateBlueDk)]: 'metal',
        [hx(PAL.crateFrame)]:  'metal',
        [hx(PAL.metalStrap)]:  'metal',
        [hx(PAL.bunker)]:      'concrete',
        [hx(PAL.bunkerDk)]:    'concrete',
        [hx(PAL.cliffRock)]:   'stone',
        [hx(PAL.cliffDark)]:   'stone',
        [hx(PAL.cliffDirt)]:   'dirt',
        [hx(PAL.cliffGrass)]:  'dirt',
        [hx(PAL.fenceWood)]:   'fence',
        [hx(PAL.fencePost)]:   'wood',
        [hx(PAL.crane)]:       'metal',
        [hx(PAL.shipHull)]:    'metal',
        [hx(PAL.shipDk)]:      'metal',
      },
    },
    ...fin(boxes),
    props,
    models,
    spawns,
    pickups,
    showcase: [0, 0, +(-13.0 * SCALE).toFixed(2)],
    view: [0, +(66 * SCALE).toFixed(1), 0.1, 0, -1.56],
  });
}
