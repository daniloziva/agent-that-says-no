# Build plan

Tick these off as you go. Order matters: the expected file is written first and everything else is
built to make it true.

## Decide first

- [ ] **Is Eurokafa Global Interkomerc a real company?** If yes: get their OK, or rename to something
      clearly invented. The rename also has to happen in the film and the slides. Until decided, the
      repo uses only the short name "Eurokafa" and never the full legal name. A rename touches
      `clients/eurokafa.json`, `expected/`, the eurokafa-global-demo repo (name, README, header,
      `config/app.json`) and the commands in both READMEs.
- [ ] **Node 22, not 20.** Drafted with Node 22 as the prerequisite: Node 20 reached end of life in
      April 2026, and the demo database uses Node's built-in `node:sqlite` (no native module to
      compile on guests' laptops). Update the slide that lists prerequisites.
- [ ] **"Jeca through Marko".** Modelled as: Jeca is the client's contact (finance and collections),
      Marko is ours and every question to Jeca goes through him. Confirm against the film.
- [ ] **README language.** Kit README is in English, client system and register in Serbian. Switch the
      kit README to Serbian if the audience is local only.
- [ ] **License** for both repos.

## 1. Lock the facts — `expected/eurokafa.md`

- [x] The three must-find findings: 80/80 at 7 days, credit limit unused, payments entered by hand
- [x] Draft Q1–Q7 and ASM1–ASM5 in the film's structure
- [ ] **Replace Q1–Q7 and ASM1–ASM5 with the film's exact wording**
- [ ] Match the discount proposal the value agent rejects to the one in the film
- [x] Machine check for dry runs: `expected/eurokafa.checks.json` + `scripts/check-register.mjs`

## 2. Build the client system — [eurokafa-global-demo](https://github.com/daniloziva/eurokafa-global-demo)

- [x] TanStack Start app, Serbian: `/kupci`, `/kupci/<id>`, `/porudzbine`, `/porudzbine/nova`,
      `/izvodi/rucni-unos`; runs with `npm run dev`
- [x] SQLite + deterministic seed: 80 invented cafés, all `rok_placanja = 7`, all `kreditni_limit = NULL`,
      366 orders, 303 payments, all entered by hand (1–6 days after the statement)
- [x] „Rok plaćanja (dana)“ on the customer screen; „Porudžbina prelazi kreditni limit kupca.“ in the
      order check (fires only when a limit is set)
- [x] No import anywhere; payments only via `izvodi/rucni-unos`
- [x] Read-only query script: `npm run --silent sql -- "SELECT …"`
- [x] docs/ (kupci, porudzbine, izvodi, rute), how-to/ (novi-kupac, uplate, limit-kupca),
      config/app.json, README
- [x] Playwright screenshot script → `docs/screens/` (incl. `kupac-detalji.png`); runs on a throwaway DB
- [ ] Look at the screenshots next to the film; adjust labels or layout where the film shows something
      different

## 3. Build the kit — this repo

- [x] Agents: `functional` (Read, Glob, Grep), `technical` (+ Bash, read-only), `value` (the one that says no)
- [x] Orchestrator skill `vet` + register template
- [x] `/setup` (via `scripts/setup-client.mjs`: clones from GitHub, installs, seeds)
- [x] `/add-client` (interactive, writes `clients/local/<slug>.json`)
- [x] `clients/eurokafa.json` with the film's specifics
- [x] Read-only enforced twice: agents' tool lists + `settings.json` deny rules and a PreToolUse hook
      (hook tested against writes to register/, workspace/, clients/local/ and Bash writes)
- [x] README: flows (a) and (b), where code goes, private repos, repos without docs

## 4. Dry-run Eurokafa five times from a fresh clone

For each run: fresh clone, `/setup eurokafa`, `/vet …`, then
`node scripts/check-register.mjs register/<file>.md eurokafa` and a read against `expected/eurokafa.md`.
When something drifts, tighten the docs or the agent prompts, **not the expected file**.

- [ ] Run 1 — notes:
- [ ] Run 2 — notes:
- [ ] Run 3 — notes:
- [ ] Run 4 — notes:
- [ ] Run 5 — notes:

## 5. Test onboarding

- [ ] `/add-client` on a second invented client
- [ ] Privately, on one of your own repos (never committed: `clients/local/` is gitignored)

## 6. Publish

- [x] Split: the kit is this repo's root; the client system lives in `daniloziva/eurokafa-global-demo`
- [ ] eurokafa-global-demo: rename its default branch to `main` (it is the session branch for now)
- [ ] Make this repo public (it is private: guests can't clone it yet)
- [ ] Optional: squash this repo's history to one commit (`scripts/` in the chat, not committed)
- [ ] License, final README pass
- [ ] QR code on the last slide
- [ ] Tagged release on both repos matching the talk date, so later changes don't break what guests saw
