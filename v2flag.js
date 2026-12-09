// ============================================================
//  Docão Shooter 2.0 · chave do visual novo das skins (só cliente).
//  Ligado por padrão nesta branch. ?v2=0 na URL (ou localStorage docao.v2 = '0') volta para as skins da fase vinil,
//  útil para comparar antes/depois e medir desempenho.
// ============================================================
export const V2 = { on: true };
try {
  const q = new URLSearchParams(location.search).get('v2');
  if (q === '0' || q === 'off') V2.on = false; else if (q === '1') V2.on = true;
  else if (typeof localStorage !== 'undefined' && localStorage.getItem('docao.v2') === '0') V2.on = false;
} catch (e) { /* sem location/storage */ }
export const v2On = () => V2.on;
