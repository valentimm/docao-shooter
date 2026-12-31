// Saco de Presentes (28): removido do jogo em 30/12/2026 (João). O índice 28 fica reservado
// pra não deslocar as outras armas, mas ela não pode ser escolhida, sorteada nem carregada por bots.
import { readFileSync, existsSync } from 'node:fs';
import { Game } from './server/src/game.js';
import { WEAPONS, GIFT_W, RAY, CATEGORIES, PRIMARIES, BOT_PRIMARIES, SECONDARIES, PISTOL, KNIFE } from './shared/rules.js';
import { clampLoadout, normWeapons, botPool } from './shared/loadout.js';
import { normalizeClasses } from './shared/attachments.js';
import { papOk, BOX_POOL } from './shared/survival.js';
import { X1_GUNS } from './shared/x1.js';
import { GF } from './shared/gunfight.js';

const IO = { send() {}, broadcast() {}, startLoop() {}, stopLoop() {} };
const fails = [];
const ok = (c, m) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + m); if (!c) fails.push(m); };

ok(RAY === 27 && GIFT_W === 28 && WEAPONS.length === 29 && WEAPONS[28].key === 'saco' && WEAPONS[26].key === 'faca-dourada' && WEAPONS[27].key === 'ray', 'índice 28 continua reservado; 26 e 27 não mudaram');
ok(!WEAPONS[GIFT_W].gift, 'slot 28 sem a flag gift');
ok(!PRIMARIES.includes(GIFT_W), 'fora das primárias');
ok(!BOT_PRIMARIES.includes(GIFT_W) && !botPool(null).includes(GIFT_W), 'fora do sorteio dos bots');
ok(!CATEGORIES.some((c) => c.weapons.includes(GIFT_W)), 'fora das categorias do Arsenal');
ok(!SECONDARIES.includes(GIFT_W), 'fora das secundárias');
ok(!BOX_POOL.includes(GIFT_W) && !papOk(WEAPONS[GIFT_W]), 'Barraca da Sorte e Papada não aceitam o saco');
ok(!X1_GUNS.includes(GIFT_W), 'fora do pool do X1');
ok(!GF.CLASS_KEYS.includes('saco') && !GF.CLASSES.includes(GIFT_W), 'Gunfight sem a rodada do saco');
ok(clampLoadout(GIFT_W, PISTOL, KNIFE, null).primary === PRIMARIES[0], 'clampLoadout: saco salvo vira a primeira primária');
const cls = normalizeClasses(Array.from({ length: 5 }, (_, i) => ({ name: 'C' + i, primary: i === 0 ? GIFT_W : 0, secondary: PISTOL, melee: KNIFE })), {});
ok(cls[0].primary === 0 && cls.every((c) => PRIMARIES.includes(c.primary)), 'classes salvas com o saco voltam pro fuzil');
const legacy = normalizeClasses(null, { primary: GIFT_W });
ok(legacy.every((c) => c.primary === 0), 'docao.primary antigo = saco volta pro fuzil');
const lim = normWeapons([GIFT_W, 1, PISTOL, KNIFE]);
ok(!lim || !lim.includes(GIFT_W), 'limite de sala com o saco descarta o saco');
ok(!existsSync(new URL('./shared/gift.js', import.meta.url)) && !existsSync(new URL('./gift-view.js', import.meta.url)), 'shared/gift.js e gift-view.js apagados');
for (const f of ['./main.js', './server/src/game.js']) {
  const src = readFileSync(new URL(f, import.meta.url), 'utf8');
  ok(!/launchGift|stepGifts|giftAim|makeFPGiftSack|'gp'|'gl'/.test(src), f + ' sem projétil, eventos gp/gl e modelo do saco');
}

// servidor: loadout com o saco e bots
{
  const g = new Game({ code: 'TEST', map: 'arena', max: 8, fillBots: true, mode: 'dm' }, IO);
  const a = g.join({ name: 'A', primary: GIFT_W }).ent; g.welcome(a);
  ok(a.nextPrimary !== GIFT_W && PRIMARIES.includes(a.nextPrimary), 'entrar pedindo o saco vira primária válida (' + a.nextPrimary + ')');
  g.applyLoadout(a, GIFT_W, PISTOL, KNIFE, true);
  ok(a.nextPrimary !== GIFT_W && a.primary !== GIFT_W && !a.slots.includes(GIFT_W), 'troca de loadout pro saco é recusada');
}
{
  let bots = 0, bad = 0;
  for (let k = 0; k < 4; k++) {
    const g = new Game({ code: 'TEST', map: 'arena', max: 8, fillBots: true, mode: 'dm' }, IO);
    let fake = 1000; g.now = () => fake;
    const a = g.join({ name: 'H', primary: 0 }).ent; g.welcome(a);
    g.onMessage(a.id, { t: 'start' });
    for (let t = 0; t < 1200; t++) { fake += 0.05; g.tick(); for (const e of g.ents.values()) { if (e.bot) bots++; if (e.slots && (e.slots.includes(GIFT_W) || e.weapon === GIFT_W || e.primary === GIFT_W)) bad++; } }
  }
  ok(bots > 0 && bad === 0, bots + ' bots conferidos sem ninguém com o saco (' + bad + ')');
}

console.log(fails.length ? '\nFALHAS: ' + fails.length : '\nSaco de Presentes removido: todos os testes passaram.');
process.exit(fails.length ? 1 : 0);
