-- =====================================================================
-- Store Rating Application - Database Schema (PostgreSQL)
-- =====================================================================
-- Design notes:
--   * Single unified `users` table with a `role` enum -> simplest RBAC
--     model that satisfies "single unified authentication system".
--   * `stores` table has an optional `owner_id` FK back to users, so a
--     Store Owner's dashboard can be derived with a simple join.
--   * `ratings` table enforces ONE rating per (user, store) pair via a
--     UNIQUE constraint -> "submit or modify" maps directly to an
--     UPSERT (INSERT ... ON CONFLICT DO UPDATE).
--   * ON DELETE CASCADE on ratings so deleting a user/store cleans up
--     dependent rating rows automatically (referential integrity).
--   * Indexes added on all columns used for searching/filtering/sorting
--     (name, email, address, role, store_id, user_id).
-- =====================================================================

DROP TABLE IF EXISTS ratings CASCADE;
DROP TABLE IF EXISTS stores CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TYPE IF EXISTS user_role;

CREATE TYPE user_role AS ENUM ('ADMIN', 'NORMAL_USER', 'STORE_OWNER');

-- ---------------------------------------------------------------------
-- USERS  (unified table for all three roles)
-- ---------------------------------------------------------------------
CREATE TABLE users (
    id              SERIAL PRIMARY KEY,
    name            VARCHAR(60)  NOT NULL CHECK (char_length(name) >= 20 AND char_length(name) <= 60),
    email           VARCHAR(255) NOT NULL UNIQUE,
    password_hash   TEXT         NOT NULL,
    address         VARCHAR(400) NOT NULL DEFAULT '' CHECK (char_length(address) <= 400),
    role            user_role    NOT NULL DEFAULT 'NORMAL_USER',
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_name    ON users (name);
CREATE INDEX idx_users_email   ON users (email);
CREATE INDEX idx_users_address ON users (address);
CREATE INDEX idx_users_role    ON users (role);

-- ---------------------------------------------------------------------
-- STORES
-- ---------------------------------------------------------------------
CREATE TABLE stores (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(60)  NOT NULL CHECK (char_length(name) >= 20 AND char_length(name) <= 60),
    email       VARCHAR(255) NOT NULL UNIQUE,
    address     VARCHAR(400) NOT NULL DEFAULT '' CHECK (char_length(address) <= 400),
    -- Optional: a store may be linked to a STORE_OWNER user account.
    owner_id    INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_stores_name    ON stores (name);
CREATE INDEX idx_stores_email   ON stores (email);
CREATE INDEX idx_stores_address ON stores (address);
CREATE INDEX idx_stores_owner   ON stores (owner_id);

-- ---------------------------------------------------------------------
-- RATINGS  (one rating per user per store; UPSERT-able)
-- ---------------------------------------------------------------------
CREATE TABLE ratings (
    id          SERIAL PRIMARY KEY,
    user_id     INTEGER NOT NULL REFERENCES users(id)  ON DELETE CASCADE,
    store_id    INTEGER NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
    rating      SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_user_store UNIQUE (user_id, store_id)
);

CREATE INDEX idx_ratings_user  ON ratings (user_id);
CREATE INDEX idx_ratings_store ON ratings (store_id);

-- ---------------------------------------------------------------------
-- Auto-update `updated_at` on row changes
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at   BEFORE UPDATE ON users   FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_stores_updated_at  BEFORE UPDATE ON stores  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_ratings_updated_at BEFORE UPDATE ON ratings FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ---------------------------------------------------------------------
-- Seed: one default System Administrator
-- Password hash below corresponds to plaintext: Admin@1234
-- (bcrypt hash generated with cost factor 10 — replace after first login)
-- ---------------------------------------------------------------------
INSERT INTO users (name, email, password_hash, address, role)
VALUES (
  'System Default Administrator Account',
  'admin@storerating.com',
  '$2b$10$P0Vf2q0v6r8xVYVpM3iM7uY6X0G7Y4b2K3jL9dQe1sN5tR8yC2fW6',
  'Head Office, Admin Address',
  'ADMIN'
);
