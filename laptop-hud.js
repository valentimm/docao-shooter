// HUD minimalista enquanto o notebook está na mão (Míssil da granja e a escolha de alvos de
// Morteiros do Celeiro, Voo do Galinheiro e Churrasco Aéreo). main.js chama syncLaptopHud() a cada quadro.
// Esconde o HUD em volta com visibility (sem mexer em display/classes), então ao fechar tudo volta como estava.
const STYLE_ID = 'laptopHudStyle';
const CLS = 'laptop-hud';
// filhos do #hud que ficam escondidos (ficam de fora: efeitos de tela como vinheta, ovo e telas de morte/escolha)
const HUD_HIDE = [
  'crosshair', 'reddot', 'hitmarker', 'points', 'medals', 'streak', 'scope', 'topbar', 'tl', 'domhud', 'zoneMark',
  'bombhud', 'bProg', 'bPrompt', 'sPrompt', 'papMark', 'boxMark', 'bombBanner', 'siteMark0', 'siteMark1', 'bombMark',
  'score', 'killfeed', 'centermsg', 'invhud', 'invBoss', 'invBanner', 'invPowers', 'invFogArrow', 'inspect', 'stamp',
  'bottomleft', 'bottomright', 'powermeter', 'tabboard', 'socialHud', 'pitBanner', 'pitTalk', 'pitCod',
].map((id) => '#' + id);
// elementos de HUD pendurados direto no body
const BODY_HIDE = ['streakBar', 'streakCount', 'nukeReady', 'nukeBanner', 'uav', 'strikeMap', 'hidehud', 'matchCd',
  'jvLayer', 'tui', 'tzones', 'hitDirs'].map((id) => '#' + id);

function ensureStyle() {
  if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
  const st = document.createElement('style');
  st.id = STYLE_ID;
  const sel = [...HUD_HIDE.map((s) => 'body.' + CLS + ' #hud ' + s), ...BODY_HIDE.map((s) => 'body.' + CLS + ' ' + s)].join(',');
  st.textContent = sel + '{visibility:hidden!important}';
  (document.head || document.documentElement).appendChild(st);
}

let last = null;
export function syncLaptopHud(on) {
  on = !!on;
  if (on === last) return;
  last = on;
  ensureStyle();
  document.body.classList.toggle(CLS, on);
}
