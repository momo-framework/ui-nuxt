import MomoUI from '../../../src/module'

export default defineNuxtConfig({
  modules: [MomoUI],
  momoUI: {
    preset: 'aura',
    theme: { primary: 'teal', density: 'compact' },
    fonts: false,
    dir: 'rtl',
    i18n: { locales: ['ru', 'en'], defaultLocale: 'ru' },
    pt: { button: { root: { 'data-test': 'global-pt' } } },
    defaults: { Button: { variant: 'outline' } },
    reset: false,
    motion: { page: 'fade-up', layout: false, overlays: { dialog: 'zoom-in' } },
    icons: { fallbackToApi: false },
  },
  compatibilityDate: '2026-10-01',
})
