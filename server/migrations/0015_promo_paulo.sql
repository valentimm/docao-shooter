-- Valeu, Paulo: 1 caixote por conta, agradecendo o Xadrez do Docão.
-- NÃO aplicar em produção sem aval. Datas em ISO 8601 com fuso de Brasília (-03:00).
-- A promo só vale com enabled=1 e o relógio entre starts_at e expires_at.
-- A linha 'paulo-xadrez' nasce desligada (enabled=0). Matheus ajusta o início e liga quando quiser.
-- Sem esta linha, o Worker cai nos valores padrão de shared/promo.js, mas desligado (não credita).
-- A tabela promo_config já existe na 0014; esta migração só acrescenta a nova linha.
INSERT OR IGNORE INTO promo_config (promo_id, enabled, starts_at, expires_at)
VALUES (
  'paulo-xadrez',
  0,
  '2026-11-28T18:00:00.000-03:00',
  '2026-12-01T23:59:59.999-03:00'
);
