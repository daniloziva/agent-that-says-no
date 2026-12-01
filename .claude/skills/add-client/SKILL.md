---
name: add-client
description: Add one of your own clients to vet in a few minutes. Use for "/add-client", "add my client", "point this at my code", or when someone wants to run /vet on a client that has no map yet. Takes a name and a git URL or local folder, fetches the code into workspace/, scans it to fill in where the docs, code and data are, asks only what the code can't tell (contacts, tone, rules), writes clients/local/<slug>.json and checks it.
argument-hint: "[<Client name> <git URL or folder path>]"
allowed-tools: Read, Glob, Grep, Write(clients/local/**), Edit(clients/local/**), Bash(node ${CLAUDE_SKILL_DIR}/../../../scripts/setup-client.mjs:*), Bash(node ${CLAUDE_SKILL_DIR}/../../../scripts/scan-client.mjs:*), Bash(node ${CLAUDE_SKILL_DIR}/../../../scripts/check-client.mjs:*), AskUserQuestion
---

# add-client: add your own client to vet

## Where things are

- **Kit**: `${CLAUDE_SKILL_DIR}/../../..`. The bundled scripts, the example client maps (`clients/*.json`) and the
  expected results (`expected/`). Read them; never write there.
- **Project**: the current working directory. `workspace/`, `register/` and `clients/local/` live
  here, and every relative path below means this folder.

Run scripts exactly as written below (`node ${CLAUDE_SKILL_DIR}/../../../scripts/…`), so they match the tools this skill
is allowed to use. When vet runs from its cloned repo, kit and project are the same folder.

Goal: from "here is my repo" to a working `/vet` in under five minutes. Read what the code can tell,
ask only what it can't, and ask everything in at most two rounds. The output is one file,
`clients/local/<slug>.json` (gitignored: it never leaves this machine), plus the repos in
`workspace/`.

Field reference: [clients/README.md](../../../clients/README.md). Example: [clients/eurokafa.json](../../../clients/eurokafa.json).

## 1. First round: what only the person knows

Arguments: `$ARGUMENTS` (may be empty, or `<name> <url-or-folder>`).

In **one** chat message, ask for whatever is still missing, with an example for each:

1. **Client name**, as you say it day to day ("Eurokafa").
2. **Where the code is**: a git URL you can already clone, or a folder on this machine
   (`~/code/client-app`). Several repos are fine, one per line.
3. **Who asks and who answers**: the person at the client who sends requests and their role, and the
   person on your side the questions go through ("Jeca, finance, through Marko, our account lead").
   Optional: if they skip it, use "the client" and "you".

Do not ask anything else yet. Derive the `slug` (lowercase, a-z0-9 and dashes) and each repo's `name`
(the last part of the URL or folder, without `.git`). If `clients/<slug>.json` (kit) or
`clients/local/<slug>.json` (project) already exists, ask whether to update it or pick another name.

## 2. Fetch and scan

1. Write a starter map to `clients/local/<slug>.json`: `slug`, `name`, `language` (the language the
   person writes in), `repos` (each with `name` and `url` or `local_source`), empty
   `functional_sources` and `technical_sources`, the contacts from step 1, `communication: ""`.
2. Run `node ${CLAUDE_SKILL_DIR}/../../../scripts/setup-client.mjs <slug>`.
   - A private repo fails to clone: say "This repo needs your own git access (SSH key or a credential
     helper). Check that `git clone <url>` works in a terminal, then run /add-client again." Do not
     touch credentials.
   - A folder is copied into `workspace/` without `.env` files, `node_modules` or build output. The
     agents read the copy and never touch the original.
3. Run `node ${CLAUDE_SKILL_DIR}/../../../scripts/scan-client.mjs <slug>`. It returns, per repo: the stack, README, doc folders,
   screenshots, config, code folders, schema, migrations, local SQLite files and package scripts,
   plus a `suggested` block and `notes`. Trust it; do not re-search the repo by hand. Read at most
   the README's first 40 lines to write `about` in one sentence.
4. If the scan shows the app needs a step before its data exists (for example a `seed` script and no
   database yet), propose `setup` commands for that repo (e.g. `npm install`, `npm run seed`). Ask
   before adding them, because they run on this machine, then run `setup-client.mjs` again.

## 3. Second round: one AskUserQuestion

Ask these together in a single AskUserQuestion call (recommended option first):

- **Tone**: "How should questions to <client contact> be worded?" Options: "Plain language, not
  technical (Recommended)", "Technical is fine", "Short and to the point".
- **Rules** (multiSelect): "Which of these always apply to <client>?" Options: "Always a detailed
  UAT", "Never straight to production", "All questions go through <internal contact>", "Fixed budget
  per request".
- **Data**, only one of:
  - the scan found one SQLite file: "May the technical agent query <file> read-only?" Options:
    "Yes, read-only SELECTs (Recommended)", "No, code only".
  - it found none: "Is there a database the technical agent may query?" Options: "No, code only
    (Recommended)", "Yes, a local or test Postgres/MySQL/SQL Server".
- **Language**, only if it is unclear from the conversation: Options: "Serbian (Latin)", "English".

For a Postgres/MySQL/SQL Server answer, use the matching template from clients/README.md in the kit. The
connection goes in an environment variable (for example `$VET_DB_URL`) that the person sets in their
own shell, never in the map. Tell them to point it at a local or test copy, never production.

## 4. Write, check, hand over

1. Fill the map: the scan's `suggested.functional_sources` and `suggested.technical_sources`, `data`
   if agreed, `about`, `communication`, `rules`, and anything the person said in passing under
   `specifics` (one fact per line, for example "Payment terms are set by the client, not by us.").
   The functional sources must stay what a user sees (docs, README, how-tos, config, screenshots):
   never code folders.
2. Run `node ${CLAUDE_SKILL_DIR}/../../../scripts/check-client.mjs <slug>`. Fix every FAIL in the map and run it again until it
   says OK. Show WARN lines to the person in one sentence each; they are not blockers.
3. Show a short summary, not the JSON: the repos, what the functional agent reads, what the
   technical agent reads, data yes/no, contacts, tone and rules. Ask "Anything to change?" and
   apply changes to the map, then run the check again.
4. Finish with the next step, in the client's language:
   `/vet <Name>: "<a real request from this client, word for word>"`
   and one line: "Use a request exactly as the client wrote it: a one-line email is perfect."

## Ground rules

- Write only `clients/local/<slug>.json`. Never edit anything under `workspace/`; the setup script
  is the only thing that puts files there.
- Never put passwords, tokens or connection strings with credentials in the map. If the person
  pastes one, do not write it: use an environment variable instead and tell them why.
- Tell the person once, plainly: their code stays on this machine. The agents read it and send what
  they read to the model, like any Claude Code session.
