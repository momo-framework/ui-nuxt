import MomoUI from '../../../src/module'

export default defineNuxtConfig({
  modules: [MomoUI],
  momoUI: { preset: 'aura', prefix: 'Base', fonts: false, theme: { primary: 'rose' } },
  compatibilityDate: '2026-10-01',
})
