---
description: Bring a client's repos into workspace/ and prepare them (clone, install, seed). Usage /vtk-setup <client-slug>
argument-hint: <client-slug>
allowed-tools: Bash(node scripts/setup-client.mjs:*), Read, Glob
---

Set up the client `$ARGUMENTS` for vtk-vet.

1. If `$ARGUMENTS` is empty, list the slugs from `clients/*.json` and `clients/local/*.json` and ask
   which one.
2. Run `node scripts/setup-client.mjs $ARGUMENTS` and show its output.
3. If it fails because a private repo needs access, say: "This repo needs your own git access
   (SSH key or a credential helper). Check that `git clone <url>` works in a terminal, then run
   /vtk-setup again." Do not try to fix credentials yourself.
4. When it succeeds, tell the user the next step, for example:
   `/vtk-vet Eurokafa: „Treba nam da možemo da stavimo kupca na čekanje.“`

Do not edit anything under `workspace/`. The script is the only thing that writes there.
