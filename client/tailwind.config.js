/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        glacier: {
          DEFAULT: '#5295E3',
          50: '#F4FAFD',
          100: '#E2F0FB',
          200: '#C7E2F7',
          300: '#A1CEF2',
          400: '#75B4EB',
          500: '#5295E3',
          600: '#3B79CD',
          700: '#2A5C9E',
          800: '#204576',
          900: '#1A365D',
          sky: '#5B9EE5',
          deep: '#4284D3',
          light: '#EAF5FB',
          ice: '#E2F0FB',
          border: '#A7CEEE',
        },
        navy: {
          DEFAULT: '#0F1B2F',
          dark: '#09111F',
          light: '#1B2C47',
          muted: '#3D4F6E',
          card: '#122038',
        },
        lemon: {
          DEFAULT: '#FFF000',
          punch: '#FFE500',
          hover: '#EBD400',
          light: '#FFF9AA',
        },
      },
      fontFamily: {
        heading: ['"Syne"', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
      },
      boxShadow: {
        'lemon-glow': '0 12px 28px -4px rgba(255, 240, 0, 0.55)',
        'glacier-card': '0 20px 40px -15px rgba(82, 149, 227, 0.18)',
      }
    },
  },
  plugins: [],
};
