// ============================================================
//  Resolução dinâmica (pixel ratio) do quadro. Só cliente.
//  Antes: subia 0,25 depois de 90 quadros rápidos e descia depois de 40 lentos, sem memória. Em aparelho no meio do
//  caminho isso virava gangorra: sobe → fica lento → desce → fica rápido → sobe… (queda de FPS a cada 2-3 s, e cada
//  troca realoca o canvas e os alvos do pós-efeito). Também "descia" de 2 para 1 em tela comum (DPR 1) sem mudar
//  nada na tela, mas realocando o canvas a cada passo.
//  Agora: o teto respeita o DPR da tela; só sobe se a previsão (tempo médio × aumento de pixels) couber com folga;
//  depois de descer, espera (8 s, 16 s, 32 s… se a gangorra se repetir) antes de tentar subir de novo.
// ============================================================
export function createDynRes({ slowMs = 22, fastMs = 16, upBudgetMs = 19, minPr = 1, step = 0.25 } = {}) {
  let slow = 0, fast = 0, ema = 0, blockUntil = 0, downs = 0, lastDown = -1e9;
  const snap = (v) => Math.round(v / step) * step;
  return {
    reset() { slow = 0; fast = 0; ema = 0; blockUntil = 0; downs = 0; lastDown = -1e9; },
    // ms: duração do quadro; now: relógio em ms; cur: pixel ratio atual; cap: teto (já limitado ao DPR)
    step(ms, now, cur, cap) {
      if (!(ms > 0) || ms > 250) return cur; // aba em segundo plano, travada pontual: não conta
      ema = ema ? ema * 0.94 + ms * 0.06 : ms;
      if (ms > slowMs) { slow++; fast = 0; } else if (ms < fastMs) { fast++; slow = 0; } else { slow = Math.max(0, slow - 1); fast = Math.max(0, fast - 1); }
      if (now - lastDown > 60000) downs = 0;
      if (slow > 40 && cur > minPr) {
        slow = 0; fast = 0; downs++; lastDown = now; blockUntil = now + 8000 * 2 ** Math.min(3, downs - 1);
        return Math.max(minPr, snap(cur - step));
      }
      if (fast > 90 && cur < cap) {
        fast = 0; const up = Math.min(cap, snap(cur + step));
        if (now >= blockUntil && ema * (up / cur) ** 2 < upBudgetMs) return up;
      }
      return cur;
    },
  };
}
