/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'fleet': {
          DEFAULT: '#0B7A43',
          blue: '#1E9A5F',
          green: '#0B7A43',
          dark: '#086136',
          light: '#1E9A5F',
        },
        'fleet-blue': '#1E9A5F',
        'fleet-green': '#0B7A43',
        'sidebar': {
          DEFAULT: '#FFFFFF',
          foreground: '#1E293B',
          active: '#E5F2EA',
        },
      },
      fontFamily: {
        'sans': ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'premium': '0 1px 3px rgba(11, 122, 67, 0.08)',
        'premium-blue': '0 1px 3px rgba(11, 122, 67, 0.08)',
      },
    },
  },
  plugins: [],
}
