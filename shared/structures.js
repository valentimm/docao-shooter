// ============================================================
//  Geradores de estruturas complexas (DOC-18), montados só com caixas B(), cunhas R() e células de relevo.
//  Sem DOM e sem Three.js: o mapa usa no cliente (world.js) e o servidor lê as mesmas caixas via mapSolids.
//  Tudo devolve uma lista no formato de map.boxes; os itens { wp: [x, y, z] } viram nós extras do grafo
//  dos bots (fin() separa). Convenção: 1 un. = 1 m, y para cima.
//
//  A física já sobe degrau sozinha (STEP = 0,45 m em shared/rules.js, igual no cliente e no servidor),
//  então escada de verdade é só uma pilha de caixas com espelho ≤ 0,3 m. Caixote de 1 m continua bloqueando.
//
//  stairs()       lance reto de degraus (maciço até o chão ou laje fina por degrau)
//  zigzagStairs() escadaria em zigue-zague (vários lances lado a lado com patamar na virada)
//  spiralStairs() escada caracol quadrada em volta de um pilar (lances nos 4 lados, patamar nos cantos)
//  arch()         arco/portal: 2 pilares + verga escalonada (imita a curva)
//  tunnel()       túnel com paredes, teto e arcos de reforço
//  bridge()       ponte suspensa: tabuado com leve barriga, guarda-corpo e postes de cabo
//  catwalk()      passarela em anel retangular suspensa, com guarda-corpo e vãos
//  cliffSteps()   saliências de pedra pra subir pulando (cada uma ~1 m: precisa pular, não sobe andando)
//  terrain()      relevo por heightmap: células com topo bilinear (ramp.hf), com escavação (túnel/caverna) e furos
// ============================================================
export const RISE = 0.3; // espelho padrão do degrau (abaixo do STEP de 0,45 m, com folga)
// piso mínimo: o grafo dos bots (nav.js) simula a caminhada em passos de 0,25 m e o corpo tem raio 0,42 m;
// com piso ≥ 0,4 m nunca cabem dois espelhos na frente do corpo e o bot sobe. Piso menor: o jogador sobe, o bot não.
export const MIN_TREAD = 0.4;
const r3 = (v) => Math.round(v * 1000) / 1000;
const box = (x0, y0, z0, x1, y1, z1, c, extra) => ({ b: [r3(Math.min(x0, x1)), r3(y0), r3(Math.min(z0, z1)), r3(Math.max(x0, x1)), r3(y1), r3(Math.max(z0, z1))], c, ...(extra || {}) });

// Lance reto. Pegada x0..x1 × z0..z1; sobe de y0 a y1 ao longo de axis ('x'|'z') no sentido dir (+1/−1).
// under: 'solid' = cada degrau é maciço até y0 (escadaria de pedra); 'slab' = laje de `th` por degrau (vão livre embaixo).
//  base: até onde o degrau maciço desce (padrão y0; num lance que começa no alto de um patamar, use o chão).
export function stairs({ x0, z0, x1, z1, y0, y1, axis = 'z', dir = 1, rise = RISE, c = '#8d8378', under = 'solid', th = 0.3, wp = true, base }) {
  const out = [], xa = Math.min(x0, x1), xb = Math.max(x0, x1), za = Math.min(z0, z1), zb = Math.max(z0, z1);
  const n = Math.max(1, Math.ceil((y1 - y0) / rise - 1e-6)), h = (y1 - y0) / n;
  const a0 = axis === 'x' ? xa : za, a1 = axis === 'x' ? xb : zb, run = (a1 - a0) / n;
  if (run < MIN_TREAD - 1e-6 && typeof console !== 'undefined') console.warn(`stairs(): piso de ${run.toFixed(2)} m < ${MIN_TREAD} m — o jogador sobe, mas o bot pode não achar caminho`);
  for (let i = 0; i < n; i++) {
    const top = y0 + (i + 1) * h, bot = under === 'solid' ? (base ?? y0) : top - th;
    const s0 = dir > 0 ? a0 + i * run : a1 - (i + 1) * run, s1 = s0 + run;
    out.push(axis === 'x' ? box(s0, bot, za, s1, top, zb, c, { stair: 1 }) : box(xa, bot, s0, xb, top, s1, c, { stair: 1 }));
  }
  if (wp) { // nós do grafo no pé, no meio e no topo (escada estreita fica fora da grade de 2 m)
    const cx = (xa + xb) / 2, cz = (za + zb) / 2, lo = dir > 0 ? a0 : a1, hi = dir > 0 ? a1 : a0, sg = dir > 0 ? 1 : -1;
    const at = (a, y) => out.push({ wp: axis === 'x' ? [r3(a), r3(y), cz] : [cx, r3(y), r3(a)] });
    const L = Math.abs(hi - lo), k = Math.max(1, Math.ceil(L / 2)); // um nó a cada ≤ 2 m (aresta do grafo tem ~3,6 m)
    at(lo - sg * 0.3, y0); // 0,3 m: cabe até no vão de 1 m entre a parede e o primeiro degrau (raio do corpo 0,42)
    for (let j = 1; j < k; j++) { const a = lo + (hi - lo) * j / k, idx = Math.min(n - 1, Math.floor((a - lo) * sg / run)); at(a, y0 + (idx + 1) * h); }
    at(hi - sg * Math.min(0.45, run), y1); // em cima do último degrau (se o topo encosta na parede, o corpo ainda cabe)
    // nós ao lado do pé e do topo: o corpo não sobe um degrau de lado (o espelho do degrau seguinte barra), então o bot
    // precisa contornar até a linha do primeiro/último degrau antes de entrar. Nó dentro de parede é descartado pelo grafo.
    const side = (a, y) => { for (const l of axis === 'x' ? [za - 0.6, zb + 0.6] : [xa - 0.6, xb + 0.6]) out.push({ wp: axis === 'x' ? [r3(a), r3(y), r3(l)] : [r3(l), r3(y), r3(a)] }); };
    side(lo - sg * 0.3, y0); side(hi - sg * Math.min(0.45, run), y1);
  }
  return out;
}

// Escadaria em zigue-zague subindo uma encosta/parede. Os lances correm ao longo de `axis` e se empilham para
// dentro (lado `inward` = +1/−1 no outro eixo): lance 0 por fora, último colado na parede. Patamar em cada virada.
//  x, z: canto de partida (pé do lance 0, lado de fora); len: comprimento do lance; width: largura do lance.
export function zigzagStairs({ x, z, y0, y1, flights = 3, len = 7, width = 2, landing = 2, axis = 'z', dir = 1, inward = 1, rise = RISE, c = '#8d8378', cLanding, under = 'solid' }) {
  const out = [], per = (y1 - y0) / flights;
  for (let f = 0; f < flights; f++) {
    const d = f % 2 ? -dir : dir, ya = y0 + f * per, yb = ya + per;
    const lat0 = (axis === 'z' ? x : z) + inward * f * width, lat1 = lat0 + inward * width;
    const along0 = axis === 'z' ? z : x, s0 = d === dir ? along0 : along0 + dir * len, s1 = s0 + d * len;
    const st = axis === 'z' ? stairs({ x0: lat0, x1: lat1, z0: s0, z1: s1, y0: ya, y1: yb, axis: 'z', dir: d, rise, c, under, base: y0 })
      : stairs({ z0: lat0, z1: lat1, x0: s0, x1: s1, y0: ya, y1: yb, axis: 'x', dir: d, rise, c, under, base: y0 });
    out.push(...st);
    if (f < flights - 1) { // patamar na virada: cobre este lance e o próximo, no fim do lance
      const e = s1, l0 = lat0, l1 = lat1 + inward * width, bot = under === 'solid' ? y0 : yb - 0.3;
      const pa = e, pb = e + d * landing;
      out.push(axis === 'z' ? box(l0, bot, pa, l1, yb, pb, cLanding || c, { stair: 1 }) : box(pa, bot, l0, pb, yb, l1, cLanding || c, { stair: 1 }));
      const mx = (l0 + l1) / 2, mz = (pa + pb) / 2;
      out.push({ wp: axis === 'z' ? [r3(mx), r3(yb), r3(mz)] : [r3(mz), r3(yb), r3(mx)] });
    }
  }
  return out;
}

// Escada caracol quadrada: centro (cx, cz), meia-largura interna `half` (até a face de dentro da parede), pilar de
// meia-largura `core`. Sobe de y0 a y1 no sentido anti-horário visto de cima, começando no lado sul (−z) indo pra +x.
// Degraus em laje (vão livre embaixo pra quem está no lance de baixo). wall: { c, th, doors: [{ side, y }] } fecha a torre.
//  sides: quantos lados (lances) até o topo; escolhe em que canto a escada chega (padrão: o que o espelho `rise` pedir).
export function spiralStairs({ cx, cz, y0, y1, half = 2.7, core = 1.0, rise = RISE, c = '#8d8378', cCore = '#5c524a', th = 0.3, wall = null, startSide = 0, sides }) {
  const out = [], w = half - core; // largura do lance = do pilar à parede
  const run = 2 * half - 2 * w; // trecho reto entre os patamares de canto
  const per = Math.max(1, Math.floor(run / MIN_TREAD + 1e-6)); // degraus por lado (piso ≥ MIN_TREAD)
  const total = sides ? sides * per : Math.ceil((y1 - y0) / rise - 1e-6), h = (y1 - y0) / total;
  // lados: 0 = sul (z = cz−half..cz−core) indo +x; 1 = leste indo +z; 2 = norte indo −x; 3 = oeste indo −z
  let y = y0, k = 0, side = startSide;
  const corner = (sd, yTop) => { // patamar de canto no fim do lado sd
    const q = [[cx + core, cz - half, cx + half, cz - core], [cx + core, cz + core, cx + half, cz + half], [cx - half, cz + core, cx - core, cz + half], [cx - half, cz - half, cx - core, cz - core]][sd];
    out.push(box(q[0], yTop - th, q[1], q[2], yTop, q[3], c, { stair: 1 })); out.push({ wp: [r3((q[0] + q[2]) / 2), r3(yTop), r3((q[1] + q[3]) / 2)] });
  };
  // patamar de partida (canto anterior ao lado inicial); no chão não precisa de laje, só do nó do grafo
  if (y0 > 0.01) corner((startSide + 3) % 4, y0);
  else { const q = [[cx + core, cz - half, cx + half, cz - core], [cx + core, cz + core, cx + half, cz + half], [cx - half, cz + core, cx - core, cz + half], [cx - half, cz - half, cx - core, cz - core]][(startSide + 3) % 4]; out.push({ wp: [r3((q[0] + q[2]) / 2), r3(y0), r3((q[1] + q[3]) / 2)] }); }
  while (k < total) {
    const nSteps = Math.min(per, total - k), step = run / per;
    for (let i = 0; i < nSteps; i++) {
      const top = y + h * (i + 1), a = -half + w + i * step, b = a + step; // ao longo do lado, de −(half−w) a +(half−w)
      let q;
      if (side === 0) q = [cx + a, cz - half, cx + b, cz - core];
      else if (side === 1) q = [cx + core, cz + a, cx + half, cz + b];
      else if (side === 2) q = [cx - b, cz + core, cx - a, cz + half];
      else q = [cx - half, cz - b, cx - core, cz - a];
      out.push(box(q[0], top - th, q[1], q[2], top, q[3], c, { stair: 1 }));
      if (i === Math.floor(nSteps / 2)) out.push({ wp: [r3((q[0] + q[2]) / 2), r3(top), r3((q[1] + q[3]) / 2)] });
    }
    k += nSteps; y += h * nSteps;
    if (nSteps < per) { // último lado incompleto: o resto do trecho vira patamar no alto, até o canto
      const a = -half + w + nSteps * step, b = half - w; let q;
      if (side === 0) q = [cx + a, cz - half, cx + b, cz - core];
      else if (side === 1) q = [cx + core, cz + a, cx + half, cz + b];
      else if (side === 2) q = [cx - b, cz + core, cx - a, cz + half];
      else q = [cx - half, cz - b, cx - core, cz - a];
      out.push(box(q[0], y - th, q[1], q[2], y, q[3], c, { stair: 1 }));
    }
    corner(side, y);
    side = (side + 1) % 4;
  }
  out.push(box(cx - core, y0, cz - core, cx + core, y1 + 0.001, cz + core, cCore)); // pilar central (maciço, dá cobertura)
  if (wall) {
    const t = wall.th || 0.3, wc = wall.c || cCore, H = (wall.h ?? (y1 - y0 + 2.6));
    const doors = wall.doors || []; // { side: 's'|'n'|'w'|'e', a, b (ao longo), y (piso), h }
    const seg = (sd, x0, z0, x1, z1) => {
      const ds = doors.filter((d) => d.side === sd).sort((p, q) => p.y - q.y);
      // parede inteira de y0 a y0+H com furos de porta: corta em faixas verticais
      const alongX = sd === 's' || sd === 'n', A0 = alongX ? x0 : z0, A1 = alongX ? x1 : z1;
      const put = (a, b, ya, yb) => { if (b - a < 0.01 || yb - ya < 0.01) return; out.push(alongX ? box(a, ya, z0, b, yb, z1, wc) : box(x0, ya, a, x1, yb, b, wc)); };
      if (!ds.length) { put(A0, A1, y0, y0 + H); return; }
      let cur = A0; const cuts = [...ds].sort((p, q) => p.a - q.a);
      for (const d of cuts) {
        put(cur, d.a, y0, y0 + H);
        put(d.a, d.b, y0, d.y); put(d.a, d.b, d.y + (d.h || 2.4), y0 + H);
        cur = d.b;
      }
      put(cur, A1, y0, y0 + H);
    };
    seg('s', cx - half - t, cz - half - t, cx + half + t, cz - half);
    seg('n', cx - half - t, cz + half, cx + half + t, cz + half + t);
    seg('w', cx - half - t, cz - half, cx - half, cz + half);
    seg('e', cx + half, cz - half, cx + half + t, cz + half);
    for (const d of doors) { const m = (d.a + d.b) / 2, o = 0.9; const p = d.side === 's' ? [m, cz - half - t - o] : d.side === 'n' ? [m, cz + half + t + o] : d.side === 'w' ? [cx - half - t - o, m] : [cx + half + t + o, m]; out.push({ wp: [r3(p[0]), r3(d.y), r3(p[1])] }); }
  }
  return out;
}

// Arco/portal ao longo de `axis` (o vão atravessa o eixo oposto): pilares nas pontas e verga em 3 degraus
// que imitam a curva. span = largura do vão, h = altura livre no centro, th = espessura (profundidade).
export function arch({ x, z, y0 = 0, span = 4, h = 3.2, th = 0.8, pillar = 0.7, axis = 'x', c = '#6b5f55' }) {
  const out = [], hs = span / 2, p = (a0, a1, ya, yb) => out.push(axis === 'x' ? box(x + a0, ya, z - th / 2, x + a1, yb, z + th / 2, c) : box(x - th / 2, ya, z + a0, x + th / 2, yb, z + a1, c));
  p(-hs - pillar, -hs, y0, y0 + h + 0.9); p(hs, hs + pillar, y0, y0 + h + 0.9); // pilares
  p(-hs, -hs + span * 0.18, y0 + h - 0.7, y0 + h + 0.9); p(hs - span * 0.18, hs, y0 + h - 0.7, y0 + h + 0.9); // ombros
  p(-hs + span * 0.18, -hs + span * 0.36, y0 + h - 0.25, y0 + h + 0.9); p(hs - span * 0.36, hs - span * 0.18, y0 + h - 0.25, y0 + h + 0.9);
  p(-hs + span * 0.36, hs - span * 0.36, y0 + h, y0 + h + 0.9); // fecho
  return out;
}

// Túnel reto ao longo de axis entre a0 e a1 (no eixo), centrado em `at` (no outro eixo). Paredes `wall` de espessura,
// teto em laje e arcos de reforço a cada `ribEvery` m. Largura livre = width, altura livre = h. Devolve caixas + nós.
export function tunnel({ axis = 'x', a0, a1, at = 0, y0 = 0, width = 3.2, h = 3, wall = 0.4, roof = 0.4, c = '#5a4e46', cRoof, ribEvery = 6, roofOn = true }) {
  const out = [], hw = width / 2, A = Math.min(a0, a1), Bz = Math.max(a0, a1);
  const put = (s0, s1, l0, l1, ya, yb, col) => out.push(axis === 'x' ? box(s0, ya, l0, s1, yb, l1, col) : box(l0, ya, s0, l1, yb, s1, col));
  put(A, Bz, at - hw - wall, at - hw, y0, y0 + h, c); put(A, Bz, at + hw, at + hw + wall, y0, y0 + h, c);
  if (roofOn) put(A, Bz, at - hw - wall, at + hw + wall, y0 + h, y0 + h + roof, cRoof || c);
  for (let s = A + ribEvery / 2; s < Bz - 0.5; s += ribEvery) put(s - 0.3, s + 0.3, at - hw, at - hw + 0.35, y0 + 0.4, y0 + h, cRoof || c), put(s - 0.3, s + 0.3, at + hw - 0.35, at + hw, y0 + 0.4, y0 + h, cRoof || c);
  for (let s = A + 1; s <= Bz - 1 + 1e-6; s += 3) out.push({ wp: axis === 'x' ? [r3(s), y0, at] : [at, y0, r3(s)] });
  return out;
}

// Ponte suspensa ao longo de axis, de a0 a a1, no meio `at`, piso em y. sag = barriga no meio (degrauzinhos de
// ≤ 0,1 m, o corpo segue andando). rail = guarda-corpo de 1 m (cobertura agachado) com `gaps` [a, b] abertos.
export function bridge({ axis = 'x', a0, a1, at = 0, y, width = 2.4, th = 0.3, sag = 0.4, seg = 1.5, c = '#8b5a2b', cRail = '#5c3a1e', rail = 1.0, gaps = [], posts = true }) {
  const out = [], A = Math.min(a0, a1), Bz = Math.max(a0, a1), L = Bz - A, n = Math.max(1, Math.round(L / seg)), hw = width / 2;
  const put = (s0, s1, l0, l1, ya, yb, col) => out.push(axis === 'x' ? box(s0, ya, l0, s1, yb, l1, col) : box(l0, ya, s0, l1, yb, s1, col));
  for (let i = 0; i < n; i++) {
    const s0 = A + L * i / n, s1 = A + L * (i + 1) / n, m = ((s0 + s1) / 2 - A) / L, dy = -sag * 4 * m * (1 - m);
    const top = y + Math.round(dy * 20) / 20; // 5 cm por degrau
    put(s0, s1, at - hw, at + hw, top - th, top, c);
    out.push({ wp: axis === 'x' ? [r3((s0 + s1) / 2), r3(top), at] : [at, r3(top), r3((s0 + s1) / 2)] });
    if (rail > 0) {
      const open = gaps.some(([g0, g1]) => (s0 + s1) / 2 > g0 && (s0 + s1) / 2 < g1);
      if (!open) { put(s0, s1, at - hw, at - hw + 0.12, top, top + rail, cRail); put(s0, s1, at + hw - 0.12, at + hw, top, top + rail, cRail); }
    }
  }
  if (posts) for (const s of [A, Bz]) for (const l of [at - hw - 0.2, at + hw + 0.2]) put(s - 0.2, s + 0.2, l - 0.2, l + 0.2, y - 0.3, y + 2.6, cRail);
  return out;
}

// Passarela em anel retangular (x0..x1 × z0..z1 é o contorno de fora), largura `width`, piso em y.
// Guarda-corpo dos dois lados; `openings`: [{ side: 'n'|'s'|'w'|'e', a, b, inner?: true }] abre o guarda-corpo.
export function catwalk({ x0, z0, x1, z1, y, width = 1.8, th = 0.3, c = '#7d8790', cRail = '#4a5258', rail = 1.0, openings = [] }) {
  const out = [], w = width, r = 0.12;
  const slabs = [[x0, z0, x1, z0 + w], [x0, z1 - w, x1, z1], [x0, z0 + w, x0 + w, z1 - w], [x1 - w, z0 + w, x1, z1 - w]];
  for (const [a, b, cc, d] of slabs) out.push(box(a, y - th, b, cc, y, d, c));
  const railX = (xa, xb, zz, side, inner) => { // ao longo de x
    let cur = xa; for (const o of openings.filter((q) => q.side === side && !!q.inner === inner).sort((p, q) => p.a - q.a)) { if (o.a > cur) out.push(box(cur, y, zz - r / 2, o.a, y + rail, zz + r / 2, cRail)); cur = Math.max(cur, o.b); }
    if (xb > cur) out.push(box(cur, y, zz - r / 2, xb, y + rail, zz + r / 2, cRail));
  };
  const railZ = (za, zb, xx, side, inner) => {
    let cur = za; for (const o of openings.filter((q) => q.side === side && !!q.inner === inner).sort((p, q) => p.a - q.a)) { if (o.a > cur) out.push(box(xx - r / 2, y, cur, xx + r / 2, y + rail, o.a, cRail)); cur = Math.max(cur, o.b); }
    if (zb > cur) out.push(box(xx - r / 2, y, cur, xx + r / 2, y + rail, zb, cRail));
  };
  railX(x0, x1, z0 + r / 2, 's', false); railX(x0, x1, z1 - r / 2, 'n', false); railZ(z0 + r, z1 - r, x0 + r / 2, 'w', false); railZ(z0 + r, z1 - r, x1 - r / 2, 'e', false);
  railX(x0 + w, x1 - w, z0 + w - r / 2, 's', true); railX(x0 + w, x1 - w, z1 - w + r / 2, 'n', true); railZ(z0 + w, z1 - w, x0 + w - r / 2, 'w', true); railZ(z0 + w, z1 - w, x1 - w + r / 2, 'e', true);
  const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
  for (const t of [-0.66, -0.33, 0, 0.33, 0.66]) {
    out.push({ wp: [r3(mx + t * (x1 - x0 - w)), r3(y), r3(z0 + w / 2)] }, { wp: [r3(mx + t * (x1 - x0 - w)), r3(y), r3(z1 - w / 2)] });
    out.push({ wp: [r3(x0 + w / 2), r3(y), r3(mz + t * (z1 - z0 - w))] }, { wp: [r3(x1 - w / 2), r3(y), r3(mz + t * (z1 - z0 - w))] });
  }
  for (const [x, z] of [[x0 + w / 2, z0 + w / 2], [x1 - w / 2, z0 + w / 2], [x0 + w / 2, z1 - w / 2], [x1 - w / 2, z1 - w / 2]]) out.push({ wp: [r3(x), r3(y), r3(z)] });
  return out;
}

// Saliências de pedra pra subir pulando (parkour): n blocos ao longo de axis/dir a partir de (x, z), cada um
// `up` m acima do anterior (padrão 1,0 m: acima do STEP, abaixo do pulo de ~1,5 m). Cada bloco é maciço até y0.
export function cliffSteps({ x, z, y0 = 0, n = 5, up = 1.0, size = 1.6, gap = 0.4, axis = 'z', dir = 1, side = 0, c = '#6e6259' }) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const s = (size + gap) * i * dir, top = y0 + up * (i + 1), wob = side ? ((i % 2) ? side : 0) * 0.5 : 0;
    const cx = axis === 'x' ? x + s : x + wob, cz = axis === 'x' ? z + wob : z + s;
    out.push(box(cx - size / 2, y0, cz - size / 2, cx + size / 2, top, cz + size / 2, c));
  }
  return out;
}

// Relevo por heightmap: grade de células `cell` m em x0..x1 × z0..z1; height(x, z) dá a altura do chão.
// Cada célula vira 1 caixa com ramp.hf = alturas dos 4 cantos (topo bilinear em shared/physics.js; malha em world.js).
//  carve: [[x0, z0, x1, z1, teto]] escava por baixo (túnel/caverna): a célula começa no teto; se o relevo ali for mais
//         baixo que teto + 0,5 m a célula some (vira trincheira a céu aberto, a entrada natural do túnel).
//  cut:   [[x0, z0, x1, z1]] fura (sem célula; pra encaixar escadaria, poço ou prédio).
//  color(h, x, z, inclinação): cor da célula pela altura média e pela inclinação (desnível/célula). minH: célula mais baixa que isso some (chão plano normal).
export function terrain({ x0, z0, x1, z1, cell = 2, height, carve = [], cut = [], color = () => '#7a6a58', minH = 0.06, look }) {
  const out = [], nx = Math.round((x1 - x0) / cell), nz = Math.round((z1 - z0) / cell);
  const H = []; for (let i = 0; i <= nx; i++) { H.push([]); for (let j = 0; j <= nz; j++) H[i].push(Math.max(0, r3(height(x0 + i * cell, z0 + j * cell)))); }
  const inside = (r, ax, az, bx, bz) => ax >= r[0] - 1e-6 && bx <= r[2] + 1e-6 && az >= r[1] - 1e-6 && bz <= r[3] + 1e-6;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const ax = x0 + i * cell, az = z0 + j * cell, bx = ax + cell, bz = az + cell;
    const hf = [H[i][j], H[i + 1][j], H[i][j + 1], H[i + 1][j + 1]], top = Math.max(...hf), lo = Math.min(...hf);
    if (top < minH) continue;
    if (cut.some((r) => inside(r, ax, az, bx, bz))) continue;
    let base = 0; const cv = carve.find((r) => inside(r, ax, az, bx, bz));
    if (cv) { if (lo < cv[4] + 0.5) continue; base = cv[4]; }
    out.push({ b: [r3(ax), base, r3(az), r3(bx), r3(top), r3(bz)], c: color((hf[0] + hf[1] + hf[2] + hf[3]) / 4, (ax + bx) / 2, (az + bz) / 2, (top - lo) / cell), ramp: { hf }, terrain: 1, ...(look ? { look } : {}) });
  }
  return out;
}

// Troca cunhas R() (rampa que faz papel de escada) por degraus de verdade, mantendo pegada, altura e sentido.
// Serve pra mapa gerado/exportado: passa a lista inteira por aqui e o resto do mapa fica igual (caixas e relevo passam direto).
//  minRise: só troca cunha que sobe pelo menos isso (rampa suave de calçada/praia fica rampa)
//  keep: (item) => true deixa a cunha como rampa (carro, ladeira); item com keepRamp: true também fica
//  Cunha cujo piso daria menos de MIN_TREAD fica rampa (o bot não subiria degrau mais curto que isso).
export function rampsToStairs(list, { minRise = 0.6, keep = null } = {}) {
  const out = [], stat = { trocadas: 0, mantidas: 0 };
  for (const o of list) {
    const rp = o && o.b && o.ramp;
    if (!rp || rp.hf || !rp.axis || o.keepRamp || (keep && keep(o))) { if (rp && !rp.hf) stat.mantidas++; out.push(o); continue; }
    const [x0, y0, z0, x1, y1, z1] = o.b, rise = y1 - y0;
    const run = (rp.axis === 'x' ? x1 - x0 : z1 - z0) / Math.max(1, Math.ceil(rise / RISE - 1e-6));
    if (rise < minRise || run < MIN_TREAD - 1e-6) { stat.mantidas++; out.push(o); continue; }
    out.push(...stairs({ x0, z0, x1, z1, y0, y1, axis: rp.axis, dir: rp.dir, c: o.c })); stat.trocadas++;
  }
  out.stat = stat;
  return out;
}
