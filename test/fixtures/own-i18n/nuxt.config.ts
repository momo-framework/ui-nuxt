import MomoUI from '../../../src/module'

export default defineNuxtConfig({
  modules: [MomoUI],
  i18n: { locales: [{ code: 'hy-AM', name: 'Mine' }, { code: 'fr', name: 'French' }], defaultLocale: 'fr' },
  momoUI: { preset: 'aura', fonts: false },
  compatibilityDate: '2026-10-01',
})
