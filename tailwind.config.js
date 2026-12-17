/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        warm: {
          bg: '#F7F5F0',
          cream: '#EEEAE2',
          charcoal: '#242321',
          muted: '#77736D',
          crimson: '#8F3038',
          'crimson-hover': '#78262D',
          white: '#FFFFFF',
          border: 'rgba(36, 35, 33, 0.14)',
          'border-soft': 'rgba(36, 35, 33, 0.08)',
        },
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        serif: ['Newsreader', 'Georgia', 'serif'],
      },
      spacing: {
        section: 'clamp(3.5rem, 6vw, 6rem)',
      },
      borderRadius: {
        card: '1rem',
        pill: '9999px',
      },
      transitionTimingFunction: {
        editorial: 'cubic-bezier(0.22, 0.61, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
