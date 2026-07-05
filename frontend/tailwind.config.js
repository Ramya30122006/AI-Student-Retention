/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        slate: {
          950: '#050816',
        },
      },
      boxShadow: {
        soft: '0 20px 60px rgba(15, 23, 42, 0.16)',
      },
    },
  },
  plugins: [],
};
