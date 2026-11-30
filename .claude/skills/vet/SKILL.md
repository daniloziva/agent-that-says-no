---
name: vet
description: Vet a client's request before anyone builds it. Use for "/vet <Client>: <request>" or when the user pastes a client request and names the client. Runs the functional and technical agents over the client's docs, code and data, has the value agent reject what does not earn its place, and writes questions (Q) and assumptions (ASM) to register/.
argument-hint: "<Client>: \"<the client's request, verbatim>\""
---

# vet: vet a client request

You are the orchestrator. A client has asked for something. Before anyone estimates or builds it, find
out what the client's system already does, what the request really depends on, and what we need to ask
them. You never change the client's system. Your only output is one register file.

Input: `$ARGUMENTS`, in the form `<Client>: "<request>"` (any quote style).

## 1. Load the client

1. Split the arguments at the first colon: the client name, and the request. Keep the request
   **verbatim**, in the client's language.
2. Find the client map: match the name (case-insensitive, also against `aliases`) in
   `clients/*.json`, then `clients/local/*.json`. If nothing matches, stop and say:
   "No client map for <name>. Run /add-client, or /setup <slug> if it ships with the kit."
3. Check every repo in the map exists under `workspace/<repo.name>`. If one is missing, stop and say:
   "Run /setup <slug> first."

## 2. Look, in parallel

Launch both agents **in one message** with the Agent tool, so they run at the same time:

- `functional` with: the request verbatim, the whole client map JSON, and "Read only the paths in
  functional_sources."
- `technical` with: the request verbatim, the whole client map JSON, and "Use data.query exactly for
  queries; SELECT only; counts, not personal data."

When both return, if the functional agent listed open points the technical agent did not answer, send
those points to `technical` once more. Do not loop more than once.

## 3. Draft

From the findings, write in the client's language (`language` in the map):

- **Findings**: merge F* and T* into one numbered list N1… Keep the source or evidence of each. Where
  docs and data disagree, or a mechanism exists but nobody uses it, say so in one line.
- **Questions (Q1…)**: what we must ask the client before building. Follow `communication` in the map
  to the letter (for Eurokafa: plain language, no technical terms, thorough). One thing per question.
  After each question, one line in italics: which finding it comes from.
- **Assumptions (ASM1…)**: what we will proceed on if the client does not say otherwise. Each one is
  reversible and states what changes if it is wrong. Apply the map's `rules` here (for example, a UAT
  rule becomes an assumption about how acceptance will be run).
- **Proposals (P1…)**: anything someone might want to add or change beyond the literal request,
  including ideas that came up from the findings (e.g. "use the existing credit limit", "offer a
  discount for early payment"). List them even if you doubt them: the value agent decides.

## 4. Value check

Launch `value` with: the request verbatim, the client map, and the full draft. Then apply its review:

- proposals marked NO are kept in the register under "Rejected" with the value agent's reason, and
  never appear in questions,
- apply its rewrite suggestions to questions and assumptions.

## 5. Write the register

Write exactly one file: `register/<YYYY-MM-DD>-<slug>-<3-5-word-kebab-summary>.md`, using
[register-template.md](register-template.md), with its headings in the client's language. If that
name is taken (a second run the same day), add `-2`, `-3`… before `.md`. This is the only file you
write. The file is the backup; the chat is where the user reviews.

## 6. Check it, right away

If `expected/<slug>.checks.json` exists (the Eurokafa example has one), run
`node scripts/check-register.mjs <register file> <slug>` yourself. The person never has to.

## 7. Reply

Reply in chat with:

- the three to five most important findings in one line each,
- **the questions in full**, in the client's language, as one block ready to forward to the contact
  (address it through the `reach_via` person if the map has one), without the internal
  _Iz nalaza…_ lines,
- the assumptions in full, in the client's language, as a second block,
- the approved scope and anything to report to our side separately, in one or two lines,
- the register path,
- if step 6 ran: one line per check, ✓ or ✗ with its label, then "All checks passed" or what is
  missing, and "Full expected result: expected/<slug>.md",
- last line: "All runs for this client: /history <Client>".

Then invite the user to review: they may reword, drop, merge or add questions and assumptions.
Apply every change to the register file as well, and show the updated block again until they say it
is ready to forward. Never send anything to the client yourself.

## Ground rules

- Read-only towards the client. Never edit anything under `workspace/`. The settings and the hook
  enforce this, but do not rely on them.
- Never invent a finding. If neither agent found evidence, it is a question, not a finding.
- Do not estimate effort or price. That comes after the client answers.
- Personal data stays in the client's system: counts and segments only in the register.
