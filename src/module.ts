import { mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { basename, dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { addComponent, addImports, addPlugin, addTemplate, addTypeTemplate, createResolver, defineNuxtModule, findPath, useLogger } from '@nuxt/kit'
import type { Nuxt } from '@nuxt/schema'
import type { MotionSetup, ReducedMotion } from '@momo-framework/motion'
import type { SmoothOptions } from '@momo-framework/motion/smooth'
import { createTheme, presets, toCss } from '@momo-framework/themes'
import type { CssOptions, Preset, PresetName, ThemeOptions } from '@momo-framework/themes'
import { directionOf, messages, nameOf } from '@momo-framework/ui'
import type { ComponentDefaults, GlobalPassThrough, IconOptions, MomoUIOptions, OverlayMotion } from '@momo-framework/ui'
import type { catalog as Catalog } from '@momo-framework/ui/catalog'
import { canResolve, sharePackage } from './packages'
import type { Package } from './packages'
import { plain } from './plain'

type KitLocale = keyof typeof messages

export interface ModuleOptions {
  preset: PresetName | Preset
  theme: ThemeOptions
  css: CssOptions
  fonts: boolean
  dir: 'ltr' | 'rtl' | 'auto'
  timeZone?: string
  prefix: string
  unstyled: boolean
  conversation: boolean
  pt: GlobalPassThrough
  ptOptions?: MomoUIOptions['ptOptions']
  i18n: false | {
    locales: string[]
    defaultLocale: string
  }
  colorMode: false | {
    storageKey: string
    preference: 'light' | 'dark' | 'system'
  }
  reset: boolean
  defaults: ComponentDefaults
  motion: false | MotionModuleOptions
  icons: IconOptions
}

export interface MotionModuleOptions {
  page?: string | false
  layout?: string | false
  overlays?: OverlayMotion | false
  smooth?: boolean | Omit<SmoothOptions, 'prevent' | 'virtualScroll'>
  speed?: number
  reducedMotion?: ReducedMotion
}

export type MomoConfig = Pick<MomoUIOptions, 'pt' | 'ptOptions' | 'defaults' | 'icons' | 'timeZone'> & {
  motion?: Pick<MotionSetup, 'engine' | 'smooth' | 'preload' | 'presets'>
}

const KIT_IMPORTS = ['useToast', 'useConfirm', 'useField', 'useShell', 'useTheme', 'withViewTransition']
const MOTION_IMPORTS = ['useMotion', 'motionTransition', 'pageTransition', 'defineMotionPreset', 'motionEnter', 'motionLeave']

const LAYERS = '@layer momo.reset, momo.tokens, momo.components, momo.preset;\n'

const DEFAULTS: ModuleOptions = {
  preset: 'material',
  theme: {},
  css: {},
  fonts: true,
  dir: 'auto',
  prefix: 'M',
  unstyled: false,
  conversation: true,
  pt: {},
  i18n: { locales: ['en', 'ru', 'hy'], defaultLocale: 'en' },
  colorMode: { storageKey: 'momo-theme', preference: 'system' },
  reset: true,
  defaults: {},
  motion: { page: 'fade', layout: 'fade' },
  icons: {},
}

function withDefaults(own: Partial<ModuleOptions> = {}): ModuleOptions {
  return {
    ...DEFAULTS,
    ...own,
    i18n: own.i18n === false ? false : { ...DEFAULTS.i18n as object, ...own.i18n } as ModuleOptions['i18n'],
    colorMode: own.colorMode === false ? false : { ...DEFAULTS.colorMode as object, ...own.colorMode } as ModuleOptions['colorMode'],
    motion: own.motion === false ? false : { ...DEFAULTS.motion as object, ...own.motion },
  }
}

interface I18nKeys {
  locales?: (string | { code: string })[]
}

function i18nOf({ i18n, modules = [] }: { i18n?: I18nKeys | false, modules?: unknown[] }): I18nKeys[] {
  const inline = modules.flatMap(entry => (Array.isArray(entry) && entry[0] === '@nuxtjs/i18n' ? [entry[1] as I18nKeys | undefined ?? {}] : []))
  return i18n ? [i18n, ...inline] : inline
}

function localeCodes(nuxt: Nuxt): string[] {
  const locales = nuxt.options._layers.flatMap(layer => i18nOf(layer.config as Parameters<typeof i18nOf>[0])).flatMap(keys => keys.locales ?? [])
  return [...new Set(locales.map(locale => (typeof locale === 'string' ? locale : locale.code)))]
}

const aboutLocale = (code: string) => ({ code, language: code, name: nameOf(code), dir: directionOf(code) })

const isKitLocale = (code: string): code is KitLocale => Object.hasOwn(messages, code)

function wordsFor(code: string): KitLocale | undefined {
  return [code, code.split(/[-_]/)[0] ?? code].find(isKitLocale)
}

export default defineNuxtModule<ModuleOptions>({
  meta: {
    name: '@momo-framework/nuxt',
    configKey: 'momoUI',
    compatibility: { nuxt: '>=4.1.0' },
  },
  moduleDependencies(nuxt) {
    const options = withDefaults((nuxt.options as { momoUI?: Partial<ModuleOptions> }).momoUI)
    const dependencies: Record<string, { defaults?: Record<string, unknown> }> = {}
    if (options.i18n) {
      const own = localeCodes(nuxt).length > 0
      dependencies['@nuxtjs/i18n'] = {
        defaults: {
          strategy: 'no_prefix',
          defaultLocale: options.i18n.defaultLocale,
          detectBrowserLanguage: { useCookie: true, cookieKey: 'momo-locale', redirectOn: 'root' },
          ...(own ? {} : { locales: options.i18n.locales.map(aboutLocale) }),
        },
      }
    }
    if (options.colorMode) {
      dependencies['@nuxtjs/color-mode'] = {
        defaults: {
          preference: options.colorMode.preference,
          fallback: 'light',
          dataValue: 'theme',
          classSuffix: '',
          storage: 'cookie',
          storageKey: options.colorMode.storageKey,
          disableTransition: true,
        },
      }
    }
    return dependencies
  },
  async setup(given, nuxt) {
    const options = withDefaults(given)
    const { resolve } = createResolver(import.meta.url)
    const kit = sharePackage(nuxt, '@momo-framework/ui', import.meta.url)
    const inKit = join(kit.root, 'package.json')
    const themes = sharePackage(nuxt, '@momo-framework/themes', inKit)
    const engine = sharePackage(nuxt, '@momo-framework/motion', inKit)
    const { motion } = options

    const base = typeof options.preset === 'string' ? presets[options.preset] : options.preset
    if (!base) {
      throw new Error(`momoUI.preset: "${String(options.preset)}" is not a preset of ${themes.name} (${Object.keys(presets).join(', ')})`)
    }
    const preset = createTheme(plain(base, 'momoUI.preset'), options.theme)

    addStyles(nuxt, options, preset, kit)
    if (options.fonts) {
      addFonts(nuxt, preset)
    }
    nuxt.options.app.head.htmlAttrs = {
      ...nuxt.options.app.head.htmlAttrs,
      ...(options.dir === 'auto' ? {} : { dir: options.dir }),
      ...(options.reset ? {} : { 'data-m-reset': 'off' }),
    }
    if (options.i18n) {
      addWords(nuxt, options.i18n.locales)
    }

    nuxt.options.runtimeConfig.public.momoUI = {
      preset: preset.name,
      dir: options.dir,
      unstyled: options.unstyled,
      prefix: options.prefix,
    }

    const has = { gsap: motion !== false && canResolve('gsap', engine.root), lenis: motion !== false && canResolve('lenis', engine.root) }
    if (motion && motion.smooth && !has.lenis) {
      throw new Error('momoUI.motion.smooth needs Lenis in the app: pnpm add lenis')
    }
    const own = await configFile(nuxt)
    const code = optionsCode({ options, preset, engine, own, has, merge: resolve('./runtime/merge') })
    addTemplate({ filename: 'momo-ui/options.mjs', getContents: () => code, write: true })
    addTypeTemplate({
      filename: 'types/momo-ui-options.d.ts',
      getContents: () => [
        `declare module '#build/momo-ui/options.mjs' {`,
        `  import type { MomoUIOptions } from '@momo-framework/ui'`,
        `  export const options: Omit<MomoUIOptions, 'preset' | 'i18n' | 'colorMode'> & { sharedScheme: boolean }`,
        `  export const transitions: { page: string | false, layout: string | false }`,
        `}`,
      ].join('\n'),
    }, { nuxt: true, nitro: false })

    addPlugin(resolve(options.i18n ? './runtime/plugin.i18n' : './runtime/plugin'))
    if (motion && (motion.page || motion.layout)) {
      addPlugin(resolve('./runtime/transitions'))
    }
    if (has.gsap) {
      addPlugin(resolve('./runtime/directives'))
    }

    const { catalog } = await import(pathToFileURL(kit.file('./catalog')).href) as { catalog: typeof Catalog }
    for (const { name, group, public: shown } of catalog) {
      if (!shown || (group === 'motion' && motion === false) || (group === 'conversation' && !options.conversation)) {
        continue
      }
      addComponent(group === 'motion'
        ? { name: `${options.prefix}${name}`, export: name, filePath: engine.file() }
        : { name: `${options.prefix}${name}`, export: 'default', filePath: kit.file(`./components/${name}`) })
    }

    const from = (names: string[], file: string) => names.map(name => ({ name, from: file }))
    addImports([
      ...from(KIT_IMPORTS, kit.file()),
      { name: 'tokens', as: 'momoTokens', from: kit.file() },
      ...(motion === false ? [] : from(MOTION_IMPORTS, engine.file())),
      ...(has.gsap ? from(['useGsap'], engine.file('./gsap')) : []),
      ...(has.lenis ? from(['useSmoothScroll'], engine.file('./smooth')) : []),
    ])
  },
})

function addStyles(nuxt: Nuxt, options: ModuleOptions, preset: Preset, kit: Package): void {
  const layers = addTemplate({ filename: 'momo-ui/layers.css', getContents: () => LAYERS, write: true })
  const tokens = addTemplate({ filename: 'momo-ui/tokens.css', getContents: () => toCss(preset, options.css), write: true })
  const looks = options.unstyled ? [] : [kit.file('./styles.css'), ...(options.conversation ? [kit.file('./conversation.css')] : [])]
  nuxt.options.css.unshift(layers.dst, tokens.dst, ...looks)
}

function addFonts(nuxt: Nuxt, preset: Preset): void {
  const { resolve } = createRequire(`${nuxt.options.rootDir}/package.json`)
  const missing = preset.options.fonts.filter((file) => {
    try {
      resolve(file)
      return false
    }
    catch {
      return true
    }
  })
  nuxt.options.css.push(...preset.options.fonts.filter(file => !missing.includes(file)))
  if (missing.length > 0) {
    const packages = [...new Set(missing.map(file => file.split('/').slice(0, 2).join('/')))]
    useLogger('momo-ui').warn(`The ${preset.name} preset misses the fonts ${missing.join(', ')}, the page falls back to system fonts for them: pnpm add ${packages.join(' ')}`)
  }
}

function addWords(nuxt: Nuxt, chosen: string[]): void {
  const files = new Map<KitLocale, string>()
  const fileOf = (code: KitLocale): string => {
    const known = files.get(code)
    if (known) {
      return known
    }
    const words = JSON.stringify(messages[code])
    const { dst } = addTemplate({ filename: `momo-ui/locales/${code}.json`, getContents: () => words, write: true })
    mkdirSync(dirname(dst), { recursive: true })
    writeFileSync(dst, words)
    files.set(code, dst)
    return dst
  }
  nuxt.hook('i18n:registerModule', (register) => {
    const own = localeCodes(nuxt)
    const locales = (own.length > 0 ? own : chosen).flatMap((code) => {
      const words = wordsFor(code)
      const about = own.length > 0 ? { code } : aboutLocale(code)
      return words || own.length === 0 ? [{ ...about, files: words ? [basename(fileOf(words))] : [] }] : []
    })
    register({ langDir: join(nuxt.options.buildDir, 'momo-ui/locales'), locales: locales as Parameters<typeof register>[0]['locales'] })
  })
}

async function configFile(nuxt: Nuxt): Promise<string | null> {
  for (const layer of nuxt.options._layers) {
    const found = await findPath(join(layer.config.srcDir, 'momo.config'), { extensions: ['.ts', '.mts', '.js', '.mjs'] })
    if (found) {
      return found
    }
  }
  return null
}

interface OptionsCode {
  options: ModuleOptions
  preset: Preset
  engine: Package
  own: string | null
  has: { gsap: boolean, lenis: boolean }
  merge: string
}

function optionsCode({ options, preset, engine, own, has, merge }: OptionsCode): string {
  const { motion } = options
  const smooth = motion && motion.smooth
  const passed = {
    current: preset,
    css: plain(options.css, 'momoUI.css'),
    dir: options.dir === 'auto' ? undefined : options.dir,
    timeZone: options.timeZone,
    unstyled: options.unstyled,
    pt: plain(options.pt, 'momoUI.pt'),
    ptOptions: options.ptOptions,
    defaults: plain(options.defaults, 'momoUI.defaults'),
    reset: options.reset,
    icons: plain(options.icons, 'momoUI.icons'),
    sharedScheme: options.colorMode !== false,
    motion: motion && plain({ overlays: motion.overlays, speed: motion.speed, reducedMotion: motion.reducedMotion }, 'momoUI.motion'),
  }
  const parts = [
    has.gsap ? 'engine: gsapEngine()' : '',
    smooth ? `smooth: smoothScroll(${smooth === true ? '' : JSON.stringify(plain(smooth, 'momoUI.motion.smooth'))})` : '',
  ].filter(Boolean)
  return [
    has.gsap ? `import { gsapEngine } from ${JSON.stringify(engine.file('./gsap'))}` : '',
    smooth ? `import { smoothScroll } from ${JSON.stringify(engine.file('./smooth'))}` : '',
    own ? `import own from ${JSON.stringify(own)}` : '',
    own ? `import { mergeOptions } from ${JSON.stringify(merge)}` : '',
    `const passed = ${JSON.stringify(passed)}`,
    parts.length > 0 ? `Object.assign(passed.motion, { ${parts.join(', ')} })` : '',
    `export const options = ${own ? 'mergeOptions(passed, own)' : 'passed'}`,
    `export const transitions = ${JSON.stringify({ page: (motion && motion.page) || false, layout: (motion && motion.layout) || false })}`,
  ].filter(Boolean).join('\n')
}

declare module '@nuxt/schema' {
  interface PublicRuntimeConfig {
    momoUI: {
      preset: string
      dir: ModuleOptions['dir']
      unstyled: boolean
      prefix: string
    }
  }
}
