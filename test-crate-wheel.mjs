import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { BOX_ID, ODDS, lootCollection, lootItems, rollWheel, wheelInputs } from './shared/lootbox.js';
import { spinWheel } from './server/src/shop.js';

const current = lootCollection();
const common = current.prizes.find(item => item.weight === 500);
const other = current.prizes.find(item => item.weight === 500 && item !== common);
const gold = current.prizes.find(item => item.weight === 2000 && item.gun === 'rifle');
const restricted = { prizes: [common], odds: ODDS };
assert.equal(wheelInputs([common.id, other.id, common.id], restricted.prizes), null);
assert.equal(rollWheel([common, common, common], () => 0.9999, restricted), common);

const db = new DatabaseSync(':memory:');
for (const file of ['0001_contas.sql', '0002_loja.sql', '0005_faca.sql', '0006_sniper.sql', '0007_caixote.sql', '0010_inventory_qty.sql']) {
  db.exec(readFileSync(new URL('./server/migrations/' + file, import.meta.url), 'utf8'));
}
const wrap = (sql, args = []) => ({ sql, args, bind(...values) { return wrap(sql, values); } });
const bindArgs = ({ sql, args }) => /\?\d/.test(sql)
  ? [Object.fromEntries(args.map((value, i) => [i + 1, value]))]
  : args;
const env = { DB: {
  prepare: wrap,
  async batch(list) {
    db.exec('BEGIN');
    try {
      const results = list.map(command => {
        const stmt = db.prepare(command.sql);
        const args = bindArgs(command);
        if (/^SELECT|\bRETURNING\b/i.test(command.sql)) return { results: stmt.all(...args) };
        return { meta: stmt.run(...args) };
      });
      db.exec('COMMIT');
      return results;
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  },
} };
db.prepare('INSERT INTO accounts (id, nick, nick_key, pass_hash, created_at, coins, boxes, guns) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
  .run(1, 'Docão', 'docao', 'hash', 0, 500, 27, JSON.stringify({ rifle: gold.id }));
const give = db.prepare('INSERT INTO inventory (account_id, item, acquired_at, qty) VALUES (1, ?, 0, ?)');
give.run(gold.id, 2);
give.run(common.id, 1);
give.run('h1', 1);
const inventory = () => db.prepare('SELECT item, qty FROM inventory WHERE account_id = 1 ORDER BY item').all();
const snapshot = inventory();
assert.equal((await spinWheel(env, 1, [gold.id, gold.id, common.id], 'outra')).status, 400);
assert.equal((await spinWheel(env, 1, [gold.id, common.id, 'h1'], BOX_ID)).status, 400);
assert.equal((await spinWheel(env, 1, [gold.id, gold.id, gold.id], BOX_ID)).status, 409);
assert.deepEqual(inventory(), snapshot);

const [a, b] = await Promise.all([
  spinWheel(env, 1, [gold.id, gold.id, common.id], BOX_ID),
  spinWheel(env, 1, [gold.id, gold.id, common.id]),
]);
assert.deepEqual([a.status, b.status].sort(), [200, 409]);
const win = [a, b].find(result => result.status === 200);
assert(win.item.weight === 2000 && lootItems().some(item => item.id === win.item.id));
assert.equal(win.guns.rifle, win.item.id === gold.id ? gold.id : undefined);
assert.equal(win.coins, 500);
assert.equal(win.boxes, 27);
assert.deepEqual(inventory().map(({item, qty}) => [item, qty]).sort(), [[win.item.id, 1], ['h1', 1]].sort());
console.log('OK: a roleta valida a coleção, debita cópias em uma transação e entrega um prêmio da própria coleção.');
