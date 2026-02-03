import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        playfair: ['var(--font-playfair)', 'serif'],
        inter: ['var(--font-inter)', 'sans-serif'],
      },
      colors: {
        'numinax-black': '#0B0E1A',
        'midnight-obsidian': '#1E2133',
        'midnight-obsidian-light': '#1E2133',
        'philosophers-gold': '#C4B5FD',
        'numinous-violet': '#9F7AEA',
        'stellar-silver': '#CBD5E1',
        'cyan-bright': '#22d3ee',
        primary: '#C4B5FD',
        background: '#0B0E1A',
        foreground: '#CBD5E1',
      },
    },
  },
  plugins: [],
}
export default config
