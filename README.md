# agent-that-says-no

An agent kit for Claude Code that **vets a client's request before anyone builds it**. Three agents
look at the client's system (docs, code, data), one of them says no to what doesn't earn its place,
and you get a register file with the questions to ask the client (Q) and the assumptions you'll work
on (ASM).

This is the kit from the talk. It ships with one example client, Eurokafa, so you can run exactly
what the talk showed, then point it at one of your own clients.

> The kit never contains client code. It points at it: `/setup` clones a client's repos into
> `workspace/`, the same way for the example client and for yours.

## Install

You can install vet as a plugin, or clone this repo. Both give you the same `/setup`, `/vet`,
`/history` and `/add-client`, and the same three agents.

### In Claude (one click)

If your organization has published vet to its plugin library on claude.ai, install **vet** from that
library in one click. It is then available in Claude Code too, including the VS Code extension.

To put it in your organization's library, an admin uploads this repo's plugin (the folder with
`.claude-plugin/plugin.json`) to the organization's plugins on claude.ai, or asks Claude Code to
publish it to the organization.

### In Claude Code (CLI or VS Code)

```
/plugin marketplace add daniloziva/agent-that-says-no
/plugin install vet@agent-that-says-no
```

In the VS Code extension you can also type `/plugins`, open **Marketplaces**, add
`daniloziva/agent-that-says-no`, then install **vet** from **Plugins**.

Then open an empty folder for your vet work and start Claude Code there. vet keeps `workspace/`
(client repos), `register/` (output) and `clients/local/` (your clients) in that folder. `/setup` also
writes a `.vet` file there, which switches on the write guard for that folder only. Installed as a plugin, the
commands carry the plugin's name: `/vet:setup eurokafa`, `/vet:vet Eurokafa: "…"`, `/vet:history`,
`/vet:add-client`. The repo's permission rules (`.claude/settings.json`) don't come with a plugin, so expect a few more
approval prompts than in the cloned repo; the guard hook does come with it.

### Or clone the repo

That is what the rest of this README shows.

## Prerequisites

- [Claude Code](https://code.claude.com)
- git
- Node 22 or newer (the example client's database uses Node's built-in SQLite)

## (a) Eurokafa, like the talk

```bash
git clone https://github.com/daniloziva/agent-that-says-no.git && cd agent-that-says-no && claude
```

Inside Claude Code:

```
/setup eurokafa
/vet Eurokafa: „Treba nam da možemo da stavimo kupca na čekanje.“
```

`/setup eurokafa` clones the example client system ([eurokafa-global-demo](https://github.com/daniloziva/eurokafa-global-demo)) into `workspace/`, installs
it and seeds its database. `/vet` writes one file to `register/`, then checks it against
[expected/eurokafa.md](expected/eurokafa.md) right away and shows the result.

A live agent won't reproduce the talk word for word. What matters is that it found the three things:
**everyone has the same payment term, the credit limit is unused, and payments are entered by hand.**
The wording of the questions will differ.

Run it a few times and compare:

```
/history Eurokafa
```

Curious what the agents were looking at? The example client is a real (tiny) app:

```bash
cd workspace/eurokafa-global-demo && npm run dev   # http://localhost:3000
```

## (b) One of your own clients

```
/add-client My Client https://github.com/me/my-client-app.git
```

A local folder works too: `/add-client My Client ~/code/my-client-app`. It is copied into
`workspace/` without `.env` files or build output; the original is never touched.

It takes about five minutes:

1. It fetches the code and scans it (`scripts/scan-client.mjs`): README, docs, how-tos, screenshots,
   config, code folders, schema, and any local SQLite database.
2. It asks only what the code can't tell: who sends requests and who you talk to them through, how
   to word questions for them, and the rules that always apply (like "always a detailed UAT").
3. It writes `clients/local/<slug>.json` and checks it (`scripts/check-client.mjs`): paths exist, the
   read-only query runs, and there are no passwords in the map.

`clients/local/` and `workspace/` are gitignored. For Postgres, MySQL or SQL Server, see the query
templates in [clients/README.md](clients/README.md).

```
/vet <Client>: "<a real request from that client>"
/history <Client>
```

`/history` lists every run for that client, newest first; `/history <Client> latest` shows the last
one in full.

### Worth knowing before you do

- **Where your code goes.** It stays on your machine, in `workspace/`. The agents read it and send what
  they read to the model, the same way any Claude Code session does. Nothing else is uploaded, and the
  kit has no server of its own.
- **Private repos** need your own git access. If `git clone <url>` works in your terminal, it works here.
- **Repos without docs.** The functional agent will have little to read and will lean on the technical
  agent. That's a useful finding in itself.
- **Data.** The technical agent only queries a database if your client map gives it a read-only
  command, and only with `SELECT`. Point it at a local or test copy, never at production.

## How it works

| Agent | Reads | Can't |
|-------|-------|-------|
| `functional` | docs, how-tos, config, screenshots | read code or data |
| `technical` | code; runs read-only `SELECT`s | write anything |
| `value` | the draft: findings, questions, proposals | write anything; it's the one that says no |

The `vet` skill orchestrates: functional and technical run in parallel, the draft goes to `value`,
and the result is written to `register/<date>-<client>-<summary>.md`.

**Read-only towards clients, enforced twice:**

1. by the agents' tool lists (no agent has Edit or Write), and
2. by [.claude/settings.json](.claude/settings.json): deny rules for `workspace/`, plus a hook
   ([.claude/hooks/guard-writes.mjs](.claude/hooks/guard-writes.mjs)) that blocks any file write outside
   `register/` (and `clients/local/` while onboarding) and obvious write commands inside `workspace/`.
   The plugin ships the same hook ([hooks/hooks.json](hooks/hooks.json)). It only acts in a folder
   with a `.vet` file, which `/setup` writes, so it never gets in the way of your other projects.

## Layout

```
agents/
  functional.md              docs only
  technical.md               code + read-only data queries
  value.md                   the agent that says no
.claude/
  agents -> ../agents        link, so the cloned repo finds the same agents
  skills/vet/                the orchestrator and the register template
  skills/history/            past runs per client
  skills/add-client/         onboarding for your own client
  skills/setup/              clones a client's repos into workspace/
  hooks/guard-writes.mjs     blocks writes outside register/
  settings.json
.claude-plugin/
  plugin.json                the plugin manifest (name: vet)
  marketplace.json           this repo as a one-plugin marketplace
hooks/hooks.json             the guard hook, as the plugin ships it
.vet                         marks a folder as a vet project (switches the guard on)
clients/
  eurokafa.json              the example map
  README.md                  map fields
  local/                     your clients (gitignored)
workspace/                   cloned client repos (gitignored)
register/                    Q and ASM output per request (gitignored)
expected/eurokafa.md         what a good Eurokafa run finds
scripts/                     setup-client.mjs, scan-client.mjs, check-client.mjs,
                             sql-sqlite.mjs, check-register.mjs (run by /vet, /history)
```

## License

TODO before publishing.
