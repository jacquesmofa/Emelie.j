import type { Config } from 'tailwindcss';

// Emelie.j "Kola & Linen" tokens: see brand-dna.md
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    container: { center: true, padding: '1.25rem' },
    extend: {
      colors: {
        linen: { DEFAULT: '#F3EEE7', 2: '#EAE2D6', 3: '#DDD2C2', line: '#D6CABA' },
        ink: { DEFAULT: '#151311', 2: '#2A2622', soft: '#5E554C', line: '#3A342E' },
        kola: { DEFAULT: '#9E4426', deep: '#7A3118', soft: '#E8C7B6' },
        olive: '#535637',
        sand: '#CBB89C',
      },
      fontFamily: {
        display: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['"Jost Variable"', 'Jost', 'system-ui', 'sans-serif'],
      },
      letterSpacing: { label: '0.22em' },
    },
  },
  plugins: [],
} satisfies Config;
