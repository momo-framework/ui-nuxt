import MomoUI from '../../../src/module'

export default defineNuxtConfig({
  extends: ['../base'],
  modules: [MomoUI],
  momoUI: { preset: 'carbon', prefix: 'App' },
  compatibilityDate: '2026-10-01',
})
