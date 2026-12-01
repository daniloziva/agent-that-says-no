---
name: vet
description: Vet a client's request before anyone builds it. Use for "/vet <Client>: <request>" or when the user pastes a client request and names the client. Loops the functional agent (docs only) and the technical agent (code and data) until every assumption is checked, has the value agent give one of three kinds of no, and writes questions (Q) and assumptions (ASM) to register/.
argument-hint: "<Client>: \"<the client's request, verbatim>\" [+ <our consultant>: \"<notes>\"]"
allowed-tools: Read, Glob, Grep, Write(register/**), Edit(register/**), Bash(node ${CLAUDE_SKILL_DIR}/../../../scripts/check-register.mjs:*)
---

# vet: vet a client request

## Where things are

- **Kit**: `${CLAUDE_SKILL_DIR}/../../..`. The bundled scripts, the example client maps (`clients/*.json`) and the
  expected results (`expected/`). Read them; never write there.
- **Project**: the current working directory. `workspace/`, `register/` and `clients/local/` live
  here, and every relative path below means this folder.

Run scripts exactly as written below (`node ${CLAUDE_SKILL_DIR}/../../../scripts/…`), so they match the tools this skill
is allowed to use. When vet runs from its cloned repo, kit and project are the same folder.

You are the orchestrator. A client has asked for something. Before anyone estimates or builds it, find
out what the client's system already does, what the request really depends on, and what we need to ask
them. You never change the client's system. Your only output is one register file.

Input: `$ARGUMENTS`, in the form `<Client>: "<request>"` (any quote style). Anything after the
client's quoted words (for example `+ Marko: "add a Frozen field, and a portal for the cafés"`) is
**consultant notes**: what our side added. They are proposals, never the request.

## 1. Load the client

1. Split the arguments at the first colon: the client name, and the rest. Keep the client's words
   **verbatim**, in the client's language, and set any consultant notes apart.
2. Find the client map: match the name (case-insensitive, also against `aliases`) in
   `clients/*.json` in the kit, then `clients/local/*.json` in the project. If nothing matches, stop and say:
   "No client map for <name>. Run /add-client, or /setup <slug> if it ships with the kit."
3. Check every repo in the map exists under `workspace/<repo.name>`. If one is missing, stop and say:
   "Run /setup <slug> first."

## 2. The loop: functional asks, technical answers

The agents are `functional`, `technical` and `value`. When vet is installed as a plugin, the Agent
tool lists them as `vet:functional`, `vet:technical` and `vet:value`: use the names it lists.

The two agents never talk directly; you carry the cards between them, and every assumption keeps its
number across rounds (ASM2 stays ASM2).

1. **Round 1, in one message** (so they run at the same time):
   - `functional` with: the request verbatim, any consultant notes, the whole client map JSON, and
     "Read only the paths in functional_sources."
   - `technical` with: the request verbatim, the whole client map JSON, "Use data.query exactly for
     queries; SELECT only; counts, not personal data", and "No assumptions yet: find what exists for
     this request, count how it is used, and walk the ladder."
2. **Next rounds.** Take every assumption functional marked `CHECK IN CODE` that technical has not
   answered yet. Send them to technical (continue the same agent with SendMessage if you can,
   otherwise launch it again with its previous report). Send its answers back to functional the same
   way. Functional updates its findings and assumptions, and may raise new `CHECK IN CODE` ones.
3. **Stop** when functional says "nothing open" and technical's release is `RELEASED` or
   `RELEASED IF`, or after **3 rounds**. Anything still open after round 3 becomes a question for the
   client or an assumption with its number, never a finding.

Tell the user one short line per round ("Round 2: technical confirmed ASM2, refuted ASM4").

## 3. Draft

From the final reports, write in the client's language (`language` in the map):

- **Findings (N1…)**: merge F* and T* into one list. Keep the source or evidence of each, and
  `confirmed in code` where technical confirmed it. Where docs and data disagree, or a mechanism
  exists but nobody uses it, say so in one line.
- **Goal**: ASM1 from functional, as technical's answers left it.
- **Questions (Q1…)**: what we must ask before building. Follow `communication` in the map to the
  letter. One thing per question. After each question, one italic line: who it is for (someone on our
  side who can answer it from the system, or the client contact) and which finding it comes from.
  Ask how it is done today, how often and for how many, if the findings don't already say.
- **Assumptions (ASM1…)**: functional's, never renumbered, plus what we proceed on if nobody says
  otherwise. Each one reversible, with what changes if it is wrong. Apply the map's `rules` here.
- **Proposals (P1…)**: the literal request as P1; every consultant note (quoted, non-binding); the
  lowest step of technical's ladder; anything existing that technical found for the goal; and ideas
  that came up (a discount, a report…). List them even if you doubt them: the value agent decides.
- **One-way doors**: from technical's ladder, with who decides.

## 4. Value check

Launch `value` with: the request verbatim, consultant notes, the client map, and the full draft.
Then apply its review:

- every proposal gets the value agent's verdict, reason and sum in the register. A `NO…` goes under
  "Rejected", addressed to whoever proposed it, and never appears in questions,
- its weakest point goes first under the assumptions,
- apply its rewrites and add its missing questions.

## 5. Write the register

Write exactly one file: `register/<YYYY-MM-DD>-<slug>-<3-5-word-kebab-summary>.md`, using
[register-template.md](register-template.md), with its headings in the client's language. If that
name is taken (a second run the same day), add `-2`, `-3`… before `.md`. This is the only file you
write. The file is the backup; the chat is where the user reviews.

## 6. Check it, right away

If `expected/<slug>.checks.json` exists in the kit (the Eurokafa example has one), run
`node ${CLAUDE_SKILL_DIR}/../../../scripts/check-register.mjs <register file> <slug>` yourself. The person never has to.

## 7. Reply

Reply in chat with:

- the goal (ASM1) and the three to five most important findings, one line each,
- the verdicts: what is NO, NOT LIKE THAT / NO, YOU ALREADY HAVE IT / NO, one line each with who it goes back to,
- **the questions in full**, in the client's language, as one block ready to forward to the contact
  (address it through the `reach_via` person if the map has one), without the internal
  _Iz nalaza…_ lines,
- the assumptions in full, in the client's language, as a second block,
- the weakest point, one-way doors and anything to report to our side separately, in one or two lines,
- the register path,
- if step 6 ran: one line per check, ✓ or ✗ with its label, then "All checks passed" or what is
  missing, and "Full expected result: expected/<slug>.md" (in the kit),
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
