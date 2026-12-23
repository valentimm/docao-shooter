// ============================================================
//  MAPA 8: Pátio Ferrugem — versão Junk Flea (planta v3 = v2 em escala 1,5× na horizontal, 69 × 90 m).
//  Fonte de verdade: /workspace/docao-patio-junk-flea/v3/planta.json
//  Escala 1,5× só em X/Z (posições e medidas horizontais); alturas (Y) iguais às da v2.
//  Paredes das casas seguem com 0,5 m (building t padrão); muros e paredes soltas escalaram junto (0,5 → 0,75; 0,3 → 0,45).
//  Construído com os elementos polidos do Battle Royale (Ilha Pururuca):
//  - escadas de degraus de shared/structures.js (stairs)
//  - modelos GLB de veículos (kenney-car truck/suv) com caixas de colisão exatas da planta; na v3 a escala do modelo é [1,5·s, s, 1,5·s] (cresce só na horizontal, altura igual)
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
    B(-32.85, 42.675, 18.15, 43.425, 4, C.wall),       // lim-norte
    B(-32.85, 15.675, -32.1, 42.675, 4, C.wall),      // lim-oeste-norte
    B(-32.85, 14.925, -23.025, 15.675, 4, C.wall),      // lim-degrau-oeste-n
    B(-23.775, -24.975, -23.025, 14.925, 4, C.wall),    // lim-oeste-meio
    B(-23.775, -25.725, -13.875, -24.975, 4, C.wall),   // lim-degrau-oeste-s
    B(-14.625, -42.825, -13.875, -25.725, 4, C.wall),    // lim-oeste-sul
    B(-14.625, -43.575, 7.125, -42.825, 4, C.wall),     // lim-sul
    B(6.375, -42.825, 7.125, -31.2, 4, C.wall),       // lim-bravo-leste
    B(7.125, -31.575, 27.975, -30.825, 4, C.wall),     // lim-beco-sul
    B(27.225, -30.825, 27.975, -26.625, 4, C.wall),    // lim-beco-leste
    B(16.65, -26.625, 27.975, -25.875, 4, C.wall),     // lim-beco-norte
    B(16.275, -25.875, 17.025, 4.65, 4, C.wall),       // lim-leste-meio
    B(17.025, 4.275, 32.925, 5.025, 4, C.wall),        // lim-guindaste-sul
    B(32.175, 5.025, 32.925, 18.075, 4, C.wall),       // lim-guindaste-leste
    B(17.85, 18.075, 32.925, 18.825, 4, C.wall),       // lim-guindaste-norte
    B(17.475, 18.825, 18.225, 42.675, 4, C.wall),      // lim-leste-norte
  );

  // ---------- 2) Galpões externos e nichos do muro oeste (fora do contorno jogável) ----------
  boxes.push(
    B(18.45, 19.05, 34.2, 44.25, 8, C.ext),           // fora-nordeste
    B(17.25, -25.65, 34.2, 4.05, 8, C.ext),           // fora-leste
    B(7.35, -44.25, 34.2, -31.8, 6, C.ext),          // fora-sudeste
    B(-34.2, -44.25, -14.85, -25.95, 4, C.ext),        // fora-sudoeste
    B(-34.2, 9, -24, 14.7, 4, C.ext),               // fora-oeste-n
    B(-34.2, -5.4, -24, 4.8, 4, C.ext),            // fora-oeste-m
    B(-34.2, -24.75, -24, -9.6, 4, C.ext),          // fora-oeste-s
    B(-26.7, 5.1, -24, 8.7, 3, C.steel),           // oeste-nicho-n
    B(-26.7, -9.3, -24, -5.7, 3, C.steel),         // oeste-nicho-s
  );

  // ---------- 3) Casa de spawn Alpha (1) · 2º andar (2) · Varanda (3) · Bandeira Alpha (4) ----------
  boxes.push(...building(-6.6, 27.6, 15.3, 42.45, {
    col: { wall: C.alphaWall, wall2: C.alphaWall, floor: C.floor, roof: C.roof, stair: C.stair, trim: C.woodDeck },
    floors: 2, H: 3.3, roof: true, parapet: 0.6,
    ops: [
      { s: 'n', a: 0.3, b: 6.3 },                  // porta sul (z0=18.4)
      { s: 'w', a: 28.5, b: 32.1 },                  // porta lateral oeste térreo
      { s: 'w', a: 29.4, b: 33, f: 1 },            // porta 2º andar -> varanda Alpha
      { s: 'n', a: 6.9, b: 12.3, f: 1, k: 'win' },  // janela sul 2º andar
    ],
    floorHoles: { 1: [[-5.7, 35.7, -2.7, 40.8]] },
  }));
  // Escada interna da Casa Alpha (degraus do Battle Royale, 8 degraus, piso 0,40 m)
  boxes.push(...stairs({ x0: -5.7, z0: 35.7, x1: -2.7, z1: 40.8, y0: 0, y1: 3.3, axis: 'z', dir: 1, rise: 0.42, c: C.stair, under: 'slab', th: 0.24 }));
  boxes.push(
    B(0, 33, 6.6, 34.35, 3.3, C.alphaWall),         // alpha-int-a
    B(6.6, 32.4, 12.6, 33.15, 3.3, C.alphaWall),     // alpha-int-b
    B(13.2, 34.5, 14.4, 41.7, 2.4, C.steel),           // alpha-int-c
    B(-9.9, 27.6, -6.75, 42, 0.3, C.woodDeck, 3.3), // varanda-alpha (3)
    B(15.9, 38.7, 17.25, 42, 2.2, C.contBlue),      // alpha-beco-bloco (8)
    B(-10.8, 28.2, -8.4, 30.75, 1.2, C.crate),       // bandeira-alpha-caixa
    B(-18.45, 22.8, -11.55, 27.3, 2.6, C.contBlue),   // alpha-conteiner
    B(-28.65, 18.15, -22.05, 24.6, 6, C.steel),       // torre-metal (6)
    B(-11.1, 22.5, -7.8, 27, 0.3, C.woodDeck, 3.3),   // alpha-plataforma-pequena
  );
  // Tanques de vapor vermelhos (5) — prop industrial 'tank' do Battle Royale (com colisão exata r=2, h=5)
  props.push(
    { t: 'tank', x: -23.4, z: 38.85, r: 3, h: 5, c: C.tank, band: '#d6cfc4' }, // tanque-vapor-1
    { t: 'tank', x: -23.4, z: 30.3, r: 3, h: 5, c: C.tank, band: '#d6cfc4' }, // tanque-vapor-2
  );

  // ---------- 4) Caminhão verde (7) — GLB 'truck' do Battle Royale + colisão exata da planta ----------
  boxes.push(
    H(3.9, 18.9, 7.8, 22.8, 2.2),                  // caminhao-verde-1
    H(6.9, 16.2, 10.2, 18.9, 2.2),                  // caminhao-verde-2
    H(9.3, 13.5, 12.6, 16.2, 2.4),                     // caminhao-verde-3
  );
  addModel('kenney-car', 'truck', 8.4, 17.85, { s: [3.525, 2.35, 3.525], rot: -0.71, tint: C.olive });

  // ---------- 5) Pátio do Guindaste (9) + Contêiner Roxo ----------
  boxes.push(
    B(9.6, 3, 16.2, 6.3, 2.6, C.contPurple),       // guindaste-conteiner-roxo
    B(23.1, 14.7, 27.6, 18, 3, C.contBrown),        // guindaste-base-n
    B(24.3, 10.5, 28.5, 14.7, 2.6, C.contBrown),         // guindaste-base-s
    B(15.3, 9.3, 23.4, 12, 1, C.contBrown, 6),      // guindaste-braco-1
    B(23.4, 12, 32.1, 15, 1, C.contBrown, 6),       // guindaste-braco-2
  );

  // ---------- 6) Meio Alpha (10) em U invertido + Blindado oeste ----------
  boxes.push(
    B(-12, 17.7, 1.5, 21, 0.3, C.catwalk, 3.3),       // meio-alpha-norte
    B(-9, 9.75, -6.3, 17.7, 0.3, C.catwalk, 3.3),   // meio-alpha-perna-o
    B(-2.4, 15.3, 1.5, 17.7, 0.3, C.catwalk, 3.3),   // meio-alpha-perna-l
    B(-8.7, 17.85, -6.6, 19.95, 1.1, C.crate, 3.6),  // meio-alpha-caixa
    B(-6, 10.2, -3, 16.2, 2.4, C.contBlue),         // meio-alpha-conteiner-chao
  );
  // Escada do Meio Alpha (degraus do Battle Royale na pegada exata da planta)
  boxes.push(...stairs({ x0: -6.9, z0: 21, x1: -3.9, z1: 26.1, y0: 0, y1: 3.3, axis: 'z', dir: -1, rise: 0.42, c: C.contBrown, under: 'slab', th: 0.24 }));
  // Blindado a oeste do Meio Alpha — GLB 'suv' do Battle Royale + colisão exata da planta
  boxes.push(
    H(-20.4, 11.4, -15.9, 15, 2.2),                 // blindado-oeste-sw
    H(-15.9, 13.5, -11.7, 17.4, 2.2),                  // blindado-oeste-ne
  );
  addModel('kenney-car', 'suv', -15.975, 14.325, { s: [3.225, 2.15, 3.225], rot: 1.09, tint: C.olive });

  // ---------- 7) Túnel superior (21, elevado) & Túnel inferior (22, nível do chão, cruzando O↔L) ----------
  boxes.push(
    B(-2.4, 7.8, 1.5, 15.3, 0.3, C.tunFloor, 3.3),   // tunel-sup-n-piso
    B(-2.4, 7.8, -1.95, 15.3, 2.2, C.tunWall, 3.6), // tunel-sup-n-po
    B(1.05, 7.8, 1.5, 15.3, 2.2, C.tunWall, 3.6),     // tunel-sup-n-pl
    B(-0.9, -1.8, 3, 7.8, 0.3, C.tunFloor, 3.3),   // tunel-sup-s-piso
    B(-0.9, -1.8, -0.45, 7.8, 2.2, C.tunWall, 3.6), // tunel-sup-s-po
    B(2.55, -1.8, 3, 7.8, 2.2, C.tunWall, 3.6),     // tunel-sup-s-pl
    B(-3.9, 7.8, 4.8, 8.4, 3.3, C.steel),          // tunel-inf-pn
    B(-3.9, 3.6, 4.8, 4.2, 3.3, C.steel),          // tunel-inf-ps
    B(-3.9, 4.2, -0.9, 7.8, 0.3, C.contBlue, 3.3), // tunel-inf-teto-o
    B(3, 4.2, 4.8, 7.8, 0.3, C.contBlue, 3.3),     // tunel-inf-teto-l
    B(-8.4, 0.6, -4.2, 3.9, 2.4, C.contBrown),     // centro-conteiner-marrom
  );

  // ---------- 8) Meio Bravo (20) em C + Praça (19) + Lateral Oeste (18/17/16) ----------
  boxes.push(
    B(0.6, -5.7, 12.6, -1.8, 0.3, C.catwalk, 3.3),  // meio-bravo-norte
    B(2.7, -8.7, 5.7, -5.7, 0.3, C.catwalk, 3.3),  // meio-bravo-espinha
    B(2.7, -11.7, 13.2, -8.7, 0.3, C.catwalk, 3.3),  // meio-bravo-sul
  );
  // Escada do Meio Bravo (degraus do Battle Royale, 8 degraus, piso 0,40 m)
  boxes.push(...stairs({ x0: 0.3, z0: -11.7, x1: 2.7, z1: -6.6, y0: 0, y1: 3.3, axis: 'z', dir: 1, rise: 0.42, c: C.contBrown, under: 'slab', th: 0.24 }));
  // Blindado sob o Meio Bravo / Praça (19) — GLB 'suv' do Battle Royale + colisão exata da planta
  boxes.push(H(6.3, -8.4, 12.6, -5.7, 2.2));        // praca-blindado-1
  addModel('kenney-car', 'suv', 9.45, -7.05, { s: [2.475, 1.65, 2.475], rot: Math.PI / 2, tint: C.olive });
  boxes.push(
    B(10.2, -1.5, 14.1, 1.8, 2.2, C.contBlue),         // praca-blindado-2
    B(-22.8, 1.2, -14.7, 4.5, 2.6, C.contBlue),       // centro-oeste-conteiner (18)
    B(-12, -10.5, -8.4, -2.1, 2.4, C.bale),            // canto-bloco-v (17)
    B(-17.4, -9, -12, -6, 2.2, C.bale),             // canto-bloco-h (17)
    B(-14.1, -5.7, -12, -3.9, 1.1, C.crate),         // canto-caixa-degrau (17)
  );

  // ---------- 9) Casa de spawn Bravo (11) · 2º andar (12) · Varanda (13) · Bandeira Bravo (14) ----------
  boxes.push(...building(-13.8, -42.6, 6.3, -21.9, {
    col: { wall: C.bravoWall, wall2: C.bravoWall, floor: C.floor, roof: C.roof, stair: C.stair, trim: C.woodDeck },
    floors: 2, H: 3.3, roof: true, parapet: 0.6,
    ops: [
      { s: 's', a: -10.5, b: -4.8 },                   // porta norte (z1=-14.6)
      { s: 'e', a: -25.8, b: -22.2 },               // porta lateral leste térreo
      { s: 'e', a: -30, b: -26.1, f: 1 },           // porta 2º andar -> varanda Bravo
      { s: 's', a: -2.4, b: 3.6, f: 1, k: 'win' },  // janela norte 2º andar
    ],
    floorHoles: { 1: [[2.4, -40.8, 5.7, -35.7]] },
  }));
  // Escada interna da Casa Bravo (degraus do Battle Royale, 8 degraus, piso 0,40 m)
  boxes.push(...stairs({ x0: 2.4, z0: -40.8, x1: 5.7, z1: -35.7, y0: 0, y1: 3.3, axis: 'z', dir: -1, rise: 0.42, c: C.stair, under: 'slab', th: 0.24 }));
  boxes.push(
    B(-12.9, -26.7, -10.2, -25.5, 2.2, C.steel),       // bravo-prateleira-1
    B(-9.6, -26.7, -7.8, -25.5, 2.2, C.steel),       // bravo-prateleira-2
    B(-12.9, -37.2, -5.1, -36, 2.2, C.steel),       // bravo-prateleira-3
    B(-12.9, -40.8, -5.1, -39.6, 2.2, C.steel),     // bravo-prateleira-4
    B(-0.6, -31.2, 0.9, -22.5, 3.3, C.bravoWall),    // bravo-divisoria
    B(6.6, -30.6, 11.4, -21.9, 0.3, C.woodDeck, 3.3), // varanda-bravo (13)
    B(-3, -21.9, 6.3, -17.4, 0.3, C.catwalk, 3.9), // bravo-marquise
    B(6.6, -21.9, 8.7, -19.8, 0.3, C.woodDeck, 3.6), // bravo-marquise-degrau
    B(6.6, -21.9, 11.4, -17.4, 0.3, C.contBlue, 3.3), // bravo-bandeira-cobertura (14)
    B(14.1, -20.4, 16.05, -11.1, 2.6, C.contBlue),    // bravo-bandeira-bloco (14)
    B(-13.2, -17.7, -4.5, -16.95, 1.2, C.bale),        // sudoeste-muro (16)
  );

  // ---------- 10) Decals de chão (só visual, padrão Battle Royale) ----------
  D(17.4, 6, 30.9, 17.4, '#9a8460', 0.026, 1, 'dirt');   // pátio do guindaste (9)
  D(3, 13.5, 13.8, 23.7, '#a48e68', 0.026, 1, 'dirt');     // área dos caminhões verdes (7)
  D(-4.5, 4.2, 6, 7.8, '#7d756a', 0.028, 2, 'asphalt');  // chão do túnel inferior (22)
  D(10.2, -6, 15.9, 2.4, '#9a8460', 0.026, 1, 'dirt');    // praça (19)

  // ---------- 11) Waypoints extras para bots (túneis, passarelas, escadas, varandas) ----------
  boxes.push(
    // nós intermediários nas 4 escadas (dy <= 1.1 m < limite 1.6 m do nav.js)
    { wp: [-4.2, 0.0, 35.25] }, { wp: [-4.2, 1.24, 37.35] }, { wp: [-4.2, 2.48, 39.3] },
    { wp: [4.05, 0.0, -35.25] }, { wp: [4.05, 1.24, -37.35] }, { wp: [4.05, 2.48, -39.3] },
    { wp: [-5.4, 0.0, 26.55] }, { wp: [-5.4, 1.24, 24.45] }, { wp: [-5.4, 2.48, 22.5] }, { wp: [-5.4, 3.3, 21.3] },
    { wp: [1.5, 0.0, -12.15] }, { wp: [1.5, 1.24, -10.05] }, { wp: [1.5, 2.48, -8.1] },
    // túnel inferior (22) O↔L
    { wp: [-5.1, 0, 6] }, { wp: [-1.5, 0, 6] }, { wp: [0.45, 0, 6] }, { wp: [3.3, 0, 6] }, { wp: [6.3, 0, 6] },
    // ligação escada Meio Bravo -> Meio Bravo (20) -> Túnel Superior (21) -> Meio Alpha (10) (nós a cada ≤ 2 m)
    { wp: [1.5, 0, -12.3] }, { wp: [1.5, 1.65, -9.15] }, { wp: [1.5, 3.3, -6.9] }, { wp: [3.3, 3.6, -6.9] },
    { wp: [4.2, 3.6, -7.2] }, { wp: [4.2, 3.6, -10.2] }, { wp: [6.3, 3.6, -10.2] }, { wp: [8.4, 3.6, -10.2] },
    { wp: [6.6, 3.6, -3.75] }, { wp: [4.2, 3.6, -3.75] }, { wp: [2.4, 3.6, -3.3] }, { wp: [1.2, 3.6, -3] }, { wp: [1.05, 3.6, -1.2] },
    { wp: [1.05, 3.6, 1.5] }, { wp: [1.05, 3.6, 4.5] }, { wp: [0.6, 3.6, 6.6] }, { wp: [0.3, 3.6, 7.8] },
    { wp: [-0.45, 3.6, 9.3] }, { wp: [-0.45, 3.6, 11.55] }, { wp: [-0.45, 3.6, 14.1] }, { wp: [-0.45, 3.6, 16.5] },
    { wp: [-0.45, 3.6, 18.9] }, { wp: [-2.7, 3.6, 19.35] }, { wp: [-5.25, 3.6, 19.35] },
    { wp: [-7.65, 3.6, 16.8] }, { wp: [-7.65, 3.6, 13.5] }, { wp: [-5.4, 3.6, 20.7] },
    // topos das escadas internas das casas + corredor entre prateleiras da Casa Bravo
    { wp: [-4.2, 3.3, 40.95] }, { wp: [-1.8, 3.3, 40.95] }, { wp: [-1.8, 3.3, 34.5] },
    { wp: [4.05, 3.3, -41.1] }, { wp: [1.5, 3.3, -41.1] }, { wp: [1.5, 3.3, -34.5] },
    { wp: [-10.2, 0, -38.4] }, { wp: [-6.9, 0, -38.4] }, { wp: [-3.6, 0, -38.4] },
  );

  const gfZone = { x: 0.6, z: 0.3, r: 3.3 };
  const gfPt = (x, z, y = 0) => [x, z, y, r3(Math.atan2(gfZone.x - x, gfZone.z - z))];

  MAPS.push({
    id: 'patio-ferrugem',
    name: 'Pátio Ferrugem',
    desc: 'Ferro-velho industrial no estilo Junk Flea: duas casas de 2 andares, túnel superior elevado cruzando sobre o túnel inferior, pátio do guindaste e veículos espalhados.',
    size: [34.5, 45],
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
      a: [gfPt(-8.4, -33), gfPt(-3.6, -25.8), gfPt(-10.2, -38.4), gfPt(3.3, -33), gfPt(-2.7, -34.5)],
      b: [gfPt(-0.6, 37.5), gfPt(8.7, 38.7), gfPt(9.9, 30.6), gfPt(-3, 30.6), gfPt(3.3, 36.6)],
      zone: gfZone,
    },
    spawns: [
      [-0.6, 37.5], [8.7, 38.7], [9.9, 30.6], [-3, 30.6], [3.3, 36.6],
      [-8.4, -33], [-3.6, -25.8], [-10.2, -38.4], [3.3, -33], [-2.7, -34.5],
    ],
    pickups: [
      ['health', -15.9, 33.75],
      ['ammo', 0.45, 6],
      ['grenade', 1.05, 4.5, 3.6],
      ['ammo', 21, 9],
      ['health', 12.3, -25.2],
      ['grenade', -18.9, -12],
      ['ammo', 8.4, -10.2, 3.6],
      ['health', -18.9, -22.2],
    ],
    showcase: [0.45, 0, 12],
    view: [21, 14, 36, 0.55, -0.45],
    test: {
      stairs: { from: [1.5, 0, -12.3], to: [1.5, 3.6, -5.25], level: 3.6 },
      roof: { from: [-5.4, 0, 26.85], to: [-5.4, 3.6, 19.5], level: 3.6 },
      under: { from: [-5.1, 0, 6], to: [6.3, 0, 6], ceil: 3.3 },
    },
  });
}
