import MomoUI from '../../../src/module'
import Extra from '../extra/src/nuxt'

export default defineNuxtConfig({
  modules: [MomoUI, Extra],
  momoUI: { preset: 'aura', prefix: 'Ui', fonts: false, i18n: false, colorMode: false, motion: false },
  compatibilityDate: '2026-10-01',
})
