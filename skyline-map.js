// ============================================================
//  SKYLINE (Black Ops 6) — Réplica 1:1 completa no Docão Shooter
//  Fontes de verdade:
//    1) Frames de gameplay (/workspace/docao-skyline/frames_por_secao e _video3)
//    2) Decalque v3 (/workspace/docao-skyline/skyline_decalque_v3.json, 14 px/m, origem (797,364))
//    3) Fatia existente do Heliponto (skyline-heliponto-map.js, preservada 1:1 em DX=0, DZ=0)
//  Três níveis jogáveis:
//    - Subsolo (y = -3.6 m): Sala do Pânico, Sala de Controle, Escada do Pânico e Duto sob a Piscina
//    - Térreo (y = 0.0 m): Heliponto, Terraço Sul, Lounge/Piano, Academia/Sinuca, Piscina/Hidro,
//                          Cozinha/Ilha Oval/Lareira, Quarto, Banheiro e Jardim Leste/Fogueira
//    - 1º Andar (y = 3.6 m): Patamar Oeste, Varanda Sul, Escritório, Galeria de Mármore/Elevador,
//                            Corredor Panorâmico (Chevron), Passarela Leste e Telhado de Brita
// ============================================================

function punchRects(rects, cut) {
  const [cx0, cz0, cx1, cz1] = cut;
  const out = [];
  for (const [x0, z0, x1, z1] of rects) {
    if (cx1 <= x0 || cx0 >= x1 || cz1 <= z0 || cz0 >= z1) {
      out.push([x0, z0, x1, z1]);
      continue;
    }
    if (cx0 > x0) out.push([x0, z0, cx0, z1]);
    if (cx1 < x1) out.push([cx1, z0, x1, z1]);
    const ix0 = Math.max(x0, cx0), ix1 = Math.min(x1, cx1);
    if (cz0 > z0) out.push([ix0, z0, ix1, cz0]);
    if (cz1 < z1) out.push([ix0, cz1, ix1, z1]);
  }
  return out;
}

export function addSkyline(MAPS, { B, R, fin }) {
  const boxes = [];
  
  // Consolidação de paleta arquitetônica (R3: 104 hexes -> ~22 materiais limpos, reduzindo draw calls e texturas sem mudar 1 único índice de boxes!)
  const PAL_SNAP = [
    ['#f3eee6', [243,238,230]], // estuque claro principal (plaster)
    ['#e6e0d6', [230,224,214]], // estuque quente / travertino claro (plaster)
    ['#dcd7ce', [220,215,206]], // laje / pedra clara (stone)
    ['#cfc7ba', [207,199,186]], // concreto claro / base (concrete)
    ['#b8b5b0', [184,181,176]], // pedra cinza clara (stone)
    ['#8d877f', [141,135,127]], // pedra cinza média / muro jardim (stone)
    ['#5e5a55', [94,90,85]],    // pedra grafite / lareira (stone)
    ['#383a3e', [56,58,62]],    // aço / esquadria grafite (metal)
    ['#474c54', [71,76,84]],    // subsolo / bunker escuro (concrete)
    ['#585e68', [88,94,104]],   // duto / rampa subsolo (metal)
    ['#8a6f5b', [138,111,91]],  // taupe / mureta quente (stone)
    ['#9c7856', [156,120,86]],  // madeira carvalho quente dessaturada (wood, f0082/f0625)
    ['#826044', [130,96,68]],   // madeira nogueira suave (wood)
    ['#56473d', [86,71,61]],    // madeira escura (wood)
    ['#b08d57', [176,141,87]],  // dourado / latão / corrimão (metal)
    ['#dfd0b4', [223,208,180]], // areia / cortina / estofado (plaster)
    ['#dce5eb', [220,229,235]], // azul-gelo pátio sudoeste (plaster)
    ['#c8dce8', [200,220,232]], // vidro claro (glass)
    ['#7ea5be', [126,165,190]], // vidro médio (glass)
    ['#355f78', [53,95,120]],   // vidro escuro / monitor (glass)
    ['#5998b8', [89,152,184]],  // água / azulejo piscina (pool)
    ['#3e5932', [62,89,50]],    // folhagem / sebe (foliage)
  ];
  const _snapCache = new Map();
  function snapColor(hex) {
    if (!hex || typeof hex !== 'string' || hex[0] !== '#' || hex.length !== 7) return hex;
    const k = hex.toLowerCase();
    if (_snapCache.has(k)) return _snapCache.get(k);
    const r = parseInt(k.slice(1,3), 16), g = parseInt(k.slice(3,5), 16), b = parseInt(k.slice(5,7), 16);
    let best = k, bestD = Infinity;
    for (const [ch, [cr, cg, cb]] of PAL_SNAP) {
      const d = (r-cr)*(r-cr) + (g-cg)*(g-cg) + (b-cb)*(b-cb);
      if (d < bestD) { bestD = d; best = ch; }
    }
    _snapCache.set(k, best);
    return best;
  }
  const addBox = (x0, z0, x1, z1, h, c, y0 = 0) => {
    const o = B(+x0.toFixed(2), +z0.toFixed(2), +x1.toFixed(2), +z1.toFixed(2), +h.toFixed(2), snapColor(c), +y0.toFixed(2));
    boxes.push(o);
    return o;
  };
  const addHide = (x0, z0, x1, z1, h, y0 = 0) => {
    const o = addBox(x0, z0, x1, z1, h, '#000000', y0);
    o.hide = true;
    return o;
  };
  const addGlass = (x0, z0, x1, z1, h, c = '#b9cbd9', y0 = 0, oVal = 0.42) => {
    const o = addBox(x0, z0, x1, z1, h, c, y0);
    o.glass = { o: oVal };
    return o;
  };
  const addRampHide = (x0, z0, x1, z1, y0, y1, axis, dir) => {
    const o = R(+x0.toFixed(2), +z0.toFixed(2), +x1.toFixed(2), +z1.toFixed(2), +y0.toFixed(2), +y1.toFixed(2), axis, dir, '#9b9388');
    o.hide = true;
    boxes.push(o);
    return o;
  };
  const addRamp = (x0, z0, x1, z1, y0, y1, axis, dir, c) => {
    const o = R(+x0.toFixed(2), +z0.toFixed(2), +x1.toFixed(2), +z1.toFixed(2), +y0.toFixed(2), +y1.toFixed(2), axis, dir, snapColor(c));
    boxes.push(o);
    return o;
  };
  const wp = (x, y, z) => boxes.push({ wp: [+x.toFixed(2), +y.toFixed(2), +z.toFixed(2)] });

  // Paleta arquitetônica Skyline (fim de tarde quente — fiel aos frames)
  const CREAM = '#ddd7cd';      // estuque claro principal
  const CREAM_SH = '#cfc8bc';   // estuque sombreado
  const WARM_WALL = '#e3dacb';  // paredes internas quentes (Quarto, Banheiro, Cozinha, Corredor)
  const TAUPE = '#8a6f5b';      // friso / mureta quente do Heliponto e Patamar Oeste
  const STONE = '#7b7369';      // pedra rústica
  const DARK_STONE = '#4e4c49'; // pedra escura (Lareira da Cozinha)
  const SLAB = '#dcd7ce';       // piso de pedra externa / 1º andar
  const WHITE = '#e6e1d8';      // molduras brancas do terraço/bar e floreiras
  const BRASS = '#bfa060';      // corrimãos e frisos metálicos
  const WOOD = '#6b4a35';       // madeira quente (molduras, deck hidro, painéis Escritório)
  const WOOD_DARK = '#473326';  // madeira escura (mesa conferência, elevador)
  const BUNKER = '#c4c6ca';     // paredes cinza claro da Sala do Pânico (f0249)
  const BUNKER_FL = '#dcd7ce';  // piso cinza claro luminoso da Sala do Pânico (f0249)
  const DUCT_COL = '#5a6270';   // duto metálico subterrâneo
  const POOL_TILE = '#3a86a8';  // fundo azul da piscina
  const GRAVEL = '#7d766c';     // telhado de brita
  const BUSH = '#3e5932';       // arbustos / sebes do jardim leste

  const F1 = 3.6;    // 1º andar
  const SUB = -3.6;  // subsolo

  // ============================================================
  // 0) FUNDAÇÃO DO SUBSOLO + LAJE DO TÉRREO SOBRE A BACIA (AIRTIGHT)
  // ============================================================
  // Bacia física do subsolo cobre [-10.5, -8.2, 19.2, 12.2] em y = -3.6
  // Aberturas recortadas no piso do térreo (y = -0.35..0.0):
  const basinRect = [-10.5, -8.2, 19.2, 12.2];
  const terreoCuts = [
    [9.07, -7.86, 13.50, 1.57],   // Poço da Escada da Sala do Pânico
    [0.80, 0.29, 5.40, 16.67],    // Piscina Principal expandida até a hidro recuada (z=0.29..16.67)
    [-6.93, 4.93, -4.36, 9.20],   // Rampa de saída Norte do Duto (Lounge/Elevador)
    [-9.86, -5.36, -6.50, -2.14], // Rampa de saída Sul do Duto (Túnel/Cozinha)
    [-2.64, 17.44, 9.07, 24.50],  // Deck de madeira rebaixado + escadas laterais (z=17.44..23.08, hidro alinha ao fim do Piano em z=19.60)
    [9.07, 19.60, 23.20, 24.50],  // Recorte do terreno ao norte da suíte (alinhado ao fim do Piano e da hidro em z=19.60)
  ];
  const terreoSlabs = punchRects([basinRect], terreoCuts[0])
    .flatMap(r => punchRects([r], terreoCuts[1]))
    .flatMap(r => punchRects([r], terreoCuts[2]))
    .flatMap(r => punchRects([r], terreoCuts[3]))
    .flatMap(r => punchRects([r], terreoCuts[4]));
  for (const [x0, z0, x1, z1] of terreoSlabs) {
    addBox(x0, z0, x1, z1, 0.35, '#cfc7ba', -0.35);
  }
  // Laje sólida do térreo sob o Lounge/Piano expandido até z=19.60 (alinhado ao deck rebaixado da piscina!)
  addBox(-19.79, 12.20, -2.64, 23.60, 0.35, '#cfc7ba', -0.35);
  // Fundo sólido da Piscina Principal (x=0.80..5.40, z=0.29..16.67, y = -0.95..-0.65)
  addBox(0.80, 0.29, 5.40, 16.67, 0.30, POOL_TILE, -0.95);
  // Paredes internas da piscina
  addBox(0.65, 0.29, 0.79, 16.67, 0.94, '#5998b8', -0.95);
  addBox(5.41, 0.29, 5.55, 16.67, 0.94, '#5998b8', -0.95);
  addBox(0.65, 0.14, 5.55, 0.28, 0.94, '#5998b8', -0.95);
  addBox(0.65, 16.68, 5.55, 16.82, 0.94, '#5998b8', -0.95);
  // Rampa suave submersa na borda sul p/ sair da piscina sem cunha saliente no meio
  addRampHide(0.90, 0.35, 5.30, 1.55, -0.65, 0.0, 'z', -1);

  // ============================================================
  // 1) HELIPONTO + ESPLANADA + TERRAÇO SUL (preservado 1:1 da fatia, DX=0 DZ=0)
  // ============================================================
  // Gazebo / Pavilhão Noroeste aberto com teto curvo no GLB (#13, #17 — apenas cobertura no topo p/ entrar no pavilhão!)
  addHide(-34.71, 9.43, -28.93, 15.14, 0.30, 3.15);
  // Floreira Heliponto
  addBox(-25.71, 9.21, -23.29, 11.64, 0.65, STONE);
  addBox(-25.76, 9.16, -23.24, 11.69, 0.08, CREAM_SH, 0.65);
  addHide(-24.95, 9.95, -24.05, 10.90, 2.8, 0.65);

  // Escada Heliponto Norte (sobe +X ao 1º andar — comprimento real recuado em x=-28.40..-24.43 p/ abrir o pátio junto ao pavilhão! #13/#14/#17)
  addRampHide(-28.40, 5.04, -24.43, 6.71, 0, F1, 'x', 1);
  addRampHide(-28.40, 4.90, -24.43, 5.04, 0.14, F1 + 0.14, 'x', 1);
  addRampHide(-28.40, 6.71, -24.43, 6.85, 0.20, F1 + 0.32, 'x', 1);
  // Parede areia-terracota clara fechada sob o patamar norte da escada (#13)
  addBox(-24.43, 4.20, -19.79, 7.00, 3.20, '#ede7dc');

  // Muro Central com Painel de Azulejo (acabamento branco limpo igual ao Horizonte + corrimão dourado)
  addBox(-24.43, -2.00, -19.79, 4.20, 3.58, '#ede7dc');
  addBox(-24.50, -2.00, -24.18, 4.20, 0.88, '#f2ede4', F1);
  addBox(-24.52, -2.00, -24.16, 4.20, 0.06, BRASS, F1 + 0.88);

  // Túnel Térreo (altura alinhada ao teto do Escritório y=7.55, sem degrau solto)
  addBox(-21.80, -5.95, -19.79, -5.71, 3.20, '#f2ede4');
  addBox(-21.80, -5.86, -19.79, -2.00, 4.35, '#f2ede4', 3.20);

  // Escada Heliponto Sul longa e larga de pedra (x=-25.00..-18.00, z=-10.20..-5.72 — desce até o canto inferior esquerdo de #15 e alinha à viga em #16!)
  addRampHide(-25.00, -9.96, -18.00, -5.96, 0, F1, 'x', 1);
  addRampHide(-25.10, -10.20, -18.00, -9.96, 0.72, F1 + 0.14, 'x', 1);
  addRampHide(-25.10, -5.96, -18.00, -5.72, 0.72, F1 + 0.14, 'x', 1);

  // Patamar Oeste Contínuo (1º andar)
  addBox(-23.95, 4.20, -19.79, 7.00, 0.40, SLAB, 3.20);
  addBox(-24.43, 4.20, -23.95, 7.00, 0.29, SLAB, 2.90);
  addBox(-24.18, -2.00, -19.79, 4.20, 0.04, SLAB, F1 - 0.02);
  // Sem mureta marrom saliente sobre a boca do túnel (#03, #14, #15 — mureta norte baixa e limpa do patamar terracota!)
  addBox(-24.43, 6.78, -19.79, 7.00, 0.32, '#f2ede4', F1);
  addBox(-24.44, 6.77, -19.79, 7.01, 0.04, BRASS, F1 + 0.32);
  // Parede branca esquerda sólida entre o volume do túnel e a porta de pedra (alinhada em y=7.55 sem degrau bruto!)
  addBox(-19.79, -5.86, -18.00, -5.56, 4.35, '#f2ede4', 3.20);
  addHide(-20.85, 4.05, -20.05, 4.85, 3.0, F1);
  addHide(-20.85, -0.85, -20.05, -0.05, 3.0, F1);

  // Varanda Sul / Patamar da Porta de Pedra (1º andar — 7,60 m × 8,99 m, balanço 4,50 m além da escada sobre 1 pilar frontal + parede branca leste! #03, #14, #15, #16)
  addBox(-19.79, -5.71, -8.60, -3.00, 0.40, SLAB, 3.20);
  addBox(-18.00, -14.70, -10.40, -5.71, 1.00, '#f2ede4', 2.60); // laje + testeira branca alta contínua alinhada à escada (#15/#16)
  addBox(-10.88, -14.70, -10.42, -14.22, 2.60, '#f2ede4');      // único pilar branco esbelto no canto frontal-leste do patamar (#15)
  addBox(-10.40, -14.70, -10.05, -5.71, 6.00, '#f2ede4', 2.60); // parede branca leste do patamar onde fica a porta cinza (#03/#15/#16)

  // Fachada Oeste do prédio (agora com Porta Dupla Cinza ABERTA em z=0.57..2.71 no 1º andar e passagem norte/sul no térreo!)
  // Térreo oeste (x=-19.79..-19.35): porta aberta em z=7.20..9.60 (dá direto pra área esquerda do Heliponto, frente à floreira! f0082 & f0130)
  addBox(-19.79, -2.00, -19.35, 7.20, 3.20, CREAM);
  addBox(-19.79, 9.60, -19.35, 14.05, 3.20, '#ede8df'); // parede branca atrás do piano (parada sob a laje 3.20)
  addHide(-19.79, 14.05, -19.35, 23.60, 3.60);          // trecho norte visual em floor.glb
  addBox(-19.79, 7.20, -19.35, 9.60, 0.05, CREAM, 3.15); // verga sob a laje 3.20
  // 1º Andar oeste (y=3.6..7.4): aberto na Porta Dupla Cinza (z=0.57..2.71, y=3.6..6.2)!
  addBox(-19.79, -5.71, -19.35, 0.57, 3.80, CREAM, F1);
  addBox(-19.79, 2.71, -19.35, 7.00, 3.80, CREAM, F1);
  addBox(-19.79, 0.57, -19.35, 2.71, 1.20, CREAM, 6.20); // verga da porta dupla
  // Grande janela panorâmica NO do Lounge/Piano (z=10.55..14.05, y=4.35..6.65, f0082 & f0130)
  addBox(-19.79, 7.00, -19.35, 14.05, 0.75, '#ede8df', F1);
  addHide(-19.79, 14.05, -19.35, 23.60, 0.75, F1);
  addBox(-19.79, 7.00, -19.35, 10.55, 3.05, '#ede8df', 4.35);
  addHide(-19.79, 14.05, -19.35, 23.60, 3.05, 4.35);
  addBox(-19.79, 10.55, -19.35, 14.05, 0.75, '#ede8df', 6.65);
  addGlass(-19.65, 16.30, -19.45, 20.10, 2.50, '#c8dce8', 4.40, 0.14); // R8: janela alta centrada sobre o piano (f0082)

  // Torre/Moldura NO + Pórtico aéreo limpo ancorado na fachada (estilo Horizonte, sem dente solto no ar!)
  addBox(-21.00, 22.20, -19.79, 23.60, 9.60, '#f2ede4');
  addBox(-21.00, 22.20, -19.79, 23.60, 0.65, '#f2ede4', 8.95);
  addBox(-21.00, 22.20, -19.79, 23.60, 0.20, '#e6e0d6', 9.60);
  addBox(-25.40, -14.70, -24.75, -5.56, 0.55, '#f2ede4', 7.65);
  addBox(-25.40, -6.10, -19.79, -5.56, 0.55, '#f2ede4', 7.65);

  // Pátio Sudoeste (#15, #16, #17): sofá branco em L sobre tapete listrado azul/branco + mesa de jantar + churrasqueira!
  // Sofá branco em L sobre o tapete azul à frente (-X) do pilar do patamar e ao lado da escada (#15 e #16!)
  addBox(-16.95, -19.45, -13.05, -18.45, 0.46, '#ece7de');
  addBox(-16.95, -18.45, -15.90, -15.85, 0.46, '#ece7de');
  addBox(-16.95, -19.50, -13.05, -19.18, 0.40, '#e2dcd2', 0.46);
  addBox(-17.00, -19.50, -16.68, -15.85, 0.40, '#e2dcd2', 0.46);
  // Churrasqueira / bancada gourmet encostada na colunata sul (#14, #15, #16!)
  addBox(-14.20, -20.60, -9.80, -19.30, 0.96, '#9c6032');
  addBox(-14.25, -20.65, -9.75, -19.25, 0.08, '#383a3e', 0.96);
  addBox(-13.10, -20.40, -11.40, -19.50, 0.50, '#b5bcc4', 1.04); // coifa inox
  addBox(-20.40, -23.50, -17.40, -22.35, 3.60, '#ece6dc', 0.0);  // lareira/chaminé branca alinhada dentro da borda sul
  // Colunata branca limpa do perímetro oeste e sul alinhada à borda sul (-23.55, dentro do limite!)
  for (const cz of [-23.22, -18.20, -13.00, -8.10]) addBox(-27.86, cz - 0.30, -27.26, cz + 0.30, 3.60, WHITE);
  addBox(-27.86, -23.55, -27.24, -7.75, 0.55, WHITE, 3.60);
  for (const cx of [-24.50, -20.50, -16.50, -12.50, -8.50]) addBox(cx - 0.30, -23.55, cx + 0.30, -22.95, 3.60, WHITE);
  addBox(-27.86, -23.55, -6.93, -22.95, 0.55, WHITE, 3.60);

  // Parede divisória Terraço Sul <-> Cozinha (x=-6.93) sem z-fighting com a laje superior
  addBox(-7.15, -23.55, -6.75, -22.10, 3.60, '#dce5eb'); // ombreira sul
  addBox(-7.15, -19.60, -6.75, -17.10, 3.60, '#dce5eb'); // pano central entre as duas portas
  addBox(-7.15, -14.50, -6.75, -5.71, 3.60, '#dce5eb');  // ombreira norte atrás do patamar
  addBox(-7.15, -22.10, -6.75, -19.60, 0.45, '#dce5eb', 3.15); // verga porta sul
  addBox(-7.15, -17.10, -6.75, -14.50, 0.45, '#dce5eb', 3.15); // verga porta norte
  addBox(-7.25, -23.55, -6.75, -13.80, 0.26, '#ebe6dd', 3.65); // laje da sacada de hera acima da brita (zero z-fighting)

  // ============================================================
  // 2) LOUNGE + PIANO + ESCADA DE MÁRMORE + CORREDOR DE MADEIRA + ELEVADOR (Térreo, f0356 & f0082)
  // ============================================================
  // Fachada panorâmica norte do Lounge EXPANDIDA até z=19.60 + pilar de canto NE em estuque claro (#12, #06, #11!)
  addBox(-19.79, 23.42, -2.64, 23.72, 0.18, '#f2ede4');
  addGlass(-19.79, 23.52, -3.85, 23.62, 9.32, '#c8dce8', 0.18, 0.10);
  // Pilar estrutural creme amplo no canto NE do vidro do Lounge + torre/pórtico vazado real sobre o teto (#06, #11, #12, #14!)
  addBox(-3.85, 22.60, -2.45, 23.85, 12.95, '#f3eee6', -1.20);
  addBox(-3.85, 13.80, -2.45, 15.05, 2.25, '#f3eee6', 9.50);
  addBox(-3.85, 15.05, -2.45, 22.60, 0.85, '#f3eee6', 10.90);
  // Volume técnico branco + 2º pórtico oeste no teto do Lounge (#11 borda direita, #13, #14!)
  addBox(-11.50, 10.50, -6.00, 15.20, 1.60, '#f0ebe2', 9.50);
  addBox(-13.20, 22.50, -12.00, 23.60, 2.15, '#f3eee6', 9.50);
  addBox(-13.20, 14.00, -12.00, 15.10, 2.15, '#f3eee6', 9.50);
  addBox(-13.20, 15.10, -12.00, 22.50, 0.80, '#f3eee6', 10.85);
  // Montantes bem finos prateados/brancos + travessa horizontal média — fiel a #12!
  for (const px of [-19.79, -11.40, -7.10]) {
    addBox(px - 0.015, 23.53, px + 0.015, 23.59, 9.50, '#eae6de');
  }
  addBox(-19.79, 23.53, -3.85, 23.59, 0.04, '#eae6de', 3.45);
  addHide(-19.79, 23.35, -2.52, 23.75, 0.40, 9.50);

  // Teto branco sólido, alto e limpo do Lounge/Piano (y=9.50 — visual em floor.glb sem shadow p/ o sol iluminar escada e parede branca em #02 e #12!)
  addHide(-19.79, 9.36, -2.52, 23.60, 0.35, 9.50);
  // Fecha fresta acima da fachada oeste do Lounge até o teto y=9.50 (trecho norte em floor.glb sem shadow)
  addBox(-19.79, 9.36, -19.35, 11.80, 2.10, '#ede8df', 7.40);
  addHide(-19.79, 11.80, -19.35, 23.60, 2.10, 7.40);

  // Colisão do Piano de Cauda Branco (x=-16.85..-13.85, z=12.00..15.00)
  addHide(-16.50, 15.65, -13.50, 18.65, 1.15); // R10: piano +1.1m perto da escada (f0082)

  // ESCADA DE MADEIRA/MÁRMORE DO LOUNGE (x=-12.40..-7.15, z=13.50..15.80 — ampla em #02 e #12, limpa fora de #01!)
  addRampHide(-12.40, 12.42, -7.15, 14.72, 0, F1, 'x', 1);
  // Colisão da mureta inclinada norte da escada (z=15.80..16.08)
  addRampHide(-12.40, 14.72, -7.15, 15.00, 1.05, F1 + 1.05, 'x', 1);
  // Colisão da parede branca alta atrás da escada (alinhada à face da parede de madeira em x=-11.55 — não avança sobre a madeira em #02!)
  addHide(-11.48, 12.10, -7.70, 12.42, 9.50);

  // Parede de madeira quente (carvalho mel) na face leste do Lounge sob o mezanino (x=-11.64, z=4.00..13.05) com vão iluminado do elevador (#02!)
  const HONEY_WOOD = '#b07036';
  addBox(-11.64, 4.00, -11.30, 7.70, 3.25, HONEY_WOOD);
  addBox(-11.64, 9.30, -11.30, 12.42, 3.25, HONEY_WOOD);
  addBox(-11.64, 7.70, -11.30, 9.30, 0.60, HONEY_WOOD, 2.65);
  // Fundo do vão iluminado do elevador (visual refinado no GLB)
  addHide(-11.30, 7.70, -10.80, 9.30, 2.65);

  // Parede divisória sul do Lounge (z=-2.00, x=-19.79..-11.64) com passagem larga do Túnel Térreo em x=-19.4..-15.2!
  addBox(-15.20, -2.20, -11.64, -1.85, 3.20, WARM_WALL);

  // Bloco Central Oeste (volume estrutural SO: x=-11.64..-2.64, z=-8.36..-2.07) — com recuo pro duto sul
  addBox(-6.50, -8.36, -2.64, -2.07, 3.20, WARM_WALL);
  addBox(-11.64, -8.36, -6.50, -5.50, 3.20, WARM_WALL);

  // Parede oeste FECHADA de madeira escura da Academia/Gym (recuada 2cm em X e parada em y=3.20 sem z-fighting!)
  addBox(-8.58, -5.50, -8.30, 9.36, 3.20, '#6b4428');
  // Forro branco claro da Academia (y=3.16..3.22 — para em z=9.36 sem invadir o vão sob o balanço!)
  addBox(-8.30, -2.07, -2.64, -2.02, 0.08, '#eee9e0', 3.16);
  addBox(-8.30, 0.90, -5.65, 9.36, 0.08, '#eee9e0', 3.16);
  // Fachada leste da Academia + Salão da Sinuca voltada pra Piscina/Deck (x=-2.64): VIDRAÇA PANORÂMICA + passagem pro deck norte!
  addGlass(-2.70, -2.07, -2.58, 0.50, F1, '#7ea5be', 0.0, 0.30);
  addGlass(-2.20, 4.00, -2.15, 10.25, 3.25, '#355f78', 0.0, 0.36);
  addBox(-2.82, 0.50, -2.48, 4.00, 0.45, CREAM, 3.15);
  // Vidraça panorâmica alta clara fechando o Salão da Sinuca até o teto y=9.50 (#01, #02, #06, #12!)
  addGlass(-2.70, 15.60, -2.58, 19.15, 9.32, '#9ec2d8', 0.18, 0.24);
  addGlass(-2.70, 13.35, -2.58, 15.60, 6.25, '#9ec2d8', 3.25, 0.24);
  for (const gz of [1.0, 4.6, 8.2]) {
    addBox(-2.66, gz - 0.02, -2.62, gz + 0.02, 8.40, '#dcd8d0', 0.0);
  }
  for (const gz of [11.8, 15.60]) {
    addBox(-2.66, gz - 0.02, -2.62, gz + 0.02, 9.50, '#dcd8d0', 0.0);
  }

  // ============================================================
  // 3) PISCINA + HIDRO + DECK DE MADEIRA (Térreo centro-norte — decalque v3)
  // ============================================================
  // Hidro recuada (+3.74m) alinhando a face norte (z=19.60) com o fim da sala do piano (#05/#06/#11!)
  addBox(0.35, 16.67, 5.85, 17.00, 0.56, '#965624', 0.0);
  addBox(0.35, 19.26, 5.85, 19.60, 1.51, '#965624', -0.95);
  addBox(0.35, 16.67, 0.69, 19.60, 1.51, '#965624', -0.95);
  addBox(5.51, 16.67, 5.85, 19.60, 1.51, '#965624', -0.95);
  // Borda branca acrílica esbelta + paredes internas brancas + bancos moldados + água claro-azulada rebaixada
  addBox(0.69, 17.00, 5.51, 17.22, 0.10, '#f8f6f2', 0.50);
  addBox(0.69, 19.04, 5.51, 19.26, 0.10, '#f8f6f2', 0.50);
  addBox(0.69, 17.22, 0.91, 19.04, 0.10, '#f8f6f2', 0.50);
  addBox(5.29, 17.22, 5.51, 19.04, 0.10, '#f8f6f2', 0.50);
  addBox(0.91, 17.22, 5.29, 17.34, 0.42, '#f2f0ec', 0.08);
  addBox(0.91, 18.92, 5.29, 19.04, 0.42, '#f2f0ec', 0.08);
  addBox(0.91, 17.34, 1.03, 18.92, 0.42, '#f2f0ec', 0.08);
  addBox(5.17, 17.34, 5.29, 18.92, 0.42, '#f2f0ec', 0.08);
  addBox(1.03, 17.34, 5.17, 17.78, 0.22, '#eaeef0', 0.04);
  addBox(1.03, 18.48, 5.17, 18.92, 0.22, '#eaeef0', 0.04);
  addBox(1.03, 17.78, 1.52, 18.48, 0.22, '#eaeef0', 0.04);
  addBox(4.68, 17.78, 5.17, 18.48, 0.22, '#eaeef0', 0.04);
  addBox(1.52, 17.78, 4.68, 18.48, 0.08, '#dde8ee', -0.02);
  addBox(1.03, 17.34, 5.17, 18.92, 0.04, '#b8d7e6', 0.28);
  // Deck de madeira rebaixado em cedro quente projetado ao norte da hidro (x=-2.64..9.07, z=19.60..23.08, y=-0.95)
  addBox(-2.64, 19.60, 9.07, 23.03, 0.30, '#6e3e1e', -1.25);
  // Borda/saia branca frontal do deck rebaixado até y=-3.60 (fecha fresta de céu sob o deck!)
  addBox(-2.70, 23.04, 9.15, 23.26, 2.65, '#f2ede4', -3.60);
  // Escadas largas de pedra clara descendo para o deck rebaixado (leste e oeste simétricas em z=17.44..19.60, alinhadas ao fim do Piano!)
  addBox(5.85, 16.67, 9.07, 17.44, 0.35, '#cfc7ba', -0.35);
  addRampHide(5.85, 17.44, 9.07, 19.60, -0.95, 0.0, 'z', -1);
  addRampHide(-2.64, 17.44, 0.35, 19.60, -0.95, 0.0, 'z', -1);
  // Guarda-corpo de vidro sem moldura na borda norte do deck rebaixado (z=22.96)
  addGlass(-2.60, 22.92, 9.04, 23.00, 1.05, '#c8dce8', -0.95, 0.16);
  for (const gx of [-2.55, -0.25, 2.05, 4.35, 6.65, 8.98]) addBox(gx - 0.03, 22.90, gx + 0.03, 23.02, 1.05, '#7e848c', -0.95);

  // Espreguiçadeira afastada para o deck oeste da piscina (livre, sem atravessar a floreira leste!)
  addBox(-1.50, 8.00, -1.48, 8.02, 0.02, WHITE, -0.35); // R10: bloco branco solto recolhido (f0805)
  addBox(-1.50, 8.05, -1.48, 8.07, 0.02, '#d9d3c7', -0.35); // R10: bloco branco solto recolhido (f0805)

  // PILASTRA ESTRUTURAL DE MADEIRA RIPADA ATÉ O TETO entre Piscina e Cozinha (x=1.80..6.40, z=-5.80..-3.43, y=0..3.25, imgPoolFrame!)
  addBox(1.80, -5.80, 3.55, -3.43, 3.25, '#7c4c2a'); // bloco oeste da pilastra até o teto
  addBox(4.65, -5.80, 6.40, -3.43, 3.25, '#7c4c2a'); // bloco leste da pilastra até o teto
  addBox(3.55, -5.80, 4.65, -3.43, 1.15, '#7c4c2a'); // base sob o nicho central
  addBox(3.55, -5.80, 4.65, -3.43, 0.85, '#7c4c2a', 2.40); // verga acima do nicho central
  addBox(3.60, -5.50, 4.60, -3.50, 1.25, '#e8e2d8', 1.15); // fundo claro do nicho central
  // (passarela/forro branco e cofre marrom salientes sobre a piscina removidos: a piscina fica aberta até a face norte do corredor em z=-1.72 — #05, #06, #11!)

  // Floreiras baixas nos cantos do deck norte rebaixado (z=22.29..22.89) + floreira branca junto à suíte (#05)
  addBox(-2.52, 22.29, -1.84, 22.89, 0.60, '#e6e0d6', -0.95);
  addBox(8.26, 22.29, 8.94, 22.89, 0.60, '#e6e0d6', -0.95);
  addBox(8.25, 5.20, 8.95, 8.30, 0.56, '#ece6dc', 0.0);
  // (pórtico solto à oeste do deck removido: regressão em #05 e #11)

  // ============================================================
  // 4) COZINHA COMPLETA + ILHA + MESA DE JANTAR + LAREIRA (Térreo centro-sul, imgKitFrame, imgFireFrame, imgFireComp!)
  // ============================================================
  // Lareira de pedra cinza-taupe indo até o teto (lareira_cozinha: x=-3.50..-1.43, z=-17.16..-14.87, acompanhando a cozinha estendida até z=-23.50)
  addBox(-3.50, -17.16, -1.43, -14.87, 3.50, '#5e5a55');

  // Colisão da Ilha da Cozinha (visual detalhado com banquetas vermelhas no GLB: x=1.50..6.40, z=-15.40..-12.90)
  addHide(2.10, -15.40, 7.00, -12.90, 1.05); // R9: +0.60m Leste abrindo corredor oeste (f0625)
  // Colisão da Cozinha completa ao fundo (armários + bar curvo branco no GLB)
  addHide(8.40, -7.25, 13.65, -6.08, 3.20);
  addHide(11.30, -15.80, 14.45, -12.55, 1.05);
  // Colisão da Mesa de Jantar longa no canto sul (visual com 8 cadeiras no GLB: x=1.20..7.80, z=-21.65..-20.15)
  addHide(1.20, -21.65, 7.80, -20.15, 0.86);

  // Fechamento sul da Cozinha com grandes janelas panorâmicas limpas (z=-23.55..-23.20, x=-6.93..18.95, encostado na mureta externa -23.60)
  addBox(-6.93, -23.55, 18.95, -23.20, 0.25, '#ebe5dc');
  addGlass(-6.93, -23.44, 18.95, -23.32, 3.00, '#c8dce8', 0.25, 0.14);
  addBox(-6.93, -23.55, 18.95, -23.20, 0.40, '#ebe5dc', 3.25);

  // Teto claro da Cozinha (parado em y=3.59 sob a brita 3.60, sem z-fighting com paredes/lajes vizinhas)
  addBox(-6.74, -23.19, 18.80, -6.02, 0.11, '#f2ede4', 3.48); // R9: teto alto 3.48m (f0625)
  addBox(0.20, -16.60, 13.80, -6.05, 0.10, '#9a6238', 3.38); // R9: rebaixo marrom alto 3.38m (f0625)

  // Parede Leste da Cozinha separando do Jardim SE (x=18.95, z=-23.50..-7.86) com porta larga para o gramado/stepping stones em z=-19.80..-15.40!
  addBox(18.95, -23.50, 19.30, -19.80, 3.60, WARM_WALL);
  addBox(18.95, -15.40, 19.30, -7.86, 3.60, WARM_WALL);
  addBox(18.95, -19.80, 19.30, -15.40, 0.90, WARM_WALL, 2.70);
  // Parede separando Cozinha da área da Escada do Jardim (z=-7.86, x=19.14..29.14)
  addBox(19.14, -8.04, 21.65, -7.68, 2.40, CREAM);

  // ============================================================
  // 5) QUARTO (MASTER BEDROOM) + BANHEIRO (Térreo leste)
  // ============================================================
  // Parede Oeste do Quarto & Banheiro voltada pra Piscina (x=9.07, z=0.71..15.86)
  // Visual contínuo em estuque creme ensolarado sem contorno preto está no floor.glb (colisão aqui via addHide — #05, #06, #11!)
  addHide(8.90, 0.71, 9.28, 1.60, 3.94);
  addHide(8.90, 4.40, 9.28, 8.60, 3.94);
  addHide(8.90, 15.10, 9.28, 19.60, 5.35, -1.20); // canto NO estendido até z=19.60 e y=-1.20 (alinhado à hidro e ao Piano!)
  addHide(8.90, 1.60, 9.28, 4.40, 1.24, 2.70);
  addHide(8.90, 8.60, 9.28, 15.10, 0.82, 3.12); // verga limpa contínua sobre vão grande de vidro (#05!)
  // Folhas laterais de vidro deslizante (perfis finos no floor.glb; meio z=10.65..13.05 aberto p/ passagem!)
  addGlass(9.03, 8.60, 9.11, 10.65, 3.12, '#c8dce8', 0.0, 0.14);
  addGlass(9.03, 13.05, 9.11, 15.10, 3.12, '#c8dce8', 0.0, 0.14);

  // Fachada Norte da Suíte (z=15.56..16.46, x=9.07..22.71): canto NO largo + 4 vãos altos e abertos de vidro entre aletas profundas (#05, #07, #10, #11!)
  for (const [cx0, cx1] of [[9.07, 11.15], [13.15, 13.53], [15.53, 15.91], [17.91, 18.29], [20.35, 22.71]]) {
    addHide(cx0, 18.70, cx1, 19.60, 3.22);
  }
  addHide(9.07, 18.70, 22.71, 19.60, 0.93, 3.22); // fascia superior + platibanda contínua
  for (const [gx0, gx1] of [[11.15, 13.15], [13.53, 15.53], [15.91, 17.91], [18.29, 20.35]]) {
    addGlass(gx0, 18.74, gx1, 18.84, 3.18, '#c8dce8', 0.04, 0.14);
  }

  // Parede divisória Quarto <-> Banheiro (z=7.79, x=12.71..19.93 + trecho oeste x=9.28..10.95 — passagem aberta em x=10.95..12.71 e x=19.93..22.55!)
  addBox(12.71, 7.62, 19.93, 7.96, 3.20, WARM_WALL);
  addHide(9.28, 7.62, 10.95, 7.96, 3.25);
  // Parede Leste do Quarto (x=22.71, z=7.79..15.86) com passagem para o Jardim NE em z=10.2..12.8
  addBox(22.54, 7.79, 22.88, 10.20, 3.60, WARM_WALL);
  addBox(22.54, 12.80, 22.70, 18.69, 3.60, WARM_WALL);
  addBox(22.54, 10.20, 22.88, 12.80, 0.90, WARM_WALL, 2.70);

  // Mobília da Suíte (fiel a #07: cama plataforma de madeira + sofá vermelho detalhados no GLB + colisão!)
  addHide(16.85, 7.96, 19.25, 10.10, 0.72);           // colisão da Cama Suíte (#07)
  addHide(14.20, 10.40, 15.35, 13.30, 0.85);          // colisão do Sofá Vermelho (#07)

  // Divisórias internas do Banheiro (paredes_px [9]-[15]) com passagens livres pro Jardim Leste
  addBox(13.21, 5.29, 13.55, 7.79, 3.20, WARM_WALL);
  addBox(13.21, 5.12, 16.57, 5.46, 1.05, '#c9bfb0');   // bancada/pia banheiro
  addBox(18.68, 4.36, 18.685, 4.365, 0.005, WARM_WALL); // R10d2: divisoria branca recolhida (f0742 sem divisoria no meio)
  // Parede leste do Hall/Banheiro (x=24.21, z=-0.93..6.50) com porta larga para o Jardim/Fogueira em z=1.5..4.5!
  addHide(24.04, -0.93, 24.38, 1.50, 3.20); // R10d2: parede leste vira vidro (f0742)
  addHide(24.04, 4.50, 24.38, 6.50, 3.20); // R10d2: parede leste vira vidro (f0742)
  addHide(24.04, 1.50, 24.38, 4.50, 0.50, 2.70); // R10d2: verga da porta vira vidro

  // ============================================================
  // 6) JARDIM LESTE + FOGUEIRA + ESCADA DO JARDIM + BLOCOS NE/SE (Térreo leste)
  // ============================================================
  // Base da Passarela Jardim (mureta_jardim_base: x=18.07..20.57, z=-5.00..1.50)
  addBox(18.07, 1.42, 20.57, 1.50, 3.20, CREAM_SH); // r11: recolhido ao sul do banheiro; o volume ia ate z=-5 e ocupava o closet (video joao s32/s33)
  // Pilar Jardim NE + Bloco NE Escada
  addBox(24.21, 6.50, 25.36, 9.00, 3.20, CREAM);
  addBox(22.71, 13.14, 26.86, 15.36, 3.60, CREAM);
  // Bordas do Jardim Leste: muretas baixas de pedra cinza (sebes orgânicas sem contorno preto no GLB floor — #08/#09!)
  addBox(35.15, 10.20, 43.20, 15.20, 0.62, '#8b867e');
  addHide(35.30, 10.35, 43.05, 15.05, 0.90, 0.62);
  addBox(38.65, 1.80, 43.20, 10.20, 0.62, '#8b867e');
  addHide(38.80, 1.95, 43.05, 10.05, 0.90, 0.62);
  addBox(38.15, -23.50, 43.20, -4.50, 0.62, '#8b867e');
  addHide(38.30, -23.35, 43.05, -4.65, 0.90, 0.62);
  // Deck de madeira baixo no acesso leste entre as sebes (#08, encostado na faixa transversal sem gramado largo!)
  addBox(38.00, -4.50, 43.20, 1.80, 0.22, '#8b7b6b', 0.0);
  // Marquise branca integrada rente à face leste da parede (x=24.61..25.60, zero z-fighting!)
  addBox(24.61, -1.20, 25.60, 6.40, 0.23, '#ece7de', 2.96);
  addBox(24.61, -1.20, 24.92, -0.85, 2.96, '#ece7de', 0.0);
  addBox(24.61, 6.05, 24.92, 6.40, 2.96, '#ece7de', 0.0);
  // Pátio da Fogueira (#08): fogueira central (x=29.0..31.2, z=0.4..2.6) + 4 sofás brancos realmente em L ao redor!
  addHide(29.00, 0.40, 31.20, 2.60, 0.65);
  // Sofá NW em L
  addBox(26.70, 3.00, 29.10, 3.85, 0.48, '#e8e3da');
  addBox(26.70, 3.85, 27.55, 5.20, 0.48, '#e8e3da');
  addBox(26.70, 3.65, 29.10, 3.88, 0.36, '#dfd9cf', 0.48);
  addBox(26.70, 3.65, 26.95, 5.20, 0.36, '#dfd9cf', 0.48);
  // Sofá NE em L
  addBox(31.10, 3.00, 33.50, 3.85, 0.48, '#e8e3da');
  addBox(32.65, 3.85, 33.50, 5.20, 0.48, '#e8e3da');
  addBox(31.10, 3.65, 33.50, 3.88, 0.36, '#dfd9cf', 0.48);
  addBox(33.25, 3.65, 33.50, 5.20, 0.36, '#dfd9cf', 0.48);
  // Sofá SW em L
  addBox(26.70, -0.85, 29.10, 0.00, 0.48, '#e8e3da');
  addBox(26.70, -2.20, 27.55, -0.85, 0.48, '#e8e3da');
  addBox(26.70, -0.88, 29.10, -0.65, 0.36, '#dfd9cf', 0.48);
  addBox(26.70, -2.20, 26.95, -0.65, 0.36, '#dfd9cf', 0.48);
  // Sofá SE em L
  addBox(31.10, -0.85, 33.50, 0.00, 0.48, '#e8e3da');
  addBox(32.65, -2.20, 33.50, -0.85, 0.48, '#e8e3da');
  addBox(31.10, -0.88, 33.50, -0.65, 0.36, '#dfd9cf', 0.48);
  addBox(33.25, -2.20, 33.50, -0.65, 0.36, '#dfd9cf', 0.48);
  // 3 Floreiras SE livres no gramado sul (2 junto à borda sul -23.20..-21.80 e 1 junto à lateral da escada, fiel a #08!)
  addBox(20.40, -23.15, 22.80, -21.95, 0.65, WHITE);
  addBox(26.20, -23.15, 28.60, -21.95, 0.65, WHITE);
  addBox(22.60, -12.80, 24.80, -11.65, 0.65, WHITE);

  // ESCADA DO JARDIM REORIENTADA (f1, f2, f3!):
  // Fica na outra parte do spawn, ATRÁS da parede de pedra/estuque+hera (z=-5.8..-5.4),
  // com o pé no LESTE (x=29.0, olhando pro Spawn do Jardim!) subindo para OESTE (-X) até x=22.0 (y=3.6)!
  // Lado esquerdo do spawn: escada no z do decalque v3 (z=-5.00..-3.14), mais longe da câmera do gramado.
  // Escada girada: pe no norte jogado, sobe para o sul, de frente para a vista do lado esquerdo do spawn.
  // Degraus largos de frente para o spawn: pé no leste (x=27.60), sobe para oeste (x=22.45), largura z=-11.20..-7.85 (#08!)
  addRampHide(22.45, -11.20, 27.60, -7.85, 0, F1, 'x', -1);
  // Mureta lateral limpa na borda sul da escada (lado esquerdo em #08)
  addRampHide(22.45, -11.48, 27.60, -11.20, 0.55, F1 + 0.55, 'x', -1);
  // Muro de arrimo com hera no lado direito (+Z) da escada separando-a do pátio da fogueira (#08!)
  addBox(24.55, -7.85, 27.75, -7.15, 2.55, STONE); // muro de hera base escada
  addBox(27.75, -7.95, 28.55, -7.05, 0.68, '#b5b0a7'); // floreira de pedra na ponta do muro de hera (#08)
  // Pérgola moderna metálica cinza-claro sobre deck de madeira no canto norte do Jardim (estendido até a sebe NE — #08!)
  addBox(27.80, 6.80, 35.25, 13.50, 0.18, '#87542e', 0.0); // deck de madeira sob a pérgola
  for (const px of [28.10, 31.45, 34.80]) {
    for (const pz of [7.30, 13.10]) {
      addBox(px - 0.10, pz - 0.10, px + 0.10, pz + 0.10, 3.10, '#8d8b88');
    }
  }
  addBox(27.95, 7.18, 34.95, 7.44, 0.20, '#b8b5b0', 3.10);
  addBox(27.95, 12.96, 34.95, 13.22, 0.20, '#b8b5b0', 3.10);
  addBox(27.95, 7.30, 28.22, 13.10, 0.20, '#b8b5b0', 3.10);
  addBox(34.68, 7.30, 34.95, 13.10, 0.20, '#b8b5b0', 3.10);
  for (let rx = 28.45; rx <= 34.45; rx += 0.50) {
    addBox(rx - 0.04, 7.35, rx + 0.04, 13.05, 0.12, '#cfccc6', 3.22);
  }
  // Mesa de jantar sob a pérgola (#08)
  addBox(29.80, 9.50, 33.10, 10.90, 0.78, '#6e472b', 0.18);
  // (portal solto junto à Escada do Jardim removido: invadia a escada em #08 e não aparece ali em #09/#10)

  // ============================================================
  // 7) 1º ANDAR (y = 3.6): ESCRITÓRIO + GALERIA DE MÁRMORE + CORREDOR CHEVRON + PASSARELA + TELHADO DE BRITA
  // ============================================================
  // 7A) Escritório ampliado até a linha rosa da direita (x=-19.79..-8.60, z=-5.71..11.80 + nicho atrás da escada x=-11.64..-8.60, z=11.80..13.05, y=3.6)
  addBox(-19.34, -3.00, -8.60, 11.80, 0.40, SLAB, 3.20);
  addBox(-11.64, 11.80, -8.60, 12.10, 0.40, SLAB, 3.20);
  // Teto do Escritório (cobre até x=-19.78 fechando fresta de céu acima da parede oeste!)
  addBox(-19.78, -5.71, -8.95, 11.61, 0.53, '#ebe6dd', 7.42);
  addBox(-11.64, 11.80, -8.60, 12.10, 0.40, CREAM_SH, 7.55);
  // Parede Leste do Escritório na linha rosa da direita (x=-8.94..-8.60, z=-7.43..13.05) subindo até o teto alto da galeria (y=8.40)
  addBox(-8.94, -7.43, -8.60, -5.35, 4.80, '#f3eee6', F1);
  addBox(-8.94, -2.65, -8.60, 12.10, 4.80, '#f3eee6', F1);
  addBox(-8.94, 9.36, -8.60, 12.10, 1.18, '#f3eee6', 8.40);
  addBox(-11.62, 11.80, -11.48, 12.10, 5.90, '#f3eee6', F1); // retorno lateral entre vidro do Escritório e parede branca da escada
  addBox(-8.94, -5.35, -8.60, -2.65, 1.85, '#f3eee6', 6.55);
  // Fecha o vão acima do vidro alto do Escritório até o teto do Lounge y=9.50 (elimina fresta de céu em #02 e #12!)
  addBox(-19.79, 11.62, -11.48, 11.96, 1.98, '#f4efe7', 7.55);
  // Moldura escura do vão, legível da galeria (em x=-8.58..-8.52)
  addBox(-8.58, -5.35, -8.52, -5.20, 2.95, '#2c2824', F1);
  addBox(-8.58, -2.80, -8.52, -2.65, 2.95, '#2c2824', F1);
  addBox(-8.58, -5.35, -8.52, -2.65, 0.12, '#2c2824', 6.43);
  // Quadro vertical colorido com moldura dourada + console cromado (visual refinado no GLB; colisão discreta do console — #01, #04)
  addHide(-8.58, 4.50, -8.28, 5.80, 0.72, F1 + 0.02);
  // Fachada norte do Mezanino / Escritório olhando o Piano (recuada em z=11.80 abrindo a parede de madeira e elevador em #02!)
  addBox(-19.35, 11.81, -11.48, 11.96, 0.42, '#f2ede4', 3.20); // testeira branca limpa fora da laje (zero z-fighting)
  addGlass(-19.35, 11.76, -11.48, 11.84, 3.95, '#2b3642', F1, 0.24); // vidro panorâmico alto translúcido
  for (const mx of [-19.30, -15.50, -11.54]) {
    addBox(mx - 0.03, 11.74, mx + 0.03, 11.86, 3.95, '#dad5cc', F1);
  }
  // Parede Sul do Escritório / Patamar da Porta de Pedra (#03, #15, #16): pedra irregular contínua (-18.00..-10.40) + porta de vidro escuro (-14.40..-12.10, y=3.60..7.35); visual detalhado em floor.glb!
  addHide(-18.00, -5.86, -14.40, -5.56, 4.05, F1);             // colisão pedra esquerda da porta (3,60 m)
  addHide(-12.10, -5.86, -10.40, -5.56, 4.05, F1);             // colisão pedra direita da porta (1,70 m)
  addHide(-14.40, -5.86, -12.10, -5.56, 0.30, 7.35);           // colisão faixa estreita de pedra sobre a porta
  addBox(-18.00, -5.98, -10.40, -5.56, 0.55, '#f2ede4', 7.65); // platibanda branca limpa sobre toda a pedra (y=7.65..8.20)
  // Fechamento sul do trecho ampliado do Escritório (x=-10.40..-8.60, z=-5.86..-5.56)
  addBox(-10.40, -5.86, -8.95, -5.56, 4.05, '#f2ede4', F1);
  addBox(-10.40, -5.98, -8.60, -5.56, 0.55, '#f2ede4', 7.65);
  // Mesa de Conferência central do Escritório (f0332 & f0374!)
  addBox(-15.50, -2.00, -12.80, 3.40, 0.80, '#b8b5b0', F1); // R9: tampo cinza-pedra claro reposicionado abrindo salao (f0325)
  // Painel de madeira + telas de segurança na parede do Escritório (f0374)
  addBox(-19.35, -5.55, -16.20, -5.30, 2.80, WOOD, F1);
  addBox(-16.80, -5.54, -14.65, -5.46, 1.15, '#2a4d5c', F1 + 1.05); // R10: TV grande ao lado da porta (f0325)

  // 7B) Galeria de Mármore / Mezanino em Balanço SÓLIDO (y=3.6 — corredor reto x=-8.60..-5.50 até z=-1.72 encontrando o início do Corredor Central!)
  // Piso estrutural contínuo SEM VÃOS (patamar sul z=-7.43..-1.72 até x=-2.64 encontrando o Corredor Chevron; corredor reto em balanço z=-1.72..15.80 em x=-8.60..-5.50!)
  addBox(-8.60, -7.43, -2.64, -5.71, 0.40, SLAB, 3.20);
  addBox(-8.60, -5.71, -2.64, -2.08, 0.40, SLAB, 3.20);
  addBox(-5.50, -2.07, -2.64, -1.72, 0.95, '#f5f0e8', 2.65);    // fechamento inferior do retorno sul sobre a parede térrea (z=-2.07..-1.72)
  addBox(-8.60, -1.72, -5.50, 12.10, 0.95, '#f5f0e8', 2.65);    // corredor reto em balanço (z=-1.72..12.10, x=-8.60..-5.50, largura 3,10 m / 2,90 m caminhável)
  addBox(-7.70, 12.10, -5.50, 12.42, 0.95, '#f5f0e8', 2.65);    // transição junto à parede da escada (não atravessa x<-7.70)
  // Patamar caminhável no topo da escada alinhado ao corredor (x=-7.15..-5.50, z=13.50..15.80)
  addBox(-7.15, 12.42, -5.50, 14.80, 0.95, '#f5f0e8', 2.65);
  addBox(-7.15, 14.78, -5.50, 15.05, 1.80, '#f5f0e8', 2.65);    // mureta norte maciça contínua no topo da escada (y=2.65..4.45)
  // Fecha degrau vertical de teto entre a Galeria (y=8.40) e o Lounge mais alto (y=9.50) em z=9.36
  addBox(-8.94, 9.24, -2.52, 9.48, 1.15, '#f2ede4', 8.40);
  addBox(-11.64, 9.24, -8.94, 9.48, 1.60, '#f2ede4', 7.95);
  // Teto alto sólido e limpo da Galeria (y=8.40, claraboia centralizada em x=-7.20..-4.60)
  addBox(-8.94, -7.43, -7.20, 9.36, 0.35, '#f5f1ea', 8.40);
  addBox(-4.60, -7.43, -2.52, 9.36, 0.35, '#f5f1ea', 8.40);
  addBox(-7.20, -7.43, -4.60, -4.20, 0.35, '#f5f1ea', 8.40);
  addBox(-7.20, 0.60, -4.60, 9.36, 0.35, '#f5f1ea', 8.40);
  addGlass(-7.20, -4.20, -4.60, 0.60, 0.08, '#f4f1ea', 8.50, 0.35);
  // Base contínua de travertino bege claro (y=3.605, sem z-fighting com a laje 3.60 nem com a brita!)
  addBox(-8.59, -5.99, -2.70, -1.92, 0.02, '#dfd0b4', 3.605);
  addBox(-8.59, -1.92, -5.71, 12.09, 0.02, '#dfd0b4', 3.605);
  addBox(-7.70, 12.10, -5.71, 12.41, 0.02, '#dfd0b4', 3.605);
  addBox(-7.15, 12.42, -5.71, 14.79, 0.02, '#dfd0b4', 3.605);
  // Fachada de vidro panorâmico alta voltada para a piscina + pilar estrutural branco largo (#04, #01, #02)
  addGlass(-2.70, 4.50, -2.58, 9.36, 4.80, '#7ea5be', F1, 0.30);
  addGlass(-2.70, 9.36, -2.58, 15.60, 5.90, '#9ec2d8', F1, 0.24);
  addBox(-3.10, 4.20, -2.46, 5.80, 8.40, '#f3eee6', 0.0);
  // Parapeito branco MACIÇO reto do Mezanino até z=-1.72 com retorno 90° ao início do Corredor Central (y=3.60..4.45 + corrimão dourado no floor.glb!)
  addBox(-5.70, -1.92, -5.50, 14.80, 0.85, '#f5f0e8', F1);      // trecho reto contínuo da escada ao início do corredor central (x=-5.70..-5.50, z=-1.92..16.08)
  addBox(-5.70, 14.78, -5.50, 15.05, 0.95, '#f5f0e8', 2.65);    // quina NE da testeira sob o parapeito (y=2.65..3.60)
  addBox(-5.70, -1.92, -2.64, -1.72, 1.80, '#f5f0e8', 2.65);    // retorno sul 90° alinhado à face norte do Corredor Central (z=-1.92..-1.72, y=2.65..4.45)
  // Vidraça leste da galeria no trecho sul (z=-1.72..4.20, contínua com a fachada panorâmica até o pilar)
  addGlass(-2.70, -1.72, -2.58, 4.20, 4.80, '#7ea5be', F1, 0.30);
  // Parede sul da Galeria (z=-7.43, inicia em x=-10.20 atrás da parede branca leste do patamar — fecha #01 com os 4 quadros!)
  addBox(-10.20, -7.58, -2.64, -7.28, 4.75, '#efe8dc', 3.65);

  // 7C) Corredor Panorâmico (Chevron) — piso parado em x=15.05 e teto recuado dentro das paredes (zero z-fighting!)
  addBox(-2.64, -6.00, 15.04, -1.72, 0.40, '#f2ede4', 3.20);
  addBox(-2.63, -5.83, 14.79, -2.43, 0.33, '#ebe6dd', 7.40);
  // Parede sul do Corredor (z=-6.00) clara p/ destacar os 3 quadros
  addBox(-2.64, -6.16, 18.07, -5.84, 3.80, '#f0e8dc', 3.61);
  // Fachada Norte do Corredor sobre a piscina: parede branca plana contínua (x=-2.64..15.05, z=-2.42..-1.72)
  // com 3 grandes aberturas quadradas altas sobre a piscina + pano branco sólido à leste (x=8.60..15.05, sem cubo projetado bloqueando a 3ª janela — #05, #06, #10, #11!)
  {
    const FZ0 = -2.42, FZ1 = -1.72;          // face externa voltada pra piscina em z=FZ1
    const WALL = '#f6f1e8';
    const ySill = F1 + 0.25;                 // peitoril baixo fiel a #05/#10/#11
    const yHead = F1 + 3.45;                 // verga alta — janelas amplas quase até o teto
    const yTop = 7.75;                       // platibanda limpa (sem pórticos brancos inventados)
    const holes = [[-2.00, 1.25], [1.90, 5.15], [5.80, 9.05]]; // R10: pilares 0.65m (-35%, f0192/f0805) // três grandes aberturas quadradas centralizadas sobre a piscina
    let cursor = -2.64;
    for (const [a, b] of holes) {
      if (a > cursor) addBox(cursor, FZ0, a, FZ1, yTop - F1, WALL, F1);     // pano cheio entre aberturas
      addBox(a, FZ0, b, FZ1, ySill - F1, WALL, F1);                          // peitoril
      addBox(a, FZ0, b, FZ1, yTop - yHead, WALL, yHead);                     // verga até a platibanda
      cursor = b;
    }
    if (cursor < 15.05) addBox(cursor, FZ0, 15.05, FZ1, yTop - F1, WALL, F1); // pano branco sólido leste, coplanar com as 3 janelas (#10/#11!)
  }
  // Recuo baixo central + unidade de AC no topo da cobertura do corredor (#10, #11)
  addBox(-1.25, -5.80, 8.50, -3.20, 0.65, '#ede7dd', 7.75);
  addBox(2.10, -5.60, 4.30, -3.80, 1.45, '#dfd8cc', 8.40);
  // Arcos altos do telhado do corredor recolhidos dentro do volume técnico central (não existem no Skyline original/Horizonte; índices preservados p/ editor!)
  addBox(2.60, -4.80, 2.62, -4.78, 0.02, '#dfd8cc', 8.50);
  addBox(2.65, -4.80, 2.67, -4.78, 0.02, '#dfd8cc', 8.50);
  addBox(2.70, -4.80, 2.72, -4.78, 0.02, '#dfd8cc', 8.50);
  addBox(2.75, -4.80, 2.77, -4.78, 0.02, '#dfd8cc', 8.50);
  addBox(2.80, -4.80, 2.82, -4.78, 0.02, '#dfd8cc', 8.50);
  addBox(2.85, -4.80, 2.87, -4.78, 0.02, '#dfd8cc', 8.50);
  // Pórtico alto leste no fundo da passarela / varanda sudeste (#08 canto sup. esq.: coluna sul na borda sul -23.40..-22.10)
  addBox(18.55, -9.80, 18.60, -9.75, 0.02, '#f3eee6', 3.64); // R9: pilar alto solto recolhido (print Joao)
  addBox(18.55, -23.30, 18.60, -23.25, 0.02, '#f3eee6', 3.64); // R9: pilar sul recolhido
  addBox(18.55, -16.00, 18.60, -15.95, 0.02, '#f3eee6', 3.64); // R9: viga voadora recolhida (print Joao)
  // Saída leste do corredor para a passarela (recuada 1cm para não coplanar com fachada norte/sul)
  addBox(14.80, -5.83, 15.04, -5.50, 4.13, '#f3eee5', F1);
  addBox(14.80, -2.41, 15.04, -2.15, 4.13, '#f3eee5', F1);
  addBox(14.80, -5.50, 15.04, -2.41, 1.13, '#f3eee5', 6.60);
  // Rufo marrom-bronze contínuo na borda leste do teto superior (#09)
  addBox(14.78, -6.00, 15.10, -1.70, 0.12, '#6e5d50', 7.75);

  // 7D) Passarela Larga de Pedra / Terraço Leste (x=15.05..25.60, z=-5.50..7.79, y=3.6) + Patamar Superior da Escada do Jardim (#09)
  addBox(15.05, -5.50, 25.60, 7.79, 0.40, '#e6e0d6', 3.20);
  addBox(15.05, -8.00, 25.60, -5.51, 0.40, '#e6e0d6', 3.20); // patamar unificado em estuque claro
  // Mureta sul do patamar superior (z=-8.60, x=15.05..22.40)
  addBox(19.30, -11.48, 22.45, -11.16, 0.58, '#f0ebe2', 3.65); // R10c: peitoril sul do patamar, fora do caminho e fora do telhado
  // Guarda-corpo de vidro baixo entre a passarela de pedra (z=7.75) e o telhado da suíte (#09 e #10)
  addGlass(15.05, 7.72, 21.85, 7.78, 0.90, '#c4d8e6', F1, 0.16);
  addHide(15.05, 7.71, 21.85, 7.79, 0.92, F1);
  // Canteiro longo unificado em estuque claro + rufo bronze (sem faixas desalinhadas sobre a fogueira!)
  addBox(21.85, -0.80, 25.60, 7.78, 0.68, '#ece6dc', F1);
  addBox(21.85, -0.80, 25.60, 7.78, 0.54, '#ece6dc', F1 + 0.68);
  addBox(21.85, -0.80, 25.60, 7.78, 0.12, '#56473d', F1 + 1.22); // r11d: rufo rente, sem aba escura para fora
  // Mureta de pedra com hera no lado sudeste do patamar superior (alinhada ao lado norte da escada larga — #08/#09)
  addBox(24.60, -7.85, 25.60, -2.40, 1.45, '#9d978e', F1);

  // 7E) Telhado de Brita Clara LISO sobre a Suíte (x=9.07..22.71, z=7.79..15.86, y=3.6) com CLARABOIA QUADRADA centralizada (#07, #09, #10, #11!)
  const suiteRoofParts = punchRects([[9.07, 7.79, 22.71, 19.00]], [14.30, 10.40, 18.10, 13.80]);
  for (const [rx0, rz0, rx1, rz1] of suiteRoofParts) {
    addHide(rx0, rz0, rx1, rz1, 0.24, 3.36); // colisão do telhado de brita (visual + forro sem shadow-acne no floor.glb — #07, #09, #10!)
  }
  // Moldura bronze esguia da claraboia no floor.glb (colisão discreta aqui + vidro luminoso no topo — #09, #10)
  addHide(14.14, 10.24, 18.26, 10.46, 0.16, F1);
  addHide(14.14, 13.74, 18.26, 13.96, 0.16, F1);
  addHide(14.14, 10.46, 14.36, 13.74, 0.16, F1);
  addHide(18.04, 10.46, 18.26, 13.74, 0.16, F1);
  addGlass(14.32, 10.42, 18.08, 13.78, 0.05, '#c2dff0', F1 + 0.12, 0.42);
  // Platibanda baixa limpa na borda leste da suíte (visual creme no floor.glb)
  addHide(22.43, 7.79, 22.71, 19.00, 0.40, F1);

  // 1º andar: laje contínua limpa sobre o hall/banheiro (x=9.07..15.10, z=-2.00..7.79)
  addBox(9.07, -1.71, 15.04, 7.79, 0.40, '#e6e0d6', 3.20);
  // Platibanda baixa limpa na borda oeste voltada à piscina (visual contínuo no floor.glb)
  addHide(8.90, -1.72, 9.28, 0.71, 0.34, F1);
  // Continuação do canteiro elevado em estuque creme + rufo bronze na borda leste sobre a suíte (x=21.90..25.60, z=7.79..15.86 — fecha #05/#09/#10!)
  addBox(21.90, 7.79, 25.60, 15.75, 1.22, '#ece6dc', F1); // r11d: canteiro até o fim da sebe, sem aba escura
  addBox(21.90, 7.79, 25.60, 15.75, 0.12, '#56473d', F1 + 1.22); // r11d: rufo rente até o fim da sebe
  // Parede base do jardim sob o canteiro (parada em y=3.20 sob a laje, sem z-fighting!)
  addBox(24.39, 6.50, 24.60, 13.13, 3.20, '#8d877f', 0.0); // R10d2: recuo no trecho do vidro do banheiro
  // moita removida: cobria a escada do jardim na vista do lado esquerdo

  // Telhado liso de brita sobre o hall/banheiro (removidos blocos brancos inventados que poluíam #05, #06, #10 e #11!)

  // Telhado sobre a cozinha (x=-6.93..18.80, z=-23.50..-6.00)
  // Telhado de brita com volumes brancos, caminhos e platibandas estendido até a fachada sul da cozinha.
  addBox(-6.93, -23.50, 18.80, -6.00, 0.04, GRAVEL, 3.60);
  // Platibandas do perímetro
  addBox(-6.93, -23.50, 18.80, -23.22, 0.78, CREAM, 3.64);
  addBox(-6.93, -23.50, -6.65, -6.00, 0.78, CREAM, 3.64);
  addBox(18.52, -23.50, 18.80, -8.60, 0.78, CREAM, 3.64);
  // Volume branco alto, com aberturas quadradas escuras na face voltada ao telhado da frente
  addBox(-4.80, -22.20, 3.40, -15.60, 3.15, '#efeae1', 3.64);
  addBox(-3.90, -15.62, -2.10, -15.48, 1.35, '#3a3834', 4.55);
  addBox(-0.40, -15.62, 1.40, -15.48, 1.35, '#3a3834', 4.55);
  addBox(-4.80, -22.20, 3.40, -15.60, 0.16, GRAVEL, 6.79);
  // Segundo volume, mais baixo, separado por um caminho de brita
  addBox(6.20, -21.80, 11.40, -15.30, 2.35, '#e7e1d6', 3.64);
  addBox(7.10, -15.32, 8.70, -15.18, 1.15, '#3a3834', 4.35);
  addBox(6.20, -21.80, 11.40, -15.30, 0.14, GRAVEL, 5.99);
  // Chaminés / volumes técnicos claros
  addBox(13.10, -22.00, 14.70, -19.80, 2.60, '#f1ece3', 3.64);
  addBox(15.40, -21.80, 16.80, -19.90, 2.10, '#f1ece3', 3.64);
  // Caminhos de brita: muretas baixas que delimitam a circulação entre os volumes
  addBox(-5.60, -14.20, 17.60, -13.97, 0.42, '#e7e1d6', 3.64);
  addBox(4.55, -22.40, 4.78, -14.20, 0.42, '#e7e1d6', 3.64);
  addBox(12.20, -22.40, 12.43, -8.40, 0.42, '#e7e1d6', 3.64);
  // Faixa construída junto ao corredor, para o telhado não ler como um vão aberto (recortada atrás da parede sul da galeria z=-7.58)
  addBox(-5.20, -8.55, -2.64, -7.60, 1.55, '#efeae1', 3.64);
  addBox(-2.64, -8.55, 2.60, -6.55, 1.55, '#efeae1', 3.64);
  addBox(5.40, -8.70, 10.80, -6.70, 1.25, '#e7e1d6', 3.64);

  // ============================================================
  // 8) SUBSOLO (y = -3.6): SALA DO PÂNICO + ESCADA + DUTO SOB A PISCINA
  // ============================================================
  // Piso contínuo da Sala do Pânico + Duto (y = -3.90..-3.60)
  addBox(9.07, -2.43, 18.86, 7.79, 0.30, BUNKER_FL, SUB - 0.30);
  addBox(-10.20, -5.60, 9.06, 12.00, 0.30, DUCT_COL, SUB - 0.30);
  // Paredes perimetrais da Sala do Pânico (y = -3.6..-0.35, altura 3.25 m, f0288!)
  addBox(18.68, -2.43, 19.05, 7.79, 3.25, BUNKER, SUB); // leste
  addBox(9.07, 7.62, 18.86, 7.98, 3.25, BUNKER, SUB);   // norte
  addBox(13.50, -2.62, 18.86, -2.28, 3.25, BUNKER, SUB);// sul
  // Parede oeste da Sala do Pânico (x=9.07) com abertura larga para o Duto em z=1.93..4.93!
  addBox(8.88, 4.93, 9.25, 7.79, 3.25, BUNKER, SUB);
  addBox(8.88, 1.57, 9.25, 1.93, 3.25, BUNKER, SUB);
  // Sala de Controle / Segurança (x=9.07..13.21, z=4.21..7.79) + bancada com monitores (f0288)
  addBox(13.05, 5.20, 13.35, 7.79, 3.25, BUNKER, SUB);
  addBox(9.30, 6.75, 12.90, 7.55, 0.95, '#414752', SUB);
  addBox(9.55, 7.38, 12.65, 7.52, 0.65, '#3b738c', SUB + 1.15); // monitores segurança
  // Sofá em L da Sala do Pânico (sofa_l_panico: x=14.64..18.36, z=-0.86..1.71)
  addBox(14.64, -0.86, 18.36, -0.14, 0.85, '#dfd0b4', SUB);
  addBox(17.50, -0.14, 18.36, 1.71, 0.85, '#dfd0b4', SUB);

  // Escada da Sala do Pânico (x=9.07..13.50, z=-7.86..1.57, desce de y=0 em z=-7.2 para y=-3.6 em z=+0.6)
  addRampHide(9.15, -7.20, 13.40, 0.60, SUB, 0.0, 'z', -1);
  // Paredes laterais do poço da Escada do Pânico (paradas 2cm abaixo da laje do térreo -> zero z-fighting!)
  addBox(8.88, -7.86, 9.15, 1.57, 3.58, BUNKER, SUB);
  addBox(13.40, -7.86, 13.68, 1.57, 3.58, BUNKER, SUB);
  // Mureta de proteção no térreo ao redor do poço da Escada do Pânico (aberta no sul z=-7.86 pra descer!)
  addBox(8.90, -5.80, 9.18, 1.57, 1.05, CREAM, 0);
  addBox(13.38, -5.80, 13.66, 1.57, 1.05, CREAM, 0);
  addBox(8.90, 1.35, 13.66, 1.65, 1.05, CREAM, 0);

  // Duto Subterrâneo (Vent: corredor central z=1.93..4.93 de x=-4.36 até x=9.07, altura livre 2.65 m sob a piscina!)
  addBox(-4.36, 4.93, 8.87, 5.25, 2.65, DUCT_COL, SUB); // parede norte do duto central (sem z-fighting com parede da sala)
  addBox(-3.57, 1.62, 8.87, 1.93, 2.65, DUCT_COL, SUB); // parede sul do duto central
  // Ramo Norte do Duto (sobe de y=-3.6 em z=4.93 até y=0 em z=9.20 no Lounge/Elevador)
  addBox(-7.18, 4.93, -6.93, 9.20, 3.25, DUCT_COL, SUB);
  addBox(-4.36, 4.93, -4.10, 9.20, 3.25, DUCT_COL, SUB);
  addRamp(-6.93, 4.93, -4.36, 9.20, SUB, 0.0, 'z', 1, '#585e68');
  // Ramo Sul do Duto (vai até x=-9.86, z=-5.36..-2.14 e sobe para o Túnel/Cozinha)
  addBox(-6.50, -2.14, -3.57, 1.93, 3.25, DUCT_COL, SUB); // parede leste do desvio sul
  addBox(-9.86, -5.60, -3.57, -5.36, 3.25, DUCT_COL, SUB);
  addBox(-10.12, -5.36, -9.86, -2.14, 3.25, DUCT_COL, SUB);
  addBox(-9.86, -2.14, -6.50, -1.85, 3.25, DUCT_COL, SUB);
  addRamp(-9.86, -5.36, -6.50, -2.14, SUB, 0.0, 'x', -1, '#585e68');

  // Acabamento (novas peças no fim de boxes para preservar 100% dos índices do editor tecla O):
  // Barra sul de fechamento do pórtico aéreo sobre a escada sul (acabamento Horizonte)
  addBox(-25.40, -14.70, -10.40, -14.15, 0.55, '#f2ede4', 7.65);
  // Trecho sul do muro base do jardim (z=-4.80..1.50, mantendo a porta do banheiro z=1.50..4.50 aberta!)
  addBox(24.39, -4.80, 24.60, -0.93, 3.20, '#8d877f', 0.0); // R10d2: recuo no trecho do vidro do banheiro
  // Fechamento oeste do fundo do duto subterrâneo (elimina buraco mostrando o céu no subsolo!)
  addBox(-7.18, 1.62, -6.93, 5.25, 3.25, DUCT_COL, SUB);

  // ============================================================
  // 9) WAYPOINTS PARA BOTS (todos os 3 níveis e escadas)
  // ============================================================
  for (const [x, y, z] of [
    [-38.5, 0, -1.5], [-29.0, 0, 5.4], [-22.0, 0, -3.8], [-20.0, 0, -12.5],
    [-14.5, 0, 6.0], [-14.5, 0, 14.0], [-12.6, 0, 10.5], [-5.0, 0, 13.5],
    [0.0, 0, 6.5], [7.0, 0, 6.5], [3.0, 0, -9.5], [12.5, 0, -11.5],
    [15.5, 0, 12.5], [16.0, 0, 2.5], [27.0, 0, 3.0], [32.0, 0, -14.0],
    [-22.0, F1, 5.0], [-22.0, F1, 1.6], [-15.5, F1, 1.6], [-13.0, F1, -9.0],
    [-7.0, F1, -4.0], [-6.5, F1, 6.0], [6.0, F1, -4.0], [20.5, F1, -4.0],
    [20.5, F1, 4.0], [15.5, F1, 13.5],
    [11.3, 0, -7.5], [11.3, SUB, 1.5], [15.0, SUB, 3.0], [2.0, SUB, 3.4],
  ]) wp(x, y, z);


  // R10d: banheiro com banheira (v2 f0742/f0743, v3 f0248). Pecas novas no fim.
  addHide(19.15, 4.40, 23.75, 6.40, 0.30);
  addHide(19.70, 4.95, 22.60, 6.10, 0.84);
  addGlass(16.72, 6.58, 18.32, 6.62, 2.34, '#8aa0a8', 0.06, 0.28);
  addGlass(16.72, 7.42, 18.32, 7.46, 2.34, '#8aa0a8', 0.06, 0.28);
  addGlass(16.72, 6.58, 16.76, 7.46, 2.34, '#8aa0a8', 0.06, 0.28);
  addGlass(18.28, 6.58, 18.32, 7.46, 2.34, '#8aa0a8', 0.06, 0.28);

  // R10d2: vidro da parede leste do banheiro para o patio (v2 f0742). Passagem da porta z=1.50..4.50 continua livre.
  addGlass(24.08, -0.93, 24.12, 1.50, 3.16, '#c5d4dc', 0.02, 0.16);
  addGlass(24.08, 4.50, 24.12, 6.50, 3.16, '#c5d4dc', 0.02, 0.16);
  addGlass(24.08, 1.50, 24.12, 4.50, 0.46, '#c5d4dc', 2.72, 0.16);

  // R10c: patamar no topo da escada externa, fecha o vao onde a escada caia numa caixa
  addHide(19.30, -11.18, 22.45, -8.00, 0.40, 3.20); // R10c: colisao do patamar, visual em pedra no floor.glb

  // r11b lavabo: sala pequena a sudeste do banheiro, ao sul da banheira e a oeste do vidro leste (video a04/a05/s28). Abertura ao norte para o banheiro.
  addBox(21.92, 1.55, 22.06, 4.25, 3.05, '#e7e1d6'); // parede oeste do lavabo
  addBox(23.92, 1.55, 24.04, 4.25, 3.05, '#e7e1d6'); // parede leste do lavabo, na frente do vidro
  addBox(21.92, 1.50, 24.04, 1.64, 3.05, '#e6e0d4'); // parede sul do lavabo, fundo do vaso
  addBox(22.78, 1.68, 23.20, 2.30, 0.42, '#f4f1ea'); // vaso
  addBox(22.82, 1.66, 23.16, 1.84, 0.78, '#f7f5f0'); // caixa do vaso


  // r11c: aparador, cavalo e vaso no corredor, parede oeste. Pecas novas no fim.
  addBox(15.24, -6.55, 15.78, -4.85, 0.86, '#f4f1ea');
  addBox(15.30, -4.55, 15.78, -4.08, 0.40, '#8a5a32');

  MAPS.push({
    id: 'skyline',
    name: 'Cobertura do Leitão',
    thumbUrl: 'assets/maps/skyline/skyline-capa.jpg',
    desc: 'Réplica 1:1 do Skyline (Black Ops 6): Heliponto, Lounge/Piano, Piscina, Cozinha, Escritório, Corredor Chevron, Telhado de Brita, Jardim Leste e Sala do Pânico + Duto no subsolo.',
    size: [46, 23.6],
    // Contorno jogável fiel à planta real (gc-skyline.png), preservando:
    //  - heliponto arredondado a oeste e recorte do jardim decorativo sudoeste
    //  - canto noroeste arredondado do pavilhão e recuo norte da esplanada
    //  - fachada norte do Lounge/Piano e da Suíte alinhadas em source z = 19.60
    //  - hidro e deck rebaixado recuados até source z = 23.08
    //  - recuo norte do Jardim Leste (source z = 15.36) e borda leste nas sebes (x = 43.20)
    //  - borda sul na mureta externa do mapa atual (cozinha e jardim estendidos além da planta): jardim leste e cozinha
    //    em source z = -23.55, pátio sudoeste em source z = -25.20, recorte sudoeste mantido
    bounds: {
      minX: -44.95,
      maxX: 43.20,
      minZ: -23.55,
      maxZ: 23.08,
      outline: [
        // Heliponto arredondado (arco sul -> oeste -> arco norte, degraus ortogonais)
        [-34.86, -5.70], [-36.05, -5.92], [-36.85, -6.44], [-37.72, -6.83],
        [-38.65, -7.05], [-39.61, -7.12], [-40.56, -7.02], [-41.48, -6.76],
        [-42.34, -6.34], [-43.11, -5.78], [-43.78, -5.10], [-44.32, -4.31],
        [-44.72, -3.44], [-44.97, -2.52], [-45.05, -1.57], [-44.97, -0.61],
        [-44.72, 0.31], [-44.32, 1.18], [-43.78, 1.97], [-43.11, 2.65],
        [-42.33, 3.20], [-41.47, 3.62], [-40.55, 3.88], [-39.60, 3.98],
        [-38.64, 3.91], [-37.72, 3.69], [-36.84, 3.30], [-36.04, 2.77],
        [-34.86, 2.55],
        // Borda oeste + canto noroeste arredondado do pavilhão + esplanada norte
        [-34.86, 13.60], [-34.25, 13.60], [-34.25, 14.55], [-33.15, 14.55],
        [-33.15, 15.14], [-19.79, 15.14],
        // Degrau norte do Lounge/Piano (source z = 19.60)
        [-19.79, 23.60], [-2.64, 23.60],
        // Saliência norte da hidro e deck rebaixado (source z = 23.08)
        [-2.64, 23.08],  [9.07, 23.08],   [9.07, 19.60],
        // Fachada norte da Suíte alinhada ao Piano/hidro (source z = 19.60)
        [22.71, 19.60],  [22.71, 15.36],
        // Jardim Leste (norte z = 15.36, leste x = 43.20, sul z = -15.21)
        [43.20, 15.36],  [43.20, -23.55],
        // Borda sul na mureta externa do mapa atual (a planta fica mais ao norte, mas a cozinha, o jardim
        // e o pátio foram estendidos até a mureta externa):
        //   jardim leste e cozinha z = -23.55 (x = 43.20..-6.93), janelas sul da cozinha em z = -23.55..-23.20
        //   degrau para o pátio sudoeste em x = -6.93, z = -25.20 até a colunata x = -27.86
        //   recorte sudoeste mantido
        [-6.93, -23.55], [-27.86, -23.55], [-27.86, -7.71], [-34.86, -7.71],
      ],
    },
    heavy: true, // fora do rodízio aleatório; selecionável direto no seletor de mapas
    wallH: 0.7,
    wallColor: CREAM_SH,
    fall: {
      y: -12,
      basins: [
        [-10.5, -8.2, 19.2, 12.2, SUB],
        [-2.64, 17.44, 9.07, 24.50, -2.20], // Deck rebaixado da hidro + escadas laterais
      ],
      cuts: terreoCuts,
    },
    palette: {
      sky: '#7ea0cc',
      fog: ['#b4c4d6', 110, 300],
      ground: '#7e7a73',
      sun: [0xfff0d6, 1.24, [-68, 46, -28]],
      hemi: [0xf4f6fa, 0xd8cfc4, 1.22],
    },
    mergeModelParts: true,
    flatSteps: true,
    flatThin: 0.45,
    look: {
      ground: 'concrete',
      groundColor: '#827e77',
      outside: '#2f3a47',
      outsideLook: 'asphalt',
      wall: 'plaster',
      boxes: {
        f3eee6: 'plaster',
        e6e0d6: 'plaster',
        dcd7ce: 'stone',
        cfc7ba: 'concrete',
        b8b5b0: 'stone',
        '8d877f': 'stone',
        '5e5a55': 'stone',
        '383a3e': 'metal',
        '474c54': 'concrete',
        '585e68': 'metal',
        '8a6f5b': 'stone',
        '9c7856': 'wood',
        '826044': 'wood',
        '56473d': 'wood',
        b08d57: 'metal',
        dfd0b4: 'plaster',
        dce5eb: 'plaster',
      },
    },
    models: [
      { src: './assets/maps/skyline/skyline-floor.glb', x: 0, y: 0, z: 0, scale: 1, rot: 0, edges: false, shadow: false },
      { src: './assets/maps/skyline/skyline-arch.glb', x: 0, y: 0, z: 0, scale: 1, rot: 0, edges: false, shadow: true },
    ],
    ...fin(boxes),
    props: [],
    spawns: [
      // Oeste (Heliponto & Terraço Sul)
      [-39.0, -1.5, 0],
      [-31.5, 4.5, 0],
      [-23.5, -13.5, 0],
      // Leste (Jardim & Fogueira)
      [35.8, 8.0, 0],
      [33.0, -14.0, 0],
      [26.5, 2.5, 0],
      // Interior Térreo
      [-14.5, 4.5, 0],
      [-6.3, 13.5, 0],
      [7.2, 3.0, 0],
      [3.5, -11.5, 0],
      [15.9, 13.0, 0],
      [16.0, 2.5, 0],
      // 1º Andar
      [-21.8, 5.2, F1],
      [-15.5, 6.0, F1],
      [-6.5, 5.0, F1],
      [6.0, -4.0, F1],
      [20.5, 2.5, F1],
      [12.0, 12.0, F1],
      // Subsolo (Sala do Pânico)
      [15.5, 4.5, SUB],
      [12.5, 1.5, SUB],
    ],
    pickups: [
      ['health', -29.0, -1.5, 0],
      ['ammo', -14.5, 4.0, 0],
      ['health', 7.5, 3.5, 0],
      ['grenade', 4.5, -8.0, 0],
      ['ammo', 30.5, -1.5, 0],
      ['health', -14.8, 3.2, F1],
      ['grenade', 8.0, -4.0, F1],
      ['ammo', 16.0, -4.5, F1],
      ['health', 15.5, 3.0, SUB],
      ['ammo', 11.5, 5.5, SUB],
    ],
    // Ponto [x, y, z] do térreo (spawn do heliponto, antes do espelho em Z). O menu faz position.set(...showcase).
    showcase: [-39.0, 0, -1.5],
    view: { p: [-48, 34, -26], t: [0, 1.5, 0] },
  });
  // A câmera do jogo inverte esquerda e direita em relação à planta.
  // Espelha o eixo Z para a vista jogada bater com o frame original (colunata à direita, escada e floreira à esquerda).
  mirrorSkylinePlayedView(MAPS[MAPS.length - 1]);
}

function mirrorSkylinePlayedView(map) {
  const flipZ = (z0, z1) => [-z1, -z0];
  for (const o of map.boxes) {
    const [z0, z1] = flipZ(o.b[2], o.b[5]);
    o.b[2] = z0;
    o.b[5] = z1;
    if (o.ramp && o.ramp.axis === 'z') o.ramp.dir = -o.ramp.dir;
  }
  for (const w of map.waypoints || []) w[2] = -w[2];
  for (const s of map.spawns || []) s[1] = -s[1];
  for (const p of map.pickups || []) p[2] = -p[2];
  const flipRect = (r) => {
    const [z0, z1] = flipZ(r[1], r[3]);
    r[1] = z0;
    r[3] = z1;
  };
  if (map.fall) {
    for (const r of map.fall.basins || []) flipRect(r);
    for (const r of map.fall.cuts || []) flipRect(r);
    for (const r of map.fall.rects || []) flipRect(r);
  }
  if (map.bounds && !Array.isArray(map.bounds)) {
    const [minZ, maxZ] = flipZ(map.bounds.minZ, map.bounds.maxZ);
    map.bounds.minZ = minZ;
    map.bounds.maxZ = maxZ;
    if (Array.isArray(map.bounds.outline)) {
      for (const p of map.bounds.outline) p[1] = -p[1];
      map.bounds.outline.reverse();
    }
  }
  // GLBs do Skyline já saem espelhados em Z com winding CCW correto de build-skyline-glb.mjs (sem scale negativo!)
  if (Array.isArray(map.showcase) && typeof map.showcase[0] === 'number') {
    map.showcase[2] = -map.showcase[2];
  } else {
    for (const shot of map.showcase || []) {
      if (shot && shot.p) shot.p[2] = -shot.p[2];
      if (shot && shot.t) shot.t[2] = -shot.t[2];
    }
  }
  if (map.view && map.view.p) {
    map.view.p[2] = -map.view.p[2];
    map.view.t[2] = -map.view.t[2];
  }
}
