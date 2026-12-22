import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { $fetch, setup, useTestContext } from '@nuxt/test-utils/e2e'
import { describe, expect, it } from 'vitest'

describe('momo-nuxt', async () => {
  await setup({ rootDir: fileURLToPath(new URL('./fixtures/basic', import.meta.url)) })

  it('renders prefixed components on the server with the global pt and the words of the default locale', async () => {
    const html = await $fetch<string>('/')

    expect(html).toMatch(/<button[^>]*class="m-button"[^>]*data-test="global-pt"/)
    expect(html).toMatch(/<button[^>]*data-variant="outline"/)
    expect(html).toContain('class="m-stack"')
    expect(html).toContain('role="spinbutton"')
    expect(html).toContain('aria-label="Загрузка"')
  })

  it('registers the components and the words of the momo-ui the app installed', async () => {
    const html = await $fetch<string>('/')

    expect(html).toMatch(/class="m-selection-bar"[^>]*role="toolbar"[^>]*aria-label="Выбрано: 2"/)
    expect(html).toContain('Снять выбор')
    expect(html).toMatch(/class="m-password-input"[\s\S]*aria-label="Показать пароль"/)
  })

  it('takes the scheme from the cookie of @nuxtjs/color-mode and paints data-theme before the first frame', async () => {
    const dark = await $fetch<string>('/', { headers: { cookie: 'momo-theme=dark' } })
    const system = await $fetch<string>('/')

    expect(dark).toContain('<p id="mode">dark</p>')
    expect(system).toContain('<p id="mode">system</p>')
    expect(system).toContain('getStorageValue("cookie","momo-theme")')
    expect(system).toContain('n="theme"')
    expect(system).toMatch(/<html[^>]*dir="rtl"/)
  })

  it('changes the scheme without the transitions of single components, and gives the fade of the page to the app', async () => {
    const options = useTestContext().nuxt!.vfs['#build/color-mode-options.mjs']

    expect(options).toMatch(/disableTransition = true/)
    expect(await $fetch<string>('/')).toContain('<p id="fade">function</p>')
  })

  it('brings the bare kit: charts and the phone come with their own modules', () => {
    const declarations = readFileSync(join(useTestContext().nuxt!.options.buildDir, 'components.d.ts'), 'utf8')

    expect(declarations).not.toContain('MLineChart')
    expect(declarations).not.toContain('MPhoneInput')
    expect(declarations).not.toContain('momo-charts')
  })

  it('turns the reset off on the root and auto-imports the motion API', async () => {
    const html = await $fetch<string>('/')

    expect(html).toMatch(/<html[^>]*data-m-reset="off"/)
    expect(html).toContain('<p id="motion">function function</p>')
  })

  it('passes the icon options to the kit, so an app can keep icons off the Iconify API', async () => {
    expect(await $fetch<string>('/')).toContain('<p id="icons">false</p>')
  })

  it('takes every component of the kit from its own module, so a page loads only what it shows', () => {
    const declarations = readFileSync(join(useTestContext().nuxt!.options.buildDir, 'components.d.ts'), 'utf8')

    expect(declarations).toMatch(/export const MDatePicker: typeof import\("[^"]*@momo-framework\/ui\/dist\/components\/DatePicker"\)\['default'\]/)
    expect(declarations).toMatch(/export const MEmptyState: typeof import\("[^"]*@momo-framework\/ui\/dist\/components\/EmptyState"\)\['default'\]/)
    expect(declarations).not.toContain('MQrCode')
    expect(declarations).toMatch(/export const MMotion: typeof import\("[^"]*@momo-framework\/ui\/dist\/index"\)\['Motion'\]/)
  })

  it('declares every component it registers by file, so an app keeps the types of props and events', () => {
    const declarations = readFileSync(join(useTestContext().nuxt!.options.buildDir, 'components.d.ts'), 'utf8')
    const files = [...new Set([...declarations.matchAll(/typeof import\("([^"]*@momo-framework\/ui\/dist\/components\/\w+)"\)/g)].map(match => match[1]!))]
    const buildDir = useTestContext().nuxt!.options.buildDir

    expect(files.length).toBeGreaterThan(50)
    expect(files.filter(file => !existsSync(`${join(buildDir, file)}.d.ts`) && !existsSync(`${file}.d.ts`))).toEqual([])
  })

  it('keeps the words of the kit outside the build dir, which nuxt build and generate clear', () => {
    const { rootDir, buildDir } = useTestContext().nuxt!.options
    const langDir = join(rootDir, 'node_modules', '.cache', 'momo-ui', 'locales')

    expect(existsSync(join(langDir, 'ru.json'))).toBe(true)
    expect(langDir.startsWith(buildDir)).toBe(false)
  })

  it('gives the words of the kit to @nuxtjs/i18n under momo', async () => {
    const html = await $fetch<string>('/', { headers: { cookie: 'momo-locale=en' } })

    expect(html).toContain('<p id="locale">en</p>')
    expect(html).toContain('aria-label="Loading"')
  })

  it('ships the tokens of the preset and the styles of the kit', async () => {
    const html = await $fetch<string>('/')
    const links = [...html.matchAll(/<link[^>]+href="([^"]+\.css)"/g)].map(m => m[1]!)
    const inline = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n')
    const css = inline + (await Promise.all(links.map(href => $fetch<string>(href)))).join('\n')

    const flat = css.replace(/\s+/g, '')
    const order = ['reset', 'tokens', 'components', 'preset'].map(name => flat.search(new RegExp(`@layer([\\w.]+,)*momo\\.${name}[,;{]`)))
    expect(order.every(at => at >= 0)).toBe(true)
    expect(order).toEqual([...order].sort((a, b) => a - b))
    expect(css).toContain('@layer momo.tokens')
    expect(css).toMatch(/--m-radius-control:\s*6px/)
    expect(css).toMatch(/--m-control-height-md:\s*2rem/)
    expect(css).toContain('.m-button')
  })
})
