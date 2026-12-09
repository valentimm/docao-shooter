// ============================================================
//  Acabamentos de material por peça (só cliente · branch teste/docao-vinil).
//  O shader vinil (vinyl.js) lê de cada material um vec4 vKind = [brilho, reflexo de estúdio, metal, tecido]:
//   - brilho/reflexo escalam o especular, o verniz e o reflexo do estúdio;
//   - metal (0–1) escurece o difuso, tinge o brilho/reflexo com a cor da peça e, na Média/Baixa, usa um "ambiente falso" barato;
//   - tecido (0–1) tira o verniz e põe um brilho aveludado de borda.
//  As tags ficam aqui (e não em shared/closet.js) para o servidor não precisar mudar: o Worker não lê material.
// ============================================================
import { parseLook } from './shared/closet.js';

export const FINISH = {
  vinyl:   [1.0, 1.0, 0, 0],      // padrão: brinquedo de vinil
  metal:   [1.5, 1.5, 1, 0],      // armadura, elmo, ouro
  chrome:  [1.8, 1.8, 1, 0],      // garras, lâminas
  enamel:  [1.3, 1.5, 0, 0],      // tinta laqueada (escudo do Capitão)
  glass:   [1.6, 2.0, 0, 0],      // lentes, viseiras
  wet:     [2.2, 2.4, 0, 0],      // simbionte molhado (Venom)
  skin:    [0.5, 0.55, 0, 0.3],   // pele com brilho suave (Hulk, Thanos, Mística)
  fabric:  [0.15, 0.2, 0, 1],     // tecido fosco (uniformes, capas)
  satin:   [0.45, 0.6, 0, 0.45],  // seda/cetim (roupas chinesas, capa do Loki)
  leather: [0.7, 0.7, 0, 0.25],   // luvas, botas, cintos
  hair:    [0.35, 0.35, 0, 0.5],  // cabelo moldado
};
// 2.0: novos acabamentos do kit
FINISH.rubber = [1.2, 1.1, 0, 0.15];   // borracha/silicone (linhas de teia em relevo, solado)
FINISH.plastic = [0.8, 0.8, 0, 0.1];  // plástico acetinado (tênis, fones)
FINISH.knit = [0.1, 0.12, 0, 1];      // malha canelada (punhos, barra do moletom)
FINISH.spandex = [0.9, 0.9, 0, 0.6];  // malha de herói: base fosca com relevo brilhante (usa brilho por texel)


// ============================================================
//  2.0 · PALETA OFICIAL e TOKENS DE MATERIAL (direção de arte do rebranding)
//  Regra: cada cor tem base / sombra / luz. Saturação controlada: nada de neon puro; o amarelo do Docão é o ponto mais claro do boneco,
//  então roupas evitam amarelo-limão e laranja do mesmo valor da pele. Pretos nunca são #000 (vinil preto = #111117 + reflexo).
// ============================================================
export const PAL = {
  docao:   { base: '#ee9c22', shade: '#c9701a', light: '#ffc65a', snout: '#ec5c0c' },
  red:     { base: '#d42a22', shade: '#8e1616', light: '#ff6a52' },
  crimson: { base: '#b8161e', shade: '#6e0c12', light: '#ee4a44' },
  gold:    { base: '#f0b93a', shade: '#a8741a', light: '#ffe39a' },
  blue:    { base: '#1f4cc0', shade: '#0f2a78', light: '#4a7cf0' },
  hulk:    { base: '#5fae34', shade: '#2f6a1a', light: '#9ee26a' },
  purple:  { base: '#6a3aa0', shade: '#3e1f66', light: '#9a6ad0' },
  ink:     { base: '#17171d', shade: '#0b0b0f', light: '#3a3a46' },
  venom:   { base: '#111117', shade: '#050507', light: '#4a5070' },
  snow:    { base: '#f6f4ee', shade: '#cfcac0', light: '#ffffff' },
  teal:    { base: '#17b394', shade: '#0d7462', light: '#5fe0c4' },
  cheers:  { base: '#d81e2a', shade: '#8e1018', light: '#ff5a5a' },
  arc:     { base: '#9ff2ff', glow: '#e8fdff' },
};
// tokens: o que cada tipo de superfície usa (nome do acabamento em FINISH). As receitas 2.0 (skins-v2.js) só falam em token.
export const MAT = {
  suit: 'fabric', suitGloss: 'satin', armor: 'metal', trimMetal: 'metal', lens: 'glass', symbiote: 'wet',
  skin: 'skin', glove: 'leather', boot: 'leather', sole: 'rubber', sneaker: 'plastic', knit: 'knit', hair: 'hair', vinyl: 'vinyl',
};
export const mat = (token) => MAT[token] || token;

// quanto do emissive "quente" (toonWarm) fica: metal e molhado precisam de contraste, não de brilho próprio chapado
export const FINISH_EMISSIVE = { metal: 0.35, chrome: 0.3, wet: 0.5, glass: 0.7 };

// padrão por tipo de peça (vale para qualquer skin ou visual do Brechó)
export const FINISH_BY_TYPE = {
  chain: 'metal', claws: 'chrome', dpSwords: 'chrome', capShield: 'enamel', visor: 'glass', tiara: 'metal',
  thanosHelm: 'metal', infinityGauntlet: 'metal', lokiHelm: 'metal', galactusHelm: 'metal', epaulettes: 'metal',
  sunglasses: 'glass', lensEyes: 'glass', spiderEyes: 'glass', venomTongue: 'wet',
  robe: 'fabric', longPants: 'fabric', scarf: 'fabric', furTrim: 'fabric', santaHat: 'fabric', doomHood: 'fabric', cowlFins: 'fabric',
  webLimbs: 'fabric', wingTips: 'fabric', bandana: 'fabric', sash: 'fabric', armWraps: 'fabric', roundCap: 'fabric', shortsStripes: 'fabric',
  messyHair: 'hair', quiffHair: 'hair', longHair: 'hair', santaBelt: 'leather', shoes: 'leather', legSkin: 'skin',
};

// 2.0: padrão das peças do kit (kit.js)
Object.assign(FINISH_BY_TYPE, {
  kitBoots: 'leather', kitSneakers: 'plastic', kitGloves: 'leather', kitSuit: 'fabric', kitLenses: 'glass', kitFaceplate: 'metal', kitArmor: 'metal',
  kitVenomMouth: 'vinyl', kitNeckPhones: 'plastic', kitHoodie: 'fabric', kitTee: 'fabric', kitTornShorts: 'fabric', kitMuscle: 'skin',
});

// por fantasia: base = materiais do próprio Docão (skin, face, shirt, sleeve, pants, trim); parts = por tipo de peça; noSparkle = luva sem brilhinhos
const SUIT = { shirt: 'fabric', sleeve: 'fabric', pants: 'fabric', trim: 'fabric' };
export const FINISH_BY_COSTUME = {
  // Passe Marvel
  c31: { skin: 'skin', shirt: 'skin', sleeve: 'skin', pants: 'fabric', parts: { glove: 'skin' }, noSparkle: true },                       // Hulk
  c32: { face: 'enamel', shirt: 'metal', sleeve: 'metal', pants: 'metal', trim: 'metal', parts: { glove: 'metal', shoes: 'metal', longPants: 'metal' }, noSparkle: true }, // Homem de Ferro
  c33: { ...SUIT, parts: { glove: 'leather' }, noSparkle: true },                                                                      // Capitão América
  c34: { ...SUIT, parts: { glove: 'leather' }, noSparkle: true },                                                                      // Ciclope
  c35: { skin: 'skin', shirt: 'skin', sleeve: 'skin', pants: 'fabric', parts: { glove: 'skin' }, noSparkle: true },                   // Mística
  c36: { ...SUIT, parts: { glove: 'fabric' }, noSparkle: true },                                                                       // Senhor Fantástico
  c37: { skin: 'skin', shirt: 'satin', sleeve: 'skin', pants: 'metal', trim: 'metal', parts: { glove: 'skin', shoes: 'metal' }, noSparkle: true }, // Thanos
  c38: { face: 'enamel', shirt: 'metal', sleeve: 'metal', pants: 'fabric', trim: 'metal', parts: { glove: 'metal', shoes: 'metal' }, noSparkle: true }, // Doutor Destino
  c39: { ...SUIT, trim: 'metal', parts: { glove: 'leather', robe: 'satin' }, noSparkle: true },                                       // Loki
  c40: { ...SUIT, trim: 'metal', parts: { glove: 'fabric' }, noSparkle: true },                                                        // Feiticeira Escarlate
  c41: { shirt: 'metal', sleeve: 'satin', pants: 'satin', trim: 'metal', parts: { glove: 'metal', shoes: 'metal', longPants: 'satin' }, noSparkle: true }, // Galactus
  c42: { ...SUIT, parts: { glove: 'leather', lensEyes: 'glass' }, noSparkle: true },                                                   // Wolverine
  c43: { ...SUIT, parts: { glove: 'leather' }, noSparkle: true },                                                                      // Deadpool
  c44: { ...SUIT, parts: { glove: 'fabric', shoes: 'fabric' }, noSparkle: true },                                                      // Homem-Aranha
  c45: { shirt: 'wet', sleeve: 'wet', pants: 'wet', trim: 'wet', parts: { glove: 'wet', shoes: 'wet', longPants: 'wet', lensEyes: 'wet' }, noSparkle: true }, // Venom
  // skins antigas mais usadas
  c1: { ...SUIT, parts: { glove: 'leather', robe: 'satin' } },                                                                          // Super Porco
  c2: { ...SUIT, parts: { shoes: 'fabric' } },                                                                                          // Ninja
  c8: { shirt: 'metal', sleeve: 'metal', pants: 'metal', trim: 'metal', parts: { fedora: 'metal', glove: 'metal', shoes: 'metal', epaulettes: 'metal' } }, // Docão Dourado
  c22: { ...SUIT, parts: { glove: 'fabric', shoes: 'fabric' } },                                                                        // Homem-Porco-Aranha
  c23: { ...SUIT, parts: { glove: 'fabric' } },                                                                                         // Papai Noel
  c25: { parts: {} },                                                                                                                   // Panda: vinil liso já combina
  c27: { ...SUIT, shirt: 'satin', sleeve: 'satin' },                                                                                    // Monge Shaolin
  c28: { shirt: 'metal', sleeve: 'fabric', pants: 'fabric', trim: 'metal' },                                                            // Guerreiro de Terracota (armadura)
  c29: { ...SUIT, shirt: 'satin' },                                                                                                     // Dança do Leão
  c30: { shirt: 'satin', sleeve: 'satin', pants: 'satin', trim: 'metal' },                                                              // Imperador Dragão
};

// id da fantasia a partir do id da skin (aceita "c31" ou um visual "x1....c.c31")
export function costumeIdOf(skin) {
  const id = (skin && skin.id) || '';
  if (FINISH_BY_COSTUME[id]) return id;
  const l = parseLook(id); return (l && l.items && l.items.c) || null; // espaço 'c' = fantasia completa
}
