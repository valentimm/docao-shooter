// ============================================================
//  Forja de Hefesto (DOC-18): mapa-vitrine de LABORATÓRIO das estruturas complexas (shared/structures.js).
//  Não é mapa de partida de verdade: heavy (fora do sorteio/rodízio), 72 × 72 m, um vulcão só, pra testar:
//   - relevo de verdade (heightmap, topo bilinear) nas encostas, patamar, borda e cratera;
//   - escadaria de pedra em zigue-zague (degraus de verdade, a física sobe sozinha até 0,45 m);
//   - túnel de lava atravessando o vulcão (escavado no relevo) + 2 cavernas laterais que caem nele;
//   - torre-caracol no meio da cratera: sobe do túnel (0 m) à cratera (6 m) e à ponte (12 m);
//   - ponte suspensa sobre a cratera, passarela em anel em volta da borda, mirante de 2 andares com sacada;
//   - trilha de relevo no sudeste (sobe andando, sem escada) e saliências de parkour no norte (sobe pulando).
//  Lava é só decal (sem dano). O Docão é porco.
// ============================================================
import { stairs, zigzagStairs, spiralStairs, arch, tunnel, bridge, catwalk, terrain } from './shared/structures.js';

export const FORJA_ID = 'forja-hefesto';

// ---- perfil do vulcão (raio "quadrado arredondado": |x|⁴ + |z|⁴, deixa as faces quase retas pra encaixar escada) ----
export const FORJA = { rim: 12, crater: 6, terrace: 5, cx: 0, cz: 0 };
const smooth = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const rsq = (x, z) => Math.pow(x ** 4 + z ** 4, 0.25);
const PAD = [-6, 10, 6, 17]; // base plana do mirante (x0, z0, x1, z1), no alto da borda norte
function baseH(rs) {
  if (rs >= 30) return 0;
  if (rs >= 19.5) return 5 * smooth((30 - rs) / 10.5);   // sopé: sobe devagar, anda de qualquer lado
  if (rs >= 16) return 5;                                 // patamar (anel a 5 m)
  if (rs >= 14) return 5 + 7 * (16 - rs) / 2;             // paredão: 7 m em 2 m (não sobe andando)
  if (rs >= 9) return 12;                                 // borda plana (anel a 12 m)
  if (rs >= 7) return 6 + 6 * (rs - 7) / 2;               // parede de dentro da cratera
  return 6;                                               // fundo da cratera
}
export function forjaHeight(x, z) {
  if (x >= PAD[0] && x <= PAD[2] && z >= PAD[1] && z <= PAD[3]) return 12;
  const rs = rsq(x, z);
  let h = baseH(rs);
  // relevo no sopé: ondulação suave (morrinhos), some perto do patamar e da borda do mapa
  if (rs > 20 && rs < 29.5) h += 0.45 * Math.sin(x * 0.47 + 1.3) * Math.cos(z * 0.39 - 0.7) * smooth((rs - 20) / 2) * smooth((29.5 - rs) / 2);
  // trilha do sudeste: no lugar do paredão, uma encosta andável (≈ 40°) do sopé até a borda
  const ang = Math.atan2(z, x), d = Math.abs(ang - (-Math.PI / 4)), w = smooth(1.6 - d / 0.3);
  if (w > 0 && rs > 10 && rs < 24) {
    const trail = rs >= 24 ? h : rs <= 13 ? 12 : 12 - (rs - 13) * (12 - 4.6) / 11;
    h = h + (Math.max(h, trail) - h) * w;
  }
  return Math.max(0, h);
}

export function addForjaHefesto(MAPS, kit) {
  const { B, building, balcony, fin, DAY } = kit;
  const ROCK = '#5b4740', ROCK2 = '#463632', ASH = '#2e2422', DIRT = '#8a7558', GRASS = '#7c8a4a', STAIR = '#9a8f84', WOOD = '#8b5a2b', WOOD2 = '#5c3a1e', IRON = '#6f777e';
  const boxes = [];

  // ---------- 1) relevo (heightmap) ----------
  // grade de 2 m com bordas nos ímpares (−31, −29 … 31): túnel, torre, escadaria e cavernas encaixam nas células.
  const TUNNEL = [-31, -1, 31, 3, 3.2];           // túnel de lava leste–oeste (z −1..3), teto a 3,2 m
  const CAVE_N = [-9, 3, -5, 31, 2.8];            // caverna norte: cai no túnel
  const CAVE_S = [5, -31, 9, -1, 2.8];            // caverna sul: cai no túnel
  const TOWER = [-3, -7, 3, -1];                  // poço da torre-caracol (fura o relevo até o chão)
  const ZIG = [-19, -7, -13, 5];                  // escadaria zigue-zague (face oeste)
  const PARK = [7, 13, 11, 19];                   // chaminé de parkour (face norte)
  const color = (h, x, z, slope) => slope > 1.2 ? ROCK2 : h < 1.6 ? GRASS : h < 4.4 ? DIRT : h < 6.2 && Math.hypot(x, z) < 9 ? ASH : ROCK;
  boxes.push(...terrain({ x0: -31, z0: -31, x1: 31, z1: 31, cell: 2, height: forjaHeight, carve: [TUNNEL, CAVE_N, CAVE_S], cut: [TOWER, ZIG, PARK], color }));

  // ---------- 2) escadaria de pedra em zigue-zague (oeste): patamar 5 m → borda 12 m, 3 lances ----------
  // base maciça até o patamar (5 m), vazada onde o túnel passa por baixo (z −1..3: teto de 3,2 a 5 m)
  boxes.push(B(ZIG[0], ZIG[1], ZIG[2], TUNNEL[1], 5, ROCK), B(ZIG[0], TUNNEL[3], ZIG[2], ZIG[3], 5, ROCK), B(ZIG[0], TUNNEL[1], ZIG[2], TUNNEL[3], 5 - TUNNEL[4], ROCK, TUNNEL[4]));
  boxes.push(...zigzagStairs({ x: -19, z: -5, y0: 5, y1: 12, flights: 3, len: 8, width: 2, landing: 2, axis: 'z', dir: 1, inward: 1, c: STAIR, under: 'solid' }));
  boxes.push(B(-15, 3, -13, 5, 12, ROCK)); // tampa o buraco ao lado do topo do último lance (sai pro leste, na borda)

  // ---------- 3) túnel de lava (leste–oeste, chão 0 m) ----------
  boxes.push(...tunnel({ axis: 'x', a0: -29, a1: -11, at: 1, width: 3.2, h: 3.2, wall: 0.4, roofOn: false, c: ROCK2, ribEvery: 6 }));
  boxes.push(...tunnel({ axis: 'x', a0: 11, a1: 29, at: 1, width: 3.2, h: 3.2, wall: 0.4, roofOn: false, c: ROCK2, ribEvery: 6 }));
  boxes.push(...arch({ x: -10.4, z: 1, span: 3.0, h: 2.6, th: 0.6, pillar: 0.5, axis: 'z', c: IRON })); // portal de ferro: entrada do miolo
  boxes.push(...arch({ x: 10.4, z: 1, span: 3.0, h: 2.6, th: 0.6, pillar: 0.5, axis: 'z', c: IRON }));

  // ---------- 4) torre-caracol no meio da cratera: túnel (0) → cratera (6) → ponte (12) ----------
  boxes.push(...spiralStairs({ cx: 0, cz: -4, y0: 0, y1: 12, half: 2.7, core: 1.0, sides: 7, c: STAIR, cCore: ROCK2, wall: { c: IRON, th: 0.3, h: 14.4,
    doors: [
      { side: 'n', a: 0.4, b: 2.2, y: 0, h: 2.5 },    // térreo: sai no túnel (lado norte da torre)
      { side: 'w', a: -4.6, b: -3.0, y: 6, h: 2.8 },  // 6 m: fundo da cratera (oeste)
      { side: 'n', a: -2.6, b: -1.1, y: 12, h: 2.6 }, // 12 m: ponte suspensa
    ] } }));
  boxes.push({ wp: [-1.85, 0, -2.15] }, { wp: [-1.85, 0, -4] }); // térreo da torre: da porta até o pé da escada

  // ---------- 5) ponte suspensa sobre a cratera (12 m, leste–oeste, encostada na torre) ----------
  boxes.push(...bridge({ axis: 'x', a0: -10.6, a1: 10.6, at: 0.2, y: 12, width: 2.4, sag: 0.3, c: WOOD, cRail: WOOD2, gaps: [[-10.2, -8.0], [8.0, 10.2], [-3.3, 3.3]] }));

  // ---------- 6) passarela em anel em volta da borda, por dentro (12 m), cruza a ponte ----------
  boxes.push(...catwalk({ x0: -10, z0: -10, x1: 10, z1: 10, y: 12, width: 1.8, c: IRON, cRail: '#4a5258',
    openings: [{ side: 'w', a: -1.2, b: 1.6 }, { side: 'w', a: -1.2, b: 1.6, inner: true }, { side: 'e', a: -1.2, b: 1.6 }, { side: 'e', a: -1.2, b: 1.6, inner: true },
      { side: 'n', a: -2, b: 2 }, { side: 's', a: 4, b: 7 }] }));

  // ---------- 7) mirante de 2 andares com sacada (borda norte, base em 12 m) ----------
  boxes.push(...building(-4, 11, 4, 16, { col: { wall: '#cfc6b8', wall2: '#cfc6b8', floor: '#c8a27a', roof: '#8b5a2b', stair: STAIR }, floors: 2, H: 3.5, y0: 12, roof: true,
    ops: [{ s: 'n', a: -1.3, b: 1.3 }, { s: 'n', a: 2, b: 3.4, k: 'win' }, { s: 'n', a: -3.4, b: -2, k: 'win' }, { s: 's', a: -3.2, b: 2.2, f: 1, k: 'wide' }, { s: 'w', a: 12.5, b: 14.5, f: 1, k: 'win' }],
    floorHoles: { 1: [[-1.5, 14, 3.5, 15.5]] } }));
  boxes.push(...stairs({ x0: -1.5, z0: 14, x1: 3.4, z1: 15.5, y0: 12, y1: 15.5, axis: 'x', dir: 1, c: STAIR, under: 'solid' })); // escada de verdade dentro do mirante
  boxes.push(...balcony(-3, 16, 3, 17.6, 15.5, WOOD, WOOD2, 'n')); // sacada pro lado de fora (vê o sopé norte)
  boxes.push({ wp: [3.0, 15.5, 13.4] }, { wp: [-2.2, 15.5, 13.4] }, { wp: [-2.2, 15.5, 15.3] }, { wp: [-1.5, 15.5, 16.8] }, { wp: [1.5, 15.5, 16.8] }, { wp: [-2.6, 12, 14.75] }); // nós do mirante

  // ---------- 8) parkour (norte): chaminé com pilares de 1 m de diferença, sobe PULANDO do patamar até a borda ----------
  boxes.push(B(PARK[0], PARK[1], PARK[2], PARK[3], 5, ROCK));
  const PK = [[8, 18.3], [10, 17.4], [8, 16.5], [10, 15.6], [8, 14.7], [10, 13.8]];
  PK.forEach(([x, z], i) => boxes.push(B(x - 0.7, z - 0.55, x + 0.7, z + 0.55, 1 + i, '#7a6a5f', 5)));

  // ---------- 9) mirantes de pedra nas cavernas (cobertura) e rochas soltas no sopé ----------
  for (const [x, z, s, h] of [[-24, -16, 2.2, 1.4], [22, 18, 2.6, 1.8], [-14, 24, 2, 1.2], [26, -6, 2.2, 1.6], [-26, 10, 2.4, 1.3], [14, -26, 2, 1.5]])
    boxes.push(B(x - s / 2, z - s / 2, x + s / 2, z + s / 2, Math.round((forjaHeight(x, z) + h) * 100) / 100, ROCK2)); // rocha solta: topo h acima do relevo

  // ---------- lava (só visual) ----------
  const LAVA = '#ff5a1f';
  const D = (x0, z0, x1, z1, y, layer = 5) => ({ t: 'decal', x0, z0, x1, z1, c: LAVA, y, layer });
  const props = [
    D(-7, 2, 7, 6.5, 6.03), D(4, -7, 7, 2, 6.03), D(-1.5, -7.5, 3.5, -7.1, 6.03), // poças no fundo da cratera (a porta oeste da torre fica seca)
    D(-29, 1.6, -11, 2.4, 0.03), D(11, 1.6, 29, 2.4, 0.03), // canaleta de lava no meio do túnel
    { t: 'sign', x: 0, y: 2.8, z: -0.9, rot: 0, w: 2.2, h: 0.5, text: 'TORRE ↑', bg: '#2a1410', fg: '#ff9a3c' },
  ];

  const spawns = [
    [-28, -24], [28, -24], [-28, 24], [28, 24], [0, -30], [0, 30], [-30, 0], [30, 0],
    [-20, -26], [20, 26], [-26, 20], [26, -20], [7, -24], [-7, 24], [-24, 1], [24, 1],
  ];

  MAPS.push({
    id: FORJA_ID, name: 'Forja de Hefesto (Lab)',
    desc: 'Laboratório das estruturas novas: vulcão com relevo, escadaria em zigue-zague, túnel de lava, torre-caracol, ponte suspensa, passarela, mirante e cavernas. Só pra testar.',
    heavy: true, lab: true, // fora do sorteio e do rodízio: só abre quando alguém escolhe
    size: [36, 36], wallH: 4, wallColor: ['#5b4740', '#4e3c36'],
    palette: DAY({ sky: '#f4b183', fog: ['#f4b183', 60, 160], hemi: ['#ffe7d1', '#5b4740', 1.5], sun: ['#ffd2a6', 2.2], ground: '#7d8a52', tiles: ['#83905a', '#77844c', 64, 10] }),
    style: { ground: 'grass', outside: '#6f7d48', wall: 'stone', gray: 'stone', boxes: {
      [DIRT.slice(1)]: 'dirt', [GRASS.slice(1)]: 'grass', [ROCK.slice(1)]: 'stone', [ROCK2.slice(1)]: 'stone', [ASH.slice(1)]: 'stone', [STAIR.slice(1)]: 'cobble',
      [WOOD.slice(1)]: 'plank', [WOOD2.slice(1)]: 'wood', [IRON.slice(1)]: 'metal', '7a6a5f': 'stone', cfc6b8: 'plaster', c8a27a: 'woodfloor', '8b5a2b': 'plank', '4a5258': 'metal',
    } },
    // relevo com degradê por vértice (world.js): grama no sopé → terra → rocha → cinza na cratera; encosta íngreme puxa pra rocha escura
    terrainColors: { look: 'dirt', stops: [[0.2, '#86a050'], [2.2, '#9a8058'], [5.2, '#6e5446'], [11.5, '#57423b'], [12.05, '#4a3934']], steep: '#3d2f2b' },
    navSpacing: 2, openMax: 25,
    ...fin(boxes), props,
    spawns,
    pickups: [['health', 0, 1, 0], ['ammo', -17, -9, 5], ['grenade', 0, 13.5, 12], ['health', 0, 13.5, 15.5], ['ammo', 22, -22, 1.9], ['health', -7, 26], ['ammo', 7, -26]],
    showcase: [0, 12, 0], view: [-24, 15, -24, -Math.PI * 0.75, -0.25],
  });
}
