// Semeia dez fantasmas de teste na Pocilga do D1 local, um por jogador.
// Não faz nada em produção: a rota só existe com ALLOW_TEST=1.
//
//   cd server && npx wrangler dev --var ALLOW_TEST:1
//   node tools/seed-pistoleiro-ghost.mjs
//
// API=http://127.0.0.1:8787 node tools/seed-pistoleiro-ghost.mjs
const API = process.env.API || 'http://127.0.0.1:8787';
const res = await fetch(API + '/api/pocilga/ghost-seed', { method: 'POST' });
const body = await res.json().catch(() => ({}));
console.log(res.status, JSON.stringify(body, null, 2));
if (res.status === 404) {
  console.error('A rota não existe. Suba o Worker local com ALLOW_TEST=1.');
  process.exit(1);
}
if (!res.ok) process.exit(1);
