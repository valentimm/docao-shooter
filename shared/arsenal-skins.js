// Skins do Brechó pertencem à arma base; não criam índices novos no loadout.
import { WEAPONS, KNIFE } from './rules.js';
import { ITEMS, KNIFE_MODELS } from './closet.js';

export function skinChannel(weapon) {
  if (weapon === KNIFE) return 'knife';
  const key = WEAPONS[weapon]?.key;
  if (!key) return null;
  return ITEMS.some(item => item.gun === key) ? key : null;
}

export function ownedWeaponSkins(weapon, owned = []) {
  const channel = skinChannel(weapon), ids = new Set(owned);
  if (!channel) return [];
  return ITEMS.filter(item => ids.has(item.id) && (channel === 'knife' ? !!item.knife : item.gun === channel));
}

export function equippedWeaponSkin(weapon, account) {
  const channel = skinChannel(weapon);
  if (!account || !channel) return '';
  return (channel === 'knife' ? account.knife : channel === 'sniper' ? account.sniper : account.guns?.[channel]) || '';
}

// Cada modelo aparece uma vez no seletor; basta possuir uma das suas cores para desbloqueá-lo.
export function unlockedKnifeModels(owned = [], equipped = '') {
  const skins = ownedWeaponSkins(KNIFE, owned);
  const grid = KNIFE_MODELS.flatMap(model => {
    const colors = skins.filter(item => item.knife === model.knife);
    if (!colors.length) return [];
    const preview = colors.find(item => item.id === equipped) || colors.find(item => item.finish === 'factory') || colors[0];
    return [{ ...model, weapon: KNIFE, skins: colors, preview: preview.id }];
  });
  const seen = new Set(KNIFE_MODELS.map(model => model.knife));
  const uniques = [];
  for (const item of skins) {
    if (!item.knife || seen.has(item.knife)) continue;
    seen.add(item.knife);
    const colors = skins.filter(skin => skin.knife === item.knife);
    const preview = colors.find(skin => skin.id === equipped) || colors[0];
    uniques.push({ knife: item.knife, name: item.name, emoji: item.emoji, line: item.line || '', weapon: KNIFE, skins: colors, preview: preview.id });
  }
  return [...grid, ...uniques];
}
