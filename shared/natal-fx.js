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
  a59: { tracer: 0xff4d4d, flash: 0xfff0d0, colors: [0xc8202c, 0xffffff, 0xf2c14e], shape: 'star' }, // Carabina · Noel
  a60: { tracer: 0xff4d4d, flash: 0xfff0d0, colors: [0xc8202c, 0xffffff, 0xf2c14e], shape: 'star' }, // Calibre 12 · Noel
  a61: { tracer: 0xff4d4d, flash: 0xfff0d0, colors: [0xc8202c, 0xffffff, 0xf2c14e], shape: 'star' }, // Escopeta Semi · Noel
  a62: { tracer: 0xff4d4d, flash: 0xfff0d0, colors: [0xc8202c, 0xffffff, 0xf2c14e], shape: 'star' }, // Sniper Torresmo · Noel
  a63: { tracer: 0x7dff9a, flash: 0xd8ffb0, colors: [0x1f7a3a, 0xf2c14e, 0xc8202c], shape: 'star' }, // Fuzil · Duende de Natal
  a64: { tracer: 0x7dff9a, flash: 0xd8ffb0, colors: [0x1f7a3a, 0xf2c14e, 0xc8202c], shape: 'star' }, // P90 · Duende de Natal
  a65: { tracer: 0x7dff9a, flash: 0xd8ffb0, colors: [0x1f7a3a, 0xf2c14e, 0xc8202c], shape: 'star' }, // MP5K · Duende de Natal
  a66: { tracer: 0x7dff9a, flash: 0xd8ffb0, colors: [0x1f7a3a, 0xf2c14e, 0xc8202c], shape: 'star' }, // Metralhadora · Duende de Natal
  a67: { tracer: 0x7dff9a, flash: 0xd8ffb0, colors: [0x1f7a3a, 0xf2c14e, 0xc8202c], shape: 'star' }, // Minigun · Duende de Natal
  a68: { tracer: 0x7dff9a, flash: 0xd8ffb0, colors: [0x1f7a3a, 0xf2c14e, 0xc8202c], shape: 'star' }, // FAMAS · Duende de Natal
  a69: { tracer: 0x7dff9a, flash: 0xd8ffb0, colors: [0x1f7a3a, 0xf2c14e, 0xc8202c], shape: 'star' }, // Commando · Duende de Natal
  a70: { tracer: 0xa8e6ff, flash: 0xe6f7ff, colors: [0xffffff, 0xdff4ff, 0xb9def5], shape: 'flake' }, // Pistola · Neve Simples
  a71: { tracer: 0xff8a2a, flash: 0xffb347, colors: [0xff6a1a, 0xffb347, 0xd8301a], shape: 'ember' }, // Pistola · Lareira de Natal
  a72: { tracer: 0xff4d4d, flash: 0xffe08a, colors: [0xc8202c, 0xf6f1e6, 0xf2c14e, 0x1f7a3a], shape: 'star' }, // Pistola do Noel
  a73: { tracer: 0xff4d4d, flash: 0xffe08a, colors: [0xc8202c, 0xf2c14e, 0xfff1b8], shape: 'star' }, // Fuzil · Trenó do Papai Noel
  a74: { tracer: 0xff4d4d, flash: 0xffe08a, colors: [0xc8202c, 0xf2c14e, 0xfff1b8], shape: 'star' }, // Calibre 12 · Trenó do Papai Noel
  a75: { tracer: 0xff4d4d, flash: 0xffe08a, colors: [0xc8202c, 0xf2c14e, 0xfff1b8], shape: 'star' }, // P90 · Trenó do Papai Noel
  a76: { tracer: 0xff4d4d, flash: 0xffe08a, colors: [0xc8202c, 0xf2c14e, 0xfff1b8], shape: 'star' }, // MP5K · Trenó do Papai Noel
  a77: { tracer: 0xffd76a, flash: 0xfff1b8, colors: [0xffd76a, 0xfff1b8, 0x8fa8ff], shape: 'star' }, // Sniper Torresmo · Estrela de Belém
  a78: { tracer: 0xffd76a, flash: 0xfff1b8, colors: [0xffd76a, 0xfff1b8, 0x8fa8ff], shape: 'star' }, // Carabina · Estrela de Belém
  a79: { tracer: 0xffd76a, flash: 0xfff1b8, colors: [0xffd76a, 0xfff1b8, 0x8fa8ff], shape: 'star' }, // Pistola · Estrela de Belém
  a80: { tracer: 0xffd76a, flash: 0xfff1b8, colors: [0xffd76a, 0xfff1b8, 0x8fa8ff], shape: 'star' }, // Escopeta Semi · Estrela de Belém
  a81: { tracer: 0xff4d5e, flash: 0xfff0f0, colors: [0xd81e2c, 0xffffff, 0xf2c14e], shape: 'flake' }, // Canhão do Barril · Bengala Doce
  a82: { tracer: 0x7dff9a, flash: 0xd8ffb0, colors: [0x2f9a4a, 0xf2c14e, 0xffffff], shape: 'star' }, // Canhão do Barril · Pinheiro Dourado
  a83: { tracer: 0xa8e6ff, flash: 0xe6f7ff, colors: [0xbfe9ff, 0xffffff, 0x8fd3ff], shape: 'flake' }, // Canhão do Barril · Nevasca Ártica
  a84: { tracer: 0xff5a5a, flash: 0xffe08a, colors: [0xc8202c, 0xf2c14e, 0xffffff], shape: 'flake' }, // Canhão do Barril · Presente Embrulhado
  a85: { tracer: 0xff6b6b, flash: 0xffffff, colors: [0xc8202c, 0xffffff, 0x2f9a4a], shape: 'flake' }, // Canhão do Barril · Meia da Chaminé
  a86: { tracer: 0xff8a2a, flash: 0xffb347, colors: [0xff6a1a, 0xffb347, 0xd8301a], shape: 'ember' }, // Canhão do Barril · Lareira de Natal
  a87: { tracer: 0xa8e6ff, flash: 0xe6f7ff, colors: [0xffffff, 0xdff4ff, 0xb9def5], shape: 'flake' }, // Canhão do Barril · Neve Simples
  a88: { tracer: 0x8fa8ff, flash: 0xfff1b8, colors: [0xffd76a, 0xfff1b8, 0x6f86e0], shape: 'star' }, // Canhão do Barril · Noite Feliz
  a89: { tracer: 0x6fe08a, flash: 0xffd0c0, colors: [0x1f7a3a, 0xd81e2c, 0xf2c14e], shape: 'flake' }, // Canhão do Barril · Azevinho
  a90: { tracer: 0xffc27a, flash: 0xfff6e0, colors: [0xffffff, 0xc98a4b, 0xe63946, 0x3fbf63], shape: 'dot' }, // Canhão do Barril · Biscoito de Gengibre
  a91: { tracer: 0xffe08a, flash: 0xffffff, colors: [0xe8eef7, 0xd81e2c, 0xf2c14e], shape: 'star' }, // Canhão do Barril · Bolinha de Natal Cromada
  a92: { tracer: 0xff8a2a, flash: 0xffb347, colors: [0xff6a1a, 0xffb347, 0xd8301a], shape: 'ember' }, // Canhão do Barril · Lareira de Natal
  a93: { tracer: 0xffd76a, flash: 0xfff1b8, colors: [0xffd76a, 0xfff1b8, 0x8fa8ff], shape: 'star' }, // Canhão do Barril · Estrela de Belém
  a94: { tracer: 0xff4d4d, flash: 0xffe08a, colors: [0xc8202c, 0xf2c14e, 0xfff1b8], shape: 'star' }, // Canhão do Barril · Trenó do Papai Noel
  a95: { tracer: 0xff7a5a, flash: 0xfff0d0, colors: [0xc8202c, 0x2f9a4a, 0xf2c14e, 0xffffff], shape: 'flake' }, // Canhão do Barril · Caixa de Presente
  a96: { tracer: 0xff4d4d, flash: 0xfff0d0, colors: [0xc8202c, 0xffffff, 0xf2c14e], shape: 'star' }, // Canhão do Barril · Noel
  a97: { tracer: 0x7dff9a, flash: 0xd8ffb0, colors: [0x1f7a3a, 0xf2c14e, 0xc8202c], shape: 'star' }, // Canhão do Barril · Duende de Natal
});
export const natalFx = (id) => (typeof id === 'string' && NATAL_FX[id]) || null;
