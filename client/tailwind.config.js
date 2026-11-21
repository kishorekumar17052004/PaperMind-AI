/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#F0F6F5',
          100: '#DCE6E3',
          200: '#B8CCC7',
          500: '#155653',
          700: '#0E3E3D',
          800: '#092A29',
          900: '#051817',
        },
        surface: '#FFFFFF',
        background: '#F5F8F7',
        textColor: '#18302F',
        mutedText: '#607572',
        borderColor: '#DCE6E3',
        statusSuccess: '#16734F',
        statusWarning: '#8A5A12',
        statusDanger: '#B42318',
      },
      borderRadius: {
        sm: '8px',
        md: '12px',
        lg: '18px',
      },
      boxShadow: {
        card: '0 8px 28px rgba(14, 62, 61, 0.06)',
        dropdown: '0 12px 32px rgba(14, 62, 61, 0.12)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
