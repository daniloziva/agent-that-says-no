---
name: setup
description: Bring a client's repos into workspace/ and prepare them (clone, install, seed). Usage /setup <client-slug>
argument-hint: <client-slug>
allowed-tools: Bash(node ${CLAUDE_SKILL_DIR}/../../../scripts/setup-client.mjs:*), Read, Glob
---

Kit (bundled scripts and example maps): `${CLAUDE_SKILL_DIR}/../../..`. Project: the current working
directory, where `workspace/` and `clients/local/` live. From the cloned repo they are the same folder.

Set up the client `$ARGUMENTS` for vet.

1. If `$ARGUMENTS` is empty, list the slugs from `clients/*.json` in the kit and `clients/local/*.json` in the project and ask
   which one.
2. Run `node ${CLAUDE_SKILL_DIR}/../../../scripts/setup-client.mjs $ARGUMENTS` and show its output.
3. If it fails because a private repo needs access, say: "This repo needs your own git access
   (SSH key or a credential helper). Check that `git clone <url>` works in a terminal, then run
   /setup again." Do not try to fix credentials yourself.
4. When it succeeds, tell the user the next step, for example:
   `/vet Eurokafa: „Treba nam da možemo da stavimo kupca na čekanje.“`

Do not edit anything under `workspace/`. The script is the only thing that writes there.
