// ============================================================
//  Conta do jogador (login OPCIONAL): fala com o Worker (/api/auth, /api/me, /api/rank). Sem Three.js.
//  O token fica no navegador (localStorage 'docao.auth' e cookie 'docao_auth' por 30 dias);
//  convidado = sem token, o jogo funciona igual.
// ============================================================
import { HTTP_URL } from './config.js';
import { ITEMS, parseLook, knifeKind, sniperKind, gunKey, parseGuns, GUN_EQUIP_KEYS } from './shared/closet.js';
import { BOX_ID, lootCollection, lootItems, rollBox, rollWheel, wheelInputs } from './shared/lootbox.js';
import { MAX_LEVEL } from './shared/battlepass.js';
import { localCosmeticsEnabled } from './shared/local-dev.js';
import { loadToken, saveToken, loadAccountSnap, saveAccountSnap } from './shared/auth-store.js';

export const DEV_LOCAL = localCosmeticsEnabled(location);
const DEV_KEY = 'docao.dev.cosmetics';
function devProfile() {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(DEV_KEY) || '{}') || {}; } catch {}
  const skin = typeof saved.skin === 'string' ? saved.skin : null;
  return { dev: true, nick: 'DEV local', coins: 0, boxes: 0, skin,
    custom: parseLook(saved.custom) ? saved.custom : null,
    knife: knifeKind(saved.knife) ? saved.knife : null,
    sniper: sniperKind(saved.sniper) ? saved.sniper : null,
    guns: parseGuns(saved.guns),
  };
}
function saveDevProfile() {
  try { localStorage.setItem(DEV_KEY, JSON.stringify(account)); } catch { /* sem storage */ }
}
function equipDevSkin(field, id, valid) {
  if (id && !valid(id)) return { error: 'Skin inválida para esta arma' };
  account[field] = id || null; saveDevProfile(); emit();
  return { ok: true, [field]: account[field] };
}

let token = ''; if (!DEV_LOCAL) token = loadToken();
let account = DEV_LOCAL ? devProfile() : (token ? loadAccountSnap() : null), stats = null, items = [], earn = { today: 0, cap: 0 }, elo = null; // { nick, skin, custom, coins } · mochila · ganho · stats · elo competitivo
const subs = new Set();
const emit = () => subs.forEach((f) => { try { f(account, stats); } catch (e) { console.error(e); } });
export const getToken = () => token;
export const getAccount = () => account;
export const getStats = () => stats;
export const getElo = () => elo;
export const getItems = () => DEV_LOCAL ? ITEMS.map(item => item.id) : items.slice(); // mochila no cliente: vem do /api/me e da compra (sem polling)
// A simulação de caixotes vive só nesta aba do navegador. O Arsenal e o personalizador continuam com o catálogo DEV completo.
const DEV_CRATE_SCENARIOS = {
  mixed: { boxes: 27, include: (_item, index) => index % 5 === 0 },
  fresh: { boxes: 1, include: () => false },
  empty: { boxes: 0, include: () => false },
  complete: { boxes: 3, include: () => true },
};
function devCrateInventory(scenario) {
  const { boxes, include } = DEV_CRATE_SCENARIOS[scenario];
  return { scenario, boxes, items: lootItems().filter(include).map(item => item.id) };
}
let devCrates = DEV_LOCAL ? devCrateInventory('mixed') : null;
export function getCrateInventory() {
  if (devCrates) return { ...devCrates, items: devCrates.items.slice() };
  return { boxes: account?.boxes | 0, items: getItems() };
}
export function setDevCrateScenario(scenario) {
  if (!devCrates || !Object.hasOwn(DEV_CRATE_SCENARIOS, scenario)) return;
  devCrates = devCrateInventory(scenario);
}
export const getEarn = () => earn;
// Passe de Batalha: vem no /api/me (pass) e na resposta do resgate. null = sem conta ou passe desligado no servidor.
let pass = null;
const DEV_PASS_KEY = 'docao.dev.pass';
function devPass() { // DEV local: XP de mentira para ver a trilha (dá pra mudar com localStorage docao.dev.pass = {"xp":45000})
  let saved = {}; try { saved = JSON.parse(localStorage.getItem(DEV_PASS_KEY) || '{}') || {}; } catch {}
  const xp = Number.isFinite(saved.xp) ? saved.xp | 0 : 12450;
  const claimed = Array.isArray(saved.claimed) ? saved.claimed : [1, 2, 3, 4, 5, 6, 7, 8, 9];
  return { season: 's1', xp, level: Math.min(MAX_LEVEL, Math.floor(xp / 1000)), claimed, today: 640, dayCap: 0, active: true, dev: true };
}
export const getPass = () => (DEV_LOCAL ? devPass() : pass);
let chal = null, chalAt = 0; // desafios do dia (vêm no /api/me; o relógio do reset anda no cliente)
export const getChal = () => (chal ? { ...chal, resetIn: Math.max(0, Math.round(chal.resetIn - (Date.now() - chalAt) / 1000)) } : null);
export const onAccount = (f) => { subs.add(f); return () => subs.delete(f); };
const promoSubs = new Set();
export const onPromoGrant = (f) => { promoSubs.add(f); return () => promoSubs.delete(f); };
let promoInfo = null;
export const getPromo = () => promoInfo;
export async function loadPromo() {
  if (DEV_LOCAL) { promoInfo = null; return null; }
  const r = await api('/api/promo');
  promoInfo = r.ok && r.data && r.data.promo ? r.data.promo : null;
  return promoInfo;
}
function setToken(t) { token = saveToken(t); if (!token) saveAccountSnap(null); }
function rememberAccount() { if (account && !account.dev) saveAccountSnap(account); }

async function api(path, { method = 'GET', body, auth = false } = {}) {
  const headers = {}; if (body) headers['Content-Type'] = 'application/json'; if (auth && token) headers.Authorization = 'Bearer ' + token;
  let r; try { r = await fetch(HTTP_URL + path, { method, headers, body: body ? JSON.stringify(body) : undefined }); } catch (e) { return { ok: false, status: 0, data: { error: 'Sem conexão com o servidor' } }; }
  const data = await r.json().catch(() => ({})); return { ok: r.ok, status: r.status, data };
}
async function enter(path, nick, password, email) {
  if (DEV_LOCAL) return { account };
  const r = await api(path, { method: 'POST', body: email ? { nick, password, email } : { nick, password } });
  if (!r.ok || !r.data.token) return { error: r.data.error || 'Não deu certo. Tente de novo.' };
  setToken(r.data.token); account = r.data.account; stats = null; items = []; elo = null; rememberAccount(); emit(); refreshStats(); return { account };
}
export const register = (nick, password, email) => enter('/api/auth/register', nick, password, email); // e-mail é opcional (só serve para recuperar a senha)
export const login = (nick, password) => enter('/api/auth/login', nick, password);
// ---- esqueci minha senha / e-mail da conta ----
export async function requestReset(id) { // apelido ou e-mail; a resposta é sempre a mesma (não diz se a conta existe)
  if (DEV_LOCAL) return { error: 'Indisponível no modo DEV local' };
  const r = await api('/api/auth/forgot', { method: 'POST', body: { id } });
  return r.ok ? { ok: true, message: r.data.message || '' } : { error: r.data.error || 'Não deu certo. Tente de novo.' };
}
export async function confirmReset(id, code, password) {
  if (DEV_LOCAL) return { error: 'Indisponível no modo DEV local' };
  const r = await api('/api/auth/reset', { method: 'POST', body: { id, code, password } });
  return r.ok ? { ok: true, nick: r.data.nick } : { error: r.data.error || 'Não deu certo. Tente de novo.' };
}
export async function setEmail(email, password) { // exige a senha atual; e-mail vazio remove
  if (DEV_LOCAL) return { error: 'Indisponível no modo DEV local' };
  if (!token || !account) return { error: 'Entre na sua conta' };
  const r = await api('/api/me/email', { method: 'PUT', body: { email, password }, auth: true });
  if (r.status === 401) { dropSession(); return { error: 'Sessão expirada. Entre de novo.' }; }
  if (!r.ok) return { error: r.data.error || 'Não deu pra salvar' };
  if (account) { account.email = r.data.email || null; rememberAccount(); emit(); } return { ok: true, email: account ? account.email : null };
}
export async function logout() { if (DEV_LOCAL) return; const t = token; if (t) await api('/api/auth/logout', { method: 'POST', auth: true }); setToken(''); account = null; stats = null; items = []; elo = null; pass = null; emit(); }
export function dropSession() { if (DEV_LOCAL) return; setToken(''); account = null; stats = null; items = []; elo = null; pass = null; emit(); } // token vencido/recusado pelo servidor da sala
export async function refreshStats() {
  if (DEV_LOCAL) { emit(); return { account, items: getItems() }; }
  if (!token) return null;
  let r = await api('/api/me', { auth: true });
  // um 401 isolado (rede, Worker acordando) não pode apagar um token que ainda vale
  if (r.status === 401) { await new Promise((ok) => setTimeout(ok, 400)); r = await api('/api/me', { auth: true }); }
  if (r.status === 401) { dropSession(); return null; }
  if (r.ok) { pass = r.data.pass || null; account = r.data.account; stats = r.data.stats; elo = r.data.elo || null; items = r.data.items || []; earn = r.data.earn || earn; chal = r.data.chal || null; chalAt = Date.now(); if (r.data.promo) promoInfo = r.data.promo; rememberAccount(); emit(); const gifts = []; if (r.data.apologyGrant && r.data.apologyGrant.granted) gifts.push(r.data.apologyGrant); if (r.data.promoGrant && r.data.promoGrant.granted) gifts.push(r.data.promoGrant); gifts.forEach((g) => promoSubs.forEach((f) => { try { f(g); } catch (e) { console.error(e); } })); } return r.ok ? r.data : null;
}
export const loadMe = refreshStats;
// Resgate do passe: level = número do nível ou 'all'. O servidor confere XP e se já foi resgatado, e entrega o prêmio.
export async function claimPass(level) {
  if (DEV_LOCAL) {
    const p = devPass(), have = new Set(p.claimed);
    const want = level === 'all' ? Array.from({ length: p.level }, (_, i) => i + 1).filter((n) => !have.has(n)) : [level | 0];
    if (!want.length || want.some((n) => n > p.level || have.has(n))) return { error: 'Nada novo para resgatar' };
    try { localStorage.setItem(DEV_PASS_KEY, JSON.stringify({ xp: p.xp, claimed: [...have, ...want] })); } catch {}
    emit(); return { ok: true, granted: want };
  }
  if (!token || !account) return { error: 'Entre na sua conta para resgatar' };
  const r = await api('/api/pass/claim', { method: 'POST', body: level === 'all' ? { all: true } : { level: level | 0 }, auth: true });
  if (r.status === 401) { dropSession(); return { error: 'Sessão expirada. Entre de novo.' }; }
  if (!r.ok) return { error: r.data.error || 'Não deu pra resgatar' };
  for (const id of r.data.items || []) if (!items.includes(id)) items.push(id);
  account.coins = r.data.coins | 0; account.boxes = r.data.boxes | 0; if (r.data.pass) pass = r.data.pass;
  rememberAccount(); emit();
  return { ok: true, granted: r.data.granted || [], rewards: r.data.rewards || [] };
} // no começo: confere o token guardado (se vencer, volta a convidado)
let skinTimer = 0, skinWant = '';
export function saveSkin(skin) { // pula de skin em skin sem gravar a cada clique: espera 700 ms parado (menos escrita no D1)
  if (DEV_LOCAL) { account.skin = skin; if (parseLook(skin)) account.custom = skin; saveDevProfile(); return; }
  if (!token || !account || account.skin === skin) return; skinWant = skin; clearTimeout(skinTimer);
  skinTimer = setTimeout(async () => {
    const want = skinWant; if (!token || !account || account.skin === want) return;
    const r = await api('/api/me/skin', { method: 'PUT', body: { skin: want }, auth: true });
    if (r.ok && account) { account.skin = want; if (want.startsWith('x1.')) account.custom = want; } else if (r.status === 401) dropSession();
  }, 700);
}
export async function equipLook(code) { // visual personalizado: imediato, com resposta (o servidor confere se as partes são suas)
  if (DEV_LOCAL) {
    if (!parseLook(code)) return { error: 'Visual inválido' };
    account.skin = account.custom = code; saveDevProfile(); emit(); return { ok: true };
  }
  if (!token || !account) return { error: 'Entre na sua conta para salvar o visual' };
  clearTimeout(skinTimer);
  const r = await api('/api/me/skin', { method: 'PUT', body: { skin: code }, auth: true });
  if (r.status === 401) { dropSession(); return { error: 'Sessão expirada. Entre de novo.' }; }
  if (!r.ok) return { error: r.data.error || 'Não deu pra salvar' };
  account.skin = code; account.custom = code; emit(); return { ok: true };
}
export async function buyItem(item) { // o servidor decide: preço, saldo e se já é seu. Aqui só atualiza a tela com a resposta.
  if (!token || !account) return { error: 'Entre na sua conta para comprar' };
  const r = await api('/api/shop/buy', { method: 'POST', body: { item }, auth: true });
  if (r.status === 401) { dropSession(); return { error: 'Sessão expirada. Entre de novo.' }; }
  if (!r.ok) { if (r.status === 409 && !items.includes(item)) { items.push(item); emit(); } return { error: r.data.error || 'Não deu pra comprar' }; }
  if (!items.includes(r.data.item)) items.push(r.data.item); account.coins = r.data.coins; emit(); return { ok: true, coins: r.data.coins };
}
export async function equipKnife(id) { // '' volta pra faca de churrasqueiro.
  if (DEV_LOCAL) return equipDevSkin('knife', id, knifeKind);
  if (!token || !account) return { error: 'Entre na sua conta para equipar' };
  const r = await api('/api/me/knife', { method: 'PUT', body: { knife: id || '' }, auth: true });
  if (r.status === 401) { dropSession(); return { error: 'Sessão expirada. Entre de novo.' }; }
  if (!r.ok) return { error: r.data.error || 'Não deu pra equipar' };
  account.knife = r.data.knife || null; emit(); return { ok: true, knife: account.knife };
}
export async function equipSniper(id) {
  if (DEV_LOCAL) return equipDevSkin('sniper', id, sniperKind);
  if (!token || !account) return { error: 'Entre na sua conta para equipar' };
  const r = await api('/api/me/sniper', { method: 'PUT', body: { sniper: id || '' }, auth: true });
  if (r.status === 401) { dropSession(); return { error: 'Sessão expirada. Entre de novo.' }; }
  if (!r.ok) return { error: r.data.error || 'Não deu pra equipar' };
  account.sniper = r.data.sniper || null; emit(); return { ok: true, sniper: account.sniper };
}
export async function equipGun(key, id) {
  if (DEV_LOCAL) {
    if (!GUN_EQUIP_KEYS.includes(key) || (id && gunKey(id) !== key)) return { error: 'Skin inválida para esta arma' };
    account.guns = { ...account.guns }; if (id) account.guns[key] = id; else delete account.guns[key];
    saveDevProfile(); emit(); return { ok: true, guns: account.guns };
  }
  if (!token || !account) return { error: 'Entre na sua conta para equipar' };
  const r = await api('/api/me/gun', { method: 'PUT', body: { key, item: id || '' }, auth: true });
  if (r.status === 401) { dropSession(); return { error: 'Sessão expirada. Entre de novo.' }; }
  if (!r.ok) return { error: r.data.error || 'Não deu pra equipar' };
  account.guns = r.data.guns || {}; emit(); return { ok: true, guns: account.guns };
}
export async function openBox(collectionId = BOX_ID) {
  const collection = lootCollection(collectionId);
  if (!collection) return { error: 'Coleção de caixote inválida' };
  if (devCrates) {
    if (devCrates.boxes < 1) return { error: 'Você não tem caixote para abrir' };
    const item = rollBox(Math.random, collection);
    const dupe = devCrates.items.includes(item.id);
    devCrates.boxes--;
    devCrates.items.push(item.id);
    return { ok: true, item, dupe, coins: account.coins, gain: 0, boxes: devCrates.boxes };
  }
  if (!token || !account) return { error: 'Entre na sua conta para abrir o caixote' };
  const r = await api('/api/lootbox/open', { method: 'POST', body: { collection: collectionId }, auth: true });
  if (r.status === 401) { dropSession(); return { error: 'Sessão expirada. Entre de novo.' }; }
  if (!r.ok) return { error: r.data.error || 'Não deu pra abrir' };
  if (r.data.item) items.push(r.data.item.id);
  account.coins = r.data.coins | 0; account.boxes = r.data.boxes | 0; emit();
  return { ok: true, dupe: !!r.data.dupe, item: r.data.item, coins: account.coins, gain: r.data.gain | 0, boxes: account.boxes };
}
export async function buyBox() {
  if (!token || !account) return { error: 'Entre na sua conta para comprar o caixote' };
  const r = await api('/api/lootbox/buy', { method: 'POST', auth: true });
  if (r.status === 401) { dropSession(); return { error: 'Sessão expirada. Entre de novo.' }; }
  if (!r.ok) {
    if (r.status === 409) account.boxBought = true;
    emit();
    return { error: r.data.error || 'Não deu pra comprar o caixote' };
  }
  account.coins = r.data.coins | 0; account.boxes = r.data.boxes | 0; account.boxBought = true; emit();
  return { ok: true, coins: account.coins, boxes: account.boxes };
}
export async function spinWheel(ids, collectionId = BOX_ID) {
  if (devCrates) {
    const collection = lootCollection(collectionId);
    const picked = collection && wheelInputs(ids, collection.prizes);
    if (!picked) return { error: 'Escolha 3 skins desta coleção' };
    const remaining = devCrates.items.slice();
    for (const id of ids) {
      const index = remaining.indexOf(id);
      if (index < 0) return { error: 'Uma dessas skins não está na mochila' };
      remaining.splice(index, 1);
    }
    const item = rollWheel(picked, Math.random, collection);
    if (!item) return { error: 'A roleta veio vazia' };
    const dupe = remaining.includes(item.id) && !ids.includes(item.id);
    devCrates.items = [...remaining, item.id];
    return { ok: true, item, dupe, spent: ids };
  }
  if (!token || !account) return { error: 'Entre na sua conta para girar a roleta' };
  const r = await api('/api/lootbox/wheel', { method: 'POST', body: { items: ids, collection: collectionId }, auth: true });
  if (r.status === 401) { dropSession(); return { error: 'Sessão expirada. Entre de novo.' }; }
  if (!r.ok) return { error: r.data.error || 'Não deu pra girar' };
  const spent = Array.isArray(r.data.spent) ? r.data.spent : [];
  for (const sid of spent) { const i = items.indexOf(sid); if (i >= 0) items.splice(i, 1); }
  if (r.data.item) items.push(r.data.item.id);
  account.coins = r.data.coins | 0;
  account.knife = r.data.knife || null;
  account.sniper = r.data.sniper || null;
  account.guns = r.data.guns || {};
  emit();
  return { ok: true, dupe: !!r.data.dupe, item: r.data.item, coins: account.coins, gain: r.data.gain | 0, spent, knife: account.knife, sniper: account.sniper, guns: account.guns };
}
export async function loadPitRank(limit = 10, map) {
  const n = Math.max(1, Math.min(20, limit | 0 || 10));
  const q = map ? `&map=${encodeURIComponent(map)}` : '';
  const r = await api(`/api/pocilga/rank?limit=${n}${q}`, { auth: !!token });
  return r.ok ? r.data : null;
}
export async function loadPitGhost(map, id) {
  const q = new URLSearchParams();
  if (map) q.set('map', map);
  if (id) q.set('id', id);
  const r = await api(`/api/pocilga/ghost?${q}`);
  return r.ok ? r.data : null;
}
export async function submitPit(events, map, ghost) {
  if (!token || !account) return { ok: false, guest: true };
  const body = { events };
  if (map) body.map = map;
  if (typeof ghost === 'string' && ghost) body.ghost = ghost;
  const r = await api('/api/pocilga/run', { method: 'POST', body, auth: true });
  if (r.status === 401) return { ok: false, error: 'Sessão expirada. Entre de novo.' };
  return { ok: r.ok, status: r.status, ...(r.data || {}) };
}
export async function loadRank(mode = 'all', sort = 'kills') {
  const r = await api(`/api/rank?mode=${encodeURIComponent(mode)}&sort=${encodeURIComponent(sort)}&limit=20`);
  return r.ok ? r.data.rows || [] : null;
}
export async function loadEloRank(mode = 'comp', limit = 20) {
  const r = await api(`/api/elo?mode=${encodeURIComponent(mode)}&limit=${encodeURIComponent(limit)}`);
  return r.ok ? r.data.rows || [] : null;
}
