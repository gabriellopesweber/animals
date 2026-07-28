import { createVuetify } from 'vuetify'
import 'vuetify/styles'
import { aliases, mdi } from 'vuetify/iconsets/mdi-svg'
import { pt } from 'vuetify/locale'

const fonts = {
  body: 'Poppins, sans-serif',
  heading: 'Poppins, sans-serif'
}

export default createVuetify({
  icons: {
    defaultSet: 'mdi',
    aliases,
    sets: { mdi },
  },
  theme: {
    defaultTheme: 'dark',
    themes: {
      dark: {
        dark: true,
        fonts,
        colors: {
          background: '#0f1512',
          surface: '#18201c',
          'surface-container-low': '#1e2723',
          'surface-container-high': '#26312c',
          primary: '#e8743b',
          secondary: '#7fb695',
          tertiary: '#6ba9c9',
          'on-background': '#eef2ef',
          'on-surface': '#eef2ef',
          error: '#ef5350',
          success: '#66bb6a',
          warning: '#ffa726',
          info: '#6ba9c9',
        }
      },
      light: {
        dark: false,
        fonts,
        colors: {
          background: '#f6f4ef',
          surface: '#ffffff',
          'surface-container-low': '#efece4',
          'surface-container-high': '#e5e1d7',
          primary: '#c2571f',
          secondary: '#3d7a56',
          tertiary: '#2f6d8c',
          'on-background': '#1b201d',
          'on-surface': '#1b201d',
          error: '#c62828',
          success: '#2e7d32',
          warning: '#ef6c00',
          info: '#2f6d8c',
        }
      }
    }
  },
  locale: {
    locale: 'pt',
    messages: { pt },
  },
  defaults: {
    VCard: {
      rounded: 'xl',
    },
    VBtn: {
      rounded: 'lg'
    },
    VTextField: {
      rounded: 'lg',
      density: 'comfortable'
    },
    VAutocomplete: {
      rounded: 'lg',
      density: 'comfortable'
    },
    VNumberInput: {
      rounded: 'lg',
      density: 'comfortable'
    },
  },
})
