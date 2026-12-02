-- Docão Shooter: e-mail opcional na conta + códigos de "esqueci minha senha".
-- O e-mail é guardado em minúsculas; o índice único ignora caixa e só vale quando há e-mail.
ALTER TABLE accounts ADD COLUMN email TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_accounts_email ON accounts (lower(email)) WHERE email IS NOT NULL;
-- Código de 6 dígitos: só o hash fica no banco. Vale 15 min e 5 tentativas; used_at marca o que já foi gasto ou substituído.
CREATE TABLE IF NOT EXISTS password_resets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  account_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  code_hash TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  used_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_password_resets_account ON password_resets (account_id, used_at);
CREATE INDEX IF NOT EXISTS idx_password_resets_expires ON password_resets (expires_at);
