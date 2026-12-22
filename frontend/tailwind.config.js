/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        sky1: 'var(--sky-1)',
        sky2: 'var(--sky-2)',
        leaf: 'var(--leaf)',
        leafSoft: 'var(--leaf-soft)',
        paper: 'var(--paper)',
        ink: 'var(--ink)',
        accent: 'var(--accent)',
        tunnelBg: 'var(--tunnel-bg)',
        tunnelHud: 'var(--tunnel-hud)',
      },
      fontFamily: {
        script: ['var(--font-script)'],
        display: ['var(--font-display)'],
        body: ['var(--font-body)'],
        jp: ['var(--font-jp)'],
        mono: ['var(--font-mono)'],
      },
    },
  },
  plugins: [],
}
