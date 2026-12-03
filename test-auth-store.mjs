// Persistência do token: localStorage + cookie com 30 dias, restaura de qualquer um dos dois.
import { AUTH_KEY, AUTH_COOKIE, AUTH_SNAP_KEY, AUTH_TTL, authCookieHeader, loadToken, saveToken, loadAccountSnap, saveAccountSnap, isAuthToken } from './shared/auth-store.js';

const fails = [];
const ok = (c, m) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + m); if (!c) fails.push(m); };

function mem({ secure = true, now = Date.parse('2026-12-03T13:00:00Z') } = {}) {
  const ls = new Map();
  const cookies = new Map();
  return {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null),
    setItem: (k, v) => { ls.set(k, String(v)); },
    removeItem: (k) => { ls.delete(k); },
    cookieHeader: () => [...cookies].map(([k, v]) => `${k}=${v}`).join('; '),
    setCookie: (s) => {
      const [kv, ...attrs] = s.split(';');
      const i = kv.indexOf('=');
      const k = kv.slice(0, i).trim();
      const v = kv.slice(i + 1).trim();
      const max = attrs.find((a) => /max-age=/i.test(a));
      const age = max ? parseInt(String(max).split('=')[1], 10) : 1;
      if (!v || age === 0) cookies.delete(k); else cookies.set(k, v);
    },
    secure,
    now,
    ls,
    cookies,
  };
}

const TOK = 'abcdefghijklmnopqrstuvwx_yz0123456789ABC'; // 43 chars, formato do token real
ok(isAuthToken(TOK) && !isAuthToken('curto') && !isAuthToken('tem espaço e ; demais!!!!!') && !isAuthToken(''), 'só aceita token no formato do servidor');

const header = authCookieHeader(TOK, { secure: true, now: Date.parse('2026-12-03T13:00:00Z') });
ok(header.includes(`${AUTH_COOKIE}=${TOK}`) && header.includes('Path=/') && header.includes('SameSite=Lax') && header.includes(`Max-Age=${AUTH_TTL}`) && header.includes('Expires=Sat, 02 Jan 2027 13:00:00 GMT') && header.includes('Secure') && !/HttpOnly/i.test(header), 'cookie do token dura 30 dias com Max-Age e Expires, sem HttpOnly');
ok(!authCookieHeader(TOK, { secure: false }).includes('Secure'), 'em HTTP local o cookie do token não pede Secure');
ok(authCookieHeader('', { secure: true }).includes('Max-Age=0') && authCookieHeader('').includes('Expires=Thu, 01 Jan 1970 00:00:00 GMT'), 'apagar o token manda cookie vencido');

const a = mem();
ok(saveToken(TOK, a) === TOK && a.ls.get(AUTH_KEY) === TOK && a.cookies.get(AUTH_COOKIE) === TOK, 'saveToken grava no localStorage e no cookie');
saveAccountSnap({ nick: 'matheuzinhuu', coins: 10, email: 'm***@g***.com' }, a);
ok(loadAccountSnap(a)?.nick === 'matheuzinhuu' && loadAccountSnap(a).coins === 10, 'retrato da conta fica salvo pra reabrir já logado');
saveAccountSnap({ dev: true, nick: 'DEV local' }, a);
ok(!loadAccountSnap(a), 'retrato DEV local não é persistido');

const onlyLs = mem();
onlyLs.setItem(AUTH_KEY, TOK);
ok(loadToken(onlyLs) === TOK && onlyLs.cookies.get(AUTH_COOKIE) === TOK, 'se só tem localStorage, copia pro cookie');

const onlyCk = mem();
onlyCk.cookies.set(AUTH_COOKIE, TOK);
ok(loadToken(onlyCk) === TOK && onlyCk.ls.get(AUTH_KEY) === TOK, 'se só tem cookie (storage falhou ou foi limpo), restaura o localStorage');

const both = mem();
saveToken(TOK, both);
ok(loadToken(both) === TOK, 'com os dois iguais, devolve o token');

const bad = mem();
bad.setItem(AUTH_KEY, 'nao-e-token');
bad.cookies.set(AUTH_COOKIE, 'tambem-nao');
ok(loadToken(bad) === '', 'token inválido é ignorado');

const cleared = mem();
saveToken(TOK, cleared);
saveAccountSnap({ nick: 'Porco' }, cleared);
ok(saveToken('', cleared) === '' && !cleared.ls.has(AUTH_KEY) && !cleared.cookies.has(AUTH_COOKIE) && !cleared.ls.has(AUTH_SNAP_KEY), 'sair da conta apaga storage, cookie e retrato');

if (fails.length) {
  console.log('\nFalhou: ' + fails.length);
  process.exit(1);
}
console.log('\nTudo certo: persistência do login');
