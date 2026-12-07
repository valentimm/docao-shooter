// Amarelo é uma etapa visual da revelação do dourado, sem prêmios próprios.
export const LOOT_LADDER = [
  { id: 'green', label: 'Verde', rank: 0, hex: '#24924a', glow: '#8dffb4', ink: '#f3fff6' },
  { id: 'blue', label: 'Azul', rank: 1, hex: '#2a6fbf', glow: '#9dceff', ink: '#f2f8ff' },
  { id: 'red', label: 'Vermelho', rank: 2, hex: '#d12626', glow: '#ff9b92', ink: '#fff4f2' },
  { id: 'orange', label: 'Laranja', rank: 3, hex: '#e86a12', glow: '#ffc48a', ink: '#fff6ec' },
  { id: 'yellow', label: 'Amarelo', rank: 4, hex: '#e2b000', glow: '#ffe58a', ink: '#fffbeb' },
  { id: 'gold', label: 'Dourado', rank: 5, hex: '#f0c14a', glow: '#fff1a8', ink: '#fff8df' },
];

const LOOT_RANK = { 500: 0, 750: 1, 1000: 2, 1250: 3, 2000: 5 };
export const lootLook = item => LOOT_LADDER[LOOT_RANK[item?.weight | 0] ?? 0];
