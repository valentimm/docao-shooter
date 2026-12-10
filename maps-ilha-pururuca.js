// ============================================================
//  Ilha Pururuca v4 (DOC-16 v4): mapa do Battle Royale, 200 × 152 m (size [100, 76]) = o dobro de cada lado da v3.
//  Fonte de verdade: ILHA_LAYOUT (abaixo) + o desenho de cada POI em coordenadas locais. A planta (PNG) sai
//  do próprio mapa: node tools/planta-ilha.mjs (desenha as caixas exportadas de cima, com os nomes dos POIs).
//  Os POIs ficam em frações da meia-largura (P(fx, fz)), então dá pra encolher o mapa mexendo só em SIZE;
//  o miolo de cada POI é em metros reais e não escala.
//  1 un. = 1 m, +X leste, +Z norte. Só dados: avião, gás, paraquedas e Gulag moram no modo BR.
//  - heavy: true deixa o mapa fora do sorteio/rodízio; só entra quando alguém escolhe no menu.
//  - Lava e mar são decal (sem colisão e SEM dano).
//  - Armas na parede: map.wallGuns [[id, x, z, y, yaw]] (o modo BR lê; fora do BR não aparece nada).
//    yaw = pra onde a face da parede olha. Ids com "est-" são os pontos nobres (BR: nunca arma comum).
//  - finalSpots: pontos bons pros últimos círculos (o BR prefere esses nas fases finais).
//  - Performance: tudo que é caixa vira 1 malha por cor (world.js), modelos GLB são instanciados
//    (1 draw call por parte do modelo, não por cópia) e quase não tem prop em código (cada um custa
//    várias draw calls). Paleta curta e poucos GLB diferentes = draw calls não crescem com a área.
//  - O Docão é um porco (nunca javali); os inimigos são as Barriguinhas.
// ============================================================
import { modelBoxes } from './shared/block-models.js';
import { rampsToStairs, stairs, zigzagStairs, spiralStairs, arch, tunnel, bridge, catwalk, terrain } from './shared/structures.js';

export const ILHA_ID = 'ilha-pururuca';
export const SIZE = [100, 76]; // meia-largura (x) e meia-profundidade (z): 200 × 152 m
const ev = (v) => 2 * Math.round(v / 2); // âncora em número par: a grade de 2 m do relevo cai nos ímpares
const P = (fx, fz) => [ev(fx * SIZE[0]), ev(fz * SIZE[1])];
// POIs (âncora = centro). nome: o que aparece na planta.
export const ILHA_LAYOUT = {
  vulcao: { nome: 'Monte Torresmo', at: P(0, 0.05) },
  cadeia: { nome: 'Cadeia Velha', at: P(0, 0.79) },
  vila: { nome: 'Vila Rodízio', at: P(0.62, -0.45) },
  fazenda: { nome: 'Fazendinha', at: P(0.70, 0.62) },
  praia: { nome: 'Praia do Leitão', at: P(-0.62, -0.58) },
  naufragio: { nome: 'Naufrágio', at: P(-0.84, -0.80) },
  acampamento: { nome: 'Acampamento', at: P(-0.74, 0.10) },
  pico: { nome: 'Pico Geada', at: P(-0.78, 0.72) },
  torre: { nome: 'Torre Vigia', at: P(0.86, 0.04) },
  canion: { nome: 'Cânion Farofa', at: P(0, -0.74) },
  ferro: { nome: 'Ferro-Velho', at: P(0.36, -0.80) },
  usina: { nome: 'Usina', at: P(-0.44, -0.22) },
  posto: { nome: 'Posto Bacon', at: P(0.48, 0.16) },
  pinhal: { nome: 'Pinhal', at: P(-0.38, 0.52) },
};

// ---- modelos GLB: caixa local (x0, y0, z0, x1, y1, z1) medida dos arquivos (tools: glb-bounds) ----
const GLB = {
  sedan: ['kenney-car', -0.75, 0, -1.3, 0.75, 1.3, 1.25], suv: ['kenney-car', -0.75, 0, -1.35, 0.75, 1.3, 1.35], truck: ['kenney-car', -0.75, 0, -1.5, 0.75, 1.3, 1.45],
  tractor: ['kenney-car', -0.671, 0, -1.101, 0.671, 1.602, 1.101], 'debris-tire': ['kenney-car', -0.175, -0.3, -0.3, 0.175, 0.3, 0.3],
  cactus_tall: ['kenney-nature', -0.199, -0.05, -0.132, 0.197, 0.7, 0.207], crops_cornStageD: ['kenney-nature', -0.221, -0.05, -0.221, 0.221, 1.2, 0.221],
  fence_planks: ['kenney-nature', -0.5, -0.05, -0.526, 0.5, 0.295, -0.43], log_stackLarge: ['kenney-nature', -0.325, -0.05, -0.355, 0.309, 0.296, 0.355],
  plant_bushLarge: ['kenney-nature', -0.187, -0.05, -0.168, 0.187, 0.193, 0.168], rock_largeD: ['kenney-nature', -0.534, -0.05, -0.515, 0.534, 0.518, 0.515],
  rock_tallB: ['kenney-nature', -0.382, -0.05, -0.385, 0.382, 0.834, 0.385], stone_tallA: ['kenney-nature', -0.492, -0.05, -0.342, 0.492, 0.946, 0.342],
  tent_detailedOpen: ['kenney-nature', -0.437, -0.05, -0.348, 0.437, 0.511, 0.318], tree_pineDefaultB: ['kenney-nature', -0.266, -0.05, -0.266, 0.266, 1.496, 0.266],
  tree_pineTallA: ['kenney-nature', -0.179, -0.05, -0.194, 0.207, 1.48, 0.198], 'boat-row-large': ['kenney-pirate', -1.374, 0, -1.426, 1.374, 0.848, 1.426],
  'palm-straight': ['kenney-pirate', -1.244, 0, -1.244, 1.244, 4.213, 1.244], 'detail-barrier-strong-type-a': ['kenney-retro-urban', -0.332, 0, -0.124, 0.332, 0.332, 0.124],
  'detail-dumpster-closed': ['kenney-retro-urban', -0.3, 0, -0.254, 0.3, 0.545, 0.2], barrel: ['kenney-survival', -0.118, 0, -0.118, 0.118, 0.344, 0.118],
};
const r3 = (v) => Math.round(v * 1000) / 1000;
// modelo com colisão calculada da caixa local (girada em yaw). trunk: [largura, altura] = só o tronco colide (árvore).
function M(models, name, x, z, { s = 1, rot = 0, y = 0, tint, trunk, edges, collide = true, shadow } = {}) {
  const g = GLB[name], src = `./assets/models/${g[0]}/${name}.glb`, m = { src, x: r3(x), y: r3(y), z: r3(z), rot: r3(rot), scale: s };
  if (tint) m.tint = tint;
  if (edges === false) m.edges = false;
  if (shadow === false) m.shadow = false; // só visual: não lança sombra
  if (trunk) { const [w, h] = trunk; m.collide = [[r3(x - w / 2), r3(y), r3(z - w / 2), r3(x + w / 2), r3(y + h), r3(z + w / 2)]]; }
  else if (collide) {
    const c = Math.cos(rot), sn = Math.sin(rot); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (const lx of [g[1], g[4]]) for (const lz of [g[3], g[6]]) { const wx = (lx * c + lz * sn) * s, wz = (-lx * sn + lz * c) * s; x0 = Math.min(x0, wx); x1 = Math.max(x1, wx); z0 = Math.min(z0, wz); z1 = Math.max(z1, wz); }
    m.collide = [[r3(x + x0), r3(y), r3(z + z0), r3(x + x1), r3(y + g[5] * s), r3(z + z1)]];
  }
  models.push(m); return m;
}
// desloca uma lista de caixas/nós
const mv = (list, dx, dz) => list.map((o) => o.wp ? { wp: [r3(o.wp[0] + dx), o.wp[1], r3(o.wp[2] + dz)] } : { ...o, b: [r3(o.b[0] + dx), o.b[1], r3(o.b[2] + dz), r3(o.b[3] + dx), o.b[4], r3(o.b[5] + dz)] });
const smooth = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const clamp01 = (t) => Math.max(0, Math.min(1, t));

// ---------- Monte Torresmo: perfil (local, centro do vulcão em 0,0) ----------
// raio "quadrado arredondado" (|x|⁴ + |z|⁴) deixa as faces quase retas pra encaixar escada (mesmo desenho da Forja de Hefesto, sopé maior)
const rsq = (x, z) => Math.pow(x ** 4 + z ** 4, 0.25);
const PAD = [-6, 10, 6, 17]; // base plana da Estação Bacon, no alto da borda norte
function vBase(rs) {
  if (rs >= 34) return 0;
  if (rs >= 19.5) return 5 * smooth((34 - rs) / 14.5);   // sopé: sobe devagar, anda de qualquer lado
  if (rs >= 16) return 5;                                 // patamar (anel a 5 m)
  if (rs >= 14) return 5 + 7 * (16 - rs) / 2;             // paredão: 7 m em 2 m (não sobe andando)
  if (rs >= 9) return 12;                                 // borda plana (anel a 12 m)
  if (rs >= 7) return 6 + 6 * (rs - 7) / 2;               // parede de dentro da cratera
  return 6;                                               // fundo da cratera
}
export function vulcaoHeight(x, z) {
  if (x >= PAD[0] && x <= PAD[2] && z >= PAD[1] && z <= PAD[3]) return 12;
  const rs = rsq(x, z);
  let h = vBase(rs);
  if (rs > 20 && rs < 33.5) h += 0.45 * Math.sin(x * 0.47 + 1.3) * Math.cos(z * 0.39 - 0.7) * smooth((rs - 20) / 2) * smooth((33.5 - rs) / 2);
  const ang = Math.atan2(z, x), d = Math.abs(ang - (-Math.PI / 4)), w = smooth(1.6 - d / 0.3); // trilha do sudeste: encosta andável até a borda
  if (w > 0 && rs > 10 && rs < 24) { const trail = rs <= 13 ? 12 : 12 - (rs - 13) * (12 - 4.6) / 11; h = h + (Math.max(h, trail) - h) * w; }
  return Math.max(0, h);
}
// ---------- Cânion Farofa: duas mesas de 7 m com o rio de lava no meio (local, centro em 0,0) ----------
export function canionHeight(x, z) {
  const ax = Math.abs(x); if (ax < 6) return 0;
  const inner = clamp01((ax - 6) / 1.6);                 // parede de dentro: 7 m em 1,6 m (paredão)
  const outer = clamp01((24 - ax) / 10);                 // lado de fora: rampa andável (7 m em 10 m; o grafo dos bots sobe até ~0,8 m por m)
  const north = clamp01((18 - z) / 10);                  // ponta norte: rampa andável
  const notch = clamp01((Math.abs(z + 5) - 3) / 1.6);    // garganta (z −8..−2): passagem no chão cortando as duas mesas
  return 7 * Math.min(inner, outer, north, notch);
}

export function addIlhaPururuca(MAPS, kit) {
  const { B, R, building, fin, DAY, rampas = false } = kit; // rampas: true = deixa as cunhas R() como cunha (só o teste de comparação usa)
  const L = ILHA_LAYOUT;
  // paleta curta: cada cor vira 1 malha (+ contorno) no cliente
  const C = {
    rock: '#5b4740', rock2: '#463632', stair: '#9a8f84', wood: '#8b5a2b', wood2: '#5c3a1e', iron: '#6f777e', rail: '#4a5258',
    conc: '#b9b2a6', conc2: '#8e877c', plaster: '#e9dcc4', plaster2: '#f0c9a0', brick: '#c96f4a', red: '#c0392b', roof: '#7a3b2e',
    snow: '#eef3f7', olive: '#6b7a3a', orange: '#e07a2f', teal: '#3f7f8f', white: '#f4f4f4', hay: '#e0b84a', sand: '#d8c9a8', floor: '#c8a27a',
  };
  const boxes = [], models = [], props = [], guns = [];
  const arma = (id, x, z, y, yaw) => guns.push([id, r3(x), r3(z), r3(y), r3(yaw)]);
  const D = (x0, z0, x1, z1, c, y = 0.026, layer = 1, look) => props.push({ t: 'decal', x0, z0, x1, z1, c, y, layer, ...(look ? { look } : {}) });
  const PI = Math.PI, HP = Math.PI / 2;
  // torre de escada caracol fechada: porta no chão (oeste), sobe até y1, as paredes terminam rente ao topo e um anel de
  // passarela por fora (com guarda-corpo) vira o mirante; telhadinho em 4 postes por cima. Devolve caixas + nós.
  function stairTower(cx, cz, y1, { half = 2.7, wallC = C.conc, stairC = C.stair, roofC = C.roof, ring = 1.5, roofOn = true } = {}) {
    const out = [], t = 0.3, o = half + t, R0 = o + ring;
    out.push(...spiralStairs({ cx, cz, y0: 0, y1, half, core: 1.0, c: stairC, cCore: C.rock2, wall: { c: wallC, th: t, h: y1, doors: [{ side: 'w', a: cz - half + 0.1, b: cz - 1.1, y: 0, h: 2.5 }] } }));
    // anel do mirante (4 lajes) + guarda-corpo de fora (1 m)
    out.push(B(cx - R0, cz - R0, cx + R0, cz - o, 0.3, C.iron, y1 - 0.3), B(cx - R0, cz + o, cx + R0, cz + R0, 0.3, C.iron, y1 - 0.3));
    out.push(B(cx - R0, cz - o, cx - o, cz + o, 0.3, C.iron, y1 - 0.3), B(cx + o, cz - o, cx + R0, cz + o, 0.3, C.iron, y1 - 0.3));
    out.push(B(cx - R0, cz - R0, cx + R0, cz - R0 + 0.15, 1, C.rail, y1), B(cx - R0, cz + R0 - 0.15, cx + R0, cz + R0, 1, C.rail, y1));
    out.push(B(cx - R0, cz - R0 + 0.15, cx - R0 + 0.15, cz + R0 - 0.15, 1, C.rail, y1), B(cx + R0 - 0.15, cz - R0 + 0.15, cx + R0, cz + R0 - 0.15, 1, C.rail, y1));
    if (roofOn) { for (const sx of [-1, 1]) for (const sz of [-1, 1]) out.push(B(cx + sx * (R0 - 0.1) - 0.15, cz + sz * (R0 - 0.1) - 0.15, cx + sx * (R0 - 0.1) + 0.15, cz + sz * (R0 - 0.1) + 0.15, 2.6, C.wood2, y1 + 1));
      out.push(B(cx - R0 - 0.2, cz - R0 - 0.2, cx + R0 + 0.2, cz + R0 + 0.2, 0.35, roofC, y1 + 3.6)); }
    for (const [x, z] of [[cx, cz - o - ring / 2], [cx, cz + o + ring / 2], [cx - o - ring / 2, cz], [cx + o + ring / 2, cz]]) out.push({ wp: [r3(x), y1, r3(z)] });
    return out;
  }
  // laje de sacada simples com guarda-corpo (lado `open` encosta no prédio)
  const balcony = (x0, z0, x1, z1, y, open) => { const o = [B(x0, z0, x1, z1, 0.25, C.wood, y - 0.25)]; if (open !== 'n') o.push(B(x0, z0, x1, z0 + 0.15, 1, C.wood2, y)); if (open !== 's') o.push(B(x0, z1 - 0.15, x1, z1, 1, C.wood2, y)); if (open !== 'w') o.push(B(x0, z0, x0 + 0.15, z1, 1, C.wood2, y)); if (open !== 'e') o.push(B(x1 - 0.15, z0, x1, z1, 1, C.wood2, y)); return o; };
  const container = (x0, z0, x1, z1, c, y0 = 0) => B(x0, z0, x1, z1, 2.6, c, y0);

  // =================================================================== 1) MONTE TORRESMO (centro)
  {
    const [vx, vz] = L.vulcao.at, v = [];
    const TUNNEL = [-35, -1, 35, 3, 3.2], CAVE_N = [-9, 3, -5, 35, 2.8], CAVE_S = [5, -35, 9, -1, 2.8];
    const TOWER = [-3, -7, 3, -1], ZIG = [-19, -7, -13, 5], PARK = [7, 13, 11, 19], ESC_S = [-1, -21, 3, -11], ESC_L = [11, 5, 23, 9];
    v.push(...terrain({ x0: -35, z0: -35, x1: 35, z1: 35, cell: 2, height: vulcaoHeight, carve: [TUNNEL, CAVE_N, CAVE_S], cut: [TOWER, ZIG, PARK, ESC_S, ESC_L], color: () => C.rock }));
    // escadaria em zigue-zague (oeste): patamar 5 m → borda 12 m, 3 lances; base maciça vazada onde o túnel passa
    v.push(B(ZIG[0], ZIG[1], ZIG[2], TUNNEL[1], 5, C.rock), B(ZIG[0], TUNNEL[3], ZIG[2], ZIG[3], 5, C.rock), B(ZIG[0], TUNNEL[1], ZIG[2], TUNNEL[3], 5 - TUNNEL[4], C.rock, TUNNEL[4]));
    v.push(...zigzagStairs({ x: -19, z: -5, y0: 5, y1: 12, flights: 3, len: 8, width: 2, landing: 2, axis: 'z', dir: 1, inward: 1, c: C.stair, under: 'solid' }));
    v.push(B(-15, 3, -13, 5, 7, C.rock, 5));
    // escadaria reta sul (patamar → borda, 24 degraus) e leste (idem), encaixadas em cortes do relevo
    v.push(B(ESC_S[0], ESC_S[1], ESC_S[2], ESC_S[3], 4.6, C.rock), ...stairs({ x0: ESC_S[0], z0: ESC_S[1], x1: ESC_S[2], z1: ESC_S[3], y0: 4.6, y1: 12, axis: 'z', dir: 1, c: C.stair, base: 4.6 }));
    v.push(B(ESC_L[0], ESC_L[1], ESC_L[2], ESC_L[3], 3.9, C.rock), ...stairs({ x0: ESC_L[0], z0: ESC_L[1], x1: ESC_L[2], z1: ESC_L[3], y0: 3.9, y1: 12, axis: 'x', dir: -1, c: C.stair, base: 3.9 }));
    // túnel de lava leste–oeste (chão 0 m) com paredes nas trincheiras e portais de ferro no miolo
    v.push(...tunnel({ axis: 'x', a0: -33, a1: -11, at: 1, width: 3.2, h: 3.2, wall: 0.4, roofOn: false, c: C.rock2, ribEvery: 6 }));
    v.push(...tunnel({ axis: 'x', a0: 11, a1: 33, at: 1, width: 3.2, h: 3.2, wall: 0.4, roofOn: false, c: C.rock2, ribEvery: 6 }));
    v.push(...arch({ x: -10.4, z: 1, span: 3.0, h: 2.6, th: 0.6, pillar: 0.5, axis: 'z', c: C.iron }), ...arch({ x: 10.4, z: 1, span: 3.0, h: 2.6, th: 0.6, pillar: 0.5, axis: 'z', c: C.iron }));
    // torre-caracol no meio da cratera: túnel (0) → cratera (6) → ponte (12)
    v.push(...spiralStairs({ cx: 0, cz: -4, y0: 0, y1: 12, half: 2.7, core: 1.0, sides: 7, c: C.stair, cCore: C.rock2, wall: { c: C.iron, th: 0.3, h: 14.4,
      doors: [{ side: 'n', a: 0.4, b: 2.2, y: 0, h: 2.5 }, { side: 'w', a: -4.6, b: -3.0, y: 6, h: 2.8 }, { side: 'n', a: -2.6, b: -1.1, y: 12, h: 2.6 }] } }));
    v.push({ wp: [-1.85, 0, -2.15] }, { wp: [-1.85, 0, -4] });
    // ponte suspensa sobre a cratera (12 m) e passarela em anel na borda
    v.push(...bridge({ axis: 'x', a0: -10.6, a1: 10.6, at: 0.2, y: 12, width: 2.4, sag: 0.3, c: C.wood, cRail: C.wood2, gaps: [[-10.2, -8.0], [8.0, 10.2], [-3.3, 3.3]] }));
    v.push(...catwalk({ x0: -10, z0: -10, x1: 10, z1: 10, y: 12, width: 1.8, c: C.iron, cRail: C.rail,
      openings: [{ side: 'w', a: -1.2, b: 1.6 }, { side: 'w', a: -1.2, b: 1.6, inner: true }, { side: 'e', a: -1.2, b: 1.6 }, { side: 'e', a: -1.2, b: 1.6, inner: true },
        { side: 'n', a: -2, b: 2 }, { side: 's', a: 4, b: 7 }, { side: 's', a: -1, b: 3 }, { side: 'e', a: 5, b: 9 }] }));
    // Estação Bacon: 2 andares com sacada no alto da borda norte (topo a 19 m, o ponto mais alto do mapa)
    v.push(...building(-4, 11, 4, 16, { col: { wall: C.plaster2, wall2: C.plaster2, floor: C.floor, roof: C.roof, stair: C.stair }, floors: 2, H: 3.5, y0: 12, roof: true,
      ops: [{ s: 'n', a: -1.3, b: 1.3 }, { s: 'n', a: 2, b: 3.4, k: 'win' }, { s: 'n', a: -3.4, b: -2, k: 'win' }, { s: 's', a: -3.2, b: 2.2, f: 1, k: 'wide' }, { s: 'w', a: 12.5, b: 14.5, f: 1, k: 'win' }],
      floorHoles: { 1: [[-1.5, 14, 3.5, 15.5]] } }));
    v.push(...stairs({ x0: -1.5, z0: 14, x1: 3.4, z1: 15.5, y0: 12, y1: 15.5, axis: 'x', dir: 1, c: C.stair, under: 'solid' }));
    v.push(...balcony(-3, 16, 3, 17.6, 15.5, 'n'));
    v.push({ wp: [3.0, 15.5, 13.4] }, { wp: [-2.2, 15.5, 13.4] }, { wp: [-2.2, 15.5, 15.3] }, { wp: [-1.5, 15.5, 16.8] }, { wp: [1.5, 15.5, 16.8] }, { wp: [-2.6, 12, 14.75] });
    // parkour (norte): pilares de 1 m de diferença, do patamar até a borda
    v.push(B(PARK[0], PARK[1], PARK[2], PARK[3], 5, C.rock));
    [[8, 18.3], [10, 17.4], [8, 16.5], [10, 15.6], [8, 14.7], [10, 13.8]].forEach(([x, z], i) => v.push(B(x - 0.7, z - 0.55, x + 0.7, z + 0.55, 1 + i, C.rock2, 5)));
    boxes.push(...mv(v, vx, vz));
    // pedras soltas no sopé e no patamar (cobertura)
    for (const [x, z, s] of [[-24, -16, 2.4], [22, 18, 2.8], [-14, 24, 2.2], [26, -6, 2.4], [-26, 12, 2.6], [14, -26, 2.2], [-28, -9, 2.4], [6, 27, 2.4]])
      M(models, 'rock_largeD', vx + x, vz + z, { s, y: Math.max(0, r3(vulcaoHeight(x, z) - 0.2)), rot: x * 0.3 });
    M(models, 'barrel', vx - 6, vz + 0.5, { s: 4, y: 6 }); M(models, 'barrel', vx + 5.5, vz + 5, { s: 4, y: 6 });
    const LAVA = '#ff5a1f';
    D(vx - 7, vz + 2, vx + 7, vz + 6.5, LAVA, 6.03, 5); D(vx + 4, vz - 7, vx + 7, vz + 2, LAVA, 6.03, 5);
    D(vx - 33, vz + 1.6, vx - 11, vz + 2.4, LAVA, 0.03, 5); D(vx + 11, vz + 1.6, vx + 33, vz + 2.4, LAVA, 0.03, 5);
    // armas: Estação (nobres, "est-"), cratera, túnel
    arma('a-est-1', vx - 3.48, vz + 13.5, 13.4, HP); arma('a-est-2', vx + 3.48, vz + 12.5, 16.9, -HP); arma('a-est-3', vx - 2.5, vz + 11.52, 13.4, 0);
    arma('a-est-cratera', vx + 3.02, vz - 5, 7.4, HP); arma('a-tunel-o', vx - 20, vz - 0.58, 1.4, 0); arma('a-tunel-l', vx + 23, vz + 2.58, 1.4, PI);
  }

  // =================================================================== 2) CADEIA VELHA (norte)
  {
    const [ax, az] = L.cadeia.at, c = [];
    const W = C.conc, T = 0.6, H = 4.5;
    // muro em volta do pátio (portão sul de 6 m, porta norte e portas leste/oeste = gargalos)
    c.push(B(-22, 13.4, -1.5, 14, H, W), B(1.5, 13.4, 22, 14, H, W)); // norte (porta no meio)
    c.push(B(-22, -14, -3, -13.4, H, W), B(3, -14, 22, -13.4, H, W)); // sul (portão)
    c.push(B(-22, -13.4, -21.4, -8, H, W), B(-22, -6, -21.4, 13.4, H, W)); // oeste (porta z −8..−6)
    c.push(B(21.4, -13.4, 22, -8, H, W), B(21.4, -6, 22, 13.4, H, W)); // leste
    // 4 torres de vigia nos cantos: plataforma a 6 m em pilares, mureta, escada encostada no muro
    const towerAt = (x0, z0) => { const o = [B(x0, z0, x0 + 4, z0 + 4, 0.4, C.wood, 5.6)];
      for (const [px, pz] of [[x0, z0], [x0 + 3.6, z0], [x0, z0 + 3.6], [x0 + 3.6, z0 + 3.6]]) o.push(B(px, pz, px + 0.4, pz + 0.4, 5.6, C.wood2));
      o.push({ wp: [x0 + 2, 6, z0 + 2] }); return o; };
    c.push(...towerAt(-21.4, 9.4), ...towerAt(17.4, 9.4), ...towerAt(-21.4, -13.4), ...towerAt(17.4, -13.4));
    // muretas das torres (lado de dentro do pátio; o muro de fora vai até 4,5 e a mureta fecha até 7 m)
    const rail = (x0, z0, x1, z1) => c.push(B(x0, z0, x1, z1, 1, C.wood2, 6));
    rail(-21.4, 13.25, -17.4, 13.4); rail(-17.55, 9.4, -17.4, 13.25); rail(17.4, 13.25, 21.4, 13.4); rail(17.4, 9.4, 17.55, 13.25);
    rail(-21.4, -13.4, -17.4, -13.25); rail(-17.55, -11.6, -17.4, -9.4); rail(17.4, -13.4, 21.4, -13.25); rail(17.4, -11.6, 17.55, -9.4);
    // escadas das torres: as do norte descem ao longo dos muros oeste/leste, as do sul ao longo do muro sul
    c.push(...stairs({ x0: -21.4, z0: 0.4, x1: -19.6, z1: 9.4, y0: 0, y1: 6, axis: 'z', dir: 1, c: C.stair }));
    c.push(...stairs({ x0: 19.6, z0: 0.4, x1: 21.4, z1: 9.4, y0: 0, y1: 6, axis: 'z', dir: 1, c: C.stair }));
    c.push(...stairs({ x0: -17.4, z0: -13.4, x1: -8.4, z1: -11.6, y0: 0, y1: 6, axis: 'x', dir: -1, c: C.stair }));
    c.push(...stairs({ x0: 8.4, z0: -13.4, x1: 17.4, z1: -11.6, y0: 0, y1: 6, axis: 'x', dir: 1, c: C.stair }));
    // bloco de celas: 2 andares, escada pro 2º e pro telhado, corredor + celas no térreo
    c.push(...building(-13, -2, 13, 8, { col: { wall: C.conc2, wall2: C.conc2, floor: C.conc, roof: C.conc, stair: C.stair, inner: C.iron }, floors: 2, H: 3.5, roof: true,
      ops: [{ s: 'n', a: -2, b: 2 }, { s: 's', a: -1.2, b: 1.2 }, { s: 'w', a: 1, b: 3 }, { s: 'e', a: 1, b: 3 },
        { s: 'n', a: -10, b: -7, k: 'win' }, { s: 'n', a: 7, b: 10, k: 'win' }, { s: 'n', a: -10, b: -6, f: 1, k: 'win' }, { s: 'n', a: -2, b: 2, f: 1, k: 'win' }, { s: 'n', a: 6, b: 10, f: 1, k: 'win' },
        { s: 's', a: -4, b: -2, f: 1, k: 'win' }, { s: 's', a: 2, b: 4, f: 1, k: 'win' }, { s: 'w', a: 2, b: 5, f: 1, k: 'win' }, { s: 'e', a: 2, b: 5, f: 1, k: 'win' }],
      stairs: [{ f: 0, r: [-11.5, 6, -5.5, 7.5], axis: 'x', dir: 1 }, { f: 1, r: [5.5, 6, 11.5, 7.5], axis: 'x', dir: -1 }],
      inner: [{ axis: 'x', s0: -12.5, s1: 12.5, line: 3, f: 0, ops: [{ a: -10, b: -8.6 }, { a: -5, b: -3.6 }, { a: 3.6, b: 5 }, { a: 8.6, b: 10 }] }] }));
    // pátio: muretas baixas e caixotes (atravessa em zigue-zague), guarita no portão
    c.push(B(-8, -8.5, -4, -7.7, 1.2, C.conc2), B(4, -8.5, 8, -7.7, 1.2, C.conc2), B(-15, -5, -12.5, -3, 1.4, C.wood), B(12.5, -5, 15, -3, 1.4, C.wood), B(-2, -11, 2, -10.2, 1.2, C.conc2));
    c.push(B(-15, 3, -13.6, 9, 1.2, C.conc2), B(13.6, 3, 15, 9, 1.2, C.conc2));
    boxes.push(...mv(c, ax, az));
    props.push({ t: 'tank', x: ax + 17.5, z: az + 2, r: 1.6, h: 6, c: '#c9d0d6', band: C.red }); // caixa-d'água: marco visto do vulcão
    D(ax - 21.4, az - 13.4, ax + 21.4, az + 13.4, '#a9a294', 0.026, 1, 'dirt');
    arma('a-cad-1', ax - 5, az - 1.48, 1.4, 0); arma('a-cad-2', ax + 5, az - 1.48, 1.4, 0); arma('a-cad-3', ax - 3.5, az + 7.48, 4.9, PI); arma('a-cad-4', ax + 3.5, az + 7.48, 4.9, PI);
    arma('a-cad-5', ax - 6, az - 13.38, 1.4, 0); arma('a-cad-6', ax + 6, az - 13.38, 1.4, 0); arma('a-cad-7', ax - 21.38, az - 4, 1.4, HP); arma('a-cad-8', ax + 21.38, az - 4, 1.4, -HP);
    arma('a-cad-9', ax - 8, az + 13.38, 1.4, PI);
  }

  // =================================================================== 3) VILA RODÍZIO (sudeste): sobrados de 3 andares, passarelas nos telhados, torre do relógio
  {
    const [ax, az] = L.vila.at, v = [], H = 3.2, Y = 3 * H;
    // sobrado: frente pra praça; escadas encostadas na parede de trás (térreo→1º oeste, 1º→2º leste, 2º→telhado oeste)
    const sobrado = (x0, z0, x1, z1, front, wall, gaps = []) => {
      const back = front === 'n' ? 's' : 'n', bz0 = back === 's' ? z1 - 1.9 : z0 + 0.5, bz1 = bz0 + 1.4, fz0 = back === 's' ? bz0 - 1.5 : bz1 + 0.1, fz1 = fz0 + 1.4, cx = (x0 + x1) / 2;
      v.push(...building(x0, z0, x1, z1, { col: { wall, wall2: wall, floor: C.floor, roof: C.conc2, stair: C.stair, trim: C.white }, floors: 3, H, roof: true, parapet: 1.0, roofGaps: gaps,
        ops: [{ s: front, a: cx - 1.2, b: cx + 1.2 }, { s: 'e', a: (z0 + z1) / 2 - 1, b: (z0 + z1) / 2 + 1 },
          { s: front, a: x0 + 1.2, b: x0 + 3, k: 'win' }, { s: front, a: x1 - 3, b: x1 - 1.2, k: 'win' },
          { s: front, a: x0 + 1.5, b: x0 + 3.5, f: 1, k: 'win' }, { s: front, a: x1 - 3.5, b: x1 - 1.5, f: 1, k: 'win' }, { s: front, a: cx - 1, b: cx + 1, f: 1, k: 'win' },
          { s: front, a: x0 + 1.5, b: x0 + 3.5, f: 2, k: 'win' }, { s: front, a: x1 - 3.5, b: x1 - 1.5, f: 2, k: 'win' }, { s: front, a: cx - 1, b: cx + 1, f: 2, k: 'win' },
          { s: back, a: cx - 1, b: cx + 1, f: 1, k: 'win' }, { s: back, a: cx - 1, b: cx + 1, f: 2, k: 'win' }],
        stairs: [{ f: 0, r: [x0 + 1.5, bz0, x0 + 6.3, bz1], axis: 'x', dir: 1 }, { f: 1, r: [x1 - 6.3, fz0, x1 - 1.5, fz1], axis: 'x', dir: -1 }, { f: 2, r: [x0 + 1.5, bz0, x0 + 6.3, bz1], axis: 'x', dir: 1 }] }));
    };
    const N0 = 10, N1 = 18, S0 = -18, S1 = -10;
    sobrado(-18, N0, -8, N1, 'n', C.plaster, [{ s: 'e', a: az + 12.8, b: az + 15.2 }, { s: 'n', a: ax - 14.2, b: ax - 11.8 }].map((g) => g.s === 'e' ? { s: 'e', a: 12.8, b: 15.2 } : { s: 'n', a: -14.2, b: -11.8 }));
    sobrado(-4, N0, 6, N1, 'n', C.brick, [{ s: 'w', a: 12.8, b: 15.2 }, { s: 'e', a: 12.8, b: 15.2 }]);
    sobrado(10, N0, 20, N1, 'n', C.plaster2, [{ s: 'w', a: 12.8, b: 15.2 }]);
    sobrado(-18, S0, -8, S1, 's', C.brick, [{ s: 'e', a: -15.2, b: -12.8 }, { s: 's', a: -14.2, b: -11.8 }]);
    sobrado(-4, S0, 6, S1, 's', C.plaster2, [{ s: 'w', a: -15.2, b: -12.8 }, { s: 'e', a: -15.2, b: -12.8 }]);
    sobrado(10, S0, 20, S1, 's', C.plaster, [{ s: 'w', a: -15.2, b: -12.8 }]);
    // passarelas de telhado (9,6 m): entre vizinhos e uma longa atravessando a praça (oeste)
    const pb = (o) => v.push(...bridge({ width: 2.4, sag: 0, c: C.wood, cRail: C.wood2, posts: false, y: Y, ...o }));
    pb({ axis: 'x', a0: -8.2, a1: -3.8, at: 14 }); pb({ axis: 'x', a0: 5.8, a1: 10.2, at: 14 });
    pb({ axis: 'x', a0: -8.2, a1: -3.8, at: -14 }); pb({ axis: 'x', a0: 5.8, a1: 10.2, at: -14 });
    pb({ axis: 'z', a0: -10.2, a1: 10.2, at: -13, sag: 0.3 });
    // torre do relógio no meio da praça (mirante a 13 m)
    v.push(...stairTower(1, 0, 13, { wallC: C.brick, roofC: C.roof }));
    // mercadinho (1 andar, telhado pela escada) na rua leste
    v.push(...building(24, 4, 34, 14, { col: { wall: C.plaster2, wall2: C.plaster2, floor: C.floor, roof: C.conc2, stair: C.stair }, floors: 1, H: 3.4, roof: true,
      ops: [{ s: 'w', a: 7, b: 9 }, { s: 'n', a: 27, b: 31, k: 'win' }, { s: 's', a: 27, b: 31, k: 'win' }], stairs: [{ f: 0, r: [25.5, 12.1, 31.5, 13.5], axis: 'x', dir: 1 }] }));
    // bancos/canteiros baixos na praça (cobertura agachado)
    v.push(B(-10, -5, -7, -4.2, 0.9, C.conc2), B(9, 4.2, 12, 5, 0.9, C.conc2), B(-10, 4.2, -7, 5, 0.9, C.conc2), B(9, -5, 12, -4.2, 0.9, C.conc2));
    boxes.push(...mv(v, ax, az));
    for (const [x, z, r, n] of [[-15, 3, 0.2, 'sedan'], [16, -5, 1.7, 'suv'], [26, -6, 0, 'sedan'], [-22, -2, 1.5, 'suv'], [30, 18, 0.1, 'truck']]) M(models, n, ax + x, az + z, { s: 2.2, rot: r });
    for (const [x, z, r] of [[-6, 20, 0], [8, 20, 0], [-6, -20, PI], [22, 16, HP]]) M(models, 'detail-dumpster-closed', ax + x, az + z, { s: 3, rot: r });
    for (const [x, z, r] of [[-2, 7, 0], [4, -7, 0], [21, 0, HP], [-20, 7, 0.3]]) M(models, 'detail-barrier-strong-type-a', ax + x, az + z, { s: 3, rot: r });
    D(ax - 22, az - 22, ax + 36, az + 22, '#b9ad9c', 0.026, 1, 'cobble');
    arma('a-vila-1', ax - 17.48, az + 14, 1.4, HP); arma('a-vila-2', ax - 3.48, az + 14, 4.6, HP); arma('a-vila-3', ax + 10.52, az + 14, 7.8, HP);
    arma('a-vila-4', ax - 17.48, az - 14, 1.4, HP); arma('a-vila-5', ax - 3.48, az - 14, 4.6, HP); arma('a-vila-6', ax + 10.52, az - 14, 7.8, HP);
    arma('a-vila-teto-n', ax + 1, az + 10.32, Y + 0.7, 0); arma('a-vila-teto-s', ax + 1, az - 10.32, Y + 0.7, PI);
    arma('a-vila-relogio', ax + 2, az - 3.02, 1.4, PI); arma('a-vila-mercado', ax + 33.48, az + 9, 1.4, -HP);
  }

  // =================================================================== 4) FAZENDINHA (nordeste): celeiro com mezanino, silo gigante + torre de grãos, casa, milharal
  {
    const [ax, az] = L.fazenda.at, f = [];
    f.push(...building(-12, -6, 2, 6, { col: { wall: C.red, wall2: C.red, floor: C.wood, roof: C.roof, stair: C.wood }, floors: 2, H: 4, roof: true, parapet: 0.6,
      ops: [{ s: 'w', a: -2, b: 2, k: 'wide' }, { s: 'e', a: -2, b: 2, k: 'wide' }, { s: 'n', a: -8, b: -5, f: 1, k: 'win' }, { s: 'n', a: -2, b: 1, f: 1, k: 'win' }, { s: 's', a: -2, b: 1, f: 1, k: 'win' }],
      stairs: [{ f: 0, r: [-10.5, 4.1, -4.5, 5.5], axis: 'x', dir: 1 }], floorHoles: { 1: [[-9, -3.5, -1, 3.5]] } }));
    f.push(B(-11, -1.5, 1, 1.5, 1.4, C.roof, 8)); // cumeeira
    f.push(...stairTower(14, 0, 13, { wallC: '#b8c4c9', roofC: C.red })); // torre de grãos (escada caracol até 13 m) ao lado do silo
    f.push(...building(4, -20, 14, -12, { col: { wall: C.plaster, wall2: C.plaster, floor: C.floor, roof: C.roof, stair: C.stair, trim: C.white }, floors: 2, H: 3.2, roof: true,
      ops: [{ s: 'n', a: 7, b: 9 }, { s: 'w', a: -17, b: -15 }, { s: 'n', a: 10, b: 12, k: 'win' }, { s: 's', a: 10.5, b: 12.5, k: 'win' }, { s: 'n', a: 5, b: 7, f: 1, k: 'win' }, { s: 'n', a: 10, b: 12, f: 1, k: 'win' }, { s: 's', a: 5, b: 8, f: 1, k: 'win' }],
      stairs: [{ f: 0, r: [5.5, -13.9, 10.3, -12.5], axis: 'x', dir: 1 }, { f: 1, r: [12.1, -18.5, 13.5, -13.5], axis: 'z', dir: 1 }] }));
    for (const [x, z] of [[-4, 10], [-2, 10], [4, -8], [-16, 2], [-16, -1]]) props.push({ t: 'hay', x: ax + x, z: az + z });
    boxes.push(...mv(f, ax, az));
    props.push({ t: 'silo', x: ax + 14, z: az + 10, r: 3.6, h: 15, c: '#b8c4c9' });
    for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) M(models, 'crops_cornStageD', ax - 21 + i * 2, az + 11 + j * 2, { s: 1.8, collide: false, edges: false, shadow: false });
    for (const x of [-21, -18, -15]) M(models, 'fence_planks', ax + x + 0.5, az + 10.6, { s: 3 });
    M(models, 'tractor', ax + 6, az + 7, { s: 2.2, rot: 0.4 }); M(models, 'log_stackLarge', ax - 15, az - 9, { s: 3 });
    D(ax - 26, az - 26, ax + 26, az + 26, '#c89a5c', 0.026, 1, 'dirt');
    arma('a-faz-celeiro-o', ax - 11.48, az - 4, 1.4, HP); arma('a-faz-celeiro-l', ax + 1.48, az - 4, 1.4, -HP); arma('a-faz-mezanino', ax - 2, az + 5.48, 5.4, PI);
    arma('a-faz-casa-1', ax + 13.48, az - 16, 1.4, -HP); arma('a-faz-casa-2', ax + 4.52, az - 17, 4.6, HP); arma('a-faz-torre', ax + 17.02, az, 1.4, HP);
  }

  // =================================================================== 5) PRAIA DO LEITÃO + NAUFRÁGIO (sudoeste)
  {
    const [ax, az] = L.praia.at, p = [];
    p.push(...building(-4, 8, 4, 14, { col: { wall: C.orange, wall2: C.orange, floor: C.floor, roof: C.wood, stair: C.wood }, floors: 1, H: 3.2, roof: true, parapet: 0.8,
      ops: [{ s: 'n', a: -1, b: 1 }, { s: 'n', a: -3.5, b: -2, k: 'win' }, { s: 'n', a: 2, b: 3.5, k: 'win' }, { s: 'e', a: 10, b: 12 }], stairs: [{ f: 0, r: [-2.5, 12.1, 2.3, 13.5], axis: 'x', dir: 1 }] }));
    p.push(...stairTower(14, -18, 14, { wallC: C.white, roofC: C.red })); // farol (mirante a 14 m)
    boxes.push(...mv(p, ax, az));
    for (const [x, z] of [[-14, 4], [-20, -6], [-8, -10], [6, 0], [-26, 10], [10, 12], [-30, -18], [22, -6], [-2, -22], [20, 6]]) M(models, 'palm-straight', ax + x, az + z, { s: 1.4, rot: x, trunk: [0.6, 4] });
    for (const [x, z, r] of [[-26, -2, 0.5], [-16, -26, 2.1], [2, -14, 1.2]]) M(models, 'boat-row-large', ax + x, az + z, { s: 1.5, rot: r });
    for (const [x, z, s] of [[-6, -4, 2.2], [12, -6, 2.6], [-18, 2, 2], [24, -16, 2.4]]) M(models, 'rock_largeD', ax + x, az + z, { s, rot: z });
    // Naufrágio: casco de 20 m encalhado, porão (rombo no casco), convés a 3,6 m, cabine, mastro; píer pro mar
    const [nx, nz] = L.naufragio.at, n = [];
    const HW = 4.6, DK = 3.6;
    n.push(B(-10, -4, -2, -3.5, HW, C.wood2), B(1, -4, 10, -3.5, HW, C.wood2), B(-2, -4, 1, -3.5, HW - 2.8, C.wood2, 2.8)); // costado sul com rombo
    n.push(B(-10, 2.5, -1, 3, HW, C.wood2), B(1, 2.5, 10, 3, HW, C.wood2), B(-1, 2.5, 1, 3, DK, C.wood2)); // costado norte (vão da prancha)
    n.push(B(-10, -3.5, -9.5, 2.5, HW, C.wood2), B(9.5, -3.5, 10, 2.5, HW, C.wood2)); // proa e popa
    n.push(B(-9.5, -3.5, 9.5, -2.3, 0.3, C.wood, DK - 0.3), B(-9.5, -0.8, 9.5, 2.5, 0.3, C.wood, DK - 0.3), B(-9.5, -2.3, -6, -0.8, 0.3, C.wood, DK - 0.3), B(-1, -2.3, 9.5, -0.8, 0.3, C.wood, DK - 0.3)); // convés com escotilha
    n.push(...stairs({ x0: -6, z0: -2.3, x1: -1, z1: -0.8, y0: 0, y1: DK, axis: 'x', dir: 1, c: C.wood })); // porão → convés
    n.push(...stairs({ x0: -1, z0: 3, x1: 1, z1: 8.3, y0: 0, y1: DK, axis: 'z', dir: -1, c: C.wood })); // prancha da areia → convés
    n.push(...building(4, -2.5, 9, 2, { col: { wall: C.wood, wall2: C.wood, floor: C.wood, roof: C.wood2, stair: C.wood }, floors: 1, H: 3, y0: DK, roof: true, parapet: 0.8,
      ops: [{ s: 'w', a: -1, b: 0.5 }, { s: 'n', a: 5.5, b: 7.5, k: 'win' }, { s: 's', a: 5.5, b: 7.5, k: 'win' }] }));
    n.push(B(-4.3, 0.2, -3.7, 0.8, 10, C.wood2, DK), B(-4.2, -2.5, -3.8, 3.4, 0.3, C.wood2, DK + 8)); // mastro e verga
    n.push(B(12, -15.5, 15, -2, 0.4, C.wood), B(12.5, -15, 14, -13.5, 1.2, C.wood2, 0.4)); // píer + caixote na ponta
    n.push({ wp: [0, DK, 0] }, { wp: [-5, DK, 1.2] }, { wp: [6, DK, -1.5] }, { wp: [-3, 0, -3] });
    boxes.push(...mv(n, nx, nz));
    M(models, 'barrel', nx + 2, nz + 1.5, { s: 4, y: DK }); M(models, 'barrel', nx - 8, nz + 1.6, { s: 4, y: DK });
    D(-100, -76, -38, -22, '#ead9a6', 0.026, 1, 'dirt');
    D(-100, -76, -93, -8, '#3a8fd6', 0.044, 4); D(-93, -76, -40, -71, '#3a8fd6', 0.044, 4);
    arma('a-praia-quiosque', ax - 3.48, az + 11, 1.4, HP); arma('a-praia-farol', ax + 17.02, az - 18, 1.4, HP);
    arma('a-navio-porao', nx - 6, nz + 2.48, 1.4, PI); arma('a-navio-cabine', nx + 8.48, nz - 0.5, DK + 1.4, -HP); arma('a-navio-conves', nx + 2, nz - 3.48, DK + 0.7, 0);
  }

  // =================================================================== 6) ACAMPAMENTO MILITAR (oeste)
  {
    const [ax, az] = L.acampamento.at, a = [];
    a.push(...building(-7, -4.5, 7, 4.5, { col: { wall: C.olive, wall2: C.olive, floor: C.conc, roof: C.conc2, stair: C.stair }, floors: 1, H: 3.4, roof: true,
      ops: [{ s: 'n', a: -1, b: 1 }, { s: 'n', a: -5, b: -3, k: 'win' }, { s: 'n', a: 3, b: 5, k: 'win' }, { s: 'e', a: -1, b: 1 }, { s: 'w', a: -2, b: 0, k: 'win' }, { s: 's', a: 4, b: 6, k: 'win' }],
      stairs: [{ f: 0, r: [-5.5, 2.6, 0.5, 4], axis: 'x', dir: 1 }] }));
    a.push(container(8, -12, 14, -9.5, C.orange), container(8, -9.5, 14, -7, C.teal), container(8, -12, 14, -9.5, C.olive, 2.6));
    a.push(...stairs({ x0: 14, z0: -9.5, x1: 19, z1: -7, y0: 0, y1: 2.6, axis: 'x', dir: -1, c: C.iron }));
    a.push(...stairs({ x0: 9, z0: -9.5, x1: 13.5, z1: -7.2, y0: 2.6, y1: 5.2, axis: 'x', dir: -1, c: C.iron, base: 2.6 }));
    // torre de rádio (18 m, marco de longe; não sobe)
    for (const [x, z] of [[14.5, 10.5], [17.5, 10.5], [14.5, 13.5], [17.5, 13.5]]) a.push(B(x - 0.2, z - 0.2, x + 0.2, z + 0.2, 18, C.iron));
    for (const y of [6, 12]) a.push(B(14.7, 10.3, 17.3, 10.7, 0.3, C.iron, y), B(14.7, 13.3, 17.3, 13.7, 0.3, C.iron, y));
    a.push(B(14.3, 10.3, 17.7, 13.7, 0.3, C.iron, 18), B(15.8, 11.8, 16.2, 12.2, 5, C.red, 18.3));
    // sacos de areia
    a.push(B(-10, -8, -6, -7, 1.1, C.sand), B(9, -6, 10, -2, 1.1, C.sand), B(-12, 4, -11, 8, 1.1, C.sand), B(2, 8, 6, 9, 1.1, C.sand), B(-4, -14, 0, -13, 1.1, C.sand));
    boxes.push(...mv(a, ax, az));
    for (const [x, z, r] of [[-14, 10, 0], [-14, -2, 0], [2, 15, HP]]) M(models, 'tent_detailedOpen', ax + x, az + z, { s: 6, rot: r });
    M(models, 'truck', ax - 2, az - 11, { s: 2.2, rot: HP }); M(models, 'truck', ax + 22, az + 2, { s: 2.2, rot: 0.2 });
    for (const [x, z, r] of [[-8, -10, 0], [4, -10, 0.3], [10, 2, HP], [-10, 13, 0]]) M(models, 'detail-barrier-strong-type-a', ax + x, az + z, { s: 3, rot: r });
    D(ax - 20, az - 16, ax + 22, az + 18, '#9c8f6a', 0.026, 1, 'dirt');
    arma('a-acamp-quartel-o', ax - 6.48, az - 3, 1.4, HP); arma('a-acamp-quartel-s', ax + 2, az + 3.98, 1.4, PI);
    arma('a-acamp-container', ax + 11, az - 12.02, 1.4, PI); arma('a-acamp-teto', ax + 3, az - 4.18, 3.4 + 0.7, 0);
  }

  // =================================================================== 7) PICO GEADA (noroeste): 2 patamares de neve e a cabana no topo
  {
    const [ax, az] = L.pico.at, g = [];
    g.push(B(-16, -10, 12, 14, 4, C.snow), B(-12, -2, 2, 12, 4, C.snow, 4));
    g.push(R(12, -4, 19, -1, 0, 4, 'x', -1, C.stair), R(-2, -17, 1, -10, 0, 4, 'z', 1, C.stair), R(2, 2, 9, 5, 4, 8, 'x', -1, C.stair));
    g.push(...building(-10, 1, -1, 9, { col: { wall: C.wood, wall2: C.wood, floor: C.floor, roof: C.roof, stair: C.wood }, floors: 2, H: 3.2, y0: 8, roof: true,
      ops: [{ s: 'e', a: 3, b: 5 }, { s: 'n', a: -7, b: -5, k: 'win' }, { s: 's', a: -7, b: -4, k: 'win' }, { s: 'n', a: -8, b: -6, f: 1, k: 'win' }, { s: 's', a: -5, b: -3, f: 1, k: 'win' }, { s: 'w', a: 3, b: 5, f: 1, k: 'win' }],
      stairs: [{ f: 0, r: [-8.5, 7.1, -3.3, 8.5], axis: 'x', dir: 1 }, { f: 1, r: [-7.2, 1.5, -2.5, 2.9], axis: 'x', dir: -1 }] }));
    boxes.push(...mv(g, ax, az));
    for (const [x, z, y] of [[-14, 12, 4], [8, 12, 4], [-14, -8, 4], [8, -8, 4], [-20, 16, 0], [16, 16, 0], [-20, -14, 0], [20, 6, 0], [6, -16, 0], [-8, -16, 0], [18, -10, 0], [-21, 2, 0]])
      M(models, 'tree_pineDefaultB', ax + x, az + z, { s: 4, y, rot: x, trunk: [0.6, 3] });
    for (const [x, z, y] of [[-4, -6, 4], [10, -6, 4]]) M(models, 'rock_tallB', ax + x, az + z, { s: 2.4, y });
    D(-100, 34, -56, 76, '#eef3f6', 0.026, 1, 'snow');
    arma('a-pico-cabana-1', ax - 9.48, az + 4, 9.4, HP); arma('a-pico-cabana-2', ax - 1.48, az + 6, 12.6, -HP); arma('a-pico-patamar', ax + 2.02, az + 9, 5.4, HP);
  }

  // =================================================================== 8) PINHAL (entre o Pico e a Cadeia): cobertura natural
  {
    const [ax, az] = L.pinhal.at;
    for (const [x, z, k] of [[-9, -7, 0], [-4, -10, 1], [3, -8, 0], [8, -4, 1], [10, 3, 0], [5, 8, 1], [-2, 10, 0], [-8, 7, 1], [-11, 1, 0], [-5, 3, 1], [4, 1, 0], [0, -4, 1], [12, -9, 0], [-12, -12, 1], [9, 11, 0], [-13, 11, 1]])
      M(models, k ? 'tree_pineTallA' : 'tree_pineDefaultB', ax + x, az + z, { s: k ? 5 : 4, rot: x + z, trunk: [0.6, 3] });
    M(models, 'rock_largeD', ax + 1, az + 5, { s: 2.6 }); M(models, 'log_stackLarge', ax - 6, az - 2, { s: 3, rot: 0.7 }); M(models, 'rock_tallB', ax + 7, az - 1, { s: 2.2 });
  }

  // =================================================================== 9) USINA (oeste do vulcão): galpão com mezanino, tanques, chaminé
  {
    const [ax, az] = L.usina.at, u = [];
    u.push(...building(-8, -6, 6, 4, { col: { wall: C.conc2, wall2: C.conc2, floor: C.iron, roof: C.conc, stair: C.iron }, floors: 2, H: 3.6, roof: true,
      ops: [{ s: 'n', a: -2, b: 2, k: 'wide' }, { s: 'w', a: -3, b: -1 }, { s: 'e', a: -3, b: -1 }, { s: 'n', a: 2, b: 5, f: 1, k: 'win' }, { s: 's', a: -4, b: -1, f: 1, k: 'win' }, { s: 'w', a: 0, b: 2, f: 1, k: 'win' }],
      stairs: [{ f: 0, r: [-6.5, 2.1, -1, 3.5], axis: 'x', dir: 1 }, { f: 1, r: [0, 2.1, 5.5, 3.5], axis: 'x', dir: 1 }], floorHoles: { 1: [[-5, -3, 3, 1]] } }));
    u.push(B(4, -14, 8, -10, 2.5, C.conc2), B(4.8, -13.2, 7.2, -10.8, 17.5, C.brick, 2.5)); // chaminé (20 m)
    u.push(B(-11, -1, -10.6, -0.6, 4, C.iron), B(-11, -5, -10.6, -4.6, 4, C.iron), B(-12, -5, -8, -0.6, 0.5, C.iron, 4)); // pipe rack
    u.push(container(8, 4, 14, 6.5, C.teal), container(8, 6.5, 14, 9, C.orange));
    u.push({ wp: [-0.3, 3.6, 1.55] }, { wp: [2, 3.6, 1.55] }, { wp: [4.3, 3.6, 1.55] }, { wp: [4.3, 3.6, -1] }, { wp: [4.3, 3.6, -4] }, { wp: [-6, 3.6, -4.2] }, { wp: [-6.3, 3.6, 0] }); // nós do mezanino (faixas de 1–2 m em volta do vão)
    boxes.push(...mv(u, ax, az));
    for (const z of [4, -2, -8]) props.push({ t: 'tank', x: ax - 14, z: az + z, r: 2, h: 6, c: '#c9d0d6', band: C.orange });
    for (const [x, z, r] of [[-3, -9, 0.4], [10, -4, 1.2]]) M(models, 'barrel', ax + x, az + z, { s: 4, rot: r });
    D(ax - 18, az - 18, ax + 16, az + 12, '#9a958c', 0.026, 1, 'dirt');
    arma('a-usina-o', ax - 7.48, az - 5, 1.4, HP); arma('a-usina-l', ax + 5.48, az, 1.4, -HP); arma('a-usina-mezanino', ax - 6, az - 5.48, 5.0, 0); arma('a-usina-teto', ax - 6, az + 3.68, 7.2 + 0.7, PI);
  }

  // =================================================================== 10) POSTO BACON (leste do vulcão): cobertura das bombas + loja
  {
    const [ax, az] = L.posto.at, o = [];
    for (const [x, z] of [[-6, -4], [6, -4], [-6, 4], [6, 4]]) o.push(B(x - 0.25, z - 0.25, x + 0.25, z + 0.25, 4.5, C.white));
    o.push(B(-7, -5, 7, 5, 0.4, C.red, 4.5), B(-3.3, -0.4, -2.7, 0.4, 1.4, C.white), B(2.7, -0.4, 3.3, 0.4, 1.4, C.white));
    o.push(...building(-5, 8, 5, 15, { col: { wall: C.white, wall2: C.white, floor: C.conc, roof: C.red, stair: C.stair }, floors: 1, H: 3.4, roof: true,
      ops: [{ s: 'n', a: -1, b: 1 }, { s: 'n', a: -4, b: -2, k: 'win' }, { s: 'n', a: 2, b: 4, k: 'win' }, { s: 'e', a: 10, b: 12 }], stairs: [{ f: 0, r: [-3.5, 13.1, 2.5, 14.5], axis: 'x', dir: 1 }] }));
    boxes.push(...mv(o, ax, az));
    M(models, 'sedan', ax, az - 2, { s: 2.2, rot: HP }); M(models, 'suv', ax + 10, az + 6, { s: 2.2, rot: 0.3 });
    D(ax - 10, az - 8, ax + 10, az + 18, '#7d7a76', 0.026, 1, 'asphalt');
    arma('a-posto-1', ax - 4.48, az + 11, 1.4, HP); arma('a-posto-2', ax + 4.48, az + 9, 1.4, -HP);
  }

  // =================================================================== 11) TORRE VIGIA (leste): torre de 16 m + guarita
  {
    const [ax, az] = L.torre.at, t = [];
    t.push(...stairTower(0, 0, 16, { wallC: C.conc2, roofC: C.roof }));
    t.push(...building(6, -8, 12, -3, { col: { wall: C.olive, wall2: C.olive, floor: C.conc, roof: C.conc2, stair: C.stair }, floors: 1, H: 3, roof: true, parapet: 0.8,
      ops: [{ s: 'w', a: -6.5, b: -4.5 }, { s: 'n', a: 8, b: 10, k: 'win' }] }));
    t.push(B(-6, -6, -2, -5, 1.1, C.sand), B(5, 3, 6, 7, 1.1, C.sand));
    boxes.push(...mv(t, ax, az));
    arma('a-torre-vigia', ax, az + 3.02, 1.4, 0); arma('a-torre-guarita', ax + 11.48, az - 5.5, 1.4, -HP);
  }

  // =================================================================== 12) CÂNION FAROFA (sul): mesas de 7 m, rio de lava no fundo, ponte e garganta
  {
    const [ax, az] = L.canion.at, k = [];
    k.push(...terrain({ x0: -24, z0: -20, x1: 24, z1: 18, cell: 2, height: canionHeight, color: () => C.rock }));
    k.push(...bridge({ axis: 'x', a0: -8, a1: 8, at: 8, y: 7, width: 2.4, sag: 0.2, c: C.wood, cRail: C.wood2, posts: false }));
    k.push(...building(9, 0, 13, 4, { col: { wall: C.wood, wall2: C.wood, floor: C.wood, roof: C.wood2, stair: C.wood }, floors: 1, H: 3, y0: 7, roof: true, parapet: 0.8,
      ops: [{ s: 'w', a: 1, b: 3 }, { s: 'n', a: 10, b: 12, k: 'win' }] })); // mirante do cânion (mesa leste)
    boxes.push(...mv(k, ax, az));
    for (const [x, z] of [[-14, 4], [16, -12], [-12, -14], [12, 12]]) M(models, 'rock_tallB', ax + x, az + z, { s: 2.2, y: r3(canionHeight(x, z)) });
    D(ax - 1.5, -76, ax + 1.5, L.vulcao.at[1] - 30, '#ff5a1f', 0.05, 5); // rio de lava (só visual)
    D(-40, -76, 40, -30, '#c98f5a', 0.026, 1, 'dirt');
    arma('a-canion-mirante', ax + 12.48, az + 2, 8.4, -HP);
  }

  // =================================================================== 13) FERRO-VELHO (sudeste do cânion)
  {
    const [ax, az] = L.ferro.at, o = [];
    o.push(...building(-8, 2, -1, 8, { col: { wall: C.conc2, wall2: C.conc2, floor: C.conc, roof: C.iron, stair: C.stair }, floors: 1, H: 3.2, roof: true, parapet: 0.6,
      ops: [{ s: 'e', a: 4, b: 6 }, { s: 'n', a: -6, b: -3, k: 'win' }] }));
    o.push(container(-8, -10, -2, -7.5, C.orange), container(-8, -7.5, -2, -5, C.teal), container(-8, -10, -2, -7.5, C.olive, 2.6));
    o.push(B(4, -10, 5, -9, 11.4, C.orange), B(-2, -10, 8, -9, 0.6, C.orange, 11.4)); // guindaste
    boxes.push(...mv(o, ax, az));
    for (const [x, z, r, n] of [[2, -4, 0.6, 'sedan'], [5, 1.5, 2.0, 'sedan'], [4, 8, 1.4, 'suv'], [-4, -1, 1.2, 'sedan']]) M(models, n, ax + x, az + z, { s: 2.2, rot: r });
    for (const [x, z] of [[0, 0], [6, -6], [-1, 10.5], [8, -2]]) M(models, 'debris-tire', ax + x, az + z, { s: 2, y: 0.6, rot: x });
    D(ax - 10, az - 12, ax + 9, az + 12, '#8a7a66', 0.03, 2, 'dirt');
    arma('a-ferro-galpao', ax - 7.48, az + 5, 1.4, HP); arma('a-ferro-container', ax - 5, az - 10.02, 1.4, PI);
  }

  // =================================================================== cobertura natural entre os POIs (pedras, árvores, cactos, carros largados)
  const spawns = [[-88, 30], [-56, 30], [-30, 62], [30, 62], [36, 36], [90, 16], [70, 4], [60, -4], [30, -30], [50, -66], [80, -68], [-30, -40],
    [-36, -66], [-80, -36], [-90, -14], [-46, 8], [-24, 38], [24, 38], [34, -16], [-14, -34], [14, -34], [-48, -2], [-6, 42], [66, 14]];
  {
    const [vx, vz] = L.vulcao.at, [hx, hz] = SIZE;
    const busy = [ // retângulos ocupados (POIs + folga): nada de cobertura solta aqui
      [-24, 44, 24, 76], [40, -58, 100, -10], [42, 20, 98, 76], [-70, -70, -40, -28], [-100, -76, -66, -48], [-96, -10, -52, 26], [-100, 36, -58, 76],
      [78, -10, 100, 12], [-26, -76, 26, -36], [24, -76, 46, -46], [-62, -34, -34, -4], [38, 4, 58, 30], [-52, 26, -24, 54]];
    let seed = 1337; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    let carros = 0;
    for (let gx = -hx + 6; gx <= hx - 6; gx += 9) for (let gz = -hz + 6; gz <= hz - 6; gz += 9) {
      const x = r3(gx + (rnd() - 0.5) * 6), z = r3(gz + (rnd() - 0.5) * 6), k = rnd(), roll = rnd();
      if (k < 0.3) continue; // nem todo lugar tem cobertura: sobra campo aberto
      if (x < -91 || Math.abs(x) > hx - 4 || Math.abs(z) > hz - 4) continue;
      if (rsq(x - vx, z - vz) < 37) continue;
      if (busy.some(([a, b, c, d]) => x > a - 3 && x < c + 3 && z > b - 3 && z < d + 3)) continue;
      if (spawns.some(([sx, sz]) => Math.hypot(sx - x, sz - z) < 5)) continue;
      if (models.some((o) => Math.hypot(o.x - x, o.z - z) < 5)) continue; // longe de outro modelo (não encavala)
      const north = z > 24, sand = x < -30 && z < -16, desert = z < -28 && !sand;
      if (roll < 0.08 && carros < 8) { carros++; M(models, rnd() < 0.5 ? 'sedan' : 'suv', x, z, { s: 2.2, rot: rnd() * PI }); continue; }
      if (roll < 0.14) { const ax = rnd() < 0.5; boxes.push(ax ? container(x - 3, z - 1.25, x + 3, z + 1.25, rnd() < 0.5 ? C.teal : C.orange) : container(x - 1.25, z - 3, x + 1.25, z + 3, rnd() < 0.5 ? C.teal : C.orange)); continue; }
      if (north) { if (roll < 0.6) M(models, 'tree_pineDefaultB', x, z, { s: 3.6 + rnd(), rot: rnd() * 6, trunk: [0.6, 3] }); else M(models, roll < 0.85 ? 'rock_largeD' : 'stone_tallA', x, z, { s: 2 + rnd() * 0.8, rot: rnd() * 6 }); }
      else if (sand) { if (roll < 0.55) M(models, 'palm-straight', x, z, { s: 1.3 + rnd() * 0.3, rot: rnd() * 6, trunk: [0.6, 4] }); else M(models, 'rock_largeD', x, z, { s: 2 + rnd() * 0.6, rot: rnd() * 6 }); }
      else if (desert) { if (roll < 0.5) M(models, 'cactus_tall', x, z, { s: 3.5 + rnd(), rot: rnd() * 6, trunk: [0.7, 2.4] }); else M(models, roll < 0.8 ? 'rock_largeD' : 'rock_tallB', x, z, { s: 2 + rnd() * 0.8, rot: rnd() * 6 }); }
      else { if (roll < 0.4) M(models, 'tree_pineTallA', x, z, { s: 4.5, rot: rnd() * 6, trunk: [0.6, 3] }); else if (roll < 0.6) M(models, 'plant_bushLarge', x, z, { s: 6, rot: rnd() * 6, collide: false, edges: false }); else M(models, roll < 0.85 ? 'rock_largeD' : 'rock_tallB', x, z, { s: 2 + rnd() * 0.8, rot: rnd() * 6 }); }
    }
    // estradas de terra (só visual): ligam os POIs ao pé do vulcão
    D(-2, 39, 2, 46, '#8a7a66', 0.038, 3, 'dirt'); D(34, 2, 100, 6, '#8a7a66', 0.038, 3, 'dirt'); D(-96, 0, -34, 4, '#8a7a66', 0.038, 3, 'dirt');
    D(54, -10, 58, 20, '#8a7a66', 0.038, 3, 'dirt'); D(-54, -44, -50, -4, '#8a7a66', 0.038, 3, 'dirt'); D(26, 22, 30, 74, '#8a7a66', 0.038, 3, 'dirt');
  }

  const [vx, vz] = L.vulcao.at, [cx, cz] = L.cadeia.at, [fx, fz] = L.fazenda.at, [wx, wz] = L.vila.at;
  const finalSpots = [[vx, vz + 3, 6], [wx + 1, wz - 6, 0], [cx, cz - 7, 0], [L.naufragio.at[0] + 6, L.naufragio.at[1] + 10, 0], [fx - 5, fz - 10, 0], [L.acampamento.at[0], L.acampamento.at[1] - 8, 0]];
  const allBoxes = [...(rampas ? boxes : rampsToStairs(boxes)), ...modelBoxes(models)];
  MAPS.push({
    id: ILHA_ID, name: 'Ilha Pururuca',
    desc: 'Mapa do battle royale (200 × 152 m): Monte Torresmo com túnel de lava e Estação Bacon, Cadeia Velha, Vila Rodízio, Fazendinha, Praia e Naufrágio, Acampamento, Pico Geada, Usina, Posto, Torre Vigia, Cânion e Ferro-Velho. Lava só visual.',
    heavy: true, // fora do sorteio e do rodízio: só abre quando alguém escolhe
    size: SIZE.slice(), wallH: 4, wallColor: ['#7d7368', '#6e655b'],
    palette: DAY({ ground: '#8fb86a', tiles: ['#93bd6e', '#8ab364', 64, 10], fog: ['#8fd3ff', 90, 230] }),
    // desempenho (só visual): sombra das caixas de 1 malha reta (shadowProxy), props parados mesclados (mergeProps),
    // peça com ≤ 25 cm sem chanfro (flatThin), chanfro de 44 triângulos em vez de 108 (cheapBevel),
    // partes de cada GLB numa malha com cor por vértice (mergeModelParts) e degraus retos (flatSteps)
    shadowProxy: true, mergeProps: true, flatThin: 0.25, cheapBevel: true, mergeModelParts: true,
    flatSteps: true, // ~770 degraus: caixa reta em vez de chanfrada (corta ~75 mil triângulos por passada)
    style: { ground: 'grass', outside: '#4a90c8', wall: 'stone', gray: 'stone', boxes: {
      [C.rock.slice(1)]: 'stone', [C.rock2.slice(1)]: 'stone', [C.stair.slice(1)]: 'cobble', [C.wood.slice(1)]: 'plank', [C.wood2.slice(1)]: 'wood', [C.iron.slice(1)]: 'metal', [C.rail.slice(1)]: 'metal',
      [C.conc.slice(1)]: 'concrete', [C.conc2.slice(1)]: 'concrete', [C.plaster.slice(1)]: 'plaster', [C.plaster2.slice(1)]: 'plaster', [C.brick.slice(1)]: 'brick', [C.red.slice(1)]: 'plank',
      [C.roof.slice(1)]: 'wood', [C.snow.slice(1)]: 'snow', [C.olive.slice(1)]: 'metal', [C.orange.slice(1)]: 'metal', [C.teal.slice(1)]: 'metal', [C.white.slice(1)]: 'plaster',
      [C.hay.slice(1)]: 'hay', [C.sand.slice(1)]: 'plank', [C.floor.slice(1)]: 'woodfloor', b8c4c9: 'metal',
    } },
    // relevo (vulcão e mesas do cânion): degradê por altura, encosta íngreme puxa pra rocha escura
    terrainColors: { look: 'dirt', stops: [[0.2, '#8fa45a'], [2.2, '#a4865c'], [5.2, '#7a5a48'], [11.5, '#5b4740'], [12.05, '#4a3934']], steep: '#3d2f2b' },
    navSpacing: 2, openMax: 25,
    ...fin(allBoxes), models, props,
    wallGuns: guns, finalSpots, layout: Object.fromEntries(Object.entries(L).map(([k, o]) => [k, { nome: o.nome, at: o.at.slice() }])),
    spawns,
    pickups: [['health', vx - 5, vz - 2, 6], ['grenade', vx, vz + 13.5, 12], ['ammo', cx, cz - 6], ['health', cx, cz + 5.5, 3.5], ['ammo', wx - 9, wz], ['health', wx + 1, wz - 6], ['grenade', wx - 13, wz + 14, 9.6],
      ['health', fx - 5, fz], ['ammo', fx + 9, fz - 16], ['ammo', L.praia.at[0], L.praia.at[1] + 11], ['health', L.naufragio.at[0], L.naufragio.at[1], 3.6], ['grenade', L.acampamento.at[0], L.acampamento.at[1]],
      ['health', L.pico.at[0] - 6, L.pico.at[1] + 5, 8], ['ammo', L.usina.at[0], L.usina.at[1] - 4], ['health', L.posto.at[0], L.posto.at[1] + 11], ['grenade', L.torre.at[0], L.torre.at[1] - 3.75, 16],
      ['health', L.canion.at[0] + 3, L.canion.at[1] - 6], ['ammo', L.ferro.at[0] - 4.5, L.ferro.at[1] + 5]],
    showcase: [vx, 12, vz], view: [vx - 34, 30, vz - 46, Math.PI * 0.82, -0.32],
    // test-maps.mjs: escada reta sul do vulcão (5 → 12 m), escada da torre NO da Cadeia (0 → 6 m) e debaixo do mezanino do celeiro
    test: {
      stairs: { from: [vx + 1, 5, vz - 23], to: [vx + 1, 12, vz - 12], level: 12 },
      roof: { from: [cx - 20.5, 0, cz - 1], to: [cx - 20.5, 6, cz + 11], level: 6 },
      under: { from: [fx - 4.5, 0, fz + 4.5], to: [fx + 1, 0, fz + 4.5], ceil: 4 },
    },
  });
}
