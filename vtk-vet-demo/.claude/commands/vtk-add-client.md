---
description: Onboard one of your own clients for vtk-vet - asks a few questions, writes clients/local/<slug>.json, then clones the repos.
allowed-tools: Read, Glob, Write(clients/local/**), Bash(node scripts/setup-client.mjs:*), AskUserQuestion
---

Onboard a new client for vtk-vet. Ask the questions below **one or two at a time**, in plain words, and
offer a sensible default for each. Use the answers to write `clients/local/<slug>.json` in the shape of
[clients/eurokafa.json](../../clients/eurokafa.json) (field reference: [clients/README.md](../../clients/README.md)).

Ask:

1. **Client name**, as you say it day to day. Derive `slug` (lowercase, a-z0-9 and dashes) and confirm it.
2. **Repos**: the git URL of each repo to look at (a URL the user can already clone; private repos
   use their own git access). Also accept a local folder path (`local_source`), for code that is not
   on a git host.
3. **Setup commands** per repo, if any are needed to read it (e.g. `npm install`). Default: none.
   Warn that these run on the user's machine.
4. **Where the docs live** in each repo: folders or files the functional agent may read (docs,
   wiki export, how-tos, config, screenshots). If there are none, record an empty list and say:
   "The functional agent will have little to read and will lean on the technical agent. That is a
   useful finding in itself."
5. **Where the code lives**: folders the technical agent should look at. Default: the whole repo.
6. **Data**: is there a database the technical agent may query read-only on this machine? If yes,
   the exact command that runs one SELECT, with `<SQL>` as the placeholder. If no, leave `data` out.
   Never accept a production connection string; this must be a local or test copy.
7. **Contacts**: who the request comes from, through whom we talk to them, and their role.
8. **How to talk to them**: e.g. "not technical but thorough: plain-language questions".
9. **Rules**: anything that always applies, e.g. "always a detailed UAT", "questions go through the
   account lead".
10. **Language** for questions and the register (default: the language of the client's request).

Then:

- Show the JSON and ask for a yes before writing it.
- Write it to `clients/local/<slug>.json`. This folder is gitignored: it stays on this machine.
- Run `node scripts/setup-client.mjs <slug>`.
- Finish with the next step: `/vtk-vet <Client>: "<a real request from that client>"`.

Never write outside `clients/local/`. Never put passwords, tokens or connection strings with
credentials in the JSON.
