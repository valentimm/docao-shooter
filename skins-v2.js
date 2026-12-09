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
      { type: 'kitLenses', emissive: true, color: PAL.arc.glow, th: 0.3, y: 1.73, w: 0.095, h: 0.035, tilt: 0.25, tips: [[0, 0.45, 4], [Math.PI, 0.25, 4]], lift: 0.022, frame: '#4a1e08', frameW: 0.3 },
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
