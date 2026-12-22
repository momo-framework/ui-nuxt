<div align="center">
  <img src="https://raw.githubusercontent.com/momo-framework/design-assets/main/png/mark/momo-mark-480.png" height="144px" alt="Momo">
  <h1>
    @momo-framework/nuxt
  </h1>
</div>

<div align="center">

  <a href="https://github.com/momo-framework/ui-nuxt/actions/workflows/ci.yml">
    <img src="https://github.com/momo-framework/ui-nuxt/actions/workflows/ci.yml/badge.svg" alt="CI/CD"/>
  </a>
  <img src="https://img.shields.io/badge/Nuxt-4-00DC82?style=flat-square&logo=nuxtdotjs&logoColor=white" alt="Nuxt 4"/>
  <img src="https://img.shields.io/badge/License-AGPL--3.0-lightgrey?style=flat-square" alt="License"/>

</div>

<div align="center">
  <b>Nuxt module of Momo UI.</b><br/>
  Preset tokens in the server HTML, components and composables auto-imported, the colour scheme kept in a cookie.
</div>

<div align="center">
  🇬🇧 English · <a href="README.ru.md">🇷🇺 Русский</a> · <a href="README.hy.md">🇦🇲 Հայերեն</a>
</div>

---

## Features

- `preset` takes a name (`material` by default, `aura`, `lara`, `nora`, `fluent`, `carbon`, `ant`, `cupertino`, `primer`, `geist`, `polaris`, `spectrum`, `lightning`, `clarity`, `fiori`, `bootstrap`, `mantine`, `chakra`, `soft`, `paper`, `brutal`, `terminal`, `classic`) or a preset object from `definePreset()`; its tokens are built once into a stylesheet, so the first paint has the right colours without JavaScript
- `theme` sets primary, surface, density, ripple and filled fields over the preset: `theme: { primary: 'teal', surface: 'stone', density: 'compact' }`
- `fonts: true` adds the `@fontsource` stylesheets of the preset that are installed and names the missing ones in a warning
- `dir: 'rtl'` puts the direction on `<html>`; `useTheme` and `momoTokens` are auto-imported, and `useTheme()` starts from the theme the stylesheet already has
- Components of `@momo-framework/ui` auto-imported with a prefix, `M` by default: `<MButton>`, `<MDataTable>`
- `useToast`, `useConfirm`, `useField` and `useShell` auto-imported
- Installs `@nuxtjs/color-mode` with the scheme in the `momo-theme` cookie and `data-theme` on `<html>` set by its script in `<head>` before the first frame, so a dark page never flashes white; `useColorMode()` and `ThemeSwitcher` share the choice. CSS transitions are off while the scheme changes, and `withViewTransition`, auto-imported too, fades the whole page at once. `colorMode: false` leaves it out
- Installs `@nuxtjs/i18n` (`no_prefix`, the language in the `momo-locale` cookie) and registers the words of the kit under `momo` for the languages of the app; `LocaleSwitcher` switches the locale of i18n. `i18n: false` leaves it out
- Messages of the app go into `i18n/i18n.config.ts`; `@nuxtjs/i18n` reads that file only for a layer whose `nuxt.config` has an `i18n` key, so an app that leaves the options to this module adds `i18n: { vueI18n: 'i18n.config.ts' }`
- `unstyled: true` leaves out the styles of the kit; `pt` is passed as code, so functions of the state work in `nuxt.config`
- `motion` turns on the motion of the kit on GSAP: a page and a layout transition for every route that does not set its own (`motion: { page: 'fade-up', layout: 'fade' }`), presets of the overlays (`overlays: { dialog: 'zoom-in' }`), smooth scroll (`smooth: true`), `speed` and `reducedMotion`. `useGsap`, `useMotion`, `useSmoothScroll`, `motionTransition`, `pageTransition`, `defineMotionPreset`, `motionEnter` and `motionLeave` are auto-imported, `v-reveal`, `v-parallax` and `v-magnetic` registered. `motion: false` keeps the kit still: overlays and the parts of components show and hide at once
- Only the bare kit comes with the module. Optional parts bring their own Nuxt modules and take the prefix, the styles and the language from this one: charts `@momo-framework/charts/nuxt`, the phone input `@momo-framework/phone/nuxt`, images `@momo-framework/media/nuxt`, maps `@momo-framework/maps/nuxt`, the QR code `@momo-framework/qrcode/nuxt`
- `defaults` gives props to components across the app: `defaults: { Button: { variant: 'outline' }, Input: { size: 'sm' } }`; a prop and the nearest `<MDefaults>` still win
- The reset of the kit and the layer order `momo.reset, momo.tokens, momo.components, momo.preset` come first in the CSS of the app; `reset: false` puts `data-m-reset="off"` on `<html>` in the server HTML

## Why

A page rendered on the server must arrive in its final colours: a flash of the light scheme in a dark room is the first thing a person sees on every visit. The module computes the tokens at build time and reads the scheme from a cookie on the server, so the HTML is complete before any script runs.

## Quick start

```bash
pnpm add @momo-framework/nuxt
```

The module brings `@momo-framework/ui` and `@momo-framework/themes` itself, in one version: the app imports from `@momo-framework/ui` and `@momo-framework/themes` through the aliases the module registers and installs nothing else.

```ts
import { carbon, definePreset } from '@momo-framework/themes'

export default defineNuxtConfig({
  modules: ['@momo-framework/nuxt'],
  momoUI: {
    preset: definePreset(carbon, { semantic: { focus: { style: 'dashed' } } }),
    theme: { primary: 'teal', density: 'compact' },
    i18n: { locales: ['ru', 'en'], defaultLocale: 'ru' },
    pt: { table: { root: { 'data-analytics': 'table' } } },
    defaults: { Button: { size: 'sm' } },
    motion: { page: 'fade-up', smooth: true, overlays: { dialog: 'zoom-in' } },
  },
})
```

```vue
<script setup lang="ts">
const colorMode = useColorMode()
const toast = useToast()
</script>

<template>
  <MButton variant="ghost" @click="withViewTransition(() => { colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark' })">Theme</MButton>
  <MButton @click="toast.success('Saved')">Save</MButton>
  <MToastViewport />
</template>
```

## Skill for AI agents

The module brings the command of the kit that installs its skill for Claude Code:

```bash
pnpm exec momo-ui-skills
```

It puts `.claude/skills/momo-ui` into the app: the rules of the kit and a file per component with its props, events, slots, parts and types, and per composable with its signature. Run it again after an update of the module.

## Development

```bash
pnpm install
pnpm run lint
pnpm run typecheck
pnpm run test
pnpm run build
```

## Status

0.11, maintained. Options: `preset`, `theme`, `fonts`, `dir`, `css`, `prefix`, `unstyled`, `pt`, `i18n`, `colorMode`, `reset`, `defaults`, `motion`. Needs Nuxt 4.1.

## License

[AGPL-3.0-or-later](LICENSE).

---

<div align="center">
  <sub>© 2024 - 2026 Anidzen Labs. Innovation through simplicity.</sub><br/>
  <sub>Built by <a href="https://anidzen.com">anidzen.com</a> and <a href="https://vahe-sargsyan.com/">w33bvGL</a></sub>
</div>
