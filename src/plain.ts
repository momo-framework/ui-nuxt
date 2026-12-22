const kindOf = (value: unknown): string => {
  if (typeof value === 'function') {
    return 'a function'
  }
  if (typeof value === 'object' && value !== null) {
    const { constructor } = Object.getPrototypeOf(value) as { constructor: { name: string } }
    return `an instance of ${constructor.name}`
  }
  return `a ${typeof value}`
}

const isPlain = (value: object): boolean => {
  const proto = Object.getPrototypeOf(value) as unknown
  return proto === null || proto === Object.prototype || Object.getPrototypeOf(proto) === null
}

export function plain<T>(value: T, path: string): T {
  if (value === undefined || value === null || typeof value === 'string' || typeof value === 'boolean' || (typeof value === 'number' && Number.isFinite(value))) {
    return value
  }
  if (Array.isArray(value)) {
    value.forEach((item, at) => plain(item, `${path}[${at}]`))
    return value
  }
  if (typeof value === 'object' && isPlain(value)) {
    Object.entries(value).forEach(([key, item]) => plain(item, `${path}.${key}`))
    return value
  }
  throw new TypeError(`${path} is ${kindOf(value)}. nuxt.config runs only while the app is built, so move it to momo.config.ts next to app.vue: export default { ... } satisfies MomoConfig`)
}
