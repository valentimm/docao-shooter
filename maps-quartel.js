// ============================================================
//  Quartel do Docão (QG): hub social da vila, 96 × 80 m (size [48, 40]), pra 3 jogadores por instância.
//  Fonte de verdade: docs/quartel/planta.json (+ planta.png e pranchas de seção). Coordenadas do código = da planta
//  (1 un. = 1 m, origem no centro, +X leste, +Z norte). Doc da interface: docs/QUARTEL-MAPA.md.
//
//  MAPA SEM COMBATE: flags no objeto do mapa
//   - social: true    → hub social; fica fora de PLAY_MAPS/BOMB_MAPS (maps.js) e de qualquer sorteio.
//   - noWeapons: true → quem carrega o mapa não deve dar armas nem dano (quem aplica é o sistema do Quartel).
//   - heavy: true     → fora do rodízio/sorteio offline (mesmo uso da Ilha Pururuca).
//   - hub: 'quartel'  → identificador do modo que abre este mapa.
//  O que cada zona FAZ (loja, mesas, fila do embarque, ranking) é do sistema do Quartel; aqui é só o lugar.
//
//  Interface (não mudar sem avisar o agente de sistemas):
//   - QUARTEL_ZONES  [{ id, label, kind, pos:[x,y,z], radius, facing, look:[dx,dz] }]: pos = onde o jogador fica pra
//     interagir; facing = yaw pra olhar o balcão/quadro na convenção do player.yaw (olha pra (dx,dz) ⇔ yaw = atan2(-dx,-dz),
//     main.js:6276); look = o mesmo em vetor unitário.
//   - QUARTEL_SPAWNS [{ pos:[x,y,z], yaw }]: 8 em volta do coreto, olhando o coreto.
//   - QUARTEL_BOUNDS { minX, maxX, minZ, maxZ }.
//   - Malhas com nome (props 'screen', world.js): 'quartel-telao-screen' (telão do ranking, 10 × 5,6 m),
//     'quartel-mural-board' (mural passe/desafios, 5,2 × 3 m) e 'quartel-embarque-board' (quadro de partidas, 4,4 × 2,2 m).
//     Pegue com scene.getObjectByName(nome) e troque material.map (é um MeshBasicMaterial com CanvasTexture).
//   - QUARTEL_MESAS (cantina) e QUARTEL_ALVOS (estande): posições extras pros sistemas.
//
//  Performance (Safari): caixas viram 1 malha por cor (paleta curta), modelos GLB instanciados, quase nenhum prop
//  em código (só placas e telas), mesmas flags de otimização da Ilha Pururuca.
//  O Docão é um porco (nunca javali); os bots são as Barriguinhas.
// ============================================================
import { modelBoxes } from './shared/block-models.js';

export const QUARTEL_ID = 'quartel';
export const QUARTEL_SIZE = [116, 136];
// Corte do espaço vazio aprovado em 23/12/2026: tira 60 m do leste e 44 m do norte (oeste e sul ficam). 172 × 228 m.
// map.bounds abaixo também põe a cerca/colisão da borda leste e norte nesses limites (size continua [116, 136] = metade centrada).
export const QUARTEL_BOUNDS = { minX: -116, maxX: 56, minZ: -136, maxZ: 92 };
// Novo corte do espaço vazio, correção aprovada por João em 24/12/2026 ("Constrói a correção, mantendo a Cantina, o Embarque e a lagoa").
// Contorno em degraus (metros, +X leste, +Z norte), anti-horário. minX/maxX/minZ/maxZ acima seguem o retângulo que envolve o contorno.
//   oeste da Vila: x -56 entre z -40,5 e 15 (fora da cerca oeste da Vila, x -48,5) · oeste do Pistoleiro: x -27 entre z -136 e -40,5
//   leste do Pistoleiro: x 36 entre z -136 e -40,5 · norte: z 48 a leste de x -29,5 (a oeste, Treino, segue z 92) · sul: z -136
export const VILA_OUTLINE = [[-116, 15], [-56, 15], [-56, -40.5], [-27, -40.5], [-27, -136], [36, -136], [36, -40.5], [56, -40.5], [56, 48], [-29.5, 48], [-29.5, 92], [-116, 92]];
export const VILA_TREINO_BOUNDS = { minX: -110.5, maxX: -29.5, minZ: 15.5, maxZ: 84.0 };
export const VILA_PISTOLEIRO_BOUNDS = { minX: -16.85, maxX: 25.4, minZ: -128.7, maxZ: -44.0 };
export const VILA_PISTOLEIRO_ORIGIN = { x: 18.85, y: -3.5, z: -73.2, rotY: Math.PI };

// yaw de quem olha pra (dx, dz) (mesma conta do player.yaw no main.js)
const yawTo = (dx, dz) => Math.round(Math.atan2(-dx, -dz) * 1e4) / 1e4;
const r3 = (v) => Math.round(v * 1000) / 1000;
const N = [0, 1], S = [0, -1], E = [1, 0], O = [-1, 0];
const Z = (id, label, kind, x, z, radius, look) => ({ id, label, kind, pos: [x, 0, z], radius, facing: yawTo(look[0], look[1]), look: look.slice() });

// pos = onde o jogador fica pra interagir (de frente pro balcão/quadro)
export const QUARTEL_ZONES = [
  Z('coreto', 'Coreto', 'praca', 0, -6.5, 5, N),
  { ...Z('estande', 'Treino', 'treino', -65, 68, 5, N), passive: true },
  { ...Z('pistoleiro', 'Pistoleiro', 'pistoleiro', 7.95, -52, 5, S), pos: [7.95, -3.5, -52], passive: true },
  Z('x1', 'Arena X1', 'arena', 0, 15.5, 3.5, N),
  Z('brecho', 'Brechó', 'loja', 31, 24.5, 4, N),
  Z('arsenal', 'Arsenal', 'arsenal', 31.5, 0, 3.5, E),
  Z('mural', 'Mural', 'mural', 24, -16.5, 3.5, S),
  Z('cantina', 'Cantina', 'mesas', -27.5, -1, 4, O),
  Z('telao', 'Telão', 'ranking', 0, -18, 6, S),
  Z('embarque', 'Embarque', 'embarque', -30, -19.5, 4, S),
  Z('bingo', 'Banco da cartela', 'bingo', 22.3, -31.8, 2.5, O), // palco de bingo v1: ponto do E do banco da cartela (planta-palco-bingo.json)
];

// 8 spawns num anel de 8 m em volta do coreto, cada um olhando o coreto
export const QUARTEL_SPAWNS = Array.from({ length: 8 }, (_, i) => {
  const a = i * Math.PI / 4 + Math.PI / 8, x = Math.round(Math.sin(a) * 80) / 10, z = Math.round(Math.cos(a) * 80) / 10;
  return { pos: [x, 0, z], yaw: yawTo(-x, -z) };
});

// mesas da cantina (centro + lugares em volta) e alvos do estande (placeholder; o sistema decide o que acontece)
const seats4 = (x, z, d) => [[x - d, z], [x + d, z], [x, z - d], [x, z + d]];
export const QUARTEL_MESAS = [
  { id: 'truco', label: 'Truco', pos: [-40.5, 0.8, -4], seats: seats4(-40.5, -4, 1.4) },
  { id: 'uno', label: 'Uno', pos: [-40.5, 0.8, 2.5], seats: seats4(-40.5, 2.5, 1.4) },
  { id: 'xadrez', label: 'Xadrez', pos: [-34.5, 0.8, -4.5], seats: [[-36, -4.5], [-33, -4.5]] },
  { id: 'snooker', label: 'Sinuca', pos: [-34, 0.85, 2.5], seats: [[-34, 0.6], [-34, 4.4]] },
];
export const QUARTEL_ALVOS = [
  { id: 'treino-alvo-0', pos: [-106, 0, 61.5] },
  { id: 'treino-alvo-1', pos: [-101, 0, 51.5] },
  { id: 'treino-alvo-2', pos: [-96, 0, 41.5] },
  { id: 'treino-alvo-3', pos: [-92, 0, 21.5] },
  { id: 'treino-alvo-4', pos: [-78.5, 0, 59.5] },
  { id: 'treino-alvo-5', pos: [-78.5, 0, 47.5] },
  { id: 'treino-alvo-6', pos: [-78.5, 0, 33.5] },
  { id: 'treino-alvo-7', pos: [-61.5, 0, 53] },
  { id: 'treino-alvo-8', pos: [-54.5, 0, 53] },
  { id: 'treino-alvo-9', pos: [-60, 0, 43.5] },
  { id: 'treino-alvo-10', pos: [-58, 0, 42.3] },
  { id: 'treino-alvo-11', pos: [-56, 0, 43.5] },
  { id: 'treino-alvo-12', pos: [-53, 4.3, 31.5] },
  { id: 'treino-alvo-13', pos: [-64, 0, 22.8] },
  { id: 'treino-alvo-14', pos: [-43, 0, 61.5] },
  { id: 'treino-alvo-15', pos: [-35, 0, 61.5] },
  { id: 'treino-alvo-16', pos: [-39, 0, 58] },
  { id: 'treino-alvo-17', pos: [-39, 0, 54.3] },
];

// ---- modelos GLB (Kenney, CC0): caixa local medida dos arquivos (mesma tabela da Ilha Pururuca) ----
const GLB = {
  tree_pineDefaultB: ['kenney-nature', -0.266, -0.05, -0.266, 0.266, 1.496, 0.266],
  tree_pineTallA: ['kenney-nature', -0.179, -0.05, -0.194, 0.207, 1.48, 0.198],
  plant_bushLarge: ['kenney-nature', -0.187, -0.05, -0.168, 0.187, 0.193, 0.168],
  rock_largeD: ['kenney-nature', -0.534, -0.05, -0.515, 0.534, 0.518, 0.515],
  log_stackLarge: ['kenney-nature', -0.325, -0.05, -0.355, 0.309, 0.296, 0.355],
  barrel: ['kenney-survival', -0.118, 0, -0.118, 0.118, 0.344, 0.118],
  'boat-row-large': ['kenney-pirate', -1.374, 0, -1.426, 1.374, 0.848, 1.426],
};
function M(models, name, x, z, { s = 1, rot = 0, y = 0, trunk, collide = true, shadow } = {}) {
  const g = GLB[name], m = { src: './assets/models/' + g[0] + '/' + name + '.glb', x: r3(x), y: r3(y), z: r3(z), rot: r3(rot), scale: s };
  if (shadow === false) m.shadow = false;
  if (trunk) { const [w, h] = trunk; m.collide = [[r3(x - w / 2), r3(y), r3(z - w / 2), r3(x + w / 2), r3(y + h), r3(z + w / 2)]]; }
  else if (collide) {
    const c = Math.cos(rot), sn = Math.sin(rot); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (const lx of [g[1], g[4]]) for (const lz of [g[3], g[6]]) { const wx = (lx * c + lz * sn) * s, wz = (-lx * sn + lz * c) * s; x0 = Math.min(x0, wx); x1 = Math.max(x1, wx); z0 = Math.min(z0, wz); z1 = Math.max(z1, wz); }
    m.collide = [[r3(x + x0), r3(y), r3(z + z0), r3(x + x1), r3(y + g[5] * s), r3(z + z1)]];
  }
  models.push(m); return m;
}

export function addQuartel(MAPS, kit) {
  const { B, R, building, fin, DAY } = kit;
  // paleta curta (1 malha por cor)
  const C = {
    wood: '#8b5a2b', wood2: '#6b4423', plank: '#a0703c', roof: '#7a3b2e', stone: '#a39a8e', dark: '#2e2a28',
    red: '#b03a2e', cream: '#efe4cc', orange: '#c98a4b', purple: '#6b3fa0', target: '#e63946', felt: '#2f7d4a', lamp: '#ffd36b', dirt: '#7a5a3a',
  };
  const boxes = [], models = [];
  const post = (x, z, h, c = C.wood2, w = 0.3, y0 = 0) => B(x - w / 2, z - w / 2, x + w / 2, z + w / 2, h, c, y0);

  // ---------- 1) coreto (praça central) ----------
  boxes.push(B(-4.5, -4.5, 4.5, 4.5, 0.4, C.stone));                                   // base (sobe sem pular: 0,4 m)
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) boxes.push(post(sx * 4.1, sz * 4.1, 3.2, C.wood2, 0.35, 0.4));
  for (const s of [-1, 1]) {                                                            // guarda-corpo com entrada de 2,8 m em cada lado
    boxes.push(B(-3.9, s * 4.1 - 0.08, -1.4, s * 4.1 + 0.08, 0.9, C.cream, 0.4), B(1.4, s * 4.1 - 0.08, 3.9, s * 4.1 + 0.08, 0.9, C.cream, 0.4));
    boxes.push(B(s * 4.1 - 0.08, -3.9, s * 4.1 + 0.08, -1.4, 0.9, C.cream, 0.4), B(s * 4.1 - 0.08, 1.4, s * 4.1 + 0.08, 3.9, 0.9, C.cream, 0.4));
  }
  boxes.push(B(-5, -5, 5, 5, 0.3, C.roof, 3.6), B(-3.8, -3.8, 3.8, 3.8, 0.35, C.roof, 3.9), B(-2.5, -2.5, 2.5, 2.5, 0.35, C.roof, 4.25), B(-1.2, -1.2, 1.2, 1.2, 0.35, C.roof, 4.6), B(-0.2, -0.2, 0.2, 0.2, 0.7, C.lamp, 4.95));
  // bancos e postes de luz em volta da praça (caixas: entram na malha da cor)
  for (const [x0, z0, x1, z1] of [[-10.5, -1, -10, 1], [10, -1, 10.5, 1], [-1, 10, 1, 10.5]]) boxes.push(B(x0, z0, x1, z1, 0.45, C.wood2));
  for (const a of [0, 1, 2, 3, 4, 5, 6, 7]) { const t = a * Math.PI / 4 + Math.PI / 8, x = r3(Math.sin(t) * 12.5), z = r3(Math.cos(t) * 12.5); boxes.push(post(x, z, 3.0, C.dark, 0.16), B(x - 0.25, z - 0.25, x + 0.25, z + 0.25, 0.4, C.lamp, 3.0)); }

  // ---------- 2) Treino = Estande do Docão 1:1 (noroeste, 80 × 68 m, x -110 a -30, z 15,5 a 83,5) ----------
  // Fonte de verdade: planta-x1-pinguela/planta.json aprovada em 23/12/2026. Substitui o Estande de Tiro anterior.
  boxes.push(
    B(-110, 69.9, -101.2, 70.7, 1, '#b5793e'), // treino-0
    B(-98.8, 69.9, -80.2, 70.7, 1, '#b5793e'), // treino-1
    B(-77.8, 69.9, -59.2, 70.7, 1, '#b5793e'), // treino-2
    B(-56.8, 69.9, -40.2, 70.7, 1, '#b5793e'), // treino-3
    B(-37.8, 69.9, -30, 70.7, 1, '#b5793e'), // treino-4
    B(-110, 70.9, -30, 71.2, 0.03, '#f2c94c'), // treino-5 faixa amarela da linha de tiro
    B(-106.7, 60.8, -105.3, 62.2, 0.12, '#f2c94c'), // treino-9 base 10 m
    B(-108.5, 62.6, -89.4, 62.8, 0.03, '#fff4e0'), // treino-10 faixa 10 m
    B(-101.7, 50.8, -100.3, 52.2, 0.12, '#f2c94c'), // treino-12 base 20 m
    B(-108.5, 52.6, -89.4, 52.8, 0.03, '#fff4e0'), // treino-13 faixa 20 m
    B(-96.7, 40.8, -95.3, 42.2, 0.12, '#f2c94c'), // treino-15 base 30 m
    B(-108.5, 42.6, -89.4, 42.8, 0.03, '#fff4e0'), // treino-16 faixa 30 m
    B(-92.7, 20.8, -91.3, 22.2, 0.12, '#f2c94c'), // treino-18 base 50 m
    B(-108.5, 22.6, -89.4, 22.8, 0.03, '#fff4e0'), // treino-19 faixa 50 m
    B(-86.5, 59.25, -71, 59.75, 0.06, '#9c6b3a'), // treino-21 trilho 12 m
    B(-86.5, 47.25, -71, 47.75, 0.06, '#9c6b3a'), // treino-23 trilho 24 m
    B(-86.5, 33.25, -71, 33.75, 0.06, '#9c6b3a'), // treino-25 trilho 38 m
    B(-61.5, 40.9, -54.5, 45.1, 0.12, '#d9c49a'), // treino-28 roda dos três
    B(-65, 21.8, -63, 23.8, 0.12, '#f2c94c'), // treino-31 base alvo longe
    B(-44.8, 56.7, -33.2, 63.3, 0.06, '#d9c49a'), // treino-35 piso faca/sabre
    B(-89.3, 15.5, -88.7, 69.9, 1.3, '#a8a29a'), // treino-6
    B(-68.3, 15.5, -67.7, 69.9, 1.3, '#a8a29a'), // treino-7
    B(-48.3, 15.5, -47.7, 69.9, 1.3, '#a8a29a'), // treino-8
    B(-103.9, 61.4, -103.7, 61.5, 1.6, '#9c6b3a'), // treino-11
    B(-98.9, 51.4, -98.7, 51.5, 1.6, '#9c6b3a'), // treino-14
    B(-93.9, 41.4, -93.7, 41.5, 1.6, '#9c6b3a'), // treino-17
    B(-89.9, 21.4, -89.7, 21.5, 1.6, '#9c6b3a'), // treino-20
    B(-87.3, 58, -87.1, 58.1, 1.65, '#9c6b3a'), // treino-22
    B(-87.3, 46, -87.1, 46.1, 1.65, '#9c6b3a'), // treino-24
    B(-87.3, 32, -87.1, 32.1, 1.65, '#9c6b3a'), // treino-26
    B(-65, 55.1, -51, 56.1, 1.2, '#c8b07a'), // treino-27
    B(-55, 29.5, -51, 33.5, 4, '#b5793e'), // treino-29
    B(-55.2, 29.3, -50.8, 33.3, 0.3, '#e63946', 4), // treino-30
    B(-66, 37.5, -64, 39.5, 2.2, '#9c6b3a'), // treino-32
    B(-51.2, 46.8, -49.8, 48.2, 1.2, '#f2c94c'), // treino-33
    B(-47.7, 51.5, -30, 51.9, 1.1, '#b5793e'), // treino-34
    B(-94, 75.5, -88, 79.5, 2.4, '#b5793e'), // treino-36
    B(-94, 75.3, -88, 75.5, 0.9, '#9c6b3a', 2.4), // treino-38
    B(-104.8, 74.7, -103.2, 76.3, 1.6, '#9c6b3a'), // treino-39
    B(-100.7, 79.8, -99.3, 81.2, 1.2, '#f2c94c'), // treino-40
    B(-80.8, 79.2, -79.2, 80.8, 1.6, '#9c6b3a'), // treino-41
    B(-82.7, 74.3, -81.3, 75.7, 1.2, '#f2c94c'), // treino-42
    B(-106, 79, -102.6, 79.8, 1.2, '#a8a29a'), // treino-43
    B(-78, 76.9, -74.6, 77.7, 1.2, '#a8a29a'), // treino-44
    B(-72.3, 72.1, -71.7, 83.5, 1.3, '#a8a29a'), // treino-45
    B(-110.5, 83.5, -29.5, 84, 4, '#d8b24a'), // treino-limite-n
    B(-110.5, 15, -110, 84, 4, '#d8b24a'), // treino-limite-o
    B(-30, 15.5, -29.5, 84, 4, '#d8b24a'), // treino-limite-l
    B(-110.5, 15, -36, 15.5, 4, '#d8b24a'), // treino-limite-s-o
    B(-30, 15, -29.5, 15.5, 4, '#d8b24a'), // treino-limite-s-l
    R(-88, 76.3, -84, 78.7, 0, 2.4, 'x', -1, '#9c6b3a'), // treino-37
  );
  // ---------- 3) Arena X1 = Pinguela 1:1 no subsolo (y = -3,5 m; 32 × 14 m; com muros de 3 m: 34 × 16 m) + arquibancada em volta ----------
  // Fonte de verdade: /workspace/docao-vila-subsolo/planta.json (aprovado em 23/12/2026). Arquibancada antiga do norte removida.
  const X1Y = -3.5;
  boxes.push(
    B(-17, 19, 17, 35, 0.3, '#d7b56a', X1Y - 0.3), // piso do subsolo do X1 (topo em y = -3,5)
    // contenção do fosso do X1 (fora de [-17,19,17,35], de y=-3,8 até y=0 sob a arquibancada)
    B(-17.3, 19, -17, 35, 3.8, '#6a5648', X1Y - 0.3),
    B(17, 19, 17.3, 35, 3.8, '#6a5648', X1Y - 0.3),
    B(-17.3, 18.7, 17.3, 19, 3.8, '#6a5648', X1Y - 0.3),
    B(-17.3, 35, 17.3, 35.3, 3.8, '#6a5648', X1Y - 0.3),
    // Pinguela 1:1 no subsolo (y0 = -3,5)
    B(-17, 19, -16, 35, 3, '#c9844a', X1Y), // ping-muro-oeste
    B(16, 19, 17, 35, 3, '#c9844a', X1Y), // ping-muro-leste
    B(-17, 19, 17, 20, 3, '#c9844a', X1Y), // ping-muro-sul
    B(-17, 34, 17, 35, 3, '#c9844a', X1Y), // ping-muro-norte
    B(-2.4, 25.5, -0.7, 31.4, 1.25, '#9c6b3a', X1Y), // ping-cob-oeste
    B(0.7, 22.6, 2.4, 28.5, 1.25, '#9c6b3a', X1Y), // ping-cob-leste
    B(-6.9, 28.7, -5.5, 30.1, 1.15, '#c9b458', X1Y), // ping-feno-oeste
    B(5.5, 23.9, 6.9, 25.3, 1.15, '#c9b458', X1Y), // ping-feno-leste
    B(-1.5, 20.375, 1.5, 20.525, 1.2, '#6b4423', -1.5), // ping-placa
    // Arquibancada de 3 fileiras em volta do X1 (nível da Vila, y0 = 0: +0,45 junto ao campo / +0,90 / +1,35 fora)
    B(-18.95, 17.05, 18.95, 17.7, 1.35, C.wood), // x1-arq-sul-1
    B(-18.95, 17.7, 18.95, 18.35, 0.9, C.wood),  // x1-arq-sul-2
    B(-18.95, 18.35, 18.95, 19.0, 0.45, C.wood), // x1-arq-sul-3
    B(-18.95, 36.3, 18.95, 36.95, 1.35, C.wood), // x1-arq-norte-1
    B(-18.95, 35.65, 18.95, 36.3, 0.9, C.wood),  // x1-arq-norte-2
    B(-18.95, 35.0, 18.95, 35.65, 0.45, C.wood), // x1-arq-norte-3
    B(-18.95, 19.0, -18.3, 35.0, 1.35, C.wood),  // x1-arq-oeste-1
    B(-18.3, 19.0, -17.65, 35.0, 0.9, C.wood),   // x1-arq-oeste-2
    B(-17.65, 19.0, -17.0, 35.0, 0.45, C.wood),  // x1-arq-oeste-3
    B(18.3, 19.0, 18.95, 35.0, 1.35, C.wood),    // x1-arq-leste-1
    B(17.65, 19.0, 18.3, 35.0, 0.9, C.wood),     // x1-arq-leste-2
    B(17.0, 19.0, 17.65, 35.0, 0.45, C.wood),    // x1-arq-leste-3
    // Guarda-corpo de 1,1 m atrás da fileira de fora da arquibancada do X1
    B(-19.1, 16.9, 19.1, 17.05, 1.1, '#5a3a1a'),   // x1-guard-sul
    B(-19.1, 36.95, 19.1, 37.1, 1.1, '#5a3a1a'),   // x1-guard-norte
    B(-19.1, 17.05, -18.95, 36.95, 1.1, '#5a3a1a'), // x1-guard-oeste
    B(18.95, 17.05, 19.1, 36.95, 1.1, '#5a3a1a'),   // x1-guard-leste
  );
  // ---------- 4) Brechó (nordeste): balcão + toldo roxo ----------
  boxes.push(B(26, 26, 36, 27.2, 1.0, C.wood));
  boxes.push(B(25, 27.2, 25.4, 33.5, 2.8, C.purple), B(36.6, 27.2, 37, 33.5, 2.8, C.purple), B(25, 33.5, 37, 34, 2.8, C.purple));
  boxes.push(B(25.4, 32.8, 36.6, 33.5, 0.12, C.wood2, 1.0), B(25.4, 32.8, 36.6, 33.5, 0.12, C.wood2, 1.9)); // prateleiras
  for (const x of [25.2, 36.8]) boxes.push(post(x, 25.3, 3.0, C.wood2, 0.25));

  // ---------- 5) Arsenal (leste): galpão vermelho 12 × 12, porta larga pro oeste, telhado de duas águas ----------
  boxes.push(...building(34, -6, 46, 6, { col: { wall: C.red, wall2: C.red, floor: C.wood, roof: C.roof }, floors: 1, H: 3.5, ops: [{ s: 'w', a: -2.2, b: 2.2, k: 'wide' }], roof: true, parapet: 0 }));
  boxes.push(R(33.7, -6.3, 46.3, 0, 3.5, 5.8, 'z', 1, C.roof), R(33.7, 0, 46.3, 6.3, 3.5, 5.8, 'z', -1, C.roof));
  boxes.push(B(44.9, -4, 45.5, 4, 2.2, C.wood2), B(36, 4.6, 40, 5.5, 1.0, C.wood2), B(36, -5.5, 40, -4.6, 1.0, C.wood2)); // armeiro e bancadas

  // ---------- 6) Mural (sudeste): quadro 5,6 × 3,4 m num par de postes, virado pro norte ----------
  boxes.push(B(20.8, -20.5, 21.2, -20, 4.4, C.wood2), B(26.8, -20.5, 27.2, -20, 4.4, C.wood2), B(21.2, -20.5, 26.8, -20, 3.4, C.wood, 0.9), B(20.5, -20.9, 27.5, -19.6, 0.2, C.roof, 4.4));

  // ---------- 6b) Palco de bingo v1 (sudeste, abaixo do Mural) ----------
  // Fonte de verdade: planta-palco-bingo aprovada em 23/12/2026. Coordenadas = da planta.
  const BG = { palco: '#b5543a', fundo: '#5a2a1a', telao: '#12202a', banco: '#c0392b' };
  const cx = (x, z, w, d, h, c, y0 = 0) => B(x - w / 2, z - d / 2, x + w / 2, z + d / 2, h, c, y0);
  boxes.push(cx(28.0, -25.75, 16.0, 3.5, 0.4, BG.palco));                         // palco 16 × 3,5 m, 0,4 m (sobe andando)
  boxes.push(cx(28.0, -24.2, 16.0, 0.4, 6.2, BG.fundo));                          // parede de fundo do palco
  boxes.push(cx(20.2, -24.75, 0.4, 0.4, 6.6, C.wood2), cx(35.8, -24.75, 0.4, 0.4, 6.6, C.wood2)); // postes do telão
  boxes.push(cx(28.0, -24.75, 10.8, 0.3, 4.8, BG.telao, 1.4));                    // telão 10,8 × 4,8 m, base 1,4 m, virado pro sul
  boxes.push(cx(36.45, -25.75, 0.9, 2.0, 0.2, C.wood));                           // degrau 0,2 m na lateral leste
  for (const z of [-30.6, -33.0]) for (let c = 0; c < 6; c++) {                   // 12 cadeiras: 2 fileiras × 6, viradas pro palco (encosto ao sul)
    const x = 23.75 + 1.7 * c;
    boxes.push(cx(x, z, 0.6, 0.6, 0.45, C.wood), cx(x, z - 0.36, 0.6, 0.12, 0.95, C.wood2));
  }
  boxes.push(cx(21.0, -31.8, 0.8, 1.6, 1.0, BG.banco));                           // banco da cartela (entrada oeste): E abre a cartela

  // ---------- 7) Telão (sul da praça): parede 11 × 8,8 m, tela de 10 × 5,6 virada pro coreto ----------
  boxes.push(B(-5.8, -25, 5.8, -24, 8.2, C.dark, 0.6), B(-6.2, -25.4, 6.2, -23.6, 0.6, C.stone)); // tela em cima de um degrau de pedra

  // ---------- 8) Cantina (oeste): 14 × 14, frente aberta pro leste, mesas de truco/uno/xadrez/sinuca ----------
  boxes.push(...building(-44, -8, -30, 6, { col: { wall: C.orange, wall2: C.orange, floor: C.wood, roof: C.roof }, floors: 1, H: 3.5, ops: [{ s: 'e', a: -5, b: 3, k: 'wide' }], roof: true, parapet: 0 }));
  boxes.push(R(-44.3, -8.3, -29.7, -1, 3.5, 5.6, 'z', 1, C.roof), R(-44.3, -1, -29.7, 6.3, 3.5, 5.6, 'z', -1, C.roof));
  for (const m of QUARTEL_MESAS) {
    const [x, , z] = m.pos;
    if (m.id === 'snooker') { boxes.push(B(x - 1.4, z - 0.8, x + 1.4, z + 0.8, 0.8, C.wood2), B(x - 1.25, z - 0.65, x + 1.25, z + 0.65, 0.05, C.felt, 0.8)); continue; }
    const top = m.id === 'uno' ? C.target : m.id === 'xadrez' ? C.dark : C.cream;
    boxes.push(B(x - 0.75, z - 0.75, x + 0.75, z + 0.75, 0.75, C.wood), B(x - 0.6, z - 0.6, x + 0.6, z + 0.6, 0.05, top, 0.75));
    for (const [sx, sz] of m.seats) boxes.push(B(sx - 0.25, sz - 0.25, sx + 0.25, sz + 0.25, 0.45, C.wood2));
  }
  boxes.push(B(-43.5, -7.5, -41, -6.8, 1.1, C.wood)); // balcão do fundo

  // ---------- 9) Embarque (sudoeste): portal + quadro de partidas + píer na lagoa ----------
  boxes.push(B(-34, -22.5, -33, -21.5, 4.6, C.wood2), B(-27, -22.5, -26, -21.5, 4.6, C.wood2), B(-34.4, -22.5, -25.6, -21.5, 0.6, C.wood, 4.6));
  boxes.push(B(-24, -22.6, -23.7, -22.2, 3.4, C.wood2), B(-19.3, -22.6, -19, -22.2, 3.4, C.wood2), B(-23.7, -22.6, -19.3, -22.2, 2.4, C.dark, 1.0)); // quadro de partidas
  boxes.push(B(-33.5, -38.5, -26.5, -26, 0.4, C.plank));                               // píer (sobe sem pular)
  boxes.push(B(-33.5, -38.5, -33.2, -30.5, 0.9, C.wood2, 0.4), B(-26.8, -38.5, -26.5, -30.5, 0.9, C.wood2, 0.4), B(-33.2, -38.5, -26.8, -38.2, 0.9, C.wood2, 0.4)); // guarda-corpo
  boxes.push(B(-48, -29.9, -33.5, -29.6, 0.9, C.plank), B(-26.5, -29.9, -18, -29.6, 0.9, C.plank), B(-18.15, -40, -17.85, -29.9, 0.9, C.plank)); // cerca da margem

  // ---------- 10) Pistoleiro da Pocilga 1:1 no subsolo (y = -3,5 m, girado 180°, largada em (4,25; -3,5; -55,2)) ----------
  // Fonte de verdade: /workspace/docao-vila-subsolo/planta.json (aprovado em 23/12/2026).
  // Nota: pist-8 (portão dos fundos, door:true no modo Pocilga) fica aberto para permitir entrar pela Vila e percorrer o circuito.
  const PY = -3.5;
  const PB = (x0, z0, x1, z1, h, c, y0 = 0) => B(x0, z0, x1, z1, h, c, y0 + PY);
  boxes.push(
    // piso do subsolo do Pistoleiro (topo em y = -3,5) + contenção do fosso sob a passarela (fora de [-16,85,-128,7,25,4,-44])
    B(-16.85, -128.7, 25.4, -44.0, 0.3, '#a8a29a', PY - 0.3),
    B(-17.15, -128.7, -16.85, -44.0, 3.5, '#6a5648', PY - 0.3),
    B(25.4, -128.7, 25.7, -44.0, 3.5, '#6a5648', PY - 0.3),
    B(-17.15, -129.0, 25.7, -128.7, 3.5, '#6a5648', PY - 0.3),
    B(-17.15, -44.0, 6.3, -43.7, 3.5, '#6a5648', PY - 0.3),
    B(9.6, -44.0, 25.7, -43.7, 3.5, '#6a5648', PY - 0.3),
    // circuito 1:1 da Pocilga deslocado -3,5 m em Y
    PB(9.7, -51.5, 11.65, -50.85, 6.2, '#8d8a82'), // pist-0
    PB(2.35, -51.5, 3.5, -50.85, 6.2, '#8d8a82'), // pist-1
    PB(3.5, -51.55, 9.7, -50.65, 2.3, '#8d8a82', 3.9), // pist-2
    PB(11.2, -59.8, 11.65, -50.9, 6.2, '#8d8a82'), // pist-3
    PB(11.2, -63.05, 11.65, -59.8, 2.8, '#8d8a82'), // pist-4
    PB(2.35, -63.05, 2.8, -50.9, 2.8, '#8d8a82'), // pist-5
    PB(6.35, -63.05, 11.2, -62.6, 2.8, '#8d8a82'), // pist-6
    PB(2.8, -63.05, 3.35, -62.6, 2.8, '#8d8a82'), // pist-7
    PB(7.6, -56.1, 8, -55.65, 2.42, '#8d6240'), // pist-9
    PB(6.6, -56.1, 7, -55.65, 2.42, '#8d6240'), // pist-10
    PB(6.5, -57.05, 8.15, -55.5, 0.28, '#c4a574', 2.42), // pist-11
    PB(-0.85, -63.05, 2.8, -62.6, 2.8, '#8d8a82'), // pist-12
    PB(9.25, -76.9, 9.7, -63.05, 2.8, '#8d8a82'), // pist-13
    PB(-0.4, -76.9, 0.05, -63.05, 2.8, '#8d8a82'), // pist-14
    PB(9.25, -93.3, 9.7, -76.9, 2.8, '#8d8a82'), // pist-15
    PB(9.25, -103.35, 9.7, -100.9, 2.8, '#8d8a82'), // pist-16
    PB(9.7, -91.5, 25.05, -91.05, 2.9, '#8d8a82'), // pist-17
    PB(-0.85, -76.95, -0.4, -76.5, 2.9, '#8d8a82'), // pist-18
    PB(24.6, -103.35, 25.05, -91.05, 2.9, '#8d8a82'), // pist-19
    PB(-0.85, -103.35, -0.4, -76.5, 2.9, '#8d8a82'), // pist-20
    PB(23.2, -103.35, 25.05, -102.9, 2.9, '#8d8a82'), // pist-21
    PB(-0.85, -103.35, 14.5, -102.9, 2.9, '#8d8a82'), // pist-22
    PB(24, -101.4, 24.6, -97.6, 0.16, '#b7b3ac', 2.74), // pist-23
    PB(4.65, -102.9, 10.65, -102.35, 0.16, '#b7b3ac', 2.74), // pist-24
    PB(24.95, -128.7, 25.4, -101.2, 8, '#8d8a82'), // pist-26
    PB(12.3, -120.4, 12.75, -101.2, 8, '#8d8a82'), // pist-27
    PB(1.65, -119.4, 12.3, -103.6, 7.6, '#8d8a82'), // pist-28
    PB(12.15, -128.7, 25.4, -120.4, 0.28, '#d5dee6', 4.92), // pist-29
    PB(-9.3, -128.7, 12.3, -119.4, 5.2, '#d5dee6'), // pist-30
    PB(-2.7, -121.65, -1.5, -120.35, 1.15, '#8d6240', 5.2), // pist-31
    PB(-9.3, -128.65, 25.4, -128.15, 2.7, '#d5dee6', 5.2), // pist-32
    PB(-9.3, -119.25, 12.3, -118.75, 2.7, '#d5dee6', 5.2), // pist-33
    PB(-16.85, -128.65, -9.3, -128.15, 8.6, '#8d8a82'), // pist-34
    PB(-10.15, -119.25, -9.3, -118.75, 8.6, '#8d8a82'), // pist-35
    PB(-16.85, -119.25, -15.85, -118.75, 8.6, '#8d8a82'), // pist-36
    PB(-9.75, -118.75, -9.3, -51, 2.8, '#6a5648'), // pist-37
    PB(-16.75, -118.75, -16.3, -44, 2.8, '#6a5648'), // pist-38
    PB(-16.75, -44.45, 6.3, -44, 2.8, '#6a5648'), // pist-39-o
    PB(9.6, -44.45, 10.85, -44, 2.8, '#6a5648'), // pist-39-l
    PB(10.4, -50.9, 10.85, -44, 2.8, '#6a5648'), // pist-40
    PB(-9.3, -51.35, 2.35, -50.85, 6.2, '#8d8a82'), // pist-41
    R(12.85, -121.2, 24.85, -101.2, PY, PY + 5.2, 'z', -1, '#b5793e'), // pist-25
    // Entrada alongada: escada de 12 degraus (6,0 m, x 6,3 a 9,6, z -31,5 a -37,5) + corredor rebaixado (z -37,5 a -44,45) + paredes laterais
    { ...B(6.3, -32.0, 9.6, -31.5, 3.208, '#8d8378', -3.5), stair: true }, // pist-esc-00
    { ...B(6.3, -32.5, 9.6, -32.0, 2.917, '#8d8378', -3.5), stair: true }, // pist-esc-01
    { ...B(6.3, -33.0, 9.6, -32.5, 2.625, '#8d8378', -3.5), stair: true }, // pist-esc-02
    { ...B(6.3, -33.5, 9.6, -33.0, 2.333, '#8d8378', -3.5), stair: true }, // pist-esc-03
    { ...B(6.3, -34.0, 9.6, -33.5, 2.042, '#8d8378', -3.5), stair: true }, // pist-esc-04
    { ...B(6.3, -34.5, 9.6, -34.0, 1.750, '#8d8378', -3.5), stair: true }, // pist-esc-05
    { ...B(6.3, -35.0, 9.6, -34.5, 1.458, '#8d8378', -3.5), stair: true }, // pist-esc-06
    { ...B(6.3, -35.5, 9.6, -35.0, 1.167, '#8d8378', -3.5), stair: true }, // pist-esc-07
    { ...B(6.3, -36.0, 9.6, -35.5, 0.875, '#8d8378', -3.5), stair: true }, // pist-esc-08
    { ...B(6.3, -36.5, 9.6, -36.0, 0.583, '#8d8378', -3.5), stair: true }, // pist-esc-09
    { ...B(6.3, -37.0, 9.6, -36.5, 0.292, '#8d8378', -3.5), stair: true }, // pist-esc-10
    { ...B(6.3, -37.5, 9.6, -37.0, 0.050, '#8d8378', -3.55), stair: true }, // pist-esc-11
    B(6.3, -44.45, 9.6, -37.5, 0.3, '#a8875a', -3.8), // pist-corredor-rebaixado
    B(5.9, -37.5, 6.3, -31.5, 3.5, '#6a5648', -3.5), // pist-lat-o
    B(5.9, -44.0, 6.3, -37.5, 3.5, '#6a5648', -3.5), // pist-lat-o-cor
    B(9.6, -37.5, 10.0, -31.5, 3.5, '#6a5648', -3.5), // pist-lat-l
    B(9.6, -44.0, 10.0, -37.5, 3.5, '#6a5648', -3.5), // pist-lat-l-cor
    // Passarela de espectador (3,0 m de largura, topo em y = 0) + guarda-corpo de 1,1 m na borda do vão
    B(-19.85, -131.7, -16.85, -41.0, 0.3, '#b08a5a', -0.3), // esp-pass-oeste
    B(25.4, -131.7, 28.4, -41.0, 0.3, '#b08a5a', -0.3), // esp-pass-leste
    B(-16.85, -131.7, 25.4, -128.7, 0.3, '#b08a5a', -0.3), // esp-pass-sul
    B(-16.85, -44.0, 6.3, -41.0, 0.3, '#b08a5a', -0.3), // esp-pass-norte-o
    B(9.6, -44.0, 25.4, -41.0, 0.3, '#b08a5a', -0.3), // esp-pass-norte-l
    B(-17.0, -128.7, -16.85, -44.0, 1.1, '#5a3a1a'), // esp-guard-oeste
    B(25.4, -128.7, 25.55, -46.5, 1.1, '#5a3a1a'), // esp-guard-leste (aberto de z -46,5 a -44 pro vão da escada nova da arquibancada)
    B(-17.0, -128.85, 25.55, -128.7, 1.1, '#5a3a1a'), // esp-guard-sul
    B(-17.0, -44.0, 6.3, -43.85, 1.1, '#5a3a1a'), // esp-guard-norte-o
    B(9.6, -44.0, 25.55, -43.85, 1.1, '#5a3a1a'), // esp-guard-norte-l
  );

  // ---------- 10b) Arquibancada no bolso leste do subsolo do Pistoleiro + escada nova (aprovado por João em 24/12/2026) ----------
  // Vista de cima: 3 fileiras x 19,8–21,6 / 21,6–23,4 / 23,4–25,2, z -88 a -47, viradas pro circuito (oeste).
  // Corte lateral: topos -2,6 / -1,7 / -0,8 a partir do piso -3,5. Escada nova no retângulo rosa x 22,5–25,4, z -46,5 a -43,0,
  // descendo da passarela leste (y 0) pra oeste até a fileira de cima (-0,8).
  boxes.push(
    B(19.8, -88, 21.6, -47, 0.9, C.wood, PY), // pist-arq-1 (topo -2,6)
    B(21.6, -88, 23.4, -47, 1.8, C.wood, PY), // pist-arq-2 (topo -1,7)
    B(23.4, -88, 25.2, -46.5, 2.7, C.wood, PY), // pist-arq-3 (topo -0,8); segue até z -46,5 pra encontrar a escada
    // escada: 4 espelhos de 0,2 m, descendo pra oeste
    { ...B(24.675, -46.5, 25.4, -44.0, 3.3, '#8d8378', PY), stair: true },  // topo -0,2
    { ...B(23.95, -46.5, 24.675, -44.0, 3.1, '#8d8378', PY), stair: true }, // topo -0,4
    { ...B(23.225, -46.5, 23.95, -44.0, 2.9, '#8d8378', PY), stair: true }, // topo -0,6
    { ...B(22.5, -46.5, 23.225, -44.0, 2.7, '#8d8378', PY), stair: true },  // topo -0,8
    B(22.5, -47, 23.4, -46.5, 2.7, C.wood, PY), // ligação (-0,8) do pé da escada até a fileira de cima
  );

  // ---------- 11) Cerca da Vila (96 × 80 m; aberta no Treino, na escada do Pistoleiro e nos 2 vãos de 3,3 m para a passarela) ----------
  boxes.push(
    B(-48.5, -40.5, -48, 15.5, 1.2, '#cf9152'),  // oeste (sul do Treino)
    B(-48, -40.5, 1.5, -40, 1.2, '#cf9152'),     // sul (oeste do acesso esquerdo da passarela, x 1,5 a 4,8)
    B(4.8, -40.5, 6.3, -40, 1.2, '#cf9152'),     // sul (entre acesso esquerdo da passarela e escada do Pistoleiro)
    B(9.6, -40.5, 11.1, -40, 1.2, '#cf9152'),    // sul (entre escada do Pistoleiro e acesso direito da passarela)
    B(14.4, -40.5, 48.5, -40, 1.2, '#cf9152'),   // sul (leste do acesso direito da passarela, x 11,1 a 14,4)
    B(48, -40, 48.5, 40.5, 1.2, '#cf9152'),      // leste
    B(-30, 40, 48, 40.5, 1.2, '#cf9152'),        // norte (leste do Treino)
  );

  // ---------- decoração (GLB instanciado; colisão só do tronco/volume) ----------
  const trees = [[-46, 12], [-46, -12], [-46, 34], [-20, 38], [14, 38], [20, 37], [46, 36], [46, 14], [46, -14], [46, -30], [38, -37], [10, -37], [-10, -37], [-14, 13], [16, 12], [16, -11], [-16, -12], [-20, 26], [21, 18], [-46, -22]];
  trees.forEach(([x, z], i) => M(models, i % 3 ? 'tree_pineDefaultB' : 'tree_pineTallA', x, z, { s: i % 3 ? 3.6 : 4.4, rot: x + z, trunk: [0.6, 3] }));
  for (const [x, z] of [[-6, 13.5], [6, 13.5], [-13.5, 6], [13.5, -6], [-6, -13.5], [6, -13.5], [-13.5, -6], [13.5, 6], [-24, 14], [28, 16], [34, -14], [-22, -16]]) M(models, 'plant_bushLarge', x, z, { s: 3.2, rot: x, collide: false, shadow: false });
  for (const [x, z, s] of [[44, 26, 2.4], [-46, -2, 2.2], [12, -30, 2]]) M(models, 'rock_largeD', x, z, { s, rot: x * 0.3 });
  M(models, 'rock_largeD', 41.5, -27, { s: 2.6, rot: 32 * 0.3 }); // rocha que ficava em (32; -34): mudou pra (41,5; -27), aprovado com a planta do bingo
  M(models, 'log_stackLarge', -45, 17, { s: 3 }); M(models, 'log_stackLarge', -20.5, 18, { s: 3, rot: 1.2 });
  for (const [x, z] of [[-28.6, 4.6], [-28.6, 5.4], [-28, -7.2], [38.6, 7.2], [39.4, 7.2]]) M(models, 'barrel', x, z, { s: 3.4 });
  M(models, 'boat-row-large', -37.5, -35, { s: 1.6, rot: 0.3 });
  boxes.push(...modelBoxes(models));

  // placa = tela com nome (texto amarelo na madeira) + tábua de trás em caixa (entra na malha da cor, sem prop extra)
  const PI = Math.PI, HP = PI / 2;
  const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const placas = new Map();
  const sign = (text, x, y, z, rot, w, h = 1.2) => {
    const nx = Math.round(Math.sin(rot)), nz = Math.round(Math.cos(rot)); // pra onde a placa olha
    const hw = w / 2 + 0.12, hh = h / 2 + 0.12;
    if (nz) boxes.push(B(x - hw, z - nz * 0.14, x + hw, z - nz * 0.02, h + 0.24, C.wood2, y - hh));
    else boxes.push(B(x - nx * 0.14, z - hw, x - nx * 0.02, z + hw, h + 0.24, C.wood2, y - hh));
    let id = 'quartel-placa-' + slug(text); const n = (placas.get(id) || 0) + 1; placas.set(id, n); if (n > 1) id += '-' + n;
    return { t: 'screen', name: id, x, y, z, rot, w, h, text, bg: '#7a4a22', fg: '#ffd23f', stroke: '#2a1410' };
  };
  const props = [
    // caminhos de terra saindo da praça (decal: sem colisão) e piso de pedra da praça
    { t: 'decal', x0: -13, z0: -13, x1: 13, z1: 13, c: '#b9a888', look: 'cobble', y: 0.02, layer: 2 },
    { t: 'decal', x0: -1.8, z0: 13, x1: 1.8, z1: 17, c: '#a8875a', look: 'dirt', y: 0.015, layer: 1 },
    { t: 'decal', x0: -33, z0: 13, x1: -13, z1: 16.5, c: '#a8875a', look: 'dirt', y: 0.015, layer: 1 },
    { t: 'decal', x0: 13, z0: 13, x1: 33, z1: 16.5, c: '#a8875a', look: 'dirt', y: 0.015, layer: 1 },
    { t: 'decal', x0: 29.2, z0: 16.5, x1: 32.8, z1: 25.5, c: '#a8875a', look: 'dirt', y: 0.015, layer: 1 },
    { t: 'decal', x0: -34.8, z0: 16.5, x1: -31.2, z1: 19.5, c: '#a8875a', look: 'dirt', y: 0.015, layer: 1 },
    { t: 'decal', x0: 13, z0: -1.8, x1: 34, z1: 1.8, c: '#a8875a', look: 'dirt', y: 0.015, layer: 1 },
    { t: 'decal', x0: -30, z0: -2.8, x1: -13, z1: 0.8, c: '#a8875a', look: 'dirt', y: 0.015, layer: 1 },
    { t: 'decal', x0: -1.8, z0: -23.6, x1: 1.8, z1: -13, c: '#a8875a', look: 'dirt', y: 0.015, layer: 1 },
    { t: 'decal', x0: 9, z0: -18.3, x1: 24, z1: -14.7, c: '#a8875a', look: 'dirt', y: 0.015, layer: 1 },
    { t: 'decal', x0: -31.8, z0: -26, x1: -28.2, z1: -9, c: '#a8875a', look: 'dirt', y: 0.015, layer: 1 },
    { t: 'decal', x0: -28.2, z0: -12.6, x1: -9, z1: -9, c: '#a8875a', look: 'dirt', y: 0.015, layer: 1 },
    { t: 'decal', x0: -16, z0: 20, x1: 16, z1: 34, c: '#d7b56a', look: 'dirt', y: -3.48, layer: 2 }, // chão de areia da Pinguela 32 × 14 m no subsolo
    { t: 'decal', x0: -110, z0: 70.9, x1: -30, z1: 71.2, c: '#f2c94c', y: 0.02, layer: 2 }, // treino-5
    { t: 'decal', x0: -106.7, z0: 60.8, x1: -105.3, z1: 62.2, c: '#f2c94c', y: 0.02, layer: 2 }, // treino-9
    { t: 'decal', x0: -108.5, z0: 62.6, x1: -89.4, z1: 62.8, c: '#fff4e0', y: 0.02, layer: 2 }, // treino-10
    { t: 'decal', x0: -101.7, z0: 50.8, x1: -100.3, z1: 52.2, c: '#f2c94c', y: 0.02, layer: 2 }, // treino-12
    { t: 'decal', x0: -108.5, z0: 52.6, x1: -89.4, z1: 52.8, c: '#fff4e0', y: 0.02, layer: 2 }, // treino-13
    { t: 'decal', x0: -96.7, z0: 40.8, x1: -95.3, z1: 42.2, c: '#f2c94c', y: 0.02, layer: 2 }, // treino-15
    { t: 'decal', x0: -108.5, z0: 42.6, x1: -89.4, z1: 42.8, c: '#fff4e0', y: 0.02, layer: 2 }, // treino-16
    { t: 'decal', x0: -92.7, z0: 20.8, x1: -91.3, z1: 22.2, c: '#f2c94c', y: 0.02, layer: 2 }, // treino-18
    { t: 'decal', x0: -108.5, z0: 22.6, x1: -89.4, z1: 22.8, c: '#fff4e0', y: 0.02, layer: 2 }, // treino-19
    { t: 'decal', x0: -86.5, z0: 59.25, x1: -71, z1: 59.75, c: '#9c6b3a', y: 0.02, layer: 2 }, // treino-21
    { t: 'decal', x0: -86.5, z0: 47.25, x1: -71, z1: 47.75, c: '#9c6b3a', y: 0.02, layer: 2 }, // treino-23
    { t: 'decal', x0: -86.5, z0: 33.25, x1: -71, z1: 33.75, c: '#9c6b3a', y: 0.02, layer: 2 }, // treino-25
    { t: 'decal', x0: -61.5, z0: 40.9, x1: -54.5, z1: 45.1, c: '#d9c49a', y: 0.02, layer: 2 }, // treino-28
    { t: 'decal', x0: -65, z0: 21.8, x1: -63, z1: 23.8, c: '#f2c94c', y: 0.02, layer: 2 }, // treino-31
    { t: 'decal', x0: -44.8, z0: 56.7, x1: -33.2, z1: 63.3, c: '#d9c49a', y: 0.02, layer: 2 }, // treino-35
    { t: 'decal', x0: -43.5, z0: -7.5, x1: -30.5, z1: 5.5, c: '#c8a27a', look: 'woodfloor', y: 0.02, layer: 2 },   // piso da cantina
    { t: 'decal', x0: 34.5, z0: -5.5, x1: 45.5, z1: 5.5, c: '#c8a27a', look: 'woodfloor', y: 0.02, layer: 2 },     // piso do arsenal
    { t: 'decal', x0: -48, z0: -40, x1: -18, z1: -29.9, c: '#4a90c8', y: 0.03, layer: 3 },                  // lagoa (sem dano, sem colisão)
    { t: 'decal', x0: 15, z0: -38, x1: 40.5, z1: -23, c: '#c98a2b', y: 0.012, layer: 1 },                   // área do palco de bingo 25,5 × 15 m (piso marcado, sem colisão)
    { t: 'screen', name: 'bingo-telao-screen', x: 28, y: 3.8, z: -24.91, rot: Math.PI, w: 10.0, h: 4.4, bg: '#12202a', fg: '#ffd23f', text: 'BINGO', sub: 'Bingo do Docão' }, // área útil do telão do bingo, virada pro sul
    // placas (pt-BR) e telas com nome (o sistema do Quartel troca a textura)
    sign('QUARTEL DO DOCÃO', 0, 3.1, -5.15, PI, 6.5, 0.9), sign('QUARTEL DO DOCÃO', 0, 3.1, 5.15, 0, 6.5, 0.9),
    { t: 'sign', x: 0, y: 2.5, z: 20.45, w: 4.4, h: 1.15, rot: 0, text: 'PINGUELA', bg: '#c44536', fg: '#fff6e4' },
    sign('BRECHÓ', 31, 3.85, 25.0, PI, 6),
    sign('ARSENAL', 33.55, 4.3, 0, -HP, 6),
    sign('MURAL', 24, 5.15, -19.5, 0, 4, 1.0),
    sign('CANTINA', -29.55, 4.2, -1, HP, 6.5),
    sign('RANKING', 0, 9.5, -23.9, 0, 6, 1.2),
    sign('EMBARQUE', -30, 5.75, -21.35, 0, 7.5, 1.4),
    { t: 'screen', name: 'quartel-telao-screen', x: 0, y: 5.6, z: -23.97, rot: 0, w: 10, h: 5.6, bg: '#12202a', fg: '#ffd23f', text: 'TELÃO', sub: 'ranking do Quartel' },
    { t: 'screen', name: 'quartel-mural-board', x: 24, y: 2.6, z: -19.97, rot: 0, w: 5.2, h: 3.0, bg: '#3a2414', fg: '#fff1c9', text: 'MURAL', sub: 'passe e desafios' },
    { t: 'screen', name: 'quartel-embarque-board', x: -21.5, y: 2.2, z: -22.18, rot: 0, w: 4.2, h: 2.2, bg: '#12202a', fg: '#7DF9FF', text: 'PARTIDAS', sub: 'embarque' },
    { t: 'awning', x0: 24.6, z0: 24.9, x1: 37.4, z1: 34, y: 3.0, c: '#7b4bb7' }, // toldo roxo do Brechó
    { t: 'hay', x: -20, z: 30 }, { t: 'hay', x: -20, z: 31.4, y: 0 }, { t: 'hay', x: 22, z: 22 }, { t: 'hay', x: -18, z: -20 },
    { t: 'keg', x: -10, z: 30.6, y: -3.5 }, // ping-barril-0
    { t: 'keg', x: 10, z: 23.4, y: -3.5 }, // ping-barril-1
  ];

  const spawns = QUARTEL_SPAWNS.map((s) => [s.pos[0], s.pos[2]]);

  // ---------- Treino da Vila girado 180° (aprovado por João em 23/12/2026, 23:21) ----------
  // Só o INTERIOR do Treino gira 180° em volta do centro (-70; 49,5): (x, z) → (-140 - x, 99 - z).
  // As paredes-limite (treino-limite-*), o vão de 6 m da entrada no sul (x -36 a -30), o caminho de terra e a cerca da Vila ficam onde estão.
  // Resultado: a posição de tiro (área de renascimento + Arena X1 do Estande) fica no SUL, logo depois da entrada, e os alvos no NORTE.
  const TREINO_C = { x: -70, z: 49.5 };
  const treinoGirar = (x, z) => [Math.round((2 * TREINO_C.x - x) * 1000) / 1000, Math.round((2 * TREINO_C.z - z) * 1000) / 1000];
  const noTreino = (x, z) => x >= VILA_TREINO_BOUNDS.minX && x <= VILA_TREINO_BOUNDS.maxX && z >= VILA_TREINO_BOUNDS.minZ && z <= VILA_TREINO_BOUNDS.maxZ;
  const giroPI = (r) => { let a = (r || 0) + Math.PI; if (a > Math.PI + 1e-9) a -= 2 * Math.PI; return Math.round(a * 1e6) / 1e6; };
  for (const o of boxes) {
    if (!o.b || o.model || o.c === '#d8b24a') continue; // paredes-limite e colisão dos modelos da Vila (pinheiro, pilha de lenha) não giram
    const [x0, y0, z0, x1, y1, z1] = o.b;
    if (!(x0 >= -110.01 && x1 <= -29.99 && z0 >= 15.49 && z1 <= 83.51)) continue;
    const [ax, az] = treinoGirar(x1, z1), [bx, bz] = treinoGirar(x0, z0);
    o.b = [ax, y0, az, bx, y1, bz];
    if (o.ramp && !o.ramp.hf) o.ramp = { ...o.ramp, dir: -o.ramp.dir }; // 180° inverte o sentido da subida
  }
  // Placas e props 1:1 do Estande do Docão (translação DX = -70, DZ = +49,5)
  const TDX = -70, TDZ = 49.5;
  for (const [d, x] of [[10, -36], [20, -31], [30, -26], [50, -22]]) {
    props.push({ t: 'sign', x: x + 2.2 + TDX, y: 2.0, z: (22 - d) + 0.06 + TDZ, w: 1.8, h: 0.8, rot: 0, text: d + ' m', bg: '#2f80ed', fg: '#fff6e4' });
  }
  for (const [d, tag] of [[12, 'Lento'], [24, 'Médio'], [38, 'Ligeiro']]) {
    props.push({ t: 'sign', x: -17.2 + TDX, y: 2.0, z: (22 - d) - 1.4 + 0.06 + TDZ, w: 2.4, h: 0.7, rot: 0, text: d + ' m · ' + tag, bg: '#8a6bc6', fg: '#fff6e4' });
  }
  props.push(
    { t: 'sign', x: -29.5 + TDX, y: 3.0, z: -33.9 + TDZ, w: 8, h: 1.6, rot: 0, text: 'DISTÂNCIA', bg: '#2f80ed', fg: '#fff6e4' },
    { t: 'sign', x: -8.5 + TDX, y: 3.0, z: -33.9 + TDZ, w: 8, h: 1.6, rot: 0, text: 'EM MOVIMENTO', bg: '#8a6bc6', fg: '#fff6e4' },
    { t: 'sign', x: 12 + TDX, y: 3.0, z: -33.9 + TDZ, w: 8, h: 1.6, rot: 0, text: 'EXPLOSIVOS · ARCO', bg: '#e63946', fg: '#fff6e4' },
    { t: 'sign', x: 31 + TDX, y: 3.0, z: 2.0 + TDZ, w: 7, h: 1.4, rot: 0, text: 'FACA · SABRE', bg: '#c0392b', fg: '#fff6e4' },
    { t: 'sign', x: 19 + TDX, y: 3.4, z: 33.9 + TDZ, w: 12, h: 2.0, rot: Math.PI, text: 'ESTANDE DO DOCÃO', bg: '#e63946', fg: '#fff6e4' },
    { t: 'sign', x: -21 + TDX, y: 3.4, z: 33.9 + TDZ, w: 7, h: 1.6, rot: Math.PI, text: 'ARENA X1', bg: '#1d5f8a', fg: '#fff6e4' },
    { t: 'sign', x: 19 + TDX, y: 1.75, z: 33.9 + TDZ, w: 12, h: 0.9, rot: Math.PI, text: 'B primária · N secundária · M faca/sabre', bg: '#2a1410', fg: '#ffd27a' },
    { t: 'logoSign', x: 0 + TDX, y: 5.2, z: -33.98 + TDZ, rot: 0 },
    { t: 'hay', x: 37 + TDX, z: 31 + TDZ }, { t: 'hay', x: 3 + TDX, z: 32 + TDZ },
    { t: 'keg', x: 21 + TDX, z: 24 + TDZ }, { t: 'keg', x: 1 + TDX, z: 24 + TDZ },
    { t: 'tree', x: 38 + TDX, z: -31 + TDZ }, { t: 'tree', x: -38 + TDX, z: -31 + TDZ },
  );
  const treinoDummies = [
    { name: 'Alvo 10 m', x: -36 + TDX, z: 12 + TDZ },
    { name: 'Alvo 20 m', x: -31 + TDX, z: 2 + TDZ },
    { name: 'Alvo 30 m', x: -26 + TDX, z: -8 + TDZ },
    { name: 'Alvo 50 m', x: -22 + TDX, z: -28 + TDZ },
    { name: 'Corredor Lento', x: -8.5 + TDX, z: 10 + TDZ, move: { amp: 6, speed: 2.0, ph: 0 } },
    { name: 'Corredor Médio', x: -8.5 + TDX, z: -2 + TDZ, move: { amp: 6, speed: 3.5, ph: 2.1 } },
    { name: 'Corredor Ligeiro', x: -8.5 + TDX, z: -16 + TDZ, move: { amp: 6, speed: 5.0, ph: 4.2 } },
    { name: 'Atrás do Muro 1', x: 8.5 + TDX, z: 3.5 + TDZ },
    { name: 'Atrás do Muro 2', x: 15.5 + TDX, z: 3.5 + TDZ },
    { name: 'Trio 1', x: 10 + TDX, z: -6 + TDZ },
    { name: 'Trio 2', x: 12 + TDX, z: -7.2 + TDZ },
    { name: 'Trio 3', x: 14 + TDX, z: -6 + TDZ },
    { name: 'Alvo da Torre', x: 17 + TDX, z: -18 + TDZ, y: 4.3 },
    { name: 'Alvo Longe', x: 6 + TDX, z: -26.7 + TDZ },
    { name: 'Saco de Faca 1', x: 27 + TDX, z: 12 + TDZ },
    { name: 'Saco de Faca 2', x: 35 + TDX, z: 12 + TDZ },
    { name: 'De Costas', x: 31 + TDX, z: 8.5 + TDZ, yaw: Math.PI },
    { name: 'Rodando', x: 31 + TDX, z: 4.8 + TDZ, move: { amp: 4, speed: 1.6, ph: 0 } },
  ];

  // Interior do Treino girado 180°: placas, props, decals das raias, alvos, pickups, nascimentos, marcadores e zona.
  for (const p of props) {
    if (p.t === 'decal') {
      if (p.look) continue; // caminhos de terra da Vila não giram
      if (!(p.x0 >= -110.01 && p.x1 <= -29.99 && p.z0 >= 15.49 && p.z1 <= 83.51)) continue;
      const [ax, az] = treinoGirar(p.x1, p.z1), [bx, bz] = treinoGirar(p.x0, p.z0);
      p.x0 = ax; p.z0 = az; p.x1 = bx; p.z1 = bz;
      continue;
    }
    if (typeof p.x !== 'number' || !noTreino(p.x, p.z)) continue;
    [p.x, p.z] = treinoGirar(p.x, p.z);
    if (p.t === 'sign' || p.t === 'logoSign') p.rot = giroPI(p.rot); // a frente da placa acompanha o giro
  }
  for (const d of treinoDummies) {
    [d.x, d.z] = treinoGirar(d.x, d.z);
    d.yaw = giroPI(d.yaw); // alvos continuam de frente pra linha de tiro (e o "De Costas" continua de costas)
  }
  const treinoPickups = (list) => list.map((k) => { if (!noTreino(k[1], k[2])) return k; const [x, z] = treinoGirar(k[1], k[2]); return [k[0], x, z, ...k.slice(3)]; });
  const treinoSpawnsGirados = [[-65, 75.5], [-60, 79.5], [-55, 75.5], [-50, 79.5], [-45, 75.5], [-40, 79.5], [-35, 75.5], [-62, 82], [-76, 75.5], [-84, 81.5], [-100, 82.5], [-107, 74]].map(([x, z]) => treinoGirar(x, z));
  const treinoAlvosGirados = QUARTEL_ALVOS.map((a) => { const [x, z] = treinoGirar(a.pos[0], a.pos[2]); return { ...a, pos: [x, a.pos[1], z] }; });
  const treinoZonasGiradas = QUARTEL_ZONES.map((zz) => {
    if (zz.id !== 'estande') return zz;
    const [x, z] = treinoGirar(zz.pos[0], zz.pos[2]);
    const look = zz.look.map((v) => -v + 0);
    return { ...zz, pos: [x, zz.pos[1], z], look, facing: yawTo(look[0], look[1]) };
  });

  MAPS.push({
    id: QUARTEL_ID, name: 'Quartel do Docão',
    desc: 'O hub social: vila com coreto, Estande de Tiro, Arena X1, Brechó, Arsenal, Mural, Cantina, Telão e o Embarque das partidas. Sem tiro.',
    social: true, noWeapons: true, heavy: true, hub: 'quartel', maxPlayers: 3,
    size: QUARTEL_SIZE.slice(), wallH: 1.2, wallColor: ['#cf9152', '#c08345'],
    palette: DAY({ sky: '#9fd8ff', fog: ['#cfe8f2', 70, 190], ground: '#7fb35a', tiles: ['#84b85e', '#79ad54', 64, 10] }),
    style: { ground: 'grass', tiles: false, outside: '#8fc262', wall: 'fence', wallColor: ['#cf9152', '#c08345'], decor: 'farm', boxes: {
      [C.wood.slice(1)]: 'plank', [C.wood2.slice(1)]: 'wood', [C.plank.slice(1)]: 'plank', [C.roof.slice(1)]: 'plank', [C.stone.slice(1)]: 'stone',
      [C.red.slice(1)]: 'fence', cf9152: 'fence', [C.orange.slice(1)]: 'plaster', [C.cream.slice(1)]: 'paint', [C.dirt.slice(1)]: 'stone', [C.dark.slice(1)]: 'metal',
      b08a5a: 'plank', '5a3a1a': 'wood', '8d8378': 'stone', '6a5648': 'wood', a8875a: 'stone', a8a29a: 'stone', d7b56a: 'stone',
    } },
    // desempenho (só visual), igual à Ilha Pururuca
    shadowProxy: true, mergeProps: true, flatThin: 0.25, cheapBevel: true, mergeModelParts: true,
    navSpacing: 2,
    ...fin(boxes), models, props,
    zones: treinoZonasGiradas, mesas: QUARTEL_MESAS, alvos: treinoAlvosGirados, bounds: { ...QUARTEL_BOUNDS, outline: VILA_OUTLINE.map((p) => p.slice()) },
    dummies: treinoDummies,
    weather: {
      kind: 'snow', n: 280, fall: 3.6, wind: [-0.45, 0, -0.2], top: 16, color: 0xF7FBFF, size: 0.1,
      bounds: [-17, 26, -130, -44],
      roofs: [[-1.45, -128.6, 25.45, -120.4, 1.85]],
    },
    fall: {
      basins: [
        [-16.85, -128.7, 25.4, -44.0, -3.5], // subsolo do Pistoleiro
        [6.3, -44.0, 9.6, -31.5, -3.5],      // escada e corredor rebaixado do Pistoleiro
        [-17.0, 19.0, 17.0, 35.0, -3.5],     // subsolo da Arena X1 (Pinguela)
      ],
      cuts: [
        [-16.85, -128.7, 25.4, -44.0],
        [6.3, -44.0, 9.6, -31.5],
        [-17.0, 19.0, 17.0, 35.0],
      ],
    },
    spawns, pickups: treinoPickups([
      ['ammo', -8, 27.2, -3.5], ['ammo', 8, 26.8, -3.5], ['ammo', 0, 30.6, -3.5], ['ammo', 0, 23.6, -3.5],
      ['grenade', 8 + TDX, 23.8 + TDZ], ['grenade', 16 + TDX, 23.8 + TDZ], ['ammo', 24 + TDX, 23.8 + TDZ],
      ['health', -20 + TDX, 32.5 + TDZ], ['health', 34 + TDX, 32.5 + TDZ], ['ammo', -28 + TDX, 24.5 + TDZ],
    ]),
    pinguelaSpawns: [[-13.1, 25.4], [-13.1, 28.8], [13.1, 28.6], [13.1, 25.2]],
    treinoSpawns: treinoSpawnsGirados,
    pistoleiroSpawn: [4.25, -55.2],
    pistoleiroAlvos: [
      { id: 'pist-e1', kind: 'enemy', pos: [7.85, -3.49, -69.2] },
      { id: 'pist-e2', kind: 'enemy', pos: [1.85, -3.49, -73.4] },
      { id: 'pist-c1', kind: 'civil', pos: [8.05, -3.49, -77.6] },
      { id: 'pist-e3', kind: 'enemy', pos: [1.65, -3.49, -81.8] },
      { id: 'pist-e4', kind: 'enemy', pos: [7.45, -3.49, -85.8] },
      { id: 'pist-e5', kind: 'enemy', pos: [1.55, -3.49, -89.8] },
      { id: 'pist-e6', kind: 'enemy', pos: [7.85, -3.49, -98.7] },
      { id: 'pist-e7', kind: 'enemy', pos: [14.35, -3.49, -98.7] },
      { id: 'pist-e8', kind: 'enemy', pos: [20.05, -3.49, -99] },
      { id: 'pist-c2', kind: 'civil', pos: [11.35, -3.49, -99.8] },
      { id: 'pist-e9', kind: 'enemy', pos: [24.27, -0.59, -99.4] },
      { id: 'pist-e10', kind: 'enemy', pos: [7.65, -0.59, -102.62] },
      { id: 'pist-e12', kind: 'enemy', pos: [22.25, -2.14, -106.4] },
      { id: 'pist-e13', kind: 'enemy', pos: [15.65, -0.53, -112.6] },
      { id: 'pist-e14', kind: 'enemy', pos: [21.65, 0.83, -117.8] },
      { id: 'pist-c3', kind: 'civil', pos: [5.45, 1.71, -120.6] },
      { id: 'pist-e15', kind: 'enemy', pos: [3.05, 3.06, -127.45] },
      { id: 'pist-z1', kind: 'enemy', pos: [-7.35, 1.71, -122.3] },
      { id: 'pist-z2', kind: 'enemy', pos: [-8.25, 1.71, -125.4] },
      { id: 'pist-c4', kind: 'civil', pos: [-0.75, 1.71, -126.8] },
      { id: 'pist-e16', kind: 'enemy', pos: [-3.65, 1.71, -120.9] },
      { id: 'pist-e17', kind: 'enemy', pos: [-5.75, 1.71, -126.6] },
      { id: 'pist-e18', kind: 'enemy', pos: [-10.95, -3.49, -105.2] },
      { id: 'pist-e19', kind: 'enemy', pos: [-14.95, -3.49, -99.2] },
      { id: 'pist-e20', kind: 'enemy', pos: [-10.85, -3.49, -93.2] },
      { id: 'pist-c5', kind: 'civil', pos: [-15.15, -3.49, -87.2] },
      { id: 'pist-e21', kind: 'enemy', pos: [-10.95, -3.49, -79.2] },
      { id: 'pist-e22', kind: 'enemy', pos: [-14.95, -3.49, -71.2] },
      { id: 'pist-e23', kind: 'enemy', pos: [-10.95, -3.49, -63.2] },
      { id: 'pist-e24', kind: 'enemy', pos: [-15.05, -3.49, -55.2] },
    ],
    showcase: [0, 0.4, -6], view: [0, 24, -44, Math.PI, -0.42],
  });
}
