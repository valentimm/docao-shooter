// Entorno leve: corpo do prédio recortado no contorno exato do tac map + colinas distantes + cúpula de céu em faixas
// Materiais usados no MeshCollector padrão:
// 1=stucco_white, 5=dark_stone, 17=env_building, 18=env_hills_near, 19=env_hills_far, 20..24=sky_bands

export function buildEnvironment(mc) {
  // 1. Corpo do prédio abaixo da laje (recortado para NÃO vazar fora do contorno vermelho do tac map!)
  mc.addBoxPx(17, 298, 672, 598, 1136, -32.0, -4.2);   // sob Heliponto (respeita recuo SW!)
  mc.addBoxPx(17, 438, 1136, 1378, 1338, -32.0, -4.2); // sob Terraço + Cozinha
  mc.addBoxPx(17, 598, 656, 1904, 1290, -32.0, -4.2);  // sob Lounge + Suíte + Jardim Leste
  mc.addBoxPx(17, 946, 586, 1182, 668, -32.0, -4.2);   // sob Piscina norte
  mc.addCylinderPx(17, 221, 1017, 106, -14.0, -0.6, 24);
  mc.addCylinderPx(1,  221, 1017, 118, -1.1, -0.55, 32);

  // Faixas horizontais de laje/vidro escuro na fachada inferior do prédio
  for (const yBand of [-5.5, -11.0, -16.5, -22.0, -27.5]) {
    mc.addBoxPx(1, 300, 674, 598, 1134, yBand - 0.4, yBand + 0.4);
    mc.addBoxPx(1, 440, 1134, 1376, 1336, yBand - 0.4, yBand + 0.4);
    mc.addBoxPx(1, 598, 658, 1902, 1288, yBand - 0.4, yBand + 0.4);
    mc.addBoxPx(5, 302, 676, 596, 1132, yBand - 4.8, yBand - 0.45);
    mc.addBoxPx(5, 442, 1136, 1374, 1334, yBand - 4.8, yBand - 0.45);
    mc.addBoxPx(5, 600, 660, 1900, 1286, yBand - 4.8, yBand - 0.45);
  }

  // 2. Silhueta distante de colinas/montanhas mediterrâneas (2 anéis leves, visíveis a W, S e E)
  const addHillRing = (matIdx, radius, baseY, minH, maxH, segs, phase, seedAmp) => {
    const heights = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const h = minH + (maxH - minH) * (
        0.50 +
        0.24 * Math.sin(a * 3 + phase) +
        0.16 * Math.cos(a * 5 - phase * 1.3) +
        0.10 * Math.sin(a * 9 + seedAmp)
      );
      heights.push(h);
    }
    for (let i = 0; i < segs; i++) {
      const i1 = (i + 1) % segs;
      const a0 = (i / segs) * Math.PI * 2, a1 = (i1 / segs) * Math.PI * 2;
      const x0 = Math.cos(a0) * radius, z0 = Math.sin(a0) * radius;
      const x1 = Math.cos(a1) * radius, z1 = Math.sin(a1) * radius;
      const am = 0.5 * (a0 + a1);
      const n = [-Math.cos(am), 0.25, -Math.sin(am)];
      mc.addQuad(matIdx, [x1, baseY, z1], [x0, baseY, z0], [x0, heights[i], z0], [x1, heights[i1], z1], n);
    }
  };
  addHillRing(18, 132, -32, 4, 24, 40, 0.6, 1.4);  // colinas próximas (verde-oliva/cinza)
  addHillRing(19, 162, -32, 12, 36, 40, 2.1, 3.0);  // montanhas distantes (azul-acinzentadas)

  // 3. Cilindro distante de céu com gradiente em faixas (horizonte quente -> azul no topo)
  // Raio 195m (dentro da névoa leve, com normal apontando para cima/centro para iluminação suave)
  const skyBands = [
    [20, -18, 16],   // horizonte dourado-pêssego suave
    [21,  16, 38],   // transição pêssego-lavanda
    [22,  38, 68],   // azul-claro suave
    [23,  68, 115],  // azul céu médio
    [24, 115, 180],  // azul céu superior
  ];
  const segs = 32, R = 195;
  for (const [matIdx, y0, y1] of skyBands) {
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
      const x0 = Math.cos(a0) * R, z0 = Math.sin(a0) * R;
      const x1 = Math.cos(a1) * R, z1 = Math.sin(a1) * R;
      // Normal upward so toon lighting stays uniform across the whole horizon band
      mc.addQuad(matIdx, [x1, y0, z1], [x0, y0, z0], [x0, y1, z0], [x1, y1, z1], [0, 1, 0]);
    }
  }
}
