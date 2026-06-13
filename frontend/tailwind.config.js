/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#FAFAF8',
        textPrimary: '#1A1A2E',
        textSecondary: '#64748B',
        accentPrimary: '#7C6FF7',
        accentSecondary: '#34D399',
        accentTertiary: '#FB923C',
        sentimentPositive: '#10B981',
        sentimentNegative: '#F87171',
        sentimentNeutral: '#94A3B8',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        heading: ['DM Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        glass: '0 8px 32px 0 rgba(31, 38, 135, 0.04)',
      },
      backgroundImage: {
        'aurora': 'linear-gradient(135deg, #EDE9FE, #D1FAE5, #FEF3C7)',
      }
    },
  },
  plugins: [],
}
