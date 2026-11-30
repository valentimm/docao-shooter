-- Fantasma do recorde do Pistoleiro, um por mapa.
-- A gravação (base64) só existe para o #1. O tempo continua em pocilga_times.
-- Aplicar no D1 antes do deploy do Worker que lê esta tabela.
-- Não apaga tempo nem conta. 0015 já separou o mapa.
CREATE TABLE IF NOT EXISTS pocilga_ghosts (
  map TEXT PRIMARY KEY,
  account_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  best_ms INTEGER NOT NULL,
  ghost TEXT NOT NULL,
  bytes INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
