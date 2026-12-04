-- Passe de Batalha (Temporada 1: Ano do Porco). Só acrescenta tabelas: não mexe em conta, mochila nem skin.
-- NÃO aplicar em produção sem aval. Aplicar no D1 ANTES do deploy do Worker novo.
-- Sem estas tabelas o Worker segue normal: o passe só não aparece (o /api/me manda pass: null).
-- 0017 é a promo Valeu, Paulo (PR aberto) e 0018 é o e-mail; por isso este passo é 0019.
CREATE TABLE IF NOT EXISTS battle_pass (
  account_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  season TEXT NOT NULL,
  xp INTEGER NOT NULL DEFAULT 0,          -- XP total da temporada (só o servidor soma)
  xp_day INTEGER NOT NULL DEFAULT 0,      -- dia de Brasília da contagem abaixo
  xp_today INTEGER NOT NULL DEFAULT 0,    -- XP de partida/Pistoleiro nesse dia (teto diário)
  login_day INTEGER NOT NULL DEFAULT 0,   -- dia de Brasília em que o XP de entrada já foi dado
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (account_id, season)
);
-- Um nível resgatado = uma linha. A chave primária barra resgate em dobro; tok amarra a entrega ao mesmo pedido.
CREATE TABLE IF NOT EXISTS battle_pass_claims (
  account_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  season TEXT NOT NULL,
  level INTEGER NOT NULL,
  tok TEXT NOT NULL,
  claimed_at INTEGER NOT NULL,
  PRIMARY KEY (account_id, season, level)
);
