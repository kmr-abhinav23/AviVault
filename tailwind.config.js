/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        vault: {
          50: '#f0f4ff',
          100: '#e0e9fe',
          200: '#bae2fd',
          300: '#7cd0fc',
          400: '#38bdf8',
          500: '#0284c7',
          600: '#0369a1',
          700: '#075985',
          800: '#0c4a6e',
          900: '#0f172a',
          950: '#080d1a',
        },
        surface: {
          light: '#f8fafc',
          'light-card': '#ffffff',
          'light-border': '#e2e8f0',
          dark: '#0b0f17',
          'dark-card': '#131b2e',
          'dark-border': '#1e293b',
        }
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      boxShadow: {
        'clay-light': '8px 8px 16px #e2e8f0, -8px -8px 16px #ffffff',
        'clay-dark': '8px 8px 16px #080c14, -8px -8px 16px #1a243a',
        'clay-btn-light': '4px 4px 10px #cbd5e1, -4px -4px 10px #ffffff',
        'clay-btn-dark': '4px 4px 10px #080c14, -4px -4px 10px #1e293b',
        'glass-light': '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
        'glass-dark': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out forwards',
        'slide-up': 'slideUp 0.25s ease-out forwards',
        'pulse-subtle': 'pulseSubtle 2s infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.85' },
        }
      }
    },
  },
  plugins: [],
}
