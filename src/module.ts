import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { addComponent, addImports, addPluginTemplate, addTemplate, defineNuxtModule, useLogger } from '@nuxt/kit'
import type { Nuxt } from '@nuxt/schema'
import { createTheme, presets, toCss } from '@momo-framework/themes'
import type { CssOptions, Preset, PresetName, ThemeOptions } from '@momo-framework/themes'
import { components, directionOf, messages, nameOf } from '@momo-framework/ui'
import type { ComponentDefaults, GlobalPassThrough, IconOptions, OverlayMotion, ReducedMotion, SmoothOptions } from '@momo-framework/ui'

type KitLocale = keyof typeof messages

export interface ModuleOptions {
  preset: PresetName | Preset
  theme: ThemeOptions
  css: CssOptions
  fonts: boolean
  dir: 'ltr' | 'rtl' | 'auto'
  prefix: string
  unstyled: boolean
  pt: GlobalPassThrough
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

const MOTION_IMPORTS = ['useGsap', 'useMotion', 'useSmoothScroll', 'motionTransition', 'pageTransition', 'defineMotionPreset', 'motionEnter', 'motionLeave']

const LAYERS = '@layer momo.reset, momo.tokens, momo.components, momo.preset;\n'

const DEFAULTS: ModuleOptions = {
  preset: 'material',
  theme: {},
  css: {},
  fonts: true,
  dir: 'auto',
  prefix: 'M',
  unstyled: false,
  pt: {},
  i18n: { locales: ['en', 'ru', 'hy'], defaultLocale: 'en' },
  colorMode: { storageKey: 'momo-theme', preference: 'system' },
  reset: true,
  defaults: {},
  motion: { page: 'fade', layout: 'fade' },
  icons: {},
}

function optionsOf(nuxt: Nuxt): ModuleOptions {
  const own = (nuxt.options as { momoUI?: Partial<ModuleOptions> }).momoUI ?? {}
  return {
    ...DEFAULTS,
    ...own,
    i18n: own.i18n === false ? false : { ...DEFAULTS.i18n as object, ...own.i18n } as ModuleOptions['i18n'],
    colorMode: own.colorMode === false ? false : { ...DEFAULTS.colorMode as object, ...own.colorMode } as ModuleOptions['colorMode'],
    motion: own.motion === false ? false : { ...DEFAULTS.motion as object, ...own.motion },
  }
}

function localeCodes(nuxt: Nuxt): string[] {
  const locales = (nuxt.options as { i18n?: { locales?: (string | { code: string })[] } }).i18n?.locales ?? []
  return locales.map(locale => (typeof locale === 'string' ? locale : locale.code))
}

export default defineNuxtModule<ModuleOptions>({
  meta: {
    name: '@momo-framework/nuxt',
    configKey: 'momoUI',
    compatibility: { nuxt: '>=4.1.0' },
  },
  defaults: DEFAULTS,
  moduleDependencies(nuxt) {
    const options = optionsOf(nuxt)
    const dependencies: Record<string, { defaults?: Record<string, unknown> }> = {}
    if (options.i18n) {
      const own = localeCodes(nuxt).length > 0
      dependencies['@nuxtjs/i18n'] = {
        defaults: {
          strategy: 'no_prefix',
          defaultLocale: options.i18n.defaultLocale,
          detectBrowserLanguage: { useCookie: true, cookieKey: 'momo-locale', redirectOn: 'root' },
          ...(own ? {} : { locales: options.i18n.locales.map(code => ({ code, language: code, name: nameOf(code), dir: directionOf(code) })) }),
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
  setup(options, nuxt) {
    const own = createRequire(import.meta.url)
    const kit = dirname(own.resolve('@momo-framework/ui/package.json'))
    const entry = join(kit, 'dist', 'index.js')
    nuxt.options.alias['@momo-framework/ui'] ??= kit
    nuxt.options.alias['@momo-framework/themes'] ??= dirname(own.resolve('@momo-framework/themes/package.json'))
    const base = typeof options.preset === 'string' ? presets[options.preset] : options.preset
    if (!base) {
      throw new Error(`momoUI.preset: "${String(options.preset)}" is not a preset of momo-themes (${Object.keys(presets).join(', ')})`)
    }
    const preset = createTheme(base, options.theme)

    const tokens = addTemplate({
      filename: 'momo-ui/tokens.css',
      getContents: () => toCss(preset, options.css),
      write: true,
    })
    const layers = addTemplate({ filename: 'momo-ui/layers.css', getContents: () => LAYERS, write: true })
    nuxt.options.css.unshift(layers.dst, tokens.dst)
    if (!options.unstyled) {
      nuxt.options.css.splice(2, 0, join(kit, 'dist', 'styles.css'))
    }
    if (options.fonts) {
      const resolve = createRequire(`${nuxt.options.rootDir}/package.json`).resolve
      const missing = new Set<string>()
      for (const file of preset.options.fonts) {
        try {
          resolve(file)
          nuxt.options.css.push(file)
        }
        catch {
          missing.add(file.split('/').slice(0, 2).join('/'))
        }
      }
      if (missing.size > 0) {
        useLogger('momo-ui').warn(`Fonts of the ${preset.name} preset are not installed, the page falls back to system fonts: pnpm add ${[...missing].join(' ')}`)
      }
    }
    if (options.dir !== 'auto') {
      nuxt.options.app.head.htmlAttrs = { ...nuxt.options.app.head.htmlAttrs, dir: options.dir }
    }
    if (!options.reset) {
      nuxt.options.app.head.htmlAttrs = { ...nuxt.options.app.head.htmlAttrs, 'data-m-reset': 'off' }
    }

    if (options.i18n) {
      const langDir = join(nuxt.options.rootDir, 'node_modules', '.cache', 'momo-ui', 'locales')
      mkdirSync(langDir, { recursive: true })
      for (const code of Object.keys(messages) as KitLocale[]) {
        writeFileSync(join(langDir, `${code}.json`), JSON.stringify(messages[code]))
      }
      nuxt.hook('i18n:registerModule', (register) => {
        const wanted = new Set(localeCodes(nuxt))
        const locales = (Object.keys(messages) as KitLocale[]).filter(code => wanted.size === 0 || wanted.has(code)).map(code => ({ code, file: `${code}.json` }))
        register({ langDir, locales })
      })
    }

    nuxt.options.runtimeConfig.public.momoUI = {
      preset: preset.name,
      dir: options.dir,
      unstyled: options.unstyled,
      prefix: options.prefix,
    }

    const motion = options.motion
    const engine = motion === false ? false : { overlays: motion.overlays, smooth: motion.smooth, speed: motion.speed, reducedMotion: motion.reducedMotion }

    addPluginTemplate({
      filename: 'momo-ui/plugin.mjs',
      getContents: () => [
        `import { defineNuxtPlugin } from '#app'`,
        options.colorMode ? `import { computed } from 'vue'` : '',
        options.colorMode ? `import { useColorMode } from '#imports'` : '',
        `import { install${motion && (motion.page || motion.layout) ? ', pageTransition' : ''} } from ${JSON.stringify(entry)}`,
        motion && (motion.page || motion.layout) ? `import { addRouteMiddleware } from '#app'` : '',
        `const current = ${JSON.stringify(preset)}`,
        `export default defineNuxtPlugin({`,
        `  name: 'momo-ui',`,
        `  dependsOn: [${options.i18n ? `'i18n:plugin'` : ''}],`,
        `  setup(nuxtApp) {`,
        options.colorMode
          ? `    const scheme = useColorMode()\n    const colorMode = { mode: computed(() => scheme.preference), set: (mode) => { scheme.preference = mode } }`
          : `    const colorMode = undefined`,
        `    install(nuxtApp.vueApp, { preset: false, current, css: ${JSON.stringify(options.css)}, components: false, unstyled: ${JSON.stringify(options.unstyled)}, i18n: ${options.i18n ? 'nuxtApp.$i18n' : 'false'}, colorMode, pt: ${serialize(options.pt)}, defaults: ${serialize(options.defaults)}, reset: ${JSON.stringify(options.reset)}, motion: ${serialize(engine)}, icons: ${serialize(options.icons)} })`,
        motion && motion.page ? `    const page = pageTransition(${JSON.stringify(motion.page)})` : '',
        motion && motion.layout ? `    const layout = pageTransition(${JSON.stringify(motion.layout)})` : '',
        motion && (motion.page || motion.layout)
          ? `    addRouteMiddleware('momo-motion', (to) => {${motion.page ? ' if (to.meta.pageTransition === undefined) to.meta.pageTransition = page;' : ''}${motion.layout ? ' if (to.meta.layoutTransition === undefined) to.meta.layoutTransition = layout;' : ''} }, { global: true })`
          : '',
        `  },`,
        `})`,
      ].filter(Boolean).join('\n'),
    })

    nuxt.options.build.transpile.push('@momo-framework/ui', kit)

    for (const name of Object.keys(components)) {
      const file = join(kit, 'dist', 'components', `${name}.js`)
      addComponent(existsSync(file)
        ? { name: `${options.prefix}${name}`, export: 'default', filePath: file }
        : { name: `${options.prefix}${name}`, export: name, filePath: entry })
    }

    addImports([
      { name: 'useToast', from: entry },
      { name: 'useConfirm', from: entry },
      { name: 'useField', from: entry },
      { name: 'useShell', from: entry },
      { name: 'useTheme', from: entry },
      { name: 'withViewTransition', from: entry },
      { name: 'tokens', as: 'momoTokens', from: entry },
      ...(motion === false ? [] : MOTION_IMPORTS.map(name => ({ name, from: entry }))),
    ])
  },
})

function serialize(value: unknown): string {
  if (typeof value === 'function') {
    return value.toString()
  }
  if (Array.isArray(value)) {
    return `[${value.map(serialize).join(', ')}]`
  }
  if (value && typeof value === 'object') {
    return `{ ${Object.entries(value).map(([key, item]) => `${JSON.stringify(key)}: ${serialize(item)}`).join(', ')} }`
  }
  return JSON.stringify(value)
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
