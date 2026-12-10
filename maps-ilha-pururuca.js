// ============================================================
//  Ilha Pururuca (DOC-16 v3): mapa de teste do battle royale, 100 × 76 m (size [50, 38]).
//  Fonte de verdade: a planta v3 (docao-mapas-kit/br-compacto/v3/planta.json), exportada com
//  exportar.py nas mesmas coordenadas (1 un. = 1 m, +X leste, +Z norte). Mudou o desenho? Mude a
//  planta, gere de novo e reexporte; não edite as listas abaixo à mão.
//  Só dados. NÃO tem avião, gás, paraquedas nem Gulag.
//  - heavy: true deixa o mapa fora do sorteio/rodízio; só entra quando alguém escolhe no menu.
//  - Lava e mar são decal (sem colisão e SEM dano: o jogo não tem zona de dano reaproveitável).
//  - "Arma na parede" ainda não existe no jogo: as 36 plaquinhas ARMA são só marcador visual.
//  - Modelos GLB CC0 do Kenney (Car, Nature, Survival, Pirate e Retro Urban Kit) em cor chapada,
//    via map.models (shared/block-models.js): visual instanciado, colisão = caixas `collide`.
// ============================================================
import { modelBoxes } from './shared/block-models.js';
import { rampsToStairs } from './shared/structures.js';

export const ILHA_ID = 'ilha-pururuca';

export function addIlhaPururuca(MAPS, kit) {
  const { B, R, building, fin, DAY, rampas = false } = kit; // rampas: true = deixa as cunhas como estavam (só o teste de comparação usa)
  const boxes = [];
  // [vulc-1] caixa — rota: base do vulcão, terraço de 4-5 m em volta
  boxes.push(B(-14, -9, 14, 13, 4, '#6b5148'));
  // [vulc-2] caixa — linha de tiro: topo a 8 m vê os 4 cantos (≤ 60 m)
  boxes.push(B(-9, -5, 9, 9, 4, '#574039', 4));
  // [r-v-sul] rampa — rota: subida pela rua do sul
  boxes.push(R(-3, -17, 3, -9, 0, 4, 'z', 1, '#d8c9a8'));
  // [r-v-norte] rampa — rota: subida pelo lado da Serra e da Fazendinha
  boxes.push(R(-3, 13, 3, 21, 0, 4, 'z', -1, '#d8c9a8'));
  // [r-v-e] rampa — rota: entrada leste da cratera
  boxes.push(R(9, -1, 13, 6, 4, 8, 'z', 1, '#d8c9a8'));
  // [r-v-o] rampa — rota: entrada oeste da cratera; duas entradas evitam campear uma só
  boxes.push(R(-13, -1, -9, 6, 4, 8, 'z', 1, '#d8c9a8'));
  // [cr-n] parede — cobertura: mureta 1,6 m
  boxes.push(B(-8.5, 8.5, 8.5, 9, 1.6, '#2a1f1d', 8));
  // [cr-s] parede — cobertura: mureta 1,6 m (de baixo não se vê quem está dentro)
  boxes.push(B(-8.5, -5, 8.5, -4.5, 1.6, '#2a1f1d', 8));
  // [cr-o1] parede — cobertura: borda ao lado do vão da rampa
  boxes.push(B(-9, -4.5, -8.5, 0.5, 1.6, '#2a1f1d', 8));
  // [cr-o2] parede — cobertura: borda atrás da estação
  boxes.push(B(-9, 6.5, -8.5, 8.5, 1.6, '#2a1f1d', 8));
  // [cr-l1] parede — cobertura: borda ao lado do vão da rampa
  boxes.push(B(8.5, -4.5, 9, 0.5, 1.6, '#2a1f1d', 8));
  // [cr-l2] parede — cobertura: borda atrás da estação
  boxes.push(B(8.5, 6.5, 9, 8.5, 1.6, '#2a1f1d', 8));
  // [ilhota] caixa — loot: ilhota no meio da lava
  boxes.push(B(-1.2, -1.7, 1.2, 0.7, 0.4, '#2a1f1d', 8));
  // [pedra-l-1] caixa — rota: degrau até a ilhota
  boxes.push(B(-3.6, -1.3, -2, 0.3, 0.4, '#2a1f1d', 8));
  // [pedra-l-2] caixa — rota: degrau até a ilhota (lado oposto)
  boxes.push(B(2, -1.3, 3.6, 0.3, 0.4, '#2a1f1d', 8));
  // [estacao] predio — linha de tiro: ponto mais alto do vulcão; escada interna leva ao 2º andar
  boxes.push(...building(-3.5, 3.5, 3.5, 8.5, { col: { wall: '#cfc6b8', wall2: '#cfc6b8', floor: '#c8a27a', roof: '#8b5a2b', stair: '#b5793e' }, floors: 2, H: 3.2, roof: true, y0: 8,
    ops: [{ s: 'n', a: -1.3, b: 1.3 }], stairs: [{ f: 0, r: [-2, 6.2, 3, 8], axis: 'x', dir: 1 }] }));
  // [nav-t-sul] rota — rota: bots andam pelo terraço sul até o pé das rampas da cratera
  boxes.push({ wp: [-11.3, 4, -2] });
  boxes.push({ wp: [-11.3, 4, -3.24] });
  boxes.push({ wp: [-11.3, 4, -4.48] });
  boxes.push({ wp: [-11.3, 4, -5.72] });
  boxes.push({ wp: [-11.3, 4, -6.96] });
  boxes.push({ wp: [-11.3, 4, -8.2] });
  boxes.push({ wp: [-9.888, 4, -8.2] });
  boxes.push({ wp: [-8.475, 4, -8.2] });
  boxes.push({ wp: [-7.062, 4, -8.2] });
  boxes.push({ wp: [-5.65, 4, -8.2] });
  boxes.push({ wp: [-4.238, 4, -8.2] });
  boxes.push({ wp: [-2.825, 4, -8.2] });
  boxes.push({ wp: [-1.412, 4, -8.2] });
  boxes.push({ wp: [0, 4, -8.2] });
  boxes.push({ wp: [1.412, 4, -8.2] });
  boxes.push({ wp: [2.825, 4, -8.2] });
  boxes.push({ wp: [4.238, 4, -8.2] });
  boxes.push({ wp: [5.65, 4, -8.2] });
  boxes.push({ wp: [7.062, 4, -8.2] });
  boxes.push({ wp: [8.475, 4, -8.2] });
  boxes.push({ wp: [9.887, 4, -8.2] });
  boxes.push({ wp: [11.3, 4, -8.2] });
  boxes.push({ wp: [11.3, 4, -6.96] });
  boxes.push({ wp: [11.3, 4, -5.72] });
  boxes.push({ wp: [11.3, 4, -4.48] });
  boxes.push({ wp: [11.3, 4, -3.24] });
  boxes.push({ wp: [11.3, 4, -2] });
  // [nav-t-norte] rota — rota: bots descem da rampa norte e contornam pelo leste
  boxes.push({ wp: [-11.3, 4, 12.3] });
  boxes.push({ wp: [-9.888, 4, 12.3] });
  boxes.push({ wp: [-8.475, 4, 12.3] });
  boxes.push({ wp: [-7.062, 4, 12.3] });
  boxes.push({ wp: [-5.65, 4, 12.3] });
  boxes.push({ wp: [-4.238, 4, 12.3] });
  boxes.push({ wp: [-2.825, 4, 12.3] });
  boxes.push({ wp: [-1.412, 4, 12.3] });
  boxes.push({ wp: [0, 4, 12.3] });
  boxes.push({ wp: [1.412, 4, 12.3] });
  boxes.push({ wp: [2.825, 4, 12.3] });
  boxes.push({ wp: [4.238, 4, 12.3] });
  boxes.push({ wp: [5.65, 4, 12.3] });
  boxes.push({ wp: [7.062, 4, 12.3] });
  boxes.push({ wp: [8.475, 4, 12.3] });
  boxes.push({ wp: [9.887, 4, 12.3] });
  boxes.push({ wp: [11.3, 4, 12.3] });
  boxes.push({ wp: [12.4, 4, 11.4] });
  boxes.push({ wp: [13.5, 4, 10.5] });
  boxes.push({ wp: [13.5, 4, 9.144] });
  boxes.push({ wp: [13.5, 4, 7.789] });
  boxes.push({ wp: [13.5, 4, 6.433] });
  boxes.push({ wp: [13.5, 4, 5.078] });
  boxes.push({ wp: [13.5, 4, 3.722] });
  boxes.push({ wp: [13.5, 4, 2.367] });
  boxes.push({ wp: [13.5, 4, 1.011] });
  boxes.push({ wp: [13.5, 4, -0.344] });
  boxes.push({ wp: [13.5, 4, -1.7] });
  boxes.push({ wp: [12.25, 4, -1.8] });
  boxes.push({ wp: [11, 4, -1.9] });
  // [nav-cr-o] rota — rota: chegada da rampa oeste dentro da cratera
  boxes.push({ wp: [-11, 8, 5.6] });
  boxes.push({ wp: [-9.6, 8, 5.5] });
  boxes.push({ wp: [-8.2, 8, 5.4] });
  boxes.push({ wp: [-7.5, 8, 4.2] });
  boxes.push({ wp: [-6.8, 8, 3] });
  // [nav-cr-l] rota — rota: chegada da rampa leste dentro da cratera
  boxes.push({ wp: [11, 8, 5.6] });
  boxes.push({ wp: [9.6, 8, 5.5] });
  boxes.push({ wp: [8.2, 8, 5.4] });
  boxes.push({ wp: [7.5, 8, 4.2] });
  boxes.push({ wp: [6.8, 8, 3] });
  // [serra-1] caixa — rota: base da serra
  boxes.push(B(-49, 21, -27, 37, 3, '#c9d6dd'));
  // [serra-2] caixa — cobertura: terraço de 3 m, a rocha tapa quem está embaixo
  boxes.push(B(-46, 26, -34, 35, 3, '#b6c6d0', 3));
  // [serra-3] caixa — linha de tiro: pico de 9 m vê o vulcão e a Fazendinha
  boxes.push(B(-44, 30, -38, 34, 3, '#eef4f7', 6));
  // [r-s1] rampa — rota: acesso vindo do vulcão
  boxes.push(R(-27, 26, -21, 32, 0, 3, 'x', -1, '#d8c9a8'));
  // [r-s2] rampa — rota: segundo lance, na mesma linha da rampa de baixo (sobe direto do chão ao terraço)
  boxes.push(R(-34, 27, -29, 31, 3, 6, 'x', -1, '#d8c9a8'));
  // [r-s3] rampa — rota: último lance, termina colado no pico
  boxes.push(R(-44, 26.5, -38, 30, 6, 9, 'x', -1, '#d8c9a8'));
  // [posto] predio — loot: abrigo entre a Serra e a Praia
  boxes.push(...building(-43, 2, -33, 10, { col: { wall: '#cfe3ee', wall2: '#cfe3ee', floor: '#c8a27a', roof: '#8b5a2b', stair: '#b5793e' }, floors: 1, H: 3.2, roof: true,
    ops: [{ s: 'e', a: 4.7, b: 7.3 }, { s: 's', a: -39.3, b: -36.7 }] }));
  // [po-balcao] caixa — cobertura: balcão interno, abrigo agachado
  boxes.push(B(-38, 2.8, -35, 3.6, 1.1, '#b5793e'));
  // [celeiro] predio — linha de tiro: jirau do 2º andar vigia a lavoura e o vulcão
  boxes.push(...building(28, 24.5, 44, 35.5, { col: { wall: '#c0392b', wall2: '#c0392b', floor: '#c8a27a', roof: '#8b5a2b', stair: '#b5793e' }, floors: 2, H: 3.5, roof: true,
    ops: [{ s: 'n', a: 31, b: 35, k: 'wide' }, { s: 'w', a: 28.7, b: 31.3 }], stairs: [{ f: 0, r: [37, 33, 42.5, 34.8], axis: 'x', dir: 1 }] }));
  // [pocilga] predio — loot: primeiro abrigo vindo do vulcão
  boxes.push(...building(19, 13.5, 29, 20.5, { col: { wall: '#f28fb0', wall2: '#f28fb0', floor: '#c8a27a', roof: '#8b5a2b', stair: '#b5793e' }, floors: 1, H: 3.2, roof: true,
    ops: [{ s: 'w', a: 15.7, b: 18.3 }, { s: 's', a: 22.7, b: 25.3 }] }));
  // [po-cocho-1] caixa — cobertura: cocho baixo dentro da pocilga
  boxes.push(B(21, 14.3, 24, 14.9, 0.6, '#8b5a2b'));
  // [po-cocho-2] caixa — cobertura: segundo cocho
  boxes.push(B(25, 14.3, 28, 14.9, 0.6, '#8b5a2b'));
  // [casa-1] predio — loot: casinha de entrada vinda do vulcão
  boxes.push(...building(20, -14, 28, -8, { col: { wall: '#f0dcb4', wall2: '#f0dcb4', floor: '#c8a27a', roof: '#8b5a2b', stair: '#b5793e' }, floors: 1, H: 3.2, roof: true,
    ops: [{ s: 'w', a: -12.3, b: -9.7 }, { s: 'n', a: 25, b: 27 }] }));
  // [relogio] predio — orientação: marco de 9,6 m da Vila; escada em zigue-zague
  boxes.push(...building(30.5, -14.5, 37.5, -7.5, { col: { wall: '#d9c9a8', wall2: '#d9c9a8', floor: '#c8a27a', roof: '#8b5a2b', stair: '#b5793e' }, floors: 3, H: 3.2, roof: true,
    ops: [{ s: 'n', a: 33, b: 35 }], stairs: [{ f: 0, r: [32, -9.8, 37, -8], axis: 'x', dir: 1 }, { f: 1, r: [31, -14, 36, -12.2], axis: 'x', dir: -1 }] }));
  // [sobrado] predio — linha de tiro: janela do 2º andar vigia a rua
  boxes.push(...building(39.5, -15, 48.5, -7, { col: { wall: '#e6d3b3', wall2: '#e6d3b3', floor: '#c8a27a', roof: '#8b5a2b', stair: '#b5793e' }, floors: 2, H: 3.2, roof: true,
    ops: [{ s: 'w', a: -12.3, b: -9.7 }, { s: 'n', a: 43, b: 45 }], stairs: [{ f: 0, r: [41, -9.3, 46, -7.5], axis: 'x', dir: 1 }] }));
  // [mercado] predio — loot: maior loja da Vila
  boxes.push(...building(23, -34, 37, -24, { col: { wall: '#c96f4a', wall2: '#c96f4a', floor: '#c8a27a', roof: '#8b5a2b', stair: '#b5793e' }, floors: 1, H: 3.2, roof: true,
    ops: [{ s: 's', a: 28, b: 32, k: 'wide' }, { s: 'e', a: -30.3, b: -27.7 }] }));
  // [casa-2] predio — loot: casa do canto SE
  boxes.push(...building(40, -33, 48, -27, { col: { wall: '#d9825b', wall2: '#d9825b', floor: '#c8a27a', roof: '#8b5a2b', stair: '#b5793e' }, floors: 1, H: 3.2, roof: true,
    ops: [{ s: 's', a: 43, b: 45 }] }));
  // [c1-mesa] caixa — cobertura: mesa da casa
  boxes.push(B(22.7, -11, 24.3, -10, 0.8, '#8b5a2b'));
  // [c1-sofa] caixa — cobertura: sofá encostado na parede
  boxes.push(B(24, -13.35, 26.4, -12.45, 0.9, '#7d8790'));
  // [so-mesa] caixa — cobertura: mesa do sobrado
  boxes.push(B(40.8, -13.5, 42.4, -12.5, 0.8, '#8b5a2b'));
  // [me-gond-1] caixa — cobertura: gôndola do mercado (corredor)
  boxes.push(B(24.75, -30.95, 29.25, -30.05, 1.6, '#cfc6b8'));
  // [me-gond-2] caixa — cobertura: segunda gôndola
  boxes.push(B(30.75, -30.95, 35.25, -30.05, 1.6, '#cfc6b8'));
  // [me-gond-3] caixa — cobertura: gôndola do fundo
  boxes.push(B(27, -33.05, 33, -32.15, 1.6, '#cfc6b8'));
  // [me-caixa] caixa — cobertura: balcão do caixa
  boxes.push(B(23.8, -26.4, 26.2, -25.6, 1.1, '#b5793e'));
  // [c2-cama] caixa — cobertura: cama baixa
  boxes.push(B(40.6, -32.3, 42.6, -30.9, 0.6, '#e6d3b3'));
  // [c2-mesa] caixa — cobertura: mesa da casa
  boxes.push(B(45.5, -31, 46.9, -30, 0.8, '#8b5a2b'));
  // [mesa] caixa — linha de tiro: planalto de 3 m vê a Praia, a rua e o rio
  boxes.push(B(-15, -34, -5, -26, 3, '#c98f4a'));
  // [r-mesa] rampa — rota: única subida, pelo lado da Praia
  boxes.push(R(-20, -32, -15, -28, 0, 3, 'x', 1, '#d8c9a8'));
  // [ponte] caixa — rota: ponte da rua sobre o rio de lava
  boxes.push(B(3.5, -21, 8.5, -17, 0.4, '#3a2b29'));
  // [ferro] predio — ritmo: galpão de briga de perto entre o rio e o mercado
  boxes.push(...building(8, -34, 18, -26, { col: { wall: '#7d8790', wall2: '#7d8790', floor: '#c8a27a', roof: '#8b5a2b', stair: '#b5793e' }, floors: 1, H: 4.5, roof: true,
    ops: [{ s: 'w', a: -31.5, b: -28.5, k: 'wide' }, { s: 's', a: 12, b: 14 }] }));
  // [cont-1] caixa — cobertura: container na borda sul
  boxes.push(B(-4, -37.2, 4, -34.8, 2.4, '#c4783a'));
  // [cont-2] caixa — linha de tiro: topo a 4,8 m
  boxes.push(B(-4, -37.2, 4, -34.8, 2.4, '#5a626a', 2.4));
  // [r-cont] rampa — rota: subida ao primeiro container
  boxes.push(R(-8, -37.2, -4, -34.8, 0, 2.4, 'x', 1, '#d8c9a8'));
  // [fe-banc] caixa — cobertura: bancada de ferramentas
  boxes.push(B(15, -27.3, 17, -26.5, 1, '#5a626a'));
  // [quiosque] predio — ritmo: ponto de encontro da praia
  boxes.push(...building(-37, -27.5, -27, -20.5, { col: { wall: '#f6a24a', wall2: '#f6a24a', floor: '#c8a27a', roof: '#8b5a2b', stair: '#b5793e' }, floors: 1, H: 3.2, roof: true,
    ops: [{ s: 'e', a: -25.3, b: -22.7 }, { s: 's', a: -33.3, b: -30.7 }, { s: 'n', a: -33.3, b: -30.7 }] }));
  // [pier] caixa — linha de tiro: corredor reto sobre o mar
  boxes.push(B(-48, -29.5, -40, -26.5, 0.8, '#a98457'));
  // [farol-1] caixa — orientação: marco de 16,5 m visível do mapa todo
  boxes.push(B(-35.5, -36.5, -30.5, -31.5, 6, '#f4f4f4'));
  // [farol-2] caixa — orientação: marco de 16,5 m visível do mapa todo
  boxes.push(B(-35, -36, -31, -32, 6, '#f4f4f4', 6));
  // [farol-3] caixa — orientação: marco de 16,5 m visível do mapa todo
  boxes.push(B(-34.5, -35.5, -31.5, -32.5, 3, '#e8e8e8', 12));
  // [farol-4] caixa — orientação: marco de 16,5 m visível do mapa todo
  boxes.push(B(-34.5, -35.5, -31.5, -32.5, 1.5, '#e63946', 15));
  // [qu-balcao] caixa — cobertura: balcão do bar
  boxes.push(B(-36.4, -22, -33.6, -21.2, 1.1, '#b5793e'));
  // modelos GLB (map.models, shared/block-models.js): visual instanciado no cliente; colisão = caixas `collide` (viram caixas hide).
  const models = [
    { src: './assets/models/kenney-nature/rock_largeD.glb', x: -12, y: 4, z: 7.8, rot: 0, scale: 2.4, collide: [[-13.145, 4, 6.677, -10.855, 5.186, 8.923]] }, // [v-t1] cobertura: pedra grande ~1,5 m
    { src: './assets/models/kenney-nature/rock_tallB.glb', x: 12, y: 4, z: 7.8, rot: 0, scale: 2.4, collide: [[11.179, 4, 6.958, 12.821, 5.892, 8.642]] }, // [v-t2] cobertura: pedra alta, tapa em pé
    { src: './assets/models/kenney-survival/barrel.glb', x: 4.5, y: 4, z: -7.2, rot: 0, scale: 4, collide: [[4.068, 4, -7.632, 4.932, 5.292, -6.768]] }, // [v-t3] cobertura: barril baixo
    { src: './assets/models/kenney-survival/barrel.glb', x: 6, y: 4, z: 11, rot: 0, scale: 4, collide: [[5.568, 4, 10.568, 6.432, 5.292, 11.432]] }, // [v-t4] cobertura: barril baixo
    { src: './assets/models/kenney-nature/rock_largeD.glb', x: -6, y: 4, z: 11, rot: 0, scale: 2.2, collide: [[-7.049, 4, 9.97, -4.951, 5.087, 12.03]] }, // [v-t5] cobertura: pedra grande ~1,5 m
    { src: './assets/models/kenney-survival/box-large.glb', x: -10.5, y: 4, z: 11.5, rot: 1.571, scale: 4, collide: [[-11.4, 4, 11.068, -9.6, 4.95, 11.932]] }, // [v-t6] cobertura: caixote de carga
    { src: './assets/models/kenney-survival/box-large.glb', x: -6, y: 8, z: -2, rot: 0, scale: 4, collide: [[-6.432, 8, -2.9, -5.568, 8.95, -1.1]] }, // [v-c1] cobertura: caixote de carga
    { src: './assets/models/kenney-survival/box-large.glb', x: 6, y: 8, z: -2, rot: 0, scale: 4, collide: [[5.568, 8, -2.9, 6.432, 8.95, -1.1]] }, // [v-c2] cobertura: caixote de carga
    { src: './assets/models/kenney-survival/barrel.glb', x: -6.5, y: 8, z: 4.5, rot: 0, scale: 4, collide: [[-6.932, 8, 4.068, -6.068, 9.292, 4.932]] }, // [v-c3] cobertura: barril baixo
    { src: './assets/models/kenney-survival/barrel.glb', x: 6.5, y: 8, z: 4.5, rot: 0, scale: 4, collide: [[6.068, 8, 4.068, 6.932, 9.292, 4.932]] }, // [v-c4] cobertura: barril baixo
    { src: './assets/models/kenney-survival/box-large.glb', x: 2.2, y: 8, z: 4.9, rot: 1.571, scale: 4, collide: [[1.3, 8, 4.468, 3.1, 8.95, 5.332]] }, // [v-e1] cobertura: caixote de carga
    { src: './assets/models/kenney-nature/rock_tallB.glb', x: -17, y: 0, z: -11, rot: 0, scale: 3, collide: [[-18.026, 0, -12.053, -15.974, 2.365, -9.947]] }, // [v-p1] cobertura: pedra alta, tapa em pé
    { src: './assets/models/kenney-nature/rock_largeD.glb', x: 15.5, y: 0, z: -12.5, rot: 0, scale: 2.8, collide: [[14.164, 0, -13.81, 16.836, 1.383, -11.19]] }, // [v-p2] cobertura: pedra grande ~1,5 m
    { src: './assets/models/kenney-nature/rock_largeA.glb', x: 17.5, y: 0, z: 9, rot: 0, scale: 3, collide: [[16.447, 0, 7.623, 18.553, 0.598, 10.377]] }, // [v-p3] cobertura: laje de pedra baixa (só agachado)
    { src: './assets/models/kenney-nature/log_large.glb', x: -17.5, y: 0, z: 3, rot: 0, scale: 3, collide: [[-18.85, 0, 2.333, -16.15, 1.054, 3.817]] }, // [v-p4] cobertura: tronco caído (agachado)
    { src: './assets/models/kenney-nature/rock_largeD.glb', x: -16.5, y: 0, z: 13, rot: 0, scale: 2.6, collide: [[-17.74, 0, 11.783, -15.26, 1.284, 14.217]] }, // [v-p5] cobertura: pedra grande ~1,5 m
    { src: './assets/models/kenney-nature/rock_smallC.glb', x: 4.5, y: 0, z: -15, rot: 0, scale: 3 }, // [v-p6] orientação: pedrinha solta
    { src: './assets/models/kenney-nature/rock_smallC.glb', x: -5, y: 0, z: 15, rot: 1.2, scale: 3 }, // [v-p7] orientação: pedrinha solta
    { src: './assets/models/kenney-nature/tree_pineTallA.glb', x: -19, y: 0, z: 26.5, rot: 0.4, scale: 4, tint: { 'leafsDark': '#2F3A36', 'woodBarkDark': '#3a2a22' }, edges: false, collide: [[-19.328, 0, 26.172, -18.672, 6.12, 26.828]] }, // [pinho-1] cobertura: pinheiro (tronco colide)
    { src: './assets/models/kenney-nature/tree_pineDefaultB.glb', x: -18.5, y: 0, z: 33.5, rot: 1.3, scale: 3.6, tint: { 'leafsDark': '#2F3A36', 'woodBarkDark': '#3a2a22' }, edges: false, collide: [[-18.808, 0, 33.192, -18.192, 5.58, 33.808]] }, // [pinho-2] cobertura: pinheiro (tronco colide)
    { src: './assets/models/kenney-nature/tree_pineTallA.glb', x: -23.5, y: 0, z: 35.5, rot: 2.2, scale: 4, tint: { 'leafsDark': '#2F3A36', 'woodBarkDark': '#3a2a22' }, edges: false, collide: [[-23.849, 0, 35.151, -23.151, 6.12, 35.849]] }, // [pinho-3] cobertura: pinheiro (tronco colide)
    { src: './assets/models/kenney-nature/tree_pineDefaultB.glb', x: -26, y: 0, z: 37, rot: 0.9, scale: 3.6, tint: { 'leafsDark': '#2F3A36', 'woodBarkDark': '#3a2a22' }, edges: false, collide: [[-26.351, 0, 36.649, -25.649, 5.58, 37.351]] }, // [pinho-4] cobertura: pinheiro (tronco colide)
    { src: './assets/models/kenney-nature/tree_pineTallA.glb', x: -46, y: 0, z: 18.5, rot: 1.7, scale: 4, tint: { 'leafsDark': '#2F3A36', 'woodBarkDark': '#3a2a22' }, edges: false, collide: [[-46.28, 0, 18.22, -45.72, 6.12, 18.78]] }, // [pinho-5] cobertura: pinheiro (tronco colide)
    { src: './assets/models/kenney-nature/tree_pineDefaultB.glb', x: -30, y: 0, z: 18.5, rot: 2.6, scale: 3.6, tint: { 'leafsDark': '#2F3A36', 'woodBarkDark': '#3a2a22' }, edges: false, collide: [[-30.343, 0, 18.157, -29.657, 5.58, 18.843]] }, // [pinho-6] cobertura: pinheiro (tronco colide)
    { src: './assets/models/kenney-nature/tree_pineTallA.glb', x: -14, y: 0, z: 36, rot: 0.2, scale: 4, tint: { 'leafsDark': '#2F3A36', 'woodBarkDark': '#3a2a22' }, edges: false, collide: [[-14.295, 0, 35.705, -13.705, 6.12, 36.295]] }, // [pinho-7] cobertura: pinheiro (tronco colide)
    { src: './assets/models/kenney-nature/rock_largeD.glb', x: -30, y: 3, z: 35, rot: 0, scale: 2.4, collide: [[-31.145, 3, 33.877, -28.855, 4.186, 36.123]] }, // [s-1] cobertura: pedra grande ~1,5 m
    { src: './assets/models/kenney-nature/log_stackLarge.glb', x: -47.5, y: 3, z: 30, rot: 0, scale: 2.6, collide: [[-48.25, 3, 29.181, -46.776, 3.741, 30.819]] }, // [s-2] cobertura: pilha de toras ~1 m
    { src: './assets/models/kenney-nature/rock_tallB.glb', x: -45.5, y: 3, z: 23, rot: 0, scale: 2.2, collide: [[-46.252, 3, 22.228, -44.748, 4.735, 23.772]] }, // [s-3] cobertura: pedra alta, tapa em pé
    { src: './assets/models/kenney-survival/box-large.glb', x: -31, y: 3, z: 23, rot: 1.571, scale: 4, collide: [[-31.9, 3, 22.568, -30.1, 3.95, 23.432]] }, // [s-4] cobertura: caixote de carga
    { src: './assets/models/kenney-nature/stone_tallA.glb', x: -43.5, y: 6, z: 34.5, rot: 0, scale: 1.6, tint: { 'stone': '#8f969d', 'grass': '#f2f6fa', '_defaultMat': '#8f969d' }, edges: false }, // [s-5] orientação: rocha da neve
    { src: './assets/models/kenney-nature/rock_tallB.glb', x: -26, y: 0, z: 20, rot: 0, scale: 2.6, collide: [[-26.889, 0, 19.087, -25.111, 2.05, 20.913]] }, // [s-6] cobertura: pedra alta, tapa em pé
    { src: './assets/models/kenney-nature/log_large.glb', x: -36, y: 0, z: 17.5, rot: 1.571, scale: 3, collide: [[-36.667, 0, 16.15, -35.182, 1.054, 18.85]] }, // [s-7] cobertura: tronco caído (agachado)
    { src: './assets/models/kenney-nature/rock_largeD.glb', x: -47, y: 0, z: 13, rot: 0, scale: 2.6, collide: [[-48.24, 0, 11.783, -45.76, 1.284, 14.217]] }, // [s-8] cobertura: pedra grande ~1,5 m
    { src: './assets/models/kenney-nature/plant_bushLarge.glb', x: -22, y: 0, z: 22, rot: 0, scale: 5, edges: false }, // [s-9] cobertura: moita (esconde, não para tiro)
    { src: './assets/models/kenney-nature/plant_bushDetailed.glb', x: -33, y: 0, z: 15.5, rot: 0, scale: 4, edges: false }, // [s-10] cobertura: arbusto (esconde, não para tiro)
    { src: './assets/models/kenney-nature/stump_old.glb', x: -41, y: 0, z: 18.5, rot: 0, scale: 3 }, // [s-11] orientação: toco de árvore
    { src: './assets/models/kenney-survival/box-large.glb', x: -41.5, y: 0, z: 8, rot: 1.571, scale: 4, collide: [[-42.4, 0, 7.568, -40.6, 0.95, 8.432]] }, // [po-1] cobertura: caixote de carga
    { src: './assets/models/kenney-survival/barrel.glb', x: -41.8, y: 0, z: 3.4, rot: 0, scale: 4, collide: [[-42.232, 0, 2.968, -41.368, 1.292, 3.832]] }, // [po-2] cobertura: barril baixo
    { src: './assets/models/kenney-survival/barrel.glb', x: -40.6, y: 0, z: 3.4, rot: 0, scale: 4, collide: [[-41.032, 0, 2.968, -40.168, 1.292, 3.832]] }, // [po-3] cobertura: barril baixo
    { src: './assets/models/kenney-car/truck.glb', x: -27.8, y: 0, z: -1, rot: 1.571, scale: 1.7, tint: { 'e86146': '#9a5b3a', '3fa77a': '#7d6a4a', 'ffd430': '#8a7a5a', 'e85040': '#8f4a32', '3fa87a': '#6f6a52' }, collide: [[-30.225, 0, -2.211, -25.46, 1.216, 0.211], [-28.971, 1.216, -1.994, -26.965, 2.099, -0.006]] }, // [w-picape] cobertura: picape parada no meio do oeste, quebra a linha Praia–Serra (GLB instanciado no lugar do caminhão-prop, mais leve)
    { src: './assets/models/kenney-car/sedan.glb', x: -23.4, y: 0, z: -1.3, rot: 1.571, scale: 1.6, tint: { 'e86146': '#9a5b3a', '3fa77a': '#7d6a4a', 'ffd430': '#8a7a5a', 'e85040': '#8f4a32', '3fa87a': '#6f6a52' }, collide: [[-25.378, 0, -2.44, -21.502, 1.144, -0.16], [-24.358, 1.144, -2.236, -22.726, 1.976, -0.364]] }, // [w-sedan] cobertura: carro atrás da picape, mesma linha
    { src: './assets/models/kenney-nature/rock_tallB.glb', x: -30, y: 0, z: 11, rot: 0, scale: 2.6, collide: [[-30.889, 0, 10.087, -29.111, 2.05, 11.913]] }, // [w-1] cobertura: pedra alta, tapa em pé
    { src: './assets/models/kenney-nature/rock_largeD.glb', x: -46, y: 0, z: -5, rot: 0, scale: 2.6, collide: [[-47.24, 0, -6.217, -44.76, 1.284, -3.783]] }, // [w-2] cobertura: pedra grande ~1,5 m
    { src: './assets/models/kenney-nature/log_stackLarge.glb', x: -20, y: 0, z: 6, rot: 0, scale: 3.2, collide: [[-20.923, 0, 4.992, -19.109, 0.912, 7.008]] }, // [w-3] cobertura: pilha de toras ~1 m
    { src: './assets/models/kenney-survival/signpost.glb', x: -23, y: 0, z: 9, rot: 0, scale: 4 }, // [w-4] orientação: placa de direção
    { src: './assets/models/kenney-nature/plant_bushLarge.glb', x: -34, y: 0, z: -3, rot: 0, scale: 5, edges: false }, // [w-5] cobertura: moita (esconde, não para tiro)
    { src: './assets/models/kenney-nature/plant_bushDetailed.glb', x: -42, y: 0, z: -9, rot: 0, scale: 4, edges: false }, // [w-6] cobertura: arbusto (esconde, não para tiro)
    { src: './assets/models/kenney-survival/barrel.glb', x: -32.5, y: 0, z: 1, rot: 0, scale: 4, collide: [[-32.932, 0, 0.568, -32.068, 1.292, 1.432]] }, // [w-7] cobertura: barril baixo
    { src: './assets/models/kenney-car/tractor.glb', x: 31.6, y: 0, z: 31, rot: 0, scale: 1.6, collide: [[30.582, 0, 29.328, 32.618, 1.408, 32.672], [30.764, 1.408, 30.208, 32.436, 2.432, 31.616]] }, // [ce-trator] cobertura: trator parado
    { src: './assets/models/kenney-survival/box-large.glb', x: 36.5, y: 0, z: 27, rot: 0, scale: 4, collide: [[36.068, 0, 26.1, 36.932, 0.95, 27.9]] }, // [ce-cx] cobertura: caixote de carga
    { src: './assets/models/kenney-nature/crops_cornStageD.glb', x: 34.5, y: 0, z: 14, rot: 0, scale: 2, edges: false }, // [milho-00] cobertura: milharal (esconde, não para tiro)
    { src: './assets/models/kenney-nature/crops_cornStageD.glb', x: 34.5, y: 0, z: 16, rot: 0.7, scale: 2, edges: false }, // [milho-01] cobertura: milharal (esconde, não para tiro)
    { src: './assets/models/kenney-nature/crops_cornStageD.glb', x: 34.5, y: 0, z: 18, rot: 1.4, scale: 2, edges: false }, // [milho-02] cobertura: milharal (esconde, não para tiro)
    { src: './assets/models/kenney-nature/crops_cornStageD.glb', x: 34.5, y: 0, z: 20, rot: 2.1, scale: 2, edges: false }, // [milho-03] cobertura: milharal (esconde, não para tiro)
    { src: './assets/models/kenney-nature/crops_cornStageD.glb', x: 36.5, y: 0, z: 14, rot: 1.4, scale: 2, edges: false }, // [milho-10] cobertura: milharal (esconde, não para tiro)
    { src: './assets/models/kenney-nature/crops_cornStageD.glb', x: 36.5, y: 0, z: 16, rot: 2.1, scale: 2, edges: false }, // [milho-11] cobertura: milharal (esconde, não para tiro)
    { src: './assets/models/kenney-nature/crops_cornStageD.glb', x: 36.5, y: 0, z: 18, rot: 2.8, scale: 2, edges: false }, // [milho-12] cobertura: milharal (esconde, não para tiro)
    { src: './assets/models/kenney-nature/crops_cornStageD.glb', x: 36.5, y: 0, z: 20, rot: 3.5, scale: 2, edges: false }, // [milho-13] cobertura: milharal (esconde, não para tiro)
    { src: './assets/models/kenney-nature/crops_cornStageD.glb', x: 38.5, y: 0, z: 14, rot: 2.8, scale: 2, edges: false }, // [milho-20] cobertura: milharal (esconde, não para tiro)
    { src: './assets/models/kenney-nature/crops_cornStageD.glb', x: 38.5, y: 0, z: 16, rot: 3.5, scale: 2, edges: false }, // [milho-21] cobertura: milharal (esconde, não para tiro)
    { src: './assets/models/kenney-nature/crops_cornStageD.glb', x: 38.5, y: 0, z: 18, rot: 4.2, scale: 2, edges: false }, // [milho-22] cobertura: milharal (esconde, não para tiro)
    { src: './assets/models/kenney-nature/crops_cornStageD.glb', x: 38.5, y: 0, z: 20, rot: 4.9, scale: 2, edges: false }, // [milho-23] cobertura: milharal (esconde, não para tiro)
    { src: './assets/models/kenney-nature/crops_cornStageD.glb', x: 40.5, y: 0, z: 14, rot: 4.2, scale: 2, edges: false }, // [milho-30] cobertura: milharal (esconde, não para tiro)
    { src: './assets/models/kenney-nature/crops_cornStageD.glb', x: 40.5, y: 0, z: 16, rot: 4.9, scale: 2, edges: false }, // [milho-31] cobertura: milharal (esconde, não para tiro)
    { src: './assets/models/kenney-nature/crops_cornStageD.glb', x: 40.5, y: 0, z: 18, rot: 5.6, scale: 2, edges: false }, // [milho-32] cobertura: milharal (esconde, não para tiro)
    { src: './assets/models/kenney-nature/crops_cornStageD.glb', x: 40.5, y: 0, z: 20, rot: 6.3, scale: 2, edges: false }, // [milho-33] cobertura: milharal (esconde, não para tiro)
    { src: './assets/models/kenney-nature/crops_cornStageD.glb', x: 42.5, y: 0, z: 14, rot: 5.6, scale: 2, edges: false }, // [milho-40] cobertura: milharal (esconde, não para tiro)
    { src: './assets/models/kenney-nature/crops_cornStageD.glb', x: 42.5, y: 0, z: 16, rot: 6.3, scale: 2, edges: false }, // [milho-41] cobertura: milharal (esconde, não para tiro)
    { src: './assets/models/kenney-nature/crops_cornStageD.glb', x: 42.5, y: 0, z: 18, rot: 7, scale: 2, edges: false }, // [milho-42] cobertura: milharal (esconde, não para tiro)
    { src: './assets/models/kenney-nature/crops_cornStageD.glb', x: 42.5, y: 0, z: 20, rot: 7.7, scale: 2, edges: false }, // [milho-43] cobertura: milharal (esconde, não para tiro)
    { src: './assets/models/kenney-nature/fence_planks.glb', x: 21.5, y: 0, z: 12.94, rot: 0, scale: 3, collide: [[20.15, 0, 11.365, 22.85, 0.855, 11.635]] }, // [cerca-1] cobertura: cerca de tábua 0,9 m (pula)
    { src: './assets/models/kenney-nature/fence_planks.glb', x: 24.5, y: 0, z: 12.94, rot: 0, scale: 3, collide: [[23.15, 0, 11.365, 25.85, 0.855, 11.635]] }, // [cerca-2] cobertura: cerca de tábua 0,9 m (pula)
    { src: './assets/models/kenney-nature/fence_planks.glb', x: 27.5, y: 0, z: 12.94, rot: 0, scale: 3, collide: [[26.15, 0, 11.365, 28.85, 0.855, 11.635]] }, // [cerca-3] cobertura: cerca de tábua 0,9 m (pula)
    { src: './assets/models/kenney-nature/fence_planks.glb', x: 30.5, y: 0, z: 12.94, rot: 0, scale: 3, collide: [[29.15, 0, 11.365, 31.85, 0.855, 11.635]] }, // [cerca-4] cobertura: cerca de tábua 0,9 m (pula)
    { src: './assets/models/kenney-nature/fence_planks.glb', x: 37.5, y: 0, z: 12.94, rot: 0, scale: 3, collide: [[36.15, 0, 11.365, 38.85, 0.855, 11.635]] }, // [cerca-5] cobertura: cerca de tábua 0,9 m (pula)
    { src: './assets/models/kenney-nature/fence_planks.glb', x: 40.5, y: 0, z: 12.94, rot: 0, scale: 3, collide: [[39.15, 0, 11.365, 41.85, 0.855, 11.635]] }, // [cerca-6] cobertura: cerca de tábua 0,9 m (pula)
    { src: './assets/models/kenney-nature/fence_planks.glb', x: 43.5, y: 0, z: 12.94, rot: 0, scale: 3, collide: [[42.15, 0, 11.365, 44.85, 0.855, 11.635]] }, // [cerca-7] cobertura: cerca de tábua 0,9 m (pula)
    { src: './assets/models/kenney-nature/log_stackLarge.glb', x: 21.5, y: 0, z: 23.5, rot: 0, scale: 3.2, collide: [[20.577, 0, 22.492, 22.391, 0.912, 24.508]] }, // [fz-1] cobertura: pilha de toras ~1 m
    { src: './assets/models/kenney-survival/signpost.glb', x: 19.5, y: 0, z: 9.5, rot: -0.6, scale: 4 }, // [fz-2] orientação: placa de direção
    { src: './assets/models/kenney-survival/barrel.glb', x: 29.5, y: 0, z: 22.5, rot: 0, scale: 4, collide: [[29.068, 0, 22.068, 29.932, 1.292, 22.932]] }, // [fz-3] cobertura: barril baixo
    { src: './assets/models/kenney-retro-urban/pallet.glb', x: 33.5, y: 0, z: 22.5, rot: 0.3, scale: 1.3 }, // [fz-4] orientação: palete no chão
    { src: './assets/models/kenney-nature/plant_bushLarge.glb', x: 19, y: 0, z: 31, rot: 0, scale: 5, edges: false }, // [fz-5] cobertura: moita (esconde, não para tiro)
    { src: './assets/models/kenney-nature/plant_bushDetailed.glb', x: 24, y: 0, z: 35, rot: 0, scale: 4, edges: false }, // [fz-6] cobertura: arbusto (esconde, não para tiro)
    { src: './assets/models/kenney-car/sedan.glb', x: -4.5, y: 0, z: 28, rot: 0, scale: 1.6, tint: { 'e86146': '#9a5b3a', '3fa77a': '#7d6a4a', 'ffd430': '#8a7a5a', 'e85040': '#8f4a32', '3fa87a': '#6f6a52' }, collide: [[-5.64, 0, 26.022, -3.36, 1.144, 29.898], [-5.436, 1.144, 27.042, -3.564, 1.976, 28.674]] }, // [n-car-1] cobertura: carro parado na estrada norte
    { src: './assets/models/kenney-car/suv.glb', x: 5, y: 0, z: 33, rot: 0, scale: 1.6, tint: { 'e86146': '#9a5b3a', '3fa77a': '#7d6a4a', 'ffd430': '#8a7a5a', 'e85040': '#8f4a32', '3fa87a': '#6f6a52' }, collide: [[3.86, 0, 30.948, 6.14, 1.144, 35.052], [4.064, 1.144, 32.028, 5.936, 1.976, 33.756]] }, // [n-suv] cobertura: SUV enferrujada na estrada norte
    { src: './assets/models/kenney-nature/rock_tallB.glb', x: -11, y: 0, z: 31, rot: 0, scale: 2.8, collide: [[-11.958, 0, 30.017, -10.042, 2.208, 31.983]] }, // [n-1] cobertura: pedra alta, tapa em pé
    { src: './assets/models/kenney-nature/log_large.glb', x: 11, y: 0, z: 25, rot: 0, scale: 3, collide: [[9.65, 0, 24.332, 12.35, 1.054, 25.817]] }, // [n-2] cobertura: tronco caído (agachado)
    { src: './assets/models/kenney-survival/barrel.glb', x: -9, y: 0, z: 23.5, rot: 0, scale: 4, collide: [[-9.432, 0, 23.068, -8.568, 1.292, 23.932]] }, // [n-3] cobertura: barril baixo
    { src: './assets/models/kenney-survival/barrel.glb', x: -8, y: 0, z: 24.6, rot: 0, scale: 4, collide: [[-8.432, 0, 24.168, -7.568, 1.292, 25.032]] }, // [n-4] cobertura: barril baixo
    { src: './assets/models/kenney-nature/rock_largeD.glb', x: 13.5, y: 0, z: 34.5, rot: 0, scale: 2.6, collide: [[12.26, 0, 33.283, 14.74, 1.284, 35.717]] }, // [n-5] cobertura: pedra grande ~1,5 m
    { src: './assets/models/kenney-nature/plant_bushLarge.glb', x: -6, y: 0, z: 35, rot: 0, scale: 5, edges: false }, // [n-6] cobertura: moita (esconde, não para tiro)
    { src: './assets/models/kenney-nature/plant_bushDetailed.glb', x: 8, y: 0, z: 22, rot: 0, scale: 4, edges: false }, // [n-7] cobertura: arbusto (esconde, não para tiro)
    { src: './assets/models/kenney-car/debris-tire.glb', x: 3, y: 0, z: 27, rot: 0.8, scale: 2.2 }, // [n-8] orientação: pneu solto (destroço), sem colisão
    { src: './assets/models/kenney-car/suv.glb', x: 45, y: 0, z: 4, rot: 3.142, scale: 1.6, tint: { 'e86146': '#9a5b3a', '3fa77a': '#7d6a4a', 'ffd430': '#8a7a5a', 'e85040': '#8f4a32', '3fa87a': '#6f6a52' }, collide: [[43.86, 0, 1.948, 46.14, 1.144, 6.052], [44.064, 1.144, 3.244, 45.936, 1.976, 4.972]] }, // [e-car] cobertura: SUV estacionada perto da borda
    { src: './assets/models/kenney-car/tractor.glb', x: 26, y: 0, z: 6, rot: 1.571, scale: 1.6, collide: [[24.328, 0, 4.982, 27.672, 1.408, 7.018], [25.208, 1.408, 5.164, 26.616, 2.432, 6.836]] }, // [e-trator] cobertura: trator na saída da fazenda
    { src: './assets/models/kenney-nature/log_large.glb', x: 21.5, y: 0, z: -3, rot: 1.571, scale: 3, collide: [[20.832, 0, -4.35, 22.317, 1.054, -1.65]] }, // [e-1] cobertura: tronco caído (agachado)
    { src: './assets/models/kenney-survival/box-large.glb', x: 41, y: 0, z: -3, rot: 0, scale: 4, collide: [[40.568, 0, -3.9, 41.432, 0.95, -2.1]] }, // [e-2] cobertura: caixote de carga
    { src: './assets/models/kenney-survival/barrel.glb', x: 42.6, y: 0, z: -3.6, rot: 0, scale: 4, collide: [[42.168, 0, -4.032, 43.032, 1.292, -3.168]] }, // [e-3] cobertura: barril baixo
    { src: './assets/models/kenney-nature/rock_largeD.glb', x: 29, y: 0, z: -4, rot: 0, scale: 2.4, collide: [[27.855, 0, -5.123, 30.145, 1.186, -2.877]] }, // [e-4] cobertura: pedra grande ~1,5 m
    { src: './assets/models/kenney-retro-urban/pallet.glb', x: 38, y: 0, z: 7.5, rot: 0.4, scale: 1.3 }, // [e-5] orientação: palete no chão
    { src: './assets/models/kenney-nature/plant_bushLarge.glb', x: 47, y: 0, z: 9, rot: 0, scale: 5, edges: false }, // [e-6] cobertura: moita (esconde, não para tiro)
    { src: './assets/models/kenney-survival/signpost.glb', x: 20, y: 0, z: 4.5, rot: 0.5, scale: 4 }, // [e-7] orientação: placa de direção
    { src: './assets/models/kenney-survival/box-large.glb', x: 36.3, y: 3.2, z: -11, rot: 0, scale: 4, collide: [[35.868, 3.2, -11.9, 36.732, 4.15, -10.1]] }, // [re-cx] cobertura: caixote de carga
    { src: './assets/models/kenney-survival/box-large.glb', x: 47.2, y: 0, z: -13, rot: 0, scale: 4, collide: [[46.768, 0, -13.9, 47.632, 0.95, -12.1]] }, // [so-cx] cobertura: caixote de carga
    { src: './assets/models/kenney-survival/box-large.glb', x: 41.4, y: 3.2, z: -12.6, rot: 0, scale: 4, collide: [[40.968, 3.2, -13.5, 41.832, 4.15, -11.7]] }, // [so-cx2] cobertura: caixote de carga
    { src: './assets/models/kenney-survival/box-large.glb', x: 35.6, y: 0, z: -26.2, rot: 1.571, scale: 4, collide: [[34.7, 0, -26.632, 36.5, 0.95, -25.768]] }, // [me-cx] cobertura: caixote de carga
    { src: './assets/models/kenney-car/sedan.glb', x: 24, y: 0, z: -19, rot: 1.571, scale: 1.6, tint: { 'e86146': '#9a5b3a', '3fa77a': '#7d6a4a', 'ffd430': '#8a7a5a', 'e85040': '#8f4a32', '3fa87a': '#6f6a52' }, collide: [[22.022, 0, -20.14, 25.898, 1.144, -17.86], [23.042, 1.144, -19.936, 24.674, 1.976, -18.064]] }, // [vi-sedan] cobertura: carro quebrado na rua
    { src: './assets/models/kenney-car/truck.glb', x: 16, y: 0, z: 29, rot: 0, scale: 1.7, tint: { 'e86146': '#9a5b3a', '3fa77a': '#7d6a4a', 'ffd430': '#8a7a5a', 'e85040': '#8f4a32', '3fa87a': '#6f6a52' }, collide: [[14.789, 0, 26.575, 17.211, 1.216, 31.34], [15.005, 1.216, 27.829, 16.994, 2.099, 29.835]] }, // [vi-picape] cobertura: picape quebrada entre o vulcão e a Fazendinha
    { src: './assets/models/kenney-retro-urban/detail-light-single.glb', x: 21, y: 0, z: -15.8, rot: 0, scale: 5, collide: [[20.75, 0, -16.05, 21.25, 4.8, -15.55]] }, // [poste-1] orientação: poste de rua (tronco colide)
    { src: './assets/models/kenney-retro-urban/detail-light-single.glb', x: 29, y: 0, z: -15.8, rot: 0, scale: 5, collide: [[28.75, 0, -16.05, 29.25, 4.8, -15.55]] }, // [poste-2] orientação: poste de rua (tronco colide)
    { src: './assets/models/kenney-retro-urban/detail-light-single.glb', x: 39, y: 0, z: -15.8, rot: 0, scale: 5, collide: [[38.75, 0, -16.05, 39.25, 4.8, -15.55]] }, // [poste-3] orientação: poste de rua (tronco colide)
    { src: './assets/models/kenney-retro-urban/detail-light-single.glb', x: 48.6, y: 0, z: -15.8, rot: 0, scale: 5, collide: [[48.35, 0, -16.05, 48.85, 4.8, -15.55]] }, // [poste-4] orientação: poste de rua (tronco colide)
    { src: './assets/models/kenney-retro-urban/detail-barrier-strong-type-a.glb', x: 47, y: 0, z: -19, rot: 1.571, scale: 3.5, collide: [[46.622, 0, -20.04, 47.378, 1.097, -17.96]] }, // [vi-bar-1] cobertura: barreira de concreto (agachado)
    { src: './assets/models/kenney-retro-urban/detail-barrier-strong-type-a.glb', x: 19.6, y: 0, z: -23, rot: 0, scale: 3.5, collide: [[18.561, 0, -23.378, 20.64, 1.097, -22.622]] }, // [vi-bar-2] cobertura: barreira de concreto (agachado)
    { src: './assets/models/kenney-retro-urban/detail-dumpster-closed.glb', x: 30, y: 0, z: -36, rot: 0, scale: 3.5, collide: [[29.055, 0, -36.796, 30.945, 1.796, -35.379]] }, // [vi-caca] cobertura: caçamba de lixo
    { src: './assets/models/kenney-car/cone.glb', x: 27, y: 0, z: -18, rot: 0, scale: 1.6 }, // [vi-cone-1] orientação: cone de obra, marca a rua
    { src: './assets/models/kenney-car/cone.glb', x: 41.5, y: 0, z: -20, rot: 0, scale: 1.6 }, // [vi-cone-2] orientação: cone de obra, marca a rua
    { src: './assets/models/kenney-car/debris-tire.glb', x: 22, y: 0, z: -21.5, rot: 1.1, scale: 2.2 }, // [vi-pneu] orientação: pneu solto (destroço), sem colisão
    { src: './assets/models/kenney-car/debris-door.glb', x: 26.5, y: 0, z: -21, rot: 0.4, scale: 1.8 }, // [vi-porta] orientação: porta de carro caída (destroço), sem colisão
    { src: './assets/models/kenney-retro-urban/pallet.glb', x: 38.5, y: 0, z: -34.5, rot: 0.2, scale: 1.3 }, // [vi-palete] orientação: palete no chão
    { src: './assets/models/kenney-survival/barrel.glb', x: 37.8, y: 0, z: -36.4, rot: 0, scale: 4, collide: [[37.368, 0, -36.832, 38.232, 1.292, -35.968]] }, // [vi-barril] cobertura: barril baixo
    { src: './assets/models/kenney-car/sedan.glb', x: 11.2, y: 0, z: -31, rot: 0, scale: 1.6, tint: { 'e86146': '#9a5b3a', '3fa77a': '#7d6a4a', 'ffd430': '#8a7a5a', 'e85040': '#8f4a32', '3fa87a': '#6f6a52' }, collide: [[10.06, 0, -32.978, 12.34, 1.144, -29.102], [10.264, 1.144, -31.958, 12.136, 1.976, -30.326]] }, // [fe-sedan] cobertura: carcaça de carro dentro do galpão
    { src: './assets/models/kenney-survival/barrel.glb', x: 16.8, y: 0, z: -32.8, rot: 0, scale: 4, collide: [[16.368, 0, -33.232, 17.232, 1.292, -32.368]] }, // [fe-b1] cobertura: barril baixo
    { src: './assets/models/kenney-survival/barrel.glb', x: 16.8, y: 0, z: -31.6, rot: 0, scale: 4, collide: [[16.368, 0, -32.032, 17.232, 1.292, -31.168]] }, // [fe-b2] cobertura: barril baixo
    { src: './assets/models/kenney-car/debris-tire.glb', x: 14, y: 0, z: -33, rot: 0.3, scale: 2.2 }, // [fe-p1] orientação: pneu solto (destroço), sem colisão
    { src: './assets/models/kenney-car/debris-tire.glb', x: 9.5, y: 0, z: -27.2, rot: 1.4, scale: 2.2 }, // [fe-p2] orientação: pneu solto (destroço), sem colisão
    { src: './assets/models/kenney-nature/cactus_tall.glb', x: -1, y: 0, z: -25, rot: 0, scale: 4, edges: false, collide: [[-1.25, 0, -25.25, -0.75, 2.8, -24.75]] }, // [d-1] cobertura: cacto do deserto (tronco colide)
    { src: './assets/models/kenney-nature/cactus_tall.glb', x: 2.5, y: 0, z: -30.5, rot: 1.2, scale: 4, edges: false, collide: [[2.176, 0, -30.824, 2.824, 2.8, -30.176]] }, // [d-2] cobertura: cacto do deserto (tronco colide)
    { src: './assets/models/kenney-nature/rock_tallB.glb', x: 0, y: 0, z: -29, rot: 0, scale: 2.6, collide: [[-0.889, 0, -29.913, 0.889, 2.05, -28.087]] }, // [d-3] cobertura: pedra alta, tapa em pé
    { src: './assets/models/kenney-nature/rock_largeD.glb', x: -17, y: 0, z: -24, rot: 0, scale: 2.6, collide: [[-18.24, 0, -25.217, -15.76, 1.284, -22.783]] }, // [d-4] cobertura: pedra grande ~1,5 m
    { src: './assets/models/kenney-retro-urban/detail-barrier-strong-type-a.glb', x: -10, y: 0, z: -23.2, rot: 0, scale: 3.5, collide: [[-11.04, 0, -23.578, -8.96, 1.097, -22.822]] }, // [d-5] cobertura: barreira de concreto (agachado)
    { src: './assets/models/kenney-car/debris-tire.glb', x: -4, y: 0, z: -33.4, rot: 2.1, scale: 2.2 }, // [d-6] orientação: pneu solto (destroço), sem colisão
    { src: './assets/models/kenney-car/suv.glb', x: -3, y: 0, z: -21.5, rot: 1.571, scale: 1.6, tint: { 'e86146': '#9a5b3a', '3fa77a': '#7d6a4a', 'ffd430': '#8a7a5a', 'e85040': '#8f4a32', '3fa87a': '#6f6a52' }, collide: [[-5.052, 0, -22.64, -0.948, 1.144, -20.36], [-3.972, 1.144, -22.436, -2.244, 1.976, -20.564]] }, // [d-7] cobertura: SUV abandonada na beira da rua
    { src: './assets/models/kenney-survival/box-large.glb', x: -12, y: 3, z: -30, rot: 0, scale: 4, collide: [[-12.432, 3, -30.9, -11.568, 3.95, -29.1]] }, // [d-8] cobertura: caixote de carga
    { src: './assets/models/kenney-survival/barrel.glb', x: -7, y: 3, z: -32.4, rot: 0, scale: 4, collide: [[-7.432, 3, -32.832, -6.568, 4.292, -31.968]] }, // [d-9] cobertura: barril baixo
    { src: './assets/models/kenney-nature/cactus_tall.glb', x: -13.5, y: 0, z: -36, rot: 0.4, scale: 4, edges: false, collide: [[-13.828, 0, -36.328, -13.172, 2.8, -35.672]] }, // [d-10] cobertura: cacto do deserto (tronco colide)
    { src: './assets/models/kenney-nature/rock_smallC.glb', x: 9.5, y: 0, z: -36, rot: 0, scale: 3 }, // [d-11] orientação: pedrinha solta
    { src: './assets/models/kenney-pirate/boat-row-large.glb', x: -44.5, y: 0, z: -17.5, rot: 0, scale: 1.2, collide: [[-45.98, 0, -19.044, -43.02, 0.969, -15.956]] }, // [pr-barco-1] cobertura: barco a remo virado na areia
    { src: './assets/models/kenney-pirate/boat-row-large.glb', x: -25, y: 0, z: -35, rot: 1.571, scale: 1.2, collide: [[-26.544, 0, -36.48, -23.456, 0.969, -33.52]] }, // [pr-barco-2] cobertura: barco a remo na areia
    { src: './assets/models/kenney-pirate/palm-straight.glb', x: -39, y: 0, z: -12, rot: 0.2, scale: 1.2, edges: false, collide: [[-39.295, 0, -12.295, -38.705, 5.052, -11.705]] }, // [coqueiro-1] orientação: coqueiro da praia (tronco colide)
    { src: './assets/models/kenney-pirate/palm-straight.glb', x: -24, y: 0, z: -13.5, rot: 1.4, scale: 1.2, edges: false, collide: [[-24.289, 0, -13.789, -23.711, 5.052, -13.211]] }, // [coqueiro-2] orientação: coqueiro da praia (tronco colide)
    { src: './assets/models/kenney-pirate/palm-straight.glb', x: -39, y: 0, z: -35, rot: 2.4, scale: 1.2, edges: false, collide: [[-39.353, 0, -35.353, -38.647, 5.052, -34.647]] }, // [coqueiro-3] orientação: coqueiro da praia (tronco colide)
    { src: './assets/models/kenney-pirate/palm-straight.glb', x: -26.5, y: 0, z: -29.5, rot: 0.9, scale: 1.2, edges: false, collide: [[-26.851, 0, -29.851, -26.149, 5.052, -29.149]] }, // [coqueiro-4] orientação: coqueiro da praia (tronco colide)
    { src: './assets/models/kenney-pirate/palm-straight.glb', x: -41, y: 0, z: -24, rot: 1.9, scale: 1.2, edges: false, collide: [[-41.317, 0, -24.317, -40.683, 5.052, -23.683]] }, // [coqueiro-5] orientação: coqueiro da praia (tronco colide)
    { src: './assets/models/kenney-nature/tent_detailedOpen.glb', x: -44, y: 0, z: -12.5, rot: 0, scale: 4, collide: [[-45.584, 0, -13.766, -42.416, 1.938, -11.354]] }, // [pr-tenda-1] cobertura: barraca de praia
    { src: './assets/models/kenney-nature/tent_detailedOpen.glb', x: -31, y: 0, z: -12.5, rot: 3.142, scale: 4, collide: [[-32.584, 0, -13.646, -29.416, 1.938, -11.234]] }, // [pr-tenda-2] cobertura: barraca de praia
    { src: './assets/models/kenney-survival/box-large.glb', x: -38.5, y: 0, z: -31, rot: 1.571, scale: 4, collide: [[-39.4, 0, -31.432, -37.6, 0.95, -30.568]] }, // [pr-cx-1] cobertura: caixote de carga
    { src: './assets/models/kenney-survival/barrel.glb', x: -37, y: 0, z: -30.4, rot: 0, scale: 4, collide: [[-37.432, 0, -30.832, -36.568, 1.292, -29.968]] }, // [pr-cx-2] cobertura: barril baixo
    { src: './assets/models/kenney-nature/rock_largeA.glb', x: -28, y: 0, z: -15.5, rot: 0, scale: 3.2, collide: [[-29.123, 0, -16.969, -26.877, 0.638, -14.031]] }, // [pr-1] cobertura: laje de pedra baixa (só agachado)
    { src: './assets/models/kenney-nature/log_large.glb', x: -36, y: 0, z: -14.5, rot: 0, scale: 3, collide: [[-37.35, 0, -15.168, -34.65, 1.054, -13.682]] }, // [pr-2] cobertura: tronco caído (agachado)
    { src: './assets/models/kenney-retro-urban/pallet.glb', x: -40.5, y: 0, z: -29.6, rot: 0.1, scale: 1.3 }, // [pr-3] orientação: palete no chão
    { src: './assets/models/kenney-survival/signpost.glb', x: -22, y: 0, z: -15.5, rot: 2.2, scale: 4 }, // [pr-4] orientação: placa de direção
    { src: './assets/models/kenney-nature/rock_largeD.glb', x: -21, y: 0, z: -9, rot: 0, scale: 2.4, collide: [[-22.145, 0, -10.123, -19.855, 1.186, -7.877]] }, // [pr-5] cobertura: pedra grande ~1,5 m
  ];
  // PLANTA_EXTRAS: o que a planta tem e o maps.js NÃO modela (loot de modo, alvos de curso, zonas, rotas). AJUSTE MANUAL no código do modo.
  // alvos[] = formato dos cursos (shared/pocilga.js:90: { id, kind:'enemy', name, x, z, y, face }).
  const PLANTA_EXTRAS = {"loot": [{"id": "a-ilhota", "item": "arma-parede", "x": 0, "z": -0.5, "y": 9.2, "yaw": 0}, {"id": "a-est-1", "item": "arma-parede", "x": -2.84, "z": 5, "y": 9.4, "yaw": 1.571}, {"id": "a-est-2", "item": "arma-parede", "x": 2.84, "z": 5, "y": 12.6, "yaw": -1.571}, {"id": "a-cr-1", "item": "arma-parede", "x": -8.34, "z": 6.5, "y": 9.4, "yaw": 1.571}, {"id": "a-posto-1", "item": "arma-parede", "x": -42.34, "z": 6, "y": 1.4, "yaw": 1.571}, {"id": "a-posto-2", "item": "arma-parede", "x": -36, "z": 9.34, "y": 1.4, "yaw": 3.142}, {"id": "a-posto-3", "item": "arma-parede", "x": -36, "z": 2.66, "y": 1.4, "yaw": 0}, {"id": "a-serra-1", "item": "arma-parede", "x": -44.16, "z": 32, "y": 7.4, "yaw": -1.571}, {"id": "a-serra-2", "item": "arma-parede", "x": -41, "z": 34.16, "y": 7.4, "yaw": 0}, {"id": "a-cel-1", "item": "arma-parede", "x": 28.66, "z": 27, "y": 1.4, "yaw": 1.571}, {"id": "a-cel-2", "item": "arma-parede", "x": 32, "z": 34.84, "y": 1.4, "yaw": 3.142}, {"id": "a-cel-3", "item": "arma-parede", "x": 43.34, "z": 28, "y": 1.4, "yaw": -1.571}, {"id": "a-cel-4", "item": "arma-parede", "x": 38, "z": 34.84, "y": 4.9, "yaw": 3.142}, {"id": "a-poc-1", "item": "arma-parede", "x": 28.34, "z": 17, "y": 1.4, "yaw": -1.571}, {"id": "a-poc-2", "item": "arma-parede", "x": 21, "z": 14.16, "y": 1.4, "yaw": 0}, {"id": "a-silo", "item": "arma-parede", "x": 47, "z": 19, "y": 1.4, "yaw": -1.571}, {"id": "a-fer-1", "item": "arma-parede", "x": 11, "z": -33.34, "y": 1.4, "yaw": 0}, {"id": "a-fer-2", "item": "arma-parede", "x": 17.34, "z": -28, "y": 1.4, "yaw": -1.571}, {"id": "a-fer-3", "item": "arma-parede", "x": 16, "z": -26.66, "y": 1.4, "yaw": 3.142}, {"id": "a-cont", "item": "arma-parede", "x": 0, "z": -34.66, "y": 1.4, "yaw": 0}, {"id": "a-mesa", "item": "arma-parede", "x": -10, "z": -26, "y": 3.8, "yaw": 0}, {"id": "a-mer-1", "item": "arma-parede", "x": 23.66, "z": -29, "y": 1.4, "yaw": 1.571}, {"id": "a-mer-2", "item": "arma-parede", "x": 34, "z": -33.34, "y": 1.4, "yaw": 0}, {"id": "a-mer-3", "item": "arma-parede", "x": 26, "z": -33.34, "y": 1.4, "yaw": 0}, {"id": "a-mer-4", "item": "arma-parede", "x": 36.34, "z": -26, "y": 1.4, "yaw": -1.571}, {"id": "a-sob-1", "item": "arma-parede", "x": 47.84, "z": -13, "y": 1.4, "yaw": -1.571}, {"id": "a-sob-2", "item": "arma-parede", "x": 42, "z": -14.34, "y": 4.6, "yaw": 0}, {"id": "a-rel-1", "item": "arma-parede", "x": 31.16, "z": -12, "y": 1.4, "yaw": 1.571}, {"id": "a-rel-2", "item": "arma-parede", "x": 36.84, "z": -10, "y": 7.8, "yaw": -1.571}, {"id": "a-casa-1", "item": "arma-parede", "x": 27.34, "z": -11, "y": 1.4, "yaw": -1.571}, {"id": "a-casa-2", "item": "arma-parede", "x": 47.34, "z": -29, "y": 1.4, "yaw": -1.571}, {"id": "a-qui-1", "item": "arma-parede", "x": -36.34, "z": -25, "y": 1.4, "yaw": 1.571}, {"id": "a-qui-2", "item": "arma-parede", "x": -29, "z": -26.84, "y": 1.4, "yaw": 0}, {"id": "a-farol", "item": "arma-parede", "x": -33, "z": -31.34, "y": 1.4, "yaw": 0}, {"id": "a-pier", "item": "arma-parede", "x": -47.6, "z": -28, "y": 2.2, "yaw": 1.571}, {"id": "a-rua", "item": "arma-parede", "x": 35, "z": -17.44, "y": 1.4, "yaw": 0}], "zonas": [], "rotas": [], "alvos": []};
  // armas na parede: PLACEHOLDER (plaquinha "ARMA" sem colisão; loot de arma não existe no jogo). Posições = loot arma-parede da planta.
  const signs = PLANTA_EXTRAS.loot.filter((l) => l.item === 'arma-parede')
    .map((l) => ({ t: 'sign', x: l.x, y: l.y, z: l.z, rot: l.yaw || 0, w: 1.1, h: 0.45, text: 'ARMA', bg: '#f2c94c', fg: '#2a1410', armaParede: l.id }));
  MAPS.push({
    id: ILHA_ID, name: 'Ilha Pururuca',
    desc: 'Mapa de teste do battle royale (100 × 76 m): vulcão de 2 patamares com cratera e Estação Bacon, Pico Geada, Fazendinha, Vila Rodízio, Praia do Leitão e o deserto do Cânion. Lava só visual.',
    heavy: true, // fora do sorteio e do rodízio: só abre quando alguém escolhe
    size: [50, 38], wallH: 4, wallColor: ['#7d7368', '#6e655b'],
    palette: DAY({ ground: '#8fb86a', tiles: ['#93bd6e', '#8ab364', 64, 10], fog: ['#8fd3ff', 70, 170] }),
    navSpacing: 2, openMax: 8, // auditoria: o ponto mais longe de cobertura (~7,6 m) fica em cima de um carro; padrão é 7 m
    ...fin([...(rampas ? boxes : rampsToStairs(boxes)), ...modelBoxes(models)]), models, // escadas de verdade (degraus de 0,3 m) no lugar das cunhas que faziam papel de escada: sobrevive a reexportar da planta
    props: [...signs, { t: 'decal', x0: -50, z0: 14, x1: -18, z1: 38, c: '#eef3f6', look: 'snow', layer: 1, y: 0.026 },
      { t: 'decal', x0: 18, z0: 12, x1: 50, z1: 38, c: '#c89a5c', look: 'dirt', layer: 1, y: 0.026 },
      { t: 'decal', x0: 18, z0: -38, x1: 50, z1: -6, c: '#b9ad9c', look: 'cobble', layer: 1, y: 0.026 },
      { t: 'decal', x0: -50, z0: -38, x1: -18, z1: -6, c: '#ead9a6', look: 'dirt', layer: 1, y: 0.026 },
      { t: 'decal', x0: -18, z0: -38, x1: 18, z1: -18, c: '#c98f5a', look: 'dirt', layer: 2, y: 0.032 },
      { t: 'decal', x0: -17, z0: -12, x1: 17, z1: 16, c: '#5c4a45', look: 'dirt', layer: 2, y: 0.032 },
      { t: 'decal', x0: -50, z0: -38, x1: -42, z1: -8, c: '#3a8fd6', layer: 4, y: 0.044 },
      { t: 'decal', x0: -43, z0: -21, x1: 51, z1: -17, c: '#8a7a66', look: 'dirt', layer: 3, y: 0.038 },
      { t: 'decal', x0: -2, z0: 19, x1: 2, z1: 39, c: '#8a7a66', look: 'dirt', layer: 3, y: 0.038 },
      { t: 'decal', x0: 4.5, z0: -38.5, x1: 7.5, z1: -7.5, c: '#ff5a1f', layer: 5, y: 0.05 },
      { t: 'decal', x0: -21, z0: 14, x1: -19, z1: 22, c: '#ff5a1f', layer: 5, y: 0.05 },
      { t: 'decal', x0: 16, z0: -5, x1: 18, z1: 3, c: '#ff5a1f', layer: 5, y: 0.05 },
      { t: 'decal', x0: -3.5, z0: -2.5, x1: 3.5, z1: 1.5, c: '#ff5a1f', layer: 5, y: 8.05 },
      { t: 'tank', x: -46, z: 0, r: 1.15, h: 2.5, c: '#c9d0d6' },
      { t: 'silo', x: 47, z: 16, r: 2.5, h: 10, c: '#b8c4c9' },
      { t: 'silo', x: 47, z: 22, r: 2.5, h: 10, c: '#b8c4c9' },
      { t: 'hay', x: 41, z: 26.6 },
      { t: 'hay', x: 41, z: 28 },
      { t: 'hay', x: 26.8, z: 19.2 },
      { t: 'hay', x: 31, z: 22.6 },
      { t: 'hay', x: 46, z: 28.6 },
      { t: 'hay', x: 35, z: 8.5 },
      { t: 'truck', x: 34, z: 2 },
      { t: 'bus', x: 35, z: -19 },
      { t: 'stall', x: 24.5, z: -22.6 },
      { t: 'stall', x: 44.5, z: -22.6 },
      { t: 'tank', x: 48, z: -24.5, r: 1.15, h: 2.5, c: '#c9d0d6' },
      { t: 'flowerbed', x: 38.5, z: -25 },
      { t: 'flowerbed', x: 29, z: -14.5 },
      { t: 'keg', x: -28.6, z: -26.4, r: 0.48, h: 1.1, c: '#9a5b2e' },
      { t: 'keg', x: -29.8, z: -26.4, r: 0.48, h: 1.1, c: '#9a5b2e' },
      { t: 'stall', x: -23.5, z: -25 }],
    spawns: [[-47.5, 24.5, 3]  /* sp-1 */, [-20, 37]  /* sp-2 */, [-48, 10]  /* sp-3 */, [-27, 14]  /* sp-4 */, [-47, -8]  /* sp-5 */, [-30, -7]  /* sp-6 */, [-47, -36]  /* sp-7 */, [-17, -36]  /* sp-8 */, [-36, -17]  /* sp-9 */, [-14, -15]  /* sp-10 */, [14, -16]  /* sp-11 */, [24, -36]  /* sp-12 */, [48, -36]  /* sp-13 */, [49, -3]  /* sp-14 */, [36, -3]  /* sp-15 */, [47, 11]  /* sp-16 */, [18, 26]  /* sp-17 */, [48, 37]  /* sp-18 */, [28, 37]  /* sp-19 */, [6, 37]  /* sp-20 */], // vazio é aceito? não confirmado (modo de queda não usa spawn de mapa)
    pickups: [['health', -6, 6.5, 8]  /* l-hp-v */, ['ammo', 6, 7.5, 8]  /* l-am-v */, ['health', 33, 26.5]  /* l-hp-f */, ['grenade', -33, 26, 3]  /* l-gr-s */, ['ammo', -36, -18]  /* l-am-p */, ['health', -10, -26.5, 3]  /* l-hp-c */, ['grenade', 42, -17.6]  /* l-gr-vi */],
    showcase: [0, 8, 2], view: [0, 9.6, -4, Math.PI, -0.05],
    // test-maps.mjs: sobe a rampa sul (0 → 4 m), o lance oeste até a cratera (4 → 8 m) e passa por baixo da laje do Celeiro
    test: {
      stairs: { from: [0, 0, -22], to: [0, 4, -8], level: 4 },
      roof: { from: [-11, 4, -3], via: [[-11, 5.6]], to: [-7.5, 8, 5.6], level: 8 },
      under: { from: [29.5, 0, 26], to: [35, 0, 26], ceil: 3.5 },
    },
  });
}
