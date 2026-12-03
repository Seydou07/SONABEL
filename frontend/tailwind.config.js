/**
 * Charte graphique SONABEL.
 *
 * Couleurs institutionnelles reprises du logo :
 *  - vert  (#23923D) : couleur principale de l'interface
 *  - jaune (#F2E62C) : accent (élément actif, mise en évidence)
 *  - rouge (#D2232A) : alertes et actions destructives
 */
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#EEF7F0',
          100: '#D6EDDB',
          200: '#ADDAB8',
          300: '#7CC18F',
          400: '#4AA765',
          500: '#23923D',
          600: '#1C7A32',
          700: '#17632A',
          800: '#134F23',
          900: '#0F3F1D',
          950: '#082611',
        },
        accent: {
          100: '#FCF9C9',
          300: '#F6EE73',
          400: '#F2E62C',
          500: '#D9CB12',
          700: '#8A800A',
        },
        danger: {
          50: '#FDF0F0',
          100: '#FADADB',
          500: '#D2232A',
          600: '#B51D23',
          700: '#93171C',
        },
      },
      fontFamily: {
        sans: ['"Segoe UI"', 'system-ui', '-apple-system', 'Roboto', '"Helvetica Neue"', 'Arial', 'sans-serif'],
        mono: ['Consolas', '"SFMono-Regular"', 'Menlo', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem' }],
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 23, 42, 0.06)',
        overlay: '0 12px 32px rgba(15, 23, 42, 0.18)',
      },
    },
  },
  plugins: [],
};
