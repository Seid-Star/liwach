CREATE EXTENSION IF NOT EXISTS citext;

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email CITEXT UNIQUE,
  phone VARCHAR(20) UNIQUE,
  username CITEXT NOT NULL UNIQUE,
  pass_hash TEXT NOT NULL,
  status VARCHAR(12) NOT NULL DEFAULT 'active'
    CHECK (status IN ('active','restricted','suspended','deactivated')),
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (email IS NOT NULL OR phone IS NOT NULL)
);

CREATE TABLE profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  full_name VARCHAR(80),
  bio VARCHAR(500),
  avatar_key TEXT,
  city VARCHAR(80),
  lang VARCHAR(5) NOT NULL DEFAULT 'en',
  privacy JSONB NOT NULL DEFAULT '{}'
);