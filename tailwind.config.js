/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
     './src/**/*.{js,ts,jsx,tsx}', 
  ],
  theme: {
    extend: {
      colors: {
        primary: '#6366f1', // 主色调：靛蓝色
        secondary: '#ec4899', // 辅助色：粉色
        dark: {
          100: '#1e293b',
          200: '#0f172a',
          300: '#020617',
        },
        light: {
          100: '#f8fafc',
          200: '#e2e8f0',
          300: '#cbd5e1',
        }
      },
      animation: {
        'spin-slow': 'spin 15s linear infinite',
      }
    },
  },
  plugins: [],
}
    