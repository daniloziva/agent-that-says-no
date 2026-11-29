import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { all, get, getDb } from './db'

export const LIMIT_PREKORACEN = 'Porudžbina prelazi kreditni limit kupca.'

export const listPorudzbine = createServerFn({ method: 'GET' }).handler(async () =>
  all<{ id: number; broj: string; datum: string; status: string; iznos: number; kupac: string; kupac_id: number }>(
    `SELECT p.id, p.broj, p.datum, p.status, p.iznos, k.naziv AS kupac, k.id AS kupac_id
     FROM porudzbine p JOIN kupci k ON k.id = p.kupac_id
     ORDER BY p.datum DESC, p.id DESC LIMIT 200`,
  ),
)

export const listArtikli = createServerFn({ method: 'GET' }).handler(async () =>
  all<{ id: number; sifra: string; naziv: string; jm: string; cena: number }>('SELECT * FROM artikli ORDER BY naziv'),
)

export const createPorudzbina = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      kupac_id: z.number().int(),
      artikal_id: z.number().int(),
      kolicina: z.number().positive(),
    }),
  )
  .handler(async ({ data }) => {
    const artikal = get<{ cena: number }>('SELECT cena FROM artikli WHERE id = ?', data.artikal_id)
    const kupac = get<{ kreditni_limit: number | null; dug: number }>(
      `SELECT k.kreditni_limit,
         COALESCE((SELECT SUM(iznos) FROM porudzbine p WHERE p.kupac_id = k.id AND p.status != 'fakturisana'), 0)
         + COALESCE((SELECT SUM(iznos) FROM porudzbine p WHERE p.kupac_id = k.id AND p.status = 'fakturisana'), 0)
         - COALESCE((SELECT SUM(iznos) FROM uplate u WHERE u.kupac_id = k.id), 0) AS dug
       FROM kupci k WHERE k.id = ?`,
      data.kupac_id,
    )
    if (!artikal || !kupac) throw new Error('Nepoznat kupac ili artikal.')
    const iznos = artikal.cena * data.kolicina

    // Provera limita radi samo kad je limit postavljen (kreditni_limit nije NULL).
    if (kupac.kreditni_limit !== null && kupac.dug + iznos > kupac.kreditni_limit) {
      return { ok: false as const, poruka: LIMIT_PREKORACEN }
    }

    const db = getDb()
    const max = get<{ n: number }>('SELECT COUNT(*) AS n FROM porudzbine')?.n ?? 0
    const broj = `P-2026-${String(max + 1).padStart(5, '0')}`
    const datum = new Date().toISOString().slice(0, 10)
    const { lastInsertRowid } = db
      .prepare("INSERT INTO porudzbine (broj, kupac_id, datum, status, iznos) VALUES (?, ?, ?, 'nova', ?)")
      .run(broj, data.kupac_id, datum, iznos)
    db.prepare('INSERT INTO stavke_porudzbine (porudzbina_id, artikal_id, kolicina, cena) VALUES (?, ?, ?, ?)').run(
      Number(lastInsertRowid),
      data.artikal_id,
      data.kolicina,
      artikal.cena,
    )
    return { ok: true as const, broj }
  })
