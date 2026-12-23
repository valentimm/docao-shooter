// Qual skin equipada dispara o dragão, as moedas, o trenó ou os doces na morte.
// Uso: node test-death-skin.mjs
import { ITEMS } from './shared/closet.js';
import { deathSkinShow } from './shared/death-skin.js';

const fails = [];
const ok = (c, m) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + m); if (!c) fails.push(m); };
const idOf = (pred) => { const it = ITEMS.find(pred); return it && it.id; };
const loreSniper = idOf((i) => i.sniper === 'lore' && i.gun === 'sniper');
const loreRifle = idOf((i) => i.gun === 'rifle' && i.paint === 'lore');
const goldRifle = idOf((i) => i.gun === 'rifle' && i.paint === 'gold');
const plainRifle = idOf((i) => i.gun === 'rifle' && i.paint === 'camo');

ok(!!loreSniper && !!loreRifle && !!goldRifle, 'existem a Docão Lore da Torresmo, a do fuzil e o Gold Docão');

const none = deathSkinShow(null);
ok(!none.dragon && !none.coins && !none.sleigh && !none.sweets, 'sem conta não tem efeito');
const empty = deathSkinShow({});
ok(!empty.dragon && !empty.coins && !empty.sleigh && !empty.sweets, 'conta sem skin não tem efeito');

const sniper = deathSkinShow({ sniper: loreSniper, guns: {} });
ok(sniper.dragon && !sniper.coins, 'Torresmo Docão Lore solta o dragão');

const rifle = deathSkinShow({ guns: { rifle: loreRifle } });
ok(rifle.dragon && !rifle.coins, 'Fuzil Docão Lore solta o dragão');

const gold = deathSkinShow({ guns: { rifle: goldRifle } });
ok(!gold.dragon && gold.coins, 'Fuzil Gold Docão solta as moedas');

const both = deathSkinShow({ sniper: loreSniper, guns: { rifle: goldRifle } });
ok(both.dragon && both.coins, 'Lore na Torresmo e Gold no fuzil saem juntos');

const other = deathSkinShow({ sniper: plainRifle, guns: { rifle: plainRifle } });
ok(!other.dragon && !other.coins, 'outra pintura não dispara nada');

const remote = deathSkinShow({ sniper: loreSniper, guns: {}, yaw: 1.2, isPlayer: false, remote: true, bot: false });
ok(remote.dragon && !remote.coins, 'entidade remota com Torresmo Lore dispara o dragão');

const remoteRifle = deathSkinShow({ guns: { rifle: loreRifle }, yaw: 0.4, isPlayer: false, remote: true });
ok(remoteRifle.dragon && !remoteRifle.coins, 'entidade remota com Fuzil Lore dispara o dragão');

const remoteGold = deathSkinShow({ guns: { rifle: goldRifle }, yaw: -0.8, isPlayer: false, remote: true });
ok(!remoteGold.dragon && remoteGold.coins, 'entidade remota com Fuzil Gold dispara as moedas');

const botLore = deathSkinShow({ sniper: loreSniper, guns: { rifle: goldRifle }, yaw: 2, isPlayer: false, bot: true });
ok(botLore.dragon && botLore.coins, 'bot com Lore e Gold equipados dispara os dois');

const botPlain = deathSkinShow({ bot: true, isPlayer: false, yaw: 0, guns: {} });
ok(!botPlain.dragon && !botPlain.coins && !botPlain.sleigh && !botPlain.sweets, 'bot sem essas skins não dispara efeito');

const noelPistol = idOf((i) => i.id === 'a72');
const noelGloveLook = 'x1.0.c.g6';
ok(!!noelPistol, 'existe a Pistola do Noel');
const pistolShow = deathSkinShow({ guns: { pistol: noelPistol } });
ok(pistolShow.sleigh && !pistolShow.dragon && !pistolShow.coins, 'Pistola do Noel chama o trenó');
const gloveShow = deathSkinShow({ custom: noelGloveLook });
ok(gloveShow.sleigh && !gloveShow.dragon, 'Luva do Noel chama o trenó');
const remotePistol = deathSkinShow({ guns: { pistol: noelPistol }, yaw: 0.3, isPlayer: false, remote: true });
ok(remotePistol.sleigh, 'entidade remota com Pistola do Noel chama o trenó');
const remoteGlove = deathSkinShow({ skinId: noelGloveLook, yaw: 1, isPlayer: false, remote: true });
ok(remoteGlove.sleigh, 'entidade remota com Luva do Noel chama o trenó');
const plainPistol = deathSkinShow({ guns: { pistol: idOf((i) => i.gun === 'pistol' && i.paint === 'camo') } });
ok(!plainPistol.sleigh, 'outra pistola não chama o trenó');

const candy = idOf((i) => i.id === 'k34');
const candyGreen = idOf((i) => i.id === 'k35');
ok(!!candy && !!candyGreen, 'existem as Bengalas Doces');
const sweets = deathSkinShow({ knife: candy });
ok(sweets.sweets && !sweets.dragon && !sweets.coins && !sweets.sleigh, 'Bengala Doce vira o Docão em doces de Natal');
const sweetsGreen = deathSkinShow({ knife: candyGreen });
ok(sweetsGreen.sweets, 'qualquer variante da Bengala Doce dispara os doces');
const remoteCandy = deathSkinShow({ knife: candy, yaw: 0.6, isPlayer: false, remote: true });
ok(remoteCandy.sweets, 'entidade remota com Bengala Doce dispara os doces');
const plainKnife = deathSkinShow({ knife: idOf((i) => i.knife === 'skeleton' && i.finish === 'factory') });
ok(!plainKnife.sweets, 'outra faca não vira o Docão em doces');
const bothNoelCandy = deathSkinShow({ knife: candy, guns: { pistol: noelPistol } });
ok(bothNoelCandy.sweets && bothNoelCandy.sleigh, 'Bengala Doce e Pistola do Noel saem juntas');

if (fails.length) { console.log('FALHOU: ' + fails.join(' | ')); process.exit(1); }
console.log('TUDO OK');
