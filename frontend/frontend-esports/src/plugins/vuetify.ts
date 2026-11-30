/**
 * plugins/vuetify.ts
 *
 * Tema propio "esportsDark": azul noche de League of Legends (#091428)
 * con dorado (#C8AA6E) como color principal y teal (#0AC8B9) como
 * secundario. No es el tema por defecto de Vuetify.
 *
 * Framework documentation: https://vuetifyjs.com`
 */

// Composables
import { createVuetify } from 'vuetify'
// Styles
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'

// https://vuetifyjs.com/en/introduction/why-vuetify/#feature-guides
export default createVuetify({
  theme: {
    defaultTheme: 'esportsDark',
    themes: {
      esportsDark: {
        dark: true,
        colors: {
          'background': '#091428',
          'surface': '#0A1428',
          'surface-variant': '#13233F',
          'surface-bright': '#1B3257',
          'on-background': '#F0E6D2',
          'on-surface': '#E8E6DF',
          'primary': '#C8AA6E',
          'primary-darken-1': '#A88B55',
          'on-primary': '#091428',
          'secondary': '#0AC8B9',
          'secondary-darken-1': '#078A80',
          'on-secondary': '#091428',
          'info': '#0AC8B9',
          'success': '#2EBD85',
          'warning': '#C89B3C',
          'error': '#E5484D',
        },
      },
    },
  },
})
