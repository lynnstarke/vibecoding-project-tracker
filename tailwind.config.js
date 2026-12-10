/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#493669',
          accent: '#704A87',
        },
        surface: {
          page: '#EEEAF7',
          card: '#FAF7FC',
        },
        text: {
          primary: '#2C233A',
          muted: '#5C4E69',
        },
        wash: {
          lavender: '#C5C6ED',
          blush: '#EFD2DF',
        },
        type: {
          feature: '#614590',
          bug: '#9C3759',
        },
        due: {
          safe: '#37664F',
          warning: '#81520C',
          overdue: '#963650',
          neutral: '#655970',
        },
        feature: '#614590',
        bug: '#9C3759',
      },
      fontFamily: {
        heading: ['Geist', 'system-ui', 'sans-serif'],
        body: ['DM Sans', 'system-ui', 'sans-serif'],
        mono: ['IBM Plex Mono', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
