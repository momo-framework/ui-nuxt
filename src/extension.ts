import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { addComponent, addImports, addPluginTemplate, defineNuxtModule } from '@nuxt/kit'
import type { Nuxt, NuxtModule } from '@nuxt/schema'
import type { ModuleOptions } from './module'
import { packageAt } from './packages'
import type { Package } from './packages'

export interface ExtensionOptions {
  styles?: boolean
}

export interface ExtensionTools<Options> {
  options: Options
  nuxt: Nuxt
  self: Package
  addPlugin: (code: string) => void
  serveFiles: (dir: string, baseURL: string, maxAge: number) => void
}

export interface Extension<Options extends ExtensionOptions> {
  name: string
  configKey: string
  from: string
  components: readonly string[]
  imports?: readonly string[]
  setup?: (tools: ExtensionTools<Options>) => void | Promise<void>
}

export interface ExtensionModule<Options extends ExtensionOptions> extends NuxtModule<Options> {
  getMeta: NonNullable<NuxtModule<Options>['getMeta']>
}

export function defineExtension<Options extends ExtensionOptions = ExtensionOptions>({ name, configKey, from, components, imports = [], setup }: Extension<Options>): ExtensionModule<Options> {
  return defineNuxtModule<Options>({
    meta: { name, configKey, compatibility: { nuxt: '>=4.1.0' } },
    moduleDependencies: { '@momo-framework/nuxt': {} },
    async setup(options, nuxt) {
      const { prefix = 'M', unstyled = false } = (nuxt.options as { momoUI?: Partial<ModuleOptions> }).momoUI ?? {}
      const self = packageAt(name, dirname(fileURLToPath(from)))
      nuxt.options.alias = { ...self.aliases, ...nuxt.options.alias }
      nuxt.options.build.transpile.push(name, self.root)
      await setup?.({
        options,
        nuxt,
        self,
        addPlugin: code => void addPluginTemplate({ filename: join('momo-extensions', `${name.split('/').at(-1)}.mjs`), getContents: () => code }),
        serveFiles: (dir, baseURL, maxAge) => void nuxt.hook('nitro:config', config => void (config.publicAssets ??= []).push({ dir, baseURL, maxAge })),
      })
      if (options.styles ?? !unstyled) {
        nuxt.options.css.push(self.file('./styles.css'))
      }
      for (const component of components) {
        addComponent({ name: `${prefix}${component}`, export: component, filePath: self.file() })
      }
      addImports(imports.map(item => ({ name: item, from: self.file() })))
    },
  }) as ExtensionModule<Options>
}
