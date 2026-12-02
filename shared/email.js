// E-mail da conta (cliente + servidor): limpeza, validação simples e máscara para exibir.
// O e-mail é opcional e serve só para recuperar a senha.
export const EMAIL_MAX = 254;
export const RESET_CODE_LEN = 6;
export const cleanEmail = (raw) => String(raw ?? '').normalize('NFC').trim().toLowerCase();
const PART = '[^\\s@<>()\\[\\]\\\\,;:"\']';
const EMAIL_RE = new RegExp(`^${PART}+@(?:[\\p{L}\\p{N}](?:[\\p{L}\\p{N}-]*[\\p{L}\\p{N}])?\\.)+[\\p{L}]{2,}$`, 'u');
// devolve a mensagem de erro (pt-BR) ou null se o e-mail serve
export function emailError(raw) {
  const s = cleanEmail(raw);
  if (!s) return 'Digite o e-mail';
  if (s.length > EMAIL_MAX) return 'E-mail comprido demais';
  const at = s.indexOf('@');
  if (at < 1 || at > 64 || s.includes('..') || !EMAIL_RE.test(s)) return 'E-mail inválido';
  return null;
}
// "matheus@gmail.com" → "m*****@gmail.com"
export function maskEmail(raw) {
  const s = cleanEmail(raw), at = s.indexOf('@');
  if (at < 1) return '';
  return s[0] + '*'.repeat(Math.min(6, Math.max(2, at - 1))) + s.slice(at);
}
