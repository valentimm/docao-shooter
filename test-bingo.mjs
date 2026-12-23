// Teste das regras do Bingo na Vila (portadas do bingo-docao). node test-bingo.mjs
import assert from 'node:assert/strict';
import * as B from './shared/bingo.js';

let ok = 0; const t = (name, fn) => { try { fn(); ok++; } catch (e) { console.error('FALHOU:', name, e.message); process.exitCode = 1; } };
// rng determinístico
function rngFrom(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const host = { id: 'h', name: 'Condutor', host: true };
function run(g, a, actor = host, rng) { const r = B.applyAction(g, a, actor, { rng: rng || Math.random, now: 1000 }); return r; }
function must(g, a, actor = host, rng) { const r = run(g, a, actor, rng); assert.ok(r.ok, r.error); return r.game; }

t('cartela válida e única', () => {
  const fps = new Set(); const cards = [];
  for (let i = 0; i < 50; i++) { const n = B.generateUniqueCard(fps, rngFrom(i + 1)); assert.equal(B.validateCardNumbers(n), null); cards.push(B.cardFingerprint(n)); }
  assert.equal(new Set(cards).size, 50);
});
t('modos', () => {
  assert.equal(B.normalizeMode('row+diag'), 'row+diag'); assert.equal(B.normalizeMode('row+col+diag'), 'line'); assert.equal(B.normalizeMode('x'), 'full');
  assert.equal(B.modeLabel('col'), 'Vertical'); assert.equal(B.modeLabel('inverted'), 'Azarão');
});
t('sorteio em duas etapas: sortear (pendente, só condutor) e revelar', () => {
  let g = B.createGame();
  assert.equal(run(g, { t: 'draw' }, { id: 'p' }).ok, false, 'jogador não sorteia');
  g = must(g, { t: 'draw' }, host, () => 0);
  assert.equal(g.pending, 1); assert.equal(g.drawn.length, 0);
  assert.equal(B.viewFor(g, false).pending, null); assert.equal(B.viewFor(g, true).pending, 1);
  assert.equal(run(g, { t: 'draw' }).ok, false, 'não sorteia outro antes de revelar');
  const r = run(g, { t: 'reveal' }); assert.ok(r.ok); g = r.game;
  assert.deepEqual(g.drawn, [1]); assert.equal(g.last, 1); assert.equal(g.pending, null);
  assert.deepEqual(r.events, [{ type: 'draw', number: 1 }]);
});
t('marcação manual só de número sorteado; bingo na linha', () => {
  let g = B.createGame();
  g = must(g, { t: 'addCards', namesText: 'Ana' });
  g = must(g, { t: 'mode', mode: 'row' });
  const card = g.cards[0];
  const row = card.numbers.slice(0, 5).filter((n) => n != null);
  assert.equal(run(g, { t: 'mark', cardId: card.id, number: row[0] }, host).ok, false, 'ainda não saiu');
  for (const n of row) { g = must(g, { t: 'draw', number: n }); g = must(g, { t: 'reveal' }); }
  assert.equal(B.analyzeAll(g.cards, g.drawn, g.mode)[0].a.isBingo, false, 'manual: não marca sozinho');
  for (const n of row) g = must(g, { t: 'mark', cardId: card.id, number: n });
  const a = B.analyzeAll(g.cards, g.drawn, g.mode)[0];
  assert.equal(a.a.isBingo, true); assert.equal(g.cards[0].completedOn, row[row.length - 1]);
  assert.equal(B.statusLabel(a.a, 5, g.mode).text, 'BINGO!');
});
t('automática (3 toques no centro é ação automark) marca tudo que saiu', () => {
  let g = B.createGame(); g = must(g, { t: 'addCards', namesText: 'Bia' });
  const card = g.cards[0]; const n = card.numbers[0];
  g = must(g, { t: 'draw', number: n }); g = must(g, { t: 'reveal' });
  g = must(g, { t: 'automark', cardId: card.id, autoMark: true });
  assert.deepEqual(g.cards[0].marks, [n]);
  assert.equal(run(g, { t: 'mark', cardId: card.id, number: n }).ok, false);
});
t('empate: dois completam na mesma pedra → desempate pendente bloqueia sorteio; maior pedra vence', () => {
  let g = B.createGame(); g = must(g, { t: 'addCards', namesText: 'Ana\nBia\nCaio' }); g = must(g, { t: 'mode', mode: 'full' });
  // força cartelas iguais em números? não pode: únicas. Em vez disso usa modo linha horizontal e dá a mesma linha? linhas diferentes.
  // Simula: todas automáticas, revela todos os 75 → todas completam cartela cheia; a última pedra completa todas ao mesmo tempo? não necessariamente.
  for (const c of g.cards) g = must(g, { t: 'automark', cardId: c.id, autoMark: true });
  // revela na ordem que completa cada cartela o mais tarde possível: revela primeiro os números comuns
  const order = []; for (let i = 1; i <= 75; i++) order.push(i);
  for (const n of order) { if (g.tiebreak) break; g = must(g, { t: 'draw', number: n }); g = must(g, { t: 'reveal' }); }
  // pode não empatar; então força um empate manual: duas cartelas completam a linha na mesma pedra
  let h = B.createGame(); h = must(h, { t: 'addCards', namesText: 'Ana\nBia' }); h = must(h, { t: 'mode', mode: 'line' });
  const [a, b] = h.cards;
  // torna a linha 0 de B igual à de A (troca dentro da coluna)
  for (let c = 0; c < 5; c++) { const want = a.numbers[c]; const idx = b.numbers.findIndex((n, i) => n === want && i % 5 === c); const cur = b.numbers[c]; b.numbers[c] = want; b.numbers[idx] = cur; }
  for (const c of h.cards) h = must(h, { t: 'automark', cardId: c.id, autoMark: true });
  const rowNums = a.numbers.slice(0, 5);
  for (const n of rowNums) { h = must(h, { t: 'draw', number: n }); h = must(h, { t: 'reveal' }); }
  assert.ok(h.tiebreak && h.tiebreak.status === 'pending', 'desempate pendente');
  assert.equal(h.tiebreak.entries.length, 2);
  assert.equal(run(h, { t: 'draw' }).ok, false);
  assert.equal(run(h, { t: 'tieRoll', cardId: a.id }).ok, false, 'ainda não liberado');
  h = must(h, { t: 'tieRelease' });
  let k = 0; const seq = [0.1, 0.9];
  h = must(h, { t: 'tieRoll', cardId: a.id }, host, () => seq[k++]);
  h = must(h, { t: 'tieRoll', cardId: b.id }, host, () => seq[k++]);
  assert.equal(h.tiebreak.status, 'resolved');
  const [ea, eb] = h.tiebreak.entries; assert.notEqual(ea.stone, eb.stone);
  assert.equal(h.tiebreak.winnerId, ea.stone > eb.stone ? a.id : b.id);
});
t('Azarão: marcação sempre automática; vence a última zerada', () => {
  let g = B.createGame(); g = must(g, { t: 'addCards', namesText: 'Ana\nBia' }); g = must(g, { t: 'mode', mode: 'inverted' });
  assert.equal(run(g, { t: 'automark', cardId: g.cards[0].id, autoMark: true }).ok, false);
  const [a, b] = g.cards;
  const inB = new Set(b.numbers.filter((n) => n != null));
  const onlyA = a.numbers.find((n) => n != null && !inB.has(n));
  g = must(g, { t: 'draw', number: onlyA }); g = must(g, { t: 'reveal' });
  const an = B.analyzeAll(g.cards, g.drawn, g.mode);
  assert.equal(an.find((x) => x.card.id === b.id).a.isBingo, true, 'Bia é a única zerada');
  assert.equal(B.statusLabel(an.find((x) => x.card.id === b.id).a, 0, 'inverted').text, 'VENCEU');
});
t('cartela de jogador: uma por pessoa, só o dono marca', () => {
  let g = B.createGame();
  g = must(g, { t: 'join', playerId: 1, name: 'João' }, { id: 1 });
  g = must(g, { t: 'join', playerId: 1, name: 'João' }, { id: 1 });
  g = must(g, { t: 'join', playerId: 2, name: 'Duda' }, { id: 2 });
  assert.equal(g.cards.length, 2);
  const c1 = g.cards[0]; const n = c1.numbers[0];
  g = must(g, { t: 'draw', number: n }); g = must(g, { t: 'reveal' });
  assert.equal(run(g, { t: 'mark', cardId: c1.id, number: n }, { id: 2 }).ok, false);
  g = must(g, { t: 'mark', cardId: c1.id, number: n }, { id: 1 });
  assert.deepEqual(g.cards[0].marks, [n]);
});
t('Pelosi vence → evento pelosi', () => {
  let g = B.createGame(); g = must(g, { t: 'addCards', namesText: 'Pelosi' }); g = must(g, { t: 'mode', mode: 'row' });
  const c = g.cards[0]; g = must(g, { t: 'automark', cardId: c.id, autoMark: true });
  let ev = [];
  for (const n of c.numbers.slice(0, 5)) { g = must(g, { t: 'draw', number: n }); const r = run(g, { t: 'reveal' }); g = r.game; ev = ev.concat(r.events); }
  assert.ok(ev.some((e) => e.type === 'pelosi'), JSON.stringify(ev));
});
t('prêmios, anti zika, sons, reações, música', () => {
  let g = B.createGame(); g = must(g, { t: 'addCards', namesText: 'Ana' });
  g = must(g, { t: 'prizeAdd', title: 'Caneca' }); assert.equal(g.prizes[0].title, 'Caneca');
  g = must(g, { t: 'prizeUpdate', id: g.prizes[0].id, claimed: true, winner: 'Ana' }); assert.equal(g.prizes[0].winner, 'Ana');
  g = must(g, { t: 'antiZika', cardId: g.cards[0].id }); assert.equal(g.cards[0].antiZika, true);
  assert.equal(run(g, { t: 'sfx', id: 'airhorn' }).events[0].id, 'airhorn');
  assert.equal(run(g, { t: 'react', id: 'clap' }, { id: 1, name: 'João' }).events[0].emoji, '👏');
  g = must(g, { t: 'musicSet', url: 'https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M' }); assert.equal(g.music.type, 'playlist');
  assert.equal(run(g, { t: 'musicSet', url: 'https://example.com' }).ok, false);
  g = must(g, { t: 'reset' }); assert.equal(g.drawn.length, 0); assert.equal(g.cards.length, 1);
});
console.log(ok + ' OK');
