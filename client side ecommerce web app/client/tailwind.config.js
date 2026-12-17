/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        lime: {
          primary: '#c6f36b',
          hover: '#b5e359',
          light: '#e2f9b2',
          dim: '#233010',
        },
        onyx: {
          DEFAULT: '#111813',
          card: '#1a2119',
          elevated: '#212a20',
          border: '#2b362a',
        },
        surface: {
          dim: '#eff5ee',
          light: '#f4fbf4',
          card: '#ffffff',
          border: '#d5dcd5',
          borderLight: '#e2eae1',
          textMuted: '#687467',
        }
      },
      fontFamily: {
        sans: ['Geist', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        DEFAULT: '8px',
        lg: '8px',
        md: '8px',
        sm: '6px',
      }
    },
  },
  plugins: [],
}

