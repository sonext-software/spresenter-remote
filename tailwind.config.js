/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0e0f13',
        elev: '#181a20',
        elev2: '#21242c',
        line: '#2a2e38',
        text: '#e6e8ee',
        dim: '#8a8f9c',
        faint: '#565b68',
        accent: '#4f8cff',
        'accent-dim': '#2b3f66',
        live: '#ff4f6d',
        'live-dim': '#4a2530',
        ok: '#3ecf8e',
        warn: '#f0b429',
      },
    },
  },
  plugins: [],
};
