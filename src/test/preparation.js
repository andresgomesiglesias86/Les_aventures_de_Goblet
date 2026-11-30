// Préparation commune aux tests.
// localStorage et matchMedia n'existent pas sous Node ; jsdom en fournit une partie.

if (typeof localStorage === 'undefined') {
  const memoire = new Map()
  globalThis.localStorage = {
    getItem: (c) => (memoire.has(c) ? memoire.get(c) : null),
    setItem: (c, v) => memoire.set(c, String(v)),
    removeItem: (c) => memoire.delete(c),
    clear: () => memoire.clear(),
  }
}

if (typeof window !== 'undefined' && !window.matchMedia) {
  window.matchMedia = () => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
  })
}

// Framer Motion annule ses animations au démontage ; happy-dom rejette alors une
// AbortError qui n'a rien à voir avec l'app. On l'ignore pour ne pas polluer les tests.
process.on('unhandledRejection', (raison) => {
  if (raison && raison.name === 'AbortError') return
  throw raison
})
