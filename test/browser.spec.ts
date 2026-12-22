import { fileURLToPath } from 'node:url'
import { $fetch, createPage, setup, url } from '@nuxt/test-utils/e2e'
import { describe, expect, it } from 'vitest'

describe('a page that wakes up in the browser', async () => {
  await setup({ rootDir: fileURLToPath(new URL('./fixtures/site', import.meta.url)), browser: true })

  const attributes = (html: string) => Object.fromEntries([.../<html([^>]*)>/.exec(html)![1]!.matchAll(/([\w-]+)="([^"]*)"/g)].map(match => [match[1]!, match[2]!]))

  const visit = async (cookies: Record<string, string>) => {
    const page = await createPage()
    const said: string[] = []
    page.on('console', message => ['warning', 'error'].includes(message.type()) && said.push(message.text()))
    page.on('pageerror', error => said.push(error.message))
    await page.context().addCookies(Object.entries(cookies).map(([name, value]) => ({ name, value, url: url('/') })))
    await page.addInitScript(() => {
      const seen: string[] = []
      Object.assign(window, { seen })
      const look = () => {
        if (document.body) {
          seen.push(`${document.documentElement.dataset.theme} ${getComputedStyle(document.body).colorScheme}`)
        }
        requestAnimationFrame(look)
      }
      requestAnimationFrame(look)
    })
    await page.goto(url('/'), { waitUntil: 'networkidle' })
    return { page, said }
  }

  it('says the words of the kit in the regional language before any script', async () => {
    const html = await $fetch<string>('/', { headers: { cookie: 'momo-locale=ru-RU' } })
    expect(html).toContain('aria-label="Загрузка"')
    expect(attributes(html)).toMatchObject({ lang: 'ru-RU', dir: 'ltr' })
  })

  it('runs the functions of momo.config.ts on the server and in the browser', async () => {
    expect(await $fetch<string>('/')).toMatch(/data-tone-of="loud-\d+"/)
    const { page, said } = await visit({})
    expect(await page.locator('button[data-scope="button"]').first().getAttribute('data-said')).toBe('neutral')
    expect(said).toEqual([])
    await page.close()
  })

  it('keeps the language, the direction and the dark scheme from the cookie through hydration and a move to another page', async () => {
    const cookies = { 'momo-theme': 'dark', 'momo-locale': 'ar' }
    const server = attributes(await $fetch<string>('/', { headers: { cookie: 'momo-theme=dark; momo-locale=ar' } }))
    expect(server).toMatchObject({ lang: 'ar', dir: 'rtl' })
    const { page, said } = await visit(cookies)
    const read = () => page.evaluate(() => Object.fromEntries([...document.documentElement.attributes].map(item => [item.name, item.value])))
    expect(await read()).toMatchObject({ ...server, 'data-theme': 'dark' })
    expect(new Set(await page.evaluate(() => (window as unknown as { seen: string[] }).seen.map(text => text.split(' ')[0])))).toEqual(new Set(['dark']))
    await page.click('#next')
    await page.waitForSelector('#back')
    expect(await read()).toMatchObject({ ...server, 'data-theme': 'dark' })
    expect(said).toEqual([])
    await page.close()
  })
})
