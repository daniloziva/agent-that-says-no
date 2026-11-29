-- Eurokafa demo: šema baze. Svi podaci su izmišljeni.

CREATE TABLE kupci (
  id               INTEGER PRIMARY KEY,
  sifra            TEXT    NOT NULL UNIQUE,
  naziv            TEXT    NOT NULL,
  pib              TEXT    NOT NULL,
  grad             TEXT    NOT NULL,
  adresa           TEXT    NOT NULL,
  kontakt_osoba    TEXT    NOT NULL,
  telefon          TEXT    NOT NULL,
  email            TEXT    NOT NULL,
  komercijalista   TEXT    NOT NULL,
  -- Rok plaćanja u danima od datuma fakture. Podrazumevano iz config/app.json.
  rok_placanja     INTEGER NOT NULL DEFAULT 7,
  -- Kreditni limit u RSD. NULL = limit nije postavljen i porudžbine se ne proveravaju.
  kreditni_limit   REAL,
  aktivan          INTEGER NOT NULL DEFAULT 1,
  datum_otvaranja  TEXT    NOT NULL
);

CREATE TABLE artikli (
  id     INTEGER PRIMARY KEY,
  sifra  TEXT NOT NULL UNIQUE,
  naziv  TEXT NOT NULL,
  jm     TEXT NOT NULL,
  cena   REAL NOT NULL  -- RSD bez PDV-a
);

CREATE TABLE porudzbine (
  id             INTEGER PRIMARY KEY,
  broj           TEXT NOT NULL UNIQUE,
  kupac_id       INTEGER NOT NULL REFERENCES kupci(id),
  datum          TEXT NOT NULL,
  -- nova → isporucena → fakturisana
  status         TEXT NOT NULL CHECK (status IN ('nova', 'isporucena', 'fakturisana')),
  datum_fakture  TEXT,
  iznos          REAL NOT NULL
);

CREATE TABLE stavke_porudzbine (
  id              INTEGER PRIMARY KEY,
  porudzbina_id   INTEGER NOT NULL REFERENCES porudzbine(id),
  artikal_id      INTEGER NOT NULL REFERENCES artikli(id),
  kolicina        REAL    NOT NULL,
  cena            REAL    NOT NULL
);

-- Uplate se unose ručno, sa izvoda banke (ekran Izvodi → Ručni unos).
CREATE TABLE uplate (
  id             INTEGER PRIMARY KEY,
  kupac_id       INTEGER NOT NULL REFERENCES kupci(id),
  datum_izvoda   TEXT NOT NULL,
  broj_izvoda    TEXT NOT NULL,
  iznos          REAL NOT NULL,
  poziv_na_broj  TEXT,
  uneo           TEXT NOT NULL,
  datum_unosa    TEXT NOT NULL
);

CREATE INDEX porudzbine_kupac ON porudzbine(kupac_id);
CREATE INDEX uplate_kupac ON uplate(kupac_id);
