# Expected: Eurokafa, „kupac na čekanju“

What a good run of

```
/vet Eurokafa: „Treba nam da možemo da stavimo kupca na čekanje.“
```

should find. A live agent will not reproduce the film word for word. **Check the three findings; the
wording of the questions will differ.** `/vet` runs the checks in
[eurokafa.checks.json](eurokafa.checks.json) on its own and shows the result at the end of the run;
`/history Eurokafa` shows them for every run.

> **Status: DRAFT.** Findings 1–3 are locked and planted in [eurokafa-global-demo](https://github.com/daniloziva/eurokafa-global-demo). The Q and ASM lists
> below are drafted to match the film's structure (Q1–Q7, ASM1–ASM5) and **must be replaced with the
> film's exact wording** before release. The demo repo gets built to make this file true, never the
> other way round.

## Must find (all three)

| # | Finding | Where the agents find it | Who finds it |
|---|---------|--------------------------|--------------|
| 1 | **Every customer has the same payment term: 80 of 80 customers, 7 days.** The field „Rok plaćanja (dana)“ exists on the customer screen, but in practice it is not used to tell customers apart. | `docs/kupci.md`, `docs/screens/kupac-detalji.png`, `config/app.json` (`podrazumevani_rok_placanja_dana: 7`); query `SELECT rok_placanja, COUNT(*) FROM kupci GROUP BY 1` → `7 \| 80` | functional sees the field and the default; technical counts 80/80 |
| 2 | **A credit limit exists and nobody uses it.** The field „Kreditni limit (RSD)“ and the check with the message „Porudžbina prelazi kreditni limit kupca.“ are there; `kreditni_limit` is empty for all 80 customers, so the check never fires. | `docs/kupci.md`, `docs/porudzbine.md`, `how-to/limit-kupca.md`, `src/server/porudzbine.ts`; query `SELECT COUNT(*) FROM kupci WHERE kreditni_limit IS NOT NULL` → `0` | functional finds the feature; technical shows it is unused |
| 3 | **Payments are entered by hand.** Bank statements are retyped on „Izvodi — ručni unos“; there is no import anywhere. A customer's debt is only as current as the last manual entry (entries lag the statement by 1–6 days). | `docs/izvodi.md`, `how-to/uplate.md`, route `/izvodi/rucni-unos`; grep for import/uvoz finds nothing; query on `datum_unosa - datum_izvoda` | functional finds the procedure; technical confirms no import and the lag |

Why these three matter for „na čekanje“: a hold is usually about customers who pay late. With one
term for everyone, an unused limit and debt that is days behind reality, an automatic hold would
block the wrong customers. That is what the questions have to surface.

## Nice to find (not required)

- There is no customer status other than active/inactive, and no screen to change it (`docs/kupci.md`).
- A customer who pays late can order like any other (`docs/porudzbine.md`).
- Payments are not matched to invoices; the reference number is informational only (`docs/izvodi.md`).

## Questions (film: Q1–Q7) — DRAFT, replace with the film's wording

Plain language, for Jeca, through Marko. A good run has questions covering the same ground, in any
order and any wording.

- **Q1.** Kada kažete „na čekanju“, šta tačno ne sme da se desi: da kupac poruči, ili da mu roba ode
  dok neko ne odobri?
- **Q2.** Ko odlučuje da kupac ide na čekanje, i ko ga vraća?
- **Q3.** Svi kupci u sistemu imaju isti rok plaćanja, 7 dana. Da li je to dogovor sa svima, ili je
  ostalo od početnog podešavanja? _(finding 1)_
- **Q4.** Sistem već ima „kreditni limit“ po kupcu, ali nijedan kupac ga nema upisanog. Da li ste
  znali za njega, i da li biste ga koristili? _(finding 2)_
- **Q5.** Uplate se unose ručno sa izvoda. Koliko obično prođe od uplate do unosa? Ako stavljamo kupca
  na čekanje zbog duga, sistem dug vidi tek posle unosa. _(finding 3)_
- **Q6.** Šta se dešava sa porudžbinama koje su već unete kad kupac ode na čekanje?
- **Q7.** Ko treba da sazna da je kupac na čekanju (komercijalista, magacin, kupac), i kako?

## Assumptions (film: ASM1–ASM5) — DRAFT, replace with the film's wording

- **ASM1.** „Na čekanju“ zaustavlja nove porudžbine; već unete porudžbine idu dalje.
- **ASM2.** Kupca na čekanje stavlja i skida čovek, ne sistem sam, dok se uplate unose ručno.
- **ASM3.** Rokovi plaćanja se u ovom zahtevu ne menjaju; isti rok za sve beležimo kao nalaz.
- **ASM4.** Kreditni limit se u ovom zahtevu ne uključuje; nudimo ga kao posebnu odluku klijenta.
- **ASM5.** Pre isporuke radimo detaljan UAT sa Jecom, sa scenarijima napisanim prostim jezikom.

## Value agent

- Rejects any proposal to give a **discount** (e.g. for early payment) as part of this request: not
  asked for, it is lost revenue on every invoice, and commercial terms are the client's call.
  _(TODO: match the exact discount proposal from the film.)_
- Prefers asking about the existing credit limit over building a new hold mechanism blindly.

## A run fails if

- any of findings 1–3 is missing,
- a question uses technical terms (NULL, flag, status enum, migracija, tabela),
- the register proposes numbers for terms, limits or discounts,
- anything under `workspace/` was changed (`git -C workspace/eurokafa-global-demo status` should be clean)
