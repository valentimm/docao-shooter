// ============================================================
//  Promoções: crédito uma vez por conta, na janela (horário de
//  Brasília). Constantes e textos do popup (cliente e servidor).
//  O crédito em si é só no Worker. A janela e o liga/desliga em
//  produção vêm de promo_config no D1. Estas constantes são o
//  fallback (e o seed) se a linha não existir.
//
//  INTEGRA: +500 Docoins e +5 caixotes.
//  VALEU, PAULO: +1 caixote, pelo Xadrez do Docão.
//  As duas podem rodar ao mesmo tempo; cada uma tem o seu
//  promo_id no banco e na tabela de reclamações.
// ============================================================

function untilLabel(expires) {
  return new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(expires));
}

// ---------- INTEGRA ----------
export const PROMO_ID = 'integra-2026-2027';
export const PROMO_NAME = 'INTEGRA';
export const PROMO_COINS = 500;
export const PROMO_BOXES = 5;
export const PROMO_CONFIG_ID = 'integra';
// Janela padrão / seed: 25/11/2026 00:00:00.000 a 29/11/2026 23:59:59.999 BRT.
// Formato ISO com offset de Brasília (-03:00), o mesmo usado no console do D1.
export const PROMO_STARTS_AT_ISO = '2026-11-25T00:00:00.000-03:00';
export const PROMO_EXPIRES_AT_ISO = '2026-11-29T23:59:59.999-03:00';
export const PROMO_STARTS_AT = Date.parse(PROMO_STARTS_AT_ISO);
export const PROMO_EXPIRES_AT = Date.parse(PROMO_EXPIRES_AT_ISO);

export const promoActive = (now = Date.now(), starts = PROMO_STARTS_AT, expires = PROMO_EXPIRES_AT) => now >= starts && now <= expires;

export const PROMO_TITLE = 'INTEGRA 🎉🐷';
export const PROMO_KICKER = 'Festa de final de ano da Cheers';
export const PROMO_CREDIT_OK = 'VALEU, INTEGRA';
export const PROMO_GUEST_OK = 'ENTRAR / CRIAR CONTA';
export const PROMO_GUEST_SKIP = 'DEIXA PRA LÁ';

// Rótulo do último dia da janela em Brasília, para o texto acompanhar a data.
export function promoUntilLabel(expires = PROMO_EXPIRES_AT) {
  return untilLabel(expires);
}

export function promoCreditText(coins = PROMO_COINS, boxes = PROMO_BOXES, expires = PROMO_EXPIRES_AT) {
  return `A Cheers chama pra festa de final de ano e o Docão abriu a comanda. Caiu ${coins} Docoins e ${boxes} caixotes na sua conta — o Integra chegou. Vale uma vez por comanda, até ${promoUntilLabel(expires)}. Corre no Brechó e abre os caixotes antes que a Porca Véia recolha o salgadinho.`;
}

export function promoGuestText(coins = PROMO_COINS, boxes = PROMO_BOXES, expires = PROMO_EXPIRES_AT) {
  return `O Integra pingou, mas a Porca Véia só deposita ${coins} Docoins e ${boxes} caixotes pra quem tem comanda. Entra ou cria a conta pra ir pra festa: até ${promoUntilLabel(expires)}.`;
}

export function promoCreditHtml(coins = PROMO_COINS, boxes = PROMO_BOXES, expires = PROMO_EXPIRES_AT) {
  return `A Cheers chama pra festa de final de ano e o Docão abriu a comanda. Caiu <b>${coins} Docoins</b> e <b>${boxes} caixotes</b> na sua conta — o Integra chegou. Vale uma vez por comanda, até ${promoUntilLabel(expires)}. Corre no Brechó e abre os caixotes antes que a Porca Véia recolha o salgadinho.`;
}

export function promoGuestHtml(coins = PROMO_COINS, boxes = PROMO_BOXES, expires = PROMO_EXPIRES_AT) {
  return `O Integra pingou, mas a Porca Véia só deposita <b>${coins} Docoins</b> e <b>${boxes} caixotes</b> pra quem tem comanda. Entra ou cria a conta pra ir pra festa: até ${promoUntilLabel(expires)}.`;
}

// ---------- VALEU, PAULO (Xadrez do Docão) ----------
export const PAULO_PROMO_ID = 'paulo-xadrez-2026';
export const PAULO_PROMO_NAME = 'VALEU, PAULO';
export const PAULO_PROMO_COINS = 0;
export const PAULO_PROMO_BOXES = 1;
export const PAULO_PROMO_CONFIG_ID = 'paulo-xadrez';
export const PAULO_PROMO_STARTS_AT_ISO = '2026-11-28T18:00:00.000-03:00';
export const PAULO_PROMO_EXPIRES_AT_ISO = '2026-12-01T23:59:59.999-03:00';
export const PAULO_PROMO_STARTS_AT = Date.parse(PAULO_PROMO_STARTS_AT_ISO);
export const PAULO_PROMO_EXPIRES_AT = Date.parse(PAULO_PROMO_EXPIRES_AT_ISO);

export const pauloPromoActive = (now = Date.now(), starts = PAULO_PROMO_STARTS_AT, expires = PAULO_PROMO_EXPIRES_AT) => now >= starts && now <= expires;

export const PAULO_PROMO_TITLE = 'VALEU, PAULO 🎉🐷';
export const PAULO_PROMO_KICKER = 'O Xadrez do Docão chegou';
export const PAULO_PROMO_CREDIT_OK = 'VALEU, PAULO';

export function pauloCreditText(coins = PAULO_PROMO_COINS, boxes = PAULO_PROMO_BOXES, expires = PAULO_PROMO_EXPIRES_AT) {
  const gift = boxes === 1 ? 'uma caixa' : `${boxes} caixas`;
  return `Valeu, Paulo! O Xadrez do Docão chegou, toma ${gift} por conta dele. Vale uma vez por comanda, até ${untilLabel(expires)}. Corre no Brechó e abre o caixote.`;
}

export function pauloGuestText(coins = PAULO_PROMO_COINS, boxes = PAULO_PROMO_BOXES, expires = PAULO_PROMO_EXPIRES_AT) {
  const gift = boxes === 1 ? 'uma caixa' : `${boxes} caixas`;
  return `Valeu, Paulo! O Xadrez do Docão chegou e tem ${gift} por conta dele, mas a Porca Véia só entrega pra quem tem comanda. Entra ou cria a conta: até ${untilLabel(expires)}.`;
}

export function pauloCreditHtml(coins = PAULO_PROMO_COINS, boxes = PAULO_PROMO_BOXES, expires = PAULO_PROMO_EXPIRES_AT) {
  const gift = boxes === 1 ? 'uma caixa' : `${boxes} caixas`;
  return `Valeu, Paulo! O Xadrez do Docão chegou, toma <b>${gift}</b> por conta dele. Vale uma vez por comanda, até ${untilLabel(expires)}. Corre no Brechó e abre o caixote.`;
}

export function pauloGuestHtml(coins = PAULO_PROMO_COINS, boxes = PAULO_PROMO_BOXES, expires = PAULO_PROMO_EXPIRES_AT) {
  const gift = boxes === 1 ? 'uma caixa' : `${boxes} caixas`;
  return `Valeu, Paulo! O Xadrez do Docão chegou e tem <b>${gift}</b> por conta dele, mas a Porca Véia só entrega pra quem tem comanda. Entra ou cria a conta: até ${untilLabel(expires)}.`;
}

export const PROMO_DEFS = [
  {
    id: PROMO_ID,
    configId: PROMO_CONFIG_ID,
    name: PROMO_NAME,
    coins: PROMO_COINS,
    boxes: PROMO_BOXES,
    startsAtIso: PROMO_STARTS_AT_ISO,
    expiresAtIso: PROMO_EXPIRES_AT_ISO,
    startsAt: PROMO_STARTS_AT,
    expiresAt: PROMO_EXPIRES_AT,
    title: PROMO_TITLE,
    kicker: PROMO_KICKER,
    creditOk: PROMO_CREDIT_OK,
    guestOk: PROMO_GUEST_OK,
    guestSkip: PROMO_GUEST_SKIP,
    creditText: promoCreditText,
    guestText: promoGuestText,
    creditHtml: promoCreditHtml,
    guestHtml: promoGuestHtml,
  },
  {
    id: PAULO_PROMO_ID,
    configId: PAULO_PROMO_CONFIG_ID,
    name: PAULO_PROMO_NAME,
    coins: PAULO_PROMO_COINS,
    boxes: PAULO_PROMO_BOXES,
    startsAtIso: PAULO_PROMO_STARTS_AT_ISO,
    expiresAtIso: PAULO_PROMO_EXPIRES_AT_ISO,
    startsAt: PAULO_PROMO_STARTS_AT,
    expiresAt: PAULO_PROMO_EXPIRES_AT,
    title: PAULO_PROMO_TITLE,
    kicker: PAULO_PROMO_KICKER,
    creditOk: PAULO_PROMO_CREDIT_OK,
    guestOk: PROMO_GUEST_OK,
    guestSkip: PROMO_GUEST_SKIP,
    creditText: pauloCreditText,
    guestText: pauloGuestText,
    creditHtml: pauloCreditHtml,
    guestHtml: pauloGuestHtml,
  },
];

export function promoDefById(id) {
  return PROMO_DEFS.find((d) => d.id === id) || PROMO_DEFS[0];
}

// Lê uma linha de promo_config. Sem linha (ou inválida): janela padrão da definição, desligada.
export function promoFromConfig(row, now = Date.now(), def = PROMO_DEFS[0]) {
  const fallback = !row;
  const startsAt = fallback ? def.startsAt : Date.parse(String(row.starts_at ?? '').trim());
  const expiresAt = fallback ? def.expiresAt : Date.parse(String(row.expires_at ?? '').trim());
  const startsOk = Number.isFinite(startsAt);
  const expiresOk = Number.isFinite(expiresAt);
  const enabled = !fallback && Number(row.enabled) === 1;
  return {
    id: def.id,
    configId: def.configId,
    name: def.name,
    coins: def.coins,
    boxes: def.boxes,
    enabled,
    startsAt: startsOk ? startsAt : def.startsAt,
    expiresAt: expiresOk ? expiresAt : def.expiresAt,
    startsAtIso: fallback || row.starts_at == null || row.starts_at === '' ? def.startsAtIso : String(row.starts_at),
    expiresAtIso: fallback || row.expires_at == null || row.expires_at === '' ? def.expiresAtIso : String(row.expires_at),
    active: enabled && startsOk && expiresOk && now >= startsAt && now <= expiresAt,
    source: fallback ? 'fallback' : 'db',
  };
}

export function publicPromo(state) {
  if (!state) state = promoFromConfig(null);
  return {
    id: state.id,
    configId: state.configId,
    name: state.name,
    coins: state.coins,
    boxes: state.boxes,
    active: !!state.active,
    enabled: !!state.enabled,
    startsAt: state.startsAt,
    expiresAt: state.expiresAt,
    startsAtIso: state.startsAtIso,
    expiresAtIso: state.expiresAtIso,
  };
}
