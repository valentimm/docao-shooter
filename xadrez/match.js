// Fila do xadrez: o próximo da mesa é sempre quem está mais perto no elo.
// Empate de distância fica com quem espera há mais tempo.

export function closestWaiter(me, waiting) {
  let best = null;
  for (const q of waiting || []) {
    if (!q || q.id === me.id) continue;
    const dist = Math.abs((q.rating | 0) - (me.rating | 0));
    const since = q.since | 0;
    if (!best || dist < best.dist || (dist === best.dist && since < best.since)) {
      best = { player: q, dist, since };
    }
  }
  return best ? best.player : null;
}

// Depois do mate, a vez é de quem perdeu. Empate e afogamento não têm vencedor.
export function chessResult(state) {
  if (!state || !state.over) return null;
  if (state.over === 'mate') return state.turn === 'w' ? 'b' : 'w';
  return 'draw';
}
