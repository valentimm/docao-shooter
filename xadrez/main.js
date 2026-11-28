import { chooseMove } from './ai.js';
import { applyMove, capturedPiece, legalMoves, rookSlide, startGame } from './rules.js';
import { createView } from './view.js';

const NOME = {
  K: 'o Docão',
  Q: 'a manilha do truco',
  R: 'a torre de sinuca',
  B: 'a bandeira do minado',
  N: 'o saque do tênis',
  P: 'a carta do UNO',
};
const CURTO = { K: 'Rei', Q: 'Dama', R: 'Torre', B: 'Bispo', N: 'Cavalo', P: 'Peão' };

const canvas = document.querySelector('#tabuleiro');
const placar = document.querySelector('#placar');
const fala = document.querySelector('#fala');
const lobby = document.querySelector('#lobby');
const fim = document.querySelector('#fim');
const fimTitulo = document.querySelector('#fim-titulo');
const fimTexto = document.querySelector('#fim-texto');
const promo = document.querySelector('#promo');
const promoActs = document.querySelector('#promo-acts');
const form = document.querySelector('#comanda');

const view = createView(canvas, { onPick, onImpact: thud });

let options = { mesa: 'bot', cor: 'w', nivel: 'medio' };
let state = null;
let selected = null;
let round = 0;
let pending = null;
let eaten = { w: [], b: [] };
let audio = null;

function alg(i) {
  return 'abcdefgh'[i & 7] + ((i >> 3) + 1);
}

function sideName(color) {
  return color === 'w' ? 'Porcada' : 'Barriguinha';
}

function human(color) {
  return options.mesa === 'quente' || color === options.cor;
}

function hintsOf(from) {
  const seen = new Map();
  for (const move of legalMoves(state)) {
    if (move.from !== from || seen.has(move.to)) continue;
    seen.set(move.to, { to: move.to, capture: !!capturedPiece(state, move) });
  }
  return [...seen.values()];
}

function motion(before, move) {
  const piece = before.board[move.from];
  const victim = capturedPiece(before, move);
  const dist = Math.max(
    Math.abs((move.to & 7) - (move.from & 7)),
    Math.abs((move.to >> 3) - (move.from >> 3)),
    1,
  );
  const hop = {
    id: piece.id,
    from: move.from,
    to: move.to,
    color: piece.color,
    height: (piece.type === 'N' ? 1.05 : 0.5) + dist * 0.1,
    spin: piece.type === 'N' ? 1.15 : 0.5,
    dur: 0.42 + dist * 0.045,
    capture: !!victim,
    victimId: victim ? victim.id : null,
    promo: move.promo,
  };
  if (victim) {
    hop.height = 1.75;
    hop.spin = Math.PI * 2;
    hop.dur = 0.84;
  }
  const hops = [hop];
  const slide = rookSlide(before, move);
  if (slide) {
    const rook = before.board[slide.from];
    hops.push({
      id: rook.id,
      from: slide.from,
      to: slide.to,
      color: rook.color,
      height: 0.34,
      spin: 0.3,
      dur: 0.52,
      capture: false,
      victimId: null,
      promo: null,
    });
  }
  return { hops, victim, piece };
}

function line(move, piece, victim, after) {
  const who = sideName(piece.color);
  const kind = move.promo || piece.type;
  if (after.over === 'mate') return `${who} fechou. Xeque-mate com ${NOME[kind]}.`;
  if (after.over === 'stalemate') return 'Empate. O rei não tem casa, e ninguém vira bacon.';
  if (after.over === 'draw') return 'Empate. Não sobrou peça pra fechar o jogo.';
  if (victim && move.promo) return `${who}: ${NOME.P} comeu ${NOME[victim.type]} e virou ${NOME[move.promo]}. Virou bacon!`;
  if (victim) return `${who}: ${NOME[piece.type]} comeu ${NOME[victim.type]}. Virou bacon!`;
  if (move.promo) return `${NOME.P} chegou em ${alg(move.to)} e virou ${NOME[move.promo]}.`;
  if (after.check) return `${NOME[piece.type]} foi pra ${alg(move.to)}. Xeque!`;
  return `${NOME[piece.type]} pulou pra ${alg(move.to)}.`;
}

function paint(text) {
  if (text != null) fala.textContent = text;
  if (!state) {
    placar.innerHTML = '';
    return;
  }
  placar.innerHTML = ['w', 'b'].map((color) => {
    const on = !state.over && state.turn === color;
    const mine = eaten[color].map((type) => CURTO[type]).join(' · ');
    const you = options.mesa === 'quente' ? '' : (color === options.cor ? ' · você' : ' · bot');
    return `<div class="side${on ? ' on' : ''}"><b>${sideName(color)}${you}</b><span>${mine || 'ainda não comeu'}</span></div>`;
  }).join('');
}

function kingSquare(color) {
  return state.board.findIndex((p) => p && p.type === 'K' && p.color === color);
}

function commit(move) {
  const before = state;
  const script = motion(before, move);
  state = applyMove(before, move);
  if (script.victim) eaten[script.piece.color].push(script.victim.type);
  selected = null;
  pending = null;
  promo.hidden = true;
  view.clearHints();
  view.setCheck(null);
  view.setTrail(move.from, move.to);
  const said = line(move, script.piece, script.victim, state);
  paint(said);
  blip();
  const ticket = round;
  view.play(script, () => {
    if (ticket !== round) return;
    view.setCheck(state.check ? kingSquare(state.turn) : null);
    paint(said);
    if (state.over) showEnd();
    else bot();
  });
}

function showEnd() {
  fimTitulo.textContent = state.over === 'mate'
    ? (state.turn === 'w' ? 'Barriguinha leva' : 'Porcada leva')
    : 'Empate';
  fimTexto.textContent = fala.textContent;
  fim.hidden = false;
}

function askPromo(choices) {
  pending = choices;
  promo.hidden = false;
  promoActs.innerHTML = '';
  const labels = {
    Q: 'Manilha do truco',
    R: 'Torre de sinuca',
    B: 'Bandeira do minado',
    N: 'Saque do tênis',
  };
  for (const move of choices) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = labels[move.promo];
    btn.addEventListener('click', () => commit(move));
    promoActs.appendChild(btn);
  }
}

function onPick(square) {
  if (!state || state.over || view.busy() || pending) return;
  if (options.mesa === 'bot' && state.turn !== options.cor) return;
  if (square == null) {
    selected = null;
    view.clearHints();
    return;
  }
  if (selected != null) {
    const choices = legalMoves(state).filter((m) => m.from === selected && m.to === square);
    if (choices.length === 1) {
      commit(choices[0]);
      return;
    }
    if (choices.length > 1) {
      askPromo(choices);
      return;
    }
  }
  const piece = state.board[square];
  if (piece && piece.color === state.turn && human(piece.color)) {
    selected = square;
    view.showHints(square, hintsOf(square));
    return;
  }
  selected = null;
  view.clearHints();
}

function bot() {
  if (!state || state.over || options.mesa !== 'bot' || state.turn === options.cor) return;
  const ticket = round;
  paint('O Barriguinha coça o queixo…');
  setTimeout(() => {
    if (ticket !== round || !state || state.over || state.turn === options.cor) return;
    const move = chooseMove(state, options.nivel);
    if (ticket !== round || !move) return;
    commit(move);
  }, 360);
}

function begin() {
  round += 1;
  state = startGame();
  selected = null;
  pending = null;
  eaten = { w: [], b: [] };
  promo.hidden = true;
  fim.hidden = true;
  lobby.hidden = true;
  const face = options.mesa === 'quente' ? 'w' : options.cor;
  const ticket = round;
  view.present(state, {
    face,
    drop: true,
    onReady() {
      if (ticket !== round) return;
      paint('Sua vez. Clique na peça e no destino.');
      bot();
    },
  });
  paint('As peças estão caindo na mesa.');
}

function unlock() {
  try {
    audio = audio || new AudioContext();
    if (audio.state === 'suspended') audio.resume();
  } catch { /* sem áudio */ }
}

function tone(freq, dur, type, gain) {
  try {
    unlock();
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audio.currentTime);
    amp.gain.setValueAtTime(gain, audio.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    osc.connect(amp);
    amp.connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + dur);
  } catch { /* sem áudio */ }
}

function blip() { tone(540, 0.07, 'sine', 0.035); }
function thud() {
  tone(140, 0.24, 'triangle', 0.08);
  tone(520, 0.09, 'square', 0.025);
}

function syncForm() {
  const vsBot = form.querySelector('input[name="mesa"]:checked').value === 'bot';
  form.querySelector('#cor-field').hidden = !vsBot;
  form.querySelector('#nivel-field').hidden = !vsBot;
}

form.addEventListener('change', syncForm);
form.addEventListener('submit', (ev) => {
  ev.preventDefault();
  unlock();
  const data = new FormData(form);
  options = {
    mesa: data.get('mesa'),
    cor: data.get('cor') || 'w',
    nivel: data.get('nivel') || 'medio',
  };
  begin();
});

document.querySelector('#vista').addEventListener('click', () => view.toggleTop());
document.querySelector('#de-novo').addEventListener('click', () => begin());
document.querySelector('#fim-de-novo').addEventListener('click', () => begin());
document.querySelector('#fim-mesa').addEventListener('click', () => {
  fim.hidden = true;
  lobby.hidden = false;
});
document.querySelector('#promo-fecha').addEventListener('click', () => {
  promo.hidden = true;
  pending = null;
});
canvas.addEventListener('pointerdown', unlock);

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  view.frame(dt);
  requestAnimationFrame(loop);
}

syncForm();
view.present(startGame(), { face: 'w', drop: true });
paint('Escolhe a mesa.');
requestAnimationFrame(loop);
