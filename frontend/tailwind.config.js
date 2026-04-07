/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'fleet': {
          DEFAULT: '#16a34a', // green-600
          blue: '#3b82f6',
          green: '#16a34a',
          dark: '#15803d', // green-700
        },
        'fleet-blue': '#3b82f6',
        'fleet-green': '#16a34a',
        'sidebar': {
          DEFAULT: '#F8FAFC',
          foreground: '#1E293B',
          active: '#E2E8F0',
        },
      },
      fontFamily: {
        'sans': ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'premium': '0 4px 20px -2px rgba(22, 163, 74, 0.15), 0 2px 10px -2px rgba(74, 222, 128, 0.1)',
        'premium-blue': '0 4px 20px -2px rgba(0, 119, 182, 0.15), 0 2px 10px -2px rgba(0, 180, 216, 0.1)',
      },
      letterSpacing: {
        'widest': '0.2em',
        'tight': '-0.02em',
      }
    },
  },
  plugins: [],
}

