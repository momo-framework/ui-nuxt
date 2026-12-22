import MomoUI from '../../../src/module'

export default defineNuxtConfig({
  modules: [MomoUI],
  momoUI: {
    preset: 'aura',
    fonts: false,
    conversation: false,
    timeZone: 'Asia/Yerevan',
    i18n: { locales: ['en', 'ru-RU', 'ar'], defaultLocale: 'en' },
    motion: { page: false, layout: 'fade', speed: 1000 },
  },
  compatibilityDate: '2026-10-01',
})
