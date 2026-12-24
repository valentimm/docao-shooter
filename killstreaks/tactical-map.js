// ============================================================
//  Escolha de alvos em 1ª pessoa para killstreaks de área/linha
//  (Morteiros do Celeiro, Voo do Galinheiro, Churrasco Aéreo).
//  Paleta madeira de celeiro (#4A2E1E / #F6E7C8 / #F2B33D / #C9A26B)
//  com mãozinhas do Docão segurando as laterais do tablet.
// ============================================================

const STYLE_ID = 'ksGrupo1MapStyle';
const ROOT_ID = 'ksGrupo1Map';

const CSS = `
#${ROOT_ID}{
  position:fixed;inset:0;z-index:48;
  display:flex;align-items:flex-end;justify-content:center;
  padding:20px 24px clamp(14px, 3.2vh, 34px);
  background:radial-gradient(ellipse at 50% 55%, rgba(20,13,8,.28) 0%, rgba(12,8,5,.58) 100%);
  backdrop-filter:blur(2.5px);
  -webkit-backdrop-filter:blur(2.5px);
  font-family:var(--font, system-ui, -apple-system, sans-serif);
  user-select:none;
  overflow:hidden;
}
#${ROOT_ID}[hidden]{display:none!important}
#${ROOT_ID} .ksm-stage{
  position:relative;
  perspective:1200px;
  display:flex;align-items:center;justify-content:center;
}
#${ROOT_ID} .ksm-rig{
  position:relative;
  display:flex;align-items:center;justify-content:center;
  transform-origin:50% 100%;
  animation:ksm-raise .36s cubic-bezier(.22,1,.36,1) both;
}
@keyframes ksm-raise{
  0%{transform:translateY(110%) rotateX(24deg) scale(.9);opacity:0}
  65%{opacity:1}
  100%{transform:translateY(0) rotateX(0deg) scale(1);opacity:1}
}
@keyframes ksm-sway{
  0%,100%{transform:translateY(0) rotate(0deg)}
  50%{transform:translateY(-2.5px) rotate(.22deg)}
}
@keyframes ksm-pulse-led{
  0%,100%{opacity:1;box-shadow:0 0 8px #66e07a}
  50%{opacity:.45;box-shadow:0 0 2px #66e07a}
}
@keyframes ksm-confirm-glow{
  0%,100%{box-shadow:0 0 0 0 rgba(242,179,61,.55), 0 4px 14px rgba(0,0,0,.45)}
  50%{box-shadow:0 0 0 6px rgba(242,179,61,0), 0 4px 18px rgba(242,179,61,.45)}
}
@keyframes ksm-icon-ping{
  0%,100%{transform:scale(1)}
  50%{transform:scale(1.14)}
}

/* Mãozinhas do Docão (porquinho) segurando o tablet pelas laterais */
#${ROOT_ID} .ksm-hand{
  position:absolute;
  bottom:-14px;
  width:152px;
  height:250px;
  pointer-events:none;
}
#${ROOT_ID} .ksm-hand-back{z-index:1}
#${ROOT_ID} .ksm-hand-front{z-index:4}
#${ROOT_ID} .ksm-hand-left{left:-104px}
#${ROOT_ID} .ksm-hand-right{right:-104px;transform:scaleX(-1)}
#${ROOT_ID} .ksm-hand svg{width:100%;height:100%;display:block;filter:drop-shadow(0 8px 14px rgba(0,0,0,.48))}

/* Corpo físico do tablet tático */
#${ROOT_ID} .ksm-tablet{
  position:relative;
  z-index:2;
  background:linear-gradient(162deg, #2d221b 0%, #1c1410 52%, #130e0b 100%);
  border:3px solid #4d3625;
  border-radius:26px;
  padding:16px 26px 18px;
  box-shadow:
    0 24px 60px rgba(0,0,0,.72),
    0 4px 0 #0b0806,
    inset 0 2px 0 rgba(246,231,200,.14),
    inset 0 -3px 8px rgba(0,0,0,.6);
  max-width:min(620px, 84vw);
  display:flex;flex-direction:column;align-items:center;gap:10px;
}
#${ROOT_ID} .ksm-bezel-top{
  width:100%;
  display:flex;align-items:center;justify-content:space-between;
  padding:0 6px;
  font-size:10px;font-weight:800;letter-spacing:1.4px;
  color:#c9a26b;opacity:.85;
  text-transform:uppercase;
}
#${ROOT_ID} .ksm-bezel-left, #${ROOT_ID} .ksm-bezel-right{
  display:flex;align-items:center;gap:7px;
}
#${ROOT_ID} .ksm-cam{
  width:10px;height:10px;border-radius:50%;
  background:radial-gradient(circle at 35% 35%, #5b7b8c, #11181d 65%, #070a0d);
  border:1.5px solid #463529;
}
#${ROOT_ID} .ksm-led{
  width:7px;height:7px;border-radius:50%;
  background:#66e07a;
  animation:ksm-pulse-led 1.8s ease-in-out infinite;
}
#${ROOT_ID} .ksm-rivet{
  position:absolute;width:8px;height:8px;border-radius:50%;
  background:radial-gradient(circle at 35% 30%, #e0bc82, #8a643b 70%, #3a2414);
  border:1px solid #1a110b;
  pointer-events:none;
}
#${ROOT_ID} .ksm-r-tl{top:10px;left:10px}
#${ROOT_ID} .ksm-r-tr{top:10px;right:10px}
#${ROOT_ID} .ksm-r-bl{bottom:10px;left:10px}
#${ROOT_ID} .ksm-r-br{bottom:10px;right:10px}

#${ROOT_ID} .ksm-bezel-bottom{
  width:100%;display:flex;align-items:center;justify-content:center;
  padding-top:2px;
}
#${ROOT_ID} .ksm-home-bar{
  width:92px;height:5px;border-radius:999px;
  background:linear-gradient(90deg, #3c2b1e, #6d5037, #3c2b1e);
  box-shadow:inset 0 1px 2px rgba(0,0,0,.6);
}

/* Tela interna do tablet (paleta madeira de celeiro) */
#${ROOT_ID} .ksm-screen{
  width:100%;
  background:
    linear-gradient(180deg, rgba(246,231,200,.06) 0%, rgba(0,0,0,.18) 100%),
    repeating-linear-gradient(0deg, rgba(0,0,0,.07) 0px, rgba(0,0,0,.07) 2px, transparent 2px, transparent 24px),
    #4A2E1E;
  border:2px solid #C9A26B;
  border-radius:12px;
  padding:12px 14px 12px;
  box-shadow:inset 0 3px 16px rgba(0,0,0,.52), 0 0 0 2px #140e0a;
  color:#F6E7C8;
  display:flex;flex-direction:column;align-items:center;gap:10px;
}

#${ROOT_ID} .ksm-head{
  width:100%;
  display:flex;align-items:center;justify-content:space-between;gap:12px;
}
#${ROOT_ID} .ksm-title-wrap{
  display:flex;align-items:center;gap:8px;min-width:0;
}
#${ROOT_ID} .ksm-badge-dot{
  width:10px;height:10px;border-radius:50%;
  background:#F2B33D;
  box-shadow:0 0 10px rgba(242,179,61,.75);
  flex:0 0 auto;
}
#${ROOT_ID} .ksm-title{
  font-weight:900;font-size:16px;letter-spacing:.9px;
  color:#F2B33D;
  text-shadow:0 2px 0 rgba(0,0,0,.55);
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
}
#${ROOT_ID} .ksm-counter{
  display:flex;align-items:center;gap:8px;
  background:#331E12;
  border:1.5px solid #C9A26B;
  padding:4px 10px;
  border-radius:8px;
  flex:0 0 auto;
}
#${ROOT_ID} .ksm-pips{display:flex;align-items:center;gap:5px}
#${ROOT_ID} .ksm-pip{
  width:10px;height:10px;border-radius:50%;
  border:1.5px solid #C9A26B;
  background:rgba(0,0,0,.35);
  transition:background .15s, transform .15s, border-color .15s;
}
#${ROOT_ID} .ksm-pip.on{
  background:#F2B33D;
  border-color:#FFF2CC;
  transform:scale(1.15);
  box-shadow:0 0 8px rgba(242,179,61,.8);
}
#${ROOT_ID} .ksm-step{
  font-weight:800;font-size:12px;letter-spacing:.5px;
  color:#F6E7C8;text-transform:uppercase;
}

/* Faixa grande de instrução: impossível não ver que precisa selecionar */
#${ROOT_ID} .ksm-banner{
  width:100%;
  display:flex;align-items:center;justify-content:center;gap:9px;
  background:#331E12;
  border:2px solid #C9A26B;
  border-radius:9px;
  padding:8px 10px;
  white-space:nowrap;
  text-align:center;
  box-shadow:inset 0 1px 0 rgba(255,235,200,.08);
  transition:border-color .18s, background .18s;
}
#${ROOT_ID} .ksm-banner.ready{
  background:linear-gradient(180deg, rgba(242,179,61,.24), rgba(242,179,61,.12)), #331E12;
  border-color:#F2B33D;
}
#${ROOT_ID} .ksm-banner-ico{
  width:18px;height:18px;flex:0 0 auto;color:#F2B33D;
  animation:ksm-icon-ping 1.5s ease-in-out infinite;
}
#${ROOT_ID} .ksm-hint{
  font-weight:800;font-size:13.5px;letter-spacing:.35px;
  color:#F6E7C8;
  text-shadow:0 1px 0 rgba(0,0,0,.5);
}
#${ROOT_ID} .ksm-banner.ready .ksm-hint{color:#FFF4D6}

/* Canvas do mapa tático */
#${ROOT_ID} .ksm-canvas-wrap{
  position:relative;
  border-radius:8px;
  padding:3px;
  background:#2a180e;
  border:2px solid #C9A26B;
  box-shadow:inset 0 0 18px rgba(0,0,0,.55);
}
#${ROOT_ID} canvas{
  display:block;
  border-radius:5px;
  cursor:crosshair;
  max-width:min(490px, 72vw);
  max-height:46vh;
}

/* Rodapé com ações e botão grande de confirmar */
#${ROOT_ID} .ksm-foot{
  width:100%;
  display:flex;align-items:center;justify-content:space-between;gap:8px;
  flex-wrap:nowrap;
}
#${ROOT_ID} .ksm-btns-left, #${ROOT_ID} .ksm-btns-right{
  display:flex;align-items:center;gap:7px;
}
#${ROOT_ID} button{
  font:800 12px var(--font, system-ui, sans-serif);
  letter-spacing:.4px;
  padding:8px 12px;
  border-radius:7px;
  border:1.5px solid #C9A26B;
  background:#362014;
  color:#F6E7C8;
  cursor:pointer;
  transition:transform .08s, background .14s, border-color .14s, opacity .14s;
  text-transform:uppercase;
}
#${ROOT_ID} button:hover:not(:disabled){
  background:#5c3a25;
  border-color:#F2B33D;
}
#${ROOT_ID} button:active:not(:disabled){transform:translateY(1px)}
#${ROOT_ID} button:disabled{
  opacity:.42;cursor:not-allowed;
}
#${ROOT_ID} button.ksm-cancel{
  border-color:rgba(230,90,74,.65);
  background:rgba(128,32,24,.45);
  color:#ffd9d2;
}
#${ROOT_ID} button.ksm-cancel:hover:not(:disabled){
  background:rgba(166,42,32,.68);
  border-color:#ff8675;
}
#${ROOT_ID} button.ksm-confirm{
  padding:9px 14px;
  font-size:12.5px;
  min-width:152px;
  font-weight:900;
  border-color:#8a6a44;
  background:#3e2719;
  color:#bcae94;
}
#${ROOT_ID} button.ksm-confirm.ready{
  background:linear-gradient(180deg, #ffd166 0%, #F2B33D 65%, #d6931e 100%);
  border-color:#fff0c2;
  color:#2A1410;
  text-shadow:0 1px 0 rgba(255,255,255,.35);
  animation:ksm-confirm-glow 1.5s ease-in-out infinite;
}
#${ROOT_ID} button.ksm-confirm.ready:hover{
  background:linear-gradient(180deg, #ffe08a 0%, #f7be4b 65%, #e09d24 100%);
}

@media (max-width: 720px){
  #${ROOT_ID} .ksm-hand{width:104px;height:180px;bottom:-22px}
  #${ROOT_ID} .ksm-hand-left{left:-68px}
  #${ROOT_ID} .ksm-hand-right{right:-68px}
  #${ROOT_ID} .ksm-tablet{padding:12px 16px 14px}
}
/* Notebook do míssil: a UI de escolha de alvos fica colada na tela do notebook 3D (fp-gear makeLaptop). */
#${ROOT_ID}.ksm-nb{
  display:block;padding:0;background:none;backdrop-filter:none;-webkit-backdrop-filter:none;
}
#${ROOT_ID}.ksm-nb .ksm-stage{position:fixed;left:0;top:0;width:1000px;height:560px;display:block;transform-origin:0 0;opacity:0;transition:opacity .18s ease}
#${ROOT_ID}.ksm-nb .ksm-stage.ksm-on{opacity:1}
#${ROOT_ID}.ksm-nb .ksm-rig{position:absolute;inset:0;display:block;animation:none}
#${ROOT_ID}.ksm-nb .ksm-hand, #${ROOT_ID}.ksm-nb .ksm-bezel-top, #${ROOT_ID}.ksm-nb .ksm-bezel-bottom, #${ROOT_ID}.ksm-nb .ksm-rivet{display:none}
#${ROOT_ID}.ksm-nb .ksm-tablet{
  position:absolute;inset:0;max-width:none;padding:0;gap:0;border:0;border-radius:4px;background:none;box-shadow:none;display:block;
}
#${ROOT_ID}.ksm-nb .ksm-screen{
  position:absolute;inset:0;border-radius:4px;border:2px solid #C9A26B;padding:14px 16px;
  display:grid;grid-template-columns:minmax(0,1fr) 268px;grid-template-rows:auto minmax(0,1fr) auto;
  grid-template-areas:"head head" "map side" "map foot";gap:10px 16px;align-items:stretch;
}
#${ROOT_ID}.ksm-nb .ksm-head{grid-area:head}
#${ROOT_ID}.ksm-nb .ksm-title{font-size:22px}
#${ROOT_ID}.ksm-nb .ksm-step{font-size:14px}
#${ROOT_ID}.ksm-nb .ksm-canvas-wrap{grid-area:map;display:flex;align-items:center;justify-content:center;min-height:0;min-width:0}
#${ROOT_ID}.ksm-nb canvas{max-width:100%;max-height:100%}
#${ROOT_ID}.ksm-nb .ksm-banner{
  grid-area:side;align-self:stretch;flex-direction:column;gap:14px;white-space:normal;padding:18px 16px;
}
#${ROOT_ID}.ksm-nb .ksm-banner-ico{width:44px;height:44px}
#${ROOT_ID}.ksm-nb .ksm-hint{font-size:17px;line-height:1.3;white-space:normal}
#${ROOT_ID}.ksm-nb .ksm-foot{grid-area:foot;flex-direction:column;align-items:stretch;gap:10px}
#${ROOT_ID}.ksm-nb .ksm-btns-left, #${ROOT_ID}.ksm-nb .ksm-btns-right{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#${ROOT_ID}.ksm-nb .ksm-btns-right{grid-template-columns:1fr;}
#${ROOT_ID}.ksm-nb .ksm-btns-right .ksm-cancel{order:2}
#${ROOT_ID}.ksm-nb button{font-size:14px;padding:11px 8px}
#${ROOT_ID}.ksm-nb button.ksm-confirm{min-width:0;font-size:15px;padding:13px 8px}

`;

// Mãozinha do Docão (porquinho): camada traseira (manga vermelha + braço dourado + palma)
const HAND_BACK_SVG = `
<svg viewBox="0 0 150 250" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <!-- Braço/manga vindo de baixo-esquerda -->
  <path d="M-8 252 L16 146 C22 120 44 104 68 106 L112 110 C124 112 132 126 128 142 L106 252 Z"
        fill="#E63946" stroke="#2A1410" stroke-width="6" stroke-linejoin="round"/>
  <!-- Sombra na manga -->
  <path d="M6 252 L28 156 C33 136 46 126 62 124 L42 252 Z" fill="#B82330" opacity=".6"/>
  <!-- Barra escura do punho da manga -->
  <path d="M18 144 C36 128 84 128 112 142 L107 162 C78 150 34 150 13 164 Z"
        fill="#2A1410"/>
  <!-- Antebraço e mãozinha dourada do Docão -->
  <path d="M36 138 C32 102 44 62 72 48 C92 38 118 44 130 62 C142 80 140 116 126 138 C110 152 60 152 36 138 Z"
        fill="#F7A531" stroke="#2A1410" stroke-width="6" stroke-linejoin="round"/>
  <!-- Brilho quente no dorso da mão -->
  <path d="M56 120 C54 96 62 70 82 60 C92 55 104 56 112 62"
        stroke="#FFD078" stroke-width="8" stroke-linecap="round" opacity=".65"/>
  <!-- Casquinho/dedinhos traseiros apoiando atrás do tablet -->
  <ellipse cx="122" cy="70" rx="18" ry="13" fill="#7A4535" stroke="#2A1410" stroke-width="5"/>
  <ellipse cx="126" cy="96" rx="17" ry="12" fill="#7A4535" stroke="#2A1410" stroke-width="5"/>
  <ellipse cx="122" cy="122" rx="16" ry="12" fill="#7A4535" stroke="#2A1410" stroke-width="5"/>
</svg>
`;

// Camada frontal (sobrepõe a borda do tablet): polegar/patinha do porquinho segurando firme o bezel
const HAND_FRONT_SVG = `
<svg viewBox="0 0 150 250" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <!-- Polegar gordinho do porquinho abraçando a borda do tablet -->
  <path d="M86 84 C104 72 132 76 142 92 C149 104 144 124 128 130 C112 136 92 132 82 120 C75 110 76 92 86 84 Z"
        fill="#F7A531" stroke="#2A1410" stroke-width="6" stroke-linejoin="round"/>
  <!-- Highlight do polegar -->
  <path d="M95 92 C106 86 118 87 125 93" stroke="#FFD078" stroke-width="5" stroke-linecap="round" opacity=".75"/>
  <!-- Pontinha do casquinho marrom (trotter de porquinho) segurando o tablet -->
  <path d="M122 82 C134 83 143 92 144 104 C144 116 135 126 123 128 C117 118 117 94 122 82 Z"
        fill="#7A4535" stroke="#2A1410" stroke-width="5" stroke-linejoin="round"/>
  <!-- Ranhura sutil de casquinho de porco -->
  <path d="M142 104 L128 105" stroke="#2A1410" stroke-width="3.5" stroke-linecap="round"/>
  <!-- Brilho sutil no casco -->
  <ellipse cx="131" cy="95" rx="4" ry="2.5" fill="#A66A56" opacity=".7"/>
</svg>
`;

const TARGET_ICON_SVG = `
<svg class="ksm-banner-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <circle cx="12" cy="12" r="8"/>
  <circle cx="12" cy="12" r="2.5" fill="currentColor"/>
  <path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>
</svg>
`;

let active = null;
let rafId = 0;

function ensureDom() {
  if (typeof document === 'undefined') return null;
  if (!document.getElementById(STYLE_ID)) {
    const st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  let root = document.getElementById(ROOT_ID);
  if (!root) {
    root = document.createElement('div');
    root.id = ROOT_ID;
    root.classList.add('ksm-nb');
    root.hidden = true;
    root.innerHTML = `
      <div class="ksm-stage">
        <div class="ksm-rig">
          <div class="ksm-hand ksm-hand-back ksm-hand-left">${HAND_BACK_SVG}</div>
          <div class="ksm-hand ksm-hand-back ksm-hand-right">${HAND_BACK_SVG}</div>

          <div class="ksm-tablet" role="dialog" aria-label="Tablet tático">
            <span class="ksm-rivet ksm-r-tl"></span>
            <span class="ksm-rivet ksm-r-tr"></span>
            <span class="ksm-rivet ksm-r-bl"></span>
            <span class="ksm-rivet ksm-r-br"></span>

            <div class="ksm-bezel-top">
              <div class="ksm-bezel-left">
                <span class="ksm-led"></span>
                <span>DOCÃO TAC-PAD</span>
              </div>
              <span class="ksm-cam"></span>
              <div class="ksm-bezel-right">
                <span>SINAL DA GRANJA</span>
              </div>
            </div>

            <div class="ksm-screen">
              <div class="ksm-head">
                <div class="ksm-title-wrap">
                  <span class="ksm-badge-dot"></span>
                  <span class="ksm-title">TABLET TÁTICO</span>
                </div>
                <div class="ksm-counter">
                  <div class="ksm-pips"></div>
                  <span class="ksm-step">0/3 ALVOS</span>
                </div>
              </div>

              <div class="ksm-banner">
                ${TARGET_ICON_SVG}
                <span class="ksm-hint">CLIQUE NO MAPA PARA SELECIONAR</span>
              </div>

              <div class="ksm-canvas-wrap">
                <canvas width="480" height="360"></canvas>
              </div>

              <div class="ksm-foot">
                <div class="ksm-btns-left">
                  <button type="button" class="ksm-clear" disabled>Limpar</button>
                  <button type="button" class="ksm-quick">Rápido</button>
                </div>
                <div class="ksm-btns-right">
                  <button type="button" class="ksm-cancel">Cancelar</button>
                  <button type="button" class="ksm-confirm" disabled>Confirmar Ataque</button>
                </div>
              </div>
            </div>

            <div class="ksm-bezel-bottom">
              <span class="ksm-home-bar"></span>
            </div>
          </div>

          <div class="ksm-hand ksm-hand-front ksm-hand-left">${HAND_FRONT_SVG}</div>
          <div class="ksm-hand ksm-hand-front ksm-hand-right">${HAND_FRONT_SVG}</div>
        </div>
      </div>
    `;
    document.body.appendChild(root);

    const canvas = root.querySelector('canvas');
    canvas.addEventListener('mousemove', onCanvasMove);
    canvas.addEventListener('mouseleave', () => { if (active) { active.hover = null; paint(); } });
    canvas.addEventListener('click', onCanvasClick);
    canvas.addEventListener('contextmenu', (ev) => {
      ev.preventDefault();
      undoLastPoint();
    });
    root.querySelector('.ksm-clear').addEventListener('click', clearSelection);
    root.querySelector('.ksm-quick').addEventListener('click', confirmQuick);
    root.querySelector('.ksm-confirm').addEventListener('click', confirmSelection);
    root.querySelector('.ksm-cancel').addEventListener('click', () => closeTacticalTarget());
  }
  return root;
}

function readArea(map) {
  const halfX = map && map.size ? Math.abs(map.size[0]) : 24;
  const halfZ = map && map.size ? Math.abs(map.size[1]) : 24;
  const boxes = Array.isArray(map && map.boxes) ? map.boxes : [];
  return { halfX, halfZ, boxes };
}

// Pegada vista de cima de uma caixa do mapa: { b: [x0, y0, z0, x1, y1, z1], c }. Aceita também o array cru [x0, y0, z0, x1, y1, z1].
function boxFootprint(box) {
  const q = Array.isArray(box) ? box : box && box.b;
  if (!Array.isArray(q) || q.length < 6) return null;
  const n = q.map(Number);
  if (!n.every(Number.isFinite)) return null;
  const x0 = Math.min(n[0], n[3]), x1 = Math.max(n[0], n[3]);
  const z0 = Math.min(n[2], n[5]), z1 = Math.max(n[2], n[5]);
  const y0 = Math.min(n[1], n[4]), top = Math.max(n[1], n[4]);
  if (x1 - x0 < 0.02 || z1 - z0 < 0.02) return null;
  const c = Array.isArray(box) ? undefined : box.c;
  let color = '#8b6e4e';
  if (typeof c === 'string' && /^#[0-9a-f]{3,8}$/i.test(c)) color = c;
  else if (typeof c === 'number') color = '#' + c.toString(16).padStart(6, '0');
  // peças no alto (telhados, lajes) ganham um leve clareado pra leitura de cima
  if (y0 >= 2.5) color = lighten(color, 0.12);
  return { x0, x1, z0, z1, top, color };
}

function lighten(hex, amt) {
  let h = hex.slice(1);
  if (h.length === 3) h = h.split('').map((ch) => ch + ch).join('');
  const v = parseInt(h.slice(0, 6), 16);
  const ch = (s) => Math.round(s + (255 - s) * amt);
  const r = ch((v >> 16) & 255), g = ch((v >> 8) & 255), b = ch(v & 255);
  return `rgb(${r},${g},${b})`;
}

function worldToPx(wx, wz, w, h, halfX, halfZ) {
  const fx = (wx + halfX) / (halfX * 2);
  const fy = (halfZ - wz) / (halfZ * 2);
  return [fx * w, fy * h];
}

function eventToWorld(ev, canvas, halfX, halfZ) {
  const r = canvas.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) return null;
  const fx = Math.max(0.03, Math.min(0.97, (ev.clientX - r.left) / r.width));
  const fy = Math.max(0.03, Math.min(0.97, (ev.clientY - r.top) / r.height));
  return {
    x: -halfX + fx * halfX * 2,
    z: halfZ - fy * halfZ * 2,
  };
}

export function quickTargetFromPlayer(player, map, mode, count = 3) {
  const { halfX, halfZ } = readArea(map);
  const yaw = player ? player.yaw : 0;
  const fx = -Math.sin(yaw);
  const fz = -Math.cos(yaw);
  const px = player ? player.pos.x : 0;
  const pz = player ? player.pos.z : 0;
  const clamp = (x, z) => ({
    x: Math.max(-halfX + 3, Math.min(halfX - 3, x)),
    z: Math.max(-halfZ + 3, Math.min(halfZ - 3, z)),
  });
  const center = clamp(px + fx * 12, pz + fz * 12);
  if (mode === 'points') {
    const rx = -fz, rz = fx;
    const pts = [center];
    if (count >= 2) pts.push(clamp(center.x + rx * 7, center.z + rz * 7));
    if (count >= 3) pts.push(clamp(center.x - rx * 7, center.z - rz * 7));
    return pts.slice(0, count);
  }
  return { center, dir: { x: fx, z: fz } };
}

function isSelectionReady() {
  if (!active) return false;
  if (active.mode === 'points') return active.points.length >= active.count;
  return active.points.length >= 1 && !!active.lineDir;
}

function drawReticle(ctx, x, y, r, color, scale, pulse) {
  const br = Math.max(10 * scale, r * 0.36);
  const gap = br * 0.45;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2 * scale;
  // 4 cantoneiras estilo mira tática
  const corners = [
    [-1, -1], [1, -1], [1, 1], [-1, 1],
  ];
  const off = br + pulse * 3 * scale;
  for (const [sx, sy] of corners) {
    ctx.beginPath();
    ctx.moveTo(x + sx * off, y + sy * (off - gap));
    ctx.lineTo(x + sx * off, y + sy * off);
    ctx.lineTo(x + sx * (off - gap), y + sy * off);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(x, y, 3.2 * scale, 0, Math.PI * 2);
  ctx.fillStyle = '#fff';
  ctx.fill();
  ctx.restore();
}

function paint() {
  if (!active) return;
  const root = document.getElementById(ROOT_ID);
  if (!root) return;
  const canvas = root.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const cssW = CANVAS_W, cssH = CANVAS_H;
  if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    canvas.style.width = cssW + 'px';
    canvas.style.height = cssH + 'px';
  }
  const w = canvas.width, h = canvas.height;
  const { halfX, halfZ, boxes, player, enemies, points, hover, mode, accent, radius, stripLen, lineDir } = active;
  const scale = w / cssW;
  const nowSec = performance.now() * 0.001;
  const pulse = 0.5 + 0.5 * Math.sin(nowSec * 6.5);

  // Fundo estilo mapa tático da granja
  ctx.fillStyle = '#4c7a40';
  ctx.fillRect(0, 0, w, h);

  // Grade quadriculada suave
  const cols = 12, rows = 9;
  for (let gx = 0; gx < cols; gx++) {
    for (let gy = 0; gy < rows; gy++) {
      if ((gx + gy) % 2 === 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.045)';
        ctx.fillRect((gx / cols) * w, (gy / rows) * h, w / cols, h / rows);
      }
    }
  }
  ctx.strokeStyle = 'rgba(246,231,200,0.09)';
  ctx.lineWidth = 1 * scale;
  for (let gx = 1; gx < cols; gx++) {
    const lx = (gx / cols) * w;
    ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, h); ctx.stroke();
  }
  for (let gy = 1; gy < rows; gy++) {
    const ly = (gy / rows) * h;
    ctx.beginPath(); ctx.moveTo(0, ly); ctx.lineTo(w, ly); ctx.stroke();
  }

  // Obstáculos/paredes do mapa. As caixas dos mapas vêm como { b: [x0, y0, z0, x1, y1, z1], c } (mesmo formato
  // lido pelo mapa do míssil e pelo UAV); antes o código esperava arrays e pulava todas, deixando só o fundo verde.
  const feet = [];
  for (const b of boxes) {
    const foot = boxFootprint(b);
    if (foot) feet.push(foot);
  }
  feet.sort((a, c) => a.top - c.top); // o que está mais alto fica por cima
  for (const f of feet) {
    const [x0, y0] = worldToPx(f.x0, f.z1, w, h, halfX, halfZ);
    const [x1, y1] = worldToPx(f.x1, f.z0, w, h, halfX, halfZ);
    const rw = Math.max(1.5 * scale, x1 - x0);
    const rh = Math.max(1.5 * scale, y1 - y0);
    ctx.fillStyle = f.color;
    ctx.fillRect(x0, y0, rw, rh);
    if (rw > 4 * scale && rh > 4 * scale) {
      ctx.strokeStyle = 'rgba(25,15,8,0.5)';
      ctx.lineWidth = 1 * scale;
      ctx.strokeRect(x0, y0, rw, rh);
    }
  }

  // Inimigos visíveis no mapa
  for (const e of enemies) {
    const [ex, ey] = worldToPx(e.x, e.z, w, h, halfX, halfZ);
    ctx.beginPath();
    ctx.arc(ex, ey, 4.5 * scale, 0, Math.PI * 2);
    ctx.fillStyle = '#ff4b3a';
    ctx.fill();
    ctx.lineWidth = 1.6 * scale;
    ctx.strokeStyle = '#fff5e0';
    ctx.stroke();
  }

  // Posição e direção do jogador
  if (player) {
    const [px, py] = worldToPx(player.pos.x, player.pos.z, w, h, halfX, halfZ);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-player.yaw);
    ctx.beginPath();
    ctx.moveTo(0, -9 * scale);
    ctx.lineTo(6.5 * scale, 7 * scale);
    ctx.lineTo(0, 3.5 * scale);
    ctx.lineTo(-6.5 * scale, 7 * scale);
    ctx.closePath();
    ctx.fillStyle = '#F2B33D';
    ctx.fill();
    ctx.lineWidth = 1.8 * scale;
    ctx.strokeStyle = '#2A1410';
    ctx.stroke();
    ctx.restore();
  }

  // Marcações de alvo
  if (mode === 'points') {
    const rPx = Math.max(18 * scale, ((radius || 8.5) / (halfX * 2)) * w);
    for (let i = 0; i < points.length; i++) {
      const [mx, my] = worldToPx(points[i].x, points[i].z, w, h, halfX, halfZ);
      // Anel pulsante externo
      ctx.beginPath();
      ctx.arc(mx, my, rPx * (0.95 + pulse * 0.08), 0, Math.PI * 2);
      ctx.fillStyle = accent + '38';
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.6 * scale;
      ctx.stroke();

      // Cruz interna
      ctx.beginPath();
      ctx.moveTo(mx - rPx * 0.45, my); ctx.lineTo(mx + rPx * 0.45, my);
      ctx.moveTo(mx, my - rPx * 0.45); ctx.lineTo(mx, my + rPx * 0.45);
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 1.2 * scale;
      ctx.stroke();

      // Distintivo numerado (1, 2, 3)
      ctx.beginPath();
      ctx.arc(mx, my, 11 * scale, 0, Math.PI * 2);
      ctx.fillStyle = '#2A1410';
      ctx.fill();
      ctx.lineWidth = 2 * scale;
      ctx.strokeStyle = '#F2B33D';
      ctx.stroke();
      ctx.fillStyle = '#FFF4D6';
      ctx.font = `900 ${Math.round(12.5 * scale)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), mx, my + 0.5 * scale);
    }

    if (hover && points.length < active.count) {
      const [hx, hy] = worldToPx(hover.x, hover.z, w, h, halfX, halfZ);
      ctx.beginPath();
      ctx.arc(hx, hy, rPx, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(242,179,61,0.14)';
      ctx.fill();
      ctx.setLineDash([6 * scale, 4 * scale]);
      ctx.strokeStyle = '#F2B33D';
      ctx.lineWidth = 2 * scale;
      ctx.stroke();
      ctx.setLineDash([]);
      drawReticle(ctx, hx, hy, rPx, '#FFF4D6', scale, pulse);

      // Etiqueta do próximo alvo
      ctx.fillStyle = 'rgba(42,20,16,0.88)';
      ctx.fillRect(hx - 28 * scale, hy - rPx - 20 * scale, 56 * scale, 16 * scale);
      ctx.fillStyle = '#F2B33D';
      ctx.font = `800 ${Math.round(10 * scale)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`ALVO ${points.length + 1}`, hx, hy - rPx - 12 * scale);
    }
  } else if (mode === 'line') {
    const c = points[0] || hover;
    if (c) {
      let dx = 0, dz = -1;
      if (lineDir) {
        dx = lineDir.x; dz = lineDir.z;
      } else if (points[0] && hover) {
        const vx = hover.x - points[0].x, vz = hover.z - points[0].z;
        const len = Math.hypot(vx, vz);
        if (len > 0.5) { dx = vx / len; dz = vz / len; }
      } else if (player) {
        dx = -Math.sin(player.yaw); dz = -Math.cos(player.yaw);
      }
      const halfL = (stripLen || 36) / 2;
      const p0 = { x: c.x - dx * halfL, z: c.z - dz * halfL };
      const p1 = { x: c.x + dx * halfL, z: c.z + dz * halfL };
      const [x0, y0] = worldToPx(p0.x, p0.z, w, h, halfX, halfZ);
      const [x1, y1] = worldToPx(p1.x, p1.z, w, h, halfX, halfZ);
      const [cx, cy] = worldToPx(c.x, c.z, w, h, halfX, halfZ);

      // Faixa de bombardeio / napalm
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.strokeStyle = accent + (lineDir ? '58' : '3d');
      ctx.lineWidth = Math.max(22 * scale, (9.5 / (halfX * 2)) * w);
      ctx.lineCap = 'round';
      ctx.stroke();

      // Linha central tracejada
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.setLineDash(lineDir ? [] : [8 * scale, 5 * scale]);
      ctx.strokeStyle = lineDir ? '#F2B33D' : accent;
      ctx.lineWidth = 3 * scale;
      ctx.stroke();
      ctx.setLineDash([]);

      // Pontos de impacto previstos ao longo da faixa
      const dots = 7;
      for (let i = 0; i < dots; i++) {
        const t = i / (dots - 1);
        const ix = x0 + (x1 - x0) * t;
        const iy = y0 + (y1 - y0) * t;
        ctx.beginPath();
        ctx.arc(ix, iy, 3.2 * scale, 0, Math.PI * 2);
        ctx.fillStyle = '#FFF4D6';
        ctx.fill();
      }

      // Ícone de avião / seta na ponta da rota
      const ang = Math.atan2(y1 - y0, x1 - x0);
      ctx.translate(x1, y1);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(12 * scale, 0);
      ctx.lineTo(-4 * scale, -10 * scale);
      ctx.lineTo(-1 * scale, -2.5 * scale);
      ctx.lineTo(-11 * scale, -4.5 * scale);
      ctx.lineTo(-9 * scale, 0);
      ctx.lineTo(-11 * scale, 4.5 * scale);
      ctx.lineTo(-1 * scale, 2.5 * scale);
      ctx.lineTo(-4 * scale, 10 * scale);
      ctx.closePath();
      ctx.fillStyle = '#F2B33D';
      ctx.fill();
      ctx.lineWidth = 1.6 * scale;
      ctx.strokeStyle = '#2A1410';
      ctx.stroke();
      ctx.restore();

      // Marcador do centro
      ctx.beginPath();
      ctx.arc(cx, cy, 6.5 * scale, 0, Math.PI * 2);
      ctx.fillStyle = points[0] ? '#F2B33D' : '#ffffff';
      ctx.fill();
      ctx.lineWidth = 2 * scale;
      ctx.strokeStyle = '#2A1410';
      ctx.stroke();

      if (!lineDir && hover) {
        const [hx, hy] = worldToPx(hover.x, hover.z, w, h, halfX, halfZ);
        drawReticle(ctx, hx, hy, 22 * scale, '#FFF4D6', scale, pulse);
      }
    }
  }

  // Convite visual no centro do mapa enquanto nada foi escolhido nem apontado
  if (points.length === 0 && !hover) {
    const label = mode === 'points'
      ? `CLIQUE AQUI PARA MARCAR ${active.count} ALVOS`
      : 'CLIQUE AQUI PARA ESCOLHER O LOCAL';
    ctx.save();
    ctx.font = `900 ${Math.round(13 * scale)}px system-ui, sans-serif`;
    const tw = ctx.measureText(label).width;
    const pw = tw + 26 * scale;
    const ph = 30 * scale;
    const px = (w - pw) / 2;
    const py = (h - ph) / 2;
    ctx.fillStyle = 'rgba(42,20,16,0.82)';
    ctx.strokeStyle = '#F2B33D';
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 8 * scale);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFF4D6';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, w / 2, h / 2 + 0.5 * scale);
    ctx.restore();
  }
}


// Notebook do míssil: main.js registra como achar o retângulo da tela do notebook 3D na janela.
const DESIGN_W = 1000, DESIGN_H = 560;
const CANVAS_W = 600, CANVAS_H = 450;
let laptopRectProvider = null;
export function setLaptopScreenRectProvider(fn) { laptopRectProvider = typeof fn === 'function' ? fn : null; }

let lastPlace = '';
function placeOnLaptop() {
  const root = document.getElementById(ROOT_ID);
  if (!root) return;
  const stage = root.querySelector('.ksm-stage');
  if (!stage) return;
  const r = laptopRectProvider ? laptopRectProvider() : null;
  if (!r || !(r.width > 4) || !(r.height > 4)) {
    // Sem notebook 3D (ou ainda subindo): centraliza a UI no formato de tela de notebook.
    const k = Math.min((innerWidth * 0.62) / DESIGN_W, (innerHeight * 0.62) / DESIGN_H);
    const w = DESIGN_W * k, h = DESIGN_H * k;
    const key = `c${w.toFixed(1)}`;
    if (key !== lastPlace) {
      lastPlace = key;
      stage.style.transform = `translate(${((innerWidth - w) / 2).toFixed(1)}px, ${((innerHeight - h) / 2).toFixed(1)}px) scale(${k.toFixed(4)})`;
    }
    stage.classList.toggle('ksm-on', !laptopRectProvider);
    return;
  }
  const key = [r.left, r.top, r.width, r.height, r.ready ? 1 : 0].map((v) => Number(v).toFixed(1)).join(',');
  if (key !== lastPlace) {
    lastPlace = key;
    stage.style.transform = `translate(${r.left.toFixed(1)}px, ${r.top.toFixed(1)}px) scale(${(r.width / DESIGN_W).toFixed(4)}, ${(r.height / DESIGN_H).toFixed(4)})`;
  }
  stage.classList.toggle('ksm-on', !!r.ready);
}

function startLoop() {
  stopLoop();
  const tick = () => {
    if (!active) { rafId = 0; return; }
    placeOnLaptop();
    paint();
    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);
}

function stopLoop() {
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }
}

function updateLabels() {
  if (!active) return;
  const root = document.getElementById(ROOT_ID);
  if (!root) return;
  const step = root.querySelector('.ksm-step');
  const hint = root.querySelector('.ksm-hint');
  const banner = root.querySelector('.ksm-banner');
  const pipsEl = root.querySelector('.ksm-pips');
  const clearBtn = root.querySelector('.ksm-clear');
  const confirmBtn = root.querySelector('.ksm-confirm');
  const ready = isSelectionReady();

  if (active.mode === 'points') {
    const n = active.points.length;
    const total = active.count;
    step.textContent = `${n}/${total} ALVOS`;
    let pipsHtml = '';
    for (let i = 0; i < total; i++) {
      pipsHtml += `<span class="ksm-pip${i < n ? ' on' : ''}"></span>`;
    }
    pipsEl.innerHTML = pipsHtml;

    if (n === 0) {
      hint.textContent = `CLIQUE NO MAPA PARA ESCOLHER ${total} ALVOS`;
    } else if (n < total) {
      const falta = total - n;
      hint.textContent = falta === 1
        ? `ESCOLHA O ÚLTIMO ALVO NO MAPA (${n}/${total})`
        : `ESCOLHA MAIS ${falta} ALVOS NO MAPA (${n}/${total})`;
    } else {
      hint.textContent = `${total}/${total} ALVOS MARCADOS — CLIQUE EM CONFIRMAR ATAQUE!`;
    }
    confirmBtn.textContent = ready ? 'Confirmar (Enter)' : `Confirmar (${n}/${total})`;
  } else {
    const hasCenter = active.points.length >= 1;
    const hasDir = !!active.lineDir;
    const done = (hasCenter ? 1 : 0) + (hasDir ? 1 : 0);
    pipsEl.innerHTML = `<span class="ksm-pip${hasCenter ? ' on' : ''}"></span><span class="ksm-pip${hasDir ? ' on' : ''}"></span>`;

    if (!hasCenter) {
      step.textContent = '1/2 · LOCAL';
      hint.textContent = 'PASSO 1/2: CLIQUE NO MAPA ONDE O ATAQUE VAI PASSAR';
    } else if (!hasDir) {
      step.textContent = '2/2 · DIREÇÃO';
      hint.textContent = 'PASSO 2/2: MOVA E CLIQUE PARA DEFINIR A DIREÇÃO DO AVIÃO';
    } else {
      step.textContent = 'ROTA PRONTA';
      hint.textContent = 'ROTA TRAÇADA — CLIQUE EM CONFIRMAR ATAQUE!';
    }
    confirmBtn.textContent = ready ? 'Confirmar (Enter)' : `Confirmar (${done}/2)`;
  }

  banner.classList.toggle('ready', ready);
  confirmBtn.disabled = !ready;
  confirmBtn.classList.toggle('ready', ready);
  clearBtn.disabled = active.points.length === 0;
}

function finish(result) {
  const cur = active;
  active = null;
  stopLoop();
  const root = document.getElementById(ROOT_ID);
  if (root) root.hidden = true;
  if (cur) cur.resolve(result);
}

function confirmSelection() {
  if (!active || !isSelectionReady()) return;
  if (active.mode === 'points') {
    finish(active.points.slice(0, active.count));
  } else {
    finish({ center: active.points[0], dir: active.lineDir });
  }
}

function confirmQuick() {
  if (!active) return;
  const res = quickTargetFromPlayer(active.player, active.map, active.mode, active.count);
  finish(res);
}

function clearSelection() {
  if (!active) return;
  active.points = [];
  active.lineDir = null;
  updateLabels();
  paint();
}

function undoLastPoint() {
  if (!active) return;
  if (active.mode === 'line' && active.lineDir) {
    active.lineDir = null;
  } else if (active.points.length > 0) {
    active.points.pop();
  }
  updateLabels();
  paint();
}

function onCanvasMove(ev) {
  if (!active) return;
  const pt = eventToWorld(ev, ev.currentTarget, active.halfX, active.halfZ);
  if (!pt) return;
  active.hover = pt;
  paint();
}

function onCanvasClick(ev) {
  if (!active) return;
  ev.preventDefault();
  ev.stopPropagation();
  const pt = eventToWorld(ev, ev.currentTarget, active.halfX, active.halfZ);
  if (!pt) return;
  if (active.mode === 'points') {
    if (active.points.length < active.count) {
      active.points.push(pt);
    } else {
      // Se já marcou todos, clicar substitui o último alvo para facilitar ajuste fino
      active.points[active.count - 1] = pt;
    }
    updateLabels();
    paint();
  } else {
    if (active.points.length === 0) {
      active.points.push(pt);
      active.lineDir = null;
    } else {
      const c = active.points[0];
      let dx = pt.x - c.x, dz = pt.z - c.z;
      const len = Math.hypot(dx, dz);
      if (len < 0.5) {
        dx = active.player ? -Math.sin(active.player.yaw) : 0;
        dz = active.player ? -Math.cos(active.player.yaw) : -1;
      } else {
        dx /= len; dz /= len;
      }
      active.lineDir = { x: dx, z: dz };
    }
    updateLabels();
    paint();
  }
}

export function isTacticalTargetOpen() {
  return !!active;
}

export function handleTacticalKey(e) {
  if (!active) return false;
  if (e.code === 'Escape') {
    e.preventDefault();
    closeTacticalTarget();
    return true;
  }
  if (e.code === 'Backspace') {
    e.preventDefault();
    undoLastPoint();
    return true;
  }
  if (e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space') {
    e.preventDefault();
    if (isSelectionReady()) {
      confirmSelection();
    } else if (active.points.length === 0) {
      confirmQuick();
    }
    return true;
  }
  return true; // absorve teclas enquanto o tablet tático está aberto
}

export function openTacticalTarget(opts) {
  if (active) closeTacticalTarget();
  const root = ensureDom();
  if (!root) return Promise.reject(new Error('sem dom'));
  const area = readArea(opts.map);
  return new Promise((resolve, reject) => {
    active = {
      resolve, reject,
      mode: opts.mode || 'points',
      count: opts.count || 3,
      radius: opts.radius || 8.5,
      stripLen: opts.stripLen || 36,
      accent: opts.accent || '#F2B33D',
      map: opts.map,
      halfX: area.halfX,
      halfZ: area.halfZ,
      boxes: area.boxes,
      player: opts.player || null,
      enemies: opts.enemies || [],
      points: [],
      lineDir: null,
      hover: null,
    };
    root.querySelector('.ksm-title').textContent = opts.title || 'TABLET TÁTICO';
    const dot = root.querySelector('.ksm-badge-dot');
    if (dot) {
      dot.style.background = active.accent;
      dot.style.boxShadow = `0 0 10px ${active.accent}`;
    }
    // Reinicia animação de puxar o tablet de baixo para cima
    const rig = root.querySelector('.ksm-rig');
    if (rig) {
      rig.style.animation = 'none';
      void rig.offsetWidth;
      rig.style.animation = '';
    }
    root.hidden = false;
    lastPlace = '';
    placeOnLaptop();
    updateLabels();
    paint();
    startLoop();
  });
}

export function closeTacticalTarget() {
  const cur = active;
  active = null;
  stopLoop();
  const root = typeof document !== 'undefined' ? document.getElementById(ROOT_ID) : null;
  if (root) root.hidden = true;
  if (cur) cur.reject(new Error('cancelado'));
}
