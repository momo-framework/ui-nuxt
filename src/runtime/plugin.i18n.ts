import { computed, unref } from 'vue'
import { directionOf } from '@momo-framework/ui'
import type { VueI18nLike } from '@momo-framework/ui'
import { defineNuxtPlugin, useHead } from '#app'
import { options } from '#build/momo-ui/options.mjs'
import { installKit } from './install'

export default defineNuxtPlugin({
  name: 'momo-ui',
  dependsOn: ['i18n:plugin'],
  setup(nuxtApp): void {
    const i18n = (nuxtApp as { $i18n?: unknown }).$i18n as VueI18nLike
    const words = 'global' in i18n ? i18n.global : i18n
    useHead({
      htmlAttrs: {
        lang: computed(() => unref(words.locale)),
        dir: computed(() => options.dir ?? directionOf(unref(words.locale))),
      },
    })
    installKit(nuxtApp, i18n)
  },
})
