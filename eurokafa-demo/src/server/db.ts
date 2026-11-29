import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

const DB_PATH = process.env.EUROKAFA_DB ?? resolve(process.cwd(), 'data/eurokafa.db')
let db: DatabaseSync | undefined

export function getDb(): DatabaseSync {
  if (!db) {
    if (!existsSync(DB_PATH)) throw new Error('Baza ne postoji. Pokreni: npm run seed')
    db = new DatabaseSync(DB_PATH)
  }
  return db
}

// node:sqlite vraća objekte bez prototipa; ovo ih pretvara u obične objekte za serijalizaciju.
export function all<T>(sql: string, ...params: Array<string | number | null>): T[] {
  return getDb().prepare(sql).all(...params).map((r) => ({ ...r }) as T)
}

export function get<T>(sql: string, ...params: Array<string | number | null>): T | undefined {
  const row = getDb().prepare(sql).get(...params)
  return row ? ({ ...row } as T) : undefined
}
