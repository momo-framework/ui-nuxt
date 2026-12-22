<script setup lang="ts">
const colorMode = useColorMode()
</script>

<template>
  <main>
    <h1>One</h1>
    <MButton tone="neutral" @click="colorMode.preference = 'dark'">Dark</MButton>
    <MSpinner />
    <MCalendar />
    <p id="mode">{{ colorMode.preference }}</p>
    <NuxtLink id="next" to="/two">Two</NuxtLink>
  </main>
</template>
