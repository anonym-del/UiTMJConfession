import { strict as assert } from 'node:assert'
import { readFile, access, readdir } from 'node:fs/promises'

const base = '/UiTMJConfession/'
const html = await readFile('dist/index.html', 'utf8')
const entry = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1])
assert(
  entry.some((path) => path.endsWith('.js')),
  'No entry module',
)
assert(
  entry.some((path) => path.endsWith('.css')),
  'No stylesheet',
)
const references = new Set(entry)
for (const name of await readdir('dist/assets')) {
  if (!name.endsWith('.css')) continue
  const css = await readFile('dist/assets/' + name, 'utf8')
  // A quoted SVG data URI may itself contain url() paint references.
  for (const [, double, single, plain] of css.matchAll(/url\((?:"([^"]*)"|'([^']*)'|([^)]*))\)/g)) {
    const url = double ?? single ?? plain
    if (!url.startsWith('data:')) references.add(url)
  }
}
for (const path of references) {
  assert(path.startsWith(base) && !path.includes('..'), 'Unexpected static asset path ' + path)
  await access('dist/' + path.slice(base.length))
}
console.log('Verified ' + references.size + ' HTML and CSS asset references at ' + base)
