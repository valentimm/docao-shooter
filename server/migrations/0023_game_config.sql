-- Configurações globais do jogo editáveis no D1 sem novo deploy.
-- docao_default_model:
--   'legacy'    = modelo procedural atual do Docão Clássico
--   'cheers_3d' = modelo 3D GLB (docao-cheers.glb + docao-anims.glb)
-- Para ativar o modelo novo:
--   UPDATE game_config SET value = 'cheers_3d', updated_at = unixepoch() WHERE key = 'docao_default_model';
-- Para voltar pro legado:
--   UPDATE game_config SET value = 'legacy', updated_at = unixepoch() WHERE key = 'docao_default_model';
CREATE TABLE IF NOT EXISTS game_config (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

INSERT OR IGNORE INTO game_config (key, value, updated_at)
VALUES ('docao_default_model', 'legacy', unixepoch());
