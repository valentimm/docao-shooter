// Aviãozinho "Feliz 2027": passa lá no fundo, no céu da home, puxando uma faixa.
// As duas camadas ficam entre o cenário 3D (#game) e o #menu: acima do canvas,
// atrás do degradê do #menu (que escurece o avião igual ao fundo), da neve e da interface.
// 1) #menuAviao: o avião.  2) #menuAviaoFrente: recorte dos objetos da frente do cenário
// (copa da árvore da esquerda, telhado do celeiro, telhado/varanda da casa da direita),
// com a versão de dia e a de noite (a de noite aparece por cima quando <html data-home-theme="noite">),
// esticado igual ao fundo (o fundo é esticado para a tela toda), para o avião passar atrás deles.
// Passa em 9 s e volta a passar a cada 12 s (do início de uma passagem ao início da próxima).
const CYCLE_MS = 12000;
const PASS_MS = 9000;
const FIRST_DELAY_MS = 1000;

const SVG = `<svg class="aviao-arte" viewBox="0 0 340 96" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="avFaixa" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff6df"/><stop offset="1" stop-color="#f3dfb0"/>
    </linearGradient>
  </defs>
  <!-- faixa -->
  <g class="aviao-faixa">
    <path d="M4 30 C 40 24, 90 24, 130 29 L 150 30 L 150 68 L 130 67 C 90 72, 40 72, 4 66 C 9 60, 9 54, 4 48 C 9 42, 9 36, 4 30 Z"
      fill="url(#avFaixa)" stroke="#5a3218" stroke-width="3" stroke-linejoin="round"/>
    <path d="M14 36 C 45 32, 90 32, 124 36" fill="none" stroke="#d9b77a" stroke-width="1.5" stroke-dasharray="4 4"/>
    <text x="76" y="57" text-anchor="middle" font-family="'Fredoka','Trebuchet MS',Arial,sans-serif" font-weight="700" font-size="25" fill="#a52e26" stroke="#5a3218" stroke-width="0.6" paint-order="stroke">Feliz 2027</text>
  </g>
  <!-- corda -->
  <path d="M150 49 C 170 47, 185 50, 204 52" fill="none" stroke="#5a3218" stroke-width="2" stroke-linecap="round"/>
  <!-- avião (nariz para a direita) -->
  <g class="aviao-corpo" stroke="#4a2a14" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
    <!-- profundor -->
    <path d="M206 50 L 222 46 L 226 56 L 208 58 Z" fill="#f2c75a"/>
    <!-- deriva -->
    <path d="M210 50 C 208 40, 206 30, 212 24 C 218 24, 224 34, 228 46 Z" fill="#c8452f"/>
    <!-- asa (vista de lado, inclinada) -->
    <path d="M238 62 L 284 70 L 282 77 L 236 69 Z" fill="#f2c75a"/>
    <!-- fuselagem -->
    <path d="M212 50 C 212 42, 226 38, 252 38 C 280 38, 302 42, 308 50 C 304 59, 284 63, 254 63 C 228 63, 212 58, 212 50 Z" fill="#d9503a"/>
    <path d="M218 56 C 236 60, 282 60, 302 54 C 290 61, 236 62, 218 56 Z" fill="#b53a2a" stroke="none"/>
    <path d="M226 45 L 296 45" stroke="#f6c9a8" stroke-width="2" opacity=".7"/>
    <!-- cabine -->
    <path d="M250 39 C 252 29, 268 28, 273 39 Z" fill="#8fd0e6"/>
    <!-- trem de pouso -->
    <path d="M256 62 L 252 74 M 270 63 L 273 74" fill="none"/>
    <circle cx="251" cy="77" r="4.5" fill="#3a2314"/>
    <circle cx="274" cy="77" r="4.5" fill="#3a2314"/>
    <!-- motor / hélice -->
    <g class="aviao-helice"><ellipse cx="312" cy="50" rx="3" ry="18" fill="#f6e7c8" opacity=".9"/></g>
    <path d="M304 43 L 310 45 L 310 55 L 304 57 Z" fill="#5a3218"/>
  </g>
</svg>`;

const CSS = `
#menuAviao,#menuAviaoFrente{position:fixed;inset:0;overflow:hidden;pointer-events:none}
#menuAviaoFrente img{position:absolute;inset:0;display:block;width:100%;height:100%}
#menuAviaoFrente .aviao-frente-noite{opacity:0;transition:opacity .65s ease-in-out}
:root[data-home-theme="noite"] #menuAviaoFrente .aviao-frente-noite{opacity:1}
#menuAviao.aviao-oculto,#menuAviaoFrente.aviao-oculto{display:none}
#menuAviao .aviao-voo{position:absolute;left:0;top:12vh;width:clamp(118px,13.2vw,200px);aspect-ratio:340/96;will-change:transform;transform:translate3d(-110%,0,0);visibility:hidden}
#menuAviao .aviao-arte{display:block;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 2px 0 rgba(74,42,20,.25))}
#menuAviao .aviao-helice{transform-box:fill-box;transform-origin:center;animation:aviaoHelice .12s linear infinite}
#menuAviao .aviao-faixa{transform-box:fill-box;transform-origin:100% 50%;animation:aviaoFaixa 1.6s ease-in-out infinite alternate}
@keyframes aviaoHelice{to{transform:scaleY(-1)}}
@keyframes aviaoFaixa{from{transform:rotate(-1.6deg) translateY(-1px)}to{transform:rotate(1.8deg) translateY(2px)}}
#menuAviao.aviao-reduzido .aviao-voo{visibility:visible;transform:translate3d(38vw,0,0)}
#menuAviao.aviao-reduzido .aviao-helice,#menuAviao.aviao-reduzido .aviao-faixa{animation:none}
#menuAviao.aviao-reduzido .aviao-helice{transform:none}
@media (max-width:700px){#menuAviao .aviao-voo{width:clamp(120px,30vw,170px);top:11vh}}
`;

function menuAberto(menu) { return !!(menu && !menu.classList.contains('hidden')); }

export function startMenuAviao(menu = document.getElementById('menu')) {
  if (startMenuAviao.api) return startMenuAviao.api;
  if (!menu) return null;

  if (!document.getElementById('menuAviaoCss')) {
    const style = document.createElement('style');
    style.id = 'menuAviaoCss';
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  let layer = document.getElementById('menuAviao');
  if (!layer) {
    layer = document.createElement('div');
    layer.id = 'menuAviao';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = '<div class="aviao-voo">' + SVG + '</div>';
    const frente = document.createElement('div');
    frente.id = 'menuAviaoFrente';
    frente.setAttribute('aria-hidden', 'true');
    frente.innerHTML = '<img src="./assets/menu/fazendinha-frente.webp?v=1" alt="" draggable="false" decoding="async"><img class="aviao-frente-noite" src="./assets/menu/fazendinha-frente-noite.webp?v=1" alt="" draggable="false" decoding="async">';
    menu.parentNode.insertBefore(layer, menu);
    menu.parentNode.insertBefore(frente, menu);
  }
  const voo = layer.querySelector('.aviao-voo');

  const media = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  let reduced = !!(media && media.matches);
  let raf = 0, running = false;
  let inicio = 0;          // instante (performance.now) em que a 1ª passagem começa
  let passagens = 0;       // quantas passagens já começaram
  const inicios = [];      // horários de início de cada passagem (para conferir o intervalo)

  function posicionar(now) {
    const t = now - inicio;
    if (t < 0) { voo.style.visibility = 'hidden'; return; }
    const n = Math.floor(t / CYCLE_MS);
    if (n + 1 > passagens) { passagens = n + 1; inicios.push(inicio + n * CYCLE_MS); }
    const dentro = t - n * CYCLE_MS;
    if (dentro > PASS_MS) { voo.style.visibility = 'hidden'; return; }
    const p = dentro / PASS_MS; // 0 → 1
    const largura = menu.clientWidth || innerWidth;
    const w = voo.offsetWidth || 300;
    const x = -w - 20 + p * (largura + w + 40);
    const bob = Math.sin(p * Math.PI * 6) * 4;
    const tilt = Math.cos(p * Math.PI * 6) * 1.5;
    voo.style.visibility = 'visible';
    voo.style.transform = `translate3d(${x.toFixed(1)}px,${bob.toFixed(2)}px,0) rotate(${tilt.toFixed(2)}deg)`;
  }

  // No mergulho do Arsenal/Provador a câmera anda e o fundo ganha paralaxe: o recorte não acompanharia.
  function cenarioParado() { return !menu.dataset.crateState; }
  function deveRodar() { return !reduced && !document.hidden && menuAberto(menu); }
  function atualizarVisibilidade() {
    const oculto = !menuAberto(menu) || !cenarioParado();
    layer.classList.toggle('aviao-oculto', oculto);
    document.getElementById('menuAviaoFrente')?.classList.toggle('aviao-oculto', oculto);
  }

  function quadro(now) {
    raf = 0;
    if (!deveRodar()) { running = false; return; }
    running = true;
    posicionar(now);
    raf = requestAnimationFrame(quadro);
  }

  function ligar() {
    atualizarVisibilidade();
    layer.classList.toggle('aviao-reduzido', reduced);
    if (reduced) {
      if (raf) cancelAnimationFrame(raf);
      raf = 0; running = false;
      voo.style.transform = '';
      voo.style.visibility = '';
      return;
    }
    if (!deveRodar()) {
      if (raf) cancelAnimationFrame(raf);
      raf = 0; running = false;
      return;
    }
    if (!raf) raf = requestAnimationFrame(quadro);
  }

  function syncMotion() { reduced = !!(media && media.matches); ligar(); }

  addEventListener('visibilitychange', ligar);
  if (media) {
    if (media.addEventListener) media.addEventListener('change', syncMotion);
    else if (media.addListener) media.addListener(syncMotion);
  }
  new MutationObserver(() => ligar()).observe(menu, { attributes: true, attributeFilter: ['class', 'data-crate-state'] });

  inicio = performance.now() + FIRST_DELAY_MS;
  ligar();

  const api = {
    layer,
    get running() { return running; },
    get reduced() { return reduced; },
    get passagens() { return passagens; },
    inicios() { return inicios.slice(); },
  };
  startMenuAviao.api = api;
  window.__menuAviao = api;
  return api;
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => startMenuAviao(), { once: true });
else startMenuAviao();
