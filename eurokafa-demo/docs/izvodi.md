# Izvodi i uplate

Ekran: **Izvodi — ručni unos** (`/izvodi/rucni-unos`).

![Ručni unos uplate](screens/izvodi-rucni-unos.png)

Uplate kupaca stižu na račun u banci. Knjigovodstvo svakog radnog dana preuzme izvod iz e-bankinga i
**ručno prepiše** svaku uplatu kupca u sistem: kupac, datum izvoda, broj izvoda, iznos i poziv na broj
(broj porudžbine, ako ga je kupac upisao).

- Jedna stavka izvoda = jedna uplata.
- Uz svaku uplatu sistem pamti ko ju je uneo (`uneo`) i kad (`datum_unosa`). `datum_unosa` može biti
  nekoliko dana posle `datum_izvoda`.
- Saldo kupca se smanjuje tek kad se uplata unese. Do tada kupac u sistemu izgleda kao da duguje.
- Uplata se ne vezuje automatski za fakturu; poziv na broj je samo informacija.
