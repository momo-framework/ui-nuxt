import type { MomoConfig } from '../../../src/module'

const tone = 'loud'

export default {
  pt: {
    button: {
      label: ({ state }) => ({ 'data-tone-of': `${tone}-${Object.keys(state).length}` }),
      root({ props }) {
        return { 'data-said': String(props.tone) }
      },
    },
  },
} satisfies MomoConfig
