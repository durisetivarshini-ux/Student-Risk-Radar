/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        navy: {
          950: '#10241F',
          900: '#173F35',
          800: '#295447',
          700: '#3F695C',
          600: '#577C70',
        },
        royal: {
          700: '#173F35',
          600: '#295447',
          500: '#577C70',
          400: '#A9B9A5',
          100: '#DCE7DD',
          50: '#F5F3EC',
        },
        radar: {
          purple: '#C66A4A',
          violet: '#D6A94F',
          indigo: '#173F35',
          low: '#3F6F5C',
          medium: '#D6A94F',
          high: '#C66A4A',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 30, 58, 0.04), 0 4px 16px rgba(15, 30, 58, 0.05)',
        'card-hover': '0 4px 10px rgba(15, 30, 58, 0.06), 0 12px 28px rgba(37, 99, 235, 0.10)',
        glass: '0 8px 32px rgba(15, 30, 58, 0.10)',
      },
    },
  },
  plugins: [],
};
