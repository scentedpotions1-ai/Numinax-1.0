import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: 'hsl(262 83% 58%)',
        background: 'hsl(0 0% 100%)',
        foreground: 'hsl(240 10% 25%)',
      },
    },
  },
  plugins: [],
}
export default config
