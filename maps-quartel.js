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
export const QUARTEL_SIZE = [48, 40];
export const QUARTEL_BOUNDS = { minX: -48, maxX: 48, minZ: -40, maxZ: 40 };

// yaw de quem olha pra (dx, dz) (mesma conta do player.yaw no main.js)
const yawTo = (dx, dz) => Math.round(Math.atan2(-dx, -dz) * 1e4) / 1e4;
const r3 = (v) => Math.round(v * 1000) / 1000;
const N = [0, 1], S = [0, -1], E = [1, 0], O = [-1, 0];
const Z = (id, label, kind, x, z, radius, look) => ({ id, label, kind, pos: [x, 0, z], radius, facing: yawTo(look[0], look[1]), look: look.slice() });

// pos = onde o jogador fica pra interagir (de frente pro balcão/quadro)
export const QUARTEL_ZONES = [
  Z('coreto', 'Coreto', 'praca', 0, -6.5, 5, N),
  Z('estande', 'Estande de Tiro', 'treino', -33, 18, 5, N),
  Z('x1', 'Arena X1', 'arena', 0, 20.5, 3.5, N),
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
export const QUARTEL_ALVOS = [-40.5, -35.5, -30.5, -25.5].map((x, i) => ({ id: 'raia-' + (i + 1), pos: [x, 1.9, 33.85] }));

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

  // ---------- 2) Estande de Tiro (noroeste): 4 raias pro norte, balcão em z 20 ----------
  boxes.push(B(-43, 19.6, -23, 20.4, 1.0, C.wood));                                    // balcão
  boxes.push(B(-43.5, 37, -22.5, 38, 3, C.dirt), B(-43.5, 20.4, -43, 37, 2, C.dirt), B(-23, 20.4, -22.5, 37, 2, C.dirt)); // barranco e laterais
  for (const x of [-38, -33, -28]) boxes.push(B(x - 0.1, 20.4, x + 0.1, 33, 1.0, C.plank)); // divisórias das raias
  for (const x of [-43.2, -22.8]) boxes.push(post(x, 15.8, 3.2)); // frente: só nos cantos (o meio fica livre pra ver as raias)
  for (const x of [-43.2, -38, -28, -22.8]) boxes.push(post(x, 21, 3.2));
  boxes.push(B(-43.5, 15.5, -22.5, 21.3, 0.25, C.roof, 3.2));                          // telhado da linha de tiro
  for (const { pos: [x] } of QUARTEL_ALVOS) boxes.push(B(x - 0.1, 34, x + 0.1, 34.2, 1.2, C.wood2), B(x - 0.7, 33.9, x + 0.7, 34, 1.4, C.cream, 1.2), B(x - 0.3, 33.82, x + 0.3, 33.9, 0.6, C.target, 1.6));

  // ---------- 3) Arena X1 (norte): cercado 16 × 12 m, portão sul, arquibancada norte ----------
  boxes.push(B(-8, 33.7, 8, 34, 1.1, C.plank), B(-8, 22.3, -7.7, 33.7, 1.1, C.plank), B(7.7, 22.3, 8, 33.7, 1.1, C.plank));
  boxes.push(B(-8, 22, -1.9, 22.3, 1.1, C.plank), B(1.9, 22, 8, 22.3, 1.1, C.plank));
  boxes.push(B(-1.9, 21.8, -1.5, 22.5, 3.6, C.wood2), B(1.5, 21.8, 1.9, 22.5, 3.6, C.wood2), B(-1.9, 21.8, 1.9, 22.5, 0.4, C.wood, 3.6)); // portão
  boxes.push(B(-8, 35, 8, 36.2, 0.45, C.wood), B(-8, 36.2, 8, 37.4, 0.9, C.wood), B(-8, 37.4, 8, 38.6, 1.35, C.wood)); // arquibancada (degraus de 0,45)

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
    { t: 'decal', x0: -1.8, z0: 13, x1: 1.8, z1: 22, c: '#a8875a', look: 'dirt', y: 0.015, layer: 1 },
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
    { t: 'decal', x0: -7.7, z0: 22.3, x1: 7.7, z1: 33.7, c: '#d8b878', look: 'dirt', y: 0.02, layer: 2 }, // areia da arena
    { t: 'decal', x0: -43.5, z0: -7.5, x1: -30.5, z1: 5.5, c: '#c8a27a', look: 'woodfloor', y: 0.02, layer: 2 },   // piso da cantina
    { t: 'decal', x0: 34.5, z0: -5.5, x1: 45.5, z1: 5.5, c: '#c8a27a', look: 'woodfloor', y: 0.02, layer: 2 },     // piso do arsenal
    { t: 'decal', x0: -48, z0: -40, x1: -18, z1: -29.9, c: '#4a90c8', y: 0.03, layer: 3 },                  // lagoa (sem dano, sem colisão)
    { t: 'decal', x0: 15, z0: -38, x1: 40.5, z1: -23, c: '#c98a2b', y: 0.012, layer: 1 },                   // área do palco de bingo 25,5 × 15 m (piso marcado, sem colisão)
    { t: 'screen', name: 'bingo-telao-screen', x: 28, y: 3.8, z: -24.91, rot: Math.PI, w: 10.0, h: 4.4, bg: '#12202a', fg: '#ffd23f', text: 'BINGO', sub: 'Bingo do Docão' }, // área útil do telão do bingo, virada pro sul
    // placas (pt-BR) e telas com nome (o sistema do Quartel troca a textura)
    sign('QUARTEL DO DOCÃO', 0, 3.1, -5.15, PI, 6.5, 0.9), sign('QUARTEL DO DOCÃO', 0, 3.1, 5.15, 0, 6.5, 0.9),
    sign('ESTANDE DE TIRO', -33, 4.1, 15.62, PI, 9),
    sign('ARENA X1', 0, 4.6, 21.62, PI, 4.6, 1.1),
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
    { t: 'hay', x: -20, z: 30 }, { t: 'hay', x: -20, z: 31.4, y: 0 }, { t: 'hay', x: 11, z: 26 }, { t: 'hay', x: 22, z: 22 }, { t: 'hay', x: -18, z: -20 },
  ];

  const spawns = QUARTEL_SPAWNS.map((s) => [s.pos[0], s.pos[2]]);
  MAPS.push({
    id: QUARTEL_ID, name: 'Quartel do Docão',
    desc: 'O hub social: vila com coreto, Estande de Tiro, Arena X1, Brechó, Arsenal, Mural, Cantina, Telão e o Embarque das partidas. Sem tiro.',
    social: true, noWeapons: true, heavy: true, hub: 'quartel', maxPlayers: 3,
    size: QUARTEL_SIZE.slice(), wallH: 1.2, wallColor: ['#cf9152', '#c08345'],
    palette: DAY({ sky: '#9fd8ff', fog: ['#cfe8f2', 70, 190], ground: '#7fb35a', tiles: ['#84b85e', '#79ad54', 64, 10] }),
    style: { ground: 'grass', tiles: false, outside: '#8fc262', wall: 'fence', wallColor: ['#cf9152', '#c08345'], decor: 'farm', boxes: {
      [C.wood.slice(1)]: 'plank', [C.wood2.slice(1)]: 'wood', [C.plank.slice(1)]: 'plank', [C.roof.slice(1)]: 'plank', [C.stone.slice(1)]: 'stone',
      [C.red.slice(1)]: 'fence', [C.orange.slice(1)]: 'plaster', [C.cream.slice(1)]: 'paint', [C.dirt.slice(1)]: 'stone', [C.dark.slice(1)]: 'metal',
    } },
    // desempenho (só visual), igual à Ilha Pururuca
    shadowProxy: true, mergeProps: true, flatThin: 0.25, cheapBevel: true, mergeModelParts: true,
    navSpacing: 2,
    ...fin(boxes), models, props,
    zones: QUARTEL_ZONES, mesas: QUARTEL_MESAS, alvos: QUARTEL_ALVOS, bounds: { ...QUARTEL_BOUNDS },
    spawns, pickups: [],
    showcase: [0, 0.4, -6], view: [0, 24, -44, Math.PI, -0.42],
  });
}
