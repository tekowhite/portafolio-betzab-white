-- Esquema inicial para Portafolio Bechi en Cloudflare D1 (SQLite)

CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS photos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  caption TEXT NOT NULL,
  thumb_path TEXT NOT NULL,
  full_path TEXT NOT NULL,
  width INTEGER NOT NULL,
  height INTEGER NOT NULL,
  featured INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0,
  visible INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_photos_visible_order
  ON photos (visible, sort_order, id);

CREATE TABLE IF NOT EXISTS services (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  description TEXT NOT NULL,
  deliverables TEXT NOT NULL,
  prior_contact_note TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  visible INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS contact_inquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_name TEXT NOT NULL,
  client_contact TEXT NOT NULL,
  preferred_channel TEXT NOT NULL DEFAULT 'instagram',
  service_type TEXT NOT NULL,
  tentative_date TEXT DEFAULT '',
  location_city TEXT DEFAULT '',
  message TEXT NOT NULL,
  acknowledged_prior_contact INTEGER NOT NULL CHECK (acknowledged_prior_contact = 1),
  status TEXT NOT NULL DEFAULT 'nueva' CHECK (status IN ('nueva', 'respondida', 'confirmada', 'declinada')),
  admin_notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_inquiries_status_created
  ON contact_inquiries (status, created_at DESC);
