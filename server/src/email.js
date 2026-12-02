// ============================================================
//  Envio de e-mail (Cloudflare Email Service, binding `send_email` chamado EMAIL no wrangler.jsonc).
//  Só e-mail transacional: hoje, o código de "esqueci minha senha". Sem o binding (ou sem o domínio
//  liberado no painel) o envio falha em silêncio e o Worker segue respondendo igual (ver auth.js).
// ============================================================
export const MAIL_FROM = { email: 'noreply@mvalentim.dev', name: 'Docão Shooter' };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function resetMessage({ to, nick, code, minutes = 15 }) {
  const text = [
    `Olá, ${nick}!`,
    '',
    `Seu código para criar uma nova senha no Docão Shooter é: ${code}`,
    '',
    `Ele vale por ${minutes} minutos e só funciona uma vez.`,
    'Se não foi você que pediu, ignore este e-mail: sua senha continua a mesma.',
    '',
    '— Docão Shooter',
  ].join('\n');
  const html = `<!doctype html><html lang="pt-BR"><body style="margin:0;padding:24px;background:#f3e7c9;font-family:Arial,Helvetica,sans-serif;color:#203e35">
<div style="max-width:420px;margin:0 auto;background:#fff8e1;border:3px solid #203e35;border-radius:6px;padding:22px">
<h2 style="margin:0 0 12px;font-size:20px">Docão Shooter 🐷</h2>
<p style="margin:0 0 12px;font-size:15px">Olá, <b>${esc(nick)}</b>! Seu código para criar uma nova senha é:</p>
<p style="margin:0 0 14px;text-align:center;font-size:34px;font-weight:bold;letter-spacing:8px;color:#a52e26">${esc(code)}</p>
<p style="margin:0 0 8px;font-size:13px">Ele vale por ${minutes} minutos e só funciona uma vez.</p>
<p style="margin:0;font-size:13px;color:#5b4a2c">Se não foi você que pediu, ignore este e-mail: sua senha continua a mesma.</p>
</div></body></html>`;
  return { to, from: MAIL_FROM, subject: `Seu código do Docão Shooter: ${code}`, text, html };
}

// true se o Email Service aceitou a mensagem. Nunca lança e nunca registra o código nem o endereço.
export async function sendResetEmail(env, { to, nick, code }) {
  if (!env.EMAIL || typeof env.EMAIL.send !== 'function') { console.error('email: binding EMAIL ausente'); return false; }
  try { await env.EMAIL.send(resetMessage({ to, nick, code })); return true; }
  catch (e) { console.error('email', (e && e.code) || '', e && e.message); return false; }
}
