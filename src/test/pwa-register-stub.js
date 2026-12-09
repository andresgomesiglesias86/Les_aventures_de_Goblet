// Sous Vitest, le module virtuel `virtual:pwa-register` du plugin PWA n'existe
// pas (il n'est généré qu'au build/dev Vite) : voir l'alias de test dans
// `vite.config.js`, qui redirige cet import ici.
export function registerSW() {
  return () => {}
}
