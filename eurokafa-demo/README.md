# eurokafa-demo

Izmišljeni sistem klijenta za demo **vtk-vet**: mala aplikacija za kupce, porudžbine i ručni unos
uplata jedne distribucije kafe. **Svi podaci su izmišljeni** (kafići, PIB-ovi koji počinju sa 999,
telefoni sa 555, adrese @example.com).

Ovaj repo postoji da bi agenti iz `vtk-vet-demo` imali šta da pročitaju i pretraže. Ne sadrži nijedan
deo agent kita.

## Pokretanje

Potrebno: Node 22 ili noviji (baza koristi ugrađeni `node:sqlite`).

```bash
npm install
npm run seed      # pravi data/eurokafa.db
npm run dev       # http://localhost:3000
```

## Šta je gde

| Putanja             | Sadržaj                                                         |
| ------------------- | --------------------------------------------------------------- |
| `src/routes/`       | ekrani: kupci, detalji kupca, porudžbine, izvodi/ručni unos      |
| `src/server/`       | serverske funkcije i pristup bazi                               |
| `scripts/schema.sql`| šema baze                                                       |
| `scripts/seed.mjs`  | izmišljeni podaci, uvek isti                                    |
| `docs/`             | funkcionalna dokumentacija po oblastima, `docs/screens/` snimci |
| `how-to/`           | uputstva za korisnike                                           |
| `config/app.json`   | podešavanja aplikacije                                          |

## Upiti nad bazom (samo čitanje)

```bash
npm run --silent sql -- "SELECT rok_placanja, COUNT(*) FROM kupci GROUP BY rok_placanja"
```

Baza se otvara read-only i prihvata se samo jedan `SELECT`.

## Snimci ekrana

`docs/screens/` se pravi skriptom, da bi uvek odgovarao ekranima:

```bash
npx playwright install chromium   # jednom
npm run screens
```

Skripta radi nad privremenom kopijom baze; `data/eurokafa.db` ostaje netaknut.
