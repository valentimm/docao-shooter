import test from 'node:test';
import assert from 'node:assert/strict';
import { closestWaiter, chessResult } from './match.js';
import { play, sq, startGame } from './rules.js';

const go = (state, from, to) => play(state, { from: sq(from), to: sq(to), promo: null });

test('fila vazia não acha oponente', () => {
  assert.equal(closestWaiter({ id: 1, rating: 1000 }, []), null);
});

test('puxa o elo mais perto, não o mais antigo', () => {
  const me = { id: 3, rating: 1300, since: 30 };
  const far = { id: 1, rating: 1000, since: 1 };
  const near = { id: 2, rating: 1280, since: 20 };
  assert.equal(closestWaiter(me, [far, near, me]).id, 2);
});

test('mesma distância fica com quem espera há mais tempo', () => {
  const me = { id: 3, rating: 1000, since: 50 };
  const late = { id: 1, rating: 1100, since: 40 };
  const early = { id: 2, rating: 900, since: 10 };
  assert.equal(closestWaiter(me, [late, early]).id, 2);
});

test('não puxa a si mesmo', () => {
  const me = { id: 1, rating: 1000, since: 1 };
  assert.equal(closestWaiter(me, [me]), null);
});

test('mate do pastor é vitória da barriguinha', () => {
  let s = startGame();
  s = go(s, 'f2', 'f3');
  s = go(s, 'e7', 'e5');
  s = go(s, 'g2', 'g4');
  s = go(s, 'd8', 'h4');
  assert.equal(chessResult(s), 'b');
  assert.equal(chessResult({ over: 'stalemate', turn: 'w' }), 'draw');
  assert.equal(chessResult({ over: null, turn: 'w' }), null);
});
