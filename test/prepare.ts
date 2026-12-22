import { readFileSync } from 'node:fs'
import { mkdtemp, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildNuxt, loadNuxt } from '@nuxt/kit'
import type { Nuxt, NuxtConfig } from '@nuxt/schema'

export interface Prepared {
  nuxt: Nuxt
  read: (path: string) => string
  close: () => Promise<void>
}

export async function prepare(fixture: string, overrides: NuxtConfig = {}): Promise<Prepared> {
  const cwd = fileURLToPath(new URL(`./fixtures/${fixture}`, import.meta.url))
  const buildDir = await mkdtemp(join(cwd, '.nuxt-'))
  const nuxt = await loadNuxt({ cwd, ready: false, overrides: { _prepare: true, buildDir, logLevel: 'silent', telemetry: false, ...overrides } as NuxtConfig })
  const close = async () => {
    await nuxt.close()
    await rm(buildDir, { recursive: true, force: true })
  }
  try {
    await nuxt.ready()
    await buildNuxt(nuxt)
  }
  catch (error) {
    await close()
    throw error
  }
  return { nuxt, read: path => readFileSync(join(buildDir, path), 'utf8'), close }
}
