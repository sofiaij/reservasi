/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#E01D6E',
        primarySoft: '#FDE7F1',
        accentBlue: '#2563EB',
      },
      boxShadow: {
        soft: '0 10px 30px rgba(15, 23, 42, 0.10)',
      },
      borderRadius: {
        xl2: '1rem',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'], // Set Inter as default sans-serif font
        inter: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
