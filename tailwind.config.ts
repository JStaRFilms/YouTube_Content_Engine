import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)'],
        display: ['var(--font-display)'],
        mono: ['var(--font-mono)'],
      },
      colors: {
        brand: {
          success: '#10b981',
          ai: '#6366f1',
          warn: '#f59e0b',
          danger: '#f43f5e',
        },
      },
      boxShadow: {
        glow: '0 0 15px rgba(99,102,241,0.3)',
      },
    },
  },
  plugins: [],
};

export default config;
