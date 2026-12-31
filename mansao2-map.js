// ============================================================
//  Mansão do Bacon 2 (id interno: mansao2 · Áreas 1 e 2 + base original)
//  Escala em metros; áreas oeste e central serão construídas com design original.
//  Eixos: +X Leste, -X Oeste, -Z Norte, +Z Sul, +Y Cima
// ============================================================

const OUTLINE = [[-65.48,-11.76],[-65.4,-2.48],[-53.32,-2.24],[-53,-1.68],[-53.08,7.12],[-36.44,23.84],[-36.2,35.12],[-30.44,35.36],[-29.4,37.44],[-13.64,37.36],[-11.56,40.48],[-9.56,42.48],[-6.52,44.56],[-2.6,46.4],[-1.64,47.44],[-1,50],[-0.6,50.24],[7.16,49.76],[7.56,49.52],[8.04,47.28],[8.84,46.4],[12.52,44.88],[16.04,42.4],[18.52,39.84],[20.68,36.32],[21.4,34.32],[21.64,30.64],[27.32,30.8],[29.48,30.16],[32.92,28.08],[34.92,25.6],[35.96,22.96],[36.2,20.64],[35.56,19.76],[35.48,14.32],[35.8,13.92],[49.16,13.6],[49.56,13.36],[49.56,10.48],[49.88,10.16],[65.4,9.76],[65.08,-20],[62.68,-20.32],[59.88,-22.48],[57.64,-22.64],[55.56,-24.96],[55,-32.56],[32.12,-32.8],[31.88,-36.24],[28.04,-40.48],[22.76,-40.56],[22.6,-43.36],[22.2,-43.6],[5.48,-43.76],[-18.2,-50.32],[-27,-50.32],[-27.4,-50.08],[-27.56,-46.48],[-47.8,-46.32],[-47.96,-26],[-44.12,-21.52],[-46.68,-17.28],[-47.16,-12.8],[-64.6,-12.48]];

const C = {
  concrete:      '#adb2b7',
  concreteLight: '#c2c6ca',
  concreteMid:   '#8e949a',
  concreteDark:  '#5c626a',
  concreteWall:  '#a2a7ac',
  tunnelWall:    '#747a82',
  tunnelCeil:    '#383d44',
  seamDark:      '#767c83',
  asphalt:       '#3c4149',
  brickWalk:     '#8c4235',
  brickDark:     '#682d23',
  redSlat:       '#ad473a',
  redSlatTrim:   '#7d2e24',
  steelDark:     '#2a2f36',
  garageFloor:   '#535961',
  garageSeam:    '#464c54',
  garageLit:     '#646b74',
  turntable:     '#c7cacd',
  turntableRim:  '#4a5159',
  woodFloor:     '#8e4d2b',
  woodDark:      '#4f2e1e',
  gymWall:       '#889566',
  gymWindowWall: '#9c9b76',
  gymRunner:     '#46423d',
  matBlue:       '#2875b4',
  stairStone:    '#8c9ea9',
  handrail:      '#b89452',
  agave:         '#4e6f4f',
  agaveDark:     '#304b34',
  gravel:        '#aba394',
  toolRed:       '#a32828',
  acWhite:       '#d4d8dc',
  warmLight:     '#fff2c8',
  ceilDark:      '#454b53',
  ceilLight:     '#d4d3c8',
  // Veículos
  carYellow:     '#e0b21e',
  carGreen:      '#183526',
  carBlue:       '#1f375c',
  carGold:       '#b89b58',
  carWhite:      '#e4e1d6',
  vanBlack:      '#282d35',
  // Fundo externo / volumes neutros fora da Área 1
  neutralVol:    '#b6b8ba',
  hillNear:      '#9c967e',
  hillMid:       '#b4a78c',
  hillFar:       '#c5bea9',
  palmTrunk:     '#6e5037',
  palmLeaf:      '#477a3c',
  // Pátio Central R3 (Cruz rebaixada)
  patioWall:     '#e8dcc6',
  patioGlass:    '#1b232a',
  patioDeck:     '#9e6a3a',
  patioStone:    '#c9c2b4',
  patioConc:     '#e4ddd0',
  patioStepA:    '#ece6da',
  patioStepB:    '#dfd8ca',
  patioPlinth:   '#a9a59e',
};

// Gera polígono contínuo (faixa curva suave sem degraus nem cortes) a partir de linha central
function ribbonPoly(pts, halfW) {
  const left = [], right = [];
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(pts.length - 1, i + 1)];
    const dx = next[0] - prev[0], dz = next[1] - prev[1];
    const L = Math.hypot(dx, dz) || 1;
    const nx = -dz / L, nz = dx / L;
    left.push([+(p[0] + nx * halfW).toFixed(2), +(p[1] + nz * halfW).toFixed(2)]);
    right.push([+(p[0] - nx * halfW).toFixed(2), +(p[1] - nz * halfW).toFixed(2)]);
  }
  return [...left, ...right.reverse()];
}

function circlePoly(cx, cz, r, segs = 32) {
  const pts = [];
  for (let i = 0; i < segs; i++) {
    const a = (i * 2 * Math.PI) / segs;
    pts.push([+(cx + Math.cos(a) * r).toFixed(2), +(cz + Math.sin(a) * r).toFixed(2)]);
  }
  return pts;
}

export function addMansao2(MAPS, { B, R, fin, DAY, stairs }) {
  const boxes = [];
  const props = [];
  const models = [];
  const waypoints = [];

  const bx = (x0, y0, z0, x1, y1, z1, c, extra) => {
    const o = {
      b: [Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)],
      c,
    };
    if (extra) Object.assign(o, extra);
    boxes.push(o);
    return o;
  };

  const obx = (cx, y0, cz, sx, sy, sz, c, ry = 0, extra) => {
    const o = {
      b: [cx - sx / 2, y0, cz - sz / 2, cx + sx / 2, y0 + sy, cz + sz / 2],
      c,
    };
    if (ry) o.ry = ry;
    if (extra) Object.assign(o, extra);
    boxes.push(o);
    return o;
  };

  const segWall = (a, b, y0, h, t, c, extra) => {
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
    if (L < 0.08) return;
    const ry = Math.atan2(-dz, dx);
    obx((a[0] + b[0]) / 2, y0, (a[1] + b[1]) / 2, L + 0.06, h, t, c, ry, extra);
  };

  // Veículo GLB esculpido + caixa invisível de colisão (mantém física e tiros 1:1)
  const addVehicle = (src, cx, cz, L, W, H, bodyCol, rot = 0, extraTint = {}) => {
    models.push({
      src: './assets/maps/mansao2/' + src,
      x: cx, y: 0, z: cz,
      rot,
      scale: 1,
      edges: true,
      shadow: true,
      tint: { body: bodyCol, ...extraTint },
    });
    obx(cx, 0, cz, L * 0.94, H * 0.92, W * 0.92, bodyCol, rot, { hide: true });
  };

  // Cascata orgânica de buganvília via GLB (edges: false → zero grade quadriculada!)
  const addBoug = (x, yTop, z, rot = 0, scale = [1, 1, 1]) => {
    models.push({
      src: './assets/maps/mansao2/raid-boug.glb',
      x, y: yTop, z,
      rot,
      scale,
      edges: false,
      shadow: false,
    });
  };

  const addPalm = (x, z, h = 11.5) => {
    bx(x - 0.24, 0, z - 0.24, x + 0.24, h * 0.5, z + 0.24, C.palmTrunk);
    bx(x - 0.18, h * 0.5, z - 0.18, x + 0.18, h, z + 0.18, C.palmTrunk);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      obx(x + Math.cos(a) * 1.6, h - 0.2, z + Math.sin(a) * 1.6, 3.2, 0.26, 0.72, C.palmLeaf, -a);
    }
  };

  const addAgave = (cx, y0, cz, r = 0.54) => {
    for (let i = 0; i < 4; i++) {
      obx(cx, y0, cz, r * 1.7, r * 0.80, 0.14, i % 2 ? C.agave : C.agaveDark, (i * Math.PI) / 4);
    }
  };

  // ============================================================================
  // 0) BASE DO MAPA (chão neutro dentro do contorno oficial)
  // ============================================================================
  function buildBase() {
    // Base neutra dividida fora da bacia rebaixada da piscina (X=-18.6..15.0, Z=-48.2..-32.2)
    props.push({ t: 'decal', x0: -65.5, z0: -32.2, x1: 65.5, z1: 50.3, y: 0.01, c: '#868b90', layer: 1 });
    props.push({ t: 'decal', x0: 15.0,  z0: -44.0, x1: 56.0, z1: -32.2, y: 0.01, c: '#868b90', layer: 1 });
    props.push({ t: 'decal', x0: -48.0, z0: -50.3, x1: -18.6, z1: -32.2, y: 0.01, c: '#868b90', layer: 1 });
  }

  // ============================================================================
  // 1) FONTE (X = 29,9..48,9, Z = -32,8..-2,5)
  // ============================================================================
  function buildFonte() {
    // Terraço norte de concreto (até X = 49.0; a partir de X = 49.0 entra o piso único da Garagem)
    props.push({ t: 'decal', x0: 30.0, z0: -32.7, x1: 49.1, z1: -19.5, y: 0.02, c: C.concreteLight, look: 'concrete', layer: 2 });

    // Juntas de dilatação SOMENTE na faixa norte de concreto (Z = -32.6..-29.8)
    for (let gx = 32; gx <= 48; gx += 3.6) {
      props.push({ t: 'decal', x0: gx, z0: -32.6, x1: gx + 0.06, z1: -29.9, y: 0.024, c: C.seamDark, layer: 2 });
    }
    props.push({ t: 'decal', x0: 30.2, z0: -31.5, x1: 48.8, z1: -31.44, y: 0.024, c: C.seamDark, layer: 2 });

    // Passarela curva CONTÍNUA de madeira/tijolinho vermelho (polígono único liso, termina na escada em Z=-6.0 — não invade f099!)
    const walkCenter = [
      [34.2, -28.5], [36.8, -28.1], [39.4, -26.8], [41.7, -24.8],
      [43.4, -22.2], [44.3, -19.2], [44.5, -16.0], [43.8, -13.0],
      [42.2, -10.3], [39.9, -8.3],  [37.4, -7.4],  [35.6, -7.3],
    ];
    props.push({ t: 'decal', poly: ribbonPoly(walkCenter, 1.85), y: 0.036, c: C.brickWalk, layer: 4 });
    // Bordas finas escuras da passarela de madeira
    props.push({ t: 'decal', poly: ribbonPoly(walkCenter, 1.94), y: 0.033, c: C.brickDark, layer: 3 });

    // Mureta baixa norte (h = 1.05 m: vista aberta e tiro passa por cima graças a noShotBounds!)
    segWall([32.12, -32.70], [54.90, -32.48], 0, 1.05, 0.36, C.concreteLight);
    segWall([32.12, -32.70], [54.90, -32.48], 1.05, 0.08, 0.44, C.concreteDark);
    segWall([54.90, -32.48], [55.46, -24.96], 0, 1.05, 0.36, C.concreteLight);
    segWall([55.46, -24.96], [57.64, -22.64], 0, 1.05, 0.36, C.concreteLight);
    segWall([57.64, -22.64], [59.88, -22.48], 0, 1.05, 0.36, C.concreteLight);
    segWall([59.88, -22.48], [62.68, -20.32], 0, 1.05, 0.36, C.concreteLight);

    // Bancos de concreto com tampo vermelho junto à mureta norte
    for (const bx0 of [33.2, 43.2]) {
      bx(bx0, 0, -32.3, bx0 + 3.4, 0.48, -31.35, C.concreteLight);
      bx(bx0 - 0.04, 0.48, -32.34, bx0 + 3.44, 0.58, -31.31, C.brickWalk);
    }

    // Muro norte da Garagem + buganvília orgânica + unidade AC
    bx(48.92, 0, -29.36, 51.72, 4.55, -20.36, C.concreteWall);
    bx(47.2, 0, -29.2, 48.92, 0.52, -27.2, C.concreteLight);
    bx(47.15, 0.52, -29.25, 48.92, 0.62, -27.15, C.brickWalk);
    addBoug(51.74, 4.52, -27.2, Math.PI / 2, [1.2, 1.1, 1.0]);
    addBoug(51.74, 4.52, -25.0, Math.PI / 2, [1.1, 1.0, 0.95]);
    addBoug(48.90, 4.52, -27.4, -Math.PI / 2, [1.1, 1.0, 0.95]);
    bx(51.75, 0, -25.4, 52.85, 1.15, -24.1, C.acWhite);
    bx(52.80, 0.12, -25.25, 52.90, 1.02, -24.25, C.concreteDark);

    // Canteiro elevado com agaves na lateral oeste da Garagem
    bx(47.0, 0, -19.6, 48.92, 1.05, -16.0, C.concreteLight);
    bx(46.94, 1.05, -19.66, 48.92, 1.14, -15.94, C.brickWalk);
    addAgave(47.9, 1.14, -18.5, 0.60);
    addAgave(48.0, 1.14, -17.0, 0.55);

    // ---- FACHADA CURVA COM CASCATA DE ARDÓSIA + ESPELHO D'ÁGUA + MARQUISE CURVA (GLB liso!) ----
    bx(29.96, 0, -25.40, 34.40, 4.78, -9.36, C.concreteWall);
    // Colisão invisível atrás do arco da cascata (impede atravessar a pedra curva)
    const cascCol = [[33.4, -25.4], [36.2, -23.9], [38.1, -20.8], [38.5, -16.8], [37.6, -12.8], [36.4, -11.0]];
    for (let i = 0; i < cascCol.length - 1; i++) {
      segWall(cascCol[i], cascCol[i + 1], 0, 3.72, 0.55, C.concreteDark, { hide: true });
    }
    models.push({
      src: './assets/maps/mansao2/raid-fountain-curved.glb',
      x: 0, y: 0, z: 0,
      rot: 0,
      scale: 1,
      edges: false,
      shadow: false,
    });
    // Ombreiras de concreto nos extremos norte e sul do nicho
    bx(32.5, 0, -26.0, 33.8, 4.78, -24.8, C.concreteLight);
    bx(35.8, 0, -11.2, 37.2, 4.78,  -9.36, C.concreteWall);
    // Plantas discretas junto à borda do espelho d'água
    for (const [ax, az] of [[36.4, -25.0], [39.6, -22.2], [40.4, -17.6], [39.4, -13.2], [38.2, -11.2]]) {
      addAgave(ax, 0.16, az, 0.36);
    }

    // Encaixe Fonte → Piscina/Quarto (sem volume neutro; construído em buildPiscinaEQuarto)

    // ---- ESCADA FONTE → PÁTIO (V1 f101, V3 f003: ~12 degraus -> y = +2.28 m) ----
    boxes.push(...stairs({
      x0: 31.2, z0: -8.9, x1: 36.4, z1: -5.7,
      y0: 0.0, y1: 2.28, axis: 'x', dir: -1,
      c: C.stairStone, under: 'solid',
    }));
    bx(27.0, 0, -9.4, 31.2, 2.28, -5.4, C.concreteLight);
    bx(28.8, 2.28, -8.8, 29.8, 3.15, -6.2, C.concreteLight);
    bx(28.4, 2.28, -8.8, 28.8, 5.10, -6.2, C.concreteWall);
    addAgave(29.3, 3.15, -7.5, 0.50);
    bx(31.8, 0, -9.35, 36.6, 4.70, -8.92, C.concreteWall);
    bx(31.8, 0, -5.68, 36.4, 4.35, -5.25, C.concreteWall);
    // Arandela horizontal quente na parede direita da escada (f101)
    bx(33.7, 2.58, -8.94, 35.6, 2.74, -8.84, C.warmLight, { flat: true });
    for (let i = 0; i < 6; i++) {
      const rx = 35.8 - i * 0.68, ry = 0.92 + i * 0.22;
      bx(rx - 0.35, ry, -8.90, rx + 0.35, ry + 0.06, -8.82, C.handrail, { flat: true });
      bx(rx - 0.35, ry, -5.78, rx + 0.35, ry + 0.06, -5.70, C.handrail, { flat: true });
    }
    // Canteiro baixo à esquerda da escada + Aquecedor de pátio GLB elegante (V1 f101)
    bx(36.35, 0, -5.28, 37.65, 0.24, -4.35, C.concreteLight);
    addAgave(37.35, 0.24, -4.72, 0.32);
    models.push({
      src: './assets/maps/mansao2/raid-heater.glb',
      x: 36.82, y: 0.24, z: -4.84,
      rot: 0,
      scale: 1,
      edges: false,
      shadow: true,
    });
    bx(36.62, 0.24, -5.04, 37.02, 2.24, -4.64, C.concreteDark, { hide: true });

    // Mureta/canteiro + MURO ALTO com buganvília orgânica entre a Fonte e o carro amarelo (f083!)
    bx(35.16, 0, -2.52, 38.96, 1.25, 0.0, C.concreteLight);
    bx(35.12, 1.25, -2.56, 39.00, 1.34, 0.04, C.brickWalk);
    addAgave(36.4, 1.34, -1.2, 0.56);
    addAgave(37.9, 1.34, -1.3, 0.52);
    bx(35.16, 0, -2.52, 35.88, 4.35, 0.0, C.concreteWall);
    addBoug(36.3, 4.32, 0.04, 0, [1.05, 1.15, 0.95]);

    // Volume superior acima da entrada do túnel (f087)
    bx(29.2, 0, -5.44, 35.16, 6.60, -0.20, C.concreteWall);
    props.push({ t: 'pane', x: 35.20, y: 3.9, z0: -4.5, z1: -1.3, h: 1.45, c: '#7fb5d6', op: 0.40 });
  }

  // ============================================================================
  // 2) GARAGEM (X = 48,92..64,96, Z = -20,36..+9,84)
  // ============================================================================
  function buildGaragem() {
    // PISO ÚNICO DA GARAGEM via poly decal (receiveShadow = false → elimina 100% o corte do frustum de sombra do sol!)
    const garPoly = [[48.92, -25.4], [65.05, -25.4], [65.05, 9.9], [48.92, 9.9]];
    props.push({ t: 'decal', poly: garPoly, y: 0.025, c: C.garageFloor, layer: 2 });

    // Juntas sutis de dilatação no piso da Garagem (sem emenda de dois tons!)
    for (const gz of [-16.0, -9.2, -2.4, 4.4]) {
      props.push({ t: 'decal', poly: [[49.3, gz], [64.7, gz], [64.7, gz + 0.05], [49.3, gz + 0.05]], y: 0.027, c: C.garageSeam, layer: 2 });
    }
    for (const gx of [54.0, 59.5]) {
      props.push({ t: 'decal', poly: [[gx, -20.2], [gx + 0.05, -20.2], [gx + 0.05, 9.5], [gx, 9.5]], y: 0.027, c: C.garageSeam, layer: 2 });
    }

    // Plataforma giratória circular LISA (32 lados) centrada em (57.4, -9.2), raio 3.20 m + halo sutil da claraboia
    const ttCx = 57.4, ttCz = -9.2;
    props.push({ t: 'decal', poly: circlePoly(ttCx, ttCz, 4.20, 32), y: 0.028, c: C.garageLit,    layer: 3 });
    props.push({ t: 'decal', poly: circlePoly(ttCx, ttCz, 3.36, 32), y: 0.031, c: C.turntableRim, layer: 3 });
    props.push({ t: 'decal', poly: circlePoly(ttCx, ttCz, 3.20, 32), y: 0.035, c: C.turntable,    layer: 4 });

    // ---- FACHADA OESTE DA GARAGEM (X = 48.92..49.52, altura 5.35 m para bater com f099 e f095!) ----
    bx(48.92, 0, -20.36, 49.52, 5.20, -13.80, C.concreteWall);
    bx(48.86, 0,    -13.80, 49.52, 5.35, -12.40, C.redSlat);
    bx(48.86, 3.18, -12.40, 49.52, 5.35,  -7.60, C.redSlat);
    bx(48.86, 0,     -7.60, 49.52, 5.35,  -5.80, C.redSlat);
    bx(48.86, 3.18,  -5.80, 49.52, 5.35,  -1.00, C.redSlat);
    bx(48.86, 0,     -1.00, 49.52, 5.35,   0.70, C.redSlat);
    // Platibanda fina de concreto no topo da fachada vermelha
    bx(48.80, 5.35, -13.84, 49.56, 5.52, 0.74, C.concreteLight);
    for (const [bz0, bz1] of [[-12.40, -7.60], [-5.80, -1.00]]) {
      bx(48.82, 0, bz0, 49.56, 3.22, bz0 + 0.14, C.steelDark);
      bx(48.82, 0, bz1 - 0.14, 49.56, 3.22, bz1, C.steelDark);
      bx(48.82, 3.06, bz0, 49.56, 3.24, bz1, C.steelDark);
    }
    // Ripas horizontais discretas na fachada vermelha
    for (const fy of [0.65, 1.30, 1.95, 2.60]) {
      for (const [pz0, pz1] of [[-13.80, -12.40], [-7.60, -5.80], [-1.00, 0.70]]) {
        bx(48.83, fy, pz0, 48.87, fy + 0.04, pz1, C.redSlatTrim, { flat: true });
      }
    }
    for (const fy of [3.55, 4.10, 4.65, 5.15]) {
      bx(48.83, fy, -13.80, 48.87, fy + 0.04, 0.70, C.redSlatTrim, { flat: true });
    }
    // Buganvílias orgânicas pendendo do topo da fachada (V1 f099, f111)
    addBoug(48.84, 5.20, -16.6, -Math.PI / 2, [1.25, 1.05, 0.95]);
    addBoug(48.84, 5.20, -14.2, -Math.PI / 2, [1.10, 0.90, 0.90]);
    addBoug(48.84, 5.35,   0.4, -Math.PI / 2, [1.25, 1.30, 1.00]);
    addBoug(48.84, 5.35,   2.8, -Math.PI / 2, [1.15, 1.15, 0.95]);

    // Trecho sul da parede oeste com PORTA PARA ACADEMIA (Z = +7.30..+9.10) + rodapé de concreto (f045)
    bx(48.92, 0,    0.70, 49.52, 4.80, 7.30, C.concreteWall);
    bx(48.92, 2.55, 7.30, 49.52, 4.80, 9.10, C.concreteWall);
    bx(48.92, 0,    9.10, 49.52, 4.80, 9.84, C.concreteWall);
    bx(49.52, 0, 5.40, 49.70, 0.24, 7.20, C.concreteLight);
    bx(49.52, 0, 9.20, 49.70, 0.24, 9.80, C.concreteLight);
    bx(48.88, 0,    7.15, 49.56, 2.65, 7.32, C.woodDark);
    bx(48.88, 0,    9.08, 49.56, 2.65, 9.25, C.woodDark);
    bx(48.88, 2.52, 7.15, 49.56, 2.68, 9.25, C.woodDark);

    // ---- PAREDE NORTE / SUL / LESTE ----
    bx(51.72, 0,    -20.56, 56.00, 2.60, -20.06, C.concreteWall);
    bx(51.72, 3.55, -20.56, 56.00, 4.80, -20.06, C.concreteWall);
    props.push({ t: 'pane', z: -20.30, y: 2.60, x0: 51.9, x1: 55.9, h: 0.95, c: '#9ecae6', op: 0.36 });
    bx(56.00, 3.55, -20.56, 62.20, 4.80, -20.06, C.concreteWall);
    bx(62.20, 0,    -20.56, 64.96, 4.80, -20.06, C.concreteWall);

    // Parede sul da Garagem fechada até o teto (V1 f037), deixando só a janelinha horizontal real (X=56.8..60.8)
    bx(49.52, 0,    9.44, 65.06, 2.85, 9.94, C.concreteWall);
    bx(49.52, 3.38, 9.44, 65.06, 4.85, 9.94, C.concreteWall);
    bx(49.52, 2.85, 9.44, 56.80, 3.38, 9.94, C.concreteWall);
    bx(60.80, 2.85, 9.44, 65.06, 3.38, 9.94, C.concreteWall);
    bx(49.52, 0, 9.26, 64.50, 0.24, 9.46, C.concreteLight);
    props.push({ t: 'pane', z: 9.70, y: 3.11, x0: 56.8, x1: 60.8, h: 0.53, c: '#9ecae6', o: 0.28 });
    // Folhagem verde externa atrás da janelinha sul (V1 f037)
    bx(56.4, 2.4, 10.1, 61.2, 3.6, 10.7, '#3a5634', { flat: true });

    bx(64.56, 0,    -20.06, 65.06, 0.95, 9.84, C.concreteMid);
    bx(64.56, 3.45, -20.06, 65.06, 4.85, 9.94, C.concreteMid);
    for (const pz of [-19.6, -12.4, -5.2, 2.0, 9.3]) {
      bx(64.45, 0.95, pz - 0.40, 65.08, 3.45, pz + 0.40, C.concreteDark);
    }
    props.push({ t: 'pane', x: 64.80, y: 0.95, z0: -19.2, z1: 9.0, h: 2.50, c: '#9ecae6', op: 0.22 });

    // ---- TETO DA GARAGEM COM CLARABOIA CIRCULAR RECORTADA (GLB liso embutido no forro, rIn = 3.55 m!) ----
    const skR = 3.95;
    bx(49.50, 4.20, -20.36, 64.96, 4.85, ttCz - skR, C.ceilDark);
    bx(49.50, 4.20, ttCz + skR, 64.96, 4.85, 9.84, C.ceilDark);
    bx(49.50, 4.20, ttCz - skR, ttCx - skR, 4.85, ttCz + skR, C.ceilDark);
    bx(ttCx + skR, 4.20, ttCz - skR, 64.96, 4.85, ttCz + skR, C.ceilDark);
    models.push({
      src: './assets/maps/mansao2/raid-skylight.glb',
      x: ttCx, y: 4.19, z: ttCz,
      rot: 0,
      scale: 1,
      edges: false,
      shadow: false,
    });
    for (const lz of [-17.4, -14.2, -3.8, 0.5, 5.2]) {
      for (const lx of [53.2, 57.6, 61.6]) {
        bx(lx - 0.7, 4.14, lz - 0.22, lx + 0.7, 4.21, lz + 0.22, C.warmLight, { flat: true });
      }
    }

    // ---- MOBILIÁRIO, QUADROS DISCRETOS E PAINEL DE FERRAMENTAS CLARO (f019, f021, f043, f045) ----
    bx(49.55, 0, 1.4, 50.45, 0.95, 4.5, C.concreteDark);
    bx(49.55, 0, 4.7, 50.45, 1.12, 5.9, C.toolRed);
    bx(49.55, 2.15, 1.6, 50.15, 2.88, 4.3, C.concreteMid);
    bx(63.4, 0, -2.6, 64.45, 1.12, -1.3, C.toolRed);

    // 2 quadros abstratos discretos na parede oeste norte (f019, f021, f025)
    models.push({
      src: './assets/maps/mansao2/raid-painting.glb',
      x: 49.53, y: 1.05, z: -18.0,
      rot: 0, scale: [1, 1.02, 1.05], edges: false, shadow: false,
    });
    models.push({
      src: './assets/maps/mansao2/raid-painting.glb',
      x: 49.53, y: 1.05, z: -15.2,
      rot: 0, scale: [1, 1.02, 1.00], edges: false, shadow: false,
      tint: { tone1: '#5e4b36', tone2: '#8a7350', tone4: '#b8ad96' },
    });
    // Painel claro de ferramentas (pegboard) à DIREITA da porta da Academia (f041, f043, f045 — NÃO um quadro grande colorido!)
    models.push({
      src: './assets/maps/mansao2/raid-pegboard.glb',
      x: 49.53, y: 1.42, z: 5.95,
      rot: 0, scale: 1, edges: false, shadow: false,
    });
    // Quadro abstrato discreto na parede sul, à ESQUERDA da porta da Academia (f045)
    models.push({
      src: './assets/maps/mansao2/raid-painting.glb',
      x: 51.65, y: 0.95, z: 9.42,
      rot: Math.PI / 2, scale: [1, 1.0, 1.08], edges: false, shadow: false,
      tint: { bg: '#221f1c', tone1: '#634f38', tone2: '#8c6f46', tone3: '#4a3529', tone4: '#bfb49c' },
    });

    // ---- 4 VEÍCULOS INTERNOS DA GARAGEM (posições e orientações conferidas em V1 f019/f021/f025/f029/f035/f037/f095) ----
    // 1. Esportivo verde-escuro (Miura) no setor norte-centro, nariz para OSO (sem colidir com o azul!)
    addVehicle('raid-sportcar.glb', 54.8, -14.6, 4.68, 2.00, 1.24, C.carGreen,  2.65);
    // 2. Cupê clássico azul-escuro no canto noroeste, paralelo à parede oeste, nariz para Sul
    addVehicle('raid-sportcar.glb', 51.5, -16.8, 4.60, 1.96, 1.26, C.carBlue,  -1.48);
    // 3. Esportivo dourado/prata no setor sul-centro (aparece em f035 e f095, FORA da borda de f029!)
    addVehicle('raid-sportcar.glb', 54.8,   0.4, 4.68, 2.00, 1.24, C.carGold,   2.82);
    // 4. Van preta/grafite no canto sudeste, nariz para Norte (f035, f037, f041)
    addVehicle('raid-van.glb',      60.8,   4.8, 4.75, 2.04, 2.12, C.vanBlack,  1.65);
  }

  // ============================================================================
  // 3) ACADEMIA (X = 35,28..49,00, Z = +6,48..+13,56)
  // ============================================================================
  function buildAcademia() {
    // Piso de madeira quente + passadeira cinza-marrom escura (f045, f047, f051)
    props.push({ t: 'decal', poly: [[35.2, 6.5], [49.3, 6.5], [49.3, 13.5], [35.2, 13.5]], y: 0.036, c: C.woodFloor, layer: 4 });
    props.push({ t: 'decal', poly: [[35.2, 10.6], [48.9, 10.6], [48.9, 13.5], [35.2, 13.5]], y: 0.042, c: C.gymRunner, layer: 5 });
    props.push({ t: 'decal', poly: [[37.6, 7.0], [39.8, 7.0], [39.8, 8.4], [37.6, 8.4]], y: 0.046, c: C.matBlue, layer: 6 });
    props.push({ t: 'decal', poly: [[43.6, 7.2], [45.8, 7.2], [45.8, 8.5], [43.6, 8.5]], y: 0.046, c: C.matBlue, layer: 6 });

    bx(35.28, 3.40, 6.48, 49.00, 4.20, 13.56, C.ceilLight);
    for (const lx of [38.5, 42.5, 46.5]) {
      bx(lx - 0.85, 3.34, 9.55, lx + 0.85, 3.41, 10.15, C.warmLight, { flat: true });
    }

    // Parede SUL com janela fita horizontal + bancada/estante com toalhas à ESQUERDA em f051!
    bx(35.28, 0,    13.28, 49.00, 1.50, 13.56, C.gymWindowWall);
    bx(35.28, 2.40, 13.28, 49.00, 3.40, 13.56, C.gymWindowWall);
    bx(35.28, 1.50, 13.28, 36.80, 2.40, 13.56, C.gymWindowWall);
    bx(47.40, 1.50, 13.28, 49.00, 2.40, 13.56, C.gymWindowWall);
    props.push({ t: 'pane', z: 13.42, y: 1.50, x0: 36.80, x1: 47.40, h: 0.90, c: '#9ecae6', op: 0.34 });
    // Estante metálica de 3 prateleiras com toalhas oliva dobradas (bem visível no primeiro plano esquerdo de f051!)
    bx(41.2, 0,    12.76, 43.5, 0.92, 13.26, '#50555c');
    bx(41.25, 0.88, 12.74, 43.45, 0.96, 13.26, '#6e737a', { flat: true });
    for (const tx of [41.55, 42.35, 43.05]) {
      bx(tx - 0.28, 0.96, 12.82, tx + 0.28, 1.12, 13.18, '#7d8242'); // toalha oliva no tampo
      bx(tx - 0.26, 0.50, 12.80, tx + 0.26, 0.72, 13.20, '#8b904c', { flat: true }); // prateleira do meio
      bx(tx - 0.26, 0.14, 12.80, tx + 0.26, 0.36, 13.20, '#787d40', { flat: true }); // prateleira de baixo
    }

    // Parede NORTE com face externa de concreto (f083!) e interna verde-oliva + 2 nichos de halteres (f051, f055)
    bx(35.06, 0, 6.46, 49.00, 4.20, 6.58, C.concreteWall);
    bx(35.28, 0, 6.58, 49.00, 3.40, 6.80, C.gymWall);
    bx(38.6, 0, 6.80, 39.4, 3.40, 8.20, C.gymWall);
    bx(40.2, 0, 6.80, 41.0, 3.40, 8.20, C.gymWall);
    bx(41.8, 0, 6.80, 42.5, 3.40, 8.20, C.gymWall);
    for (const rx0 of [39.4, 41.0]) {
      bx(rx0, 0.35, 7.80, rx0 + 0.8, 3.05, 7.95, C.warmLight, { flat: true });
      for (let dy = 0.65; dy <= 2.75; dy += 0.32) {
        bx(rx0 + 0.12, dy, 7.98, rx0 + 0.68, dy + 0.08, 8.16, C.concreteDark, { flat: true });
      }
    }
    // Quadro/espelho claro na face oeste do bloco de nichos (visível em f051 à esquerda dos nichos)
    bx(38.56, 1.35, 7.15, 38.62, 2.35, 8.05, '#d8dad6', { flat: true });
    bx(43.8, 0, 7.4, 45.2, 0.45, 7.9, C.concreteDark);

    // Parede OESTE com porta para o Túnel (Z = +10.8..+12.6) — face externa em concreto (f083), interna verde!
    bx(35.06, 0,    6.48,  35.18, 4.20, 10.80, C.concreteWall);
    bx(35.06, 2.55, 10.80, 35.18, 4.20, 12.60, C.concreteWall);
    bx(35.06, 0,    12.60, 35.18, 4.20, 13.56, C.concreteWall);
    bx(35.18, 0,    6.48,  35.55, 4.20, 10.80, C.gymWall);
    bx(35.15, 2.55, 10.80, 35.55, 4.20, 12.60, C.gymWall);
    bx(35.15, 0,    12.60, 35.55, 4.20, 13.56, C.gymWall);
    bx(35.12, 0,    10.68, 35.58, 2.65, 10.82, C.woodDark);
    bx(35.12, 0,    12.58, 35.58, 2.65, 12.72, C.woodDark);
    bx(35.12, 2.52, 10.68, 35.58, 2.68, 12.72, C.woodDark);
  }

  // ============================================================================
  // 4) CAMINHO DE ACESSO (X = 8..48,9, Z = -20,5..+31,0)
  // ============================================================================
  // Smooth C1 ramp elevation shared by collision heightmap, props, spawns & pickups (0.00 -> 2.28 m)
  const RAMP_CTRL = [
    [32.3, 10.5], [32.3, 14.5], [32.15, 18.2], [31.55, 21.3], [30.25, 23.9],
    [28.35, 25.9], [25.85, 27.15], [22.90, 27.80], [19.50, 28.05], [16.50, 28.10],
  ];
  const RAMP_SAMPLES = (() => {
    const out = [];
    const cr = (p0, p1, p2, p3, t) => {
      const t2 = t * t, t3 = t2 * t;
      return [
        0.5 * ((2*p1[0]) + (-p0[0]+p2[0])*t + (2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2 + (-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3),
        0.5 * ((2*p1[1]) + (-p0[1]+p2[1])*t + (2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2 + (-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3),
      ];
    };
    for (let i = 0; i < RAMP_CTRL.length - 1; i++) {
      const p0 = RAMP_CTRL[Math.max(0, i - 1)], p1 = RAMP_CTRL[i];
      const p2 = RAMP_CTRL[i + 1], p3 = RAMP_CTRL[Math.min(RAMP_CTRL.length - 1, i + 2)];
      for (let k = 0; k < 7; k++) out.push(cr(p0, p1, p2, p3, k / 7));
    }
    out.push(RAMP_CTRL[RAMP_CTRL.length - 1]);
    let acc = 0;
    const withS = [[out[0][0], out[0][1], 0]];
    for (let i = 1; i < out.length; i++) {
      acc += Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]);
      withS.push([out[i][0], out[i][1], acc]);
    }
    for (const p of withS) p[2] /= (acc || 1);
    return withS;
  })();

  function rampY(x, z) {
    if (z <= 10.5 && x >= 27.5) return 0;
    if (x <= 16.8 && z >= 13.5) return 2.28;
    let bestD2 = Infinity, bestS = 0;
    for (let i = 0; i < RAMP_SAMPLES.length - 1; i++) {
      const a = RAMP_SAMPLES[i], b = RAMP_SAMPLES[i + 1];
      const dx = b[0] - a[0], dz = b[1] - a[1];
      const l2 = dx * dx + dz * dz || 1;
      const u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l2));
      const px = a[0] + dx * u, pz = a[1] + dz * u;
      const d2 = (x - px) * (x - px) + (z - pz) * (z - pz);
      if (d2 < bestD2) { bestD2 = d2; bestS = a[2] + (b[2] - a[2]) * u; }
    }
    const sm = bestS * bestS * (3 - 2 * bestS);
    return +(2.28 * (0.30 * bestS + 0.70 * sm)).toFixed(3);
  }

  function buildCaminhoDeAcesso() {
    // Asfalto contínuo plano do pátio leste/fonte até o carro amarelo e trecho plano do túnel (Z <= 10.5)
    const patioAsphalt = [
      [35.2, -20.5], [49.0, -20.5], [49.0, 6.5], [35.4, 6.5],
      [35.4, 10.8], [29.0, 10.8], [29.0, -0.2], [35.2, -0.2],
    ];
    props.push({ t: 'decal', poly: patioAsphalt, y: 0.022, c: C.asphalt, layer: 2 });

    // TERRENO INCLINADO CONTÍNUO (células heightmap ramp.hf 2x2 m) de Z=10.5 até Z=32.0, X=16.5..36.5
    const stepX = 2.0, stepZ = 2.0;
    for (let gx = 16.5; gx < 36.5; gx += stepX) {
      for (let gz = 10.5; gz < 32.0; gz += stepZ) {
        const x1 = Math.min(36.5, gx + stepX);
        const z1 = Math.min(32.0, gz + stepZ);
        if (gx < 28.5 && gz < 21.0) continue;
        const h00 = rampY(gx, gz), h10 = rampY(x1, gz), h01 = rampY(gx, z1), h11 = rampY(x1, z1);
        const maxH = Math.max(h00, h10, h01, h11);
        if (maxH <= 0.005) continue;
        boxes.push({
          b: [gx, -0.1, gz, x1, maxH, z1],
          c: C.gravel,
          flat: true,
          hide: true,
          ramp: { hf: [h00, h10, h01, h11] },
        });
      }
    }
    // Piso elevado sólido da Entrada Circular (y = 2.28 m) cobrindo todo o anel de statue_circle (centro 2.44, 28.16)
    bx(-14.0, -0.1, 27.0, 19.5, 2.28, 44.0, C.asphalt, { hide: true });

    // Pista curva de asfalto + guias inclinadas com normais suaves (64x8) + piso Entrada Circular
    models.push({ src: './assets/maps/mansao2/raid-driveway-ramp.glb', x: 0, y: 0, z: 0, rot: 0, scale: 1, edges: false, shadow: false });

    // Canteiro de cascalho + guia curva à ESQUERDA em f083 (canto Academia/Túnel)
    const f083Gravel = [[35.3, 5.2], [38.2, 5.3], [40.8, 5.8], [41.8, 6.5], [35.3, 6.5]];
    props.push({ t: 'decal', poly: f083Gravel, y: 0.029, c: C.gravel, layer: 3 });
    segWall([35.3, 5.18], [38.2, 5.28], 0, 0.16, 0.22, C.concreteLight);
    segWall([38.2, 5.28], [40.8, 5.78], 0, 0.16, 0.22, C.concreteLight);
    segWall([40.8, 5.78], [41.8, 6.45], 0, 0.16, 0.22, C.concreteLight);
    addAgave(37.2, 0.04, 5.95, 0.34);
    addAgave(39.4, 0.04, 6.08, 0.32);

    // Faixa de cascalho rente à parede oeste do túnel (trecho plano até Z=10.5)
    props.push({ t: 'decal', poly: [[29.2, 1.0], [30.1, 1.0], [30.1, 10.6], [29.2, 10.6]], y: 0.028, c: C.gravel, layer: 3 });

    // ---- TÚNEL COBERTO (X = 29.0..35.55, Z = 0.0..+20.08, f083 e f073) ----
    bx(29.0, 4.15, 0.00, 35.55, 7.50, 20.08, C.concreteWall);
    bx(29.1, 4.10, 0.02, 35.45, 4.18, 20.06, C.tunnelCeil, { flat: true });
    bx(29.0, 3.85, -0.15, 35.55, 4.30, 0.35, C.concreteDark);
    for (let y = 4.45; y <= 7.20; y += 0.35) {
      bx(29.4, y, 20.06, 35.2, y + 0.14, 20.22, C.woodDark, { flat: true });
    }
    bx(35.48, 4.55, 1.2, 35.62, 5.65, 5.2, C.concreteDark, { flat: true });

    // Parede Oeste do túnel + porta da Galeria (ao lado oeste do túnel!) + escada para cota +2.28 m
    bx(28.8, 0,    0.00, 29.3, 4.15, 7.50, C.tunnelWall);
    bx(28.8, 2.95, 7.50, 29.3, 4.15, 9.30, C.tunnelWall);
    bx(28.8, 0,    9.30, 29.3, 4.15, 20.08, C.tunnelWall);
    bx(28.75, 0, 7.38, 29.35, 3.00, 7.52, C.concreteDark);
    bx(28.75, 0, 9.28, 29.35, 3.00, 9.42, C.concreteDark);
    boxes.push(...stairs({
      x0: 23.0, z0: 7.55, x1: 28.4, z1: 9.25,
      y0: 0.0, y1: 2.28, axis: 'x', dir: -1,
      c: C.stairStone, under: 'solid',
    }));
    bx(20.0, 0, 7.4, 23.0, 2.28, 9.4, C.concreteLight);
    for (const lz of [4.2, 11.4, 16.6]) {
      const ly = rampY(29.3, lz);
      bx(29.28, ly + 0.42, lz - 1.15, 29.38, ly + 0.68, lz + 1.15, C.warmLight, { flat: true });
    }
    for (const lz of [2.5, 7.5, 13.0, 18.0]) {
      bx(31.8, 4.05, lz - 0.7, 32.8, 4.12, lz + 0.7, C.warmLight, { flat: true });
    }

    bx(35.15, 0, 13.56, 35.55, 4.15, 20.08, C.tunnelWall);

    // ---- MURO ALTO DE CONCRETO À DIREITA EM f063 (acompanha a subida 0.00 -> +2.28 m) ----
    const wallR = [[29.2, 20.2], [26.8, 22.2], [23.2, 23.8], [18.4, 24.4]];
    for (let i = 0; i < wallR.length - 1; i++) {
      const a = wallR[i], b = wallR[i + 1];
      const yBase = Math.max(0, Math.min(rampY(a[0], a[1]), rampY(b[0], b[1])) - 0.15);
      const yTop = Math.max(rampY(a[0], a[1]), rampY(b[0], b[1])) + 4.35;
      segWall(a, b, yBase, yTop, 0.65, C.concreteWall);
    }
    addBoug(20.6, rampY(20.6, 24.55) + 4.25, 24.55, 0.14, [0.85, 0.75, 0.70]);
    addBoug(24.8, rampY(24.8, 23.55) + 4.25, 23.55, 0.42, [0.80, 0.72, 0.68]);

    // Patamar elevado (y = +2.28 m) livre — volumes provisórios removidos para as áreas originais.

    // ---- PILARES/ALETAS DE CONCRETO À ESQUERDA + AGAVES ACOMPANHANDO A RAMPA (V1 f059, f061, f063) ----
    const finCurve = [
      [35.6, 20.6], [35.3, 22.3], [34.6, 24.0], [33.6, 25.6], [32.3, 27.1],
      [30.8, 28.4], [29.0, 29.4], [27.0, 30.1], [24.8, 30.5], [22.4, 30.6],
    ];
    for (let i = 0; i < finCurve.length; i++) {
      const [fx, fz] = finCurve[i];
      const fy = rampY(fx, fz);
      const next = finCurve[Math.min(i + 1, finCurve.length - 1)];
      const prev = finCurve[Math.max(i - 1, 0)];
      const ang = Math.atan2(-(next[1] - prev[1]), next[0] - prev[0]);
      obx(fx, Math.max(0, fy - 0.15), fz, 0.56, 3.85 + 0.15, 1.45, C.concreteLight, ang);
      if (i % 2 === 1) {
        const ax = fx - 1.15, az = fz - 0.95;
        addAgave(ax, rampY(ax, az) + 0.03, az, 0.34);
      }
    }

    // ---- CARRO ESPORTIVO AMARELO (exato de planta.json: (37.74, 3.51)) ----
    addVehicle('raid-sportcar-wing.glb', 37.74, 3.51, 4.71, 2.01, 1.24, C.carYellow, -2.71);
  }

  // ============================================================================
  // 4B) ÁREA 2: PISCINA DE BORDA INFINITA, OFURÔ, BAR CIRCULAR E QUARTO (2º ANDAR)
  // ============================================================================
  function buildPiscinaEQuarto() {
    const F2 = 3.60;
    const PATIO_Y = 2.28;

    // Polígono oficial water.piscina_principal de planta.json (41 vértices)
    const PISCINA_POLY = [
      [-18.28,-48],[-17.32,-44],[-15.96,-41.44],[-15.24,-42.16],[-13.96,-42.8],[-12.68,-43.12],
      [-10.92,-43.04],[-8.6,-41.84],[-7.56,-40.56],[-6.92,-39.04],[-6.76,-37.44],[-7.4,-35.28],
      [-8.84,-33.6],[-10.04,-32.88],[-11.72,-32.48],[-13.16,-32.56],[-15,-33.36],[-16.2,-34.48],
      [-16.2,-32.72],[-15.96,-32.08],[-14.44,-30.8],[-13.08,-30.24],[-10.76,-30.08],[-8.2,-30.8],
      [-6.44,-32.16],[-5.4,-33.68],[-4.92,-34.08],[-1.8,-35.12],[-0.2,-36.56],[1.72,-37.76],
      [2.52,-37.92],[4.52,-37.84],[5.96,-37.12],[7.48,-35.68],[9.32,-34.88],[10.84,-34.88],
      [11.8,-35.12],[14.76,-36.72],[14.76,-43.68],[5.4,-43.76],[-9.72,-48]
    ];
    const inPool = (x, z) => {
      let inside = false;
      for (let i = 0, j = PISCINA_POLY.length - 1; i < PISCINA_POLY.length; j = i++) {
        const xi = PISCINA_POLY[i][0], zi = PISCINA_POLY[i][1], xj = PISCINA_POLY[j][0], zj = PISCINA_POLY[j][1];
        if (((zi > z) !== (zj > z)) && (x < (xj - xi) * (z - zi) / (zj - zi + 1e-12) + xi)) inside = !inside;
      }
      return inside;
    };

    // ---- 1. BACIA DA PISCINA (polígono exato de planta.json: água, fundo, borda e deck sem frestas!) ----
    bx(-18.8, -0.95, -48.4, 15.2, -0.65, -29.6, '#1d323e');
    bx(0.0,   -0.95, -37.2,  6.2, -0.58, -30.0, '#294c48');

    // Colisão de deck gerada exatamente fora de PISCINA_POLY e fora do interior do Ofurô (grade 0.50 m mesclada, tol <= 0.25 m!)
    const gStep = 0.50;
    for (let z = -48.0; z < -29.6; z += gStep) {
      const z1 = Math.min(-29.6, z + gStep);
      const zm = (z + z1) * 0.5;
      let runStart = null;
      for (let x = -18.8; x <= 15.21; x += gStep) {
        const xm = x + gStep * 0.5;
        let isDry = x < 15.19;
        if (isDry) {
          if (zm < -43.8 && xm > 5.4) isDry = false;
          else if (xm > -9.72 && xm <= 5.4) {
            const zInf = -48.0 + ((xm + 9.72) / (5.4 + 9.72)) * (48.0 - 43.76);
            if (zm < zInf) isDry = false;
          }
          if (isDry && inPool(xm, zm)) isDry = false;
          if (isDry && Math.hypot(xm - 3.08, zm + 33.52) < 2.38) isDry = false;
        }
        if (isDry && runStart === null) {
          runStart = x;
        } else if (!isDry && runStart !== null) {
          bx(runStart, -0.65, z, Math.min(15.2, x), 0.0, z1, '#82888e', { hide: true });
          runStart = null;
        }
      }
    }

    // Ilhota/floreira retangular dentro da piscina (B10 de planta.json: X=7.8..9.76, Z=-40.96..-39.28)
    bx(7.8, -0.65, -40.96, 9.76, 0.42, -39.28, C.concreteLight);
    bx(7.95, 0.42, -40.81, 9.61, 0.50, -39.43, C.concreteDark);
    addAgave(8.78, 0.50, -40.12, 0.36);

    // 5 rampas submersas suaves de saída da piscina (y = -0.65 -> 0.0, hide: true)
    for (const st of [
      ...stairs({ x0: 13.5, z0: -41.5, x1: 14.8, z1: -37.0, y0: -0.65, y1: 0.0, axis: 'x', dir:  1, c: '#233a47', under: 'solid' }),
      ...stairs({ x0:  7.8, z0: -36.3, x1: 11.8, z1: -34.8, y0: -0.65, y1: 0.0, axis: 'z', dir:  1, c: '#233a47', under: 'solid' }),
      ...stairs({ x0: -4.2, z0: -36.3, x1: -1.0, z1: -34.5, y0: -0.65, y1: 0.0, axis: 'z', dir:  1, c: '#233a47', under: 'solid' }),
      ...stairs({ x0: -7.1, z0: -39.5, x1: -5.6, z1: -36.5, y0: -0.65, y1: 0.0, axis: 'x', dir: -1, c: '#233a47', under: 'solid' }),
      ...stairs({ x0: -13.0, z0: -31.5, x1: -9.5, z1: -30.0, y0: -0.65, y1: 0.0, axis: 'z', dir:  1, c: '#233a47', under: 'solid' }),
    ]) { st.hide = true; boxes.push(st); }

    // Água exata (polígono 41 pts, alpha BLEND) + fundo + borda pedra + deck sem frestas
    models.push({ src: './assets/maps/mansao2/raid-pool-curved.glb', x: 0, y: 0, z: 0, rot: 0, scale: 1, edges: false, shadow: false });

    // ---- 2. DECK DE PEDRA CINZA (fora de fall.cuts) + PASSARELAS DE MADEIRA VERMELHA ----
    props.push({ t: 'decal', poly: [[14.8, -43.6], [29.96, -43.6], [29.96, -24.0], [14.8, -24.0]], y: 0.020, c: '#7f858b', look: 'stone', layer: 2 });
    props.push({ t: 'decal', poly: [[-6.8, -29.8], [15.0, -29.8], [15.0, -25.0], [-6.8, -25.0]], y: 0.020, c: '#7f858b', look: 'stone', layer: 2 });
    props.push({ t: 'decal', poly: [[-27.5, -46.3], [-18.4, -46.3], [-18.4, -25.5], [-27.5, -25.5]], y: 0.020, c: '#7f858b', look: 'stone', layer: 2 });
    props.push({ t: 'decal', poly: [[-18.6, -30.0], [-6.5, -30.0], [-6.5, -25.5], [-18.6, -25.5]], y: 0.020, c: '#7f858b', look: 'stone', layer: 2 });

    // Passarela de madeira vermelha contínua: Fonte → Sala coberta sob Quarto (em L) → Lounge → Deck Piscina
    props.push({ t: 'decal', poly: [[15.0, -33.4], [26.2, -33.4], [26.2, -24.2], [15.0, -24.2]], y: 0.032, c: C.brickWalk, look: 'plank', layer: 4 });
    props.push({ t: 'decal', poly: [[26.0, -29.2], [32.6, -29.2], [32.6, -24.5], [26.0, -24.5]], y: 0.032, c: C.brickWalk, look: 'plank', layer: 4 });
    props.push({ t: 'decal', poly: [[6.5, -30.0], [14.8, -30.0], [14.8, -26.2], [6.5, -26.2]], y: 0.032, c: C.brickWalk, look: 'plank', layer: 4 });
    props.push({ t: 'decal', poly: [[-20.8, -29.8], [-3.5, -29.8], [-3.5, -26.6], [-20.8, -26.6]], y: 0.032, c: C.brickWalk, look: 'plank', layer: 4 });

    // ---- 3. OFURÔ CIRCULAR EMBUTIDO NO DECK (centro (3.08, -33.52), V2 f017..f024, f035) ----
    models.push({ src: './assets/maps/mansao2/raid-ofuro.glb', x: 3.08, y: 0, z: -33.52, rot: 0, scale: 1, edges: false, shadow: true });
    // Colisão: muretas altas SE/SO (h=0.78, tiro passa por cima), borda baixa N e abertura S (h=0.34, passáveis)
    for (let i = 0; i < 12; i++) {
      const deg = (i + 0.5) * 30;
      const a = (deg * Math.PI) / 180;
      const isHigh = (deg >= 330 || deg <= 70) || (deg >= 110 && deg <= 210);
      if (!isHigh) continue; // Deixa acessos Norte e Sul livres/baixos para entrar e sair do ofurô
      obx(3.08 + Math.cos(a) * 2.70, 0, -33.52 + Math.sin(a) * 2.70, 0.45, 0.78, 1.45, C.concreteLight, -a, { hide: true });
    }
    // 2 rampas submersas de saída do ofurô (Norte para a faixa seca e Sul para a escultura B09)
    for (const st of [
      ...stairs({ x0: 2.1, z0: -36.1, x1: 4.1, z1: -34.6, y0: -0.58, y1: 0.0, axis: 'z', dir: -1, c: '#294c48', under: 'solid' }),
      ...stairs({ x0: 2.1, z0: -32.4, x1: 4.1, z1: -30.9, y0: -0.58, y1: 0.0, axis: 'z', dir:  1, c: '#294c48', under: 'solid' }),
    ]) { st.hide = true; boxes.push(st); }

    // ---- 4. BAR CIRCULAR DE MADEIRA VERMELHA ((-12.12, -37.84), r=5.28 m, h=3.45 m) ----
    models.push({ src: './assets/maps/mansao2/raid-round-bar.glb', x: -12.12, y: 0, z: -37.84, rot: 0, scale: 1, edges: false, shadow: true });
    for (let i = 0; i < 12; i++) {
      const deg = (i + 0.5) * 30;
      if ((deg >= 190 && deg <= 235) || (deg >= 335 || deg <= 25)) continue;
      const a = (deg * Math.PI) / 180;
      obx(-12.12 + Math.cos(a) * 5.05, 0, -37.84 + Math.sin(a) * 5.05, 0.55, 3.45, 2.65, C.redSlat, -a, { hide: true });
    }
    bx(-13.5, 0, -39.2, -10.7, 1.12, -36.4, C.woodDark, { hide: true });

    // ---- 5. DECK OESTE: GUARDA-SOL, ESPREGUIÇADEIRAS, MURO OESTE E FLOREIRAS EM CASCATA ----
    models.push({ src: './assets/maps/mansao2/raid-umbrella.glb', x: -22.2, y: 0, z: -40.8, rot: 0.2, scale: 1, edges: false, shadow: true });
    models.push({ src: './assets/maps/mansao2/raid-lounger.glb',  x: -22.0, y: 0, z: -41.6, rot: -0.22, scale: 1, edges: false, shadow: true });
    models.push({ src: './assets/maps/mansao2/raid-lounger.glb',  x: -20.5, y: 0, z: -41.2, rot: -0.22, scale: 1, edges: false, shadow: true });
    bx(-23.0, 0, -42.2, -19.6, 0.55, -40.4, C.concreteDark, { hide: true });
    props.push({ t: 'decal', poly: [[-21.2, -38.8], [-19.4, -38.8], [-19.4, -37.8], [-21.2, -37.8]], y: 0.030, c: C.matBlue, layer: 4 });
    bx(-27.55, 0, -46.3, -27.05, 1.15, -33.5, C.concreteLight);
    bx(-27.60, 1.15, -46.3, -27.00, 1.24, -33.5, C.concreteDark);
    bx(-24.0, 0, -26.8, -9.4, 0.95, -24.5, C.concreteLight);
    bx(-24.0, 0.95, -25.2, -9.4, 1.95, -23.0, C.concreteWall);
    obx(-15.6, 0.95, -25.0, 1.9, 0.78, 1.1, '#b69c7c', 0.15, { flat: true });
    obx(-13.4, 0.95, -24.9, 1.6, 0.65, 1.0, '#a3896c', -0.2, { flat: true });
    obx(-18.2, 0.95, -25.1, 1.5, 0.62, 0.95, '#b09778', 0.25, { flat: true });
    models.push({ src: './assets/maps/mansao2/raid-boug-cascade.glb', x: -16.8, y: 2.30, z: -25.15, rot: Math.PI, scale: [1.1, 1.0, 1.0], edges: false, shadow: true });
    models.push({ src: './assets/maps/mansao2/raid-boug-cascade.glb', x: -12.0, y: 2.30, z: -25.15, rot: Math.PI, scale: [1.05, 0.95, 1.0], edges: false, shadow: true });
    models.push({ src: './assets/maps/mansao2/raid-boug-cascade.glb', x: -20.5, y: 2.25, z: -25.15, rot: Math.PI, scale: [0.95, 0.90, 0.95], edges: false, shadow: true });
    addAgave(-19.0, 0.95, -25.8, 0.45);
    addAgave(-13.2, 0.95, -25.8, 0.45);
    addAgave(-10.2, 0.95, -25.8, 0.42);

    // ---- 6. ESCULTURA METÁLICA (B09: centro 3.02, -24.54) + 2 ESCADAS PISCINA→PÁTIO (6+6 = 12 degraus -> y=2.28 m) + FACHADAS B01/B02 ----
    // Pedestal B09 exato de planta.json (X=2.04..4.00, Z=-27.4..-21.68)
    bx(2.04, 0, -27.3, 4.00, 1.15, -21.7, C.concreteLight);
    models.push({ src: './assets/maps/mansao2/raid-sculpture.glb', x: 3.02, y: 0.25, z: -25.4, rot: 0, scale: 1, edges: true, shadow: true });
    bx(2.1, 1.15, -26.3, 3.9, 3.4, -24.5, C.concreteMid, { hide: true });

    // Escada Oeste (X=0.1..2.0, centro 1.05) e Escada Leste (X=4.05..6.35, centro 5.20): 6 + 6 = 12 degraus -> y = 2.28 m!
    boxes.push(...stairs({ x0: 0.1, z0: -26.6, x1: 2.0, z1: -24.3, y0: 0.00, y1: 1.14, axis: 'z', dir: 1, c: C.stairStone, under: 'solid' }));
    bx(0.1, 0, -24.3, 2.0, 1.14, -23.1, C.concreteLight);
    boxes.push(...stairs({ x0: 0.1, z0: -23.1, x1: 2.0, z1: -20.8, y0: 1.14, y1: PATIO_Y, axis: 'z', dir: 1, c: C.stairStone, under: 'solid' }));

    boxes.push(...stairs({ x0: 4.05, z0: -26.6, x1: 6.35, z1: -24.3, y0: 0.00, y1: 1.14, axis: 'z', dir: 1, c: C.stairStone, under: 'solid' }));
    bx(4.05, 0, -24.3, 6.35, 1.14, -23.1, C.concreteLight);
    boxes.push(...stairs({ x0: 4.05, z0: -23.1, x1: 6.35, z1: -20.8, y0: 1.14, y1: PATIO_Y, axis: 'z', dir: 1, c: C.stairStone, under: 'solid' }));
    // Patamar superior do anel do Pátio em y = 2.28 m
    bx(-4.0, 0, -20.8, 8.5, PATIO_Y, -20.0, C.concreteLight);

    // FACHADA B01 (Oeste das escadas, dentro de X=-9.3..-0.68, Z=-26.3..-20.0, V2 f022, f023)
    // Térreo recuado com portas de vidro deslizantes + 2º andar em balanço com ripas e pérgola
    bx(-9.3, 0, -24.6, -0.68, 3.25, -20.0, C.concreteWall);
    props.push({ t: 'pane', z: -24.65, y: 0.1, x0: -8.6, x1: -1.4, h: 2.85, c: '#a6cde0', o: 0.42 });
    for (const mx of [-8.6, -6.2, -3.8, -1.4]) bx(mx - 0.06, 0, -24.72, mx + 0.06, 3.10, -24.58, C.steelDark);
    // 2º andar B01 em balanço até Z=-26.3
    bx(-9.3, 3.15, -26.3, -0.68, 3.45, -20.0, C.concreteLight); // laje balanço
    bx(-9.3, 6.35, -26.3, -0.68, 6.70, -20.0, C.concreteLight); // cobertura balanço
    bx(-9.3, 3.45, -26.3, -8.85, 6.35, -20.0, C.concreteLight); // lateral oeste
    bx(-1.15, 3.45, -26.3, -0.68, 6.35, -20.0, C.concreteLight); // lateral leste (junto escada)
    bx(-5.30, 3.45, -26.2, -4.90, 6.35, -24.6, C.concreteLight); // montante central
    bx(-9.3, 3.45, -24.6, -0.68, 6.35, -20.0, '#787e84');       // fundo interno recuado
    // Janela leste B01 (vidro + guarda-corpo madeira vermelha)
    props.push({ t: 'pane', z: -25.95, y: 3.45, x0: -4.88, x1: -1.17, h: 2.88, c: '#9bc6de', o: 0.36 });
    bx(-4.88, 3.48, -26.02, -1.17, 4.45, -25.92, C.redSlat, { flat: true });
    // Janela oeste B01 (ripas horizontais de madeira marrom-avermelhada)
    for (let y = 3.55; y <= 6.20; y += 0.20) {
      bx(-8.82, y, -26.18, -5.32, y + 0.08, -26.05, C.redSlatTrim, { flat: true });
    }
    // Pérgola B01 no topo (vigas escuras)
    for (let px = -9.1; px <= -0.9; px += 0.65) {
      bx(px - 0.06, 6.68, -26.8, px + 0.06, 6.84, -24.5, C.steelDark, { flat: true });
    }
    bx(-9.2, 6.68, -26.85, -0.8, 6.84, -26.72, C.steelDark, { flat: true });

    // FACHADA B02 (Leste das escadas, dentro de X=6.44..14.92, Z=-26.3..-20.0, V2 f022, f023, f035)
    bx(6.44, 0, -24.6, 14.92, 3.25, -20.0, C.concreteWall);
    props.push({ t: 'pane', z: -24.65, y: 0.1, x0: 7.1, x1: 14.2, h: 2.85, c: '#a6cde0', o: 0.42 });
    for (const mx of [7.1, 9.5, 11.9, 14.2]) bx(mx - 0.06, 0, -24.72, mx + 0.06, 3.10, -24.58, C.steelDark);
    // 2º andar B02 em balanço até Z=-26.3
    bx(6.44, 3.15, -26.3, 14.92, 3.45, -20.0, C.concreteLight);
    bx(6.44, 6.35, -26.3, 14.92, 6.70, -20.0, C.concreteLight);
    bx(6.44, 3.45, -26.3, 6.95, 6.35, -20.0, C.concreteLight);
    bx(14.42, 3.45, -26.3, 14.92, 6.35, -20.0, C.concreteLight);
    bx(10.55, 3.45, -26.2, 10.95, 6.35, -24.6, C.concreteLight);
    bx(6.44, 3.45, -24.6, 14.92, 6.35, -20.0, '#787e84');
    // Janela oeste B02 (próxima escada: vidro + faixa madeira vermelha)
    props.push({ t: 'pane', z: -25.95, y: 3.45, x0: 6.98, x1: 10.52, h: 2.88, c: '#9bc6de', o: 0.36 });
    bx(6.98, 3.48, -26.02, 10.52, 4.45, -25.92, C.redSlat, { flat: true });
    // Janela leste B02 (ripas horizontais de madeira vermelha)
    for (let y = 3.55; y <= 6.20; y += 0.20) {
      bx(10.98, y, -26.18, 14.38, y + 0.08, -26.05, C.redSlatTrim, { flat: true });
    }
    // Pérgola B02 no topo
    for (let px = 6.6; px <= 14.7; px += 0.65) {
      bx(px - 0.06, 6.68, -26.8, px + 0.06, 6.84, -24.5, C.steelDark, { flat: true });
    }
    bx(6.5, 6.68, -26.85, 14.8, 6.84, -26.72, C.steelDark, { flat: true });

    // ---- 7. TÉRREO SOB O QUARTO (layout real de V2 f001..f016 e f044..f058: passagem em L 100% ABERTA!) ----
    // Coluna cilíndrica icônica de concreto em (17.4, -37.2)
    models.push({ src: './assets/maps/mansao2/raid-column.glb', x: 17.4, y: 0, z: -37.2, rot: 0, scale: 1, edges: false, shadow: true });
    bx(16.4, 0, -38.2, 18.4, 3.45, -36.2, C.concreteWall, { hide: true });

    // Lareira externa baixa + chaminé escura vertical (X=14.1..16.0, Z=-32.6..-29.8)
    bx(14.1, 0, -32.6, 16.0, 1.35, -29.8, C.concreteLight);
    bx(14.1, 0.35, -32.1, 14.4, 0.95, -30.3, '#2a2420', { flat: true });
    bx(14.68, 1.35, -31.85, 15.16, 7.80, -31.30, C.steelDark);
    bx(14.72, 1.35, -31.05, 15.10, 7.65, -30.65, '#3b4048');

    // Parede lateral oeste da escada externa + faixa contínua de madeira vermelha sobre a abertura e a escada (V2 f002, f007, f057)
    bx(26.15, 0, -35.8, 26.80, 3.60, -29.0, C.concreteWall);
    bx(26.10, 2.75, -35.8, 26.85, 3.45, -24.2, C.redSlat, { flat: true });
    bx(26.15, 2.65, -29.0, 26.80, 3.60, -24.2, C.concreteWall); // viga superior sobre a entrada da passagem
    // Parede de retorno com a porta vermelha de faixas metálicas (V2 f007, f008, f009) — passagem Z=-29.0..-24.2 100% LIVRE!
    bx(23.80, 0, -29.45, 26.65, 3.60, -29.00, C.concreteWall);

    // Nicho do sofá leste (aberto para o lounge da coluna em V2 f012, f047)
    bx(23.4, 0, -35.8, 24.6, 0.60, -30.2, '#42464c', { hide: true });
    bx(24.5, 0, -35.8, 26.15, 3.60, -30.2, C.concreteWall);
    props.push({ t: 'decal', poly: [[22.1, -35.4], [23.2, -35.4], [23.2, -32.4], [22.1, -32.4]], y: 0.042, c: C.matBlue, layer: 5 });

    // Parede SUL da sala coberta recuada em Z=-24.2..-23.5 (NÃO bloqueia trajeto V2 f008..f011 em Z=-25.5!)
    // Com janela baixa de capim verde (X=18.2..25.8, y=0.76..1.85) vista em V2 f008, f009, f010
    bx(14.92, 0, -24.2, 18.20, 3.60, -23.5, C.concreteWall);
    bx(18.20, 0, -24.2, 25.80, 0.76, -23.5, C.concreteWall);
    bx(18.20, 1.85, -24.2, 25.80, 3.60, -23.5, C.concreteWall);
    props.push({ t: 'pane', z: -24.15, y: 0.76, x0: 18.2, x1: 25.8, h: 1.09, c: '#a6d2ec', o: 0.18 });
    bx(25.80, 0, -24.2, 34.50, 3.60, -23.5, C.concreteWall);
    bx(30.00, 0, -24.2, 34.50, 6.85, -23.5, C.concreteWall);
    // Parede OESTE da sala coberta (face leste de B02 em X=14.3..14.95, Z=-29.6..-24.2) onde ficam os nichos iluminados de V2 f007..f011!
    // Termina em Z=-29.6 deixando Z=-29.6..-36.5 100% ABERTO entre a sala, o lounge e a piscina!
    bx(14.30, 0, -29.6, 14.95, 3.60, -24.2, C.concreteWall);

    // Mureta baixa norte do deck leste + jardineira com pedras e agaves (V2 f047, f052 — tiro passa por cima!)
    segWall([22.4, -43.5], [22.4, -40.3], 0, 1.05, 0.38, C.concreteLight);
    segWall([14.8, -43.6], [22.4, -43.5], 0, 1.05, 0.38, C.concreteLight);
    segWall([22.4, -40.4], [28.0, -40.4], 0, 1.05, 0.38, C.concreteLight);
    bx(15.2, 0, -43.4, 22.1, 0.95, -42.3, C.concreteLight);
    bx(15.4, 0.95, -43.2, 21.9, 1.06, -42.5, C.gravel, { flat: true });
    addAgave(17.2, 1.06, -42.85, 0.34);
    addAgave(19.8, 1.06, -42.85, 0.34);

    // ---- 8. ESCADA EXTERNA FONTE → QUARTO (19 degraus -> y=3.60 m, V2 f007, f057, f062) ----
    boxes.push(...stairs({
      x0: 26.8, z0: -35.6, x1: 30.0, z1: -29.0,
      y0: 0.0, y1: F2, axis: 'z', dir: -1,
      c: C.stairStone, under: 'solid',
    }));
    bx(29.85, 0.8, -35.8, 30.12, 4.4, -35.5, C.concreteLight);

    // ---- 9. QUARTO — 2º ANDAR (X=14.92..29.96, Z=-40.32..-24.20, piso y=3.60, teto y=6.95) ----
    bx(14.92, 3.30, -40.32, 26.75, F2, -24.20, '#d8d4ca');
    bx(26.75, 3.30, -40.32, 30.00, F2, -35.60, '#d8d4ca');
    bx(14.90, 6.85, -40.55, 30.15, 7.30, -24.20, '#dad7ce');
    bx(15.20, 6.76, -40.00, 25.40, 6.86, -31.60, C.woodDark, { flat: true });
    for (const lx of [17.8, 21.8]) for (const lz of [-37.8, -34.2]) {
      bx(lx - 0.55, 6.72, lz - 0.22, lx + 0.55, 6.77, lz + 0.22, C.warmLight, { flat: true });
    }

    // Pisos internos do 2º andar
    props.push({ t: 'decal', poly: [[25.5, -40.1], [29.8, -40.1], [29.8, -35.7], [25.5, -35.7]], y: F2 + 0.008, c: '#c4c0b6', look: 'stone', layer: 1 });
    props.push({ t: 'decal', poly: [[15.1, -40.1], [25.4, -40.1], [25.4, -31.6], [15.1, -31.6]], y: F2 + 0.008, c: '#5c3c2a', look: 'wood', layer: 1 });

    // Paredes do 2º andar
    bx(29.68, F2, -40.32, 30.05, 6.85, -38.60, C.concreteLight);
    // Parede sul do vestíbulo (Z=-35.6, à esquerda em V2 f067, onde fica a porta fechada!)
    bx(25.65, F2, -35.70, 26.95, 6.85, -35.40, C.concreteLight);
    // Parede divisória Vestíbulo ↔ Quarto (X=25.4) com vão largo em Z=-38.4..-35.9 (porta aberta à esquerda em V2 f067)
    bx(25.30, F2, -40.32, 25.65, 6.85, -38.40, C.concreteLight);
    bx(25.30, F2 + 2.50, -38.40, 25.65, 6.85, -35.90, C.concreteLight);
    bx(25.30, F2, -35.90, 25.65, 6.85, -31.20, C.concreteLight);

    // Parede SUL do Quarto (Z=-31.5)
    bx(19.30, F2, -31.70, 25.65, 6.85, -31.25, '#dcd9d0');
    bx(14.92, F2, -31.70, 19.30, 6.85, -31.25, C.woodDark);
    bx(19.65, F2 + 1.25, -31.74, 22.55, F2 + 2.25, -31.70, '#88b490', { flat: true });
    bx(17.55, F2 + 0.72, -31.75, 19.05, F2 + 1.12, -31.70, '#2a2420', { flat: true });
    bx(17.65, F2 + 0.78, -31.76, 18.95, F2 + 1.06, -31.72, '#d8b480', { flat: true });

    // Colisão invisível da Cama King
    bx(19.6, F2, -34.3, 22.6, F2 + 0.65, -31.8, '#d4cbb8', { hide: true });

    // Fachada NORTE panorâmica do Quarto e Vestíbulo (vidro à direita em V2 f067!)
    bx(14.92, F2, -40.42, 29.96, F2 + 0.72, -39.95, '#dcd9d0');
    bx(14.92, 6.50, -40.42, 29.96, 6.85, -39.95, '#dcd9d0');
    bx(20.2, F2 + 0.72, -40.42, 20.55, 6.50, -39.95, C.concreteMid);
    props.push({ t: 'pane', z: -40.18, y: F2 + 0.72, x0: 25.7, x1: 29.6, h: 2.85, c: '#a6d2ec', o: 0.14 });
    props.push({ t: 'pane', z: -40.42, y: F2 + 0.72, x0: 15.2, x1: 25.2, h: 2.85, c: '#a6d2ec', o: 0.14 });

    // Fachada OESTE panorâmica do Quarto
    bx(14.90, F2, -40.32, 15.72, F2 + 0.74, -31.50, '#e2dfd8', { hide: true });
    bx(14.78, 6.50, -40.45, 15.40, 6.85, -31.40, '#dcd9d0');
    props.push({ t: 'pane', x: 14.80, y: F2 + 0.75, z0: -40.10, z1: -34.25, h: 2.80, c: '#a6d2ec', o: 0.18 });

    // Modelos arquitetônicos detalhados
    models.push({ src: './assets/maps/mansao2/raid-bedroom-facade.glb',   x: 0, y: 0, z: 0, rot: 0, scale: 1, edges: false, shadow: true });
    models.push({ src: './assets/maps/mansao2/raid-bedroom-interior.glb', x: 0, y: 0, z: 0, rot: 0, scale: 1, edges: false, shadow: false });
  }

  // ============================================================================
  // 5) FUNDO EXTERNO (palmeiras e horizonte baixo distante — vista aberta N/O!)
  // ============================================================================
  function buildBackdrop() {
    const palms = [
      [34, -39, 12], [42, -41, 13], [52, -39, 11], [62, -33, 12],
      [72, -16, 13], [73, -6, 11],  [72, 4, 12],   [70, 14, 11],
      [42, 24, 12],  [38, 32, 13],  [30, 36, 11],  [18, 42, 12],
      [18, -56, 12], [8, -62, 13],  [-4, -63, 12], [-18, -60, 13], [-31, -48, 12], [-34, -38, 11],
    ];
    for (const [x, z, h] of palms) addPalm(x, z, h);

    // Horizonte baixo e distante de colinas californianas (não tapa a vista aberta ao Norte/Oeste!)
    const lowRidge = (cx, cz, w, h, d, c, rot) => {
      obx(cx, -4, cz, w, h, d, c, rot, { flat: true });
    };
    lowRidge(-40, -185, 95, 13, 30, '#adb7bc', 0.12);
    lowRidge( 45, -190, 90, 12, 28, '#b4bdc1', -0.08);
    lowRidge(135, -120, 75, 15, 30, '#b5b8b4', 0.25);
    lowRidge(135,   25, 80, 16, 32, '#bab9b0', -0.15);
  }

  buildBase();
  buildFonte();
  buildGaragem();
  buildAcademia();
  buildCaminhoDeAcesso();
  buildPiscinaEQuarto();

  // ============================================================================
  // 6) PÁTIO CENTRAL R3 · CRUZ REBAIXADA INTEGRADA (55,4 x 31,0 m, proporção 1,79:1)
  //    Encostado nas linhas rosa: Norte em Z=-20,0 (fachadas B01/B02 e Escadas da Piscina)
  //    e Leste em X=+23,0 (Escada do Túnel / spawn e terraço da Escada da Fonte).
  //    Cruz centrada no retângulo (crossX=-5,0, crossZ=-4,2), 100% simétrica nos dois eixos.
  //    Paredes finas 0,30 m com topo em +6,70 m (alinhado a B01/B02).
  // ============================================================================
  function buildPatioCentralR3() {
    const inX0 = -32.70, inX1 = 22.70;     // 55,40 m (Leste-Oeste)
    const inZ0 = -19.70, inZ1 = 11.30;     // 31,00 m (Norte-Sul) -> proporção 1,79:1
    const WALL_T = 0.30;
    const outX0 = +(inX0 - WALL_T).toFixed(2), outX1 = +(inX1 + WALL_T).toFixed(2); // -33.00 .. +23.00
    const outZ0 = +(inZ0 - WALL_T).toFixed(2), outZ1 = +(inZ1 + WALL_T).toFixed(2); // -20.00 .. +11.60
    const crossX = +((inX0 + inX1) / 2).toFixed(2); // -5,00
    const crossZ = +((inZ0 + inZ1) / 2).toFixed(2); // -4,20
    const y0 = 2.66;
    const yLow = 1.90;                     // 0,76 m abaixo (4 espelhos de 0,19 m)
    const DECK_T = 0.06;
    const WALL_TOP = 6.70;                 // 4,04 m acima do deck, alinhado à cobertura de B01/B02 (+6,70 m)
    const OPEN_H = 3.34;                   // 2,66 .. 6,00 m livre
    const SLIT_Y0 = 6.18, SLIT_Y1 = 6.50;  // rasgo horizontal de vidro (vidro das fachadas B01/B02)
    const TREAD = 0.50, RISE = 0.19;
    const A = 4.50;                        // meia-largura dos braços (braços de 9,0 m)
    const endW = 5.60;                     // largura das escadas de ponta (= abertura central L/O)
    const latLen = 5.00;                   // largura das escadas laterais
    const stDepth = 3 * TREAD;             // 1,50 m (3 degraus internos + 4º espelho no deck)
    const deckRim = 0.50;                  // faixa de deck atrás das escadas de ponta
    const DECK_SIDE = C.brickDark, DECK_TOP = C.brickWalk;
    const STEP_COL = C.stairStone;
    const GLASS_B = '#a6cde0';
    const POOL_STONE = '#7f858b';

    // Aberturas simétricas:
    // - Norte & Sul: 2 vãos de 6,90 m centrados em crossX ± 7,95 (Leste X=-0.50..+6.40 = Escadas da Piscina; Oeste X=-16.40..-9.50)
    // - Leste & Oeste: vão central de 5,60 m (crossZ, Z=-7.00..-1.40 = Escada da Fonte) + 2 vãos laterais de 5,00 m
    //   em crossZ ± 12,60 (Sul Z=+5.90..+10.90 = Escada do Túnel / spawn; Norte Z=-19.30..-14.30)
    const nsOpenings = [
      { a: crossX - 7.95 - 3.45, b: crossX - 7.95 + 3.45, recessed: false }, // [-16.40 .. -9.50]
      { a: crossX + 7.95 - 3.45, b: crossX + 7.95 + 3.45, recessed: false }, // [ -0.50 .. +6.40]
    ];
    const ewOpenings = [
      { a: crossZ - 12.60 - 2.50, b: crossZ - 12.60 + 2.50, recessed: true  }, // [-19.30 .. -14.30]
      { a: crossZ - 2.80,         b: crossZ + 2.80,         recessed: false }, // [ -7.00 ..  -1.40]
      { a: crossZ + 12.60 - 2.50, b: crossZ + 12.60 + 2.50, recessed: true  }, // [ +5.90 .. +10.90]
    ];

    // ---- ENVOLTÓRIA: 4 paredes finas de 0,30 m com recortes retos simétricos ----
    const sides = [
      { axis: 'N', a0: outZ0, a1: inZ0, L0: outX0, L1: outX1, ops: nsOpenings },
      { axis: 'S', a0: inZ1,  a1: outZ1, L0: outX0, L1: outX1, ops: nsOpenings },
      { axis: 'W', a0: outX0, a1: inX0, L0: inZ0,  L1: inZ1,  ops: ewOpenings },
      { axis: 'E', a0: inX1,  a1: outX1, L0: inZ0,  L1: inZ1,  ops: ewOpenings },
    ];
    for (const s of sides) {
      const ns = s.axis === 'N' || s.axis === 'S';
      const pbox = (l0, ya, l1, yb, col, extra) => ns
        ? bx(l0, ya, s.a0, l1, yb, s.a1, col, extra)
        : bx(s.a0, ya, l0, s.a1, yb, l1, col, extra);

      let cur = s.L0;
      for (const op of s.ops) {
        if (op.a > cur + 0.01) {
          pbox(cur, 0, op.a, y0 - DECK_T, C.concreteLight);
          pbox(cur, y0 - DECK_T, op.a, WALL_TOP, C.concreteWall);
        }
        // Verga sobre a saída (6.00 .. 6.70)
        pbox(op.a, y0 + OPEN_H, op.b, WALL_TOP, C.concreteWall);
        // Soleira: nos vãos não-recuados fica em +2,66 m; nos vãos laterais L/O o degrau +2,47 ocupa o vão
        if (!op.recessed) {
          pbox(op.a, 0, op.b, y0 - DECK_T, C.concreteLight);
          pbox(op.a, y0 - DECK_T, op.b, y0, DECK_TOP, { flat: true });
        }
        cur = op.b;
      }
      if (s.L1 > cur + 0.01) {
        pbox(cur, 0, s.L1, y0 - DECK_T, C.concreteLight);
        pbox(cur, y0 - DECK_T, s.L1, WALL_TOP, C.concreteWall);
      }

      // Rasgo horizontal de vidro na face interna (+6.18 .. +6.50)
      if (ns) {
        const zi = s.axis === 'N' ? s.a1 : s.a0;
        const d = s.axis === 'N' ? 1 : -1;
        const za = Math.min(zi, zi + d * 0.04), zb = Math.max(zi, zi + d * 0.04);
        bx(inX0, SLIT_Y0, za, inX1, SLIT_Y1, zb, GLASS_B, { flat: true });
      } else {
        const xi = s.axis === 'W' ? s.a1 : s.a0;
        const d = s.axis === 'W' ? 1 : -1;
        const xa = Math.min(xi, xi + d * 0.04), xb = Math.max(xi, xi + d * 0.04);
        bx(xa, SLIT_Y0, inZ0, xb, SLIT_Y1, inZ1, GLASS_B, { flat: true });
      }
    }

    // ---- PISO REBAIXADO DA CRUZ (+1,90 m, pedra cinza do deck da piscina) ----
    bx(inX0, 0, inZ0, inX1, yLow, inZ1, POOL_STONE);

    // ---- 4 PLATAFORMAS DE CANTO + FAIXAS DE DECK (+2,66 m, madeira vermelha com testeira) ----
    const addDeckRect = (x0, z0, x1, z1) => {
      if (x1 - x0 <= 0.01 || z1 - z0 <= 0.01) return;
      bx(x0, yLow, z0, x1, y0 - DECK_T, z1, DECK_SIDE);
      bx(x0, y0 - DECK_T, z0, x1, y0, z1, DECK_TOP, { flat: true });
    };
    // Recuo de 0,20 m dentro dos 4 vãos laterais L/O para acomodar o degrau de ligação (+2,47 m, 0,50 m de pisada)
    const REC = 0.20;
    const zN0 = ewOpenings[0].a, zN1 = ewOpenings[0].b; // -19.30 .. -14.30
    const zS0 = ewOpenings[2].a, zS1 = ewOpenings[2].b; //  +5.90 .. +10.90
    // NO (X = inX0 .. crossX-A, Z = inZ0 .. crossZ-A) com recorte em X = inX0..inX0+REC, Z = zN0..zN1
    addDeckRect(inX0 + REC, inZ0, crossX - A, crossZ - A);
    addDeckRect(inX0, inZ0, inX0 + REC, zN0);
    addDeckRect(inX0, zN1,  inX0 + REC, crossZ - A);
    // NE (X = crossX+A .. inX1, Z = inZ0 .. crossZ-A) com recorte em X = inX1-REC..inX1, Z = zN0..zN1
    addDeckRect(crossX + A, inZ0, inX1 - REC, crossZ - A);
    addDeckRect(inX1 - REC, inZ0, inX1, zN0);
    addDeckRect(inX1 - REC, zN1,  inX1, crossZ - A);
    // SO (X = inX0 .. crossX-A, Z = crossZ+A .. inZ1) com recorte em X = inX0..inX0+REC, Z = zS0..zS1
    addDeckRect(inX0 + REC, crossZ + A, crossX - A, inZ1);
    addDeckRect(inX0, crossZ + A, inX0 + REC, zS0);
    addDeckRect(inX0, zS1,        inX0 + REC, inZ1);
    // SE (X = crossX+A .. inX1, Z = crossZ+A .. inZ1) com recorte em X = inX1-REC..inX1, Z = zS0..zS1
    addDeckRect(crossX + A, crossZ + A, inX1 - REC, inZ1);
    addDeckRect(inX1 - REC, crossZ + A, inX1, zS0);
    addDeckRect(inX1 - REC, zS1,        inX1, inZ1);

    // Faixas de deck junto às 4 paredes nos braços (0,50 m atrás + abas laterais ao lado das escadas de ponta)
    // Norte
    addDeckRect(crossX - A, inZ0, crossX + A, inZ0 + deckRim);
    addDeckRect(crossX - A, inZ0 + deckRim, crossX - endW / 2, inZ0 + deckRim + stDepth);
    addDeckRect(crossX + endW / 2, inZ0 + deckRim, crossX + A, inZ0 + deckRim + stDepth);
    // Sul
    addDeckRect(crossX - A, inZ1 - deckRim, crossX + A, inZ1);
    addDeckRect(crossX - A, inZ1 - deckRim - stDepth, crossX - endW / 2, inZ1 - deckRim);
    addDeckRect(crossX + endW / 2, inZ1 - deckRim - stDepth, crossX + A, inZ1 - deckRim);
    // Oeste
    addDeckRect(inX0, crossZ - A, inX0 + deckRim, crossZ + A);
    addDeckRect(inX0 + deckRim, crossZ - A, inX0 + deckRim + stDepth, crossZ - endW / 2);
    addDeckRect(inX0 + deckRim, crossZ + endW / 2, inX0 + deckRim + stDepth, crossZ + A);
    // Leste
    addDeckRect(inX1 - deckRim, crossZ - A, inX1, crossZ + A);
    addDeckRect(inX1 - deckRim - stDepth, crossZ - A, inX1 - deckRim, crossZ - endW / 2);
    addDeckRect(inX1 - deckRim - stDepth, crossZ + endW / 2, inX1 - deckRim, crossZ + A);

    // ---- 4 ESCADAS DE PONTA (5,60 m de largura, 4 espelhos de 0,19 m) ----
    for (let k = 0; k < 3; k++) {
      const top = +(yLow + RISE * (k + 1)).toFixed(3);
      const col = STEP_COL;
      // Norte
      const zn1 = inZ0 + deckRim + stDepth - k * TREAD;
      const zn0 = zn1 - TREAD;
      bx(crossX - endW / 2, yLow, zn0, crossX + endW / 2, top, zn1, col, { stair: true });
      // Sul
      const zs0 = inZ1 - deckRim - stDepth + k * TREAD;
      const zs1 = zs0 + TREAD;
      bx(crossX - endW / 2, yLow, zs0, crossX + endW / 2, top, zs1, col, { stair: true });
      // Oeste
      const xw1 = inX0 + deckRim + stDepth - k * TREAD;
      const xw0 = xw1 - TREAD;
      bx(xw0, yLow, crossZ - endW / 2, xw1, top, crossZ + endW / 2, col, { stair: true });
      // Leste
      const xe0 = inX1 - deckRim - stDepth + k * TREAD;
      const xe1 = xe0 + TREAD;
      bx(xe0, yLow, crossZ - endW / 2, xe1, top, crossZ + endW / 2, col, { stair: true });
    }

    // ---- 12 ESCADAS LATERAIS (5,0 m de largura), 100% simétricas nos dois eixos ----
    // Braços N/S (trecho livre 9,0 m): 1 par por braço em crossZ ± 9,00 (-13,20 e +4,80)
    // Braços O/L (trecho livre 21,2 m): 2 pares por braço em crossX ± 10,60 e crossX ± 19,60
    const latX = [crossX - 19.60, crossX - 10.60, crossX + 10.60, crossX + 19.60];
    const latZ = [crossZ - 9.00, crossZ + 9.00];
    for (let k = 0; k < 3; k++) {
      const top = +(y0 - RISE * (k + 1)).toFixed(3);
      const col = STEP_COL;
      for (const xc of latX) {
        const xa = xc - latLen / 2, xb = xc + latLen / 2;
        const zn0 = crossZ - A + k * TREAD, zn1 = zn0 + TREAD;
        bx(xa, yLow, zn0, xb, top, zn1, col, { stair: true });
        const zs1 = crossZ + A - k * TREAD, zs0 = zs1 - TREAD;
        bx(xa, yLow, zs0, xb, top, zs1, col, { stair: true });
      }
      for (const zc of latZ) {
        const za = zc - latLen / 2, zb = zc + latLen / 2;
        const xw0 = crossX - A + k * TREAD, xw1 = xw0 + TREAD;
        bx(xw0, yLow, za, xw1, top, zb, col, { stair: true });
        const xe1 = crossX + A - k * TREAD, xe0 = xe1 - TREAD;
        bx(xe0, yLow, za, xe1, top, zb, col, { stair: true });
      }
    }

    // ---- ÁRVORE CENTRAL (tronco com colisão, copa verde + flores de buganvília) ----
    models.push({
      src: './assets/maps/mansao2/mansao2-ipe.glb',
      x: crossX, y: yLow, z: crossZ,
      rot: 0, scale: 1, edges: false, shadow: true,
    });
    bx(crossX - 0.38, yLow, crossZ - 0.38, crossX + 0.38, yLow + 3.4, crossZ + 0.38, C.palmTrunk, { hide: true });

    // ---- DEGRAUS DE LIGAÇÃO (+2,28 m -> +2,47 m -> +2,66 m) EM TODAS AS 10 ABERTURAS ----
    // Norte & Sul (0,45 m de pisada externa; deixa 0,35 m livres no patamar das Escadas da Piscina em Z=-20.8..-20.45)
    for (const op of nsOpenings) {
      bx(op.a, 2.28, outZ0 - 0.45, op.b, 2.47, outZ0, STEP_COL, { stair: true }); // Norte
      bx(op.a, 2.28, outZ1, op.b, 2.47, outZ1 + 0.45, STEP_COL, { stair: true }); // Sul
    }
    // Leste & Oeste: central externo (0,50 m) + laterais recuados na soleira (0,50 m = parede 0,30 + 0,20 interno)
    {
      const mid = ewOpenings[1];
      bx(outX1, 2.28, mid.a, outX1 + TREAD, 2.47, mid.b, STEP_COL, { stair: true }); // Leste central
      bx(outX0 - TREAD, 2.28, mid.a, outX0, 2.47, mid.b, STEP_COL, { stair: true }); // Oeste central
      for (const op of [ewOpenings[0], ewOpenings[2]]) {
        bx(inX1 - REC, 0, op.a, outX1, 2.47, op.b, STEP_COL, { stair: true });       // Leste lateral (encosta direto na Escada do Túnel!)
        bx(outX0, 0, op.a, inX0 + REC, 2.47, op.b, STEP_COL, { stair: true });       // Oeste lateral (espelho)
      }
    }

    // ---- PISOS EXTERNOS (+2,28 m) — SEM CORREDORES SOBRANDO ----
    // Leste: terraço contínuo até o muro da Fonte (X=29.96), preservando o vão da Escada do Túnel (X=23..28.8, Z=7.35..9.45)
    bx(outX1, 0, outZ0, 29.96, 2.28, 7.35, C.concreteLight);
    bx(outX1, 0, 9.45,  28.80, 2.28, 20.2, C.concreteLight);
    // Norte: parede já encosta em B01/B02 (Z=-20,0); só um terraço limpo fora da abertura NO até as floreiras da piscina
    bx(-17.0, 0, -23.0, -9.3, 2.28, outZ0, C.concreteLight);
    // Sul: liga as duas saídas sul ao asfalto da Entrada Circular / Topo da Rampa (Z=+27.0) + pisos até o limite sul
    bx(outX0, 0, outZ1, 16.5, 2.28, 27.0, C.concreteLight);
    bx(16.5,  0, outZ1, outX1, 2.28, 22.5, C.concreteLight);
    bx(-36.5, 0, 27.0, -14.0, 2.28, 37.5, C.concreteLight);
    bx(-14.0, 0, 44.0,  21.5, 2.28, 50.3, C.concreteLight);
    // Oeste: piso contínuo em +2,28 m até o limite oeste
    bx(-65.5, 0, outZ0, outX0, 2.28, 27.0, C.concreteLight);

    // ---- DETALHE VISUAL: tábuas do deck, piso de pedra dos braços e caminhos (só visual) ----
    models.push({
      src: './assets/maps/mansao2/mansao2-patio-clima.glb',
      x: 0, y: 0, z: 0,
      rot: 0, scale: 1, edges: false, shadow: true,
    });

    // ---- BUGANVÍLIAS DA MANSÃO pendendo do topo das paredes internas (simétricas) ----
    const bY = WALL_TOP - 0.05;
    for (const dx of [-18.5, 0, 18.5]) {
      addBoug(crossX + dx, bY, inZ0 + 0.02, 0, [1.15, 1.15, 0.95]);            // Norte
      addBoug(crossX + dx, bY, inZ1 - 0.02, Math.PI, [1.15, 1.15, 0.95]);      // Sul
    }
    for (const dz of [-6.2, 6.2]) {
      addBoug(inX0 + 0.02, bY, crossZ + dz, Math.PI / 2, [1.15, 1.15, 0.95]);  // Oeste
      addBoug(inX1 - 0.02, bY, crossZ + dz, -Math.PI / 2, [1.15, 1.15, 0.95]); // Leste
    }
  }
  buildBackdrop();
  buildPatioCentralR3();

  waypoints.push(
    [31.5, 0, -31.0], [40.0, 0, -31.2], [46.5, 0, -31.5], [52.5, 0, -30.5],
    [56.5, 0, -23.0], [59.5, 0, -19.0], [57.4, 0, -9.2],  [52.0, 0, -5.0],
    [53.5, 0, 8.2],   [47.0, 0, 11.5],  [41.0, 0, 11.5],  [36.5, 0, 11.6],
    [32.5, rampY(32.5, 11.6), 11.6], [32.3, rampY(32.3, 18.0), 18.0], [29.0, rampY(29.0, 25.5), 25.5], [16.0, 2.28, 28.0], [33.0, 0, 4.0],
    [43.5, 0, 2.5],   [44.5, 0, -5.0],  [38.5, 0, -6.5],  [30.5, 2.28, -7.2],
    [45.8, 0, -16.5],
    [28.0, 0, -30.5], [22.0, 0, -30.0], [13.5, 0, -34.0], [5.0, 0, -37.0],
    [1.0, -0.65, -40.0], [10.0, -0.65, -41.5], [-4.0, 0, -31.0], [-18.5, 0, -35.0],
    [28.2, 3.6, -39.0], [22.0, 3.6, -37.0], [17.0, 3.6, -36.5],
    // Pátio Central R3 integrado (55,4 x 31,0 m, centro cruz -5.0, -4.2)
    [2.95, 2.66, -19.85], [-12.95, 2.66, -19.85], [2.95, 2.66, 11.45], [-12.95, 2.66, 11.45],
    [22.85, 2.66, -4.2],  [22.75, 2.47, 8.4],     [-32.85, 2.66, -4.2],
    [-5.0, 1.90, -14.0],  [-5.0, 1.90, 6.0],      [10.0, 1.90, -4.2],   [-20.0, 1.90, -4.2],
    [10.0, 2.66, -14.0],  [10.0, 2.66, 6.0],      [-20.0, 2.66, -14.0], [-20.0, 2.66, 6.0],
  );

  MAPS.push({
    id: 'mansao2',
    name: 'Mansão do Bacon 2',
    desc: 'Mansão moderna original na colina com garagem panorâmica, fonte, academia, acesso em rampa, piscina de borda infinita, ofurô, bar circular e quarto no 2º andar — base para as novas áreas autorais.',
    fall: {
      y: -12,
      basins: [[-18.8, -48.4, 15.2, -29.6, -0.65], [0.0, -37.2, 6.2, -30.0, -0.58]],
      cuts: [[-18.8, -48.4, 15.2, -29.6], [0.0, -37.2, 6.2, -30.0]],
    },
    heavy: true,
    mergeModelParts: true,
    noShotBounds: true,
    flatSteps: true,
    flatThin: 0.25,
    cheapBevel: true,
    size: [66, 51],
    bounds: {
      minX: -65.48, maxX: 65.48,
      minZ: -50.32, maxZ: 50.32,
      outline: OUTLINE,
    },
    wallH: 0.01,
    wallColor: ['#172833', '#172833'],
    style: {
      ground: 'concrete',
      groundColor: '#9e9784',
      outside: '#9c967e',
      outsideLook: 'dirt',
      tiles: false,
      wall: 'concrete',
      gray: 'concrete',
      paint: 'plaster',
      wood: 'wood',
      boxes: {
        ad473a: 'plank',
        '7d2e24': 'plank',
        '8c4235': 'plank',
        '682d23': 'plank',
        '4f2e1e': 'wood',
        '889566': 'plaster',
        '9c9b76': 'plaster',
        a32828: 'metal',
        '2a2f36': 'metal',
        e8dcc6: 'plaster',
        '9e6a3a': 'plank',
        c9c2b4: 'stone',
        e4ddd0: 'concrete',
        ece6da: 'concrete',
        dfd8ca: 'concrete',
        '1b232a': 'metal',
      },
    },
    palette: DAY({
      sky: '#8bc3ee',
      fog: '#cce0f0',
      ground: '#9e9784',
      hemi: ['#fffdf8', '#c8c0b0', 1.55],
      lights: [],
    }),
    ...fin(boxes),
    props,
    models,
    waypoints,
    spawns: [
      [32.0, -30.5],
      [44.5, -5.0],
      [57.4, -9.2],
      [42.0, 11.4],
      [32.3, 16.5, rampY(32.3, 16.5) + 0.05],
    ],
    pickups: [
      ['ammo', 57.4, -9.2],
      ['health', 45.2, -16.5],
      ['grenade', 32.3, 14.0, rampY(32.3, 14.0)],
    ],
    showcase: [44.5, 0, -5.0],
    view: [45, 72, -5, 0, -1.56],
  });
}

