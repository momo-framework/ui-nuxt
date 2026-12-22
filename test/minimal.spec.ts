import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { $fetch, fetch, setup, useTestContext } from '@nuxt/test-utils/e2e'
import { describe, expect, it } from 'vitest'

describe('an app without i18n, colour mode and motion', async () => {
  await setup({ rootDir: fileURLToPath(new URL('./fixtures/minimal', import.meta.url)) })

  it('renders on the server in English', async () => {
    const html = await $fetch<string>('/')
    expect(html).toContain('aria-label="Loading"')
    expect(html).toContain('<p id="field">object function</p>')
  })

  it('renders an extension with its own plugin and files', async () => {
    expect(await $fetch<string>('/')).toContain('<p id="extra">somebody</p>')
    const file = await fetch('/_extra/styles.css')
    expect([file.status, file.headers.get('cache-control')]).toEqual([200, expect.stringContaining('max-age=60')])
  })

  it('ships no engine of motion', () => {
    const folder = join(useTestContext().nuxt!.options.nitro.output!.dir!, 'public/_nuxt')
    const code = readdirSync(folder).filter(file => file.endsWith('.js')).map(file => readFileSync(join(folder, file), 'utf8'))
    expect(code.length).toBeGreaterThan(0)
    expect(code.filter(text => /GSAP target|lenis-stopped/.test(text))).toEqual([])
  })
})
