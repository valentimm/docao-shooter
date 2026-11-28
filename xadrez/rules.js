// Xadrez do Docão. As regras são as do tabuleiro; a cara de cada peça mora na vista.
// Rei Docão, dama do truco, torre de sinuca, bispo do minado, cavalo do tênis, peão do UNO.

export function sq(name) {
  return (name.charCodeAt(0) - 97) + (name.charCodeAt(1) - 49) * 8;
}

export function fileOf(i) { return i & 7; }
export function rankOf(i) { return i >> 3; }

const BACK = ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'];
const PROMOS = ['Q', 'R', 'B', 'N'];
const KNIGHTS = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
const ROOK_DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const BISH_DIRS = [[1, 1], [1, -1], [-1, 1], [-1, -1]];

export function startGame() {
  const board = Array(64).fill(null);
  let id = 1;
  for (let f = 0; f < 8; f++) {
    board[f] = { type: BACK[f], color: 'w', id: id++ };
    board[8 + f] = { type: 'P', color: 'w', id: id++ };
    board[48 + f] = { type: 'P', color: 'b', id: id++ };
    board[56 + f] = { type: BACK[f], color: 'b', id: id++ };
  }
  return {
    board,
    turn: 'w',
    castle: { wK: true, wQ: true, bK: true, bQ: true },
    ep: null,
    over: null,
    check: false,
  };
}

export function makeState(partial = {}) {
  return {
    board: Array(64).fill(null),
    turn: 'w',
    ep: null,
    over: null,
    check: false,
    ...partial,
    castle: { wK: false, wQ: false, bK: false, bQ: false, ...partial.castle },
  };
}

function onBoard(f, r) {
  return f >= 0 && f < 8 && r >= 0 && r < 8;
}

function at(board, f, r) {
  return board[r * 8 + f];
}

export function inCheck(state, color) {
  const king = state.board.findIndex((p) => p && p.type === 'K' && p.color === color);
  return attacked(state.board, king, color === 'w' ? 'b' : 'w');
}

function attacked(board, target, by) {
  if (target < 0) return false;
  const tf = target & 7;
  const tr = target >> 3;
  const pawnFrom = by === 'w' ? -1 : 1;
  for (const df of [-1, 1]) {
    const f = tf + df;
    const r = tr + pawnFrom;
    if (!onBoard(f, r)) continue;
    const p = at(board, f, r);
    if (p && p.color === by && p.type === 'P') return true;
  }
  for (const [df, dr] of KNIGHTS) {
    const f = tf + df;
    const r = tr + dr;
    if (!onBoard(f, r)) continue;
    const p = at(board, f, r);
    if (p && p.color === by && p.type === 'N') return true;
  }
  for (let df = -1; df <= 1; df++) {
    for (let dr = -1; dr <= 1; dr++) {
      if (!df && !dr) continue;
      const f = tf + df;
      const r = tr + dr;
      if (!onBoard(f, r)) continue;
      const p = at(board, f, r);
      if (p && p.color === by && p.type === 'K') return true;
    }
  }
  if (slideHits(board, tf, tr, by, ROOK_DIRS, 'R', 'Q')) return true;
  if (slideHits(board, tf, tr, by, BISH_DIRS, 'B', 'Q')) return true;
  return false;
}

function slideHits(board, tf, tr, by, dirs, a, b) {
  for (const [df, dr] of dirs) {
    let f = tf + df;
    let r = tr + dr;
    while (onBoard(f, r)) {
      const p = at(board, f, r);
      if (p) {
        if (p.color === by && (p.type === a || p.type === b)) return true;
        break;
      }
      f += df;
      r += dr;
    }
  }
  return false;
}

function pushSlide(board, from, color, df, dr, out) {
  let f = fileOf(from) + df;
  let r = rankOf(from) + dr;
  while (onBoard(f, r)) {
    const to = r * 8 + f;
    const occ = board[to];
    if (!occ) out.push({ from, to, promo: null });
    else {
      if (occ.color !== color) out.push({ from, to, promo: null });
      break;
    }
    f += df;
    r += dr;
  }
}

function pushPawn(from, to, color, out) {
  const last = (color === 'w' && rankOf(to) === 7) || (color === 'b' && rankOf(to) === 0);
  if (!last) {
    out.push({ from, to, promo: null });
    return;
  }
  for (const promo of PROMOS) out.push({ from, to, promo });
}

function pseudo(state) {
  const { board, turn } = state;
  const out = [];
  const dir = turn === 'w' ? 1 : -1;
  const startRank = turn === 'w' ? 1 : 6;
  for (let i = 0; i < 64; i++) {
    const piece = board[i];
    if (!piece || piece.color !== turn) continue;
    const f = i & 7;
    const r = i >> 3;
    if (piece.type === 'P') {
      const oneR = r + dir;
      if (onBoard(f, oneR) && !at(board, f, oneR)) {
        pushPawn(i, oneR * 8 + f, turn, out);
        const twoR = r + dir * 2;
        if (r === startRank && !at(board, f, twoR)) pushPawn(i, twoR * 8 + f, turn, out);
      }
      for (const df of [-1, 1]) {
        const cf = f + df;
        const cr = r + dir;
        if (!onBoard(cf, cr)) continue;
        const to = cr * 8 + cf;
        const occ = board[to];
        if (occ && occ.color !== turn) pushPawn(i, to, turn, out);
        else if (!occ && state.ep === to) {
          const behind = state.ep - dir * 8;
          const victim = board[behind];
          if (victim && victim.type === 'P' && victim.color !== turn) pushPawn(i, to, turn, out);
        }
      }
    } else if (piece.type === 'N') {
      for (const [df, dr] of KNIGHTS) {
        const nf = f + df;
        const nr = r + dr;
        if (!onBoard(nf, nr)) continue;
        const occ = at(board, nf, nr);
        if (!occ || occ.color !== turn) out.push({ from: i, to: nr * 8 + nf, promo: null });
      }
    } else if (piece.type === 'K') {
      for (let df = -1; df <= 1; df++) {
        for (let dr = -1; dr <= 1; dr++) {
          if (!df && !dr) continue;
          const nf = f + df;
          const nr = r + dr;
          if (!onBoard(nf, nr)) continue;
          const occ = at(board, nf, nr);
          if (!occ || occ.color !== turn) out.push({ from: i, to: nr * 8 + nf, promo: null });
        }
      }
      castleMoves(state, out);
    } else if (piece.type === 'R') {
      for (const [df, dr] of ROOK_DIRS) pushSlide(board, i, turn, df, dr, out);
    } else if (piece.type === 'B') {
      for (const [df, dr] of BISH_DIRS) pushSlide(board, i, turn, df, dr, out);
    } else if (piece.type === 'Q') {
      for (const [df, dr] of ROOK_DIRS) pushSlide(board, i, turn, df, dr, out);
      for (const [df, dr] of BISH_DIRS) pushSlide(board, i, turn, df, dr, out);
    }
  }
  return out;
}

function castleMoves(state, out) {
  const { board, turn, castle } = state;
  const rank = turn === 'w' ? 0 : 7;
  const kingFrom = rank * 8 + 4;
  const enemy = turn === 'w' ? 'b' : 'w';
  const kingSide = turn === 'w' ? castle.wK : castle.bK;
  const queenSide = turn === 'w' ? castle.wQ : castle.bQ;
  if (board[kingFrom]?.type !== 'K') return;
  if (attacked(board, kingFrom, enemy)) return;
  if (kingSide && !board[rank * 8 + 5] && !board[rank * 8 + 6]
    && !attacked(board, rank * 8 + 5, enemy) && !attacked(board, rank * 8 + 6, enemy)) {
    out.push({ from: kingFrom, to: rank * 8 + 6, promo: null });
  }
  if (queenSide && !board[rank * 8 + 1] && !board[rank * 8 + 2] && !board[rank * 8 + 3]
    && !attacked(board, rank * 8 + 3, enemy) && !attacked(board, rank * 8 + 2, enemy)) {
    out.push({ from: kingFrom, to: rank * 8 + 2, promo: null });
  }
}

function same(a, b) {
  return a.from === b.from && a.to === b.to && (a.promo || null) === (b.promo || null);
}

export function legalMoves(state) {
  if (state.over) return [];
  const out = [];
  for (const move of pseudo(state)) {
    const next = applyRaw(state, move);
    if (!inCheck(next, state.turn)) out.push(move);
  }
  return out;
}

function epVictimIndex(ep, color) {
  return ep + (color === 'w' ? -8 : 8);
}

export function capturedPiece(state, move) {
  const piece = state.board[move.from];
  if (!piece) return null;
  if (piece.type === 'P' && state.ep != null && move.to === state.ep) {
    return state.board[epVictimIndex(state.ep, piece.color)] || null;
  }
  return state.board[move.to] || null;
}

export function rookSlide(state, move) {
  const piece = state.board[move.from];
  if (!piece || piece.type !== 'K') return null;
  const df = fileOf(move.to) - fileOf(move.from);
  if (Math.abs(df) !== 2) return null;
  const rank = rankOf(move.from);
  if (df > 0) return { from: rank * 8 + 7, to: rank * 8 + 5 };
  return { from: rank * 8, to: rank * 8 + 3 };
}

function nextCastle(castle, piece, from, to, victimSq) {
  const c = { ...castle };
  const clear = (sq) => {
    if (sq === 0) c.wQ = false;
    if (sq === 7) c.wK = false;
    if (sq === 56) c.bQ = false;
    if (sq === 63) c.bK = false;
  };
  if (piece.type === 'K') {
    if (piece.color === 'w') { c.wK = false; c.wQ = false; }
    else { c.bK = false; c.bQ = false; }
  }
  clear(from);
  clear(to);
  if (victimSq != null) clear(victimSq);
  return c;
}

function applyRaw(state, move) {
  const piece = state.board[move.from];
  const board = state.board.slice();
  const epCap = piece.type === 'P' && state.ep != null && move.to === state.ep;
  const victimSq = epCap ? epVictimIndex(state.ep, piece.color) : (board[move.to] ? move.to : null);
  const slide = rookSlide(state, move);
  const rook = slide ? board[slide.from] : null;
  board[move.from] = null;
  if (victimSq != null) board[victimSq] = null;
  if (slide) board[slide.from] = null;
  board[move.to] = move.promo ? { ...piece, type: move.promo } : piece;
  if (slide) board[slide.to] = rook;
  let ep = null;
  if (piece.type === 'P' && Math.abs(move.to - move.from) === 16) ep = (move.from + move.to) >> 1;
  return {
    board,
    turn: piece.color === 'w' ? 'b' : 'w',
    castle: nextCastle(state.castle, piece, move.from, move.to, victimSq),
    ep,
    over: null,
    check: false,
  };
}

function insufficient(board) {
  const rest = [];
  for (const p of board) if (p && p.type !== 'K') rest.push(p);
  if (!rest.length) return true;
  if (rest.length === 1 && (rest[0].type === 'B' || rest[0].type === 'N')) return true;
  return false;
}

export function status(state) {
  if (insufficient(state.board)) return 'draw';
  const moves = legalMoves(state);
  if (!moves.length) return inCheck(state, state.turn) ? 'mate' : 'stalemate';
  return inCheck(state, state.turn) ? 'check' : 'play';
}

function finish(state) {
  const st = status(state);
  return {
    ...state,
    over: st === 'mate' || st === 'stalemate' || st === 'draw' ? st : null,
    check: st === 'check' || st === 'mate',
  };
}

export function applyMove(state, move) {
  return finish(applyRaw(state, move));
}

export function play(state, move) {
  if (state.over) return state;
  if (!legalMoves(state).some((m) => same(m, move))) return state;
  return applyMove(state, move);
}
