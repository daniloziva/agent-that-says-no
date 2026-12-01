#!/usr/bin/env node
// Checks a client map before the first /vet: required fields, paths that exist, a working read-only
// query, and nothing that looks like a secret.
//   node scripts/check-client.mjs <slug>
// Exit 0 when there are no errors (warnings are fine).
import { execSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const kit = fileURLToPath(new URL('..', import.meta.url))
// Kit (this folder's parent): bundled scripts, example maps, expected results. Project (the
// current directory): workspace/, register/, clients/local/. Same folder when run from the repo;
// different when vet is installed as a plugin.
const home = process.cwd()
const slug = process.argv[2]
if (!slug) {
  console.error('Usage: node scripts/check-client.mjs <client-slug>')
  process.exit(1)
}
const mapPath = [join(kit, 'clients', `${slug}.json`), join(home, 'clients', 'local', `${slug}.json`)].find(existsSync)
if (!mapPath) {
  console.error(`FAIL  no client map for "${slug}" in clients/ or clients/local/`)
  process.exit(1)
}

const errors = []
const warnings = []
const raw = readFileSync(mapPath, 'utf8')
let map
try {
  map = JSON.parse(raw)
} catch (e) {
  console.error(`FAIL  ${mapPath.replace(kit, '').replace(home + '/', '')} is not valid JSON: ${e.message}`)
  process.exit(1)
}

// Fields
if (map.slug !== slug || basename(mapPath) !== `${slug}.json`) errors.push(`slug "${map.slug}" must match the file name ${slug}.json`)
if (!/^[a-z0-9-]+$/.test(map.slug ?? '')) errors.push('slug: lowercase letters, digits and dashes only')
for (const f of ['name', 'language', 'communication']) {
  if (typeof map[f] !== 'string' || !map[f].trim()) errors.push(`${f} is required`)
}
if (!Array.isArray(map.repos) || !map.repos.length) errors.push('repos: at least one repo')
if (!Array.isArray(map.functional_sources)) errors.push('functional_sources must be a list (it may be empty)')
else if (!map.functional_sources.length) warnings.push('functional_sources is empty: the functional agent has nothing to read. That is a finding, but check it is true.')
if (!Array.isArray(map.technical_sources) || !map.technical_sources.length) errors.push('technical_sources: at least one path')
if (!Array.isArray(map.contacts) || !map.contacts.length) errors.push('contacts: at least one person')
else {
  const names = new Set(map.contacts.map((c) => c.name))
  for (const c of map.contacts) {
    if (!c.name || !['client', 'internal'].includes(c.side)) errors.push(`contact ${JSON.stringify(c.name ?? c)}: needs name and side "client" or "internal"`)
    if (c.reach_via && !names.has(c.reach_via)) warnings.push(`contact ${c.name}: reach_via "${c.reach_via}" is not in contacts`)
  }
}

// Paths
for (const r of map.repos ?? []) {
  if (!r.name) errors.push('every repo needs a name')
  else if (!existsSync(join(home, 'workspace', r.name))) errors.push(`workspace/${r.name} is missing: run node scripts/setup-client.mjs ${slug}`)
  if (!r.url && !r.local_source) errors.push(`repo ${r.name}: needs url or local_source`)
}
for (const key of ['functional_sources', 'technical_sources']) {
  for (const p of map[key] ?? []) {
    if (!p.startsWith('workspace/')) errors.push(`${key}: "${p}" must be a path under workspace/`)
    else if (!existsSync(join(home, p))) errors.push(`${key}: "${p}" does not exist`)
  }
}
const srcIntoCode = (map.functional_sources ?? []).filter((p) => /(^|\/)(src|app|lib|server|api|backend)(\/|$)/.test(p.replace(/^workspace\/[^/]+\//, '')))
if (srcIntoCode.length) warnings.push(`functional_sources look like code (${srcIntoCode.join(', ')}). The functional agent should see only what a user sees.`)

// Secrets
const secret = [
  [/[a-z][a-z0-9+.-]*:\/\/[^\s:@/"]+:[^\s@/"]+@/i, 'a URL with a user and password'],
  [/\b(password|passwd|pwd|secret|api[_-]?key|access[_-]?token)\b\s*["']?\s*[=:]\s*["']?[^\s"'$<{]/i, 'a password or key'],
  [/\b(sk-[A-Za-z0-9]{10,}|ghp_[A-Za-z0-9]{10,}|github_pat_[A-Za-z0-9_]{10,}|xox[bpa]-[A-Za-z0-9-]{10,}|AKIA[A-Z0-9]{12,})/, 'an API token'],
]
for (const [re, what] of secret) if (re.test(raw)) errors.push(`the map contains what looks like ${what}. Put credentials in an environment variable and refer to it as $NAME.`)

// Data
if (map.data) {
  const q = map.data.query
  if (typeof q !== 'string' || !q.includes('<SQL>')) errors.push('data.query must be a command with <SQL> as the placeholder')
  else if (errors.length === 0) {
    try {
      const cmd = q.replace('<SQL>', 'SELECT 1 AS ok')
      execSync(cmd, { cwd: home, stdio: 'pipe', timeout: 30000 })
      console.log('PASS  data.query runs (SELECT 1)')
    } catch (e) {
      errors.push(`data.query failed on SELECT 1: ${String(e.stderr || e.message).trim().split('\n')[0]}`)
    }
  }
  if (map.data.schema && !existsSync(join(home, map.data.schema))) warnings.push(`data.schema "${map.data.schema}" does not exist`)
} else {
  warnings.push('no data section: the technical agent will work from code alone and cannot count anything.')
}

for (const w of warnings) console.log(`WARN  ${w}`)
for (const e of errors) console.log(`FAIL  ${e}`)
if (errors.length) process.exit(1)
console.log(`OK    ${map.name} is ready. Next: /vet ${map.name}: "<a real request from that client>"`)
