// ============================================================
//  MAPA 8: Pátio Ferrugem — versão Junk Flea (planta v2, 46 × 60 m).
//  Fonte de verdade: /workspace/docao-patio-junk-flea/v2/planta.json
//  Construído com os elementos polidos do Battle Royale (Ilha Pururuca):
//  - escadas de degraus de shared/structures.js (stairs)
//  - modelos GLB de veículos (kenney-car truck/suv) com caixas de colisão exatas da planta
//  - tanques industriais (prop 'tank') e decals de terra no chão (só visual)
//  - style completo (texturas metal/rust/concrete/plaster/plank/crate/hay + chanfro + contorno cartoon)
// ============================================================
import { stairs } from './shared/structures.js';

export function addPatioFerrugem(MAPS, kit) {
  const { B, building, fin, DAY } = kit;

  // paleta curta (cada cor vira 1 malha + contorno no cliente)
  const C = {
    wall: '#a38962',       // muros de limite do ferro-velho
    ext: '#e4e0d8',        // galpões externos fora do contorno jogável
    steel: '#5b656e',      // aço escuro (nichos, prateleiras, torre, paredes túnel inf.)
    contBlue: '#6d7f8e',   // contêiner azul-aço / coberturas
    contBrown: '#9a5e32',  // contêiner marrom / guindaste / escadas externas
    contPurple: '#85588a', // contêiner roxo do pátio do guindaste
    tunFloor: '#2c5c94',   // piso do túnel superior (21)
    tunWall: '#356ba8',    // laterais do túnel superior (21)
    catwalk: '#878f96',    // passarelas elevadas (Meio Alpha / Meio Bravo / marquise)
    alphaWall: '#d4c3a3',  // Casa Alpha (reboco)
    bravoWall: '#c9b796',  // Casa Bravo (reboco)
    floor: '#c8a27a',      // piso interno das casas
    roof: '#8b5a2b',       // telhado das casas
    stair: '#b5793e',      // escadas internas
    woodDeck: '#b5905e',   // varandas e plataforma de salto
    crate: '#b88e52',      // caixotes de madeira
    bale: '#b8b2a7',       // fardos/blocos do Canto (17) e mureta Sudoeste (16)
    tank: '#c24130',       // tanques de vapor vermelhos
    olive: '#4f7d3a',      // veículos militares (tint dos GLBs)
  };

  const boxes = [];
  const models = [];
  const props = [];
  const D = (x0, z0, x1, z1, c, y = 0.026, layer = 1, look = 'dirt') =>
    props.push({ t: 'decal', x0, z0, x1, z1, c, y, layer, look });
  const r3 = (v) => Math.round(v * 1000) / 1000;
  // caixa de colisão invisível (para modelos GLB cujo visual substitui a caixa simples da planta)
  const H = (x0, z0, x1, z1, h, y0 = 0) => ({ ...B(x0, z0, x1, z1, h, C.olive, y0), hide: true });
  const addModel = (pack, name, x, z, { s = 1, rot = 0, y = 0, tint } = {}) => {
    const m = { src: `./assets/models/${pack}/${name}.glb`, x: r3(x), y: r3(y), z: r3(z), rot: r3(rot), scale: s };
    if (tint) m.tint = tint;
    models.push(m);
  };

  // ---------- 1) Contorno irregular do ferro-velho (muros de 4 m) ----------
  boxes.push(
    B(-21.9, 28.45, 12.1, 28.95, 4, C.wall),       // lim-norte
    B(-21.9, 10.45, -21.4, 28.45, 4, C.wall),      // lim-oeste-norte
    B(-21.9, 9.95, -15.35, 10.45, 4, C.wall),      // lim-degrau-oeste-n
    B(-15.85, -16.65, -15.35, 9.95, 4, C.wall),    // lim-oeste-meio
    B(-15.85, -17.15, -9.25, -16.65, 4, C.wall),   // lim-degrau-oeste-s
    B(-9.75, -28.55, -9.25, -17.15, 4, C.wall),    // lim-oeste-sul
    B(-9.75, -29.05, 4.75, -28.55, 4, C.wall),     // lim-sul
    B(4.25, -28.55, 4.75, -20.8, 4, C.wall),       // lim-bravo-leste
    B(4.75, -21.05, 18.65, -20.55, 4, C.wall),     // lim-beco-sul
    B(18.15, -20.55, 18.65, -17.75, 4, C.wall),    // lim-beco-leste
    B(11.1, -17.75, 18.65, -17.25, 4, C.wall),     // lim-beco-norte
    B(10.85, -17.25, 11.35, 3.1, 4, C.wall),       // lim-leste-meio
    B(11.35, 2.85, 21.95, 3.35, 4, C.wall),        // lim-guindaste-sul
    B(21.45, 3.35, 21.95, 12.05, 4, C.wall),       // lim-guindaste-leste
    B(11.9, 12.05, 21.95, 12.55, 4, C.wall),       // lim-guindaste-norte
    B(11.65, 12.55, 12.15, 28.45, 4, C.wall),      // lim-leste-norte
  );

  // ---------- 2) Galpões externos e nichos do muro oeste (fora do contorno jogável) ----------
  boxes.push(
    B(12.3, 12.7, 22.8, 29.5, 8, C.ext),           // fora-nordeste
    B(11.5, -17.1, 22.8, 2.7, 8, C.ext),           // fora-leste
    B(4.9, -29.5, 22.8, -21.2, 6, C.ext),          // fora-sudeste
    B(-22.8, -29.5, -9.9, -17.3, 4, C.ext),        // fora-sudoeste
    B(-22.8, 6, -16, 9.8, 4, C.ext),               // fora-oeste-n
    B(-22.8, -3.6, -16, 3.2, 4, C.ext),            // fora-oeste-m
    B(-22.8, -16.5, -16, -6.4, 4, C.ext),          // fora-oeste-s
    B(-17.8, 3.4, -16, 5.8, 3, C.steel),           // oeste-nicho-n
    B(-17.8, -6.2, -16, -3.8, 3, C.steel),         // oeste-nicho-s
  );

  // ---------- 3) Casa de spawn Alpha (1) · 2º andar (2) · Varanda (3) · Bandeira Alpha (4) ----------
  boxes.push(...building(-4.4, 18.4, 10.2, 28.3, {
    col: { wall: C.alphaWall, wall2: C.alphaWall, floor: C.floor, roof: C.roof, stair: C.stair, trim: C.woodDeck },
    floors: 2, H: 3.3, roof: true, parapet: 0.6,
    ops: [
      { s: 'n', a: 0.2, b: 4.2 },                  // porta sul (z0=18.4)
      { s: 'w', a: 19, b: 21.4 },                  // porta lateral oeste térreo
      { s: 'w', a: 19.6, b: 22, f: 1 },            // porta 2º andar -> varanda Alpha
      { s: 'n', a: 4.6, b: 8.2, f: 1, k: 'win' },  // janela sul 2º andar
    ],
    floorHoles: { 1: [[-3.8, 23.8, -1.8, 27.2]] },
  }));
  // Escada interna da Casa Alpha (degraus do Battle Royale, 8 degraus, piso 0,40 m)
  boxes.push(...stairs({ x0: -3.8, z0: 23.8, x1: -1.8, z1: 27.2, y0: 0, y1: 3.3, axis: 'z', dir: 1, rise: 0.42, c: C.stair, under: 'slab', th: 0.24 }));
  boxes.push(
    B(0, 22, 4.4, 22.9, 3.3, C.alphaWall),         // alpha-int-a
    B(4.4, 21.6, 8.4, 22.1, 3.3, C.alphaWall),     // alpha-int-b
    B(8.8, 23, 9.6, 27.8, 2.4, C.steel),           // alpha-int-c
    B(-6.6, 18.4, -4.5, 28, 0.3, C.woodDeck, 3.3), // varanda-alpha (3)
    B(10.6, 25.8, 11.5, 28, 2.2, C.contBlue),      // alpha-beco-bloco (8)
    B(-7.2, 18.8, -5.6, 20.5, 1.2, C.crate),       // bandeira-alpha-caixa
    B(-12.3, 15.2, -7.7, 18.2, 2.6, C.contBlue),   // alpha-conteiner
    B(-19.1, 12.1, -14.7, 16.4, 6, C.steel),       // torre-metal (6)
    B(-7.4, 15, -5.2, 18, 0.3, C.woodDeck, 3.3),   // alpha-plataforma-pequena
  );
  // Tanques de vapor vermelhos (5) — prop industrial 'tank' do Battle Royale (com colisão exata r=2, h=5)
  props.push(
    { t: 'tank', x: -15.6, z: 25.9, r: 2, h: 5, c: C.tank, band: '#d6cfc4' }, // tanque-vapor-1
    { t: 'tank', x: -15.6, z: 20.2, r: 2, h: 5, c: C.tank, band: '#d6cfc4' }, // tanque-vapor-2
  );

  // ---------- 4) Caminhão verde (7) — GLB 'truck' do Battle Royale + colisão exata da planta ----------
  boxes.push(
    H(2.6, 12.6, 5.2, 15.2, 2.2),                  // caminhao-verde-1
    H(4.6, 10.8, 6.8, 12.6, 2.2),                  // caminhao-verde-2
    H(6.2, 9, 8.4, 10.8, 2.4),                     // caminhao-verde-3
  );
  addModel('kenney-car', 'truck', 5.6, 11.9, { s: 2.35, rot: -0.71, tint: C.olive });

  // ---------- 5) Pátio do Guindaste (9) + Contêiner Roxo ----------
  boxes.push(
    B(6.4, 2, 10.8, 4.2, 2.6, C.contPurple),       // guindaste-conteiner-roxo
    B(15.4, 9.8, 18.4, 12, 3, C.contBrown),        // guindaste-base-n
    B(16.2, 7, 19, 9.8, 2.6, C.contBrown),         // guindaste-base-s
    B(10.2, 6.2, 15.6, 8, 1, C.contBrown, 6),      // guindaste-braco-1
    B(15.6, 8, 21.4, 10, 1, C.contBrown, 6),       // guindaste-braco-2
  );

  // ---------- 6) Meio Alpha (10) em U invertido + Blindado oeste ----------
  boxes.push(
    B(-8, 11.8, 1, 14, 0.3, C.catwalk, 3.3),       // meio-alpha-norte
    B(-6, 6.5, -4.2, 11.8, 0.3, C.catwalk, 3.3),   // meio-alpha-perna-o
    B(-1.6, 10.2, 1, 11.8, 0.3, C.catwalk, 3.3),   // meio-alpha-perna-l
    B(-5.8, 11.9, -4.4, 13.3, 1.1, C.crate, 3.6),  // meio-alpha-caixa
    B(-4, 6.8, -2, 10.8, 2.4, C.contBlue),         // meio-alpha-conteiner-chao
  );
  // Escada do Meio Alpha (degraus do Battle Royale na pegada exata da planta)
  boxes.push(...stairs({ x0: -4.6, z0: 14, x1: -2.6, z1: 17.4, y0: 0, y1: 3.3, axis: 'z', dir: -1, rise: 0.42, c: C.contBrown, under: 'slab', th: 0.24 }));
  // Blindado a oeste do Meio Alpha — GLB 'suv' do Battle Royale + colisão exata da planta
  boxes.push(
    H(-13.6, 7.6, -10.6, 10, 2.2),                 // blindado-oeste-sw
    H(-10.6, 9, -7.8, 11.6, 2.2),                  // blindado-oeste-ne
  );
  addModel('kenney-car', 'suv', -10.65, 9.55, { s: 2.15, rot: 1.09, tint: C.olive });

  // ---------- 7) Túnel superior (21, elevado) & Túnel inferior (22, nível do chão, cruzando O↔L) ----------
  boxes.push(
    B(-1.6, 5.2, 1, 10.2, 0.3, C.tunFloor, 3.3),   // tunel-sup-n-piso
    B(-1.6, 5.2, -1.3, 10.2, 2.2, C.tunWall, 3.6), // tunel-sup-n-po
    B(0.7, 5.2, 1, 10.2, 2.2, C.tunWall, 3.6),     // tunel-sup-n-pl
    B(-0.6, -1.2, 2, 5.2, 0.3, C.tunFloor, 3.3),   // tunel-sup-s-piso
    B(-0.6, -1.2, -0.3, 5.2, 2.2, C.tunWall, 3.6), // tunel-sup-s-po
    B(1.7, -1.2, 2, 5.2, 2.2, C.tunWall, 3.6),     // tunel-sup-s-pl
    B(-2.6, 5.2, 3.2, 5.6, 3.3, C.steel),          // tunel-inf-pn
    B(-2.6, 2.4, 3.2, 2.8, 3.3, C.steel),          // tunel-inf-ps
    B(-2.6, 2.8, -0.6, 5.2, 0.3, C.contBlue, 3.3), // tunel-inf-teto-o
    B(2, 2.8, 3.2, 5.2, 0.3, C.contBlue, 3.3),     // tunel-inf-teto-l
    B(-5.6, 0.4, -2.8, 2.6, 2.4, C.contBrown),     // centro-conteiner-marrom
  );

  // ---------- 8) Meio Bravo (20) em C + Praça (19) + Lateral Oeste (18/17/16) ----------
  boxes.push(
    B(0.4, -3.8, 8.4, -1.2, 0.3, C.catwalk, 3.3),  // meio-bravo-norte
    B(1.8, -5.8, 3.8, -3.8, 0.3, C.catwalk, 3.3),  // meio-bravo-espinha
    B(1.8, -7.8, 8.8, -5.8, 0.3, C.catwalk, 3.3),  // meio-bravo-sul
  );
  // Escada do Meio Bravo (degraus do Battle Royale, 8 degraus, piso 0,40 m)
  boxes.push(...stairs({ x0: 0.2, z0: -7.8, x1: 1.8, z1: -4.4, y0: 0, y1: 3.3, axis: 'z', dir: 1, rise: 0.42, c: C.contBrown, under: 'slab', th: 0.24 }));
  // Blindado sob o Meio Bravo / Praça (19) — GLB 'suv' do Battle Royale + colisão exata da planta
  boxes.push(H(4.2, -5.6, 8.4, -3.8, 2.2));        // praca-blindado-1
  addModel('kenney-car', 'suv', 6.3, -4.7, { s: 1.65, rot: Math.PI / 2, tint: C.olive });
  boxes.push(
    B(6.8, -1, 9.4, 1.2, 2.2, C.contBlue),         // praca-blindado-2
    B(-15.2, 0.8, -9.8, 3, 2.6, C.contBlue),       // centro-oeste-conteiner (18)
    B(-8, -7, -5.6, -1.4, 2.4, C.bale),            // canto-bloco-v (17)
    B(-11.6, -6, -8, -4, 2.2, C.bale),             // canto-bloco-h (17)
    B(-9.4, -3.8, -8, -2.6, 1.1, C.crate),         // canto-caixa-degrau (17)
  );

  // ---------- 9) Casa de spawn Bravo (11) · 2º andar (12) · Varanda (13) · Bandeira Bravo (14) ----------
  boxes.push(...building(-9.2, -28.4, 4.2, -14.6, {
    col: { wall: C.bravoWall, wall2: C.bravoWall, floor: C.floor, roof: C.roof, stair: C.stair, trim: C.woodDeck },
    floors: 2, H: 3.3, roof: true, parapet: 0.6,
    ops: [
      { s: 's', a: -7, b: -3.2 },                   // porta norte (z1=-14.6)
      { s: 'e', a: -17.2, b: -14.8 },               // porta lateral leste térreo
      { s: 'e', a: -20, b: -17.4, f: 1 },           // porta 2º andar -> varanda Bravo
      { s: 's', a: -1.6, b: 2.4, f: 1, k: 'win' },  // janela norte 2º andar
    ],
    floorHoles: { 1: [[1.6, -27.2, 3.8, -23.8]] },
  }));
  // Escada interna da Casa Bravo (degraus do Battle Royale, 8 degraus, piso 0,40 m)
  boxes.push(...stairs({ x0: 1.6, z0: -27.2, x1: 3.8, z1: -23.8, y0: 0, y1: 3.3, axis: 'z', dir: -1, rise: 0.42, c: C.stair, under: 'slab', th: 0.24 }));
  boxes.push(
    B(-8.6, -17.8, -6.8, -17, 2.2, C.steel),       // bravo-prateleira-1
    B(-6.4, -17.8, -5.2, -17, 2.2, C.steel),       // bravo-prateleira-2
    B(-8.6, -24.8, -3.4, -24, 2.2, C.steel),       // bravo-prateleira-3
    B(-8.6, -27.2, -3.4, -26.4, 2.2, C.steel),     // bravo-prateleira-4
    B(-0.4, -20.8, 0.6, -15, 3.3, C.bravoWall),    // bravo-divisoria
    B(4.4, -20.4, 7.6, -14.6, 0.3, C.woodDeck, 3.3), // varanda-bravo (13)
    B(-2, -14.6, 4.2, -11.6, 0.3, C.catwalk, 3.9), // bravo-marquise
    B(4.4, -14.6, 5.8, -13.2, 0.3, C.woodDeck, 3.6), // bravo-marquise-degrau
    B(4.4, -14.6, 7.6, -11.6, 0.3, C.contBlue, 3.3), // bravo-bandeira-cobertura (14)
    B(9.4, -13.6, 10.7, -7.4, 2.6, C.contBlue),    // bravo-bandeira-bloco (14)
    B(-8.8, -11.8, -3, -11.3, 1.2, C.bale),        // sudoeste-muro (16)
  );

  // ---------- 10) Decals de chão (só visual, padrão Battle Royale) ----------
  D(11.6, 4.0, 20.6, 11.6, '#9a8460', 0.026, 1, 'dirt');   // pátio do guindaste (9)
  D(2.0, 9.0, 9.2, 15.8, '#a48e68', 0.026, 1, 'dirt');     // área dos caminhões verdes (7)
  D(-3.0, 2.8, 4.0, 5.2, '#7d756a', 0.028, 2, 'asphalt');  // chão do túnel inferior (22)
  D(6.8, -4.0, 10.6, 1.6, '#9a8460', 0.026, 1, 'dirt');    // praça (19)

  // ---------- 11) Waypoints extras para bots (túneis, passarelas, escadas, varandas) ----------
  boxes.push(
    // nós intermediários nas 4 escadas (dy <= 1.1 m < limite 1.6 m do nav.js)
    { wp: [-2.8, 0.0, 23.5] }, { wp: [-2.8, 1.24, 24.9] }, { wp: [-2.8, 2.48, 26.2] },
    { wp: [2.7, 0.0, -23.5] }, { wp: [2.7, 1.24, -24.9] }, { wp: [2.7, 2.48, -26.2] },
    { wp: [-3.6, 0.0, 17.7] }, { wp: [-3.6, 1.24, 16.3] }, { wp: [-3.6, 2.48, 15.0] }, { wp: [-3.6, 3.3, 14.2] },
    { wp: [1.0, 0.0, -8.1] }, { wp: [1.0, 1.24, -6.7] }, { wp: [1.0, 2.48, -5.4] },
    // túnel inferior (22) O↔L
    { wp: [-3.4, 0, 4.0] }, { wp: [-1.0, 0, 4.0] }, { wp: [0.3, 0, 4.0] }, { wp: [2.2, 0, 4.0] }, { wp: [4.2, 0, 4.0] },
    // ligação escada Meio Bravo -> Meio Bravo (20) -> Túnel Superior (21) -> Meio Alpha (10) (nós a cada ≤ 2 m)
    { wp: [1.0, 0, -8.2] }, { wp: [1.0, 1.65, -6.1] }, { wp: [1.0, 3.3, -4.6] }, { wp: [2.2, 3.6, -4.6] },
    { wp: [2.8, 3.6, -4.8] }, { wp: [2.8, 3.6, -6.8] }, { wp: [4.2, 3.6, -6.8] }, { wp: [5.6, 3.6, -6.8] },
    { wp: [4.4, 3.6, -2.5] }, { wp: [2.8, 3.6, -2.5] }, { wp: [1.6, 3.6, -2.2] }, { wp: [0.8, 3.6, -2.0] }, { wp: [0.7, 3.6, -0.8] },
    { wp: [0.7, 3.6, 1.0] }, { wp: [0.7, 3.6, 3.0] }, { wp: [0.4, 3.6, 4.4] }, { wp: [0.2, 3.6, 5.2] },
    { wp: [-0.3, 3.6, 6.2] }, { wp: [-0.3, 3.6, 7.7] }, { wp: [-0.3, 3.6, 9.4] }, { wp: [-0.3, 3.6, 11.0] },
    { wp: [-0.3, 3.6, 12.6] }, { wp: [-1.8, 3.6, 12.9] }, { wp: [-3.5, 3.6, 12.9] },
    { wp: [-5.1, 3.6, 11.2] }, { wp: [-5.1, 3.6, 9.0] }, { wp: [-3.6, 3.6, 13.8] },
    // topos das escadas internas das casas + corredor entre prateleiras da Casa Bravo
    { wp: [-2.8, 3.3, 27.3] }, { wp: [-1.2, 3.3, 27.3] }, { wp: [-1.2, 3.3, 23.0] },
    { wp: [2.7, 3.3, -27.4] }, { wp: [1.0, 3.3, -27.4] }, { wp: [1.0, 3.3, -23.0] },
    { wp: [-6.8, 0, -25.6] }, { wp: [-4.6, 0, -25.6] }, { wp: [-2.4, 0, -25.6] },
  );

  const gfZone = { x: 0.4, z: 0.2, r: 2.2 };
  const gfPt = (x, z, y = 0) => [x, z, y, r3(Math.atan2(gfZone.x - x, gfZone.z - z))];

  MAPS.push({
    id: 'patio-ferrugem',
    name: 'Pátio Ferrugem',
    desc: 'Ferro-velho industrial no estilo Junk Flea: duas casas de 2 andares, túnel superior elevado cruzando sobre o túnel inferior, pátio do guindaste e veículos espalhados.',
    size: [23, 30],
    wallH: 4,
    wallColor: ['#a38962', '#8f7754'],
    navSpacing: 1.5,
    expMax: 0.36,
    palette: {
      ...DAY({ ground: '#d8be84', tiles: ['#e0c892', '#ceb278', 56, 16] }),
      sky: '#8ec8ea',
      fog: ['#dfcfa6', 44, 115],
      hemi: ['#fff4e0', '#b89864', 1.55],
      sun: ['#fff6e4', 2.25],
    },
    // desempenho + acabamento do Battle Royale (Ilha Pururuca)
    shadowProxy: true,
    mergeProps: true,
    flatThin: 0.25,
    cheapBevel: true,
    mergeModelParts: true,
    flatSteps: true,
    style: {
      ground: 'dirt',
      outside: '#d9c48c',
      outsideLook: 'dirt',
      wall: 'rust',
      gray: 'metal',
      decor: 'industrial',
      boxes: {
        [C.wall.slice(1)]: 'rust',
        [C.ext.slice(1)]: 'metal',
        [C.steel.slice(1)]: 'metal',
        [C.contBlue.slice(1)]: 'metal',
        [C.contBrown.slice(1)]: 'rust',
        [C.contPurple.slice(1)]: 'metal',
        [C.tunFloor.slice(1)]: 'metal',
        [C.tunWall.slice(1)]: 'metal',
        [C.catwalk.slice(1)]: 'metal',
        [C.alphaWall.slice(1)]: 'plaster',
        [C.bravoWall.slice(1)]: 'plaster',
        [C.floor.slice(1)]: 'woodfloor',
        [C.roof.slice(1)]: 'metal',
        [C.stair.slice(1)]: 'plank',
        [C.woodDeck.slice(1)]: 'plank',
        [C.crate.slice(1)]: 'wood',
        [C.bale.slice(1)]: 'concrete',
      },
    },
    ...fin(boxes),
    models,
    props,
    gf: {
      // Gunfight 2v2: Bravo (sul, a) contra Alpha (norte, b), zona no centro do mapa
      a: [gfPt(-5.6, -22), gfPt(-2.4, -17.2), gfPt(-6.8, -25.6), gfPt(2.2, -22), gfPt(-1.8, -23)],
      b: [gfPt(-0.4, 25), gfPt(5.8, 25.8), gfPt(6.6, 20.4), gfPt(-2, 20.4), gfPt(2.2, 24.4)],
      zone: gfZone,
    },
    spawns: [
      [-0.4, 25], [5.8, 25.8], [6.6, 20.4], [-2, 20.4], [2.2, 24.4],
      [-5.6, -22], [-2.4, -17.2], [-6.8, -25.6], [2.2, -22], [-1.8, -23],
    ],
    pickups: [
      ['health', -10.6, 22.5],
      ['ammo', 0.3, 4],
      ['grenade', 0.7, 3, 3.6],
      ['ammo', 14, 6],
      ['health', 8.2, -16.8],
      ['grenade', -12.6, -8],
      ['ammo', 5.6, -6.8, 3.6],
      ['health', -12.6, -14.8],
    ],
    showcase: [0.3, 0, 8],
    view: [14, 14, 24, 0.55, -0.45],
    test: {
      stairs: { from: [1, 0, -8.2], to: [1, 3.6, -3.5], level: 3.6 },
      roof: { from: [-3.6, 0, 17.9], to: [-3.6, 3.6, 13.0], level: 3.6 },
      under: { from: [-3.4, 0, 4.0], to: [4.2, 0, 4.0], ceil: 3.3 },
    },
  });
}
