-- Fantasma do Pistoleiro: uma gravação por jogador e por mapa, só de quem está no top.
-- O tempo continua em pocilga_times. Esta migração ainda não foi aplicada em produção.
-- Se um D1 local já criou a versão antiga (map como chave única), apague pocilga_ghosts e aplique de novo.
CREATE TABLE IF NOT EXISTS pocilga_ghosts (
  map TEXT NOT NULL,
  account_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  best_ms INTEGER NOT NULL,
  ghost TEXT NOT NULL,
  bytes INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (map, account_id)
);
CREATE INDEX IF NOT EXISTS idx_pocilga_ghosts_map_best ON pocilga_ghosts(map, best_ms);
