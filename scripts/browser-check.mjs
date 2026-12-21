import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { strict as assert } from 'node:assert'
import { createRequire } from 'node:module'
import { mkdir } from 'node:fs/promises'
const require = createRequire(import.meta.url)
const server = await preview({ preview: { host: '127.0.0.1', port: 4255 } })
const url = 'http://127.0.0.1:' + server.httpServer.address().port + '/UiTMJConfession/'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, headless: true })
const errors = []
const widths = [
  [1440, 1010],
  [1024, 920],
  [768, 1024],
  [390, 844],
  [360, 800],
]
const routes = {
  home: '/',
  explore: '/explore',
  detail: '/post/demo-1',
  create: '/create',
  settings: '/settings',
  notifications: '/notifications',
  profile: '/profile',
  guidelines: '/guidelines',
  saved: '/saved',
}
const capture = process.env.SCREENSHOTS === '1'
async function openPage(width, height) {
  const page = await browser.newPage({ viewport: { width, height } })
  page.setDefaultTimeout(6000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  return page
}
async function matrix() {
  const page = await openPage(1440, 1010)
  let checked = 0,
    scans = 0
  if (capture) await mkdir('test-results', { recursive: true })
  for (const theme of ['dark', 'light']) {
    for (const [name, route] of Object.entries(routes)) {
      await page.goto(url + '?latency=35&case=' + theme + name + '#' + route)
      await page.waitForSelector('main h1')
      await page.waitForTimeout(600)
      await page.evaluate(() => document.fonts.ready)
      for (const [width, height] of widths) {
        await page.setViewportSize({ width, height })
        await page.waitForTimeout(90)
        const m = await page.evaluate(() => ({
          width: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
          theme: document.documentElement.dataset.theme,
          language: document.documentElement.lang,
          fits:
            (document.querySelector('.hero')?.getBoundingClientRect().right ?? 0) <=
            document.querySelector('main').getBoundingClientRect().right + 1,
        }))
        assert.deepEqual(
          m,
          { width, theme, language: theme === 'dark' ? 'ms' : 'en', fits: true },
          name + ' ' + theme + ' ' + width,
        )
        checked++
        if (capture && (name === 'home' || width === 1440 || width === 390)) {
          await page.screenshot({
            path: 'test-results/' + theme + '-' + name + '-' + width + '.png',
          })
        }
        if (width === 1440 || width === 360) {
          if (width === 1440)
            await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') })
          const violations = await page.evaluate(async () => {
            const result = await window.axe.run(document, {
              runOnly: {
                type: 'tag',
                values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'],
              },
            })
            return result.violations.map((v) => [
              v.id,
              v.nodes.length,
              v.nodes[0]?.target,
              v.nodes[0]?.failureSummary,
            ])
          })
          if (violations.length) errors.push([theme, name, width, violations])
          scans++
        }
      }
    }
    if (theme === 'dark') {
      await page.goto(url + '#/settings')
      await page.getByRole('button', { name: 'English' }).click()
      await page.locator('main').getByRole('button', { name: 'Light mode' }).click()
      await page.waitForTimeout(150)
    }
  }
  console.log(checked + ' viewport checks, ' + scans + ' axe scans')
  await page.close()
}
async function interactions(width, height) {
  const p = await openPage(width, height)
  const button = (name) => p.getByRole('button', { name, exact: true })
  const first = p.locator('article').first()
  const settle = () => p.waitForTimeout(180)
  const input = p.locator('input[type=search]:visible')
  const ready = () => p.locator('article').first().waitFor()
  const home = async () => {
    await p.locator('.wordmark').click()
    await p.locator('.hero').waitFor()
    await settle()
    await ready()
  }
  try {
    await p.goto(url + '?latency=65#/')
    await ready()
    assert.equal(await p.locator('article').count(), 6)
    await button('Muat lagi').click()
    assert.equal(await p.locator('article').count(), 12)
    await p.locator('article').nth(4).getByText('Baca lagi').click()
    await button('Ringkaskan').first().click()
    await p.locator('.filter-button').click()
    await p.locator('dialog .menu-choice').filter({ hasText: 'Akademik' }).click()
    await first.getByText('Akademik', { exact: true }).waitFor()
    assert.match(await first.innerText(), /Akademik/)
    await button('Kosongkan').click()
    await button('Trending').click()
    await button('Teratas').click()
    await button('Terkini').click()
    await first.getByText('Oyen Senja').waitFor()
    await first.locator('.react-btn').first().click()
    assert.equal(await first.locator('.react-btn b').first().innerText(), '49')
    await settle()
    await first.locator('.more-reactions').click()
    await p.locator('dialog .menu-choice').filter({ hasText: 'Faham sangat' }).click()
    await settle()
    assert.match(
      await first.locator('.react-btn[aria-pressed=true]').getAttribute('aria-label'),
      /Faham sangat/,
    )
    await first.locator('.react-btn[aria-pressed=true]').click()
    await first.getByTitle('Simpan', { exact: true }).click()
    await settle()
    await p.reload()
    await ready()
    assert.equal(await first.locator('.bookmarked').count(), 1)
    await p.context().grantPermissions(['clipboard-read', 'clipboard-write'])
    await first.getByTitle('Kongsi').click()
    await p.getByText('Pautan disalin').waitFor()
    assert.equal(
      await p.evaluate(() => window.navigator.clipboard.readText()),
      url + '#/post/demo-1',
    )
    await first.locator('.overflow-button').click()
    await p.keyboard.press('Escape')
    assert.equal(await p.locator('dialog[open]').count(), 0)
    await first.locator('.overflow-button').click()
    await p.locator('dialog').getByText('Laporkan', { exact: true }).click()
    await p.locator('dialog select').selectOption('spam')
    await button('Simulasikan laporan').click()
    await p.getByText('Simulasi selesai. Tiada laporan dihantar.').waitFor()
    await first.locator('.comment-link').click()
    await p.locator('#comments textarea').fill('Komen demo')
    await button('Hantar').click()
    await p.getByText('Komen demo', { exact: true }).waitFor()
    await p.locator('.comment .inline-link').first().click()
    await p.locator('#comments textarea').fill('Jawapan demo')
    await p.locator('#comments form .cta').click()
    await p.locator('.replies').getByText('Jawapan demo').waitFor()
    await home()
    if (width >= 768) {
      await p.keyboard.press('/')
      assert.equal(await input.evaluate((el) => el === document.activeElement), true)
      await p.keyboard.press('Escape')
    }
    await p.locator('.item-1 a').click()
    await p.getByRole('heading', { name: 'Teroka', exact: true }).waitFor()
    await settle()
    await input.fill('hoodie')
    await p.locator('.suggestions:visible button').first().waitFor()
    await input.press('Enter')
    await p.getByText('1 hasil “hoodie”').waitFor()
    assert.equal(await p.locator('article').count(), 1)
    await p.locator('.float-create a').click()
    await button('Hantar luahan').click()
    assert.equal(await p.locator('form.composer [role=alert]').count(), 3)
    await p.locator('#body').fill('a'.repeat(1010))
    assert.equal((await p.locator('#body').inputValue()).length, 1000)
    await p.locator('#body').fill('Ujian <b>teks biasa</b>')
    await p.locator('form.composer input[type=checkbox]').first().check()
    await p.locator('.wordmark').click()
    await button('Teruskan menulis').click()
    await p.reload()
    assert.equal(await p.locator('#body').inputValue(), 'Ujian <b>teks biasa</b>')
    await p.locator('.composer select').first().selectOption('campus')
    await p.locator('#agree').check()
    await button('Pratonton').click()
    await p.getByText('Ujian <b>teks biasa</b>', { exact: true }).last().waitFor()
    await button('Hantar luahan').click()
    await p.locator('dialog .cta').click()
    await p.locator('article.full').waitFor()
    assert.equal(await p.locator('.full .post-text b').count(), 0)
    assert.equal(await p.locator('.full .post-text').textContent(), 'Ujian <b>teks biasa</b>')
    await p.locator('.tools a[href*="notifications"]').click()
    await button('Tandakan semua dibaca').click()
    assert.equal(await p.locator('.is-new').count(), 0)
    await p.locator('.user-menu').click()
    await p.locator('dialog').getByText('Tetapan', { exact: true }).click()
    await button('English').click()
    await p.locator('main').getByRole('button', { name: 'Light mode' }).click()
    await p.locator('main').getByRole('switch', { name: 'Compact feed' }).click()
    assert.equal(await p.locator('html').getAttribute('data-density'), 'compact')
    await home()
    await p.getByText('Hey, UiTMJ!', { exact: false }).waitFor()
    await p.context().setOffline(true)
    await p.locator('.offline').waitFor()
    await p.context().setOffline(false)
    await p.locator('.user-menu').click()
    await p.locator('dialog').getByText('Settings', { exact: true }).click()
    await button('Reset demo').click()
    await p.locator('dialog button.destructive').click()
    await p.getByText('Hai, warga UiTMJ!', { exact: false }).waitFor()
    await ready()
    assert.equal(await p.locator('.bookmarked').count(), 0)
    console.log('Passed interaction flow at ' + width + 'px')
  } catch (e) {
    console.error(
      'Interaction at',
      width,
      p.url(),
      (await p.locator('main').innerText()).slice(0, 450),
    )
    throw e
  } finally {
    await p.close()
  }
}
async function recovery() {
  const p = await openPage(390, 844)
  for (const mode of ['empty', 'error']) {
    await p.goto(url + '?demo=' + mode + '#/')
    await p
      .getByRole('button', { name: mode === 'empty' ? /Muatkan data demo/ : /Cuba lagi/ })
      .click()
    await p.locator('article').first().waitFor()
  }
  await p.goto(url + '?demo=write-error#/')
  const reaction = p.locator('article .react-btn').first()
  await reaction.click()
  await p.getByText('Perubahan gagal disimpan. Cuba lagi.').waitFor()
  assert.equal(await reaction.getAttribute('aria-pressed'), 'false')
  await p.close()
  console.log('Passed error, empty and write rollback flows')
}
try {
  console.log('Chromium ' + browser.version())
  if (!process.argv.includes('--matrix-only')) {
    for (const [width, height] of widths) await interactions(width, height)
    await recovery()
  }
  if (!process.argv.includes('--flows-only')) await matrix()
  assert.deepEqual(errors, [])
  console.log('All requested browser checks passed')
} finally {
  await browser.close()
  server.httpServer.close()
}
