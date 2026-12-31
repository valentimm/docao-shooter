// ============================================================
//  QUARTEL DO LEITÃO (id: shoot-house · escala +9% / SCALE = 1.09)
//  Fonte de verdade: /workspace/docao-mapas/shoot-house/planta-geral/planta.json (v3)
//                    Vídeos V1–V5 (FOV medido: ~92° H / 60,5° V em 16:9)
//  Orientação (sistema destro Three.js / maps.js):
//    +X = Leste (Portão Bravo)   |  -X = Oeste (Portão Alfa)
//    -Z = Norte (Empilhadeira)   |  +Z = Sul (Pátio / Ferro-Velho)
//    +Y = Cima (chão em y = 0)
//  Etapa atual: Área 1 (Lado Oeste) + Área 2 (Escritório) + Área 3 (Contêineres) + Área 4 (Lado Leste)
//               + base jogável do mapa inteiro + volumes provisórios da Área 5 (Ferro-Velho / Torre).
// ============================================================

export function addShootHouse(MAPS, { B, R, building, fin, DAY, stairs }) {
  const SCALE = 1.09;
  const DEG = Math.PI / 180;
  const boxes = [];
  const props = [];
  const rawLights = [];

  // Helpers em coordenadas 1:1 (em metros); o fator SCALE=1.09 é aplicado no fim em tudo.
  const bx = (x0, z0, x1, z1, h, c, y0 = 0, extra = null) => {
    const o = B(x0, z0, x1, z1, h, c, y0);
    if (extra) Object.assign(o, extra);
    boxes.push(o);
    return o;
  };
  const rbx = (cx, cz, w, d, h, c, y0 = 0, ry = 0, extra = null) => {
    const o = B(cx - w / 2, cz - d / 2, cx + w / 2, cz + d / 2, h, c, y0);
    if (ry) o.ry = ry;
    if (extra) Object.assign(o, extra);
    boxes.push(o);
    return o;
  };

  // Estêncil fino "01" / "02" / "0" rente à parede voltado para -X (dir=-1) ou +X (dir=+1)
  const addStencilX = (x, y, z, digits, col, h = 0.72, dir = -1) => {
    const t = 0.04, sw = 0.10, dw = 0.44, gap = 0.14;
    const x0 = dir < 0 ? x - t : x;
    const x1 = dir < 0 ? x : x + t;
    const drawDigit = (ch, cz0) => {
      if (ch === '0') {
        bx(x0, cz0, x1, cz0 + dw, sw, col, y + h - sw);
        bx(x0, cz0, x1, cz0 + dw, sw, col, y);
        bx(x0, cz0, x1, cz0 + sw, h, col, y);
        bx(x0, cz0 + dw - sw, x1, cz0 + dw, h, col, y);
      } else if (ch === '1') {
        bx(x0, cz0 + dw * 0.42, x1, cz0 + dw * 0.42 + sw, h, col, y);
      } else if (ch === '2') {
        bx(x0, cz0, x1, cz0 + dw, sw, col, y + h - sw);
        bx(x0, cz0, x1, cz0 + dw, sw, col, y + h * 0.45);
        bx(x0, cz0, x1, cz0 + dw, sw, col, y);
        if (dir < 0) {
          bx(x0, cz0 + dw - sw, x1, cz0 + dw, h * 0.55, col, y + h * 0.45);
          bx(x0, cz0, x1, cz0 + sw, h * 0.52, col, y);
        } else {
          bx(x0, cz0, x1, cz0 + sw, h * 0.55, col, y + h * 0.45);
          bx(x0, cz0 + dw - sw, x1, cz0 + dw, h * 0.52, col, y);
        }
      } else if (ch === '3') {
        bx(x0, cz0, x1, cz0 + dw, sw, col, y + h - sw);
        bx(x0, cz0, x1, cz0 + dw, sw, col, y + h * 0.46);
        bx(x0, cz0, x1, cz0 + dw, sw, col, y);
        if (dir < 0) bx(x0, cz0 + dw - sw, x1, cz0 + dw, h, col, y);
        else bx(x0, cz0, x1, cz0 + sw, h, col, y);
      }
    };
    const total = digits.length * dw + (digits.length - 1) * gap;
    const seq = dir < 0 ? [...digits] : [...digits].reverse();
    let cur = z - total / 2;
    for (const ch of seq) {
      drawDigit(ch, cur);
      cur += dw + gap;
    }
  };

  // Estêncil fino rente à parede voltado para +Z (Sul, dir=+1) ou -Z (Norte, dir=-1)
  const addStencilZ = (x, y, z, digits, col, h = 0.72, dir = 1) => {
    const t = 0.04, sw = 0.10, dw = 0.44, gap = 0.14;
    const z0 = dir > 0 ? z : z - t;
    const z1 = dir > 0 ? z + t : z;
    const drawDigit = (ch, cx0) => {
      if (ch === '0') {
        bx(cx0, z0, cx0 + dw, z1, sw, col, y + h - sw);
        bx(cx0, z0, cx0 + dw, z1, sw, col, y);
        bx(cx0, z0, cx0 + sw, z1, h, col, y);
        bx(cx0 + dw - sw, z0, cx0 + dw, z1, h, col, y);
      } else if (ch === '1') {
        bx(cx0 + dw * 0.42, z0, cx0 + dw * 0.42 + sw, z1, h, col, y);
      } else if (ch === '2') {
        bx(cx0, z0, cx0 + dw, z1, sw, col, y + h - sw);
        bx(cx0, z0, cx0 + dw, z1, sw, col, y + h * 0.45);
        bx(cx0, z0, cx0 + dw, z1, sw, col, y);
        bx(cx0 + dw - sw, z0, cx0 + dw, z1, h * 0.55, col, y + h * 0.45);
        bx(cx0, z0, cx0 + sw, z1, h * 0.52, col, y);
      }
    };
    const total = digits.length * dw + (digits.length - 1) * gap;
    let cur = x - total / 2;
    for (const ch of digits) {
      drawDigit(ch, cur);
      cur += dw + gap;
    }
  };

  // Janela escura com moldura (face oeste -X, leste +X ou sul +Z)
  const addWindowX = (x, y, z, w, h, dir = -1) => {
    const x0 = dir < 0 ? x - 0.05 : x;
    const x1 = dir < 0 ? x : x + 0.05;
    bx(x0, z - w / 2, x1, z + w / 2, h, '#24292e', y);
    bx(x0 - 0.01, z - w / 2 - 0.06, x1 + 0.01, z + w / 2 + 0.06, 0.08, '#626466', y - 0.06);
    bx(x0 - 0.01, z - w / 2 - 0.06, x1 + 0.01, z + w / 2 + 0.06, 0.08, '#626466', y + h);
    bx(x0 - 0.01, z - w / 2 - 0.06, x1 + 0.01, z - w / 2, h + 0.08, '#626466', y);
    bx(x0 - 0.01, z + w / 2, x1 + 0.01, z + w / 2 + 0.06, h + 0.08, '#626466', y);
    bx(x0 - 0.01, z - 0.03, x1 + 0.01, z + 0.03, h, '#4a4d50', y);
  };
  const addWindowZ = (x, y, z, w, h, dir = 1) => {
    const z0 = dir > 0 ? z : z - 0.05;
    const z1 = dir > 0 ? z + 0.05 : z;
    bx(x - w / 2, z0, x + w / 2, z1, h, '#24292e', y);
    bx(x - w / 2 - 0.06, z0 - 0.01, x + w / 2 + 0.06, z1 + 0.01, 0.08, '#626466', y - 0.06);
    bx(x - w / 2 - 0.06, z0 - 0.01, x + w / 2 + 0.06, z1 + 0.01, 0.08, '#626466', y + h);
    bx(x - w / 2 - 0.06, z0 - 0.01, x - w / 2, z1 + 0.01, h + 0.08, '#626466', y);
    bx(x + w / 2, z0 - 0.01, x + w / 2 + 0.06, z1 + 0.01, h + 0.08, '#626466', y);
  };

  // Caixote de madeira com moldura externa + palete na base (fiel a V1 01s e V1 09s)
  const addFramedCrate = (x0, z0, x1, z1, h, mainCol, frameCol, y0 = 0, withPallet = true, extra = null) => {
    const py = withPallet ? 0.14 : 0;
    if (withPallet) {
      bx(x0 - 0.04, z0 - 0.04, x1 + 0.04, z1 + 0.04, 0.05, '#6e573b', y0 + 0.09);
      bx(x0 - 0.03, z0 - 0.03, x0 + 0.14, z1 + 0.03, 0.09, '#5b462e', y0);
      bx((x0 + x1) / 2 - 0.07, z0 - 0.03, (x0 + x1) / 2 + 0.07, z1 + 0.03, 0.09, '#5b462e', y0);
      bx(x1 - 0.14, z0 - 0.03, x1 + 0.03, z1 + 0.03, 0.09, '#5b462e', y0);
    }
    const ch = h - py;
    bx(x0, z0, x1, z1, ch, mainCol, y0 + py, extra);
    // Molduras horizontais (base, meio, topo) e verticais nos cantos
    const ft = 0.03, fw = 0.09;
    bx(x0 - ft, z0 - ft, x1 + ft, z1 + ft, fw, frameCol, y0 + py);
    bx(x0 - ft, z0 - ft, x1 + ft, z1 + ft, fw, frameCol, y0 + py + ch - fw);
    for (const [cx0, cz0] of [[x0 - ft, z0 - ft], [x1 - fw + ft, z0 - ft], [x0 - ft, z1 - fw + ft], [x1 - fw + ft, z1 - fw + ft]]) {
      bx(cx0, cz0, cx0 + fw, cz0 + fw, ch, frameCol, y0 + py);
    }
  };

  // Paleta de materiais calibrada aos vídeos V1–V5 (cascalho acinzentado, concreto claro, madeira desgastada)
  const C = {
    conc:     '#b5b3aa', // bloco de concreto cinza-claro (look:'brick')
    concDk:   '#8b8a82', // concreto escuro / base / capamento
    concLt:   '#c3c2ba', // concreto claro / contrafortes
    redTrim:  '#a63a33', // faixa vermelha desgastada (só onde existe no original)
    corr:     '#c6c7c0', // chapa corrugada cinza-claro do 2º andar (look:'metal')
    corrDk:   '#8e908a', // moldura / beiral corrugado
    wood:     '#967c58', // madeira desgastada de caixotes / escada
    woodDk:   '#53402c', // vigas escuras / travessas
    woodLt:   '#b29e7d', // madeira clara
    crateLt:  '#b7a889', // caixote grande claro do Pátio (V1 09s)
    crateFr:  '#8f7d5e', // moldura do caixote
    bench:    '#7e5c3b', // bancada de madeira (V1 07s / 35s)
    metalDk:  '#32363b', // ferro escuro / gaiola empilhadeira / rollcage
    jeep:     '#6f767e', // aço queimado cinza-escuro do jipe (V1 13s / 15s)
    jeepBurn: '#2e3237', // interior / capô carbonizado do jipe
    metalMd:  '#727880', // metal cinza médio / caixa elétrica
    yellow:   '#d4a227', // empilhadeira e passarela amarela elevada
    yellowDk: '#a57c1c', // guarda-corpo amarelo
    blue:     '#1d62b8', // galões azuis na bancada
    orange:   '#df581f', // cone de trânsito
    rubber:   '#25272b', // pneus / tubos corrugados pretos
    tarp:     '#dcdad2', // lona clara (abrigo Pátio / telhado Escritório)
    gabion:   '#9e9a8a', // gabiões / sacos de areia
    mural:    '#9f9d88', // painel superior do muro diagonal NW (V1 35s)
    prov:     '#8b8e92', // cinza neutro para volumes provisórios Áreas 2–5
    provRed:  '#9c4540', // vermelho fosco provisório contêineres centrais
    provCont: '#c0bdb0', // contêiner cinza '02' (visível pelo túnel norte em V1)
  };

  // -------------------------------------------------------------------------
  // 1. BASE DO MAPA INTEIRO: CONTORNO REAL COM RECORTES (12 VÉRTICES) E MURO PERIMETRAL
  // -------------------------------------------------------------------------
  const OUTLINE = [
    [-38.48, -25.65], // NW
    [ 38.48, -25.65], // NE
    [ 38.48,  -5.61], // início saliência Portão Bravo (N)
    [ 45.64,  -3.35], // canto NE Portão Bravo
    [ 45.64,   8.22], // canto SE Portão Bravo
    [ 38.48,  10.28], // fim saliência Portão Bravo (S)
    [ 38.48,  25.69], // SE
    [-38.48,  25.69], // SW
    [-38.48,   8.84], // fim saliência Portão Alfa (S)
    [-45.64,   6.55], // canto SW Portão Alfa
    [-45.64,  -4.45], // canto NW Portão Alfa
    [-38.48,  -6.44], // início saliência Portão Alfa (N)
  ];

  // Muro perimetral visual externo em bloco de concreto (altura 3,75 m 1:1)
  const WALL_H = 3.75;
  const WALL_T = 0.55;
  for (let i = 0; i < OUTLINE.length; i++) {
    const [x0, z0] = OUTLINE[i];
    const [x1, z1] = OUTLINE[(i + 1) % OUTLINE.length];
    const dx = x1 - x0, dz = z1 - z0;
    const L = Math.hypot(dx, dz);
    let nx = dz / L, nz = -dx / L;
    const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
    if (nx * mx + nz * mz < 0) { nx = -nx; nz = -nz; }
    const cx = mx + nx * (WALL_T / 2 + 0.02);
    const cz = mz + nz * (WALL_T / 2 + 0.02);
    const ry = -Math.atan2(dz, dx);
    rbx(cx, cz, L + 0.35, WALL_T, WALL_H, C.conc, 0, ry, { look: 'brick' });
    // Faixa vermelha horizontal perto do topo (y=3,08..3,32)
    rbx(mx + nx * 0.01, mz + nz * 0.01, L + 0.15, 0.08, 0.24, C.redTrim, 3.08, ry);
    // Capamento escuro no topo do muro
    rbx(cx, cz, L + 0.35, WALL_T + 0.08, 0.12, C.concDk, WALL_H, ry);
  }

  // Contrafortes/pilares no Portão Alfa e ao longo do muro oeste do Pátio (V1 09s)
  for (const [px, pz] of [[-45.45, -1.8], [-45.45, 3.9], [-42.2, 7.55], [-42.2, -5.35]]) {
    bx(px - 0.34, pz - 0.34, px + 0.34, pz + 0.34, WALL_H + 0.18, C.concLt, 0, { look: 'brick' });
    bx(px - 0.36, pz - 0.36, px + 0.36, pz + 0.36, 0.24, C.redTrim, 3.08);
  }
  // Pilares/contrafortes ao longo do muro oeste do Pátio (x=-38.48, z=8.84..25.69 — V1 09s)
  for (const pz of [13.0, 17.5, 22.0]) {
    bx(-38.55, pz - 0.35, -38.15, pz + 0.35, WALL_H + 0.12, C.concLt, 0, { look: 'brick' });
    bx(-38.58, pz - 0.37, -38.12, pz + 0.37, 0.24, C.redTrim, 3.08);
  }
  // Pilar largo da quina SW do Portão Alfa (-38.48, 8.84) com estêncil "0" (V1 09s canto direito!)
  bx(-39.15, 7.95, -38.12, 9.35, WALL_H + 0.15, C.concLt, 0, { look: 'brick' });
  bx(-39.18, 7.92, -38.09, 9.38, 0.24, C.redTrim, 3.08);
  addStencilX(-38.10, 2.05, 8.65, '0', '#63625b', 0.68, 1);

  // -------------------------------------------------------------------------
  // 2. ÁREA 1 — LADO OESTE (DETALHADA A PARTIR DE V1, V2 E V5)
  // -------------------------------------------------------------------------

  // === 2A. EMPILHADEIRA (FORKLIFT — NW) ===
  // Estrutura diagonal NW (canto_nw_diag: triângulo [-38.48,-25.65], [-28.78,-25.65], [-38.48,-15.95])
  // Em V1 35s: muro baixo com faixa vermelha + painel superior bege-oliva com carinha sorridente (sem texto de outro jogo)
  {
    const diagL = Math.hypot(9.70, 9.70); // 13.72 m
    // Face diagonal exata passando por (-38.48, -15.95) e (-28.78, -25.65), centro da face (-33.63, -20.80)
    // Normal apontando para SE (+0.707, +0.707); deslocar centro para NW (-0.707, -0.707) por halfT
    const halfT = 1.80;
    const fcx = -33.63, fcz = -20.80;
    rbx(fcx - halfT * 0.707, fcz - halfT * 0.707, diagL, halfT * 2, 3.45, C.concLt, 0, Math.PI / 4, { look: 'brick' });
    bx(-38.48, -25.65, -33.50, -20.65, 3.45, C.concDk, 0, { look: 'brick' });
    // Faixa vermelha na face diagonal
    rbx(fcx + 0.03, fcz + 0.03, diagL - 0.3, 0.08, 0.24, C.redTrim, 2.92, Math.PI / 4);
    // Painel superior do mural (y=3.45..5.35 m) ao longo da face diagonal
    rbx(fcx - 0.12, fcz - 0.12, diagL - 0.6, 0.30, 1.90, C.mural, 3.45, Math.PI / 4);
    rbx(fcx - 0.12, fcz - 0.12, diagL - 0.5, 0.36, 0.10, C.concDk, 5.35, Math.PI / 4);
    // Carinha sorridente pintada no painel superior (V1 35s)
    const smx = fcx + 0.06, smz = fcz + 0.06;
    const dx45 = 0.707, dz45 = -0.707; // vetor ao longo da face (NE)
    rbx(smx - 0.65 * dx45, smz - 0.65 * dz45, 0.22, 0.08, 0.50, '#eae7d8', 4.25, Math.PI / 4);
    rbx(smx + 0.65 * dx45, smz + 0.65 * dz45, 0.22, 0.08, 0.50, '#eae7d8', 4.25, Math.PI / 4);
    rbx(smx, smz, 1.45, 0.08, 0.20, '#eae7d8', 3.85, Math.PI / 4);
    rbx(smx - 0.85 * dx45, smz - 0.85 * dz45, 0.36, 0.08, 0.24, '#eae7d8', 4.04, Math.PI / 4);
    rbx(smx + 0.85 * dx45, smz + 0.85 * dz45, 0.36, 0.08, 0.24, '#eae7d8', 4.04, Math.PI / 4);
  }

  // Abrigo/muro norte Forklift (bloco_n_forklift)
  bx(-27.82, -25.65, -16.91, -24.64, 3.30, C.conc, 0, { look: 'brick' });
  bx(-27.82, -24.66, -16.91, -24.58, 0.24, C.redTrim, 2.78);

  // Cobertura/bancada junto ao muro oeste de Forklift (forklift_bancada_w)
  bx(-38.48, -12.07, -37.12, -8.55, 1.25, C.gabion, 0, { look: 'stone', cover: true });
  bx(-38.48, -12.07, -37.12, -8.55, 0.08, C.woodLt, 1.25);

  // Empilhadeira amarela/preta + caixote alto de madeira (forklift_empilhadeira: bbox [-27.19,-15.41,-23.44,-10.69])
  // Em V1 01s: câmera em (-20.35, -13.76) olhando 251° (WSW):
  //   - Caixote alto de madeira no primeiro plano direito (~ -23.9, -14.2)
  //   - Empilhadeira amarela/preta no centro (~ -25.8, -12.8), garfos apontando para Leste-Sul (em direção à câmera!)
  {
    // Caixote de madeira alto junto à empilhadeira (V1 01s direita)
    addFramedCrate(-24.25, -15.10, -22.90, -13.45, 2.05, C.wood, C.woodDk, 0, true, { look: 'crate', cover: true });

    // Empilhadeira detalhada centrada em (-25.95, -12.50), frente/mastro voltado para +X/+Z (rot = -18°)
    const fx = -26.15, fz = -12.55, fry = 158 * DEG;
    const cf = Math.cos(fry), sf = Math.sin(fry);
    // Transformação local (lx = frente +X, lz = direita +Z) -> mundo
    const fpart = (lx, lz, w, d, h, col, y0, extra = null) => {
      const wx = fx + lx * cf + lz * sf;
      const wz = fz - lx * sf + lz * cf;
      rbx(wx, wz, w, d, h, col, y0, fry, extra);
    };
    // Chassi e contrapeso amarelo
    fpart(-0.15, 0, 2.25, 1.32, 0.62, C.yellow, 0.34, { look: 'paint', cover: true });
    fpart(-0.85, 0, 0.85, 1.36, 0.85, C.yellow, 0.34, { look: 'paint' }); // contrapeso traseiro alto
    fpart(-0.15, 0, 2.05, 1.18, 0.14, C.metalDk, 0.22); // chassi inferior preto
    // 4 rodas pretas com calotas cinza
    for (const [wx, wz, r] of [[0.68, -0.68, 0.38], [0.68, 0.68, 0.38], [-0.82, -0.64, 0.30], [-0.82, 0.64, 0.30]]) {
      fpart(wx, wz, r * 1.9, 0.24, r * 1.9, C.rubber, 0);
      fpart(wx, wz, r * 0.9, 0.26, r * 0.9, C.metalMd, r * 0.5);
    }
    // Banco do operador + coluna de direção + volante
    fpart(-0.35, 0, 0.48, 0.52, 0.55, C.rubber, 0.96);
    fpart(0.35, 0, 0.14, 0.14, 0.62, C.metalDk, 0.96);
    fpart(0.28, 0, 0.32, 0.34, 0.06, C.rubber, 1.54);
    // Gaiola ROPS (4 pilares + teto com grades — V1 01s)
    fpart( 0.55, -0.58, 0.09, 0.09, 1.48, C.metalDk, 0.96);
    fpart( 0.55,  0.58, 0.09, 0.09, 1.48, C.metalDk, 0.96);
    fpart(-0.85, -0.58, 0.09, 0.09, 1.25, C.metalDk, 1.19);
    fpart(-0.85,  0.58, 0.09, 0.09, 1.25, C.metalDk, 1.19);
    fpart(-0.15, -0.58, 1.50, 0.09, 0.09, C.metalDk, 2.38);
    fpart(-0.15,  0.58, 1.50, 0.09, 0.09, C.metalDk, 2.38);
    for (const tx of [-0.75, -0.35, 0.05, 0.45]) {
      fpart(tx, 0, 0.08, 1.24, 0.08, C.metalDk, 2.38);
    }
    // Mastro vertical duplo na frente + grade protetora + cilindro hidráulico
    fpart(1.06, -0.38, 0.14, 0.12, 2.75, C.metalDk, 0.18);
    fpart(1.06,  0.38, 0.14, 0.12, 2.75, C.metalDk, 0.18);
    fpart(1.04,  0.00, 0.12, 0.12, 2.35, C.metalMd, 0.25);
    fpart(1.08,  0.00, 0.08, 0.92, 0.10, C.metalDk, 0.55);
    fpart(1.08,  0.00, 0.08, 0.92, 0.10, C.metalDk, 1.25);
    fpart(1.08,  0.00, 0.08, 0.92, 0.10, C.metalDk, 2.65);
    // Garfos metálicos estendidos para frente
    fpart(1.68, -0.32, 1.22, 0.12, 0.05, '#7c8187', 0.06);
    fpart(1.68,  0.32, 1.22, 0.12, 0.05, '#7c8187', 0.06);
    fpart(1.12, -0.32, 0.06, 0.12, 0.55, '#7c8187', 0.06);
    fpart(1.12,  0.32, 0.06, 0.12, 0.55, '#7c8187', 0.06);
  }

  // Bloco fechado NW adjacente ao Office (office_asa_nw: pentágono exato de planta.json!)
  // Vértices: (-16.91,-13.86), (-16.91,-3.11), (-26.40,-3.11), (-26.40,-7.99), (-22.79,-7.99)
  {
    // Retângulo sul completo: x=-26.40..-16.91, z=-7.99..-3.11
    bx(-26.40, -7.99, -16.91, -3.11, 3.60, C.conc, 0, { look: 'brick' });
    // Triângulo chanfrado NW entre (-22.79,-7.99), (-16.91,-13.86) e (-16.91,-7.99) (catetos 5.88 x 5.87 m)
    // Aproximado com bloco rotacionado a 45° encaixado dentro do cateto + miolo retangular
    const chL = Math.hypot(5.88, 5.87); // 8.31 m
    const chD = 2.90;
    // Centro da hipotenusa: (-19.85, -10.925), normal para SE (+0.707, +0.707)
    rbx(-19.85 + chD * 0.5 * 0.707, -10.925 + chD * 0.5 * 0.707, chL - 0.15, chD, 3.60, C.conc, 0, Math.PI / 4, { look: 'brick' });
    bx(-19.85, -10.92, -16.91, -7.99, 3.60, C.conc, 0, { look: 'brick' });
    // Faixas vermelhas no topo da parede oeste, face chanfrada e face sul (V1 01s, 05s, 23s, 35s)
    bx(-26.44, -7.99, -26.36, -3.11, 0.24, C.redTrim, 3.12);
    bx(-26.40, -3.15, -16.91, -3.07, 0.24, C.redTrim, 3.12);
    rbx(-19.85 - 0.03, -10.925 - 0.03, chL - 0.25, 0.08, 0.24, C.redTrim, 3.12, Math.PI / 4);
    // Capamento escuro
    bx(-26.44, -8.02, -16.88, -3.08, 0.10, C.concDk, 3.60);

    // (Bancada movida para face oeste de muro_alpha_underpass em x=-30.57, confirmada em V1 05s, 07s, 35s)
  }

  // === 2B. PORTÃO ALFA E MUROS DO TÚNEL (V1 09s, 19s, 21s, V5 44s–47s) ===
  // Caixas no spawn do Portão Alfa (alpha_caixas_spawn)
  addFramedCrate(-40.46, -0.56, -39.11, 1.69, 1.38, C.wood, C.woodDk, 0, true, { look: 'crate', cover: true });

  // Muro em L de blocos de concreto à frente do Túnel Central (muro_alpha_underpass)
  // Perna N-S: x=-30.57..-30.22, z=-3.11..+5.51, h=2.65m (13 fiadas) com ponta sul quebrada/dentada (V1 19s, V5 47s)
  {
    // Mesma altura do muro leste: permite enxergar por cima estando no tampo da bancada.
    const VH = 2.00 / 2.56;
    bx(-30.57, -3.11, -30.22, 5.10, 2.48 * VH, C.conc, 0, { look: 'brick' });
    bx(-30.60, -3.14, -30.19, 5.12, 0.08 * VH, C.concDk, 2.48 * VH);
    // Ponta sul quebrada em blocos alternados (z=5.10..5.51)
    for (let cy = 0; cy < 11; cy++) {
      const ext = (cy % 2 === 0) ? 0.41 : 0.18;
      if (cy === 5 || cy === 9) continue; // falhas características da borda quebrada
      bx(-30.57, 5.10, -30.22, 5.10 + ext, 0.21 * VH, C.conc, cy * 0.22 * VH, { look: 'brick' });
    }
    // Perna E-W norte ligando ao canto SW de office_asa_nw: x=-30.22..-26.40, z=-3.46..-3.11
    bx(-30.22, -3.46, -26.40, -3.11, 2.48 * VH, C.conc, 0, { look: 'brick' });
    bx(-30.25, -3.49, -26.40, -3.08, 0.08 * VH, C.concDk, 2.48 * VH);
    // Bancada de madeira comprida encostada na face oeste de muro_alpha_underpass (V1 05s, 07s, 35s!)
    // 2 módulos lado a lado: z=-2.30..+1.55, x=-31.45..-30.57, altura 0.88m
    bx(-31.45, -2.30, -30.59,  1.55, 0.07, C.bench, 0.82); // tampo
    bx(-31.40, -2.22, -30.63,  1.48, 0.05, C.woodDk, 0.24); // prateleira inferior
    for (const lz of [-2.22, -0.45, -0.30, 1.48]) {
      bx(-31.42, lz - 0.04, -31.34, lz + 0.04, 0.82, C.woodDk, 0);
      bx(-30.68, lz - 0.04, -30.60, lz + 0.04, 0.82, C.woodDk, 0);
    }
    // 2 placas branco/vermelho na parede atrás da bancada (V1 07s, 35s)
    bx(-30.61,  0.05, -30.57,  0.55, 0.36, '#e5e2d8', 1.26);
    bx(-30.62,  0.09, -30.58,  0.51, 0.14, '#c2342c', 1.44);
    bx(-30.61, -1.15, -30.57, -0.80, 0.32, '#e5e2d8', 1.29);
    bx(-30.62, -1.11, -30.58, -0.84, 0.10, '#c2342c', 1.46);
  }

  // Muro sul da entrada do Túnel / norte da Escada Sul (muro_sul_underpass_w: x=-26.59..-22.35, z=5.27..5.62, h=2.65m)
  // Ponta oeste quebrada/dentada muito visível em V1 19s e V1 21s!
  {
    bx(-25.60, 5.27, -22.35, 5.62, 2.35, C.conc, 0, { look: 'brick' });
    bx(-25.62, 5.24, -22.35, 5.65, 0.08, C.concDk, 2.35);
    // Ponta oeste quebrada (x=-26.00..-25.60)
    for (let cy = 0; cy < 10; cy++) {
      const ext = (cy % 2 === 0) ? 0.40 : 0.18;
      if (cy === 4 || cy === 8) continue;
      bx(-25.60 - ext, 5.27, -25.60, 5.62, 0.21, C.conc, cy * 0.23, { look: 'brick' });
    }
  }

  // === 2C. PÁTIO (COURTYARD — SW: V1 09s, 13s, 15s, 17s, 21s, 27s) ===
  // Caixote alto de madeira clara sobre palete (courtyard_caixas_n: x=-32.74..-31.24, z=9.41..10.99, h=1.76m)
  addFramedCrate(-32.74, 9.41, -31.24, 10.99, 1.76, C.crateLt, C.crateFr, 0, true, { look: 'crate', cover: true });

  // Caixote baixo junto ao muro oeste do Pátio (courtyard_recorte_w)
  bx(-38.48, 9.26, -37.20, 10.84, 0.34, C.concDk, 0, { look: 'brick' });

  // Abrigo de concreto SW do Pátio + lona branca pendurada na face norte (courtyard_bloco_concreto — V1 09s, V5 47s)
  bx(-35.02, 16.76, -31.65, 22.65, 2.65, C.conc, 0, { look: 'brick' });
  bx(-35.06, 16.72, -31.61, 22.69, 0.12, C.concDk, 2.65);
  // Lona branca/cinza-claro na face norte (abertura coberta com pano claro em V1 09s)
  bx(-34.70, 16.68, -31.95, 16.78, 2.42, '#2d3034', 0.08); // vão escuro do abrigo
  bx(-34.65, 16.62, -32.70, 16.72, 2.40, '#e6e4dc', 0.10); // lona branca aberta (V1 09s)

  // Jipe militar queimado com gaiola tubular aberta (courtyard_jipe_queimado: cx=-26.92, cz=19.05, rot=+11° — V1 13s, 15s)
  {
    const jx = -26.92, jz = 19.05, jry = 22 * DEG;
    const cj = Math.cos(jry), sj = Math.sin(jry);
    // local: lx = largura (-X/+X), lz = comprimento (-Z frente norte, +Z traseira sul)
    const jpart = (lx, lz, w, d, h, col, y0, extra = null) => {
      const wx = jx + lx * cj + lz * sj;
      const wz = jz - lx * sj + lz * cj;
      rbx(wx, wz, w, d, h, col, y0, jry, extra);
    };
    // Pneus queimados/murchos + eixos
    for (const [tx, tz] of [[-0.92, -1.42], [0.92, -1.42], [-0.92, 1.32], [0.92, 1.32]]) {
      jpart(tx, tz, 0.30, 0.72, 0.68, C.rubber, 0);
      jpart(tx, tz, 0.32, 0.34, 0.34, C.metalDk, 0.17);
    }
    // Chassi inferior + para-choques
    jpart(0, 0, 1.72, 4.35, 0.22, C.jeepBurn, 0.26);
    jpart(0, -2.22, 1.88, 0.18, 0.18, C.metalDk, 0.38);
    jpart(0,  2.18, 1.88, 0.18, 0.18, C.metalDk, 0.38);
    // Capô dianteiro + grade frontal + para-lamas (V1 13s / 15s: frente carbonizada)
    jpart(0, -1.35, 1.78, 1.55, 0.66, C.jeep, 0.48, { look: 'metal', cover: true });
    jpart(0, -1.35, 1.48, 1.38, 0.08, C.jeepBurn, 1.12); // marca de fogo no capô
    jpart(0, -2.14, 1.30, 0.08, 0.56, C.jeepBurn, 0.52); // grade frontal escura
    // Laterais vazadas (portas queimadas/abertas — soleira baixa + traseira fechada)
    jpart(-0.84,  0.15, 0.14, 1.45, 0.38, C.jeep, 0.48);
    jpart( 0.84,  0.15, 0.14, 1.45, 0.38, C.jeep, 0.48);
    jpart(-0.84,  1.45, 0.16, 1.35, 0.68, C.jeep, 0.48, { look: 'metal' });
    jpart( 0.84,  1.45, 0.16, 1.35, 0.68, C.jeep, 0.48, { look: 'metal' });
    jpart( 0.00,  2.05, 1.78, 0.16, 0.68, C.jeep, 0.48, { look: 'metal' });
    // Interior queimado (painel + bancos carbonizados)
    jpart(0, -0.45, 1.55, 0.32, 0.52, C.jeepBurn, 0.48);
    jpart(-0.42, 0.25, 0.52, 0.52, 0.45, C.jeepBurn, 0.48);
    jpart( 0.42, 0.25, 0.52, 0.52, 0.45, C.jeepBurn, 0.48);
    // Moldura do para-brisa (vazada!)
    jpart(-0.84, -0.52, 0.09, 0.09, 0.68, C.jeep, 1.14);
    jpart( 0.84, -0.52, 0.09, 0.09, 0.68, C.jeep, 1.14);
    jpart( 0.00, -0.52, 1.78, 0.09, 0.09, C.jeep, 1.76);
    // Gaiola tubular fina (rollcage aberta: pilares B, pilares C e barras superiores — V1 13s, 15s)
    for (const [rx, rz, rh] of [[-0.82, 0.55, 0.98], [0.82, 0.55, 0.98], [-0.82, 1.92, 0.72], [0.82, 1.92, 0.72]]) {
      jpart(rx, rz, 0.07, 0.07, rh, C.metalDk, 1.14);
    }
    jpart(-0.82, 0.68, 0.07, 2.55, 0.07, C.metalDk, 1.82); // longarina esquerda
    jpart( 0.82, 0.68, 0.07, 2.55, 0.07, C.metalDk, 1.82); // longarina direita
    jpart( 0.00, 0.55, 1.70, 0.07, 0.07, C.metalDk, 1.82); // arco central
    jpart( 0.00, 1.92, 1.70, 0.07, 0.07, C.metalDk, 1.82); // arco traseiro
  }

  // Bloco fechado SW à direita da Escada Sul (V1 21s, 27s, V2 01s):
  // Face oeste recuada p/ x=-21.10 (deixa primeiros degraus abertos) e mais baixa (h=3.05m), sem fechar a escada em corredor!
  {
    const H_SW = 3.05;
    bx(-21.10,  8.17, -19.57, 19.69, H_SW, C.conc, 0, { look: 'brick' });
    bx(-19.57,  8.17, -17.10, 10.60, H_SW, C.conc, 0, { look: 'brick' });
    // Chanfro leste ligando (-14.77, 8.17) a (-19.57, 13.00)
    rbx(-17.85, 9.95, 6.4, 2.1, H_SW, C.conc, 0, Math.PI / 4, { look: 'brick' });
    // Faixas vermelhas no topo da face oeste (voltada à câmera em V2 01s!) e face sul (V1 13s, 21s, 27s)
    bx(-21.14,  8.17, -21.06, 19.69, 0.24, C.redTrim, 2.66);
    bx(-21.10, 19.65, -19.57, 19.73, 0.24, C.redTrim, 2.66);
    // Capamento escuro
    bx(-21.14,  8.15, -19.54, 19.72, 0.10, C.concDk, H_SW);
    // Sobre-estrutura corrugada cinza do 2º andar recuada sobre a esquina SE (V1 21s, V2 01s)
    bx(-20.45,  8.22, -16.91, 11.40, 3.65, C.corr, H_SW + 0.10, { look: 'metal' });
    bx(-20.52,  8.20, -16.91, 11.45, 0.12, C.corrDk, H_SW + 3.75);
    addWindowX(-20.45, H_SW + 0.55, 9.70, 0.95, 0.85, -1);
    // Placa vermelha com seta branca para cima na face oeste voltada à câmera (V1 21s, 27s, V2 01s)
    bx(-21.15, 8.48, -21.10, 8.88, 0.56, '#c82d26', 1.48);
    bx(-21.16, 8.65, -21.11, 8.71, 0.28, '#f0eee8', 1.56); // haste da seta
    bx(-21.16, 8.57, -21.11, 8.79, 0.07, '#f0eee8', 1.78); // base da ponta
    bx(-21.16, 8.61, -21.11, 8.75, 0.07, '#f0eee8', 1.85); // meio da ponta
    bx(-21.16, 8.65, -21.11, 8.71, 0.06, '#f0eee8', 1.92); // ápice da seta
    // Caixotinho de madeira na base da placa vermelha (V1 27s)
    bx(-21.52, 8.42, -21.12, 8.95, 0.34, C.wood, 0);
  }

  // Barreira de concreto com faixa vermelha + tubos corrugados pretos + cone laranja (V1 17s, 21s, 27s)
  {
    // Barreira vertical de concreto voltada para oeste (x=-23.89..-23.52, z=10.57..14.32, h=2.65m)
    bx(-23.89, 10.57, -23.52, 14.32, 2.65, C.concLt, 0);
    bx(-24.02, 10.55, -23.45, 14.34, 0.28, C.concDk, 0); // sapata larga da barreira
    bx(-23.92, 10.57, -23.49, 14.32, 0.24, C.redTrim, 2.18); // faixa vermelha na barreira
    // Tubos corrugados pretos empilhados atrás da barreira (V1 17s, 27s)
    for (const tz of [11.35, 12.95]) {
      for (let ry = 0; ry < 14; ry++) {
        const w = (ry % 2 === 0) ? 0.94 : 0.86;
        bx(-22.85 - w / 2, tz - w / 2, -22.85 + w / 2, tz + w / 2, 0.18, C.rubber, ry * 0.18);
      }
    }
    // Cone laranja de trânsito na base da barreira (V1 21s, 27s)
    bx(-23.88, 10.08, -23.44, 10.52, 0.06, C.rubber, 0);
    bx(-23.80, 10.16, -23.52, 10.44, 0.34, C.orange, 0.06);
    bx(-23.76, 10.20, -23.56, 10.40, 0.12, '#ecebe6', 0.40); // faixa refletiva branca
    bx(-23.73, 10.23, -23.59, 10.37, 0.24, C.orange, 0.52);
  }

  // Pilar sul da passarela oeste (pilar_sul_oeste)
  bx(-21.90, 23.25, -19.27, 25.69, 6.90, C.concDk, 0, { look: 'brick' });

  // === 2D. TÚNEL CENTRAL (UNDERPASS), PASSAGEM NORTE E ÁREA 2: ESCRITÓRIO COMPLETO (r10 — V2 01s–38s) ===
  const Y2 = 3.50;
  const H2 = 3.30; // pé-direito interno (y = 3.50..6.80)
  const WT = 0.26;
  const C_PLY   = '#9a8460'; // compensado interno quente (sem linhas horizontais)
  const C_STUD  = '#675339'; // montantes verticais internos de madeira (V2 05s..24s)
  const C_FLOOR = '#585243'; // piso escuro madeira/concreto do 2º andar (V2 05s..24s)
  const C_DOOR  = '#3b5c3e'; // portas verdes características do Escritório
  const C_COUCH = '#8c4e32'; // sofá de couro marrom
  const C_DESK  = '#3d4248'; // mesa metálica escura Sala Sul

  const addWallX = (x, z0, z1, openings = [], col = C.corr, look = 'metal') => {
    const x0 = x - WT / 2, x1 = x + WT / 2;
    const ops = [...openings].sort((a, b) => a.a - b.a);
    let cur = z0;
    for (const op of ops) {
      if (op.a > cur + 0.01) bx(x0, cur, x1, op.a, H2, col, Y2, { look });
      if (op.y0 > 0.01) bx(x0, op.a, x1, op.b, op.y0, col, Y2, { look });
      if (op.y1 < H2 - 0.01) bx(x0, op.a, x1, op.b, H2 - op.y1, col, Y2 + op.y1, { look });
      cur = op.b;
    }
    if (cur < z1 - 0.01) bx(x0, cur, x1, z1, H2, col, Y2, { look });
  };
  const addWallZ = (z, x0, x1, openings = [], col = C.corr, look = 'metal') => {
    const z0 = z - WT / 2, z1 = z + WT / 2;
    const ops = [...openings].sort((a, b) => a.a - b.a);
    let cur = x0;
    for (const op of ops) {
      if (op.a > cur + 0.01) bx(cur, z0, op.a, z1, H2, col, Y2, { look });
      if (op.y0 > 0.01) bx(op.a, z0, op.b, z1, op.y0, col, Y2, { look });
      if (op.y1 < H2 - 0.01) bx(op.a, z0, op.b, z1, H2 - op.y1, col, Y2 + op.y1, { look });
      cur = op.b;
    }
    if (cur < x1 - 0.01) bx(cur, z0, x1, z1, H2, col, Y2, { look });
  };
  const addStudsX = (x, z0, z1, step = 1.45, skip = []) => {
    for (let z = z0 + 0.6; z < z1 - 0.3; z += step) {
      if (skip.some(([a, b]) => z >= a - 0.15 && z <= b + 0.15)) continue;
      bx(x - 0.03, z - 0.04, x + 0.03, z + 0.04, H2, C_STUD, Y2);
    }
  };
  const addStudsZ = (z, x0, x1, step = 1.45, skip = []) => {
    for (let x = x0 + 0.6; x < x1 - 0.3; x += step) {
      if (skip.some(([a, b]) => x >= a - 0.15 && x <= b + 0.15)) continue;
      bx(x - 0.04, z - 0.03, x + 0.04, z + 0.03, H2, C_STUD, Y2);
    }
  };
  const addBoardedX = (x, z, w, h, dir = -1) => {
    const x0 = dir < 0 ? x - 0.05 : x, x1 = dir < 0 ? x : x + 0.05;
    bx(x0, z - w / 2, x1, z + w / 2, h, '#ad9974', Y2 + 0.90);
    bx(x0 - 0.01, z - w / 2 - 0.06, x1 + 0.01, z - w / 2, h + 0.10, C_STUD, Y2 + 0.85);
    bx(x0 - 0.01, z + w / 2, x1 + 0.01, z + w / 2 + 0.06, h + 0.10, C_STUD, Y2 + 0.85);
    bx(x0 - 0.01, z - w / 2 - 0.06, x1 + 0.01, z + w / 2 + 0.06, 0.07, C_STUD, Y2 + 0.85);
    bx(x0 - 0.01, z - w / 2 - 0.06, x1 + 0.01, z + w / 2 + 0.06, 0.07, C_STUD, Y2 + 0.90 + h);
  };
  const addBoardedZ = (x, z, w, h, dir = 1) => {
    const z0 = dir > 0 ? z : z - 0.05, z1 = dir > 0 ? z + 0.05 : z;
    bx(x - w / 2, z0, x + w / 2, z1, h, '#ad9974', Y2 + 0.90);
    bx(x - w / 2 - 0.06, z0 - 0.01, x - w / 2, z1 + 0.01, h + 0.10, C_STUD, Y2 + 0.85);
    bx(x + w / 2, z0 - 0.01, x + w / 2 + 0.06, z1 + 0.01, h + 0.10, C_STUD, Y2 + 0.85);
    bx(x - w / 2 - 0.06, z0 - 0.01, x + w / 2 + 0.06, z1 + 0.01, 0.07, C_STUD, Y2 + 0.85);
    bx(x - w / 2 - 0.06, z0 - 0.01, x + w / 2 + 0.06, z1 + 0.01, 0.07, C_STUD, Y2 + 0.90 + h);
  };

  // 1) TÉRREO — Túnel Central (x=-22.35..-10.12, vão z=-3.11..+2.19 = 5.30 m x h=3.00 m -> W/H=1.77:1)
  {
    // Maciço sul estrutural do túnel recuado para z=2.19..5.35; ao longo da escada sul (z=5.35..5.66),
    // muro de blocos mais baixo (h=2.30m) que termina por volta da metade da subida (x=-22.35..-19.35 — V1 21s, V2 01s)!
    bx(-22.35, 2.19, -10.12, 5.35, Y2 - 0.20, C.conc, 0, { look: 'brick' });
    bx(-22.35, 5.35, -19.35, 5.66, 2.30, C.conc, 0, { look: 'brick' });
    bx(-19.35, 5.35, -10.12, 5.66, Y2 - 0.20, C.conc, 0, { look: 'brick' });
    bx(-22.35, -3.11, -10.12, 2.19, 0.22, C.woodDk, 3.08);
    for (let vx = -22.0; vx <= -10.5; vx += 1.05) {
      bx(vx - 0.07, -3.11, vx + 0.07, 2.19, 0.10, '#3b2e21', 2.98);
    }
    addStencilZ(-24.40, 1.72, -3.11, '01', '#555550', 0.80, 1);
    bx(-22.65, -3.08, -22.35, -2.90, 0.14, '#dcdbd4', 2.72);
    bx(-22.40, -3.11, -22.32, 2.19, 0.20, C.redTrim, 3.12);
  }

  // 2) TÉRREO — Corpo fechado entre Passagem Norte e Túnel Central
  bx(-16.91, -19.65, -10.12, -3.11, Y2 - 0.20, C.conc, 0, { look: 'brick' });
  // (Gabião duplo da face leste do Office agora construído na Área 3 com altura real 2.20m — V1 48s, 51s)

  // 3) TÉRREO — Passagem Norte + Poço fechado da Escada Norte (V1 44s & V2 33s)
  {
    bx(-16.91, -23.05, -10.12, -19.65, 0.45, C.woodDk, 2.95);
    for (let vx = -16.5; vx <= -10.5; vx += 1.10) {
      bx(vx - 0.06, -23.05, vx + 0.06, -19.65, 0.10, '#3b2e21', 2.85);
    }
    bx(-16.91, -25.65, -16.58, -23.05, Y2 - 0.20, C.conc, 0, { look: 'brick' });
    bx(-16.91, -23.28, -10.12, -23.00, Y2 - 0.20, C.conc, 0, { look: 'brick' });
    bx(-16.91, -25.65, -10.12, -25.44, 3.60, '#5a6066', 0, { look: 'brick' });
    bx(-17.12, -23.68, -16.91, -23.28, 0.58, C.metalMd, 1.10);
    bx(-17.01, -23.52, -16.93, -23.44, 1.65, '#9ea2a4', 1.68);
    bx(-16.96, -24.45, -16.91, -23.80, 0.72, '#d8d4c0', 1.15);
    bx(-16.97, -24.42, -16.92, -23.83, 0.16, '#285ca8', 1.70);
    bx(-16.97, -24.42, -16.92, -23.83, 0.16, '#d9b526', 1.50);
    bx(-17.18, -23.22, -16.91, -23.02, 0.16, '#dcdbd4', 2.78);
  }

  // 4) 2º ANDAR — LAJE DE PISO ESCURA CAMINHÁVEL (y = 3.30..3.50 m)
  bx(-16.91, -23.05, -10.12,  8.17, 0.20, C_FLOOR, Y2 - 0.20);
  bx(-22.35,  -3.11, -16.91,  5.62, 0.20, C_FLOOR, Y2 - 0.20);
  bx(-16.91, -25.55, -14.50, -23.05, 0.20, C_FLOOR, Y2 - 0.20);

  // 5) 2º ANDAR — PAREDES EXTERNAS, POÇO DA ESCADA NORTE E DIVISÓRIAS INTERNAS COM ABERTURAS REAIS
  {
    // Parede Leste (x=-10.12): 2 janelas abertas retrato 1.15 x 1.65 m (W/H = 0.70:1, píer central 3.35 m — V2 24s!)
    addWallX(-10.12, -23.05, 8.17, [
      { a: -18.55, b: -17.40, y0: 0.85, y1: 2.50 },
      { a: -14.05, b: -12.90, y0: 0.85, y1: 2.50 },
    ], C.corr, 'metal');
    bx(-10.28, -20.00, -10.25, -18.55, H2, C_PLY, Y2);
    bx(-10.28, -18.55, -10.25, -17.40, 0.85, C_PLY, Y2);
    bx(-10.28, -18.55, -10.25, -17.40, H2 - 2.50, C_PLY, Y2 + 2.50);
    bx(-10.28, -17.40, -10.25, -14.05, H2, C_PLY, Y2);
    bx(-10.31, -16.85, -10.26, -14.60, H2 - 0.35, '#8f8b7c', Y2, { look: 'metal' });
    bx(-10.33, -16.92, -10.26, -16.83, H2, C_STUD, Y2);
    bx(-10.33, -14.62, -10.26, -14.53, H2, C_STUD, Y2);
    bx(-10.28, -14.05, -10.25, -12.90, 0.85, C_PLY, Y2);
    bx(-10.28, -14.05, -10.25, -12.90, H2 - 2.50, C_PLY, Y2 + 2.50);
    bx(-10.28, -12.90, -10.25,   5.48, H2, C_PLY, Y2);
    addStudsX(-10.29, -20.00, 5.45, 1.45, [[-18.65, -17.30], [-16.95, -14.50], [-14.15, -12.80]]);
    for (const [za, zb] of [[-18.55, -17.40], [-14.05, -12.90]]) {
      bx(-10.32, za, -9.96, zb, 0.08, C.woodDk, Y2 + 0.79);
      bx(-10.32, za, -9.96, zb, 0.08, C.woodDk, Y2 + 2.50);
      bx(-10.32, za - 0.06, -9.96, za, 1.75, C.woodDk, Y2 + 0.80);
      bx(-10.32, zb, -9.96, zb + 0.06, 1.75, C.woodDk, Y2 + 0.80);
    }
    bx(-10.30, -11.30, -10.26, -10.55, 0.07, '#b8322a', Y2 + 1.55);
    bx(-10.30, -10.75, -10.26, -10.55, 0.24, '#b8322a', Y2 + 1.46);
    addBoardedX(-10.29, 2.20, 1.40, 1.45, -1);
    addBoardedX(-10.29, -0.80, 1.40, 1.45, -1);

    // Parede Oeste (x=-16.91):
    addWallX(-16.91, -25.55, -3.11, [], C.corr, 'metal');
    bx(-16.77, -20.00, -16.74,  -5.73, H2, C_PLY, Y2);
    addStudsX(-16.72, -20.00, -5.73, 1.45, [[-14.6, -12.7], [-12.2, -9.3]]);
    addBoardedX(-16.73, -13.65, 1.45, 1.45, 1);
    // Recuo do Sofá na Sala Norte (V2 14s, 15s): parede saliente à ESQUERDA do sofá (z=-9.15..-7.55) e sofá no recuo ao norte (z=-12.0..-9.5)
    bx(-16.85, -9.15, -15.30, -7.55, H2, C_PLY, Y2);
    bx(-15.33, -9.18, -15.27, -9.10, H2, C_STUD, Y2);
    bx(-15.33, -7.60, -15.27, -7.52, H2, C_STUD, Y2);
    // Divisória entre Sala Sul e Alcova Oeste (x=-16.91, V2 05s, 06s, 08s, 10s):
    // Fechada no trecho norte (z=-3.11..+2.05) com montantes + seta vermelha; vão aberto ao sul (z=+2.05..+5.48)
    addWallX(-16.91, -3.11, 2.05, [], C_PLY, 'plain');
    addStudsX(-16.77, -3.00, 1.95, 1.35);
    addStudsX(-17.05, -3.00, 1.95, 1.35);
    // Seta vermelha na parede oeste da Sala Sul apontando para o vão da Alcova (V2 05s, 06s, 08s)
    bx(-16.77, 1.15, -16.73, 1.78, 0.06, '#b8322a', Y2 + 1.85);
    bx(-16.77, 1.62, -16.73, 1.80, 0.22, '#b8322a', Y2 + 1.77);
    // PORTA SUL ESTREITA E ALTA (z=+6.32..+7.48 = 1.16m x 2.35m — fiel a V2 01s!)
    addWallX(-16.91, 5.62, 8.17, [{ a: 6.32, b: 7.48, y0: 0, y1: 2.35 }], C.corr, 'metal');
    bx(-17.06, 6.32, -16.76, 7.48, 0.10, C.corrDk, Y2 + 2.35);

    // Alcova Oeste sobre o Túnel (x=-22.35..-16.91, z=-3.11..+5.62)
    addWallX(-22.35, -3.11, 5.62, [], C.corr, 'metal');
    addWallZ(-3.11, -22.35, -16.91, [], C.corr, 'metal');
    addWallZ( 5.62, -22.35, -16.91, [], C.corr, 'metal');
    bx(-22.21, -2.98, -22.18,  5.48, H2, C_PLY, Y2);
    bx(-22.21, -2.98, -16.91, -2.95, H2, C_PLY, Y2);
    bx(-22.21,  5.45, -16.91,  5.48, H2, C_PLY, Y2);
    addStudsX(-22.16, -2.95, 5.45, 1.45);
    addStudsZ(-2.93, -22.18, -16.95, 1.45);
    addStudsZ( 5.43, -22.18, -16.95, 1.45, [[-20.5, -18.7]]);
    addBoardedZ(-19.60, 5.43, 1.50, 1.45, -1);
    addStencilZ(-20.40, Y2 + 1.35, 5.76, '01', '#6e6e68', 0.95, 1);

    // Parede Sul do Vestíbulo Sul
    addWallZ(8.17, -16.91, -10.12, [], C.corr, 'metal');

    // Divisória Sul (z=+5.62): PORTA VERDE SUL aberta (batente verde à esq em V2 05s!)
    addWallZ(5.62, -16.91, -10.12, [{ a: -12.15, b: -10.60, y0: 0, y1: 2.30 }], C_PLY, 'plain');
    addStudsZ(5.47, -16.85, -12.25, 1.45);
    bx(-12.26, 5.42, -12.10, 5.82, 2.34, C_DOOR, Y2);
    bx(-10.64, 5.42, -10.50, 5.82, 2.34, C_DOOR, Y2);
    bx(-12.26, 5.42, -10.50, 5.82, 0.10, C_DOOR, Y2 + 2.30);
    bx(-10.58, 4.35, -10.46, 5.55, 2.24, C_DOOR, Y2);

    // Passagem Intermediária (z=-5.60..-3.11)
    addWallZ(-3.11, -16.91, -10.12, [{ a: -12.25, b: -10.60, y0: 0, y1: 2.30 }], C_PLY, 'plain');
    addStudsZ(-2.96, -16.85, -12.35, 1.35);
    addWallZ(-5.60, -16.91, -10.12, [{ a: -12.25, b: -10.60, y0: 0, y1: 2.30 }], C_PLY, 'plain');
    addWallX(-12.55, -5.60, -3.11, [], C_PLY, 'plain');

    // Parede Norte da Sala Norte (z=-20.14): PORTA VERDE NORTE + "01"
    addWallZ(-20.14, -16.91, -10.12, [{ a: -16.30, b: -14.75, y0: 0, y1: 2.30 }], C.conc, 'brick');
    bx(-16.37, -20.30, -16.27, -19.98, 2.32, C_DOOR, Y2);
    bx(-14.78, -20.30, -14.68, -19.98, 2.32, C_DOOR, Y2);
    bx(-16.37, -20.30, -14.68, -19.98, 0.10, C_DOOR, Y2 + 2.30);
    bx(-16.38, -21.35, -16.28, -20.20, 2.24, C_DOOR, Y2);
    addStencilZ(-12.30, Y2 + 1.50, -19.98, '01', '#5a5a54', 0.72, 1);

    // POÇO FECHADO DA ESCADA NORTE (V1 44s & V2 33s — parede interna em L + paredes dos dois lados + patamar fechado ao fundo!)
    addWallX(-13.95, -23.05, -20.14, [], C_PLY, 'plain');
    addWallZ(-23.14, -16.91, -10.12, [{ a: -16.65, b: -14.65, y0: 0, y1: 2.35 }], '#8f846b', 'plain');
    addWallZ(-25.55, -16.91, -11.80, [], '#6a6f75', 'brick');
    bx(-11.94, -25.55, -11.74, -23.05, 1.40, C.corr, 5.40, { look: 'metal' });
  }

  // 6) 2º ANDAR — TELHADO COM CLARABÓIAS, VIGAS INTERNAS E COBERTURA DO POÇO DA ESCADA NORTE (y = 6.80..7.18 m)
  {
    const YT = Y2 + H2;
    for (let bz = -19.5; bz <= 5.0; bz += 1.75) {
      bx(-16.85, bz - 0.08, -10.18, bz + 0.08, 0.16, C.woodDk, YT - 0.16);
    }
    for (let bz = -2.5; bz <= 5.0; bz += 1.75) {
      bx(-22.28, bz - 0.08, -16.91, bz + 0.08, 0.16, C.woodDk, YT - 0.16);
    }
    bx(-16.91, -23.05, -10.12, -15.50, 0.22, C.corrDk, YT);
    bx(-16.91, -15.50, -15.20, -11.50, 0.22, C.corrDk, YT);
    bx(-11.80, -15.50, -10.12, -11.50, 0.22, C.corrDk, YT);
    bx(-16.91, -11.50, -10.12,   1.00, 0.22, C.corrDk, YT);
    bx(-16.91,   1.00, -15.20,   3.60, 0.22, C.corrDk, YT);
    bx(-11.80,   1.00, -10.12,   3.60, 0.22, C.corrDk, YT);
    bx(-16.91,   3.60, -10.12,   8.17, 0.22, C.corrDk, YT);
    bx(-22.35,  -3.11, -16.91,   5.62, 0.22, C.corrDk, YT);
    bx(-16.91, -25.55, -11.74, -23.05, 0.22, C.corrDk, YT); // cobertura completa do poço da Escada Norte
    bx(-15.60, -24.42, -14.40, -24.18, 0.08, '#fff7dc', YT - 0.08); // luminária no teto do poço (V1 44s)
    bx(-17.02, -23.15, -10.02,  8.27, 0.18, C.corrDk, YT + 0.22);
    bx(-22.45,  -3.20, -16.91,  5.72, 0.18, C.corrDk, YT + 0.22);
    bx(-16.20, -19.50, -10.80, -15.70, 0.40, C.tarp, YT + 0.22);
    bx(-16.20,  -9.00, -10.80,  -3.50, 0.40, C.tarp, YT + 0.22);
  }

  // 7) 2º ANDAR — MÓVEIS OBSERVADOS EM V2 05s–27s
  {
    // Alcova Oeste (V2 09s): 2 alvos de silhueta na parede norte (z=-2.88)
    for (const tx of [-20.80, -18.80]) {
      bx(tx - 0.32, -2.92, tx + 0.32, -2.74, 0.08, C.woodDk, Y2);
      bx(tx - 0.04, -2.86, tx + 0.04, -2.80, 1.55, C.woodDk, Y2 + 0.08);
      bx(tx - 0.30, -2.86, tx + 0.30, -2.81, 0.92, '#d8d2bf', Y2 + 0.85);
      bx(tx - 0.18, -2.82, tx + 0.18, -2.79, 0.56, '#3c3e42', Y2 + 0.92);
      bx(tx - 0.09, -2.82, tx + 0.09, -2.79, 0.20, '#3c3e42', Y2 + 1.50);
    }

    // Sala Sul (V2 05s, 06s, 08s, 11s): mesa metálica escura encostada na PAREDE OESTE fechada (x=-16.75..-15.65, z=-2.45..+0.85)
    bx(-16.72, -2.45, -15.68,  0.85, 0.07, C_DESK, Y2 + 0.72);
    bx(-16.68, -2.40, -15.72, -1.75, 0.72, '#2e3237', Y2);
    bx(-16.68,  0.15, -15.72,  0.80, 0.72, '#2e3237', Y2);
    // 2 gabinetes bege + 2 monitores escuros voltados para Leste
    bx(-16.62,  0.30, -16.12,  0.65, 0.52, '#cbc5b2', Y2 + 0.79);
    bx(-16.62, -1.05, -16.12, -0.70, 0.52, '#cbc5b2', Y2 + 0.79);
    bx(-16.28, -0.45, -16.16,  0.12, 0.42, '#1f2226', Y2 + 0.86);
    bx(-16.28, -0.22, -16.18, -0.10, 0.10, '#2a2d32', Y2 + 0.79);
    bx(-16.28, -1.95, -16.16, -1.38, 0.42, '#1f2226', Y2 + 0.86);
    bx(-16.28, -1.72, -16.18, -1.60, 0.10, '#2a2d32', Y2 + 0.79);

    // Sala Norte — 2 armários metálicos cinza + lixeira encostados na parede oeste à esquerda da parede saliente (V2 14s, 15s)
    bx(-16.72, -7.45, -16.18, -6.82, 1.88, '#6e767b', Y2, { look: 'metal' });
    bx(-16.72, -6.78, -16.18, -6.15, 1.88, '#666e73', Y2, { look: 'metal' });
    bx(-16.68, -6.10, -16.26, -5.74, 0.52, '#3a3e42', Y2);

    // Sala Norte — Sofá de couro marrom dentro do recuo à direita da parede saliente (V2 14s, 15s; piso liso sem estrado inventado)
    bx(-16.72, -12.00, -15.78, -9.55, 0.44, C_COUCH, Y2);
    bx(-16.72, -12.00, -16.40, -9.55, 0.92, C_COUCH, Y2);
    bx(-16.72, -12.00, -15.78, -11.70, 0.66, '#784028', Y2);
    bx(-16.72,  -9.85, -15.78, -9.55, 0.66, '#784028', Y2);

    // Sala Norte — Mesa de madeira sobre estrado com monitor + PC bege
    bx(-13.45, -12.80, -10.80, -10.50, 0.14, C.woodDk, Y2);
    bx(-13.05, -12.35, -11.05, -10.95, 0.08, C.woodDk, Y2 + 0.86);
    bx(-13.00, -12.30, -11.10, -11.00, 0.72, '#8b7b5e', Y2 + 0.14);
    bx(-12.60, -11.80, -11.95, -11.68, 0.44, '#1f2226', Y2 + 1.02);
    bx(-12.34, -11.78, -12.20, -11.68, 0.10, '#2a2d32', Y2 + 0.94);
    bx(-11.75, -11.95, -11.42, -11.45, 0.52, '#cbc5b2', Y2 + 0.94);

    // Sala Norte — Quadro branco em cavalete
    bx(-16.65, -16.60, -16.45, -14.90, 0.06, '#585c60', Y2);
    bx(-16.58, -16.50, -16.52, -16.44, 1.85, '#585c60', Y2);
    bx(-16.58, -15.04, -16.52, -14.98, 1.85, '#585c60', Y2);
    bx(-16.54, -16.48, -16.48, -15.00, 1.05, '#e8e7e0', Y2 + 0.82);
  }

  // 8) ESCADA SUL (18 degraus vazados + corrimão mais limpo)
  {
    const N = 18;
    const x0 = -22.20, x1 = -16.91, z0 = 5.74, z1 = 8.05, H = Y2;
    const run = (x1 - x0) / N, rise = H / N;
    for (let i = 0; i < N; i++) {
      const sx0 = x0 + i * run, sx1 = sx0 + run + 0.04, sy = (i + 1) * rise;
      bx(sx0, z0, sx1, z1, 0.065, C.wood, sy - 0.065, { stair: true });
      bx(sx0, z0 - 0.07, sx1, z0, 0.22, C.woodDk, Math.max(0, sy - 0.22));
      bx(sx0, z1, sx1, z1 + 0.07, 0.22, C.woodDk, Math.max(0, sy - 0.22));
      if (i === 0 || i === 6 || i === 12 || i === N - 1) {
        bx(sx0 + 0.04, z0 - 0.06, sx0 + 0.10, z0, 0.90, C.woodDk, sy);
        bx(sx0 + 0.04, z1, sx0 + 0.10, z1 + 0.06, 0.90, C.woodDk, sy);
      }
    }
    const M = 54, mr = (x1 - x0) / M, mh = H / M;
    for (let j = 0; j < M; j++) {
      const rx0 = x0 + j * mr, rx1 = rx0 + mr + 0.02, ry = (j + 0.5) * mh + 0.88;
      bx(rx0, z0 - 0.06, rx1, z0, 0.055, C.woodDk, ry);
      bx(rx0, z1, rx1, z1 + 0.06, 0.055, C.woodDk, ry);
    }
  }

  // 9) ESCADA NORTE dentro do poço coberto (desce de Oeste p/ Leste x=-14.55..-10.12, z=-25.40..-23.30)
  {
    const N = 18;
    const xTop = -14.55, xBot = -10.12, z0 = -25.40, z1 = -23.30, H = Y2;
    const run = (xBot - xTop) / N, rise = H / N;
    for (let i = 0; i < N; i++) {
      const sx1 = xBot - i * run, sx0 = sx1 - run - 0.04, sy = (i + 1) * rise;
      bx(sx0, z0, sx1, z1, 0.065, C.wood, sy - 0.065, { stair: true });
      bx(sx0, z0 - 0.06, sx1, z0, 0.20, C.woodDk, Math.max(0, sy - 0.20));
      bx(sx0, z1, sx1, z1 + 0.06, 0.20, C.woodDk, Math.max(0, sy - 0.20));
      if (i === 0 || i === 6 || i === 12 || i === N - 1) {
        bx(sx0 + 0.04, z0 - 0.05, sx0 + 0.10, z0, 0.88, C.woodDk, sy);
        bx(sx0 + 0.04, z1, sx0 + 0.10, z1 + 0.05, 0.88, C.woodDk, sy);
      }
    }
    const M = 54, mr = (xBot - xTop) / M, mh = H / M;
    for (let j = 0; j < M; j++) {
      const rx1 = xBot - j * mr, rx0 = rx1 - mr - 0.02, ry = (j + 0.5) * mh + 0.86;
      bx(rx0, z0 - 0.055, rx1, z0, 0.05, C.woodDk, ry);
      bx(rx0, z1, rx1, z1 + 0.055, 0.05, C.woodDk, ry);
    }
  }

  // Passarela amarela elevada oeste — começa SOBRE a porta da Escada Sul (z=+5.70..+25.69, fiel a V2 01s e V1 13s!)
  {
    const yCat = 7.18;
    bx(-17.45, 5.70, -15.20, 25.69, 0.18, C.yellow, yCat);
    bx(-17.45, 5.70, -17.33, 25.69, 0.10, C.yellowDk, yCat + 1.02);
    bx(-17.45, 5.70, -17.33, 25.69, 0.08, C.yellowDk, yCat + 0.52);
    bx(-15.32, 5.70, -15.20, 25.69, 0.10, C.yellowDk, yCat + 1.02);
    bx(-15.32, 5.70, -15.20, 25.69, 0.08, C.yellowDk, yCat + 0.52);
    for (let pz = 6.2; pz <= 25.0; pz += 2.6) {
      bx(-17.45, pz - 0.06, -17.33, pz + 0.06, 1.02, C.yellowDk, yCat + 0.18);
      bx(-15.32, pz - 0.06, -15.20, pz + 0.06, 1.02, C.yellowDk, yCat + 0.18);
    }
  }

  // -------------------------------------------------------------------------
  // 3. CENÁRIO EXTERNO FORA DO PERÍMETRO (PALMEIRAS — FORA DO LIMITE JOGÁVEL)
  // -------------------------------------------------------------------------
  const palmSpots = [
    [-43, -29, 10.5], [-34, -30, 11.5], [-23, -30, 10.0], [-12, -31, 11.0],
    [-49, -12, 10.5], [-50,   2, 11.0], [-48,  14, 10.0],
    [-36,  30, 11.0], [-24,  31, 10.0], [ 49,  -8, 10.5], [ 49,   9, 11.0],
  ];
  for (const [px, pz, ph] of palmSpots) {
    bx(px - 0.24, pz - 0.24, px + 0.24, pz + 0.24, ph, '#6b533c', 0);
    rbx(px, pz, 4.8, 0.62, 0.22, '#4d6b3b', ph - 0.1, 0.2);
    rbx(px, pz, 4.8, 0.62, 0.22, '#446134', ph - 0.1, Math.PI / 2 + 0.2);
    rbx(px, pz, 4.0, 0.52, 0.20, '#557542', ph + 0.2, Math.PI / 4);
    rbx(px, pz, 4.0, 0.52, 0.20, '#4a6838', ph + 0.2, -Math.PI / 4);
  }

  // -------------------------------------------------------------------------
  // 3B. ÁREA 3: CONTÊINERES (V3 01s–59s, V1 44s–51s, V2 33s–40s)
  //     Medidas 1:1 de PLANTA-AREA3-CONTEINERES.md (SCALE = 1.09 aplicado ao fim)
  // -------------------------------------------------------------------------
  {
    const C_CONT_G  = '#c2beb2'; // contêiner cinza/off-white (02 e horizontal norte)
    const C_CONT_GF = '#959186'; // moldura contêiner cinza
    const C_CONT_R  = '#9e3430'; // contêiner vermelho industrial
    const C_CONT_RF = '#6f211e'; // moldura contêiner vermelho
    const C_TANK_W  = '#d9d8d1'; // tanque branco ISO
    const C_TANK_B  = '#234c82'; // gaiola metálica azul do tanque
    const C_GAB_F   = '#5c5a50'; // arame/borda do gabião
    const C_PLANK   = '#b5a27d'; // pranchas de madeira caminháveis no topo

    // Contêiner ISO fechado (h = 2.59 m) com moldura de cantos, topo/base e portas metálicas nas pontas
    const addContainer = (x0, z0, x1, z1, y0, col, frameCol, axis = 'x') => {
      const H = 2.59, ft = 0.10;
      bx(x0, z0, x1, z1, H, col, y0, { look: 'metal' });
      // Moldura perimetral superior e inferior
      bx(x0 - 0.02, z0 - 0.02, x1 + 0.02, z1 + 0.02, ft, frameCol, y0);
      bx(x0 - 0.02, z0 - 0.02, x1 + 0.02, z1 + 0.02, ft, frameCol, y0 + H - ft);
      // 4 pilares de canto
      for (const [cx, cz] of [[x0, z0], [x1 - ft, z0], [x0, z1 - ft], [x1 - ft, z1 - ft]]) {
        bx(cx - 0.02, cz - 0.02, cx + ft + 0.02, cz + ft + 0.02, H, frameCol, y0);
      }
      // Trincos/barras verticais de portas fechadas nas duas pontas
      if (axis === 'z') {
        const xm = (x0 + x1) / 2;
        for (const dz of [z0 - 0.03, z1]) {
          bx(xm - 0.03, dz, xm + 0.03, dz + 0.03, H - 0.24, '#444648', y0 + 0.12);
          bx(xm - 0.42, dz, xm - 0.36, dz + 0.03, H - 0.28, '#55585c', y0 + 0.14);
          bx(xm + 0.36, dz, xm + 0.42, dz + 0.03, H - 0.28, '#55585c', y0 + 0.14);
        }
      } else {
        const zm = (z0 + z1) / 2;
        for (const dx of [x0 - 0.03, x1]) {
          bx(dx, zm - 0.03, dx + 0.03, zm + 0.03, H - 0.24, '#444648', y0 + 0.12);
          bx(dx, zm - 0.42, dx + 0.03, zm - 0.36, H - 0.28, '#55585c', y0 + 0.14);
          bx(dx, zm + 0.36, dx + 0.03, zm + 0.42, H - 0.28, '#55585c', y0 + 0.14);
        }
      }
    };

    // Gabião modular com aparência real de pilhas de gabiões (módulos quadrados ~1.25m, frestas, cor palha/areia e malha escura)
    const addGabion = (x0, z0, x1, z1, h, y0 = 0, extra = null) => {
      const lx = x1 - x0, lz = z1 - z0;
      const nx = Math.max(1, Math.round(lx / 1.28));
      const nz = Math.max(1, Math.round(lz / 1.28));
      const dx = lx / nx, dz = lz / nz, gap = 0.04;
      const gCol1 = '#a5987c', gCol2 = '#998d73', gTop = '#8d826a';
      for (let ix = 0; ix < nx; ix++) {
        for (let iz = 0; iz < nz; iz++) {
          const mx0 = x0 + ix * dx + (ix > 0 ? gap * 0.5 : 0);
          const mx1 = x0 + (ix + 1) * dx - (ix < nx - 1 ? gap * 0.5 : 0);
          const mz0 = z0 + iz * dz + (iz > 0 ? gap * 0.5 : 0);
          const mz1 = z0 + (iz + 1) * dz - (iz < nz - 1 ? gap * 0.5 : 0);
          const col = (ix + iz) % 2 === 0 ? gCol1 : gCol2;
          bx(mx0, mz0, mx1, mz1, h, col, y0, extra);
          // Cinta metálica superior e intermediária (se 2 níveis) + tampa de areia/cascalho
          bx(mx0 - 0.015, mz0 - 0.015, mx1 + 0.015, mz1 + 0.015, 0.05, C_GAB_F, y0 + h - 0.05);
          bx(mx0 + 0.04, mz0 + 0.04, mx1 - 0.04, mz1 - 0.04, 0.03, gTop, y0 + h - 0.02);
          if (h > 1.55) {
            bx(mx0 - 0.015, mz0 - 0.015, mx1 + 0.015, mz1 + 0.015, 0.06, C_GAB_F, y0 + h * 0.50);
          }
          // Hastes verticais da gaiola metálica nos 4 cantos do módulo
          for (const [cx, cz] of [[mx0, mz0], [mx1 - 0.04, mz0], [mx0, mz1 - 0.04], [mx1 - 0.04, mz1 - 0.04]]) {
            bx(cx, cz, cx + 0.04, cz + 0.04, h, C_GAB_F, y0);
          }
        }
      }
    };

    // 1) Faixa vermelha superior no muro perimetral norte (V3 16s, 18s, 20s)
    bx(-10.12, -25.67, 14.66, -25.61, 0.22, C.redTrim, 3.16);

    // 2) Contêiner Cinza '02' (vertical N-S — V1 44s, V3 13s, 16s, 17s, 19s, 31s, 48s)
    addContainer(-5.33, -23.47, -3.07, -17.14, 0, C_CONT_G, C_CONT_GF, 'z');
    addStencilX(-5.33, 1.15, -21.20, '02', '#a63830', 0.85, -1); // face oeste
    addStencilX(-3.07, 1.15, -21.20, '02', '#a63830', 0.85,  1); // face leste (V3 31s, 47s)
    bx(-3.12, -23.51, -3.02, -23.47, 0.34, '#d8b42c', 1.55);     // placa amarela 2,6m na quina NE (V3 17s, 18s)

    // 3) Contêiner Cinza Horizontal Norte (E-W — V3 19s, 20s, 21s, 31s, 46s)
    addContainer(2.81, -23.02, 9.30, -20.66, 0, C_CONT_G, C_CONT_GF, 'x');

    // 4) Bloco Central de Contêineres Vermelhos (1º e 2º níveis — fiel ao tac map e V3 15s, 19s, 31s–56s)
    // 4a. Contêiner Vermelho Norte 1º nível (E-W, portas voltadas p/ oeste em V3 15s, topo caminhável — V3 15s, 19s, 32s, 33s, 46s!)
    addContainer(1.01, -12.60,  8.35, -10.05, 0,   C_CONT_R, C_CONT_RF, 'x');
    bx(1.10, -12.50,  8.32, -10.12, 0.05, C_PLANK, 2.59); // pranchas caminháveis no topo
    bx(3.80, -12.64,  6.70, -12.60, 0.34, '#dcdad2', 1.72); // faixa gráfica clara na face norte (V3 19s, 33s)
    // 4b. Perna Oeste 1º e 2º níveis (N-S, a partir de z=-10.05 p/ sul — deixa frente norte de 1º nível livre como em V3 15s e 19s!)
    addContainer(1.01, -10.05,  3.64, -3.56, 0,    C_CONT_R, C_CONT_RF, 'z');
    addContainer(1.01, -10.05,  3.64, -3.56, 2.59, C_CONT_R, C_CONT_RF, 'z');
    // 4c. Núcleo Centro-Sul 1º nível + 2º nível (empilhado, contorno hachurado do tac map)
    addContainer(3.64, -10.05,  8.35, -3.56, 0,    C_CONT_R, C_CONT_RF, 'x');
    addContainer(3.64,  -8.55, 10.24, -6.08, 2.59, C_CONT_R, C_CONT_RF, 'x');
    bx(5.30,  -8.59,  8.40,  -8.55, 0.56, '#dcdad2', 4.10); // marca gráfica clara 2º nível norte (V3 32s, 37s)
    addContainer(3.64,  -6.08,  8.14, -3.56, 2.59, C_CONT_R, C_CONT_RF, 'x');
    // 4d. Contêiner Vermelho Leste 1º nível (topo caminhável — V3 38s, 43s, 56s)
    addContainer(8.35,  -7.45, 14.66, -5.02, 0,    C_CONT_R, C_CONT_RF, 'x');
    bx(8.35,  -7.45, 14.55,  -5.08, 0.05, C_PLANK, 2.59); // tábuas caminháveis até a borda sul
    bx(9.90,  -5.02, 12.80,  -4.98, 0.34, '#dcdad2', 1.72); // faixa gráfica clara na face sul (V3 56s)

    // 5) Tanque ISO Branco em Estrutura Azul (E-W, topo caminhável — V3 31s, 32s, 34s, 35s, 46s)
    {
      const tx0 = 8.35, tx1 = 14.60, tz0 = -9.82, tz1 = -7.45, th = 2.59, b = 0.14;
      // Gaiola metálica azul (4 cantos + 4 vigas longitudinais + 4 transversais)
      for (const [cx, cz] of [[tx0, tz0], [tx1 - b, tz0], [tx0, tz1 - b], [tx1 - b, tz1 - b]]) {
        bx(cx, cz, cx + b, cz + b, th, C_TANK_B, 0);
      }
      for (const cy of [0, th - b]) {
        bx(tx0, tz0, tx1, tz0 + b, b, C_TANK_B, cy);
        bx(tx0, tz1 - b, tx1, tz1, b, C_TANK_B, cy);
        bx(tx0, tz0, tx0 + b, tz1, b, C_TANK_B, cy);
        bx(tx1 - b, tz0, tx1, tz1, b, C_TANK_B, cy);
      }
      // Corpo cilíndrico branco liso (sem corrugado!) aproximado por 3 prismas chanfrados
      const cx0 = tx0 + 0.22, cx1 = tx1 - 0.22;
      bx(cx0, tz0 + 0.14, cx1, tz1 - 0.14, 1.32, C_TANK_W, 0.62); // faixa central larga
      bx(cx0, tz0 + 0.34, cx1, tz1 - 0.34, 1.88, C_TANK_W, 0.34); // corpo médio
      bx(cx0, tz0 + 0.58, cx1, tz1 - 0.58, 2.24, C_TANK_W, 0.16); // coroa superior/inferior
      // Faixa vermelha na face norte do cilindro (V3 32s, 34s)
      bx(tx0 + 1.15, tz0 + 0.11, tx0 + 2.85, tz0 + 0.15, 0.22, '#c8322c', 1.48);
      // Passarela de tábuas caminháveis no topo do tanque (liga contêiner norte-centro ao contêiner leste!)
      bx(tx0, tz0, tx1, tz1, 0.05, C_PLANK, th);
    }

    // 6) Gabiões reais da Área 3 + acessos de subida no topo (Δy = 1.30m 1:1 = 1.42m final <= pulo 1.50m!)
    // 6a. Barreira de gabiões duplos a oeste dos contêineres vermelhos (V3 03s, 05s, 15s, 50s)
    addGabion(-5.62, -9.82,  1.01, -8.55, 2.20, 0);
    addGabion(-0.80, -8.55,  1.01, -7.27, 2.20, 0);
    // 6b. Gabião duplo na parede leste do Office (V1 48s, 51s, V3 03s, 07s)
    addGabion(-10.12, -6.19, -7.88, -4.91, 2.20, 0);
    // 6c. Gabiões baixos no corredor central (Center — V1 49s, V2 40s, V3 09s, 11s) + galão azul
    addGabion(-6.64, -1.54, -4.09,  0.86, 1.30, 0, { cover: true });
    bx(-5.30, -1.35, -5.02, -1.07, 0.28, C.blue, 1.30); // galão azul no canto norte do gabião (não barra tiros a y=1.6m)
    // 6d. Subida norte na frente do tanque branco em 2 degraus confortáveis (Δy <= 0.97m finais << pulo 1.505m! — V3 34s, 36s)
    addGabion(9.98, -11.15, 11.20, -9.90, 0.88, 0, { cover: true }); // degrau 1 (0.96m final)
    addGabion(8.55, -11.15,  9.94, -9.82, 1.75, 0);                  // degrau 2 (1.91m final -> topo 2.88m: Δy=0.97m)
    // Prancha de ligação contínua no topo entre Contêiner Norte e Tanque Branco
    bx(7.80, -10.05, 8.65, -8.55, 0.05, C_PLANK, 2.59);
    // 6e. Gabiões na face sul do contêiner vermelho leste (V3 56s — subida sul em 2 degraus confortáveis: 1.14m -> 2.13m -> 2.88m!)
    addGabion(8.14,  -5.02,  9.60, -3.75, 1.95, 0);                  // pilha dupla (2.13m final -> topo 2.88m: Δy=0.75m)
    addGabion(9.65,  -5.02, 11.40, -3.80, 1.05, 0, { cover: true }); // gabião simples (1.14m final -> pilha dupla: Δy=0.99m)
    addGabion(13.10, -5.02, 14.55, -3.85, 1.05, 0, { cover: true });

    // 7) Detalhes reais observados em V3 (alvo azul/amarelo junto ao prédio leste em V3 32s, cones em V3 05s/52s)
    bx(14.15, -11.85, 14.52, -11.35, 0.08, C.metalDk, 0);
    bx(14.28, -11.66, 14.38, -11.54, 1.55, C.metalDk, 0.08);
    bx(14.18, -11.66, 14.48, -11.56, 0.72, '#2a568f', 0.92);
    bx(14.24, -11.67, 14.42, -11.55, 0.34, '#d9a528', 1.15);
    for (const [cx, cz] of [[0.78, -5.95], [1.20, -3.32]]) {
      bx(cx - 0.16, cz - 0.16, cx + 0.16, cz + 0.16, 0.05, C.rubber, 0);
      bx(cx - 0.10, cz - 0.10, cx + 0.10, cz + 0.10, 0.45, C.orange, 0.05);
    }

    // 8) Passarela Amarela Leste (elevada, inacessível — com guarda-corpos e pilares amarelos de V3 15s, 45s, 56s)
    {
      const yCat = 6.90;
      bx(5.70, -25.65, 7.95, 25.69, 0.20, C.yellow, yCat);
      bx(5.70, -25.65, 5.82, 25.69, 0.10, C.yellowDk, yCat + 1.02);
      bx(5.70, -25.65, 5.82, 25.69, 0.08, C.yellowDk, yCat + 0.52);
      bx(7.83, -25.65, 7.95, 25.69, 0.10, C.yellowDk, yCat + 1.02);
      bx(7.83, -25.65, 7.95, 25.69, 0.08, C.yellowDk, yCat + 0.52);
      // Pilares amarelos verticais de sustentação fora das rotas principais (V3 15s, 45s, 56s)
      for (const [px, pz] of [[5.78, -25.10], [7.80, -25.10], [7.80, -3.40]]) {
        bx(px - 0.11, pz - 0.11, px + 0.11, pz + 0.11, yCat, C.yellowDk, 0, { look: 'metal' });
      }
    }

    // 9) Ponte/passagem coberta NE ligando Contêineres ao Beco (V3 21s, 23s, 30s — vão livre h=3.35m)
    bx(14.66, -22.39, 19.65, -16.54, 2.15, C.conc, 3.35, { look: 'brick' });
    bx(14.66, -22.39, 19.65, -16.54, 0.14, C.woodDk, 3.28);
  }

  // -------------------------------------------------------------------------
  // 3C. ÁREA 4: LADO LESTE — BECO, RUA PRINCIPAL, PORTÃO BRAVO E FAVELA
  //     Fontes: V4 (01s–60s), V3 (20s–30s, 55s–59s), V5 (20s–40s), PLANTA-AREA4-LESTE.md
  // -------------------------------------------------------------------------
  {
    const C_EAST_W  = '#bab7ae'; // concreto claro dos prédios do Beco e Rua Principal
    const C_EAST_DK = '#86847d'; // molduras / capamentos
    const C_PLY_S   = '#9c8663'; // compensado / madeira da Favela (V4 38s–53s)
    const C_PLY_DK  = '#6e5b41'; // vigas / batentes da Favela
    const C_DOOR_BR = '#5c422c'; // portas de madeira marrom da Favela
    const C_BRAVO_B = '#5b6394'; // painel azul-roxo inferior do Portão Bravo (V4 21s, V5 28s)
    const C_GAB_F   = '#5c5a50';

    // Helper local de gabião modular para a Área 4 (mesmo visual de gabião real)
    const addGabion4 = (x0, z0, x1, z1, h, y0 = 0, extra = null) => {
      const lx = x1 - x0, lz = z1 - z0;
      const nx = Math.max(1, Math.round(lx / 1.28));
      const nz = Math.max(1, Math.round(lz / 1.28));
      const dx = lx / nx, dz = lz / nz, gap = 0.04;
      for (let ix = 0; ix < nx; ix++) {
        for (let iz = 0; iz < nz; iz++) {
          const mx0 = x0 + ix * dx + (ix > 0 ? gap * 0.5 : 0);
          const mx1 = x0 + (ix + 1) * dx - (ix < nx - 1 ? gap * 0.5 : 0);
          const mz0 = z0 + iz * dz + (iz > 0 ? gap * 0.5 : 0);
          const mz1 = z0 + (iz + 1) * dz - (iz < nz - 1 ? gap * 0.5 : 0);
          bx(mx0, mz0, mx1, mz1, h, (ix + iz) % 2 === 0 ? '#a5987c' : '#998d73', y0, extra);
          bx(mx0 - 0.015, mz0 - 0.015, mx1 + 0.015, mz1 + 0.015, 0.05, C_GAB_F, y0 + h - 0.05);
          if (h > 1.55) bx(mx0 - 0.015, mz0 - 0.015, mx1 + 0.015, mz1 + 0.015, 0.06, C_GAB_F, y0 + h * 0.50);
          for (const [cx, cz] of [[mx0, mz0], [mx1 - 0.04, mz0], [mx0, mz1 - 0.04], [mx1 - 0.04, mz1 - 0.04]]) {
            bx(cx, cz, cx + 0.04, cz + 0.04, h, C_GAB_F, y0);
          }
        }
      }
    };

    // === 4A. BECO (BACK ALLEY — NE: V3 25–29s, V4 01–13s, 19s, V5 32s) ===
    // Bloco perimetral NE (canto_ne_bloco) com canto chanfrado 45° real
    bx(14.66, -25.65, 38.48, -22.39, 5.50, C_EAST_W, 0, { look: 'brick' });
    bx(35.06, -15.80, 38.48,  -5.77, 5.50, C_EAST_W, 0, { look: 'brick' });
    // Chanfro 45° ligando (28.50, -22.39) a (35.06, -15.80) + preenchimento do canto NE
    rbx(33.20, -20.55, 9.60, 4.20, 5.50, C_EAST_W, 0, -Math.PI / 4, { look: 'brick' });
    bx(33.80, -22.39, 38.48, -15.80, 5.50, C_EAST_W, 0, { look: 'brick' });
    bx(14.66, -25.70, 38.52, -22.34, 0.14, C_EAST_DK, 5.50);
    bx(35.00, -15.85, 38.52,  -5.72, 0.14, C_EAST_DK, 5.50);
    // Janelas escuras 2º andar + porta dupla marrom no bloco NE (V4 03s, 19s)
    addWindowZ(22.50, 3.30, -22.39, 1.30, 1.35, 1);
    addWindowZ(26.20, 3.30, -22.39, 1.30, 1.35, 1);
    bx(23.50, -22.42, 26.20, -22.34, 2.35, C_DOOR_BR, 0);
    addWindowX(35.06, 3.30, -12.50, 1.30, 1.35, -1);
    addWindowX(35.06, 3.30,  -8.80, 1.30, 1.35, -1);

    // Prédio separador Contêineres / Beco (bloco_central_leste_n: x=14.66..19.65, z=-16.54..-1.99)
    bx(14.66, -16.54, 19.65, -1.99, 5.50, C_EAST_W, 0, { look: 'brick' });
    bx(14.62, -16.58, 19.69, -1.95, 0.14, C_EAST_DK, 5.50);
    addWindowX(19.65, 3.30, -13.00, 1.25, 1.35, 1);
    addWindowX(19.65, 3.30,  -8.50, 1.25, 1.35, 1);
    // Seta vermelha na fachada leste do bloco separador (V3 29s, V4 01s)
    bx(19.65, -15.30, 19.70, -14.55, 0.08, '#b8322a', 1.65);
    bx(19.65, -14.75, 19.70, -14.50, 0.24, '#b8322a', 1.57);

    // Laje/barreira diagonal de concreto com faixa vermelha no Beco (back_alley_laje_diag — V3 25s–29s, V4 03s, 05s)
    rbx(26.36, -13.91, 4.20, 1.20, 2.35, '#a8a69e', 0, -Math.PI / 4, { look: 'brick' });
    rbx(26.36, -13.91, 4.30, 1.38, 0.28, C_EAST_DK, 0, -Math.PI / 4);
    rbx(26.36, -13.91, 4.26, 1.26, 0.24, C.redTrim, 1.92, -Math.PI / 4);

    // Parede fina separadora Beco / Rua Principal (parede_back_alley_leste — V4 01s, 05s, 09s, 13s)
    bx(19.65, -5.06, 24.94, -4.76, 2.85, C_EAST_W, 0, { look: 'brick' });
    bx(19.65, -5.09, 24.94, -4.73, 0.22, C.redTrim, 2.40);

    // Detalhes observados no Beco: tanques IBC + barris azuis junto ao bloco leste + cone laranja (V4 05s, 07s, V5 32s)
    for (const bz of [-10.80, -9.55, -8.30]) {
      bx(33.75, bz - 0.50, 34.95, bz + 0.50, 1.10, '#cfd2d4', 0, { look: 'metal', cover: true });
      bx(33.72, bz - 0.52, 34.98, bz + 0.52, 0.08, C.metalDk, 1.04);
    }
    bx(33.90, -7.45, 34.60, -6.75, 0.96, C.blue, 0, { cover: true });
    bx(26.80, -18.20, 27.14, -17.86, 0.05, C.rubber, 0);
    bx(26.86, -18.14, 27.08, -17.92, 0.45, C.orange, 0.05);

    // === 4B. RUA PRINCIPAL (MAIN STREET — V4 14–19s, V3 57–59s, V5 34–40s) ===
    // Muro do Portão Bravo (muro_main_bravo_n): mesmo conjunto de muro_alpha_underpass,
    // com bancada e placas na face leste. Comprimento e posição central mantidos.
    // Bloqueia a linha de tiro central, conforme alteração solicitada.
    {
      // Altura reduzida proporcionalmente para enxergar por cima estando no tampo da bancada.
      const VH = 2.00 / 2.56;
      bx(28.95, -4.35, 29.30,  0.15, 2.48 * VH, C.conc, 0, { look: 'brick' });
      bx(28.92, -4.37, 29.33,  0.17, 0.08 * VH, C.concDk, 2.48 * VH); // capa
      // Ponta norte quebrada em blocos alternados (z=-4.76..-4.35)
      for (let cy = 0; cy < 11; cy++) {
        const ext = (cy % 2 === 0) ? 0.41 : 0.18;
        if (cy === 5 || cy === 9) continue;
        bx(28.95, -4.35 - ext, 29.30, -4.35, 0.21 * VH, C.conc, cy * 0.22 * VH, { look: 'brick' });
      }
      // Bancada e placas: mesmas medidas do muro oeste, girados 180°.
      bx(29.32, -4.00, 30.18, -0.15, 0.07, C.bench, 0.82); // tampo
      bx(29.36, -3.93, 30.13, -0.23, 0.05, C.woodDk, 0.24); // prateleira inferior
      for (const lz of [-2.22, -0.45, -0.30, 1.48].map(z => +(-2.45 - z).toFixed(3))) {
        bx(30.07, lz - 0.04, 30.15, lz + 0.04, 0.82, C.woodDk, 0);
        bx(29.33, lz - 0.04, 29.41, lz + 0.04, 0.82, C.woodDk, 0);
      }
      // 2 placas branco/vermelho na parede atrás da bancada (V1 07s, 35s)
      bx(29.30, -3.00, 29.34, -2.50, 0.36, '#e5e2d8', 1.26);
      bx(29.31, -2.96, 29.35, -2.54, 0.14, '#c2342c', 1.44);
      bx(29.30, -1.65, 29.34, -1.30, 0.32, '#e5e2d8', 1.29);
      bx(29.31, -1.61, 29.35, -1.34, 0.10, '#c2342c', 1.46);
    }

    // Bloco norte da Favela / Rua Principal (shanty_bloco_norte: 3 volumes no contorno exato do tac map!)
    // Fachada cinza de 2 andares (concreto cinza até h=4.95m) + volume escalonado oeste (h=3.55m) + porta no térreo (V4 09s, 13s, 15s)
    const addShantyNorthBlock = (x0, z0, x1, z1, h = 4.95) => {
      bx(x0, z0, x1, z1, h, C_EAST_W, 0, { look: 'brick' });
      bx(x0 - 0.04, z0 - 0.04, x1 + 0.04, z1 + 0.04, 0.14, C_EAST_DK, h);
    };
    addShantyNorthBlock(18.50, 3.26, 29.21, 7.57, 4.95); // corpo principal 2 andares cinza
    addShantyNorthBlock(27.30, 0.15, 29.21, 3.26, 4.95); // saliência NE cinza
    addShantyNorthBlock(13.24, 4.95, 18.50, 7.57, 3.55); // volume escalonado à direita (oeste) visto em V4 09s
    // Porta escura no térreo da fachada norte + janelas com moldura no 2º andar + placa "X" vermelho (V4 09s, 13s)
    bx(22.25, 3.20, 23.55, 3.28, 2.25, '#2d2d2a', 0); // porta no térreo
    bx(22.15, 3.18, 23.65, 3.28, 0.12, C_EAST_DK, 2.25); // verga da porta
    for (const wx of [20.30, 25.60]) {
      bx(wx - 0.55, 3.21, wx + 0.55, 3.27, 1.25, '#464540', 3.15);
      bx(wx - 0.55, 3.21, wx + 0.55, 3.27, 1.25, '#59554c', 0.90);
    }
    bx(22.35, 3.20, 23.55, 3.26, 1.25, '#dcdad0', 3.15); // placa clara com X vermelho (V4 09s)
    for (let k = -2; k <= 2; k++) {
      bx(22.95 + k * 0.14 - 0.05, 3.18, 22.95 + k * 0.14 + 0.05, 3.22, 0.12, '#b8322a', 3.72 + k * 0.14);
      bx(22.95 + k * 0.14 - 0.05, 3.18, 22.95 + k * 0.14 + 0.05, 3.22, 0.12, '#b8322a', 3.72 - k * 0.14);
    }

    // === 4C. PORTÃO BRAVO (BRAVO GATE — Extremo Leste: V4 21–29s, V5 24–30s) ===
    // Painel azul-roxo na metade inferior + faixa vermelha superior no muro leste do Portão Bravo (V4 21s, V5 28s, 30s)
    bx(45.56, -3.30, 45.64, 8.15, 2.25, C_BRAVO_B, 0);
    bx(45.54, -3.35, 45.64, 8.22, 0.24, C.redTrim, 3.18);
    // Portão metálico central fechado (z=+1.00..+4.20)
    bx(45.46, 1.00, 45.64, 4.20, 2.55, '#3b3e42', 0, { look: 'metal' });
    bx(45.42, 0.92, 45.64, 1.06, 2.68, C_EAST_DK, 0);
    bx(45.42, 4.14, 45.64, 4.28, 2.68, C_EAST_DK, 0);
    bx(45.42, 0.92, 45.64, 4.28, 0.14, C_EAST_DK, 2.55);
    // Letreiro vermelho legível "QUARTEL DO LEITÃO" acima do Portão Bravo (textura em canvas via prop 'sign')
    props.push({
      t: 'sign', x: 45.36, y: 3.10, z: 2.60, w: 3.80, h: 0.78,
      rot: -Math.PI / 2, text: 'QUARTEL DO LEITÃO', bg: '#b82e28', fg: '#f5f2e8',
    });
    // Stencil '03' no muro ao sul do portão (V4 21s, 25s)
    addStencilX(45.54, 1.75, 6.20, '03', '#3c3e42', 0.80, -1);

    // Gabiões centrais duplos do Portão Bravo (bravo_caixas_spawn — V4 21s, 23s)
    addGabion4(39.23, 1.43, 40.35, 3.67, 2.20, 0);

    // Barris azuis SE + tábua em cima + faixa vermelha no muro SE (bravo_barris_se — V4 27s, 29s, V5 28s)
    for (const [bx0, bz0] of [[34.70, 14.20], [35.45, 14.20], [34.70, 15.10], [35.45, 15.10]]) {
      bx(bx0, bz0, bx0 + 0.62, bz0 + 0.62, 0.96, C.blue, 0, { cover: true });
    }
    bx(34.62, 14.14, 36.12, 15.76, 0.06, C.wood, 0.96, { cover: true });
    bx(38.40, 10.28, 38.48, 25.69, 0.24, C.redTrim, 3.18);

    // === 4D. FAVELA (SHANTY TOWN — SE: V4 30–60s, V5 20–26s) ===
    // 1) Barraco acessível de madeira (shanty_casa_acessivel: x=14.47..30.82, z=7.57..14.62, h=3.40m — V4 38s–53s)
    {
      const SH = 3.40, WT = 0.20;
      const sx0 = 14.47, sx1 = 30.82, sz0 = 7.57, sz1 = 14.62, sdiv = 21.80;
      // Parede Norte (fechada, encostada no bloco norte)
      bx(sx0, sz0, sx1, sz0 + WT, SH, C_PLY_S, 0);
      // Parede Oeste (x=14.47) com PORTA OESTE (z=9.75..11.25, h=2.40m — V4 40s, 41s, 52s)
      bx(sx0, sz0, sx0 + WT, 9.75, SH, C_PLY_S, 0);
      bx(sx0, 11.25, sx0 + WT, sz1, SH, C_PLY_S, 0);
      bx(sx0, 9.75, sx0 + WT, 11.25, SH - 2.40, C_PLY_S, 2.40);
      bx(sx0 + WT, 9.75, sx0 + WT + 1.05, 9.85, 2.34, C_DOOR_BR, 0); // folha da porta aberta para dentro
      // Parede Leste (x=30.82) com PORTA LESTE (z=10.10..11.60, h=2.40m — V4 46s, 48s)
      bx(sx1 - WT, sz0, sx1, 10.10, SH, C_PLY_S, 0);
      bx(sx1 - WT, 11.60, sx1, sz1, SH, C_PLY_S, 0);
      bx(sx1 - WT, 10.10, sx1, 11.60, SH - 2.40, C_PLY_S, 2.40);
      bx(sx1 - WT - 1.05, 10.10, sx1 - WT, 10.20, 2.34, C_DOOR_BR, 0); // folha aberta
      addStencilX(sx1, 1.55, 12.60, '03', '#52524c', 0.72, 1); // stencil '03' na fachada leste (V4 48s)
      // Parede Sul (z=14.62) com 2 JANELAS ABERTAS (x=17.50..19.30 e x=26.00..27.80, y=0.90..2.45m — V4 42s, 45s, 51s)
      bx(sx0, sz1 - WT, 17.50, sz1, SH, C_PLY_S, 0);
      bx(17.50, sz1 - WT, 19.30, sz1, 0.90, C_PLY_S, 0, { cover: true });
      bx(17.50, sz1 - WT, 19.30, sz1, SH - 2.45, C_PLY_S, 2.45);
      bx(19.30, sz1 - WT, 26.00, sz1, SH, C_PLY_S, 0);
      bx(26.00, sz1 - WT, 27.80, sz1, 0.90, C_PLY_S, 0, { cover: true });
      bx(26.00, sz1 - WT, 27.80, sz1, SH - 2.45, C_PLY_S, 2.45);
      bx(27.80, sz1 - WT, sx1, sz1, SH, C_PLY_S, 0);
      // Divisória interna (x=21.80) com VÃO LIVRE CENTRAL (z=10.15..11.90, h=2.40m — V4 42s, 43s, 50s)
      bx(sdiv - 0.10, sz0 + WT, sdiv + 0.10, 10.15, SH, C_PLY_S, 0);
      bx(sdiv - 0.10, 11.90, sdiv + 0.10, sz1 - WT, SH, C_PLY_S, 0);
      bx(sdiv - 0.10, 10.15, sdiv + 0.10, 11.90, SH - 2.40, C_PLY_S, 2.40);
      // Vigas de madeira + rede de camuflagem no teto (faixas verde-oliva/cáqui cruzadas — V4 41s–45s)
      for (let bxv = sx0 + 1.4; bxv < sx1 - 0.8; bxv += 2.2) {
        bx(bxv - 0.08, sz0, bxv + 0.08, sz1, 0.18, C_PLY_DK, SH - 0.18);
      }
      for (let rz = sz0 + 0.6; rz < sz1 - 0.4; rz += 1.05) {
        bx(sx0 + 0.2, rz, sx1 - 0.2, rz + 0.42, 0.05, '#7c7b5c', SH + 0.02);
      }
      for (let rx = sx0 + 0.8; rx < sx1 - 0.6; rx += 1.85) {
        bx(rx, sz0 + 0.2, rx + 0.48, sz1 - 0.2, 0.05, '#8f8866', SH + 0.06);
      }
      // Montantes e ripas/frestas verticais nas paredes internas (V4 42s, 45s, 51s)
      for (let sx = sx0 + 0.9; sx < sx1 - 0.5; sx += 0.95) {
        bx(sx - 0.03, sz0 + WT, sx + 0.03, sz0 + WT + 0.04, SH, '#3a3228', 0);
        bx(sx - 0.03, sz1 - WT - 0.04, sx + 0.03, sz1 - WT, SH, '#3a3228', 0);
      }
      for (let sz = sz0 + 0.8; sz < sz1 - 0.6; sz += 0.95) {
        if (sz < 10.15 || sz > 11.90) {
          bx(sdiv - 0.13, sz - 0.03, sdiv - 0.10, sz + 0.03, SH, '#3a3228', 0);
        }
      }
      // Interior observado: sofá marrom na Sala Oeste + alvo real na Sala Leste (sem alvo inexistente na Sala Oeste — V4 42s, 50s, 51s)
      bx(16.10, 7.82, 18.45, 8.65, 0.44, '#7d442a', 0);
      bx(16.10, 7.82, 18.45, 8.12, 0.90, '#7d442a', 0);
      for (const [tx, tz] of [[23.60, 8.40]]) {
        bx(tx - 0.16, tz - 0.16, tx + 0.16, tz + 0.16, 0.06, C.metalDk, 0);
        bx(tx - 0.04, tz - 0.04, tx + 0.04, tz + 0.04, 1.48, C.metalDk, 0.06);
        bx(tx - 0.22, tz - 0.04, tx + 0.22, tz + 0.04, 0.68, '#2a568f', 0.86);
        bx(tx - 0.11, tz - 0.05, tx + 0.11, tz + 0.05, 0.30, '#d9a528', 1.08);
      }
    }

    // 2) Barraco fechado sul (shanty_barraco_sul: x=17.89..26.40, z=19.88..25.69, h=3.60m — V4 31s, 34s, V5 22s, 24s)
    bx(17.89, 19.88, 26.40, 25.69, 3.60, C_PLY_S, 0);
    bx(17.85, 19.84, 26.44, 25.72, 0.22, C.redTrim, 3.12);
    bx(17.85, 19.84, 26.44, 25.72, 0.12, C_PLY_DK, 3.60);
    bx(20.50, 19.83, 22.00, 19.90, 2.25, C_DOOR_BR, 0);
    bx(23.20, 19.83, 24.70, 19.90, 2.25, C_DOOR_BR, 0);

    // 3) Gabiões SE da Favela (shanty_gabioes_se — V4 31s, 32s, V5 24s, escalável h=1.05m)
    addGabion4(29.81, 19.31, 32.89, 20.81, 1.05, 0, { cover: true });

    // 4) Plataforma elevada NW da Favela com mureta de blocos à frente (V4 54s–60s)
    // Jogador sobe na plataforma/gabiões (y=1.15m, Δy=1.15m <= pulo confortável 1.25m) e mira por cima da mureta (h=2.18m -> 1.03m acima dos pés!)
    bx(8.14, 4.80, 13.24, 5.12, 2.15, C_EAST_W, 0, { look: 'brick', cover: true });
    bx(8.10, 4.78, 13.28, 5.14, 0.08, C_EAST_DK, 2.15);
    addGabion4(8.80, 5.14, 13.00, 6.45, 1.10, 0, { cover: true });
    // Pilha de gabiões em degrau junto à parede oeste do barraco (V4 39s, 53s)
    addGabion4(13.24, 7.60, 14.44, 8.85, 1.95, 0);
    addGabion4(13.24, 8.88, 14.44, 9.65, 1.02, 0, { cover: true });
  }

  // -------------------------------------------------------------------------
  // 4. ÁREA 5 — CENTRO E FERRO-VELHO (TORRE DO HELICÓPTERO, CARROS E PNEUS)
  //    Fontes: V5 (01–20s, 41–46s), V2 (39–55s) e Tac Map oficial
  // -------------------------------------------------------------------------
  function buildArea5CenterJunkyard() {
    const C_CONC_5 = '#a4a29a';
    const C_CONC_D = '#73716a';
    const C_WOOD_5 = '#8b6f50';
    const C_WOOD_D = '#594430';
    const C_HELI   = '#4b5346';
    const C_HELI_D = '#2d322b';
    const C_TIRE   = '#252628';

    // Helper: carro destruído/queimado com formato reconhecível (chassi, 4 rodas, capô, cabine, porta-malas)
    const addWreckedCar = (cx, cz, len, wid, hCab, rot, bodyCol, isVan = false) => {
      const dx = len * 0.31, dz = wid * 0.44;
      const cr = Math.cos(rot), sr = Math.sin(rot);
      // Convenção Three.js rotation.y = +rot: (x', z') = (x*cos + z*sin, -x*sin + z*cos)
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const lx = sx * dx, lz = sz * dz;
          const wx = cx + lx * cr + lz * sr;
          const wz = cz - lx * sr + lz * cr;
          rbx(wx, wz, 0.62, 0.30, 0.56, C_TIRE, 0, rot);
        }
      }
      rbx(cx, cz, len, wid, 0.72, bodyCol, 0.24, rot, { look: 'metal', cover: true });
      const cabLen = isVan ? len * 0.68 : len * 0.48;
      const cabOff = isVan ? -len * 0.08 : -len * 0.04;
      const cabX = cx + cabOff * cr, cabZ = cz - cabOff * sr;
      rbx(cabX, cabZ, cabLen, wid * 0.88, hCab - 0.96, '#343638', 0.96, rot, { look: 'metal' });
      rbx(cabX, cabZ, cabLen + 0.06, wid * 0.90, 0.10, bodyCol, hCab - 0.06, rot, { look: 'metal' });
      for (const s of [-1, 1]) {
        const lx = s * (len * 0.51);
        const bxC = cx + lx * cr, bzC = cz - lx * sr;
        rbx(bxC, bzC, 0.16, wid * 0.92, 0.26, C_CONC_D, 0.28, rot);
      }
    };

    const addTireStack = (cx, cz, count) => {
      for (let i = 0; i < count; i++) {
        const jx = ((i % 2) - 0.5) * 0.05;
        bx(cx - 0.38 + jx, cz - 0.38, cx + 0.38 + jx, cz + 0.38, 0.28, i % 2 === 0 ? C_TIRE : '#2f3134', i * 0.30, { cover: count <= 4 });
      }
    };

    // === 5A. TORRE DO HELICÓPTERO E BLOCO CENTRAL-SUL (junkyard_torre_heli — V2 37–43s, V5 05–19s, V4 34s) ===
    bx(-1.65, 1.72, 8.14, 8.14, 3.20, C_CONC_5, 0, { look: 'brick' });
    bx(-1.65, 1.72, 8.14, 8.14, 3.00, C_WOOD_5, 3.20);
    bx(-1.75, 1.62, 8.24, 8.24, 0.16, C_CONC_D, 6.20);
    bx(-1.70, 1.68, 8.18, 8.18, 0.20, C_WOOD_D, 3.12);
    bx(-1.70, 2.40, -1.62, 7.40, 1.50, '#3a3b38', 3.70);
    bx(-1.70, 4.00, -1.62, 5.60, 2.25, C_WOOD_D, 0);
    // Saliência oeste da torre (canto NW)
    bx(-4.45, 4.45, -1.65, 5.30, 2.20, C_CONC_5, 0, { look: 'brick' });
    bx(-4.48, 4.42, -1.62, 5.33, 0.12, C_CONC_D, 2.20);

    // Perna leste-sul (separa Ferro-Velho do corredor oeste da Favela — V4 34s vê esta face leste cinza com portas!)
    bx(5.51, 8.14, 8.14, 18.41, 5.80, C_CONC_5, 0, { look: 'brick' });
    bx(5.46, 8.14, 8.19, 18.46, 0.16, C_CONC_D, 5.80);
    bx(8.11, 10.60, 8.18, 12.10, 2.30, C_WOOD_D, 0);
    bx(8.11, 14.30, 8.18, 15.80, 2.30, C_WOOD_D, 0);
    bx(8.11, 8.14, 8.18, 18.41, 0.22, C.redTrim, 3.05);

    // Cabine/base sul isolada da torre (junkyard_pilar_torre — passagem/recuo jogável atrás da torre!)
    bx(-0.26, 10.72, 2.92, 14.32, 3.50, C_WOOD_5, 0);
    bx(-0.32, 10.66, 2.98, 14.38, 0.14, C_WOOD_D, 3.50);
    for (let yw = 0.6; yw < 3.2; yw += 0.65) {
      bx(-0.30, 10.70, 2.96, 14.34, 0.06, C_WOOD_D, yw);
    }

    // === CARCAÇA DO HELICÓPTERO NO TOPO DA TORRE (y=6.36..9.35m — nariz para OESTE!) ===
    {
      const hz = 5.10, hy = 6.38;
      bx(-2.40, hz - 1.15, 2.60, hz + 1.15, 1.75, C_HELI, hy, { look: 'metal' });
      bx(-4.65, hz - 0.90, -2.40, hz + 0.90, 1.25, C_HELI, hy - 0.10, { look: 'metal' });
      bx(-4.95, hz - 0.65, -4.40, hz + 0.65, 0.78, C_HELI_D, hy - 0.12, { look: 'metal' });
      bx(-3.85, hz - 0.94, -2.25, hz + 0.94, 0.62, '#1e2428', hy + 0.65);
      bx(-0.80, hz - 1.18, 1.10, hz + 1.18, 1.15, C_HELI_D, hy + 0.25);
      bx(-1.20, hz - 0.65, 2.10, hz + 0.65, 0.62, C_HELI_D, hy + 1.75, { look: 'metal' });
      bx(0.05, hz - 0.22, 0.55, hz + 0.22, 0.65, '#222422', hy + 2.35);
      rbx(0.30, hz, 8.60, 0.26, 0.08, '#1e201e', hy + 2.92,  25 * DEG);
      rbx(0.30, hz, 8.60, 0.26, 0.08, '#1e201e', hy + 2.92, 115 * DEG);
      bx(2.60, hz - 0.52, 6.90, hz + 0.52, 0.78, C_HELI, hy + 0.72, { look: 'metal' });
      bx(6.40, hz - 0.16, 7.60, hz + 0.16, 1.85, C_HELI, hy + 0.80, { look: 'metal' });
      bx(6.30, hz - 1.25, 7.10, hz + 1.25, 0.12, C_HELI_D, hy + 1.15);
    }

    // Pilar sul-centro da passarela amarela leste
    bx(5.51, 23.10, 8.14, 25.69, 6.90, C_CONC_D, 0, { look: 'brick' });
    bx(5.46, 23.05, 8.19, 25.72, 0.22, C.redTrim, 3.05);

    // === 5B. MURETA SUL CENTER / FERRO-VELHO (center_parede_sul — V2 41s, V5 13s) ===
    bx(-10.12, 7.31, -4.20, 8.17, 2.25, C_CONC_5, 0, { look: 'brick' });
    bx(-10.16, 7.28, -4.16, 8.20, 0.10, C_CONC_D, 2.25);
    bx(-8.60, 8.16, -6.40, 8.24, 1.50, C_WOOD_5, 0.45);
    addTireStack(-10.45, 8.70, 5);
    addTireStack(-9.60,  8.75, 4);
    addTireStack(-3.65,  8.35, 5);
    addTireStack(-2.85,  8.50, 3);

    // === 5C. OS 3 CARROS DESTRUÍDOS DO FERRO-VELHO (V2 45–51s, V5 01–11s) ===
    addWreckedCar(-8.55, 12.78, 4.55, 1.84, 1.40, 0, '#8d7a64', false);
    addWreckedCar(-10.80, 19.15, 4.55, 1.84, 1.40, 45 * DEG, '#7c7b75', false);
    addWreckedCar(-4.10, 19.20, 4.45, 1.90, 1.68, 28 * DEG, '#7b5b47', true);

    // === 5D. PAREDE DE PNEUS SUL + ACABAMENTOS DO PERÍMETRO SUL (V2 44s, 47s, V5 03s, 19s) ===
    for (let tx = -8.90; tx <= -4.30; tx += 0.92) {
      addTireStack(tx, 24.85, 6);
      addTireStack(tx + 0.20, 24.05, 4);
    }
    bx(-19.50, 25.56, 17.85, 25.68, 0.24, C.redTrim, 3.05);
    bx(-19.20, 9.80, -19.05, 13.60, 2.20, '#3a86a8', 3.40);
  }
  buildArea5CenterJunkyard();

  // =========================================================================
  // TEMA: FESTA JUNINA (vila ao entardecer). Só cor/material nas caixas existentes;
  // decoração nova entra no FIM da lista. Nenhuma caixa existente muda de lugar ou tamanho.
  // =========================================================================
  const THEME_N = boxes.length;
  {
    const S0 = 1; // coordenadas ainda em metros 1:1 (a escala é aplicada depois)
    const info = boxes.map((o) => {
      const [x0, y0, z0, x1, y1, z1] = o.b;
      return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, cz: (z0 + z1) / 2, dx: x1 - x0, dy: y1 - y0, dz: z1 - z0, top: y1, bot: y0 };
    });
    // Paredes de concreto: cor pastel por prédio
    const wallPastel = (g) => {
      if (g.cz < -25.0 && Math.abs(g.cx) > 38.6) return '#f2c66d';           // perímetro norte: amarelo
      if (g.cx < -37.6) return g.cz > 0 ? '#e39a72' : '#e8a27c';             // perímetro oeste / Portão Alfa: terracota
      if (g.cx > 37.6) return '#efb0a6';                                     // perímetro leste / Portão Bravo: rosa
      if (g.cz > 25.0) return '#86cabb';                                     // perímetro sul: verde-água
      if (g.cx < -25.5) return '#f2c66d';                                    // construções do lado oeste: amarelo
      if (g.cx < -9.5) return '#8fb8dc';                                     // Escritório: azul
      if (g.cx > 13.5 && g.cx < 38) return '#efb0a6';                        // prédios do lado leste: rosa
      return '#86cabb';
    };
    const CAP = '#fbf1dc';   // capas claras
    const TRIM = '#fff4dc';  // faixas claras no lugar das faixas vermelhas
    for (let i = 0; i < THEME_N; i++) {
      const o = boxes[i], g = info[i], c = o.c;
      switch (c) {
        case '#b5b3aa': o.c = wallPastel(g); break;
        case '#bab7ae': o.c = '#efb0a6'; break;
        case '#a4a29a': o.c = '#e39a72'; break;
        case '#c3c2ba': o.c = '#f2c66d'; break;
        case '#5a6066': o.c = '#7fb3a8'; break;
        case '#6a6f75': o.c = '#7aa4c9'; break;
        case '#8b8a82': case '#86847d': case '#73716a': o.c = CAP; break;
        case '#a63a33': o.c = TRIM; break;
        case '#c6c7c0': o.c = '#6fa6d6'; break;           // 2º andar do Escritório
        case '#9e3430': o.c = '#e58a7c'; break;           // contêineres vermelhos -> coral
        case '#6f211e': o.c = '#b85a50'; break;
        case '#c2beb2': o.c = '#8fd0c2'; break;           // contêiner cinza -> verde-água
        case '#959186': o.c = '#5fa898'; break;
        case '#9c8663': o.c = '#dcae74'; break;
        case '#8e908a': o.c = '#d27a5c'; break;           // telhados -> telha
        case '#9a8460': o.c = '#d9a86a'; break;           // compensado da Favela -> madeira clara
        case '#6e5b41': o.c = '#9c6a3c'; break;
        case '#5c422c': o.c = '#3f8f86'; break;           // portas da Favela -> verde-água escuro
        case '#3b5c3e': o.c = '#3d7fb5'; break;           // portas do Escritório -> azul
        case '#5b6394': o.c = '#e58f7a'; break;
        case '#9f9d88': o.c = '#f2c66d'; break;
        case '#8b6f50': o.c = '#c98a52'; break;
        case '#594430': o.c = '#8a5632'; break;
        case '#4b5346': o.c = '#d9604f'; break;           // helicóptero -> vermelho de brinquedo
        case '#2d322b': o.c = '#f2c14e'; break;
        case '#d4a227': o.c = '#f0b93a'; break;
        case '#a57c1c': o.c = '#d99a22'; break;
        case '#1d62b8': o.c = '#3f8fd6'; break;
        default: break;
      }
    }
    // Estênceis numéricos e marcas que lembram outro jogo: ficam da cor da parede (somem)
    const hide = (ids, col) => { for (const i of ids) boxes[i].c = col; };
    const rng = (a, b) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
    hide(rng(52, 55), '#e39a72');
    hide(rng(290, 294), '#f2c66d');
    hide(rng(417, 421), '#6fa6d6');
    hide(rng(450, 454), '#6fa6d6');
    hide(rng(961, 978), '#8fd0c2');
    hide(rng(1368, 1375), '#efb0a6');
    hide(rng(1405, 1412), '#dcae74');
    hide([355, 356, 390, 391], '#6fa6d6');
    hide([1298, 1299], '#efb0a6');
    hide(rng(1352, 1361), '#efb0a6');
    hide([233], '#f2c66d');
    // Placas das bancadas: viram plaquinhas de festa (amarelo e vermelho), sem mudar tamanho
    hide([156, 158, 1335, 1337], '#f6c945');
    hide([157, 159, 1336, 1338], '#d9443a');
  }

  // ---------- Decoração nova (sempre no fim) ----------
  const JUN = ['#e23b3b', '#f2c230', '#2f9e6b', '#2f6fd0', '#ef7fb0', '#f28c28', '#8e5cc2'];
  const WOOD = '#a8703c', WOOD_D = '#7a4e28', WOOD_L = '#c8925a';
  let flagCount = 0;
  // Varal de bandeirinhas: corda (prop cable, sem colisão) + bandeirinhas penduradas.
  // y = altura da corda nas pontas (m 1:1). As bandeirinhas ficam acima de 3,2 m na escala do jogo.
  const bunting = (x0, z0, x1, z1, y = 4.15, sag = 0.35) => {
    props.push({ t: 'cable', x0, y0: y, z0, x1, y1: y, z1, c: '#4a3322', r: 0.025 });
    const len = Math.hypot(x1 - x0, z1 - z0);
    const n = Math.max(3, Math.round(len / 0.95));
    const alongX = Math.abs(x1 - x0) >= Math.abs(z1 - z0);
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n;
      const x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t;
      const yy = y - sag * 4 * t * (1 - t);
      const col = JUN[flagCount++ % JUN.length];
      const w = 0.34, h = 0.46, th = 0.03;
      if (alongX) bx(x - w / 2, z - th / 2, x + w / 2, z + th / 2, h, col, yy - h);
      else bx(x - th / 2, z - w / 2, x + th / 2, z + w / 2, h, col, yy - h);
    }
  };
  // Varal de luzes: corda + lâmpadas amarelas
  const lightString = (x0, z0, x1, z1, y = 4.0, sag = 0.3) => {
    props.push({ t: 'cable', x0, y0: y, z0, x1, y1: y, z1, c: '#2e2620', r: 0.02 });
    const len = Math.hypot(x1 - x0, z1 - z0);
    const n = Math.max(3, Math.round(len / 1.1));
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n;
      const x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t;
      const yy = y - sag * 4 * t * (1 - t);
      bx(x - 0.07, z - 0.07, x + 0.07, z + 0.07, 0.16, k % 2 ? '#ffd36b' : '#ffe6a0', yy - 0.2);
    }
  };
  // Balão junino de papel (corpo em degraus para lembrar o volume) pendurado por um fio
  const balloon = (x, z, yTop, col, band) => {
    const s = 0.66;
    bx(x - s / 2, z - s / 2, x + s / 2, z + s / 2, 0.7, col, yTop - 0.7);
    bx(x - s * 0.54, z - s * 0.54, x + s * 0.54, z + s * 0.54, 0.14, band, yTop - 0.42);
    bx(x - 0.08, z - 0.08, x + 0.08, z + 0.08, 0.22, band, yTop - 0.92);
  };
  // Barraca de madeira encostada numa parede. face: direção para onde a barraca abre ('+x','-x','+z','-z')
  const stall = (cx, cz, face, awnA, awnB) => {
    const along = face === '+x' || face === '-x'; // balcão comprido ao longo de Z
    const W = 1.25, L = 2.8;
    const hx = along ? W / 2 : L / 2, hz = along ? L / 2 : W / 2;
    bx(cx - hx, cz - hz, cx + hx, cz + hz, 0.95, WOOD, 0);
    bx(cx - hx - 0.06, cz - hz - 0.06, cx + hx + 0.06, cz + hz + 0.06, 0.08, WOOD_L, 0.95);
    // postes e testeira
    const px = along ? (face === '+x' ? cx + hx - 0.08 : cx - hx + 0.08) : null;
    const pz = along ? null : (face === '+z' ? cz + hz - 0.08 : cz - hz + 0.08);
    for (const s of [-1, 1]) {
      const qx = along ? px : cx + s * (L / 2 - 0.08);
      const qz = along ? cz + s * (L / 2 - 0.08) : pz;
      bx(qx - 0.06, qz - 0.06, qx + 0.06, qz + 0.06, 2.45, WOOD_D, 0);
    }
    // toldo listrado inclinado em 3 degraus, saindo da parede
    for (let k = 0; k < 3; k++) {
      const y = 2.62 - k * 0.12;
      const a0 = k * 0.42, a1 = (k + 1) * 0.42 + 0.02;
      let x0, x1, z0, z1;
      if (along) {
        const back = face === '+x' ? cx - hx : cx + hx;
        const dir = face === '+x' ? 1 : -1;
        x0 = Math.min(back + dir * a0, back + dir * a1); x1 = Math.max(back + dir * a0, back + dir * a1);
        z0 = cz - L / 2 - 0.15; z1 = cz + L / 2 + 0.15;
      } else {
        const back = face === '+z' ? cz - hz : cz + hz;
        const dir = face === '+z' ? 1 : -1;
        z0 = Math.min(back + dir * a0, back + dir * a1); z1 = Math.max(back + dir * a0, back + dir * a1);
        x0 = cx - L / 2 - 0.15; x1 = cx + L / 2 - 0.15 + 0.3;
      }
      const stripes = 4;
      for (let s = 0; s < stripes; s++) {
        const col = s % 2 ? awnB : awnA;
        if (along) {
          const za = z0 + (z1 - z0) * s / stripes, zb = z0 + (z1 - z0) * (s + 1) / stripes;
          bx(x0, za, x1, zb, 0.08, col, y);
        } else {
          const xa = x0 + (x1 - x0) * s / stripes, xb = x0 + (x1 - x0) * (s + 1) / stripes;
          bx(xa, z0, xb, z1, 0.08, col, y);
        }
      }
    }
    // babado do toldo na frente
    {
      const k = 2, a1 = (k + 1) * 0.42 + 0.02;
      if (along) {
        const back = face === '+x' ? cx - hx : cx + hx;
        const dir = face === '+x' ? 1 : -1;
        const xf = back + dir * a1;
        for (let s = 0; s < 4; s++) {
          const za = cz - L / 2 - 0.15 + (L + 0.3) * s / 4, zb = cz - L / 2 - 0.15 + (L + 0.3) * (s + 1) / 4;
          bx(Math.min(xf, xf - dir * 0.04), za + 0.04, Math.max(xf, xf - dir * 0.04), zb - 0.04, 0.16, s % 2 ? awnB : awnA, 2.22);
        }
      } else {
        const back = face === '+z' ? cz - hz : cz + hz;
        const dir = face === '+z' ? 1 : -1;
        const zf = back + dir * a1;
        for (let s = 0; s < 4; s++) {
          const xa = cx - L / 2 - 0.15 + (L + 0.3) * s / 4, xb = cx - L / 2 - 0.15 + (L + 0.3) * (s + 1) / 4;
          bx(xa + 0.04, Math.min(zf, zf - dir * 0.04), xb - 0.04, Math.max(zf, zf - dir * 0.04), 0.16, s % 2 ? awnB : awnA, 2.22);
        }
      }
    }
  };
  // Chapéu de palha
  const strawHat = (x, z, y) => {
    bx(x - 0.30, z - 0.30, x + 0.30, z + 0.30, 0.04, '#e2c27a', y);
    bx(x - 0.16, z - 0.16, x + 0.16, z + 0.16, 0.14, '#e8cc88', y + 0.04);
    bx(x - 0.17, z - 0.17, x + 0.17, z + 0.17, 0.04, '#c0392b', y + 0.05);
  };
  // Caixote de milho
  const cornCrate = (x0, z0, x1, z1, y0 = 0) => {
    bx(x0, z0, x1, z1, 0.55, WOOD_L, y0);
    bx(x0 - 0.02, z0 - 0.02, x1 + 0.02, z1 + 0.02, 0.07, WOOD_D, y0);
    bx(x0 - 0.02, z0 - 0.02, x1 + 0.02, z1 + 0.02, 0.07, WOOD_D, y0 + 0.48);
    const nx = Math.max(1, Math.floor((x1 - x0) / 0.34)), nz = Math.max(1, Math.floor((z1 - z0) / 0.34));
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const x = x0 + (x1 - x0) * (i + 0.5) / nx, z = z0 + (z1 - z0) * (j + 0.5) / nz;
      bx(x - 0.07, z - 0.07, x + 0.07, z + 0.07, 0.10, (i + j) % 3 ? '#f2c230' : '#f6d65a', y0 + 0.55);
    }
  };

  // Barracas encostadas nos muros, longe de spawns, pickups e rotas principais
  stall(-37.25, 21.5, '+x', '#d9443a', '#fff3dc');   // muro oeste, canto sul
  stall(12.0, 24.95, '-z', '#2f7fc4', '#fff3dc');    // muro sul
  stall(37.55, 20.6, '-x', '#2f9e6b', '#fff3dc');    // muro leste, sul
  // Chapéus e milho nas barracas / ao lado delas, encostados
  strawHat(-37.3, 20.9, 1.03);
  strawHat(-37.1, 22.1, 1.03);
  strawHat(11.4, 24.95, 1.03);
  strawHat(12.6, 24.9, 1.03);
  strawHat(37.55, 20.0, 1.03);
  cornCrate(-37.9, 23.1, -36.9, 24.1);
  cornCrate(13.8, 24.6, 14.8, 25.5);
  cornCrate(37.4, 22.3, 38.3, 23.3);

  // Fogueira no centro aberto, encostada na face norte da torre (fora da rota z≈-0,5 e do pickup em 0,0)
  {
    const fx = 4.6, fz = 1.05;
    const stones = 8;
    for (let k = 0; k < stones; k++) {
      const a = (k / stones) * Math.PI * 2;
      const x = fx + Math.cos(a) * 0.62, z = fz + Math.sin(a) * 0.5;
      bx(x - 0.14, z - 0.12, x + 0.14, z + 0.12, 0.2, k % 2 ? '#8d8478' : '#756d62', 0);
    }
    rbx(fx, fz, 1.15, 0.2, 0.16, '#5a3a22', 0.02, 0.5);
    rbx(fx, fz, 1.15, 0.2, 0.16, '#4e311c', 0.02, -0.6);
    rbx(fx, fz, 1.0, 0.18, 0.14, '#6a4528', 0.17, 1.4);
    // chamas
    bx(fx - 0.34, fz - 0.28, fx + 0.34, fz + 0.28, 0.42, '#f28c28', 0.26);
    bx(fx - 0.22, fz - 0.18, fx + 0.22, fz + 0.18, 0.46, '#f7b733', 0.62);
    bx(fx - 0.1, fz - 0.09, fx + 0.12, fz + 0.09, 0.4, '#ffe27a', 1.0);
    rawLights.push(['#ffb04a', fx, 1.3, fz, 1.6, 11]);
  }

  // Varais de bandeirinhas cruzando os corredores (acima de 3,2 m na escala do jogo)
  bunting(-38.2, -6.0, -30.6, -6.0, 4.2);
  bunting(-38.2, 7.6, -30.6, 7.6, 4.2);
  bunting(-33.0, -12.0, -27.0, -12.0, 4.2);
  bunting(-8.0, -17.5, 0.8, -17.5, 5.5, 0.3);
  bunting(14.8, -15.8, 14.8, -8.0, 4.4);
  bunting(20.0, -12.0, 27.0, -12.0, 4.3);
  bunting(31.5, -5.4, 38.2, -5.4, 4.2);
  bunting(31.5, 6.0, 38.2, 6.0, 4.2);
  bunting(-9.8, -2.6, 0.9, -2.6, 4.3);
  bunting(8.4, 1.2, 14.5, 1.2, 4.3);
  bunting(-9.9, 1.0, -9.9, 7.2, 4.3);
  bunting(-16.5, 15.0, -10.3, 15.0, 4.3);
  bunting(-4.0, 17.5, 5.3, 17.5, 4.3);
  bunting(8.3, 17.2, 14.3, 17.2, 4.3);
  bunting(31.0, 17.2, 38.2, 17.2, 4.3);
  bunting(-30.0, 12.0, -22.0, 12.0, 4.2);
  // Varais de luzinhas
  lightString(-38.2, 3.0, -30.6, 3.0, 4.05);
  lightString(20.0, -6.5, 28.8, -6.5, 4.05);
  lightString(-9.8, 0.2, 0.9, 0.2, 4.05);
  lightString(8.3, 20.5, 17.5, 20.5, 4.05);
  rawLights.push(['#ffd27a', -34.4, 3.8, 3.0, 0.9, 9]);
  rawLights.push(['#ffd27a', -4.4, 3.8, 0.2, 0.9, 9]);

  // Balões juninos no alto
  balloon(-34.5, -9.5, 5.3, '#e23b3b', '#f2c230');
  balloon(-33.4, -8.6, 5.8, '#2f6fd0', '#ffffff');
  balloon(-24.0, 17.0, 5.4, '#f2c230', '#e23b3b');
  balloon(-3.0, -14.5, 5.6, '#2f9e6b', '#f2c230');
  balloon(24.0, -9.0, 5.5, '#ef7fb0', '#ffffff');
  balloon(33.0, 12.5, 5.4, '#f28c28', '#f2c230');
  balloon(-2.0, 19.5, 5.6, '#8e5cc2', '#f2c230');
  balloon(12.0, 12.0, 5.5, '#e23b3b', '#ffffff');

  const sign = props.find((p) => p.t === 'sign');
  if (sign) { sign.text = 'ARRAIÁ DO LEITÃO'; sign.bg = '#d9443a'; sign.fg = '#fff4d0'; }

  // -------------------------------------------------------------------------
  // 5. APLICAR ESCALA UNIFORME +9% (SCALE = 1.09) EM TODAS AS COORDENADAS
  // -------------------------------------------------------------------------
  for (const o of boxes) {
    if (o.b) { for (let i = 0; i < 6; i++) o.b[i] *= SCALE; }
    else if (o.wp) { for (let i = 0; i < 3; i++) o.wp[i] *= SCALE; }
  }
  for (const p of props) {
    if (p.x != null) p.x *= SCALE;
    if (p.y != null) p.y *= SCALE;
    if (p.z != null) p.z *= SCALE;
    if (p.x0 != null) p.x0 *= SCALE;
    if (p.x1 != null) p.x1 *= SCALE;
    if (p.z0 != null) p.z0 *= SCALE;
    if (p.z1 != null) p.z1 *= SCALE;
    if (p.y0 != null) p.y0 *= SCALE;
    if (p.y1 != null) p.y1 *= SCALE;
    if (p.w != null) p.w *= SCALE;
    if (p.h != null) p.h *= SCALE;
    if (p.r != null) p.r *= SCALE;
  }
  const scaledOutline = OUTLINE.map(([x, z]) => [+(x * SCALE).toFixed(3), +(z * SCALE).toFixed(3)]);

  rawLights.push(
    ['#ffefd8', -16.2, 2.65,  -0.46, 0.85, 16],
    ['#ffefd8', -13.5, 2.55, -21.35, 0.75, 12],
    ['#fff4e0', -13.5, 6.20,   1.50, 1.05, 15],
    ['#fff4e0', -19.5, 6.20,   1.20, 0.85, 12],
    ['#fff4e0', -13.5, 6.20, -13.00, 1.15, 18],
  );
  const scaledLights = rawLights.map(([c, x, y, z, i, d]) => [c, x * SCALE, y * SCALE, z * SCALE, i, d * SCALE]);

  const rawSpawns = [
    // Portão Alfa / Pátio Oeste
    [-42.5,  0.6], [-41.8, -2.5], [-41.8,  4.2], [-34.5, -5.5], [-34.5,  5.5], [-29.0, 12.5],
    // Portão Bravo / Beco / Favela Leste
    [ 42.5,  2.5], [ 41.8, -1.0], [ 41.8,  5.8], [ 34.5, -1.5], [ 34.5,  9.5], [ 34.0, 17.5],
    // Rotas intermediárias (Norte Contêineres, Sul Ferro-Velho, Favela Sul)
    [  0.0, -21.0], [-14.0, 22.0], [  2.0, 21.0], [ 12.5, 21.0],
  ];
  const rawPickups = [
    ['health', -35.0,  1.0],
    ['ammo',   -29.0, -10.5],
    ['grenade', -35.5, 14.0],
    ['health',  35.0,  2.5],
    ['ammo',     0.0,  0.0],
  ];

  // Dominação (dom3): metros finais do mundo (SCALE já aplicado), todas no chão.
  const dom3Flags = [
    { id: 'A', x: -36.5, y: 0, z: -14.5 },
    { id: 'B', x: -2.3, y: 0, z: -4.5 },
    { id: 'C', x: 33.0, y: 0, z: -9.0 },
  ];
  globalThis.__docaoDom3Flags = globalThis.__docaoDom3Flags || {};
  globalThis.__docaoDom3Flags['shoot-house'] = dom3Flags;

  MAPS.push({
    id: 'shoot-house',
    dom3Flags,
    name: 'Junina do Leitão',
    thumbUrl: 'assets/maps/shoot-house/shoot-house-capa.jpg',
    heavy: true, // fora do rodízio aleatório; selecionável direto no seletor de mapas
    desc: 'Junina do Leitão: vila de festa junina ao entardecer (mapa completo — Portão Alfa, Escritório, Contêineres, Portão Bravo, Favela e Ferro-Velho).',
    size: [46.0 * SCALE, 26.0 * SCALE],
    bounds: {
      minX: -46.0 * SCALE, maxX: 46.0 * SCALE, minZ: -26.0 * SCALE, maxZ: 26.0 * SCALE,
      outline: scaledOutline,
    },
    wallH: 0.12 * SCALE,
    wallColor: ['#9b988f', '#8b887e'],
    style: {
      ground: 'dirt',
      groundColor: '#c49a6c',
      outside: '#b08a62',
      outsideLook: 'dirt',
      tiles: false,
      wall: 'brick',
      gray: 'brick',
    },
    flatSteps: true,
    flatThin: 0.35 * SCALE,
    cheapBevel: true,
    palette: DAY({
      sky: '#e79a86',
      fog: ['#e8b49a', 80, 280],
      ground: '#c49a6c',
      hemi: ['#ffdcc6', '#b9856a', 1.55],
      sun: ['#ffb070', 1.45],
      clouds: false,
      lights: scaledLights,
    }),
    ...fin(boxes),
    props,
    spawns: rawSpawns.map((s) => s.map((v) => +(v * SCALE).toFixed(2))),
    pickups: rawPickups.map(([kind, ...coords]) => [kind, ...coords.map((v) => +(v * SCALE).toFixed(2))]),
    showcase: [-34.0 * SCALE, 0, 1.0 * SCALE],
    view: [-34.0 * SCALE, 1.7 * SCALE, 1.0 * SCALE, 1.57, 0],
  });
}
