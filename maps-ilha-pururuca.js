// ============================================================
//  Ilha Pururuca (DOC-16): mapa grande de 180 × 140 m com vulcão no centro.
//  Fonte de verdade: a planta v2 do DOC-15 (docao-mapas-kit/br-compacto/v2/planta.json),
//  exportada com exportar.py nas mesmas coordenadas (1 un. = 1 m, +X leste, +Z norte).
//  Só dados. É um mapa de teste do battle royale: NÃO tem avião, gás, paraquedas nem Gulag.
//  - heavy: true deixa o mapa fora do sorteio/rodízio; só entra quando alguém escolhe no menu.
//  - Lava e mar são decal (sem colisão e SEM dano: o jogo não tem zona de dano reaproveitável).
//  - "Arma na parede" ainda não existe no jogo: as 36 plaquinhas ARMA são só marcador visual.
//  - Penhascos e pinheiros: Kenney Nature Kit (CC0) via map.models (shared/block-models.js).
// ============================================================
import { modelBoxes, blockModel } from './shared/block-models.js';

export const ILHA_ID = 'ilha-pururuca';

export function addIlhaPururuca(MAPS, kit) {
  const { B, R, building, fin, DAY } = kit;
  const boxes = [];
  // [vulc-1] caixa — rota: base do vulcão; quem passa por baixo vê só a parede de rocha
  boxes.push(B(-28, -16, 28, 32, 5, '#6b5148'));
  // [vulc-2] caixa — cobertura: terraço intermediário, a rocha tapa quem está embaixo
  boxes.push(B(-20, -9, 20, 25, 5, '#574039', 5));
  // [vulc-3] caixa — linha de tiro: topo a 15 m vê o mapa todo (até 100 m, dentro do alcance de fuzil)
  boxes.push(B(-12, -2, 12, 18, 5, '#463632', 10));
  // [r-v-sul] rampa — rota: subida pela estrada sul, vinda do Cânion
  boxes.push(R(-4, -26, 4, -16, 0, 5, 'z', 1, '#d8c9a8'));
  // [r-v-norte] rampa — rota: subida pelo lado da Serra e da Fazendinha
  boxes.push(R(-4, 32, 4, 42, 0, 5, 'z', -1, '#d8c9a8'));
  // [r-v-e] rampa — rota: segundo lance, exposto à Fazendinha
  boxes.push(R(20, 12, 25, 20, 5, 10, 'z', 1, '#d8c9a8'));
  // [r-v-o] rampa — rota: segundo lance pelo lado oposto; quem sobe por um lado cruza o terraço pra subir o terceiro
  boxes.push(R(-25, -8, -20, 0, 5, 10, 'z', 1, '#d8c9a8'));
  // [r-v-cr-o] rampa — rota: entrada oeste da cratera (vão na mureta)
  boxes.push(R(-17, 0, -12, 8, 10, 15, 'z', 1, '#d8c9a8'));
  // [r-v-cr-l] rampa — rota: entrada leste da cratera; duas entradas evitam campear uma só
  boxes.push(R(12, 0, 17, 8, 10, 15, 'z', 1, '#d8c9a8'));
  // [cr-n] parede — cobertura: muro de 2 m acima de 15 m, protege quem disputa a estação
  boxes.push(B(-11.5, 17.5, 11.5, 18, 2, '#2a1f1d', 15));
  // [cr-s] parede — cobertura: muro de 2 m no sul da cratera (de baixo não se vê quem está dentro)
  boxes.push(B(-11.5, -2, 11.5, -1.5, 2, '#2a1f1d', 15));
  // [cr-o1] parede — cobertura: pedaço da borda ao lado do vão da rampa
  boxes.push(B(-12, -2, -11.5, 2, 2, '#2a1f1d', 15));
  // [cr-o2] parede — cobertura: pedaço maior da borda, esconde a estação de quem entra
  boxes.push(B(-12, 10, -11.5, 18, 2, '#2a1f1d', 15));
  // [cr-l1] parede — cobertura: pedaço da borda ao lado do vão da rampa
  boxes.push(B(11.5, -2, 12, 2, 2, '#2a1f1d', 15));
  // [cr-l2] parede — cobertura: pedaço maior da borda, esconde a estação de quem entra
  boxes.push(B(11.5, 10, 12, 18, 2, '#2a1f1d', 15));
  // [ilhota] caixa — loot: ilhota no meio da lava com a melhor arma; risco: pular na lava
  boxes.push(B(-1.5, 4, 1.5, 7, 0.4, '#2a1f1d', 15));
  // [pedra-l-1] caixa — rota: degrau na lava até a ilhota
  boxes.push(B(-4.4, 4.5, -2.4, 6.5, 0.4, '#2a1f1d', 15));
  // [pedra-l-2] caixa — rota: degrau na lava até a ilhota (lado oposto)
  boxes.push(B(2.4, 4.5, 4.4, 6.5, 0.4, '#2a1f1d', 15));
  // [estacao] predio — linha de tiro: ponto mais alto do mapa (15 + 7 m); estação sismográfica no topo; escada interna fecha a subida num só lugar
  boxes.push(...building(-4, 11, 4, 17, { col: { wall: '#cfc6b8', wall2: '#cfc6b8', floor: '#c8a27a', roof: '#8b5a2b', stair: '#b5793e' }, floors: 2, H: 3.5, roof: true, y0: 15,
    ops: [{ s: 'n', a: -1.3, b: 1.3 }], stairs: [{ f: 0, r: [-2, 14.6, 3.5, 16.4], axis: 'x', dir: 1 }] }));
  // [ponte-1] caixa — rota: ponte sobre o rio de lava entre o Cânion e o vulcão; ponto de emboscada
  boxes.push(B(-9, -30, 1, -26, 0.4, '#3a2b29'));
  // [ponte-2] caixa — rota: segunda ponte; linha reta de 10 m exposta à Mesa
  boxes.push(B(3, -57, 13, -53, 0.4, '#3a2b29'));
  // [serra-1] caixa — rota: base da serra
  boxes.push(B(-86, 34, -46, 62, 4, '#c9d6dd'));
  // [serra-2] caixa — cobertura: terraço, a rocha tapa quem está embaixo
  boxes.push(B(-83, 42, -57, 58, 4, '#b6c6d0', 4));
  // [serra-3] caixa — linha de tiro: pico de 12 m; vê o vulcão e a Fazendinha
  boxes.push(B(-78, 48, -66, 56, 4, '#eef4f7', 8));
  // [r-s1] rampa — rota: acesso vindo do vulcão
  boxes.push(R(-46, 40, -36, 48, 0, 4, 'x', -1, '#d8c9a8'));
  // [r-s2] rampa — rota: segundo lance, exposto ao Posto
  boxes.push(R(-65, 37, -57, 42, 4, 8, 'x', -1, '#d8c9a8'));
  // [r-s3] rampa — rota: último lance pelo lado do vulcão
  boxes.push(R(-66, 44, -61, 52, 8, 12, 'z', 1, '#d8c9a8'));
  // [posto] predio — loot: abrigo de entrada da serra com 3 armas na parede; inspirado no Posto Nevasca (só nome/clima)
  boxes.push(...building(-57, 10, -39, 22, { col: { wall: '#cfe3ee', wall2: '#cfe3ee', floor: '#c8a27a', roof: '#8b5a2b', stair: '#b5793e' }, floors: 1, H: 3.5, roof: true,
    ops: [{ s: 'e', a: 15, b: 17.6 }, { s: 's', a: -49.3, b: -46.7 }] }));
  // [celeiro] predio — linha de tiro: jirau do 2º andar vigia a lavoura e o vulcão; tábua vermelha (look fence/plank)
  boxes.push(...building(49, 44, 75, 60, { col: { wall: '#c0392b', wall2: '#c0392b', floor: '#c8a27a', roof: '#8b5a2b', stair: '#b5793e' }, floors: 2, H: 3.5, roof: true,
    ops: [{ s: 'n', a: 60, b: 64, k: 'wide' }, { s: 'w', a: 50.7, b: 53.3 }], stairs: [{ f: 0, r: [68, 52.5, 74, 54.3], axis: 'x', dir: 1 }] }));
  // [pocilga] predio — loot: primeiro abrigo vindo do vulcão, 2 armas na parede
  boxes.push(...building(34, 24, 50, 36, { col: { wall: '#f28fb0', wall2: '#f28fb0', floor: '#c8a27a', roof: '#8b5a2b', stair: '#b5793e' }, floors: 1, H: 3.5, roof: true,
    ops: [{ s: 'w', a: 28.7, b: 31.3 }, { s: 's', a: 40.7, b: 43.3 }] }));
  // [feno-1] caixa — cobertura: abaixo do olho, só protege agachado; look hay
  boxes.push(B(56, 32.8, 60, 35.2, 1.2, '#e0b84a'));
  // [feno-2] caixa — cobertura: abaixo do olho, só protege agachado; look hay
  boxes.push(B(64, 36.8, 68, 39.2, 1.2, '#e0b84a'));
  // [feno-3] caixa — cobertura: abaixo do olho, só protege agachado; look hay
  boxes.push(B(50, 40.8, 54, 43.2, 1.2, '#e0b84a'));
  // [cerca-faz] parede — cobertura: cerca baixa separa a fazenda do vulcão; dá pra pular (pulo ~1,5 m)
  boxes.push(B(46, 21.75, 86, 22.25, 1.1, '#cf9152'));
  // [mercado] predio — loot: maior concentração de armas da Vila (4 na parede); tijolo e reboco do Mercadão
  boxes.push(...building(44, -56, 68, -40, { col: { wall: '#c96f4a', wall2: '#c96f4a', floor: '#c8a27a', roof: '#8b5a2b', stair: '#b5793e' }, floors: 1, H: 3.5, roof: true,
    ops: [{ s: 'w', a: -49.3, b: -46.7, k: 'wide' }, { s: 's', a: 54.5, b: 57.5 }] }));
  // [sobrado] predio — linha de tiro: janela do 2º andar vigia a rua e o vulcão
  boxes.push(...building(71, -32, 85, -20, { col: { wall: '#e6d3b3', wall2: '#e6d3b3', floor: '#c8a27a', roof: '#8b5a2b', stair: '#b5793e' }, floors: 2, H: 3.5, roof: true,
    ops: [{ s: 'w', a: -27.3, b: -24.7 }, { s: 'n', a: 77, b: 79.6 }], stairs: [{ f: 0, r: [72, -31, 78, -29.2], axis: 'x', dir: 1 }] }));
  // [relogio] predio — orientação: marco de 10,5 m visível da Vila toda (inspirado na Clock Tower do Free Fire Bermuda); escada interna em zigue-zague
  boxes.push(...building(56, -32, 64, -24, { col: { wall: '#d9c9a8', wall2: '#d9c9a8', floor: '#c8a27a', roof: '#8b5a2b', stair: '#b5793e' }, floors: 3, H: 3.5, roof: true,
    ops: [{ s: 'n', a: 58.7, b: 61.3 }], stairs: [{ f: 0, r: [57, -31, 63, -29.2], axis: 'x', dir: 1 }, { f: 1, r: [57, -26.8, 63, -25], axis: 'x', dir: -1 }] }));
  // [casa-1] predio — loot: casinha de entrada vinda do vulcão, 1 arma
  boxes.push(...building(33, -34, 43, -26, { col: { wall: '#f0dcb4', wall2: '#f0dcb4', floor: '#c8a27a', roof: '#8b5a2b', stair: '#b5793e' }, floors: 1, H: 3.5, roof: true,
    ops: [{ s: 'w', a: -31.3, b: -28.7 }] }));
  // [casa-2] predio — loot: casa do canto SE, 1 arma; premia quem cai longe
  boxes.push(...building(77, -64, 87, -56, { col: { wall: '#d9825b', wall2: '#d9825b', floor: '#c8a27a', roof: '#8b5a2b', stair: '#b5793e' }, floors: 1, H: 3.5, roof: true,
    ops: [{ s: 's', a: 80.7, b: 83.3 }] }));
  // [carro-1] caixa — cobertura: carro na rua, abaixo do olho
  boxes.push(B(72.9, -41, 77.1, -39, 1.5, '#3f7fbf'));
  // [carro-2] caixa — cobertura: carro na rua, abaixo do olho
  boxes.push(B(41.9, -63, 46.1, -61, 1.5, '#3f7fbf'));
  // [quiosque] predio — ritmo: ponto de encontro da praia; 2 armas na parede; inspirado no Bar Cheers Noturno (só nome/clima)
  boxes.push(...building(-61, -48, -43, -36, { col: { wall: '#f6a24a', wall2: '#f6a24a', floor: '#c8a27a', roof: '#8b5a2b', stair: '#b5793e' }, floors: 1, H: 3.5, roof: true,
    ops: [{ s: 'e', a: -43.3, b: -40.7 }, { s: 's', a: -53.3, b: -50.7 }, { s: 'n', a: -53.3, b: -50.7 }] }));
  // [pier] caixa — linha de tiro: corredor reto de 18 m sobre o mar, exposto de todos os lados
  boxes.push(B(-88, -47.5, -70, -42.5, 0.9, '#a98457'));
  // [farol-1] caixa — orientação: marco de 22 m visível do mapa todo; torre em 4 caixas afunilando (não existe prop de farol)
  boxes.push(B(-66, -66, -58, -58, 8, '#f4f4f4'));
  // [farol-2] caixa — orientação: parte do Farol (mesmo marco)
  boxes.push(B(-65, -65, -59, -59, 8, '#f4f4f4', 8));
  // [farol-3] caixa — orientação: parte do Farol (mesmo marco)
  boxes.push(B(-64.2, -64.2, -59.8, -59.8, 4, '#e8e8e8', 16));
  // [farol-4] caixa — orientação: parte do Farol (mesmo marco)
  boxes.push(B(-64.2, -64.2, -59.8, -59.8, 2, '#e63946', 20));
  // [mesa] caixa — linha de tiro: planalto de 5 m, vê a Vila Rodízio, o rio de lava e a Praia
  boxes.push(B(-25, -62, -3, -48, 5, '#c98f4a'));
  // [r-mesa] rampa — rota: única subida, pelo lado da Praia
  boxes.push(R(-33, -59, -25, -51, 0, 5, 'x', 1, '#d8c9a8'));
  // [ferro] predio — ritmo: galpão entre o vulcão e a Vila, briga de perto; 4 armas na parede; inspirado no Pátio Ferrugem (nome)
  boxes.push(...building(8, -37, 28, -23, { col: { wall: '#7d8790', wall2: '#7d8790', floor: '#c8a27a', roof: '#8b5a2b', stair: '#b5793e' }, floors: 1, H: 6, roof: true,
    ops: [{ s: 'w', a: -31.5, b: -28.5, k: 'wide' }, { s: 's', a: 17, b: 19 }] }));
  // [cont-1] caixa — cobertura: container acima do olho, fecha a linha entre o Ferro-velho e o rio
  boxes.push(B(14, -45.3, 26, -42.7, 2.6, '#c4783a'));
  // [cont-2] caixa — linha de tiro: topo a 5,2 m vê o cânion todo
  boxes.push(B(14, -45.3, 26, -42.7, 2.6, '#5a626a', 2.6));
  // [r-cont] rampa — rota: subida ao primeiro container
  boxes.push(R(10, -45.3, 14, -42.7, 0, 2.6, 'x', 1, '#d8c9a8'));
  // [cont-3] caixa — cobertura: container na saída sul da Mesa
  boxes.push(B(-14, -67.3, -2, -64.7, 2.6, '#3f7fbf'));
  // ---------- chão por bioma: decal sem colisão (look de piso do map-style.js quando o visual caprichado está ligado) ----------
  const D = (cx, cz, w, d, c, look, layer = 1) => ({ t: 'decal', x0: cx - w / 2, z0: cz - d / 2, x1: cx + w / 2, z1: cz + d / 2, c, look, layer, y: 0.02 + 0.006 * layer });
  const LAVA = '#ff5a1f';
  const decals = [
    D(-60, 42, 60, 56, '#eef3f6', 'snow'), // Pico Geada (neve)
    D(60, 42, 60, 56, '#c89a5c', 'dirt'), // Fazendinha (terra)
    D(-60, -42, 60, 56, '#ead9a6', 'dirt'), // Praia do Leitão (areia)
    D(60, -42, 60, 56, '#b9ad9c', 'cobble'), // Vila Rodízio (calçamento)
    D(0, -48, 52, 44, '#c98f5a', 'dirt', 2), // Cânion Farofa (terra seca)
    D(0, 8, 64, 60, '#5c4a45', 'dirt', 2), // Cinzas do Vulcão
    D(0, 14, 6, 108, '#8a7a66', 'dirt', 3), D(0, -16, 176, 6, '#8a7a66', 'dirt', 3), // estradas N-S e L-O
    D(-81, -44, 18, 52, '#3a8fd6', null, 4), // mar (só visual: dá pra andar por cima)
    // lava (só visual, sem dano): rio em 3 trechos, 2 fendas e o lago da cratera (no topo, y = 15)
    D(-4, -28.5, 5, 23, LAVA, null, 5), D(2, -40, 17, 5, LAVA, null, 5), D(8, -55, 5, 30, LAVA, null, 5),
    D(-32, 28, 3, 14, LAVA, null, 5), D(36, -18, 3, 14, LAVA, null, 5),
    { t: 'decal', x0: -5, z0: 2.5, x1: 5, z1: 8.5, c: LAVA, layer: 5, y: 15.03 },
  ];

  // ---------- Kenney Nature Kit: penhascos da borda (1 caixa de colisão = a malha) e pinheiral ----------
  const NK = './assets/models/kenney-nature/';
  const CLIFF = NK + 'cliff_block_stone.glb', ROCK = NK + 'stone_tallA.glb', PINE = NK + 'tree_pineTallA.glb', PINE2 = NK + 'tree_pineDefaultB.glb';
  const ROCKY = { stone: '#8f969d', grass: '#f2f6fa' };
  const GREEN = { leafsDark: '#2F3A36', woodBarkDark: '#3a2a22' };
  const cliff = (x, z, sx, sy, sz) => blockModel(CLIFF, x, z, sx, sy, sz, { tint: ROCKY });
  const top = (x, z, y, s, rot) => ({ src: ROCK, x, y, z, rot, scale: s, tint: ROCKY, edges: false }); // pedra em cima do penhasco: só silhueta
  const pine = (x, z, s, src = PINE) => ({ src, x, y: 0, z, rot: (x * 7 + z * 3) % 6, scale: s, tint: GREEN, edges: false, collide: [[x - 0.4, 0, z - 0.4, x + 0.4, 3.1, z + 0.4]] });
  const models = [
    cliff(-87, 24, 5, 7, 14), cliff(-56, 67, 16, 6, 6), cliff(-38, 66, 12, 7, 6), // penhasco-1..3 (mesma caixa da planta)
    top(-87, 20, 7, 1.8, 0.6), top(-87, 28, 7, 2.2, 2.1), top(-60, 67, 6, 2, 1.2), top(-40, 66, 7, 2.2, 0.4),
    // pinheiral (planta: zona 12 × 16 m em -32, 52)
    pine(-36, 46, 5.2), pine(-31, 47.5, 5.8, PINE2), pine(-27.5, 45, 4.8), pine(-35, 52, 5.6, PINE2), pine(-29.5, 53, 5),
    pine(-36.5, 58, 4.9), pine(-31.5, 59, 5.4, PINE2), pine(-27, 57.5, 5.2),
  ];

  // ---------- armas na parede: PLACEHOLDER (plaquinha "ARMA" sem colisão; o loot de arma não existe no jogo) ----------
  // [id, x, z, y, yaw] — 36 pontos da planta, encostados na face de dentro da parede
  const PI = Math.PI;
  const ARMAS = [
    ['a-ilhota', 0, 5.5, 16.2, 0], ['a-est-1', -3.34, 13, 16.4, PI / 2], ['a-est-2', 3.34, 13, 19.9, -PI / 2], ['a-cr-1', -11.34, 14, 16.4, PI / 2],
    ['a-posto-1', -56.34, 16, 1.4, PI / 2], ['a-posto-2', -48, 21.34, 1.4, PI], ['a-posto-3', -39.66, 13, 1.4, -PI / 2],
    ['a-serra-1', -78.16, 52, 9.4, -PI / 2], ['a-serra-2', -72, 56.16, 9.4, 0],
    ['a-celeiro-1', 49.66, 50, 1.4, PI / 2], ['a-celeiro-2', 62, 59.34, 1.4, PI], ['a-celeiro-3', 74.34, 47, 1.4, -PI / 2], ['a-celeiro-4', 70, 59.34, 5, PI],
    ['a-pocilga-1', 49.34, 30, 1.4, -PI / 2], ['a-pocilga-2', 42, 24.66, 1.4, 0], ['a-silo', 82, 35, 1.4, -PI / 2],
    ['a-ferro-1', 8.66, -32, 1.4, PI / 2], ['a-ferro-2', 18, -36.34, 1.4, 0], ['a-ferro-3', 27.34, -27, 1.4, -PI / 2], ['a-ferro-4', 18, -23.66, 1.4, PI],
    ['a-cont', 20, -42.54, 1.4, 0], ['a-mesa', -14, -55, 6.4, 0],
    ['a-merc-1', 67.34, -48, 1.4, -PI / 2], ['a-merc-2', 56, -55.34, 1.4, 0], ['a-merc-3', 48, -55.34, 1.4, 0], ['a-merc-4', 62, -40.66, 1.4, PI],
    ['a-sobrado-1', 84.34, -26, 1.4, -PI / 2], ['a-sobrado-2', 78, -20.66, 4.9, PI], ['a-relogio-1', 60, -24.66, 1.4, PI], ['a-relogio-2', 60, -24.66, 8.4, PI],
    ['a-casa-1', 42.34, -30, 1.4, -PI / 2], ['a-casa-2', 86.34, -60, 1.4, -PI / 2], ['a-quiosque-1', -60.34, -42, 1.4, PI / 2], ['a-quiosque-2', -52, -47.34, 1.4, 0],
    ['a-farol', -62, -57.84, 1.4, 0], ['a-pier', -86, -45, 2.3, PI / 2],
  ];
  const signs = ARMAS.map(([id, x, z, y, rot]) => ({ t: 'sign', x, y, z, rot, w: 1.1, h: 0.45, text: 'ARMA', bg: '#f2c94c', fg: '#2a1410', armaParede: id }));

  const props = [
    { t: 'silo', x: 82, z: 30, r: 3.5, h: 12, c: '#b8c4c9' }, { t: 'silo', x: 82, z: 40, r: 3.5, h: 12, c: '#b8c4c9' },
    { t: 'keg', x: -42, z: -24, r: 1, h: 1.4, c: '#9a5b2e' }, { t: 'keg', x: -38, z: -30, r: 1, h: 1.4, c: '#9a5b2e' },
    ...decals, ...signs,
  ];

  // 20 spawns espalhados pelos 6 biomas (chão livre, fora da lava; ver test-ilha-pururuca.mjs)
  const spawns = [
    [-75, 22], [-24, 64], [-60, 28], [-82, 0], [-50, -2], [-66, -28], [-40, -62], [-50, -66], [-20, -30], [0, -58],
    [20, -62], [36, -45], [70, -66], [86, -44], [50, -8], [86, 10], [40, 62], [86, 64], [20, 50], [-12, 48],
  ];

  MAPS.push({
    id: ILHA_ID, name: 'Ilha Pururuca',
    desc: 'Mapa grande de teste do battle royale (180 × 140 m): vulcão de 3 patamares com cratera e Estação Bacon no topo, Pico Geada, Fazendinha, Vila Rodízio, Praia do Leitão e Cânion Farofa. Lava só visual.',
    heavy: true, // fora do sorteio e do rodízio: só abre quando alguém escolhe
    size: [90, 70], wallH: 4, wallColor: ['#7d7368', '#6e655b'],
    palette: DAY({ ground: '#8fb86a', tiles: ['#93bd6e', '#8ab364', 64, 10], fog: ['#8fd3ff', 90, 230] }),
    navSpacing: 2, openMax: 25, // mapa aberto de BR: o campo mais aberto (praia) fica a ~23 m de cobertura; a auditoria padrão pede 7 m
    ...fin([...boxes, ...modelBoxes(models)]), props, models,
    spawns,
    pickups: [['health', -16, 16, 10], ['ammo', 16, 16, 10], ['health', 48, 38], ['grenade', -50, 40, 4], ['ammo', -44, -32], ['health', -18, -40], ['grenade', 66, -34]],
    showcase: [0, 15, 8], view: [0, 16.6, -0.5, Math.PI, -0.05],
    // test-maps.mjs: sobe a rampa sul do vulcão (0 → 5 m) e o 2º lance oeste (5 → 10 m); "under" passa por baixo da laje do Celeiro
    test: {
      stairs: { from: [0, 0, -30], to: [0, 5, -12], level: 5 },
      roof: { from: [-22.5, 5, -12], via: [[-22.5, -0.6]], to: [-18.5, 10, -0.6], level: 10 },
      under: { from: [52, 0, 51], to: [60, 0, 51], ceil: 3.2 },
    },
  });
}
