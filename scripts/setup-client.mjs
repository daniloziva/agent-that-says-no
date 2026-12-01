#!/usr/bin/env node
// Brings a client's repos into workspace/ and runs their setup commands.
//   node scripts/setup-client.mjs <slug>
// Map: clients/<slug>.json or clients/local/<slug>.json.
// Per repo: an existing workspace/<name> is left alone; otherwise copy from local_source if it
// exists (a folder on this machine, copied without .env files or build output), else git clone the url.
import { execSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const kit = fileURLToPath(new URL('..', import.meta.url))
// Kit (this folder's parent): bundled scripts, example maps, expected results. Project (the
// current directory): workspace/, register/, clients/local/. Same folder when run from the repo;
// different when vet is installed as a plugin.
const home = process.cwd()
const slug = process.argv[2]
if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
  console.error('Usage: node scripts/setup-client.mjs <client-slug>')
  process.exit(1)
}

const mapPath = [join(kit, 'clients', `${slug}.json`), join(home, 'clients', 'local', `${slug}.json`)].find(existsSync)
if (!mapPath) {
  console.error(`No client map for "${slug}" in clients/ or clients/local/. Run /add-client first.`)
  process.exit(1)
}
const map = JSON.parse(readFileSync(mapPath, 'utf8'))
const workspace = join(home, 'workspace')
mkdirSync(workspace, { recursive: true })
// Marks this folder as a vet project, so the guard hook protects workspace/ here (and only here).
if (!existsSync(join(home, '.vet'))) writeFileSync(join(home, '.vet'), 'vet project: the guard hook allows writes only to register/ and clients/local/ here.\n')

const SKIP = new Set([
  'node_modules', '.git', 'dist', 'build', '.output', '.next', '.nuxt', '.tanstack', '.svelte-kit',
  'coverage', 'target', 'bin', 'obj', '.venv', 'venv', '__pycache__', '.idea', '.vscode', '.cache',
])
// Never copy secrets from a local folder: .env, .env.local, … (.env.example is fine).
const SECRET = /^\.env(\.(?!example$|sample$|template$)[\w.-]+)?$/
const run = (cmd, cwd) => {
  console.log(`  $ ${cmd}`)
  execSync(cmd, { cwd, stdio: 'inherit' })
}

console.log(`Client: ${map.name} (${mapPath.replace(kit, '').replace(home + '/', '')})`)
for (const repo of map.repos ?? []) {
  const dest = join(workspace, repo.name)
  console.log(`\n${repo.name}`)
  if (existsSync(dest)) {
    console.log(`  already in workspace/${repo.name}, leaving it as it is (delete the folder to fetch it again)`)
  } else {
    const local = repo.local_source ? resolve(home, repo.local_source.replace(/^~(?=\/|$)/, homedir())) : null
    if (local && existsSync(local)) {
      console.log(`  copying from ${repo.local_source}`)
      cpSync(local, dest, {
        recursive: true,
        filter: (src) => !SKIP.has(basename(src)) && !SECRET.test(basename(src)),
      })
    } else if (repo.url) {
      run(`git clone --depth 1 ${JSON.stringify(repo.url)} ${JSON.stringify(dest)}`, workspace)
    } else if (local) {
      console.error(`  folder not found: ${local} (from local_source "${repo.local_source}")`)
      process.exit(1)
    } else {
      console.error(`  no url and no local_source for ${repo.name}`)
      process.exit(1)
    }
  }
  for (const cmd of repo.setup ?? []) run(cmd, dest)
}

console.log(`\nReady. Next: /vet ${map.name}: "<the client's request>"`)
