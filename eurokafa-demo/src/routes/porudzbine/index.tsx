import { createFileRoute, Link } from '@tanstack/react-router'
import { iznos, STATUS } from '~/format'
import { listPorudzbine } from '~/server/porudzbine'

export const Route = createFileRoute('/porudzbine/')({
  loader: () => listPorudzbine(),
  component: Porudzbine,
})

function Porudzbine() {
  const porudzbine = Route.useLoaderData()
  return (
    <>
      <h1>Porudžbine</h1>
      <p><Link to="/porudzbine/nova">+ Nova porudžbina</Link></p>
      <table>
        <thead><tr><th>Broj</th><th>Datum</th><th>Kupac</th><th>Status</th><th className="num">Iznos</th></tr></thead>
        <tbody>
          {porudzbine.map((p) => (
            <tr key={p.id}>
              <td>{p.broj}</td>
              <td>{p.datum}</td>
              <td><Link to="/kupci/$kupacId" params={{ kupacId: String(p.kupac_id) }}>{p.kupac}</Link></td>
              <td>{STATUS[p.status]}</td>
              <td className="num">{iznos(p.iznos)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
