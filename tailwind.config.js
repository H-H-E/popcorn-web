/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        popcorn: {
          bg: '#1a1a1a',
          surface: '#252525',
          border: '#333',
          accent: '#e6b800',
          text: '#fff',
          muted: '#999',
        }
      },
    },
  },
  plugins: [],
}
