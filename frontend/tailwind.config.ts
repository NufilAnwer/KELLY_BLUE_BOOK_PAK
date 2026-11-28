import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        apple: {
          gray: '#1d1d1f',
          subgray: '#2c2c2e',
          card: 'rgba(255, 255, 255, 0.08)',
          cardLight: 'rgba(255, 255, 255, 0.75)',
          border: 'rgba(255, 255, 255, 0.12)',
          borderLight: 'rgba(0, 0, 0, 0.08)',
          titanium: '#f5f5f7',
          blue: '#0071e3',
          blueHover: '#0077ed',
          gold: '#e3c896',
          emerald: '#30d158',
          amber: '#ffd60a',
          orange: '#ff9f0a',
          rose: '#ff453a',
        },
      },
      fontFamily: {
        sans: [
          'SF Pro Display',
          '-apple-system',
          'BlinkMacSystemFont',
          'Inter',
          'sans-serif',
        ],
        mono: ['SF Mono', 'JetBrains Mono', 'monospace'],
      },
      letterSpacing: {
        appleHeader: '-0.02em',
        appleBody: '-0.01em',
      },
      transitionTimingFunction: {
        'apple-ease': 'cubic-bezier(0.32, 0.72, 0, 1)',
        'apple-spring': 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
      },
      backdropBlur: {
        '2xl': '40px',
        '3xl': '64px',
      },
      boxShadow: {
        'apple-glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37), inset 0 0 0 1px rgba(255, 255, 255, 0.1)',
        'apple-glass-light': '0 8px 32px 0 rgba(0, 0, 0, 0.08), inset 0 0 0 1px rgba(255, 255, 255, 0.4)',
        'apple-glow': '0 0 40px rgba(0, 113, 227, 0.35)',
      },
      animation: {
        'text-reveal': 'textReveal 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'pulse-subtle': 'pulseSubtle 3s ease-in-out infinite',
      },
      keyframes: {
        textReveal: {
          '0%': { transform: 'translateY(100%)', opacity: '0' },
          '100%': { transform: 'translateY(0%)', opacity: '1' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '0.9' },
          '50%': { opacity: '0.4' },
        },
      },
    },
  },
  plugins: [],
};

export default config;

