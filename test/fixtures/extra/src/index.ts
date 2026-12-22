import { defineComponent, h, inject } from 'vue'

export const useExtra = () => inject<string>('extra', 'nobody')

export const Extra = defineComponent({
  setup: () => () => h('p', { id: 'extra' }, useExtra()),
})
