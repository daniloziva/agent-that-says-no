/// <reference types="vite/client" />
import { createRootRoute, HeadContent, Link, Outlet, Scripts } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import css from '~/styles.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [{ charSet: 'utf-8' }, { name: 'viewport', content: 'width=device-width, initial-scale=1' }, { title: 'Eurokafa' }],
    links: [{ rel: 'stylesheet', href: css }],
  }),
  notFoundComponent: () => <p>Stranica ne postoji.</p>,
  component: () => (
    <Dokument>
      <header>
        <strong>Eurokafa</strong>
        <Link to="/kupci" activeProps={{ className: 'active' }}>Kupci</Link>
        <Link to="/porudzbine" activeProps={{ className: 'active' }}>Porudžbine</Link>
        <Link to="/izvodi/rucni-unos" activeProps={{ className: 'active' }}>Izvodi — ručni unos</Link>
      </header>
      <main>
        <Outlet />
      </main>
    </Dokument>
  ),
})

function Dokument({ children }: { children: ReactNode }) {
  return (
    <html lang="sr-Latn">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}
