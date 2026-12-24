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
          950: '#091326',
          900: '#0F1E3A',
          800: '#16294D',
          700: '#1F3864',
          600: '#274880',
        },
        royal: {
          700: '#1D4ED8',
          600: '#2563EB',
          500: '#3B82F6',
          400: '#60A5FA',
          100: '#DBEAFE',
          50: '#EFF6FF',
        },
        radar: {
          purple: '#7C3AED',
          violet: '#8B5CF6',
          indigo: '#4F46E5',
          low: '#10B981',
          medium: '#F59E0B',
          high: '#EF4444',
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
