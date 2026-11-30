/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        char: { 950: '#0b0b0c', 900: '#121214', 800: '#1a1a1d', 700: '#242428', 600: '#303036' },
        amber: { dial: '#ffb000', dim: '#7a5400' },
        phosphor: { DEFAULT: '#39ff8a', dim: '#12532d' },
        rust: '#b4532a',
      },
      fontFamily: {
        display: ['"Courier New"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      keyframes: {
        flicker: { '0%,100%': { opacity: '1' }, '50%': { opacity: '0.92' }, '70%': { opacity: '0.97' } },
        blink: { '0%,100%': { opacity: '1' }, '50%': { opacity: '0.25' } },
      },
      animation: { flicker: 'flicker 3s infinite', blink: 'blink 1s infinite' },
    },
  },
  plugins: [],
};
