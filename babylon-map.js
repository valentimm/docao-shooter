import { terrain } from './shared/structures.js';

// ============================================================
//  Templo do Torrezão (id: babylon · réplica 1:1 área por área)
//  Escala aprovada: 0,03743 m/px (base 0,03434 × 1,09)
//  Dimensões jogáveis: 62,62 m (L–O) × 53,45 m (N–S), área 2.804 m²
//  Origem (0, 0) no centro do Altar: +X Leste, -X Oeste, -Z Norte, +Z Sul, +Y Cima
//  Organizado por área:
//    - BASE: contorno jogável completo (50 vértices com recortes)
//    - ÁREA 01 (CAMINHÃO — lado leste): chão texturizado + trilhos de pedra,
//      caminhão militar GAZ-66 entrável (GLB + colisão invisível),
//      contêiner bege + caixa verde-oliva nervurada, 3 caçambas na fachada,
//      muros de tijolo em ruína do perímetro leste, fachada leste do Templo Central
//      com pilastras/nichos/arco redondo (GLB) e Escada Leste do Altar.
// ============================================================

const OUTLINE = [[-1.46,25.98],[-1.38,25.23],[1.53,25.19],[1.68,26.61],[3.89,26.61],[4.08,25.19],[16.69,25.19],[16.73,22.42],[16.96,22.27],[24.85,20.92],[24.97,21.82],[25.23,22.16],[26.5,22.16],[26.61,21.78],[31.1,20.66],[32.6,20.62],[32.56,17.22],[31.18,17.18],[31.14,15.08],[30.09,13.21],[30.17,12.39],[31.14,12.24],[31.14,6.33],[32.6,6.18],[32.56,3.29],[31.82,3.22],[31.78,-2.73],[32.6,-2.88],[32.6,-5.76],[31.14,-5.84],[31.14,-11.87],[25.04,-11.9],[24.29,-15.16],[21.52,-20.1],[18.27,-22.35],[6.89,-25.04],[-4.08,-26.84],[-11.94,-26.84],[-11.94,-25.53],[-12.13,-25.38],[-16.69,-25.19],[-16.73,-22.42],[-16.96,-22.27],[-24.85,-20.92],[-24.97,-21.82],[-25.23,-22.16],[-26.5,-22.16],[-26.61,-21.78],[-31.1,-20.66],[-32.6,-20.62],[-32.56,-17.22],[-31.18,-17.18],[-31.14,-15.08],[-30.09,-13.21],[-30.17,-12.39],[-31.14,-12.24],[-31.14,-6.33],[-32.6,-6.18],[-32.56,-3.29],[-31.82,-3.22],[-31.78,2.73],[-32.6,2.88],[-32.6,5.76],[-31.14,5.84],[-31.14,11.87],[-25.04,11.9],[-24.29,15.16],[-21.52,20.1],[-18.27,22.35],[-6.89,25.04],[-4.2,25.85]];
// Variante ESPELHO: metade leste do contorno do Mac + espelho exato dela em x = 0 (emendas em x = 0 no sul e no norte).
const OUTLINE_ESPELHO = [[0.0,25.211],[1.53,25.19],[1.68,26.61],[3.89,26.61],[4.08,25.19],[16.69,25.19],[16.73,22.42],[16.96,22.27],[24.85,20.92],[24.97,21.82],[25.23,22.16],[26.5,22.16],[26.61,21.78],[31.1,20.66],[32.6,20.62],[32.56,17.22],[31.18,17.18],[31.14,15.08],[30.09,13.21],[30.17,12.39],[31.14,12.24],[31.14,6.33],[32.6,6.18],[32.56,3.29],[31.82,3.22],[31.78,-2.73],[32.6,-2.88],[32.6,-5.76],[31.14,-5.84],[31.14,-11.87],[25.04,-11.9],[24.29,-15.16],[21.52,-20.1],[18.27,-22.35],[6.89,-25.04],[0.0,-26.171],[-6.89,-25.04],[-18.27,-22.35],[-21.52,-20.1],[-24.29,-15.16],[-25.04,-11.9],[-31.14,-11.87],[-31.14,-5.84],[-32.6,-5.76],[-32.6,-2.88],[-31.78,-2.73],[-31.82,3.22],[-32.56,3.29],[-32.6,6.18],[-31.14,6.33],[-31.14,12.24],[-30.17,12.39],[-30.09,13.21],[-31.14,15.08],[-31.18,17.18],[-32.56,17.22],[-32.6,20.62],[-31.1,20.66],[-26.61,21.78],[-26.5,22.16],[-25.23,22.16],[-24.97,21.82],[-24.85,20.92],[-16.96,22.27],[-16.73,22.42],[-16.69,25.19],[-4.08,25.19],[-3.89,26.61],[-1.68,26.61],[-1.53,25.19]];

// Paleta terrosa mesopotâmica (menos lavada, fiel às capturas e vídeos)
const C = {
  // Chão e superfícies
  ground: '#947252',
  outside: '#85674a',
  stoneTrack: '#8b867b',
  stoneTrackDark: '#736e64',
  trackSlot: '#4c473f',
  plank: '#765b3f',
  plankDark: '#5e4730',

  // Templo e muros de tijolo antigo (textura 'brick' / 'plaster' / 'stone' via style.boxes)
  brick: '#a59582',
  brickMid: '#948573',
  brickDark: '#817362',
  brickPerimeter: '#7b6553',
  brickPerimDark: '#685444',
  plaster: '#b89d79',
  plasterDark: '#9e8462',
  stairStone: '#bfa988',
  stairRiser: '#a18b6c',
  timber: '#463727',
  timberDark: '#33271b',
  clayPot: '#b37a4c',

  // Coberturas do pátio
  contBeige: '#bfb59c',
  contBeigeTrim: '#948972',
  contBase: '#69533a',
  crateOlive: '#50553b',
  crateOliveDark: '#3e422d',
  pallet: '#7c6246',
  palletDark: '#5b452f',
  binBlue: '#2f4c68',
  binGreen: '#3c543b',
  binLid: '#343632',
  // Adobe caiado (variante ADOBE)
  adobePlaster: '#ddd2be',
  adobePlasterWarm: '#d0c3ac',
};

export function addBabylon(MAPS, { B, R, fin, DAY }) {
  // Seletor de variante da metade oeste ('A' | 'B' | 'C')
  // Pode ser escolhido via ?oeste=A|B|C na URL, globalThis.__OESTE_VARIANTE__, ou env OESTE_VARIANTE.
  const OESTE_VARIANTE = (() => {
    try {
      if (typeof location !== 'undefined' && location.search) {
        const q = new URLSearchParams(location.search).get('oeste');
        if (q && ['A', 'B', 'C', 'ESPELHO', 'ADOBE'].includes(q.toUpperCase())) return q.toUpperCase();
      }
    } catch {}
    if (typeof globalThis !== 'undefined' && globalThis.__OESTE_VARIANTE__) {
      const g = String(globalThis.__OESTE_VARIANTE__).toUpperCase();
      if (['A', 'B', 'C', 'ESPELHO', 'ADOBE'].includes(g)) return g;
    }
    if (typeof process !== 'undefined' && process.env && process.env.OESTE_VARIANTE) {
      const e = String(process.env.OESTE_VARIANTE).toUpperCase();
      if (['A', 'B', 'C', 'ESPELHO', 'ADOBE'].includes(e)) return e;
    }
    return 'ADOBE';
  })();
  const IS_MIRROR = OESTE_VARIANTE === 'ESPELHO' || OESTE_VARIANTE === 'ADOBE';
  let westCuts = [];
  let westBasins = [];
  const boxes = [];
  const props = [];
  const waypoints = [];

  // Helper de caixa: bx(x0, y0, z0, x1, y1, z1, cor, extra)
  const bx = (x0, y0, z0, x1, y1, z1, c, extra) => {
    const o = B(x0, z0, x1, z1, y1 - y0, c, y0);
    if (extra) Object.assign(o, extra);
    boxes.push(o);
    return o;
  };
  // Helper de caixa de colisão invisível (para geometria curva/orgânica no GLB)
  const col = (x0, y0, z0, x1, y1, z1, extra) => {
    const o = B(x0, z0, x1, z1, y1 - y0, C.brick, y0);
    o.hide = true;
    if (extra) Object.assign(o, extra);
    boxes.push(o);
    return o;
  };

  // ============================================================
  // 1. ÁREA 01: CAMINHÃO — CHÃO E TRILHOS DE PEDRA
  // ============================================================
  function buildTruckGround() {
    // Canaleta / trilho de pedra N–S (x = 13.75..15.10, largura realista 1,35 m, recebe sombra + textura stone)
    props.push({ t: 'decal', x0: 13.75, z0: -12.0, x1: 14.35, z1: 12.0, c: C.stoneTrack, look: 'stone', y: 0.024, layer: 2 });
    props.push({ t: 'decal', x0: 14.35, z0: -12.0, x1: 14.50, z1: 12.0, c: C.trackSlot, look: 'concrete', y: 0.022, layer: 2 });
    props.push({ t: 'decal', x0: 14.50, z0: -12.0, x1: 15.10, z1: 12.0, c: C.stoneTrack, look: 'stone', y: 0.024, layer: 2 });

    // Ramal L–O saindo do Arco Leste (x = 9.75..24.80, z = -0.68..+0.68, largura 1,36 m)
    props.push({ t: 'decal', x0: 9.75, z0: -0.68, x1: 24.80, z1: -0.07, c: C.stoneTrack, look: 'stone', y: 0.028, layer: 3 });
    props.push({ t: 'decal', x0: 9.75, z0: -0.07, x1: 24.80, z1: 0.07, c: C.trackSlot, look: 'concrete', y: 0.026, layer: 3 });
    props.push({ t: 'decal', x0: 9.75, z0: 0.07, x1: 24.80, z1: 0.68, c: C.stoneTrack, look: 'stone', y: 0.028, layer: 3 });

    // Pranchas de madeira desgastadas na ponta leste do ramal (babylon-truck.jpg canto inferior direito)
    bx(22.50, 0.00, -0.95, 23.55, 0.045, 0.95, C.plank, { ry: 0.08 });
    bx(23.85, 0.00, -0.98, 24.95, 0.045, 0.98, C.plankDark, { ry: -0.06 });

    // Base de tijolos quebrados texturizados no pátio sul (sutil, integrado ao chão)
    props.push({ t: 'decal', x0: 15.8, z0: 1.4, x1: 21.4, z1: 4.6, c: '#a27c5a', look: 'brick', y: 0.015, layer: 1 });
    props.push({ t: 'decal', x0: 16.0, z0: -10.8, x1: 22.8, z1: -6.2, c: '#967252', look: 'dirt', y: 0.014, layer: 1 });
    // Manchas suaves de grama seca texturizada (look: 'grass', baixo contraste, sem polígonos chapados)
    const softGrass = [
      [15.4, -1.8, 3.2, 2.2, 0.28], [13.5, 4.2, 3.6, 2.4, -0.35], [14.8, 8.8, 3.0, 2.1, 0.42],
      [25.6, -11.5, 2.6, 2.0, -0.25], [27.0, -6.2, 2.4, 2.6, 0.18], [26.8, 2.4, 2.8, 2.5, -0.30],
      [21.5, 9.2, 3.4, 2.2, 0.22], [17.4, -13.2, 2.8, 2.0, -0.40], [13.2, -10.6, 2.5, 1.9, 0.32],
    ];
    for (let i = 0; i < softGrass.length; i++) {
      const [gx, gz, gw, gd, rot] = softGrass[i];
      props.push({
        t: 'decal', x0: gx - gw / 2, z0: gz - gd / 2, x1: gx + gw / 2, z1: gz + gd / 2,
        c: i % 2 === 0 ? '#877558' : '#827155', look: 'grass', rot, y: 0.013, layer: 1,
      });
    }
  }

  // ============================================================
  // 2. ÁREA 01: CAMINHÃO MILITAR GAZ-66 (Colisão invisível — visual no GLB!)
  //    Posição re-medida no tac map: x = 18.45..24.55 (6,10 m), z = -5.75..-3.45 (2,30 m)
  // ============================================================
  function buildTruckCollision() {
    const zMin = -5.30, zMax = -3.20;
    // Cabine sólida (5,45 × 2,10 m medido no tac map)
    col(18.55, 0.00, zMin, 20.24, 2.52, zMax);
    // Piso da carroceria (topo y = 1.02 m — andável!)
    col(20.50, 0.00, zMin, 24.05, 1.02, zMax);
    // Parede frontal da carroceria (atrás da cabine)
    col(20.50, 1.02, zMin, 20.66, 2.15, zMax);
    // Paredes laterais da carroceria (vão interno livre: 1,80 m × 3,25 m)
    col(20.50, 1.02, zMin, 24.05, 2.15, zMin + 0.15);
    col(20.50, 1.02, zMax - 0.15, 24.05, 2.15, zMax);
    // Tampa traseira baixa (colisão y = 1.02..1.12; visual 1.32 no GLB)
    col(23.92, 1.02, zMin + 0.15, 24.05, 1.12, zMax - 0.15);
    // Acesso traseiro INVISÍVEL (sem degraus falsos visíveis!)
    col(24.05, 0.00, -4.85, 24.60, 0.36, -3.65);
    col(24.05, 0.36, -4.85, 24.35, 0.72, -3.65);

    waypoints.push([25.2, 0, -4.25], [22.2, 1.02, -4.25]);
  }

  // ============================================================
  // 3. ÁREA 01: COBERTURAS DO PÁTIO (Contêineres + 3 Caçambas)
  // ============================================================
  function buildTruckCovers() {
    // --- Contêiner bege-creme alto ao norte do Caminhão (x = 18.30..21.25, z = -11.90..-10.50, y = 0..1.98) ---
    bx(18.30, 0.00, -11.90, 21.25, 0.18, -10.50, C.contBase);
    bx(18.32, 0.18, -11.88, 21.23, 1.98, -10.52, C.contBeige);
    bx(18.28, 1.91, -11.92, 21.27, 2.02, -10.48, C.contBeigeTrim);
    bx(18.30, 0.18, -11.91, 21.25, 0.30, -10.49, C.contBeigeTrim);
    for (const cx of [18.32, 19.78, 21.17]) {
      bx(cx, 0.18, -11.92, cx + 0.07, 1.96, -10.48, C.contBeigeTrim);
    }
    // Palete de madeira na face leste (v1_017)
    bx(21.21, 0.08, -11.55, 21.35, 1.08, -10.72, C.pallet);
    for (let pz = -11.50; pz <= -10.78; pz += 0.18) {
      bx(21.33, 0.10, pz, 21.39, 1.06, pz + 0.09, C.palletDark);
    }
    bx(21.31, 0.22, -11.54, 21.40, 0.31, -10.73, C.palletDark);
    bx(21.31, 0.88, -11.54, 21.40, 0.97, -10.73, C.palletDark);

    // --- Caixa metálica verde-oliva baixa ao norte (x = 18.30..21.25, z = -14.05..-11.95, y = 0..1.20) ---
    bx(18.30, 0.00, -14.05, 21.25, 1.18, -11.95, C.crateOlive);
    bx(18.28, 1.14, -14.07, 21.27, 1.22, -11.93, C.crateOliveDark);
    for (const rx of [18.34, 19.30, 20.26, 21.16]) {
      bx(rx, 0.02, -14.09, rx + 0.07, 1.24, -11.91, C.crateOliveDark);
    }
    for (const rz of [-14.03, -13.00, -12.01]) {
      bx(18.28, 1.18, rz, 21.27, 1.25, rz + 0.07, C.crateOliveDark);
    }

    // --- Três Caçambas na fachada NE do Templo (x = 11.90..14.00, z = -10.00..-6.15) ---
    // Pequeno degrau/base de alvenaria sob as caçambas (v1_019)
    bx(11.85, 0.00, -10.05, 14.05, 0.10, -6.10, C.brickDark);
    const bins = [
      { z0: -7.30, z1: -6.15, c: C.binBlue, ry: 0.02 },    // Sul: azul
      { z0: -8.65, z1: -7.45, c: C.binGreen, ry: -0.01 },  // Meio: verde
      { z0: -10.00, z1: -8.80, c: C.binGreen, ry: 0.03 },  // Norte: verde
    ];
    for (const b of bins) {
      bx(11.95, 0.10, b.z0, 13.95, 1.18, b.z1, b.c, { ry: b.ry });
      // Tampa escura
      bx(11.92, 1.18, b.z0 - 0.03, 13.98, 1.25, b.z1 + 0.03, C.binLid, { ry: b.ry });
      // Friso central da caçamba
      bx(13.93, 0.56, b.z0 + 0.04, 14.00, 0.68, b.z1 - 0.04, C.binLid, { ry: b.ry });
    }
    // Pote de barro/terracota encostado na caçamba azul (detalhe real de v1_019)
    bx(12.25, 0.00, -6.02, 12.60, 0.44, -5.68, C.clayPot);
    bx(12.33, 0.44, -5.94, 12.52, 0.56, -5.76, C.clayPot);
  }

  // ============================================================
  // 4. ÁREA 01: MUROS DE TIJOLO EM RUÍNA DO PERÍMETRO LESTE
  // ============================================================
  function buildEastPerimeter() {
    // --- Muro NE em L (c07): tijolo antigo desgastado + crista irregular no GLB ---
    // Braço Norte (x = 24.30..31.10, z = -12.00..-10.80): base sólida 0..2.10 m (ruína 2.1..3.5 m no GLB)
    bx(24.30, 0.00, -12.00, 31.10, 2.10, -10.80, C.brickPerimeter);
    // Pilastra/quebra na ponta oeste do braço norte
    bx(24.15, 0.00, -12.05, 24.75, 2.55, -10.75, C.brickPerimDark);

    // Braço Leste do L (x = 29.60..31.10, z = -10.80..-5.80): base sólida 0..3.00 m (ruína 3.0..4.2 m no GLB)
    bx(29.60, 0.00, -10.80, 31.10, 3.00, -5.80, C.brickPerimeter);
    // Ressalto/nicho interno sombreado no canto NE (v1_006)
    bx(29.40, 0.00, -9.20, 29.65, 2.20, -6.40, C.brickPerimDark);

    // Saliência leste (acompanha o recorte do contorno jogável)
    bx(29.60, 0.00, -5.80, 32.55, 2.85, -4.60, C.brickPerimeter);
    bx(31.72, 0.00, -4.60, 32.58, 2.60, -2.75, C.brickPerimDark);

    // Tábuas escuras encostadas na parede leste (detalhe real de v1_006)
    bx(31.48, 0.00, -4.35, 31.68, 1.85, -3.95, C.timber, { ry: 0.06 });
    bx(31.52, 0.00, -3.88, 31.70, 1.60, -3.48, C.timberDark, { ry: -0.05 });

    // --- Fechamento Leste Central (z = -2.75..+3.15) ---
    bx(31.76, 0.00, -2.75, 32.55, 2.30, 3.15, C.brickPerimeter);
    // Contrafuerte/pilar de ruína no centro leste
    bx(31.55, 0.00, -0.90, 31.82, 2.55, 0.70, C.brickPerimDark);

    // --- Muro SE (c10, transição para Desmoronamento) ---
    bx(31.05, 0.00, 3.15, 32.55, 2.80, 6.25, C.brickPerimeter);
    bx(29.65, 0.00, 6.25, 31.10, 3.10, 12.20, C.brickPerimDark);

    // --- Mureta de tijolo quebrada ao sul-sudoeste do pátio (canto inferior esquerdo de babylon-truck.jpg) ---
    bx(12.20, 0.00, 10.60, 13.60, 1.55, 11.95, C.brickPerimeter);
    bx(12.30, 1.55, 10.75, 13.30, 1.95, 11.65, C.brickPerimDark);
    bx(14.80, 0.00, 8.60, 16.20, 1.35, 10.10, C.brickMid);
    bx(14.95, 1.35, 8.75, 15.85, 1.72, 9.75, C.brickDark);
  }

  // ============================================================
  // 5. ÁREA 01: FACHADA LESTE DO TEMPLO CENTRAL + ESCADA DO ALTAR
  //    (Medidas exatas do tac map: bastiões em x = 6.0..11.85, vão do arco em x = 6.0..10.65)
  // ============================================================
  function buildTempleEastFacadeAndAltarStairs() {
    // --- BASTIÃO NE (Norte do Arco Leste) ---
    // Massa principal (x = 6.00..11.85, z = -11.95..-4.55, y = 0..6.35; crista irregular até 7.2 m no GLB)
    bx(6.00, 0.00, -11.95, 11.85, 6.35, -4.55, C.brick);
    // Baía recuada ao lado do arco (x = 6.00..10.65, z = -4.55..-2.05, y = 0..6.45)
    bx(6.00, 0.00, -4.55, 10.65, 6.45, -1.96, C.brickMid);

    // Pilastras verticais salientes + nichos profundos na fachada NE (relevo babilônico!)
    // Pilastra junto ao arco (x = 10.65..11.02)
    bx(10.65, 0.00, -3.55, 11.02, 6.50, -2.68, C.brick);
    // Quina de transição (z = -4.55)
    bx(11.35, 0.00, -4.95, 12.18, 6.55, -4.40, C.brick);
    // Pilastras largas e espaçadas na fachada NE (com panos largos de parede entre elas, fiel a v1_017 e babylon-truck.jpg)
    const nePilasters = [
      [-6.45, -5.20],   // contraforte largo ao sul do escoramento
      [-10.75, -9.45],  // contraforte largo ao norte do escoramento
    ];
    for (const [z0, z1] of nePilasters) {
      bx(11.85, 0.00, z0, 12.18, 6.45, z1, C.brick);
    }

    // Escoramento / andaime de madeira escura acima das 3 caçambas (fiel a babylon-truck.jpg e v1_018!)
    bx(12.06, 1.25, -9.28, 12.28, 5.95, -9.06, C.timber);
    bx(12.06, 1.25, -6.78, 12.28, 5.95, -6.56, C.timber);
    bx(12.06, 3.30, -9.32, 12.30, 3.52, -6.52, C.timberDark);
    bx(12.06, 5.38, -9.32, 12.30, 5.60, -6.52, C.timberDark);
    // Mão-francesa diagonal do escoramento
    bx(12.08, 2.10, -9.06, 12.24, 2.28, -8.15, C.timberDark, { ry: 0.15 });
    bx(12.08, 4.35, -7.65, 12.24, 4.53, -6.78, C.timberDark, { ry: -0.15 });

    // --- BASTIÃO SE (Sul do Arco Leste) ---
    // Baía recuada ao lado do arco (x = 6.00..10.65, z = +2.05..+4.55, y = 0..6.55)
    bx(6.00, 0.00, 1.96, 10.65, 6.55, 4.55, C.brickMid);
    // Massa principal SE (x = 6.00..11.85, z = +4.55..+11.95, y = 0..6.60; crista até 8.5 m no GLB!)
    bx(6.00, 0.00, 4.55, 11.85, 6.60, 11.95, C.brick);

    // Pilastras verticais salientes simétricas na fachada SE (babylon-truck.jpg!)
    bx(10.65, 0.00, 2.68, 11.02, 6.60, 3.55, C.brick);
    bx(11.35, 0.00, 4.40, 12.18, 6.75, 4.95, C.brick);
    // Pilastras largas e espaçadas na fachada SE (panos largos de alvenaria entre elas, fiel a babylon-truck.jpg)
    const sePilasters = [
      [5.55, 6.80],
      [9.35, 10.65],
    ];
    for (const [z0, z1] of sePilasters) {
      bx(11.85, 0.00, z0, 12.18, 6.70, z1, C.brick);
    }

    // Arco Leste, corredor e escada agora são gerados de forma 100% simétrica em buildSymmetricCenterPlaza().
    waypoints.push([14.5, 0, 0.0], [10.8, 0, 0.0], [7.8, 0.9, 0.0], [5.2, 1.80, 0.0]);
  }

  // Montagem da Área 01 (Caminhão)

  // ============================================================
  // 6. ÁREA 02: PILARES (Norte / Nordeste, x = -12.0..+21.0, z = -26.8..-6.0)
  //    Relevo irregular (terrain heightmap com colisão), fachada norte do templo
  //    (Bastião NE + Ala Saliente NE + Arco Norte + Escada Norte + Bastião NO + Ala NO alta),
  //    Casamata de tijolo texturizada + tambor azul, objeto diagonal escuro meio enterrado,
  //    Meio-Arco Oeste curvado para -X ligado ao muro e plataforma do Arco.
  // ============================================================
  function buildPilaresArea() {
    // --- Relevo irregular do terreno de Pilares (heightmap nativo com textura 'dirt' e colisão exata!) ---
    const pilHeight = (x, z) => {
      // Zera suavemente nas emendas (Caminhão x>17.5, entrada da Escada Norte z>-11.6, poça em (-1.9,-13.6), oeste x<-5.6)
      const fadeX = Math.min(1, Math.max(0, (17.8 - x) / 3.0)) * Math.min(1, Math.max(0, (x - (-5.6)) / 1.8));
      const fadeZ = Math.min(1, Math.max(0, (-11.6 - z) / 2.4));
      const env = fadeX * fadeZ;
      if (env <= 0.01) return 0;

      // Depressão da poça à frente do Arco Norte
      const dPuddle = Math.hypot((x - (-1.9)) / 2.8, (z - (-13.6)) / 2.2);
      const puddleMask = Math.min(1, Math.max(0, (dPuddle - 0.85) / 0.65));

      // 1. Monte de terra em volta do objeto diagonal (1.50, -19.20)
      const dDiag = Math.hypot((x - 1.50) / 3.2, (z - (-19.20)) / 2.4);
      const hDiag = 0.44 * Math.exp(-dDiag * dDiag * 1.1);

      // 2. Lombada / trilha ondulada ao longo da borda norte (perto dos sacos de areia, z = -26..-22)
      const northDist = Math.max(0, (-21.8 - z) / 4.2);
      const hNorth = (0.38 + 0.16 * Math.sin(x * 0.45 + 0.6)) * Math.min(1, northDist * northDist);

      // 3. Montinho de terra à frente do muro/meio-arco oeste (-4.2, -20.5)
      const dWest = Math.hypot((x - (-4.2)) / 2.4, (z - (-20.8)) / 2.6);
      const hWest = 0.44 * Math.exp(-dWest * dWest * 1.2);

      // 4. Ondulação suave no corredor entre a Casamata e o Templo
      const hWave = 0.12 * Math.max(0, Math.sin(x * 0.38) * Math.cos(z * 0.42));

      return env * puddleMask * (hDiag + hNorth + hWest + hWave);
    };

    const pilTerrain = terrain({
      x0: -6.0, z0: -26.5, x1: 18.0, z1: -11.5,
      cell: 1.5,
      height: pilHeight,
      cut: [
        [6.0, -21.2, 10.8, -18.8],   // pegada da Casamata
        [-2.5, -11.8, 2.5, -9.5],    // entrada da Escada Norte
      ],
      minH: 0.05,
      look: 'dirt',
      color: (h) => (h > 0.28 ? '#9e7c58' : '#91704f'),
    });
    for (const c of pilTerrain) boxes.push(c);

    // Manchas orgânicas de grama + poça renderizadas no babylon-pilares.glb (sem bordas retangulares)

    // --- Fachada Norte do Templo: Bastião NE + Ala Saliente NE ---
    // Massa do Bastião NE voltada ao norte (x = 4.60..11.85, z = -12.00..-6.00)
    bx(4.60, 0.00, -12.00, 11.85, 6.32, -6.00, C.brick);
    bx(4.60, 0.00, -12.06, 11.85, 1.35, -11.98, C.brickDark);
    bx(5.30, 1.40, -12.06, 9.60, 5.20, -11.98, C.plaster);
    for (const px of [4.65, 10.95]) {
      bx(px, 0.00, -12.22, px + 0.85, 6.15, -11.98, C.brickMid);
    }
    // Baía recuada ao lado do Arco Norte (x = 2.05..4.60, z = -10.70..-6.00)
    bx(1.96, 0.00, -10.70, 4.60, 6.42, -6.00, C.brick);
    bx(2.65, 1.25, -10.76, 4.45, 5.25, -10.68, C.plaster);

    // Ala saliente NE quebrada (x = 6.10..10.70, z = -14.20..-12.00; mais baixa, ruína com crista no GLB)
    bx(6.10, 0.00, -14.20, 10.70, 3.60, -12.00, C.brick);
    bx(8.60, 3.60, -14.20, 10.70, 4.25, -12.00, C.brick);
    bx(6.10, 0.00, -14.26, 10.70, 1.10, -14.18, C.brickDark);
    bx(6.45, 1.15, -14.26, 9.85, 3.40, -14.18, C.plaster);
    bx(6.04, 1.00, -13.90, 6.12, 3.35, -12.25, C.plasterDark);

    // --- Bastião NO + Ala Saliente NO ALTA (hachurada no tac map, vista à esquerda em p5 / v4_013!) ---
    bx(-4.60, 0.00, -10.70, -1.96, 6.15, -6.00, C.brick);
    bx(-4.35, 1.20, -10.76, -2.55, 5.10, -10.68, C.plaster);
    bx(-5.80, 0.00, -12.00, -4.60, 6.05, -6.00, C.brick);
    // Ala saliente NO (x = -10.30..-5.80, z = -14.20..-12.00, ALTA = 6.15 m com reboco e pilastras!)
    bx(-10.30, 0.00, -14.20, -5.80, 6.15, -10.70, C.brick);
    bx(-10.30, 0.00, -14.26, -5.80, 1.30, -14.18, C.brickDark);
    bx(-9.60, 1.35, -14.26, -6.45, 5.40, -14.18, C.plaster);
    for (const px of [-10.25, -8.30, -6.40]) {
      bx(px, 0.00, -14.38, px + 0.55, 6.05, -14.18, C.brickMid);
    }
    // Face leste da Ala NO (visível em p5!)
    bx(-5.82, 1.20, -13.95, -5.74, 5.20, -12.20, C.plasterDark);

    // Arco Norte, corredor e escada agora são gerados de forma 100% simétrica em buildSymmetricCenterPlaza().

    // --- Casamata de Tijolo Texturizada (x = 6.10..10.70, z = -21.00..-18.90) + Tambor Azul ---
    // Paredes em boxes com textura procedural 'brick' + cristas/porta/estrado/tambor no GLB!
    bx(6.10, 0.00, -21.00, 7.05, 2.65, -20.55, C.brick);      // pilar NO
    bx(9.65, 0.00, -21.00, 10.70, 2.75, -20.55, C.brick);     // pilar NE
    bx(7.05, 2.15, -21.00, 9.65, 2.55, -20.55, C.brickMid);   // verga acima da porta
    bx(7.05, 0.00, -20.92, 9.65, 2.15, -20.55, C.timberDark); // miolo sólido da porta entabuada
    bx(10.25, 0.00, -20.55, 10.70, 3.30, -18.90, C.brick);    // parede leste (mais alta!)
    bx(6.10, 0.00, -20.55, 6.55, 2.80, -18.90, C.brickMid);   // parede oeste
    bx(6.55, 0.00, -19.35, 10.25, 2.85, -18.90, C.brick);     // parede sul
    bx(6.55, 0.00, -20.55, 10.25, 2.25, -19.35, C.brickDark); // núcleo interno (evita entrar dentro da ruína)
    // Colisão do tambor azul (x = 10.45, z = -21.65)
    col(10.12, 0.00, -21.98, 10.78, 0.96, -21.32);

    // --- Objeto Diagonal Escuro Meio Enterrado (centro 1.50, -19.20, ry = -0.69; visual no GLB) ---
    // Colisão inclinada aproximada por 3 blocos escalonados com topo em y = 1.32 (olho a 1.60 mira livre por cima!)
    const crPts = [
      [0.45, -20.08],
      [1.50, -19.20],
      [2.55, -18.32],
    ];
    for (const [cx, cz] of crPts) {
      col(cx - 0.65, 0.00, cz - 0.65, cx + 0.65, 1.32, cz + 0.65);
    }

    // --- Fronteira Oeste com Arco: Meio-Arco Quebrado + Muro + Plataforma Elevada do Arco ---
    // Pilar base do Meio-Arco (x = -7.60..-5.75, z = -21.00..-19.20; curva superior para -X no GLB!)
    bx(-7.60, 0.00, -21.00, -5.75, 3.20, -19.20, C.brick);
    bx(-7.60, 0.00, -21.05, -5.75, 1.15, -20.98, C.brickDark);
    bx(-5.80, 1.10, -20.80, -5.72, 2.95, -19.40, C.plaster);
    col(-7.65, 3.20, -21.00, -5.75, 6.15, -16.80); // colisão da parte alta curva do meio-arco (curva para Sul +Z)
    // Muro leste da plataforma do Arco ligado diretamente ao meio-arco (z = -26.80..-21.00)
    bx(-5.75, 0.00, -26.80, -4.75, 2.35, -21.00, C.brick);
    bx(-4.80, 0.85, -26.40, -4.72, 1.95, -21.40, C.plasterDark);
    // Plataforma elevada de pedra do Arco (x = -12.00..-5.75, z = -26.80..-21.00, y = 0..0.85 m, vista em v3a_01/02)
    bx(-12.00, 0.00, -26.80, -5.75, 0.85, -21.00, C.stairStone);
    // Pequeno pilar/degrau na face sul da plataforma (-10.3..-9.4, -19.2..-18.2 do tac map)
    bx(-10.30, 0.00, -19.20, -9.40, 1.10, -18.20, C.brickMid);

    // Waypoints de Pilares
    waypoints.push(
      [14.5, 0.0, -17.5],
      [8.4, 0.1, -16.5],
      [12.2, 0.1, -22.5],
      [2.5, 0.3, -24.5],
      [0.0, 0.0, -12.5],
      [0.0, 1.80, -5.2],
      [-2.8, 0.1, -17.5],
    );
  }

  // ============================================================
  // 7. ÁREA 03: DESMORONAMENTO (Depot — Sudeste, x = 14.6..32.6, z = 8.5..25.2)
  //    Galeria coberta leste (Arco Norte + 2 Arcos Oeste + teto com abertura + desmoronamento
  //    interno), muro em T com porta entabuada, parede alta e Arco SW de ligação para a Ruína,
  //    muro sul com sacos de areia e relevo suave no pátio.
  // ============================================================
  function buildDesmoronamentoArea() {
    // --- Relevo suave no pátio do Desmoronamento (zera na poça e nos acessos aos arcos) ---
    const desmHeight = (x, z) => {
      const fadeX = Math.min(1, Math.max(0, (x - 16.5) / 1.8)) * Math.min(1, Math.max(0, (25.0 - x) / 1.5));
      const fadeZ = Math.min(1, Math.max(0, (z - 12.2) / 1.8)) * Math.min(1, Math.max(0, (21.0 - z) / 1.5));
      const env = fadeX * fadeZ;
      if (env <= 0.01) return 0;
      const h1 = 0.24 * Math.exp(-Math.pow((x - 20.5) / 3.2, 2) - Math.pow((z - 16.5) / 2.8, 2));
      const h2 = 0.20 * Math.max(0, Math.sin(x * 0.55) * Math.cos(z * 0.48));
      return env * (h1 + h2);
    };
    const desmTerrain = terrain({
      x0: 16.5, z0: 12.0, x1: 25.5, z1: 21.0,
      cell: 1.5,
      height: desmHeight,
      minH: 0.05,
      look: 'dirt',
      color: (h) => (h > 0.18 ? '#9b7956' : '#906f4e'),
    });
    for (const c of desmTerrain) boxes.push(c);

    // --- Galeria Coberta Leste (x = 24.90..32.55, z = 10.50..21.90) ---
    // Pilar Norte (em L: x = 24.90..27.30, z = 10.50..12.75)
    bx(24.90, 0.00, 10.50, 27.30, 4.10, 12.00, C.brick);
    bx(24.90, 0.00, 12.00, 26.60, 4.10, 12.20, C.brick);
    bx(25.25, 1.10, 10.44, 27.05, 3.65, 10.52, C.plaster); // reboco face norte
    // Colisão do tímpano do Arco Norte (vão livre x = 27.30..29.10 até y = 2.25 -> passagem 2.0 m livre!)
    col(27.30, 2.25, 10.50, 29.10, 4.10, 12.20);
    // Ombreira leste do Arco Norte (emenda com muro perimetral leste do Caminhão em x = 29.65..31.10!)
    bx(29.10, 0.00, 10.50, 31.10, 4.10, 12.25, C.brick);

    // Pilar Central da arcada oeste (x = 24.90..26.90, z = 14.55..16.05)
    bx(24.90, 0.00, 14.85, 26.90, 4.10, 16.05, C.brick);
    bx(24.84, 1.00, 14.55, 24.92, 3.55, 15.85, C.plaster);
    // Colisão dos tímpanos dos 2 Arcos Oeste (vãos livres z=12.75..14.35 e z=16.05..17.65 até y=2.25!)
    col(24.90, 2.25, 12.20, 26.90, 4.10, 14.85);
    col(24.90, 2.25, 16.05, 26.90, 4.10, 17.65);

    // Pilar Sul da arcada oeste (x = 24.90..26.90, z = 17.65..21.90)
    bx(24.90, 0.00, 17.65, 26.90, 4.10, 21.90, C.brick);
    bx(24.84, 1.00, 18.00, 24.92, 3.60, 20.60, C.plaster);

    // Parede Leste e Canto SE da Galeria (acompanha o recorte de OUTLINE)
    bx(30.15, 0.00, 12.25, 31.15, 4.10, 15.10, C.brickPerimDark);
    bx(31.15, 0.00, 15.10, 32.55, 4.10, 20.60, C.brickPerimeter);
    // Fechamento Sul da Galeria (x = 26.90..31.15, z = 20.60..21.90)
    bx(26.90, 0.00, 20.65, 31.15, 4.10, 21.90, C.brickPerimeter);

    // Teto da Galeria Coberta (y = 3.72..4.15, contínuo à frente e abertura de luz em z = 16.5..18.3!)
    // teto plano oculto: a abóbada e a face de cima estão no GLB
    col(25.00, 3.72, 10.60, 31.10, 4.42, 16.50);
    col(25.00, 3.72, 18.30, 32.40, 4.42, 21.70);
    col(25.00, 3.72, 16.50, 27.45, 4.42, 18.30);
    col(29.85, 3.72, 16.50, 32.40, 4.42, 18.30);
    // Colisão do entulho desmoronado no lado leste (z = 12.3..15.1, mantendo corredor e canto SE livres!)
    col(29.50, 0.00, 12.30, 31.10, 1.45, 15.10);

    // --- Muro em T no Pátio Central (x = 15.20..21.20, z = 8.50..14.30) ---
    // Braço N-S (emenda com a mureta norte em z = 8.6..10.1 do Caminhão)
    bx(15.20, 0.00, 10.10, 16.70, 2.75, 14.30, C.brick);
    bx(16.68, 0.85, 12.20, 16.76, 2.45, 14.05, C.plasterDark);
    // Braço L-O (x = 16.70..21.20, z = 10.60..12.05) com porta entabuada em x = 17.5..19.1
    bx(16.70, 0.00, 10.60, 17.50, 2.35, 12.05, C.brick);
    bx(17.50, 0.00, 10.62, 19.10, 2.15, 12.05, C.timberDark);
    bx(17.50, 2.15, 10.60, 19.10, 2.35, 12.05, C.brickMid);
    bx(19.10, 0.00, 10.60, 20.25, 2.10, 12.05, C.brick);
    bx(20.25, 0.00, 10.60, 21.20, 1.55, 12.05, C.brickMid);

    // --- Parede Alta Oeste e Arco SW de ligação com a Ruína (sem avançar para a Ruína!) ---
    // Bloco alto hachurado (x = 14.60..17.40, z = 14.30..19.50)
    bx(15.20, 0.00, 14.30, 16.70, 4.65, 19.50, C.brick);
    bx(14.60, 0.00, 14.80, 15.20, 4.40, 16.50, C.brickMid);
    bx(16.70, 0.00, 17.60, 17.40, 4.20, 19.30, C.brickMid);
    bx(16.68, 1.00, 14.65, 16.76, 4.10, 17.45, C.plaster);
    // Ombreiras + tímpano do Arco SW (vão livre z = 19.75..21.75 até y = 3.05 -> passagem 2.0 m livre!)
    // vãos laterais sobem até o topo: passagem aberta em cima
    bx(15.20, 0.00, 19.50, 16.70, 4.85, 19.75, C.brick);
    bx(15.20, 0.00, 21.75, 16.70, 4.85, 22.00, C.brick);
    // Pilar Sul do Arco SW (x = 15.20..16.70, z = 22.00..25.15)
    bx(15.20, 0.00, 22.00, 16.70, 4.65, 25.15, C.brick);

    // --- Muro Sul do Desmoronamento (acompanhando OUTLINE fora da área jogável) ---
    bx(16.70, 0.00, 22.45, 24.90, 2.65, 23.40, C.brickPerimeter, { ry: -0.17 });
    // Pilastras altas do muro sul removidas: no original nao ha bloco solto.
    // Colisão dos sacos de areia ao longo do muro sul (mantendo corredor sul livre em z = 17.8..20.2!)
    col(17.10, 0.00, 21.40, 24.60, 1.35, 22.35);

    // Waypoints de Desmoronamento
    waypoints.push(
      [28.2, 0.0, 10.0],
      [28.2, 0.0, 13.5],
      [28.2, 0.0, 17.0],
      [23.2, 0.0, 13.5],
      [23.2, 0.0, 17.0],
      [20.5, 0.2, 16.5],
      [18.5, 0.0, 20.5],
      [13.8, 0.0, 20.5],
    );
  }


  // ============================================================
  // 8. ÁREA 04: RUÍNA (Ruin — Sul Central, x = -6.0..+15.2, z = 14.5..26.6)
  // ============================================================
  function buildRuinaArea() {
    // --- Terreno irregular nativo na metade leste e centro-sul (sem manchas chapadas!) ---
    terrain({ boxes, props }, {
      x0: 7.0, z0: 19.8, x1: 14.8, z1: 24.8,
      cols: 6, rows: 4,
      h: (x, z) => {
        const edge = Math.min((x - 7.0) / 1.4, (14.8 - x) / 1.4, (z - 19.8) / 1.2, (24.8 - z) / 1.2, 1);
        if (edge <= 0) return 0;
        const n = 0.5 + 0.5 * Math.sin(x * 0.75 + 0.4) * Math.cos(z * 0.85 - 0.3);
        return Math.max(0, edge * (0.04 + 0.16 * n));
      },
    });
    terrain({ boxes, props }, {
      x0: -3.2, z0: 16.8, x1: 8.8, z1: 19.5,
      cols: 8, rows: 3,
      h: (x, z) => {
        const edge = Math.min((x + 3.2) / 1.2, (8.8 - x) / 1.2, (z - 16.8) / 0.8, (19.5 - z) / 0.8, 1);
        if (edge <= 0) return 0;
        const n = 0.5 + 0.5 * Math.sin(x * 0.65 - 0.8) * Math.cos(z * 1.1);
        return Math.max(0, edge * (0.03 + 0.14 * n));
      },
    });

    // --- Fachada Norte da Ruína (z = 14.55..16.55) ---
    // Base fechada abaixo do Arco Alto NE (atrás do barraco, y = 0..2.05)
    bx(12.00, 0.00, 14.55, 14.60, 2.05, 16.55, C.brickMid);
    // Colisão do tímpano do Arco Alto NE (y = 4.15..5.25)
    col(12.00, 4.15, 14.55, 14.60, 5.25, 16.55);
    // Pilar NE (x = 9.30..12.00, topo inclinado feito no GLB de 4.40 até 5.18)
    bx(9.30, 0.00, 14.55, 12.00, 4.12, 16.55, C.brickMid);
    // Vão x = 6.80..9.30 é ABERTO EM CIMA (livre para andar e atirar!)

    // Cobertura baixa central-leste (x = 3.80..6.80, z = 15.00..16.80, y = 1.30 — ESCALÁVEL!)
    bx(3.80, 0.00, 15.00, 6.80, 1.30, 16.80, C.brick);
    col(5.20, 1.30, 15.00, 6.80, 2.40, 16.80);
    bx(4.60, 0.00, 14.50, 5.90, 1.05, 15.00, C.brickMid);

    // Arco Norte-Central (x = 1.40..3.80, vão livre x = 1.58..3.62 até y = 2.85, arco no GLB)
    bx(3.62, 0.00, 14.55, 3.82, 3.90, 16.60, C.brick);
    bx(1.38, 0.00, 14.55, 1.58, 3.90, 16.60, C.brick);
    col(1.40, 3.85, 14.55, 3.80, 4.95, 16.60);

    // Pilar Central-Oeste (x = -1.45..1.40, z = 14.55..16.60, topo inclinado no GLB)
    bx(-1.45, 0.00, 14.55, 1.40, 4.28, 16.60, C.brickMid);

    // Arco Norte-Oeste (x = -4.00..-1.45, vão livre x = -3.78..-1.62 até y = 2.85, arco no GLB)
    bx(-1.62, 0.00, 14.55, -1.45, 3.95, 16.60, C.brick);
    bx(-4.00, 0.00, 14.55, -3.78, 3.95, 16.60, C.brick);
    col(-4.00, 3.90, 14.55, -1.45, 4.95, 16.60);

    // --- Parede Oeste da Ruína (limite com Palácio, sem avançar para o Palácio) ---
    // Pilar NO (x = -6.00..-4.00, z = 14.55..19.40) — lona amarela pendurada na face leste no GLB
    bx(-6.00, 0.00, 14.55, -4.00, 4.95, 19.40, C.brick);
    // Degraus largos de pedra no vão oeste (z = 19.40..22.20, subindo suavemente até x = -5.6)
    bx(-4.35, 0.00, 19.45, -3.70, 0.22, 22.15, C.stairStone);
    bx(-5.00, 0.00, 19.45, -4.35, 0.44, 22.15, C.stairStone);
    bx(-5.70, 0.00, 19.45, -5.00, 0.66, 22.15, C.stairStone);
    // Pilar SO (x = -6.00..-4.20, z = 22.20..25.85)
    bx(-6.00, 0.00, 22.20, -4.20, 4.95, 25.85, C.brick);

    // --- Barraco com teto de lona amarela (ESCALÁVEL via pilha de tijolos/caixotes!) ---
    // Colisão do corpo do barraco + piso do teto (y = 2.08)
    col(9.30, 0.00, 16.50, 14.60, 2.08, 19.40);
    // Pilha de tijolos/caixotes na face sul (x = 10.60..12.50, z = 19.40..20.25, y = 0.96 -> degrau para o teto!)
    bx(10.50, 0.00, 19.40, 11.65, 0.86, 20.45, C.plankDark);
    bx(11.65, 0.00, 19.40, 12.35, 0.45, 20.30, C.timber);

    // --- Mureta / Plataforma Curva Central-Sul (ESCALÁVEL, y = 1.12 m, visual curvo no GLB) ---
    col(2.55, 0.00, 23.60, 5.55, 0.94, 25.05);
    col(3.35, 0.00, 21.85, 5.70, 0.94, 23.60);
    col(4.05, 0.00, 21.00, 5.50, 0.96, 21.85);

    // --- Fachada Sul Alta com 3 Grandes Arcos (acompanhando OUTLINE em z = 25.19..26.61) ---
    // Pilar SE (x = 13.00..15.20, z = 25.15..26.20)
    bx(13.00, 0.00, 25.15, 15.20, 5.25, 26.20, C.brick);
    // Pilar entre janela leste e Arco Sul #1 (x = 8.10..10.50, z = 25.15..26.25)
    bx(8.10, 0.00, 25.15, 10.50, 5.25, 26.25, C.brick);
    // sem painel liso marcado
    // Colisão de fechamento dos arcos sul (fora do OUTLINE)
    col(10.50, 0.00, 25.25, 13.00, 1.35, 26.20);
    col(5.10, 0.00, 25.25, 7.60, 1.25, 26.25);
    // Pilar entre Arco Sul #1 e Arco Sul #2 (x = 4.05..5.10, z = 25.15..26.55)
    bx(4.05, 0.00, 25.15, 5.10, 5.30, 26.55, C.brick);
    // Fechamento no fundo do recorte do Arco Sul #2 (z = 26.65)
    col(1.55, 0.00, 26.65, 4.05, 0.95, 27.55);
    // Pilar entre Arco Sul #2 e Arco Sul #3 (x = 0.70..1.65, z = 25.15..26.60)
    bx(0.70, 0.00, 25.15, 1.65, 5.30, 26.60, C.brick);
    // Fechamento no fundo do Arco Sul #3 (z = 26.05)
    col(-2.30, 0.00, 26.05, 0.70, 1.05, 26.95);
    // Pilar entre Arco Sul #3 e Pilar SO (x = -4.20..-2.30, z = 25.85..27.00)
    bx(-4.20, 0.00, 25.85, -2.30, 5.15, 27.00, C.brick);

    // Colisão da torre de luz / gerador branco (x = -2.75..-1.75, z = 23.95..24.80)
    col(-1.65, 0.00, 24.75, -0.55, 0.98, 25.55);

    // Waypoints da Ruína
    waypoints.push(
      [13.5, 0.0, 22.0],
      [8.0, 0.0, 21.5],
      [8.0, 0.0, 16.5],
      [2.6, 0.0, 17.5],
      [0.2, 0.0, 22.5],
      [-2.7, 0.0, 18.0],
      [-3.5, 0.0, 21.0],
      [12.0, 2.08, 17.9],
    );
  }


  // ============================================================
  //  ÁREA 05 — PRAÇA CENTRAL SIMÉTRICA DO DOCÃO (rotação 90° em torno de (0, 0))
  //  Núcleo 12,10 × 12,10 m elevado a y = 1,80 m ligando os 4 arcos reais (L, N, O, S).
  //  Fonte circular + Estátua Dourada do Docão em (0, 0) quebrando a linha de tiro
  //  direta entre arcos opostos, 4 muretas-banco baixas (1,00 m) e 4 braseiros diagonais.
  // ============================================================
  function buildSymmetricCenterPlaza() {
    const yTop = 1.80;

    // Helper de simetria rotacional exata em 4 vias (0°, 90°, 180°, 270° em torno da origem)
    const rot4Bx = (x0, y0, z0, x1, y1, z1, color, opts) => {
      const quads = [
        [x0, z0, x1, z1],       // 0°  (+X)
        [-z1, x0, -z0, x1],     // 90° (+Z)
        [-x1, -z1, -x0, -z0],   // 180° (-X)
        [z0, -x1, z1, -x0],     // 270° (-Z)
      ];
      for (const [ax, az, bx1, bz1] of quads) {
        bx(Math.min(ax, bx1), y0, Math.min(az, bz1), Math.max(ax, bx1), y1, Math.max(az, bz1), color, opts);
      }
    };
    const rot4Col = (x0, y0, z0, x1, y1, z1) => {
      const quads = [
        [x0, z0, x1, z1],
        [-z1, x0, -z0, x1],
        [-x1, -z1, -x0, -z0],
        [z0, -x1, z1, -x0],
      ];
      for (const [ax, az, bx1, bz1] of quads) {
        col(Math.min(ax, bx1), y0, Math.min(az, bz1), Math.max(ax, bx1), y1, Math.max(az, bz1));
      }
    };

    // --- A. PISO ELEVADO DA PRAÇA (12,10 × 12,10 m em y = 1,80 m) + MOSAICO SIMÉTRICO ---
    bx(-6.05, 0.00, -6.05, 6.05, yTop, 6.05, C.stairStone);
    // Moldura periférica de pedra escura (faixa decorativa rasa, sem degrau)
    rot4Bx(5.40, yTop - 0.01, -5.40, 6.02, yTop + 0.01, 5.40, C.stoneTrackDark);
    // 4 passadeiras axiais em reboco/pedra clara das escadas até o anel central
    rot4Bx(3.80, yTop - 0.01, -1.25, 6.02, yTop + 0.01, 1.25, C.plaster);
    // Quadrado central de pedra clara ao redor da Fonte do Docão
    bx(-2.45, yTop - 0.01, -2.45, 2.45, yTop + 0.01, 2.45, C.stoneTrack);

    // --- B. QUATRO ESCADAS + QUATRO CORREDORES + QUATRO COLISÕES DE ARCO (rotação 90°) ---
    const nSteps = 10;
    const rStart = 9.75, rEnd = 6.05;
    const stepD = (rStart - rEnd) / nSteps;
    const stepH = yTop / nSteps;
    for (let i = 0; i < nSteps; i++) {
      const a = rEnd + (nSteps - 1 - i) * stepD;
      const b = a + stepD + 0.03;
      const y1 = (i + 1) * stepH;
      rot4Bx(a, 0.00, -1.96, b, y1, 1.96, i % 2 === 0 ? C.stairStone : C.stairRiser);
    }
    // Paredes laterais simétricas dos 4 corredores (x = 6.00..9.85, z = ±1.96..±2.22)
    rot4Bx(6.00, 0.00, -2.22, 9.85, 5.65, -1.96, C.plaster);
    rot4Bx(6.00, 0.00,  1.96, 9.85, 5.65,  2.22, C.plaster);
    // 3 pares de pilastras de tijolo em cada corredor
    for (const sx of [6.40, 7.80, 9.15]) {
      rot4Bx(sx, 0.00, -2.01, sx + 0.40, 5.10, -1.93, C.brickMid);
      rot4Bx(sx, 0.00,  1.93, sx + 0.40, 5.10,  2.01, C.brickMid);
    }
    // Moldura superior nas paredes dos 4 corredores
    rot4Bx(6.00, 4.95, -2.04, 9.85, 5.20, -1.93, C.brick);
    rot4Bx(6.00, 4.95,  1.93, 9.85, 5.20,  2.04, C.brick);
    // Colisão padronizada da verga nos 4 arcos (headroom > 4,2 m livre na entrada, > 3,0 m no topo!)
    rot4Col(8.45, 4.80, -1.96, 10.75, 6.65, 1.96);
    // Colisão superior do portal interno na chegada à praça
    rot4Col(5.90, 5.45, -1.96, 6.18, 6.40, 1.96);

    // --- C. REVESTIMENTO INTERNO SIMÉTRICO DAS 4 PAREDES DA PRAÇA + 4 COLUNAS DE CANTO ---
    for (const [z0, z1] of [[-5.35, -2.05], [2.05, 5.35]]) {
      // Rodapé-banco de pedra
      rot4Bx(5.76, yTop, z0, 6.04, yTop + 0.72, z1, C.stairStone);
      // Painel de reboco claro
      rot4Bx(5.90, yTop + 0.72, z0, 6.04, 5.60, z1, C.plaster);
      // Cornija superior de tijolo
      rot4Bx(5.84, 5.60, z0, 6.05, 6.38, z1, C.brick);
    }
    // Pilastra vertical no centro de cada pano de parede
    for (const pz of [-3.70, 3.70]) {
      rot4Bx(5.82, yTop, pz - 0.22, 6.04, 6.30, pz + 0.22, C.brickMid);
    }
    // 4 Colunas-marco nos 4 cantos internos da praça (±5.35..±6.05)
    rot4Bx(5.35, yTop, 5.35, 6.05, 6.38, 6.05, C.brick);
    rot4Bx(5.28, yTop, 5.28, 6.05, yTop + 0.85, 6.05, C.stairStone);
    rot4Bx(5.28, 5.90, 5.28, 6.05, 6.38, 6.05, C.stairStone);

    // --- D. COBERTURA BAIXA SIMÉTRICA (1,00 m acima do piso -> tiros passam por cima!) ---
    // 4 Muretas-banco de cobertura alinhadas às 4 entradas (r = 3,35..3,85 m, y = 1,80..2,80 m)
    rot4Bx(3.35, yTop, -1.05, 3.85, yTop + 0.92, 1.05, C.brickMid);
    rot4Bx(3.32, yTop + 0.92, -1.08, 3.88, yTop + 1.00, 1.08, C.stairStone);
    // Pilaretes laterais baixos da mureta (y = 1,80..2,86 m)
    rot4Bx(3.30, yTop, -1.26, 3.90, yTop + 1.06, -1.05, C.stairStone);
    rot4Bx(3.30, yTop,  1.05, 3.90, yTop + 1.06,  1.26, C.stairStone);
    // Assento baixo no lado interno voltado para a fonte (y = 1,80..2,28 m)
    rot4Bx(3.00, yTop, -0.95, 3.35, yTop + 0.48, 0.95, C.stairRiser);

    // 4 Jardineiras / pedestais de braseiro nas 4 diagonais (±3,85..±4,95, y = 1,80..2,80 m)
    rot4Bx(3.85, yTop, 3.85, 4.95, yTop + 0.90, 4.95, C.brick);
    rot4Bx(3.80, yTop + 0.90, 3.80, 5.00, yTop + 1.00, 5.00, C.stairStone);

    // --- E. MONUMENTO CENTRAL DO DOCÃO EM (0, 0) (quebra linha de tiro entre arcos opostos!) ---
    // Base/bacia baixa da fonte (colisão em cruz/octógono simétrico; visual circular no GLB)
    bx(-1.95, yTop, -1.15, 1.95, yTop + 0.82, 1.15, C.stairStone);
    bx(-1.15, yTop, -1.95, 1.15, yTop + 0.82, 1.95, C.stairStone);
    bx(-1.58, yTop, -1.58, 1.58, yTop + 0.82, 1.58, C.stairStone);
    // Pedestal central sólido (y = 1,80..3,65 m -> bloqueia tiro reto a y = 3,40 m!)
    bx(-0.92, yTop, -0.92, 0.92, yTop + 1.85, 0.92, C.brickMid);
    bx(-0.98, yTop + 0.82, -0.98, 0.98, yTop + 1.00, 0.98, C.stairStone);
    bx(-0.98, yTop + 1.68, -0.98, 0.98, yTop + 1.85, 0.98, C.stairStone);
    // Colisão da Estátua Dourada do Docão (visual esculpido em babylon-centro.glb)
    col(-0.62, yTop + 1.85, -0.62, 0.62, yTop + 3.45, 0.62);

    // --- F. FECHAMENTO EXTERNO DOS BASTIÕES OESTE E SUL (encaixando com Pilares, Ruína e Bastião SE) ---
    // Lado Sul do Bastião SE (entre Arco Sul e massa SE já construída em x >= 6.00)
    bx(1.96, 0.00, 6.00, 6.00, 6.45, 10.70, C.brick);
    bx(2.55, 1.25, 10.68, 4.45, 5.25, 10.76, C.plaster);
    bx(4.60, 0.00, 10.70, 6.00, 6.45, 11.95, C.brick);
    bx(4.65, 0.00, 10.70, 5.45, 6.25, 12.12, C.brickMid);

    // Lado Oeste do Bastião NO (entre Arco Oeste e Ala NO já construída em z <= -10.70)
    bx(-10.70, 0.00, -4.55, -6.00, 6.45, -1.96, C.brickMid);
    bx(-10.70, 0.00, -10.70, -6.00, 6.35, -4.55, C.brick);
    bx(-10.76, 1.25, -4.30, -10.68, 5.25, -2.55, C.plaster);
    bx(-10.76, 1.35, -9.80, -10.68, 5.20, -5.40, C.plaster);
    for (const pz of [-10.30, -5.10]) {
      bx(-10.92, 0.00, pz, -10.68, 6.25, pz + 0.70, C.brickMid);
    }

    // Bastião SO completo (entre o Arco Oeste em x=-10.65 e o Arco Sul em z=+10.65)
    bx(-10.70, 0.00, 1.96, -6.00, 6.45, 4.55, C.brickMid);
    bx(-4.55, 0.00, 6.00, -1.96, 6.45, 10.70, C.brickMid);
    bx(-10.70, 0.00, 4.55, -4.55, 6.35, 10.70, C.brick);
    // Painéis de reboco e pilastras nas faces oeste e sul do Bastião SO
    bx(-10.76, 1.25, 2.55, -10.68, 5.25, 4.30, C.plaster);
    bx(-10.76, 1.35, 5.40, -10.68, 5.20, 9.80, C.plaster);
    bx(-4.30, 1.25, 10.68, -2.55, 5.25, 10.76, C.plaster);
    bx(-9.80, 1.35, 10.68, -5.40, 5.20, 10.76, C.plaster);
    for (const pz of [4.40, 9.60]) {
      bx(-10.92, 0.00, pz, -10.68, 6.25, pz + 0.70, C.brickMid);
    }
    for (const px of [-10.30, -5.10]) {
      bx(px, 0.00, 10.68, px + 0.70, 6.25, 10.92, C.brickMid);
    }

    // Waypoints de circulação no centro simétrico e entradas dos 4 arcos
    waypoints.push(
      [11.5, 0.0, 0.0],
      [-11.5, 0.0, 0.0],
      [0.0, 0.0, -11.5],
      [0.0, 0.0, 12.6],
      [4.8, yTop, 0.0],
      [-4.8, yTop, 0.0],
      [0.0, yTop, -4.8],
      [0.0, yTop, 4.8],
      [2.6, yTop, 2.6],
      [-2.6, yTop, 2.6],
      [-2.6, yTop, -2.6],
      [2.6, yTop, -2.6],
    );
  }

  buildTruckGround();
  buildTruckCollision();
  buildTruckCovers();
  buildEastPerimeter();
  buildTempleEastFacadeAndAltarStairs();
  buildPilaresArea();
  buildDesmoronamentoArea();
  buildRuinaArea();
  buildSymmetricCenterPlaza();
  if (!IS_MIRROR) buildWestRot180();
  else buildWestEspelho();

  // ============================================================
  //  ÁREA 06 v3 — METADE OESTE: SIMETRIA ROTACIONAL 180° EM TORNO DE (0,0)
  //  (x, z) -> (-x, -z): NO espelha SE, SO espelha NE, Oeste espelha Leste.
  //  Volumes, alturas e vãos 1:1 com o lado leste; fachadas, funções e detalhes
  //  originais do Docão na mesma paleta de areia, arenito e tijolo desgastado.
  //  Sem água azul, sem moinho: caminho rebaixado seco de pedra (-1,40 m) com
  //  2 pontes simples de pedra (vão livre 2,05 m) e 6 escadas embutidas (3/lado).
  // ============================================================
  function buildWestRot180() {
    // --- Relevo suave nos pátios NO e SO (igual ao relevo de Desmoronamento e Pilares) ---
    const nwHeight = (x, z) => {
      const fadeX = Math.min(1, Math.max(0, (-16.5 - x) / 1.8)) * Math.min(1, Math.max(0, (x - (-25.0)) / 1.5));
      const fadeZ = Math.min(1, Math.max(0, (-12.2 - z) / 1.8)) * Math.min(1, Math.max(0, (z - (-21.0)) / 1.5));
      const env = fadeX * fadeZ;
      if (env <= 0.01) return 0;
      const h1 = 0.24 * Math.exp(-Math.pow((x + 20.5) / 3.2, 2) - Math.pow((z + 16.5) / 2.8, 2));
      const h2 = 0.20 * Math.max(0, Math.sin(-x * 0.55) * Math.cos(-z * 0.48));
      return env * (h1 + h2);
    };
    const nwTerrain = terrain({
      x0: -25.5, z0: -21.0, x1: -16.5, z1: -12.0,
      cell: 1.5,
      height: nwHeight,
      minH: 0.05,
      look: 'dirt',
      color: (h) => (h > 0.18 ? '#9b7956' : '#906f4e'),
    });
    for (const c of nwTerrain) boxes.push(c);

    // --- R5 <-> E5: PERÍMETRO OESTE EM RUÍNA (rotação 180° exata de buildEastPerimeter) ---
    // Braço Sul do L (rot. do Braço Norte: x = -31.10..-24.30, z = +10.80..+12.00, h = 2.10)
    bx(-31.10, 0.00, 10.80, -24.30, 2.10, 12.00, C.brickPerimeter);
    bx(-24.75, 0.00, 10.75, -24.15, 2.55, 12.05, C.brickPerimDark);
    // Braço Oeste do L (rot. de x = 29.60..31.10, z = -10.80..-5.80 -> z = +5.80..+10.80, h = 3.00)
    bx(-31.10, 0.00,  5.80, -29.60, 3.00, 10.80, C.brickPerimeter);
    bx(-29.65, 0.00,  6.40, -29.40, 2.20,  9.20, C.brickPerimDark);
    // Saliência Oeste Sul (rot. de z = -5.80..-2.75 -> z = +2.75..+5.80)
    bx(-32.55, 0.00,  4.60, -29.60, 2.85,  5.80, C.brickPerimeter);
    bx(-32.58, 0.00,  2.75, -31.72, 2.60,  4.60, C.brickPerimDark);
    // Fechamento Oeste Central (rot. de z = -2.75..+3.15 -> z = -3.15..+2.75, h = 2.30) + contraforte (h = 2.55)
    bx(-32.55, 0.00, -3.15, -31.76, 2.30,  2.75, C.brickPerimeter);
    bx(-31.82, 0.00, -0.70, -31.55, 2.55,  0.90, C.brickPerimDark);
    // Muro NO (rot. do Muro SE: transição para R1 em z = -12.20..-3.15)
    bx(-32.55, 0.00, -6.25, -31.05, 2.80, -3.15, C.brickPerimeter);
    bx(-31.10, 0.00, -12.20, -29.65, 3.10, -6.25, C.brickPerimDark);

    // --- R1 <-> E1: ARMAZÉM DO TORREZÃO (NO) — rotação 180° exata da Galeria Coberta SE ---
    // Pegada: x = -32.55..-24.90, z = -21.90..-10.50, h = 4.42 m (vergas retas de pedra/madeira, teto plano!)
    // Pilar Sul (em L: rot. do Pilar Norte SE -> x = -27.30..-24.90, z = -12.20..-10.50)
    bx(-27.30, 0.00, -12.00, -24.90, 4.10, -10.50, C.brick);
    bx(-26.60, 0.00, -12.20, -24.90, 4.10, -12.00, C.brick);
    bx(-27.05, 0.95, -10.52, -25.25, 3.60, -10.44, C.plaster);
    // Verga reta de pedra/madeira do Vão Sul (vão livre x = -29.10..-27.30 até y = 2.65 -> 1,80 × 2,65 m!)
    bx(-29.10, 2.65, -12.20, -27.30, 2.95, -10.50, C.stairStone);
    bx(-29.10, 2.95, -12.20, -27.30, 4.10, -10.50, C.brickMid);
    // Ombreira Oeste do Vão Sul (x = -31.10..-29.10, z = -12.25..-10.50)
    bx(-31.10, 0.00, -12.25, -29.10, 4.10, -10.50, C.brick);

    // Pilar Central da fachada leste de R1 (x = -26.90..-24.90, z = -16.05..-14.85)
    bx(-26.90, 0.00, -16.05, -24.90, 4.10, -14.85, C.brick);
    bx(-24.92, 0.95, -15.90, -24.84, 3.55, -14.95, C.plaster);
    // Vergas retas de pedra nos 2 vãos leste de R1 (z = -14.85..-12.20 e z = -17.65..-16.05, livres até y = 2.65!)
    bx(-26.90, 2.65, -14.85, -24.90, 2.92, -12.20, C.stairStone);
    bx(-26.90, 2.92, -14.85, -24.90, 4.10, -12.20, C.brickMid);
    bx(-26.90, 2.65, -17.65, -24.90, 2.92, -16.05, C.stairStone);
    bx(-26.90, 2.92, -17.65, -24.90, 4.10, -16.05, C.brickMid);

    // Pilar Norte da fachada leste de R1 (x = -26.90..-24.90, z = -21.90..-17.65)
    bx(-26.90, 0.00, -21.90, -24.90, 4.10, -17.65, C.brick);
    bx(-24.92, 0.95, -20.60, -24.84, 3.55, -18.00, C.plaster);

    // Parede Oeste e Canto NO de R1 (acompanhando OUTLINE)
    bx(-31.15, 0.00, -15.10, -30.15, 4.10, -12.25, C.brickPerimDark);
    bx(-32.55, 0.00, -20.60, -31.15, 4.10, -15.10, C.brickPerimeter);
    // Fechamento Norte de R1 (x = -31.15..-26.90, z = -21.90..-20.65)
    bx(-31.15, 0.00, -21.90, -26.90, 4.10, -20.65, C.brickPerimeter);

    // Teto plano de alvenaria de R1 (y = 3.72..4.10) com claraboia rotacionada em z = -18.30..-16.50
    bx(-31.10, 3.72, -16.50, -25.00, 4.10, -10.60, C.brickMid);
    bx(-32.40, 3.72, -21.70, -25.00, 4.10, -18.30, C.brickMid);
    bx(-27.45, 3.72, -18.30, -25.00, 4.10, -16.50, C.brickMid);
    bx(-32.40, 3.72, -18.30, -29.85, 4.10, -16.50, C.brickMid);
    // Platibanda baixa no perímetro do teto (topo y = 4.42 m -> rotação exata de E1!)
    bx(-31.10, 4.10, -10.85, -24.90, 4.42, -10.50, C.brickDark);
    bx(-32.55, 4.10, -21.90, -24.90, 4.42, -21.55, C.brickDark);
    bx(-25.25, 4.10, -21.90, -24.90, 4.42, -10.50, C.brickDark);
    bx(-32.55, 4.10, -21.90, -32.20, 4.42, -15.10, C.brickDark);
    // Vigas de madeira na claraboia
    for (const bxBeam of [-29.30, -28.65, -28.00]) {
      bx(bxBeam, 3.82, -18.30, bxBeam + 0.16, 4.02, -16.50, C.timber);
    }
    // Bancada baixa de pedra na parede oeste interna (rot. do entulho em z = -15.10..-12.30, h = 1.40)
    bx(-30.15, 0.00, -15.10, -29.50, 1.40, -12.30, C.stairStone);

    // --- R3 <-> E3: MURO EM T DO PÁTIO NO (rotação 180° exata de E3) ---
    // Braço N-S (x = -16.70..-15.20, z = -14.30..-10.10, h = 2.75 m)
    bx(-16.70, 0.00, -14.30, -15.20, 2.75, -10.10, C.brick);
    bx(-16.76, 0.85, -14.05, -16.68, 2.45, -12.20, C.plasterDark);
    // Braço L-O (x = -21.20..-16.70, z = -12.05..-10.60, alturas 2.35 / 2.10 / 1.55 m — sem porta entabuada!)
    bx(-17.50, 0.00, -12.05, -16.70, 2.35, -10.60, C.brick);
    bx(-19.10, 0.00, -12.05, -17.50, 2.35, -10.60, C.brickMid);
    bx(-18.90, 0.80, -10.62, -17.70, 2.05, -10.54, C.plaster);
    bx(-20.25, 0.00, -12.05, -19.10, 2.10, -10.60, C.brick);
    bx(-21.20, 0.00, -12.05, -20.25, 1.55, -10.60, C.brickMid);

    // --- CW4a/b: Muretas baixas NO (rotação 180° exata das 2 muretas SE do Caminhão) ---
    bx(-13.60, 0.00, -11.95, -12.20, 1.55, -10.60, C.brickPerimeter);
    bx(-13.30, 1.55, -11.65, -12.30, 1.95, -10.75, C.brickPerimDark);
    bx(-16.20, 0.00, -10.10, -14.80, 1.35,  -8.60, C.brickMid);
    bx(-15.85, 1.35,  -9.75, -14.95, 1.72,  -8.75, C.brickDark);

    // --- R2 <-> E2: PAREDE ALTA & PÓRTICO NORTE-OESTE (rotação 180° exata de E2) ---
    // Bloco alto principal (x = -17.40..-14.60, z = -19.50..-14.30, h = 4.65 m)
    bx(-16.70, 0.00, -19.50, -15.20, 4.65, -14.30, C.brick);
    bx(-15.20, 0.00, -16.50, -14.60, 4.40, -14.80, C.brickMid);
    bx(-17.40, 0.00, -19.30, -16.70, 4.20, -17.60, C.brickMid);
    bx(-16.76, 1.00, -17.45, -16.68, 4.10, -14.65, C.plaster);
    // Ombreiras do Pórtico NO (vão livre z = -21.75..-19.75 -> 2,00 m aberto em cima!)
    bx(-16.70, 0.00, -19.75, -15.20, 4.85, -19.50, C.brick);
    bx(-16.70, 0.00, -22.00, -15.20, 4.85, -21.75, C.brick);
    // Viga alta de pedra/madeira a y = 3.25..3.55 (passagem 100% livre abaixo!)
    bx(-16.72, 3.25, -21.75, -15.18, 3.55, -19.75, C.timber);
    // Pilar Norte do Pórtico (x = -16.70..-15.20, z = -25.15..-22.00, h = 4.65 m)
    bx(-16.70, 0.00, -25.15, -15.20, 4.65, -22.00, C.brick);

    // --- R4 <-> E4: MURO NORTE DO PÁTIO NO (rotação 180° exata do Muro Sul Desmoronamento) ---
    bx(-24.90, 0.00, -23.40, -16.70, 2.65, -22.45, C.brickPerimeter, { ry: -0.17 });
    // Mureta baixa de arenito encostada (rot. dos sacos de areia: h = 1.35 m -> tiro livre a 1.60!)
    bx(-24.60, 0.00, -22.35, -17.10, 1.35, -21.40, C.stairStone);

    // --- R7 <-> E7: ALA NOROESTE + PLATAFORMA ESCALÁVEL (rotação 180° da Ala Leste da Ruína) ---
    // Conflito com Pilares (plataforma em x = -12..-5.75, z = -26.8..-21 e pilarzinho -10.3..-9.4, -19.2..-18.2):
    // Fachada Sul do R7 (z = -16.55..-14.55) fica 100% livre ao sul de Pilares; plataforma escalável recortada em x = -11.20!
    bx(-14.60, 0.00, -16.55, -12.00, 2.05, -14.55, C.brickMid);
    bx(-14.60, 4.15, -16.55, -12.00, 5.25, -14.55, C.brick);
    bx(-14.60, 2.05, -16.55, -14.25, 4.15, -14.55, C.brick);
    bx(-12.35, 2.05, -16.55, -12.00, 4.15, -14.55, C.brick);
    // Pilar Leste da fachada sul de R7 (x = -12.00..-9.30, z = -16.55..-14.55, h = 4.12 m — livre!)
    bx(-12.00, 0.00, -16.55,  -9.30, 4.12, -14.55, C.brickMid);
    bx(-11.65, 1.00, -14.57,  -9.65, 3.55, -14.48, C.plaster);
    // Plataforma escalável de pedra (x = -14.60..-11.20, z = -19.40..-16.50, y = 2.08 m — recortada 1,9 m antes de Pilares)
    bx(-14.60, 0.00, -19.40, -11.20, 2.04, -16.50, C.brickMid);
    bx(-14.55, 2.04, -19.35, -11.25, 2.08, -16.55, C.stairStone);
    // 3 degraus de pedra na face norte para subir à plataforma (y = 0.45 / 0.90 / 1.45 -> fácil de escalar!)
    bx(-12.50, 0.00, -20.15, -11.30, 0.45, -19.40, C.stairRiser);
    bx(-13.60, 0.00, -20.15, -12.50, 0.90, -19.40, C.stairStone);
    bx(-14.50, 0.00, -20.10, -13.60, 1.45, -19.40, C.stairRiser);
    // Pilar Norte-Oeste da Fachada Norte (x = -15.20..-13.00, z = -26.20..-25.15, h = 5.25 m — fora de Pilares!)
    bx(-15.20, 0.00, -26.20, -13.00, 5.25, -25.15, C.brick);
    bx(-13.00, 0.00, -26.20, -12.00, 1.35, -25.25, C.brickPerimeter);

    // --- R8 <-> E8: GUARITA DE PEDRA (SO) — rotação 180° da Casamata de Pilares NE ---
    // Pegada exata 4,60 × 2,10 m, h = 3,30 m (Δh = 0,0 cm!); deslocada 2,0 m para oeste (x = -12.60..-8.00)
    // para manter vão livre de 2,00 m na saída dos degraus oeste da Ruína (x = -6.00, z = 19.45..22.15)!
    bx(-12.60, 0.00, 18.95,  -8.00, 3.22, 21.05, C.brick);
    bx(-12.60, 0.00, 18.95,  -8.00, 0.95, 21.05, C.brickDark);
    bx(-12.15, 1.05, 18.91,  -8.45, 2.85, 18.97, C.plaster);
    bx(-12.15, 1.05, 21.03,  -8.45, 2.85, 21.09, C.plasterDark);
    bx(-12.60, 3.22, 18.95,  -8.00, 3.30, 21.05, C.stairStone); // cornija de arenito no topo (h = 3.30 m!)

    // --- PÁTIO OESTE: 3 VARIANTES SELECIONÁVEIS (OESTE_VARIANTE = 'A' | 'B' | 'C') ---
    if (OESTE_VARIANTE === 'A') {
      // OPÇÃO A: CANAL DE ÁGUA NATURAL (leito em y = -1.20 m, água visual em y = -0.72 m -> 0,48 m andável)
      westCuts = [
        [-25.10, -9.60, -21.50,  9.60],
        [-21.50, -7.80, -19.70, -6.00],
        [-21.50,  6.40, -19.70,  8.20],
        [-26.90, -7.80, -25.10, -6.00],
        [-26.90,  6.40, -25.10,  8.20],
      ];
      westBasins = westCuts.map(([x0, z0, x1, z1]) => [x0, z0, x1, z1, -1.20]);

      // Leito de pedra do canal (y = -1.35..-1.20)
      bx(-25.10, -1.35, -9.60, -21.50, -1.20, 9.60, C.stoneTrackDark);
      // Fechamentos Norte (comporta) e Sul (escoamento)
      bx(-25.32, -1.20, -9.84, -21.28, 0.00, -9.60, C.brickMid);
      bx(-25.32, -1.20,  9.60, -21.28, 0.00,  9.84, C.brickMid);
      bx(-25.36, -0.08, -9.88, -21.24, 0.05, -9.56, C.stairStone);
      bx(-25.36, -0.08,  9.56, -21.24, 0.05,  9.88, C.stairStone);
      // Margens de arenito/alvenaria nos trechos sem escada
      for (const [z0, z1] of [[-9.60, -7.80], [-6.00, 6.40], [8.20, 9.60]]) {
        bx(-21.50, -1.20, z0, -21.26, 0.00, z1, C.brickMid);
        bx(-21.52, -0.08, z0, -21.22, 0.05, z1, C.stairStone);
        bx(-25.34, -1.20, z0, -25.10, 0.00, z1, C.brickMid);
        bx(-25.38, -0.08, z0, -25.08, 0.05, z1, C.stairStone);
      }
      // 4 escadas compactas embutidas (2 por lado, 6 degraus de 0.20 x 0.30 m, largura 1,80 m)
      for (const [z0, z1] of [[-7.80, -6.00], [6.40, 8.20]]) {
        // Lado Leste
        bx(-21.50, -1.35, z0, -19.70, -1.20, z1, C.stoneTrackDark);
        for (let i = 0; i < 6; i++) {
          const x0 = -21.50 + i * 0.30;
          const yTop = -1.20 + (i + 1) * 0.20;
          bx(x0, -1.20, z0, -19.70, yTop, z1, i % 2 === 0 ? C.stairStone : C.stairRiser);
        }
        bx(-21.50, -1.20, z0 - 0.14, -19.70, 0.04, z0, C.brickMid);
        bx(-21.50, -1.20, z1, -19.70, 0.04, z1 + 0.14, C.brickMid);
        // Lado Oeste
        bx(-26.90, -1.35, z0, -25.10, -1.20, z1, C.stoneTrackDark);
        for (let i = 0; i < 6; i++) {
          const x1 = -25.10 - i * 0.30;
          const yTop = -1.20 + (i + 1) * 0.20;
          bx(-26.90, -1.20, z0, x1, yTop, z1, i % 2 === 0 ? C.stairStone : C.stairRiser);
        }
        bx(-26.90, -1.20, z0 - 0.14, -25.10, 0.04, z0, C.brickMid);
        bx(-26.90, -1.20, z1, -25.10, 0.04, z1 + 0.14, C.brickMid);
      }
      // 2 Pontes de pedra em arco baixo (deck em y = 0.85..0.98 -> 2,05 m livres por baixo!)
      const addArchBridge = (z0, z1) => {
        bx(-25.10, 0.90, z0, -21.50, 1.02, z1, C.stairStone);
        // Parapeitos baixos (topo 1.38 m -> tiro livre a 1.60 m!)
        bx(-25.10, 1.02, z0, -21.50, 1.42, z0 + 0.20, C.brickMid);
        bx(-25.10, 1.02, z1 - 0.20, -21.50, 1.42, z1, C.brickMid);
        // 5 degraus suaves nas 2 cabeceiras (0.196 x 0.30 m)
        for (let i = 0; i < 5; i++) {
          const yTop = (i + 1) * 0.204;
          const ex0 = -21.50 + (4 - i) * 0.30, ex1 = ex0 + 0.30;
          bx(ex0, 0.00, z0, ex1, yTop, z1, i % 2 === 0 ? C.stairStone : C.stairRiser);
          const wx1 = -25.10 - (4 - i) * 0.30, wx0 = wx1 - 0.30;
          bx(wx0, 0.00, z0, wx1, yTop, z1, i % 2 === 0 ? C.stairStone : C.stairRiser);
        }
      };
      addArchBridge(-1.60, 1.60);
      addArchBridge( 3.60, 5.60);

    } else if (OESTE_VARIANTE === 'B') {
      // OPÇÃO B: PÁTIO-CISTERNA REBAIXADO (8,0 x 11,2 m em y = -1.20 m, 4 escadarias simétricas, colunas nos cantos)
      westCuts = [
        [-25.80, -5.60, -17.80,  5.60],
        [-27.60, -1.40, -25.80,  1.40],
        [-17.80, -1.40, -16.00,  1.40],
        [-23.20, -7.40, -20.40, -5.60],
        [-23.20,  5.60, -20.40,  7.40],
      ];
      westBasins = westCuts.map(([x0, z0, x1, z1]) => [x0, z0, x1, z1, -1.20]);

      // Piso da cisterna (y = -1.35..-1.20)
      bx(-25.80, -1.35, -5.60, -17.80, -1.20, 5.60, C.stoneTrackDark);
      // Paredes internas Oeste e Leste (abertas nas escadas z = -1.40..+1.40) + borda e parapeito baixo (0.52 m)
      for (const [z0, z1] of [[-5.60, -1.40], [1.40, 5.60]]) {
        bx(-26.06, -1.20, z0, -25.80, 0.00, z1, C.brickMid);
        bx(-26.10, -0.08, z0, -25.78, 0.06, z1, C.stairStone);
        bx(-26.06,  0.06, z0 + 0.35, -25.80, 0.54, z1 - 0.35, C.brickPerimeter);
        bx(-17.80, -1.20, z0, -17.54, 0.00, z1, C.brickMid);
        bx(-17.82, -0.08, z0, -17.50, 0.06, z1, C.stairStone);
        bx(-17.80,  0.06, z0 + 0.35, -17.54, 0.54, z1 - 0.35, C.brickPerimeter);
      }
      // Paredes internas Norte e Sul (abertas nas escadas x = -23.20..-20.40)
      for (const [x0, x1] of [[-25.80, -23.20], [-20.40, -17.80]]) {
        bx(x0, -1.20, -5.86, x1, 0.00, -5.60, C.brickMid);
        bx(x0, -0.08, -5.90, x1, 0.06, -5.58, C.stairStone);
        bx(x0 + 0.25, 0.06, -5.86, x1 - 0.25, 0.54, -5.60, C.brickPerimeter);
        bx(x0, -1.20,  5.60, x1, 0.00,  5.86, C.brickMid);
        bx(x0, -0.08,  5.58, x1, 0.06,  5.90, C.stairStone);
        bx(x0 + 0.25, 0.06,  5.60, x1 - 0.25, 0.54,  5.86, C.brickPerimeter);
      }
      // Escadaria Oeste (x = -27.60..-25.80, z = -1.40..+1.40)
      bx(-27.60, -1.35, -1.40, -25.80, -1.20, 1.40, C.stoneTrackDark);
      for (let i = 0; i < 6; i++) {
        const x1 = -25.80 - i * 0.30, yTop = -1.20 + (i + 1) * 0.20;
        bx(-27.60, -1.20, -1.40, x1, yTop, 1.40, i % 2 === 0 ? C.stairStone : C.stairRiser);
      }
      bx(-27.60, -1.20, -1.56, -25.80, 0.06, -1.40, C.brickMid);
      bx(-27.60, -1.20,  1.40, -25.80, 0.06,  1.56, C.brickMid);
      // Escadaria Leste (x = -17.80..-16.00, z = -1.40..+1.40)
      bx(-17.80, -1.35, -1.40, -16.00, -1.20, 1.40, C.stoneTrackDark);
      for (let i = 0; i < 6; i++) {
        const x0 = -17.80 + i * 0.30, yTop = -1.20 + (i + 1) * 0.20;
        bx(x0, -1.20, -1.40, -16.00, yTop, 1.40, i % 2 === 0 ? C.stairStone : C.stairRiser);
      }
      bx(-17.80, -1.20, -1.56, -16.00, 0.06, -1.40, C.brickMid);
      bx(-17.80, -1.20,  1.40, -16.00, 0.06,  1.56, C.brickMid);
      // Escadaria Norte (x = -23.20..-20.40, z = -7.40..-5.60)
      bx(-23.20, -1.35, -7.40, -20.40, -1.20, -5.60, C.stoneTrackDark);
      for (let i = 0; i < 6; i++) {
        const z1 = -5.60 - i * 0.30, yTop = -1.20 + (i + 1) * 0.20;
        bx(-23.20, -1.20, -7.40, -20.40, yTop, z1, i % 2 === 0 ? C.stairStone : C.stairRiser);
      }
      bx(-23.36, -1.20, -7.40, -23.20, 0.06, -5.60, C.brickMid);
      bx(-20.40, -1.20, -7.40, -20.24, 0.06, -5.60, C.brickMid);
      // Escadaria Sul (x = -23.20..-20.40, z = +5.60..+7.40)
      bx(-23.20, -1.35, 5.60, -20.40, -1.20, 7.40, C.stoneTrackDark);
      for (let i = 0; i < 6; i++) {
        const z0 = 5.60 + i * 0.30, yTop = -1.20 + (i + 1) * 0.20;
        bx(-23.20, -1.20, z0, -20.40, yTop, 7.40, i % 2 === 0 ? C.stairStone : C.stairRiser);
      }
      bx(-23.36, -1.20, 5.60, -23.20, 0.06, 7.40, C.brickMid);
      bx(-20.40, -1.20, 5.60, -20.24, 0.06, 7.40, C.brickMid);

      // Ilhota central baixa (degrau 0.35 m -> subível direto!) + mureta tática baixa (topo +0.05 m -> tiro livre de cima!)
      bx(-23.00, -1.20, -1.50, -20.60, -0.85, 1.50, C.stairStone);
      bx(-22.25, -0.85, -0.95, -21.35,  0.05, 0.95, C.brickMid);
      // Colisão das 4 colunas quebradas nos cantos
      for (const [cx, cz, h] of [[-26.25, -6.05, 2.25], [-17.35, -6.05, 2.80], [-26.25, 6.05, 1.95], [-17.35, 6.05, 2.50]]) {
        bx(cx - 0.45, 0.00, cz - 0.45, cx + 0.45, h, cz + 0.45, C.stairStone);
      }

    } else if (OESTE_VARIANTE === 'C') {
      // OPÇÃO C: JARDIM EM 3 TERRAÇOS (+0.90 / 0.00 / -0.90 m) + AQUEDUTO DE PEDRA EM 3 ARCOS
      westCuts = [
        [-26.80, 3.00, -17.60,  8.20],
        [-21.30, 8.20, -19.65,  9.50],
        [-17.60, 4.80, -16.10,  6.80],
      ];
      westBasins = westCuts.map(([x0, z0, x1, z1]) => [x0, z0, x1, z1, -0.90]);

      // 1. TERRAÇO SUPERIOR NORTE (y = +0.90 m, x = -26.80..-17.60, z = -8.60..-3.00)
      bx(-26.80, 0.00, -8.20, -17.60, 0.84, -3.00, C.brickMid);
      bx(-26.84, 0.84, -8.24, -17.56, 0.90, -2.96, C.stairStone);
      // Escadas do Terraço Superior (5 degraus de 0.18 x 0.30 m = 1,50 m)
      // Sul-Oeste (descendo pro Terraço Central 0.00): x = -25.80..-23.40, z = -3.00..-1.50
      for (let i = 0; i < 5; i++) {
        const z0 = -3.00 + i * 0.30, yTop = 0.90 - (i + 1) * 0.18 + 0.18;
        bx(-25.80, 0.00, z0, -23.40, 0.90 - i * 0.18, z0 + 0.30, i % 2 === 0 ? C.stairStone : C.stairRiser);
      }
      // Sul-Leste (descendo pro Terraço Central 0.00): x = -21.30..-19.65, z = -3.00..-1.50
      for (let i = 0; i < 5; i++) {
        const z0 = -3.00 + i * 0.30;
        bx(-21.30, 0.00, z0, -19.65, 0.90 - i * 0.18, z0 + 0.30, i % 2 === 0 ? C.stairStone : C.stairRiser);
      }
      // Norte (descendo pro pátio NO 0.00): x = -21.30..-19.65, z = -10.10..-8.60
      for (let i = 0; i < 5; i++) {
        const z0 = -9.50 + i * 0.26;
        bx(-21.30, 0.00, z0, -19.65, (i + 1) * 0.18, z0 + 0.26, i % 2 === 0 ? C.stairStone : C.stairRiser);
      }
      // Leste (descendo pro corredor do Templo 0.00): x = -17.60..-16.10, z = -6.80..-4.80
      for (let i = 0; i < 5; i++) {
        const x0 = -17.60 + i * 0.30;
        bx(x0, 0.00, -6.80, x0 + 0.30, 0.90 - i * 0.18, -4.80, i % 2 === 0 ? C.stairStone : C.stairRiser);
      }

      // 2. TERRAÇO INFERIOR SUL (y = -0.90 m, x = -26.80..-17.60, z = +3.00..+8.60)
      bx(-26.80, -1.05, 3.00, -17.60, -0.90, 8.20, C.stoneTrack);
      // Paredes de contenção do Terraço Inferior
      bx(-27.04, -0.90, 3.00, -26.80, 0.04, 8.20, C.brickMid); // Oeste
      bx(-17.60, -0.90, 3.00, -17.36, 0.04, 4.80, C.brickMid); // Leste N
      bx(-17.60, -0.90, 6.80, -17.36, 0.04, 8.20, C.brickMid); // Leste S
      bx(-26.80, -0.90, 8.20, -21.30, 0.04, 8.44, C.brickMid); // Sul O
      bx(-19.65, -0.90, 8.20, -17.60, 0.04, 8.44, C.brickMid); // Sul L
      // Parede Norte do Terraço Inferior (aberta nas 2 escadas em x = -25.80..-23.40 e -21.30..-19.65)
      bx(-26.80, -0.90, 2.84, -25.80, 0.04, 3.00, C.brickMid);
      bx(-23.40, -0.90, 2.84, -21.30, 0.04, 3.00, C.brickMid);
      bx(-19.65, -0.90, 2.84, -17.60, 0.04, 3.00, C.brickMid);
      // Escadas Norte-Oeste e Norte-Leste (embutidas dentro do Terraço Inferior em z = 3.00..4.50)
      for (let i = 0; i < 5; i++) {
        const z0 = 3.00 + i * 0.30;
        const yTop = -(i + 1) * 0.18 + 0.18; // 0.00 -> -0.72
        bx(-25.80, -0.90, z0, -23.40, yTop, z0 + 0.30, i % 2 === 0 ? C.stairStone : C.stairRiser);
        bx(-21.30, -0.90, z0, -19.65, yTop, z0 + 0.30, i % 2 === 0 ? C.stairStone : C.stairRiser);
      }
      // Escada Sul (subindo pro pátio SO 0.00): x = -21.30..-19.65, z = 8.20..9.50 + muretas laterais fechando o corte
      bx(-21.30, -1.05, 8.20, -19.65, -0.90,  9.50, C.stoneTrack);
      bx(-21.46, -0.90, 8.20, -21.30,  0.04,  9.54, C.brickMid);
      bx(-19.65, -0.90, 8.20, -19.49,  0.04,  9.54, C.brickMid);
      for (let i = 0; i < 5; i++) {
        const z0 = 8.20 + i * 0.26;
        bx(-21.30, -0.90, z0, -19.65, -0.90 + (i + 1) * 0.18, z0 + 0.26, i % 2 === 0 ? C.stairStone : C.stairRiser);
      }
      // Escada Leste (subindo pro corredor do Templo 0.00): x = -17.60..-16.10, z = 4.80..6.80 + muretas laterais fechando o corte
      bx(-17.60, -1.05, 4.80, -16.10, -0.90, 6.80, C.stoneTrack);
      bx(-17.60, -0.90, 4.64, -16.06,  0.04, 4.80, C.brickMid);
      bx(-17.60, -0.90, 6.80, -16.06,  0.04, 6.96, C.brickMid);
      for (let i = 0; i < 5; i++) {
        const x0 = -17.60 + i * 0.30;
        bx(x0, -0.90, 4.80, x0 + 0.30, -0.90 + (i + 1) * 0.18, 6.80, i % 2 === 0 ? C.stairStone : C.stairRiser);
      }

      // 3. AQUEDUTO BAIXO DE PEDRA EM 3 ARCOS (x = -22.90..-21.50, z = -9.70..+9.70, vão livre >= 2.70 m!)
      // 4 Pilares
      bx(-22.90,  0.00, -9.70, -21.50, 3.60, -8.60, C.brick);
      bx(-22.90,  0.00, -3.55, -21.50, 3.60, -2.45, C.brick);
      bx(-22.90, -0.90,  2.45, -21.50, 3.60,  3.55, C.brick);
      bx(-22.90, -0.90,  8.60, -21.50, 3.60,  9.70, C.brick);
      // Corpo superior do aqueduto (y = 3.60..4.20, passagem livre por baixo, topo não andável)
      bx(-22.90,  3.60, -9.70, -21.50, 4.20,  9.70, C.brickMid);
    }

    // --- COBERTURAS DO PÁTIO OESTE (rotação 180° exata das coberturas do pátio leste, 6 vs 6!) ---
    // CW1 <-> C1 (Contêiner Bege Alto): Bloco/Cisterna Seca de Alvenaria (x = -21.27..-18.28, z = +10.48..+11.92, h = 2.00)
    bx(-21.25, 0.00, 10.50, -18.30, 0.20, 11.90, C.brickDark);
    bx(-21.23, 0.20, 10.52, -18.32, 1.90, 11.88, C.brick);
    bx(-21.27, 1.90, 10.48, -18.28, 2.00, 11.92, C.stairStone);
    bx(-20.90, 0.45, 10.46, -18.65, 1.65, 10.54, C.plaster);
    // CW2 <-> C2 (Caixa Verde-Oliva Baixa): Mureta-Banco de Arenito (x = -21.27..-18.28, z = +11.91..+14.09, h = 1.22, tiro livre!)
    bx(-21.25, 0.00, 11.95, -18.30, 1.12, 14.05, C.brickMid);
    bx(-21.27, 1.12, 11.91, -18.28, 1.22, 14.09, C.stairStone);
    // CW3 <-> C3 (3 Caçambas NE): 3 Cochos / Bancadas de Pedra na fachada SO do Templo (x = -14.05..-11.85, z = +6.10..+10.05, h = 1.25)
    bx(-14.05, 0.00, 6.10, -11.85, 0.10, 10.05, C.brickDark);
    for (const [z0, z1] of [[6.15, 7.30], [7.45, 8.65], [8.80, 10.00]]) {
      bx(-13.95, 0.10, z0, -11.95, 1.16, z1, C.brickMid);
      bx(-13.98, 1.16, z0 - 0.02, -11.92, 1.25, z1 + 0.02, C.stairStone);
    }

    // Waypoints do lado oeste (rotação 180°)
    waypoints.push(
      [-28.5, 0.0,  0.0],
      [-28.5, 0.0,  4.25],
      [-28.5, 0.0, -9.5],
      [-28.2, 0.0, -16.8],
      [-23.3, 0.0, -7.5],
      [-23.3, 0.0,  0.0],
      [-23.3, 0.0,  7.5],
      [-17.5, 0.0,  0.0],
      [-17.5, 0.0,  8.5],
      [-17.5, 0.0, -16.5],
      [-16.0, 0.0, -20.75],
      [-13.5, 0.0, -22.5],
      [-14.0, 0.0,  17.5],
      [ -7.0, 0.0,  20.5],
    );
  }



  // ============================================================
  //  VARIANTE ESPELHO — BASE DE VOLUMES LISOS
  //  Cada sólido do lado leste (x >= 0) que não pertence à praça/templo central
  //  já construído nos dois lados vira um bloco liso de arenito na posição
  //  espelhada x -> -x, com a mesma altura. Vãos, portas, arcos e escadas ficam.
  // ============================================================
  function buildWestEspelho() {
    const SAND = C.stairStone;
    const src = boxes.slice();
    // Relevo já existente no oeste (continuação do relevo de Pilares, x = -6..0) não é o espelho do leste.
    // Onde o espelho de uma célula de relevo do leste cai em cima dele, a célula antiga sai e entra o espelho.
    const eastTerrainMirrors = src.filter((o) => o.b && o.terrain && o.b[0] >= -0.001).map((o) => [-o.b[3], o.b[1], o.b[2], -o.b[0], o.b[4], o.b[5]]);
    const overlapsMirrorTerrain = (b) => eastTerrainMirrors.some((m) => {
      const ox = Math.min(m[3], b[3]) - Math.max(m[0], b[0]);
      const oz = Math.min(m[5], b[5]) - Math.max(m[2], b[2]);
      return ox > 0.03 && oz > 0.03;
    });
    for (let i = boxes.length - 1; i >= 0; i--) {
      const o = boxes[i];
      if (o.b && o.terrain && o.b[0] < -0.05 && overlapsMirrorTerrain(o.b)) boxes.splice(i, 1);
    }
    // Sobras já construídas no oeste de Pilares (norte) e da Ruína (sul), fora do templo central,
    // não são o espelho do leste. Saem para entrar o espelho exato.
    for (let i = boxes.length - 1; i >= 0; i--) {
      const o = boxes[i];
      if (!o.b || o.terrain) continue;
      const b = o.b;
      if (b[3] > 0.02 || b[0] >= -0.02) continue;
      if (b[5] < -11.6 || b[2] > 13.2) boxes.splice(i, 1);
    }
    const westExisting = boxes.filter((o) => o.b && o.b[0] < -0.05);
    const overlapsWest = (m) => westExisting.some((w) => {
      const b = w.b;
      const ox = Math.min(m[3], b[3]) - Math.max(m[0], b[0]);
      const oy = Math.min(m[4], b[4]) - Math.max(m[1], b[1]);
      const oz = Math.min(m[5], b[5]) - Math.max(m[2], b[2]);
      return ox > 0.03 && oy > 0.03 && oz > 0.03;
    });
    // Detalhes de fachada do templo central (pilastras e andaime), colados na fachada já construída do oeste.
    const facadeDetail = (b) => b[0] >= 11.3 && b[3] <= 12.35 && b[2] > -11.0 && b[5] < 11.0 && b[4] > 1.0;
    const out = [];
    for (const o of src) {
      if (!o.b) continue;
      const b = o.b;
      if (b[0] < -0.001) continue;            // cruza x = 0 ou já está no oeste
      if (b[4] <= 0.06 && !o.terrain) continue; // tábuas rente ao chão
      const m = [-b[3], b[1], b[2], -b[0], b[4], b[5]];
      if (overlapsWest(m)) continue;           // praça e templo central já existem no oeste
      if (facadeDetail(b)) continue;
      if (b[1] >= 1.75 && b[3] <= 6.10 && b[2] >= -6.10 && b[5] <= 6.10) continue; // friso da praça
      const mb = m.map((v) => Math.round(v * 1000) / 1000);
      const nb = { b: mb, c: SAND, hide: true }; // visual no GLB espelho
      if (o.ry) nb.ry = -o.ry;
      if (o.terrain) {
        const [tx0, , tz0, tx1, , tz1] = mb;
        const underNewSw = OESTE_VARIANTE === 'ADOBE' && tx1 > -26.0 && tx0 < -16.0 && tz1 > 7.0 && tz0 < 21.0;
        if (underNewSw) {
          boxes.push({ b: [0, -10, 0, 0, -10, 0], c: C.brick, hide: true });
          out.push({ src: b, dst: [0, -10, 0, 0, -10, 0] });
          continue;
        }
        nb.terrain = true; delete nb.hide; nb.c = o.c; if (o.look) nb.look = o.look;
      } else if (OESTE_VARIANTE === 'ADOBE') {
        const [x0, y0, z0, x1, y1, z1] = mb;
        // Substituir o aglomerado do Desmoronamento espelhado pela Casinha sem Teto com escadas nos dois lados
        // (mantendo a Cobertura baixa central em x:-13.60..-12.20, z:10.60..11.95 intacta)
        const isDesmCluster = !o.terrain && x0 >= -21.30 && x1 <= -9.20 && z0 >= 8.50 && z1 <= 20.55;
        if (isDesmCluster) continue;
        // Prédio da varanda antigo na esquina SW (16 slots: índices 636..646 e 650..654):
        // mantidos como caixas zero-size ocultas para preservar os índices do editor (skyline-editor.js).
        const isOldSwBackWall = (x0 <= -31.10 && x1 <= -30.10 && z0 >= 12.20 && z1 <= 20.70)
          || (x0 <= -31.10 && x1 <= -26.85 && z0 >= 20.60 && z1 <= 21.95);
        const isOldSwGallery = !o.terrain && !isOldSwBackWall && x0 >= -32.60 && x1 <= -24.80 && z0 >= 10.40 && z1 <= 22.00;
        if (isOldSwGallery) {
          boxes.push({ b: [0, -10, 0, 0, -10, 0], c: C.brick, hide: true });
          out.push({ src: b, dst: [0, -10, 0, 0, -10, 0] });
          continue;
        }
        const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
        const minDim = Math.min(dx, dy, dz);
        // Sub-peças finas de contêiner (nervuras/tampas), caçambas (alças/tampas) e placas de fachada ficam hide (cobertas pelo acabamento adobe no GLB)
        const isContainerRib = x0 >= -21.35 && x1 <= -18.20 && z0 >= -14.15 && z1 <= -10.40 && minDim < 0.25;
        const isPalletSlat = x0 >= -21.45 && x1 <= -21.18 && z0 >= -11.60 && z1 <= -10.65;
        const isDumpsterTrim = x0 >= -14.10 && x1 <= -11.80 && z0 >= -10.10 && z1 <= -6.05 && minDim < 0.14;
        const isFacadePlate = (dx <= 0.09 || dz <= 0.09) && y1 > 1.5 && z0 > 10.0;
        const isNorthMonolith = x0 >= -24.85 && x1 <= -24.05 && z0 >= -12.15 && z1 <= -10.65;
        const isLeaningPlank = x0 >= -31.80 && x1 <= -31.40 && z0 >= -4.45 && z1 <= -3.40;
        const isSmallPot = x0 >= -12.70 && x1 <= -12.15 && z0 >= -6.10 && z1 <= -5.60;
        // Tema do mapa: o bloco do oeste usa a cor do seu gêmeo do leste quando ela é pedra, tijolo,
        // reboco, madeira ou barro da paleta do templo/leste. Cores de veículo (caminhão, contêiner,
        // caçambas) viram o tijolo do templo, sem trazer o objeto. Sai o reboco branco do adobe.
        const TEMA_PEDRA = new Set([C.brick, C.brickMid, C.brickDark, C.brickPerimeter, C.brickPerimDark, C.plaster, C.plasterDark, C.stairStone, C.stairRiser, C.stoneTrack, C.stoneTrackDark]);
        const TEMA_MADEIRA = new Set([C.timber, C.timberDark, C.plank, C.plankDark, C.pallet, C.palletDark, C.contBase]);
        const corTema = TEMA_PEDRA.has(o.c) || TEMA_MADEIRA.has(o.c) || o.c === C.clayPot ? o.c : C.brick;
        if (isContainerRib || isDumpsterTrim || isFacadePlate) {
          nb.c = corTema;
          nb.hide = true;
        } else if (isNorthMonolith) {
          nb.c = C.stoneTrack;
          delete nb.hide;
        } else if (isLeaningPlank || isPalletSlat) {
          nb.c = C.plank;
          delete nb.hide;
        } else if (isSmallPot) {
          nb.c = C.clayPot;
          delete nb.hide;
        } else {
          nb.c = corTema;
          delete nb.hide;
        }
      }
      boxes.push(nb);
      out.push({ src: b, dst: nb.b });
    }
    if (OESTE_VARIANTE === 'ADOBE') {
      // ============================================================
      //  SLOTS RESERVADOS DA ANTIGA CASINHA SEM TETO (41 slots, índices 671..711)
      //  Mantidos como caixas zero-size ocultas para preservar os índices do editor (skyline-editor.js).
      // ============================================================
      for (let k = 0; k < 41; k++) boxes.push({ b: [0, -10, 0, 0, -10, 0], c: C.brick, hide: true });

      // ============================================================
      //  PREENCHIMENTO ORIGINAL DA ÁREA NORTE (z < -12)
      //  Estruturas próprias do universo Docão (arenito/madeira no leste/centro, adobe/madeira no oeste)
      // ============================================================
      // 1. Abrigo Aberto Nordeste (pérgola 3,4x2,8 m, livre 2,85 m por baixo + mureta baixa + caixotes)
      for (const [px, pz] of [[16.80, -19.20], [19.98, -19.20], [16.80, -16.62], [19.98, -16.62]]) {
        bx(px, 0.00, pz, px + 0.22, 2.85, pz + 0.22, C.timber);
      }
      bx(16.70, 2.85, -19.30, 20.30, 3.00, -16.30, C.plankDark, { hide: true }); // teto visual no GLB
      bx(19.60, 0.00, -18.90, 20.15, 1.05, -16.70, C.brickMid); // mureta baixa pedra
      bx(18.65, 0.00, -18.90, 19.55, 0.95, -18.00, C.pallet);   // caixotes madeira

      // 2. Abrigo Aberto Noroeste (pérgola adobe/madeira 3,4x2,8 m, livre 2,85 m + mureta adobe + caixotes)
      for (const [px, pz] of [[-20.20, -19.20], [-17.02, -19.20], [-20.20, -16.62], [-17.02, -16.62]]) {
        bx(px, 0.00, pz, px + 0.22, 2.85, pz + 0.22, C.timber);
      }
      bx(-20.30, 2.85, -19.30, -16.70, 3.00, -16.30, C.plankDark, { hide: true }); // teto visual no GLB
      bx(-20.15, 0.00, -18.90, -19.60, 1.05, -16.70, C.brick);     // mureta baixa adobe
      bx(-19.55, 0.00, -18.90, -18.65, 0.95, -18.00, C.plaster); // pilha adobe/barro

      // 3. Mureta em Ruína Baixa com 2 Aberturas no Norte-Centro (z:-21.75..-21.20, y=1.08 m, tiros passam por cima)
      bx(-3.65, 0.00, -22.05, -2.20, 1.08, -21.45, C.brick); // trecho oeste (adobe)
      bx(-0.55, 0.00, -22.05,  0.90, 1.08, -21.45, C.brick);        // trecho centro (arenito)
      bx( 2.55, 0.00, -22.05,  4.00, 1.08, -21.45, C.brickMid);     // trecho leste (arenito)

      // 4. Poço Redondo/Octogonal de Pedra (cobertura 360° no Norte-Leste) e Cisterna Baixa de Adobe (Norte-Oeste)
      bx( 2.65, 0.00, -24.20,  4.15, 1.08, -22.70, C.brick, { hide: true });        // visual octogonal no GLB
      bx(-3.85, 0.00, -24.15, -2.65, 1.05, -22.95, C.brick, { hide: true }); // visual octogonal no GLB

      // 5. Cochos / Bancadas baixas flanqueando a saída do Arco Norte (deixa 5,4 m livres no eixo do arco)
      bx( 2.70, 0.00, -13.70,  4.40, 1.02, -12.30, C.brickMid);
      bx(-4.40, 0.00, -13.70, -2.70, 1.02, -12.30, C.brick);

      // 6. Coberturas na fachada norte do templo, cantos NE/NO e borda norte
      bx(  7.20, 0.00, -15.35,   9.80, 1.06, -14.35, C.pallet);           // pilha caixotes NE templo
      bx( -9.80, 0.00, -15.35,  -7.20, 1.06, -14.35, C.brick);     // bancada adobe NO templo
      bx( 11.80, 0.00, -15.55,  13.30, 1.05, -14.40, C.pallet);           // caixotes canto NE
      bx(-13.30, 0.00, -15.55, -11.80, 1.05, -14.40, C.plaster); // bloco canto NO
      bx(  7.40, 0.00, -24.45,   9.80, 1.05, -23.75, C.brickMid);         // mureta borda NE
      bx( -9.80, 0.00, -24.45,  -7.40, 1.05, -23.75, C.brick);     // mureta borda NO

      // 7. Toldos / pérgolas de passagem encostados na fachada norte do templo (2,85 m livres por baixo)
      for (const [px, pz] of [[6.45, -16.15], [10.35, -16.15], [-10.55, -16.15], [-6.65, -16.15]]) {
        bx(px, 0.00, pz, px + 0.20, 2.85, pz + 0.20, C.timber);
      }
      bx(  6.35, 2.85, -16.25,  10.65, 3.00, -14.25, C.plankDark, { hide: true });
      bx(-10.65, 2.85, -16.25,  -6.35, 3.00, -14.25, C.plankDark, { hide: true });

      // 8. Muretas baixas em L nas faixas abertas NE e NO (headglitch 1,08 m, fora das rotas)
      bx( 13.70, 0.00, -21.70,  16.30, 1.08, -21.05, C.brickMid);         // mureta NE
      bx( 15.65, 0.00, -21.05,  16.30, 1.08, -19.80, C.brick);            // retorno L NE
      bx(-16.30, 0.00, -21.70, -13.70, 1.08, -21.05, C.brick);     // mureta NO
      bx(-16.30, 0.00, -21.05, -15.65, 1.08, -19.80, C.plaster); // retorno L NO

      // ============================================================
      //  PRÉDIO QUADRADO DA ESQUINA SUDOESTE (CONCEITO M — ESCADAS LARGAS)
      //  Adicionado ao FINAL de boxes (índice 749+) para preservar índices do editor.
      //  Corpo quadrado: 9,40 x 9,40 m (x:-25.55..-16.15, z:7.10..16.50), 1 andar, piso terraço y=3,24 m.
      //  2 arcos abertos em cada face visível (Norte e Leste): 2,75 m largura x 2,80 m altura livre.
      //  2 escadas largas em V (4,10 m totais / 3,66 m degraus úteis): Oeste e Sul, 18 degraus 0,18x0,36 m.
      // ============================================================
      // --- Pilares Face Norte (z: 7.10..8.00, y: 0..2.94) ---
      bx(-25.55, 0.00,  7.10, -24.30, 2.94,  8.00, C.brick); // Pilar NW (1,25 m)
      bx(-21.55, 0.00,  7.10, -20.15, 2.94,  8.00, C.brick); // Pilar N-Centro (1,40 m)
      bx(-17.40, 0.00,  7.10, -16.15, 2.94,  8.35, C.brick); // Pilar Quina NE (1,25 x 1,25 m)
      // Verga acima dos 2 arcos Norte (vão livre y=0..2.80, largura 2,75 m cada)
      bx(-24.30, 2.80,  7.10, -21.55, 2.94,  8.00, C.brick); // Verga Arco N1
      bx(-20.15, 2.80,  7.10, -17.40, 2.94,  8.00, C.brick); // Verga Arco N2

      // --- Pilares Face Leste (x: -17.05..-16.15, y: 0..2.94) ---
      bx(-17.05, 0.00, 11.10, -16.15, 2.94, 12.50, C.brick); // Pilar E-Centro (1,40 m)
      bx(-17.05, 0.00, 15.25, -16.15, 2.94, 16.50, C.brick); // Pilar SE (1,25 m)
      // Verga acima dos 2 arcos Leste (vão livre y=0..2.80, largura 2,75 m cada)
      bx(-17.05, 2.80,  8.35, -16.15, 2.94, 11.10, C.brick); // Verga Arco E1
      bx(-17.05, 2.80, 12.50, -16.15, 2.94, 15.25, C.brick); // Verga Arco E2

      // --- Paredes traseiras sólidas do térreo (Oeste e Sul, encostadas nas escadas) ---
      bx(-25.55, 0.00,  8.00, -24.75, 2.94, 16.50, C.brickMid); // Parede Oeste do térreo
      bx(-24.75, 0.00, 15.70, -17.05, 2.94, 16.50, C.brickMid); // Parede Sul do térreo

      // --- Laje do terraço principal (9,40 x 9,40 m, piso y = 3,24 m) ---
      bx(-25.55, 2.94,  7.10, -16.15, 3.24, 16.50, C.plaster);

      // --- Patamares superiores e canto traseiro SW (maciço 0..3,24 m) ---
      bx(-29.65, 0.00, 13.58, -25.55, 3.24, 16.50, C.brick); // Patamar topo Escada Oeste
      bx(-25.55, 0.00, 16.50, -22.63, 3.24, 20.60, C.brick); // Patamar topo Escada Sul
      bx(-29.65, 0.00, 16.50, -25.55, 3.24, 20.60, C.brick); // Canto traseiro SW
      bx(-31.15, 0.00, 15.10, -29.65, 4.54, 20.65, C.brickMid); // Fechamento até muro oeste

      // --- Escada Oeste (larga: 4,10 m totais / 3,66 m degraus úteis, 18 degraus 0,18x0,36 m) ---
      for (let i = 0; i < 18; i++) {
        const z0 = +(7.10 + i * 0.36).toFixed(3);
        const z1 = +(z0 + 0.36).toFixed(3);
        const y1 = +((i + 1) * 0.18).toFixed(3);
        bx(-29.43, 0.00, z0, -25.77, y1, z1, C.stairStone);
      }
      // Guarda-corpos escalonados da Escada Oeste (0,22 m de largura cada, 6 lances suaves)
      for (const [gx0, gx1] of [[-29.65, -29.43], [-25.77, -25.55]]) {
        const isInner = gx0 > -27;
        for (let s = 0; s < 6; s++) {
          const z0 = +(7.10 + s * 1.08).toFixed(3);
          const z1 = +(s === 5 ? 13.58 : 7.10 + (s + 1) * 1.08).toFixed(3);
          const yh = +(isInner && s === 5 ? 3.24 : 0.96 + s * 0.56).toFixed(3);
          bx(gx0, 0.00, z0, gx1, yh, z1, C.brick);
        }
      }

      // --- Escada Sul (larga: 4,10 m totais / 3,66 m degraus úteis, 18 degraus 0,18x0,36 m) ---
      for (let i = 0; i < 18; i++) {
        const x1 = +(-16.15 - i * 0.36).toFixed(3);
        const x0 = +(x1 - 0.36).toFixed(3);
        const y1 = +((i + 1) * 0.18).toFixed(3);
        bx(x0, 0.00, 16.72, x1, y1, 20.38, C.stairStone);
      }
      // Guarda-corpos escalonados da Escada Sul (0,22 m de largura cada, 6 lances suaves)
      for (const [gz0, gz1] of [[16.50, 16.72], [20.38, 20.60]]) {
        const isInner = gz0 < 18;
        for (let s = 0; s < 6; s++) {
          const x1 = +(-16.15 - s * 1.08).toFixed(3);
          const x0 = +(s === 5 ? -22.63 : -16.15 - (s + 1) * 1.08).toFixed(3);
          const yh = +(isInner && s === 5 ? 3.24 : 0.96 + s * 0.56).toFixed(3);
          bx(x0, 0.00, gz0, x1, yh, gz1, C.brick);
        }
      }

      // --- Parapeito frontal com ameias (sem teto! Total 1,06 m acima do piso -> y=4,30, tiros livres em y=4,84) ---
      bx(-25.55, 3.24,  7.10, -16.15, 4.00,  7.54, C.brick); // Base parapeito Norte
      bx(-16.59, 3.24,  7.54, -16.15, 4.00, 16.50, C.brick); // Base parapeito Leste
      for (let m = 0; m < 8; m++) {
        const mx0 = +(-25.55 + m * 1.25).toFixed(3);
        const mx1 = +(Math.min(-16.15, mx0 + 0.62)).toFixed(3);
        bx(mx0, 4.00, 7.10, mx1, 4.30, 7.54, C.brick);
      }
      for (let m = 1; m < 8; m++) {
        const mz0 = +(7.10 + m * 1.25).toFixed(3);
        const mz1 = +(Math.min(16.50, mz0 + 0.62)).toFixed(3);
        bx(-16.59, 4.00, mz0, -16.15, 4.30, mz1, C.brick);
      }

      // --- Parapeitos traseiros altos ao longo dos muros de limite (Oeste e Sul, y=3.24..4.54) ---
      bx(-30.15, 3.24, 13.58, -29.65, 4.54, 20.60, C.brick); // Traseiro Oeste
      bx(-30.15, 3.24, 20.60, -22.63, 4.54, 21.05, C.brick); // Traseiro Sul
    }
    globalThis.__BABYLON_ESPELHO__ = out;
  }

  // Spawns validados dentro da Área 01 (piso plano, longe de sólidos)
  const spawns = [
    [26.5, -8.5, 0],
    [27.0, 0.0, 0],
    [25.5, 6.5, 0],
    [16.5, -10.5, 0],
    [16.5, 5.5, 0],
    [22.0, -0.5, 0],
    // Spawns Área 02 (Pilares)
    [14.0, -17.5, 0],
    [1.8, -23.2, 0],
    [-2.5, -17.0, 0],
    // Spawns Área 03 (Desmoronamento)
    [28.2, 16.8, 0],
    [22.8, 12.9, 0],
    // Spawns Área 04 (Ruína)
    [8.2, 22.2, 0],
    [-0.5, 21.5, 0],
    [13.6, 22.8, 0],
    // Spawns Área 06 v3 (Oeste Rotação 180° — equivalentes rotacionados dos spawns leste)
    ...(IS_MIRROR ? [
      // Espelho em x = 0 dos spawns do lado leste (x > 0)
      [-26.5, -8.5, 0], [-27.0, 0.0, 0], [-25.5, 6.5, 0], [-16.5, -10.5, 0], [-16.5, 5.5, 0], [-22.0, -0.5, 0],
      [-14.0, -17.5, 0], [-1.8, -23.2, 0], [-28.2, 16.8, OESTE_VARIANTE === 'ADOBE' ? 3.24 : 0], [-22.5, 14.5, 0], [-8.2, 22.2, 0], [-13.6, 22.8, 0],
    ] : [
    [-28.5,   0.0, 0],
    [-28.2,   8.8, 0],
    [-28.2,  -6.5, 0],
    [-16.5,  10.5, 0],
    [-15.2,  -5.5, 0],
    [-28.2, -16.8, 0],
    [-22.5, -14.5, 0],
    [-13.6, -22.8, 0],
    [-14.0,  17.5, 0],
    ]),
  ];

  // Waypoints extras de circulação do pátio
  waypoints.push(
    [16.5, 0, -7.5],
    [16.5, 0, 4.0],
    [23.5, 0, -8.2],
    [26.5, 0, -2.0],
    [26.0, 0, 4.5],
  );

  // Mapeamento de texturas procedurais por cor (map-style.js)
  const styleBoxes = {};
  const hexKey = (h) => h.replace('#', '').toLowerCase();
  for (const h of [C.brick, C.brickMid, C.brickDark, C.brickPerimeter, C.brickPerimDark]) styleBoxes[hexKey(h)] = 'brick';
  for (const h of [C.plaster, C.plasterDark, C.adobePlaster, C.adobePlasterWarm]) styleBoxes[hexKey(h)] = 'plaster';
  for (const h of [C.stairStone, C.stairRiser, C.stoneTrack, C.stoneTrackDark]) styleBoxes[hexKey(h)] = 'stone';
  for (const h of [C.plank, C.plankDark, C.timber, C.timberDark, C.pallet, C.palletDark, C.contBase]) styleBoxes[hexKey(h)] = 'plank';
  for (const h of [C.contBeige, C.contBeigeTrim, C.crateOlive, C.crateOliveDark, C.binBlue, C.binGreen, C.binLid]) styleBoxes[hexKey(h)] = 'metal';
  styleBoxes[hexKey(C.clayPot)] = 'plaster';
  if (OESTE_VARIANTE === 'ESPELHO') styleBoxes[hexKey(C.stairStone)] = 'stone';

  // Dominação (dom3): A no terraço do prédio noroeste (lado vermelho, x < 0), B no centro da fonte da estátua dourada (captura pela borda), C no pátio sudeste (lado azul, x > 0).
  // Chão aberto, fora de paredes e escadas. O topo da estátua fica a mais de 2,6 m acima de B.
  const dom3Flags = [
    { id: 'A', x: -20.85, y: 3.24, z: -13.8 },
    { id: 'B', x: 0, y: 1.80, z: 0 },
    { id: 'C', x: 21.6, y: 0.205, z: 16.3 },
  ];
  globalThis.__docaoDom3Flags = globalThis.__docaoDom3Flags || {};
  globalThis.__docaoDom3Flags.babylon = dom3Flags;

  // ============================================================
  //  INVERSÃO NORTE–SUL DA METADE OESTE (lado A) — mockup
  //  Espelho em z = -0,48 (meio entre os cruzamentos do limite com x = 0:
  //  sul z = 25,211 e norte z = -26,171). z' = -0,96 - z.
  //  Só troca coordenadas: ordem e quantidade de boxes/models não mudam (editor).
  // ============================================================
  let outlineFlip = null;
  if (OESTE_VARIANTE === 'ADOBE') {
    const SZ = -0.96;
    const fz = (z) => Math.round((SZ - z) * 1000) / 1000;
    // Peças do templo/praça/ruína central e do corredor do arco norte (perto de x = 0) ficam.
    const KEEP_IDX = new Set([165, 590, 591, 592, 602, 603, 726, 730, 732, 734, 741, 742, 744]);
    const westBoxFlips = (o, i) => {
      const b = o.b;
      if (!b || b[3] - b[0] < 0.01 || b[4] - b[1] < 0.01 || b[5] - b[2] < 0.01) return false; // slot oculto
      if (b[3] > 0.02) return false;            // leste ou cruza x = 0
      if (KEEP_IDX.has(i)) return false;
      const cx = (b[0] + b[3]) / 2, cz = (b[2] + b[5]) / 2;
      if (cx > -11.0 && cz > -12.3 && cz < 14.45) return false;          // templo e praça central
      if (cx > -11.0 && cz >= 14.45 && cz < 25.0 && b[0] > -8.0) return false; // ruína central-sul
      if (cz >= 25.0 && b[0] > -15.3) return false;                       // fachada sul central
      return true;
    };
    const movedIdx = [];
    boxes.forEach((o, i) => {
      if (!westBoxFlips(o, i)) return;
      const b = o.b;
      const z0 = fz(b[5]), z1 = fz(b[2]);
      o.b = [b[0], b[1], z0, b[3], b[4], z1];
      if (o.ry) o.ry = -o.ry;
      if (o.ramp && o.ramp.hf) { const [a, b1, c, d] = o.ramp.hf; o.ramp = { ...o.ramp, hf: [c, d, a, b1] }; }
      else if (o.ramp && o.ramp.axis === 'z' && o.ramp.dir !== undefined) o.ramp = { ...o.ramp, dir: -o.ramp.dir };
      movedIdx.push(i);
    });
    globalThis.__BABYLON_FLIP_OESTE__ = movedIdx;
    // Spawns do oeste fora do centro/corredor do arco norte
    for (const s of spawns) {
      if (s[0] < -5.0) s[1] = fz(s[1]);
    }
    for (const w of waypoints) {
      if (w[0] < -5.0) w[2] = fz(w[2]);
    }
    // Limite: trecho oeste (vértices com x < 0), espelhado e com a ordem invertida para continuar fechando.
    // O recorte do arco sul junto a x = 0 (vértices 66..69, x -4,08..-1,53) é do centro: fica.
    const w0 = 36, w1 = 65;
    const flippedWest = OUTLINE_ESPELHO.slice(w0, w1 + 1).map(([x, z]) => [x, fz(z)]).reverse();
    outlineFlip = [...OUTLINE_ESPELHO.slice(0, w0), ...flippedWest, ...OUTLINE_ESPELHO.slice(w1 + 1)];
  }

  MAPS.push({
    id: 'babylon',
    dom3Flags,
    name: 'Templo do Torrezão',
    thumbUrl: 'assets/maps/babylon/babylon-capa.jpg',
    desc: 'Ruínas antigas ao ar livre com pátio leste, caminhão militar entrável e escadaria para o altar central.',
    heavy: true, // fora do rodízio automático enquanto está em construção área por área
    size: [33, 27],
    bounds: { outline: outlineFlip || (IS_MIRROR ? OUTLINE_ESPELHO : OUTLINE) },
    fall: {
      y: -10,
      cuts: westCuts,
      basins: westBasins,
    },
    wallH: 0.12, // segura o jogador no contorno de 50 vértices sem barrar tiros
    noShotBounds: true,
    wallColor: [C.brickPerimeter, C.brickPerimDark],
    cheapBevel: true,
    flatSteps: true,
    mergeProps: true,
    terrainColors: {
      look: 'dirt',
      stops: [[0.0, '#8d6c4d'], [0.18, '#987654'], [0.38, '#a6835e'], [0.7, '#896a4b']],
      steep: '#72573e',
    },
    style: {
      ground: 'dirt',
      groundColor: C.ground,
      outside: C.outside,
      outsideLook: 'dirt',
      tiles: false,
      wall: 'brick',
      boxes: styleBoxes,
    },
    palette: {
      ...DAY,
      sky: '#b4bec8',
      clouds: true,
      fog: ['#c7beb0', 52, 165],
      ground: C.ground,
      tile: C.ground,
      hemi: ['#f5f0e6', '#7e654c', 1.25],
      sun: ['#fff2d9', 1.55, [44, 50, -26]],
    },
    models: [
      { src: './assets/maps/babylon/babylon-caminhao-floor.glb', x: 0, y: 0, z: 0, scale: 1, rot: 0, edges: false, shadow: false },
      { src: './assets/maps/babylon/babylon-caminhao.glb', x: 0, y: 0, z: 0, scale: 1, rot: 0, edges: false, shadow: true },
      { src: './assets/maps/babylon/babylon-pilares' + (IS_MIRROR ? '-espelho' : '') + '.glb', x: 0, y: 0, z: 0, scale: 1, rot: 0, edges: false, shadow: true },
      { src: './assets/maps/babylon/babylon-desmoronamento.glb', x: 0, y: 0, z: 0, scale: 1, rot: 0, edges: false, shadow: true },
      { src: './assets/maps/babylon/babylon-ruina' + (IS_MIRROR ? '-espelho' : '') + '.glb', x: 0, y: 0, z: 0, scale: 1, rot: 0, edges: false, shadow: true },
      { src: './assets/maps/babylon/babylon-centro.glb', x: 0, y: 0, z: 0, scale: 1, rot: 0, edges: false, shadow: true },
      { src: './assets/maps/babylon/babylon-oeste-' + OESTE_VARIANTE.toLowerCase() + '.glb', x: 0, y: 0, z: 0, scale: 1, rot: 0, edges: false, shadow: true },
    ],
    ...fin(boxes),
    props,
    spawns,
    pickups: [],
    waypoints,
    showcase: [21.5, 0, -1.5],
    view: [19.0, 2.2, 4.2, -0.78, -0.05],
    test: [
      { pos: [14.5, 0, 0.0], target: [5.2, 1.80, 0.0] },
      { pos: [25.6, 0, -4.6], target: [22.4, 1.05, -4.6] },
    ],
  });
}

// ============================================================
//  OTIMIZAÇÃO (mockup): o piso de terra do mapa é montado pelo world.js como
//  um retângulo por célula da grade do contorno (outlineRects): 663 planos
//  iguais, cada um com material e textura próprios = até 663 draw calls por passe.
//  Aqui eles viram UMA malha só, com os mesmos vértices, normais e UVs
//  (o repeat de cada retângulo vai assado no UV), mesmo material e mesmo
//  polygonOffset. Visual idêntico. Não mexe em boxes, models nem colisão.
// ============================================================
function babylonMergeGroundPatches() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const mergedWorlds = new WeakSet();
  const isPatch = (c) => c.isMesh && !c.name && c.visible && c.geometry && c.geometry.type === 'PlaneGeometry'
    && Math.abs(c.rotation.x + Math.PI / 2) < 1e-6 && Math.abs(c.rotation.y) < 1e-6 && Math.abs(c.rotation.z) < 1e-6
    && Math.abs(c.position.y - 0.004) < 1e-6 && c.material && c.material.type === 'MeshToonMaterial'
    && c.material.color && c.material.color.getHexString() === '947252' && c.material.map && c.material.map.image && c.material.map.image.width === 512;
  const mergeWorld = (world) => {
    const patches = world.children.filter(isPatch);
    if (patches.length < 2) return;
    let nv = 0, ni = 0;
    for (const p of patches) { nv += p.geometry.attributes.position.count; ni += p.geometry.index ? p.geometry.index.count : p.geometry.attributes.position.count; }
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2);
    const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    let vo = 0, io = 0;
    for (const p of patches) {
      p.updateMatrix();
      const g = p.geometry, gp = g.attributes.position, gn = g.attributes.normal, gu = g.attributes.uv;
      const rx = p.material.map.repeat.x, ry = p.material.map.repeat.y;
      const ox = p.material.map.offset.x, oy = p.material.map.offset.y;
      const e = p.matrix.elements;
      for (let i = 0; i < gp.count; i++) {
        const x = gp.getX(i), y = gp.getY(i), z = gp.getZ(i);
        pos[(vo + i) * 3] = e[0] * x + e[4] * y + e[8] * z + e[12];
        pos[(vo + i) * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
        pos[(vo + i) * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
        // normal: rotação só em X (-90°), sem escala
        const nx = gn.getX(i), ny = gn.getY(i), nz = gn.getZ(i);
        nor[(vo + i) * 3] = e[0] * nx + e[4] * ny + e[8] * nz;
        nor[(vo + i) * 3 + 1] = e[1] * nx + e[5] * ny + e[9] * nz;
        nor[(vo + i) * 3 + 2] = e[2] * nx + e[6] * ny + e[10] * nz;
        uv[(vo + i) * 2] = gu.getX(i) * rx + ox;
        uv[(vo + i) * 2 + 1] = gu.getY(i) * ry + oy;
      }
      if (g.index) { for (let i = 0; i < g.index.count; i++) idx[io++] = g.index.getX(i) + vo; }
      else { for (let i = 0; i < gp.count; i++) idx[io++] = i + vo; }
      vo += gp.count;
    }
    const Geo = patches[0].geometry.constructor;
    const Attr = patches[0].geometry.attributes.position.constructor;
    const geo = new Geo();
    geo.setAttribute('position', new Attr(pos, 3));
    geo.setAttribute('normal', new Attr(nor, 3));
    geo.setAttribute('uv', new Attr(uv, 2));
    const IdxAttr = patches[0].geometry.index ? patches[0].geometry.index.constructor : Attr;
    geo.setIndex(new IdxAttr(idx, 1));
    const mat = patches[0].material.clone();
    mat.map = patches[0].material.map.clone();
    mat.map.repeat.set(1, 1); mat.map.offset.set(0, 0); mat.map.needsUpdate = true;
    const Mesh = patches[0].constructor;
    const m = new Mesh(geo, mat);
    m.name = 'babylon-piso-mesclado';
    m.receiveShadow = patches[0].receiveShadow;
    m.castShadow = patches.some((p) => p.castShadow);
    m.renderOrder = patches[0].renderOrder;
    m.raycast = () => {};
    m.matrixAutoUpdate = false;
    m.updateMatrix();
    for (const p of patches) p.visible = false;
    world.add(m);
    mergedWorlds.add(world);
    window.__babylonPisoMesclado = { patches: patches.length, tris: ni / 3 };
  };
  const scan = () => {
    const D = window.__docao;
    if (!D || !D.scene || !D.map || D.map.id !== 'babylon') return;
    let world = null;
    for (const c of D.scene.children) if (c.name === 'world:babylon') { world = c; break; }
    if (!world || mergedWorlds.has(world)) return;
    try { mergeWorld(world); } catch (e) { console.warn('babylon piso', e); mergedWorlds.add(world); }
  };
  setInterval(scan, 250);
}
babylonMergeGroundPatches();
