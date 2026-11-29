import { createFileRoute, Link } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { listKupciIzbor } from '~/server/kupci'
import { createPorudzbina, listArtikli } from '~/server/porudzbine'

export const Route = createFileRoute('/porudzbine/nova')({
  loader: async () => ({ kupci: await listKupciIzbor(), artikli: await listArtikli() }),
  component: NovaPorudzbina,
})

function NovaPorudzbina() {
  const { kupci, artikli } = Route.useLoaderData()
  const [rezultat, setRezultat] = useState<{ ok: boolean; tekst: string } | null>(null)

  async function posalji(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const r = await createPorudzbina({
      data: {
        kupac_id: Number(f.get('kupac_id')),
        artikal_id: Number(f.get('artikal_id')),
        kolicina: Number(f.get('kolicina')),
      },
    })
    setRezultat(r.ok ? { ok: true, tekst: `Porudžbina ${r.broj} je kreirana.` } : { ok: false, tekst: r.poruka })
  }

  return (
    <>
      <p><Link to="/porudzbine">← Porudžbine</Link></p>
      <h1>Nova porudžbina</h1>
      <form onSubmit={posalji}>
        <label htmlFor="kupac_id">Kupac</label>
        <select id="kupac_id" name="kupac_id">
          {kupci.map((k) => <option key={k.id} value={k.id}>{k.naziv} ({k.sifra})</option>)}
        </select>
        <label htmlFor="artikal_id">Artikal</label>
        <select id="artikal_id" name="artikal_id">
          {artikli.map((a) => <option key={a.id} value={a.id}>{a.naziv} — {a.cena} RSD/{a.jm}</option>)}
        </select>
        <label htmlFor="kolicina">Količina</label>
        <input id="kolicina" name="kolicina" type="number" min={1} defaultValue={1} />
        <button type="submit">Kreiraj porudžbinu</button>
        {rezultat && <span className={rezultat.ok ? 'uspeh' : 'greska'}>{rezultat.tekst}</span>}
      </form>
    </>
  )
}
