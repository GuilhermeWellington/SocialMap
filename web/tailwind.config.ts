import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#050816',
        card: '#0F172A',
        primary: { DEFAULT: '#FF6B00', secondary: '#FF8C42' },
        gray: '#94A3B8',
        border: '#1E293B',
        success: '#22C55E',
        danger: '#EF4444',
      },
    },
  },
  plugins: [],
};

export default config;
