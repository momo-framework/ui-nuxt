import { vMagnetic, vParallax, vReveal } from '@momo-framework/motion'
import { defineNuxtPlugin } from '#app'

export default defineNuxtPlugin({
  name: 'momo-ui:directives',
  setup: ({ vueApp }) => {
    vueApp.directive('reveal', vReveal).directive('parallax', vParallax).directive('magnetic', vMagnetic)
  },
})
