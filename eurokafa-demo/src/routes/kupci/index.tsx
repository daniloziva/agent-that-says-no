import { createFileRoute, Link } from '@tanstack/react-router'
import { iznos } from '~/format'
import { listKupci } from '~/server/kupci'

export const Route = createFileRoute('/kupci/')({
  loader: () => listKupci(),
  component: Kupci,
})

function Kupci() {
  const kupci = Route.useLoaderData()
  return (
    <>
      <h1>Kupci ({kupci.length})</h1>
      <table>
        <thead>
          <tr>
            <th>Šifra</th>
            <th>Naziv</th>
            <th>Grad</th>
            <th>Komercijalista</th>
            <th className="num">Rok plaćanja (dana)</th>
            <th className="num">Saldo</th>
          </tr>
        </thead>
        <tbody>
          {kupci.map((k) => (
            <tr key={k.id}>
              <td>{k.sifra}</td>
              <td>
                <Link to="/kupci/$kupacId" params={{ kupacId: String(k.id) }}>{k.naziv}</Link>
              </td>
              <td>{k.grad}</td>
              <td>{k.komercijalista}</td>
              <td className="num">{k.rok_placanja}</td>
              <td className="num">{iznos(k.saldo)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
