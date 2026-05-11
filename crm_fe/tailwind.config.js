/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        'primary-brand': '#b40065',
        'primary-light': '#e10080',
        'primary-container': '#ffd9e3',
        'on-primary': '#ffffff',
        'secondary': '#006783',
        'secondary-container': '#b1e9ff',
        'on-secondary': '#ffffff',
        'tertiary': '#7d5260',
        'tertiary-container': '#ffd8e4',
        'on-tertiary': '#ffffff',
        'error-brand': '#d32f2f',
        'error-container': '#f8dedc',
        'on-error': '#ffffff',
        'surface': '#fffbfe',
        'surface-container': '#f7eff4',
        'surface-container-low': '#fef7fc',
        'surface-container-high': '#f3edf2',
        'on-surface': '#201a1f',
        'outline': '#79747e',
        'outline-variant': '#cac7d0',
      },
      fontFamily: {
        'be-vietnam': ['"BE Vietnam Pro"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        'inter': ['"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        'headline': ['"Manrope"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        'body': ['"Manrope"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        'sans': ['"Manrope"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'sm': '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        'glass': '0 25px 50px -12px rgba(40, 23, 28, 0.1)',
      },
      animation: {
        'in': 'fadeIn 0.5s ease-in-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
