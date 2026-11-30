#!/usr/bin/env node
// One read-only SELECT against a local SQLite file, for the technical agent.
//   node scripts/sql-sqlite.mjs <path/to/file.db> "SELECT …"
// The file is opened read-only and only a single SELECT (or WITH … SELECT) is accepted.
import { existsSync } from 'node:fs'

// node:sqlite prints an "experimental" warning on import; it is noise in the agent's output.
process.removeAllListeners('warning')
const { DatabaseSync } = await import('node:sqlite')

const [file, ...rest] = process.argv.slice(2)
const sql = rest.join(' ').trim().replace(/;\s*$/, '')
if (!file || !sql) {
  console.error('Usage: node scripts/sql-sqlite.mjs <file.db> "SELECT ..."')
  process.exit(1)
}
if (!/^(select|with)\b/i.test(sql) || sql.includes(';')) {
  console.error('Only one SELECT is allowed.')
  process.exit(1)
}
if (!existsSync(file)) {
  console.error(`No database at ${file}. Has the client's setup (seed) run?`)
  process.exit(1)
}
const db = new DatabaseSync(file, { readOnly: true })
const rows = db.prepare(sql).all()
db.close()
if (rows.length === 0) console.log('(no rows)')
else console.table(rows.map((r) => ({ ...r })))
