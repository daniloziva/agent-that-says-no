# Ekrani (rute)

| Ruta                  | Ekran                   | Šta radi                                          |
| --------------------- | ----------------------- | ------------------------------------------------- |
| `/`                   | —                       | preusmerava na `/kupci`                           |
| `/kupci`              | Kupci                   | lista svih kupaca sa rokom plaćanja i saldom      |
| `/kupci/<id>`         | Detalji kupca           | podaci, uslovi plaćanja (rok, limit), porudžbine, uplate |
| `/porudzbine`         | Porudžbine              | poslednjih 200 porudžbina                         |
| `/porudzbine/nova`    | Nova porudžbina         | unos porudžbine, provera kreditnog limita         |
| `/izvodi/rucni-unos`  | Izvodi — ručni unos     | ručni unos uplate sa izvoda, poslednje uplate     |

Snimci ekrana su u [screens/](screens/) i prave se skriptom `npm run screens`.
