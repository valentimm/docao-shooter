-- Missão Global · 1.000 abates online (18/12/2026): contador compartilhado por todos os jogadores + entrega única da recompensa por conta.
-- O Worker também cria estas tabelas sozinho (CREATE TABLE IF NOT EXISTS) se esta migração ainda não tiver sido aplicada.
CREATE TABLE IF NOT EXISTS global_missions (
  id TEXT PRIMARY KEY,
  kills INTEGER NOT NULL DEFAULT 0,     -- abates de players e bots feitos por jogadores em salas online (sem Treino)
  goal INTEGER NOT NULL,
  done_at INTEGER,                     -- quando bateu a meta
  updated_at INTEGER NOT NULL
);
-- Uma linha por conta que recebeu a recompensa. A chave primária barra entrega em dobro.
CREATE TABLE IF NOT EXISTS global_mission_claims (
  mission TEXT NOT NULL,
  account_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  xp INTEGER NOT NULL,
  claimed_at INTEGER NOT NULL,
  tok TEXT NOT NULL,                      -- amarra a entrega do XP ao mesmo pedido
  PRIMARY KEY (mission, account_id)
);
INSERT OR IGNORE INTO global_missions (id, kills, goal, updated_at) VALUES ('kills1000', 0, 1000, 0);
