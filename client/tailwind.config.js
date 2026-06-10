/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        'brutal-yellow': '#FFE500',
        'brutal-black': '#0A0A0A',
        'brutal-white': '#FAFAFA',
        'brutal-pink': '#FF6B9D',
        'brutal-orange': '#FF6B2B',
        'brutal-blue': '#2B7FFF',
        'brutal-green': '#00C853',
        'brutal-cream': '#FFF8E1',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        brutal: '4px 4px 0 0 #0A0A0A',
        'brutal-sm': '2px 2px 0 0 #0A0A0A',
        'brutal-lg': '6px 6px 0 0 #0A0A0A',
      },
    },
  },
  plugins: [],
};
