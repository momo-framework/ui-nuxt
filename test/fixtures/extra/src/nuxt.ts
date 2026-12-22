import { join } from 'node:path'
import { defineExtension } from '../../../../src/extension'

export default defineExtension({
  name: '@momo-framework/extra',
  configKey: 'momoExtra',
  from: import.meta.url,
  components: ['Extra'],
  imports: ['useExtra'],
  setup: ({ addPlugin, serveFiles, self }) => {
    serveFiles(join(self.root, 'src'), '/_extra', 60)
    addPlugin([
      `import { defineNuxtPlugin } from '#app'`,
      `export default defineNuxtPlugin(({ vueApp }) => void vueApp.provide('extra', 'somebody'))`,
    ].join('\n'))
  },
})
