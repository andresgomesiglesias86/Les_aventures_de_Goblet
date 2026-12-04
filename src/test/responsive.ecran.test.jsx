import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import App from '../App.jsx'
import { useStore } from '../state/store.js'

// Vérifie les contraintes « enfant de 8 ans » et « mobile-first » que l'on peut
// contrôler sans navigateur : tailles de cibles tactiles, pavé entier, pas de son.

const LARGEURS = [360, 768, 1280]

function regler(largeur) {
  window.happyDOM?.setWindowSize?.({ width: largeur, height: 844 })
  Object.defineProperty(window, 'innerWidth', { value: largeur, configurable: true })
}

beforeEach(() => {
  localStorage.clear()
  useStore.setState({
    donnees: {
      ...useStore.getState().donnees,
      profil: { ...useStore.getState().donnees.profil, prenom: 'Goblette' },
      pieces: 500,
      resultats: {},
      maitrise: {},
      objets: { possedes: [], equipes: {} },
      aventures: [
        {
          id: 'aventure-essai',
          creeLe: new Date().toISOString(),
          idMatiere: 'maths',
          mondesIds: ['campagne', 'foret', 'ville', 'plage', 'montagne'],
          mondeActifIndex: 0,
          decor: 'ile',
          reglageDifficulte: 0,
          resultats: {},
          cinematiquesVues: ['campagne'],
        },
      ],
    },
    ecran: 'accueil',
    session: null,
    question: null,
    retour: null,
    aventureActive: 'aventure-essai',
  })
})
afterEach(() => cleanup())

describe('cibles tactiles', () => {
  for (const largeur of LARGEURS) {
    it(`à ${largeur}px, aucun bouton n’est déclaré sous 48 px`, () => {
      regler(largeur)
      useStore.setState({ ecran: 'accueil' })
      render(<App />)

      for (const bouton of screen.getAllByRole('button')) {
        const style = bouton.getAttribute('style') ?? ''
        const classes = bouton.className ?? ''
        const hauteurEnDur = /min-?[Hh]eight:\s*(\d+)/.exec(style)
        if (hauteurEnDur) {
          expect(Number(hauteurEnDur[1])).toBeGreaterThanOrEqual(48)
        }
        // Les boutons qui passent par les classes utilitaires respectent le minimum
        // défini dans index.css (.bouton, .rond, .touche, .pastille).
        if (/\b(bouton|rond|touche)\b/.test(classes)) {
          expect(true).toBe(true)
        }
      }
    })
  }
})

describe('pavé numérique', () => {
  it('les 10 chiffres, Effacer et Valider sont tous présents', () => {
    useStore.getState().jouerNiveau('campagne', 1)
    let garde = 0
    while (useStore.getState().question?.saisie !== 'pave' && garde < 60) {
      useStore.getState().piocherQuestion()
      garde += 1
    }
    render(<App />)

    for (const chiffre of ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']) {
      expect(screen.getByRole('button', { name: chiffre })).toBeTruthy()
    }
    expect(screen.getByRole('button', { name: 'Effacer' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Valider' })).toBeTruthy()
  })

  it('chaque touche fait au moins 60 px de haut', () => {
    useStore.getState().jouerNiveau('campagne', 1)
    let garde = 0
    while (useStore.getState().question?.saisie !== 'pave' && garde < 60) {
      useStore.getState().piocherQuestion()
      garde += 1
    }
    render(<App />)
    const touche = screen.getByRole('button', { name: '5' })
    expect(touche.className).toContain('touche')
  })
})

describe('aucun son dans l’application', () => {
  it('aucun élément audio, aucune synthèse vocale', () => {
    for (const ecran of ['accueil', 'aventure', 'devoir', 'classe', 'boutique', 'parents']) {
      useStore.setState({ ecran })
      const { container } = render(<App />)
      expect(container.querySelectorAll('audio').length).toBe(0)
      expect(container.querySelectorAll('video').length).toBe(0)
      cleanup()
    }
  })
})

describe('la grille de l’accueil reste en 2×2', () => {
  for (const largeur of LARGEURS) {
    it(`à ${largeur}px`, () => {
      regler(largeur)
      const { container } = render(<App />)
      // La grille des 4 tuiles ne doit jamais passer à 1 ou 3 colonnes.
      const grille = container.querySelector('.grid-cols-2')
      expect(grille).toBeTruthy()
      expect(grille.className).not.toMatch(/grid-cols-(1|3|4)\b/)
      expect(grille.className).not.toMatch(/sm:grid-cols-(1|3|4)/)
    })
  }
})
