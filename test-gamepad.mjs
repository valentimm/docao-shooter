// Teste focado do suporte a controle (gamepad.js). Não depende de navegador.
import { radialDeadzone, moveCurve, lookCurve, applyStickCurve, edge, triggerDown, readPad, pickGamepad, menuDirections, normSens, createGamepad, BTN, MOVE_DEADZONE, LOOK_DEADZONE } from './gamepad.js';
let ok = 0, fail = 0;
const check = (name, cond) => { if (cond) ok++; else { fail++; console.log('FALHOU:', name); } };
const near = (a, b, eps = 1e-6) => Math.abs(a - b) < eps;

// zona morta radial
check('deadzone zera drift pequeno', radialDeadzone(0.1, 0.08, MOVE_DEADZONE).mag === 0);
check('deadzone zera diagonal dentro do círculo', radialDeadzone(0.13, 0.12, MOVE_DEADZONE).mag === 0);
check('deadzone por eixo deixaria passar (radial não)', Math.hypot(0.13, 0.13) > MOVE_DEADZONE && radialDeadzone(0.13, 0.13, MOVE_DEADZONE).mag > 0);
const full = radialDeadzone(1, 0, MOVE_DEADZONE);
check('talo = 1', near(full.mag, 1) && near(full.x, 1));
const diag = radialDeadzone(0.7, 0.7, LOOK_DEADZONE);
check('direção preservada na diagonal', near(diag.x, diag.y) && near(Math.hypot(diag.x, diag.y), diag.mag));
check('mira deadzone 0,15', radialDeadzone(0.1, 0.1, LOOK_DEADZONE).mag === 0 && radialDeadzone(0, 0.3, LOOK_DEADZONE).mag > 0);
check('saída contínua logo após a zona morta', radialDeadzone(MOVE_DEADZONE + 0.001, 0, MOVE_DEADZONE).mag < 0.01);
check('além de 1 é limitado', radialDeadzone(1.4, 0, MOVE_DEADZONE).mag <= 1);

// curvas
check('curva mira: 0 -> 0, 1 -> 1', lookCurve(0) === 0 && near(lookCurve(1), 1));
check('curva mira fina no centro', lookCurve(0.3) < 0.3 * 0.5);
check('curva mira monotônica', lookCurve(0.2) < lookCurve(0.5) && lookCurve(0.5) < lookCurve(0.9));
check('curva movimento monotônica e no talo = 1', moveCurve(0) === 0 && near(moveCurve(1), 1) && moveCurve(0.5) < 0.5 && moveCurve(0.5) > 0.3);
const ac = applyStickCurve({ x: 0, y: -0.5, mag: 0.5 }, lookCurve);
check('curva mantém direção e sinal', ac.x === 0 && ac.y < 0 && near(Math.abs(ac.y), lookCurve(0.5)));
check('curva de stick parado', applyStickCurve({ x: 0, y: 0, mag: 0 }, lookCurve).mag === 0);

// bordas
check('acabou de pressionar', edge(false, true).pressed && !edge(false, true).released);
check('segurar não repete pressed', !edge(true, true).pressed && edge(true, true).down);
check('acabou de soltar', edge(true, false).released && !edge(true, false).down);
check('solto continua solto', !edge(false, false).pressed && !edge(false, false).released);
check('gatilho histerese', triggerDown(0.31, false) && !triggerDown(0.25, false) && triggerDown(0.25, true) && !triggerDown(0.1, true));

// leitura
const mk = (over = {}) => ({ index: 0, id: 'Xbox Controller', mapping: 'standard', connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), ...over });
let st = readPad(mk(), null);
check('parado = inativo', !st.active && st.move.mag === 0 && st.look.mag === 0);
const g2 = mk({ axes: [0.05, -0.05, 0.1, 0.05] });
st = readPad(g2, null);
check('drift nos dois analógicos não conta como ativo', !st.active);
const g3 = mk(); g3.buttons[BTN.RT] = { pressed: false, value: 0.6 };
st = readPad(g3, null);
check('RT pressionado', st.down[BTN.RT] && st.pressed[BTN.RT] && st.active);
const st2 = readPad(g3, st);
check('RT segurado não repete', st2.down[BTN.RT] && !st2.pressed[BTN.RT]);
g3.buttons[BTN.RT] = { pressed: false, value: 0 };
const st3 = readPad(g3, st2);
check('RT solto', st3.released[BTN.RT] && !st3.down[BTN.RT]);
const g4 = mk({ axes: [0, -1, 0, 0] });
st = readPad(g4, null);
check('analógico esquerdo pra frente', near(st.move.y, -1) && near(st.move.mag, 1));
check('direcional do analógico pra cima', st.stickDir.up && menuDirections(st).up);
check('direcional do analógico não repete segurando', !menuDirections(readPad(g4, st)).up);
const gp = mk({ id: 'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c)' });
check('detecta PlayStation', readPad(gp, null).kind === 'ps');
check('escolhe o padrão', pickGamepad([null, mk({ mapping: '', index: 1 }), mk({ index: 2 })]).index === 2);
check('sem controle = null', pickGamepad([null, null]) === null);
check('sensibilidade limitada', normSens(9) === 3 && normSens(0) === 0.3 && normSens('abc') === 1 && normSens(1.5) === 1.5);

// runtime: convivência e mapeamento
const log = [];
let pads = [];
let ctx = { ui: 'play', alive: true, interact: false };
const pad = createGamepad({
  getGamepads: () => pads,
  context: () => ctx,
  dt: () => 1 / 60,
  move: (x, y) => log.push(['move', x, y]),
  look: (x, y) => log.push(['look', x, y]),
  fire: (d) => log.push(['fire', d]),
  ads: (d) => log.push(['ads', d]),
  swap: (d) => log.push(['swap', d]),
  tap: (c) => log.push(['tap', c]),
  tapUp: (c) => log.push(['tapUp', c]),
  hold: (n, d) => log.push(['hold', n, d]),
  score: (d) => log.push(['score', d]),
  toast: (t) => log.push(['toast', t]),
});
const taps = () => log.filter((l) => l[0] === 'tap').map((l) => l[1]);
pad.frame();
check('sem controle não envia nada', log.length === 0);
pads = [mk()];
pad.frame();
check('conectar avisa', log.some((l) => l[0] === 'toast' && /conectado/.test(l[1])) && pad.connected);
log.length = 0;
for (let i = 0; i < 5; i++) pad.frame();
check('controle parado não interfere (nada enviado)', log.length === 0);

const press = (i, v = 1) => { pads[0].buttons[i] = { pressed: v >= 0.5, value: v }; };
const rel = (i) => { pads[0].buttons[i] = { pressed: false, value: 0 }; };
press(BTN.RT, 0.9); pad.frame();
check('RT atira', log.some((l) => l[0] === 'fire' && l[1] === true));
log.length = 0; pad.frame();
check('RT segurado não reenvia', !log.some((l) => l[0] === 'fire'));
rel(BTN.RT); pad.frame();
check('RT solto para de atirar', log.some((l) => l[0] === 'fire' && l[1] === false));
log.length = 0; press(BTN.LT, 0.8); pad.frame();
check('LT mira', log.some((l) => l[0] === 'ads' && l[1] === true));
rel(BTN.LT); pad.frame();

const seq = [[BTN.A, ['hold', 'jump', true]], [BTN.B, ['hold', 'crouch', true]], [BTN.Y, ['swap', 1]], [BTN.R3, ['tap', 'KeyV']], [BTN.START, ['tap', 'Escape']], [BTN.LB, ['tap', 'KeyF']], [BTN.UP, ['tap', 'Digit1']], [BTN.RIGHT, ['tap', 'Digit2']], [BTN.DOWN, ['tap', 'Digit3']], [BTN.LEFT, ['tap', 'Digit4']], [BTN.L3, ['tap', 'KeyI']], [BTN.RB, ['hold', 'nade', true]], [BTN.BACK, ['score', true]], [BTN.X, ['tap', 'KeyR']]];
for (const [b, want] of seq) {
  log.length = 0; press(b); pad.frame();
  check('botão ' + b + ' -> ' + want.join(' '), log.some((l) => want.every((w, i) => l[i] === w)));
  rel(b); pad.frame();
}
log.length = 0; press(BTN.X); ctx.interact = true; pad.frame();
check('X com algo pra pegar/interagir usa E', taps().includes('KeyE') && log.some((l) => l[0] === 'hold' && l[1] === 'use' && l[2] === true));
log.length = 0; rel(BTN.X); pad.frame();
check('soltar X solta o E', log.some((l) => l[0] === 'tapUp' && l[1] === 'KeyE') && log.some((l) => l[0] === 'hold' && l[1] === 'use' && l[2] === false));
ctx.interact = false;

ctx.br = true; log.length = 0; press(BTN.LB); pad.frame();
check('LB no BR usa o poder (Q)', taps().includes('KeyQ'));
rel(BTN.LB); pad.frame(); ctx.br = false;
ctx.inv = true; log.length = 0; press(BTN.LB); pad.frame();
check('LB na Invasão usa o poder (G)', taps().includes('KeyG'));
rel(BTN.LB); pad.frame(); ctx.inv = false;

// analógicos em jogo
log.length = 0; pads[0].axes = [0, -1, 1, 0]; pad.frame();
check('analógico esquerdo move', log.some((l) => l[0] === 'move' && near(l[2], -1)));
check('analógico direito mira sem pointer lock', log.some((l) => l[0] === 'look' && near(l[1], 1)));
pads[0].axes = [0, 0, 0, 0];

// menus
ctx = { ui: 'pause', alive: true };
log.length = 0; press(BTN.DOWN); pad.frame();
check('pausa: baixo navega', taps().includes('ArrowDown'));
rel(BTN.DOWN); pad.frame();
log.length = 0; press(BTN.A); pad.frame();
check('pausa: A confirma', taps().includes('Enter'));
rel(BTN.A); pad.frame();
log.length = 0; press(BTN.START); pad.frame();
check('pausa: Start volta (Esc)', taps().includes('Escape'));
rel(BTN.START); pad.frame();
log.length = 0; press(BTN.RT, 1); pad.frame();
check('pausa: gatilho não atira', !log.some((l) => l[0] === 'fire'));
rel(BTN.RT); pad.frame();

// digitando no chat
ctx = { ui: 'play', alive: true, typing: true };
log.length = 0; press(BTN.RT, 1); pad.frame();
check('chat aberto: controle não atira', !log.some((l) => l[0] === 'fire' && l[1]));
rel(BTN.RT); pad.frame();

// desconectar solta tudo
ctx = { ui: 'play', alive: true };
press(BTN.RT, 1); pad.frame();
log.length = 0; pads = []; pad.frame();
check('desconectar solta o tiro', log.some((l) => l[0] === 'fire' && l[1] === false));
check('desconectar avisa', log.some((l) => l[0] === 'toast' && /desconectado/.test(l[1])));

console.log(`test-gamepad: ${ok} verificações OK, ${fail} falhas`);
process.exit(fail ? 1 : 0);
