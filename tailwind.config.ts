import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Primary colors - Premium feel
        primary: {
          DEFAULT: '#635BFF',
          foreground: '#ffffff',
        },
        secondary: {
          DEFAULT: '#8B5CF6',
          foreground: '#ffffff',
        },
        // Status colors
        success: {
          DEFAULT: '#22C55E',
          foreground: '#ffffff',
        },
        warning: {
          DEFAULT: '#F59E0B',
          foreground: '#ffffff',
        },
        destructive: {
          DEFAULT: '#EF4444',
          foreground: '#ffffff',
        },
        // Neutral colors
        muted: {
          DEFAULT: '#6B7280',
        },
        background: {
          DEFAULT: '#F8F9FC',
          foreground: '#111827',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          foreground: '#111827',
        },
        // Chart colors
        chart: {
          blue: '#3B82F6',
          green: '#22C55E',
          purple: '#8B5CF6',
          orange: '#F59E0B',
          red: '#EF4444',
          teal: '#14B8A6',
          yellow: '#EAB308',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-lyra)', 'Georgia', 'serif'],
        display: ['var(--font-playfair)', 'Georgia', 'serif'],
      },
      borderRadius: {
        lg: '12px',
        DEFAULT: '8px',
        md: '6px',
        sm: '4px',
      },
      container: {
        center: true,
        padding: '2rem',
        screens: {
          xm: '375px',
          sm: '640px',
          md: '768px',
          lg: '1024px',
          xl: '1280px',
          '2xl': '1440px',
        },
      },
      animation: {
        'bounce-slow': 'bounce 2s linear infinite',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
      },
    },
  },
  plugins: [],
};

export default config;