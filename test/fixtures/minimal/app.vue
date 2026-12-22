<script setup lang="ts">
const kit = useField({})
const open = ref(false)
</script>

<template>
  <main>
    <UiButton @click="open = true">Open</UiButton>
    <UiSpinner />
    <UiDialog v-model:open="open" title="Hello" />
    <UiExtra />
    <p id="field">{{ typeof kit }} {{ typeof useExtra }}</p>
  </main>
</template>
