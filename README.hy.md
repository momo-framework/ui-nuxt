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
  <b>Momo UI-ի Nuxt մոդուլը։</b><br/>
  Պրեսեթի թոքենները սերվերի HTML-ում, կոմպոնենտներն ու composables-ը ավտոիմպորտով, գունային սխեման cookie-ում։
</div>

<div align="center">
  <a href="README.md">🇬🇧 English</a> · <a href="README.ru.md">🇷🇺 Русский</a> · 🇦🇲 Հայերեն
</div>

---

## Հնարավորություններ

- `preset`-ն ընդունում է անուն (`material` լռելյայն, `aura`, `lara`, `nora`, `fluent`, `carbon`, `ant`, `cupertino`, `primer`, `geist`, `polaris`, `spectrum`, `lightning`, `clarity`, `fiori`, `bootstrap`, `mantine`, `chakra`, `soft`, `paper`, `brutal`, `terminal`, `classic`) կամ պրեսեթի օբյեկտ `definePreset()`-ից․ դրա թոքենները մեկ անգամ հավաքվում են ոճերի աղյուսակում, ուստի առաջին նկարումն արդեն ճիշտ գույներով է՝ առանց JavaScript-ի
- `theme`-ը պրեսեթի վրա սահմանում է primary, surface, խտություն, ripple և լցված դաշտեր․ `theme: { primary: 'teal', surface: 'stone', density: 'compact' }`
- `fonts: true`-ն՝ լռելյայն արժեքը, միացնում է պրեսեթի տեղադրված `@fontsource` ֆայլերը․ նախազգուշացումն անվանում է ամեն բացակայող ֆայլը և տեղադրվելիք փաթեթները։ `fonts: false`-ը ոչ մեկը չի միացնում
- `dir: 'rtl'`-ը ուղղությունը դնում է `<html>`-ի վրա․ `useTheme`-ը և `momoTokens`-ը ներմուծվում են ինքնաշխատ, `useTheme()`-ը սկսում է CSS-ում արդեն եղած թեմայից
- `@momo-framework/ui`-ի կոմպոնենտները ավտոիմպորտով՝ նախածանցով, լռելյայն `M`․ `<MButton>`, `<MDataTable>`։ Ցանկը գալիս է `@momo-framework/ui/catalog`-ից, ամեն կոմպոնենտ ներմուծվում է իր ֆայլից
- `conversation: false`-ը հանում է չատի չորս կոմպոնենտները և դրանց ոճերը
- `useToast`, `useConfirm`, `useField` և `useShell` ավտոիմպորտով
- Տեղադրում է `@nuxtjs/color-mode`-ը. սխեման `momo-theme` cookie-ում է, `data-theme`-ը `<html>`-ի վրա դնում է նրա սկրիպտը `<head>`-ում առաջին կադրից առաջ, ուստի մուգ էջը չի թարթում սպիտակով. `useColorMode()`-ը և `ThemeSwitcher`-ը կիսում են նույն ընտրությունը. սխեման փոխվելիս CSS անցումներն անջատված են, իսկ `withViewTransition`-ը, նույնպես ավտոիմպորտով, սահուն փոխում է ամբողջ էջը միանգամից. `colorMode: false`-ն անջատում է
- Տեղադրում է `@nuxtjs/i18n`-ը (`no_prefix`, լեզուն `momo-locale` cookie-ում) և գրանցում է կիտի բառերը `momo`-ի տակ հավելվածի լեզուների համար. `LocaleSwitcher`-ը փոխում է i18n-ի լեզուն. `ru-RU`-ն ստանում է `ru`-ի բառերը. `<html>`-ի `lang`-ը և `dir`-ը հետևում են լեզվին սերվերային HTML-ում և փոխելուց հետո. `i18n: false`-ն անջատում է
- Հավելվածի հաղորդագրությունները դրվում են `i18n/i18n.config.ts`-ում․ `@nuxtjs/i18n`-ը այդ ֆայլը կարդում է միայն այն շերտի համար, որի `nuxt.config`-ում կա `i18n` բանալի, ուստի հավելվածը, որը կարգավորումները թողնում է այս մոդուլին, ավելացնում է `i18n: { vueI18n: 'i18n.config.ts' }`
- `unstyled: true`-ն չի միացնում կիտի ոճերը
- `momo.config.ts`-ը `app.vue`-ի կողքին պահում է այն, ինչ `nuxt.config`-ը չի կարող փոխանցել բրաուզերին․ ֆունկցիաներ `pt`-ում, ֆունկցիաներով կամ ամսաթվերով `defaults`, սեփական շարժման պրեսեթներ։ `nuxt.config`-ի `momoUI`-ում ֆունկցիան կանգնեցնում է կառուցումը և անվանում դաշտի ուղին
- `motion`-ը միացնում է կիտի շարժումը. էջի և լեյաութի անցում ամեն երթուղու համար, որը չի տվել իրենը (`motion: { page: 'fade-up', layout: 'fade' }`), օվերլեյների պրեսեթներ (`overlays: { dialog: 'zoom-in' }`), `speed` և `reducedMotion`. `useMotion`, `motionTransition`, `pageTransition`, `defineMotionPreset`, `motionEnter` և `motionLeave` ավտոիմպորտով են
- GSAP-ը և Lenis-ը պարտադիր չեն։ Երբ հավելվածում կա `gsap`, `useGsap`-ն ավտոիմպորտով է, իսկ `v-reveal`, `v-parallax` և `v-magnetic` գրանցված են․ երբ կա `lenis`, `useSmoothScroll`-ն ավտոիմպորտով է և աշխատում է `motion: { smooth: true }`
- `motion: false`-ը չի գրանցում շարժման կոմպոնենտներ, երթուղիների middleware և շարժիչ. օվերլեյներն ու կոմպոնենտների մասերը հայտնվում և թաքնվում են միանգամից
- Մոդուլի հետ գալիս է միայն մերկ կիտը։ Ոչ պարտադիր մասերը բերում են իրենց Nuxt մոդուլները՝ գծապատկերներ `@momo-framework/charts/nuxt`, հեռախոսի դաշտ `@momo-framework/phone/nuxt`, պատկերներ `@momo-framework/media/nuxt`, քարտեզներ `@momo-framework/maps/nuxt`, QR կոդ `@momo-framework/qrcode/nuxt`, Markdown `@momo-framework/markdown/nuxt`։ Այդպիսի մոդուլի `styles`-ը միացնում կամ հանում է իր CSS-ը՝ անկախ `unstyled`-ից
- `@momo-framework/nuxt/extension`-ի `defineExtension`-ը այդպիսի մոդուլ է կազմում անունից, կոմպոնենտների և ներմուծումների ցանկից
- `defaults`-ը տալիս է կոմպոնենտների props-ները ամբողջ հավելվածում. `defaults: { Button: { variant: 'outline' }, Input: { size: 'sm' } }`. prop-ը և մոտակա `<MDefaults>`-ը միևնույնն է ավելի կարևոր են
- Կիտի reset-ը և `momo.reset, momo.tokens, momo.components, momo.preset` շերտերի կարգը հավելվածի CSS-ում առաջինն են. `reset: false`-ը սերվերային HTML-ում `<html>`-ի վրա դնում է `data-m-reset="off"`

## Ինչու

Սերվերից եկած էջը պետք է գա վերջնական գույներով․ բաց սխեմայի թարթումը մութ սենյակում առաջին բանն է, որ մարդը տեսնում է ամեն այցելության ժամանակ։ Մոդուլը թոքենները հաշվում է կառուցման ժամանակ և սխեման կարդում է cookie-ից սերվերում, ուստի HTML-ը պատրաստ է ցանկացած սկրիպտից առաջ։

## Արագ մեկնարկ

```bash
pnpm add @momo-framework/nuxt
```

Մոդուլն ինքն է բերում `@momo-framework/ui`-ն, `@momo-framework/themes`-ը և `@momo-framework/motion`-ը մեկ տարբերակով․ հավելվածը դրանցից ներմուծում է մոդուլի գրանցած alias-ներով։ Alias ունեն նաև մուտքի կետերը, օրինակ `@momo-framework/ui/dates`։ GSAP-ը և Lenis-ը տեղադրում է այն հավելվածը, որին դրանք պետք են․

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

Ֆունկցիաները դրվում են `momo.config.ts`-ում․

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

## Սքիլ ԱԲ գործակալների համար

Մոդուլը բերում է հավաքածուի հրամանը, որը տեղադրում է նրա սքիլը Claude Code-ի համար.

```bash
pnpm exec momo-ui-skills
```

Հրամանը հավելվածում դնում է `.claude/skills/momo-ui`. հավաքածուի կանոնները և ամեն բաղադրիչի համար ֆայլ՝ իր props-ով, իրադարձություններով, slot-երով, մասերով և տիպերով։ Մոդուլը թարմացնելուց հետո այն կրկին են գործարկում։

## Մշակում

```bash
pnpm install
pnpm run lint
pnpm run typecheck
pnpm run test
pnpm run build
```

## Կարգավիճակ

0.12, աջակցվում է։ Կարգավորումներ՝ `preset`, `theme`, `fonts`, `dir`, `css`, `prefix`, `unstyled`, `conversation`, `pt`, `ptOptions`, `i18n`, `colorMode`, `reset`, `defaults`, `motion`, `icons`, `timeZone`։ Պահանջվում է Nuxt 4.1։

## Լիցենզիա

[AGPL-3.0-or-later](LICENSE).

---

<div align="center">
  <sub>© 2024 - 2026 Anidzen Labs. Innovation through simplicity.</sub><br/>
  <sub>Built by <a href="https://anidzen.com">anidzen.com</a> and <a href="https://vahe-sargsyan.com/">w33bvGL</a></sub>
</div>
