// Tampa do Tacho (25) removida do jogo (João, 24/12/2026).
// Antes este teste conferia o bloqueio, a porrada e a investida da tampa. Agora confere que o escudo
// não existe mais na escolha de armas, nos bots, no Gunfight, na loja do competitivo e que uma
// escolha salva antiga com a tampa cai numa primária válida. O índice 25 continua reservado
// (WEAPONS[25]) pra não deslocar a faca dourada (26) e a Ray Gun (27) no protocolo.
// Uso: node test-escudo.mjs
import { readFileSync } from 'node:fs';
import { Game } from './server/src/game.js';
import { WEAPONS, PRIMARIES, BOT_PRIMARIES, CATEGORIES, TAMPA, PISTOL, KNIFE } from './shared/rules.js';
import { clampLoadout, normWeapons, savedToLimits } from './shared/loadout.js';
import { normalizeClasses } from './shared/attachments.js';
import { GF, equipGunfight } from './shared/gunfight.js';
import { buyWeapon, shopRows } from './shared/comp.js';

const fails = [];
const ok = (c, m) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + m); if (!c) fails.push(m); };

// índice reservado, sem buraco
ok(TAMPA === 25 && WEAPONS[25] && WEAPONS[25].key === 'tampa' && WEAPONS.length === 29 && WEAPONS[26].key === 'faca-dourada' && WEAPONS[27].key === 'ray', 'índice 25 continua reservado; 26 e 27 não mudaram');

// escolha de armas
ok(!PRIMARIES.includes(TAMPA), 'tampa fora das primárias');
ok(!BOT_PRIMARIES.includes(TAMPA), 'tampa fora do sorteio dos bots');
ok(!CATEGORIES.some((c) => c.id === 'escudo' || c.weapons.includes(TAMPA)), 'sem categoria Escudo e sem a tampa nas categorias');
ok(CATEGORIES.filter((c) => c.pick === 'primary').every((c) => c.weapons.length > 0), 'nenhuma categoria primária vazia');

// escolha salva antiga
ok(clampLoadout(TAMPA, PISTOL, KNIFE, null).primary === PRIMARIES[0], 'clampLoadout: tampa salva vira a primeira primária');
const cls = normalizeClasses(Array.from({ length: 5 }, (_, i) => ({ name: 'C' + i, primary: i === 0 ? TAMPA : 0, secondary: PISTOL, melee: KNIFE })), {});
ok(cls[0].primary === 0 && cls.every((c) => PRIMARIES.includes(c.primary)), 'classes salvas com a tampa voltam pro fuzil');
const legacy = normalizeClasses(null, { primary: TAMPA });
ok(legacy.every((c) => c.primary === 0), 'docao.primary antigo = tampa volta pro fuzil');
const lim = normWeapons([TAMPA, 1, PISTOL, KNIFE]);
ok(!lim || !lim.includes(TAMPA), 'limite de sala com a tampa descarta a tampa');
const oldCats = savedToLimits({ cats: ['rajada', 'escopeta', 'precisao', 'explosivo', 'especial', 'escudo', 'faca', 'secundaria'], powers: [] });
ok(oldCats.weapons == null, 'sala salva com todas as categorias (incluindo escudo) continua com todas as armas');

// Gunfight
ok(!GF.CLASS_KEYS.includes('tampa') && !GF.CLASSES.includes(TAMPA), 'Gunfight sem a rodada da tampa');
{
  const e = { slots: [0], weapon: 0 };
  equipGunfight(e, TAMPA);
  ok(e.weapon !== TAMPA, 'Gunfight recusa equipar a tampa');
}

// loja do competitivo
ok(!shopRows(false).some((r) => r.id === TAMPA), 'loja do competitivo sem a tampa');
ok(buyWeapon({ cash: 99999, slots: [PISTOL, PISTOL, KNIFE] }, TAMPA, false).ok === false, 'não dá pra comprar a tampa');

// servidor: loadout com a tampa e bots
{
  const g = new Game({ code: 'TEST', map: 'arena', max: 8, fillBots: true, mode: 'dm' }, { send() {}, broadcast() {}, startLoop() {}, stopLoop() {} });
  let fake = 1000; g.now = () => fake;
  const a = g.join({ name: 'A', primary: TAMPA }).ent; g.welcome(a);
  ok(a.nextPrimary !== TAMPA && PRIMARIES.includes(a.nextPrimary), `entrar pedindo a tampa vira primária válida (${a.nextPrimary})`);
  g.applyLoadout(a, TAMPA, PISTOL, KNIFE, true);
  ok(a.nextPrimary !== TAMPA && a.primary !== TAMPA && !a.slots.includes(TAMPA), 'troca de loadout pra tampa é recusada');
  g.onMessage(a.id, { t: 'start' });
  const step = (n = 1) => { for (let i = 0; i < n; i++) { fake += 0.05; g.tick(); } };
  let bad = 0;
  for (let k = 0; k < 1200; k++) {
    step(1);
    for (const e of g.ents.values()) if (e.slots && (e.slots.includes(TAMPA) || e.weapon === TAMPA || e.primary === TAMPA)) bad++;
  }
  const bots = [...g.ents.values()].filter((e) => e.bot).length;
  ok(bots > 0 && bad === 0, `${bots} bots em 60 s de partida sem ninguém com a tampa (${bad})`);
}

// cliente: bots não recebem mais a tampa e a barra do escudo saiu do HUD
{
  const main = readFileSync(new URL('./main.js', import.meta.url), 'utf8');
  const srv = readFileSync(new URL('./server/src/game.js', import.meta.url), 'utf8');
  const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
  ok(!/nextPrimary = TAMPA/.test(main) && !/nextPrimary = TAMPA/.test(srv), 'bots não nascem mais com a tampa');
  ok(!html.includes('shieldbox') && !main.includes("$('shieldbox')"), 'barra de vida da tampa fora do HUD');
}

console.log(fails.length ? `\n${fails.length} FALHA(S)` : '\nTUDO OK');
process.exit(fails.length ? 1 : 0);
