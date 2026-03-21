/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'hero-dark': '#0d1421',
        'hero-card': '#131d2e',
        'hero-border': '#1e2d45',
        'btc-orange': '#f7931a',
        'link-blue': '#4a9eff',
        'tag-purple': '#7B3FE4',
        'tag-gray': '#6b7280',
        'tag-red': '#ef4444',
        'section-gray': '#f5f5f5',
        'text-gray': '#9ca3af',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
