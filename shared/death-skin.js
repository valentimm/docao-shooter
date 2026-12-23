// Efeito de morte ligado à skin equipada. Só a regra: o desenho fica no cliente.
import { sniperKind, gunPaint, lookItemIds, knifeKind } from './closet.js';

const NOEL_GLOVE = 'g6';
const NOEL_PISTOL = 'xnmeianoel';

function wornLook(account) {
  if (!account) return '';
  return account.custom || account.skin || account.skinId || '';
}

function wearsNoelGlove(account) {
  const look = wornLook(account);
  return typeof look === 'string' && lookItemIds(look).includes(NOEL_GLOVE);
}

// A Docão Lore é a Torresmo dourada ou o Fuzil Pururuca com a mesma pintura.
// O Gold Docão é só o fuzil. As duas podem estar equipadas ao mesmo tempo.
// A Luva do Noel e a Pistola do Noel chamam o trenó: o Papai Noel pega o Docão e sobe ao céu.
// As Bengalas Doces transformam o Docão em biscoito, chocolate e panetone de Natal.
export function deathSkinShow(account) {
  const sniper = sniperKind(account && account.sniper);
  const rifle = gunPaint(account && account.guns && account.guns.rifle);
  const pistol = gunPaint(account && account.guns && account.guns.pistol);
  return {
    dragon: sniper === 'lore' || rifle === 'lore',
    coins: rifle === 'gold',
    sleigh: pistol === NOEL_PISTOL || wearsNoelGlove(account),
    sweets: knifeKind(account && account.knife) === 'candy-cane',
  };
}
