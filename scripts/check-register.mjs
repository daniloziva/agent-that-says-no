#!/usr/bin/env node
// Checks a register file against expected/<client>.checks.json.
//   node scripts/check-register.mjs register/<file>.md eurokafa
// Exit 0 when every "must" passes and no "must_not" matches.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const [file, client] = process.argv.slice(2)
if (!file || !client) {
  console.error('Usage: node scripts/check-register.mjs <register-file.md> <client-slug>')
  process.exit(1)
}
const checks = JSON.parse(readFileSync(fileURLToPath(new URL(`../expected/${client}.checks.json`, import.meta.url)), 'utf8'))
const text = readFileSync(file, 'utf8')
const re = (p) => new RegExp(p, 'iu')

// Findings are counted anywhere in the file; a section-scoped check looks at one "## …" section.
function section(name) {
  const parts = text.split(/^## /m)
  const hit = parts.find((p) => re(`^(${name})`).test(p))
  return hit ?? ''
}

let failed = 0
for (const c of checks.must) {
  const ok = c.all.every((p) => re(p).test(text))
  if (!ok) failed++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${c.id}  ${c.label}`)
}
for (const c of checks.must_not ?? []) {
  const scope = c.section ? section(c.section) : text
  const hits = c.any.filter((p) => re(p).test(scope))
  if (hits.length) failed++
  console.log(`${hits.length ? 'FAIL' : 'PASS'}  ${c.id}  ${c.label}${hits.length ? ` (matched: ${hits.join(', ')})` : ''}`)
}
console.log(failed ? `\n${failed} check(s) failed. Compare by hand with expected/${client}.md.` : '\nAll checks passed. Still read it against expected/' + client + '.md.')
process.exit(failed ? 1 : 0)
