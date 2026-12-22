# Changelog

All notable changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

## [0.12.0] - 2026-12-22

The module moves to the kit 0.22, themes 0.5 and motion 0.6.

| Before | Now |
| --- | --- |
| functions in `pt` and `defaults` of `nuxt.config` | `momo.config.ts` next to `app.vue` |
| GSAP comes with the kit | `pnpm add gsap` in the app that uses `useGsap`, `v-reveal`, `v-parallax` or `v-magnetic` |
| Lenis comes with the kit | `pnpm add lenis` in the app that uses `useSmoothScroll` or `motion.smooth` |

### Added

- `momo.config.ts` holds functions of `pt`, `defaults` and own motion presets. The app imports it, so closures and methods work on the server and in the browser.
- `lang` and `dir` of `<html>` follow the language in the server HTML and after a switch, so an Arabic page arrives right to left.
- `conversation: false` leaves out the components of a chat and their styles, `timeZone` sets the time zone of dates in the kit, and `ptOptions` sets whether the `pt` of a component joins the global one.
- `@momo-framework/nuxt/extension` exports `defineExtension`, the shared base of the Nuxt modules of charts, maps, media, phone, qrcode and markdown.

- `withViewTransition` of the kit is auto-imported: `withViewTransition(() => { colorMode.preference = 'dark' })` fades the page to the new scheme in one step, and changes at once with `prefers-reduced-motion`.

### Changed

- Components are registered from `@momo-framework/ui/catalog`, each from its own file. The module no longer scans the folder of the kit and no longer falls back to the whole kit.
- A function, a date or a class instance in `momoUI` of `nuxt.config` stops the build with the path of the field, such as `momoUI.pt.button.root`.
- The plugin of the kit is a typed file of the module instead of generated text.

### Fixed

- `i18n: { locales: ['en', 'ru'] }` gives two languages. Before, Nuxt joined the list with the default one and Armenian was added too.
- `ru-RU` gets the Russian words of the kit in the server HTML.
- The words of the kit are written to the build folder, only for the languages of the app, so a build works with a read-only `node_modules`.
- An alias of the app for `@momo-framework/ui` now serves the plugin, the components and the auto-imports as well, so all of them share one kit.
- `motion: false` no longer registers `MMotion` and `MMotionGroup`.
- The warning about fonts names each missing file.
- `@nuxtjs/color-mode` runs with `disableTransition: true`, so buttons, fields and tables no longer repaint each at its own pace when the scheme changes.

## [0.11.1] - 2026-12-10

### Changed

- `@momo-framework/ui` ^0.20.7 and `@momo-framework/themes` ^0.4.1: the module writes the tokens of themes 0.4.1, so dialogs and side panels of the kit 0.20.7 get their own surface (`--m-dialog-background`), and icons stand in the middle of buttons.

## [0.11.0] - 2026-12-08

### Changed

- `@momo-framework/ui` ^0.20.0 instead of ^0.18.0: apps get the kit 0.20 with `MDurationInput`, at most three toasts, rows that lift when dragged and popups that stay at their field while they leave, and `momo-ui-skills` of 0.19.

## [0.10.0] - 2026-12-07

### Removed

- `MQrCode` is no longer registered: the module installs `@momo-framework/ui` 0.18, where `QrCode` moved to `@momo-framework/qrcode`. An app with QR codes adds `@momo-framework/qrcode/nuxt` to `modules`.

### Changed

- The module installs `@momo-framework/ui` 0.18: GSAP loads when the browser is idle or on the first animation, and `useMotion().gsap` is a function, `const gsap = await useMotion().gsap()`.

## [0.9.0] - 2026-12-06

### Changed

- The module installs `@momo-framework/ui` 0.17 and `@momo-framework/themes` 0.4. Overlays of the kit open in the top layer, an error toast stays until it is closed, and an unknown icon no longer loads from the Iconify API: the changes are in the CHANGELOG of the kit.
- `SECURITY.md`: how to report a vulnerability privately on GitHub.

## [0.8.0] - 2026-12-04

### Removed

- The module brings only the bare kit. `charts`, the import of `@momo-framework/charts`, its dependency and `momo-charts-skills` are gone: an app that wants charts adds `@momo-framework/charts/nuxt` to `modules` (ECharts no longer rides in every app). The phone input left the kit for `@momo-framework/phone/nuxt`.

### Changed

- On `@momo-framework/ui` 0.16.

## [0.7.5] - 2026-12-02

### Fixed

- Components of the kit keep their types in an app: momo-ui 0.15.31 ships `dist/components/X.d.ts`, and a test checks that every component registered by file has its declarations. With 0.7.4 and momo-ui 0.15.28 every component was typed `any` in `components.d.ts`.

## [0.7.4] - 2026-12-02

### Changed

- Every component of the kit is registered from its own module of `@momo-framework/ui` 0.15.28, so Vite puts it into the chunk of the page that uses it. `MPhoneInput` with `libphonenumber-js` and `MQrCode` with `uqr` no longer travel in the entry of the application. `MMotion` and `MMotionGroup` still come from the index.
- On `@momo-framework/ui` 0.15.28: a select list is as wide as its field, and the phone shows a reserved example of its country.

## [0.7.3] - 2026-11-30

### Changed

- On `@momo-framework/ui` 0.15.23: `MSelect` with `multiple chips` keeps the choice as chips inside the field, and `MPhoneInput` lines up the numbers of several phones with a space after the flag.

## [0.7.2] - 2026-11-26

### Added

- `icons` goes to the kit: `icons: { fallbackToApi: false }` keeps icons the app did not register off the Iconify API, which a Content Security Policy refuses anyway and which tells a third party what pages a person opens. Kit 0.15.15.

## [0.7.1] - 2026-11-18

### Fixed

- On `@momo-framework/ui` 0.15.1: the sidebar of `AppShell` scrolls only its navigation, the brand and the footer stay.

## [0.7.0] - 2026-11-18

### Changed

- On `@momo-framework/ui` 0.15, `@momo-framework/charts` 0.3 and `@momo-framework/themes` 0.3.2.

## [0.6.0] - 2026-11-17

### Added

- The charts of `@momo-framework/charts` 0.2.1 come with the module: every chart under the prefix (`<MLineChart>`, `<MChartCard>`, `<MStatTrend>`), their styles and `useChart` auto-imported. ECharts loads on the client when the first chart mounts, so a page without charts carries none of it. `charts: false` leaves them out.
- `momo-charts-skills` comes with the module and puts `.claude/skills/momo-charts` into the app.

### Changed

- On `@momo-framework/ui` 0.13.0: every motion of the kit runs on GSAP, and `motion: false` keeps the kit still instead of falling back to CSS transitions.

## [0.5.2] - 2026-11-17

### Added

- On `@momo-framework/ui` 0.12.2: reorderable rows of `MDataTable`, a tooltip without jitter, and the skill for AI agents with the notes and signatures of every component and composable.
- `momo-ui-skills` comes with the module, so an app that installs only `@momo-framework/nuxt` runs `pnpm exec momo-ui-skills` and gets `.claude/skills/momo-ui`.

## [0.5.1] - 2026-11-14

### Added

- `@momo-framework/themes` has an alias too: an app that builds a theme on the page, such as a theme playground, imports `createTheme` and the palettes from the copy the module brings.

## [0.5.0] - 2026-11-14

### Changed

- The module brings the kit itself: `@momo-framework/ui` and `@momo-framework/themes` are its dependencies, not peers, so an app installs `@momo-framework/nuxt` alone and never ends up with a second copy of the kit next to the one the module was built for. The app imports types from `@momo-framework/ui` through the alias the module registers; components, composables and styles come from the same copy.

## [0.4.2] - 2026-11-14

### Changed

- Works with `@momo-framework/ui` 0.11: the calendar that zooms out to years and the date picker that takes a typed date.

## [0.4.1] - 2026-11-11

### Changed

- On `@momo-framework/ui` ^0.10.1: `Rating`, `TagsInput`, `FileUpload`, `Tree`, `Calendar`, `DatePicker`, `Carousel`, `ColorPicker` and `CommandPalette` are auto-imported like the rest of the kit.

## [0.4.0] - 2026-11-09

### Changed

- `@momo-framework/ui` and `@momo-framework/themes` are peer dependencies: the app installs them and chooses their versions (`momo-ui` 0.9 and newer, `momo-themes` 0.3.1 and newer). `pnpm add @momo-framework/nuxt @momo-framework/ui @momo-framework/themes`.

### Fixed

- The module read the list of components and the words of the kit from its own copy of `momo-ui`, 0.5.1 in the lockfiles of apps, while the app ran a newer one. Components added later, such as `MSelectionBar`, `MPasswordInput` and `MQrCode`, stayed unresolved, and their words were missing.

## [0.3.2] - 2026-11-06

### Fixed

- `nuxt build` and `nuxt generate` failed with `No such file or directory` for `en.json`: the words of the kit were written into the build dir, which the build clears after the modules start. They live in `node_modules/.cache/momo-ui/locales` now.

## [0.3.1] - 2026-11-06

### Changed

- `@momo-framework/themes` 0.3 and `@momo-framework/ui` 0.5.1: `momoUI.preset` takes any of the twenty three presets, among them `cupertino`, `geist`, `fiori`, `brutal` and `terminal`, and the more button of the navigation opens a panel of links.

## [0.3.0] - 2026-11-06

### Added

- Option `motion` (on by default): every route without its own transition gets the page and layout transitions of the kit on GSAP (`page: 'fade'`, `layout: 'fade'`), overlays take presets with `overlays`, `smooth` turns on smooth scroll, `speed` and `reducedMotion` go to the engine. The motion API is auto-imported. `motion: false` keeps CSS transitions.
- Option `defaults`: props of components across the app, below a prop and the nearest `Defaults`.
- Option `reset` (on by default): `false` puts `data-m-reset="off"` on `<html>` in the server HTML and turns off the reset of the kit.
- The order of the layers `momo.reset, momo.tokens, momo.components, momo.preset` is the first stylesheet of the app, so the tokens can no longer push the layer of the preset below the components.
- Installs `@nuxtjs/color-mode` and `@nuxtjs/i18n` (options `colorMode` and `i18n`), the words of the kit are registered under `momo`.

### Changed

- Needs `@momo-framework/ui` 0.5: layout primitives, `Card`, `NumberInput`, `PinInput`, `Stepper` and the rest of the new components are auto-imported.
- Option `locale` is gone, the language comes from `@nuxtjs/i18n`; `useMomoColorMode` is gone, `useColorMode()` of `@nuxtjs/color-mode` takes its place.

## [0.2.0] - 2026-11-06

### Changed

- Needs `@momo-framework/themes` 0.2 and `@momo-framework/ui` 0.3. The default preset is `material`; names are `material`, `aura`, `lara`, `nora`, `fluent`, `carbon`, `ant`.

### Added

- Option `theme`: primary, surface, density, ripple and filled fields over the preset, built into the stylesheet.
- Option `fonts` (on by default): the `@fontsource` stylesheets of the preset that are installed go into the app, a warning names the packages that are missing.
- Option `dir`: the direction on `<html>`.
- `useTheme()` starts from the theme of the stylesheet; `useTheme` and `momoTokens` are auto-imported.

## [0.1.2] - 2026-11-05

### Added

- Accepts `@momo-framework/ui` 0.2: `MAppShell`, `MNavList` and `MCombobox` are auto-imported with the rest, `useShell()` too.

## [0.1.1] - 2026-11-04

### Fixed

- The package builds from a clean checkout: `build` prepares the Nuxt types first. 0.1.0 was tagged but never published.

## [0.1.0] - 2026-11-04

### Added

- Module `momoUI` with `preset` by name or object, `css`, `prefix`, `unstyled`, `pt`, `locale`, `colorMode`.
- Tokens of the preset built into a stylesheet at build time, the styles of the kit added unless unstyled.
- Components of `@momo-framework/ui` auto-imported with the prefix; `useToast`, `useField`, `useMomoColorMode` auto-imported.
- `useMomoColorMode()` with the scheme in a cookie and `data-theme` on `<html>` from the server.
