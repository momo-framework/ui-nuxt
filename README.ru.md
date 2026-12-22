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
  <b>Nuxt-модуль Momo UI.</b><br/>
  Токены пресета в HTML с сервера, компоненты и composables автоимпортом, цветовая схема в куке.
</div>

<div align="center">
  <a href="README.md">🇬🇧 English</a> · 🇷🇺 Русский · <a href="README.hy.md">🇦🇲 Հայերեն</a>
</div>

---

## Возможности

- `preset` принимает имя (`material` по умолчанию, `aura`, `lara`, `nora`, `fluent`, `carbon`, `ant`, `cupertino`, `primer`, `geist`, `polaris`, `spectrum`, `lightning`, `clarity`, `fiori`, `bootstrap`, `mantine`, `chakra`, `soft`, `paper`, `brutal`, `terminal`, `classic`) или объект пресета из `definePreset()`; его токены один раз собираются в таблицу стилей, поэтому первая отрисовка идёт в правильных цветах без JavaScript
- `theme` задаёт primary, surface, плотность, ripple и залитые поля поверх пресета: `theme: { primary: 'teal', surface: 'stone', density: 'compact' }`
- `fonts: true`, значение по умолчанию, подключает установленные файлы `@fontsource` шрифтов пресета; предупреждение называет каждый недостающий файл и пакеты, которые нужно поставить. `fonts: false` не подключает ни одного
- `dir: 'rtl'` ставит направление на `<html>`; `useTheme` и `momoTokens` импортируются сами, `useTheme()` стартует с темы, которая уже есть в CSS
- Компоненты `@momo-framework/ui` автоимпортом с префиксом, по умолчанию `M`: `<MButton>`, `<MDataTable>`. Список берётся из `@momo-framework/ui/catalog`, каждый компонент импортируется из своего файла
- `conversation: false` убирает четыре компонента чата и их стили
- `useToast`, `useConfirm`, `useField` и `useShell` автоимпортом
- Ставит `@nuxtjs/color-mode`: схема в куке `momo-theme`, `data-theme` на `<html>` ставит его скрипт в `<head>` до первого кадра, поэтому тёмная страница не мигает белым; `useColorMode()` и `ThemeSwitcher` делят один выбор. Пока схема меняется, CSS-переходы выключены, а `withViewTransition`, тоже автоимпортом, плавно меняет всю страницу сразу. `colorMode: false` отключает
- Ставит `@nuxtjs/i18n` (`no_prefix`, язык в куке `momo-locale`) и регистрирует слова кита под `momo` для языков приложения; `LocaleSwitcher` переключает язык i18n. Для `ru-RU` берутся слова `ru`. `lang` и `dir` на `<html>` следуют за языком в серверном HTML и после переключения. `i18n: false` отключает
- Сообщения приложения лежат в `i18n/i18n.config.ts`; `@nuxtjs/i18n` читает этот файл только у слоя, в `nuxt.config` которого есть ключ `i18n`, поэтому приложение, которое оставляет настройки этому модулю, добавляет `i18n: { vueI18n: 'i18n.config.ts' }`
- `unstyled: true` не подключает стили кита
- `momo.config.ts` рядом с `app.vue` хранит то, что `nuxt.config` не может передать в браузер: функции в `pt`, `defaults` с функциями или датами, свои пресеты движения. Функция в `momoUI` внутри `nuxt.config` останавливает сборку и называет путь поля
- `motion` включает движение кита: переход страниц и лейаутов для каждого маршрута, который не задал свой (`motion: { page: 'fade-up', layout: 'fade' }`), пресеты оверлеев (`overlays: { dialog: 'zoom-in' }`), `speed` и `reducedMotion`. `useMotion`, `motionTransition`, `pageTransition`, `defineMotionPreset`, `motionEnter` и `motionLeave` импортируются сами
- GSAP и Lenis необязательны. Когда в приложении есть `gsap`, `useGsap` импортируется сам, а `v-reveal`, `v-parallax` и `v-magnetic` зарегистрированы; когда есть `lenis`, `useSmoothScroll` импортируется сам и работает `motion: { smooth: true }`
- `motion: false` не регистрирует компоненты движения, middleware маршрутов и движок: оверлеи и части компонентов появляются и прячутся сразу
- С модулем идёт только голый кит. Необязательные части приносят свои Nuxt-модули и берут префикс, стили и язык из этого: графики `@momo-framework/charts/nuxt`, поле телефона `@momo-framework/phone/nuxt`, изображения `@momo-framework/media/nuxt`, карты `@momo-framework/maps/nuxt`, QR-код `@momo-framework/qrcode/nuxt`, Markdown `@momo-framework/markdown/nuxt`. `styles` такого модуля подключает или убирает его CSS независимо от `unstyled`
- `defineExtension` из `@momo-framework/nuxt/extension` делает такой модуль из имени, списка компонентов и списка импортов
- `defaults` задаёт пропсы компонентов на всё приложение: `defaults: { Button: { variant: 'outline' }, Input: { size: 'sm' } }`; проп и ближайший `<MDefaults>` всё равно важнее
- Reset кита и порядок слоёв `momo.reset, momo.tokens, momo.components, momo.preset` идут первыми в CSS приложения; `reset: false` ставит `data-m-reset="off"` на `<html>` в серверном HTML

## Зачем

Страница с сервера должна приходить в окончательных цветах: вспышка светлой схемы в тёмной комнате это первое, что человек видит при каждом заходе. Модуль считает токены при сборке и читает схему из куки на сервере, поэтому HTML готов до запуска любого скрипта.

## Быстрый старт

```bash
pnpm add @momo-framework/nuxt
```

Модуль сам приносит `@momo-framework/ui`, `@momo-framework/themes` и `@momo-framework/motion` одной версии: приложение импортирует из них через alias, которые регистрирует модуль. Alias есть и у точек входа, например `@momo-framework/ui/dates`. GSAP и Lenis ставит приложение, которому они нужны:

```bash
pnpm add gsap lenis
```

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

Функции лежат в `momo.config.ts`:

```ts
import type { MomoConfig } from '@momo-framework/nuxt'

export default {
  pt: { button: { root: ({ props }) => ({ 'data-tone': props.tone }) } },
} satisfies MomoConfig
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

## Скилл для ИИ-агентов

Модуль приносит команду кита, которая ставит его скилл для Claude Code:

```bash
pnpm exec momo-ui-skills
```

Команда кладёт в приложение `.claude/skills/momo-ui`: правила кита и файл на каждый компонент с пропсами, событиями, слотами, частями и типами. После обновления модуля её запускают ещё раз.

## Разработка

```bash
pnpm install
pnpm run lint
pnpm run typecheck
pnpm run test
pnpm run build
```

## Статус

0.12, поддерживается. Настройки: `preset`, `theme`, `fonts`, `dir`, `css`, `prefix`, `unstyled`, `conversation`, `pt`, `ptOptions`, `i18n`, `colorMode`, `reset`, `defaults`, `motion`, `icons`, `timeZone`. Нужен Nuxt 4.1.

## Лицензия

[AGPL-3.0-or-later](LICENSE).

---

<div align="center">
  <sub>© 2024 - 2026 Anidzen Labs. Innovation through simplicity.</sub><br/>
  <sub>Built by <a href="https://anidzen.com">anidzen.com</a> and <a href="https://vahe-sargsyan.com/">w33bvGL</a></sub>
</div>
