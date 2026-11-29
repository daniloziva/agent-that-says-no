import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { all, get, getDb } from './db'

export type Kupac = {
  id: number
  sifra: string
  naziv: string
  pib: string
  grad: string
  adresa: string
  kontakt_osoba: string
  telefon: string
  email: string
  komercijalista: string
  rok_placanja: number
  kreditni_limit: number | null
  aktivan: number
  datum_otvaranja: string
}

export type KupacRed = Pick<Kupac, 'id' | 'sifra' | 'naziv' | 'grad' | 'komercijalista' | 'rok_placanja'> & {
  saldo: number
}

// Otvoreni dug = fakturisane porudžbine minus unete uplate.
const SALDO = `(
  COALESCE((SELECT SUM(iznos) FROM porudzbine p WHERE p.kupac_id = k.id AND p.status = 'fakturisana'), 0)
  - COALESCE((SELECT SUM(iznos) FROM uplate u WHERE u.kupac_id = k.id), 0)
)`

export const listKupci = createServerFn({ method: 'GET' }).handler(async () =>
  all<KupacRed>(`SELECT k.id, k.sifra, k.naziv, k.grad, k.komercijalista, k.rok_placanja, ${SALDO} AS saldo
                 FROM kupci k ORDER BY k.naziv`),
)

export const getKupac = createServerFn({ method: 'GET' })
  .validator(z.object({ id: z.coerce.number().int() }))
  .handler(async ({ data }) => {
    const kupac = get<Kupac & { saldo: number }>(`SELECT k.*, ${SALDO} AS saldo FROM kupci k WHERE k.id = ?`, data.id)
    if (!kupac) throw new Error('Kupac nije pronađen.')
    const porudzbine = all<{ id: number; broj: string; datum: string; status: string; datum_fakture: string | null; iznos: number }>(
      'SELECT id, broj, datum, status, datum_fakture, iznos FROM porudzbine WHERE kupac_id = ? ORDER BY datum DESC',
      data.id,
    )
    const uplate = all<{ id: number; datum_izvoda: string; broj_izvoda: string; iznos: number; poziv_na_broj: string | null }>(
      'SELECT id, datum_izvoda, broj_izvoda, iznos, poziv_na_broj FROM uplate WHERE kupac_id = ? ORDER BY datum_izvoda DESC',
      data.id,
    )
    return { kupac, porudzbine, uplate }
  })

export const updateUslovi = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      id: z.number().int(),
      rok_placanja: z.number().int().min(0).max(365),
      kreditni_limit: z.number().min(0).nullable(),
    }),
  )
  .handler(async ({ data }) => {
    getDb()
      .prepare('UPDATE kupci SET rok_placanja = ?, kreditni_limit = ? WHERE id = ?')
      .run(data.rok_placanja, data.kreditni_limit, data.id)
    return { ok: true }
  })

export const listKupciIzbor = createServerFn({ method: 'GET' }).handler(async () =>
  all<{ id: number; sifra: string; naziv: string }>('SELECT id, sifra, naziv FROM kupci WHERE aktivan = 1 ORDER BY naziv'),
)
