import type { MomoUIOptions } from '@momo-framework/ui'

type Layered = Record<string, unknown> | undefined

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

function over(below: Layered, above: Layered, depth: number): Record<string, unknown> {
  const merged = { ...below }
  for (const [key, value] of Object.entries(above ?? {})) {
    const under = merged[key]
    merged[key] = depth > 0 && isObject(under) && isObject(value) ? over(under, value, depth - 1) : value
  }
  return merged
}

export function mergeOptions<T extends MomoUIOptions>(options: T, own: Partial<MomoUIOptions>): T {
  return over(options as Layered, own as Layered, 2) as T
}
