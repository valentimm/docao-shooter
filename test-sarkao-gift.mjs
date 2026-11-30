// Caixa de desculpas: +1 caixote uma vez, só para a conta SARKAO (id 13).
// Uso: node test-sarkao-gift.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { SARKAO_GIFT_ID, SARKAO_GIFT_NICK, SARKAO_GIFT_ACCOUNT_ID, SARKAO_GIFT_BOXES, SARKAO_GIFT_TEXT } from './shared/promo.js';
import { grantSarkaoGift } from './server/src/shop.js';

const fails = [];
const ok = (c, m) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + m); if (!c) fails.push(m); };
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const migs = readdirSync(new URL('./server/migrations/', import.meta.url)).filter((f) => f.endsWith('.sql')).sort();

ok(SARKAO_GIFT_ID === 'sarkao-pocilga-desculpas' && SARKAO_GIFT_NICK === 'SARKAO' && SARKAO_GIFT_ACCOUNT_ID === 13 && SARKAO_GIFT_BOXES === 1, 'a caixa é 1 caixote só para a conta SARKAO id 13');
ok(SARKAO_GIFT_TEXT.includes('Foi mal, SARKAO') && SARKAO_GIFT_TEXT.includes('Pocilga') && SARKAO_GIFT_TEXT.includes('caixa de desculpas'), 'o texto pede desculpas e entrega a caixa');

function memory() {
  const db = new DatabaseSync(':memory:');
  for (const f of migs) db.exec(read('./server/migrations/' + f));
  const bound = (sql, args) => {
    if (!args.length) return [];
    if (/\?\d/.test(sql)) { const o = {}; args.forEach((v, i) => { o[i + 1] = v; }); return [o]; }
    return args;
  };
  const wrap = (sql, args = []) => ({
    sql, args, bind(...a) { return wrap(sql, a); },
    async all() { return { results: db.prepare(sql).all(...bound(sql, args)) }; },
    async first() { return db.prepare(sql).get(...bound(sql, args)) || null; },
    async run() { const r = db.prepare(sql).run(...bound(sql, args)); return { meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } }; },
  });
  const env = { DB: { prepare: (sql) => wrap(sql), async batch(list) {
    db.exec('BEGIN');
    try {
      const out = [];
      for (const s of list) {
        const st = db.prepare(s.sql);
        if (/^\s*SELECT/i.test(s.sql)) out.push({ results: st.all(...bound(s.sql, s.args)) });
        else {
          const r = st.run(...bound(s.sql, s.args));
          out.push({ meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } });
        }
      }
      db.exec('COMMIT'); return out;
    } catch (e) { db.exec('ROLLBACK'); throw e; }
  } } };
  return { db, env };
}

const { db, env } = memory();
const add = (id, nick, boxes = 5) => db.prepare('INSERT INTO accounts (id, nick, nick_key, pass_hash, created_at, coins, boxes) VALUES (?, ?, ?, ?, 1, 0, ?)').run(id, nick, nick.toLowerCase() + '-' + id, 'x', boxes);
const boxesOf = (id) => db.prepare('SELECT boxes FROM accounts WHERE id = ?').get(id).boxes;
const claim = (id) => db.prepare('SELECT * FROM promo_claims WHERE account_id = ? AND promo_id = ?').get(id, SARKAO_GIFT_ID);

add(5, 'matheuzinhuu', 2);
add(8, 'CaptainCluck67', 3);
add(13, 'SARKAO', 5);
add(16, 'big', 1);

const other = await grantSarkaoGift(env, 5);
ok(!other.granted && boxesOf(5) === 2 && !claim(5), 'outra conta não leva a caixa nem ganha linha em promo_claims');
const cluck = await grantSarkaoGift(env, 8);
ok(!cluck.granted && boxesOf(8) === 3, 'CaptainCluck67 também não leva');

const first = await grantSarkaoGift(env, 13);
ok(first.granted && first.boxes === 1 && first.coins === 0 && first.id === SARKAO_GIFT_ID && first.text === SARKAO_GIFT_TEXT, 'SARKAO (id 13) recebe o popup e 1 caixote na primeira entrada');
ok(boxesOf(13) === 6 && claim(13) && claim(13).coins === 0, `saldo de caixotes 5→${boxesOf(13)} e uma reclamação da desculpa`);

const second = await grantSarkaoGift(env, 13);
ok(!second.granted && boxesOf(13) === 6 && db.prepare('SELECT COUNT(*) AS n FROM promo_claims WHERE promo_id = ?').get(SARKAO_GIFT_ID).n === 1, 'segunda entrada não soma outro caixote');

ok(boxesOf(5) === 2 && boxesOf(8) === 3 && boxesOf(16) === 1, 'ninguém além do SARKAO teve o saldo alterado');

db.prepare('UPDATE accounts SET nick = ? WHERE id = 13').run('outro');
const renamed = await grantSarkaoGift(env, 13);
ok(!renamed.granted, 'o id 13 sem o apelido SARKAO não leva a caixa');

console.log(fails.length ? `\n${fails.length} FALHA(S)` : '\nTUDO OK');
process.exit(fails.length ? 1 : 0);
