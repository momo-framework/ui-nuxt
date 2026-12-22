import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, isAbsolute, join, resolve } from 'node:path'
import type { Nuxt } from '@nuxt/schema'

type Target = string | { import?: string }

export interface Package {
  name: string
  root: string
  file: (entry?: string) => string
  aliases: Record<string, string>
}

function rootAbove(path: string): string {
  for (let at = path; ; at = dirname(at)) {
    if (existsSync(join(at, 'package.json'))) {
      return at
    }
    if (dirname(at) === at) {
      throw new Error(`momoUI: no package.json at ${path} or above it, so the alias does not lead to a package`)
    }
  }
}

export function packageAt(name: string, from: string): Package {
  const root = isAbsolute(from) && existsSync(from) && !from.endsWith('package.json')
    ? rootAbove(from)
    : dirname(createRequire(from).resolve(`${name}/package.json`))
  const { exports } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as { exports: Record<string, Target> }
  const targets = Object.entries(exports)
    .map(([entry, target]) => [entry, typeof target === 'string' ? target : target.import] as const)
    .filter((pair): pair is readonly [string, string] => pair[1] !== undefined)
  const exact = new Map(targets)

  const file = (entry = '.'): string => {
    const direct = exact.get(entry)
    if (direct) {
      return join(root, direct)
    }
    for (const [pattern, target] of targets) {
      const [head = '', tail = ''] = pattern.split('*')
      if (pattern.includes('*') && entry.startsWith(head) && entry.endsWith(tail)) {
        return join(root, target.replace('*', entry.slice(head.length, entry.length - tail.length)))
      }
    }
    throw new Error(`momoUI: ${name} at ${root} has no entry "${entry}"`)
  }

  const deep = targets.filter(([entry]) => entry !== '.').map(([entry, target]) => (entry.includes('*')
    ? [join(name, dirname(entry)), join(root, dirname(target))]
    : [join(name, entry), join(root, target)]) as [string, string])
  return { name, root, file, aliases: Object.fromEntries([...deep.sort(([a], [b]) => b.length - a.length), [name, root]]) }
}

export function sharePackage(nuxt: Nuxt, name: string, from: string): Package {
  const { [name]: given, ...others } = nuxt.options.alias
  const found = packageAt(name, given ? resolve(nuxt.options.rootDir, given) : from)
  nuxt.options.alias = { ...found.aliases, ...others, [name]: found.root }
  nuxt.options.build.transpile.push(name, found.root)
  return found
}

export function canResolve(name: string, root: string): boolean {
  try {
    createRequire(join(root, 'package.json')).resolve(name)
    return true
  }
  catch {
    return false
  }
}
