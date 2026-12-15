import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#102C3A',
          soft: '#1B3F52',
          faint: '#EEF3F5',
        },
        emerald: {
          brand: '#16A67A',
          'brand-dark': '#0E8561',
          'brand-faint': '#E6F5F0',
        },
        cream: '#F4F7F6',
        ink: {
          DEFAULT: '#172B36',
          muted: '#64748B',
        },
        line: '#E5EAE8',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(23, 43, 54, 0.05), 0 8px 24px -12px rgba(23, 43, 54, 0.12)',
        cta: '0 10px 30px -10px rgba(22, 166, 122, 0.5)',
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.25rem',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};

export default config;
