-- The giveaway's database: Cloudflare D1, bound to the site's Pages project as GIVEAWAY_DB, used by
-- server/giveaway.js. Set up once (and safe to run again: everything is IF NOT EXISTS):
--   npx wrangler d1 execute poolnautics-giveaway --remote --file=server/giveaway-schema.sql
-- The 100 below is BATCH_SIZE (landing/giveaway/giveawayMeta.js).

CREATE TABLE IF NOT EXISTS entries (
  id           TEXT PRIMARY KEY,           -- random; the popup uses it to save the optional answers
  seq          INTEGER NOT NULL UNIQUE,    -- 1, 2, 3 … across every batch: batch = (seq - 1) / 100 + 1
  email        TEXT NOT NULL UNIQUE,       -- trimmed and lower-cased: one entry per email, ever
  company      TEXT NOT NULL,              -- as typed
  company_key  TEXT NOT NULL,              -- normalised (normalizeCompany, landing/giveaway/logic.js)
  company_seen INTEGER NOT NULL DEFAULT 0, -- 1 when an earlier entry had the same company_key (flagged, never refused)
  token_hash   TEXT NOT NULL,              -- SHA-256 of the token the entrant's browser keeps to save its answers
  ref_code     TEXT NOT NULL UNIQUE,       -- this entry's own share code (/giveaway?ref=CODE)
  referred_by  TEXT,                       -- the ref_code whose link brought them, when it was a real one
  pools        TEXT,                       -- optional answer: pools serviced
  software     TEXT,                       -- optional answer: current software
  ip_hash      TEXT,                       -- SHA-256 of the IP, to spot one person entering many companies
  country      TEXT,                       -- Cloudflare's country code for the request
  created_at   TEXT NOT NULL               -- ISO 8601, UTC
);
CREATE INDEX IF NOT EXISTS entries_company_key ON entries (company_key);
CREATE INDEX IF NOT EXISTS entries_referred_by ON entries (referred_by);

-- Winners, added by hand after each draw (the draw isn't automated). The page shows the newest one's
-- company as "Last winner".
--   INSERT INTO winners (batch, entry_id) VALUES (1, '<the winning entry''s id>');
CREATE TABLE IF NOT EXISTS winners (
  batch    INTEGER PRIMARY KEY,            -- 1 = entries 1–100, 2 = 101–200, …
  entry_id TEXT NOT NULL UNIQUE REFERENCES entries (id),
  drawn_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Each entry with its batch and its number in that batch (as the popup showed it), and how many
-- entries its link brought in. For looking through a batch:
--   SELECT * FROM batch_entries WHERE batch = 1;
CREATE VIEW IF NOT EXISTS batch_entries AS
  SELECT (seq - 1) / 100 + 1 AS batch,
         (seq - 1) % 100 + 1 AS number,
         seq, email, company, company_seen,
         (SELECT COUNT(*) FROM entries r WHERE r.referred_by = e.ref_code) AS referrals,
         referred_by, pools, software, country, created_at, id
  FROM entries e;

-- The site's email unsubscribe list (server/unsubscribe.js), kept in this database for every email the
-- site sends, not just the giveaway's. One row per address sent a marketing email, with the code its
-- unsubscribe link carries (getpoolnautics.com/unsubscribe?t=CODE). To unsubscribe someone by hand (they
-- asked by email):
--   INSERT INTO email_prefs (email, unsubscribed_at, unsubscribed_via) VALUES ('name@example.com', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), 'by hand')
--     ON CONFLICT (email) DO UPDATE SET unsubscribed_at = excluded.unsubscribed_at, unsubscribed_via = excluded.unsubscribed_via;
-- Everyone unsubscribed:
--   SELECT email, unsubscribed_at, unsubscribed_via FROM email_prefs WHERE unsubscribed_at IS NOT NULL;
CREATE TABLE IF NOT EXISTS email_prefs (
  email            TEXT PRIMARY KEY,         -- trimmed and lower-cased
  token            TEXT NOT NULL UNIQUE DEFAULT (lower(hex(randomblob(18)))), -- the code in its unsubscribe link
  created_at       TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  unsubscribed_at  TEXT,                     -- ISO 8601, UTC; NULL while subscribed (and again after "Subscribe again")
  unsubscribed_via TEXT                      -- 'page' (the page's button), 'one-click' (Gmail's own Unsubscribe) or 'by hand'
);
