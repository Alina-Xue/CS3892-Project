import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const root = new URL('../', import.meta.url)
const fonts = readFileSync(new URL('src/app/(frontend)/fonts.css', root), 'utf8')
const styles = readFileSync(new URL('src/app/(frontend)/styles.css', root), 'utf8')

test('the original four typefaces load locally before application styles', () => {
  assert.ok(styles.indexOf('@import "./fonts.css"') < styles.indexOf('@import "./laundry.css"'))
  assert.doesNotMatch(styles, /fonts\.googleapis\.com/)
  const families = [...fonts.matchAll(/font-family: '([^']+)'/g)].map(match => match[1])
  assert.deepEqual([...new Set(families)].sort(), ['Caveat', 'DM Sans', 'Fraunces', 'Roboto Mono'])
})

test('every declared font subset has a valid local WOFF2 file', () => {
  const urls = [...fonts.matchAll(/src: url\(([^)]+)\)/g)].map(match => match[1])
  assert.equal(urls.length, 15)
  for (const url of urls) {
    assert.ok(url.startsWith('/laundry-fonts/'))
    const bytes = readFileSync(new URL(`public${url}`, root))
    assert.equal(bytes.subarray(0, 4).toString(), 'wOF2', url)
    assert.ok(bytes.length > 1000, url)
  }
})
