// Persistência do token da conta: localStorage + cookie com 30 dias (Max-Age e Expires).
// O cookie não é HttpOnly de propósito: o Worker fica em outro domínio (workers.dev),
// então o JS precisa ler o token e mandar no Authorization. É o mesmo risco de XSS do localStorage.
export const AUTH_KEY = 'docao.auth';
export const AUTH_COOKIE = 'docao_auth';
export const AUTH_SNAP_KEY = 'docao.auth.account';
export const AUTH_TTL = 30 * 24 * 3600;
export const TOKEN_RE = /^[A-Za-z0-9_-]{20,64}$/;

export function isAuthToken(t) {
  return typeof t === 'string' && TOKEN_RE.test(t);
}

export function readNamedCookie(header, name) {
  if (!header) return '';
  for (const part of String(header).split(';')) {
    const i = part.indexOf('=');
    if (i < 0) continue;
    const k = part.slice(0, i).trim();
    if (k === name) return part.slice(i + 1).trim();
  }
  return '';
}

export function authCookieHeader(token, { secure = true, maxAge = AUTH_TTL, now = Date.now(), name = AUTH_COOKIE } = {}) {
  if (!token) {
    const parts = [`${name}=`, 'Path=/', 'SameSite=Lax', 'Max-Age=0', 'Expires=Thu, 01 Jan 1970 00:00:00 GMT'];
    if (secure) parts.push('Secure');
    return parts.join('; ');
  }
  const expires = new Date(now + maxAge * 1000).toUTCString();
  const parts = [`${name}=${token}`, 'Path=/', 'SameSite=Lax', `Max-Age=${maxAge}`, `Expires=${expires}`];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

export function browserStore() {
  return {
    getItem: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
    setItem: (k, v) => { try { localStorage.setItem(k, v); } catch { /* sem storage */ } },
    removeItem: (k) => { try { localStorage.removeItem(k); } catch { /* sem storage */ } },
    cookieHeader: () => { try { return document.cookie || ''; } catch { return ''; } },
    setCookie: (s) => { try { document.cookie = s; } catch { /* sem cookie */ } },
    secure: typeof location !== 'undefined' && location.protocol === 'https:',
    now: Date.now(),
  };
}

export function loadToken(store = browserStore()) {
  const ls = store.getItem(AUTH_KEY);
  const fromLs = isAuthToken(ls) ? ls : '';
  const fromCk = isAuthToken(readNamedCookie(store.cookieHeader(), AUTH_COOKIE)) ? readNamedCookie(store.cookieHeader(), AUTH_COOKIE) : '';
  const token = fromLs || fromCk;
  if (!token) return '';
  if (fromLs !== token) store.setItem(AUTH_KEY, token);
  if (fromCk !== token) store.setCookie(authCookieHeader(token, { secure: !!store.secure, now: store.now || Date.now() }));
  return token;
}

export function saveToken(token, store = browserStore()) {
  const t = isAuthToken(token) ? token : '';
  if (t) store.setItem(AUTH_KEY, t);
  else store.removeItem(AUTH_KEY);
  store.setCookie(authCookieHeader(t, { secure: !!store.secure, now: store.now || Date.now() }));
  if (!t) store.removeItem(AUTH_SNAP_KEY);
  return t;
}

export function loadAccountSnap(store = browserStore()) {
  try {
    const o = JSON.parse(store.getItem(AUTH_SNAP_KEY) || 'null');
    if (!o || typeof o !== 'object' || typeof o.nick !== 'string' || !o.nick) return null;
    return o;
  } catch {
    return null;
  }
}

export function saveAccountSnap(account, store = browserStore()) {
  if (!account || account.dev || typeof account.nick !== 'string' || !account.nick) {
    store.removeItem(AUTH_SNAP_KEY);
    return;
  }
  try { store.setItem(AUTH_SNAP_KEY, JSON.stringify(account)); } catch { /* sem storage */ }
}
