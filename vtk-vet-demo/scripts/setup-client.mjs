#!/usr/bin/env node
// Brings a client's repos into workspace/ and runs their setup commands.
//   node scripts/setup-client.mjs <slug>
// Map: clients/<slug>.json or clients/local/<slug>.json.
// Per repo: an existing workspace/<name> is left alone; otherwise copy from local_source if it
// exists (the monorepo during development), else git clone the url.
import { execSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readFileSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const kit = fileURLToPath(new URL('..', import.meta.url))
const slug = process.argv[2]
if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
  console.error('Usage: node scripts/setup-client.mjs <client-slug>')
  process.exit(1)
}

const mapPath = [join(kit, 'clients', `${slug}.json`), join(kit, 'clients', 'local', `${slug}.json`)].find(existsSync)
if (!mapPath) {
  console.error(`No client map for "${slug}" in clients/ or clients/local/. Run /vtk-add-client first.`)
  process.exit(1)
}
const map = JSON.parse(readFileSync(mapPath, 'utf8'))
const workspace = join(kit, 'workspace')
mkdirSync(workspace, { recursive: true })

const SKIP = new Set(['node_modules', '.git', 'dist', '.output', '.tanstack'])
const run = (cmd, cwd) => {
  console.log(`  $ ${cmd}`)
  execSync(cmd, { cwd, stdio: 'inherit' })
}

console.log(`Client: ${map.name} (${mapPath.replace(kit, '')})`)
for (const repo of map.repos ?? []) {
  const dest = join(workspace, repo.name)
  console.log(`\n${repo.name}`)
  if (existsSync(dest)) {
    console.log(`  already in workspace/${repo.name}, leaving it as it is (delete the folder to fetch it again)`)
  } else {
    const local = repo.local_source ? resolve(kit, repo.local_source) : null
    if (local && existsSync(local)) {
      console.log(`  copying from ${repo.local_source}`)
      cpSync(local, dest, {
        recursive: true,
        filter: (src) => !SKIP.has(basename(src)) && !/\.db(-\w+)?$/.test(src),
      })
    } else if (repo.url) {
      run(`git clone --depth 1 ${JSON.stringify(repo.url)} ${JSON.stringify(dest)}`, workspace)
    } else {
      console.error(`  no url and no local_source for ${repo.name}`)
      process.exit(1)
    }
  }
  for (const cmd of repo.setup ?? []) run(cmd, dest)
}

console.log(`\nReady. Next: /vtk-vet ${map.name}: "<the client's request>"`)
