# Kupci

Kupac je ugostiteljski objekat (kafić, bistro, espreso bar) koji kupuje robu od Eurokafe.
Ekran: **Kupci** (`/kupci`), detalji kupca (`/kupci/<id>`).

![Lista kupaca](screens/kupci-lista.png)

## Polja kupca

| Polje na ekranu        | Kolona u bazi      | Značenje                                                                    |
| ---------------------- | ------------------ | --------------------------------------------------------------------------- |
| Šifra                  | `sifra`            | K0001, K0002, … dodeljuje se redom                                          |
| Naziv                  | `naziv`            | naziv objekta                                                               |
| PIB                    | `pib`              | poreski identifikacioni broj                                                |
| Adresa                 | `adresa`, `grad`   |                                                                             |
| Kontakt osoba          | `kontakt_osoba`, `telefon`, `email` | osoba kod kupca za porudžbine i naplatu                    |
| Komercijalista         | `komercijalista`   | naš komercijalista zadužen za kupca                                         |
| Rok plaćanja (dana)    | `rok_placanja`     | broj dana od datuma fakture do dospeća. Podrazumevano iz `config/app.json` |
| Kreditni limit (RSD)   | `kreditni_limit`   | najveći dozvoljeni otvoreni dug. Prazno = bez limita                        |
| Saldo (otvoreni dug)   | izračunato         | fakturisane porudžbine minus unete uplate                                   |

## Detalji kupca

![Detalji kupca](screens/kupac-detalji.png)

Na detaljima kupca vide se osnovni podaci, **Uslovi plaćanja** (rok i limit, mogu da se menjaju),
porudžbine kupca i uplate kupca.

## Uslovi plaćanja

- **Rok plaćanja (dana)**: kad se kupac otvori, dobija podrazumevani rok iz podešavanja
  (`kupci.podrazumevani_rok_placanja_dana`). Rok se menja na detaljima kupca.
- **Kreditni limit (RSD)**: ako je postavljen, sistem pri unosu porudžbine proverava da li bi
  otvoreni dug sa novom porudžbinom prešao limit. Ako bi, porudžbina se odbija porukom
  „Porudžbina prelazi kreditni limit kupca.“ Vidi [how-to/limit-kupca.md](../how-to/limit-kupca.md).

## Status kupca

Kupac je aktivan ili neaktivan (`aktivan`). Neaktivan kupac se ne nudi pri unosu porudžbine.
Ekran za promenu statusa ne postoji; status menja administrator direktno u bazi.
