import { NUKE_JOAO_BAKED } from "./nuketown-joao-baked.js";
// ============================================================
//  NUKETOWN (BO6 · 1:1 · v2) — revisão v57 (silhueta Jipe militar, janelas 2º andar Casa Verde com caixilho/vidro, altura cobertura deck Verde calibrada em pixels)
//  Fonte de verdade: /workspace/docao-mapas/nuketown-noite-2612/planta/planta.json
//  Escala: 100 × 44 m (size: [50, 22]), 1 unidade = 1 metro.
//  Orientação (sistema destro do Three.js / maps.js:103 — n = z0 = Norte, s = z1 = Sul):
//    Nota técnica: na planta 2D (matplotlib), +Z aponta para cima (Norte). No Three.js (+X = Leste, +Y = Cima),
//    olhar para o Norte exige -Z (caso contrário o produto vetorial F × U inverte esquerda/direita em 1ª pessoa).
//    Portanto z_mundo = -z_planta preserva exatamente todos os lados dos frames e da vista aérea:
//    -X (Oeste) = Casa Verde + Garagem Verde + Pátio Verde (Bunker)
//    +X (Leste) = Casa Amarela + Garagem Amarela + Pátio Amarelo
//    -Z (Norte) = Carro Amarelo + Placa Nuketown + Garagem Amarela
//    +Z (Sul)   = Cul-de-Sac + Jipe com sacos de areia + Garagem Verde
//  Notas:
//    - Caminhão vermelho (Westward) aberto e atravessável por dentro (duas portas laterais + traseira norte).
//    - Ônibus escolar fechado (vídeos não mostram interior).
// ============================================================

export function addNuketown(MAPS, { B, R, building, fin, DAY, stairs }) {
  const boxes = [];
  const DEG = Math.PI / 180;
  // Contorno 1:1 extraído da borda vermelha da planta real (1280×720, escala 0,10 m/px, origem em px=(641.5, 355.0))
  const OUTLINE = [
    [-50.55,  3.20], // v00 extremo oeste-sul (reto na borda vermelha)
    [-17.15, 14.20], // v01 fim cerca sul Pátio Verde oeste
    [-15.35, 14.20], // v02 fim cerca sul Pátio Verde
    [-13.55, 11.40], // v03 recuo entrada Cul-de-Sac oeste
    [ -7.35, 14.00], // v04 quina oeste Cul-de-Sac
    [ -7.35, 19.60], // v04b parede oeste reta Cul-de-Sac
    [ -6.35, 21.80], // v05 fundo sul-oeste Cul-de-Sac
    [  8.45, 21.60], // v06 fundo sul-leste Cul-de-Sac
    [  9.15, 12.70], // v07 quina leste Cul-de-Sac
    [ 13.85, 11.50], // v08 recuo entrada Cul-de-Sac leste
    [ 15.15, 13.80], // v09 início cerca sul Pátio Amarelo
    [ 50.55,  4.40], // v10 extremo leste-sul
    [ 49.90,-10.02], // v11 degrau leste externo (+4,0m corredor norte)
    [ 45.70,-10.42], // v12 degrau leste interno (+4,0m corredor norte)
    [ 42.28,-21.31], // v13 canto norte-leste (+4,0m longo, -0,8m largura)
    [ 16.73,-14.69], // v14 fim cerca norte Pátio Amarelo (-0,8m largura)
    [ 11.75,-17.00], // v15 recorte norte leste
    [ 10.15,-16.10], // v16 quina norte leste rua
    [  1.05,-19.70], // v17 vértice norte central (V da rua)
    [ -7.45,-16.10], // v18 quina norte oeste rua
    [ -9.25,-17.10], // v19 recorte norte oeste
    [-10.79,-10.70], // v20 canto da cerca norte do Pátio Verde, levado até a linha rosa
    [-42.64,-22.48], // v21 canto norte-oeste (+4,0m longo, -0,8m largura)
    [-45.59,-14.27], // v22 degrau oeste interno (+4,0m corredor norte)
    [-48.39,-14.17], // v23 degrau oeste externo (+4,0m corredor norte)
  ];
  // Ângulos medidos na planta real (em radianos Three.js: ry < 0 gira sentido horário visto de cima)
  const RY_GREEN = -19.8 * DEG;  // +19,8° horário (Casa Verde, Garagem Verde, Pátio Verde)
  const RY_YELLOW = 14.8 * DEG;  // -14,8° anti-horário (Casa Amarela, Garagem Amarela, Pátio Amarelo)
  const PIV_GREEN = [-18.2, -3.8];
  const OFF_GREEN = [0.0, 0.4];
  const PIV_YELLOW = [20.0, 2.2];
  const OFF_YELLOW = [0.2, 0.4];

  const rotPt = (x, z, px, pz, ry, dx = 0, dz = 0) => {
    const c = Math.cos(ry), s = Math.sin(ry), lx = x - px, lz = z - pz;
    return [px + lx * c + lz * s + dx, pz - lx * s + lz * c + dz];
  };
  const rotBoxes = (from, to, px, pz, ry, dx = 0, dz = 0) => {
    const c = Math.cos(ry), s = Math.sin(ry);
    for (let i = from; i < to; i++) {
      const o = boxes[i];
      if (!o || !o.b) {
        if (o && o.wp) { const [nx, nz] = rotPt(o.wp[0], o.wp[2], px, pz, ry, dx, dz); o.wp = [nx, o.wp[1], nz]; }
        continue;
      }
      const [x0, y0, z0, x1, y1, z1] = o.b;
      const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
      const hx = (x1 - x0) * 0.5, hz = (z1 - z0) * 0.5;
      const lx = mx - px, lz = mz - pz;
      const nx = px + lx * c + lz * s + dx, nz = pz - lx * s + lz * c + dz;
      o.b = [nx - hx, y0, nz - hz, nx + hx, y1, nz + hz];
      o.ry = (o.ry || 0) + ry;
    }
  };
  const rotProp = (p, px, pz, ry, dx = 0, dz = 0) => {
    if (p.t === 'decal' && !p.poly) {
      const mx = (p.x0 + p.x1) * 0.5, mz = (p.z0 + p.z1) * 0.5;
      const hx = Math.abs(p.x1 - p.x0) * 0.5, hz = Math.abs(p.z1 - p.z0) * 0.5;
      const [nx, nz] = rotPt(mx, mz, px, pz, ry, dx, dz);
      p.x0 = nx - hx; p.x1 = nx + hx; p.z0 = nz - hz; p.z1 = nz + hz;
      p.rot = (p.rot || 0) + ry;
    } else if (p.t === 'pane') {
      const mx = ((p.x0 ?? p.x) + (p.x1 ?? p.x)) * 0.5, mz = ((p.z0 ?? p.z) + (p.z1 ?? p.z)) * 0.5;
      const hx = Math.abs((p.x1 ?? p.x) - (p.x0 ?? p.x)) * 0.5, hz = Math.abs((p.z1 ?? p.z) - (p.z0 ?? p.z)) * 0.5;
      const [nx, nz] = rotPt(mx, mz, px, pz, ry, dx, dz);
      if (p.x0 != null) { p.x0 = nx - hx; p.x1 = nx + hx; } else p.x = nx;
      if (p.z0 != null) { p.z0 = nz - hz; p.z1 = nz + hz; } else p.z = nz;
      p.rot = (p.rot || 0) + ry;
    } else if (p.t === 'dome' || p.t === 'tank' || p.t === 'sign') {
      const [nx, nz] = rotPt(p.x, p.z, px, pz, ry, dx, dz);
      p.x = nx; p.z = nz;
      if (p.t === 'sign') p.rot = (p.rot || 0) + ry;
    }
    return p;
  };
  // Constrói cerca/muro visual contínuo alinhado a cada aresta inclinada do contorno real (sem degraus)
  const addOutlineFence = (a, b, style) => {
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
    if (L < 0.2) return;
    const ux = dx / L, uz = dz / L, nx = uz, nz = -ux; // normal para fora (OUTLINE é CCW em x,z)
    const ry = Math.atan2(-uz, ux);
    const pushSeg = (cx, cz, w, d, h, c, y0 = 0) => {
      const o = B(cx - w * 0.5, cz - d * 0.5, cx + w * 0.5, cz + d * 0.5, h, c, y0);
      o.ry = ry;
      boxes.push(o);
    };
    const inset = 0.14; // ligeiramente para dentro da borda vermelha
    const mx = (a[0] + b[0]) * 0.5 - nx * inset, mz = (a[1] + b[1]) * 0.5 - nz * inset;
    if (style === 'picket') {
      pushSeg(mx, mz, L, 0.18, 0.14, '#dfe6ea', 0.45);
      pushSeg(mx, mz, L, 0.18, 0.14, '#dfe6ea', 1.50);
      pushSeg(mx, mz, L, 0.14, 2.02, '#edf1f3', 0);
      const step = 0.85, n = Math.max(1, Math.floor(L / step));
      for (let i = 0; i <= n; i++) {
        const t = (i / n - 0.5) * (L - 0.2);
        pushSeg(mx + ux * t, mz + uz * t, 0.14, 0.24, 2.12, '#f4f7f9', 0);
      }
    } else if (style === 'wood') {
      pushSeg(mx, mz, L, 0.18, 2.02, '#967752', 0);
      pushSeg(mx, mz, L, 0.26, 0.10, '#7d6243', 0.42);
      pushSeg(mx, mz, L, 0.26, 0.10, '#7d6243', 1.62);
      const step = 0.9, n = Math.max(1, Math.floor(L / step));
      for (let i = 0; i <= n; i++) {
        const t = (i / n - 0.5) * (L - 0.2);
        pushSeg(mx + ux * t, mz + uz * t, 0.14, 0.24, 2.10, '#a88862', 0);
      }
    } else {
      pushSeg(mx, mz, L, 0.28, 2.05, '#d6d0c4', 0);
      pushSeg(mx, mz, L, 0.34, 0.10, '#e2dcd0', 2.05);
    }
  };

  // Helper de pérgola (vigas + ripas finas no topo)
  const pergola = (x0, z0, x1, z1, y, c, count = 9, axis = 'z') => {
    boxes.push(B(x0, z0, x1, z0 + 0.16, 0.2, c, y));
    boxes.push(B(x0, z1 - 0.16, x1, z1, 0.2, c, y));
    boxes.push(B(x0, z0, x0 + 0.16, z1, 0.2, c, y));
    boxes.push(B(x1 - 0.16, z0, x1, z1, 0.2, c, y));
    if (axis === 'z') {
      const step = (z1 - z0) / (count + 1);
      for (let i = 1; i <= count; i++) {
        const z = z0 + i * step;
        boxes.push(B(x0 + 0.16, z - 0.06, x1 - 0.16, z + 0.06, 0.14, c, y + 0.04));
      }
    } else {
      const step = (x1 - x0) / (count + 1);
      for (let i = 1; i <= count; i++) {
        const x = x0 + i * step;
        boxes.push(B(x - 0.06, z0 + 0.16, x + 0.06, z1 - 0.16, 0.14, c, y + 0.04));
      }
    }
  };

  // Helper de guarda-corpo vazado (corrimão + travessa + montantes)
  const railX = (x0, x1, z, y, c, h = 0.95) => {
    boxes.push(B(x0, z - 0.06, x1, z + 0.06, 0.1, c, y + h - 0.1));
    boxes.push(B(x0, z - 0.05, x1, z + 0.05, 0.08, c, y + 0.45));
    const n = Math.max(2, Math.round((x1 - x0) / 1.1));
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n;
      boxes.push(B(x - 0.05, z - 0.05, x + 0.05, z + 0.05, h, c, y));
    }
  };
  const railZ = (z0, z1, x, y, c, h = 0.95) => {
    boxes.push(B(x - 0.06, z0, x + 0.06, z1, 0.1, c, y + h - 0.1));
    boxes.push(B(x - 0.05, z0, x + 0.05, z1, 0.08, c, y + 0.45));
    const n = Math.max(2, Math.round((z1 - z0) / 1.1));
    for (let i = 0; i <= n; i++) {
      const z = z0 + ((z1 - z0) * i) / n;
      boxes.push(B(x - 0.05, z - 0.05, x + 0.05, z + 0.05, h, c, y));
    }
  };

  // ---------- 1) Cercas de limite inclinadas 1:1 com a planta real (OUTLINE) ----------
  for (let i = 0; i < OUTLINE.length; i++) {
    const a = OUTLINE[i], b = OUTLINE[(i + 1) % OUTLINE.length];
    // Estilo por zona: estacas brancas na ala Verde (v20..v03), madeira na ala Amarela (v08..v15), muro claro no Cul-de-Sac e topo central
    let style = 'wall';
    if (i <= 2 || i >= 20) style = 'picket';
    else if (i >= 8 && i <= 14) style = 'wood';
    addOutlineFence(a, b, style);
  }
  // v137: prolonga os dois muros cinza do fundo norte para dentro da rua, estreitando a área do carro amarelo.
  // Ponta oeste (encontro com a cerca branca) e ponta leste (encontro com a cerca de madeira), ~3,5 m para o sul.
  {
    const ext = (x, z) => {
      const len = 3.5, thick = 0.28;
      boxes.push(B(x - thick / 2, z, x + thick / 2, z + len, 2.05, '#d6d0c4', 0));
      boxes.push(B(x - 0.17, z, x + 0.17, z + len, 0.10, '#e2dcd0', 2.05));
    };
    ext(-10.79, -10.70);
    ext(11.75, -17.00);
  }

  // Poste de luz escuro fino com lanterna na ponta norte do muro claro (Frame #10)
  boxes.push(B(7.85, 12.70, 8.05, 12.90, 0.25, '#2b2d30', 0));
  boxes.push(B(7.90, 12.75, 8.00, 12.85, 2.75, '#303338', 0.25));
  boxes.push(B(7.83, 12.68, 8.07, 12.92, 0.08, '#26282c', 3.00));
  boxes.push(B(7.85, 12.70, 8.05, 12.90, 0.34, '#6d757a', 3.08));
  boxes.push(B(7.80, 12.65, 8.10, 12.95, 0.09, '#232529', 3.42));
  boxes.push(B(7.91, 12.76, 7.99, 12.84, 0.12, '#232529', 3.51));
  // Manequim de mulher loira com vestido vermelho longo na calçada direita junto ao muro claro (Frame #10)
  {
    const mx = 7.15, mz = 14.6;
    // Sapatos vermelhos
    boxes.push(B(mx - 0.10, mz + 0.05, mx - 0.01, mz + 0.22, 0.08, '#a61723', 0));
    boxes.push(B(mx + 0.03, mz - 0.10, mx + 0.15, mz + 0.06, 0.08, '#a61723', 0));
    // Pernas claras
    boxes.push(B(mx - 0.09, mz + 0.06, mx - 0.02, mz + 0.14, 0.34, '#e8cbb3', 0.08));
    boxes.push(B(mx + 0.04, mz - 0.06, mx + 0.11, mz + 0.02, 0.34, '#e8cbb3', 0.08));
    // Saia longa rodada vermelha + cinto + tronco
    boxes.push(B(mx - 0.24, mz - 0.18, mx + 0.24, mz + 0.20, 0.26, '#b81d2a', 0.40));
    boxes.push(B(mx - 0.20, mz - 0.15, mx + 0.20, mz + 0.17, 0.22, '#c42230', 0.66));
    boxes.push(B(mx - 0.16, mz - 0.12, mx + 0.16, mz + 0.14, 0.17, '#b51c29', 0.88));
    boxes.push(B(mx - 0.14, mz - 0.11, mx + 0.14, mz + 0.12, 0.04, '#3d221c', 1.05));
    boxes.push(B(mx - 0.15, mz - 0.11, mx + 0.15, mz + 0.12, 0.35, '#c42230', 1.09));
    // Braços de manga longa vermelha e mãos claras (perfil voltado para o muro/casa)
    boxes.push(B(mx - 0.23, mz - 0.06, mx - 0.15, mz + 0.06, 0.34, '#a81824', 1.06));
    boxes.push(B(mx - 0.22, mz - 0.05, mx - 0.16, mz + 0.03, 0.08, '#e8cbb3', 0.98));
    boxes.push(B(mx + 0.15, mz - 0.07, mx + 0.34, mz + 0.04, 0.10, '#b81d2a', 1.24));
    boxes.push(B(mx + 0.32, mz - 0.07, mx + 0.40, mz + 0.01, 0.08, '#e8cbb3', 1.18));
    // Pescoço, cabeça e cabelo loiro anos 60
    boxes.push(B(mx - 0.05, mz - 0.05, mx + 0.05, mz + 0.05, 0.08, '#e8cbb3', 1.44));
    boxes.push(B(mx - 0.09, mz - 0.09, mx + 0.10, mz + 0.09, 0.21, '#ebd0b9', 1.52));
    boxes.push(B(mx - 0.12, mz - 0.04, mx + 0.07, mz + 0.13, 0.23, '#e8d084', 1.50));
    boxes.push(B(mx - 0.11, mz - 0.10, mx + 0.10, mz + 0.11, 0.07, '#edd892', 1.71));
    boxes.push(B(mx - 0.08, mz - 0.08, mx + 0.07, mz + 0.04, 0.035, '#d8dde2', 1.77));
  }

  const _greenHouseStart = boxes.length;
  // ---------- 2) CASA VERDE (14,5 × 9,5 m, 2 andares, H=3,5 m) — Oeste (-X) ----------
  // Footprint exato da planta v2: x = -25.45..-10.95, z = -8.55..0.95
  boxes.push(...building(-25.45, -8.55, -10.95, 0.95, {
    col: { wall: '#52b778', wall2: '#52b778', floor: '#d6c8ad', roof: '#859096', stair: '#b89468', trim: '#d5dde0', inner: '#e8eee6' },
    floors: 2, H: 3.5, roof: true, parapet: 0.25,
    floorHoles: { 1: [[-17.4, -1.7, -11.4, 0.5]] },
    ops: [
      // Térreo: porta central-sul (+X), janela térreo norte (+X), porta traseira (-X), passagem Garagem Verde (+Z = 's')
      { s: 'e', a: -4.2, b: -2.6, f: 0, hi: 2.4 },
      { s: 'e', a: -7.5, b: -5.6, f: 0, k: 'win', lo: 1.0, hi: 2.35 },
      { s: 'w', a: -5.0, b: -2.2, f: 0, hi: 2.4 },
      { s: 's', a: -20.8, b: -18.2, f: 0, hi: 2.4 },
      // 2º andar: janelão frontal (+X) com venezianas azuis + porta traseira (-X) para a varanda branca
      { s: 'e', a: -6.8, b: -0.8, f: 1, k: 'win', lo: 0.9, hi: 2.35 },
      { s: 'w', a: -5.4, b: -2.6, f: 1, hi: 2.4 },
    ],
    inner: [
      // Divisória parcial no térreo separando sala/cozinha com vão largo (Frame #20)
      { axis: 'z', s0: -8.0, s1: 0.4, line: -17.8, f: 0, ops: [{ a: -5.2, b: -1.8, hi: 2.5 }] },
      // Divisória parcial no 2º andar separando sala frontal do escritório traseiro (Frame #18)
      { axis: 'z', s0: -8.0, s1: 0.4, line: -17.5, f: 1, ops: [{ a: -5.2, b: -2.2, hi: 2.5 }] },
    ],
  }));
  // Escada interna da Casa Verde com DEGRAUS REAIS (sobe de leste -11.6 para oeste -17.2 no lado sul, liberando a Cozinha em L ao norte, Frame #20)
  boxes.push(...stairs({ x0: -17.2, z0: -1.6, x1: -11.6, z1: 0.4, y0: 0, y1: 3.5, axis: 'x', dir: -1, c: '#c49b6c', under: 'solid' }));

  // --- Interiores Casa Verde: Térreo Cozinha (Frame #20) ---
  // Forro claro/creme liso no teto da Cozinha Verde (y=3.14, abaixo da laje do 2º andar) + luminárias brancas redondas (Frame #20)
  boxes.push(B(-25.0, -8.08, -17.82, 0.48, 0.08, '#f4f0e4', 3.14));
  // Luminária branca redonda centro-esquerda e centro-direita no teto da cozinha (silhueta octogonal fina)
  for (const [lx, lz] of [[-21.8, -4.6], [-19.8, -5.8]]) {
    boxes.push(B(lx - 0.32, lz - 0.19, lx + 0.32, lz + 0.19, 0.05, '#dcd8cc', 3.10));
    boxes.push(B(lx - 0.19, lz - 0.32, lx + 0.19, lz + 0.32, 0.05, '#dcd8cc', 3.10));
    boxes.push(B(lx - 0.27, lz - 0.16, lx + 0.27, lz + 0.16, 0.05, '#ffffff', 3.07));
    boxes.push(B(lx - 0.16, lz - 0.27, lx + 0.16, lz + 0.27, 0.05, '#ffffff', 3.07));
  }
  // Revestimento interno verde-oliva/claro suave nas paredes da cozinha (face interna real: x=-24.96, z=-8.06 — inclusive ao redor e acima da porta traseira, Frame #20)
  boxes.push(B(-25.0, -8.06, -24.92, -5.0, 3.25, '#b2bf9e', 0));  // parede oeste norte da porta
  boxes.push(B(-25.0, -2.2,  -24.92,  0.5, 3.25, '#b2bf9e', 0));  // parede oeste sul da porta
  boxes.push(B(-25.0, -5.0,  -24.92, -2.2, 0.85, '#b2bf9e', 2.4)); // parede oeste acima da porta
  boxes.push(B(-25.0, -8.1, -18.0, -8.02, 3.25, '#b2bf9e', 0));   // parede norte
  // Geladeira creme retrô encostada na parede oeste (-X), ao lado da porta traseira (Frame #20)
  boxes.push(B(-25.08, -5.88, -24.22, -5.02, 2.05, '#e0dac8', 0));
  boxes.push(B(-24.24, -5.22, -24.18, -5.12, 0.45, '#8c9094', 1.15)); // puxador
  // Bancada oeste de madeira caramelo com portas, gavetas e puxadores + tampo claro + azulejo azul-claro + janela (Frame #20)
  boxes.push(B(-25.08, -8.2, -24.36, -5.92, 0.10, '#2c241e', 0));    // rodapé recuado escuro
  boxes.push(B(-25.08, -8.2, -24.31, -5.92, 0.82, '#693f17', 0.10)); // corpo base escuro (gera frisos entre portas/gavetas)
  for (const [za, zb, hz] of [
    [-8.16, -7.64, -7.71], [-7.59, -7.08, -7.52], [-7.03, -6.51, -6.58], [-6.46, -5.96, -6.39],
  ]) {
    boxes.push(B(-24.31, za, -24.27, zb, 0.56, '#b07432', 0.13));                          // porta inferior
    boxes.push(B(-24.27, hz - 0.016, -24.24, hz + 0.016, 0.13, '#dce2e6', 0.51));          // puxador vertical cromado
    boxes.push(B(-24.31, za, -24.27, zb, 0.17, '#b07432', 0.72));                          // gaveta superior
    const gz = (za + zb) * 0.5;
    boxes.push(B(-24.27, gz - 0.055, -24.24, gz + 0.055, 0.028, '#dce2e6', 0.79));         // puxador horizontal gaveta
  }
  boxes.push(B(-25.08, -8.2, -24.26, -5.92, 0.08, '#e2ddd0', 0.92));
  boxes.push(B(-24.96, -8.04, -24.88, -5.92, 0.95, '#9ec2c8', 1.0)); // backsplash azul-claro
  boxes.push(B(-24.92, -7.45, -24.84, -6.5, 1.15, '#8ca0a8', 1.25)); // janela com cortina sobre a pia
  // Armário superior oeste esquerdo (2 portas) e direito (3 portas) com puxadores cromados
  boxes.push(B(-25.08, -8.2, -24.59, -7.5, 0.82, '#5e3814', 1.98));
  for (const [za, zb, hz] of [[-8.16, -7.86, -7.91], [-7.82, -7.53, -7.77]]) {
    boxes.push(B(-24.59, za, -24.55, zb, 0.76, '#9e6326', 2.01));
    boxes.push(B(-24.55, hz - 0.016, -24.52, hz + 0.016, 0.13, '#dce2e6', 2.10));
  }
  boxes.push(B(-25.08, -6.45, -24.59, -5.05, 0.82, '#5e3814', 1.98));
  for (const [za, zb, hz] of [[-6.42, -5.98, -6.04], [-5.94, -5.50, -5.88], [-5.46, -5.08, -5.14]]) {
    boxes.push(B(-24.59, za, -24.55, zb, 0.76, '#9e6326', 2.01));
    boxes.push(B(-24.55, hz - 0.016, -24.52, hz + 0.016, 0.13, '#dce2e6', 2.10));
  }
  // Moldura de vão claro no canto NW separando as duas bancadas (Frame #20)
  boxes.push(B(-23.95, -8.04, -22.75, -7.96, 2.4, '#dce6ea', 0));
  // Bancada norte separada com fogão branco retrô no meio + portas/gavetas/puxadores + coifa + armários superiores (Frame #20)
  boxes.push(B(-22.5, -8.2, -20.85, -7.51, 0.10, '#2c241e', 0));
  boxes.push(B(-22.5, -8.2, -20.85, -7.46, 0.82, '#693f17', 0.10));
  for (const [xa, xb, hx] of [[-22.46, -21.95, -22.02], [-21.90, -21.39, -21.83], [-21.34, -20.88, -20.95]]) {
    boxes.push(B(xa, -7.46, xb, -7.42, 0.56, '#b07432', 0.13));
    boxes.push(B(hx - 0.016, -7.42, hx + 0.016, -7.39, 0.13, '#dce2e6', 0.51));
    boxes.push(B(xa, -7.46, xb, -7.42, 0.17, '#b07432', 0.72));
    const gx = (xa + xb) * 0.5;
    boxes.push(B(gx - 0.055, -7.42, gx + 0.055, -7.39, 0.028, '#dce2e6', 0.79));
  }
  boxes.push(B(-22.5, -8.2, -20.85, -7.41, 0.08, '#e2ddd0', 0.92));
  boxes.push(B(-20.85, -8.2, -19.8, -7.38, 0.96, '#ebe8df', 0)); // fogão branco retrô
  boxes.push(B(-20.75, -7.42, -19.9, -7.35, 0.42, '#35383d', 0.25)); // visor do forno
  boxes.push(B(-19.8, -8.2, -18.3, -7.51, 0.10, '#2c241e', 0));
  boxes.push(B(-19.8, -8.2, -18.3, -7.46, 0.82, '#693f17', 0.10));
  for (const [xa, xb, hx] of [[-19.77, -19.30, -19.37], [-19.25, -18.78, -19.18], [-18.73, -18.33, -18.40]]) {
    boxes.push(B(xa, -7.46, xb, -7.42, 0.56, '#b07432', 0.13));
    boxes.push(B(hx - 0.016, -7.42, hx + 0.016, -7.39, 0.13, '#dce2e6', 0.51));
    boxes.push(B(xa, -7.46, xb, -7.42, 0.17, '#b07432', 0.72));
    const gx = (xa + xb) * 0.5;
    boxes.push(B(gx - 0.055, -7.42, gx + 0.055, -7.39, 0.028, '#dce2e6', 0.79));
  }
  boxes.push(B(-19.8, -8.2, -18.3, -7.41, 0.08, '#e2ddd0', 0.92));
  boxes.push(B(-22.5, -8.04, -18.3, -7.96, 0.95, '#9ec2c8', 1.0));  // backsplash azul-claro parede norte (Frame #20)
  boxes.push(B(-20.85, -8.2, -19.8, -7.55, 0.18, '#b8bec2', 1.85)); // coifa metálica
  // Armários superiores norte divididos em 7 portas com puxadores cromados (2 centrais sobre a coifa mais curtas, Frame #20)
  boxes.push(B(-22.5, -8.2, -18.3, -7.76, 0.78, '#5e3814', 2.05));
  for (const [xa, xb, hx, hy0, hh] of [
    [-22.46, -21.95, -22.02, 2.08, 0.72],
    [-21.90, -21.39, -21.83, 2.08, 0.72],
    [-21.34, -20.86, -20.93, 2.08, 0.72],
    [-20.81, -20.34, -20.41, 2.22, 0.58],
    [-20.29, -19.82, -20.22, 2.22, 0.58],
    [-19.77, -19.28, -19.35, 2.08, 0.72],
    [-19.23, -18.78, -19.16, 2.08, 0.72],
    [-18.73, -18.33, -18.40, 2.08, 0.72],
  ]) {
    boxes.push(B(xa, -7.76, xb, -7.72, hh, '#9e6326', hy0));
    boxes.push(B(hx - 0.016, -7.72, hx + 0.016, -7.69, 0.13, '#dce2e6', hy0 + 0.09));
  }
  for (const px of [-20.55, -20.22, -19.9]) {
    boxes.push(B(px - 0.11, -7.94, px + 0.11, -7.9, 0.22, '#2d3136', 1.52)); // 3 panelas/frigideiras sob a coifa
    boxes.push(B(px - 0.02, -7.94, px + 0.02, -7.9, 0.18, '#2d3136', 1.72));
  }
  // Batente branco na porta traseira oeste da Cozinha Verde (Frame #20)
  boxes.push(B(-25.02, -5.06, -24.9, -4.94, 2.45, '#e8eceb', 0));
  boxes.push(B(-25.02, -2.54, -24.9, -2.42, 2.45, '#e8eceb', 0));
  boxes.push(B(-25.02, -5.06, -24.9, -2.42, 0.12, '#e8eceb', 2.4));

  // --- Interiores Casa Verde: 2º Andar Escritório (Frame #18) ---
  // Forro branco/creme claro no teto do escritório + papel de parede azul-acinzentado com faixas verticais discretas + batente branco (Frame #18)
  boxes.push(B(-25.0, -8.08, -17.55, 0.5, 0.08, '#f5f3ec', 6.56));    // forro claro abaixo da laje do telhado (Frame #18)
  boxes.push(B(-24.98, 0.44, -17.6, 0.5, 3.08, '#7c8d8b', 3.5));      // parede sul azul-acinzentado suave
  boxes.push(B(-25.0, -2.55, -24.92, 0.5, 3.08, '#7c8d8b', 3.5));     // parede oeste sul da porta
  boxes.push(B(-25.0, -8.06, -24.92, -5.45, 3.08, '#7c8d8b', 3.5));   // parede oeste norte da porta
  boxes.push(B(-25.0, -5.45, -24.92, -2.55, 0.7, '#7c8d8b', 5.88));   // faixa acima da porta da varanda
  // Papel de parede estampado miúdo e irregular em azul-acinzentado (sem listras verticais largas — Frame #18)
  {
    const wpCols = ['#6f807e', '#869795', '#748583', '#829391'];
    // Parede sul (z=0.44)
    for (let row = 0; row < 8; row++) {
      const baseY = 3.66 + row * 0.35;
      const offX = (row % 2) * 0.21 + ((row * 7) % 3) * 0.03;
      for (let wx = -24.85 + offX, ci = 0; wx <= -17.75; wx += 0.42, ci++) {
        if (wx > -24.34 && wx < -21.86 && baseY > 4.0 && baseY < 6.0) continue; // janela/cortina
        if (wx > -21.9 && wx < -19.3 && baseY < 5.9) continue;                  // estante
        const jitterY = (((row * 5 + ci * 3) % 5) - 2) * 0.025;
        const py = Math.max(3.56, Math.min(6.40, baseY + jitterY));
        const mw = (row + ci) % 2 === 0 ? 0.09 : 0.07;
        const mh = (row + ci) % 3 === 0 ? 0.10 : 0.07;
        const col = wpCols[(row * 3 + ci) % wpCols.length];
        boxes.push(B(wx - mw * 0.5, 0.428, wx + mw * 0.5, 0.445, mh, col, py));
      }
    }
    // Parede oeste ao sul da porta da varanda (x=-24.92)
    for (let row = 0; row < 8; row++) {
      const baseY = 3.66 + row * 0.35;
      const offZ = (row % 2) * 0.21 + ((row * 5) % 3) * 0.03;
      for (let wz = -2.42 + offZ, ci = 0; wz <= 0.32; wz += 0.42, ci++) {
        if (wz > -1.72 && wz < -0.92 && baseY > 4.72 && baseY < 5.60) continue; // quadro
        if (wz > -2.54 && wz < -1.98 && baseY > 4.88 && baseY < 5.58) continue; // calendário
        const jitterY = (((row * 7 + ci * 3) % 5) - 2) * 0.025;
        const py = Math.max(3.56, Math.min(6.40, baseY + jitterY));
        const mw = (row + ci) % 2 === 0 ? 0.09 : 0.07;
        const mh = (row + ci) % 3 === 0 ? 0.10 : 0.07;
        const col = wpCols[(row * 3 + ci + 1) % wpCols.length];
        boxes.push(B(-24.925, wz - mw * 0.5, -24.908, wz + mw * 0.5, mh, col, py));
      }
    }
  }
  boxes.push(B(-25.02, -5.48, -24.9, -5.36, 2.45, '#e8eceb', 3.5));   // batente branco norte porta varanda
  boxes.push(B(-25.02, -2.64, -24.9, -2.52, 2.45, '#e8eceb', 3.5));   // batente branco sul porta varanda
  boxes.push(B(-25.02, -5.48, -24.9, -2.52, 0.12, '#e8eceb', 5.88));  // batente branco topo porta varanda
  // Estante aberta de madeira escura com 4 prateleiras reais na parede sul (Frame #18)
  boxes.push(B(-21.8, 0.36, -19.4, 0.44, 2.35, '#3b2414', 3.5)); // fundo escuro visível na frente da parede
  boxes.push(B(-21.8, 0.05, -21.66, 0.58, 2.35, '#5e3b22', 3.5)); // lateral oeste
  boxes.push(B(-19.54, 0.05, -19.4, 0.58, 2.35, '#5e3b22', 3.5)); // lateral leste
  boxes.push(B(-21.86, 0.0, -19.34, 0.58, 0.12, '#5e3b22', 5.75)); // cornija topo
  for (const py of [3.5, 4.02, 4.5, 4.98, 5.42]) {
    boxes.push(B(-21.66, 0.07, -19.54, 0.48, 0.08, '#6b4428', py));
  }
  // Poltrona bege com braços de madeira à esquerda da estante (Frame #18)
  boxes.push(B(-18.95, -0.35, -17.95, 0.48, 0.46, '#d2c9b2', 3.5)); // assento
  boxes.push(B(-18.95, 0.25, -17.95, 0.48, 0.48, '#c2b89e', 3.96)); // encosto
  boxes.push(B(-19.03, -0.35, -18.93, 0.48, 0.64, '#5e3b22', 3.5)); // braço esq
  boxes.push(B(-17.97, -0.35, -17.87, 0.48, 0.64, '#5e3b22', 3.5)); // braço dir
  // Janela com cortina azul-petróleo ao lado direito da estante (face interna sul z=0.44, Frame #18)
  boxes.push(B(-24.0, 0.38, -22.2, 0.44, 1.55, '#d6eef7', 4.2)); // vidro iluminado
  boxes.push(B(-24.25, 0.34, -23.75, 0.44, 1.75, '#356878', 4.1)); // cortina dir
  boxes.push(B(-22.45, 0.34, -21.95, 0.44, 1.75, '#356878', 4.1)); // cortina esq
  boxes.push(B(-24.3, 0.32, -21.9, 0.44, 0.12, '#2a5563', 5.82)); // bandô da cortina
  // Escrivaninha grande de madeira escura na frente da janela com cortina (Frame #18)
  boxes.push(B(-24.5, -1.35, -22.5, -0.45, 0.08, '#5e3b22', 4.26)); // tampo
  boxes.push(B(-24.48, -1.33, -24.02, -0.47, 0.76, '#4f301a', 3.5)); // pedestal oeste
  boxes.push(B(-22.98, -1.33, -22.52, -0.47, 0.76, '#4f301a', 3.5)); // pedestal leste
  boxes.push(B(-24.02, -0.55, -22.98, -0.47, 0.65, '#472b17', 3.6)); // painel fundo
  // Caixilho branco em grade na janela do escritório + abajur de pé ao lado da poltrona (Frame #18)
  boxes.push(B(-23.14, 0.36, -23.06, 0.43, 1.55, '#eef2f4', 4.2));  // montante vertical centro
  boxes.push(B(-24.0, 0.36, -22.2, 0.43, 0.06, '#eef2f4', 4.7));    // travessa horizontal 1
  boxes.push(B(-24.0, 0.36, -22.2, 0.43, 0.06, '#eef2f4', 5.22));   // travessa horizontal 2
  boxes.push(B(-19.22, 0.08, -19.12, 0.18, 1.15, '#2b241c', 3.5));  // haste abajur de pé
  boxes.push(B(-19.34, -0.04, -19.0, 0.3, 0.34, '#fff4cf', 4.62));  // cúpula luminosa abajur
  // Caixas/livros discretos nas prateleiras da estante + quadro e calendário na parede oeste (Frame #18)
  boxes.push(B(-21.55, 0.14, -21.05, 0.42, 0.28, '#a6967a', 3.58));
  boxes.push(B(-20.2, 0.14, -19.65, 0.42, 0.32, '#8c7a60', 3.58));
  boxes.push(B(-20.9, 0.14, -20.3, 0.42, 0.26, '#c2b49a', 5.06));
  boxes.push(B(-24.94, -1.65, -24.88, -1.0, 0.72, '#8ec9b0', 4.8)); // quadro verde-claro parede oeste
  boxes.push(B(-24.94, -2.5, -24.88, -2.05, 0.56, '#eceae2', 4.95));// calendário branco parede oeste

  // Acabamento arquitetônico da fachada frontal da Casa Verde (Frames #14 e #19)
  // Rodapé de pedra em fiadas alternadas na base frontal da Casa Verde (Frame #14)
  boxes.push(B(-10.95, -8.55, -10.8, -4.2, 0.85, '#4c463e', 0));
  boxes.push(B(-10.95, -2.6, -10.8, 0.95, 0.85, '#4c463e', 0));
  {
    const gStoneCols = ['#8e8579', '#6e675d', '#9e9485', '#7c7367', '#615a51'];
    for (let row = 0; row < 3; row++) {
      const sy = 0.04 + row * 0.27;
      const sh = 0.22;
      const off = row % 2 === 0 ? 0 : 0.29;
      for (const [zStart, zEnd] of [[-8.52, -4.22], [-2.58, 0.92]]) {
        for (let z = zStart - off; z < zEnd; z += 0.58) {
          const za = Math.max(zStart, z), zb = Math.min(z + 0.53, zEnd);
          if (zb - za > 0.12) {
            boxes.push(B(-10.81, za, -10.76, zb, sh, gStoneCols[(row * 3 + Math.abs(Math.round(za * 2)) + 17) % gStoneCols.length], sy));
          }
        }
      }
    }
  }
  // Caixilho branco dividido em 4 quadrantes + vidro/cortina clara na janela térrea norte (Frame #14)
  boxes.push(B(-11.08, -7.5, -10.98, -5.6, 1.35, '#cfd9de', 1.0));
  boxes.push(B(-10.98, -7.52, -10.84, -7.42, 1.38, '#edf1f3', 0.98));
  boxes.push(B(-10.98, -6.6, -10.84, -6.5, 1.38, '#edf1f3', 0.98));
  boxes.push(B(-10.98, -5.68, -10.84, -5.58, 1.38, '#edf1f3', 0.98));
  boxes.push(B(-10.98, -7.52, -10.84, -5.58, 0.08, '#edf1f3', 0.98));
  boxes.push(B(-10.98, -7.52, -10.84, -5.58, 0.08, '#edf1f3', 1.66));
  boxes.push(B(-10.98, -7.52, -10.84, -5.58, 0.08, '#edf1f3', 2.3));
  // Arbusto verde-escuro à esquerda da porta frontal da Casa Verde (Frame #14)
  boxes.push(B(-10.82, -2.5, -10.1, -1.45, 1.55, '#2f5a2d', 0));
  // Revestimento do 2º andar frontal da Casa Verde em tábuas horizontais cinza-claro/esbranquiçado à frente da parede (Frame #14)
  for (let i = 0; i < 16; i++) {
    const ty = 3.42 + i * 0.22;
    const th = 0.205;
    const col = i % 2 === 0 ? '#eef1f2' : '#dde3e6';
    if (ty + th <= 4.42 || ty >= 5.84) {
      boxes.push(B(-10.94, -8.55, -10.84, 0.95, th, col, ty));
    } else {
      boxes.push(B(-10.94, -8.55, -10.84, -6.8, th, col, ty));
      boxes.push(B(-10.94, -4.2,  -10.84, -3.4, th, col, ty));
      boxes.push(B(-10.94, -0.8,  -10.84,  0.95, th, col, ty));
    }
  }
  // Venezianas azul-turquesa (#1e8fa3) no térreo e 2º andar (Frames #14 e #19) — à frente das tábuas, deixando parede cinza visível entre as janelas e nos cantos
  boxes.push(B(-10.95, -8.2, -10.8, -7.5, 1.45, '#1e8fa3', 1.0));
  boxes.push(B(-10.95, -5.6, -10.8, -4.9, 1.45, '#1e8fa3', 1.0));
  boxes.push(B(-10.95, -1.6, -10.8, -0.3, 1.45, '#1e8fa3', 1.0));
  boxes.push(B(-10.86, -7.75, -10.76, -6.8, 1.55, '#1e8fa3', 4.38));
  boxes.push(B(-10.86, -4.2,  -10.76, -3.86, 1.55, '#1e8fa3', 4.38));
  boxes.push(B(-10.86, -3.74, -10.76, -3.4, 1.55, '#1e8fa3', 4.38));
  boxes.push(B(-10.86, -0.8,  -10.76,  0.15, 1.55, '#1e8fa3', 4.38));
  // Caixilho branco + vidro leve nas 2 janelas do 2º andar frontal da Casa Verde (Frame #14)
  for (const [za, zb] of [[-6.8, -4.2], [-3.4, -0.8]]) {
    boxes.push(B(-11.06, za, -10.98, zb, 1.42, '#9eb4c2', 4.42)); // vidro leve cinza-azulado
    boxes.push(B(-10.95, za, -10.8, za + 0.09, 1.46, '#f4f7f8', 4.4)); // montante norte
    boxes.push(B(-10.95, zb - 0.09, -10.8, zb, 1.46, '#f4f7f8', 4.4)); // montante sul
    boxes.push(B(-10.95, za, -10.8, zb, 0.09, '#f4f7f8', 4.4));        // peitoril branco
    boxes.push(B(-10.95, za, -10.8, zb, 0.09, '#f4f7f8', 5.77));       // travessa topo branca
  }
  // Varanda / pérgola branca frontal + treliça branca larga vazada (sobe até y=3.35) + floreira de pedra na quina sul (Frames #14 e #19)
  pergola(-10.95, -5.8, -8.95, 0.85, 3.1, '#f4f7f9', 6, 'z');
  boxes.push(B(-9.12, 0.68, -8.95, 0.85, 3.35, '#f7fafc', 0));  // pilar externo frontal da treliça (passa 25 cm acima da pérgola)
  boxes.push(B(-10.95, 0.68, -10.8, 0.85, 3.35, '#f7fafc', 0)); // montante junto à fachada
  for (const tx of [-10.42, -9.98, -9.54]) {
    boxes.push(B(tx - 0.04, 0.72, tx + 0.04, 0.81, 3.3, '#f7fafc', 0.05)); // 3 ripas verticais largas (4 colunas)
  }
  for (const ty of [0.85, 1.32, 1.79, 2.26, 2.73, 3.2]) {
    boxes.push(B(-10.92, 0.72, -8.98, 0.81, 0.07, '#f7fafc', ty)); // 6 travessas horizontais largas
  }
  // Floreira baixa de pedra em fiadas alternadas na base sul da treliça (Frame #14)
  boxes.push(B(-10.95, 0.85, -9.05, 1.48, 0.78, '#4c463e', 0));
  {
    const pStoneCols = ['#8e8579', '#6e675d', '#9e9485', '#7c7367', '#615a51'];
    for (let row = 0; row < 3; row++) {
      const sy = 0.03 + row * 0.245;
      const sh = 0.205;
      const off = row % 2 === 0 ? 0 : 0.26;
      // Face leste (frontal) da floreira
      for (let z = 0.87 - off; z < 1.46; z += 0.52) {
        const za = Math.max(0.87, z), zb = Math.min(z + 0.47, 1.46);
        if (zb - za > 0.1) boxes.push(B(-9.06, za, -9.01, zb, sh, pStoneCols[(row * 2 + Math.round(za * 3) + 5) % pStoneCols.length], sy));
      }
      // Face sul (voltada para a garagem/entrada) da floreira
      for (let x = -10.93 - off; x < -9.07; x += 0.52) {
        const xa = Math.max(-10.93, x), xb = Math.min(x + 0.47, -9.07);
        if (xb - xa > 0.1) boxes.push(B(xa, 1.47, xb, 1.52, sh, pStoneCols[(row * 3 + Math.abs(Math.round(xa * 2)) + 11) % pStoneCols.length], sy));
      }
    }
  }
  boxes.push(B(-10.97, 0.84, -9.02, 1.50, 0.05, '#968f84', 0.76)); // pingadeira de pedra no topo
  boxes.push(B(-10.92, 0.88, -9.08, 1.45, 0.08, '#4a6e38', 0.81));
  // Frontão triangular em tábuas horizontais cinza-claro à frente das rampas do telhado duas águas da Casa Verde (Frame #14)
  for (let i = 0; i < 7; i++) {
    const ty = 7.0 + i * 0.22;
    const frac = Math.max(0.08, 1 - (i + 0.5) / 7.6);
    const halfW = 4.85 * frac;
    const col = i % 2 === 0 ? '#eef1f2' : '#dde3e6';
    boxes.push(B(-10.66, -3.8 - halfW, -10.56, -3.8 + halfW, 0.205, col, ty));
  }
  // Telhado de DUAS ÁGUAS (gable) da Casa Verde (Frame #14: cumeeira ao longo de X em z = -3.8)
  boxes.push(R(-25.8, -8.85, -10.6, -3.8, 7.0, 8.75, 'z', 1, '#859096'));
  boxes.push(R(-25.8, -3.8, -10.6, 1.25, 7.0, 8.75, 'z', -1, '#859096'));

  // [garagem-verde] 6,2 × 6,8 m, sul da Casa Verde (+Z) — Frames #14 e #17
  boxes.push(...building(-23.7, 1.2, -17.5, 8.0, {
    col: { wall: '#52b778', wall2: '#52b778', floor: '#bfc4c7', roof: '#859096', stair: '#b89468', trim: '#d5dde0', inner: '#9e8563' },
    floors: 1, H: 3.5, roof: true, parapet: 0.2,
    ops: [
      { s: 'e', a: 1.8, b: 4.9, k: 'wide' },
      { s: 'w', a: 3.3, b: 5.9, hi: 2.4 },
      { s: 'n', a: -20.8, b: -18.2, hi: 2.4 },
    ],
  }));
  // Portão azul-turquesa fechado na metade sul da Garagem Verde, atrás do Carro Verde (Frame #14)
  boxes.push(B(-17.52, 5.0, -17.35, 7.55, 2.75, '#1e8fa3', 0));
  boxes.push(B(-24.0, 0.9, -17.2, 8.3, 0.25, '#859096', 3.5));
  // Interior Garagem Verde (Frame #17): chapas verticais de compensado envelhecido e manchado (S <= 0.24 -> sem tábuas horizontais) + juntas verticais escuras
  {
    const plyCols = ['#7d7266', '#70665b', '#84786b', '#766c60'];
    const stainCols = ['#5e554b', '#675e53', '#8f8476', '#675e53', '#5e554b', '#9a8f81'];
    // Helper de manchas/veios irregulares de compensado em cada chapa vertical
    const addStainsX = (x0, x1, zFace, zDir, seed, yMin = 0.18, yMax = 2.85) => {
      const w = x1 - x0;
      for (let k = 0; k < 4; k++) {
        const h1 = ((seed * 13 + k * 7) % 11) / 11;
        const h2 = ((seed * 17 + k * 5) % 13) / 13;
        const pw = w * (0.28 + (k % 2) * 0.22);
        const ph = 0.28 + ((seed + k) % 3) * 0.24;
        const px0 = x0 + 0.06 + h1 * Math.max(0.05, w - pw - 0.12);
        const py0 = yMin + h2 * Math.max(0.1, yMax - yMin - ph);
        const z0 = zDir < 0 ? zFace - 0.012 : zFace;
        const z1 = zDir < 0 ? zFace : zFace + 0.012;
        boxes.push(B(px0, z0, px0 + pw, z1, ph, stainCols[(seed + k) % stainCols.length], py0));
      }
    };
    const addStainsZ = (z0, z1, xFace, seed, yMin = 0.18, yMax = 2.85) => {
      const w = z1 - z0;
      for (let k = 0; k < 4; k++) {
        const h1 = ((seed * 11 + k * 9) % 11) / 11;
        const h2 = ((seed * 19 + k * 7) % 13) / 13;
        const pw = w * (0.28 + (k % 2) * 0.20);
        const ph = 0.26 + ((seed + k) % 3) * 0.22;
        const pz0 = z0 + 0.05 + h1 * Math.max(0.05, w - pw - 0.10);
        const py0 = yMin + h2 * Math.max(0.1, yMax - yMin - ph);
        boxes.push(B(xFace, pz0, xFace + 0.012, pz0 + pw, ph, stainCols[(seed + k) % stainCols.length], py0));
      }
    };
    // Parede sul (esq no Frame #17): 5 chapas verticais de compensado x=-23.22..-17.95 com manchas e juntas verticais escuras
    const sEdges = [-23.22, -22.20, -21.15, -20.10, -19.05, -17.95];
    for (let i = 0; i < sEdges.length - 1; i++) {
      boxes.push(B(sEdges[i], 7.46, sEdges[i + 1], 7.54, 3.25, plyCols[i % plyCols.length], 0));
      addStainsX(sEdges[i], sEdges[i + 1], 7.46, -1, i + 1, 0.95, 2.90);
      if (i > 0) boxes.push(B(sEdges[i] - 0.035, 7.40, sEdges[i] + 0.035, 7.48, 3.25, '#3e3328', 0));
    }
    // Parede norte (dir no Frame #17): 3 chapas verticais de compensado x=-23.22..-20.85 com manchas e juntas verticais escuras
    const nEdges = [-23.22, -22.42, -21.62, -20.85];
    for (let i = 0; i < nEdges.length - 1; i++) {
      boxes.push(B(nEdges[i], 1.66, nEdges[i + 1], 1.74, 3.25, plyCols[(i + 1) % plyCols.length], 0));
      addStainsX(nEdges[i], nEdges[i + 1], 1.74, 1, i + 7, 0.15, 2.85);
      if (i > 0) boxes.push(B(nEdges[i] - 0.035, 1.72, nEdges[i] + 0.035, 1.80, 3.25, '#3e3328', 0));
    }
    // Parede oeste (fundo com a porta no Frame #17): chapas verticais de compensado manchadas + juntas verticais escuras
    const wRight = [1.66, 2.46, 3.28];
    for (let i = 0; i < wRight.length - 1; i++) {
      boxes.push(B(-23.24, wRight[i], -23.16, wRight[i + 1], 3.25, plyCols[(i + 2) % plyCols.length], 0));
      addStainsZ(wRight[i], wRight[i + 1], -23.16, i + 12, 0.15, 2.05);
      if (i > 0) boxes.push(B(-23.18, wRight[i] - 0.03, -23.13, wRight[i] + 0.03, 3.25, '#3e3328', 0));
    }
    const wLeft = [5.92, 6.72, 7.54];
    for (let i = 0; i < wLeft.length - 1; i++) {
      boxes.push(B(-23.24, wLeft[i], -23.16, wLeft[i + 1], 3.25, plyCols[(i + 1) % plyCols.length], 0));
      addStainsZ(wLeft[i], wLeft[i + 1], -23.16, i + 18, 0.15, 2.85);
      if (i > 0) boxes.push(B(-23.18, wLeft[i] - 0.03, -23.13, wLeft[i] + 0.03, 3.25, '#3e3328', 0));
    }
    // Verga oeste sobre a porta dividida em 3 chapas verticais
    const wTop = [3.28, 4.16, 5.04, 5.92];
    for (let i = 0; i < wTop.length - 1; i++) {
      boxes.push(B(-23.24, wTop[i], -23.16, wTop[i + 1], 0.85, plyCols[i % plyCols.length], 2.4));
      if (i > 0) boxes.push(B(-23.18, wTop[i] - 0.025, -23.14, wTop[i] + 0.025, 0.85, '#3e3328', 2.4));
    }
    // Cantoneiras verticais escuras nos cantos internos SW e NW
    boxes.push(B(-23.20, 7.38, -23.10, 7.48, 3.25, '#3e3328', 0));
    boxes.push(B(-23.20, 1.72, -23.10, 1.82, 3.25, '#3e3328', 0));
  }
  // Lado esquerdo (sul): prateleira alta + chapa/painel compensado claro encostada na parte inferior (Frame #17)
  boxes.push(B(-23.3, 7.12, -18.4, 7.62, 0.1, '#7c6244', 2.05));
  boxes.push(B(-22.8, 7.40, -18.6, 7.47, 0.92, '#b4aa9a', 0));
  boxes.push(B(-22.4, 7.392, -21.5, 7.402, 0.42, '#9a8f81', 0.18));
  boxes.push(B(-20.9, 7.392, -19.8, 7.402, 0.36, '#9a8f81', 0.38));
  // Lado direito (norte): prateleira alta + escada vermelha/alumínio pendurada na parede OSB (Frame #17)
  boxes.push(B(-23.16, 1.74, -20.85, 2.18, 0.1, '#7c6244', 2.05));
  boxes.push(B(-23.12, 1.75, -20.9, 1.86, 0.08, '#b83232', 1.48)); // longarina superior escada
  boxes.push(B(-23.12, 1.75, -20.9, 1.86, 0.08, '#b83232', 1.0));  // longarina inferior escada
  for (const lx of [-22.9, -22.3, -21.7, -21.15]) {
    boxes.push(B(lx - 0.04, 1.76, lx + 0.04, 1.85, 0.44, '#c4c8cc', 1.06)); // degraus alumínio
  }
  // Batente branco na porta oeste + caixa de disjuntores cinza + caixa de ferramentas + vigas no teto (Frame #17)
  boxes.push(B(-23.2, 3.22, -23.1, 3.34, 2.45, '#e8eceb', 0));
  boxes.push(B(-23.2, 5.86, -23.1, 5.98, 2.45, '#e8eceb', 0));
  boxes.push(B(-23.2, 3.22, -23.1, 5.98, 0.12, '#e8eceb', 2.4));
  boxes.push(B(-23.18, 2.65, -23.04, 3.02, 0.42, '#b8bec2', 2.15)); // caixa cinza no alto à direita da porta
  boxes.push(B(-22.4, 1.78, -21.55, 2.12, 0.34, '#7c858a', 2.15));  // caixa de ferramentas na prateleira direita
  boxes.push(B(-22.4, 7.16, -21.3, 7.56, 0.38, '#5c4630', 2.15));   // caixa na prateleira esquerda
  // Forro interno de tábuas de madeira escura (y=3.08, abaixo da laje cinza) + vigas escuras visíveis abaixo (Frame #17)
  for (let ci = 0; ci < 10; ci++) {
    const cz0 = 1.65 + ci * 0.59;
    boxes.push(B(-23.25, cz0, -17.95, cz0 + 0.56, 0.07, ci % 2 === 0 ? '#4e3927' : '#3d2c1e', 3.08));
  }
  for (const vx of [-22.6, -21.0, -19.4]) {
    boxes.push(B(vx - 0.09, 1.65, vx + 0.09, 7.55, 0.18, '#291c12', 2.91)); // vigas de madeira escura visíveis abaixo do forro
  }

  // Revestimento externo traseiro da Casa Verde e da Garagem Verde (Frame #16): tábuas horizontais verdes, molduras brancas, rodapé e painel azul-turquesa sob o deck
  // 1) Casa Verde traseira (face externa oeste x=-25.54..-25.46, z=-8.55..0.95)
  // Rodapé de pedra no térreo (recortado na porta traseira z=-5.0..-2.2)
  for (let row = 0; row < 3; row++) {
    const ry = row * 0.24;
    const rc = row % 2 === 0 ? '#6b665f' : '#58534c';
    boxes.push(B(-25.55, -8.35, -25.46, -5.05, 0.23, rc, ry));
    boxes.push(B(-25.55, -2.15, -25.46, 0.72, 0.23, rc, ry));
  }
  // Tábuas horizontais verdes no térreo traseiro (y=0.72..3.24, recortadas na porta z=-5.0..-2.2)
  for (let i = 0; i < 11; i++) {
    const ty = 0.72 + i * 0.228;
    const tc = i % 2 === 0 ? '#64ca87' : '#4db370';
    if (ty < 2.42) {
      boxes.push(B(-25.54, -8.35, -25.46, -5.05, 0.215, tc, ty));
      boxes.push(B(-25.54, -2.15, -25.46, 0.72, 0.215, tc, ty));
    } else {
      boxes.push(B(-25.54, -8.35, -25.46, 0.72, 0.215, tc, ty));
    }
  }
  // Tábuas horizontais verdes no 2º andar traseiro (y=3.52..6.82, recortadas na porta da varanda z=-5.4..-2.6)
  for (let i = 0; i < 14; i++) {
    const ty = 3.52 + i * 0.235;
    const tc = i % 2 === 0 ? '#64ca87' : '#4db370';
    if (ty < 5.92) {
      boxes.push(B(-25.54, -8.35, -25.46, -5.45, 0.22, tc, ty));
      boxes.push(B(-25.54, -2.55, -25.46, 0.72, 0.22, tc, ty));
    } else {
      boxes.push(B(-25.54, -8.35, -25.46, 0.72, 0.22, tc, ty));
    }
  }
  // Painel/janela azul-turquesa sob o deck à direita da porta traseira (Frame #16)
  boxes.push(B(-25.57, -1.98, -25.47, -0.22, 1.62, '#eef2f4', 0.86));
  boxes.push(B(-25.59, -1.88, -25.49, -0.32, 1.44, '#1d8fa4', 0.95));
  boxes.push(B(-25.60, -1.14, -25.52, -1.06, 1.44, '#167485', 0.95));
  // Molduras brancas verticais de quina, beiral superior e batentes externos das portas traseiras da Casa Verde
  boxes.push(B(-25.58, -8.58, -25.44, -8.32, 7.02, '#eef2f4', 0));
  boxes.push(B(-25.58, 0.70,  -25.44, 0.98,  7.02, '#eef2f4', 0));
  boxes.push(B(-25.60, -8.60, -25.44, 1.00,  0.22, '#eef2f4', 6.82));
  boxes.push(B(-25.57, -5.48, -25.46, -5.36, 2.44, '#eef2f4', 3.5));
  boxes.push(B(-25.57, -2.64, -25.46, -2.52, 2.44, '#eef2f4', 3.5));
  boxes.push(B(-25.57, -5.48, -25.46, -2.52, 0.12, '#eef2f4', 5.88));
  // 2) Garagem Verde traseira (face externa oeste x=-23.79..-23.71, z=1.2..8.0)
  // Base/rodapé branco-cinza claro (recortado na porta oeste z=3.3..5.9)
  boxes.push(B(-23.80, 1.40, -23.71, 3.26, 0.72, '#dde3e6', 0));
  boxes.push(B(-23.80, 5.94, -23.71, 7.80, 0.72, '#dde3e6', 0));
  // Tábuas horizontais verdes acima da base (y=0.72..3.32, recortadas na porta z=3.3..5.9)
  for (let i = 0; i < 11; i++) {
    const ty = 0.72 + i * 0.236;
    const tc = i % 2 === 0 ? '#64ca87' : '#4db370';
    if (ty < 2.42) {
      boxes.push(B(-23.79, 1.40, -23.71, 3.26, 0.22, tc, ty));
      boxes.push(B(-23.79, 5.94, -23.71, 7.80, 0.22, tc, ty));
    } else {
      boxes.push(B(-23.79, 1.40, -23.71, 7.80, 0.22, tc, ty));
    }
  }
  // Molduras brancas de quina, beiral superior e batente externo da porta traseira da Garagem Verde
  boxes.push(B(-23.82, 1.18, -23.69, 1.42, 3.52, '#eef2f4', 0));
  boxes.push(B(-23.82, 7.78, -23.69, 8.02, 3.52, '#eef2f4', 0));
  boxes.push(B(-23.84, 1.16, -23.69, 8.04, 0.20, '#eef2f4', 3.32));
  boxes.push(B(-23.81, 3.22, -23.70, 3.34, 2.45, '#eef2f4', 0));
  boxes.push(B(-23.81, 5.86, -23.70, 5.98, 2.45, '#eef2f4', 0));
  boxes.push(B(-23.81, 3.22, -23.70, 5.98, 0.12, '#eef2f4', 2.4));

  // [deck-verde] Varanda cobrindo toda a traseira + Patamar saliente à ESQUERDA + Escada Branca (Frame #16)
  // Varanda do 2º andar encostada em toda a fachada traseira da Casa Verde (z: -8.3..0.7, x: -28.0..-25.45)
  boxes.push(B(-28.0, -8.3, -25.45, 0.7, 0.26, '#e6ecef', 3.24));
  // Patamar saliente do topo da escada projetado para a ESQUERDA / Norte (z: -10.3..-8.0, x: -29.6..-27.6) — Frame #16!
  boxes.push(B(-29.6, -10.3, -27.6, -8.0, 0.26, '#e6ecef', 3.24));
  // Escada branca passando na frente da varanda (x: -29.6..-28.0), subindo da direita (z=0.2, perto da quina da garagem) para o patamar saliente à esquerda (z=-8.0) — confirmado em zoom no Frame #16
  boxes.push(...stairs({ x0: -29.6, z0: -8.0, x1: -28.0, z1: 0.2, y0: 0, y1: 3.5, axis: 'z', dir: -1, c: '#eef3f5', under: 'slab', th: 0.24 }));
  // Corrimão fino branco com balaústres acompanhando a escada externa da Casa Verde (Frame #16, mantendo degraus 100% abertos)
  for (let i = 0; i < 16; i++) {
    const t0 = i / 16, t1 = (i + 1) / 16;
    const z0s = 0.2 - t0 * 8.2, z1s = 0.2 - t1 * 8.2;
    const bz = (z0s + z1s) * 0.5;
    const by = t0 * 3.5;
    const segY = ((t0 + t1) * 0.5) * 3.5 + 0.92;
    for (const rx of [-29.54, -28.06]) {
      boxes.push(B(rx - 0.025, bz - 0.025, rx + 0.025, bz + 0.025, 0.92, '#f2f6f8', by));
      boxes.push(B(rx - 0.035, Math.min(z0s, z1s) - 0.02, rx + 0.035, Math.max(z0s, z1s) + 0.02, 0.07, '#f2f6f8', segY));
    }
  }
  // Guarda-corpos vazados brancos na varanda e no patamar saliente esquerdo
  railZ(-8.3, 0.7, -27.92, 3.5, '#f2f6f8');
  railX(-28.0, -25.45, 0.62, 3.5, '#f2f6f8');
  railX(-29.6, -27.6, -10.22, 3.5, '#f2f6f8');
  railZ(-10.3, -8.0, -29.52, 3.5, '#f2f6f8');
  // Pilares brancos: quina externa do patamar esquerdo (Frame #16!) + quinas da varanda até a pérgola
  boxes.push(B(-29.58, -10.28, -29.32, -10.02, 3.5, '#eef3f5', 0)); // pilar isolado na extrema esquerda (Frame #16)
  boxes.push(B(-28.0, -8.3, -27.75, -8.05, 7.36, '#f5f8fa', 0));
  boxes.push(B(-28.0, 0.45, -27.75, 0.7, 7.36, '#f5f8fa', 0));
  boxes.push(B(-25.7, -8.3, -25.45, -8.05, 3.86, '#f5f8fa', 3.5));
  boxes.push(B(-25.7, 0.45, -25.45, 0.7, 3.86, '#f5f8fa', 3.5));
  // Pérgola / treliça branca ABERTA sobre o deck superior da Casa Verde (vigas paralelas + ripas finas bem espaçadas mostrando céu azul — Frame #16; deck inferior continua fechado)
  boxes.push(B(-28.65, -8.65, -28.48, 1.05, 0.20, '#ffffff', 7.36)); // viga/testa frontal branca
  boxes.push(B(-25.60, -8.55, -25.45, 0.95, 0.16, '#f5f8fa', 7.32)); // viga de apoio na parede
  // 7 vigas claras paralelas principais (correndo da parede à borda oeste, com vãos largos)
  for (let j = 0; j < 7; j++) {
    const rz = -8.45 + (j / 6) * 9.3;
    boxes.push(B(-28.50, rz - 0.065, -25.45, rz + 0.065, 0.16, '#eef2f5', 7.32));
  }
  // 5 ripas brancas finas e bem espaçadas no topo (~58 cm entre ripas, deixando o céu azul claramente visível)
  for (let k = 0; k < 5; k++) {
    const rx = -28.22 + k * 0.58;
    boxes.push(B(rx - 0.03, -8.62, rx + 0.03, 1.02, 0.045, '#ffffff', 7.48));
  }
  boxes.push({ wp: [-28.8, 0, 1.0] }, { wp: [-28.8, 3.5, -9.0] }, { wp: [-26.7, 3.5, -4.0] }, { wp: [-24.6, 3.5, -4.0] });

  rotBoxes(_greenHouseStart, boxes.length, PIV_GREEN[0], PIV_GREEN[1], RY_GREEN, OFF_GREEN[0], OFF_GREEN[1]);

  const _yellowHouseStart = boxes.length;
  // ---------- 3) CASA AMARELA (14,6 × 10,2 m, 2 andares, H=3,5 m) — Leste (+X) ----------
  // Footprint exato da planta v2: x = 12.7..27.3, z = -2.9..7.3
  boxes.push(...building(12.7, -2.9, 27.3, 7.3, {
    col: { wall: '#e6c24f', wall2: '#e6c24f', floor: '#d9c48c', roof: '#9a6b38', stair: '#b8823c', trim: '#b8823c', inner: '#f0e6ca' },
    floors: 2, H: 3.5, roof: true, parapet: 0.2,
    floorHoles: { 1: [[19.3, 3.6, 25.7, 5.8]] },
    ops: [
      { s: 'w', a: 3.15, b: 4.75, f: 0, hi: 2.4 },
      { s: 'w', a: 0.74, b: 1.6, f: 0, k: 'win', lo: 1.0, hi: 2.35 },
      { s: 'e', a: 4.5, b: 6.5, f: 0, hi: 2.4 },
      { s: 'n', a: 21.8, b: 24.4, f: 0, hi: 2.4 },
      { s: 'w', a: -0.8, b: 6.36, f: 1, k: 'win', lo: 0.9, hi: 2.68 },
      { s: 'e', a: 4.5, b: 6.5, f: 1, hi: 2.4 },
    ],
    inner: [
      // Divisória térreo separando sala frontal da cozinha: vão 2,6 m no lado norte (z=-2.0..0.6), fechada ao lado da escada (z=0.6..3.6, Frame #7)
      { axis: 'z', s0: -2.4, s1: 3.6, line: 19.8, f: 0, ops: [{ a: -2.0, b: 0.6, hi: 2.5 }] },
      // Divisória 2º andar separando quarto frontal do patamar da escada (Frame #8)
      { axis: 'z', s0: -2.4, s1: 6.8, line: 20.6, f: 1, ops: [{ a: 0.2, b: 3.6, hi: 2.5 }] },
    ],
  }));
  // Escada interna da Casa Amarela com DEGRAUS REAIS (z=3.7..5.7, deslocada 0,7 m p/ esquerda no Frame #7; sobe x=19.5 → 25.5, y=0 → 3.5)
  boxes.push(...stairs({ x0: 13.30, z0: -2.25, x1: 19.30, z1: -0.25, y0: 0, y1: 3.5, axis: 'x', dir: 1, c: '#6e4d32', under: 'solid' }));
  // Corrimão fino contínuo de madeira com balaústres na escada interna (Frame #7)
  for (let i = 0; i < 12; i++) {
    const t0 = i / 12;
    const bx = 13.40 + t0 * 5.75;
    const by = t0 * 3.5;
    boxes.push(B(bx - 0.025, -2.22, bx + 0.025, -2.16, 0.92, '#4e3522', by));
  }
  for (let i = 0; i < 24; i++) {
    const t0 = i / 24, t1 = (i + 1) / 24;
    const segY = ((t0 + t1) * 0.5) * 3.5 + 0.9;
    boxes.push(B(13.30 + t0 * 6.0, -2.23, 13.30 + t1 * 6.0 + 0.02, -2.15, 0.07, '#5c3f28', segY));
    boxes.push(B(13.30 + t0 * 6.0, -0.35, 13.30 + t1 * 6.0 + 0.02, -0.27, 0.07, '#5c3f28', segY));
  }
  // Parede sul direita da escada interna (Frame #7): painéis verticais de madeira dourada/marrom-clara (L>=0.555 -> sem tábuas horizontais) + frisos verticais + lambril + quadro colorido
  {
    const goldPanels = ['#b89968', '#b09162', '#be9f6d', '#b49565'];
    for (let i = 0; i < 16; i++) {
      const px0 = 13.2 + i * 0.85;
      const px1 = Math.min(px0 + 0.85, 26.8);
      boxes.push(B(px0, 6.765, px1, 6.81, 2.20, goldPanels[i % goldPanels.length], 1.05));
      if (i > 0) {
        // Friso vertical discreto entre painéis (recortado onde fica o quadro colorido x=18.0..21.1, y=1.42..2.67)
        if (px0 > 17.98 && px0 < 21.12) {
          boxes.push(B(px0 - 0.015, 6.758, px0 + 0.015, 6.77, 0.37, '#6e5c45', 1.05));
          boxes.push(B(px0 - 0.015, 6.758, px0 + 0.015, 6.77, 0.58, '#6e5c45', 2.67));
        } else {
          boxes.push(B(px0 - 0.015, 6.758, px0 + 0.015, 6.77, 2.20, '#6e5c45', 1.05));
        }
      }
    }
  }
  boxes.push(B(14.5, 6.72, 26.8, 6.82, 1.05, '#8f5c30', 0));
  boxes.push(B(18.0, 6.73, 21.1, 6.77, 1.25, '#f0e8d8', 1.42));   // base quadro geométrico grande
  boxes.push(B(18.08, 6.715, 19.05, 6.745, 0.58, '#e05b78', 2.04));
  boxes.push(B(19.05, 6.715, 20.05, 6.745, 0.58, '#e6b83c', 2.04));
  boxes.push(B(20.05, 6.715, 21.02, 6.745, 0.58, '#3ba1a8', 2.04));
  boxes.push(B(18.08, 6.715, 19.25, 6.745, 0.56, '#d66838', 1.48));
  boxes.push(B(19.25, 6.715, 20.2, 6.745, 0.56, '#4b9c5c', 1.48));
  boxes.push(B(20.2, 6.715, 21.02, 6.745, 0.56, '#c94c8a', 1.48));
  // Face oeste da divisória fechada à esquerda da escada (z=0.62..3.62): lambril marrom + parede amarela + 4 quadrinhos + pilar madeira na quina (Frame #7)
  boxes.push(B(19.57, 0.62, 19.65, 3.62, 2.15, '#efe6cf', 1.05)); // parede creme-claro quente (Frame #7)
  boxes.push(B(19.56, 0.62, 19.65, 3.62, 1.05, '#8f5c30', 0));
  for (const [qz0, qz1, qy0] of [
    [2.30, 2.84, 2.02], [2.94, 3.48, 2.02],
    [2.30, 2.84, 1.44], [2.94, 3.48, 1.44],
  ]) {
    boxes.push(B(19.53, qz0, 19.57, qz1, 0.48, '#f6eedc', qy0));
    boxes.push(B(19.51, qz0 + 0.08, 19.54, qz1 - 0.08, 0.32, '#c85a46', qy0 + 0.08));
  }
  // Pilar vertical de madeira quente na quina esquerda da escada (Frame #7)
  boxes.push(B(19.55, 3.55, 19.86, 3.74, 3.16, '#9c6b3b', 0));
  // Revestimento quente na face SUL da parede esquerda da escada (z=3.64..3.68, sem afetar a cozinha #6 em z<3.56)
  boxes.push(B(19.86, 3.64, 26.72, 3.68, 2.48, '#f2e9d4', 1.05));  // parede creme-claro quente acompanhando a escada
  boxes.push(B(19.86, 3.64, 26.72, 3.68, 1.05, '#8f5c30', 0));     // lambril marrom na base
  // 4 quadrinhos emoldurados na parede quente à esquerda da escada (visíveis no Frame #7)
  for (const [qx0, qx1, qy0] of [
    [20.35, 20.92, 2.08], [21.08, 21.65, 2.08],
    [20.35, 20.92, 1.48], [21.08, 21.65, 1.48],
  ]) {
    boxes.push(B(qx0, 3.67, qx1, 3.71, 0.48, '#f6eedc', qy0));
    boxes.push(B(qx0 + 0.08, 3.69, qx1 - 0.08, 3.725, 0.32, '#c85a46', qy0 + 0.08));
  }
  // Face oeste quente da parede alta do 2º andar acima do vão da escada + forro ripado quente no topo da escada (Frame #7)
  boxes.push(B(20.38, 3.60, 20.43, 6.80, 3.30, '#fff2d2', 3.52));  // parede alta clara/quente (remove tom cinza no topo da escada)
  for (let ri = 0; ri < 10; ri++) {
    const rz0 = 3.62 + ri * 0.315;
    boxes.push(B(20.42, rz0, 26.78, rz0 + 0.295, 0.10, ri % 2 === 0 ? '#c98d46' : '#b87d38', 6.58));
  }
  // Borda/viga quente contornando o recorte do vão da escada (remove face cinza da laje)
  boxes.push(B(19.24, 3.58, 19.34, 5.84, 0.42, '#f5e4bc', 3.12));
  boxes.push(B(19.28, 5.76, 26.78, 5.86, 0.42, '#f5e4bc', 3.12));
  // Poltrona / sofá laranja no primeiro plano à esquerda do pé da escada interna (Frame #7 — sem bloquear escada nem sala-cozinha)
  boxes.push(B(17.25, 3.1, 18.35, 4.02, 0.46, '#cc6a28', 0));
  boxes.push(B(17.25, 3.1, 17.52, 4.02, 0.58, '#b85b1e', 0.46));
  boxes.push(B(17.25, 3.05, 18.35, 3.21, 0.64, '#a85119', 0));
  boxes.push(B(17.25, 3.9, 18.35, 4.06, 0.64, '#a85119', 0));

  // --- Interiores Casa Amarela: Térreo Cozinha (Frame #6 — papel listrado vertical claro, teto claro, rebaixo inclinado da escada, sem porta no canto) ---
  // Forro claro de tábuas na cozinha (#6) e forro de madeira clara na sala/escada (#7, respeitando vão da escada x=19.3..25.7, z=3.6..5.8)
  for (let ci = 0; ci < 12; ci++) {
    const cz0 = -2.42 + ci * 0.503;
    boxes.push(B(20.02, cz0, 26.78, cz0 + 0.48, 0.08, ci % 2 === 0 ? '#f4efe2' : '#e8e0ce', 3.12));
  }
  boxes.push(B(13.15, -2.42, 19.28, 6.82, 0.08, '#fff6df', 3.12)); // forro claro quente sala/escada (oeste do vão, Frame #7)
  boxes.push(B(19.28, 5.82, 26.78, 6.82, 0.08, '#fff6df', 3.12));  // forro claro quente sul do vão da escada
  // Revestimento interno claro em cima + lambril marrom embaixo nas paredes da cozinha (parede leste contínua até o canto sul!)
  boxes.push(B(26.74, -2.45, 26.82, 3.62, 2.1, '#ebe4d1', 1.05));  // parede leste superior clara
  boxes.push(B(26.72, -2.45, 26.82, 3.62, 1.05, '#8f5c30', 0));    // parede leste lambril marrom
  boxes.push(B(19.95, 0.62, 20.03, 3.62, 2.1, '#ebe4d1', 1.05));   // divisória oeste superior clara
  boxes.push(B(19.95, 0.62, 20.05, 3.62, 1.05, '#8f5c30', 0));     // divisória oeste lambril marrom
  boxes.push(B(20.1, -2.46, 21.75, -2.38, 1.05, '#8f5c30', 0));    // parede norte lambril (trecho oeste)
  boxes.push(B(24.45, -2.46, 26.8, -2.38, 1.05, '#8f5c30', 0));    // parede norte lambril (trecho leste)
  boxes.push(B(20.02, 3.56, 26.8, 3.64, 2.1, '#ebe4d1', 1.05));    // parede sul (fundo sob a escada) clara
  boxes.push(B(20.02, 3.54, 26.8, 3.64, 1.05, '#8f5c30', 0));      // parede sul lambril marrom
  // Listras verticais do papel de parede claro (Frame #6) na parede leste, parede do fundo e divisória oeste
  for (let lz = -2.2; lz <= 3.45; lz += 0.36) {
    boxes.push(B(26.71, lz - 0.018, 26.74, lz + 0.018, 2.08, '#bba882', 1.05));
    if (lz >= 0.72) boxes.push(B(20.03, lz - 0.018, 20.06, lz + 0.018, 2.08, '#bba882', 1.05));
  }
  for (let lx = 20.25; lx <= 26.55; lx += 0.36) {
    boxes.push(B(lx - 0.018, 3.53, lx + 0.018, 3.56, 2.08, '#bba882', 1.05));
  }
  // Rebaixo inclinado da escada no teto do canto fundo da cozinha (degraus suaves claros com listras, Frame #6)
  for (let ri = 0; ri < 6; ri++) {
    const rz0 = 2.45 + ri * 0.19;
    const ry = 3.06 - ri * 0.14;
    boxes.push(B(24.65, rz0, 26.76, 3.58, 0.16, '#e5decb', ry));
  }
  // Bancada vermelha + tampo verde-oliva + pia + armários superiores divididos em portas/gavetas com puxadores (z=-0.2..2.55, Frame #6)
  boxes.push(B(26.08, -0.2, 26.72, 2.55, 0.10, '#2a2422', 0));     // rodapé recuado escuro sob os armários inferiores
  boxes.push(B(26.03, -0.2, 26.72, 2.55, 0.82, '#781c1c', 0.10));  // corpo base escuro (gera frisos nítidos entre portas/gavetas)
  // Portas inferiores: esquerda, 2 sob a pia, 2 à direita (x=25.99..26.03)
  for (const [za, zb, hz] of [
    [-0.17, 0.37, 0.30],
    [0.94, 1.35, 1.29], [1.40, 1.81, 1.46],
    [1.86, 2.18, 2.12], [2.23, 2.52, 2.29],
  ]) {
    boxes.push(B(25.99, za, 26.03, zb, 0.76, '#c83434', 0.13));
    boxes.push(B(25.96, hz - 0.018, 25.99, hz + 0.018, 0.16, '#dce2e6', 0.62)); // puxador cromado vertical
  }
  // Módulo de 4 gavetas inferiores (z=0.42..0.89) com puxadores horizontais cromados
  for (let gi = 0; gi < 4; gi++) {
    const gy = 0.13 + gi * 0.195;
    boxes.push(B(25.99, 0.42, 26.03, 0.89, 0.165, '#c83434', gy));
    boxes.push(B(25.96, 0.59, 25.99, 0.72, 0.032, '#dce2e6', gy + 0.068)); // puxador cromado horizontal
  }
  boxes.push(B(25.98, -0.2, 26.72, 2.55, 0.08, '#9e9638', 0.92));  // tampo verde-oliva
  boxes.push(B(25.955, -0.21, 25.99, 2.56, 0.08, '#cfd6dc', 0.92));  // friso metálico claro na borda frontal do tampo (Frame #6)
  boxes.push(B(25.955, -0.21, 26.72, -0.185, 0.08, '#cfd6dc', 0.92)); // friso metálico na quina norte do tampo
  boxes.push(B(26.1, 0.85, 26.62, 1.65, 0.04, '#b8c0c6', 0.99));   // pia metálica dupla no centro da bancada
  boxes.push(B(26.14, 0.90, 26.54, 1.21, 0.015, '#8a939a', 1.02)); // cuba esquerda
  boxes.push(B(26.14, 1.29, 26.54, 1.60, 0.015, '#8a939a', 1.02)); // cuba direita
  // Torneira alta cromada (pescoço de ganso) + registros na pia da Cozinha Amarela (Frame #6)
  boxes.push(B(26.56, 1.12, 26.65, 1.38, 0.04, '#d8dfe4', 1.00));  // base cromada da torneira
  boxes.push(B(26.58, 1.14, 26.63, 1.18, 0.08, '#cfd6dc', 1.04));  // registro esquerdo
  boxes.push(B(26.58, 1.32, 26.63, 1.36, 0.08, '#cfd6dc', 1.04));  // registro direito
  boxes.push(B(26.58, 1.23, 26.63, 1.27, 0.34, '#e2e8ec', 1.04));  // haste vertical alta da torneira
  boxes.push(B(26.43, 1.23, 26.63, 1.27, 0.04, '#e2e8ec', 1.35));  // curva superior da bica
  boxes.push(B(26.43, 1.23, 26.47, 1.27, 0.10, '#dce2e6', 1.26));  // ponta da bica voltada para a pia
  // Armários superiores: corpo escuro + 2 portas esq + nicho aberto com 2 portas curtas sobre a pia + 2 portas dir
  boxes.push(B(26.29, -0.2, 26.72, 2.55, 0.85, '#741919', 1.9));
  for (const [za, zb, hz] of [
    [-0.17, 0.34, 0.28], [0.39, 0.89, 0.45],
    [1.86, 2.18, 2.12], [2.23, 2.52, 2.29],
  ]) {
    boxes.push(B(26.25, za, 26.29, zb, 0.79, '#c43030', 1.93));
    boxes.push(B(26.22, hz - 0.018, 26.25, hz + 0.018, 0.15, '#dce2e6', 2.02)); // puxador cromado
  }
  // Nicho aberto sobre a pia + 2 portinhas superiores mais curtas (como no vídeo #6)
  boxes.push(B(26.32, 0.94, 26.68, 1.81, 0.20, '#4f1414', 1.94));
  for (const [za, zb, hz] of [[0.94, 1.35, 1.29], [1.40, 1.81, 1.46]]) {
    boxes.push(B(26.25, za, 26.29, zb, 0.54, '#c43030', 2.18));
    boxes.push(B(26.22, hz - 0.018, 26.25, hz + 0.018, 0.13, '#dce2e6', 2.24));
  }
  // Geladeira vermelha alta no canto sul da bancada com friso de porta e puxador cromado (Frame #6 — sem porta atrás!)
  boxes.push(B(25.95, 2.58, 26.72, 3.48, 2.08, '#b82e2e', 0));
  boxes.push(B(25.93, 2.60, 25.96, 3.46, 0.035, '#6e1818', 1.48));
  boxes.push(B(25.91, 2.67, 25.95, 2.72, 0.34, '#dce2e6', 1.06));
  // 3 pratos decorativos redondos (bordô/creme) na parede do fundo à direita (face norte z=3.53, Frame #6)
  for (const [px, py, pr] of [[22.95, 1.88, 0.19], [22.36, 1.96, 0.21], [22.68, 1.56, 0.20]]) {
    const a = pr, b = pr * 0.6;
    boxes.push(B(px - a, 3.505, px + a, 3.53, b * 2, '#9e3838', py - b));
    boxes.push(B(px - b, 3.505, px + b, 3.53, a * 2, '#9e3838', py - a));
    const ia = pr * 0.62, ib = pr * 0.37;
    boxes.push(B(px - ia, 3.495, px + ia, 3.51, ib * 2, '#ece2cc', py - ib));
    boxes.push(B(px - ib, 3.495, px + ib, 3.51, ia * 2, '#ece2cc', py - ia));
    const ca = pr * 0.24;
    boxes.push(B(px - ca, 3.488, px + ca, 3.50, ca * 2, '#9e3838', py - ca));
  }

  // --- Interiores Casa Amarela: 2º Andar Quarto (Frame #8 — piso mostarda, cortina na janela esquerda, teto inclinado claro, beliche à esquerda) ---
  // Paredes internas creme claro do quarto (Frame #8)
  boxes.push(B(13.2, -2.48, 20.55, -2.4, 3.35, '#ebd994', 3.5)); // parede norte amarelo-claro liso (paint, sem tábuas — Frame #8)
  // Revestimento interno amarelo-claro liso na parede oeste (esquerda) do quarto, contornando janela, cortinas e clerestório (Frame #8)
  boxes.push(B(13.19, 3.42, 13.218, 5.42, 0.90, '#ebd994', 3.5));   // peitoril abaixo da janela esquerda
  boxes.push(B(13.19, 1.62, 13.218, 6.78, 0.92, '#ebd994', 5.86));  // faixa superior acima da cortina/janela esquerda
  boxes.push(B(13.19, 5.40, 13.218, 6.78, 2.36, '#ebd994', 3.5));   // trecho sul ao lado da janela esquerda
  boxes.push(B(13.19, 1.62, 13.218, 1.76, 2.58, '#ebd994', 3.5));   // filete entre cortina central e cortina esquerda
  // Quadro colorido grande na parede norte à direita do beliche (Frame #8)
  boxes.push(B(16.9, -2.4, 18.7, -2.35, 1.05, '#f0e8d8', 4.75));
  boxes.push(B(16.95, -2.37, 17.55, -2.33, 0.48, '#e05b78', 5.28));
  boxes.push(B(17.55, -2.37, 18.12, -2.33, 0.48, '#e6b83c', 5.28));
  boxes.push(B(18.12, -2.37, 18.65, -2.33, 0.48, '#3ba1a8', 5.28));
  boxes.push(B(16.95, -2.37, 17.7, -2.33, 0.48, '#d66838', 4.8));
  boxes.push(B(17.7, -2.37, 18.65, -2.33, 0.48, '#4b9c5c', 4.8));
  // Beliche de madeira à esquerda junto à cortina amarela, cabeceira norte e peseira sul (x: 14.05..15.25, z: -2.36..-0.36, y: 3.5, Frame #8)
  boxes.push(B(14.05, -2.36, 14.21, -2.2, 2.0, '#7c532d', 3.5));
  boxes.push(B(15.09, -2.36, 15.25, -2.2, 2.0, '#7c532d', 3.5));
  boxes.push(B(14.05, -0.52, 14.21, -0.36, 2.0, '#7c532d', 3.5));
  boxes.push(B(15.09, -0.52, 15.25, -0.36, 2.0, '#7c532d', 3.5));
  boxes.push(B(14.05, -2.36, 15.25, -0.36, 0.25, '#8c6036', 3.85)); // estrado inferior
  boxes.push(B(14.12, -2.28, 15.18, -0.44, 0.22, '#ddd2ad', 4.1));  // colchão inferior
  boxes.push(B(14.05, -2.36, 15.25, -0.36, 0.22, '#8c6036', 4.95)); // estrado superior
  boxes.push(B(14.12, -2.28, 15.18, -0.44, 0.2, '#ddd2ad', 5.17));  // colchão superior
  boxes.push(B(14.05, -0.44, 15.25, -0.36, 0.55, '#7c532d', 3.85)); // peseira inferior
  boxes.push(B(14.05, -0.44, 15.25, -0.36, 0.45, '#7c532d', 4.95)); // peseira superior
  // Cômoda de madeira na quina NW entre a cortina e o beliche (Frame #8)
  boxes.push(B(13.35, -2.38, 13.98, -1.68, 0.92, '#6b4524', 3.5));
  // Cortina amarela/mostarda de tecido contínua cobrindo o trecho norte da parede oeste (H>=0.125 -> paint liso sem linhas horizontais, Frame #8)
  boxes.push(B(13.22, -2.34, 13.34, -0.36, 2.48, '#cfb936', 3.56)); // folha norte contínua de tecido
  boxes.push(B(13.22, -0.36, 13.34, 1.62, 2.48, '#c6b02e', 3.56));  // folha sul contínua de tecido
  boxes.push(B(13.2, -2.38, 13.38, 1.72, 0.08, '#7a5616', 6.06));   // varão da cortina
  // Cortina amarela clara de tecido contínua drapeada à esquerda (H>=0.125 -> paint liso sem linhas horizontais, mantendo janela sul livre, Frame #8)
  boxes.push(B(13.22, 1.75, 13.34, 3.42, 2.48, '#e6d368', 3.56));   // pano contínuo lateral direito
  boxes.push(B(13.22, 3.42, 13.34, 4.30, 0.92, '#edd97e', 5.12));   // topo drapeado contínuo sobre a janela esquerda
  boxes.push(B(13.2, 1.72, 13.38, 4.35, 0.07, '#7a5616', 6.05));    // varão da cortina esquerda
  // Teto interno inclinado de madeira clara quente (sobe para oeste -X) + vigas claras + faixa de vidro clerestório alta (Frame #8)
  for (let si = 0; si < 7; si++) {
    const sx0 = 13.2 + si * 1.05, sx1 = sx0 + 1.06;
    const sy = 6.76 - si * 0.085; // inclina suavemente de 6.76 (oeste) até 6.25 (leste)
    boxes.push(B(sx0, -2.4, sx1, 6.75, 0.12, si % 2 === 0 ? '#f0ce92' : '#e8c484', sy));
  }
  for (const vz of [-1.8, 0.6, 3.0, 5.4]) {
    for (let si = 0; si < 7; si++) {
      const sx0 = 13.2 + si * 1.05, sx1 = sx0 + 1.06;
      const sy = 6.62 - si * 0.085;
      boxes.push(B(sx0, vz - 0.08, sx1, vz + 0.08, 0.15, '#deb474', sy));
    }
  }
  boxes.push(B(13.2, -2.38, 13.28, 1.75, 0.52, '#e4f2fa', 6.18)); // faixa de vidro alta (clerestório) com divisórias
  for (const mz of [-1.0, 0.4]) {
    boxes.push(B(13.2, mz - 0.06, 13.32, mz + 0.06, 0.54, '#a67b32', 6.18));
  }
  // Acabamento arquitetônico da fachada frontal da Casa Amarela (Frames #5 e #9)
  // Revestimento de tábuas verticais amarelas/mostarda nos 2 andares da fachada frontal (x=12.63..12.70, à frente da parede)
  {
    const pushPlank = (za, zb, y0, y1, col) => {
      if (y1 - y0 > 0.08 && zb - za > 0.04) boxes.push(B(12.63, za, 12.7, zb, y1 - y0, col, y0));
    };
    // 1º andar (y = 0.76..3.34): painéis contínuos em amarelo-oliva fechado (#b8aa50) no alto e amarelo-limão pálido (#e6e092) na faixa inferior (y=0.76..1.68),
    // eliminando as listras pretas de contorno entre caixas; juntas verticais discretas a cada 0,24 m são desenhadas em props (pane sem contorno — Frame #5)
    {
      const colTop = '#b8aa50'; // amarelo-oliva mais fechado e suave (sem virar marrom)
      const colBot = '#e6e092'; // faixa inferior em amarelo-limão pálido até ~metade das janelas (y=0.76..1.68)
      // Segmentos contínuos horizontais contornando janela esquerda (0.72..1.62), janela estreita (1.92..2.48) e porta (3.15..4.75)
      for (const [za, zb] of [[-1.12, 0.72], [1.62, 1.92], [2.48, 3.15], [4.75, 7.25]]) {
        pushPlank(za, zb, 0.76, 1.68, colBot);
        pushPlank(za, zb, 1.68, 3.34, colTop);
      }
      // Faixas abaixo e acima da janela esquerda (0.72..1.62) e da janela estreita (1.92..2.48)
      for (const [za, zb] of [[0.72, 1.62], [1.92, 2.48]]) {
        pushPlank(za, zb, 0.76, 0.98, colBot);
        pushPlank(za, zb, 2.38, 3.34, colTop);
      }
      // Verga acima da porta frontal (3.15..4.75)
      pushPlank(3.15, 4.75, 2.40, 3.34, colTop);
    }
    // 2º andar frontal: tábuas horizontais marrom-claro / bege amadeirado na altura das janelas e venezianas (y = 3.58..6.28),
    // e faixa estreita superior de tábuas verticais amarelo-pálido entre o topo das venezianas e a travessa do beiral (y = 6.28..6.98) (Frame #5)
    {
      const pushHPlank = (za, zb, ya, yb, col) => {
        if (yb - ya > 0.04 && zb - za > 0.04) boxes.push(B(12.63, za, 12.695, zb, yb - ya, col, ya));
      };
      // Fundo recuado nas juntas horizontais da zona das janelas/venezianas (y = 3.58..6.28)
      boxes.push(B(12.67, -1.12, 12.70, 7.25, 0.82, '#9b7c52', 3.58));  // abaixo das janelas
      boxes.push(B(12.67, -1.12, 12.70, -0.80, 1.78, '#9b7c52', 4.40)); // lateral esquerda
      boxes.push(B(12.67, 6.36, 12.70, 7.25, 1.78, '#9b7c52', 4.40));   // lateral direita
      boxes.push(B(12.67, -1.12, 12.70, 7.25, 0.10, '#9b7c52', 6.18));  // filete fino entre topo das janelas e faixa amarela

      const step = 0.20;
      const gap = 0.022;
      let rIdx = 0;
      for (let y = 3.58; y < 6.26; y += step, rIdx++) {
        const ya = y;
        const yb = Math.min(y + step - gap, 6.28);
        const col = rIdx % 2 === 0 ? '#d9ba8b' : '#cdab7a';
        if (yb > 4.40 && ya < 6.18) {
          pushHPlank(-1.12, -0.80, ya, yb, col);
          pushHPlank(6.36, 7.25, ya, yb, col);
        } else {
          pushHPlank(-1.12, 7.25, ya, yb, col);
        }
      }

      // Faixa estreita de tábuas verticais amarelo-pálido acima das venezianas até a travessa do beiral (y = 6.28..6.98)
      let tIdx = 0;
      for (let z = -1.12; z < 7.22; z += 0.24, tIdx++) {
        const za = z, zb = Math.min(z + 0.22, 7.25);
        const colTop = tIdx % 2 === 0 ? '#f4edc4' : '#e9dfa8';
        pushPlank(za, zb, 6.28, 6.98, colTop);
      }
    }
  }
  // Base de pedra irregular (alvenaria mista de lajes grandes, pedras médias e calços em cinza e marrom com juntas claras irregulares — mesma posição e altura 0..0.75 m, Frame #5)
  boxes.push(B(12.56, -1.15, 12.7, 3.08, 0.75, '#e6e2d6', 0)); // núcleo com argamassa clara (lado esquerdo da porta)
  boxes.push(B(12.56, 4.82, 12.7, 7.3, 0.75, '#e6e2d6', 0));   // núcleo com argamassa clara (lado direito da porta)
  {
    // Paleta clara e de baixo contraste (cinzas e beges claros como no vídeo, sem blocos escuros contrastados)
    const grayCols  = ['#bcb8af', '#b2aea5', '#c6c2b9', '#a8a49c', '#cdc9c0'];
    const brownCols = ['#c0b3a0', '#b5a794', '#c9bca9', '#aca08d', '#c4b8a6', '#b8ab98'];
    const rng = (n) => {
      const s = Math.sin(n * 119.7 + 293.3) * 43758.5453;
      return s - Math.floor(s);
    };
    let seed = 419;
    let lastFam = -1;
    let streak = 0;
    const pickStoneCol = () => {
      // Mistura equilibrada de cinza e marrom (~50/50), evitando longas sequências de uma única cor
      let fam = rng(seed++) < 0.50 ? 0 : 1;
      if (fam === lastFam && streak >= 2) fam = 1 - fam;
      if (fam === lastFam) streak++;
      else { lastFam = fam; streak = 1; }
      const arr = fam === 0 ? grayCols : brownCols;
      return arr[Math.floor(rng(seed++) * arr.length)];
    };

    const fillElongatedBase = (zStart, zEnd) => {
      const yMax = 0.745;
      // Malha fina (dz ≈ 0.085 m) para misturar lajes compridas (0.42..0.68 m), pedras médias (0.24..0.42 m) e calços (0.14..0.24 m) sem buracos verticais
      const nSlots = Math.max(14, Math.round((zEnd - zStart) / 0.085));
      const dz = (zEnd - zStart) / nSlots;
      const topY = new Array(nSlots).fill(0.0);
      const lastEdge = new Array(nSlots).fill(-1);
      // Desalinhamento inicial no pé da base para quebrar fileiras retas desde a primeira camada
      for (let i = 0; i < nSlots; ) {
        const grp = 2 + Math.floor(rng(seed++) * 4);
        const yInit = 0.005 + rng(seed++) * 0.065;
        for (let k = i; k < Math.min(nSlots, i + grp); k++) topY[k] = yInit;
        i += grp;
      }

      let guard = 0;
      while (guard++ < 600) {
        let minIdx = 0;
        for (let i = 1; i < nSlots; i++) {
          if (topY[i] < topY[minIdx]) minIdx = i;
        }
        const baseLevel = topY[minIdx];
        if (baseLevel >= yMax - 0.035) break;

        let left = minIdx, right = minIdx;
        while (left > 0 && topY[left - 1] <= baseLevel + 0.072) left--;
        while (right < nSlots - 1 && topY[right + 1] <= baseLevel + 0.072) right++;

        const avail = right - left + 1;
        const maxSpan = Math.min(avail, 8); // até ~0.68 m
        const rType = rng(seed++);
        let span;
        if (avail <= 2) {
          span = avail; // calço de encaixe (evita fenda vertical vazia)
        } else if (rType < 0.24) {
          span = Math.min(maxSpan, 2 + Math.floor(rng(seed++) * 2)); // pedras menores / calços (0.17..0.26 m)
        } else if (rType < 0.66) {
          span = Math.min(maxSpan, 3 + Math.floor(rng(seed++) * 3)); // pedras médias irregulares (0.26..0.43 m)
        } else {
          span = Math.min(maxSpan, 5 + Math.floor(rng(seed++) * 4)); // lajes grandes alongadas (0.43..0.68 m)
        }

        const s0Min = Math.max(left, minIdx - span + 1);
        const s0Max = Math.min(minIdx, right - span + 1);
        let s0 = s0Min + Math.floor(rng(seed++) * (s0Max - s0Min + 1));
        if (s0 > s0Min && lastEdge[s0] === 1) s0--;
        else if (s0 < s0Max && lastEdge[s0] === 1) s0++;

        let yMaxLocal = 0;
        for (let k = s0; k < s0 + span; k++) {
          if (topY[k] > yMaxLocal) yMaxLocal = topY[k];
        }
        const y0 = baseLevel + Math.min(0.022, (yMaxLocal - baseLevel) * 0.45);
        const remY = yMax - y0;
        if (remY < 0.048) {
          for (let k = s0; k < s0 + span; k++) topY[k] = yMax;
          continue;
        }

        // Alturas bem variadas para quebrar qualquer linha horizontal contínua:
        // lajes baixas (0.085..0.125), pedras médias (0.13..0.185) e blocos mais altos (0.19..0.25)
        const rH = rng(seed++);
        let sh;
        if (span >= 6) {
          sh = rH < 0.62 ? (0.095 + rng(seed++) * 0.045) : (0.145 + rng(seed++) * 0.055);
        } else if (span <= 3) {
          sh = rH < 0.42 ? (0.085 + rng(seed++) * 0.040) : (0.155 + rng(seed++) * 0.090);
        } else {
          sh = rH < 0.35 ? (0.095 + rng(seed++) * 0.040) : (rH < 0.78 ? (0.135 + rng(seed++) * 0.050) : (0.190 + rng(seed++) * 0.060));
        }

        if (remY < 0.135) sh = remY - 0.008;
        else sh = Math.min(remY - 0.020, sh);

        const gapZ = 0.018 + rng(seed++) * 0.020;
        const gapY = 0.018 + rng(seed++) * 0.020;
        const za = zStart + s0 * dz + gapZ * 0.45;
        const zb = zStart + (s0 + span) * dz - gapZ * 0.45;
        const dx = 0.014 + rng(seed++) * 0.022;

        if (zb - za > 0.065 && sh > 0.045) {
          boxes.push(B(12.56 - dx, za, 12.57, zb, sh, pickStoneCol(), y0));
          for (let k = s0; k < s0 + span; k++) lastEdge[k] = 0;
          lastEdge[s0] = 1;
        }
        const nextY = y0 + sh + gapY;
        for (let k = s0; k < s0 + span; k++) {
          topY[k] = Math.max(topY[k], nextY + (rng(seed++) - 0.5) * 0.018);
        }
      }
    };
    fillElongatedBase(-1.14, 3.06);
    fillElongatedBase(4.84, 7.28);
  }
  // Faixa baixa contínua de plantas/folhagem verde com muitas florzinhas brancas no pé da base de pedra (da chaminé até a moita esquerda — Frame #5)
  {
    const leafCols = ['#366626', '#437830', '#50883a', '#5b9443', '#3d6f2c', '#649d4a'];
    const flowerCols = ['#ffffff', '#f8f6ee', '#f0ede0'];
    const rng = (n) => {
      const s = Math.sin(n * 73.1 + 149.7) * 43758.5453;
      return s - Math.floor(s);
    };
    let seed = 29;
    // Tapete contínuo de folhagem verde baixa no pé da base de pedra (sem buracos mostrando o chão, z = -1.14..1.68, x = 12.14..12.54)
    boxes.push(B(12.14, -1.14, 12.54, 1.68, 0.085, '#356325', 0));
    boxes.push(B(12.22, -1.14, 12.55, 1.68, 0.055, '#41742e', 0.055));

    // Fileira traseira (rente à pedra) de tufos verdes encostados/sobrepostos (topo y = 0.12..0.175 m, sem subir pela base de pedra)
    for (let z = -1.14; z < 1.64; ) {
      const w = Math.min(1.68 - z, 0.14 + rng(seed++) * 0.12);
      const h = 0.065 + rng(seed++) * 0.055;
      const x0 = 12.30 + rng(seed++) * 0.08;
      const x1 = 12.54;
      const col = leafCols[Math.floor(rng(seed++) * leafCols.length)];
      boxes.push(B(x0, z, x1, z + w, h, col, 0.065));
      // Florzinha branca na fileira traseira
      if (rng(seed++) > 0.28) {
        const fz = z + 0.02 + rng(seed++) * Math.max(0.02, w - 0.06);
        const fx = x0 + 0.02 + rng(seed++) * Math.max(0.02, x1 - x0 - 0.08);
        const fc = flowerCols[Math.floor(rng(seed++) * flowerCols.length)];
        boxes.push(B(fx, fz, fx + 0.048, fz + 0.048, 0.028, fc, 0.065 + h - 0.005));
      }
      z += w * (0.58 + rng(seed++) * 0.20);
    }

    // Fileira frontal de tufos verdes baixos encostados (x = 12.12..12.38, topo y = 0.10..0.155 m, sem avançar pelo gramado)
    for (let z = -1.13; z < 1.64; ) {
      const w = Math.min(1.67 - z, 0.13 + rng(seed++) * 0.11);
      const h = 0.055 + rng(seed++) * 0.055;
      const x0 = 12.12 + rng(seed++) * 0.07;
      const x1 = Math.min(12.39, x0 + 0.16 + rng(seed++) * 0.08);
      const col = leafCols[Math.floor(rng(seed++) * leafCols.length)];
      boxes.push(B(x0, z, x1, z + w, h, col, 0.045));
      // Muitas florzinhas brancas pequenas espalhadas ao longo de toda a faixa frontal
      if (rng(seed++) > 0.18) {
        const fz = z + 0.015 + rng(seed++) * Math.max(0.02, w - 0.055);
        const fx = x0 + 0.015 + rng(seed++) * Math.max(0.02, x1 - x0 - 0.065);
        const fc = flowerCols[Math.floor(rng(seed++) * flowerCols.length)];
        boxes.push(B(fx, fz, fx + 0.046, fz + 0.046, 0.026, fc, 0.045 + h - 0.005));
      }
      z += w * (0.55 + rng(seed++) * 0.22);
    }
  }
  // Caixilho de madeira dividido + cortina creme contínua na janela larga do térreo da Casa Amarela (Frame #5)
  // Tecido contínuo creme claro indo do alto até a base (proporção vertical 0.90 × 1.40 m como no vídeo; dobras verticais suaves via props 'pane')
  boxes.push(B(12.82, 0.76, 12.90, 1.56, 1.32, '#e6dfd0', 1.02));
  boxes.push(B(12.66, 0.72, 12.82, 0.82, 1.38, '#9c6e3b', 0.98));  // montante esq (estreitada pelo lado da chaminé — Frame #5)
  boxes.push(B(12.66, 1.5, 12.82, 1.62, 1.38, '#9c6e3b', 0.98));   // montante dir
  boxes.push(B(12.66, 0.72, 12.82, 1.62, 0.08, '#9c6e3b', 0.98));  // peitoril madeira
  boxes.push(B(12.66, 0.82, 12.82, 1.50, 0.07, '#9c6e3b', 1.34));  // travessa horizontal baixa (~1/3 da altura, vão único — Frame #5)
  boxes.push(B(12.66, 0.72, 12.82, 1.62, 0.08, '#9c6e3b', 2.3));   // travessa topo madeira
  // Janela estreita e alta do térreo entre a janela larga e a luminária, com moldura de madeira e cortina creme contínua até o alto e a base (Frame #5)
  boxes.push(B(12.62, 1.96, 12.695, 2.44, 1.32, '#e6dfd0', 1.02));
  boxes.push(B(12.56, 1.92, 12.66, 2.00, 1.40, '#9c6e3b', 0.98)); // montante esquerdo
  boxes.push(B(12.56, 2.40, 12.66, 2.48, 1.40, '#9c6e3b', 0.98)); // montante direito
  boxes.push(B(12.56, 1.92, 12.66, 2.48, 0.08, '#9c6e3b', 0.98)); // peitoril
  boxes.push(B(12.56, 1.92, 12.66, 2.48, 0.07, '#9c6e3b', 1.82)); // travessa horizontal intermediária
  boxes.push(B(12.56, 1.92, 12.66, 2.48, 0.08, '#9c6e3b', 2.30)); // travessa superior
  // Luminária de parede escura tipo lampião à esquerda da porta frontal (Frame #5)
  {
    const lz = 2.82;
    boxes.push(B(12.59, lz - 0.06, 12.64, lz + 0.06, 0.22, '#24262a', 2.08)); // base na parede
    boxes.push(B(12.48, lz - 0.025, 12.60, lz + 0.025, 0.05, '#202226', 2.22)); // braço suporte
    boxes.push(B(12.37, lz - 0.07, 12.50, lz + 0.07, 0.24, '#222428', 2.05)); // corpo escuro do lampião
    boxes.push(B(12.362, lz - 0.048, 12.508, lz + 0.048, 0.18, '#b9c2c9', 2.08)); // vidro claro-acinzentado interno
    boxes.push(B(12.34, lz - 0.10, 12.53, lz + 0.10, 0.06, '#1d1f22', 2.29)); // aba do chapéu
    boxes.push(B(12.38, lz - 0.06, 12.49, lz + 0.06, 0.06, '#1d1f22', 2.35)); // topo piramidal
    boxes.push(B(12.415, lz - 0.022, 12.455, lz + 0.022, 0.05, '#1d1f22', 2.41)); // pino superior
    boxes.push(B(12.39, lz - 0.045, 12.48, lz + 0.045, 0.06, '#1d1f22', 1.99)); // base afunilada
    boxes.push(B(12.415, lz - 0.022, 12.455, lz + 0.022, 0.05, '#1d1f22', 1.94)); // ponta inferior
  }
  // Moldura cinza-clara em volta do vão da porta frontal (laterais + travessa superior + batente interno, mantendo vão livre 2,4 m — Frame #5)
  {
    const colFrame = '#d8dde0';
    const colReveal = '#c9d0d4';
    // Guarnição frontal (à frente das tábuas x=12.63..12.70)
    boxes.push(B(12.57, 3.07, 12.66, 3.17, 2.49, colFrame, 0));    // lateral esquerda frontal
    boxes.push(B(12.57, 4.73, 12.66, 4.83, 2.49, colFrame, 0));    // lateral direita frontal
    boxes.push(B(12.57, 3.07, 12.66, 4.83, 0.09, colFrame, 2.40)); // travessa superior frontal (vão livre = 2.40 m)
    // Revestimento interno do batente na espessura da parede (x=12.66..13.16)
    boxes.push(B(12.66, 3.14, 13.16, 3.18, 2.42, colReveal, 0));   // batente interno esquerdo
    boxes.push(B(12.66, 4.72, 13.16, 4.76, 2.42, colReveal, 0));   // batente interno direito
    boxes.push(B(12.66, 3.14, 13.16, 4.76, 0.04, colReveal, 2.395)); // batente interno superior
  }
  // Chaminé de alvenaria de pedra bruta irregular clara (cinzas e beges claros, pedras maiores misturadas com menores e juntas claras visíveis — mesma posição/largura/altura/topo plano — Frames #5 e #9)
  boxes.push(B(12.05, -2.95, 12.85, -1.15, 8.35, '#e6e1d5', 0)); // núcleo com argamassa clara bem visível nas juntas
  {
    const stoneCols = [
      '#cbc6bc', '#bfbab0', '#d5d0c6', '#b2ada3', '#c4bfb4', // cinzas claros e luminosos
      '#cfc3b0', '#c2b49e', '#d8cdb9', '#b5a793', '#c9bca8', // beges e tons areia claros
      '#a49d93', '#a99b88'                                   // acentos médios discretos para contraste natural (sem blocos escuros)
    ];
    const rng = (n) => {
      const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
      return s - Math.floor(s);
    };
    let seed = 389;
    const pickCol = () => stoneCols[Math.floor(rng(seed++) * stoneCols.length)];

    // Algoritmo skyline-masonry com pedras maiores e mais alongadas na horizontal misturadas a peças médias/menores e juntas claras bem visíveis
    const fillSkylineFace = (uMin, uMax, nSlots, yMax, emitStone) => {
      const du = (uMax - uMin) / nSlots;
      const topY = Array.from({ length: nSlots }, () => 0.02 + rng(seed++) * 0.055);
      const lastEdge = new Array(nSlots).fill(0);
      let guard = 0;
      while (guard++ < 900) {
        let minIdx = 0;
        for (let i = 1; i < nSlots; i++) {
          if (topY[i] < topY[minIdx]) minIdx = i;
        }
        const baseLevel = topY[minIdx];
        if (baseLevel >= yMax - 0.06) break;

        // Tolerância de degrau para permitir lajes maiores e mais contínuas na horizontal sem criar vãos vazios
        let left = minIdx, right = minIdx;
        while (left > 0 && topY[left - 1] <= baseLevel + 0.075) left--;
        while (right < nSlots - 1 && topY[right + 1] <= baseLevel + 0.075) right++;

        const avail = right - left + 1;
        const maxSpan = Math.min(avail, Math.max(2, Math.floor(nSlots * 0.56)));
        const rSpan = rng(seed++);
        let span;
        if (maxSpan >= 4 && rSpan > 0.34) {
          // Favorece pedras maiores / lajes alongadas (~0.50..0.95m na face frontal)
          span = 3 + Math.floor(rng(seed++) * (maxSpan - 2));
        } else if (avail >= 2 && rSpan > 0.12) {
          span = 2 + Math.floor(rng(seed++) * Math.min(2, maxSpan - 1));
        } else {
          span = Math.min(maxSpan, avail >= 2 ? 2 : 1);
        }

        const s0Min = Math.max(left, minIdx - span + 1);
        const s0Max = Math.min(minIdx, right - span + 1);
        let s0 = s0Min + Math.floor(rng(seed++) * (s0Max - s0Min + 1));
        if (s0 > s0Min && lastEdge[s0] === 1) s0--;
        else if (s0 < s0Max && lastEdge[s0] === 1) s0++;

        let yMaxLocal = 0;
        for (let k = s0; k < s0 + span; k++) {
          if (topY[k] > yMaxLocal) yMaxLocal = topY[k];
        }
        const y0 = baseLevel + Math.min(0.03, (yMaxLocal - baseLevel) * 0.65);
        if (y0 >= yMax - 0.055) {
          for (let k = s0; k < s0 + span; k++) topY[k] = yMax;
          continue;
        }

        // Mistura de lajes horizontais (0.12..0.19m), pedras médias-grandes (0.19..0.28m) e blocos altos (0.28..0.37m)
        const rType = rng(seed++);
        let sh;
        if (rType < 0.36) sh = 0.12 + rng(seed++) * 0.07;
        else if (rType < 0.80) sh = 0.19 + rng(seed++) * 0.095;
        else sh = 0.285 + rng(seed++) * 0.085;

        const remY = yMax - y0;
        if (remY < 0.17) sh = remY;
        else sh = Math.min(remY - 0.035, sh);

        // Juntas claras mais abertas e visíveis entre as pedras
        const gapU = 0.036 + rng(seed++) * 0.022;
        const gapY = 0.034 + rng(seed++) * 0.022;
        const ua = uMin + s0 * du + gapU * 0.5;
        const ub = uMin + (s0 + span) * du - gapU * 0.5;

        if (ub - ua > 0.11 && sh > 0.085) {
          emitStone(ua, ub, y0, sh, pickCol());
          for (let k = s0; k < s0 + span; k++) lastEdge[k] = 0;
          lastEdge[s0] = 1;
        }
        const nextY = y0 + sh + gapY;
        for (let k = s0; k < s0 + span; k++) {
          topY[k] = Math.max(topY[k], nextY + (rng(seed++) - 0.5) * 0.020);
        }
      }
    };

    // Face frontal (-X): z = -2.93..-1.17 (10 slots de ~0.176m -> pedras de ~0.30..0.95m), y = 0..8.33
    fillSkylineFace(-2.93, -1.17, 10, 8.33, (za, zb, y0, sh, col) => {
      const dx = 0.014 + rng(seed++) * 0.018;
      boxes.push(B(12.05 - dx, za, 12.06, zb, sh, col, y0));
    });

    // Face lateral sul (+Z, visível no Frame #5): x = 12.06..12.83 (5 slots de ~0.154m), y = 0..8.33
    fillSkylineFace(12.06, 12.83, 5, 8.33, (xa, xb, y0, sh, col) => {
      const dz = 0.014 + rng(seed++) * 0.018;
      boxes.push(B(xa, -1.16, xb, -1.15 + dz, sh, col, y0));
    });
  }
  // Marquise / varanda coberta frontal entre o 1º e 2º andar com vigas/caibros escuros expostos por baixo (Frame #5)
  boxes.push(B(11.2, -1.2, 12.7, 7.35, 0.22, '#6f5235', 3.35));
  // Grade de ripas longitudinais discretas sob a laje da marquise
  for (const rx of [11.55, 11.95, 12.35]) {
    boxes.push(B(rx, -1.16, rx + 0.05, 7.12, 0.04, '#473422', 3.31));
  }
  // 11 vigas/caibros escuros transversais sob a marquise com pontas aparecendo na borda frontal
  for (let i = 0; i < 11; i++) {
    const vz = -1.04 + i * 0.79;
    boxes.push(B(11.19, vz, 12.68, vz + 0.09, 0.11, '#362618', 3.24));
  }
  // Apoio direito da marquise frontal: floreira clara embaixo e treliça branca vazada em cima
  boxes.push(B(11.34, 7.08, 12.66, 7.40, 1.18, '#cbb892', 0)); // corpo da floreira
  boxes.push(B(11.32, 7.06, 12.68, 7.42, 0.08, '#d8c7a2', 0.00)); // base
  boxes.push(B(11.32, 7.06, 12.68, 7.42, 0.06, '#b79a72', 0.36)); // junta horizontal
  boxes.push(B(11.32, 7.06, 12.68, 7.42, 0.06, '#b79a72', 0.72)); // junta horizontal
  boxes.push(B(11.32, 7.06, 12.68, 7.42, 0.08, '#e0d0ae', 1.12)); // borda superior da floreira
  boxes.push(B(11.36, 7.08, 11.44, 7.40, 2.17, '#f4f7f8', 1.18)); // montante externo da treliça
  boxes.push(B(12.56, 7.08, 12.64, 7.40, 2.17, '#f4f7f8', 1.18)); // montante junto à casa
  boxes.push(B(11.66, 7.10, 11.72, 7.38, 2.12, '#f7fafc', 1.20)); // ripa vertical
  boxes.push(B(11.96, 7.10, 12.02, 7.38, 2.12, '#f7fafc', 1.20)); // ripa vertical
  boxes.push(B(12.26, 7.10, 12.32, 7.38, 2.12, '#f7fafc', 1.20)); // ripa vertical
  boxes.push(B(11.36, 7.10, 12.64, 7.38, 0.055, '#f4f7f8', 1.62)); // travessa
  boxes.push(B(11.36, 7.10, 12.64, 7.38, 0.055, '#f4f7f8', 2.18)); // travessa
  // Planta pendurada verde (samambaia com ramos finos e irregulares abrindo e descendo + vaso escuro visível no alto) no canto direito da varanda, sob a marquise e à frente do painel marrom (Frame #5)
  {
    const px = 11.74, pz = 6.62;
    const rng = (n) => {
      const s = Math.sin(n * 73.1 + 199.7) * 43758.5453;
      return s - Math.floor(s);
    };
    let seed = 313;

    // 3 correntes/fios finíssimos subindo do vaso até a marquise (y = 2.66..3.26)
    for (const [dx, dz] of [[-0.07, -0.05], [0.06, -0.06], [0.0, 0.08]]) {
      boxes.push(B(px + dx - 0.007, pz + dz - 0.007, px + dx + 0.007, pz + dz + 0.007, 0.56, '#26221e', 2.68));
    }

    // Vaso terracota escuro em formato afunilado no centro-alto (visível entre os ramos, como no vídeo)
    boxes.push(B(px - 0.075, pz - 0.075, px + 0.075, pz + 0.075, 0.08, '#542616', 2.40)); // fundo mais estreito
    boxes.push(B(px - 0.095, pz - 0.095, px + 0.095, pz + 0.095, 0.14, '#6e341f', 2.47)); // corpo terracota escuro
    boxes.push(B(px - 0.115, pz - 0.115, px + 0.115, pz + 0.115, 0.045, '#5b2918', 2.60)); // borda superior do vaso

    // Miolo orgânico leve no topo do vaso (pequenos tufos finos sem bloco quadrado)
    const coreCols = ['#384f1f', '#466227', '#55762f', '#668a39'];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + rng(seed++) * 0.4;
      const rad = 0.03 + rng(seed++) * 0.07;
      const cx = px + Math.cos(a) * rad;
      const cz = pz + Math.sin(a) * rad;
      const w = 0.025 + rng(seed++) * 0.022;
      const h = 0.032 + rng(seed++) * 0.030;
      boxes.push(B(cx - w, cz - w, cx + w, cz + w, h, coreCols[i % coreCols.length], 2.64 + rng(seed++) * 0.045));
    }

    // Ramos finos e irregulares de samambaia abrindo em leque e caindo em arco suave (mantendo frente do vaso parcialmente visível)
    // Limites seguros: x >= 11.34 (não passa da frente do painel marrom em x=11.3), z <= 7.06 (dentro do painel), y >= 2.02 (bem acima das cadeiras)
    const palette = [
      '#344a1c', // 0 sombra funda
      '#425d23', // 1 verde escuro
      '#51712b', // 2 oliva médio-escuro
      '#618434', // 3 oliva médio
      '#72973e', // 4 folha clara
      '#84aa4a', // 5 ponta iluminada
      '#96ba58', // 6 brilho solar fino
    ];

    // 24 ramos com ângulos variados (deixando pequena abertura em "V" bem na frente -X para o vaso terracota aparecer)
    const frondSpecs = [
      // Leque esquerdo (-Z, abrindo bem para a esquerda)
      [-1.48, 0.56, 0.09, 0.42, 7],
      [-1.65, 0.52, 0.13, 0.34, 6],
      [-1.84, 0.50, 0.06, 0.48, 7],
      [-1.28, 0.48, 0.11, 0.28, 6],
      [-2.04, 0.47, 0.08, 0.40, 6],
      // Frente-esquerda (-X, -Z)
      [-2.28, 0.42, 0.12, 0.38, 6],
      [-2.52, 0.38, 0.07, 0.46, 7],
      [-2.74, 0.36, 0.05, 0.32, 6],
      // Abertura central-frente: ramos mais curtos/arqueados para o alto e para os lados, deixando o vaso escuro aparecer
      [-2.96, 0.28, 0.12, 0.20, 5],
      [ 2.94, 0.30, 0.10, 0.24, 5],
      // Frente-direita (-X, +Z)
      [ 2.66, 0.38, 0.08, 0.44, 7],
      [ 2.42, 0.42, 0.12, 0.34, 6],
      [ 2.18, 0.45, 0.07, 0.48, 7],
      // Leque direito (+Z, contido dentro do painel marrom z<=7.06)
      [ 1.92, 0.46, 0.11, 0.36, 6],
      [ 1.66, 0.44, 0.06, 0.44, 7],
      [ 1.42, 0.42, 0.10, 0.30, 6],
      // Ramos superiores mais altos (coroa leve da samambaia)
      [-1.58, 0.40, 0.16, 0.16, 5],
      [-2.36, 0.34, 0.15, 0.14, 5],
      [ 2.32, 0.36, 0.15, 0.16, 5],
      [ 1.54, 0.38, 0.16, 0.18, 5],
      // Ramos traseiros (+X, profundidade sem criar bloco)
      [ 0.95, 0.38, 0.09, 0.34, 6],
      [-0.92, 0.40, 0.08, 0.36, 6],
      [ 0.35, 0.34, 0.07, 0.28, 5],
      [-0.38, 0.34, 0.08, 0.30, 5],
    ];

    for (let f = 0; f < frondSpecs.length; f++) {
      const [ang, reach, archLift, drop, steps] = frondSpecs[f];
      const dx = Math.cos(ang);
      const dz = Math.sin(ang);
      // Vetor perpendicular no plano XZ para folhinhas laterais alternadas
      const pxPerp = -dz;
      const pzPerp = dx;
      const isBack = dx > 0.35;

      for (let s = 1; s <= steps; s++) {
        const t = s / steps; // 0..1 ao longo do ramo
        // Curva parabólica de samambaia: sobe no início (archLift) e depois cai graciosamente (drop)
        const dist = reach * (0.18 + 0.82 * Math.pow(t, 0.88));
        const yCenter = 2.67 + archLift * Math.sin(Math.min(1, t * 1.4) * Math.PI * 0.65) - drop * Math.pow(t, 1.85);
        const cx = Math.max(11.34, Math.min(12.22, px + dx * dist + (rng(seed++) - 0.5) * 0.015));
        const cz = Math.max(5.96, Math.min(7.05, pz + dz * dist + (rng(seed++) - 0.5) * 0.015));
        const cy = Math.max(2.04, yCenter);

        // Segmento fino do caule/ramo afinando até a ponta
        const stemR = Math.max(0.010, 0.020 * (1 - t * 0.48));
        const stemH = Math.max(0.024, (t > 0.55 ? 0.052 : 0.030) * (1 - t * 0.25));
        const baseIdx = isBack ? 0 : Math.min(palette.length - 1, Math.floor(1 + t * 4.5 + rng(seed++) * 1.4));
        boxes.push(B(cx - stemR, cz - stemR, cx + stemR, cz + stemR, stemH, palette[baseIdx], cy - stemH * 0.5));

        // Folhinhas menores alternadas saindo dos lados do ramo (efeito fronde de samambaia)
        if (s >= 2 && s < steps) {
          for (const side of [-1, 1]) {
            if (rng(seed++) < 0.28) continue; // irregularidade natural
            const leafOff = (0.024 + rng(seed++) * 0.022) * (1 - t * 0.35);
            const lx = Math.max(11.33, Math.min(12.24, cx + pxPerp * side * leafOff));
            const lz = Math.max(5.95, Math.min(7.06, cz + pzPerp * side * leafOff));
            const lw = Math.max(0.011, (0.020 + rng(seed++) * 0.012) * (1 - t * 0.38));
            const lh = Math.max(0.018, (0.030 + rng(seed++) * 0.024) * (1 - t * 0.25));
            const ly = Math.max(2.02, cy - 0.012 - rng(seed++) * 0.020);
            const lIdx = isBack
              ? Math.min(3, Math.floor(1 + rng(seed++) * 2.5))
              : Math.min(palette.length - 1, Math.max(2, Math.floor(2 + t * 4.2 + rng(seed++) * 1.6)));
            boxes.push(B(lx - lw, lz - lw, lx + lw, lz + lw, lh, palette[lIdx], ly));
          }
        }
      }
    }
  }
  // Venezianas em madeira bege-amarronzada clara (#cfa978) com moldura fina, travessa central e muitas ripas horizontais no 2º andar frontal (central em 2 folhas — Frame #5)
  {
    const pushShutterLeaf = (za, zb) => {
      const y0 = 4.35, h = 1.88, y1 = y0 + h;
      const fw = 0.055; // moldura fina
      const colFrame = '#cfa978';
      const colSlatA = '#d6b383';
      const colSlatB = '#c69f6e';
      const colBack  = '#856542';
      // Fundo sombreado recuado entre as ripas
      boxes.push(B(12.605, za + fw * 0.6, 12.69, zb - fw * 0.6, h - fw * 1.2, colBack, y0 + fw * 0.6));
      // Moldura fina nos 4 lados + travessa horizontal central (como no vídeo)
      boxes.push(B(12.545, za, 12.66, za + fw, h, colFrame, y0));           // lateral esquerda
      boxes.push(B(12.545, zb - fw, 12.66, zb, h, colFrame, y0));           // lateral direita
      boxes.push(B(12.545, za, 12.66, zb, fw, colFrame, y0));               // barra inferior
      boxes.push(B(12.545, za, 12.66, zb, fw, colFrame, y1 - fw));          // barra superior
      const yMid = y0 + h * 0.49;
      boxes.push(B(12.545, za + fw * 0.5, 12.65, zb - fw * 0.5, 0.05, colFrame, yMid)); // travessa central
      // Muitas ripas finas horizontais nos quadros inferior e superior (10 + 10 = 20 ripas por folha)
      const fillSlats = (ya, yb, n) => {
        const step = (yb - ya) / n;
        const slatH = step * 0.62;
        for (let i = 0; i < n; i++) {
          const sy = ya + i * step + step * 0.18;
          boxes.push(B(12.56, za + fw, 12.615, zb - fw, slatH, i % 2 === 0 ? colSlatA : colSlatB, sy));
        }
      };
      fillSlats(y0 + fw + 0.01, yMid - 0.01, 12);
      fillSlats(yMid + 0.05 + 0.01, y1 - fw - 0.01, 12);
    };
    pushShutterLeaf(-1.10, -0.04); // folha esquerda alargada (1.06m ≈ 0.13 da fachada, junto à chaminé — Frame #5)
    pushShutterLeaf( 2.40,  3.34); // folha central-esquerda reequilibrada (0.94m, ~0.89x da folha esquerda — Frame #5)
    pushShutterLeaf( 3.38,  4.32); // folha central-direita reequilibrada (0.94m, encostada na janela larga em z=4.32 — Frame #5)
    pushShutterLeaf( 6.36,  7.16); // folha direita com largura parecida à esquerda (0.80m), deslocada junto à quina direita (z=7.25) com sobra estreita (Frame #5)
  }
  // Janela esquerda do 2º andar com caixilho madeira 3 folhas + cortina creme contínua até o topo (z=-0.06..2.42, y=4.40..6.18 — Frame #5)
  // Tecido contínuo único (sem contornos escuros internos e subindo até encostar na travessa superior; dobras suaves e reflexo de folhagem via props 'pane')
  boxes.push(B(12.82, 0.00, 12.90, 2.36, 1.70, '#e9e0cc', 4.44));
  boxes.push(B(12.64, -0.06, 12.82, 0.04, 1.78, '#9c6e3b', 4.4));   // montante externo esquerdo
  boxes.push(B(12.64, 0.74, 12.82, 0.82, 1.78, '#9c6e3b', 4.4));    // divisória vertical esquerda
  boxes.push(B(12.64, 1.54, 12.82, 1.62, 1.78, '#9c6e3b', 4.4));    // divisória vertical direita
  boxes.push(B(12.64, 2.32, 12.82, 2.42, 1.78, '#9c6e3b', 4.4));    // montante externo direito
  boxes.push(B(12.64, -0.06, 12.82, 2.42, 0.08, '#9c6e3b', 4.4));   // peitoril
  boxes.push(B(12.64, -0.06, 12.82, 2.42, 0.08, '#9c6e3b', 6.10));  // travessa superior
  // Travessas horizontais desalinhadas como no vídeo: mais baixas nas folhas das pontas e mais alta na folha central
  boxes.push(B(12.64, 0.02, 12.82, 0.76, 0.07, '#9c6e3b', 4.86));   // travessa baixa — folha esquerda
  boxes.push(B(12.64, 0.80, 12.82, 1.56, 0.07, '#9c6e3b', 5.62));   // travessa alta — folha central
  boxes.push(B(12.64, 1.60, 12.82, 2.34, 0.07, '#9c6e3b', 4.86));   // travessa baixa — folha direita
  // Janela larga direita do 2º andar com moldura de madeira e vidro cinza-azulado claro (z=4.32..6.36, proporcional às folhas centrais e à veneziana direita, topo y=6.18 — Frame #5)
  boxes.push(B(12.78, 4.38, 12.88, 6.30, 1.66, '#8ca4b6', 4.46)); // painel de vidro cinza-azulado claro (como no vídeo)
  // Moldura completa de madeira nos 4 lados
  boxes.push(B(12.64, 4.32, 12.82, 6.36, 0.08, '#9c6e3b', 4.40)); // peitoril
  boxes.push(B(12.64, 4.32, 12.82, 6.36, 0.08, '#9c6e3b', 6.10)); // travessa superior
  boxes.push(B(12.64, 4.32, 12.82, 4.42, 1.78, '#9c6e3b', 4.40)); // montante esquerdo
  boxes.push(B(12.64, 6.26, 12.82, 6.36, 1.78, '#9c6e3b', 4.40)); // montante direito
  // Dois arbustos verdes arredondados com topo irregular ladeando a porta frontal + faixa clerestório alta (Frame #5)
  {
    const pushBush = (x0, z0, x1, z1, hMax, seed) => {
      const cx = (x0 + x1) * 0.5, cz = (z0 + z1) * 0.5;
      const rx = (x1 - x0) * 0.5, rz = (z1 - z0) * 0.5;
      // Base sombreada levemente recuada
      boxes.push(B(cx - rx * 0.84, cz - rz * 0.86, cx + rx * 0.90, cz + rz * 0.86, hMax * 0.28, '#325626', 0));
      // Corpo principal cheio em 2 blocos cruzados (silhueta arredondada)
      boxes.push(B(cx - rx * 0.98, cz - rz * 0.82, cx + rx * 0.98, cz + rz * 0.82, hMax * 0.52, '#3d692f', hMax * 0.14));
      boxes.push(B(cx - rx * 0.82, cz - rz * 0.98, cx + rx * 0.88, cz + rz * 0.98, hMax * 0.48, '#467636', hMax * 0.18));
      // Tufos médios irregulares
      boxes.push(B(cx - rx * 0.92, cz - rz * 0.92, cx + rx * 0.20, cz + rz * 0.18, hMax * 0.44, '#4d803b', hMax * 0.36));
      boxes.push(B(cx - rx * 0.25, cz - rz * 0.12, cx + rx * 0.86, cz + rz * 0.94, hMax * 0.42, '#3b662d', hMax * 0.38));
      // Copas superiores arredondadas e irregulares (2 picos assimétricos como no vídeo)
      const offA = seed === 0 ? -0.34 : 0.28;
      const offB = seed === 0 ? 0.32 : -0.30;
      const hA = seed === 0 ? hMax * 0.98 : hMax * 0.92;
      const hB = seed === 0 ? hMax * 0.84 : hMax * 0.82;
      boxes.push(B(cx - rx * 0.58, cz + rz * (offA - 0.46), cx + rx * 0.54, cz + rz * (offA + 0.46), hA * 0.34, '#52873f', hA * 0.60));
      boxes.push(B(cx - rx * 0.36, cz + rz * (offA - 0.28), cx + rx * 0.32, cz + rz * (offA + 0.28), hA * 0.14, '#5c9347', hA * 0.86));
      boxes.push(B(cx - rx * 0.52, cz + rz * (offB - 0.40), cx + rx * 0.48, cz + rz * (offB + 0.40), hB * 0.30, '#447434', hB * 0.58));
      boxes.push(B(cx - rx * 0.30, cz + rz * (offB - 0.22), cx + rx * 0.26, cz + rz * (offB + 0.22), hB * 0.12, '#558b41', hB * 0.84));
    };
    // Moita esquerda alta e irregular construída com tufos arredondados de folhagem em props (dome/tank), sem faces retas (Frame #5)
    // Moita direita arredondada e irregular construída com tufos de folhagem em props (dome/tank), atrás das cadeiras (Frame #5)
  }
  // Duas cadeiras brancas de plástico moldado lado a lado na varanda à direita da porta (branco claro liso, encosto curvo sem degraus e braços contínuos — Frame #5)
  {
    const pushPorchChair = (xFront, zCenter, hasYellowSeat) => {
      const w = 0.64, d = 0.60;
      const z0 = zCenter - w * 0.5, z1 = zCenter + w * 0.5;
      const x0 = xFront, x1 = xFront + d;
      // Cores brancas com leve saturação HSL (>= 0.12) para cair no look 'paint' (plástico liso e bem claro) em vez de 'concrete' cinzento
      const wBright = '#fefeff';
      const wMain   = '#fafcff';
      const wShade  = '#f2f6fa';

      // 4 pernas esbeltas e limpas de plástico moldado (ligeiramente mais finas para reduzir contornos escuros)
      boxes.push(B(x0 + 0.025, z0 + 0.022, x0 + 0.062, z0 + 0.058, 0.455, wShade, 0));
      boxes.push(B(x0 + 0.025, z1 - 0.058, x0 + 0.062, z1 - 0.022, 0.455, wShade, 0));
      boxes.push(B(x1 - 0.062, z0 + 0.026, x1 - 0.025, z0 + 0.062, 0.460, wShade, 0));
      boxes.push(B(x1 - 0.062, z1 - 0.062, x1 - 0.025, z1 - 0.026, 0.460, wShade, 0));

      // Assento fino de plástico moldado em peça única limpa
      boxes.push(B(x0 + 0.022, z0 + 0.022, x1 - 0.015, z1 - 0.022, 0.036, wBright, 0.450));
      if (hasYellowSeat) {
        // Detalhe amarelado no assento da cadeira esquerda (como no vídeo)
        boxes.push(B(x0 + 0.075, z0 + 0.085, x1 - 0.10, z1 - 0.085, 0.026, '#ebd26a', 0.486));
      }

      // Braços moldados curvos em fluxo contínuo (menos peças = menos riscos pretos internos, sem barras retas grossas)
      for (const [bz0, bz1] of [[z0 + 0.012, z0 + 0.056], [z1 - 0.056, z1 - 0.012]]) {
        // Montante frontal fino subindo da perna até a curva do braço
        boxes.push(B(x0 + 0.025, bz0 + 0.004, x0 + 0.062, bz1 - 0.004, 0.175, wMain, 0.455));
        // Curva frontal + apoio em arco suave subindo direto até o encosto (2 rampas contínuas sem cotovelo reto)
        boxes.push(R(x0 + 0.022, bz0, x0 + 0.24, bz1, 0.625, 0.675, 'x', 1, wBright));
        boxes.push(R(x0 + 0.23,  bz0, x1 - 0.035, bz1, 0.672, 0.805, 'x', 1, wBright));
      }

      // Encosto alto de plástico moldado (estilo monobloco branco): corpo largo único + arco superior arredondado suave (sem telhado pontudo nem caixinha no topo)
      const bx0 = x1 - 0.044, bx1 = x1 - 0.004;
      boxes.push(B(bx0, z0 + 0.028, bx1, z1 - 0.028, 0.485, wBright, 0.475)); // corpo contínuo y=0.475..0.960
      // Ombros arredondados suaves (curva larga de cadeira monobloco)
      boxes.push(R(bx0, z0 + 0.028, bx1, z0 + 0.165, 0.956, 1.088, 'z', 1, wBright));
      boxes.push(R(bx0, z1 - 0.165, bx1, z1 - 0.028, 0.956, 1.088, 'z', -1, wBright));
      // Coroa central ampla e contínua (mesma profundidade bx0..bx1)
      boxes.push(B(bx0, z0 + 0.155, bx1, z1 - 0.155, 0.138, wBright, 0.956));
    };
    pushPorchChair(11.12, 5.52, true);  // cadeira esquerda (com detalhe amarelado no assento)
    pushPorchChair(11.12, 6.40, false); // cadeira direita (lado a lado, em frente à lateral marrom)
  }
  // Beiral aberto inclinado mid-century em madeira clara bege-amarelada (testa e forro claros, caibros levemente mais escuros), apoios verticais e sombra lisa (Frames #5 e #9)
  {
    const zMin = -1.20, zMax = 7.60;
    const yLeft = 7.98, yRight = 7.16;
    const yRoof = (z) => yLeft + ((z - zMin) / (zMax - zMin)) * (yRight - yLeft);
    const yBase = 6.96; // deixa a faixa clara de tábuas verticais amarelas exposta até y=6.96

    // Travessa horizontal de madeira clara bege-amarelada separando as tábuas amarelas da sombra sob o beiral
    boxes.push(B(12.54, -1.15, 12.68, 7.30, 0.08, '#d4b882', yBase));

    // Faixa estreita e clara sob o beiral inclinado em rampa contínua (elimina micro-degraus internos)
    boxes.push(R(12.60, -1.12, 12.68, 7.22, yBase + 0.08, yRoof(-1.12) - 0.04, 'z', -1, '#8c867a'));

    // Beiral frontal aberto inclinado (forro de madeira clara bege-amarelada + testa frontal mais clara + cobertura escura, com passos finos)
    const rSteps = 44;
    for (let i = 0; i < rSteps; i++) {
      const za = zMin + (i / rSteps) * (zMax - zMin);
      const zb = zMin + ((i + 1) / rSteps) * (zMax - zMin);
      const ym = yRoof((za + zb) * 0.5);
      // Forro de madeira clara bege-amarelada sob o beiral aberto (x=11.78..12.76)
      boxes.push(B(11.78, za, 12.76, zb + 0.008, 0.12, '#d2b682', ym));
      // Testa/borda frontal inclinada em madeira clara bege-amarelada (sem laranja forte)
      boxes.push(B(11.70, za, 11.82, zb + 0.008, 0.20, '#e5ca94', ym - 0.02));
      // Borda escura da cobertura/telha sobre o beiral
      boxes.push(B(11.70, za, 12.76, zb + 0.008, 0.055, '#3b3732', ym + 0.16));
    }

    // 5 caibros/vigas de madeira levemente mais escuros que o forro + apoios verticais claros
    for (const vz of [-1.06, 0.92, 2.90, 4.88, 6.86]) {
      const yv = yRoof(vz);
      // Caibro em balanço saindo da fachada até a ponta do beiral (um pouco mais escuro que o forro)
      boxes.push(B(11.80, vz - 0.06, 12.70, vz + 0.06, 0.15, '#b69764', yv - 0.14));
      // Apoio vertical (montante) ligando o caibro à travessa acima das tábuas amarelas
      const postH = (yv - 0.12) - (yBase + 0.08);
      if (postH > 0.05) {
        boxes.push(B(12.50, vz - 0.055, 12.64, vz + 0.055, postH, '#d4b882', yBase + 0.08));
      }
    }
  }
  // Corpo principal do telhado inclinado atrás da fachada em marrom madeira escuro (menos laranja, sem fechar o beiral frontal)
  boxes.push(R(12.74, -3.1, 27.7, 7.6, 7.16, 8.12, 'z', -1, '#5e442c'));

  // [garagem-amarela] 9,2 × 6,7 m, norte da Casa Amarela (-Z) + CARPORT ABERTO (Frames #4 e #5)
  boxes.push(...building(15.6, -9.85, 24.8, -3.15, {
    col: { wall: '#c99742', wall2: '#e6c24f', floor: '#c4c1b8', roof: '#9a6b38', stair: '#b8823c', trim: '#b8823c', inner: '#e4d6b5' },
    floors: 1, H: 3.5, roof: true, parapet: 0.2,
    ops: [
      { s: 'w', a: -6.4, b: -3.5, k: 'wide' },
      { s: 'e', a: -7.8, b: -5.2, hi: 2.4 },
      { s: 's', a: 21.8, b: 24.4, hi: 2.4 },
    ],
  }));
  // Portão verde com 4 losangos amarelos na metade norte da Garagem Amarela (mesmo tamanho, Frame #5)
  boxes.push(B(15.48, -9.5, 15.65, -6.4, 2.85, '#368a4f', 0));
  for (const dy of [0.2, 0.88, 1.56, 2.22]) {
    // Losango amarelo em 5 camadas escalonadas centradas em z=-7.95
    const layers = [
      [0.24, 0.0, 0.1],
      [0.72, 0.1, 0.1],
      [1.18, 0.2, 0.12],
      [0.72, 0.32, 0.1],
      [0.24, 0.42, 0.1],
    ];
    for (const [hw, oy, lh] of layers) {
      boxes.push(B(15.44, -7.95 - hw, 15.5, -7.95 + hw, lh, '#e6c85c', dy + oy));
    }
  }
  for (const gy of [0.78, 1.46, 2.14]) {
    boxes.push(B(15.46, -9.5, 15.5, -6.4, 0.03, '#235e34', gy)); // juntas horizontais do portão seccionado
  }
  // Portão verde seccionado na face INTERNA da metade norte (face interna x=16.08, Frame #4)
  boxes.push(B(16.06, -9.35, 16.14, -6.4, 2.85, '#2e7a46', 0));
  for (const gy of [0.7, 1.4, 2.1]) {
    boxes.push(B(16.12, -9.35, 16.18, -6.4, 0.05, '#1f5932', gy));
  }
  // Carport aberto à esquerda da chaminé (Frame #5)
  boxes.push(B(11.6, -9.85, 15.6, -3.15, 0.3, '#b8823c', 3.35));
  boxes.push(B(11.7, -9.75, 12.0, -9.45, 3.35, '#8c6239', 0));
  // Interior Garagem Amarela (Frame #4): paredes cinza-esverdeado/branco (faces internas reais: z=-9.36, z=-3.64)
  boxes.push(B(16.08, -9.38, 24.32, -9.32, 1.35, '#9fa89c', 0));   // parede norte barra inferior
  boxes.push(B(16.08, -9.38, 24.32, -9.32, 1.9, '#deddd6', 1.35)); // parede norte parte superior
  boxes.push(B(16.08, -3.68, 21.78, -3.62, 1.35, '#9fa89c', 0));   // parede sul barra inferior (fora da porta)
  boxes.push(B(16.08, -3.68, 21.78, -3.62, 1.9, '#deddd6', 1.35)); // parede sul parte superior
  // Folha do portão verde recolhida no teto sobre a abertura esquerda + vigas de madeira no teto (Frame #4)
  boxes.push(B(16.0, -6.35, 19.3, -3.55, 0.12, '#2e7a46', 2.88));
  for (const vx of [17.4, 19.4, 21.4, 23.2]) {
    boxes.push(B(vx - 0.08, -9.5, vx + 0.08, -3.5, 0.24, '#5a432d', 3.1));
  }
  // Lado esquerdo (sul, frente da porta): bancada com gabinete amarelo + tampo azul + painel de ferramentas (Frame #4)
  boxes.push(B(20.1, -4.25, 21.35, -3.52, 0.92, '#d6aa24', 0));
  boxes.push(B(20.05, -4.28, 21.55, -3.52, 0.08, '#365da6', 0.92));
  boxes.push(B(20.2, -3.58, 21.5, -3.52, 0.95, '#9c7246', 1.0));
  // Lado esquerdo (sul, mais à frente): prateleira de 3 níveis com suportes (Frame #4)
  for (const sy of [1.05, 1.55, 2.05]) {
    boxes.push(B(17.1, -3.95, 19.7, -3.52, 0.07, '#7c5a38', sy));
  }
  boxes.push(B(17.25, -3.92, 17.35, -3.52, 1.2, '#5c4228', 0.95));
  boxes.push(B(19.45, -3.92, 19.55, -3.52, 1.2, '#5c4228', 0.95));
  // Objetos (potes verdes e caixas) nas prateleiras esquerdas da Garagem Amarela (Frame #4)
  for (const gx of [17.6, 18.0, 18.4, 18.85]) {
    boxes.push(B(gx - 0.08, -3.88, gx + 0.08, -3.65, 0.24, '#2f7a3f', 2.12)); // potes verdes no topo
  }
  boxes.push(B(17.7, -3.9, 18.45, -3.6, 0.32, '#c8bfa8', 1.62));    // caixa na prateleira do meio
  boxes.push(B(18.7, -3.9, 19.25, -3.6, 0.3, '#8f4832', 1.12));     // lata/caixa na prateleira inferior
  // 2 luminárias fluorescentes suspensas no teto da Garagem Amarela (Frame #4)
  boxes.push(B(18.5, -5.8, 21.0, -5.45, 0.1, '#eef2f5', 2.95));
  boxes.push(B(18.5, -8.2, 21.0, -7.85, 0.1, '#eef2f5', 2.95));
  // Lado direito (norte): palete ripado + 2 baldes laranja no canto NW + bandeira dos EUA na parede direita (z=-9.32, Frame #4)
  for (let py = 0.05; py <= 1.15; py += 0.22) {
    boxes.push(B(16.35, -9.3, 17.55, -9.02, 0.12, '#8c6945', py));  // ripas horizontais do palete
  }
  boxes.push(B(16.45, -9.3, 16.58, -8.98, 1.25, '#6e5032', 0));
  boxes.push(B(17.38, -9.3, 17.51, -8.98, 1.25, '#6e5032', 0));
  boxes.push(B(17.68, -9.28, 18.02, -8.94, 0.36, '#d66832', 0));    // balde laranja 1
  boxes.push(B(18.08, -9.28, 18.42, -8.94, 0.36, '#d66832', 0));    // balde laranja 2
  // Pá encostada sob a bandeira dos EUA (Frame #4)
  boxes.push(B(18.66, -9.26, 18.73, -9.18, 1.38, '#b58a54', 0.36)); // cabo de madeira da pá
  boxes.push(B(18.5, -9.26, 18.89, -9.16, 0.38, '#4f6e5c', 0));     // lâmina metálica da pá
  // Folha de madeira da porta aberta na borda esquerda (reduzida para 0,47 m p/ revelar a parede clara, painel e bancada atrás, Frame #4)
  boxes.push(B(21.66, -4.12, 21.74, -3.65, 2.35, '#a87948', 0));    // folha da porta aberta
  boxes.push(B(21.74, -4.02, 21.8, -3.88, 0.06, '#d4d8dc', 1.02));  // maçaneta metálica
  boxes.push(B(18.1, -9.32, 21.7, -9.26, 1.5, '#e8e5dc', 1.48)); // fundo branco bandeira
  for (let si = 0; si < 7; si++) {
    boxes.push(B(18.1, -9.3, 21.7, -9.24, 0.11, '#b82929', 1.48 + si * 0.23)); // listras vermelhas
  }
  boxes.push(B(18.1, -9.29, 19.65, -9.23, 0.82, '#1f3b73', 2.16)); // cantão azul
  // Estrelas brancas em fileiras alternadas (6/5) no cantão azul da bandeira dos EUA (Frame #4)
  for (let row = 0; row < 5; row++) {
    const sy = 2.24 + row * 0.15;
    const cols = row % 2 === 0 ? 6 : 5;
    const xStart = row % 2 === 0 ? 18.24 : 18.367;
    for (let col = 0; col < cols; col++) {
      const sx = xStart + col * 0.254;
      boxes.push(B(sx - 0.038, -9.235, sx + 0.038, -9.215, 0.065, '#f6f6f2', sy));
    }
  }

  // [deck-amarelo] Varanda cobrindo toda a traseira + Patamar esquerdo + Escada de Madeira (Frames #1 e #3)
  // Varanda do 2º andar encostada em toda a traseira da Casa Amarela (z: -2.7..7.1, x: 27.3..29.8)
  boxes.push(B(27.3, -2.7, 29.8, 7.1, 0.26, '#8f6338', 3.24));
  // Patamar saliente do topo da escada à ESQUERDA / Sul (z: 4.6..7.4, x: 29.4..31.2) — Frame #1!
  boxes.push(B(29.4, 4.6, 31.2, 7.4, 0.26, '#8f6338', 3.24));
  // Escada externa de madeira passando na frente (x: 29.8..31.2), subindo da direita (z=-2.3, perto da sebe) para o patamar saliente à esquerda (z=4.6) — confirmado em zoom no Frame #1
  boxes.push(...stairs({ x0: 29.8, z0: -2.3, x1: 31.2, z1: 4.6, y0: 0, y1: 3.5, axis: 'z', dir: 1, c: '#8f6338', under: 'slab', th: 0.08 }));
  // Guarda-corpos vazados de madeira
  railZ(-2.7, 4.6, 29.72, 3.5, '#7c532d');
  railX(27.3, 29.8, -2.62, 3.5, '#7c532d');
  railX(27.3, 31.2, 7.32, 3.5, '#7c532d');
  railZ(4.6, 7.4, 31.12, 3.5, '#7c532d');
  // Pilares de apoio de madeira (Frame #1)
  boxes.push(B(30.94, 7.14, 31.18, 7.38, 3.5, '#6e4926', 0)); // pilar externo esquerdo do patamar (Frame #1)
  boxes.push(B(29.55, 6.85, 29.8, 7.1, 6.4, '#6e4926', 0));
  boxes.push(B(29.55, -2.7, 29.8, -2.45, 6.4, '#6e4926', 0));
  boxes.push(B(27.3, 6.85, 27.55, 7.1, 2.9, '#6e4926', 3.5));
  boxes.push(B(27.3, -2.7, 27.55, -2.45, 2.9, '#6e4926', 3.5));
  // Pérgola de madeira cobrindo toda a varanda traseira (Frame #1)
  pergola(27.3, -2.7, 29.8, 7.1, 6.35, '#7c532d', 10, 'z');
  boxes.push({ wp: [30.5, 0, -3.1] }, { wp: [30.4, 3.5, 6.0] }, { wp: [28.5, 3.5, 2.4] }, { wp: [26.4, 3.5, 2.4] });


  // Escada interna no fundo do arco da sala, fora da entrada traseira.
  // Vão do piso e forro acompanham a escada; o vão antigo fica fechado.
  {
    const near = (a, b) => Math.abs(a - b) < 0.03;
    const match = (o, x0, z0, x1, z1, y0, y1, c) => {
      if (!o || !o.b || o.c !== c) return false;
      const b = o.b;
      return near(b[0], x0) && near(b[2], z0) && near(b[3], x1) && near(b[5], z1) && near(b[1], y0) && near(b[4], y1);
    };
    const setMatch = (x0, z0, x1, z1, y0, y1, c, nx0, nz0, nx1, nz1) => {
      for (const o of boxes) {
        if (!match(o, x0, z0, x1, z1, y0, y1, c)) continue;
        o.b = [nx0, y0, nz0, nx1, y1, nz1];
        return true;
      }
      return false;
    };
    const hideMatch = (x0, z0, x1, z1, c) => {
      let n = 0;
      for (const o of boxes) {
        if (!o || !o.b || o.c !== c) continue;
        const b = o.b;
        if (b[0] < x0 - 0.04 || b[3] > x1 + 0.04) continue;
        if (b[2] < z0 - 0.04 || b[5] > z1 + 0.04) continue;
        if (b[4] < 0.2 || b[1] > 3.4) continue;
        b[1] = -4.2;
        b[4] = -4.0;
        n++;
      }
      return n;
    };
    setMatch(13.20, -2.40, 26.80, 3.60, 3.20, 3.50, '#d9c48c', 13.20, -0.25, 26.80, 3.60);
    setMatch(13.15, -2.42, 19.28, 6.82, 3.12, 3.20, '#fff6df', 13.15, -0.25, 19.28, 6.82);
    hideMatch(19.80, 3.48, 26.85, 3.76, '#f2e9d4');
    hideMatch(19.80, 3.48, 26.85, 3.76, '#8f5c30');
    hideMatch(19.80, 3.48, 26.85, 3.76, '#ebe4d1');
    hideMatch(19.80, 3.48, 26.85, 3.76, '#f6eedc');
    hideMatch(19.80, 3.48, 26.85, 3.76, '#c85a46');
    hideMatch(19.80, 3.46, 26.85, 3.76, '#bba882');
    hideMatch(22.00, 3.46, 23.30, 3.56, '#9e3838');
    hideMatch(22.00, 3.46, 23.30, 3.56, '#ece2cc');
  }

  rotBoxes(_yellowHouseStart, boxes.length, PIV_YELLOW[0], PIV_YELLOW[1], RY_YELLOW, OFF_YELLOW[0], OFF_YELLOW[1]);

  // ---------- 4) Veículos e obstáculos da Rua Sem Saída ----------
  const _busStart = boxes.length;
  // [onibus-escolar] Ônibus Escolar Amarelo (2,6 × 10,2 × 3,1 m) — fechado (Frames #9, #10, #13)
  boxes.push(B(-3.3, 3.7, -0.7, 12.6, 1.4, '#e6a825', 0.25));
  boxes.push(B(-3.2, 12.6, -0.8, 13.9, 1.35, '#e6a825', 0.25));
  boxes.push(B(-3.32, 3.68, -0.68, 12.62, 0.22, '#222428', 1.42));
  boxes.push(B(-3.26, 3.74, -0.74, 12.56, 0.9, '#2b3842', 1.64));
  for (const z of [4.8, 6.2, 7.6, 9.0, 10.4, 11.8]) {
    boxes.push(B(-3.3, z - 0.1, -3.22, z + 0.1, 0.9, '#e6a825', 1.64));
    boxes.push(B(-0.78, z - 0.1, -0.7, z + 0.1, 0.9, '#e6a825', 1.64));
  }
  boxes.push(B(-3.3, 3.7, -0.7, 12.6, 0.56, '#ebb438', 2.54));
  boxes.push(B(-2.75, 12.56, -1.25, 12.66, 0.28, '#1e2024', 2.66)); // faixa letreiro SCHOOL BUS
  boxes.push(B(-3.05, 12.56, -0.95, 12.64, 0.85, '#2b3842', 1.66)); // para-brisa frontal sul
  boxes.push(B(-2.05, 12.54, -1.95, 12.66, 0.85, '#e6a825', 1.66)); // coluna central para-brisa
  boxes.push(B(-2.65, 13.86, -1.35, 13.94, 0.72, '#222428', 0.65)); // grade preta frontal
  boxes.push(B(-3.08, 13.86, -2.78, 13.95, 0.24, '#f2eee0', 0.82)); // farol esq
  boxes.push(B(-1.22, 13.86, -0.92, 13.95, 0.24, '#f2eee0', 0.82)); // farol dir
  boxes.push(B(-3.25, 13.75, -0.75, 14.0, 0.35, '#2b2d30', 0.25));
  for (const z of [5.4, 11.9]) {
    boxes.push(B(-3.32, z - 0.45, -2.85, z + 0.45, 0.8, '#232528', 0));
    boxes.push(B(-1.15, z - 0.45, -0.68, z + 0.45, 0.8, '#232528', 0));
  }

  rotBoxes(_busStart, boxes.length, -2, 8.85, 14.9 * DEG, -0.11, -0.19);

  const _truckStart = boxes.length;
  // [caminhao-mudanca] Caminhão Vermelho Westward (3,2 × 13,8 × 3,96 m) — cabine e baú elevados com rodas visíveis, arcos de roda, faixa vermelha/creme e interior atravessável (STEP <= 0,45 m)
  {
    const tx = -0.5;
    const TB = (x0, z0, x1, z1, h, c, y0 = 0) => B(x0 + tx, z0, x1 + tx, z1, h, c, y0);
    const truckWheel = (wx0, wx1, cz, dia = 0.88) => {
      const r = dia * 0.5;
      boxes.push(TB(wx0, cz - r * 0.55, wx1, cz + r * 0.55, dia, '#1a1c20', 0));
      boxes.push(TB(wx0, cz - r * 0.82, wx1, cz + r * 0.82, dia * 0.78, '#1a1c20', dia * 0.11));
      boxes.push(TB(wx0, cz - r, wx1, cz + r, dia * 0.5, '#1a1c20', dia * 0.25));
      const rim = dia * 0.44;
      boxes.push(TB(wx0 - 0.015, cz - rim * 0.5, wx1 + 0.015, cz + rim * 0.5, rim, '#5e656d', r - rim * 0.5));
      const hub = dia * 0.18;
      boxes.push(TB(wx0 - 0.025, cz - hub * 0.5, wx1 + 0.025, cz + hub * 0.5, hub, '#23262b', r - hub * 0.5));
    };
    const trailerWall = (sx0, sx1, z0, z1, yBot) => {
      const split = 1.95;
      if (yBot < split) boxes.push(TB(sx0, z0, sx1, z1, split - yBot, '#8b2630', yBot)); // faixa vermelha inferior
      boxes.push(TB(sx0, z0, sx1, z1, 3.48 - Math.max(yBot, split), '#e4e0d5', Math.max(yBot, split))); // painel creme superior
    };

    // Chassi central elevado sob cabine e tandem + degraus/tanques laterais (vão livre de 0,44 m)
    boxes.push(TB(2.5, 2.45, 4.1, 7.45, 0.24, '#22262b', 0.44));
    boxes.push(TB(2.16, 4.68, 2.5, 5.72, 0.24, '#32373e', 0.44));
    boxes.push(TB(4.1, 4.68, 4.44, 5.72, 0.24, '#32373e', 0.44));

    // Capô central estreito elevado (y=0.68..2.12) + grade cromada vertical
    boxes.push(TB(2.55, 6.0, 4.05, 7.62, 1.44, '#962b30', 0.68));
    boxes.push(TB(2.68, 7.58, 3.92, 7.72, 1.32, '#cfd5db', 0.7));
    for (const gy of [0.8, 0.98, 1.16, 1.34, 1.52, 1.7, 1.88]) {
      boxes.push(TB(2.78, 7.68, 3.82, 7.76, 0.08, '#2b3036', gy));
    }

    // Para-lamas dianteiros com arco de roda aberto sobre o pneu (y=1.02..1.24) + faróis + para-choque elevado
    for (const [fx0, fx1] of [[1.84, 2.55], [4.05, 4.76]]) {
      boxes.push(TB(fx0, 7.16, fx1, 7.54, 0.56, '#822328', 0.68)); // bloco frontal do farol
      boxes.push(TB(fx0, 6.14, fx1, 7.16, 0.22, '#822328', 1.02)); // arco acima da roda dianteira
      boxes.push(TB(fx0, 6.0, fx1, 6.14, 0.56, '#822328', 0.68));  // fechamento traseiro do para-lama
    }
    boxes.push(TB(2.02, 7.46, 2.36, 7.6, 0.26, '#f5f2e4', 0.88));  // farol esquerdo
    boxes.push(TB(4.24, 7.46, 4.58, 7.6, 0.26, '#f5f2e4', 0.88));  // farol direito
    boxes.push(TB(1.82, 7.56, 4.78, 7.82, 0.28, '#cfd5db', 0.38)); // para-choque cromado elevado

    // Cabine vermelha elevada (base y=0.68..3.08) + para-brisa dividido + janelas laterais + teto branco
    boxes.push(TB(2.08, 4.42, 4.52, 6.0, 2.4, '#962b30', 0.68));
    boxes.push(TB(2.18, 5.95, 4.42, 6.06, 0.72, '#2a3640', 2.08)); // para-brisa frontal
    boxes.push(TB(3.25, 5.94, 3.35, 6.08, 0.74, '#962b30', 2.07)); // coluna central para-brisa
    boxes.push(TB(2.05, 4.65, 2.11, 5.75, 0.7, '#2a3640', 2.08));  // janela lateral oeste
    boxes.push(TB(4.49, 4.65, 4.55, 5.75, 0.7, '#2a3640', 2.08));  // janela lateral leste
    boxes.push(TB(2.08, 4.42, 4.52, 6.08, 0.28, '#eef0f2', 3.08)); // teto branco + quebra-sol

    // Rodas visíveis (eixo dianteiro + tandem do cavalo sob frente do baú + eixo traseiro do baú) + eixos
    for (const [wx0, wx1] of [[1.76, 2.16], [4.44, 4.84]]) truckWheel(wx0, wx1, 6.65, 0.9);
    boxes.push(TB(2.16, 6.57, 4.44, 6.73, 0.14, '#22262b', 0.38)); // eixo dianteiro
    for (const cz of [3.85, 2.85]) {
      for (const [wx0, wx1] of [[1.74, 2.18], [4.42, 4.86]]) truckWheel(wx0, wx1, cz, 0.86);
      boxes.push(TB(2.18, cz - 0.08, 4.42, cz + 0.08, 0.14, '#22262b', 0.36)); // eixos tandem
    }
    for (const [wx0, wx1] of [[1.74, 2.18], [4.42, 4.86]]) truckWheel(wx0, wx1, -2.65, 0.88);
    boxes.push(TB(2.18, -2.73, 4.42, -2.57, 0.12, '#22262b', 0.24)); // eixo traseiro sob o piso

    // Baú Westward elevado: piso atravessável em y=0.38 (degrau <= 0,45 m) com vão livre sob o chassi (y=0..0.24)
    // Piso traseiro (atrás da roda traseira), corredor entre caixas de roda, e piso central da porta lateral
    boxes.push(TB(1.7, -6.1, 4.9, -3.15, 0.1, '#343940', 0.24));   // longarina/base traseira
    boxes.push(TB(1.7, -6.1, 4.9, -3.15, 0.04, '#8c7658', 0.34));  // assoalho madeira traseiro (topo y=0.38)
    boxes.push(TB(2.22, -3.15, 4.38, -2.15, 0.1, '#343940', 0.24)); // base entre caixas de roda
    boxes.push(TB(2.22, -3.15, 4.38, -2.15, 0.04, '#8c7658', 0.34)); // piso corredor central (2,16 m larg., topo y=0.38)
    boxes.push(TB(1.95, -3.15, 2.22, -2.15, 0.58, '#454b52', 0.38)); // caixa de roda interna oeste
    boxes.push(TB(4.38, -3.15, 4.65, -2.15, 0.58, '#454b52', 0.38)); // caixa de roda interna leste
    boxes.push(TB(1.7, -2.15, 4.9, 2.3, 0.1, '#343940', 0.24));    // saia/chassi sob passagem lateral (vão livre 0,24 m)
    boxes.push(TB(1.7, -2.15, 4.9, 2.3, 0.04, '#8c7658', 0.34));   // assoalho madeira central (topo y=0.38)

    // Parte frontal elevada do baú sobre os eixos tandem (base em y=1.04, deixando as rodas tandem totalmente aparentes)
    boxes.push(TB(1.95, 2.3, 4.65, 2.42, 0.66, '#3a3f46', 0.38));  // degrau interno do pescoço do baú
    boxes.push(TB(1.7, 2.3, 4.9, 4.3, 0.08, '#343940', 0.96));     // piso elevado frontal sobre o tandem
    boxes.push(TB(1.7, 4.0, 4.9, 4.3, 2.44, '#4e545b', 1.04));     // parede frontal metálica elevada (y=1.04..3.48)

    // Teto metálico arredondado do baú (topo preservado em y=3.96)
    boxes.push(TB(1.7, -6.1, 4.9, 4.3, 0.28, '#6e767e', 3.48));
    boxes.push(TB(1.95, -6.05, 4.65, 4.25, 0.2, '#555c64', 3.76));

    // Laterais oeste e leste do baú com vão livre inferior, recorte de roda traseira, passagem lateral e frente elevada
    for (const [sx0, sx1, lip0, lip1] of [[1.7, 1.95, 1.67, 1.95], [4.65, 4.9, 4.65, 4.93]]) {
      trailerWall(sx0, sx1, -6.1, -3.15, 0.38);  // lateral traseira elevada (y=0.38..3.48)
      trailerWall(sx0, sx1, -3.15, -2.15, 1.02); // arco acima da roda traseira (y=1.02..3.48)
      boxes.push(TB(lip0, -3.18, lip1, -2.12, 0.08, '#22252a', 0.98)); // moldura preta do arco traseiro
      trailerWall(sx0, sx1, -2.15, -1.1, 0.38);  // trecho entre roda traseira e porta lateral
      boxes.push(TB(sx0, -1.1, sx1, 2.3, 0.48, '#e4e0d5', 3.0));       // verga passagem lateral (vão livre y=0.38..3.00)
      trailerWall(sx0, sx1, 2.3, 4.0, 1.04);     // frente elevada sobre as rodas tandem (y=1.04..3.48)
      boxes.push(TB(lip0, 2.28, lip1, 4.02, 0.08, '#22252a', 0.98));   // moldura inferior sobre o tandem
    }

    boxes.push(TB(1.95, -6.1, 4.65, -5.85, 0.48, '#6e767e', 3.0)); // verga traseira norte (vão livre y=0.38..3.00)
    boxes.push({ wp: [3.3 + tx, 0.38, 0.6] }, { wp: [0.8 + tx, 0, 0.6] }, { wp: [5.8 + tx, 0, 0.6] }, { wp: [3.3 + tx, 0, -7.2] });
  }

  rotBoxes(_truckStart, boxes.length, 2.8, 1.06, 16.3 * DEG, 0.45, -0.03);

  const _ycarStart = boxes.length;
  // [carro-amarelo-norte] Sedã amarelo anos 50 (2,0 × 4,6 × 1,5 m) — Frame #11
  boxes.push(B(-1.9, -13.8, 0.1, -9.2, 0.72, '#e5c243', 0.2));
  boxes.push(B(-1.78, -12.65, -0.02, -10.35, 0.48, '#2d3a44', 0.92));
  boxes.push(B(-1.8, -12.6, 0.0, -10.4, 0.12, '#f0f2f4', 1.4));
  for (const z of [-12.9, -10.1]) {
    boxes.push(B(-1.92, z - 0.35, -1.6, z + 0.35, 0.55, '#222428', 0));
    boxes.push(B(-0.2, z - 0.35, 0.12, z + 0.35, 0.55, '#222428', 0));
  }

  // Desloca o sedã para a esquerda (oeste) e deixa o centro da área livre, como na referência do carro amarelo.
  rotBoxes(_ycarStart, boxes.length, -0.9, -11.5, 28.0 * DEG, -5.0, 0.19);

  const _jeepStart = boxes.length;
  // [jipe-sul] Jipe militar Willys voltado para SUL (+Z) na frente z=19.3 da planta — Frame #10 (v18)
  // Medidas dentro da planta (1,80 m larg. × 3,30 m compr.): x=-1.35..0.45, z=16.0..19.3 + sacos baixos em x=0.50..1.10, z=18.3..19.3
  {
    const ox = 0.42, oz = -0.78;
    const wheelZ = (x0, x1, cz) => {
      // Pneu octogonal em 3 camadas (Ø=0.76 m) para ler redondo em vez de cubo
      boxes.push(B(x0 + ox, cz + oz - 0.21, x1 + ox, cz + oz + 0.21, 0.76, '#17191d', 0));
      boxes.push(B(x0 + ox, cz + oz - 0.31, x1 + ox, cz + oz + 0.31, 0.6, '#17191d', 0.08));
      boxes.push(B(x0 + ox, cz + oz - 0.38, x1 + ox, cz + oz + 0.38, 0.42, '#17191d', 0.17));
      // Aro verde-oliva + cubo central
      boxes.push(B(x0 + ox - 0.015, cz + oz - 0.16, x1 + ox + 0.015, cz + oz + 0.16, 0.32, '#4a5f40', 0.22));
      boxes.push(B(x0 + ox - 0.025, cz + oz - 0.07, x1 + ox + 0.025, cz + oz + 0.07, 0.14, '#232922', 0.31));
    };
    const JB = (x0, z0, x1, z1, h, c, y) => boxes.push(B(x0 + ox, z0 + oz, x1 + ox, z1 + oz, h, c, y));
    // 4 rodas separadas da carroceria (largura externa x=-1.35..0.45 = 1,80 m; eixo dianteiro z=18.56, traseiro z=16.56)
    wheelZ(-1.6, -1.32, 19.1); // dianteira oeste
    wheelZ(-0.08, 0.2, 19.1);  // dianteira leste (lado da câmera c2)
    wheelZ(-1.6, -1.32, 17.1); // traseira oeste
    wheelZ(-0.08, 0.2, 17.1);  // traseira leste
    // Eixos/chassi estreito elevado deixando vão livre sob o jipe
    JB(-1.34, 19.04, -0.06, 19.16, 0.1, '#1d211d', 0.33); // eixo dianteiro
    JB(-1.34, 17.04, -0.06, 17.16, 0.1, '#1d211d', 0.33); // eixo traseiro
    JB(-1.24, 16.65, -0.16, 19.62, 0.16, '#1f251e', 0.44); // longarinas do chassi
    JB(-1.32, 16.62, -0.08, 18.45, 0.1, '#2d3f27', 0.56);  // assoalho fino (vão de porta aberto!)
    // Caçamba traseira compacta + caixa de munição + sacos claros
    JB(-1.34, 16.55, -0.06, 17.65, 0.42, '#384e31', 0.66); // corpo traseiro
    JB(-1.28, 16.62, -0.76, 17.28, 0.32, '#232b20', 1.08); // caixa de munição escura
    JB(-0.7, 16.72, -0.14, 17.46, 0.26, '#c4b58e', 1.08);  // sacos claros na caçamba
    // Bancos + volante visíveis pelo vão aberto da porta
    JB(-1.2, 17.78, -0.8, 18.18, 0.46, '#273024', 0.66);   // banco oeste
    JB(-0.6, 17.78, -0.2, 18.18, 0.46, '#273024', 0.66);   // banco leste
    JB(-1.12, 18.24, -0.88, 18.42, 0.26, '#171917', 0.96); // volante
    // Capô central mais baixo que o para-brisa (topo y=1.12)
    JB(-1.24, 18.45, -0.16, 19.66, 0.5, '#3f5737', 0.62);  // capô principal
    JB(-1.16, 18.5, -0.24, 19.6, 0.06, '#48633f', 1.12);   // tampa superior do capô
    // Para-lamas dianteiros e traseiros finos acima das rodas (deixa caixa de roda bem aberta!)
    JB(-1.6, 18.62, -1.24, 19.56, 0.07, '#34492e', 0.92);  // para-lama dianteiro oeste
    JB(-0.16, 18.62, 0.2, 19.56, 0.07, '#34492e', 0.92);   // para-lama dianteiro leste
    JB(-1.6, 16.65, -1.34, 17.56, 0.07, '#34492e', 0.92);  // para-lama traseiro oeste
    JB(-0.06, 16.65, 0.2, 17.56, 0.07, '#34492e', 0.92);   // para-lama traseiro leste
    // Frente Willys voltada para SUL (+Z, z=19.10..19.34): para-choque, grade com 7 fendas e 2 faróis claros!
    JB(-1.58, 19.72, 0.18, 19.88, 0.14, '#1b1f1b', 0.44);  // para-choque dianteiro saliente (z=19.34)
    JB(-1.3, 19.64, -0.1, 19.72, 0.52, '#30442a', 0.6);    // painel frontal
    for (const gx of [-1.0, -0.9, -0.8, -0.7, -0.6, -0.5, -0.4]) {
      JB(gx - 0.025, 19.71, gx + 0.025, 19.76, 0.34, '#111411', 0.68); // 7 fendas verticais da grade
    }
    // 2 faróis redondos (moldura escura + lente clara brilhante)
    for (const fx of [-1.18, -0.22]) {
      JB(fx - 0.095, 19.7, fx + 0.095, 19.75, 0.19, '#1a1e19', 0.85);
      JB(fx - 0.07, 19.73, fx + 0.07, 19.78, 0.14, '#fff9df', 0.875);
    }
    // Para-brisa alto visto DE FRENTE acima do capô (y=1.12..1.78)
    JB(-1.34, 18.42, -0.06, 18.5, 0.07, '#2a3b25', 1.72);  // barra superior
    JB(-1.34, 18.42, -0.06, 18.5, 0.08, '#2a3b25', 1.12);  // barra inferior
    JB(-1.34, 18.42, -1.26, 18.5, 0.64, '#2a3b25', 1.12);  // coluna oeste
    JB(-0.14, 18.42, -0.06, 18.5, 0.64, '#2a3b25', 1.12);  // coluna leste
    JB(-0.73, 18.42, -0.67, 18.5, 0.64, '#2a3b25', 1.12);  // divisória central
    JB(-1.26, 18.44, -0.73, 18.48, 0.56, '#8bb5c9', 1.18); // vidro oeste claro
    JB(-0.67, 18.44, -0.14, 18.48, 0.56, '#8bb5c9', 1.18); // vidro leste claro
    // Sacos de areia baixos no chão ao lado direito/frente (x=0.50..1.10, sem tapar a grade nem os faróis!)
    JB(0.28, 18.85, 0.72, 19.22, 0.18, '#c2b086', 0);
    JB(0.42, 19.18, 0.86, 19.54, 0.16, '#ae9b72', 0);
    JB(0.34, 19.0, 0.78, 19.36, 0.15, '#cbb990', 0.17);
  }

  rotBoxes(_jeepStart, boxes.length, -0.28, 17.44, 90 * DEG, 1.18, 1.51);

  const _gcarStart = boxes.length;
  // [carro-garagem-verde] Carro verde anos 50 na entrada da Garagem Verde (4,2 × 1,7 × 1,5 m) — Frame #14
  boxes.push(B(-16.9, 5.55, -12.7, 7.25, 0.72, '#429963', 0.2));
  boxes.push(B(-15.85, 5.68, -13.75, 7.12, 0.46, '#2d3a44', 0.92));
  boxes.push(B(-15.8, 5.7, -13.8, 7.1, 0.14, '#eef2f0', 1.38));
  boxes.push(B(-12.72, 5.85, -12.64, 6.95, 0.28, '#d4dade', 0.42)); // grade frontal cromada
  boxes.push(B(-12.72, 5.62, -12.64, 5.82, 0.2, '#f5f0dc', 0.62));  // farol norte
  boxes.push(B(-12.72, 6.98, -12.64, 7.18, 0.2, '#f5f0dc', 0.62));  // farol sul
  for (const x of [-16.0, -13.6]) {
    boxes.push(B(x - 0.35, 5.52, x + 0.35, 5.8, 0.55, '#222428', 0));
    boxes.push(B(x - 0.35, 7.0, x + 0.35, 7.28, 0.55, '#222428', 0));
  }

  rotBoxes(_gcarStart, boxes.length, PIV_GREEN[0], PIV_GREEN[1], RY_GREEN, OFF_GREEN[0], OFF_GREEN[1]);

  const _signStart = boxes.length;
  // [placa-nuketown] Placa Welcome to Nuketown ao Norte da Casa Verde (3,2 × 0,8 × 3,4 m)
  boxes.push(B(-13.8, -14.6, -10.6, -13.8, 1.0, '#8c857b', 0));
  boxes.push(B(-13.7, -14.5, -10.7, -13.9, 2.4, '#c44536', 1.0));

  // v137: placa movida para a barreira baixa marcada pela linha verde (centro da barreira), alinhada a ela.
  rotBoxes(_signStart, boxes.length, -12.2, -14.2, 34.3 * DEG, -0.6 + 7.29 + 0.72, 0.2 + 9.30 + 1.06);

  const _midCrateStart = boxes.length;
  // [barreira-rua-oeste] Mureta baixa entre Casa Verde e caminhão
  boxes.push(B(-6.9, -5.0, -3.5, -4.2, 1.3, '#9ea7aa'));
  rotBoxes(_midCrateStart, boxes.length, -5.2, -4.6, 34.3 * DEG, -0.3, -0.1);

  const _nyWallStart = boxes.length;
  // [mureta-norte-amarela] Cobertura norte da Garagem Amarela
  boxes.push(B(11.5, -15.1, 14.5, -14.5, 1.8, '#a89882'));

  rotBoxes(_nyWallStart, boxes.length, 13, -14.8, RY_YELLOW, 0, 0.4);

  // ---------- 5) Pátio Verde (Oeste, -X) ----------
  const _bunkerStart = boxes.length;
  // [bunker-verde] Bunker de concreto TRAPEZOIDAL com paredes inclinadas (7,8 × 4,5 × 2,4 m) — Frame #15!
  boxes.push(B(-44.2, -11.45, -38.8, -6.95, 2.4, '#a8a69e', 0)); // núcleo central (5,4 × 4,5 × 2,4 m)
  boxes.push(R(-45.4, -11.45, -44.2, -6.95, 0, 2.4, 'x', 1, '#a8a69e')); // parede lateral oeste inclinada (cunha)
  boxes.push(R(-38.8, -11.45, -37.6, -6.95, 0, 2.4, 'x', -1, '#a8a69e')); // parede lateral leste inclinada (cunha)
  // Porta metálica cinza-aço com moldura escura e maçaneta (Frame #15)
  boxes.push(B(-42.55, -7.0, -40.45, -6.9, 1.98, '#3b4147', 0.08));
  boxes.push(B(-42.42, -6.94, -40.58, -6.86, 1.82, '#6c747c', 0.16));
  // Respiros metálicos no topo do bunker (Frame #15)
  boxes.push(B(-40.2, -9.4, -39.6, -8.8, 0.52, '#8d969e', 2.4));
  boxes.push(B(-40.38, -9.58, -39.42, -8.62, 0.24, '#a7b0b8', 2.92));
  boxes.push(B(-43.4, -9.4, -43.05, -9.05, 0.34, '#8d969e', 2.4));

  // [escotilha-bunker] Lona de piquenique listrada amarelo-mostarda e verde com borda laranja fina (Frame #15)
  boxes.push(B(-42.2, -4.2, -42.14, -1.4, 0.06, '#d97a2b', 0));   // borda laranja fina oeste
  boxes.push(B(-39.51, -4.2, -39.45, -1.4, 0.06, '#d97a2b', 0));  // borda laranja fina leste
  for (let i = 0; i < 5; i++) {
    const x0 = -42.14 + i * 0.526;
    boxes.push(B(x0, -4.2, x0 + 0.526, -1.4, 0.06, i % 2 === 0 ? '#e6cc55' : '#62a866', 0));
  }
  // Pratos brancos e tigela escura sobre a lona de piquenique (Frame #15)
  boxes.push(B(-41.55, -2.95, -41.25, -2.65, 0.04, '#f0f2f4', 0.06));
  boxes.push(B(-40.25, -3.55, -39.95, -3.25, 0.04, '#f0f2f4', 0.06));
  boxes.push(B(-39.95, -2.35, -39.65, -2.05, 0.04, '#f0f2f4', 0.06));
  boxes.push(B(-41.05, -2.65, -40.55, -2.15, 0.11, '#584b40', 0.06));
  rotBoxes(_bunkerStart, boxes.length, -41.5, -9.2, RY_GREEN, 0.13, 0.26);

  // Cipreste verde esguio à esquerda do bunker, DENTRO da cerca branca oeste (Frame #15)
  boxes.push(B(-45.45, -8.35, -45.15, -8.05, 0.7, '#5a432d', 0));
  boxes.push(B(-45.9, -8.8, -44.7, -7.6, 1.8, '#2f592c', 0.65));
  boxes.push(B(-45.75, -8.65, -44.85, -7.75, 1.4, '#366532', 2.45));
  boxes.push(B(-45.6, -8.5, -45.0, -7.9, 1.1, '#3d7038', 3.85));
  boxes.push(B(-45.45, -8.35, -45.15, -8.05, 0.65, '#43793e', 4.95));

  // Torre de rádio/relógio treliçada fora do perímetro norte (z=-24.0, atrás e à esquerda do bunker — Frame #15, sem alterar 100 × 44 m)
  {
    const tx = -62.2, tz = -19.5;
    const levels = [
      { y0: 0.0,  y1: 3.8,  hw: 2.95 },
      { y0: 3.8,  y1: 7.4,  hw: 2.55 },
      { y0: 7.4,  y1: 10.8, hw: 2.18 },
      { y0: 10.8, y1: 14.0, hw: 1.84 },
      { y0: 14.0, y1: 17.0, hw: 1.52 },
      { y0: 17.0, y1: 19.8, hw: 1.24 },
      { y0: 19.8, y1: 21.8, hw: 1.02 },
    ];
    for (const lv of levels) {
      const h = lv.y1 - lv.y0;
      const hw = lv.hw;
      // 4 montantes de canto
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          boxes.push(B(tx + sx * hw - 0.11, tz + sz * hw - 0.11, tx + sx * hw + 0.11, tz + sz * hw + 0.11, h, '#485058', lv.y0));
        }
      }
      // 4 travessas horizontais no topo de cada módulo
      boxes.push(B(tx - hw, tz + hw - 0.08, tx + hw, tz + hw + 0.08, 0.14, '#565f68', lv.y1 - 0.14));
      boxes.push(B(tx - hw, tz - hw - 0.08, tx + hw, tz - hw + 0.08, 0.14, '#565f68', lv.y1 - 0.14));
      boxes.push(B(tx - hw - 0.08, tz - hw, tx - hw + 0.08, tz + hw, 0.14, '#565f68', lv.y1 - 0.14));
      boxes.push(B(tx + hw - 0.08, tz - hw, tx + hw + 0.08, tz + hw, 0.14, '#565f68', lv.y1 - 0.14));
      // Contraventamento em X nas faces sul (+Z) e leste (+X)
      for (let s = 0; s < 5; s++) {
        const f = (s + 0.5) / 5;
        const py = lv.y0 + f * h;
        const dx1 = -hw + f * (2 * hw);
        const dx2 = hw - f * (2 * hw);
        boxes.push(B(tx + dx1 - 0.26, tz + hw - 0.06, tx + dx1 + 0.26, tz + hw + 0.06, 0.12, '#5a636c', py));
        boxes.push(B(tx + dx2 - 0.26, tz + hw - 0.06, tx + dx2 + 0.26, tz + hw + 0.06, 0.12, '#5a636c', py));
        boxes.push(B(tx + hw - 0.06, tz + dx1 - 0.26, tx + hw + 0.06, tz + dx1 + 0.26, 0.12, '#5a636c', py));
        boxes.push(B(tx + hw - 0.06, tz + dx2 - 0.26, tx + hw + 0.06, tz + dx2 + 0.26, 0.12, '#5a636c', py));
      }
    }
    // Mostrador grande do relógio no topo da torre (próximo ao topo do quadro, como no vídeo)
    const cy = 22.8;
    boxes.push(B(tx - 1.55, tz - 0.35, tx + 1.55, tz + 0.35, 4.3, '#3c434a', cy - 2.15));
    boxes.push(B(tx - 2.15, tz - 0.35, tx + 2.15, tz + 0.35, 3.1, '#3c434a', cy - 1.55));
    boxes.push(B(tx - 1.35, tz + 0.33, tx + 1.35, tz + 0.44, 3.8, '#e8ebee', cy - 1.9));
    boxes.push(B(tx - 1.9,  tz + 0.33, tx + 1.9,  tz + 0.44, 2.7, '#e8ebee', cy - 1.35));
    // Ponteiros escuros no mostrador
    boxes.push(B(tx - 0.09, tz + 0.43, tx + 0.09, tz + 0.50, 1.45, '#252a30', cy - 0.08));
    boxes.push(B(tx - 0.08, tz + 0.43, tx + 1.15, tz + 0.50, 0.16, '#252a30', cy - 0.08));
  }
  // Poste alto com cruzetas na extrema esquerda atrás da cerca oeste (fora do perímetro jogável — Frame #15)
  boxes.push(B(-51.62, -3.52, -51.34, -3.24, 13.5, '#5d5145', 0));
  boxes.push(B(-51.56, -4.45, -51.40, -2.31, 0.16, '#52473c', 9.2));
  boxes.push(B(-51.56, -4.25, -51.40, -2.51, 0.15, '#52473c', 7.9));
  boxes.push(B(-51.55, -4.35, -51.41, -4.21, 0.18, '#cfd6dc', 9.36));
  boxes.push(B(-51.55, -2.55, -51.41, -2.41, 0.18, '#cfd6dc', 9.36));

  const _gnShedStart = boxes.length;
  // [galpao-norte-verde] Abrigo norte Pátio Verde (3,8 × 3,2 × 2,4 m)
  boxes.push(B(-33.2, -18.8, -29.4, -15.6, 2.4, '#8c9a9e'));
  rotBoxes(_gnShedStart, boxes.length, -31.3, -17.2, RY_GREEN, -0.34, 0.55);

  const _gsShedStart = boxes.length;
  // [galpao-sul-verde] Galpão sul Pátio Verde (5,2 × 5,0 × 2,8 m)
  boxes.push(B(-37.6, 5.2, -32.4, 10.2, 2.8, '#5ca675'));
  rotBoxes(_gsShedStart, boxes.length, -35, 7.7, -19.0 * DEG, 0.55, -2.85);

  const _gFenceStart = boxes.length;
  // [cerca-interna-verde] Cerca de estacas brancas à esquerda do Bunker (5,8 m, h=2,0 m — Frame #15)
  boxes.push(B(-43.32, -4.1, -43.18, 1.7, 0.12, '#dfe6ea', 0.45)); // travessa inferior
  boxes.push(B(-43.32, -4.1, -43.18, 1.7, 0.12, '#dfe6ea', 1.48)); // travessa superior
  for (let i = 0; i < 20; i++) {
    const pz = -4.02 + i * 0.295;
    boxes.push(B(-43.28, pz, -43.14, pz + 0.16, 1.98, '#edf1f3', 0)); // estaca branca individual
  }

  rotBoxes(_gFenceStart, boxes.length, -43.2, -1.2, RY_GREEN, -2.2, -0.4);

  // ---------- 6) Pátio Amarelo (Leste, +X) ----------
  const _ynShedStart = boxes.length;
  // [galpao-amarelo] Galpão Amarelo norte (4,6 × 4,2 × 3,0 m) — Frame #2
  boxes.push(B(27.0, -17.9, 31.6, -13.7, 2.85, '#e2ca78'));
  boxes.push(B(26.85, -18.05, 31.75, -13.55, 0.2, '#b8823c', 2.85));
  boxes.push(B(28.3, -13.72, 30.3, -13.62, 2.2, '#c8954a', 0));
  rotBoxes(_ynShedStart, boxes.length, 29.3, -15.8, RY_YELLOW, -0.03, 0.52);

  const _yneCrateStart = boxes.length;
  // [cobertura-ne-amarela] Cobertura nordeste (3,0 × 2,0 × 2,2 m)
  boxes.push(B(34.2, -17.2, 37.2, -15.2, 2.2, '#a89882'));
  rotBoxes(_yneCrateStart, boxes.length, 35.7, -16.2, -39.8 * DEG, 3.63, -0.26);

  const _yHedgeStart = boxes.length;
  // [cerca-viva-amarela] Sebe alta margeando o lado direito do Pátio Amarelo (Frame #1)
  boxes.push(B(31.5, -5.65, 41.2, -4.75, 2.55, '#477538'));
  rotBoxes(_yHedgeStart, boxes.length, 36.35, -5.2, RY_YELLOW, -1.5, 1.4);

  const _yeShedStart = boxes.length;
  // [mureta-leste-amarela] Abrigo leste Pátio Amarelo (4,0 × 1,6 × 2,2 m)
  boxes.push(B(38.3, -7.8, 42.3, -6.2, 2.2, '#c7b28a'));
  rotBoxes(_yeShedStart, boxes.length, 40.3, -7, 16.9 * DEG, 3.65, -1.11);

  const _ysShedStart = boxes.length;
  // [abrigo-sul-amarelo] Sebe baixa ao sul do Pátio Amarelo, liberando vista do deck (Frame #1)
  boxes.push(B(34.5, 8.2, 37.5, 11.4, 1.65, '#3f6e33'));

  rotBoxes(_ysShedStart, boxes.length, 36, 9.8, 16.0 * DEG, 0.36, -3.56);

  // ---------- 7) Piso visual (decals sem colisão: asfalto, calçadas, pisos internos e deck) ----------
  const props = [
    // Dobras verticais suaves das cortinas contínuas das duas janelas do térreo da Casa Amarela (sem contorno preto — Frame #5)
    ...(() => {
      const out = [];
      const rng = (n) => {
        const s = Math.sin(n * 97.3 + 211.9) * 43758.5453;
        return s - Math.floor(s);
      };
      let seed = 137;
      const addFolds = (xFace, xCrease, xGlass, spans) => {
        for (const [za, zb] of spans) {
          let z = za;
          let idx = 0;
          while (z < zb - 0.015) {
            const w = Math.min(zb - z, 0.055 + rng(seed++) * 0.04);
            const isShade = idx % 2 === 1;
            const col = isShade ? (rng(seed++) > 0.5 ? '#a39780' : '#b2a690') : '#f6f2e6';
            const op  = isShade ? (0.18 + rng(seed++) * 0.12) : (0.24 + rng(seed++) * 0.12);
            out.push({
              t: 'pane', axis: 'z', x: xFace,
              z0: Number(z.toFixed(4)), z1: Number((z + w).toFixed(4)),
              y: 1.68, h: 1.24, c: col, o: Number(op.toFixed(2))
            });
            if (isShade && w > 0.04) {
              out.push({
                t: 'pane', axis: 'z', x: xCrease,
                z0: Number((z + w * 0.25).toFixed(4)), z1: Number((z + w * 0.68).toFixed(4)),
                y: 1.68, h: 1.24, c: '#867a66', o: 0.13
              });
            }
            z += w;
            idx++;
          }
          // Sombra muito sutil sob a travessa superior (sem criar faixa escura)
          out.push({ t: 'pane', axis: 'z', x: xCrease - 0.002, z0: za, z1: zb, y: 2.24, h: 0.12, c: '#6e624f', o: 0.14 });
          // Véu sutil de vidro contínuo na frente da cortina
          out.push({ t: 'pane', axis: 'z', x: xGlass, z0: za, z1: zb, y: 1.68, h: 1.24, c: '#d0dee8', o: 0.08 });
        }
      };
      // Janela esquerda do térreo (vão único contínuo: 0.82..1.50, atrás da travessa horizontal baixa)
      addFolds(12.815, 12.813, 12.785, [[0.82, 1.50]]);
      // Janela estreita do térreo (vão 2.00..2.40, atrás da moldura x=12.56..12.66)
      addFolds(12.616, 12.614, 12.605, [[2.00, 2.40]]);
      return out;
    })(),
    // Juntas verticais discretas das tábuas do térreo da Casa Amarela (passo 0,24 m, sem contorno preto — Frame #5)
    ...(() => {
      const out = [];
      const xSeam = 12.627; // logo à frente da face -X das tábuas (x = 12.63)
      const pushSeamSpan = (z, y0, y1, op) => {
        if (y1 - y0 < 0.06) return;
        out.push({
          t: 'pane', axis: 'z', x: xSeam,
          z0: Number((z - 0.008).toFixed(4)), z1: Number((z + 0.008).toFixed(4)),
          y: Number(((y0 + y1) * 0.5).toFixed(3)), h: Number((y1 - y0).toFixed(3)),
          c: '#595026', o: op
        });
      };
      let idx = 0;
      for (let z = -1.12; z < 7.22; z += 0.24, idx++) {
        const zSeam = z + 0.23;
        const inWideWin = zSeam > 0.72 && zSeam < 1.62;
        const inNarrowWin = zSeam > 1.92 && zSeam < 2.48;
        const inDoor = zSeam > 3.15 && zSeam < 4.75;
        if (zSeam < 7.24) {
          if (inWideWin || inNarrowWin) {
            pushSeamSpan(zSeam, 0.76, 0.98, 0.28);
            pushSeamSpan(zSeam, 2.38, 3.34, 0.34);
          } else if (inDoor) {
            pushSeamSpan(zSeam, 2.40, 3.34, 0.34);
          } else {
            pushSeamSpan(zSeam, 0.76, 1.68, 0.26);
            pushSeamSpan(zSeam, 1.68, 3.34, 0.34);
          }
        }
        // Variação muito sutil de tom em tábuas alternadas (mantém leitura de tábua de madeira sem listras fortes)
        if (idx % 2 === 1) {
          const za = z, zb = Math.min(z + 0.23, 7.24);
          const mid = (za + zb) * 0.5;
          const mWide = mid > 0.72 && mid < 1.62;
          const mNarrow = mid > 1.92 && mid < 2.48;
          const mDoor = mid > 3.15 && mid < 4.75;
          const pushTint = (y0, y1) => {
            if (y1 - y0 < 0.08) return;
            out.push({
              t: 'pane', axis: 'z', x: 12.6285,
              z0: Number(za.toFixed(3)), z1: Number(zb.toFixed(3)),
              y: Number(((y0 + y1) * 0.5).toFixed(3)), h: Number((y1 - y0).toFixed(3)),
              c: '#7a7032', o: 0.07
            });
          };
          if (mWide || mNarrow) { pushTint(0.76, 0.98); pushTint(2.38, 3.34); }
          else if (mDoor) { pushTint(2.40, 3.34); }
          else { pushTint(0.76, 3.34); }
        }
      }
      return out;
    })(),
    // Brilho claro suave (sem contorno preto) no encosto e assento das duas cadeiras brancas para manter o plástico branco vivo sob a sombra da marquise (Frame #5)
    ...(() => {
      const out = [];
      for (const [zc, hasYellow] of [[5.52, true], [6.40, false]]) {
        const xFace = 11.12 + 0.60 - 0.046; // logo à frente da face -X do encosto (bx0 = x1 - 0.044)
        // Corpo principal do encosto (100% contido dentro da largura do encosto)
        out.push({ t: 'pane', axis: 'z', x: Number(xFace.toFixed(4)), z0: Number((zc - 0.278).toFixed(3)), z1: Number((zc + 0.278).toFixed(3)), y: 0.725, h: 0.46, c: '#ffffff', o: 0.46 });
        // Coroa superior do encosto (100% contida dentro da faixa central z0+0.155..z1-0.155)
        out.push({ t: 'pane', axis: 'z', x: Number((xFace - 0.0005).toFixed(4)), z0: Number((zc - 0.155).toFixed(3)), z1: Number((zc + 0.155).toFixed(3)), y: 1.022, h: 0.125, c: '#ffffff', o: 0.46 });
        // Brilho no assento branco (na cadeira direita sem almofada amarela)
        if (!hasYellow) {
          out.push({ t: 'pane', axis: 'y', x0: 11.16, x1: 11.68, z0: Number((zc - 0.27).toFixed(3)), z1: Number((zc + 0.27).toFixed(3)), y: 0.490, c: '#ffffff', o: 0.44 });
        }
      }
      return out;
    })(),
    // Moita da direita da varanda da Casa Amarela (atrás das cadeiras brancas): folhagem densa, arredondada e irregular sem blocos retos (Frame #5)
    ...(() => {
      const out = [];
      const rng = (n) => {
        const s = Math.sin(n * 139.3 + 271.9) * 43758.5453;
        return s - Math.floor(s);
      };
      let seed = 521;
      // Verdes-oliva naturais um pouco mais fechados/densos (como no vídeo, sem pontas excessivamente amareladas)
      const greens = [
        '#293e18', // 0 sombra funda
        '#314a1d', // 1 verde-musgo escuro
        '#3a5722', // 2 oliva escuro
        '#436427', // 3 oliva médio-escuro
        '#4d722d', // 4 oliva médio
        '#577f33', // 5 folhagem média-clara
        '#628c39', // 6 folhagem iluminada
        '#6d9840', // 7 destaque suave
      ];

      // Núcleo interno denso em dois lobos arredondados (x: 11.84..12.60, z: 4.86..5.92, h≈1.42)
      out.push({ t: 'dome', x: 12.24, z: 5.18, y: 0, r: 0.25, h: 1.02, c: '#2d441a', cap: '#436427' }); // lobo esquerdo (perto da porta, z>=4.93)
      out.push({ t: 'dome', x: 12.26, z: 5.62, y: 0, r: 0.26, h: 1.12, c: '#2a4018', cap: '#406025' }); // lobo direito (mais alto atrás da cadeira)
      out.push({ t: 'dome', x: 12.30, z: 5.40, y: 0, r: 0.21, h: 1.06, c: '#283d17', cap: '#3b5822' }); // ligação central

      const populateLobe = (cx, cz, rxBase, rzBase, hMax, zMinLim, zMaxLim) => {
        const layers = Math.round(hMax / 0.13);
        for (let li = 0; li <= layers; li++) {
          const t = li / layers;
          const yBase = t * (hMax - 0.14);
          const taper = t < 0.12
            ? 0.90 + (t / 0.12) * 0.10
            : t > 0.62
              ? Math.max(0.28, Math.cos(((t - 0.62) / 0.38) * (Math.PI * 0.45)))
              : 1.0 + Math.sin(t * Math.PI * 3) * 0.04;
          const rx = rxBase * taper;
          const rz = rzBase * taper;
          const count = t > 0.84 ? 3 : 6;
          for (let k = 0; k < count; k++) {
            const frac = count === 1 ? 0.5 : k / (count - 1);
            const ang = (Math.PI * 0.40) + frac * (Math.PI * 1.20) + (rng(seed++) - 0.5) * 0.26;
            const radial = 0.72 + rng(seed++) * 0.32;
            const r = 0.080 + rng(seed++) * 0.056;
            const h = 0.050 + rng(seed++) * 0.068;
            // Limites rígidos: x >= 11.82 (atrás das cadeiras em x1=11.72), z ∈ [4.86..5.96] (sem invadir porta nem painel marrom)
            const px = Math.max(11.82 + r * 0.5, Math.min(12.56, cx + Math.cos(ang) * rx * radial));
            const pz = Math.max(zMinLim + r, Math.min(zMaxLim - r, cz + Math.sin(ang) * rz * radial));
            const py = Math.max(0, Math.min(hMax - h - r * 0.9, yBase + (rng(seed++) - 0.5) * 0.06));
            const frontFactor = Math.max(0, -Math.cos(ang));
            const lightScore = t * 0.46 + frontFactor * 0.32 + rng(seed++) * 0.32;
            const capIdx = Math.max(2, Math.min(greens.length - 1, Math.floor(lightScore * greens.length)));
            const bodyIdx = Math.max(0, capIdx - (rng(seed++) > 0.45 ? 2 : 1));
            out.push({
              t: 'tank',
              x: Number(px.toFixed(3)),
              z: Number(pz.toFixed(3)),
              y: Number(py.toFixed(3)),
              r: Number(r.toFixed(3)),
              h: Number(h.toFixed(3)),
              c: greens[bodyIdx],
              cap: greens[capIdx],
            });
          }
        }
        // Tufos irregulares menores no topo arredondado
        for (let k = 0; k < 5; k++) {
          const r = 0.072 + rng(seed++) * 0.044;
          const h = 0.042 + rng(seed++) * 0.052;
          const px = Math.max(11.86, Math.min(12.52, cx - 0.05 + (rng(seed++) - 0.5) * rxBase * 0.95));
          const pz = Math.max(zMinLim + r, Math.min(zMaxLim - r, cz + (rng(seed++) - 0.5) * rzBase * 1.15));
          const py = Math.min(hMax - h - r * 0.92, hMax - 0.20 + rng(seed++) * 0.09);
          const capIdx = 4 + Math.floor(rng(seed++) * 4);
          out.push({
            t: 'tank',
            x: Number(px.toFixed(3)),
            z: Number(pz.toFixed(3)),
            y: Number(py.toFixed(3)),
            r: Number(r.toFixed(3)),
            h: Number(h.toFixed(3)),
            c: greens[Math.max(0, capIdx - 2)],
            cap: greens[capIdx],
          });
        }
      };

      populateLobe(12.22, 5.18, 0.25, 0.28, 1.38, 4.86, 5.54);
      populateLobe(12.24, 5.62, 0.26, 0.29, 1.46, 5.26, 5.96);

      return out;
    })(),
    // Moita alta da esquerda na frente da Casa Amarela: dois lobos arredondados e cheios de tufos irregulares de folhagem (sem blocos retos — Frame #5)
    ...(() => {
      const out = [];
      const rng = (n) => {
        const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
        return s - Math.floor(s);
      };
      let seed = 109;
      const greens = [
        '#30461a', // 0 sombra funda
        '#39521f', // 1 musgo escuro
        '#436024', // 2 oliva escuro
        '#4d6e2a', // 3 oliva médio-escuro
        '#577b2f', // 4 oliva médio
        '#628835', // 5 folhagem média-clara
        '#6d953b', // 6 folhagem iluminada
        '#78a242', // 7 ponta clara
        '#84af49', // 8 destaque solar
      ];

      // Núcleo interno denso em dois lobos arredondados (elimina qualquer fresta para a parede amarela)
      out.push({ t: 'dome', x: 12.26, z: 1.98, y: 0, r: 0.24, h: 1.24, c: '#364d1d', cap: '#4c6c29' }); // lobo esquerdo (frente da janela estreita)
      out.push({ t: 'dome', x: 12.26, z: 2.58, y: 0, r: 0.27, h: 1.46, c: '#33491c', cap: '#4a6928' }); // lobo direito (mais alto, abaixo da luminária)
      out.push({ t: 'dome', x: 12.32, z: 2.27, y: 0, r: 0.19, h: 1.26, c: '#2f4419', cap: '#425e23' }); // ligação central recuada (preserva vinco suave)

      // Helper: cobre um lobo orgânico com anéis irregulares de tufos arredondados (tank com corpo curto + cúpula esférica limpa)
      const populateLobe = (cx, cz, rxBase, rzBase, hMax, zMinLim, zMaxLim) => {
        const layers = Math.round(hMax / 0.13);
        for (let li = 0; li <= layers; li++) {
          const t = li / layers; // 0 na base .. 1 no topo
          const yBase = t * (hMax - 0.15);
          // Perfil ovalado: leve arredondamento na base e afinamento suave em cúpula no terço superior
          const taper = t < 0.10
            ? 0.90 + (t / 0.10) * 0.10
            : t > 0.68
              ? Math.max(0.28, Math.cos(((t - 0.68) / 0.32) * (Math.PI * 0.44)))
              : 1.0 + Math.sin(t * Math.PI * 3) * 0.04;
          const rx = rxBase * taper;
          const rz = rzBase * taper;

          // Ângulos voltados para frente (-X) e laterais (-Z / +Z), sem desperdiçar atrás da parede (+X)
          const count = t > 0.86 ? 3 : 6;
          for (let k = 0; k < count; k++) {
            const frac = count === 1 ? 0.5 : k / (count - 1);
            // ang = PI é frente pura (-X); PI/2 é +Z; 3*PI/2 é -Z
            const ang = (Math.PI * 0.42) + frac * (Math.PI * 1.16) + (rng(seed++) - 0.5) * 0.24;
            const radial = 0.72 + rng(seed++) * 0.34;
            const r = 0.085 + rng(seed++) * 0.062;
            const h = 0.055 + rng(seed++) * 0.075;
            let px = cx + Math.cos(ang) * rx * radial;
            let pz = cz + Math.sin(ang) * rz * radial;
            // Respeita limites seguros (não invade janela larga nem moldura da porta)
            px = Math.max(11.86 + r * 0.5, Math.min(12.56, px));
            pz = Math.max(zMinLim + r, Math.min(zMaxLim - r, pz));
            const py = Math.max(0, Math.min(hMax - h - r * 0.9, yBase + (rng(seed++) - 0.5) * 0.07));

            // Luz natural: mais claro na frente (-X) e no alto, mais escuro embaixo e nas reentrâncias
            const frontFactor = Math.max(0, -Math.cos(ang)); // 1 na frente, 0 nos lados
            const lightScore = t * 0.48 + frontFactor * 0.34 + rng(seed++) * 0.32;
            const capIdx = Math.max(2, Math.min(greens.length - 1, Math.floor(lightScore * greens.length)));
            const bodyIdx = Math.max(0, capIdx - (rng(seed++) > 0.45 ? 2 : 1));
            out.push({
              t: 'tank',
              x: Number(px.toFixed(3)),
              z: Number(pz.toFixed(3)),
              y: Number(py.toFixed(3)),
              r: Number(r.toFixed(3)),
              h: Number(h.toFixed(3)),
              c: greens[bodyIdx],
              cap: greens[capIdx],
            });
          }
        }
        // Coroamento irregular de raminhos/tufinhos menores no topo arredondado (quebra qualquer topo reto)
        for (let k = 0; k < 5; k++) {
          const r = 0.075 + rng(seed++) * 0.048;
          const h = 0.045 + rng(seed++) * 0.055;
          const px = cx - 0.06 + (rng(seed++) - 0.5) * rxBase * 0.95;
          const pz = Math.max(zMinLim + r, Math.min(zMaxLim - r, cz + (rng(seed++) - 0.5) * rzBase * 1.15));
          const py = Math.min(hMax - h - r * 0.92, hMax - 0.22 + rng(seed++) * 0.10);
          const capIdx = 5 + Math.floor(rng(seed++) * 4);
          out.push({
            t: 'tank',
            x: Number(px.toFixed(3)),
            z: Number(pz.toFixed(3)),
            y: Number(py.toFixed(3)),
            r: Number(r.toFixed(3)),
            h: Number(h.toFixed(3)),
            c: greens[capIdx - 2],
            cap: greens[capIdx],
          });
        }
      };

      // Lobo esquerdo (frente da janela estreita: z ≈ 1.65..2.32, altura até ~1.69)
      populateLobe(12.22, 1.98, 0.26, 0.27, 1.69, 1.64, 2.34);
      // Lobo direito (mais alto até perto da luminária: z ≈ 2.24..2.94, altura até ~1.93, abaixo da luminária em y=2.05 e livre da porta em z=3.06)
      populateLobe(12.22, 2.58, 0.28, 0.29, 1.93, 2.22, 2.95);

      return out;
    })(),
    // Dobras suaves e finas da cortina + reflexo leve e irregular de folhagem no vidro da janela esquerda do 2º andar (sem contorno preto — Frame #5)
    ...(() => {
      const out = [];
      const rng = (n) => {
        const s = Math.sin(n * 89.3 + 173.7) * 43758.5453;
        return s - Math.floor(s);
      };
      let seed = 71;
      // Dobras verticais suaves em tecido contínuo nos 3 vãos, subindo até a travessa superior (y = 4.48..6.10)
      for (const [za, zb] of [[0.04, 0.74], [0.82, 1.54], [1.62, 2.32]]) {
        let z = za;
        let idx = 0;
        while (z < zb - 0.015) {
          const w = Math.min(zb - z, 0.055 + rng(seed++) * 0.045);
          const isShade = idx % 2 === 1;
          const col = isShade ? (rng(seed++) > 0.5 ? '#9e8f76' : '#afa088') : '#faf6eb';
          const op  = isShade ? (0.20 + rng(seed++) * 0.14) : (0.28 + rng(seed++) * 0.14);
          out.push({ t: 'pane', axis: 'z', x: 12.815, z0: z, z1: z + w, y: 5.29, h: 1.62, c: col, o: Number(op.toFixed(2)) });
          // Vinco mais fino dentro da dobra sombreada para suavizar o volume do tecido
          if (isShade && w > 0.04) {
            out.push({ t: 'pane', axis: 'z', x: 12.813, z0: z + w * 0.25, z1: z + w * 0.65, y: 5.29, h: 1.62, c: '#7d6f5a', o: 0.16 });
          }
          z += w;
          idx++;
        }
      }
      // Sombra muito sutil sob a travessa superior (profundidade leve do interior sem criar faixa escura)
      out.push({ t: 'pane', axis: 'z', x: 12.810, z0: 0.04, z1: 2.32, y: 6.00, h: 0.20, c: '#6d5e4a', o: 0.16 });
      // Véu sutil de vidro contínuo na frente da cortina
      out.push({ t: 'pane', axis: 'z', x: 12.785, z0: 0.04, z1: 2.32, y: 5.29, h: 1.62, c: '#cadce8', o: 0.09 });
      // Reflexo leve e irregular de folhagem/árvore e céu sobre o vidro (mais presente na folha direita e topo central, como no vídeo)
      const foliageSpots = [
        // Folha direita (z = 1.64..2.30): reflexo moteado de copa de árvore + frestas claras de céu
        [1.68, 1.84, 5.76, 0.22, '#e8f3fa', 0.24],
        [1.82, 1.98, 5.90, 0.18, '#f0f7fc', 0.26],
        [1.96, 2.14, 5.72, 0.24, '#62735f', 0.20],
        [2.10, 2.28, 5.84, 0.20, '#e6f2fa', 0.22],
        [1.72, 1.90, 5.52, 0.24, '#6b7d67', 0.19],
        [1.88, 2.08, 5.42, 0.22, '#dfeef8', 0.22],
        [2.04, 2.26, 5.50, 0.26, '#5c6d59', 0.21],
        [1.66, 1.82, 5.22, 0.20, '#e2eff8', 0.18],
        [1.84, 2.04, 5.14, 0.22, '#697a66', 0.18],
        [2.06, 2.26, 5.18, 0.18, '#dcebf6', 0.20],
        [1.76, 1.96, 4.74, 0.20, '#62735f', 0.16],
        [2.02, 2.22, 4.66, 0.18, '#d8e8f4', 0.16],
        // Folha central (z = 0.84..1.52): toque sutil no vidro superior e lateral direita
        [1.24, 1.46, 5.88, 0.18, '#e6f2fa', 0.20],
        [0.92, 1.16, 5.84, 0.16, '#647560', 0.15],
        [1.30, 1.50, 5.36, 0.22, '#6b7c68', 0.14],
        [1.06, 1.28, 5.18, 0.20, '#e4f0f8', 0.15],
        // Folha esquerda (z = 0.06..0.72): reflexo bem suave no terço superior
        [0.14, 0.36, 5.82, 0.20, '#647560', 0.14],
        [0.34, 0.58, 5.66, 0.22, '#e2eff8', 0.16],
        [0.48, 0.68, 5.34, 0.20, '#687965', 0.13],
      ];
      for (let i = 0; i < foliageSpots.length; i++) {
        const [z0, z1, y, h, c, o] = foliageSpots[i];
        out.push({ t: 'pane', axis: 'z', x: Number((12.780 - i * 0.0004).toFixed(4)), z0, z1, y, h, c, o });
      }
      return out;
    })(),
    // Reflexo claro e suave de céu e nuvens no vidro da janela larga direita do 2º andar (manchas contínuas em camadas de baixa opacidade, sem pontilhado e sem retângulos duros — Frame #5)
    ...(() => {
      const out = [];
      let idx = 0;
      const zMin = 4.41, zMax = 6.27, yMin = 4.49, yMax = 6.09;
      const pushSoft = (cz, cy, w, h, c, o) => {
        const z0 = Math.max(zMin, cz - w * 0.5);
        const z1 = Math.min(zMax, cz + w * 0.5);
        const y0 = Math.max(yMin, cy - h * 0.5);
        const y1 = Math.min(yMax, cy + h * 0.5);
        if (z1 - z0 < 0.05 || y1 - y0 < 0.05) return;
        const x = Number((12.776 - (idx++) * 0.00018).toFixed(5));
        out.push({
          t: 'pane', axis: 'z', x,
          z0: Number(z0.toFixed(3)), z1: Number(z1.toFixed(3)),
          y: Number(((y0 + y1) * 0.5).toFixed(3)), h: Number((y1 - y0).toFixed(3)),
          c, o: Number(o.toFixed(2))
        });
      };

      // Helper: gera uma mancha orgânica contínua em 4 camadas concêntricas levemente deslocadas (degradê macio sem borda dura nem pontilhado)
      const pushBlob = (cz, cy, w, h, cOuter, cInner, oLayer, dz, dy) => {
        pushSoft(cz,            cy,            w,        h,        cOuter, oLayer * 0.75);
        pushSoft(cz + dz,       cy + dy,       w * 0.80, h * 0.82, cOuter, oLayer * 0.90);
        pushSoft(cz - dz * 0.7, cy + dy * 0.5, w * 0.62, h * 0.64, cInner, oLayer);
        pushSoft(cz + dz * 0.4, cy - dy * 0.6, w * 0.42, h * 0.44, cInner, oLayer * 1.05);
      };

      // 1) Sombra muito sutil e difusa na metade inferior-direita (cinza-azulado suave, nunca escuro)
      pushBlob(5.78, 4.86, 0.98, 0.72, '#738796', '#697c8a', 0.09, -0.05,  0.04);
      pushBlob(5.32, 4.78, 0.78, 0.54, '#798e9d', '#708493', 0.07,  0.04, -0.03);

      // 2) Brilho suave contínuo de nuvem no canto superior-esquerdo (como no vídeo)
      pushBlob(4.64, 5.84, 0.62, 0.50, '#dcebf6', '#f7fbff', 0.14,  0.04, -0.03);
      pushBlob(4.56, 5.92, 0.38, 0.32, '#eef6fc', '#ffffff', 0.15, -0.02,  0.02);

      // 3) Faixa contínua e macia de nuvens claras atravessando o alto do vidro
      pushBlob(5.06, 5.74, 0.76, 0.48, '#cce0ee', '#e6f1f9', 0.10,  0.05,  0.03);
      pushBlob(5.52, 5.62, 0.74, 0.46, '#c4d9e8', '#dfecf6', 0.09, -0.04,  0.03);
      pushBlob(5.90, 5.56, 0.58, 0.38, '#bdd3e3', '#d4e4f0', 0.08, -0.03, -0.02);

      // 4) Véu suave descendo pela esquerda-inferior (reflexo claro difuso do vídeo)
      pushBlob(4.78, 5.24, 0.66, 0.54, '#bfd5e4', '#d6e6f2', 0.09,  0.04, -0.04);
      pushBlob(4.92, 4.88, 0.64, 0.46, '#b4cbd9', '#c8dce8', 0.08, -0.03,  0.03);

      return out;
    })(),
    // Grama interna 1:1 no polígono jogável inclinado (OUTLINE) + rua asfaltada central inclinada
    { t: 'decal', poly: OUTLINE, y: 0.01, c: '#74ad52', layer: 1 },
    { t: 'decal', poly: [
      [-10.79, -10.70], [-9.25, -17.10], [-7.45, -16.10], [1.05, -19.70],
      [10.15, -16.10], [11.75, -17.00], [16.73, -14.69],
      [13.20, -4.50], [11.80, 7.50], [13.85, 11.50], [9.15, 12.70],
      [8.45, 21.60], [-6.35, 21.80], [-7.35, 14.00], [-13.55, 11.40],
      [-11.20, 3.00], [-10.20, -5.00]
    ], y: 0.02, c: '#565b61', layer: 2 },
    { t: 'decal', x0: -10.95, z0: -10.5, x1: -8.8, z1: 8.5, y: 0.025, c: '#cbc8be', layer: 3 },
    { t: 'decal', x0: 10.6, z0: -10.5, x1: 12.7, z1: 8.0, y: 0.025, c: '#cbc8be', layer: 3 },
    { t: 'decal', x0: 9.2, z0: -2.9, x1: 10.45, z1: 8.0, y: 0.026, c: '#cbc8be', layer: 3 },
    { t: 'decal', x0: 10.45, z0: -2.9, x1: 12.6, z1: 3.05, y: 0.028, c: '#5d8d3f', layer: 4 },
    { t: 'decal', x0: 10.45, z0: 4.85, x1: 12.6, z1: 7.3, y: 0.028, c: '#5d8d3f', layer: 4 },
    { t: 'decal', x0: -17.5, z0: 1.2, x1: -10.95, z1: 8.0, y: 0.025, c: '#c9c6bc', layer: 3 },
    { t: 'decal', x0: 12.7, z0: -9.85, x1: 15.6, z1: -3.15, y: 0.025, c: '#c9c6bc', layer: 3 },
    // Pátio traseiro concreto Casa Verde (Frame #16) e deck madeira Casa Amarela (Frame #1)
    { t: 'decal', x0: -31.2, z0: -10.6, x1: -25.45, z1: 8.0, y: 0.02, c: '#c7c4ba', layer: 2 },
    { t: 'decal', x0: 27.3, z0: -3.2, x1: 32.8, z1: 8.4, y: 0.02, c: '#7a5c40', layer: 2 },
    // Pisos internos do térreo das casas e garagens
    { t: 'decal', x0: -25.2, z0: -8.3, x1: -11.2, z1: 0.7, y: 0.03, c: '#cbb99d', layer: 4 },
    // Piso de ladrilhos menores bege-acinzentados claros com juntas discretas na Cozinha da Casa Verde (Frame #20)
    { t: 'decal', x0: -25.1, z0: -8.2, x1: -18.1, z1: -1.9, y: 0.034, c: '#bcb7ab', layer: 5 },
    ...Array.from({ length: 15 }, (_, ix) =>
      Array.from({ length: 13 }, (_, iz) => {
        const dx = 7.0 / 15, dz = 6.3 / 13, gap = 0.012;
        return {
          t: 'decal',
          x0: -25.1 + ix * dx + gap,
          z0: -8.2 + iz * dz + gap,
          x1: -25.1 + (ix + 1) * dx - gap,
          z1: -8.2 + (iz + 1) * dz - gap,
          y: 0.036,
          c: (ix + iz) % 2 === 0 ? '#dbd7cc' : '#cfcbc0',
          layer: 5,
        };
      })
    ).flat(),
    // Tapetinho bege diante da pia e capacho na porta traseira da Cozinha Verde (Frame #20)
    { t: 'decal', x0: -24.15, z0: -7.4, x1: -23.25, z1: -6.3, y: 0.04, c: '#c8bca6', layer: 6 },
    { t: 'decal', x0: -24.95, z0: -4.75, x1: -24.1, z1: -2.95, y: 0.04, c: '#9e8b70', layer: 6 },
    // Piso carpete cinza-azulado uniforme com textura listrada fina bem suave (sem grade de quadrados grandes) + 2 tapetes no Escritório (Frame #18)
    { t: 'decal', x0: -25.1, z0: -8.2, x1: -17.6, z1: 0.5, y: 3.535, c: '#66737a', layer: 5 },
    ...Array.from({ length: 34 }, (_, ix) => ({
      t: 'decal',
      x0: -25.05 + ix * 0.22,
      z0: -8.2,
      x1: -25.025 + ix * 0.22,
      z1: 0.5,
      y: 3.537,
      c: '#606d74',
      layer: 6,
    })),
    { t: 'decal', x0: -19.55, z0: -1.15, x1: -17.7, z1: 0.42, y: 3.542, c: '#bfb299', layer: 7 }, // tapete bege sob poltrona
    { t: 'decal', x0: -24.65, z0: -2.25, x1: -22.0, z1: 0.15, y: 3.542, c: '#c8d0d4', layer: 7 }, // borda clara tapete escrivaninha
    { t: 'decal', x0: -24.5, z0: -2.1, x1: -22.15, z1: 0.0, y: 3.545, c: '#30383d', layer: 8 },   // miolo escuro tapete escrivaninha
    { t: 'decal', x0: -23.4, z0: 1.4, x1: -17.8, z1: 7.7, y: 0.03, c: '#a4a9ad', layer: 4 },
    { t: 'decal', x0: 13.0, z0: -2.6, x1: 27.0, z1: 7.0, y: 0.03, c: '#d8caa9', layer: 4 },
    // Piso carpete amarelo-mostarda no Quarto do 2º andar da Casa Amarela (Frame #8)
    { t: 'decal', x0: 13.2, z0: -2.4, x1: 20.5, z1: 6.75, y: 3.535, c: '#c8ab3e', layer: 5 },
    // Piso xadrez preto e branco na Cozinha da Casa Amarela (Frame #6)
    ...Array.from({ length: 6 }, (_, ix) =>
      Array.from({ length: 7 }, (_, iz) => ({
        t: 'decal',
        x0: 20.1 + ix * 1.1,
        z0: -2.6 + iz * 0.95,
        x1: 21.2 + ix * 1.1,
        z1: -1.65 + iz * 0.95,
        y: 0.035,
        c: (ix + iz) % 2 === 0 ? '#e8e6df' : '#25282c',
        layer: 5,
      }))
    ).flat(),
    // Tapetinho claro diante da pia na Cozinha da Casa Amarela (Frame #6)
    { t: 'decal', x0: 24.92, z0: 0.65, x1: 25.84, z1: 1.88, y: 0.04, c: '#d8d3c6', layer: 6 },
    { t: 'decal', x0: 15.9, z0: -9.6, x1: 24.5, z1: -3.4, y: 0.03, c: '#a8a49c', layer: 4 },
    { t: 'decal', x0: 1.95, z0: -6.1, x1: 4.65, z1: 4.0, y: 0.03, c: '#3d4248', layer: 4 },
    { t: 'sign', x: -12.2, y: 2.35, z: -13.75, w: 2.9, h: 1.3, bg: '#c44536', fg: '#fff6e0', text: 'VILA ATÔMICA', rot: 0 },
  ];

  // Rotaciona decals, cortinas (pane) e placa junto com seus conjuntos rígidos
  for (const p of props) {
    if (p.poly) continue;
    const mx = p.t === 'decal' ? (p.x0 + p.x1) * 0.5 : (p.x ?? ((p.x0 + p.x1) * 0.5));
    const mz = p.t === 'decal' ? (p.z0 + p.z1) * 0.5 : (p.z ?? ((p.z0 + p.z1) * 0.5));
    if (p.t === 'sign') {
      rotProp(p, -12.2, -14.2, 34.3 * DEG, -0.6 + 7.29 + 0.72, 0.2 + 9.30 + 1.06);
    } else if (mx < -7.5) {
      rotProp(p, PIV_GREEN[0], PIV_GREEN[1], RY_GREEN, OFF_GREEN[0], OFF_GREEN[1]);
    } else if (mx > 8.0) {
      rotProp(p, PIV_YELLOW[0], PIV_YELLOW[1], RY_YELLOW, OFF_YELLOW[0], OFF_YELLOW[1]);
    } else if (p.t === 'decal' && mx > 1.0 && mx < 5.5 && mz > -7.0 && mz < 5.0) {
      rotProp(p, 2.8, 1.06, 16.3 * DEG, 0.45, -0.03);
    }
  }

  // Rotaciona luzes internas das casas junto com as alas Verde e Amarela
  const rawLights = [
    [0xfff0cc, 16.6, 2.7, 2.2, 5.0, 10.5],
    [0xffe8b8, 21.8, 2.3, 5.5, 6.5, 8.5],
    [0xffeec4, 15.8, 5.3, 0.2, 7.5, 9.5],
    [0xffeec4, 18.2, 5.2, 2.2, 7.0, 9.0],
    [0xeef6ff, -21.6, 5.4, -2.0, 6.8, 9.5],
    [0xffe099, -19.1, 4.8, -0.35, 5.5, 6.0],
    [0xfff5e0, -21.8, 2.2, -4.8, 7.2, 7.2],
    [0xfff5e0, -19.8, 2.2, -6.0, 7.2, 7.2],
  ].map(([c, x, y, z, i, d]) => {
    const [nx, nz] = x < 0
      ? rotPt(x, z, PIV_GREEN[0], PIV_GREEN[1], RY_GREEN, OFF_GREEN[0], OFF_GREEN[1])
      : rotPt(x, z, PIV_YELLOW[0], PIV_YELLOW[1], RY_YELLOW, OFF_YELLOW[0], OFF_YELLOW[1]);
    return [c, nx, y, nz, i, d];
  });

  // Área do carro amarelo: caixas de madeira, vaso curvo e cacto no lado direito (leste),
  // espelhando a referência. Acrescentado no fim da lista para não deslocar índices já salvos no editor.
  {
    const crateStart = boxes.length;
    const wood = '#c9a15e';
    const slat = '#a67c3d';
    const hole = '#3c2a16';
    const crate = (x0, z0, x1, z1, h, y0) => {
      boxes.push(B(x0, z0, x1, z1, h, wood, y0));
      // ripas horizontais nas faces
      for (const t of [0.18, 0.48, 0.78]) {
        const y = y0 + h * t;
        boxes.push(B(x0 - 0.015, z0 - 0.015, x1 + 0.015, z0 + 0.01, 0.045, slat, y));
        boxes.push(B(x0 - 0.015, z1 - 0.01, x1 + 0.015, z1 + 0.015, 0.045, slat, y));
        boxes.push(B(x0 - 0.015, z0, x0 + 0.01, z1, 0.045, slat, y));
        boxes.push(B(x1 - 0.01, z0, x1 + 0.015, z1, 0.045, slat, y));
      }
      // furos quadrados escuros na face da frente (+z) e na lateral
      const cols = 3, rows = 2;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const fx = x0 + 0.16 + c * ((x1 - x0 - 0.32) / (cols - 1));
          const fy = y0 + 0.22 + r * 0.38;
          boxes.push(B(fx - 0.07, z1 - 0.005, fx + 0.07, z1 + 0.02, 0.14, hole, fy));
        }
      }
    };
    crate(6.15, -12.55, 7.55, -11.25, 0.95, 0);
    crate(7.35, -13.15, 8.65, -11.95, 0.85, 0);
    crate(6.55, -12.85, 7.85, -11.65, 0.72, 0.95);
    // vaso curvo vermelho com terra, atrás das caixas
    const pot = '#b5523c';
    const soil = '#3a2a1c';
    boxes.push(B(5.15, -14.55, 7.55, -13.35, 0.42, pot, 0));
    boxes.push(B(4.85, -14.25, 5.25, -13.55, 0.38, pot, 0));
    boxes.push(B(7.45, -14.35, 7.85, -13.45, 0.38, pot, 0));
    boxes.push(B(5.35, -14.38, 7.35, -13.52, 0.08, soil, 0.40));
    // cacto alto atrás do vaso
    boxes.push(B(6.05, -15.35, 6.55, -14.75, 2.15, '#3e7a38', 0.42));
    boxes.push(B(5.55, -15.22, 6.08, -14.88, 0.28, '#3e7a38', 1.35));
    boxes.push(B(5.55, -15.22, 5.82, -14.88, 0.72, '#4a8a42', 1.35));
    boxes.push(B(6.52, -15.22, 7.05, -14.88, 0.26, '#3e7a38', 1.62));
    boxes.push(B(6.78, -15.22, 7.05, -14.88, 0.62, '#4a8a42', 1.62));
    rotBoxes(crateStart, boxes.length, 6.9, -13.2, 18 * DEG, 0, 0);
  }

  // Peças novas no fim, para não deslocar índices do editor.
  {
    const extraStart = boxes.length;
    // Travessas altas da treliça branca e plantas da floreira
    boxes.push(B(11.36, 7.10, 12.64, 7.38, 0.055, '#f4f7f8', 2.72));
    boxes.push(B(11.36, 7.10, 12.64, 7.38, 0.06, '#f7fafc', 3.22));
    boxes.push(B(11.42, 7.12, 12.58, 7.36, 0.16, '#3f6a2c', 1.20));
    boxes.push(B(11.50, 7.14, 11.78, 7.34, 0.22, '#4f7d34', 1.32));
    boxes.push(B(11.86, 7.12, 12.16, 7.36, 0.26, '#5b8a3a', 1.30));
    boxes.push(B(12.22, 7.14, 12.52, 7.34, 0.20, '#466f2e', 1.32));

    // Porta superior traseira fechada, marrom, alinhada com a porta do térreo
    boxes.push(B(27.30, 4.58, 27.38, 6.42, 2.32, '#6b4428', 3.52));
    boxes.push(B(27.38, 4.66, 27.41, 6.34, 0.06, '#8a5a34', 4.55));
    boxes.push(B(27.38, 5.42, 27.42, 5.50, 0.10, '#d8c27a', 4.55));

    // Janela à direita da porta superior (lado norte, -Z)
    boxes.push(B(27.30, 2.15, 27.36, 3.95, 1.55, '#d7c39a', 4.35));
    boxes.push(B(27.34, 2.28, 27.40, 3.82, 1.28, '#9eb7c4', 4.48));
    boxes.push(B(27.36, 3.02, 27.42, 3.08, 1.28, '#efe6d2', 4.48));

    // Corrimão da escada externa traseira, dos dois lados
    for (let i = 0; i < 8; i++) {
      const t = i / 7;
      const z = -2.15 + t * 6.45;
      const y = t * 3.15;
      for (const rx of [29.86, 31.12]) {
        boxes.push(B(rx - 0.03, z - 0.03, rx + 0.03, z + 0.03, 0.85, '#6e4926', y));
      }
    }
    for (let i = 0; i < 7; i++) {
      const t0 = i / 7, t1 = (i + 1) / 7;
      const z0 = -2.15 + t0 * 6.45, z1 = -2.15 + t1 * 6.45;
      const y = ((t0 + t1) * 0.5) * 3.15 + 0.82;
      for (const rx of [29.86, 31.12]) {
        boxes.push(B(rx - 0.035, Math.min(z0, z1), rx + 0.035, Math.max(z0, z1), 0.06, '#7c532d', y));
      }
    }

    // Base de pedra e tábuas verticais na fachada traseira do térreo
    boxes.push(B(27.30, -2.85, 27.42, 4.42, 0.92, '#6d675e', 0));
    boxes.push(B(27.30, 6.58, 27.42, 7.25, 0.92, '#6d675e', 0));
    const stones = ['#8d867c', '#7a746c', '#9a9286', '#6f6a62', '#85786a'];
    for (let i = 0; i < 14; i++) {
      const z0 = -2.8 + i * 0.52;
      if (z0 > 4.3 && z0 < 6.5) continue;
      boxes.push(B(27.41, z0, 27.46, Math.min(z0 + 0.46, 7.2), 0.28, stones[i % stones.length], 0.06));
      boxes.push(B(27.41, z0 + 0.04, 27.46, Math.min(z0 + 0.42, 7.2), 0.26, stones[(i + 2) % stones.length], 0.40));
      boxes.push(B(27.41, z0, 27.46, Math.min(z0 + 0.46, 7.2), 0.20, stones[(i + 1) % stones.length], 0.70));
    }
    for (let z = -2.75; z < 7.15; z += 0.28) {
      const z1 = Math.min(z + 0.24, 7.2);
      if (z1 > 4.5 && z < 6.5) {
        boxes.push(B(27.30, z, 27.36, z1, 0.85, '#d2b24a', 2.42));
        continue;
      }
      boxes.push(B(27.30, z, 27.36, z1, 2.35, '#d2b24a', 0.92));
    }

    // Lajes do novo vão da escada e fechamento do vão antigo
    boxes.push(B(13.20, -2.40, 26.80, -2.25, 0.30, '#d9c48c', 3.20)); // faixa norte
    boxes.push(B(19.30, -2.25, 26.80, -0.25, 0.30, '#d9c48c', 3.20)); // patamar leste do topo
    boxes.push(B(13.20, -2.25, 13.30, -0.25, 0.30, '#d9c48c', 3.20)); // faixa oeste
    boxes.push(B(19.30, 3.60, 25.70, 5.80, 0.30, '#d9c48c', 3.20)); // fecha o vão antigo
    boxes.push(B(13.15, -2.42, 19.28, -2.25, 0.08, '#fff6df', 3.12)); // forro norte
    rotBoxes(extraStart, boxes.length, PIV_YELLOW[0], PIV_YELLOW[1], RY_YELLOW, OFF_YELLOW[0], OFF_YELLOW[1]);
  }

  // Escala uniforme global da Nuketown (+9%, fator 1,09) aplicada após todas as rotações,
  // mantendo proporções, inclinações, ângulos, cores, opacidades e camadas intactas (personagem não muda).
  const SCALE = 1.09;
  const scaledOutline = OUTLINE.map(([x, z]) => [x * SCALE, z * SCALE]);
  for (const o of boxes) {
    if (!o) continue;
    if (o.b) o.b = o.b.map((v) => v * SCALE);
    if (o.wp) o.wp = o.wp.map((v) => v * SCALE);
  }
  for (const p of props) {
    if (p.t === 'decal') {
      if (p.poly) {
        p.poly = p.poly.map(([x, z]) => [x * SCALE, z * SCALE]);
      } else {
        p.x0 *= SCALE; p.x1 *= SCALE; p.z0 *= SCALE; p.z1 *= SCALE;
      }
      if (p.y != null) p.y *= SCALE;
    } else if (p.t === 'pane') {
      if (p.x != null) p.x *= SCALE;
      if (p.x0 != null) p.x0 *= SCALE;
      if (p.x1 != null) p.x1 *= SCALE;
      if (p.z != null) p.z *= SCALE;
      if (p.z0 != null) p.z0 *= SCALE;
      if (p.z1 != null) p.z1 *= SCALE;
      if (p.y != null) p.y *= SCALE;
      if (p.h != null) p.h *= SCALE;
    } else if (p.t === 'dome' || p.t === 'tank') {
      p.x *= SCALE; p.z *= SCALE;
      if (p.y != null) p.y *= SCALE;
      if (p.r != null) p.r *= SCALE;
      if (p.h != null) p.h *= SCALE;
    } else if (p.t === 'sign') {
      p.x *= SCALE; p.y *= SCALE; p.z *= SCALE;
      p.w *= SCALE; p.h *= SCALE;
    }
  }
  const scaledLights = rawLights.map(([c, x, y, z, i, d]) => [c, x * SCALE, y * SCALE, z * SCALE, i, d * SCALE]);
  const rawSpawns = [
    [-45.0, 0.5], [-41.0, 4.0], [-39.9, -16.2], [-32.0, -3.5], [-32.5, -11.9], [-27.5, 7.5],
    [45.5, 1.5], [42.0, 4.5], [39.0, -13.0], [33.5, 1.5], [36.8, -10.3], [30.0, 7.5],
  ];
  const rawPickups = [
    ['ammo', 0.5, 4.5],
    ['health', 0, 15],
    ['grenade', 2, -13.5],
    ['health', -30.5, 4.5],
    ['health', 32.5, -8.5],
  ];

  MAPS.push({
    id: 'nuketown',
    name: 'De Volta pro Chiqueiro',
    thumbUrl: 'assets/maps/nuketown/nuketown-capa.jpg',
    desc: 'Bairro tranquilo até o Docão aparecer: Casa Verde a oeste, Casa Amarela a leste, e uma Rua Sem Saída com ônibus escolar e caminhão atravessável. Aqui a disputa pelo último torresmo é atômica!',
    size: [51 * SCALE, 22.5 * SCALE],
    bounds: {
      minX: -51 * SCALE, maxX: 51 * SCALE, minZ: -22.5 * SCALE, maxZ: 22.5 * SCALE,
      outline: scaledOutline,
    },
    wallH: 0.12 * SCALE,
    wallColor: ['#c8bfa8', '#b5aa92'],
    flatSteps: true,
    flatThin: 0.35 * SCALE,
    cheapBevel: true,
    shadowProxy: true,
    mergeProps: true,
    palette: DAY({
      sky: '#8fc5ee', fog: '#c7dff2', ground: '#6fa84d',
      hemi: ['#ffffff', '#e6decb', 1.6],
      lights: scaledLights,
    }),
    ...fin(boxes),
    props,
    spawns: rawSpawns.map((s) => s.map((v) => v * SCALE)),
    pickups: rawPickups.map(([kind, ...coords]) => [kind, ...coords.map((v) => v * SCALE)]),
    showcase: [0, 0, 10].map((v) => v * SCALE),
    view: [0 * SCALE, 74 * SCALE, 0.1 * SCALE, 0, -1.56],
  });

  // Ajustes do João no editor, capturados em 27/12/2026 13:52.
  // Só entram se o salvamento do navegador ainda for exatamente esse, ou se já tiverem sido incorporados.
  if (globalThis.__docaoBakeJoaoNuketown) {
    const bakedMap = MAPS.find((m) => m.id === 'nuketown');
    if (bakedMap && NUKE_JOAO_BAKED && Array.isArray(NUKE_JOAO_BAKED.boxes)) {
      bakedMap.boxes = NUKE_JOAO_BAKED.boxes.map((o) => {
        const c = { ...o, b: [...o.b] };
        if (o.ramp) c.ramp = JSON.parse(JSON.stringify(o.ramp));
        return c;
      });
      if (Array.isArray(NUKE_JOAO_BAKED.props)) {
        bakedMap.props = NUKE_JOAO_BAKED.props.map((p) => JSON.parse(JSON.stringify(p)));
      }
    }
  }


  // =========================================================================
  // TEMA: FUTURO IMAGINADO NOS ANOS 80, À NOITE.
  // Recolore caixas e props existentes, ajusta céu/névoa/luzes (azul-marinho escuro, sem roxo)
  // e acrescenta props 100% sem colisão no FIM de TM.props.
  // Nenhuma caixa original muda de índice, posição, tamanho ou rotação.
  // =========================================================================
  {
    const TM = MAPS.find((m) => m.id === 'nuketown');
    if (TM) {
      const S = 1.09;
      const hex2 = (h) => { const n = parseInt(String(h).slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
      const rgb2hex = (r, g, b) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
      const hsl = (r, g, b) => {
        r /= 255; g /= 255; b /= 255;
        const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
        if (mx === mn) return [0, 0, l];
        const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
        let h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
        return [h * 60, s, l];
      };
      const fromHsl = (h, s, l) => {
        h = ((h % 360) + 360) % 360 / 360;
        if (s === 0) return [l * 255, l * 255, l * 255];
        const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
        const f = (t) => { t = (t + 1) % 1; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 1 / 2) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; };
        return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
      };
      // Tonalidade noturna azul-marinho limpa (sem puxar pro roxo), mantendo boa leitura de inimigos
      const nightNavy = (c, k = 0.79, sat = 1.04) => {
        if (typeof c !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(c)) return c;
        const [r, g, b] = hex2(c);
        let [h, s, l] = hsl(r, g, b);
        l = l * k + 0.03;
        s = Math.min(1, s * sat);
        const [r2, g2, b2] = fromHsl(h, s, l);
        return rgb2hex(r2 * 0.84 + 6, g2 * 0.90 + 12, b2 * 0.98 + 26);
      };

      const PERUA_SKIP = new Set([2962, 2963, 2964, 2965, 2966, 2967, 2968]);
      let recoloredBoxes = 0;
      TM.boxes.forEach((o, i) => {
        if (!o || typeof o.c !== 'string') return;
        if (PERUA_SKIP.has(i)) return;
        const next = nightNavy(o.c);
        if (next !== o.c) { o.c = next; recoloredBoxes++; }
      });

      // Perua turquesa e creme (antigo carro amarelo) com rodas recolhidas em pods escuros
      const setc = (i, c) => { if (TM.boxes[i]) { TM.boxes[i].c = c; recoloredBoxes++; } };
      setc(2962, '#1ed4c8'); // carroceria turquesa vibrante
      setc(2963, '#0e253d'); // vidros escuros futuristas
      setc(2964, '#f4ebd0'); // teto creme
      for (const wi of [2965, 2966, 2967, 2968]) setc(wi, '#122c46');

      // Acabamento cromado metálico anos 80 nos veículos existentes
      const chromeRange = (a, b, fn) => {
        for (let i = a; i <= b; i++) {
          const o = TM.boxes[i];
          if (!o || typeof o.c !== 'string') continue;
          const [r, g, b2] = hex2(o.c);
          fn(o, i, r, g, b2, (r + g + b2) / 3);
        }
      };
      // Ônibus escolar -> ônibus cromado prateado futurista
      chromeRange(2827, 2854, (o, _i, r, g, b2, lum) => {
        if (r > b2 + 20 && lum > 90) o.c = lum > 140 ? '#e0ebf5' : '#c4d4e4';
        else if (lum < 65) o.c = '#102238';
      });
      // Caminhão -> baú e cabine cromados + azul-marinho anos 80
      chromeRange(2855, 2961, (o, _i, r, g, b2, lum) => {
        if (r > g + 25 && r > b2 + 15) o.c = '#bacbe0';
        else if (lum > 155) o.c = '#e6f0f8';
      });
      // Jipe -> cromado prata e aço azulado
      chromeRange(2969, 3004, (o, _i, r, g, b2, lum) => {
        if (g >= r && lum > 45 && lum < 140) o.c = '#c8d8e8';
      });
      // Carro da garagem da Casa Verde -> metálico turquesa/cromo
      chromeRange(3025, 3035, (o, _i, r, g, b2, lum) => {
        if (g > r + 15 && lum > 60) o.c = '#2ec4c4';
        else if (lum > 150) o.c = '#e8f2fa';
      });

      // Props existentes: asfalto noturno azulado, grama escura, placa mantida no tema
      for (const p of TM.props || []) {
        if (!p) continue;
        if (p.t === 'decal') {
          if (p.c === '#565b61') { p.c = '#141d2e'; continue; }
          if (p.c === '#74ad52') { p.c = '#162f28'; continue; }
        }
        if (p.t === 'sign') { p.bg = '#0b1b3a'; p.fg = '#2cf2ff'; p.text = 'DE VOLTA PRO CHIQUEIRO'; continue; }
        if (typeof p.c === 'string') p.c = nightNavy(p.c, 0.80, 1.02);
        if (typeof p.cap === 'string') p.cap = nightNavy(p.cap, 0.80, 1.02);
      }

      // ---- Otimização de paleta (quantização leve por look: corta ~90% dos draw calls de caixas sem mudar posições/índices) ----
      {
        const parseHex = (h) => {
          if (typeof h !== 'string' || !h.startsWith('#')) return null;
          const v = parseInt(h.slice(1), 16);
          if (Number.isNaN(v)) return null;
          return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
        };
        const satOf = (rgb) => Math.max(rgb[0], rgb[1], rgb[2]) - Math.min(rgb[0], rgb[1], rgb[2]);
        const quantizeList = (items, getKey, getCol, setCol, maxDist) => {
          const counts = new Map();
          for (const it of items) {
            const c = getCol(it);
            if (!parseHex(c)) continue;
            const k = getKey(it) + '|' + c.toLowerCase();
            counts.set(k, (counts.get(k) || 0) + 1);
          }
          const byGroup = new Map();
          for (const [k, n] of counts) {
            const sep = k.lastIndexOf('|');
            const grp = k.slice(0, sep), hex = k.slice(sep + 1);
            if (!byGroup.has(grp)) byGroup.set(grp, []);
            byGroup.get(grp).push({ hex, rgb: parseHex(hex), n });
          }
          const remap = new Map();
          for (const [grp, arr] of byGroup) {
            arr.sort((a, b) => b.n - a.n);
            const centers = [];
            for (const entry of arr) {
              const s0 = satOf(entry.rgb);
              let best = null, bestD = maxDist;
              for (const c of centers) {
                if (Math.abs(s0 - c.sat) > 28) continue;
                const d = Math.hypot(entry.rgb[0] - c.rgb[0], entry.rgb[1] - c.rgb[1], entry.rgb[2] - c.rgb[2]);
                if (d < bestD) { bestD = d; best = c; }
              }
              if (best) {
                remap.set(grp + '|' + entry.hex, best.hex);
              } else {
                centers.push({ hex: entry.hex, rgb: entry.rgb, sat: s0 });
                remap.set(grp + '|' + entry.hex, entry.hex);
              }
            }
          }
          for (const it of items) {
            const c = getCol(it);
            if (typeof c !== 'string' || !c.startsWith('#')) continue;
            const nc = remap.get(getKey(it) + '|' + c.toLowerCase());
            if (nc) setCol(it, nc);
          }
        };
        quantizeList(
          TM.boxes,
          (o) => o.look || '',
          (o) => o.c,
          (o, nc) => { o.c = nc; },
          26
        );
        const mergeableProps = (TM.props || []).filter((p) => p && (p.t === 'decal' || p.t === 'tank'));
        quantizeList(
          mergeableProps,
          (p) => p.t + ':' + (p.look || '') + ':' + (p.layer || 0),
          (p) => p.c,
          (p, nc) => { p.c = nc; },
          20
        );
        quantizeList(
          mergeableProps.filter((p) => typeof p.cap === 'string'),
          (p) => p.t + ':cap',
          (p) => p.cap,
          (p, nc) => { p.cap = nc; },
          20
        );
      }

      TM.shadowProxy = true;
      TM.mergeProps = true;
      TM.wallColor = ['#3b5070', '#2b3c56'];
      const P = TM.palette || {};
      const L = [];
      const cyan = 0x1eeeff, mag = 0xff2e9e, blue = 0x2a8cff, cool = 0x9ec8ff;
      const addL = (c, x, y, z, i, d) => L.push([c, x * S, y * S, z * S, i, d * S]);
      // 6 PointLights estratégicas (antes: 25) — mantém atmosfera noturna anos 80 com ~4x menos custo de shader
      addL(cyan, -12.5, 4.6, 1.5, 13, 22);     // Casa Verde fachada / fliperamas / locadora
      addL(cyan, 12.5, 4.8, 3.0, 13, 22);      // Casa Amarela fachada / fliperamas / varanda
      addL(blue, -3.3, 2.2, -12.6, 13, 14);    // Perua flutuante (brilho azul)
      addL(mag, -15.5, 4.6, -5.0, 10, 20);     // Destaque magenta oeste / telão
      addL(mag, 17.0, 4.8, 8.5, 10, 20);       // Destaque magenta leste / telão
      addL(cool, 0.0, 7.5, 2.0, 9.5, 32);      // Centro da rua / fill de leitura

      TM.palette = {
        ...P,
        sky: '#08152e',
        fog: ['#0d1f42', 68, 195],
        ground: '#162e28',
        hemi: ['#a4ccff', '#2d4466', 1.62],
        sun: ['#cce4ff', 1.28],
        clouds: false,
        lights: L,
      };

      // ---- Helpers de props 100% SEM COLISÃO (coletados para montagem mesclada em world:nuketown) ----
      const props = [];
      const basePropCount = 0;
      const cable = (a, b, r, c) => props.push({ t: 'cable', x0: a[0] * S, y0: a[1] * S, z0: a[2] * S, x1: b[0] * S, y1: b[1] * S, z1: b[2] * S, r: r * S, c });
      const strip = (x0, z0, x1, z1, y, c) => props.push({ t: 'strip', x0: x0 * S, z0: z0 * S, x1: x1 * S, z1: z1 * S, y: y * S, c });
      // Brilho horizontal rotacionado (alinha certinho com veículos girados!)
      const glowRot = (cx, cz, w, d, y, c, rot = 0, o = 0.55) => props.push({
        t: 'pane', axis: 'y',
        x0: (cx - w / 2) * S, x1: (cx + w / 2) * S,
        z0: (cz - d / 2) * S, z1: (cz + d / 2) * S,
        y: y * S, c, rot, o,
      });
      const dec = (x0, z0, x1, z1, y, c, rot = 0, layer = 6) => props.push({ t: 'decal', x0: x0 * S, z0: z0 * S, x1: x1 * S, z1: z1 * S, y: y * S, c, rot, layer });
      const pane = (cx, cz, cy, w, h, c, axis, rot = 0, o = 1) => {
        const p = { t: 'pane', axis, y: cy * S, h: h * S, c, o, rot };
        if (axis === 'x') { p.x0 = (cx - w / 2) * S; p.x1 = (cx + w / 2) * S; p.z0 = cz * S; p.z1 = cz * S; }
        else { p.z0 = (cz - w / 2) * S; p.z1 = (cz + w / 2) * S; p.x0 = cx * S; p.x1 = cx * S; }
        props.push(p);
      };
      let _scId = 0;
      const face = (x, y, z, w, h, bg, rot) => {
        props.push({ t: 'screen', name: 'f80_' + (++_scId), x: x * S, y: y * S, z: z * S, w: w * S, h: h * S, bg, fg: bg, text: '', rot });
      };
      const rotPt = (cx, cz, lx, lz, ry) => [
        cx + lx * Math.cos(ry) + lz * Math.sin(ry),
        cz - lx * Math.sin(ry) + lz * Math.cos(ry),
      ];
      const box3d = (cx, cy, cz, sx, sy, sz, c, ry = 0, topC = c) => {
        const hx = sx / 2, hy = sy / 2, hz = sz / 2;
        const fz1 = rotPt(cx, cz, 0, hz, ry);
        const fz0 = rotPt(cx, cz, 0, -hz, ry);
        const fx1 = rotPt(cx, cz, hx, 0, ry);
        const fx0 = rotPt(cx, cz, -hx, 0, ry);
        face(fz1[0], cy, fz1[1], sx, sy, c, ry);
        face(fz0[0], cy, fz0[1], sx, sy, c, ry + Math.PI);
        face(fx1[0], cy, fx1[1], sz, sy, c, ry + Math.PI / 2);
        face(fx0[0], cy, fx0[1], sz, sy, c, ry - Math.PI / 2);
        dec(cx - hx, cz - hz, cx + hx, cz + hz, cy + hy + 0.004, topC, ry, 8);
      };
      const makeLocal = (ox, oz, ry) => ({
        pt: (lx, lz) => rotPt(ox, oz, lx, lz, ry),
        faceL: (lx, cy, lz, w, h, bg, extraRot = 0) => {
          const [wx, wz] = rotPt(ox, oz, lx, lz, ry);
          face(wx, cy, wz, w, h, bg, ry + extraRot);
        },
        paneL: (lx, cy, lz, w, h, c, extraRot = 0, o = 1) => {
          const [wx, wz] = rotPt(ox, oz, lx, lz, ry);
          pane(wx, wz, cy, w, h, c, 'x', ry + extraRot, o);
        },
        stripL: (lx0, lz0, lx1, lz1, y, c) => {
          const [x0, z0] = rotPt(ox, oz, lx0, lz0, ry);
          const [x1, z1] = rotPt(ox, oz, lx1, lz1, ry);
          strip(x0, z0, x1, z1, y, c);
        },
        cableL: (lx0, y0, lz0, lx1, y1, lz1, r, c) => {
          const [x0, z0] = rotPt(ox, oz, lx0, lz0, ry);
          const [x1, z1] = rotPt(ox, oz, lx1, lz1, ry);
          cable([x0, y0, z0], [x1, y1, z1], r, c);
        },
        boxL: (lx, cy, lz, sx, sy, sz, c, topC = c) => {
          const [wx, wz] = rotPt(ox, oz, lx, lz, ry);
          box3d(wx, cy, wz, sx, sy, sz, c, ry, topC);
        },
      });

      const ryG = -0.3455751918948773;
      const ryY = 0.2583087292951608;
      const C80 = ['#1c7dff', '#ff2a9d', '#ffd633', '#1de6c8']; // azul, magenta, amarelo, turquesa

      // =====================================================================
      // 1. TELÕES SYNTHWAVE (grade neon em perspectiva + sol geométrico, SEM TEXTO)
      // =====================================================================
      const buildSynthBillboard = (ox, oz, ry, w, h, yCenter, facingSign = 1) => {
        const Lc = makeLocal(ox, oz, ry);
        const fRot = facingSign > 0 ? 0 : Math.PI;
        const z0 = facingSign * 0.04;
        const z1 = facingSign * 0.08;
        const z2 = facingSign * 0.11;
        const yb = yCenter - h / 2, yt = yCenter + h / 2;
        const hw = w / 2;

        Lc.faceL(0, yCenter, z0, w, h, '#07122b', fRot);
        // Moldura cromada
        Lc.cableL(-hw, yb, z1, hw, yb, z1, 0.07, '#dce8f5');
        Lc.cableL(-hw, yt, z1, hw, yt, z1, 0.07, '#dce8f5');
        Lc.cableL(-hw, yb, z1, -hw, yt, z1, 0.07, '#dce8f5');
        Lc.cableL(hw, yb, z1, hw, yt, z1, 0.07, '#dce8f5');
        Lc.stripL(-hw, z2, hw, z2, yt + 0.08, '#28f0ff');
        Lc.stripL(-hw, z2, hw, z2, yb - 0.08, '#ff2e9e');

        const yh = yb + h * 0.42;
        Lc.paneL(0, yh + h * 0.05, z1, w * 0.94, h * 0.10, '#103264', fRot, 0.85);

        const sunR = Math.min(w * 0.24, h * 0.34);
        const sunCy = yh + sunR * 0.42;
        const slices = [
          [0.78, 0.18, 0.56, '#fff05a'],
          [0.54, 0.18, 0.84, '#ffd238'],
          [0.30, 0.18, 0.97, '#ffaa28'],
          [0.06, 0.16, 1.00, '#ff7a2e'],
          [-0.16, 0.13, 0.94, '#ff4d6d'],
          [-0.36, 0.10, 0.80, '#ff2a9d'],
          [-0.53, 0.07, 0.58, '#e81c8c'],
        ];
        for (const [dy, sh, wf, col] of slices) {
          const sy = sunCy + dy * sunR;
          if (sy - sh * sunR * 0.5 >= yh - 0.02) {
            Lc.paneL(0, sy, z1, sunR * 2 * wf, sunR * sh, col, fRot, 1);
          }
        }
        Lc.stripL(-hw * 0.94, z2, hw * 0.94, z2, yh, '#ff35a8');
        const gridH = yh - yb - 0.12;
        for (const t of [0.12, 0.28, 0.48, 0.72, 0.96]) {
          Lc.stripL(-hw * 0.94, z2, hw * 0.94, z2, yh - t * gridH, '#22ecff');
        }
        for (let k = -3; k <= 3; k++) {
          Lc.cableL(k * w * 0.065, yh, z2, k * w * 0.145, yb + 0.08, z2, 0.025, k === 0 ? '#ff35a8' : '#22ecff');
        }
      };

      // Telão 1: Casa Verde parede NORTE (atrás da Perua)
      { const [wx, wz] = rotPt(-16.68, -7.63, 0.4, -0.32, ryG); buildSynthBillboard(wx, wz, ryG, 6.2, 3.3, 4.35, -1); }
      // Telão 2: Casa Verde andar superior parede SUL (acima da locadora)
      { const [wx, wz] = rotPt(-16.31, 2.06, 0.0, 0.32, ryG); buildSynthBillboard(wx, wz, ryG, 4.8, 2.4, 5.15, 1); }
      // Telão 3: Casa Amarela parede SUL (de frente pra vista aérea)
      { const [wx, wz] = rotPt(21.44, 7.29, -1.6, 0.32, ryY); buildSynthBillboard(wx, wz, ryY, 5.8, 2.9, 5.15, 1); }
      // Telão 4: Casa Amarela fachada OESTE (andar superior, de frente pra rua)
      { const [wx, wz] = rotPt(12.25, 3.1, -0.45, 0, ryY); buildSynthBillboard(wx, wz, ryY - Math.PI / 2, 3.6, 2.0, 5.2, 1); }

      // =====================================================================
      // 2. FAIXAS DE COR ANOS 80 (azul, magenta, amarelo, turquesa) + CROMADO
      // =====================================================================
      const wallStripes = (ox, oz, ry, len, yStart, facingSign = 1, bandH = 0.14) => {
        const Lc = makeLocal(ox, oz, ry);
        const fRot = facingSign > 0 ? 0 : Math.PI;
        const zOff = facingSign * 0.05;
        C80.forEach((col, idx) => {
          const yy = yStart + (3 - idx) * (bandH + 0.02);
          Lc.paneL(0, yy, zOff, len, bandH, col, fRot, 1);
        });
        Lc.cableL(-len / 2, yStart + 4 * (bandH + 0.02), zOff * 1.3, len / 2, yStart + 4 * (bandH + 0.02), zOff * 1.3, 0.035, '#dce8f5');
        Lc.cableL(-len / 2, yStart - bandH * 0.7, zOff * 1.3, len / 2, yStart - bandH * 0.7, zOff * 1.3, 0.035, '#dce8f5');
      };

      // Paredes das casas
      { const [wx, wz] = rotPt(-16.68, -7.63, 0, -0.27, ryG); wallStripes(wx, wz, ryG, 13.8, 1.05, -1, 0.15); }
      { const [wx, wz] = rotPt(21.44, 7.29, 0, 0.27, ryY); wallStripes(wx, wz, ryY, 13.8, 2.75, 1, 0.14); }
      // Muros de concreto do cul-de-sac (lado INTERNO virado pra rua!)
      // Muro norte-leste (208, ry=2.765): local -Z aponta para +Z mundo (dentro da rua!)
      { const [wx, wz] = rotPt(5.65, -18.03, 0, -0.18, 2.765); wallStripes(wx, wz, 2.765, 9.2, 0.78, -1, 0.13); }
      // Muro norte-oeste (210, ry=-2.741): local -Z aponta para +Z mundo (dentro da rua!)
      { const [wx, wz] = rotPt(-3.25, -18.03, 0, -0.18, -2.741); wallStripes(wx, wz, -2.741, 8.6, 0.78, -1, 0.13); }
      // Muro sul central (64, ry=0.0135): local -Z aponta para -Z mundo (dentro da rua!)
      { const [wx, wz] = rotPt(1.05, 23.31, 0, -0.18, 0.0135); wallStripes(wx, wz, 0.0135, 14.0, 0.44, -1, 0.11); }
      // Muro sul-oeste (58, ry=-0.3971): local -Z aponta para dentro da rua
      { const [wx, wz] = rotPt(-10.5, 12.83, 0, -0.18, -0.3971); wallStripes(wx, wz, -0.3971, 6.2, 0.72, -1, 0.12); }

      // Frisos cromados e neon nas casas, pérgola da Casa Verde e marquise da Casa Amarela
      {
        const Lc = makeLocal(-16.68, -7.63, ryG);
        Lc.stripL(-7.1, -0.32, 7.1, -0.32, 6.95, '#24f0ff');
        Lc.cableL(-7.1, 3.5, -0.30, 7.1, 3.5, -0.30, 0.06, '#dce8f5');
      }
      // Neon na pérgola frontal da Casa Verde (fachada leste voltada pra rua!)
      {
        const Lc = makeLocal(-12.54, 1.54, ryG);
        Lc.stripL(1.55, -2.2, 1.55, 2.2, 3.12, '#24f0ff');
        Lc.stripL(1.55, -2.2, 1.55, 2.2, 3.26, '#ff2e9e');
        Lc.cableL(1.55, 3.02, -2.2, 1.55, 3.02, 2.2, 0.045, '#e2eef8');
      }
      // Neon na marquise e chaminé da Casa Amarela (fachada oeste voltada pra rua!)
      {
        const Lc = makeLocal(12.61, 1.47, ryY);
        Lc.stripL(-1.35, -0.9, -1.35, 6.2, 3.46, '#24f0ff');
        Lc.stripL(-1.35, -0.9, -1.35, 6.2, 3.60, '#ffd633');
      }
      {
        const Lc = makeLocal(21.44, 7.29, ryY);
        Lc.stripL(-7.1, 0.32, 7.1, 0.32, 6.95, '#ff2e9e');
        Lc.cableL(-7.1, 3.5, 0.30, 7.1, 3.5, 0.30, 0.06, '#dce8f5');
      }
      {
        const Lc = makeLocal(13.88, -6.78, ryY);
        Lc.stripL(-0.22, -2.2, -0.22, 2.2, 2.95, '#24f0ff');
        Lc.stripL(-0.22, -2.2, -0.22, 2.2, 3.12, '#ffd633');
      }
      // Contorno neon na placa "DE VOLTA PRO CHIQUEIRO"
      {
        const Sc = makeLocal(-4.70, -6.58, 0.598648);
        Sc.stripL(-1.52, 0.36, 1.52, 0.36, 2.78, '#24f0ff');
        Sc.stripL(-1.52, 0.36, 1.52, 0.36, 0.42, '#ff2e9e');
      }

      // =====================================================================
      // 3. FACHADA DE LOCADORA DE FITAS SEM NOME (Casa Verde parede sul térrea)
      // =====================================================================
      {
        const [wx, wz] = rotPt(-16.31, 2.06, -0.1, 0.28, ryG);
        const Lc = makeLocal(wx, wz, ryG);
        Lc.faceL(0, 3.05, 0.06, 6.8, 0.82, '#10378a', 0);
        Lc.paneL(0, 3.36, 0.09, 6.7, 0.14, '#ffd633', 0, 1);
        Lc.paneL(0, 2.74, 0.09, 6.7, 0.14, '#ffd633', 0, 1);
        Lc.stripL(-3.4, 0.12, 3.4, 0.12, 3.48, '#22f0ff');
        Lc.stripL(-3.4, 0.12, 3.4, 0.12, 2.62, '#ff2e9e');

        // Ícone gráfico de fita VHS na marquise (zero texto)
        Lc.paneL(0, 3.05, 0.10, 1.35, 0.50, '#0a1428', 0, 1);
        Lc.paneL(0, 3.22, 0.11, 1.15, 0.09, '#ff2e9e', 0, 1);
        Lc.cableL(-0.34, 3.02, 0.09, -0.34, 3.02, 0.14, 0.13, '#eef6ff');
        Lc.cableL(0.34, 3.02, 0.09, 0.34, 3.02, 0.14, 0.13, '#eef6ff');
        Lc.paneL(0, 3.02, 0.11, 0.44, 0.16, '#24f0ff', 0, 1);

        // Vitrine iluminada cheia de prateleiras com fitas VHS
        Lc.faceL(0, 1.42, 0.05, 6.2, 2.15, '#091832', 0);
        Lc.cableL(-3.1, 0.34, 0.09, 3.1, 0.34, 0.09, 0.05, '#dce8f5');
        Lc.cableL(-3.1, 2.50, 0.09, 3.1, 2.50, 0.09, 0.05, '#dce8f5');
        Lc.cableL(-3.1, 0.34, 0.09, -3.1, 2.50, 0.09, 0.05, '#dce8f5');
        Lc.cableL(3.1, 0.34, 0.09, 3.1, 2.50, 0.09, 0.05, '#dce8f5');
        const vhsColors = ['#ff2e9e', '#ffd633', '#22f0ff', '#ff5b2e', '#1c7dff', '#f4f8ff', '#1de6c8', '#ff3b5c'];
        for (let row = 0; row < 3; row++) {
          const ryRow = 0.72 + row * 0.66;
          Lc.cableL(-2.95, ryRow - 0.24, 0.08, 2.95, ryRow - 0.24, 0.08, 0.03, '#c8d8e8');
          for (let k = 0; k < 22; k++) {
            const lx = -2.75 + k * 0.26;
            const col = vhsColors[(k + row * 3) % vhsColors.length];
            const bh = 0.36 + ((k * 7 + row) % 3) * 0.04;
            Lc.paneL(lx, ryRow - 0.20 + bh / 2, 0.085, 0.17, bh, col, 0, 1);
          }
        }
      }

      // =====================================================================
      // 4. FLIPERAMAS EM FILEIRA (nas calçadas/varandas das duas casas, sem bloquear portas)
      // =====================================================================
      const buildArcade = (cx, cz, ry, bodyC, trimC, screenC) => {
        const Lc = makeLocal(cx, cz, ry);
        Lc.boxL(0, 0.48, 0, 0.72, 0.96, 0.66, bodyC, '#18243a');
        Lc.boxL(0, 0.94, 0.14, 0.72, 0.14, 0.42, '#141e33', '#1e2c48');
        Lc.cableL(-0.18, 1.01, 0.22, -0.18, 1.13, 0.22, 0.022, '#dce8f5');
        Lc.cableL(-0.18, 1.13, 0.22, -0.18, 1.17, 0.22, 0.042, '#ff2e9e');
        Lc.cableL(0.06, 1.01, 0.24, 0.06, 1.04, 0.24, 0.032, '#ffd633');
        Lc.cableL(0.17, 1.01, 0.22, 0.17, 1.04, 0.22, 0.032, '#22f0ff');
        Lc.cableL(0.26, 1.01, 0.25, 0.26, 1.04, 0.25, 0.032, '#ff2e9e');
        Lc.boxL(0, 1.44, -0.04, 0.72, 0.92, 0.56, bodyC, bodyC);
        Lc.paneL(0, 1.38, 0.26, 0.54, 0.44, '#061224', 0, 1);
        Lc.paneL(0, 1.38, 0.27, 0.46, 0.36, screenC, 0, 0.95);
        Lc.paneL(0, 1.32, 0.28, 0.36, 0.05, '#ffffff', 0, 0.9);
        Lc.paneL(-0.10, 1.44, 0.28, 0.10, 0.10, '#ffd633', 0, 0.95);
        Lc.paneL(0.12, 1.42, 0.28, 0.08, 0.08, '#ff2e9e', 0, 0.95);
        Lc.boxL(0, 1.94, 0.02, 0.74, 0.22, 0.64, '#0c1830', trimC);
        Lc.paneL(0, 1.94, 0.35, 0.62, 0.15, trimC, 0, 1);
        Lc.paneL(0, 0.56, 0.34, 0.24, 0.22, '#0b1424', 0, 1);
        Lc.paneL(-0.05, 0.58, 0.35, 0.06, 0.08, '#ff5b2e', 0, 1);
        Lc.paneL(0.05, 0.58, 0.35, 0.06, 0.08, '#ff5b2e', 0, 1);
        Lc.cableL(-0.37, 0.05, 0.33, -0.37, 1.95, 0.33, 0.018, '#dce8f5');
        Lc.cableL(0.37, 0.05, 0.33, 0.37, 1.95, 0.33, 0.018, '#dce8f5');
      };

      const arcadePalette = [
        ['#143c8c', '#22f0ff', '#18c8ff'],
        ['#8c1458', '#ff2e9e', '#ff5cc0'],
        ['#125e68', '#ffd633', '#22f0c8'],
        ['#1e2d6e', '#ff8c24', '#3aa8ff'],
      ];
      // Fileira 1: Casa Verde fachada leste (4 fliperamas)
      for (let k = 0; k < 4; k++) {
        const lz = -1.1 + k * 0.84;
        const [wx, wz] = rotPt(-12.54, 1.54, 0.62, lz, ryG);
        const [bC, tC, sC] = arcadePalette[k];
        buildArcade(wx, wz, ryG + Math.PI / 2, bC, tC, sC);
      }
      // Fileira 2: Casa Amarela fachada oeste (3 fliperamas)
      for (let k = 0; k < 3; k++) {
        const lz = -0.85 + k * 0.88;
        const [wx, wz] = rotPt(12.61, 1.47, -0.62, lz, ryY);
        const [bC, tC, sC] = arcadePalette[(k + 1) % 4];
        buildArcade(wx, wz, ryY - Math.PI / 2, bC, tC, sC);
      }

      // =====================================================================
      // 5. BOOMBOXES GRANDES E FITAS CASSETE GIGANTES
      // =====================================================================
      const buildBoombox = (cx, cz, ry, scale = 1.0) => {
        const Lc = makeLocal(cx, cz, ry);
        const w = 1.85 * scale, h = 0.94 * scale, d = 0.50 * scale;
        Lc.boxL(0, h / 2 + 0.04, 0, w, h, d, '#233044', '#cfdce8');
        Lc.paneL(0, h / 2 + 0.04, d / 2 + 0.02, w * 0.94, h * 0.88, '#c2d4e6', 0, 1);
        Lc.cableL(-w * 0.32, h + 0.04, 0, -w * 0.32, h + 0.32 * scale, 0, 0.04 * scale, '#e4eef8');
        Lc.cableL(w * 0.32, h + 0.04, 0, w * 0.32, h + 0.32 * scale, 0, 0.04 * scale, '#e4eef8');
        Lc.cableL(-w * 0.34, h + 0.32 * scale, 0, w * 0.34, h + 0.32 * scale, 0, 0.044 * scale, '#e4eef8');
        Lc.cableL(w * 0.42, h + 0.04, -0.05, w * 0.62, h + 0.92 * scale, -0.05, 0.02 * scale, '#eef5fc');
        for (const sx of [-1, 1]) {
          const lx = sx * w * 0.31;
          Lc.cableL(lx, h * 0.46, d / 2 - 0.02, lx, h * 0.46, d / 2 + 0.07, 0.34 * scale, '#dce8f5');
          Lc.cableL(lx, h * 0.46, d / 2 + 0.02, lx, h * 0.46, d / 2 + 0.10, 0.28 * scale, '#111a2c');
          Lc.cableL(lx, h * 0.46, d / 2 + 0.06, lx, h * 0.46, d / 2 + 0.12, 0.10 * scale, sx < 0 ? '#22f0ff' : '#ff2e9e');
        }
        Lc.paneL(0, h * 0.36, d / 2 + 0.04, w * 0.24, h * 0.38, '#0c1628', 0, 1);
        Lc.paneL(0, h * 0.36, d / 2 + 0.05, w * 0.18, h * 0.14, '#ffd633', 0, 1);
        const eqCols = ['#1de6c8', '#22f0ff', '#ffd633', '#ff8c24', '#ff2e9e'];
        for (let k = 0; k < 5; k++) {
          const ex = (-2 + k) * 0.068 * scale;
          const eh = (0.11 + ((k * 3) % 4) * 0.038) * scale;
          Lc.paneL(ex, h * 0.68 + eh / 2, d / 2 + 0.04, 0.048 * scale, eh, eqCols[k], 0, 1);
        }
        Lc.stripL(-w * 0.46, d / 2 + 0.06, w * 0.46, d / 2 + 0.06, 0.08, '#22f0ff');
      };

      // Boombox 1: Calçada sul da Casa Amarela (virado pra rua, bem visível!)
      { const [wx, wz] = rotPt(14.30, 7.86, -1.85, 2.35, ryY); buildBoombox(wx, wz, ryY - Math.PI / 2 + 0.25, 1.15); }
      // Boombox 2: Ao lado da garagem/locadora da Casa Verde (virado pra rua!)
      { const [wx, wz] = rotPt(-14.2, 4.4, 0, 0, ryG); buildBoombox(wx, wz, ryG + 0.35, 1.15); }

      const buildGiantCassette = (ox, oz, ry, w, h, yCenter, facingSign = 1) => {
        const Lc = makeLocal(ox, oz, ry);
        const fRot = facingSign > 0 ? 0 : Math.PI;
        const z0 = facingSign * 0.05, z1 = facingSign * 0.09, z2 = facingSign * 0.12;
        Lc.faceL(0, yCenter, z0, w, h, '#101b30', fRot);
        const hw = w / 2, hh = h / 2;
        Lc.cableL(-hw, yCenter - hh, z1, hw, yCenter - hh, z1, 0.045, '#dce8f5');
        Lc.cableL(-hw, yCenter + hh, z1, hw, yCenter + hh, z1, 0.045, '#dce8f5');
        Lc.cableL(-hw, yCenter - hh, z1, -hw, yCenter + hh, z1, 0.045, '#dce8f5');
        Lc.cableL(hw, yCenter - hh, z1, hw, yCenter + hh, z1, 0.045, '#dce8f5');
        Lc.paneL(0, yCenter + hh * 0.42, z1, w * 0.86, h * 0.34, '#f4ebd0', fRot, 1);
        Lc.paneL(0, yCenter + hh * 0.56, z2, w * 0.84, h * 0.08, '#ff2e9e', fRot, 1);
        Lc.paneL(0, yCenter + hh * 0.45, z2, w * 0.84, h * 0.08, '#ffd633', fRot, 1);
        Lc.paneL(0, yCenter + hh * 0.34, z2, w * 0.84, h * 0.08, '#1de6c8', fRot, 1);
        Lc.paneL(0, yCenter - hh * 0.04, z1, w * 0.62, h * 0.32, '#070e1c', fRot, 1);
        Lc.paneL(0, yCenter - hh * 0.04, z2, w * 0.24, h * 0.18, '#1e78ff', fRot, 0.85);
        for (const sx of [-1, 1]) {
          Lc.cableL(sx * w * 0.20, yCenter - hh * 0.04, z0, sx * w * 0.20, yCenter - hh * 0.04, z2 + facingSign * 0.05, h * 0.15, '#eef5fc');
          Lc.cableL(sx * w * 0.20, yCenter - hh * 0.04, z1, sx * w * 0.20, yCenter - hh * 0.04, z2 + facingSign * 0.07, h * 0.07, '#101b30');
        }
        Lc.paneL(0, yCenter - hh * 0.68, z1, w * 0.56, h * 0.24, '#1b2b46', fRot, 1);
        Lc.stripL(-w * 0.28, z2, w * 0.28, z2, yCenter - hh * 0.56, '#22f0ff');
      };

      { const [wx, wz] = rotPt(21.44, 7.29, 4.1, 0.30, ryY); buildGiantCassette(wx, wz, ryY, 3.3, 2.05, 5.15, 1); }
      { const [wx, wz] = rotPt(13.88, -6.78, -0.22, 0.0, ryY); buildGiantCassette(wx, wz, ryY - Math.PI / 2, 3.0, 1.85, 1.65, 1); }
      { const [wx, wz] = rotPt(-16.68, -7.63, -4.7, -0.30, ryG); buildGiantCassette(wx, wz, ryG, 2.9, 1.80, 4.4, -1); }

      // =====================================================================
      // 6. PERUA TURQUESA E CREME: RODAS RECOLHIDAS + BRILHO AZUL ALINHADO + CROMADO
      // =====================================================================
      const car = TM.boxes[2962];
      const ccx = (car.b[0] + car.b[3]) / 2 / S, ccz = (car.b[2] + car.b[5]) / 2 / S, cry = car.ry || 0;
      const Pc = makeLocal(ccx, ccz, cry);
      const topBody = car.b[4] / S;
      const roofTop = TM.boxes[2964].b[4] / S;

      // Brilho azul alinhado com a rotação da perua (sem quinas tortas!)
      glowRot(ccx, ccz, 3.4, 5.8, 0.048, '#1490ff', cry, 0.48);
      glowRot(ccx, ccz, 2.5, 4.9, 0.056, '#3ff2ff', cry, 0.78);
      for (const [lx, lz] of [[-0.96, -1.55], [0.96, -1.55], [-0.96, 1.55], [0.96, 1.55]]) {
        Pc.cableL(lx, 0.14, lz, lx, 0.27, lz, 0.36, '#dce8f5');
        Pc.cableL(lx, 0.08, lz, lx, 0.16, lz, 0.32, '#28f0ff');
      }
      Pc.cableL(-1.02, 0.42, -2.36, 1.02, 0.42, -2.36, 0.09, '#e2eef8');
      Pc.cableL(-1.02, 0.42, 2.36, 1.02, 0.42, 2.36, 0.09, '#e2eef8');
      Pc.stripL(-1.08, -2.2, -1.08, 2.2, 0.34, '#24f0ff');
      Pc.stripL(1.08, -2.2, 1.08, 2.2, 0.34, '#24f0ff');
      Pc.paneL(-0.62, 0.66, -2.35, 0.38, 0.18, '#fff7cc', Math.PI, 1);
      Pc.paneL(0.62, 0.66, -2.35, 0.38, 0.18, '#fff7cc', Math.PI, 1);
      Pc.stripL(-0.88, 2.35, 0.88, 2.35, 0.66, '#ff2e5e');
      Pc.cableL(-0.78, roofTop + 0.08, -0.95, -0.78, roofTop + 0.08, 0.95, 0.035, '#e4eef8');
      Pc.cableL(0.78, roofTop + 0.08, -0.95, 0.78, roofTop + 0.08, 0.95, 0.035, '#e4eef8');
      Pc.cableL(-0.78, roofTop + 0.08, -0.5, 0.78, roofTop + 0.08, -0.5, 0.03, '#e4eef8');
      Pc.cableL(-0.78, roofTop + 0.08, 0.5, 0.78, roofTop + 0.08, 0.5, 0.03, '#e4eef8');
      {
        const [dx, dz] = Pc.pt(0, 0.4);
        props.push({ t: 'dish', x: dx * S, y: (roofTop + 0.55) * S, z: dz * S, r: 0.34 * S, c: '#dce8f5' });
      }
      for (const lx of [-0.42, 0.42]) {
        Pc.cableL(lx, topBody, -1.65, lx, topBody + 0.36, -1.65, 0.13, '#cfdce8');
        Pc.cableL(lx, topBody + 0.36, -1.65, lx, topBody + 0.44, -1.65, 0.10, '#28f0ff');
      }

      // =====================================================================
      // 7. CARROS QUADRADÕES ANOS 80 PAIRANDO ACIMA DO CHÃO COM BRILHO EMBAIXO
      // =====================================================================
      const buildHoverCar80 = (cx, cz, ry, bodyC, stripeC, roofC) => {
        const Lc = makeLocal(cx, cz, ry);
        const hoverY = 0.65;
        glowRot(cx, cz, 3.0, 5.2, 0.048, '#1490ff', ry, 0.48);
        glowRot(cx, cz, 2.2, 4.4, 0.056, '#3ff2ff', ry, 0.76);
        Lc.boxL(0, hoverY + 0.34, 0, 1.88, 0.66, 4.15, bodyC, bodyC);
        Lc.stripL(-0.96, -1.95, -0.96, 1.95, hoverY + 0.36, stripeC);
        Lc.stripL(0.96, -1.95, 0.96, 1.95, hoverY + 0.36, stripeC);
        Lc.boxL(0, hoverY + 0.88, 0.18, 1.62, 0.46, 2.05, '#0e223a', roofC);
        Lc.boxL(0, hoverY + 1.15, 0.18, 1.64, 0.10, 2.06, roofC, roofC);
        // Aerofólio traseiro esportivo anos 80
        Lc.cableL(-0.82, hoverY + 0.68, 1.85, -0.82, hoverY + 0.88, 1.85, 0.04, '#dce8f5');
        Lc.cableL(0.82, hoverY + 0.68, 1.85, 0.82, hoverY + 0.88, 1.85, 0.04, '#dce8f5');
        Lc.boxL(0, hoverY + 0.90, 1.88, 1.86, 0.08, 0.28, bodyC, stripeC);
        // Para-choques cromados + faróis quadrados + barra traseira
        Lc.cableL(-0.94, hoverY + 0.16, -2.10, 0.94, hoverY + 0.16, -2.10, 0.08, '#e2eef8');
        Lc.cableL(-0.94, hoverY + 0.16, 2.10, 0.94, hoverY + 0.16, 2.10, 0.08, '#e2eef8');
        Lc.paneL(-0.56, hoverY + 0.42, -2.11, 0.42, 0.18, '#fff6c2', Math.PI, 1);
        Lc.paneL(0.56, hoverY + 0.42, -2.11, 0.42, 0.18, '#fff6c2', Math.PI, 1);
        Lc.stripL(-0.82, 2.11, 0.82, 2.11, hoverY + 0.42, '#ff2a55');
        for (const [lx, lz] of [[-0.86, -1.32], [0.86, -1.32], [-0.86, 1.32], [0.86, 1.32]]) {
          Lc.cableL(lx, hoverY - 0.04, lz, lx, hoverY + 0.08, lz, 0.30, '#cfdce8');
          Lc.cableL(lx, hoverY - 0.08, lz, lx, hoverY - 0.02, lz, 0.26, '#28f0ff');
        }
      };

      buildHoverCar80(-4.6, 19.2, 0.38, '#1b64d8', '#22f0ff', '#e8f0f8');
      buildHoverCar80(9.8, -8.2, -1.25, '#d62472', '#ffd633', '#f4ebd0');

      // Underglow alinhado nos veículos cromados existentes (ônibus, caminhão, jipe, carro da garagem)
      glowRot(-3.27, 6.78, 3.1, 11.8, 0.042, '#22d8ff', 0.260054, 0.42);
      glowRot(3.3, -0.3, 3.4, 11.2, 0.042, '#22d8ff', 0.284489, 0.38);
      glowRot(1.5, 18.6, 2.6, 4.2, 0.042, '#22d8ff', 1.5708, 0.44);
      glowRot(-17.47, 7.70, 4.2, 2.1, 0.042, '#22d8ff', ryG, 0.44);
      {
        const Bc = makeLocal(-3.27, 6.78, 0.260054);
        Bc.stripL(-1.32, -5.5, -1.32, 5.5, 1.55, '#22f0ff');
        Bc.stripL(1.32, -5.5, 1.32, 5.5, 1.55, '#ff2e9e');
      }

      // =====================================================================
      // 8. POSTES FUTURISTAS RETRÔ COM LUZ (6 postes nas esquinas/meios-fios)
      // =====================================================================
      const buildRetroLamp = (x, z, rot, accentC = '#22f0ff') => {
        const Lc = makeLocal(x, z, rot);
        Lc.cableL(0, 0, 0, 0, 0.45, 0, 0.16, '#8fa6be');
        Lc.cableL(0, 0.45, 0, 0, 0.60, 0, 0.13, '#dce8f5');
        Lc.cableL(0, 0.60, 0, 0, 4.35, 0, 0.075, '#dce8f5');
        Lc.cableL(0, 2.55, 0, 0, 2.75, 0, 0.105, accentC);
        Lc.cableL(0, 4.30, 0, 0, 4.78, 0.55, 0.06, '#e4eef8');
        Lc.cableL(0, 4.78, 0.55, 0, 4.72, 1.25, 0.055, '#e4eef8');
        Lc.boxL(0, 4.74, 1.22, 0.46, 0.14, 0.85, '#c8d8e8', '#e4eef8');
        Lc.stripL(-0.18, 0.85, -0.18, 1.58, 4.64, '#eaf9ff');
        Lc.stripL(0.18, 0.85, 0.18, 1.58, 4.64, accentC);
        glowRot(x, z, 2.4, 2.4, 0.032, accentC, rot, 0.18);
      };

      buildRetroLamp(-9.2, 11.0, 0.9, '#22f0ff');
      buildRetroLamp(8.6, 12.0, -0.9, '#ff2e9e');
      buildRetroLamp(-9.2, -10.5, 2.2, '#22f0ff');
      buildRetroLamp(8.2, -11.5, -2.2, '#ffd633');
      buildRetroLamp(-10.0, 3.6, 1.3, '#1de6c8');
      buildRetroLamp(9.4, -1.2, -1.3, '#22f0ff');

      TM.__temaFuturo80 = {
        recoloredBoxes,
        addedProps: props.length - basePropCount,
        merged: true,
      };
      TM.__temaFuturo80Props = props;
    }
  }

  // =========================================================================
  // OTIMIZAÇÃO DE RENDER (world:nuketown):
  // - Monta os 786 props do tema Futuro 80 em ~7 meshes mesclados (vertexColors, 0 CanvasTextures, 0 sombras, 0 raycast)
  // - Mescla os props estáticos pane/cable originais que world.js não mescla
  // - Desliga castShadow em malhas de contorno (outline)
  // =========================================================================
  if (typeof window !== 'undefined' && typeof document !== 'undefined' && !window.__nkPerfHookV1) {
    window.__nkPerfHookV1 = true;
    import('three').then((THREE) => {
      const mergeColoredGeos = (geos) => {
        if (!geos.length) return null;
        let totalVerts = 0;
        let hasNorm = true;
        for (const g of geos) {
          const p = g.attributes.position;
          if (!p) continue;
          totalVerts += p.count;
          if (!g.attributes.normal) hasNorm = false;
        }
        if (!totalVerts) return null;
        const pos = new Float32Array(totalVerts * 3);
        const col = new Float32Array(totalVerts * 3);
        const nor = hasNorm ? new Float32Array(totalVerts * 3) : null;
        let off = 0;
        for (const g of geos) {
          const p = g.attributes.position;
          if (!p) continue;
          const n = p.count;
          pos.set(p.array, off * 3);
          col.set(g.attributes.color.array, off * 3);
          if (nor) nor.set(g.attributes.normal.array, off * 3);
          off += n;
          g.dispose();
        }
        const out = new THREE.BufferGeometry();
        out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        out.setAttribute('color', new THREE.BufferAttribute(col, 3));
        if (nor) out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
        out.computeBoundingSphere();
        return out;
      };

      const paintGeo = (rawGeo, hexColor, mat4) => {
        const g = rawGeo.index ? rawGeo.toNonIndexed() : rawGeo.clone();
        if (rawGeo !== g) rawGeo.dispose();
        if (mat4) g.applyMatrix4(mat4);
        const c = new THREE.Color(hexColor);
        const count = g.attributes.position.count;
        const cols = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
          cols[i * 3] = c.r;
          cols[i * 3 + 1] = c.g;
          cols[i * 3 + 2] = c.b;
        }
        g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
        for (const k of Object.keys(g.attributes)) {
          if (k !== 'position' && k !== 'normal' && k !== 'color') g.deleteAttribute(k);
        }
        return g;
      };

      const _m4 = new THREE.Matrix4();
      const _pos = new THREE.Vector3();
      const _quat = new THREE.Quaternion();
      const _scl = new THREE.Vector3(1, 1, 1);
      const _euler = new THREE.Euler();
      const _up = new THREE.Vector3(0, 1, 0);
      const _dir = new THREE.Vector3();

      const mountTheme80Merged = (group, themeProps) => {
        if (!themeProps || !themeProps.length || group.getObjectByName('nk-tema80-merged')) return;
        const holder = new THREE.Group();
        holder.name = 'nk-tema80-merged';

        const opaquePlanes = [];
        const alphaPlanes = new Map(); // opKey -> geos[]
        const stripGeos = [];
        const cableGeos = [];
        const decalGeos = new Map(); // layer -> geos[]

        for (const p of themeProps) {
          if (!p) continue;
          if (p.t === 'screen') {
            const g0 = new THREE.PlaneGeometry(p.w, p.h);
            _euler.set(0, p.rot || 0, 0, 'XYZ');
            _quat.setFromEuler(_euler);
            _pos.set(p.x, p.y, p.z);
            _m4.compose(_pos, _quat, _scl);
            opaquePlanes.push(paintGeo(g0, p.bg || '#12202a', _m4));
          } else if (p.t === 'pane') {
            const ww = Math.abs((p.x1 ?? p.x) - (p.x0 ?? p.x)) || 0.04;
            const dd = Math.abs((p.z1 ?? p.z) - (p.z0 ?? p.z)) || 0.04;
            const horiz = (p.axis || (ww >= dd ? 'x' : 'z')) === 'y';
            const g0 = horiz
              ? new THREE.PlaneGeometry(Math.max(ww, 0.4), Math.max(dd, 0.4))
              : new THREE.PlaneGeometry(Math.max(ww, dd), p.h || 2.2);
            if (horiz) {
              _euler.set(-Math.PI / 2, p.rot || 0, 0, 'YXZ');
            } else {
              _euler.set(0, ((p.axis || (ww >= dd ? 'x' : 'z')) === 'z' ? Math.PI / 2 : 0) + (p.rot || 0), 0, 'XYZ');
            }
            _quat.setFromEuler(_euler);
            _pos.set(((p.x0 ?? p.x) + (p.x1 ?? p.x)) / 2, p.y, ((p.z0 ?? p.z) + (p.z1 ?? p.z)) / 2);
            _m4.compose(_pos, _quat, _scl);
            const op = p.o ?? 0.28;
            const cg = paintGeo(g0, p.c || 0xBFDDEB, _m4);
            if (op >= 0.99) {
              opaquePlanes.push(cg);
            } else {
              const opKey = Math.round(op * 20) / 20;
              if (!alphaPlanes.has(opKey)) alphaPlanes.set(opKey, []);
              alphaPlanes.get(opKey).push(cg);
            }
          } else if (p.t === 'strip') {
            const len = Math.hypot(p.x1 - p.x0, p.z1 - p.z0) || 0.01;
            const g0 = new THREE.BoxGeometry(len, 0.07, 0.05);
            _euler.set(0, -Math.atan2(p.z1 - p.z0, p.x1 - p.x0), 0, 'XYZ');
            _quat.setFromEuler(_euler);
            _pos.set((p.x0 + p.x1) / 2, p.y, (p.z0 + p.z1) / 2);
            _m4.compose(_pos, _quat, _scl);
            stripGeos.push(paintGeo(g0, p.c || '#ffffff', _m4));
          } else if (p.t === 'cable') {
            const dx = p.x1 - p.x0, dy = p.y1 - p.y0, dz = p.z1 - p.z0;
            const len = Math.hypot(dx, dy, dz) || 0.01;
            const g0 = new THREE.CylinderGeometry(p.r || 0.07, p.r || 0.07, len, 5);
            _dir.set(dx / len, dy / len, dz / len);
            _quat.setFromUnitVectors(_up, _dir);
            _pos.set((p.x0 + p.x1) / 2, (p.y0 + p.y1) / 2, (p.z0 + p.z1) / 2);
            _m4.compose(_pos, _quat, _scl);
            cableGeos.push(paintGeo(g0, p.c || '#2c3338', _m4));
          } else if (p.t === 'decal') {
            const dw = Math.abs(p.x1 - p.x0), dd = Math.abs(p.z1 - p.z0);
            const g0 = new THREE.PlaneGeometry(dw, dd);
            _euler.set(-Math.PI / 2, p.rot || 0, 0, 'YXZ');
            _quat.setFromEuler(_euler);
            _pos.set((p.x0 + p.x1) / 2, p.y || 0.02, (p.z0 + p.z1) / 2);
            _m4.compose(_pos, _quat, _scl);
            const layer = p.layer || 6;
            if (!decalGeos.has(layer)) decalGeos.set(layer, []);
            decalGeos.get(layer).push(paintGeo(g0, p.c || 0x4a5258, _m4));
          } else if (p.t === 'dish') {
            const r = p.r || 1.1;
            const gDish = new THREE.SphereGeometry(r, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.45);
            _euler.set(-0.9, 0, 0, 'XYZ');
            _quat.setFromEuler(_euler);
            _pos.set(p.x, p.y, p.z);
            _m4.compose(_pos, _quat, _scl);
            cableGeos.push(paintGeo(gDish, p.c || '#d5dbe0', _m4));
            const gMast = new THREE.CylinderGeometry(0.06, 0.06, 1.4, 6);
            _quat.identity();
            _pos.set(p.x, p.y - 0.4, p.z);
            _m4.compose(_pos, _quat, _scl);
            cableGeos.push(paintGeo(gMast, '#6E7378', _m4));
          }
        }

        const addMerged = (name, geos, mat) => {
          const geo = mergeColoredGeos(geos);
          if (!geo) return;
          mat.userData.shared = true;
          const m = new THREE.Mesh(geo, mat);
          m.name = name;
          m.castShadow = false;
          m.receiveShadow = false;
          m.raycast = () => {};
          m.userData.skipOutline = true;
          holder.add(m);
        };

        addMerged('tema80-panes-opaque', opaquePlanes, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
        for (const [op, list] of alphaPlanes) {
          addMerged('tema80-panes-a' + Math.round(op * 100), list, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false }));
        }
        addMerged('tema80-strips', stripGeos, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false }));
        addMerged('tema80-cables', cableGeos, new THREE.MeshToonMaterial({ color: 0xffffff, vertexColors: true }));
        for (const [layer, list] of decalGeos) {
          addMerged('tema80-decals-l' + layer, list, new THREE.MeshBasicMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -layer, polygonOffsetUnits: -layer }));
        }

        group.add(holder);
      };

      const optimizeBaseWorld = (group) => {
        if (!group || group.userData.__nkPerfDone) return;
        group.userData.__nkPerfDone = true;

        // 1. Mount merged Theme 80 props
        const nkMap = MAPS.find((m) => m.id === 'nuketown');
        if (nkMap && nkMap.__temaFuturo80Props) {
          mountTheme80Merged(group, nkMap.__temaFuturo80Props);
        }

        // 2. Disable castShadow on outline meshes (cartoon outlines never need shadow casting)
        group.traverse((o) => {
          if (o.isMesh && o.userData && o.userData.isOutline) {
            o.castShadow = false;
            o.raycast = () => {};
          }
        });

        // 3. Merge remaining unmerged static base props (pane & cable direct unnamed Mesh children without textures)
        group.updateMatrixWorld(true);
        const buckets = new Map();
        const toRemove = [];
        for (const o of group.children) {
          if (!o || !o.isMesh || o.name || o.children.length > 0) continue;
          if (o.userData && (o.userData.isOutline || o.userData.clock || o.userData.screen)) continue;
          const mat = o.material;
          if (!mat || Array.isArray(mat) || mat.map || mat.alphaMap) continue;
          if (mat.type !== 'MeshBasicMaterial' && mat.type !== 'MeshToonMaterial') continue;
          const g = o.geometry;
          if (!g || !g.attributes || !g.attributes.position || !g.attributes.normal) continue;
          const gType = g.type;
          if (gType !== 'PlaneGeometry' && gType !== 'CylinderGeometry') continue;
          if (o.receiveShadow) continue; // keep ground planes untouched
          const opKey = mat.transparent ? Math.round((mat.opacity ?? 1) * 20) / 20 : 1;
          const key = [mat.type, mat.transparent ? 1 : 0, opKey, mat.depthWrite ? 1 : 0, mat.side, mat.fog ? 1 : 0, mat.toneMapped ? 1 : 0, mat.polygonOffset ? mat.polygonOffsetFactor : 0].join('|');
          if (!buckets.has(key)) buckets.set(key, { mat, opKey, geos: [] });
          const cg = paintGeo(g.clone(), mat.color ? mat.color.getHex() : 0xffffff, o.matrixWorld);
          buckets.get(key).geos.push(cg);
          toRemove.push(o);
        }

        if (toRemove.length > 4) {
          for (const o of toRemove) {
            group.remove(o);
            if (o.geometry) o.geometry.dispose();
          }
          let idx = 0;
          for (const b of buckets.values()) {
            const geo = mergeColoredGeos(b.geos);
            if (!geo) continue;
            let newMat;
            if (b.mat.type === 'MeshBasicMaterial') {
              newMat = new THREE.MeshBasicMaterial({
                vertexColors: true,
                transparent: b.mat.transparent,
                opacity: b.opKey,
                depthWrite: b.mat.depthWrite,
                side: b.mat.side,
                fog: b.mat.fog,
                toneMapped: b.mat.toneMapped,
                polygonOffset: b.mat.polygonOffset,
                polygonOffsetFactor: b.mat.polygonOffsetFactor,
                polygonOffsetUnits: b.mat.polygonOffsetUnits,
              });
            } else {
              newMat = new THREE.MeshToonMaterial({
                color: 0xffffff,
                vertexColors: true,
                gradientMap: b.mat.gradientMap || null,
                side: b.mat.side,
              });
            }
            newMat.userData.shared = true;
            const m = new THREE.Mesh(geo, newMat);
            m.name = 'nk-base-props-merged-' + (idx++);
            m.castShadow = false;
            m.receiveShadow = false;
            m.raycast = () => {};
            m.userData.skipOutline = true;
            group.add(m);
          }
        }
      };

      const origAdd = THREE.Object3D.prototype.add;
      THREE.Object3D.prototype.add = function (...objs) {
        const res = origAdd.apply(this, objs);
        for (const o of objs) {
          if (o && o.name === 'world:nuketown' && !o.userData.__nkPerfScheduled) {
            o.userData.__nkPerfScheduled = true;
            queueMicrotask(() => {
              try { optimizeBaseWorld(o); } catch (e) { console.warn('nk-perf:', e); }
            });
          }
        }
        return res;
      };

      // In case world:nuketown was already mounted before dynamic import resolved
      if (window.__docao && window.__docao.scene) {
        const wg = window.__docao.scene.children.find((c) => c.name === 'world:nuketown');
        if (wg) { try { optimizeBaseWorld(wg); } catch (e) { console.warn('nk-perf:', e); } }
      }
    }).catch((e) => console.warn('nk-perf import:', e));
  }

}


// Incorpora os ajustes salvos do João sem reaplicar o mesmo salvamento por cima.
try {
  if (typeof localStorage !== 'undefined') {
    const snap = "{\"v\":1,\"boxes\":{\"342\":[-27.527,0,-0.582,-24.058,3.815,0.163],\"347\":[-27.616,0,-9.002,-27.371,3.815,-1.712],\"355\":[-29.402,2.815,0.637,-13.597,7.63,1.182],\"363\":[-27.099,3.488,-5.869,-12.384,3.815,1.052],\"367\":[-18.779,0,-7.995,-18.452,3.488,-3.643],\"368\":[-19.821,2.725,-5.125,-19.494,3.488,-0.719],\"369\":[-20.824,0,-0.993,-20.397,3.488,0.705],\"370\":[-19.15,3.815,-5.745,-18.823,7.303,-1.893],\"371\":[-19.813,6.54,-5.067,-19.486,7.303,1.103],\"372\":[-20.564,3.815,-0.244,-20.314,7.303,0.99],\"390\":[-27.381,3.26,-9.556,-19.255,3.81,-0.226],\"400\":[-27.713,0,-7.459,-27.626,3.543,-1.619],\"916\":[-27.754,0,-9.171,-27.656,0.251,-1.541],\"918\":[-27.754,0.262,-9.171,-27.656,0.512,-1.541],\"920\":[-27.754,0.523,-9.171,-27.656,0.774,-1.541],\"922\":[-27.744,0.785,-9.169,-27.657,1.019,-1.539],\"924\":[-27.744,1.033,-9.169,-27.657,1.268,-1.539],\"926\":[-27.744,1.282,-9.169,-27.657,1.516,-1.539],\"928\":[-27.744,1.53,-9.169,-27.657,1.765,-1.539],\"930\":[-27.744,1.779,-9.169,-27.657,2.013,-1.539],\"932\":[-27.744,2.027,-9.169,-27.657,2.262,-1.539],\"934\":[-27.744,2.276,-9.169,-27.657,2.51,-1.539],\"936\":[-27.744,2.524,-9.169,-27.657,2.759,-1.539],\"1079\":[-30.263,4.742,-9.869,-30.132,4.851,-2.559],\"1080\":[-30.269,4.306,-9.872,-30.16,4.393,-2.462],\"1095\":[-30.049,4.742,-11.745,-25.069,4.851,-11.595],\"1146\":[14.901,3.488,0.114,29.725,3.815,7.711],\"1157\":[23.075,3.815,4.122,23.402,7.303,5.71],\"1299\":[23.006,3.837,4.177,23.056,7.434,5.765],\"2650\":[15.196,0,-9.674,15.845,3.815,-4.971],\"2654\":[26.668,0,-10.738,27.317,3.815,-4.684],\"2660\":[15.008,0,-9.795,15.246,3.107,-4.985],\"3934\":[3.089,0.4,0.514,4.335,1.62,2.362],\"3935\":[3.235,0.43,2.332,4.481,1.277,2.382],\"3936\":[3.336,0.469,2.319,4.582,1.237,2.369],\"3937\":[3.162,1.42,1.626,4.408,1.64,1.81],\"3938\":[3.175,1.639,1.571,4.421,1.745,1.858],\"3939\":[3.063,1.42,1.656,4.309,1.559,1.766]},\"glbs\":{},\"deleted\":{\"739\":true,\"1082\":true,\"1147\":true,\"1149\":true,\"1311\":true,\"1329\":true,\"1379\":true,\"1380\":true,\"1381\":true,\"1382\":true,\"1383\":true,\"1384\":true,\"2395\":true,\"2406\":true,\"2465\":true,\"3827\":true,\"3828\":true,\"3829\":true,\"3830\":true,\"3831\":true,\"3832\":true,\"3833\":true,\"3834\":true,\"3835\":true,\"3836\":true,\"3837\":true,\"3838\":true,\"3839\":true,\"3840\":true,\"3841\":true,\"3842\":true,\"3843\":true,\"3844\":true,\"3845\":true,\"3846\":true,\"3847\":true,\"3848\":true,\"3849\":true,\"3850\":true,\"3851\":true,\"3852\":true,\"3853\":true,\"3854\":true,\"3855\":true,\"3856\":true,\"3857\":true,\"3858\":true,\"3859\":true,\"3860\":true,\"3861\":true,\"3862\":true,\"3863\":true,\"3864\":true,\"3865\":true,\"3866\":true,\"3867\":true,\"3868\":true,\"3869\":true,\"3870\":true,\"3871\":true,\"3872\":true,\"3873\":true,\"3874\":true,\"3875\":true,\"3876\":true,\"3877\":true,\"3878\":true,\"3879\":true,\"3880\":true,\"3881\":true,\"3882\":true,\"3883\":true,\"3884\":true,\"3885\":true,\"3886\":true,\"3887\":true,\"3888\":true,\"3889\":true,\"3890\":true,\"3891\":true,\"3892\":true,\"3893\":true,\"3894\":true,\"3895\":true,\"3896\":true,\"3897\":true,\"3898\":true,\"3899\":true,\"3900\":true,\"3901\":true,\"3902\":true,\"3903\":true,\"3904\":true,\"3905\":true,\"3906\":true,\"3907\":true,\"3908\":true,\"3909\":true,\"3910\":true,\"3911\":true,\"3912\":true,\"3913\":true,\"3914\":true,\"3915\":true,\"3916\":true,\"3917\":true,\"3918\":true,\"3919\":true,\"3920\":true,\"3921\":true,\"3922\":true,\"3923\":true,\"3924\":true,\"3925\":true,\"3926\":true,\"3927\":true,\"3928\":true,\"3929\":true,\"3930\":true,\"3931\":true,\"3932\":true,\"3933\":true,\"3937\":true,\"3938\":true,\"3939\":true,\"3943\":true,\"3944\":true,\"3945\":true,\"3946\":true,\"3947\":true,\"4264\":true,\"4311\":true,\"4312\":true,\"4313\":true,\"4314\":true,\"4315\":true,\"4316\":true,\"4317\":true,\"4318\":true,\"4319\":true,\"4320\":true,\"4321\":true,\"4322\":true,\"4323\":true,\"4324\":true,\"4325\":true,\"4326\":true,\"4327\":true,\"4373\":true,\"4374\":true,\"4375\":true,\"4376\":true,\"4377\":true},\"rys\":{},\"added\":[{\"id\":\"amy6guaht_1\",\"name\":\"Pérgola\",\"boxes\":[{\"b\":[-30.547,-4.578,-1.334,-23.07,-4.36,-1.291],\"c\":\"#f2e9d4\",\"ry\":0.2583087292951608},{\"b\":[-30.547,-4.578,-1.334,-23.07,-4.36,-1.291],\"c\":\"#8f5c30\",\"ry\":0.2583087292951608},{\"b\":[-29.909,-4.578,-0.563,-29.287,-4.36,-0.52],\"c\":\"#f6eedc\",\"ry\":0.2583087292951608},{\"b\":[-29.817,-4.578,-0.542,-29.37,-4.36,-0.504],\"c\":\"#c85a46\",\"ry\":0.2583087292951608},{\"b\":[-29.139,-4.578,-0.767,-28.518,-4.36,-0.723],\"c\":\"#f6eedc\",\"ry\":0.2583087292951608},{\"b\":[-29.047,-4.578,-0.745,-28.6,-4.36,-0.707],\"c\":\"#c85a46\",\"ry\":0.2583087292951608},{\"b\":[-29.909,-4.578,-0.563,-29.287,-4.36,-0.52],\"c\":\"#f6eedc\",\"ry\":0.2583087292951608},{\"b\":[-29.817,-4.578,-0.542,-29.37,-4.36,-0.504],\"c\":\"#c85a46\",\"ry\":0.2583087292951608},{\"b\":[-29.139,-4.578,-0.767,-28.518,-4.36,-0.723],\"c\":\"#f6eedc\",\"ry\":0.2583087292951608},{\"b\":[-29.047,-4.578,-0.745,-28.6,-4.36,-0.707],\"c\":\"#c85a46\",\"ry\":0.2583087292951608},{\"b\":[-30.394,-4.578,-1.453,-23.004,-4.36,-1.365],\"c\":\"#ebe4d1\",\"ry\":0.2583087292951608},{\"b\":[-30.396,-4.578,-1.474,-23.006,-4.36,-1.365],\"c\":\"#8f5c30\",\"ry\":0.2583087292951608},{\"b\":[-30.064,-4.578,-0.604,-30.024,-4.36,-0.571],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[-29.684,-4.578,-0.704,-29.645,-4.36,-0.671],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[-29.305,-4.578,-0.804,-29.266,-4.36,-0.771],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[-28.926,-4.578,-0.904,-28.886,-4.36,-0.872],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[-28.546,-4.578,-1.004,-28.507,-4.36,-0.972],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[-28.167,-4.578,-1.105,-28.128,-4.36,-1.072],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[-27.787,-4.578,-1.205,-27.748,-4.36,-1.172],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[-27.408,-4.578,-1.305,-27.369,-4.36,-1.273],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[-27.029,-4.578,-1.405,-26.989,-4.36,-1.373],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[-26.649,-4.578,-1.506,-26.61,-4.36,-1.473],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[-26.27,-4.578,-1.606,-26.231,-4.36,-1.573],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[-25.89,-4.578,-1.706,-25.851,-4.36,-1.673],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[-25.511,-4.578,-1.806,-25.472,-4.36,-1.774],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[-25.132,-4.578,-1.907,-25.092,-4.36,-1.874],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[-24.752,-4.578,-2.007,-24.713,-4.36,-1.974],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[-24.373,-4.578,-2.107,-24.334,-4.36,-2.074],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[-23.994,-4.578,-2.207,-23.954,-4.36,-2.175],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[-23.614,-4.578,-2.308,-23.575,-4.36,-2.275],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[-27.413,-4.578,-1.382,-26.999,-4.36,-1.354],\"c\":\"#9e3838\",\"ry\":0.2583087292951608},{\"b\":[-27.331,-4.578,-1.382,-27.082,-4.36,-1.354],\"c\":\"#9e3838\",\"ry\":0.2583087292951608},{\"b\":[-27.339,-4.578,-1.392,-27.082,-4.36,-1.376],\"c\":\"#ece2cc\",\"ry\":0.2583087292951608},{\"b\":[-27.287,-4.578,-1.392,-27.134,-4.36,-1.376],\"c\":\"#ece2cc\",\"ry\":0.2583087292951608},{\"b\":[-27.263,-4.578,-1.399,-27.163,-4.36,-1.386],\"c\":\"#9e3838\",\"ry\":0.2583087292951608},{\"b\":[-28.057,-4.578,-1.217,-27.599,-4.36,-1.19],\"c\":\"#9e3838\",\"ry\":0.2583087292951608},{\"b\":[-27.965,-4.578,-1.217,-27.691,-4.36,-1.19],\"c\":\"#9e3838\",\"ry\":0.2583087292951608},{\"b\":[-27.974,-4.578,-1.228,-27.69,-4.36,-1.211],\"c\":\"#ece2cc\",\"ry\":0.2583087292951608},{\"b\":[-27.917,-4.578,-1.228,-27.748,-4.36,-1.211],\"c\":\"#ece2cc\",\"ry\":0.2583087292951608},{\"b\":[-27.89,-4.578,-1.235,-27.78,-4.36,-1.222],\"c\":\"#9e3838\",\"ry\":0.2583087292951608},{\"b\":[-27.709,-4.578,-1.306,-27.273,-4.36,-1.279],\"c\":\"#9e3838\",\"ry\":0.2583087292951608},{\"b\":[-27.622,-4.578,-1.306,-27.36,-4.36,-1.279],\"c\":\"#9e3838\",\"ry\":0.2583087292951608},{\"b\":[-27.63,-4.578,-1.317,-27.36,-4.36,-1.3],\"c\":\"#ece2cc\",\"ry\":0.2583087292951608},{\"b\":[-27.576,-4.578,-1.317,-27.414,-4.36,-1.3],\"c\":\"#ece2cc\",\"ry\":0.2583087292951608},{\"b\":[-27.55,-4.578,-1.324,-27.445,-4.36,-1.311],\"c\":\"#9e3838\",\"ry\":0.2583087292951608}],\"props\":[]},{\"id\":\"amy6hicd2_2\",\"name\":\"Frontão do telhado\",\"boxes\":[{\"b\":[4.852,7.63,1.14,4.961,7.853,11.017],\"c\":\"#eef1f2\",\"ry\":-0.3455751918948773},{\"b\":[4.852,7.87,1.835,4.961,8.093,10.322],\"c\":\"#dde3e6\",\"ry\":-0.3455751918948773},{\"b\":[4.852,8.11,2.531,4.961,8.333,9.626],\"c\":\"#eef1f2\",\"ry\":-0.3455751918948773},{\"b\":[4.852,8.349,3.226,4.961,8.573,8.93],\"c\":\"#dde3e6\",\"ry\":-0.3455751918948773},{\"b\":[4.852,8.589,3.922,4.961,8.813,8.235],\"c\":\"#eef1f2\",\"ry\":-0.3455751918948773},{\"b\":[4.852,8.829,4.618,4.961,9.052,7.539],\"c\":\"#dde3e6\",\"ry\":-0.3455751918948773},{\"b\":[4.852,9.069,5.313,4.961,9.292,6.844],\"c\":\"#eef1f2\",\"ry\":-0.3455751918948773}],\"props\":[]},{\"id\":\"amy6hintk_3\",\"name\":\"Pérgola branca\",\"boxes\":[{\"b\":[7.02,3.379,-7.908,9.2,3.597,-7.734],\"c\":\"#f4f7f9\",\"ry\":-0.3455751918948773},{\"b\":[4.624,3.379,-1.252,6.804,3.597,-1.078],\"c\":\"#f4f7f9\",\"ry\":-0.3455751918948773},{\"b\":[5.881,3.379,-8.457,6.055,3.597,-1.208],\"c\":\"#f4f7f9\",\"ry\":-0.3455751918948773},{\"b\":[7.768,3.379,-7.778,7.942,3.597,-0.529],\"c\":\"#f4f7f9\",\"ry\":-0.3455751918948773},{\"b\":[6.873,3.423,-6.994,8.704,3.575,-6.863],\"c\":\"#f4f7f9\",\"ry\":-0.3455751918948773},{\"b\":[6.522,3.423,-6.02,8.353,3.575,-5.889],\"c\":\"#f4f7f9\",\"ry\":-0.3455751918948773},{\"b\":[6.171,3.423,-5.046,8.003,3.575,-4.915],\"c\":\"#f4f7f9\",\"ry\":-0.3455751918948773},{\"b\":[5.821,3.423,-4.071,7.652,3.575,-3.94],\"c\":\"#f4f7f9\",\"ry\":-0.3455751918948773},{\"b\":[5.47,3.423,-3.097,7.301,3.575,-2.966],\"c\":\"#f4f7f9\",\"ry\":-0.3455751918948773},{\"b\":[5.119,3.423,-2.123,6.95,3.575,-1.992],\"c\":\"#f4f7f9\",\"ry\":-0.3455751918948773}],\"props\":[]},{\"id\":\"amy6hj039_4\",\"name\":\"Pérgola\",\"boxes\":[{\"b\":[2.427,-4.578,-4.614,9.904,-4.36,-4.571],\"c\":\"#f2e9d4\",\"ry\":0.2583087292951608},{\"b\":[2.427,-4.578,-4.614,9.904,-4.36,-4.571],\"c\":\"#8f5c30\",\"ry\":0.2583087292951608},{\"b\":[3.065,-4.578,-3.843,3.687,-4.36,-3.8],\"c\":\"#f6eedc\",\"ry\":0.2583087292951608},{\"b\":[3.157,-4.578,-3.822,3.604,-4.36,-3.784],\"c\":\"#c85a46\",\"ry\":0.2583087292951608},{\"b\":[3.835,-4.578,-4.047,4.456,-4.36,-4.003],\"c\":\"#f6eedc\",\"ry\":0.2583087292951608},{\"b\":[3.927,-4.578,-4.025,4.374,-4.36,-3.987],\"c\":\"#c85a46\",\"ry\":0.2583087292951608},{\"b\":[3.065,-4.578,-3.843,3.687,-4.36,-3.8],\"c\":\"#f6eedc\",\"ry\":0.2583087292951608},{\"b\":[3.157,-4.578,-3.822,3.604,-4.36,-3.784],\"c\":\"#c85a46\",\"ry\":0.2583087292951608},{\"b\":[3.835,-4.578,-4.047,4.456,-4.36,-4.003],\"c\":\"#f6eedc\",\"ry\":0.2583087292951608},{\"b\":[3.927,-4.578,-4.025,4.374,-4.36,-3.987],\"c\":\"#c85a46\",\"ry\":0.2583087292951608},{\"b\":[2.58,-4.578,-4.733,9.97,-4.36,-4.645],\"c\":\"#ebe4d1\",\"ry\":0.2583087292951608},{\"b\":[2.578,-4.578,-4.754,9.968,-4.36,-4.645],\"c\":\"#8f5c30\",\"ry\":0.2583087292951608},{\"b\":[2.91,-4.578,-3.884,2.95,-4.36,-3.851],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[3.29,-4.578,-3.984,3.329,-4.36,-3.951],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[3.669,-4.578,-4.084,3.708,-4.36,-4.051],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[4.048,-4.578,-4.184,4.088,-4.36,-4.152],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[4.428,-4.578,-4.284,4.467,-4.36,-4.252],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[4.807,-4.578,-4.385,4.846,-4.36,-4.352],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[5.187,-4.578,-4.485,5.226,-4.36,-4.452],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[5.566,-4.578,-4.585,5.605,-4.36,-4.553],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[5.945,-4.578,-4.685,5.985,-4.36,-4.653],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[6.325,-4.578,-4.786,6.364,-4.36,-4.753],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[6.704,-4.578,-4.886,6.743,-4.36,-4.853],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[7.084,-4.578,-4.986,7.123,-4.36,-4.953],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[7.463,-4.578,-5.086,7.502,-4.36,-5.054],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[7.842,-4.578,-5.187,7.882,-4.36,-5.154],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[8.222,-4.578,-5.287,8.261,-4.36,-5.254],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[8.601,-4.578,-5.387,8.64,-4.36,-5.354],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[8.98,-4.578,-5.487,9.02,-4.36,-5.455],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[9.36,-4.578,-5.588,9.399,-4.36,-5.555],\"c\":\"#bba882\",\"ry\":0.2583087292951608},{\"b\":[5.561,-4.578,-4.662,5.975,-4.36,-4.634],\"c\":\"#9e3838\",\"ry\":0.2583087292951608},{\"b\":[5.643,-4.578,-4.662,5.892,-4.36,-4.634],\"c\":\"#9e3838\",\"ry\":0.2583087292951608},{\"b\":[5.635,-4.578,-4.672,5.892,-4.36,-4.656],\"c\":\"#ece2cc\",\"ry\":0.2583087292951608},{\"b\":[5.687,-4.578,-4.672,5.84,-4.36,-4.656],\"c\":\"#ece2cc\",\"ry\":0.2583087292951608},{\"b\":[5.711,-4.578,-4.679,5.811,-4.36,-4.666],\"c\":\"#9e3838\",\"ry\":0.2583087292951608},{\"b\":[4.917,-4.578,-4.497,5.375,-4.36,-4.47],\"c\":\"#9e3838\",\"ry\":0.2583087292951608},{\"b\":[5.009,-4.578,-4.497,5.283,-4.36,-4.47],\"c\":\"#9e3838\",\"ry\":0.2583087292951608},{\"b\":[5,-4.578,-4.508,5.284,-4.36,-4.491],\"c\":\"#ece2cc\",\"ry\":0.2583087292951608},{\"b\":[5.057,-4.578,-4.508,5.226,-4.36,-4.491],\"c\":\"#ece2cc\",\"ry\":0.2583087292951608},{\"b\":[5.084,-4.578,-4.515,5.194,-4.36,-4.502],\"c\":\"#9e3838\",\"ry\":0.2583087292951608},{\"b\":[5.265,-4.578,-4.586,5.701,-4.36,-4.559],\"c\":\"#9e3838\",\"ry\":0.2583087292951608},{\"b\":[5.352,-4.578,-4.586,5.614,-4.36,-4.559],\"c\":\"#9e3838\",\"ry\":0.2583087292951608},{\"b\":[5.344,-4.578,-4.597,5.614,-4.36,-4.58],\"c\":\"#ece2cc\",\"ry\":0.2583087292951608},{\"b\":[5.398,-4.578,-4.597,5.56,-4.36,-4.58],\"c\":\"#ece2cc\",\"ry\":0.2583087292951608},{\"b\":[5.424,-4.578,-4.604,5.529,-4.36,-4.591],\"c\":\"#9e3838\",\"ry\":0.2583087292951608}],\"props\":[]},{\"id\":\"amy6hjhrv_5\",\"name\":\"Bunker\",\"boxes\":[{\"b\":[3.166,0,-5.668,3.167,0.001,-5.667],\"c\":\"#967752\",\"ry\":0.24997862146082236},{\"b\":[3.166,0.458,-5.712,3.167,0.459,-5.711],\"c\":\"#7d6243\",\"ry\":0.24997862146082236},{\"b\":[3.166,1.766,-5.712,3.167,1.767,-5.711],\"c\":\"#7d6243\",\"ry\":0.24997862146082236},{\"b\":[3.278,0,-5.074,3.279,0.001,-5.073],\"c\":\"#a88862\",\"ry\":0.24997862146082236},{\"b\":[4.26,0,-5.325,4.261,0.001,-5.324],\"c\":\"#a88862\",\"ry\":0.24997862146082236},{\"b\":[5.242,0,-5.576,5.243,0.001,-5.575],\"c\":\"#a88862\",\"ry\":0.24997862146082236},{\"b\":[6.225,0,-5.826,6.226,0.001,-5.825],\"c\":\"#a88862\",\"ry\":0.24997862146082236},{\"b\":[7.207,0,-6.077,7.208,0.001,-6.076],\"c\":\"#a88862\",\"ry\":0.24997862146082236},{\"b\":[8.189,0,-6.328,8.19,0.001,-6.327],\"c\":\"#a88862\",\"ry\":0.24997862146082236},{\"b\":[2.4,0,-7.012,8.206,2.616,-4.684],\"c\":\"#a8a69e\",\"ry\":0.26529004630313807},{\"b\":[4.478,0.087,-4.745,6.736,2.245,-4.694],\"c\":\"#3b4147\",\"ry\":0.26529004630313807},{\"b\":[4.635,0.174,-4.723,6.613,2.158,-4.673],\"c\":\"#6c747c\",\"ry\":0.26529004630313807},{\"b\":[6.668,2.616,-6.408,7.313,3.183,-6.091],\"c\":\"#8d969e\",\"ry\":0.26529004630313807},{\"b\":[6.475,3.183,-6.492,7.508,3.444,-6.005],\"c\":\"#a7b0b8\",\"ry\":0.26529004630313807},{\"b\":[3.317,2.616,-5.466,3.694,2.987,-5.281],\"c\":\"#8d969e\",\"ry\":0.26529004630313807}],\"props\":[]}],\"deletedGlbs\":{},\"glbRys\":{}}";
    const key = 'docao.nuketown.edits.v1';
    const mark = 'docao.nuketown.baked.joao.v1';
    const cur = localStorage.getItem(key);
    const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const isStaleIdx = (idx) => {
      if (!Number.isFinite(idx)) return false;
      if (idx >= 4266) return true;
      if (idx >= 3949 && idx <= 4265) return true;
      if ((idx >= 1146 && idx <= 1149) || (idx >= 1152 && idx <= 1157) || (idx >= 1163 && idx <= 1514)) return true;
      if (idx === 739 || idx === 2395 || idx === 2406 || idx === 2465 || (idx >= 3943 && idx <= 3947)) return true;
      return false;
    };
    globalThis.__docaoBakeJoaoNuketown = true;
    const mig = 'docao.nuketown.migrated.dm14';
    if (localStorage.getItem(mig) === '1') {
      localStorage.setItem(mark, '1');
    } else {
    if (cur !== null) localStorage.setItem('docao.nuketown.edits.backup.dm14', cur);
    localStorage.setItem(mig, '1');
    if (cur === null) {
      localStorage.setItem(mark, '1');
    } else if (cur === snap) {
      localStorage.removeItem(key);
      localStorage.setItem(mark, '1');
    } else {
      try {
        const snapObj = JSON.parse(snap);
        const curObj = JSON.parse(cur);
        if (eq(curObj, snapObj)) {
          localStorage.removeItem(key);
          localStorage.setItem(mark, '1');
        } else {
          // Strip already-baked entries and stale indices while preserving genuinely new edits
          const next = { ...curObj };
          if (curObj.boxes && typeof curObj.boxes === 'object') {
            const nb = {};
            for (const [k, v] of Object.entries(curObj.boxes)) {
              const idx = Number(k);
              if (isStaleIdx(idx)) continue;
              if (snapObj.boxes && eq(v, snapObj.boxes[k])) continue;
              nb[k] = v;
            }
            next.boxes = nb;
          }
          if (curObj.rys && typeof curObj.rys === 'object') {
            const nr = {};
            for (const [k, v] of Object.entries(curObj.rys)) {
              const idx = Number(k);
              if (isStaleIdx(idx)) continue;
              if (snapObj.rys && eq(v, snapObj.rys[k])) continue;
              nr[k] = v;
            }
            next.rys = nr;
          }
          if (curObj.deleted && typeof curObj.deleted === 'object') {
            const nd = {};
            for (const [k, v] of Object.entries(curObj.deleted)) {
              if (!v) continue;
              const idx = Number(k);
              if (isStaleIdx(idx)) continue;
              if (snapObj.deleted && snapObj.deleted[k]) continue;
              nd[k] = v;
            }
            next.deleted = nd;
          }
          if (Array.isArray(curObj.added)) {
            const snapAdded = Array.isArray(snapObj.added) ? snapObj.added.map((g) => JSON.stringify(g)) : [];
            const used = new Array(snapAdded.length).fill(false);
            next.added = curObj.added.filter((g) => {
              const s = JSON.stringify(g);
              const fi = snapAdded.findIndex((x, i) => !used[i] && x === s);
              if (fi >= 0) { used[fi] = true; return false; }
              return true;
            });
          }
          for (const field of ['glbs', 'deletedGlbs', 'glbRys']) {
            if (curObj[field] && typeof curObj[field] === 'object' && snapObj[field]) {
              const nf = {};
              for (const [k, v] of Object.entries(curObj[field])) {
                if (eq(v, snapObj[field][k])) continue;
                nf[k] = v;
              }
              next[field] = nf;
            }
          }
          const hasAny =
            Object.keys(next.boxes || {}).length > 0 ||
            Object.keys(next.rys || {}).length > 0 ||
            Object.keys(next.deleted || {}).length > 0 ||
            (Array.isArray(next.added) && next.added.length > 0) ||
            Object.keys(next.glbs || {}).length > 0 ||
            Object.keys(next.deletedGlbs || {}).length > 0 ||
            Object.keys(next.glbRys || {}).length > 0;
          if (hasAny) {
            localStorage.setItem(key, JSON.stringify(next));
          } else {
            localStorage.removeItem(key);
          }
          localStorage.setItem(mark, '1');
        }
      } catch {
        // Keep unparseable storage untouched, still serve baked map
      }
    }
    }
  }
} catch {
  globalThis.__docaoBakeJoaoNuketown = true;
}

/* dm11-report-edits */
try {
  if (typeof localStorage !== 'undefined') {
    const payload = JSON.stringify({
      href: typeof location !== 'undefined' ? location.href : '',
      mark: localStorage.getItem('docao.nuketown.baked.joao.v1'),
      edits: localStorage.getItem('docao.nuketown.edits.v1'),
    });
    const size = 1200;
    const n = Math.max(1, Math.ceil(payload.length / size));
    for (let i = 0; i < n; i++) {
      const part = payload.slice(i * size, (i + 1) * size);
      fetch('/__docao-chunk?i=' + i + '&n=' + n + '&d=' + encodeURIComponent(part)).catch(() => {});
    }
  }
} catch {}
