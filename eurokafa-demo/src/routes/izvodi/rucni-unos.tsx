import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { iznos } from '~/format'
import { listKupciIzbor } from '~/server/kupci'
import { listUplate, unesiUplatu } from '~/server/uplate'

export const Route = createFileRoute('/izvodi/rucni-unos')({
  loader: async () => ({ kupci: await listKupciIzbor(), uplate: await listUplate() }),
  component: RucniUnos,
})

function RucniUnos() {
  const { kupci, uplate } = Route.useLoaderData()
  const router = useRouter()
  const [poruka, setPoruka] = useState<string | null>(null)

  async function sacuvaj(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    const poziv = String(f.get('poziv_na_broj') ?? '').trim()
    await unesiUplatu({
      data: {
        kupac_id: Number(f.get('kupac_id')),
        datum_izvoda: String(f.get('datum_izvoda')),
        broj_izvoda: String(f.get('broj_izvoda')),
        iznos: Number(f.get('iznos')),
        poziv_na_broj: poziv === '' ? null : poziv,
      },
    })
    form.reset()
    setPoruka('Uplata je uneta.')
    await router.invalidate()
  }

  return (
    <>
      <h1>Izvodi — ručni unos uplate</h1>
      <p className="hint">Prepišite stavku sa izvoda banke. Jedna stavka izvoda = jedna uplata.</p>
      <form onSubmit={sacuvaj}>
        <label htmlFor="kupac_id">Kupac</label>
        <select id="kupac_id" name="kupac_id">
          {kupci.map((k) => <option key={k.id} value={k.id}>{k.naziv} ({k.sifra})</option>)}
        </select>
        <label htmlFor="datum_izvoda">Datum izvoda</label>
        <input id="datum_izvoda" name="datum_izvoda" type="date" required />
        <label htmlFor="broj_izvoda">Broj izvoda</label>
        <input id="broj_izvoda" name="broj_izvoda" required placeholder="IZV-20261127" />
        <label htmlFor="iznos">Iznos (RSD)</label>
        <input id="iznos" name="iznos" type="number" min={1} step="0.01" required />
        <label htmlFor="poziv_na_broj">Poziv na broj</label>
        <input id="poziv_na_broj" name="poziv_na_broj" placeholder="P-2026-00001" />
        <button type="submit">Unesi uplatu</button>
        {poruka && <span className="uspeh">{poruka}</span>}
      </form>

      <h2>Poslednje unete uplate</h2>
      <table>
        <thead><tr><th>Uneto</th><th>Uneo</th><th>Datum izvoda</th><th>Izvod</th><th>Kupac</th><th>Poziv na broj</th><th className="num">Iznos</th></tr></thead>
        <tbody>
          {uplate.map((u) => (
            <tr key={u.id}><td>{u.datum_unosa}</td><td>{u.uneo}</td><td>{u.datum_izvoda}</td><td>{u.broj_izvoda}</td><td>{u.kupac}</td><td>{u.poziv_na_broj ?? '—'}</td><td className="num">{iznos(u.iznos)}</td></tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
