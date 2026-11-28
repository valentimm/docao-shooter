import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyMove, capturedPiece, inCheck, legalMoves, makeState, play, rookSlide, sq, startGame, status,
} from './rules.js';
import { chooseMove } from './ai.js';

const go = (state, from, to, promo = null) => play(state, { from: sq(from), to: sq(to), promo });

test('a porcada nasce com vinte lances', () => {
  assert.equal(legalMoves(startGame()).length, 20);
});

test('lance ilegal não mexe na mesa', () => {
  const s = startGame();
  assert.equal(play(s, { from: sq('e2'), to: sq('e5'), promo: null }), s);
});

test('o pastor mata em quatro lances', () => {
  let s = startGame();
  s = go(s, 'f2', 'f3');
  s = go(s, 'e7', 'e5');
  s = go(s, 'g2', 'g4');
  s = go(s, 'd8', 'h4');
  assert.equal(s.over, 'mate');
  assert.equal(s.turn, 'w');
  assert.equal(s.check, true);
});

test('peão come no salto do outro', () => {
  let s = startGame();
  s = go(s, 'e2', 'e4');
  s = go(s, 'a7', 'a6');
  s = go(s, 'e4', 'e5');
  s = go(s, 'd7', 'd5');
  assert.equal(s.ep, sq('d6'));
  const cap = legalMoves(s).find((m) => m.from === sq('e5') && m.to === sq('d6'));
  assert.ok(cap);
  assert.equal(capturedPiece(s, cap).color, 'b');
  s = play(s, cap);
  assert.equal(s.board[sq('d5')], null);
  assert.equal(s.board[sq('e5')], null);
  assert.equal(s.board[sq('d6')].type, 'P');
  assert.equal(s.board[sq('d6')].color, 'w');
});

test('cavalo pregado no rei não sai da fila', () => {
  const board = Array(64).fill(null);
  board[sq('e1')] = { type: 'K', color: 'w', id: 1 };
  board[sq('e2')] = { type: 'N', color: 'w', id: 2 };
  board[sq('e8')] = { type: 'R', color: 'b', id: 3 };
  board[sq('h8')] = { type: 'K', color: 'b', id: 4 };
  const s = makeState({ board, turn: 'w' });
  assert.equal(legalMoves(s).some((m) => m.from === sq('e2')), false);
});

test('peão em xeque não anda se não tapa o rei', () => {
  const board = Array(64).fill(null);
  board[sq('e1')] = { type: 'K', color: 'w', id: 1 };
  board[sq('a2')] = { type: 'P', color: 'w', id: 2 };
  board[sq('e8')] = { type: 'R', color: 'b', id: 3 };
  board[sq('h8')] = { type: 'K', color: 'b', id: 4 };
  const s = makeState({ board, turn: 'w' });
  assert.equal(status(s), 'check');
  assert.equal(legalMoves(s).some((m) => m.from === sq('a2')), false);
  assert.equal(legalMoves(s).some((m) => m.from === sq('e1')), true);
});

test('roque curto leva o rei pra g1 e a torre pra f1', () => {
  const board = Array(64).fill(null);
  board[sq('e1')] = { type: 'K', color: 'w', id: 1 };
  board[sq('h1')] = { type: 'R', color: 'w', id: 2 };
  board[sq('a8')] = { type: 'K', color: 'b', id: 3 };
  const s = makeState({ board, turn: 'w', castle: { wK: true } });
  const move = legalMoves(s).find((m) => m.from === sq('e1') && m.to === sq('g1'));
  assert.ok(move);
  assert.deepEqual(rookSlide(s, move), { from: sq('h1'), to: sq('f1') });
  const next = applyMove(s, move);
  assert.equal(next.board[sq('g1')].type, 'K');
  assert.equal(next.board[sq('f1')].type, 'R');
  assert.equal(next.board[sq('e1')], null);
  assert.equal(next.board[sq('h1')], null);
  assert.equal(next.castle.wK, false);
  assert.equal(next.castle.wQ, false);
});

test('roque não atravessa casa batida', () => {
  const board = Array(64).fill(null);
  board[sq('e1')] = { type: 'K', color: 'w', id: 1 };
  board[sq('h1')] = { type: 'R', color: 'w', id: 2 };
  board[sq('f8')] = { type: 'R', color: 'b', id: 3 };
  board[sq('a8')] = { type: 'K', color: 'b', id: 4 };
  const s = makeState({ board, turn: 'w', castle: { wK: true } });
  assert.equal(legalMoves(s).some((m) => m.from === sq('e1') && m.to === sq('g1')), false);
});

test('peão na última fila escolhe a nova peça', () => {
  const board = Array(64).fill(null);
  board[sq('e7')] = { type: 'P', color: 'w', id: 7 };
  board[sq('e1')] = { type: 'K', color: 'w', id: 1 };
  board[sq('a8')] = { type: 'K', color: 'b', id: 2 };
  const s = makeState({ board, turn: 'w' });
  const promos = legalMoves(s).filter((m) => m.from === sq('e7') && m.to === sq('e8'));
  assert.deepEqual(promos.map((m) => m.promo).sort(), ['B', 'N', 'Q', 'R']);
  const next = play(s, promos.find((m) => m.promo === 'Q'));
  assert.equal(next.board[sq('e8')].type, 'Q');
  assert.equal(next.board[sq('e8')].id, 7);
  assert.equal(next.board[sq('e7')], null);
});

test('rei sem casa e sem xeque empata', () => {
  const board = Array(64).fill(null);
  board[sq('a8')] = { type: 'K', color: 'b', id: 1 };
  board[sq('b6')] = { type: 'Q', color: 'w', id: 2 };
  board[sq('c6')] = { type: 'K', color: 'w', id: 3 };
  const s = makeState({ board, turn: 'b' });
  assert.equal(inCheck(s, 'b'), false);
  assert.equal(status(s), 'stalemate');
});

test('rei contra rei não tem como fechar', () => {
  const board = Array(64).fill(null);
  board[sq('e1')] = { type: 'K', color: 'w', id: 1 };
  board[sq('e8')] = { type: 'K', color: 'b', id: 2 };
  assert.equal(status(makeState({ board })), 'draw');
});

test('o Barriguinha responde com um lance que existe', () => {
  const s = startGame();
  const move = chooseMove(s, 'medio');
  assert.equal(legalMoves(s).some((m) => m.from === move.from && m.to === move.to && m.promo === move.promo), true);
});
