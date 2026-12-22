import { computed } from 'vue'
import type { App } from 'vue'
import { install } from '@momo-framework/ui'
import type { ColorMode, VueI18nLike } from '@momo-framework/ui'
import { options } from '#build/momo-ui/options.mjs'

interface KitHost {
  vueApp: App
  $i18n?: unknown
  $colorMode?: unknown
}

export function installKit(host: KitHost, i18n: VueI18nLike | false): void {
  const scheme = () => host.$colorMode as { preference: ColorMode }
  install(host.vueApp, {
    ...options,
    preset: false,
    i18n,
    ...(options.sharedScheme
      ? { colorMode: { mode: computed(() => scheme().preference), set: (mode: ColorMode) => void (scheme().preference = mode) } }
      : {}),
  })
}
