import { strict as assert } from 'node:assert'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'
import { chromium } from 'playwright-core'

// Keep the optional review file separate from the code-split Pages artifact.
const dir = 'test-results'
const file = dir + '/UiTMJConfession_Demo.html'
const { output } = await build({
  base: './',
  build: {
    write: false,
    cssCodeSplit: false,
    modulePreload: false,
    assetsInlineLimit: 200000,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
})

const html = output.find((item) => item.fileName === 'index.html').source
const css = output.find((item) => item.fileName.endsWith('.css')).source
const entry = output.find((item) => item.type === 'chunk' && item.isEntry)
const logo = 'data:image/svg+xml;base64,' + (await readFile('public/ghost.svg')).toString('base64')
const code = entry.code
  .replaceAll('"./ghost.svg"', JSON.stringify(logo))
  .replaceAll('"./"+"ghost.svg"', JSON.stringify(logo))
  .replace(/<\/script/gi, '<\\/script')
const moduleTag = '<script type="module">' + code + '</script>'
const documentText = html
  .replace(/<link rel="preload"[^>]*>/, '')
  .replace(/<link rel="stylesheet"[^>]*>/, () => '<style>' + css + '</style>')
  .replace(/<script type="module"[^>]*><\/script>/, () => moduleTag)
  .replace('href="./ghost.svg"', 'href="' + logo + '"')
await mkdir(dir, { recursive: true })
await writeFile(file, documentText)

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('requestfailed', (request) => errors.push(request.url().slice(0, 100)))
  await page.context().setOffline(true)
  await page.goto(pathToFileURL(file).href)
  await page.locator('article').first().waitFor()
  await page.locator('.float-create a').click()
  await page.locator('#body').waitFor()
  assert.deepEqual(errors, [])
  console.log('Verified the offline feed and editor')
} finally {
  await browser.close()
}
