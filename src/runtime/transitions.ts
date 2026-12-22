import { pageTransition } from '@momo-framework/motion'
import { addRouteMiddleware, defineNuxtPlugin } from '#app'
import { transitions } from '#build/momo-ui/options.mjs'

export default defineNuxtPlugin({
  name: 'momo-ui:transitions',
  setup: () => {
    const page = transitions.page ? pageTransition(transitions.page) : undefined
    const layout = transitions.layout ? pageTransition(transitions.layout) : undefined
    addRouteMiddleware('momo-motion', (to) => {
      to.meta.pageTransition ??= page
      to.meta.layoutTransition ??= layout
    }, { global: true })
  },
})
