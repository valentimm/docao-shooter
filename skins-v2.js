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

const baseSet = (cid) => { const it = itemById(cid); return new Set(((it && it.costume && it.costume.parts) || []).map((p) => JSON.stringify(p))); };
// remove peças da fantasia original pelos tipos (não mexe em peças do Brechó)
function drop(s, cid, types) { const b = baseSet(cid); s.parts = (s.parts || []).filter((p) => !(types.includes(p.type) && b.has(JSON.stringify(p)))); return s; }
const has = (s, type) => (s.parts || []).some((p) => p.type === type);
function add(s, ...parts) { s.parts = [...(s.parts || []), ...parts]; return s; }
// troca a cor de uma peça da fantasia original
function recolor(s, type, patch) { for (const p of s.parts || []) if (p.type === type) Object.assign(p, patch); return s; }

const F = (o) => ({ noSparkle: true, ...o });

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
  c15(s) {
    s.shirt = { ...s.shirt, details: [{ type: 'v2hoodie', zip: '#a8acb2' }] };
    drop(s, 'c15', ['longPants', 'shoes']);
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
  c16(s) {
    drop(s, 'c16', ['sleeveStripes', 'shortsStripes', 'shoes']);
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
  c17(s) {
    s.shirt = { ...s.shirt, details: [{ type: 'v2tee' }, ...(s.shirt.details || [])] };
    drop(s, 'c17', ['shortsStripes', 'shoes']);
    add(s,
      { type: 'kitTee', color: '#f6f6f4', shorts: '#141416', stripe: '#f4f4f4' },
      { type: 'kitSneakers', color: '#141416', sole: '#f4f4f4', accent: '#f4f4f4', collar: '#141416' },
      { type: 'kitHeadTint', shirtGloss: true },
    );
    s.finish = { shirt: mat('suit'), sleeve: mat('suit'), pants: mat('suit'), parts: { kitTee: mat('suit'), kitSneakers: mat('sneaker'), sunglasses: mat('lens'), cap: mat('suit') } };
    return s;
  },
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
};

const cache = new Map();
export function applyV2(skin) {
  if (!v2On() || !skin || skin.v2) return skin;
  const cid = costumeIdOf(skin); const r = cid && V2_RECIPES[cid]; if (!r) return skin;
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
