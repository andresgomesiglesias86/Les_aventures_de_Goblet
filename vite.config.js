import { execSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// Date affichée en pied de page, figée au moment du build (donc à chaque
// déploiement GitHub Actions, déclenché par un push sur main).
const dateBuild = new Date()
const dateMiseAJour = [
  String(dateBuild.getDate()).padStart(2, '0'),
  String(dateBuild.getMonth() + 1).padStart(2, '0'),
  dateBuild.getFullYear(),
].join('.')

// Numéro de version affiché en pied de page : dernier tag git (ex. "v1.3.0"), ou
// "v1.3.0+2" s'il y a des commits non encore taggés par-dessus (voir .github/workflows/
// deploy.yml, qui pose un nouveau tag patch à chaque push sur main avant le build).
function versionGit() {
  try {
    const description = execSync('git describe --tags --long', { encoding: 'utf8' }).trim()
    const [tag, commitsApres] = description.replace(/-g[0-9a-f]+$/, '').split(/-(\d+)$/)
    return Number(commitsApres) > 0 ? `${tag}+${commitsApres}` : tag
  } catch {
    return 'v0.0.0'
  }
}

export default defineConfig({
  base: './',
  define: {
    __DERNIERE_MISE_A_JOUR__: JSON.stringify(dateMiseAJour),
    __VERSION__: JSON.stringify(versionGit()),
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'Les Aventures de Goblet',
        short_name: 'Goblet',
        description: 'Jeu éducatif de mathématiques pour le cycle 1',
        lang: 'fr-CH',
        start_url: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#FFF8EC',
        theme_color: '#2B7A45',
        icons: [
          { src: 'icone-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icone-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icone-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
      },
    }),
  ],
  test: {
    environment: 'happy-dom',
    include: ['src/**/*.test.js', 'src/**/*.test.jsx'],
    setupFiles: ['./src/test/preparation.js'],
    alias: {
      'virtual:pwa-register': fileURLToPath(new URL('./src/test/pwa-register-stub.js', import.meta.url)),
    },
  },
})
