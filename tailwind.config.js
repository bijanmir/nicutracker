/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Warm, nurturing palette for NICU parents
        primary: {
          50: '#fdf4f3',
          100: '#fce8e6',
          200: '#f9d4d1',
          300: '#f4b4ae',
          400: '#ec8a81',
          500: '#df6459',
          600: '#cb4a3e',
          700: '#aa3c32',
          800: '#8c352d',
          900: '#75322c',
        },
        sage: {
          50: '#f6f7f4',
          100: '#e9ece4',
          200: '#d4dac9',
          300: '#b6c1a5',
          400: '#96a67f',
          500: '#788a61',
          600: '#5e6e4b',
          700: '#4a573d',
          800: '#3d4734',
          900: '#343d2e',
        },
        cream: {
          50: '#fdfcfa',
          100: '#faf7f2',
          200: '#f5efe4',
          300: '#ede3d0',
          400: '#e2d1b5',
          500: '#d4bc98',
        },
        lavender: {
          50: '#faf8fc',
          100: '#f4f0f9',
          200: '#eae3f3',
          300: '#d9cce9',
          400: '#c2abda',
          500: '#a889c7',
          600: '#906db0',
          700: '#795897',
          800: '#654a7c',
          900: '#543f66',
        },
        sky: {
          50: '#f4f9fb',
          100: '#e8f2f6',
          200: '#cce3ec',
          300: '#a1ccdc',
          400: '#6eafc7',
          500: '#4c95b0',
          600: '#3a7894',
          700: '#316179',
          800: '#2d5265',
          900: '#294555',
        },
      },
      fontFamily: {
        sans: ['Nunito', 'system-ui', 'sans-serif'],
        display: ['Quicksand', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 2px 15px -3px rgba(0, 0, 0, 0.07), 0 10px 20px -2px rgba(0, 0, 0, 0.04)',
        'card': '0 4px 20px -2px rgba(0, 0, 0, 0.06)',
        'glow': '0 0 20px rgba(223, 100, 89, 0.15)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
        'pulse-soft': 'pulseSoft 2s infinite',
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
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
      },
    },
  },
  plugins: [],
}
