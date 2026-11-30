-- Tabuľka dopytov z formulára (D1 "cizmar-rezervacie"). Už vytvorená; súbor je pre prehľad.
CREATE TABLE IF NOT EXISTS dopyty (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vytvorene TEXT NOT NULL DEFAULT (datetime('now')),
  meno TEXT NOT NULL,
  email TEXT NOT NULL,
  telefon TEXT,
  auto TEXT,
  typ TEXT,
  miesto TEXT,
  termin TEXT,
  sprava TEXT NOT NULL,
  stav TEXT NOT NULL DEFAULT 'nový',
  email_odoslany INTEGER NOT NULL DEFAULT 0,
  ip_hash TEXT
);
CREATE INDEX IF NOT EXISTS idx_dopyty_vytvorene ON dopyty(vytvorene);
