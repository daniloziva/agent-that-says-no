---
name: history
description: Show past /vet runs for a client - each run's date, request, questions, assumptions and, for the Eurokafa example, whether it found what it should. Use for "/history <Client>", "what did we vet for <Client>", "show previous runs", or "open the last register".
argument-hint: "[<Client>] [latest | <register file>]"
allowed-tools: Read, Glob, Grep, Bash(node ${CLAUDE_SKILL_DIR}/../../../scripts/check-register.mjs:*)
---

# history: past vet runs for a client

## Where things are

- **Kit**: `${CLAUDE_SKILL_DIR}/../../..`. The bundled scripts, the example client maps (`clients/*.json`) and the
  expected results (`expected/`). Read them; never write there.
- **Project**: the current working directory. `workspace/`, `register/` and `clients/local/` live
  here, and every relative path below means this folder.

Run scripts exactly as written below (`node ${CLAUDE_SKILL_DIR}/../../../scripts/…`), so they match the tools this skill
is allowed to use. When vet runs from its cloned repo, kit and project are the same folder.

Read-only. You never write or change anything.

Input: `$ARGUMENTS`: an optional client name, optionally followed by `latest` or a register file name.

## No client given

List every client that has runs: for each `register/*.md`, the slug is the part after the date
(`register/<YYYY-MM-DD>-<slug>-<summary>.md`; match slugs against `clients/*.json` in the kit and
`clients/local/*.json` in the project, longest match first). Show a table: client name, number of runs, date of the
latest run. End with: "Details: /history <Client>". If `register/` has no runs, say so and suggest
`/vet <Client>: "<request>"`.

## A client given

1. Find the client map exactly as `/vet` does (name or `aliases`, case-insensitive, kit `clients/` then
   project `clients/local/`). If there is none, say so and list the clients that do exist.
2. Glob `register/*-<slug>-*.md`. If there are none: "No runs yet for <Client>. Start one with
   /vet <Client>: \"<request>\"".
3. For each file, newest first (by the date in the name, then the `-2`, `-3` suffix), read it and
   collect:
   - the date,
   - the request (the quoted line under the request heading, shortened to about 80 characters),
   - how many questions (`Q<n>.`) and assumptions (`ASM<n>.`) it has,
   - how many proposals the value agent rejected (rows marked NE or NO, or the "rejected" list),
   - if `expected/<slug>.checks.json` exists in the kit: run `node ${CLAUDE_SKILL_DIR}/../../../scripts/check-register.mjs <file> <slug>`
     and count the PASS lines, e.g. `6/7`.
4. Show one table, newest first:

   | # | Date | Request | Q | ASM | Rejected | Checks |
   |---|------|---------|---|-----|----------|--------|

   Leave out the Checks column for clients without an expected file. Give the file path under the
   table for each row, or as a link.

5. Under the table, in one or two lines: what changed between the latest run and the one before
   (more or fewer questions, a check that now fails or passes). Skip this with a single run.

## `latest` or a file name given

Show that run in full in chat: the request, the findings, the questions and the assumptions, as they
are in the file. If the client has an expected file, add the check result (✓ or ✗ per check) at the end.
