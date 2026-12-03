// ============================================================
//  Envio de e-mail (Resend HTTP API). Só e-mail transacional: hoje, o código de
//  "esqueci minha senha". A chave fica no segredo do Worker `RESEND_API_KEY`
//  (nunca no código). Sem a chave, ou se o Resend recusar, o envio falha em
//  silêncio e o Worker segue respondendo igual (ver auth.js).
// ============================================================
export const MAIL_FROM = 'Docão Shooter <noreply@mvalentim.dev>';
export const RESEND_URL = 'https://api.resend.com/emails';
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
  return { to, from: MAIL_FROM, subject: 'Seu código do Docão Shooter', text, html }; // código só no corpo: no assunto o Gmail trata como phishing e o teste simples chegou, o com código não
}

// true se o Resend aceitou a mensagem. Nunca lança e nunca registra o código, o endereço nem a chave.
export async function sendResetEmail(env, { to, nick, code }) {
  // o segredo colado no painel às vezes vai com aspas, espaço, quebra de linha ou "Bearer ": limpa antes de usar
  const key = typeof env.RESEND_API_KEY === 'string' ? env.RESEND_API_KEY.replace(/^[\s"']+|[\s"']+$/g, '').replace(/^Bearer\s+/i, '').trim() : '';
  if (!key) { console.error('email: RESEND_API_KEY ausente'); return false; }
  const msg = resetMessage({ to, nick, code });
  try {
    const r = await fetch(RESEND_URL, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: msg.from, to: [msg.to], subject: msg.subject, text: msg.text, html: msg.html }),
    });
    if (!r.ok) {
      let detail = '';
      try {
        const j = JSON.parse(await r.text());
        detail = String(j.name || j.message || j.error || '').slice(0, 80)
          .replace(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g, '[email]')
          .replace(/\b\d{6}\b/g, '[code]');
      } catch (e) { /* corpo não-JSON */ }
      // só o formato da chave (nunca o valor), para ver se o segredo do Worker é o certo
      const shape = `len=${key.length} re_=${key.startsWith('re_')} espaco=${/\s/.test(key)} aspas=${/["']/.test(key)}`;
      console.error('email: Resend recusou', r.status, detail, shape);
      return false;
    }
    console.log('email: Resend aceitou', r.status);
    return true;
  } catch (e) { console.error('email: falha ao chamar o Resend'); return false; }
}
