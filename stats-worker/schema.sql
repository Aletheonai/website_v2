-- Daily totals, and nothing else: one row per day (UTC), page and country.
CREATE TABLE IF NOT EXISTS daily (
  day     TEXT    NOT NULL, -- YYYY-MM-DD
  page    TEXT    NOT NULL, -- one of the paths listed in src/index.js, or 'other'
  country TEXT    NOT NULL, -- two-letter code, 'XX' when unknown
  views   INTEGER NOT NULL DEFAULT 0,
  visits  INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, page, country)
) STRICT, WITHOUT ROWID;
