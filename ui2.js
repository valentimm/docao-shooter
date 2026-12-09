// ============================================================
//  Docão Shooter 2.0 · interface nova (lote A1). Só cliente, sem tocar em regra de jogo.
//  Liga junto com as skins 2.0 (<html class="ui2">, marcado no <head>). ?v2=0 volta para a interface antiga.
//  - troca o logo de madeira pelo logo vetorial novo;
//  - troca os letterings em imagem (madeira) por texto Fredoka no estilo do kit;
//  - some com a tela de carregamento quando o jogo termina de montar.
// ============================================================
const root = document.documentElement;
const boot = document.getElementById('u2Boot');
const hideBoot = () => { if (!boot || boot.classList.contains('done')) return; boot.classList.add('done'); setTimeout(() => boot.remove(), 600); };

if (!root.classList.contains('ui2')) {
  if (boot) boot.remove();
} else {
  // logo
  const logo = document.querySelector('#menu .menu-logo img');
  if (logo) { logo.src = './assets/ui2/logo.svg'; logo.alt = 'Docão Shooter 2.0'; logo.width = 420; logo.height = 319; }

  // letterings em imagem → texto (o texto vem do alt da imagem ou do aria-label do botão)
  const SEL = 'img.menu-lettering, img.action-lettering';
  const swap = (img) => {
    if (img.closest('.arsenal-crate')) return; // caixa Arsenal: fica a letra pintada original (imagem), sem plaquinha
    const host = img.closest('button,[aria-label]');
    const txt = (img.getAttribute('alt') || (host && host.getAttribute('aria-label')) || '').trim();
    if (!txt) return;
    const s = document.createElement('span'); s.className = 'u2-lettering'; s.textContent = txt;
    img.replaceWith(s);
  };
  const sweep = (n) => { if (!n || n.nodeType !== 1) return; if (n.matches && n.matches(SEL)) swap(n); else n.querySelectorAll && n.querySelectorAll(SEL).forEach(swap); };
  const menu = document.getElementById('menu');
  if (menu) {
    sweep(menu);
    // o main.js reescreve o título do botão JOGAR conforme o modo; troca de novo quando isso acontece
    new MutationObserver((ms) => { for (const m of ms) m.addedNodes.forEach(sweep); }).observe(menu, { childList: true, subtree: true });
  }

  // tema do navegador no celular
  const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = '#3b1f0e';

  // tela de carregamento: some quando o main.js já montou o jogo (ou depois de 12 s, por garantia)
  const t0 = performance.now();
  const wait = () => { if (window.__docao || performance.now() - t0 > 12000) requestAnimationFrame(() => requestAnimationFrame(hideBoot)); else setTimeout(wait, 120); };
  wait();
}
