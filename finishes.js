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
