/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#07080B',
          900: '#0B0D12',
          850: '#10131A',
          800: '#151923',
          700: '#1C2230',
          600: '#272E40',
          500: '#3A4256',
        },
        accent: {
          DEFAULT: '#3B82F6',
          soft: '#7AAEFF',
          glow: '#1F5FE0',
        },
        line: '#222838',
      },
      fontFamily: {
        sans: ['Heebo', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Heebo', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 30px rgba(0,0,0,0.35)',
        glow: '0 0 0 1px rgba(124,92,255,0.35), 0 12px 40px -10px rgba(124,92,255,0.45)',
      },
      borderRadius: {
        xl2: '18px',
      },
    },
  },
  plugins: [],
};
