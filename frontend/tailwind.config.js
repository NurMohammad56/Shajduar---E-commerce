/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1E1A17',
        espresso: '#2E211B',
        terracotta: '#C4623C',
        bone: '#F2F0EC',
        paper: '#FFFFFF',
        sand: '#E8E3DB',
        clay: '#E6E1DA',
        shell: '#EFEBE5',
        line: '#DFDAD2',
        'line-strong': '#D5CFC6',
        'border-input': '#CFC9C0',
        muted: '#8A8178',
        'muted-2': '#5C544C',
        'muted-3': '#4A433C',
        faint: '#A29A90',
        success: '#3E6B4F',
        'admin-bg': '#EDEAE4',
      },
      fontFamily: {
        display: ['"Archivo"', 'sans-serif'],
        ui: ['"Instrument Sans"', 'sans-serif'],
        bengali: ['"Hind Siliguri"', '"Noto Sans Bengali"', 'sans-serif'],
      },
      borderRadius: {
        none: '0px',
        pill: '999px',
        arch: '999px 999px 6px 6px',
      },
      boxShadow: {
        card: '0 18px 40px rgba(30,26,23,.10)',
        mega: '0 24px 50px rgba(30,26,23,.12)',
      },
    },
  },
  plugins: [],
};
