// Caixote de Natal ativado (400 Docoins, só skins de Natal). node test-caixote-natal.mjs
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync } from 'node:fs';
import { GUN_GROUPS } from './shared/closet.js';
import { BOX_PRICE, NATAL_BOX_ID, NATAL_ODDS, ODDS, lootItems, lootPool, rollBox, lootCollection } from './shared/lootbox.js';
import { openBox } from './server/src/shop.js';

const fails = []; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + m); if (!c) fails.push(m); };

ok(BOX_PRICE === 400, 'o preço do caixote é 400 Docoins (mesmo do normal)');
ok(JSON.stringify(NATAL_ODDS) === JSON.stringify(ODDS), 'o Caixote de Natal usa as mesmas faixas e chances do normal');
const natal = lootItems(NATAL_BOX_ID), safra = lootItems();
ok(natal.every((i) => i.collection === 'natal1'), 'o pool de Natal só tem itens da coleção natal1');
ok(!safra.some((i) => i.collection === 'natal1'), 'o caixote normal não ganhou skins de Natal');
const guns = GUN_GROUPS.map(([k]) => k);
const ORIGINAL_NATAL = { pistol: 'xnbengala', p90: 'xnpinheiro', carabina: 'xnnevasca', rifle: 'xnnoite', sniper: 'xnazevinho', shotgun: 'xnpresente', semi: 'xngengibre', uzi: 'xnmeia', minigun: 'xnbolinha', lmg: 'xnlareira', famas: 'xnestrela', commando: 'xntreno' };
for (const g of guns.filter((k) => ORIGINAL_NATAL[k])) {
  const own = natal.filter((i) => i.gun === g && i.paint === ORIGINAL_NATAL[g]);
  ok(own.length === 1, g + ': a skin de Natal original continua no caixote (' + own.map((i) => i.name).join(', ') + ')');
}
ok(natal.filter((i) => i.gun).every((i) => guns.includes(i.gun)), 'nenhuma skin de Natal é de arma fora da galeria');
const paints = natal.filter((i) => i.gun).map((i) => i.paint);
const SHARED_NATAL = ['giftbox', 'xnnoel', 'xnduende', 'xntreno', 'xnestrela', 'xnbengala', 'xnpinheiro', 'xnnevasca', 'xnpresente', 'xnmeia', 'xnlareira', 'xnneve', 'xnnoite', 'xnazevinho', 'xngengibre', 'xnbolinha', 'xnlareirap'];
ok(new Set(paints.filter((p) => !SHARED_NATAL.includes(p))).size === paints.filter((p) => !SHARED_NATAL.includes(p)).length, 'pinturas únicas, salvo os temas compartilhados de Natal');
const gp = readFileSync(new URL('./gun-paint.js', import.meta.url), 'utf8');
ok(paints.every((p) => gp.includes(p + ':') || gp.includes(p + 'Tex') || gp.includes("'" + p + "'")), 'todas as pinturas de Natal estão registradas em gun-paint.js');
ok(natal.filter((i) => i.knife === 'candy-cane').length === 4, 'a faca Bengala Doce segue com as 4 variantes douradas');
ok(['carabina', 'shotgun', 'semi', 'sniper'].every((g) => natal.some((i) => i.gun === g && i.paint === 'xnnoel' && i.weight === 1250)), 'Noel laranja na carabina, nas duas escopetas e na sniper');
ok(['rifle', 'p90', 'uzi', 'lmg', 'minigun', 'famas', 'commando'].every((g) => natal.some((i) => i.gun === g && i.paint === 'xnduende' && i.weight === 1250)), 'Duende laranja no fuzil e nas armas de rajada da galeria');
ok(natal.some((i) => i.gun === 'pistol' && i.paint === 'xnneve' && i.weight === 500), 'Pistola Neve Simples é verde');
ok(natal.some((i) => i.gun === 'pistol' && i.paint === 'xnlareirap' && i.weight === 750), 'Pistola Lareira de Natal é azul');
ok(['skeleton', 'karambit', 'bayonet', 'butterfly'].every((k) => natal.some((i) => i.knife === k && i.finish === 'neve' && i.weight === 500)), 'facas Neve Simples verdes nos 4 modelos');
ok(['skeleton', 'karambit', 'bayonet', 'butterfly'].every((k) => natal.some((i) => i.knife === k && i.finish === 'lareira' && i.weight === 750)), 'facas Lareira de Natal azuis nos 4 modelos');
ok(natal.some((i) => i.id === 'g6' && i.weight === 2000 && i.part && i.part.santa), 'Luva do Noel é dourada');
ok(natal.some((i) => i.id === 'a72' && i.gun === 'pistol' && i.paint === 'xnmeianoel' && i.weight === 2000), 'Pistola do Noel é dourada');
ok(['commando', 'rifle', 'shotgun', 'p90', 'uzi'].every((g) => natal.some((i) => i.gun === g && i.paint === 'xntreno' && i.weight === 1000)), 'Trenó do Papai Noel vermelho na Commando e em mais 4 armas');
ok(['famas', 'sniper', 'carabina', 'pistol', 'semi'].every((g) => natal.some((i) => i.gun === g && i.paint === 'xnestrela' && i.weight === 1000)), 'Estrela de Belém vermelha na FAMAS e em mais 4 armas');
const CANHAO_NATAL = [
  [500, 'xnbengala'], [500, 'xnpinheiro'], [500, 'xnnevasca'], [500, 'xnpresente'], [500, 'xnmeia'], [500, 'xnlareira'], [500, 'xnneve'],
  [750, 'xnnoite'], [750, 'xnazevinho'], [750, 'xngengibre'], [750, 'xnbolinha'], [750, 'xnlareirap'],
  [1000, 'xnestrela'], [1000, 'xntreno'],
  [1250, 'giftbox'], [1250, 'xnnoel'], [1250, 'xnduende'],
];
ok(CANHAO_NATAL.every(([weight, paint]) => natal.some((i) => i.gun === 'canhao' && i.paint === paint && i.weight === weight)), 'Canhão do Barril tem um acabamento de cada tipo verde, azul, vermelho e laranja');
ok(natal.filter((i) => i.gun === 'canhao').length === CANHAO_NATAL.length, 'o Canhão do Barril entra só com esses 17 acabamentos de Natal');
ok(ODDS.every((o) => lootPool(o.weight, NATAL_BOX_ID).length > 0), 'toda faixa do sorteio tem skin de Natal');
const ids = new Set(natal.map((i) => i.id));
let bad = 0; const seen = new Set();
let seed = 7; const rng = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
for (let n = 0; n < 20000; n++) { const it = rollBox(rng, lootCollection(NATAL_BOX_ID)); if (!it || !ids.has(it.id)) bad++; else seen.add(it.id); }
ok(bad === 0, '20.000 sorteios do Caixote de Natal caíram só em skins de Natal');
ok(seen.size === natal.length, 'todas as ' + natal.length + ' skins de Natal saíram em algum sorteio (' + seen.size + ')');
let bad2 = 0; const safraIds = new Set(safra.map((i) => i.id));
for (let n = 0; n < 5000; n++) { const it = rollBox(rng); if (!it || !safraIds.has(it.id)) bad2++; }
ok(bad2 === 0, 'o caixote normal continua sorteando só a Primeira Safra');
const cat = readFileSync(new URL('./crate-catalog.js', import.meta.url), 'utf8');
ok(!/upcoming: true/.test(cat), 'o card do Caixote de Natal não está mais como "em breve"');

const db = new DatabaseSync(':memory:');
for (const f of readdirSync(new URL('./server/migrations/', import.meta.url)).filter((f) => f.endsWith('.sql')).sort()) db.exec(readFileSync(new URL('./server/migrations/' + f, import.meta.url), 'utf8'));
const bound = (sql, args) => { if (!args.length) return []; if (/\?\d/.test(sql)) { const o = {}; args.forEach((v, i) => { o[i + 1] = v; }); return [o]; } return args; };
const wrap = (sql, args = []) => ({ sql, args, bind(...a) { return wrap(sql, a); },
  async all() { return { results: db.prepare(sql).all(...bound(sql, args)) }; }, async first() { return db.prepare(sql).get(...bound(sql, args)) || null; },
  async run() { const r = db.prepare(sql).run(...bound(sql, args)); return { meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } }; } });
const env = { DB: { prepare: (sql) => wrap(sql), async batch(list) { db.exec('BEGIN'); try { const out = []; for (const s of list) { const st = db.prepare(s.sql); out.push(/^\s*SELECT/i.test(s.sql) ? { results: st.all(...bound(s.sql, s.args)) } : { meta: { changes: Number(st.run(...bound(s.sql, s.args)).changes) } }); } db.exec('COMMIT'); return out; } catch (e) { db.exec('ROLLBACK'); throw e; } } } };
db.prepare("INSERT INTO accounts (id, nick, nick_key, pass_hash, created_at, boxes) VALUES (1, 'Natal', 'natal', 'x', 1, 3)").run();
const qty = (item) => { const r = db.prepare('SELECT qty FROM inventory WHERE account_id = 1 AND item = ?').get(item); return r ? r.qty : 0; };
const r1 = await openBox(env, 1, NATAL_BOX_ID);
ok(r1.status === 200 && ids.has(r1.item.id) && r1.boxes === 2, 'abrir o Caixote de Natal gasta 1 caixote e entrega skin de Natal (' + (r1.item && r1.item.name) + ')');
ok(qty(r1.item.id) === 1, 'a skin de Natal entrou na mochila');
const r2 = await openBox(env, 1, NATAL_BOX_ID);
ok(r2.status === 200 && ids.has(r2.item.id), 'segunda abertura também sai do pool de Natal');
let dup = null;
for (let n = 0; n < 300 && !dup; n++) { db.prepare('UPDATE accounts SET boxes = 5 WHERE id = 1').run(); const r = await openBox(env, 1, NATAL_BOX_ID); if (r.dupe) dup = r; }
ok(dup && qty(dup.item.id) >= 2 && dup.gain === 0, 'skin de Natal repetida soma qty na mochila, igual ao caixote normal');
const r3 = await openBox(env, 1, 'naoexiste');
ok(r3.status === 400, 'coleção inválida é recusada');
db.prepare('UPDATE accounts SET boxes = 1 WHERE id = 1').run();
const r4 = await openBox(env, 1);
ok(r4.status === 200 && safraIds.has(r4.item.id), 'abrir sem coleção continua sendo o caixote normal');
const r5 = await openBox(env, 1, NATAL_BOX_ID);
ok(r5.status === 409, 'sem caixote, a abertura é recusada');

import { NATAL_FX, natalFx } from './shared/natal-fx.js';
const gunNatal = natal.filter((i) => i.gun);
ok(gunNatal.length === 53 && gunNatal.every((i) => natalFx(i.id)), 'as 53 skins de arma de Natal têm efeito de tiro/recarga');
ok(Object.keys(NATAL_FX).every((id) => gunNatal.some((i) => i.id === id)), 'nenhum efeito de Natal aponta para skin fora do Caixote de Natal');
ok(Object.values(NATAL_FX).every((f) => f.colors.length >= 3 && ['flake', 'star', 'ember', 'dot'].includes(f.shape)), 'cada efeito tem paleta e formato de partícula');
ok(!safra.some((i) => natalFx(i.id)), 'skins do caixote normal não ganharam efeito de Natal');

if (fails.length) { console.log('\n' + fails.length + ' FALHA(S)'); process.exit(1); }
console.log('\nTUDO OK');
