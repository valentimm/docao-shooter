// ============================================================
//  Docão Shooter 2.0 · RECEITAS DAS SKINS (só cliente · lote piloto).
//  O Worker continua lendo o mesmo shared/closet.js (ids, nomes, preços e a fantasia "antiga"). Aqui só reescrevemos o VISUAL
//  na hora de montar o modelo: getSkin() (skins.js) passa a skin por applyV2().
//  Peças que o jogador escolheu no Brechó por cima da fantasia (outros espaços do visual) são preservadas: só trocamos
//  peças que vieram da fantasia original.
//  Desligar: ?v2=0 (ver v2flag.js).
// ============================================================
import { itemById } from './shared/closet.js';
import { PAL, mat } from './finishes.js';
import { costumeIdOf } from './finishes.js';
import { v2On } from './v2flag.js';

// skins padrão (skins.js, sem item no Brechó): a "fantasia original" é a própria definição da skin
let defaultBase = null;
const baseSet = (cid) => { if (defaultBase && defaultBase.id === cid) return defaultBase.set; const it = itemById(cid); return new Set(((it && it.costume && it.costume.parts) || []).map((p) => JSON.stringify(p))); };
// remove peças da fantasia original pelos tipos (não mexe em peças do Brechó)
function drop(s, cid, types) { const b = baseSet(cid); s.parts = (s.parts || []).filter((p) => !(types.includes(p.type) && b.has(JSON.stringify(p)))); return s; }
const has = (s, type) => (s.parts || []).some((p) => p.type === type);
function add(s, ...parts) { s.parts = [...(s.parts || []), ...parts]; return s; }
// troca a cor de uma peça da fantasia original
function recolor(s, type, patch) { for (const p of s.parts || []) if (p.type === type) Object.assign(p, patch); return s; }

const F = (o) => ({ noSparkle: true, ...o });

// JanorDoc (c17 e o padrão 'cabeludo'): mesma identidade — cabelão castanho, boné preto com arcos, óculos, cavanhaque, camisa listrada
function janor(s, cid) {
  s.shirt = { ...s.shirt, details: [{ type: 'v2tee' }, ...(s.shirt.details || [])] };
  drop(s, cid, ['longHair', 'cap', 'shortsStripes', 'shoes']);
  add(s,
    { type: 'kitRockHair', color: '#5a3518', shade: '#4a2a12', cap: false, top: false },
    { type: 'kitBallCap', color: '#1a1a1d', brim: '#111114', logo: 'arcs', logoColor: '#2ec4b6', scale: 1.08, lift: 0.03, seam: '#2a2a30' },
    { type: 'kitTee', color: '#f6f6f4', shorts: '#141416', stripe: '#f4f4f4' },
    { type: 'kitSneakers', color: '#141416', sole: '#f4f4f4', accent: '#f4f4f4', collar: '#141416' },
    { type: 'kitHeadTint', shirtGloss: true },
  );
  s.finish = { shirt: mat('suit'), sleeve: mat('suit'), pants: mat('suit'), parts: { kitTee: mat('suit'), kitSneakers: mat('sneaker'), sunglasses: mat('lens'), kitBallCap: mat('suit'), kitRockHair: 'hair' } };
  return s;
}
export const V2_RECIPES = {
  // ---------------- Hulk ----------------
  c31(s) {
    s.shirt = { color: PAL.hulk.base, trim: PAL.hulk.shade, sleeves: 'long', sleeveColor: PAL.hulk.base, details: [{ type: 'v2hulkTorso' }] };
    s.pants = PAL.purple.base; s.face = { paint: 'v2hulk' };
    drop(s, 'c31', ['glove', 'shortsStripes']);
    recolor(s, 'skinTone', { color: PAL.hulk.base }); recolor(s, 'legSkin', { color: PAL.hulk.base });
    add(s,
      { type: 'kitSuit', pelvis: false, collar: false, sleeves: 'long', sleeveColor: PAL.hulk.base, sleeveScale: 1.22 },
      { type: 'kitMuscle', size: 1.1, brows: true },
      { type: 'kitTornShorts', color: PAL.purple.base, band: PAL.purple.shade },
      { type: 'kitGloves', color: PAL.hulk.base, cuff: false, scale: 1.0 }, // mão verde (também em 1ª pessoa)
      { type: 'kitHeadTint', earIn: PAL.hulk.shade, snout: '#7fbf4a' },
    );
    s.finish = F({ skin: mat('skin'), face: mat('skin'), shirt: mat('skin'), sleeve: mat('skin'), pants: mat('suit'), parts: { kitSuit: mat('skin'), kitMuscle: mat('skin'), legSkin: mat('skin'), kitGloves: mat('skin') } });
    return s;
  },
  // ---------------- Homem de Ferro ----------------
  c32(s) {
    s.shirt = { color: PAL.crimson.base, trim: PAL.gold.base, sleeves: 'long', sleeveColor: PAL.crimson.base, details: [{ type: 'v2ironChest' }] };
    s.pants = PAL.crimson.base; s.face = { paint: 'v2iron' };
    drop(s, 'c32', ['lensEyes', 'epaulettes', 'longPants', 'glove', 'shoes']);
    add(s,
      { type: 'skinTone', color: PAL.crimson.base },
      { type: 'kitHeadTint', snout: PAL.gold.base, earIn: PAL.gold.shade, snoutFinish: mat('armor') },
      { type: 'kitFaceplate', color: PAL.gold.base },
      { type: 'kitLenses', emissive: true, color: PAL.arc.glow, th: 0.3, y: 1.73, w: 0.1, h: 0.068, tilt: 0.25, tips: [[0, 0.45, 4], [Math.PI, 0.25, 4]], lift: 0.022, frame: '#4a1e08', frameW: 0.3 },
      { type: 'kitSuit', sleeves: 'long', legs: true, legColor: PAL.crimson.base },
      { type: 'kitArmor', color: PAL.crimson.base, gold: PAL.gold.base },
      { type: 'kitGloves', color: PAL.gold.base, cuff: false },
      { type: 'kitBoots', color: PAL.crimson.base, toe: PAL.gold.base, sole: '#3a0a0e' },
    );
    const A = mat('armor');
    s.finish = F({ skin: A, face: A, shirt: A, sleeve: A, pants: A, trim: A, parts: { kitSuit: A, kitArmor: A, kitGloves: A, kitBoots: A, kitFaceplate: A } });
    return s;
  },
  // ---------------- Homem-Aranha ----------------
  c44(s) {
    s.shirt = { color: PAL.red.base, trim: '#15080a', sleeves: 'long', sleeveColor: PAL.red.base, details: [{ type: 'v2spiderSuit' }] };
    s.pants = PAL.blue.base; s.face = { paint: 'v2spider' };
    drop(s, 'c44', ['spiderEyes', 'webLimbs', 'longPants', 'glove', 'shoes']);
    const web = `web:${PAL.red.base}:#15080a`;
    add(s,
      { type: 'skinTone', color: PAL.red.base },
      { type: 'kitHeadTint', snout: '#e0443a', earIn: PAL.red.shade, faceGloss: true, shirtGloss: true },
      { type: 'kitLenses', color: PAL.snow.light, frame: '#121216', frameW: 0.2, th: 0.38, y: 1.74, w: 0.125, h: 0.2, tilt: 0.35, tips: [[0.9, 0.4, 5]] },
      { type: 'kitSuit', collar: false, sleeves: 'long', sleeveTex: web, legs: true, legColor: PAL.blue.base },
      { type: 'kitGloves', tex: web, color: PAL.red.base },
      { type: 'kitBoots', tex: web, sole: '#15080a' },
    );
    s.finish = F({ skin: 'spandex', face: 'spandex', shirt: 'spandex', sleeve: 'spandex', pants: mat('suit'), parts: { kitSuit: 'spandex', kitGloves: 'spandex', kitBoots: 'spandex' } });
    return s;
  },
  // ---------------- Venom ----------------
  c45(s) {
    s.shirt = { color: PAL.venom.base, trim: PAL.venom.base, sleeves: 'long', sleeveColor: PAL.venom.base, details: [{ type: 'v2venomSuit' }] };
    s.pants = PAL.venom.base; s.face = { paint: 'v2venom' };
    drop(s, 'c45', ['lensEyes', 'longPants', 'glove', 'shoes']);
    add(s,
      { type: 'skinTone', color: PAL.venom.base },
      { type: 'kitHeadTint', snout: '#22222c', earIn: '#2c2c3a' },
      { type: 'kitLenses', color: PAL.snow.light, th: 0.42, y: 1.73, w: 0.13, h: 0.19, tilt: 0.4, tips: [[0.7, 0.75, 6], [3.8, 0.35, 6]] },
      { type: 'kitVenomMouth' },
      { type: 'kitMuscle', size: 0.85, color: PAL.venom.base },
      { type: 'kitSuit', collar: false, sleeves: 'long', legs: true, legColor: PAL.venom.base },
      { type: 'kitGloves', color: PAL.venom.base, claws: '#ecebe4' },
      { type: 'kitBoots', color: PAL.venom.base, sole: '#08080b', shaft: false },
    );
    const W = mat('symbiote');
    s.finish = F({ skin: W, face: W, shirt: W, sleeve: W, pants: W, trim: W, parts: { kitSuit: W, kitMuscle: W, kitGloves: W, kitBoots: W, venomTongue: W } });
    return s;
  },
  // ---------------- Matheus ----------------
  c15(s, cid = 'c15') {
    s.shirt = { ...s.shirt, details: [{ type: 'v2hoodie', zip: '#a8acb2' }] };
    drop(s, cid, ['longPants', 'shoes']);
    add(s,
      { type: 'kitHoodie', color: '#1a1a1d', rib: '#0e0e10' },
      { type: 'kitSuit', sleeves: 'long', sleeveScale: 1.13, cuff: '#0e0e10', legs: true, legColor: '#18181c', ankle: '#0e0e10', legEnd: -0.25 },
      { type: 'kitSneakers', color: '#f4f4f4', sole: '#d9d6cf', accent: PAL.cheers.base, collar: '#f4f4f4' },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = { shirt: mat('suit'), sleeve: mat('suit'), pants: mat('suit'), trim: mat('knit'), parts: { kitSuit: mat('suit'), kitHoodie: mat('knit'), kitSneakers: mat('sneaker') } };
    return s;
  },
  // ---------------- Felipe ----------------
  c16(s, cid = 'c16') {
    drop(s, cid, ['sleeveStripes', 'shortsStripes', 'shoes']);
    add(s,
      { type: 'kitTee', color: '#2c2c30', shorts: '#131315', stripe: PAL.teal.base },
      { type: 'kitSuit', pelvis: false, sleeves: 'short', sleeveTex: `stripe:#2c2c30:${PAL.teal.base}`, cuff: '#1a1a1d' },
      { type: 'kitSneakers', color: '#18181b', sole: '#f4f4f4', accent: PAL.teal.base, collar: '#18181b' },
      { type: 'kitNeckPhones', color: '#1c1c20', accent: PAL.teal.base },
    );
    s.finish = { shirt: mat('suit'), sleeve: mat('suit'), pants: mat('suit'), parts: { kitSuit: mat('suit'), kitTee: mat('suit'), kitSneakers: mat('sneaker'), kitNeckPhones: mat('sneaker') } };
    return s;
  },

  // ======================= LOTE 2 · Marvel =======================
  // ---------------- Capitão América ----------------
  c33(s) {
    s.shirt = { color: '#1d3f9a', trim: '#f4f4f4', sleeves: 'long', sleeveColor: '#1d3f9a', details: [{ type: 'v2capSuit' }] };
    s.pants = '#1d3f9a'; s.face = { paint: 'v2cap' };
    drop(s, 'c33', ['longPants', 'glove', 'shoes']);
    add(s,
      { type: 'kitSuit', sleeves: 'long', legs: true, legColor: '#1d3f9a', collarColor: '#1d3f9a' },
      { type: 'kitBelt', color: '#7a4a1e', buckle: '#d4a82a', kind: 'plate' },
      { type: 'kitGloves', color: '#c8102e', cuffColor: '#a00c1e' },
      { type: 'kitBoots', color: '#c8102e', sole: '#5a0a10', cuff: '#a00c1e' },
      { type: 'kitHeadTint', faceGloss: true, shirtGloss: true },
    );
    s.finish = F({ shirt: 'spandex', sleeve: mat('suit'), pants: mat('suit'), parts: { kitSuit: mat('suit'), kitGloves: mat('glove'), kitBoots: mat('boot'), kitBelt: mat('glove'), capShield: 'enamel' } });
    return s;
  },
  // ---------------- Ciclope ----------------
  c34(s) {
    s.shirt = { color: '#1f4fc4', trim: '#f2c230', sleeves: 'long', sleeveColor: '#1f4fc4', details: [{ type: 'v2cyclopsSuit' }] };
    s.pants = '#1f4fc4';
    drop(s, 'c34', ['visor', 'santaBelt', 'longPants', 'glove', 'shoes']);
    add(s,
      { type: 'kitVisor', color: '#ff2a3a', frame: '#6a4010' },
      { type: 'kitSuit', sleeves: 'long', legs: true, legColor: '#1f4fc4' },
      { type: 'kitBelt', color: '#f2c230', buckle: '#d8261c', kind: 'x' },
      { type: 'kitGloves', color: '#f2c230' },
      { type: 'kitBoots', color: '#f2c230', sole: '#0f2a78', cuff: '#d9a81a' },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = F({ shirt: 'spandex', sleeve: mat('suit'), pants: mat('suit'), parts: { kitSuit: mat('suit'), kitGloves: mat('glove'), kitBoots: mat('boot'), kitBelt: mat('glove'), kitVisor: mat('lens') } });
    return s;
  },
  // ---------------- Mística ----------------
  c35(s) {
    s.shirt = { color: '#2b66d4', trim: '#2b66d4', sleeves: 'long', sleeveColor: '#2b66d4', details: [{ type: 'v2mystiqueSuit' }] };
    s.pants = '#2b66d4'; s.face = { paint: 'v2mystique' };
    drop(s, 'c35', ['glove', 'legSkin']);
    add(s,
      { type: 'kitHeadTint', snout: '#4a7ee6', earIn: '#1a3a9c' },
      { type: 'kitSuit', sleeves: 'long', sleeveColor: '#2b66d4', legs: true, legColor: '#2b66d4', pelvisColor: '#f4f4f4' },
      { type: 'kitBelt', color: '#f4f4f4', buckle: '#e8e4da', kind: 'round', w: 0.03 },
      { type: 'kitGloves', color: '#2b66d4', cuff: false },
      { type: 'kitBoots', color: '#f4f4f4', sole: '#a8acb4' },
    );
    s.finish = F({ skin: mat('skin'), face: mat('skin'), shirt: mat('skin'), sleeve: mat('skin'), pants: mat('suit'), parts: { kitSuit: mat('skin'), kitGloves: mat('skin'), kitBoots: mat('boot') } });
    return s;
  },
  // ---------------- Senhor Fantástico ----------------
  c36(s) {
    s.shirt = { color: '#1b3f9a', trim: '#111114', sleeves: 'long', sleeveColor: '#1b3f9a', details: [{ type: 'v2fourSuit' }] };
    s.pants = '#1b3f9a';
    drop(s, 'c36', ['longPants', 'glove', 'shoes']);
    add(s,
      { type: 'kitSuit', sleeves: 'long', legs: true, legColor: '#1b3f9a', collarColor: '#111114' },
      { type: 'kitBelt', color: '#f4f4f4', buckle: '#1b3f9a', kind: 'round', w: 0.035 },
      { type: 'kitGloves', color: '#f4f4f4' },
      { type: 'kitBoots', color: '#f4f4f4', sole: '#0f2a78' },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = F({ shirt: 'spandex', sleeve: mat('suit'), pants: mat('suit'), parts: { kitSuit: mat('suit'), kitGloves: mat('glove'), kitBoots: mat('boot'), kitBelt: mat('glove') } });
    return s;
  },
  // ---------------- Thanos ----------------
  c37(s) {
    s.shirt = { color: '#2a3a8a', trim: '#d4a82a', sleeves: 'long', sleeveColor: '#8a58b8', details: [{ type: 'v2thanosArmor' }] };
    s.pants = '#2a3a8a'; s.face = { paint: 'v2thanos' };
    drop(s, 'c37', ['epaulettes', 'glove', 'infinityGauntlet', 'shoes', 'legSkin']);
    add(s,
      { type: 'kitHeadTint', snout: '#a070cc', earIn: '#5a2a8a' },
      { type: 'kitSuit', sleeves: 'long', sleeveColor: '#8a58b8', sleeveScale: 1.12, legs: true, legColor: '#2a3a8a' },
      { type: 'kitMuscle', size: 0.7, color: '#d4a82a', deltColor: '#d4a82a' },
      { type: 'kitPauldrons', color: '#d4a82a', rim: '#a8741a', size: 1.12 },
      { type: 'kitGloves', color: '#8a58b8', hands: [0], cuff: false },
      { type: 'kitGauntlet', hand: 'left' },
      { type: 'kitBoots', color: '#d4a82a', sole: '#6a4a14', cuff: '#a8741a' },
    );
    const A = mat('armor');
    s.finish = F({ skin: mat('skin'), face: mat('skin'), shirt: A, sleeve: mat('skin'), pants: mat('suit'), parts: { kitSuit: mat('skin'), kitMuscle: A, kitPauldrons: A, kitGauntlet: A, kitBoots: A, kitGloves: mat('skin'), thanosHelm: A } });
    return s;
  },
  // ---------------- Doutor Destino ----------------
  c38(s) {
    s.shirt = { color: '#8a9099', trim: '#d4a82a', sleeves: 'long', sleeveColor: '#8a9099', details: [{ type: 'v2doomArmor' }] };
    s.pants = '#2f7a3a'; s.face = { paint: 'v2doom' };
    drop(s, 'c38', ['lensEyes', 'epaulettes', 'glove', 'shoes']);
    add(s,
      { type: 'skinTone', color: '#8a9099' },
      { type: 'kitHeadTint', snout: '#9aa0a8', earIn: '#5a5f67', snoutFinish: mat('armor') },
      { type: 'kitLenses', color: '#15171b', frame: '#4a4f57', frameW: 0.35, th: 0.33, y: 1.7, w: 0.1, h: 0.045, tilt: 0.15, lift: 0.01 },
      { type: 'kitSuit', sleeves: 'long', legs: true, legColor: '#2f7a3a' },
      { type: 'kitPauldrons', color: '#8a9099', rim: '#5a5f67' },
      { type: 'kitBelt', color: '#5a5f67', buckle: '#d4a82a', kind: 'round' },
      { type: 'kitGloves', color: '#8a9099', cuffColor: '#6a6f77' },
      { type: 'kitBoots', color: '#6a6f77', sole: '#2a2c30', cuff: '#d4a82a' },
    );
    const A = mat('armor');
    s.finish = F({ skin: A, face: A, shirt: A, sleeve: A, pants: mat('suit'), parts: { kitSuit: A, kitPauldrons: A, kitGloves: A, kitBoots: A, kitBelt: A, robe: mat('suit'), doomHood: mat('suit') } });
    return s;
  },
  // ---------------- Loki ----------------
  c39(s) {
    s.shirt = { color: '#1f6a42', trim: '#d4a82a', sleeves: 'long', sleeveColor: '#15151a', details: [{ type: 'v2lokiSuit' }] };
    s.pants = '#15151a';
    drop(s, 'c39', ['longPants', 'glove', 'shoes']);
    add(s,
      { type: 'kitSuit', sleeves: 'long', sleeveColor: '#15151a', legs: true, legColor: '#15151a' },
      { type: 'kitGloves', color: '#1f6a42', cuffColor: '#d4a82a' },
      { type: 'kitBoots', color: '#15151a', sole: '#0b0b0f', cuff: '#d4a82a', toe: '#1f6a42' },
    );
    s.finish = F({ shirt: mat('glove'), sleeve: mat('glove'), pants: mat('glove'), parts: { kitSuit: mat('glove'), kitGloves: mat('glove'), kitBoots: mat('boot'), robe: 'satin', lokiHelm: mat('armor') } });
    return s;
  },
  // ---------------- Feiticeira Escarlate ----------------
  c40(s) {
    s.shirt = { color: '#c8102e', trim: '#d4a82a', sleeves: 'long', sleeveColor: '#a8101e', details: [{ type: 'v2witchSuit' }] };
    s.pants = '#8a0a18';
    drop(s, 'c40', ['longPants', 'glove', 'shoes']);
    add(s,
      { type: 'kitSuit', sleeves: 'long', sleeveColor: '#a8101e', legs: true, legColor: '#8a0a18' },
      { type: 'kitGloves', color: '#c8102e', cuffColor: '#5a0710' },
      { type: 'kitBoots', color: '#5a0710', sole: '#2a0408', cuff: '#d4a82a' },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = F({ shirt: 'satin', sleeve: 'satin', pants: mat('suit'), parts: { kitSuit: 'satin', kitGloves: mat('glove'), kitBoots: mat('boot'), scarf: 'satin', tiara: mat('armor') } });
    return s;
  },
  // ---------------- Galactus ----------------
  c41(s) {
    s.shirt = { color: '#6a3fa8', trim: '#f2c14e', sleeves: 'long', sleeveColor: '#6a3fa8', details: [{ type: 'v2galactusArmor' }] };
    s.pants = '#4a2a78';
    drop(s, 'c41', ['epaulettes', 'longPants', 'glove', 'shoes']);
    add(s,
      { type: 'kitSuit', sleeves: 'long', legs: true, legColor: '#4a2a78' },
      { type: 'kitPauldrons', color: '#2f5fd0', rim: '#f2c14e', size: 1.1 },
      { type: 'kitGloves', color: '#2f5fd0', cuffColor: '#f2c14e' },
      { type: 'kitBoots', color: '#2f5fd0', sole: '#1a3a9c', cuff: '#f2c14e', toe: '#6a3fa8' },
    );
    const A = mat('armor');
    s.finish = F({ shirt: A, sleeve: A, pants: mat('suit'), parts: { kitSuit: A, kitPauldrons: A, kitGloves: A, kitBoots: A, galactusHelm: A } });
    return s;
  },
  // ---------------- Wolverine ----------------
  c42(s) {
    s.shirt = { color: '#f2c230', trim: '#1b3f9a', sleeves: 'long', sleeveColor: '#1b3f9a', details: [{ type: 'v2wolverineSuit' }] };
    s.pants = '#1b3f9a'; s.face = { paint: 'v2wolverine' };
    drop(s, 'c42', ['lensEyes', 'cowlFins', 'longPants', 'glove', 'shoes']);
    add(s,
      { type: 'kitLenses', color: PAL.snow.light, frame: '#111114', frameW: 0.28, th: 0.36, y: 1.73, w: 0.11, h: 0.11, tilt: 0.45, tips: [[0.5, 0.5, 5]] },
      { type: 'kitCowlFins', color: '#1b3f9a', accent: '#111114' },
      { type: 'kitSuit', sleeves: 'long', legs: true, legColor: '#1b3f9a' },
      { type: 'kitGloves', color: '#f2c230', cuffColor: '#1b3f9a' },
      { type: 'kitBoots', color: '#f2c230', sole: '#111114', cuff: '#1b3f9a' },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = F({ shirt: 'spandex', sleeve: mat('suit'), pants: mat('suit'), parts: { kitSuit: mat('suit'), kitGloves: mat('glove'), kitBoots: mat('boot'), claws: 'chrome', kitCowlFins: mat('glove') } });
    return s;
  },
  // ---------------- Deadpool ----------------
  c43(s) {
    s.shirt = { color: '#c1121f', trim: '#111114', sleeves: 'long', sleeveColor: '#c1121f', details: [{ type: 'v2deadpoolSuit' }] };
    s.pants = '#141416'; s.face = { paint: 'v2deadpool' };
    drop(s, 'c43', ['lensEyes', 'longPants', 'glove', 'shoes']);
    add(s,
      { type: 'skinTone', color: '#c1121f' },
      { type: 'kitHeadTint', snout: '#cc2030', earIn: '#8a0a14' },
      { type: 'kitLenses', color: PAL.snow.light, frame: '#141416', frameW: 0.22, th: 0.36, y: 1.72, w: 0.1, h: 0.12, tilt: 0.5, tips: [[0.6, 0.45, 5]] },
      { type: 'kitSuit', sleeves: 'long', legs: true, legColor: '#141416' },
      { type: 'kitBelt', color: '#141416', buckle: '#c1121f', kind: 'dp' },
      { type: 'kitGloves', color: '#141416' },
      { type: 'kitBoots', color: '#141416', sole: '#0b0b0f', cuff: '#c1121f' },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = F({ skin: 'spandex', face: 'spandex', shirt: 'spandex', sleeve: mat('suit'), pants: mat('suit'), parts: { kitSuit: mat('suit'), kitGloves: mat('glove'), kitBoots: mat('boot'), kitBelt: mat('glove'), dpSwords: 'chrome' } });
    return s;
  },

  // ======================= LOTE 3 · amigos =======================
  // regra: rosto, cabelo, barba, óculos, cores e logos ficam iguais; muda caimento, mãos/pés, textura e acabamento
  // ---------------- DocHiro ----------------
  c12(s) {
    s.shirt = { ...s.shirt, details: [{ type: 'v2tee', dark: true }, { type: 'v2hoodie', zip: '#a8acb2' }] };
    s.face = { paint: 'v2stubbleHiro' };
    recolor(s, 'beard', { stubble: false });
    drop(s, 'c12', ['longPants', 'shoes']);
    add(s,
      { type: 'kitHoodie', color: '#1a1f2e', rib: '#12151c', pocket: false }, // o C! do Hiro fica na barra, onde seria o bolso
      { type: 'kitSuit', sleeves: 'long', sleeveScale: 1.13, cuff: '#12151c', legs: true, legColor: '#15151a', ankle: '#0e0e10', legEnd: -0.25 },
      { type: 'kitSneakers', color: '#b8b4c8', sole: '#f4f4f4', accent: '#8a84a6', collar: '#b8b4c8' },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = { shirt: mat('suit'), sleeve: mat('suit'), pants: mat('suit'), trim: mat('knit'), parts: { kitSuit: mat('suit'), kitHoodie: mat('knit'), kitSneakers: mat('sneaker'), roundCap: mat('knit'), headphones: mat('sneaker') } };
    return s;
  },
  // ---------------- DocYuri ----------------
  c13(s) {
    s.shirt = { ...s.shirt, details: [{ type: 'v2tee', dark: true }, { type: 'v2hoodie', zip: '#d5dde8' }] };
    drop(s, 'c13', ['longPants', 'shoes']);
    add(s,
      { type: 'kitHoodie', color: '#2b6cb0', rib: '#1e4e8c' },
      { type: 'kitSuit', sleeves: 'long', sleeveScale: 1.13, cuff: '#1e4e8c', legs: true, legColor: '#1a1c20', ankle: '#111114', legEnd: -0.25 },
      { type: 'kitSneakers', color: '#141416', sole: '#e8dfd0', accent: '#e8dfd0', collar: '#141416' },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = { shirt: mat('suit'), sleeve: mat('suit'), pants: mat('suit'), trim: mat('knit'), parts: { kitSuit: mat('suit'), kitHoodie: mat('knit'), kitSneakers: mat('sneaker') } };
    return s;
  },
  // ---------------- DocOny ----------------
  c14(s) {
    s.shirt = { ...s.shirt, details: [{ type: 'v2tee', rib: '#8fbf00' }] };
    drop(s, 'c14', ['shoes']);
    add(s,
      { type: 'kitTee', color: '#d4ff00', shorts: '#3a3e46' },
      { type: 'kitSuit', pelvis: false, sleeves: 'short', sleeveColor: '#d4ff00', cuff: '#8fbf00' },
      { type: 'kitSneakers', color: '#16181c', sole: '#3a3c40', accent: '#4a4e56', collar: '#16181c' },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = { shirt: mat('suit'), sleeve: mat('suit'), pants: mat('suit'), parts: { kitSuit: mat('suit'), kitTee: mat('suit'), kitSneakers: mat('sneaker') } };
    return s;
  },
  // ---------------- JanorDoc ----------------
  c17(s) { return janor(s, 'c17'); },
  // ---------------- SARKAO ----------------
  c18(s) {
    s.shirt = { ...s.shirt, details: [{ type: 'v2tee', dark: true, rib: '#f2c230' }] };
    drop(s, 'c18', ['shoes']);
    add(s,
      { type: 'kitTee', color: '#2a7a3a', shorts: '#2c2c30' },
      { type: 'kitSuit', pelvis: false, sleeves: 'short', sleeveColor: '#2a7a3a', cuff: '#f2c230' },
      { type: 'kitSneakers', color: '#f4f4f4', sole: '#2a2a2e', accent: '#d81e2a', collar: '#f4f4f4' },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = { shirt: mat('suit'), sleeve: mat('suit'), pants: mat('suit'), parts: { kitSuit: mat('suit'), kitTee: mat('suit'), kitSneakers: mat('sneaker'), rabbitHead: 'knit' } };
    return s;
  },
  // ---------------- Él Big ----------------
  c20(s) {
    s.shirt = { ...s.shirt, details: [{ type: 'v2tee', dark: true }, ...(s.shirt.details || [])] };
    drop(s, 'c20', ['shoes']);
    add(s,
      { type: 'kitTee', color: '#1c1c20', shorts: '#2a2f3a' },
      { type: 'kitSuit', pelvis: false, sleeves: 'short', sleeveColor: '#26262b', cuff: '#0e0e10' },
      { type: 'kitSneakers', color: '#f4f4f4', sole: '#141416', accent: '#141416', collar: '#f4f4f4' },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = { shirt: mat('suit'), sleeve: mat('suit'), pants: mat('suit'), parts: { kitSuit: mat('suit'), kitTee: mat('suit'), kitSneakers: mat('sneaker'), cap: mat('suit') } };
    return s;
  },
  // ---------------- Thalao ----------------
  c24(s) {
    s.shirt = { ...s.shirt, details: [{ type: 'v2tee' }, ...(s.shirt.details || [])] };
    drop(s, 'c24', ['shoes']);
    add(s,
      { type: 'kitTee', color: '#141418' },
      { type: 'kitSneakers', color: '#f6f6f4', sole: '#e8e8e6', accent: '#141418', collar: '#f6f6f4' },
    );
    s.finish = { ...(s.finish || {}), parts: { ...((s.finish && s.finish.parts) || {}), kitSneakers: mat('sneaker') } };
    return s;
  },

  // ======================= LOTE 4 · personagens clássicos =======================
  // ---------------- Super Porco ----------------
  c1(s) {
    s.shirt = { color: '#1446b8', trim: '#d8261c', sleeves: 'long', sleeveColor: '#1446b8', details: [{ type: 'v2superSuit' }] };
    s.pants = '#d8261c';
    drop(s, 'c1', ['robe', 'glove', 'shoes']);
    add(s,
      { type: 'kitSuit', sleeves: 'long', legs: true, legColor: '#1446b8', pelvisColor: '#d8261c', collar: false },
      { type: 'kitBelt', color: '#f2c94c', buckle: '#d8261c', kind: 'plate' },
      { type: 'kitCape', color: '#d8261c', lining: '#b81c14', clasp: '#f2c94c', span: 0.95, bottom: 0.14 },
      { type: 'kitGloves', color: '#d8261c', cuffColor: '#b81c14' },
      { type: 'kitBoots', color: '#d8261c', sole: '#7d1f19', cuff: '#f2c94c' },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = F({ shirt: 'spandex', sleeve: 'spandex', pants: 'spandex', parts: { kitSuit: 'spandex', kitCape: 'satin', kitGloves: mat('glove'), kitBoots: mat('boot'), kitBelt: mat('glove') } });
    return s;
  },
  // ---------------- Ninja do Chiqueiro ----------------
  c2(s) {
    s.shirt = { color: '#17171c', trim: '#17171c', sleeves: 'long', sleeveColor: '#17171c', details: [{ type: 'v2ninjaGi' }] };
    s.pants = '#17171c'; s.face = { paint: 'v2ninja' };
    drop(s, 'c2', ['roundCap', 'shoes']);
    add(s,
      { type: 'kitHeadTint', earIn: '#3a1010' },
      { type: 'kitSuit', sleeves: 'long', sleeveScale: 1.08, legs: true, legColor: '#17171c', collar: false },
      { type: 'kitKatanaBack', sheath: '#141416', wrap: '#b3261e', guard: '#8a8a8a' },
      { type: 'kitGloves', color: '#17171c', cuffColor: '#b3261e' },
      { type: 'kitBoots', color: '#17171c', sole: '#0b0b0f', cuff: '#b3261e' },
    );
    s.finish = F({ shirt: mat('suit'), sleeve: mat('suit'), pants: mat('suit'), parts: { kitSuit: mat('suit'), kitGloves: mat('suit'), kitBoots: mat('suit'), kitKatanaBack: 'enamel', bandana: mat('suit'), sash: mat('suit'), armWraps: mat('suit') } });
    return s;
  },
  // ---------------- Capitão Costelinha ----------------
  c6(s) {
    s.shirt = { ...s.shirt, sleeveColor: '#1c2a5a', details: [{ type: 'v2tee' }, { type: 'v2pirateShirt' }] };
    s.face = { paint: 'v2pirate' };
    drop(s, 'c6', ['fedora', 'shoes']);
    add(s,
      { type: 'kitTricorn', color: '#15151a', trim: '#d4a82a' },
      { type: 'kitEyepatch', eye: 'right' },
      { type: 'kitSuit', sleeves: 'long', sleeveColor: '#1c2a5a', sleeveScale: 1.12, cuff: '#d4a82a', legs: true, legColor: '#2c2c30', pelvisColor: '#2c2c30' },
      { type: 'kitCoat', color: '#1c2a5a', trim: '#d4a82a' },
      { type: 'kitHook', hand: 'left', cuff: '#3a2412' },
      { type: 'kitGloves', color: '#3a2412', hands: [0], cuff: false },
      { type: 'kitBoots', color: '#3a2412', sole: '#15151a', cuff: '#5a3a1e' },
    );
    s.finish = F({ shirt: mat('suit'), sleeve: mat('suit'), pants: mat('suit'), parts: { kitSuit: mat('suit'), kitCoat: mat('suit'), kitTricorn: mat('suit'), kitGloves: mat('glove'), kitBoots: mat('boot'), kitHook: 'chrome', epaulettes: mat('armor') } });
    return s;
  },
  // ---------------- Neymar ----------------
  c21(s) {
    s.shirt = { ...s.shirt, sleeves: 'short', details: [{ type: 'v2jerseyBR' }, ...(s.shirt.details || [])] };
    drop(s, 'c21', ['shoes']);
    add(s,
      { type: 'kitTee', color: '#f7d417', shorts: '#1d3f9a', stripe: '#f4f4f4' },
      { type: 'kitSuit', pelvis: false, sleeves: 'short', sleeveColor: '#f7d417', cuff: '#0f8a3c' },
      { type: 'kitSneakers', color: '#f4f4f4', sole: '#0f8a3c', accent: '#f7d417', collar: '#f4f4f4' },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = F({ shirt: mat('suit'), sleeve: mat('suit'), pants: mat('suit'), parts: { kitSuit: mat('suit'), kitTee: mat('suit'), kitSneakers: mat('sneaker') } });
    return s;
  },
  // ---------------- Homem-Porco-Aranha (clássico vermelho e azul, reaproveita a teia do Homem-Aranha) ----------------
  c22(s) {
    s.shirt = { color: PAL.red.base, trim: '#15080a', sleeves: 'long', sleeveColor: '#1a3a9c', details: [{ type: 'v2spiderSuit' }] };
    s.pants = '#1a3a9c'; s.face = { paint: 'v2spider' };
    drop(s, 'c22', ['spiderEyes', 'webLimbs', 'longPants', 'glove', 'shoes']);
    const web = `web:${PAL.red.base}:#15080a`;
    add(s,
      { type: 'kitHeadTint', faceGloss: true, shirtGloss: true },
      { type: 'kitLenses', color: PAL.snow.light, frame: '#121216', frameW: 0.26, th: 0.38, y: 1.74, w: 0.13, h: 0.18, tilt: 0.3, tips: [[0.8, 0.35, 5]] },
      { type: 'kitSuit', collar: false, sleeves: 'long', sleeveColor: '#1a3a9c', legs: true, legColor: '#1a3a9c' },
      { type: 'kitGloves', tex: web, color: PAL.red.base },
      { type: 'kitBoots', tex: web, sole: '#15080a' },
    );
    s.finish = F({ face: 'spandex', shirt: 'spandex', sleeve: 'spandex', pants: 'spandex', parts: { kitSuit: 'spandex', kitGloves: 'spandex', kitBoots: 'spandex' } });
    return s;
  },
  // ---------------- Lanterna Vermelha ----------------
  c26(s) {
    s.shirt = { color: '#c8102e', trim: '#f2c14e', sleeves: 'long', sleeveColor: '#c8102e', details: [{ type: 'v2tangSuit' }] };
    drop(s, 'c26', ['longPants', 'shoes']);
    add(s,
      { type: 'kitSuit', sleeves: 'long', sleeveScale: 1.2, cuff: '#f2c14e', legs: true, legColor: '#15151a' },
      { type: 'kitBoots', color: '#15151a', sole: '#e8e0cc', shaft: false },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = F({ shirt: 'satin', sleeve: 'satin', pants: mat('suit'), parts: { kitSuit: 'satin', kitBoots: mat('suit'), mandarinCollar: 'satin', roundCap: 'satin' } });
    return s;
  },

  // ======================= LOTE 5 · Ásia =======================
  // ---------------- Panda do Bambuzal ----------------
  c25(s) {
    s.shirt = { color: '#f4f4f2', trim: '#15151a', sleeves: 'long', sleeveColor: '#17171b', details: [{ type: 'v2pandaBody' }] };
    drop(s, 'c25', ['longPants', 'shoes']);
    const fur = 'fur:#1c1c21:#3a3a44';
    add(s,
      { type: 'kitSuit', sleeves: 'long', sleeveScale: 1.15, sleeveTex: fur, legs: true, legTex: fur, legEnd: -0.3, pelvisColor: '#17171b', collar: false },
      { type: 'kitGloves', tex: fur, color: '#17171b', cuff: false, scale: 1.1 },
      { type: 'kitBoots', tex: fur, sole: '#2a2a30', shaft: false },
      { type: 'kitPawPads', color: '#4a4650', toes: '#4a4650' },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = F({ shirt: 'knit', sleeve: 'knit', pants: 'knit', parts: { kitSuit: 'knit', kitGloves: 'knit', kitBoots: 'knit', pandaHead: 'knit', kitPawPads: 'rubber' } });
    return s;
  },
  // ---------------- Monge Shaolin ----------------
  c27(s) {
    s.shirt = { color: '#ef8a1f', trim: '#b4501a', sleeves: 'long', sleeveColor: '#ef8a1f', details: [{ type: 'v2kasaya' }] };
    drop(s, 'c27', ['longPants', 'shoes']);
    add(s,
      { type: 'kitSuit', sleeves: 'long', sleeveScale: 1.28, cuff: '#b4351a', legs: true, legColor: '#b4501a', legEnd: -0.25, ankle: '#f4efe2', pelvisColor: '#ef8a1f' },
      { type: 'kitCoat', color: '#ef8a1f', trim: '#b4351a', open: 0.0, top: 0.6, bottom: 0.1, flare: 0.6, buttons: false, lining: '#c2591c' },
      { type: 'kitStaffBack', color: '#8a5a2b', tip: '#d4a82a', wrap: '#b4351a' },
      { type: 'kitBoots', color: '#3a2414', sole: '#1d1410', shaft: false },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = F({ shirt: mat('suit'), sleeve: mat('suit'), pants: mat('suit'), parts: { kitSuit: mat('suit'), kitCoat: mat('suit'), kitBoots: mat('suit'), kitStaffBack: 'enamel', monkBeads: 'enamel' } });
    return s;
  },
  // ---------------- Guerreiro de Terracota (vira estatueta de barro) ----------------
  c28(s) {
    s.shirt = { color: '#5e311c', trim: '#5e311c', sleeves: 'long', sleeveColor: '#8f4e30', details: [{ type: 'v2lamellar' }] };
    s.pants = '#7d4429'; s.face = { paint: 'v2clay' };
    drop(s, 'c28', ['epaulettes', 'santaBelt', 'longPants', 'shoes']);
    const clay = 'clay:#c07850:#6a3420';
    add(s,
      { type: 'skinTone', color: '#c07850' },
      { type: 'kitHeadTint', snout: '#b86a44', earIn: '#8f4e30' },
      { type: 'kitSuit', sleeves: 'long', sleeveTex: 'clay:#7a3e24:#3a1a0c', legs: true, legTex: 'clay:#6a3820:#3a1a0c', legEnd: -0.25, collar: false },
      { type: 'kitCoat', tex: 'lamellar:#c47a52:#5e311c', trim: '#5e311c', open: 0.35, top: 0.6, bottom: 0.26, flare: 0.58, buttons: false },
      { type: 'kitPauldrons', color: '#b86a44', rim: '#5e311c', size: 1.05 },
      { type: 'kitBelt', color: '#5e311c', buckle: '#c47a52', kind: 'round' },
      { type: 'kitGloves', tex: clay, color: '#c07850', cuff: false },
      { type: 'kitBoots', tex: 'clay:#5e311c:#3a1e10', sole: '#3a1e10', toe: '#7d4429' },
    );
    const C = 'fabric';
    s.finish = F({ skin: C, face: C, shirt: C, sleeve: C, pants: C, parts: { kitSuit: C, kitCoat: C, kitPauldrons: C, kitGloves: C, kitBoots: C, kitBelt: C, topknot: C } });
    return s;
  },
  // ---------------- Dança do Leão ----------------
  c29(s) {
    s.shirt = { color: '#d8261c', trim: '#f2c14e', sleeves: 'long', sleeveColor: '#d8261c', details: [{ type: 'v2lionSuit' }] };
    drop(s, 'c29', ['longPants', 'shoes', 'furTrim']);
    add(s,
      { type: 'kitSuit', sleeves: 'long', sleeveScale: 1.1, legs: true, legTex: 'fur:#f2c14e:#b8860b', legEnd: -0.28, pelvisColor: '#f2c14e', collar: false },
      { type: 'kitFurRings', color: '#f2c14e', dark: '#b8860b' },
      { type: 'kitGloves', color: '#d8261c', cuff: false, claws: '#f6f0e0' },
      { type: 'kitBoots', color: '#d8261c', sole: '#8a1010', shaft: false, toe: '#f2c14e' },
      { type: 'kitPawPads', color: '#8a1010', toes: '#f6f0e0' },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = F({ shirt: 'satin', sleeve: 'satin', pants: 'knit', parts: { kitSuit: 'knit', kitFurRings: 'knit', kitGloves: mat('glove'), kitBoots: mat('boot'), lionHead: 'enamel' } });
    return s;
  },
  // ---------------- Imperador Dragão ----------------
  c30(s) {
    s.shirt = { color: '#e8b923', trim: '#c8102e', sleeves: 'long', sleeveColor: '#e8b923', details: [{ type: 'v2dragonRobe' }] };
    drop(s, 'c30', ['santaBelt', 'longPants', 'shoes']);
    add(s,
      { type: 'kitSuit', sleeves: 'long', sleeveScale: 1.3, cuff: '#c8102e', legs: true, legColor: '#c8102e', legEnd: -0.25, collar: false },
      { type: 'kitCoat', tex: 'lishui:#e8b923:#a8741a', trim: '#c8102e', open: 0.06, top: 0.6, bottom: 0.06, flare: 0.64, buttons: false, lining: '#c8102e' },
      { type: 'kitBelt', color: '#c8102e', buckle: '#2a8a5a', kind: 'round', bs: 1.2 },
      { type: 'kitBoots', color: '#15151a', sole: '#f4f4f4', cuff: '#f2c14e' },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = F({ shirt: 'satin', sleeve: 'satin', pants: 'satin', parts: { kitSuit: 'satin', kitCoat: 'satin', kitBelt: 'enamel', kitBoots: mat('boot'), emperorHat: 'satin', mandarinCollar: 'satin' } });
    return s;
  },
  // ---------------- Mestre do Kung Fu (skin padrão) ----------------
  'kung-fu'(s) {
    s.shirt = { ...s.shirt, sleeveColor: '#b3121b', details: [{ type: 'v2tangSuit', color: '#b3121b' }] };
    drop(s, 'kung-fu', ['shoes']);
    add(s,
      { type: 'kitSuit', sleeves: 'long', sleeveScale: 1.25, cuff: '#f4f1e8', legs: true, legColor: '#15151a', legEnd: -0.25, ankle: '#f4f1e8', pelvisColor: '#15151a' },
      { type: 'kitBelt', color: '#15151a', buckle: '#f2c14e', kind: 'round' },
      { type: 'kitKatanaBack', sheath: '#15151a', wrap: '#b3121b', guard: '#f2c14e' },
      { type: 'kitBoots', color: '#15151a', sole: '#f4f1e8', shaft: false },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = F({ shirt: 'satin', sleeve: 'satin', pants: mat('suit'), parts: { kitSuit: 'satin', kitBoots: mat('suit'), kitBelt: mat('suit'), kitKatanaBack: 'enamel', mandarinCollar: 'satin', roundCap: 'satin' } });
    return s;
  },

  // ======================= LOTE 6 · Brasil, festas e profissões =======================
  // ---------------- Peão de Rodeio ----------------
  c3(s) {
    s.shirt = { color: '#c8102e', trim: '#7d1f19', sleeves: 'long', sleeveColor: '#c8102e', pattern: { type: 'stripes', colors: ['#c8102e', '#f4f4f4'], count: 14 }, details: [{ type: 'v2western', yoke: '#7d1f19', pipe: '#f4efe2' }] };
    s.face = { paint: 'v2hatShade' };
    drop(s, 'c3', ['bucketHat', 'bandana', 'sash', 'shoes']);
    add(s,
      { type: 'kitCowboyHat', color: '#7a4a24', band: '#3a2412', buckle: '#d4a82a' },
      { type: 'kitNeckerchief', color: '#1446b8', dots: '#f4f4f4' },
      { type: 'kitSuit', sleeves: 'long', sleeveScale: 1.05, sleeveTex: 'stripe:#c8102e:#f4f4f4', cuff: '#7d1f19', legs: true, legTex: 'denim:#2e3a55:-', legEnd: -0.3, pelvisColor: '#2e3a55', collar: false },
      { type: 'kitBelt', color: '#3a2412', buckle: '#d4a82a', kind: 'round', bs: 1.5, w: 0.05 },
      { type: 'kitGloves', color: '#a8743a', cuffColor: '#7a4a24' },
      { type: 'kitBoots', color: '#5a3a1c', sole: '#2a1a0c', toe: '#3a2412', cuff: '#d4a82a' },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = F({ shirt: mat('suit'), sleeve: mat('suit'), pants: 'fabric', parts: { kitSuit: 'fabric', kitCowboyHat: 'leather', kitNeckerchief: 'satin', kitBelt: 'leather', kitGloves: 'leather', kitBoots: 'leather' } });
    return s;
  },
  // ---------------- Chef Supremo do Rodízio ----------------
  c4(s) {
    s.shirt = { color: '#f7f6f2', trim: '#d8d8d8', sleeves: 'long', sleeveColor: '#f7f6f2', details: [{ type: 'v2chefJacket' }] };
    drop(s, 'c4', ['roundCap', 'scarf', 'vest', 'shoes']);
    add(s,
      { type: 'kitChefHat' },
      { type: 'kitNeckerchief', color: '#d8261c', w: 0.42, len: 0.2 },
      { type: 'kitSuit', sleeves: 'long', sleeveScale: 1.12, sleeveColor: '#f7f6f2', cuff: '#d8261c', legs: true, legTex: 'stripe:#2c2c30:#45454c', legEnd: -0.25, pelvisColor: '#2c2c30', collar: false },
      { type: 'kitApron', color: '#2c2c30', tie: '#d8261c', pocket: '#3a3a40', towel: '#f4f1e8', top: 0.7, bottom: 0.18, w: 0.9 },
      { type: 'kitSkewerBack' },
      { type: 'kitBoots', color: '#15151a', sole: '#f4f4f4', shaft: false },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = F({ shirt: 'fabric', sleeve: 'fabric', pants: 'fabric', parts: { kitSuit: 'fabric', kitChefHat: 'fabric', kitNeckerchief: 'satin', kitApron: 'fabric', kitSkewerBack: 'metal', kitBoots: mat('boot') } });
    return s;
  },
  // ---------------- Estrela do Rock ----------------
  c5(s) {
    s.shirt = { color: '#17171c', trim: '#7a3fb5', sleeves: 'long', sleeveColor: '#17171c', details: [{ type: 'v2rockJacket' }] };
    drop(s, 'c5', ['longHair', 'chain', 'glove', 'shoes']);
    add(s,
      { type: 'kitRockHair', color: '#e66fa8', shade: '#c2487f' },
      { type: 'kitSuit', sleeves: 'long', sleeveScale: 1.1, sleeveTex: 'leather:#17171c:#c9ced6', cuff: '#c9ced6', legs: true, legTex: 'stripe:#7a3fb5:#e66fa8', legEnd: -0.3, pelvisColor: '#17171c', collar: false },
      { type: 'kitGuitarBack', color: '#e66fa8' },
      { type: 'kitChain', color: '#d4a82a' },
      { type: 'kitGloves', color: '#15151a', hands: [0], cuffColor: '#c9ced6' },
      { type: 'kitBoots', color: '#15151a', sole: '#e66fa8', toe: '#c9ced6' },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = F({ shirt: 'leather', sleeve: 'leather', pants: 'spandex', parts: { kitSuit: 'leather', kitRockHair: 'hair', kitGuitarBack: 'enamel', kitChain: 'metal', kitGloves: 'leather', kitBoots: 'leather' } });
    return s;
  },
  // ---------------- Caipira de Festa Junina ----------------
  c7(s) {
    s.shirt = { color: '#c8102e', trim: '#f2c94c', sleeves: 'long', sleeveColor: '#c8102e', details: [{ type: 'v2western', plaid: ['#c8102e', '#17203a', '#f2c94c'], yoke: '#17203a', pipe: '#f2c94c', patches: [[0.7, 0.62, '#2b5c8a'], [-2.4, 0.85, '#f2c94c']] }] };
    s.face = { paint: 'v2caipira' };
    drop(s, 'c7', ['bucketHat', 'bandana', 'shoes']);
    add(s,
      { type: 'kitStrawHat', band: '#b3261e', patch: '#2b5c8a' },
      { type: 'kitNeckerchief', color: '#f2c94c', dots: '#b3261e', w: 0.5 },
      { type: 'kitSuit', sleeves: 'long', sleeveScale: 1.05, cuff: '#17203a', legs: true, legTex: 'denim:#2b5c8a:#c8102e', legEnd: -0.22, ankle: '#f4f4f4', pelvisColor: '#2b5c8a', collar: false },
      { type: 'kitBelt', color: '#7a4a24', buckle: '#c9a23a', kind: 'plate' },
      { type: 'kitBoots', color: '#5a3a1c', sole: '#2a1a0c', shaft: false },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = F({ shirt: 'fabric', sleeve: 'fabric', pants: 'fabric', parts: { kitSuit: 'fabric', kitStrawHat: 'fabric', kitNeckerchief: 'satin', kitBelt: 'leather', kitBoots: 'leather' } });
    return s;
  },
  // ---------------- Papai Noel ----------------
  c23(s) {
    s.shirt = { color: '#c41e3a', trim: '#f4f4f4', sleeves: 'long', sleeveColor: '#c41e3a', details: [{ type: 'v2santaCoat' }] };
    drop(s, 'c23', ['furTrim', 'santaBelt', 'longPants', 'glove', 'shoes']);
    const fur = 'fur:#f4f2ec:#d8d4cc';
    add(s,
      { type: 'kitSuit', sleeves: 'long', sleeveScale: 1.2, legs: true, legColor: '#c41e3a', legEnd: -0.3, collar: false },
      { type: 'kitCoat', color: '#c41e3a', trim: '#f4f2ec', open: 0.0, top: 0.6, bottom: 0.3, flare: 0.6, buttons: false, lining: '#8a1426' },
      { type: 'kitFurRings', color: '#f4f2ec', dark: '#d8d4cc' },
      { type: 'kitBelt', color: '#15151a', buckle: '#d4a82a', kind: 'plate', w: 0.06, y: 0.6 },
      { type: 'kitGloves', color: '#f4f4f4', tex: fur, cuff: false },
      { type: 'kitBoots', color: '#15151a', sole: '#2a2a2e', cuff: '#f4f2ec' },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = F({ shirt: 'satin', sleeve: 'satin', pants: 'satin', parts: { kitSuit: 'satin', kitCoat: 'satin', kitFurRings: 'knit', kitBelt: 'leather', kitGloves: 'knit', kitBoots: mat('boot'), santaBeard: 'knit', santaHat: 'satin' } });
    return s;
  },
  // ---------------- Boizão ----------------
  c19(s) {
    s.shirt = { color: '#8a5a2b', trim: '#3a2414', sleeves: 'long', sleeveColor: '#8a5a2b', details: [{ type: 'v2western', plaid: ['#8a5a2b', '#3a2414', '#efe2c4'], yoke: '#3a2414', pipe: '#efe2c4' }] };
    drop(s, 'c19', ['shoes']);
    add(s,
      { type: 'kitNeckerchief', color: '#b3261e', dots: '#efe2c4' },
      { type: 'kitSuit', sleeves: 'long', sleeveScale: 1.08, cuff: '#3a2414', legs: true, legTex: 'denim:#3b4a63:-', legEnd: -0.3, pelvisColor: '#3b4a63', collar: false },
      { type: 'kitBelt', color: '#3a2414', buckle: '#d4a82a', kind: 'round', bs: 1.25, w: 0.05 },
      { type: 'kitNoseRing', color: '#d4a82a', y: 1.3, z: 0.74 },
      { type: 'kitGloves', color: '#2b1a10', cuff: false },
      { type: 'kitBoots', color: '#5a3518', sole: '#2a1a10', toe: '#2b1a10' },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = F({ shirt: 'fabric', sleeve: 'fabric', pants: 'fabric', parts: { kitSuit: 'fabric', kitNeckerchief: 'satin', kitBelt: 'leather', kitNoseRing: 'metal', kitGloves: 'rubber', kitBoots: 'leather', bullHead: 'knit' } });
    return s;
  },
  // ---------------- Boi Caprichoso (skin padrão) ----------------
  'boi-caprichoso'(s) {
    s.shirt = { color: '#1446b8', trim: '#ffffff', sleeves: 'long', sleeveColor: '#1446b8', details: [{ type: 'v2caprichoso' }] };
    drop(s, 'boi-caprichoso', ['epaulettes', 'shoes']);
    add(s,
      { type: 'kitSuit', sleeves: 'long', sleeveScale: 1.08, sleeveTex: 'sequin:#0f3a9e:-', cuff: '#ffffff', legs: true, legColor: '#0b2a78', legEnd: -0.25, ankle: '#ffffff', collar: false },
      { type: 'kitFringe', colors: ['#ffffff', '#4f9bff', '#1446b8'], n: 15 },
      { type: 'kitCape', color: '#0b2a78', tex: 'sequin:#0b2a78:#ffffff', bottom: 0.3, span: 0.85 },
      { type: 'kitBoots', color: '#0b2a78', sole: '#ffffff', cuff: '#ffffff', shaft: false },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = F({ shirt: 'satin', sleeve: 'satin', pants: 'satin', parts: { kitSuit: 'satin', kitFringe: 'satin', kitCape: 'satin', kitBoots: mat('boot'), boiHorns: 'enamel', ribbonSkirt: 'satin' } });
    return s;
  },

  // ======================= LOTE 7 · variações do Docão =======================
  // ---------------- Docão Dourado ----------------
  c8(s) {
    s.shirt = { ...s.shirt, sleeves: 'long', sleeveColor: '#d4a82a', details: [{ type: 'v2blazer', color: '#d4a82a', lapel: '#b8891c', shirt: '#fff3c4', square: '#fff3c4', button: '#fff3c4', brocade: '#fff3c4', glossy: true }] };
    drop(s, 'c8', ['chain', 'glove', 'shoes']);
    add(s,
      { type: 'kitSuit', sleeves: 'long', sleeveScale: 1.08, sleeveColor: '#d4a82a', cuff: '#fff3c4', legs: true, legColor: '#c9991f', legEnd: -0.3, pelvisColor: '#c9991f', collar: false },
      { type: 'kitCoat', color: '#d4a82a', trim: '#fff3c4', open: 0.32, top: 0.6, bottom: 0.34, flare: 0.56, buttons: false },
      { type: 'kitChain', color: '#f4f4f4' },
      { type: 'kitGloves', color: '#fff3c4', cuffColor: '#d4a82a' },
      { type: 'kitBoots', color: '#d4a82a', sole: '#fff3c4', toe: '#fff3c4', shaft: false },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = F({ shirt: 'metal', sleeve: 'metal', pants: 'metal', parts: { kitSuit: 'metal', kitCoat: 'metal', kitChain: 'chrome', kitGloves: 'satin', kitBoots: 'metal', fedora: 'metal', epaulettes: 'metal', sunglasses: mat('lens') } });
    return s;
  },
  // ---------------- Faixa Presidencial (item c9 e skin padrão) ----------------
  c9(s, cid = 'c9') {
    s.shirt = { ...s.shirt, details: [{ type: 'v2blazer', color: '#2c333c', lapel: '#232931', shirt: '#f4f1ea', tie: '#1c2a5a', square: '#f4f1ea', pin: 'br' }] };
    drop(s, cid, ['longPants', 'shoes']);
    add(s,
      { type: 'kitSuit', sleeves: 'long', sleeveScale: 1.06, sleeveColor: '#2c333c', cuff: '#f4f1ea', legs: true, legColor: '#1c1f26', legEnd: -0.3, pelvisColor: '#1c1f26', collar: false },
      { type: 'kitCoat', color: '#2c333c', trim: '#232931', open: 0.3, top: 0.6, bottom: 0.36, flare: 0.55, buttons: false },
      { type: 'kitBoots', color: '#141416', sole: '#2a2a2e', toe: '#1c1c20', shaft: false },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = F({ shirt: mat('suit'), sleeve: mat('suit'), pants: mat('suit'), parts: { kitSuit: mat('suit'), kitCoat: mat('suit'), kitBoots: 'leather', faixa: 'satin' } });
    return s;
  },
  'faixa-presidencial'(s) { return V2_RECIPES.c9(s, 'faixa-presidencial'); },
  // ---------------- Docão Barriguinha ----------------
  c10(s) {
    s.shirt = { ...s.shirt, details: [{ type: 'v2tee' }, ...(s.shirt.details || [])] };
    add(s,
      { type: 'kitSuit', pelvis: false, sleeves: 'short', sleeveScale: 1.08, sleeveColor: '#b73c28', cuff: '#8e2c1e', collar: false },
      { type: 'kitTee', color: '#b73c28', shorts: '#2c5f92' },
      { type: 'kitBelt', color: '#5a3a1c', buckle: '#c9a23a', kind: 'plate', y: 0.42, scale: 1.02 },
      { type: 'kitSneakers', color: '#f4f1e8', sole: '#d9d6cf', accent: '#b73c28', collar: '#2c5f92' },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = F({ shirt: mat('suit'), sleeve: mat('suit'), pants: 'fabric', parts: { kitSuit: mat('suit'), kitTee: 'fabric', kitBelt: 'leather', kitSneakers: mat('sneaker') } });
    return s;
  },
  // ---------------- Docão Bigzão (Paulo) ----------------
  c11(s) {
    s.shirt = { ...s.shirt, details: [{ type: 'v2tee', dark: true }, ...(s.shirt.details || [])] };
    add(s,
      { type: 'kitTee', color: '#3f291c', shorts: '#243044' },
      { type: 'kitSuit', pelvis: false, sleeves: 'short', sleeveColor: '#3f291c', cuff: '#24160e', collar: false },
      { type: 'kitPoloCollar', color: '#24160e' },
      { type: 'kitSneakers', color: '#24160e', sole: '#e6d3b0', accent: '#a56b3c', collar: '#24160e' },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = F({ shirt: 'knit', sleeve: 'knit', pants: mat('suit'), parts: { kitSuit: 'knit', kitTee: 'knit', kitPoloCollar: 'knit', kitSneakers: mat('sneaker'), wavyHair: 'hair', squareGlasses: mat('lens'), pearl: 'enamel' } });
    return s;
  },
  // ---------------- Clube Cheers (padrão) ----------------
  clube(s) {
    s.shirt = { ...s.shirt, sleeves: 'short', details: [{ type: 'v2clubJersey', color: '#7DF9FF', trim: '#12233a' }, { type: 'backNumber', name: 'CLUBE', number: 10, color: '#12233a', outline: '#f4f4f4', nameY: 0.92, nameSize: 40, numY: 0.62, numSize: 96 }] };
    add(s,
      { type: 'kitTee', color: '#7DF9FF', shorts: '#12233a', stripe: '#7DF9FF' },
      { type: 'kitSuit', pelvis: false, sleeves: 'short', sleeveColor: '#12233a', cuff: '#7DF9FF', collar: false },
      { type: 'kitSneakers', color: '#12233a', sole: '#f4f4f4', accent: '#7DF9FF', collar: '#7DF9FF' },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = F({ shirt: 'spandex', sleeve: 'spandex', pants: 'spandex', parts: { kitSuit: 'spandex', kitTee: 'spandex', kitSneakers: mat('sneaker') } });
    return s;
  },
  // ---------------- Boné da Firma (padrão) ----------------
  bone(s) {
    s.shirt = { ...s.shirt, details: [{ type: 'v2tee' }, ...(s.shirt.details || [])] };
    drop(s, 'bone', ['cap']);
    add(s,
      { type: 'kitBallCap', color: '#7DF9FF', brim: '#12233a', logo: true, logoColor: '#12233a', seam: '#4fc8d0', lift: 0.05, tilt: -0.16 },
      { type: 'kitTee', color: '#d8261c', shorts: '#2a3550' },
      { type: 'kitSuit', pelvis: false, sleeves: 'short', sleeveColor: '#d8261c', cuff: '#1d1410', collar: false },
      { type: 'kitLanyard', color: '#12233a', accent: '#d8261c', y: 0.56 },
      { type: 'kitSneakers', color: '#f4f4f4', sole: '#e6e2da', accent: '#d8261c', collar: '#2a3550' },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = F({ shirt: mat('suit'), sleeve: mat('suit'), pants: mat('suit'), parts: { kitSuit: mat('suit'), kitTee: mat('suit'), kitBallCap: mat('suit'), kitLanyard: 'satin', kitSneakers: mat('sneaker') } });
    return s;
  },
  // ---------------- JanorDoc (padrão 'cabeludo') ----------------
  cabeludo(s) { return janor(s, 'cabeludo'); },
  // ---------------- Clássico (retoque leve) ----------------
  classico(s) {
    s.shirt = { ...s.shirt, details: [{ type: 'v2tee' }, ...(s.shirt.details || [])] };
    add(s,
      { type: 'kitTee', color: '#d8261c', shorts: '#1d1410' },
      { type: 'kitSneakers', color: '#1d1410', sole: '#f5e6d0', accent: '#d8261c', collar: '#1d1410' },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = F({ shirt: mat('suit'), sleeve: mat('suit'), pants: mat('suit'), parts: { kitTee: mat('suit'), kitSneakers: mat('sneaker') } });
    return s;
  },

  // ======================= LOTE 8 · skins padrão =======================
  'docao-matheus'(s) { return V2_RECIPES.c15(s, 'docao-matheus'); },
  'docao-felipe'(s) { return V2_RECIPES.c16(s, 'docao-felipe'); },
  // ---------------- Rei do Pop ----------------
  'rei-do-pop'(s) {
    s.shirt = { ...s.shirt, sleeveColor: '#c0121e', details: [{ type: 'v2military', gold: '#e8b830' }] };
    drop(s, 'rei-do-pop', ['fedora', 'glove', 'epaulettes', 'shoes']);
    add(s,
      { type: 'kitFedora', color: '#15151a', band: '#f4f4f4', cock: -0.16 },
      { type: 'kitSuit', sleeves: 'long', sleeveScale: 1.06, sleeveColor: '#c0121e', cuff: '#e8b830', legs: true, legColor: '#15151a', legEnd: -0.2, collar: false },
      { type: 'kitPauldrons', color: '#e8b830', rim: '#b8891c', size: 0.82 },
      { type: 'kitFringe', colors: ['#e8b830', '#f4d36a'], n: 16, len: 0.12, r: 0.19, y: -0.06 },
      { type: 'kitGloves', hands: [0], tex: 'sequin:#e8e8f0:-', color: '#f4f4f4', cuffColor: '#f4f4f4' },
      { type: 'kitBelt', color: '#15151a', buckle: '#e8b830', kind: 'plate', y: 0.46 },
      { type: 'kitBoots', color: '#111114', sole: '#2a2a2e', shaft: false },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = F({ shirt: 'satin', sleeve: 'satin', pants: mat('suit'), parts: { kitSuit: 'satin', kitFedora: mat('suit'), kitPauldrons: 'metal', kitFringe: 'metal', kitGloves: 'chrome', kitBelt: 'leather', kitBoots: 'enamel' } });
    return s;
  },
  // ---------------- Rapper da Hora ----------------
  rapper(s) {
    s.shirt = { ...s.shirt, details: [{ type: 'v2tee' }, ...(s.shirt.details || [])] };
    drop(s, 'rapper', ['chain', 'shoes']);
    add(s,
      { type: 'kitBallCap', color: '#d8261c', brim: '#15151a', back: true, seam: '#8a1010' },
      { type: 'kitChain', color: '#f2c230' },
      { type: 'kitSuit', pelvis: false, legs: true, legColor: '#5a5f6a', legEnd: -0.25, collar: false },
      { type: 'kitSneakers', color: '#f4f4f4', sole: '#e6e2da', accent: '#d8261c', collar: '#2b2f38' },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = F({ shirt: mat('suit'), sleeve: 'satin', pants: mat('suit'), parts: { puffer: 'satin', kitBallCap: mat('suit'), kitChain: 'chrome', kitSuit: mat('suit'), kitSneakers: mat('sneaker') } });
    return s;
  },
  // ---------------- Bruxinho ----------------
  bruxinho(s) {
    s.face = { paint: 'v2scar' };
    drop(s, 'bruxinho', ['scarf']);
    add(s,
      { type: 'kitScarf', colors: ['#8b1a1a', '#d4a537'] },
      { type: 'kitSuit', sleeves: 'long', sleeveScale: 1.32, sleeveColor: '#1b1b22', cuff: '#8b1a1a', legs: true, legColor: '#2a2a30', legEnd: -0.3, collar: false },
      { type: 'kitBoots', color: '#1a1a1e', sole: '#0e0e10', shaft: false },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = F({ shirt: mat('suit'), sleeve: 'fabric', pants: mat('suit'), parts: { robe: 'fabric', kitSuit: 'fabric', kitScarf: 'knit', kitBoots: 'leather', wand: 'enamel' } });
    return s;
  },
  // ---------------- Pescador ----------------
  pescador(s) {
    s.face = { paint: 'v2hatShade' };
    drop(s, 'pescador', ['bucketHat', 'vest']);
    add(s,
      { type: 'kitBucketHat', color: '#8a8a5c', band: '#5a5a38' },
      { type: 'kitFishVest', color: '#c2ae7e', pocket: '#a8925e' },
      { type: 'kitSuit', sleeves: 'short', pelvis: false, sleeveColor: '#6f9cc4', cuff: '#4a6f90', legs: true, legColor: '#5a4a32', legEnd: -0.3, collar: false },
      { type: 'kitStaffBack', color: '#2a2a30', tip: '#e8322a', wrap: '#c2ae7e' },
      { type: 'kitBoots', color: '#f2c230', sole: '#2a2a2e', cuff: '#d9a81a' },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = F({ shirt: 'fabric', sleeve: 'fabric', pants: 'fabric', parts: { kitBucketHat: 'fabric', kitFishVest: 'fabric', kitSuit: 'fabric', kitStaffBack: 'enamel', kitBoots: 'rubber', fish: 'wet' } });
    return s;
  },
  // ---------------- Choquinho ----------------
  choquinho(s) {
    const fur = 'fur:#ffd23a:#e0a800';
    add(s,
      { type: 'kitSuit', sleeves: 'long', sleeveScale: 1.1, sleeveTex: fur, legs: true, legTex: fur, legEnd: -0.3, pelvisColor: '#ffd23a', collar: false },
      { type: 'kitGloves', tex: fur, color: '#ffd23a', cuff: false, scale: 1.1 },
      { type: 'kitBoots', tex: fur, color: '#ffd23a', sole: '#7a4a1c', shaft: false },
      { type: 'kitPawPads', color: '#e0a800', toes: '#7a4a1c' },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = F({ shirt: 'knit', sleeve: 'knit', pants: 'knit', parts: { hood: 'knit', kitSuit: 'knit', kitGloves: 'knit', kitBoots: 'knit', boltTail: 'enamel', kitPawPads: 'rubber' } });
    return s;
  },
  // ---------------- Fantasminha ----------------
  fantasminha(s) {
    add(s,
      { type: 'kitGloves', color: '#f6fbff', cuff: false, scale: 1.08 },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = F({ shirt: 'satin', sleeve: 'satin', pants: 'satin', parts: { ghostSheet: 'satin', kitGloves: 'satin' } });
    return s;
  },
  // ---------------- Esqueletão ----------------
  esqueletao(s) {
    s.face = { paint: 'v2skull' };
    drop(s, 'esqueletao', ['boneLimbs', 'shoes']);
    const bone = 'bone:#16161a:#8dff6a';
    add(s,
      { type: 'skinTone', color: '#efede2' },
      { type: 'kitSuit', sleeves: 'long', sleeveTex: bone, legs: true, legTex: bone, legEnd: -0.3, pelvisColor: '#16161a', collar: false },
      { type: 'kitGloves', color: '#f7f7f2', cuff: false, claws: '#f7f7f2' },
      { type: 'kitBoots', color: '#16161a', sole: '#8dff6a', toe: '#f7f7f2', shaft: false },
      { type: 'kitHeadTint', snout: '#dcdacd', earIn: '#3a3a40', shirtGloss: true },
    );
    s.finish = F({ shirt: 'spandex', sleeve: 'spandex', pants: 'spandex', skin: 'enamel', face: 'enamel', parts: { kitSuit: 'spandex', kitGloves: 'enamel', kitBoots: mat('boot') } });
    return s;
  },
  // ---------------- Cavaleiro Galáctico ----------------
  'cavaleiro-galactico'(s) {
    drop(s, 'cavaleiro-galactico', ['sash', 'shoes']);
    add(s,
      { type: 'kitSuit', sleeves: 'long', sleeveScale: 1.3, sleeveColor: '#cdb88e', cuff: '#6b4a2b', legs: true, legColor: '#7a5a38', legEnd: -0.34, collar: false },
      { type: 'kitPouchBelt', color: '#3e2a18', pouch: '#5a3b22', buckle: '#c9c2b0' },
      { type: 'kitBoots', color: '#3e2a18', sole: '#1e140c', cuff: '#2a1c10' },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = F({ shirt: 'fabric', sleeve: 'fabric', pants: 'fabric', parts: { robe: 'fabric', hoodDown: 'fabric', kitSuit: 'fabric', kitPouchBelt: 'leather', kitBoots: 'leather', armWraps: 'fabric' } });
    return s;
  },
  // ---------------- Nômade do Deserto ----------------
  'nomade-do-deserto'(s) {
    drop(s, 'nomade-do-deserto', ['shoes']);
    const still = 'ribbed:#2c2f33:#8a8f96';
    add(s,
      { type: 'kitSuit', sleeves: 'long', sleeveTex: still, legs: true, legTex: still, legEnd: -0.34, pelvisColor: '#2c2f33', collar: false },
      { type: 'kitPouchBelt', color: '#1b1d20', pouch: '#3a3e44', y: 0.58 },
      { type: 'kitGloves', color: '#1b1d20', cuffColor: '#3a3e44' },
      { type: 'kitBoots', color: '#3a3026', sole: '#1e1812', cuff: '#1b1d20' },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = F({ shirt: 'rubber', sleeve: 'rubber', pants: 'rubber', parts: { kitSuit: 'rubber', kitGloves: 'rubber', kitPouchBelt: 'leather', kitBoots: 'leather', robe: 'fabric', hoodDown: 'fabric', desertScarf: 'fabric', noseTube: 'rubber' } });
    return s;
  },
};

// skins padrão com receita 2.0 (id da skin em skins.js)
const V2_DEFAULT = new Set(['kung-fu', 'boi-caprichoso', 'faixa-presidencial', 'clube', 'bone', 'cabeludo', 'classico', 'docao-matheus', 'docao-felipe', 'rei-do-pop', 'rapper', 'bruxinho', 'pescador', 'choquinho', 'fantasminha', 'esqueletao', 'cavaleiro-galactico', 'nomade-do-deserto']);
const cache = new Map();
export function applyV2(skin) {
  if (!v2On() || !skin || skin.v2) return skin;
  let cid = costumeIdOf(skin);
  if (!cid && skin.id && V2_DEFAULT.has(skin.id)) { cid = skin.id; defaultBase = { id: cid, set: new Set((skin.parts || []).map((p) => JSON.stringify(p))) }; }
  const r = cid && V2_RECIPES[cid]; if (!r) return skin;
  const key = skin.id; if (key && cache.has(key)) return cache.get(key);
  const out = r(JSON.parse(JSON.stringify(skin))); out.v2 = true;
  // peça do Brechó vestida por cima vence a peça do kit equivalente (ex.: Luvas Docão Gold no lugar das luvas do traje)
  const b = baseSet(cid), extra = new Set((skin.parts || []).filter((p) => !b.has(JSON.stringify(p))).map((p) => p.type));
  const KIT_SLOT = { kitGloves: 'glove', kitBoots: 'shoes', kitSneakers: 'shoes' };
  out.parts = out.parts.filter((p) => !(KIT_SLOT[p.type] && extra.has(KIT_SLOT[p.type])));
  if (key) { if (cache.size > 64) cache.clear(); cache.set(key, out); }
  return out;
}
void has;
