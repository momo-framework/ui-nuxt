<script setup lang="ts">
import { useConfig } from '@momo-framework/ui'

const colorMode = useColorMode()
const { locale } = useI18n()
const kit = useConfig()
</script>

<template>
  <main>
    <MButton tone="neutral" @click="withViewTransition(() => { colorMode.preference = 'dark' })">Тёмная</MButton>
    <MSpinner />
    <MStack gap="sm"><MNumberInput :model-value="2" aria-label="Count" /></MStack>
    <MSelectionBar :count="2" />
    <MPasswordInput aria-label="Пароль" />
    <p id="motion">{{ typeof pageTransition }} {{ typeof useSmoothScroll }}</p>
    <p id="fade">{{ typeof withViewTransition }}</p>
    <p id="mode">{{ colorMode.preference }}</p>
    <p id="locale">{{ locale }}</p>
    <p id="icons">{{ kit.icons.fallbackToApi }}</p>
  </main>
</template>
