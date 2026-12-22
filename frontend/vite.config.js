import process from 'node:process'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
// Link previews need full addresses. Vercel gives the site's own domain at build time, a custom one included.
const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL
const fullAddresses = {
  name: 'full-addresses',
  transformIndexHtml: (html) => (domain
    ? html.replaceAll('content="/og.jpg"', `content="https://${domain}/og.jpg"`)
      .replace('<meta property="og:type"', `<link rel="canonical" href="https://${domain}/" />\n    <meta property="og:url" content="https://${domain}/" />\n    <meta property="og:type"`)
    : html),
}

export default defineConfig({
  plugins: [react(), fullAddresses],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/setupTests.js'],
    globals: false,
  },
})
