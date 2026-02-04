/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        focal: {
          DEFAULT: '#e63946',
          dark: '#ff6b6b'
        }
      }
    }
  },
  plugins: []
}
