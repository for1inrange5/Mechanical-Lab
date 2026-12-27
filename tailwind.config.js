/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        bgDeep: '#0f0f10',
        bgPage: '#141415',
        bgCard: '#19191b',
        bgRaised: '#232325',
        inkPrimary: '#ededed',
        inkSecondary: '#a1a1a6',
        inkMuted: '#85858b',
        accent: '#38bdf8',
        pos: '#4cc38a',
        neg: '#e5484d',
        amberTone: '#d99b26',
      },
    },
  },
  plugins: [],
};
