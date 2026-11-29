# Porudžbine

Ekran: **Porudžbine** (`/porudzbine`), nova porudžbina (`/porudzbine/nova`).

![Lista porudžbina](screens/porudzbine-lista.png)

## Tok porudžbine

`nova` → `isporucena` → `fakturisana`

- **Nova**: porudžbina je uneta.
- **Isporučena**: roba je otišla kupcu.
- **Fakturisana**: izdata je faktura (`datum_fakture`). Od datuma fakture teče rok plaćanja kupca.

## Unos nove porudžbine

![Nova porudžbina](screens/porudzbina-nova.png)

Bira se kupac, artikal i količina. Pri čuvanju sistem proverava kreditni limit kupca, **samo ako je
limit postavljen**. Ako bi otvoreni dug (sve nefakturisane i neplaćene fakturisane porudžbine) sa
novom porudžbinom prešao limit, porudžbina se ne kreira:

![Limit prekoračen](screens/porudzbina-limit-prekoracen.png)

> Porudžbina prelazi kreditni limit kupca.

Druga ograničenja pri unosu ne postoje: kupac koji kasni sa plaćanjem može da poruči kao i svaki drugi.
