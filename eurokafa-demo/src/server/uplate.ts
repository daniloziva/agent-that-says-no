import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { all, getDb } from './db'

export const listUplate = createServerFn({ method: 'GET' }).handler(async () =>
  all<{ id: number; datum_izvoda: string; broj_izvoda: string; iznos: number; poziv_na_broj: string | null; kupac: string; uneo: string; datum_unosa: string }>(
    `SELECT u.id, u.datum_izvoda, u.broj_izvoda, u.iznos, u.poziv_na_broj, k.naziv AS kupac, u.uneo, u.datum_unosa
     FROM uplate u JOIN kupci k ON k.id = u.kupac_id
     ORDER BY u.datum_unosa DESC, u.id DESC LIMIT 20`,
  ),
)

// Jedini način da uplata uđe u sistem: ručni unos stavke sa izvoda.
export const unesiUplatu = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      kupac_id: z.number().int(),
      datum_izvoda: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      broj_izvoda: z.string().min(1),
      iznos: z.number().positive(),
      poziv_na_broj: z.string().nullable(),
    }),
  )
  .handler(async ({ data }) => {
    getDb()
      .prepare(
        `INSERT INTO uplate (kupac_id, datum_izvoda, broj_izvoda, iznos, poziv_na_broj, uneo, datum_unosa)
         VALUES (?, ?, ?, ?, ?, 'knjigovodstvo', ?)`,
      )
      .run(data.kupac_id, data.datum_izvoda, data.broj_izvoda, data.iznos, data.poziv_na_broj, new Date().toISOString().slice(0, 10))
    return { ok: true }
  })
