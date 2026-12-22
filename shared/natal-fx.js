// Efeitos de Natal das skins do Caixote de Natal: cor do clarão e do traçante, partículas do tiro e da recarga.
// shape: 'flake' (floco/faisca em octaedro), 'star' (estrelinha de 4 pontas), 'ember' (brasa redonda), 'dot' (confeito).
export const NATAL_FX = Object.freeze({
  a45: { tracer: 0xff4d5e, flash: 0xfff0f0, colors: [0xd81e2c, 0xffffff, 0xf2c14e], shape: 'flake' }, // Pistola · Bengala Doce
  a46: { tracer: 0x7dff9a, flash: 0xd8ffb0, colors: [0x2f9a4a, 0xf2c14e, 0xffffff], shape: 'star' },  // P90 · Pinheiro Dourado
  a47: { tracer: 0xa8e6ff, flash: 0xe6f7ff, colors: [0xbfe9ff, 0xffffff, 0x8fd3ff], shape: 'flake' }, // Carabina · Nevasca Ártica
  a48: { tracer: 0x8fa8ff, flash: 0xfff1b8, colors: [0xffd76a, 0xfff1b8, 0x6f86e0], shape: 'star' },  // Fuzil · Noite Feliz
  a49: { tracer: 0x6fe08a, flash: 0xffd0c0, colors: [0x1f7a3a, 0xd81e2c, 0xf2c14e], shape: 'flake' }, // Sniper Torresmo · Azevinho
  a50: { tracer: 0xff5a5a, flash: 0xffe08a, colors: [0xc8202c, 0xf2c14e, 0xffffff], shape: 'flake' }, // Calibre 12 · Presente Embrulhado
  a51: { tracer: 0xffc27a, flash: 0xfff6e0, colors: [0xffffff, 0xc98a4b, 0xe63946, 0x3fbf63], shape: 'dot' }, // Escopeta Semi · Biscoito de Gengibre
  a52: { tracer: 0xff6b6b, flash: 0xffffff, colors: [0xc8202c, 0xffffff, 0x2f9a4a], shape: 'flake' }, // MP5K · Meia da Chaminé
  a53: { tracer: 0xffe08a, flash: 0xffffff, colors: [0xe8eef7, 0xd81e2c, 0xf2c14e], shape: 'star' },  // Minigun · Bolinha de Natal Cromada
  a54: { tracer: 0xff8a2a, flash: 0xffb347, colors: [0xff6a1a, 0xffb347, 0xd8301a], shape: 'ember' }, // Metralhadora · Lareira de Natal
  a55: { tracer: 0xffd76a, flash: 0xfff1b8, colors: [0xffd76a, 0xfff1b8, 0x8fa8ff], shape: 'star' },  // FAMAS · Estrela de Belém
  a56: { tracer: 0xff4d4d, flash: 0xffe08a, colors: [0xc8202c, 0xf2c14e, 0xfff1b8], shape: 'star' },  // Commando · Trenó do Papai Noel
  a57: { tracer: 0xff7a5a, flash: 0xfff0d0, colors: [0xc8202c, 0x2f9a4a, 0xf2c14e, 0xffffff], shape: 'flake' }, // Fuzil Pururuca · Caixa de Presente
  a58: { tracer: 0xff7a5a, flash: 0xfff0d0, colors: [0xc8202c, 0x2f9a4a, 0xf2c14e, 0xffffff], shape: 'flake' }, // Sniper Torresmo · Caixa de Presente
});
export const natalFx = (id) => (typeof id === 'string' && NATAL_FX[id]) || null;
