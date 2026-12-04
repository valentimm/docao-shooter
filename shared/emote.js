// Dança no meio da partida. O mesmo tempo vale no cliente e no servidor.
// As 3 primeiras são grátis. As outras são compradas na loja (cada uma é um item "d" de shared/closet.js).
export const FREE_DANCES = ['moonwalk', 'mewing', 'sixseven'];
// 'reverencia' é o gesto final do Passe de Batalha (nível 30): mesma regra das pagas (só quem tem o item d9 usa).
export const PAID_DANCES = ['floss', 'robot', 'chicken', 'dab', 'wiggle', 'spin', 'jamal', 'macarena', 'reverencia'];
export const DANCE_IDS = [...FREE_DANCES, ...PAID_DANCES];
export const DANCE_TIME = 3.2;
export const danceId = (id) => (DANCE_IDS.includes(id) ? id : '');
