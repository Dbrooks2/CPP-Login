/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        'sans': ['Inter', 'system-ui', 'sans-serif'],
        'script': ['Dancing Script', 'cursive'],
        'serif': ['Playfair Display', 'serif'],
        'bodoni': ['Bodoni Moda', 'serif'],
        'vibes': ['Great Vibes', 'cursive'],
      },
      colors: {
        luxury: {
          50: '#fafafa',
          100: '#f5f5f5',
          200: '#e5e5e5',
          300: '#d4d4d4',
          400: '#a3a3a3',
          500: '#737373',
          600: '#525252',
          700: '#404040',
          800: '#262626',
          900: '#171717',
          950: '#0a0a0a',
        },
        cream: {
          50: '#fefdf9',
          100: '#fdf8f0',
          200: '#faeee1',
          300: '#f6e2d0',
          400: '#f0d3bb',
          500: '#e8c1a0',
          600: '#daa876',
          700: '#c8905a',
          800: '#b8804a',
          900: '#98693e',
        },
        sage: {
          50: '#f6f7f6',
          100: '#e3e8e3',
          200: '#c7d2c7',
          300: '#a1b5a1',
          400: '#749074',
          500: '#5a7a5a',
          600: '#4a634a',
          700: '#3d4f3d',
          800: '#334133',
          900: '#2c372c',
        },
        gold: {
          50: '#fffdf7',
          100: '#fffbeb',
          200: '#fef3c7',
          300: '#fde68a',
          400: '#fcd34d',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
          950: '#451a03',
        },
        cpp: {
          50: '#fefcfa',
          100: '#fdf7f2',
          200: '#f9ede2',
          300: '#f4dcc4',
          400: '#dccbbc', // rgba(220, 203, 188, 1)
          500: '#c4ae9e', // rgba(196, 174, 158, 1)
          600: '#9b8575', // rgba(155, 133, 117, 1)
          700: '#826b5c',
          800: '#6b5649',
          900: '#58473b',
          950: '#332a23',
        },
        glass: {
          white: 'rgba(255, 255, 255, 0.25)',
          cream: 'rgba(254, 252, 232, 0.25)',
          luxury: 'rgba(250, 250, 250, 0.25)',
        }
      },
      animation: {
        'fade-in': 'fadeIn 0.8s ease-in-out',
        'slide-up': 'slideUp 0.6s ease-out',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(40px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        'luxury': '0 10px 40px rgba(0, 0, 0, 0.1)',
        'luxury-xl': '0 25px 50px rgba(0, 0, 0, 0.15)',
        'glass': '0 8px 32px rgba(0, 0, 0, 0.12)',
        'glass-xl': '0 25px 50px rgba(0, 0, 0, 0.25)',
        'gold': '0 4px 20px rgba(245, 158, 11, 0.25)',
        'rosegold': '0 4px 20px rgba(225, 137, 78, 0.25)',
      },
      backdropBlur: {
        xs: '2px',
        '4xl': '72px',
      },
      backgroundImage: {
        'glass-gradient': 'linear-gradient(135deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.05))',
        'gold-gradient': 'linear-gradient(135deg, #fcd34d, #f59e0b, #d97706)',
        'cpp-gradient': 'linear-gradient(to right, rgba(220, 203, 188, 1), rgba(196, 174, 158, 1), rgba(155, 133, 117, 1))',
        'luxury-glass': 'linear-gradient(135deg, rgba(255, 255, 255, 0.25), rgba(255, 255, 255, 0.1))',
      }
    },
  },
  plugins: [],
}