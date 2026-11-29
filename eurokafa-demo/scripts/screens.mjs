// Regenerates docs/screens/*.png from the running app, so the screenshots the
// functional agent reads always match the UI.
//
//   npm run screens
//
// Works on a throwaway database (seeded fresh), so your data/eurokafa.db is untouched.
// Needs a Chromium for Playwright once: npx playwright install chromium
// (or set PW_CHROMIUM_PATH to an existing Chromium binary).
import { spawn, execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const root = fileURLToPath(new URL('..', import.meta.url))
const out = join(root, 'docs/screens')
const tmp = mkdtempSync(join(tmpdir(), 'eurokafa-screens-'))
const env = { ...process.env, EUROKAFA_DB: join(tmp, 'eurokafa.db') }
const PORT = 3123
const base = `http://localhost:${PORT}`

execFileSync(process.execPath, ['--no-warnings', 'scripts/seed.mjs'], { cwd: root, env, stdio: 'inherit' })

const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'dev', '--port', String(PORT), '--strictPort'], {
  cwd: root,
  env,
  stdio: process.env.DEBUG ? 'inherit' : 'ignore',
})

async function waitForServer() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`${base}/kupci`)
      if (r.ok) return
    } catch {}
    await new Promise((r) => setTimeout(r, 500))
  }
  throw new Error('Dev server did not start')
}

try {
  await waitForServer()
  const browser = await chromium.launch(process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {})
  const page = await browser.newPage({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 1 })

  const shot = async (path, file, prepare) => {
    await page.goto(`${base}${path}`, { waitUntil: 'networkidle' })
    if (prepare) await prepare()
    await page.screenshot({ path: join(out, file) })
    console.log(`  docs/screens/${file}`)
  }

  await shot('/kupci', 'kupci-lista.png')
  await shot('/kupci/1', 'kupac-detalji.png')
  await shot('/porudzbine', 'porudzbine-lista.png')
  await shot('/porudzbine/nova', 'porudzbina-nova.png')
  await shot('/izvodi/rucni-unos', 'izvodi-rucni-unos.png')

  // The limit message, as a user would see it: set a small limit on customer 1, then order.
  await shot('/kupci/1', 'kupac-limit-postavljen.png', async () => {
    await page.fill('#kreditni_limit', '1000')
    await page.click('button[type=submit]')
    await page.waitForSelector('.uspeh')
  })
  await shot('/porudzbine/nova', 'porudzbina-limit-prekoracen.png', async () => {
    await page.selectOption('#kupac_id', { label: 'Kafe bar Lipa (K0001)' })
    await page.fill('#kolicina', '10')
    await page.click('button[type=submit]')
    await page.waitForSelector('.greska')
  })

  await browser.close()
} finally {
  server.kill()
  rmSync(tmp, { recursive: true, force: true })
}
