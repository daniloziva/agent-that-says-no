#!/usr/bin/env node
// vet guard: the kit writes only to register/ (and clients/local/ during onboarding).
// It never changes a client's code. Second line of defence after the agents' tool lists
// and the deny rules in settings.json.
//
// Exit 0 = allow, exit 2 = block (stderr is shown to Claude).
import { existsSync } from 'node:fs'
import { isAbsolute, join, relative, resolve } from 'node:path'

const WRITABLE = ['register', 'clients/local']

let raw = ''
for await (const chunk of process.stdin) raw += chunk
const input = JSON.parse(raw || '{}')
const root = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd()
// Only guard vet projects (marked by .vet, written by setup-client.mjs). When vet is installed as a
// plugin this hook runs in every project, and it must not get in the way of normal work elsewhere.
if (!existsSync(join(root, '.vet'))) process.exit(0)
const tool = input.tool_name
const args = input.tool_input || {}

function block(msg) {
  process.stderr.write(`vet guard: ${msg}\n`)
  process.exit(2)
}

if (tool === 'Bash') {
  const cmd = String(args.command || '')
  // Best effort: stop obvious writes into a client's repo. The setup script is the one exception.
  const touchesWorkspace = /\bworkspace\//.test(cmd) || /\bcd\s+workspace\b/.test(cmd)
  const writes =
    /(^|[\s;&|])(rm|mv|cp|tee|truncate|touch|chmod|chown|ln)\s/.test(cmd) ||
    /\bsed\s+(-[a-zA-Z]*i|--in-place)/.test(cmd) ||
    /\bgit\b[^|;&]*\b(commit|push|reset|checkout|switch|clean|apply|am|rebase|merge|restore|stash|rm|mv)\b/.test(cmd) ||
    /\bnpm\b[^|;&]*\b(install|i|ci|update|uninstall|run\s+(seed|migrate|db:\S+))\b/.test(cmd)
  if (touchesWorkspace && writes && !/^node\s+\S*scripts\/setup-client\.mjs\b/.test(cmd.trim())) {
    block('this command looks like it changes a client repo under workspace/. vet is read-only towards clients.')
  }
  process.exit(0)
}

const target = args.file_path || args.notebook_path
if (!target) process.exit(0)
const rel = relative(root, isAbsolute(target) ? target : resolve(root, target)).split('\\').join('/')
const ok = WRITABLE.some((dir) => rel === dir || rel.startsWith(`${dir}/`))
if (!ok) {
  block(`writing ${rel} is not allowed. vet writes only to register/ (and clients/local/ when onboarding a client).`)
}
process.exit(0)
