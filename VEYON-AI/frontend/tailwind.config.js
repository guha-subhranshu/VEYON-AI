/** Colours come from CSS variables (see index.css) so the theme toggle needs no dark: variants. */
const c = (v) => `rgb(var(--${v}) / <alpha-value>)`
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: c('bg'), surface: c('surface'), raised: c('raised'),
        line: c('line'), ink: c('ink'), muted: c('muted'),
        violet: { DEFAULT: '#8B5CF6', soft: '#A78BFA' },
        electric: '#3B82F6',
      },
      fontFamily: {
        display: ['Sora', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: { glow: '0 10px 40px -12px rgb(139 92 246 / 0.55)' },
    },
  },
  plugins: [],
}
