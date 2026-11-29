import { createFileRoute, Link, useRouter } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { iznos, STATUS } from '~/format'
import { getKupac, updateUslovi } from '~/server/kupci'

export const Route = createFileRoute('/kupci/$kupacId')({
  loader: ({ params }) => getKupac({ data: { id: Number(params.kupacId) } }),
  component: KupacDetalji,
})

function KupacDetalji() {
  const { kupac, porudzbine, uplate } = Route.useLoaderData()
  const router = useRouter()
  const [poruka, setPoruka] = useState<string | null>(null)

  async function sacuvaj(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const limit = String(f.get('kreditni_limit') ?? '').trim()
    await updateUslovi({
      data: {
        id: kupac.id,
        rok_placanja: Number(f.get('rok_placanja')),
        kreditni_limit: limit === '' ? null : Number(limit),
      },
    })
    setPoruka('Uslovi su sačuvani.')
    await router.invalidate()
  }

  return (
    <>
      <p><Link to="/kupci">← Kupci</Link></p>
      <h1>{kupac.naziv}</h1>
      <dl>
        <dt>Šifra</dt><dd>{kupac.sifra}</dd>
        <dt>PIB</dt><dd>{kupac.pib}</dd>
        <dt>Adresa</dt><dd>{kupac.adresa}, {kupac.grad}</dd>
        <dt>Kontakt osoba</dt><dd>{kupac.kontakt_osoba}, {kupac.telefon}, {kupac.email}</dd>
        <dt>Komercijalista</dt><dd>{kupac.komercijalista}</dd>
        <dt>Kupac od</dt><dd>{kupac.datum_otvaranja}</dd>
        <dt>Saldo (otvoreni dug)</dt><dd>{iznos(kupac.saldo)}</dd>
      </dl>

      <h2>Uslovi plaćanja</h2>
      <form onSubmit={sacuvaj}>
        <label htmlFor="rok_placanja">Rok plaćanja (dana)</label>
        <input id="rok_placanja" name="rok_placanja" type="number" min={0} defaultValue={kupac.rok_placanja} />
        <label htmlFor="kreditni_limit">Kreditni limit (RSD)</label>
        <div>
          <input id="kreditni_limit" name="kreditni_limit" type="number" min={0} defaultValue={kupac.kreditni_limit ?? ''} placeholder="nije postavljen" />
          <div className="hint">Prazno = bez limita. Sa limitom, porudžbina koja ga prelazi se odbija.</div>
        </div>
        <button type="submit">Sačuvaj</button>
        {poruka && <span className="uspeh">{poruka}</span>}
      </form>

      <h2>Porudžbine ({porudzbine.length})</h2>
      <table>
        <thead><tr><th>Broj</th><th>Datum</th><th>Status</th><th>Faktura</th><th className="num">Iznos</th></tr></thead>
        <tbody>
          {porudzbine.map((p) => (
            <tr key={p.id}><td>{p.broj}</td><td>{p.datum}</td><td>{STATUS[p.status]}</td><td>{p.datum_fakture ?? '—'}</td><td className="num">{iznos(p.iznos)}</td></tr>
          ))}
        </tbody>
      </table>

      <h2>Uplate ({uplate.length})</h2>
      <table>
        <thead><tr><th>Datum izvoda</th><th>Izvod</th><th>Poziv na broj</th><th className="num">Iznos</th></tr></thead>
        <tbody>
          {uplate.map((u) => (
            <tr key={u.id}><td>{u.datum_izvoda}</td><td>{u.broj_izvoda}</td><td>{u.poziv_na_broj ?? '—'}</td><td className="num">{iznos(u.iznos)}</td></tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
