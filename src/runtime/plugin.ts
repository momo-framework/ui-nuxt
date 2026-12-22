import { defineNuxtPlugin } from '#app'
import { installKit } from './install'

export default defineNuxtPlugin({
  name: 'momo-ui',
  setup(nuxtApp): void {
    installKit(nuxtApp, false)
  },
})
