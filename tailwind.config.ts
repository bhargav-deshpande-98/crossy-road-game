import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  prefix: '',
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: {
        '2xl': '1400px',
      },
    },
    extend: {
      colors: {
        grass: {
          light: '#7EC850',
          DEFAULT: '#6AB344',
          dark: '#5A9E3A',
        },
        road: {
          DEFAULT: '#505050',
          dark: '#3A3A3A',
        },
        water: {
          light: '#4FC3F7',
          DEFAULT: '#29B6F6',
          dark: '#0288D1',
        },
      },
      fontFamily: {
        game: ['Fredoka One', 'cursive'],
        pixel: ['Press Start 2P', 'monospace'],
      },
      animation: {
        bounce: 'bounce 0.5s ease-in-out infinite alternate',
        'coin-spin': 'coinSpin 1s linear infinite',
      },
      keyframes: {
        coinSpin: {
          '0%, 100%': { transform: 'scaleX(1)' },
          '50%': { transform: 'scaleX(0.2)' },
        },
      },
    },
  },
  plugins: [],
}

export default config
