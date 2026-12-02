// Teste do "esqueci minha senha" SEM rede: D1 simulado com node:sqlite (migrações reais) e Resend HTTP API simulada (fetch).
// Uso: node test-esqueci-senha.mjs
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync } from 'node:fs';
import { handleAccountRoute } from './server/src/auth.js';
import { resetMessage } from './server/src/email.js';
import { cleanEmail, emailError, maskEmail } from './shared/email.js';

const fails = []; const ok = (c, m) => { console.log((c ? 'OK    ' : 'FALHA ') + m); if (!c) fails.push(m); };
// ---- D1 de mentira em cima do node:sqlite ----
const sqlite = new DatabaseSync(':memory:'); sqlite.exec('PRAGMA foreign_keys = ON');
for (const f of readdirSync('server/migrations').sort()) sqlite.exec(readFileSync('server/migrations/' + f, 'utf8'));
const stmt = (sql, args = []) => ({
  bind: (...a) => stmt(sql, a),
  run: async () => { const r = sqlite.prepare(sql).run(...args); return { success: true, meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } }; },
  first: async () => sqlite.prepare(sql).get(...args) || null,
  all: async () => ({ results: sqlite.prepare(sql).all(...args) }),
  _sql: sql, _args: args,
});
const DB = { prepare: (sql) => stmt(sql), batch: async (list) => { sqlite.exec('BEGIN'); try { const out = []; for (const s of list) out.push(await s.run()); sqlite.exec('COMMIT'); return out; } catch (e) { sqlite.exec('ROLLBACK'); throw e; } } };
const sent = []; let mailFail = false;
const TEST_KEY = 're_test_not_a_real_key'; // só o teste; nunca é a chave de produção
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, opts = {}) => {
  if (String(url) !== 'https://api.resend.com/emails') return realFetch(url, opts);
  const headers = opts.headers || {};
  const auth = headers.Authorization || headers.authorization || '';
  if (auth !== 'Bearer ' + TEST_KEY) return new Response(JSON.stringify({ message: 'unauthorized' }), { status: 401 });
  if (mailFail) return new Response(JSON.stringify({ message: 'domain not verified' }), { status: 403 });
  const body = JSON.parse(opts.body);
  sent.push(body);
  return new Response(JSON.stringify({ id: 'x' + sent.length }), { status: 200 });
};
const env = { DB, RESEND_API_KEY: TEST_KEY, RATE_REG_MAX: '500' };
const json = (o, status = 200, extra = {}) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json', ...extra } });
const pending = []; const ctx = { waitUntil: (p) => pending.push(p) };
let ipN = 0;
async function call(method, path, body, token, ip = '1.1.1.' + (++ipN)) {
  const req = new Request('https://x' + path, { method, headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': ip, ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const res = await handleAccountRoute(req, env, new URL(req.url), json, ctx); await Promise.all(pending.splice(0));
  return { status: res.status, data: await res.json() };
}
const tag = Math.random().toString(36).slice(2, 6), nick = (n) => `${n}${tag}`;
const reg = (n, extra = {}) => call('POST', '/api/auth/register', { nick: n, password: 'senha-forte-123', ...extra });
const login = (n, p) => call('POST', '/api/auth/login', { nick: n, password: p });
const lastCode = () => /(\d{6})/.exec(sent[sent.length - 1].text)[1];

// ---- validação de e-mail ----
ok(emailError('ana@exemplo.com.br') === null && emailError('A.B+x@sub.dominio.io') === null, 'e-mails normais passam');
ok(['', 'ana', 'ana@', '@x.com', 'ana@x', 'a b@x.com', 'a@@x.com', 'a..b@x.com', 'a@x..com', 'a@x.c', '<a>@x.com', 'a@x.com\r\nBcc: z@z.com'].every((e) => emailError(e)), 'e-mails inválidos e com quebra de linha são recusados');
ok(cleanEmail('  Ana@Exemplo.COM ') === 'ana@exemplo.com' && maskEmail('matheus@gmail.com') === 'm******@gmail.com' && !maskEmail('ab@x.com').includes('b@'), 'limpeza e máscara');

// ---- cadastro com e sem e-mail ----
const A = nick('Ana'), B = nick('Beto'), C = nick('Cris');
let r = await reg(A, { email: 'Ana' + tag + '@Exemplo.com' }); ok(r.status === 201 && r.data.account.email.endsWith('@exemplo.com'), 'cadastro com e-mail (minúsculo, devolve mascarado)');
const tokA = r.data.token;
r = await reg(B); ok(r.status === 201 && r.data.account.email === null, 'cadastro sem e-mail continua valendo');
r = await reg(C, { email: 'ANA' + tag + '@exemplo.com' }); ok(r.status === 409, 'e-mail repetido (mesmo com outra caixa) é recusado');
r = await reg(nick('Dudu'), { email: 'nao-e-email' }); ok(r.status === 400, 'e-mail inválido no cadastro é recusado');
r = await reg(nick('Edu'), { email: 123 }); ok(r.status === 400, 'e-mail que não é texto é recusado');

// ---- pedido de código: resposta genérica ----
const msgBefore = sent.length;
const rA = await call('POST', '/api/auth/forgot', { id: A }), rMail = await call('POST', '/api/auth/forgot', { id: 'Ana' + tag + '@exemplo.com' });
const rNoMail = await call('POST', '/api/auth/forgot', { id: B }), rGhost = await call('POST', '/api/auth/forgot', { id: nick('Fantasma') }), rGhostMail = await call('POST', '/api/auth/forgot', { id: 'ninguem' + tag + '@exemplo.com' });
ok([rA, rMail, rNoMail, rGhost, rGhostMail].every((x) => x.status === 200) && new Set([rA, rMail, rNoMail, rGhost, rGhostMail].map((x) => JSON.stringify(x.data))).size === 1, 'resposta idêntica: conta com e-mail, sem e-mail, e-mail/apelido inexistentes');
ok(sent.length - msgBefore === 2 && sent.every((m) => (Array.isArray(m.to) ? m.to[0] : m.to) === 'ana' + tag + '@exemplo.com'), 'só a conta com e-mail recebeu (2 pedidos: por apelido e por e-mail)');
const m1 = sent[sent.length - 1];
ok(m1.from === 'Docão Shooter <noreply@mvalentim.dev>' && m1.subject === 'Seu código do Docão Shooter' && !/\d{6}/.test(m1.subject) && m1.text.includes(lastCode()) && m1.html.includes(lastCode()), 'e-mail: remetente, assunto sem o código, texto e html com o código');
const row = sqlite.prepare('SELECT * FROM password_resets ORDER BY id DESC LIMIT 1').get();
ok(row.code_hash.length === 64 && !JSON.stringify(row).includes(lastCode()) && row.expires_at - row.created_at === 900 && row.attempts === 0, 'só o hash fica no banco; validade 15 min');
ok(sqlite.prepare('SELECT COUNT(*) n FROM password_resets WHERE account_id = (SELECT id FROM accounts WHERE nick = ?) AND used_at IS NULL').get(A).n === 1, 'código novo invalida o anterior (só 1 ativo)');
ok(resetMessage({ to: 'a@b.co', nick: '<b>x</b>', code: '123456' }).html.includes('&lt;b&gt;x&lt;/b&gt;'), 'apelido é escapado no html do e-mail');

// ---- confirmar: erros ----
const code1 = lastCode();
const wrong = code1 === '000000' ? '111111' : '000000';
r = await call('POST', '/api/auth/reset', { id: A, code: wrong, password: 'nova-senha-456' }); ok(r.status === 400 && /inválido|vencido/.test(r.data.error), 'código errado é recusado');
const rNone = await call('POST', '/api/auth/reset', { id: nick('Fantasma'), code: wrong, password: 'nova-senha-456' });
ok(rNone.status === 400 && rNone.data.error === r.data.error, 'conta inexistente dá a MESMA mensagem');
r = await call('POST', '/api/auth/reset', { id: A, code: code1, password: 'curta' }); ok(r.status === 400 && /8 caracteres/.test(r.data.error), 'senha nova curta recusada');
ok(sqlite.prepare('SELECT attempts FROM password_resets WHERE id = ?').get(row.id).attempts === 1, 'senha curta não gasta tentativa; só o código errado gastou');
r = await call('POST', '/api/auth/reset', { id: A, code: '12ab56', password: 'nova-senha-456' }); ok(r.status === 400, 'código fora do formato recusado');

// ---- 5 tentativas ----
await call('POST', '/api/auth/forgot', { id: A, }, null, '9.9.9.9'); const code2 = lastCode(); const wrong2 = code2 === '000000' ? '111111' : '000000';
for (let i = 0; i < 5; i++) await call('POST', '/api/auth/reset', { id: A, code: wrong2, password: 'nova-senha-456' });
r = await call('POST', '/api/auth/reset', { id: A, code: code2, password: 'nova-senha-456' }); ok(r.status === 400, 'depois de 5 erros, nem o código certo vale mais');
r = await login(A, 'nova-senha-456'); ok(r.status === 401, 'a senha NÃO mudou');

// ---- expirado ----
sqlite.prepare('UPDATE password_resets SET used_at = NULL, attempts = 0, expires_at = ? WHERE account_id = (SELECT id FROM accounts WHERE nick = ?)').run(Math.floor(Date.now() / 1000) - 1, A);
r = await call('POST', '/api/auth/reset', { id: A, code: code2, password: 'nova-senha-456' }); ok(r.status === 400, 'código vencido é recusado');

// ---- limite por conta (3/h) e por IP ----
const D = nick('Duda'); await reg(D, { email: 'duda' + tag + '@exemplo.com' });
const n0 = sent.length; const rs = [];
for (let i = 0; i < 5; i++) rs.push(await call('POST', '/api/auth/forgot', { id: D }, null, '7.7.7.' + i));
ok(rs.every((x) => x.status === 200) && sent.length - n0 === 3, 'por conta: só 3 e-mails por hora, e a resposta continua igual (200)');
const rl = []; for (let i = 0; i < 7; i++) rl.push((await call('POST', '/api/auth/forgot', { id: nick('Alvo' + i) }, null, '8.8.8.8')).status);
ok(rl.slice(0, 5).every((s) => s === 200) && rl.slice(5).every((s) => s === 429), 'por IP: do 6º pedido em diante, 429');

// ---- caminho feliz: troca a senha e derruba as sessões ----
const E = nick('Edna'); r = await reg(E, { email: 'edna' + tag + '@exemplo.com' }); const t1 = r.data.token; const t2 = (await login(E, 'senha-forte-123')).data.token;
const nS = sqlite.prepare('SELECT COUNT(*) n FROM sessions WHERE account_id = (SELECT id FROM accounts WHERE nick = ?)').get(E).n;
await call('POST', '/api/auth/forgot', { id: 'edna' + tag + '@exemplo.com' }); const code3 = lastCode();
r = await call('POST', '/api/auth/reset', { id: E, code: code3, password: 'senha-novinha-789' }); ok(r.status === 200 && r.data.ok, 'código certo troca a senha');
ok(nS === 2 && sqlite.prepare('SELECT COUNT(*) n FROM sessions WHERE account_id = (SELECT id FROM accounts WHERE nick = ?)').get(E).n === 0, 'todas as sessões da conta foram invalidadas');
r = await login(E, 'senha-forte-123'); ok(r.status === 401, 'senha antiga não entra mais');
r = await login(E, 'senha-novinha-789'); ok(r.status === 200 && r.data.token, 'senha nova entra');
r = await call('POST', '/api/auth/reset', { id: E, code: code3, password: 'outra-senha-000' }); ok(r.status === 400, 'o código só vale uma vez');
ok(JSON.stringify(sqlite.prepare('SELECT pass_hash FROM accounts WHERE nick = ?').get(E)).startsWith('{"pass_hash":"pbkdf2-sha256$'), 'senha nova guardada com PBKDF2');

// ---- envio falhando não vaza nem derruba ----
mailFail = true; const F = nick('Fabi'); await reg(F, { email: 'fabi' + tag + '@exemplo.com' });
r = await call('POST', '/api/auth/forgot', { id: F }); ok(r.status === 200 && r.data.ok, 'Resend recusando: a resposta continua genérica 200');
mailFail = false; const noKey = { ...env, RESEND_API_KEY: undefined };
const req0 = new Request('https://x/api/auth/forgot', { method: 'POST', headers: { 'CF-Connecting-IP': '5.5.5.5' }, body: JSON.stringify({ id: F }) });
const res0 = await handleAccountRoute(req0, noKey, new URL(req0.url), json, ctx); await Promise.all(pending.splice(0)); ok(res0.status === 200, 'sem RESEND_API_KEY: 200 genérico, sem erro');

// ---- e-mail pelo perfil ----
const G = nick('Gabi'); r = await reg(G); const tokG = r.data.token;
r = await call('PUT', '/api/me/email', { email: 'gabi' + tag + '@exemplo.com', password: 'errada-123456' }, tokG); ok(r.status === 403, 'trocar e-mail com senha errada: 403');
r = await call('PUT', '/api/me/email', { email: 'gabi' + tag + '@exemplo.com', password: 'senha-forte-123' }, null); ok(r.status === 401, 'sem sessão: 401');
r = await call('PUT', '/api/me/email', { email: 'Gabi' + tag + '@Exemplo.com', password: 'senha-forte-123' }, tokG); ok(r.status === 200 && r.data.email.endsWith('@exemplo.com'), 'adicionar e-mail com a senha certa');
r = await call('PUT', '/api/me/email', { email: 'edna' + tag + '@exemplo.com', password: 'senha-forte-123' }, tokG); ok(r.status === 409, 'e-mail de outra conta: 409');
r = await call('PUT', '/api/me/email', { email: 'lixo', password: 'senha-forte-123' }, tokG); ok(r.status === 400, 'e-mail inválido: 400');
await call('POST', '/api/auth/forgot', { id: G }); const codeG = lastCode();
r = await call('PUT', '/api/me/email', { email: 'gabi2' + tag + '@exemplo.com', password: 'senha-forte-123' }, tokG); ok(r.status === 200, 'trocar o e-mail');
r = await call('POST', '/api/auth/reset', { id: G, code: codeG, password: 'nova-senha-456' }); ok(r.status === 400, 'código mandado ao e-mail antigo deixa de valer depois da troca');
r = await call('PUT', '/api/me/email', { email: '', password: 'senha-forte-123' }, tokG); ok(r.status === 200 && r.data.email === null, 'remover o e-mail');
let bad = 0; for (let i = 0; i < 6; i++) bad = (await call('PUT', '/api/me/email', { email: 'x@exemplo.com', password: 'errada-123456' }, tokG, '4.4.4.4')).status; ok(bad === 429, 'senha errada várias vezes no perfil: 429');

console.log(fails.length ? `\n${fails.length} FALHA(S)` : '\nTudo certo'); process.exit(fails.length ? 1 : 0);
