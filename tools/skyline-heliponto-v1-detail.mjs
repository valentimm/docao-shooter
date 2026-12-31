// Detalhamento arquitetônico 1:1 da Área v1 (Heliponto, Escada Norte, Fachada Oeste, Terraço Sul, Varanda Sul 1F)
// Rodada 2: paleta real fria/neutra amostrada dos frames, pedra irregular cinza sem fiadas, geometria corrigida por vista.

import { MeshCollector, wx, wz } from './skyline-heliponto-glb-builder.mjs';

const F1 = 3.90;
const H_LOUNGE = 9.20;
const H_OFFICE = 8.40;

// Paleta amostrada diretamente dos frames f_0001, f_0010, f_0065, f_0073, f_0082, f_0105, f_0108
export const V1_MATS = [
  { name: 'v1_white',         color: [0.95, 0.94, 0.92, 1.0], rough: 0.78, metal: 0.00 }, // 0: off-white limpo real
  { name: 'v1_white_warm',    color: [0.89, 0.87, 0.84, 1.0], rough: 0.82, metal: 0.00 }, // 1: branco suave/sombra
  { name: 'v1_pave_a',        color: [0.51, 0.52, 0.56, 1.0], rough: 0.86, metal: 0.00 }, // 2: piso cinza frio A
  { name: 'v1_pave_b',        color: [0.45, 0.46, 0.51, 1.0], rough: 0.88, metal: 0.00 }, // 3: piso cinza frio B
  { name: 'v1_pave_c',        color: [0.57, 0.58, 0.62, 1.0], rough: 0.84, metal: 0.00 }, // 4: piso cinza frio C
  { name: 'v1_pave_gap',      color: [0.24, 0.25, 0.29, 1.0], rough: 0.95, metal: 0.00 }, // 5: rejunte cinza escuro
  { name: 'v1_heli_pad',      color: [0.25, 0.26, 0.30, 1.0], rough: 0.85, metal: 0.00 }, // 6: disco heliponto
  { name: 'v1_heli_step',     color: [0.18, 0.19, 0.22, 1.0], rough: 0.88, metal: 0.00 }, // 7: degrau heliponto
  { name: 'v1_yellow',        color: [0.92, 0.74, 0.16, 1.0], rough: 0.55, metal: 0.00 }, // 8: amarelo H / anéis
  { name: 'v1_terracotta',    color: [0.54, 0.35, 0.26, 1.0], rough: 0.80, metal: 0.00 }, // 9: mureta terracota escada norte
  { name: 'v1_terracotta_dk', color: [0.41, 0.26, 0.19, 1.0], rough: 0.84, metal: 0.00 }, // 10: terracota sombra
  { name: 'v1_wood_cedar',    color: [0.52, 0.33, 0.19, 1.0], rough: 0.68, metal: 0.00 }, // 11: madeira ripada/veneziana
  { name: 'v1_wood_dark',     color: [0.30, 0.19, 0.12, 1.0], rough: 0.72, metal: 0.00 }, // 12: madeira escura
  { name: 'v1_wood_light',    color: [0.68, 0.49, 0.31, 1.0], rough: 0.64, metal: 0.00 }, // 13: veneziana mel iluminada
  { name: 'v1_stone_mort',    color: [0.22, 0.23, 0.27, 1.0], rough: 0.96, metal: 0.00 }, // 14: fundo/rejunte pedra cinza
  { name: 'v1_stone_1',       color: [0.35, 0.36, 0.41, 1.0], rough: 0.90, metal: 0.00 }, // 15: pedra cinza escuro
  { name: 'v1_stone_2',       color: [0.44, 0.45, 0.50, 1.0], rough: 0.88, metal: 0.00 }, // 16: pedra cinza médio-escuro
  { name: 'v1_stone_3',       color: [0.54, 0.55, 0.60, 1.0], rough: 0.86, metal: 0.00 }, // 17: pedra cinza médio
  { name: 'v1_stone_4',       color: [0.63, 0.64, 0.68, 1.0], rough: 0.84, metal: 0.00 }, // 18: pedra cinza claro
  { name: 'v1_stone_5',       color: [0.72, 0.72, 0.74, 1.0], rough: 0.82, metal: 0.00 }, // 19: pedra cinza quase branco
  { name: 'v1_dark_metal',    color: [0.15, 0.16, 0.19, 1.0], rough: 0.42, metal: 0.55 }, // 20: metal/caixilho escuro
  { name: 'v1_gold',          color: [0.80, 0.64, 0.34, 1.0], rough: 0.35, metal: 0.72 }, // 21: dourado/latão
  { name: 'v1_glass_mirror',  color: [0.22, 0.29, 0.36, 1.0], rough: 0.14, metal: 0.60 }, // 22: vidro espelhado escuro
  { name: 'v1_glass_clear',   color: [0.48, 0.60, 0.68, 0.55], rough: 0.12, metal: 0.20 }, // 23: vidro deslizante cozinha
  { name: 'v1_foliage_dk',    color: [0.16, 0.29, 0.15, 1.0], rough: 0.85, metal: 0.00 }, // 24: folhagem escura
  { name: 'v1_foliage_mid',   color: [0.24, 0.41, 0.21, 1.0], rough: 0.82, metal: 0.00 }, // 25: folhagem média
  { name: 'v1_foliage_lt',    color: [0.34, 0.51, 0.26, 1.0], rough: 0.80, metal: 0.00 }, // 26: folhagem clara
  { name: 'v1_trunk',         color: [0.34, 0.24, 0.17, 1.0], rough: 0.90, metal: 0.00 }, // 27: tronco
  { name: 'v1_soil',          color: [0.22, 0.18, 0.14, 1.0], rough: 0.95, metal: 0.00 }, // 28: terra
  { name: 'v1_rug_blue',      color: [0.24, 0.34, 0.48, 1.0], rough: 0.92, metal: 0.00 }, // 29: tapete azul
  { name: 'v1_rug_light',     color: [0.34, 0.45, 0.59, 1.0], rough: 0.90, metal: 0.00 }, // 30: listra azul clara
  { name: 'v1_cushion',       color: [0.92, 0.90, 0.86, 1.0], rough: 0.88, metal: 0.00 }, // 31: almofada off-white
  { name: 'v1_cushion_pill',  color: [0.76, 0.72, 0.67, 1.0], rough: 0.88, metal: 0.00 }, // 32: almofada decorativa
  { name: 'v1_fire',          color: [0.98, 0.58, 0.16, 1.0], rough: 0.20, metal: 0.00 }, // 33: fogo lareira
  { name: 'v1_led',           color: [0.98, 0.86, 0.62, 1.0], rough: 0.25, metal: 0.00 }, // 34: LED / arandela
  { name: 'v1_steel',         color: [0.70, 0.72, 0.75, 1.0], rough: 0.32, metal: 0.78 }, // 35: inox
  { name: 'v1_mond_gold',     color: [0.78, 0.62, 0.32, 1.0], rough: 0.50, metal: 0.25 }, // 36: Mondrian ocre
  { name: 'v1_mond_teal',     color: [0.32, 0.43, 0.48, 1.0], rough: 0.65, metal: 0.00 }, // 37: Mondrian azul-acinzentado
  { name: 'v1_mond_black',    color: [0.16, 0.17, 0.20, 1.0], rough: 0.65, metal: 0.00 }, // 38: Mondrian preto
  { name: 'v1_biruta_orange', color: [0.90, 0.42, 0.14, 1.0], rough: 0.70, metal: 0.00 }, // 39: biruta laranja
  { name: 'v1_tv_screen',     color: [0.12, 0.14, 0.18, 1.0], rough: 0.22, metal: 0.25 }, // 40: tela TV
];

const M = {
  WHITE: 0, WHITE_W: 1, PAVE_A: 2, PAVE_B: 3, PAVE_C: 4, PAVE_GAP: 5,
  HELI_PAD: 6, HELI_STEP: 7, YELLOW: 8, TERRA: 9, TERRA_DK: 10,
  CEDAR: 11, WOOD_DK: 12, WOOD_LT: 13,
  STONE_MORT: 14, STONE_1: 15, STONE_2: 16, STONE_3: 17, STONE_4: 18, STONE_5: 19,
  DARK: 20, GOLD: 21, GLASS_MIRROR: 22, GLASS_CLEAR: 23,
  FOL_DK: 24, FOL_MID: 25, FOL_LT: 26, TRUNK: 27, SOIL: 28,
  RUG_BLUE: 29, RUG_LT: 30, CUSHION: 31, CUSHION_P: 32,
  FIRE: 33, LED: 34, STEEL: 35,
  M_GOLD: 36, M_TEAL: 37, M_BLK: 38, BIRUTA: 39, TV: 40,
};

function hash(i, j, k = 0) {
  let h = (i * 374761393 + j * 668265263 + k * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

// Piso em placas de pedra cinza fria com rejunte escuro
function addTiledFloorPx(mc, x0, z0, x1, z1, yBot, yTop, tilePx = 22, gapPx = 1.0) {
  mc.addBoxPx(M.PAVE_GAP, x0, z0, x1, z1, yBot, yTop - 0.015);
  const mats = [M.PAVE_A, M.PAVE_B, M.PAVE_C];
  let ix = 0;
  for (let x = x0; x < x1 - 0.5; x += tilePx, ix++) {
    const nx = Math.min(x1, x + tilePx);
    let iz = 0;
    for (let z = z0; z < z1 - 0.5; z += tilePx, iz++) {
      const nz = Math.min(z1, z + tilePx);
      const r = hash(ix, iz, Math.round(yTop * 10));
      const mat = mats[Math.floor(r * mats.length)];
      const dy = (r - 0.5) * 0.006;
      mc.addBoxPx(mat, x + gapPx * 0.5, z + gapPx * 0.5, nx - gapPx * 0.5, nz - gapPx * 0.5, yTop - 0.025, yTop + dy);
    }
  }
}

// Pedra irregular cinza SEM FIADAS: células escalonadas com offsets X/Y independentes e tamanhos variados
function addIrregularStoneFaceX(mc, xPlane, dirX, z0px, z1px, y0, y1, seed = 1) {
  const wz0 = wz(z0px), wz1 = wz(z1px), wx0 = wx(xPlane);
  const stones = [M.STONE_1, M.STONE_2, M.STONE_3, M.STONE_4, M.STONE_5];
  const cellZ = 0.38, cellY = 0.30;
  const nZ = Math.max(1, Math.round((wz1 - wz0) / cellZ));
  const nY = Math.max(1, Math.round((y1 - y0) / cellY));
  for (let iz = 0; iz < nZ; iz++) {
    for (let iy = 0; iy < nY; iy++) {
      const r0 = hash(iz, iy, seed + 1);
      const r1 = hash(iz, iy, seed + 7);
      const r2 = hash(iz, iy, seed + 13);
      const r3 = hash(iz, iy, seed + 29);
      const r4 = hash(iz, iy, seed + 43);
      // Quebra qualquer alinhamento horizontal ou vertical deslocando centro e tamanho
      const cz = wz0 + (iz + 0.5 + (r0 - 0.5) * 0.55) * ((wz1 - wz0) / nZ);
      const cy = y0  + (iy + 0.5 + (r1 - 0.5) * 0.65) * ((y1 - y0) / nY);
      const hz = (0.11 + r2 * 0.18);
      const hy = (0.08 + r3 * 0.14);
      const za = Math.max(wz0 + 0.01, cz - hz), zb = Math.min(wz1 - 0.01, cz + hz);
      const ya = Math.max(y0  + 0.01, cy - hy), yb = Math.min(y1  - 0.01, cy + hy);
      if (zb - za < 0.05 || yb - ya < 0.04) continue;
      const depth = 0.025 + r4 * 0.045;
      const mat = stones[Math.floor(hash(iz, iy, seed + 61) * stones.length)];
      const xa = dirX > 0 ? wx0 : wx0 - depth;
      const xb = dirX > 0 ? wx0 + depth : wx0;
      mc.addBoxW(mat, xa, ya, za, xb, yb, zb);
    }
  }
}

function addIrregularStoneFaceZ(mc, zPlane, dirZ, x0px, x1px, y0, y1, seed = 100) {
  const wx0 = wx(x0px), wx1 = wx(x1px), wz0 = wz(zPlane);
  const stones = [M.STONE_1, M.STONE_2, M.STONE_3, M.STONE_4, M.STONE_5];
  const cellX = 0.38, cellY = 0.30;
  const nX = Math.max(1, Math.round((wx1 - wx0) / cellX));
  const nY = Math.max(1, Math.round((y1 - y0) / cellY));
  for (let ix = 0; ix < nX; ix++) {
    for (let iy = 0; iy < nY; iy++) {
      const r0 = hash(ix, iy, seed + 3);
      const r1 = hash(ix, iy, seed + 11);
      const r2 = hash(ix, iy, seed + 19);
      const r3 = hash(ix, iy, seed + 31);
      const r4 = hash(ix, iy, seed + 47);
      const cx = wx0 + (ix + 0.5 + (r0 - 0.5) * 0.55) * ((wx1 - wx0) / nX);
      const cy = y0  + (iy + 0.5 + (r1 - 0.5) * 0.65) * ((y1 - y0) / nY);
      const hx = (0.11 + r2 * 0.18);
      const hy = (0.08 + r3 * 0.14);
      const xa = Math.max(wx0 + 0.01, cx - hx), xb = Math.min(wx1 - 0.01, cx + hx);
      const ya = Math.max(y0  + 0.01, cy - hy), yb = Math.min(y1  - 0.01, cy + hy);
      if (xb - xa < 0.05 || yb - ya < 0.04) continue;
      const depth = 0.025 + r4 * 0.045;
      const mat = stones[Math.floor(hash(ix, iy, seed + 71) * stones.length)];
      const za = dirZ > 0 ? wz0 : wz0 - depth;
      const zb = dirZ > 0 ? wz0 + depth : wz0;
      mc.addBoxW(mat, xa, ya, za, xb, yb, zb);
    }
  }
}

function addCypressPx(mc, cx, cz, yBase, height = 3.2, potR = 0.36) {
  mc.addCylinderPx(M.DARK, cx, cz, potR / 0.07, yBase, yBase + 0.62, 12);
  mc.addCylinderPx(M.SOIL, cx, cz, (potR - 0.04) / 0.07, yBase + 0.58, yBase + 0.64, 10);
  const crownBase = yBase + 0.64;
  const tiers = [
    [0.08, 0.34, 0.36, M.FOL_DK],
    [0.24, 0.36, 0.42, M.FOL_MID],
    [0.44, 0.32, 0.42, M.FOL_DK],
    [0.64, 0.26, 0.40, M.FOL_MID],
    [0.82, 0.18, 0.34, M.FOL_LT],
    [0.95, 0.10, 0.22, M.FOL_LT],
  ];
  for (const [f, r, ry, mat] of tiers) {
    mc.addEllipsoidPx(mat, cx, crownBase + f * (height - 0.64), cz, r, ry, r, 10, 6);
  }
}

function addTopiaryPx(mc, cx, cz, yBase, potH = 0.58, rBall = 0.38) {
  mc.addCylinderPx(M.WHITE_W, cx, cz, 4.8, yBase, yBase + potH, 12);
  mc.addCylinderPx(M.SOIL, cx, cz, 4.2, yBase + potH - 0.04, yBase + potH + 0.02, 10);
  mc.addCylinderPx(M.TRUNK, cx, cz, 0.85, yBase + potH, yBase + potH + 0.35, 8);
  mc.addEllipsoidPx(M.FOL_DK,  cx, yBase + potH + 0.55, cz, rBall, rBall * 0.92, rBall, 12, 8);
  mc.addEllipsoidPx(M.FOL_MID, cx + 1.0, yBase + potH + 0.62, cz - 0.8, rBall * 0.72, rBall * 0.70, rBall * 0.72, 10, 6);
  mc.addEllipsoidPx(M.FOL_LT,  cx - 0.8, yBase + potH + 0.72, cz + 0.6, rBall * 0.55, rBall * 0.50, rBall * 0.55, 8, 6);
}

// Quadro losangular geométrico (visto nas vistas 10 e 11 na parede vertical branca da escada)
function addDiamondArtX(mc, xFace, zCenter, yCenter, halfW = 0.88, halfH = 0.96) {
  const x = wx(xFace), zc = wz(zCenter);
  // Moldura losangular escura + centro branco/dourado/madeira
  mc.addBoxW(M.DARK, x, yCenter - halfH, zc - halfW, x + 0.04, yCenter + halfH, zc + halfW);
  mc.addBoxW(M.WHITE, x + 0.04, yCenter - halfH * 0.90, zc - halfW * 0.90, x + 0.06, yCenter + halfH * 0.90, zc + halfW * 0.90);
  // Losango interno formado por 4 triângulos (usando addTri)
  const xF = x + 0.075, n = [1, 0, 0];
  const top = [xF, yCenter + halfH * 0.82, zc];
  const bot = [xF, yCenter - halfH * 0.82, zc];
  const lft = [xF, yCenter, zc - halfW * 0.82];
  const rgt = [xF, yCenter, zc + halfW * 0.82];
  const mid = [xF + 0.01, yCenter, zc];
  mc.addTri(M.M_GOLD, top, rgt, mid, n);
  mc.addTri(M.CEDAR,  rgt, bot, mid, n);
  mc.addTri(M.M_BLK,  bot, lft, mid, n);
  mc.addTri(M.M_TEAL, lft, top, mid, n);
  // Losango central branco
  const xF2 = x + 0.095;
  const t2 = [xF2, yCenter + halfH * 0.36, zc];
  const b2 = [xF2, yCenter - halfH * 0.36, zc];
  const l2 = [xF2, yCenter, zc - halfW * 0.36];
  const r2 = [xF2, yCenter, zc + halfW * 0.36];
  mc.addQuad(M.WHITE, t2, r2, b2, l2, n);
}

// Cadeira de jantar moderna (estrutura preta FINA + almofada branca clara)
function addDiningChair(mc, cx, cz, facing = 1) {
  const x = wx(cx), z = wz(cz);
  const hw = 0.24, hd = 0.23;
  // 4 pés finos pretos
  for (const dx of [-hw, hw]) {
    for (const dz of [-hd, hd]) {
      mc.addBoxW(M.DARK, x + dx - 0.02, 0.0, z + dz - 0.02, x + dx + 0.02, 0.44, z + dz + 0.02);
    }
  }
  // Travessa fina sob assento
  mc.addBoxW(M.DARK, x - hw, 0.40, z - hd, x + hw, 0.44, z + hd);
  // Almofada do assento branca/clara bem visível
  mc.addBoxW(M.CUSHION, x - hw + 0.02, 0.44, z - hd + 0.02, x + hw - 0.02, 0.54, z + hd - 0.02);
  // Encosto fino preto + almofada branca
  const bx = facing > 0 ? x - hw : x + hw;
  mc.addBoxW(M.DARK, bx - 0.02, 0.44, z - hd, bx + 0.02, 0.88, z - hd + 0.04);
  mc.addBoxW(M.DARK, bx - 0.02, 0.44, z + hd - 0.04, bx + 0.02, 0.88, z + hd);
  mc.addBoxW(M.DARK, bx - 0.02, 0.84, z - hd, bx + 0.02, 0.88, z + hd);
  const ax0 = facing > 0 ? bx + 0.02 : bx - 0.10;
  const ax1 = facing > 0 ? bx + 0.10 : bx - 0.02;
  mc.addBoxW(M.CUSHION, ax0, 0.54, z - hd + 0.03, ax1, 0.84, z + hd - 0.03);
}

export function buildV1Detail() {
  const mc = new MeshCollector(V1_MATS);

  // =========================================================================
  // 1. PISOS EXTERNOS CINZA FRIO (placas grandes no Heliponto/Terraço, menores na Varanda 1F)
  // =========================================================================
  addTiledFloorPx(mc, 295, 670, 598, 1138, -0.5, 0.0, 22, 1.0);
  addTiledFloorPx(mc, 435, 1138, 853, 1340, -0.5, 0.0, 20, 0.9);
  addTiledFloorPx(mc, 598, 1020, 853, 1158, -0.5, 0.0, 20, 0.9); // corredor coberto (sem madeira do Lounge!)
  // Varanda Sul 1F: UM único bloco contínuo de placas menores (16px = 1,12m) cinzas — sem fresta/faixa escura!
  addTiledFloorPx(mc, 666, 1024, 800, 1238, F1 - 0.25, F1 + 0.018, 16, 0.8);
  // Patamar 1F oeste (Escritório)
  addTiledFloorPx(mc, 532, 845, 598, 1025, F1 - 0.25, F1 + 0.018, 18, 0.8);
  // Degrau largo no patamar da escada norte
  mc.addBoxPx(M.PAVE_B, 436, 862, 532, 904, -0.3, 0.02);

  // =========================================================================
  // 2. DISCO DO HELIPONTO (anéis amarelos + H + luzes de balizamento)
  // =========================================================================
  mc.addCylinderPx(M.HELI_STEP, 221, 1017, 130, -0.60, 0.04, 48);
  mc.addCylinderPx(M.HELI_PAD,  221, 1017, 123,  0.04, 0.11, 48);
  mc.addRingPx(M.YELLOW, 221, 1017, 108, 115, 0.115, 0.135, 48);
  mc.addRingPx(M.YELLOW, 221, 1017,  73,  79, 0.115, 0.135, 48);
  // Letra H
  mc.addBoxPx(M.YELLOW, 188, 976, 198, 1058, 0.115, 0.14);
  mc.addBoxPx(M.YELLOW, 244, 976, 254, 1058, 0.115, 0.14);
  mc.addBoxPx(M.YELLOW, 198, 1011, 244, 1023, 0.115, 0.14);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const lx = 221 + Math.cos(a) * 127, lz = 1017 + Math.sin(a) * 127;
    mc.addCylinderPx(M.DARK, lx, lz, 2.0, 0.04, 0.15, 8);
    mc.addCylinderPx(M.LED,  lx, lz, 1.1, 0.15, 0.21, 8);
  }

  // =========================================================================
  // 3. MUROS PERIMETRAIS DO HELIPONTO + GUARDA-CORPO + GUARDA-SÓIS
  // =========================================================================
  mc.addBoxPx(M.WHITE, 295, 670, 305, 896, 0.0, 1.10);
  mc.addBoxPx(M.WHITE, 295, 670, 566, 679, 0.0, 1.10);
  mc.addBoxPx(M.WHITE, 295, 1130, 442, 1138, 0.0, 1.10);
  mc.addBoxPx(M.WHITE, 435, 1130, 444, 1340, 0.0, 1.10);
  mc.addBoxPx(M.DARK, 298, 673, 302, 894, 1.10, 1.18);
  mc.addBoxPx(M.DARK, 298, 673, 564, 676, 1.10, 1.18);
  mc.addBoxPx(M.DARK, 298, 1133, 440, 1136, 1.10, 1.18);
  mc.addBoxPx(M.DARK, 438, 1133, 441, 1338, 1.10, 1.18);

  for (const [ux, uz] of [[318, 860], [318, 835], [318, 810]]) {
    mc.addCylinderPx(M.DARK, ux, uz, 2.6, 0.0, 0.08, 10);
    mc.addCylinderPx(M.DARK, ux, uz, 0.55, 0.08, 2.45, 8);
    mc.addCylinderPx(M.WHITE_W, ux, uz, 2.1, 0.85, 2.30, 10);
  }

  // =========================================================================
  // 4. CABANA NW COM PAINÉIS MONDRIAN + JARDINEIRAS + BIRUTA
  // =========================================================================
  mc.addBoxPx(M.WHITE, 326, 703, 415, 761, 0.0, 3.30);
  mc.addBoxPx(M.DARK,  323, 700, 418, 764, 3.30, 3.60);
  mc.addBoxPx(M.WHITE, 321, 698, 420, 766, 3.60, 3.74);
  mc.addBoxPx(M.WHITE, 384, 761, 416, 769, 0.0, 0.65);
  mc.addBoxPx(M.WHITE, 317, 703, 326, 761, 0.0, 0.65);
  mc.addBoxPx(M.SOIL,  386, 762, 414, 768, 0.60, 0.67);
  for (const bx of [390, 398, 406, 412]) {
    mc.addEllipsoidPx(M.FOL_MID, bx, 0.90, 765, 0.25, 0.28, 0.22, 8, 6);
  }

  // Painéis geométricos Mondrian na face sul (z=761) e leste (x=415)
  const mondrianS = [
    [328, 355, 0.10, 1.55, M.M_GOLD],
    [357, 382, 0.10, 1.55, M.WHITE_W],
    [384, 413, 0.70, 1.95, M.M_TEAL],
    [328, 355, 1.60, 3.18, M.M_BLK],
    [357, 382, 1.60, 2.45, M.M_GOLD],
    [357, 382, 2.50, 3.18, M.M_TEAL],
    [384, 413, 2.00, 3.18, M.WHITE_W],
  ];
  for (const [xa, xb, ya, yb, mat] of mondrianS) {
    mc.addBoxPx(M.DARK, xa - 0.4, 760.8, xb + 0.4, 761.8, ya - 0.03, yb + 0.03);
    mc.addBoxPx(mat,    xa,       761.3, xb,       762.3, ya,        yb);
  }
  const mondrianE = [
    [705, 732, 0.10, 1.65, M.M_TEAL],
    [734, 759, 0.70, 1.95, M.M_GOLD],
    [705, 732, 1.70, 3.18, M.WHITE_W],
    [734, 759, 2.00, 3.18, M.M_BLK],
  ];
  for (const [za, zb, ya, yb, mat] of mondrianE) {
    mc.addBoxPx(M.DARK, 414.8, za - 0.4, 415.8, zb + 0.4, ya - 0.03, yb + 0.03);
    mc.addBoxPx(mat,    415.3, za,       416.3, zb,       ya,        yb);
  }
  mc.addCylinderPx(M.STEEL, 336, 712, 0.5, 3.74, 5.95, 8);
  mc.addBoxPx(M.BIRUTA, 336, 710, 344, 714, 5.55, 5.88);
  mc.addBoxPx(M.WHITE,  344, 710.5, 350, 713.5, 5.60, 5.83);
  mc.addBoxPx(M.BIRUTA, 350, 711, 356, 713, 5.64, 5.79);

  // =========================================================================
  // 5. JARDINEIRA DE PEDRA CINZA IRREGULAR + BONSAI (VISTA 02: x=478..522, z=754..798)
  // =========================================================================
  mc.addBoxPx(M.STONE_MORT, 478, 754, 522, 798, 0.0, 1.02);
  addIrregularStoneFaceX(mc, 478, -1, 754, 798, 0.0, 1.00, 11);
  addIrregularStoneFaceX(mc, 522,  1, 754, 798, 0.0, 1.00, 12);
  addIrregularStoneFaceZ(mc, 754, -1, 478, 522, 0.0, 1.00, 13);
  addIrregularStoneFaceZ(mc, 798,  1, 478, 522, 0.0, 1.00, 14);
  mc.addBoxPx(M.WHITE, 477, 753, 523, 799, 1.00, 1.09);
  mc.addBoxPx(M.SOIL,  482, 758, 518, 794, 1.03, 1.11);

  // Bonsai escultural centralizado em (500, 776)
  mc.addCylinderPx(M.TRUNK, 500, 776, 3.0, 1.05, 2.25, 10);
  mc.addBoxPx(M.TRUNK, 495, 773, 506, 779, 2.00, 2.38);
  mc.addBoxPx(M.TRUNK, 498, 769, 503, 783, 2.15, 2.52);
  const bonsaiPads = [
    [488, 770, 2.55, 0.85, 0.34, 0.72, M.FOL_DK],
    [511, 782, 2.68, 0.82, 0.32, 0.75, M.FOL_MID],
    [493, 786, 2.95, 0.78, 0.34, 0.68, M.FOL_DK],
    [508, 768, 3.12, 0.80, 0.34, 0.70, M.FOL_MID],
    [500, 776, 3.45, 0.98, 0.40, 0.88, M.FOL_LT],
    [501, 775, 3.80, 0.66, 0.28, 0.58, M.FOL_LT],
  ];
  for (const [cx, cz, cy, rx, ry, rz, mat] of bonsaiPads) {
    mc.addEllipsoidPx(mat, cx, cy, cz, rx, ry, rz, 12, 8);
  }
  for (const [bx, bz] of [[486, 762], [514, 762], [486, 790], [514, 790]]) {
    mc.addEllipsoidPx(M.FOL_DK, bx, 1.28, bz, 0.36, 0.22, 0.36, 8, 6);
  }

  // =========================================================================
  // 6. PÓRTICO ALTO NORTE ALINHADO AO LIMITE DO TAC MAP (z=644..704, NÃO sai fora!)
  // =========================================================================
  mc.addBoxPx(M.WHITE, 566, 644, 594, 668, 0.0, 9.20);  // pilar norte dentro do contorno!
  mc.addBoxPx(M.WHITE, 566, 644, 600, 704, 5.45, 9.20); // grande viga superior
  mc.addBoxPx(M.DARK,  565, 643, 601, 705, 9.20, 9.35);

  // =========================================================================
  // 7. FACHADA OESTE DO LOUNGE (x=598, h=9,20m, janela 1F vazada, porta térreo)
  // =========================================================================
  mc.addBoxPx(M.WHITE, 596, 698, 606, 760, 0.0, F1);
  mc.addBoxPx(M.WHITE, 596, 794, 606, 876, 0.0, F1);
  mc.addBoxPx(M.WHITE, 596, 760, 606, 794, 2.75, F1);
  mc.addBoxPx(M.DARK, 594.5, 758, 607.5, 761, 0.0, 2.82);
  mc.addBoxPx(M.DARK, 594.5, 793, 607.5, 796, 0.0, 2.82);
  mc.addBoxPx(M.DARK, 594.5, 758, 607.5, 796, 2.75, 2.88);
  mc.addBoxPx(M.DARK, 586, 762, 596, 792, 0.0, 0.03);
  for (const sz of [750, 804]) {
    mc.addBoxPx(M.DARK, 594, sz - 1.5, 596, sz + 1.5, 1.90, 2.30);
    mc.addBoxPx(M.LED,  593.5, sz - 1.0, 595, sz + 1.0, 1.96, 2.24);
  }
  // 1F Lounge fachada oeste (janela vazada sem caixilhos internos)
  mc.addBoxPx(M.WHITE, 596, 698, 606, 738, F1, H_LOUNGE);
  mc.addBoxPx(M.WHITE, 596, 816, 606, 876, F1, H_LOUNGE);
  mc.addBoxPx(M.WHITE, 596, 738, 606, 816, F1, F1 + 1.08);
  mc.addBoxPx(M.WHITE, 596, 738, 606, 816, F1 + 3.45, H_LOUNGE);
  mc.addBoxPx(M.DARK, 595, 736, 607, 738.5, F1 + 1.05, F1 + 3.48);
  mc.addBoxPx(M.DARK, 595, 815.5, 607, 818, F1 + 1.05, F1 + 3.48);
  mc.addBoxPx(M.DARK, 595, 736, 607, 818, F1 + 1.03, F1 + 1.12);
  mc.addBoxPx(M.DARK, 595, 736, 607, 818, F1 + 3.44, F1 + 3.52);
  mc.addBoxPx(M.DARK, 595, 698, 607, 876, H_LOUNGE, H_LOUNGE + 0.16);
  // Volume técnico + parabólica atrás da cobertura
  mc.addBoxPx(M.WHITE_W, 636, 678, 704, 788, H_LOUNGE, H_LOUNGE + 2.15);
  mc.addBoxPx(M.DARK,    636, 678, 704, 788, H_LOUNGE + 2.15, H_LOUNGE + 2.30);
  mc.addCylinderPx(M.STEEL, 680, 745, 1.0, H_LOUNGE + 2.30, H_LOUNGE + 3.40, 8);
  mc.addEllipsoidPx(M.WHITE, 678, H_LOUNGE + 3.65, 745, 0.25, 0.85, 0.85, 10, 6);

  // =========================================================================
  // 8. ESCADA NORTE (st_heli_north: x=440..532, z=862..904)
  // =========================================================================
  const nStepsN = 18;
  for (let i = 0; i < nStepsN; i++) {
    const sx0 = 440 + (i / nStepsN) * 92;
    const sx1 = 440 + ((i + 1) / nStepsN) * 92;
    const sy1 = ((i + 1) / nStepsN) * F1;
    mc.addBoxPx(M.PAVE_B, sx0, 865, sx1, 901, Math.max(0, sy1 - 0.30), sy1);
    mc.addBoxPx(M.LED, sx0 - 0.2, 866, sx0 + 0.4, 900, sy1 - 0.05, sy1 - 0.01);
  }
  mc.addSlopedWallXPx(M.TERRA, 440, 532, 860, 865, 0.0, 0.85, F1, F1 + 0.85);
  mc.addSlopedWallXPx(M.TERRA, 440, 532, 901, 906, 0.0, 0.85, F1, F1 + 0.85);
  mc.addSlopedWallXPx(M.GOLD,  440, 532, 861, 864, 0.85, 0.92, F1 + 0.85, F1 + 0.92);
  mc.addSlopedWallXPx(M.GOLD,  440, 532, 902, 905, 0.85, 0.92, F1 + 0.85, F1 + 0.92);
  mc.addSlopedWallXPx(M.TERRA_DK, 452, 532, 865, 901, 0.0, 0.0, 0.0, F1 - 0.35);

  // =========================================================================
  // 9. PÓDIO DE PEDRA IRREGULAR CINZA + MOSAICO 3D (x=532..598, z=875..1030)
  // =========================================================================
  mc.addBoxPx(M.STONE_MORT, 532, 875, 598, 1025, 0.0, F1);
  addIrregularStoneFaceX(mc, 532, -1, 904, 1025, 0.0, F1, 21);
  addIrregularStoneFaceZ(mc, 1025, 1, 532, 598,  0.0, F1, 22);
  mc.addBoxPx(M.WHITE, 530, 875, 598, 1026, F1 - 0.22, F1);

  // Mosaico quadrado 7×7 na face oeste do pódio
  const mosZ0 = wz(938), mosZ1 = wz(986), mosY0 = 0.65, mosY1 = 3.25;
  const mosX = wx(532);
  mc.addBoxW(M.DARK, mosX - 0.07, mosY0 - 0.08, mosZ0 - 0.08, mosX - 0.01, mosY1 + 0.08, mosZ1 + 0.08);
  const gridN = 7;
  const dzM = (mosZ1 - mosZ0) / gridN, dyM = (mosY1 - mosY0) / gridN;
  const mosaicMats = [M.CEDAR, M.WHITE_W, M.M_GOLD, M.M_TEAL, M.STONE_2, M.STONE_4, M.M_BLK];
  for (let i = 0; i < gridN; i++) {
    for (let j = 0; j < gridN; j++) {
      const m = mosaicMats[(i * 3 + j * 5 + (i % 2)) % mosaicMats.length];
      const dep = 0.04 + (hash(i, j, 99) * 0.05);
      mc.addBoxW(m, mosX - 0.06 - dep, mosY0 + j * dyM + 0.018, mosZ0 + i * dzM + 0.018,
                 mosX - 0.05, mosY0 + (j + 1) * dyM - 0.018, mosZ0 + (i + 1) * dzM - 0.018);
    }
  }
  for (const sz of [924, 1002]) {
    mc.addBoxPx(M.DARK, 529.5, sz - 1.5, 532, sz + 1.5, 2.0, 2.45);
    mc.addBoxPx(M.LED,  529.0, sz - 1.0, 530.5, sz + 1.0, 2.06, 2.38);
  }
  addTopiaryPx(mc, 520, 922, 0.0, 0.52, 0.36);
  addTopiaryPx(mc, 520, 1004, 0.0, 0.52, 0.36);

  // =========================================================================
  // 10. PATAMAR 1F + PORTA DUPLA ESTREITA DO ESCRITÓRIO (VISTA 05: z=904..938)
  // =========================================================================
  mc.addBoxPx(M.WHITE, 531, 905, 536, 1025, F1, F1 + 1.08);
  mc.addBoxPx(M.WHITE, 531, 1020, 598, 1025, F1, F1 + 1.08);
  mc.addBoxPx(M.WHITE, 531, 845, 536, 864, F1, F1 + 1.08);
  mc.addBoxPx(M.GOLD,  532, 905, 535, 1025, F1 + 1.08, F1 + 1.15);
  mc.addBoxPx(M.GOLD,  532, 1021, 598, 1024, F1 + 1.08, F1 + 1.15);

  // Fachada oeste do Escritório 1F (vão mais estreito: z=904..938 = 2,38m!)
  mc.addBoxPx(M.WHITE, 596, 875, 606, 904, F1, H_OFFICE);
  mc.addBoxPx(M.WHITE, 596, 938, 606, 1030, F1, H_OFFICE);
  mc.addBoxPx(M.WHITE, 596, 904, 606, 938, F1 + 2.55, H_OFFICE);
  mc.addBoxPx(M.DARK,  595, 875, 607, 1030, H_OFFICE, H_OFFICE + 0.16);
  // Moldura + folha esquerda fechada + folha direita recuada para dentro (passável!)
  mc.addBoxPx(M.DARK,  594.5, 902.5, 607, 904.5, F1, F1 + 2.60);
  mc.addBoxPx(M.DARK,  594.5, 937.5, 607, 939.5, F1, F1 + 2.60);
  mc.addBoxPx(M.DARK,  594.5, 902.5, 607, 939.5, F1 + 2.53, F1 + 2.63);
  mc.addBoxPx(M.CEDAR, 597, 904.5, 600, 920.5, F1, F1 + 2.52);
  mc.addBoxPx(M.WOOD_DK, 596.5, 906.5, 598.5, 918.5, F1 + 0.25, F1 + 2.30);
  mc.addBoxPx(M.GOLD,  595.5, 918.0, 597.5, 919.2, F1 + 1.05, F1 + 1.38);
  // Folha direita aberta 90 graus para o interior
  mc.addBoxPx(M.CEDAR, 600, 935.5, 616, 937.5, F1, F1 + 2.52);
  // Marquise esbelta sobre a porta
  mc.addBoxPx(M.DARK,  582, 898, 597, 944, F1 + 2.68, F1 + 2.86);
  mc.addBoxPx(M.CEDAR, 583, 899, 596, 943, F1 + 2.65, F1 + 2.70);
  for (const sz of [896, 946]) {
    mc.addBoxPx(M.DARK, 594, sz - 1.5, 596, sz + 1.5, F1 + 1.95, F1 + 2.40);
    mc.addBoxPx(M.LED,  593.5, sz - 1.0, 595, sz + 1.0, F1 + 2.02, F1 + 2.33);
  }
  addCypressPx(mc, 586, 886, F1, 3.05, 0.32);
  addCypressPx(mc, 586, 956, F1, 3.05, 0.32);

  // =========================================================================
  // 11. PÉRGOLA AÉREA (conecta fachada do Escritório ao Terraço Sul)
  // =========================================================================
  mc.addBoxPx(M.WHITE, 530, 1020, 540, 1185, 7.65, 8.20);
  mc.addBoxPx(M.WHITE, 590, 1020, 600, 1185, 7.65, 8.20);
  // Moldura retangular limpa (sem ripas transversais inventadas)
  mc.addBoxPx(M.WHITE, 530, 1020, 600, 1030, 7.65, 8.20);
  mc.addBoxPx(M.WHITE, 530, 1175, 600, 1185, 7.65, 8.20);

  // =========================================================================
  // 12. PASSAGEM COBERTA + ESCADA SUL + QUADRO LOSANGULAR (VISTAS 09, 10, 11)
  // =========================================================================
  // Forro de madeira ripado alto (y = 3.56..3.70, pé-direito livre 3,56m!)
  mc.addBoxPx(M.WOOD_DK, 666, 1024, 800, 1238, 3.68, 3.74);
  for (let pz = 1026; pz < 1236; pz += 6) {
    mc.addBoxPx(M.CEDAR, 668, pz, 798, pz + 3.8, 3.58, 3.68);
  }
  // Pilares esbeltos da passagem coberta (deixando o vão bem aberto na vista 09!)
  mc.addBoxPx(M.WHITE, 598, 1024, 608, 1034, 0.0, 3.74);
  mc.addBoxPx(M.WHITE, 598, 1092, 608, 1102, 0.0, 3.74);

  // Escada Sul (st_terraco_south: x=576..666, z=1089..1158)
  const nStepsS = 18;
  for (let i = 0; i < nStepsS; i++) {
    const sx0 = 576 + (i / nStepsS) * 90;
    const sx1 = 576 + ((i + 1) / nStepsS) * 90;
    const sy1 = ((i + 1) / nStepsS) * F1;
    mc.addBoxPx(M.PAVE_B, sx0, 1032, sx1, 1095, Math.max(0, sy1 - 0.30), sy1);
    mc.addBoxPx(M.LED, sx0 - 0.2, 1033, sx0 + 0.4, 1094, sy1 - 0.05, sy1 - 0.01);
  }
  // Mureta branca MACIÇA da escada sul (face sul z=1155..1160)
  mc.addSlopedWallXPx(M.WHITE, 574, 666, 1094, 1100, 0.0, 1.05, F1, F1 + 1.05);
  mc.addSlopedWallXPx(M.WHITE, 574, 666, 1028, 1033, 0.0, 1.05, F1, F1 + 1.05);
  mc.addSlopedWallXPx(M.GOLD,  574, 666, 1095.5, 1098.5, 1.05, 1.12, F1 + 1.05, F1 + 1.12);
  // Parede VERTICAL BRANCA na face LESTE da escada (x=662..670, z=1089..1158, y=0..3.75m) -> VISTA 11!
  mc.addBoxPx(M.WHITE, 662, 1029, 670, 1098, 0.0, 3.74);
  // Quadro losangular geométrico bem visível em x=670 (VISTAS 10 e 11!)
  addDiamondArtX(mc, 670.2, 1064, 2.02, 0.90, 0.96);

  // Bloco/parede de PEDRA IRREGULAR CINZA grossa à direita da vista 11 (x=762..800, z=1084..1156)
  mc.addBoxPx(M.STONE_MORT, 762, 1024, 800, 1096, 0.0, 3.74);
  addIrregularStoneFaceX(mc, 762, -1, 1024, 1096, 0.0, 3.68, 31);
  addIrregularStoneFaceZ(mc, 1096, 1, 762, 800,   0.0, 3.68, 32);
  // 2 topiarias na face sul (visíveis ao fundo na vista 10) + 1 na face oeste (vista 11)
  addTopiaryPx(mc, 772, 1104, 0.0, 0.56, 0.36);
  addTopiaryPx(mc, 792, 1104, 0.0, 0.56, 0.36);
  addTopiaryPx(mc, 754, 1046, 0.0, 0.56, 0.34);

  // Grande porta de vidro deslizante aberta para a Cozinha (VISTA 10 à direita: x=853, z=1168..1316)
  mc.addBoxPx(M.DARK, 850, 1168, 856, 1172, 0.0, 3.60);
  mc.addBoxPx(M.DARK, 850, 1312, 856, 1316, 0.0, 3.60);
  mc.addBoxPx(M.DARK, 850, 1168, 856, 1316, 3.45, 3.65);
  // Folhas de vidro recuadas nas extremidades (vão central bem aberto!)
  mc.addBoxPx(M.GLASS_CLEAR, 852, 1172, 854, 1212, 0.05, 3.45);
  mc.addBoxPx(M.DARK,        851.5, 1211, 854.5, 1213, 0.0, 3.45);
  mc.addBoxPx(M.GLASS_CLEAR, 852, 1272, 854, 1312, 0.05, 3.45);
  mc.addBoxPx(M.DARK,        851.5, 1271, 854.5, 1273, 0.0, 3.45);

  // =========================================================================
  // 13. TERRAÇO SUL: PÓRTICO OESTE + COLUNATA FINA SUL + LAREIRA/VENEZIANAS + MÓVEIS (VISTAS 09 e 10)
  // =========================================================================
  // Pórtico oeste do terraço (x=440..515, z=1185..1336)
  mc.addBoxPx(M.WHITE, 440, 1185, 452, 1197, 0.0, 5.20);
  mc.addBoxPx(M.WHITE, 440, 1326, 452, 1338, 0.0, 5.20);
  mc.addBoxPx(M.WHITE, 440, 1185, 452, 1338, 4.70, 5.25);

  // Colunata FINA na borda SUL do terraço (z=1336 -> vista de fora e atrás da mureta na vista 12!)
  mc.addBoxPx(M.WHITE, 440, 1333, 853, 1340, 0.0, 1.05);
  mc.addBoxPx(M.GOLD,  440, 1335, 853, 1338, 1.05, 1.11);
  // Pilares finos (4px = 0,28m) subindo até a viga panorâmica (y=6,90..7,35m)
  for (const cx of [452, 512, 574, 636, 698, 760, 822]) {
    mc.addBoxPx(M.WHITE, cx - 2, 1334, cx + 2, 1339, 1.05, 6.95);
  }
  mc.addBoxPx(M.WHITE, 448, 1332, 853, 1340, 6.95, 7.38);

  // Lareira + Nicho TV com venezianas de madeira abertas (VISTA 09 à direita: x=552..612, z=1304..1340)
  mc.addBoxPx(M.WHITE, 552, 1304, 612, 1340, 0.0, 3.85);
  mc.addBoxPx(M.WHITE, 556, 1312, 608, 1340, 3.85, 5.15); // chaminé branca acima
  // Nicho inferior: lareira acesa bem visível
  mc.addBoxPx(M.DARK,  560, 1302, 604, 1310, 0.42, 1.42);
  mc.addBoxPx(M.FIRE,  564, 1303, 600, 1307, 0.50, 1.15);
  mc.addBoxPx(M.LED,   568, 1302.5, 596, 1305.5, 0.55, 0.95);
  mc.addBoxPx(M.WHITE_W, 556, 1300, 608, 1306, 0.34, 0.44); // bancada da lareira
  // Nicho superior: TV + VENEZIANAS DE MADEIRA MEL ABERTAS PARA OS LADOS
  mc.addBoxPx(M.WOOD_DK, 560, 1302.5, 604, 1307, 1.62, 3.05);
  mc.addBoxPx(M.TV,      565, 1301.8, 599, 1303.8, 1.78, 2.88);
  // Duas portas venezianas abertas (ripa horizontal em madeira mel clara)
  for (const [vx0, vx1] of [[546, 560], [604, 618]]) {
    mc.addBoxPx(M.CEDAR, vx0, 1300.5, vx1, 1303.5, 1.62, 3.05);
    for (let ly = 1.72; ly < 2.98; ly += 0.14) {
      mc.addBoxPx(M.WOOD_LT, vx0 + 1, 1299.6, vx1 - 1, 1301.2, ly, ly + 0.08);
    }
  }
  // Bancada churrasqueira + aquecedor de pátio ao lado (x=475..546, z=1308..1336)
  mc.addBoxPx(M.WHITE_W, 475, 1308, 545, 1336, 0.0, 0.95);
  mc.addBoxPx(M.STEEL,   486, 1311, 514, 1333, 0.95, 1.38);
  mc.addBoxPx(M.DARK,    474, 1307, 546, 1337, 0.93, 0.99);
  mc.addCylinderPx(M.DARK,  545, 1298, 3.2, 0.0, 0.72, 10);
  mc.addCylinderPx(M.STEEL, 545, 1298, 0.9, 0.72, 2.15, 8);
  mc.addCylinderPx(M.STEEL, 545, 1298, 5.2, 2.15, 2.25, 12);

  // TAPETE AZUL QUASE QUADRADO (VISTA 09: x=524..634, z=1190..1294) com listras N-S
  mc.addBoxPx(M.RUG_BLUE, 524, 1190, 634, 1294, 0.005, 0.032);
  for (let rx = 528; rx < 630; rx += 10) {
    mc.addBoxPx(M.RUG_LT, rx, 1193, rx + 3.5, 1291, 0.015, 0.038);
  }

  // SOFÁ CLARO EM L COM ENCOSTO, BRAÇOS E ALMOFADAS (alinhado ao desenho do tac map!)
  // Braço norte (x=550..624, z=1202..1222)
  mc.addBoxPx(M.DARK,      550, 1202, 624, 1222, 0.03, 0.24); // base escura recuada
  mc.addBoxPx(M.CUSHION,   551, 1205, 623, 1222, 0.24, 0.50); // assento claro
  mc.addBoxPx(M.WHITE_W,   550, 1200, 624, 1206, 0.24, 0.88); // encosto estrutural
  mc.addBoxPx(M.CUSHION,   552, 1205, 622, 1210, 0.50, 0.86); // almofadas de encosto
  mc.addBoxPx(M.WHITE_W,   548, 1200, 553, 1222, 0.24, 0.66); // braço oeste
  for (const px of [564, 586, 608]) {
    mc.addBoxPx(M.CUSHION_P, px - 5, 1208, px + 5, 1213, 0.50, 0.78);
  }
  // Braço leste do L (x=606..626, z=1222..1262)
  mc.addBoxPx(M.DARK,      606, 1222, 626, 1262, 0.03, 0.24);
  mc.addBoxPx(M.CUSHION,   606, 1222, 622, 1261, 0.24, 0.50);
  mc.addBoxPx(M.WHITE_W,   621, 1222, 627, 1262, 0.24, 0.88);
  mc.addBoxPx(M.CUSHION,   616, 1223, 621, 1260, 0.50, 0.86);
  mc.addBoxPx(M.WHITE_W,   606, 1259, 627, 1264, 0.24, 0.66);

  // Poltrona clara à frente-oeste (x=526..548, z=1242..1268)
  mc.addBoxPx(M.DARK,    526, 1242, 548, 1268, 0.03, 0.24);
  mc.addBoxPx(M.CUSHION, 529, 1244, 548, 1266, 0.24, 0.50);
  mc.addBoxPx(M.WHITE_W, 525, 1242, 531, 1268, 0.24, 0.86);
  mc.addBoxPx(M.CUSHION, 531, 1245, 536, 1265, 0.50, 0.84);
  mc.addBoxPx(M.WHITE_W, 526, 1241, 548, 1245, 0.24, 0.64);
  mc.addBoxPx(M.WHITE_W, 526, 1265, 548, 1269, 0.24, 0.64);

  // Mesa de centro + mesinha redonda + luminária de arco
  mc.addBoxPx(M.DARK,    564, 1232, 598, 1256, 0.03, 0.36);
  mc.addBoxPx(M.WHITE_W, 562, 1230, 600, 1258, 0.36, 0.43);
  mc.addCylinderPx(M.DARK,  544, 1226, 5.2, 0.03, 0.52, 12);
  mc.addCylinderPx(M.WHITE, 544, 1226, 5.6, 0.52, 0.56, 12);
  mc.addCylinderPx(M.DARK,  540, 1204, 3.0, 0.03, 0.32, 10);
  mc.addCylinderPx(M.STEEL, 540, 1204, 0.5, 0.32, 2.35, 8);
  mc.addBoxPx(M.STEEL,      540, 1203, 562, 1205, 2.30, 2.38);
  mc.addCylinderPx(M.WHITE, 562, 1204, 3.0, 2.08, 2.30, 10);

  // MESA DE JANTAR NA POSIÇÃO REAL DO TAC MAP (VISTA 10: x=738..762, z=1264..1332) + 6 CADEIRAS FINAS
  mc.addBoxPx(M.DARK,    740, 1266, 760, 1330, 0.0, 0.72);
  mc.addBoxPx(M.WOOD_DK, 737, 1263, 763, 1333, 0.72, 0.78);
  for (let tx = 739; tx <= 761; tx += 4.5) mc.addBoxPx(M.CEDAR, tx, 1264, tx + 2.2, 1332, 0.775, 0.788);
  for (const cz of [1276, 1298, 1320]) {
    addDiningChair(mc, 730, cz,  1);
    addDiningChair(mc, 770, cz, -1);
  }

  // =========================================================================
  // 14. VARANDA SUL 1F (VISTAS 06, 09, 10, 12): PLATIBANDA LISA + PAREDE PEDRA 4,3m + PORTA ESPELHADA ALTA
  // =========================================================================
  // Platibanda branca LISA E CONTÍNUA na borda sul (z=1232..1238) e oeste (x=664..670) — ZERO pilares em z=1234!
  mc.addBoxPx(M.WHITE, 664, 1232, 800, 1238, F1 - 0.15, F1 + 1.10);
  mc.addBoxPx(M.WHITE, 664, 1098, 670, 1238, F1 - 0.15, F1 + 1.10);
  mc.addBoxPx(M.GOLD,  665, 1233.5, 800, 1236.5, F1 + 1.10, F1 + 1.16);
  mc.addBoxPx(M.GOLD,  665.5, 1098, 668.5, 1236.5, F1 + 1.10, F1 + 1.16);
  // Parede branca maciça alta acima da escada sul (x=598..668, z=1084..1160, y=F1..8.2m -> VISTA 09!)
  mc.addBoxPx(M.WHITE, 598, 1024, 668, 1034, F1, 8.20);
  mc.addBoxPx(M.WHITE, 598, 1024, 608, 1100, F1, 8.20);

  // Parede LESTE branca contínua até y=8.2m (elimina a "cunha solta" à direita na VISTA 06!)
  mc.addBoxPx(M.WHITE, 798, 1024, 806, 1238, F1, 8.20);
  mc.addBoxPx(M.DARK,  797, 1024, 807, 1238, 8.20, 8.34);

  // Parede de PEDRA IRREGULAR CINZA na fachada norte da Varanda Sul (z=1084, h=4,3m: y=F1..8.2m -> VISTAS 06 e 12!)
  mc.addBoxPx(M.STONE_MORT, 668, 1020, 732, 1027, F1, 8.20);
  mc.addBoxPx(M.STONE_MORT, 766, 1020, 800, 1027, F1, 8.20);
  mc.addBoxPx(M.STONE_MORT, 732, 1020, 766, 1027, F1 + 3.55, 8.20);
  addIrregularStoneFaceZ(mc, 1027, 1, 668, 732, F1, 8.15, 41);
  addIrregularStoneFaceZ(mc, 1027, 1, 766, 800, F1, 8.15, 42);
  addIrregularStoneFaceZ(mc, 1027, 1, 732, 766, F1 + 3.55, 8.15, 43);
  mc.addBoxPx(M.DARK, 668, 1019, 800, 1028, 8.20, 8.34);

  // Porta de VIDRO ESCURO ESPELHADO MAIS ALTA QUE LARGA (x=732..766 = 2,38m × 3,55m altura!)
  mc.addBoxPx(M.DARK,         731, 1023, 733, 1028, F1, F1 + 3.58);
  mc.addBoxPx(M.DARK,         765, 1023, 767, 1028, F1, F1 + 3.58);
  mc.addBoxPx(M.DARK,         731, 1023, 767, 1028, F1 + 3.50, F1 + 3.60);
  mc.addBoxPx(M.DARK,         732, 1024, 766, 1027, F1 + 2.38, F1 + 2.45); // travessa horizontal sutil
  mc.addBoxPx(M.GLASS_MIRROR, 733, 1024.5, 765, 1026.5, F1, F1 + 3.50);
  // 2 arandelas flanqueando a porta espelhada
  for (const sx of [724, 774]) {
    mc.addBoxPx(M.DARK, sx - 1.5, 1026.5, sx + 1.5, 1029.0, F1 + 1.95, F1 + 2.40);
    mc.addBoxPx(M.LED,  sx - 1.0, 1027.5, sx + 1.0, 1029.5, F1 + 2.02, F1 + 2.33);
  }

  // 2 jardineiras baixas com palmeirinhas junto à mureta sul (visíveis nas vistas 10 e 12)
  for (const [px, pz] of [[700, 1218], [768, 1218]]) {
    mc.addBoxPx(M.WHITE_W, px - 8, pz - 8, px + 8, pz + 8, F1, F1 + 0.60);
    mc.addBoxPx(M.SOIL,    px - 6, pz - 6, px + 6, pz + 6, F1 + 0.56, F1 + 0.63);
    mc.addEllipsoidPx(M.FOL_DK,  px, F1 + 1.02, pz, 0.55, 0.42, 0.55, 10, 6);
    mc.addEllipsoidPx(M.FOL_MID, px + 2, F1 + 1.24, pz - 1, 0.42, 0.34, 0.42, 8, 6);
    mc.addEllipsoidPx(M.FOL_LT,  px - 2, F1 + 1.38, pz + 1, 0.30, 0.24, 0.30, 8, 6);
  }

  return mc;
}

export function buildV1DetailGLB(outPath) {
  const mc = buildV1Detail();
  return mc.writeGLB(outPath, 'cobertura_do_leitao_v1');
}
