// Upit nad bazom samo za čitanje: npm run --silent sql -- "SELECT ..."
// Baza se otvara read-only; prihvata se samo jedan SELECT (ili WITH … SELECT).
import { existsSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { DB_PATH } from './db-path.mjs'

const sql = process.argv.slice(2).join(' ').trim().replace(/;\s*$/, '')
if (!sql) {
  console.error('Upotreba: npm run --silent sql -- "SELECT ..."')
  process.exit(1)
}
if (!/^(select|with)\b/i.test(sql) || sql.includes(';')) {
  console.error('Dozvoljen je samo jedan SELECT upit.')
  process.exit(1)
}
if (!existsSync(DB_PATH)) {
  console.error('Baza ne postoji. Pokreni: npm run seed')
  process.exit(1)
}
const db = new DatabaseSync(DB_PATH, { readOnly: true })
const rows = db.prepare(sql).all()
db.close()
if (rows.length === 0) {
  console.log('(nema redova)')
} else {
  console.table(rows.map((r) => ({ ...r })))
}
