// ============================================================
//  TESTE VISUAL · "mais polígonos" no Docão (branch teste/mais-poligonos). Não muda a arte, só a quantidade de segmentos da geometria.
//  Uma chave só: POLY.level = 'auto' segue a qualidade gráfica (Alta = mais polígonos; Média/Baixa = geometria original);
//  'high' força sempre; 'off' desliga. ?poly=high|off na URL também vale.
//  Os contornos usam a mesma geometria da peça (outline → smoothGeo), então acompanham sozinhos.
// ============================================================
export const POLY = {
  level: 'auto',   // 'auto' | 'high' | 'off'
  scale: 1.0,      // acessórios arredondados (chapéus, elmos, luvas, botas...) ≈ 1,3× segmentos (vinil: orçamento enxuto)
};
try {
  const q = new URLSearchParams(location.search).get('poly');
  if (q === 'high' || q === 'off' || q === 'auto') POLY.level = q;
} catch (e) { /* sem location */ }

let gfx = 'high';
export function setPolyQuality(q) { gfx = q || 'high'; }
export const polyOn = () => POLY.level === 'high' || (POLY.level === 'auto' && gfx === 'high');

// acessórios: multiplica e arredonda; formas que são propositalmente facetadas (≤ 5 lados: cones de 3–4 lados, caixas) ficam iguais
export const seg = (n) => (polyOn() && n > 5 ? Math.round(n * POLY.scale) : n);
// corpo: alvos explícitos
export const BODY = {
  headProfile: () => (polyOn() ? 46 : 40),   // anéis verticais da cabeça (HEAD.n)
  headRadial: () => (polyOn() ? 68 : 56),    // volta da cabeça
  torsoRadial: () => (polyOn() ? 48 : 48),
  torsoProfile: () => (polyOn() ? 36 : 36),  // pontos do perfil do tronco
  limbRadial: () => (polyOn() ? 14 : 12),    // braços e pernas (cápsulas)
  limbCaps: () => (polyOn() ? 4 : 4),
};
