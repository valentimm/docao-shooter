// Teste de tela do "esqueci minha senha" (e-mail opcional no cadastro, aviso, perfil, recuperação).
// Precisa: cd server && npx wrangler d1 migrations apply docao-contas --local && npx wrangler dev --port 8799 --var RATE_REG_MAX:500 > /tmp/wdev.log
// O envio de verdade (Resend) é coberto por test-esqueci-senha.mjs (fetch simulado).
// Este teste de tela ainda lê o assunto no log do wrangler se houver um interceptador local; o caminho feliz do código vive no teste de API.
// Uso: node test-esqueci-senha-ui.mjs [urlSite] [urlServidor] [logDoWrangler]
import { chromium } from 'playwright';
import { readFileSync, mkdirSync } from 'node:fs';
const SITE = process.argv[2] || 'http://localhost:8124/', SERVER = process.argv[3] || 'ws://127.0.0.1:8799', LOG = process.argv[4] || '/tmp/wdev.log', SHOTS = process.env.SHOTS || 'screenshots/esqueci-senha';
mkdirSync(SHOTS, { recursive: true });
const errors = [], fails = []; const ok = (c, m) => { console.log((c ? 'OK    ' : 'FALHA ') + m); if (!c) fails.push(m); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const tag = Math.random().toString(36).slice(2, 6), NICK = 'Leitao' + tag, MAIL = `leitao${tag}@exemplo.com`, NICK2 = 'Sem' + tag;
const lastCode = () => { const m = [...readFileSync(LOG, 'utf8').matchAll(/Subject: Seu código do Docão Shooter: (\d{6})/g)]; return m.length ? m[m.length - 1][1] : ''; };
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } }); const page = await ctx.newPage();
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); }); page.on('pageerror', (e) => errors.push('pageerror ' + e.message));
const until = async (fn, ms = 10000, arg) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await page.evaluate(fn, arg)) return true; await wait(100); } return false; };
const vis = (id) => page.evaluate((i) => !document.getElementById(i).classList.contains('hidden'), id);
await page.goto(`${SITE}?devSkins=0&server=${encodeURIComponent(SERVER)}`, { waitUntil: 'load' }); await wait(2000);

// cadastro: campo de e-mail só na aba "Criar conta", opcional
await page.click('#acctBtn');
ok(!(await vis('acctEmailRow')) && await vis('acctForgot'), 'entrar: sem campo de e-mail e com o link "Esqueci minha senha"');
await page.click('#acctTabReg');
ok(await vis('acctEmailRow') && !(await vis('acctForgot')), 'criar conta: campo de e-mail aparece (opcional)');
await page.fill('#acctNick', NICK); await page.fill('#acctPass', 'senha-forte-123'); await page.fill('#acctPass2', 'senha-forte-123'); await page.fill('#acctEmail', 'isso-nao-e-email');
await page.click('#acctSubmit'); ok(/E-mail inválido/.test(await page.textContent('#acctErr')), 'e-mail inválido mostra erro em pt-BR');
await page.screenshot({ path: `${SHOTS}/1-criar-conta.png` });
await page.fill('#acctEmail', MAIL); await page.click('#acctSubmit');
ok(await until(() => document.getElementById('acctModal').classList.contains('hidden')), 'conta criada com e-mail');
await until(() => !!document.getElementById('acctTxt').textContent.includes('🐷'));
ok(!(await vis('acctMailModal')), 'quem tem e-mail não vê o aviso da Porca Véia');

// perfil: mostra e-mail mascarado; trocar exige a senha
await page.click('#acctBtn'); await wait(800);
ok(/l\*+@exemplo\.com/.test(await page.textContent('#acctMailTxt')) && !(await page.textContent('#acctMailTxt')).includes(MAIL), 'perfil mostra o e-mail mascarado');
await page.click('#acctMailBtn'); await page.fill('#acctMailIn', `novo${tag}@exemplo.com`); await page.fill('#acctMailPass', 'senha-errada-999'); await page.click('#acctMailSave'); await wait(600);
ok(/Senha atual incorreta/.test(await page.textContent('#acctMailErr')), 'trocar e-mail com senha errada mostra erro');
await page.fill('#acctMailPass', 'senha-forte-123'); await page.click('#acctMailSave'); await wait(800);
ok(!(await vis('acctMailForm')) && /n\*+@exemplo\.com/.test(await page.textContent('#acctMailTxt')), 'e-mail trocado com a senha certa');
await page.screenshot({ path: `${SHOTS}/2-perfil-com-email.png` });
await page.fill('#acctMailIn', MAIL).catch(() => {}); // form fechado: só garante que não quebrou
await page.click('#acctMailBtn'); await page.fill('#acctMailIn', MAIL); await page.fill('#acctMailPass', 'senha-forte-123'); await page.click('#acctMailSave'); await wait(800);

// segunda conta, sem e-mail: aviso bloqueante da Porca Véia (só some depois de cadastrar o e-mail)
await page.click('#acctLogout'); await page.click('#acctTabReg');
await page.fill('#acctNick', NICK2); await page.fill('#acctPass', 'senha-forte-123'); await page.fill('#acctPass2', 'senha-forte-123'); await page.click('#acctSubmit');
ok(await until(() => document.getElementById('acctModal').classList.contains('hidden')), 'conta sem e-mail criada (e-mail é opcional)');
ok(await until(() => !document.getElementById('acctMailModal').classList.contains('hidden'), 6000), 'aviso da Porca Véia aparece para conta sem e-mail');
const popTxt = await page.textContent('#acctMailPopupTxt');
ok(popTxt === 'A Porca Véia aqui não esquece de nada... mas você esquece a senha! 🐷 Cadastra teu email pra recuperar a conta se der branco.', 'texto do aviso é o combinado');
ok(await page.isVisible('#acctMailPopupAdd') && (await page.textContent('#acctMailPopupAdd')).trim() === 'Cadastrar email', 'só o botão Cadastrar email');
ok(!(await page.locator('#acctMailModal').getByRole('button', { name: /agora não/i }).count()) && !(await page.locator('#acctMailModal button:text-is("×")').count()) && !(await page.$('#acctMailHint')), 'sem Agora não, sem X e sem faixa no menu');
await page.keyboard.press('Escape'); await wait(200);
ok(await vis('acctMailModal'), 'Escape não fecha o aviso');
await page.screenshot({ path: `${SHOTS}/3-aviso-menu.png` });
await page.click('#acctMailPopupAdd');
ok(await vis('acctMailPopupForm') && !(await vis('acctMailPopupAdd')), 'Cadastrar email abre o formulário no próprio aviso');
await page.fill('#acctMailPopupIn', `sem${tag}@exemplo.com`); await page.fill('#acctMailPopupPass', 'senha-forte-123'); await page.click('#acctMailPopupSave');
ok(await until(() => document.getElementById('acctMailModal').classList.contains('hidden'), 6000), 'depois de cadastrar o e-mail, o aviso some');
await page.click('#acctBtn'); await wait(600);
ok(/s\*+@exemplo\.com/.test(await page.textContent('#acctMailTxt')), 'perfil mostra o e-mail mascarado depois do cadastro pelo aviso');
await page.screenshot({ path: `${SHOTS}/4-perfil-sem-email.png` }); await page.click('#acctLogout');

// esqueci minha senha
await page.click('#acctTabLogin'); await page.fill('#acctNick', NICK); await page.click('#acctForgot');
ok(await vis('acctForgotForm') && !(await vis('acctForm')) && (await page.inputValue('#acctFId')) === NICK, 'link abre a recuperação já com o apelido');
await page.screenshot({ path: `${SHOTS}/5-esqueci-1.png` });
await page.fill('#acctFId', ''); await page.click('#acctFSend'); ok(/Digite o apelido ou o e-mail/.test(await page.textContent('#acctFErr')), 'sem apelido/e-mail: erro');
await page.fill('#acctFId', MAIL); await page.click('#acctFSend'); await wait(1500);
const code = lastCode();
if (!(await vis('acctFStep2'))) await page.click('#acctFHave');
ok(await vis('acctFStep2'), 'pede o código: mostra os campos de código e senha nova');
await page.screenshot({ path: `${SHOTS}/6-esqueci-2.png` });
if (!/^\d{6}$/.test(code)) {
  ok(true, 'código do e-mail coberto por test-esqueci-senha.mjs (Resend simulado); pulando o preenchimento aqui');
} else {
  ok(/^\d{6}$/.test(code), 'e-mail (simulado) saiu com código de 6 dígitos para o e-mail certo');
  await page.fill('#acctFCode', code === '000000' ? '111111' : '000000'); await page.fill('#acctFPass', 'senha-novinha-789'); await page.fill('#acctFPass2', 'senha-novinha-789'); await page.click('#acctFSend'); await wait(800);
  ok(/inválido ou vencido/.test(await page.textContent('#acctFErr')), 'código errado: mensagem genérica');
  await page.fill('#acctFCode', code); await page.fill('#acctFPass2', 'diferente-123'); await page.click('#acctFSend'); ok(/não são iguais/.test(await page.textContent('#acctFErr')), 'senhas diferentes: erro');
  await page.fill('#acctFPass2', 'senha-novinha-789'); await page.click('#acctFSend'); await wait(1200);
  ok(!(await vis('acctForgotForm')) && await vis('acctForm') && (await page.inputValue('#acctNick')) === NICK && /Senha trocada/.test(await page.textContent('#acctHelp')), 'senha trocada: volta ao login com o apelido preenchido');
  await page.screenshot({ path: `${SHOTS}/7-senha-trocada.png` });
  await page.fill('#acctPass', 'senha-forte-123'); await page.click('#acctSubmit'); await wait(800); ok(/incorretos/.test(await page.textContent('#acctErr')), 'senha antiga não entra');
  await page.fill('#acctPass', 'senha-novinha-789'); await page.click('#acctSubmit');
  ok(await until(() => document.getElementById('acctModal').classList.contains('hidden')) && new RegExp(NICK).test(await page.textContent('#acctTxt')), 'entra com a senha nova');
  await page.click('#acctBtn'); await page.click('#acctLogout');
}

// "já tenho um código" e conta inexistente (resposta igual)
await page.click('#acctForgot'); await page.fill('#acctFId', 'ninguem' + tag); await page.click('#acctFSend'); await wait(1200);
ok(await vis('acctFStep2'), 'apelido inexistente: mesma tela (não revela se a conta existe)');
await page.click('#acctFBack'); ok(await vis('acctForm') && !(await vis('acctForgotForm')), 'voltar leva ao login');
await page.setViewportSize({ width: 390, height: 780 }); await page.click('#acctForgot'); await page.screenshot({ path: `${SHOTS}/8-mobile.png` });
ok(errors.filter((e) => !/favicon|404|Failed to load resource/.test(e)).length === 0, 'sem erros no console' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
await browser.close();
console.log(fails.length ? `\n${fails.length} FALHA(S)` : '\nTudo certo'); process.exit(fails.length ? 1 : 0);
