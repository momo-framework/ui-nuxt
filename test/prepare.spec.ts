import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { catalog } from '@momo-framework/ui/catalog'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { ModuleOptions } from '../src/module'
import { prepare } from './prepare'
import type { Prepared } from './prepare'

const open: Prepared[] = []

const ready = async (fixture: string, momoUI?: Partial<ModuleOptions>, more: object = {}) => {
  const made = await prepare(fixture, { ...(momoUI ? { momoUI } : {}), ...more })
  open.push(made)
  return made
}

afterEach(async () => {
  await Promise.all(open.splice(0).map(made => made.close()))
  vi.restoreAllMocks()
})

const componentsIn = (text: string) => new Map([...text.matchAll(/export const (\w+): typeof import\("([^"]+)"\)\['(\w+)'\]/g)].map(match => [match[1]!, { file: match[2]!, name: match[3]! }]))
const pluginsOf = ({ nuxt }: Prepared) => nuxt.options.plugins.map(plugin => (typeof plugin === 'string' ? plugin : plugin.src))

describe('components', () => {
  it('come from the catalogue of the kit, each from its own file with types, under the prefix of the app', async () => {
    const made = await ready('basic', { prefix: 'Ui' })
    const found = componentsIn(made.read('components.d.ts'))
    const shown = catalog.filter(entry => entry.public)
    expect(shown.filter(entry => !found.has(`Ui${entry.name}`)).map(entry => entry.name)).toEqual([])
    expect([...found.keys()].some(name => name.startsWith('MButton') || /Glyph|PhoneInput|LineChart|QrCode/.test(name))).toBe(false)
    const own = shown.filter(entry => entry.group !== 'motion').map(entry => found.get(`Ui${entry.name}`)!)
    expect(own.every(({ file, name }) => name === 'default' && /@momo-framework\/ui\/dist\/entries\/\w+$/.test(file))).toBe(true)
    expect(own.filter(({ file }) => !existsSync(join(made.nuxt.options.buildDir, `${file}.d.ts`)))).toEqual([])
    expect(found.get('UiMotion')).toMatchObject({ name: 'Motion', file: expect.stringMatching(/@momo-framework\/motion\/dist\/index$/) })
  })

  it('leave the ones for a chat and their styles out on request', async () => {
    const full = await ready('basic')
    const site = await ready('site')
    const chat = catalog.filter(entry => entry.group === 'conversation').map(entry => `M${entry.name}`)
    expect(chat).toHaveLength(4)
    expect(chat.every(name => componentsIn(full.read('components.d.ts')).has(name))).toBe(true)
    expect(chat.some(name => componentsIn(site.read('components.d.ts')).has(name))).toBe(false)
    expect([full, site].map(({ nuxt }) => nuxt.options.css.some(file => file.endsWith('conversation.css')))).toEqual([true, false])
  })
})

describe('one source of the kit', () => {
  it('serves the plugin, the auto-imports, the components and the imports of the app from the UI of the project', async () => {
    const local = dirname(dirname(new URL(import.meta.resolve('@momo-framework/ui')).pathname))
    const { nuxt, read } = await ready('basic', undefined, { alias: { '@momo-framework/ui': join(local, 'dist/index.js') } })
    const { alias } = nuxt.options
    expect([alias['@momo-framework/ui'], alias['@momo-framework/ui/dates'], alias['@momo-framework/ui/components']]).toEqual([local, join(local, 'dist/dates.js'), join(local, 'dist/entries')])
    const names = Object.keys(alias).filter(name => name.startsWith('@momo-framework/ui'))
    expect(names.at(-1)).toBe('@momo-framework/ui')
    const paths = [read('components.d.ts'), read('imports.d.ts')].flatMap(text => [...text.matchAll(/["']([^"']*@momo-framework\/ui\/[^"']*)["']/g)].map(match => match[1]!))
    expect(paths.length).toBeGreaterThan(80)
    expect(new Set(paths.map(path => join(nuxt.options.buildDir, path).split('/dist/')[0]))).toEqual(new Set([local]))
  })

  it('names an alias that leads nowhere', async () => {
    await expect(ready('basic', undefined, { alias: { '@momo-framework/ui': '/nowhere' } })).rejects.toThrow(/@momo-framework\/ui/)
  })
})

describe('functions in the options', () => {
  it('are refused in nuxt.config with the path of the field, before the client is built', async () => {
    await expect(ready('basic', { pt: { button: { root: () => ({ class: 'x' }) } } })).rejects.toThrow('momoUI.pt.button.root is a function. nuxt.config runs only while the app is built, so move it to momo.config.ts')
    await expect(ready('basic', { defaults: { Calendar: { min: new Date() } } })).rejects.toThrow('momoUI.defaults.Calendar.min is an instance of Date')
  })

  it('come from momo.config.ts by an import', async () => {
    const { read } = await ready('site')
    const code = read('momo-ui/options.mjs')
    expect(code).toMatch(/import own from "[^"]*fixtures\/site\/momo\.config\.ts"/)
    expect(code).toContain('mergeOptions(passed, own)')
  })
})

describe('motion', () => {
  it('turned off leaves no components, no middleware and no engine', async () => {
    const made = await ready('basic', { motion: false })
    expect([...componentsIn(made.read('components.d.ts')).keys()].filter(name => /Motion/.test(name))).toEqual([])
    expect(pluginsOf(made).filter(file => /transitions|directives/.test(file))).toEqual([])
    expect(made.read('momo-ui/options.mjs')).not.toMatch(/gsap|import /)
    expect(made.read('imports.d.ts')).not.toMatch(/useGsap|useSmoothScroll|pageTransition/)
  })

  it('takes GSAP and Lenis when the app has them', async () => {
    const made = await ready('basic', { motion: { smooth: { lerp: 0.2 } } })
    const code = made.read('momo-ui/options.mjs')
    expect(code).toContain('engine: gsapEngine()')
    expect(code).toContain('smooth: smoothScroll({"lerp":0.2})')
    expect(pluginsOf(made).filter(file => /transitions|directives/.test(file))).toHaveLength(2)
    expect(made.read('imports.d.ts')).toMatch(/useGsap/)
  })
})

describe('words', () => {
  it('are written to the build folder, only for the languages of the app, a region by its language', async () => {
    const { nuxt } = await ready('site')
    expect(readdirSync(join(nuxt.options.buildDir, 'momo-ui/locales')).sort()).toEqual(['en.json', 'ru.json'])
    expect(existsSync(join(nuxt.options.rootDir, 'node_modules/.cache/momo-ui'))).toBe(false)
  })

  it('follow the languages the app gives to i18n itself and add none', async () => {
    const { nuxt } = await ready('own-i18n')
    expect(readdirSync(join(nuxt.options.buildDir, 'momo-ui/locales'))).toEqual(['hy.json'])
    const { locales } = nuxt.options.runtimeConfig.public.i18n as { locales: { code: string, name?: string }[] }
    expect(locales.map(({ code, name }) => [code, name])).toEqual([['hy-AM', 'Mine'], ['fr', 'French']])
  })
})

describe('fonts', () => {
  it('that are missing are named by file, and none are added when they are off', async () => {
    const said = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const written = vi.spyOn(process.stdout, 'write').mockImplementation(() => true)
    const loud = vi.spyOn(process.stderr, 'write').mockImplementation(() => true)
    const { nuxt } = await ready('basic', { fonts: true }, { logLevel: 'info' })
    const text = [said, written, loud].flatMap(spy => spy.mock.calls).join(' ')
    expect(text).toContain('@fontsource/inter/500.css')
    expect(nuxt.options.css.filter(file => String(file).includes('fontsource'))).toEqual([])
    said.mockClear()
    written.mockClear()
    loud.mockClear()
    await ready('basic', { fonts: false }, { logLevel: 'info' })
    expect([said, written, loud].flatMap(spy => spy.mock.calls).join(' ')).not.toContain('fontsource')
  })
})

describe('an extension', () => {
  const css = ({ nuxt }: Prepared) => nuxt.options.css.filter(file => String(file).endsWith('extra/src/styles.css')).length

  it('takes the prefix of the kit and adds its components and imports', async () => {
    const made = await ready('minimal')
    expect(componentsIn(made.read('components.d.ts')).get('UiExtra')).toMatchObject({ name: 'Extra' })
    expect(made.read('imports.d.ts')).toMatch(/\buseExtra\b/)
    expect(css(made)).toBe(1)
  })

  it('keeps its styles by its own option first and by unstyled of the kit after', async () => {
    const styled = async (momoExtra: { styles?: boolean }, unstyled: boolean) => css(await ready('minimal', { unstyled }, { momoExtra }))
    expect(await styled({ styles: false }, false)).toBe(0)
    expect(await styled({}, true)).toBe(0)
    expect(await styled({ styles: true }, true)).toBe(1)
  })
})

describe('a module named in two layers', () => {
  it('is set up once, and the options of the upper layer win', async () => {
    const made = await ready('layered')
    const { css, runtimeConfig } = made.nuxt.options
    expect(css.filter(file => /momo-ui|@momo-framework/.test(String(file))).map(file => String(file).split('/').at(-1))).toEqual(['layers.css', 'tokens.css', 'styles.css', 'conversation.css'])
    expect(pluginsOf(made).filter(file => file.includes('/src/runtime/')).map(file => file.split('/').at(-1)).sort()).toEqual(['directives.ts', 'plugin.i18n.ts', 'transitions.ts'])
    const names = [...componentsIn(made.read('components.d.ts')).keys()]
    expect(names).toContain('AppButton')
    expect(names).not.toContain('BaseButton')
    expect(runtimeConfig.public.momoUI).toMatchObject({ preset: 'carbon', prefix: 'App' })
    expect(made.read('imports.d.ts').match(/\buseToast\b/g)!.length).toBe(readFileSync(join(made.nuxt.options.buildDir, 'imports.d.ts'), 'utf8').match(/\buseConfirm\b/g)!.length)
  })
})
