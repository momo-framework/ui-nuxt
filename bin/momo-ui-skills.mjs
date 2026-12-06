#!/usr/bin/env node
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const kit = dirname(dirname(fileURLToPath(import.meta.resolve('@momo-framework/ui'))))
await import(pathToFileURL(join(kit, 'bin', 'momo-ui-skills.mjs')).href)
