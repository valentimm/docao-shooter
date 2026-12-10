-- Chaves liga/desliga do site, editáveis no banco sem novo deploy.
-- O recap do Docão Shooter (stories estilo Instagram) nasce desligado (enabled=0).
-- Para ligar:  UPDATE site_flags SET enabled = 1 WHERE flag = 'recap';
-- Para desligar de novo: UPDATE site_flags SET enabled = 0 WHERE flag = 'recap';
-- Sem esta tabela, o Worker responde desligado.
CREATE TABLE IF NOT EXISTS site_flags (
  flag TEXT PRIMARY KEY,
  enabled INTEGER NOT NULL DEFAULT 0
);

INSERT OR IGNORE INTO site_flags (flag, enabled) VALUES ('recap', 0);
