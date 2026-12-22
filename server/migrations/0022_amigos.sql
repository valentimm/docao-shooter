-- Docão Shooter: amigos, presença online, convites e party (Cloudflare D1).
-- O Worker também garante estas tabelas com CREATE TABLE IF NOT EXISTS (idempotente).

CREATE TABLE IF NOT EXISTS friendships (
  a_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  b_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  status TEXT NOT NULL, -- 'pending' | 'accepted'
  requested_by INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (a_id, b_id)
);
CREATE INDEX IF NOT EXISTS idx_friendships_a ON friendships(a_id, status);
CREATE INDEX IF NOT EXISTS idx_friendships_b ON friendships(b_id, status);

CREATE TABLE IF NOT EXISTS presence (
  account_id INTEGER PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,
  last_seen INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'menu', -- 'menu' | 'lobby' | 'playing'
  room_code TEXT,
  mode TEXT
);

CREATE TABLE IF NOT EXISTS parties (
  id TEXT PRIMARY KEY,
  leader_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  room_code TEXT,
  mode TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS party_members (
  party_id TEXT NOT NULL REFERENCES parties(id) ON DELETE CASCADE,
  account_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  joined_at INTEGER NOT NULL,
  PRIMARY KEY (party_id, account_id)
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_party_members_acct ON party_members(account_id);

CREATE TABLE IF NOT EXISTS friend_invites (
  id TEXT PRIMARY KEY,
  from_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  to_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  kind TEXT NOT NULL, -- 'match' | 'party'
  room_code TEXT,
  mode TEXT,
  party_id TEXT,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending' | 'accepted' | 'declined'
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_friend_invites_to ON friend_invites(to_id, status, expires_at);
