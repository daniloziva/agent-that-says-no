#!/usr/bin/env node
// Looks through a client's repos in workspace/ and suggests the parts of its client map that can be
// read from the code: where the docs are, where the code is, the schema and a local database.
//   node scripts/scan-client.mjs <slug>
// Read-only. Prints JSON: one entry per repo plus a "suggested" block to paste into the map.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { extname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const kit = fileURLToPath(new URL('..', import.meta.url))
// Kit (this folder's parent): bundled scripts, example maps, expected results. Project (the
// current directory): workspace/, register/, clients/local/. Same folder when run from the repo;
// different when vet is installed as a plugin.
const home = process.cwd()
const slug = process.argv[2]
if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
  console.error('Usage: node scripts/scan-client.mjs <client-slug>')
  process.exit(1)
}
const mapPath = [join(kit, 'clients', `${slug}.json`), join(home, 'clients', 'local', `${slug}.json`)].find(existsSync)
if (!mapPath) {
  console.error(`No client map for "${slug}". Write clients/local/${slug}.json first.`)
  process.exit(1)
}
const map = JSON.parse(readFileSync(mapPath, 'utf8'))

const SKIP = new Set([
  'node_modules', '.git', 'dist', 'build', 'out', '.output', '.next', '.nuxt', '.tanstack', '.svelte-kit',
  'coverage', 'vendor', 'target', 'bin', 'obj', '.venv', 'venv', 'env', '__pycache__', '.idea', '.vscode',
  '.gradle', '.terraform', 'tmp', '.cache',
])
const DOC_DIRS = /^(docs?|documentation|wiki|how-?to|guides?|manuals?|help|handbook|user-?guide|screens(hots)?)$/i
const CODE_DIRS = /^(src|app|apps|lib|libs|server|api|backend|frontend|client|web|packages|services|cmd|internal|pkg|modules|core|domain)$/i
const CONFIG_DIRS = /^(config|configs|configuration|settings)$/i
const SCHEMA_FILE = /(^schema\.(sql|prisma|graphql|rb)$)|(\.prisma$)|(^structure\.sql$)/i
const MIGRATION_DIR = /^(migrations?|migrate|alembic|flyway|liquibase|db)$/i
const DB_FILE = /\.(db|sqlite3?)$/i
const IMAGE = /\.(png|jpe?g|gif|webp)$/i
const STACK = {
  'package.json': 'Node.js', 'requirements.txt': 'Python', 'pyproject.toml': 'Python', 'pom.xml': 'Java (Maven)',
  'build.gradle': 'Java/Kotlin (Gradle)', 'build.gradle.kts': 'Kotlin (Gradle)', 'go.mod': 'Go', 'composer.json': 'PHP',
  'Gemfile': 'Ruby', 'Cargo.toml': 'Rust', 'mix.exs': 'Elixir',
}
const MAX_FILES = 60000

const out = { client: map.name, repos: [], suggested: { functional_sources: [], technical_sources: [] }, notes: [] }

for (const repo of map.repos ?? []) {
  const root = join(home, 'workspace', repo.name)
  const rel = (p) => relative(home, p).split('\\').join('/')
  if (!existsSync(root)) {
    out.notes.push(`workspace/${repo.name} is missing: run node scripts/setup-client.mjs ${slug} first.`)
    continue
  }
  const r = {
    name: repo.name, stack: [], files: 0, by_extension: {}, readme: [], doc_dirs: [], markdown_outside_docs: 0,
    screenshots: 0, config: [], code_dirs: [], schema: [], migrations: [], databases: [], scripts: {},
  }
  let count = 0
  const walk = (dir, depth) => {
    if (depth > 7 || count > MAX_FILES) return
    let entries
    try { entries = readdirSync(dir, { withFileTypes: true }) } catch { return }
    for (const e of entries) {
      const p = join(dir, e.name)
      if (e.isDirectory()) {
        if (SKIP.has(e.name)) continue
        if (DOC_DIRS.test(e.name)) r.doc_dirs.push(rel(p))
        if (depth === 0 && CODE_DIRS.test(e.name)) r.code_dirs.push(rel(p))
        if (depth <= 1 && CONFIG_DIRS.test(e.name)) r.config.push(rel(p))
        if (MIGRATION_DIR.test(e.name) && depth <= 3) r.migrations.push(rel(p))
        walk(p, depth + 1)
        continue
      }
      if (!e.isFile()) continue
      count++
      const ext = extname(e.name).toLowerCase() || e.name
      r.by_extension[ext] = (r.by_extension[ext] ?? 0) + 1
      if (depth === 0 && STACK[e.name]) r.stack.push(STACK[e.name])
      if (depth === 0 && /^readme/i.test(e.name)) r.readme.push(rel(p))
      if (SCHEMA_FILE.test(e.name)) r.schema.push(rel(p))
      if (DB_FILE.test(e.name)) {
        try { if (statSync(p).size > 0) r.databases.push(rel(p)) } catch {}
      }
      const inDocs = rel(p).split('/').some((seg) => DOC_DIRS.test(seg))
      if (IMAGE.test(e.name) && inDocs) r.screenshots++
      if (ext === '.md' && !inDocs && depth > 0) r.markdown_outside_docs++
    }
  }
  walk(root, 0)
  r.files = count
  r.by_extension = Object.fromEntries(Object.entries(r.by_extension).sort((a, b) => b[1] - a[1]).slice(0, 8))
  // Keep only top-most doc dirs (docs/screens is covered by docs/).
  r.doc_dirs = r.doc_dirs.filter((d) => !r.doc_dirs.some((o) => o !== d && d.startsWith(`${o}/`)))
  r.migrations = r.migrations.filter((d) => !r.migrations.some((o) => o !== d && d.startsWith(`${o}/`)))
  try {
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
    r.scripts = Object.fromEntries(Object.entries(pkg.scripts ?? {}).filter(([k]) => /seed|sql|db|migrat|setup|dev|start/i.test(k)))
  } catch {}
  if (count > MAX_FILES) out.notes.push(`${repo.name}: stopped counting at ${MAX_FILES} files; it is a large repo.`)

  // Functional agent: what a user sees. Docs, README, config, screenshots. Never code.
  out.suggested.functional_sources.push(...r.readme, ...r.doc_dirs, ...r.config)
  // Technical agent: code, schema, migrations, config. Whole repo when nothing obvious stands out.
  const tech = [...r.code_dirs, ...r.migrations, ...r.schema.filter((s) => !r.code_dirs.some((c) => s.startsWith(`${c}/`))), ...r.config]
  out.suggested.technical_sources.push(...(tech.length ? tech : [rel(root)]))
  if (!r.readme.length && !r.doc_dirs.length) {
    out.notes.push(`${repo.name}: no README and no docs folder. The functional agent will have little to read and will lean on the technical agent. That is a useful finding in itself.`)
  }
  out.repos.push(r)
}

const dbs = out.repos.flatMap((r) => r.databases)
if (dbs.length === 1) {
  out.suggested.data = {
    kind: 'sqlite',
    ...(out.repos.flatMap((r) => r.schema)[0] ? { schema: out.repos.flatMap((r) => r.schema)[0] } : {}),
    query: `node scripts/sql-sqlite.mjs ${dbs[0]} "<SQL>"`,
  }
} else if (dbs.length > 1) {
  out.notes.push(`Found ${dbs.length} SQLite files; pick one for data.query: ${dbs.join(', ')}`)
} else {
  out.notes.push('No local SQLite database found. For Postgres/MySQL/SQL Server see clients/README.md (credentials in an environment variable, never in the map), or leave data out.')
}
out.suggested.functional_sources = [...new Set(out.suggested.functional_sources)]
out.suggested.technical_sources = [...new Set(out.suggested.technical_sources)]

console.log(JSON.stringify(out, null, 2))
