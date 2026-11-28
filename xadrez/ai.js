// O Barriguinha olha material e um pouco de avanço. Profundo o bastante pra não entregar a dama.
import { applyMove, capturedPiece, legalMoves } from './rules.js';

const VAL = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 0 };

function evaluateWhite(state) {
  if (state.over === 'draw' || state.over === 'stalemate') return 0;
  if (state.over === 'mate') return state.turn === 'w' ? -20000 : 20000;
  let score = 0;
  for (let i = 0; i < 64; i++) {
    const p = state.board[i];
    if (!p) continue;
    const sign = p.color === 'w' ? 1 : -1;
    const rank = i >> 3;
    const adv = p.color === 'w' ? rank : 7 - rank;
    score += sign * VAL[p.type];
    if (p.type === 'P') score += sign * adv * 8;
    if ((p.type === 'N' || p.type === 'B') && adv === 0) score -= sign * 12;
    if ((p.type === 'N' || p.type === 'B') && adv > 0) score += sign * 6;
  }
  return score;
}

function evalTurn(state) {
  const white = evaluateWhite(state);
  return state.turn === 'w' ? white : -white;
}

function ordered(state, moves) {
  return moves.slice().sort((a, b) => weight(state, b) - weight(state, a));
}

function weight(state, move) {
  let score = 0;
  const cap = capturedPiece(state, move);
  if (cap) score += VAL[cap.type] * 10 - VAL[state.board[move.from].type];
  if (move.promo === 'Q') score += 900;
  else if (move.promo) score += 300;
  return score;
}

function search(state, depth, alpha, beta, deadline) {
  if (state.over || depth <= 0) return evalTurn(state);
  if (performance.now() > deadline) return evalTurn(state);
  const moves = ordered(state, legalMoves(state));
  let best = -Infinity;
  for (const move of moves) {
    const score = -search(applyMove(state, move), depth - 1, -beta, -alpha, deadline);
    if (score > best) best = score;
    if (best > alpha) alpha = best;
    if (alpha >= beta) break;
  }
  return best;
}

export function chooseMove(state, level) {
  const moves = ordered(state, legalMoves(state));
  if (!moves.length) return null;
  if (level === 'facil') {
    const scored = moves.map((m) => ({ m, s: -evalTurn(applyMove(state, m)) }));
    scored.sort((a, b) => b.s - a.s);
    const pool = scored.slice(0, 4);
    return pool[(Math.random() * pool.length) | 0].m;
  }
  const depth = level === 'dificil' ? 3 : 2;
  const deadline = performance.now() + (level === 'dificil' ? 220 : 120);
  let best = moves[0];
  let bestScore = -Infinity;
  for (const move of moves) {
    if (bestScore > -Infinity && performance.now() > deadline) break;
    const score = -search(applyMove(state, move), depth - 1, -Infinity, Infinity, deadline);
    if (score > bestScore) {
      bestScore = score;
      best = move;
    }
  }
  return best;
}
