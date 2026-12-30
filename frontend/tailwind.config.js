/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: { saffron: '#e85d30', cream: '#fffaf5', ink: '#231815' },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'], display: ['Georgia', 'serif'] }
    }
  },
  plugins: []
}
