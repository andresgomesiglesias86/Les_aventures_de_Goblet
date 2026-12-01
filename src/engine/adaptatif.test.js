import { describe, it, expect } from 'vitest'
import { maitriseInitiale } from '../storage/schema.js'
import { appliquerReponse, difficultePour, etoilesPour, tauxReussite } from './adaptatif.js'

function serie(statuts, depart = maitriseInitiale()) {
  let fiche = depart
  const evenements = []
  for (const s of statuts) {
    const r = appliquerReponse(fiche, s)
    fiche = r.fiche
    evenements.push({ monte: r.monte, descend: r.descend })
  }
  return { fiche, evenements }
}

describe('montée de niveau', () => {
  it('3 bonnes réponses du 1er coup d’affilée → niveau +1', () => {
    const { fiche, evenements } = serie(['premier', 'premier', 'premier'])
    expect(fiche.niveau).toBe(2)
    expect(evenements[2].monte).toBe(true)
    expect(evenements[0].monte).toBe(false)
  })

  it('la série est cassée par une réponse au 2e essai', () => {
    const { fiche } = serie(['premier', 'premier', 'deuxieme', 'premier', 'premier'])
    expect(fiche.niveau).toBe(1)
  })

  it('plafonne à 5', () => {
    const { fiche } = serie(Array(40).fill('premier'))
    expect(fiche.niveau).toBe(5)
  })
})

describe('descente de niveau', () => {
  it('2 erreurs d’affilée → niveau −1', () => {
    const depart = { ...maitriseInitiale(), niveau: 3, meilleurNiveau: 3 }
    const { fiche, evenements } = serie(['ratee', 'ratee'], depart)
    expect(fiche.niveau).toBe(2)
    expect(evenements[1].descend).toBe(true)
  })

  it('ne descend jamais sous 1', () => {
    const { fiche } = serie(Array(20).fill('ratee'))
    expect(fiche.niveau).toBe(1)
  })

  it('une bonne réponse remet le compteur d’erreurs à zéro', () => {
    const depart = { ...maitriseInitiale(), niveau: 3, meilleurNiveau: 3 }
    const { fiche } = serie(['ratee', 'premier', 'ratee'], depart)
    expect(fiche.niveau).toBe(3)
  })
})

describe('meilleurNiveau — les étoiles ne baissent jamais', () => {
  it('garde le meilleur niveau atteint même après des erreurs', () => {
    const { fiche: monte } = serie(Array(9).fill('premier'))
    expect(monte.niveau).toBe(4)
    expect(monte.meilleurNiveau).toBe(4)

    const { fiche: apresErreurs } = serie(['ratee', 'ratee', 'ratee', 'ratee'], monte)
    expect(apresErreurs.niveau).toBe(2) // le niveau réel a baissé
    expect(apresErreurs.meilleurNiveau).toBe(4) // les étoiles restent
    expect(etoilesPour(apresErreurs)).toBe(4)
  })
})

describe('difficultePour', () => {
  const fiche = (niveau) => ({ ...maitriseInitiale(), niveau, meilleurNiveau: niveau })

  it('test blanc : difficulté fixe, sans adaptation', () => {
    expect(difficultePour(fiche(5), { mode: 'test-blanc', difficulteBase: 3 })).toBe(3)
    expect(difficultePour(fiche(1), { mode: 'test-blanc', difficulteBase: 3 })).toBe(3)
  })

  it('aventure : la base ajustée de ±1 au plus', () => {
    expect(difficultePour(fiche(5), { mode: 'aventure', difficulteBase: 2 })).toBe(3)
    expect(difficultePour(fiche(1), { mode: 'aventure', difficulteBase: 4 })).toBe(3)
    expect(difficultePour(fiche(2), { mode: 'aventure', difficulteBase: 2 })).toBe(2)
  })

  it('exercice et entraînement : suit entièrement la maîtrise', () => {
    expect(difficultePour(fiche(4), { mode: 'exercice' })).toBe(4)
    expect(difficultePour(fiche(2), { mode: 'entrainement' })).toBe(2)
  })

  it('un niveau choisi prime sur la maîtrise', () => {
    // Maîtrise basse, mais la joueuse a demandé du difficile : elle l'obtient.
    expect(difficultePour(fiche(1), { mode: 'exercice', difficulteBase: 5, niveauChoisi: 3 })).toBe(5)
    expect(difficultePour(fiche(1), { mode: 'entrainement', difficulteBase: 5, niveauChoisi: 3 })).toBe(5)
    // Et l'inverse : maîtrise haute, niveau facile demandé.
    expect(difficultePour(fiche(5), { mode: 'entrainement', difficulteBase: 1, niveauChoisi: 1 })).toBe(1)
  })

  it('sans niveau choisi, la difficulté de base n’écrase pas la maîtrise', () => {
    // Le devoir renseigne toujours `difficulteBase` pour son test blanc : elle
    // ne doit pas s'appliquer à l'entraînement tant qu'aucun niveau n'est demandé.
    expect(difficultePour(fiche(2), { mode: 'entrainement', difficulteBase: 5 })).toBe(2)
    expect(difficultePour(fiche(4), { mode: 'exercice', difficulteBase: 1 })).toBe(4)
  })

  it('reste toujours entre 1 et 5', () => {
    for (let niveau = 1; niveau <= 5; niveau += 1) {
      for (let base = 1; base <= 5; base += 1) {
        for (const mode of ['aventure', 'exercice', 'entrainement', 'test-blanc']) {
          const d = difficultePour(fiche(niveau), { mode, difficulteBase: base })
          expect(d).toBeGreaterThanOrEqual(1)
          expect(d).toBeLessThanOrEqual(5)
        }
      }
    }
  })
})

describe('tauxReussite', () => {
  it('null si aucune question répondue', () => {
    expect(tauxReussite(maitriseInitiale())).toBe(null)
  })
  it('arrondi en pourcent', () => {
    const { fiche } = serie(['premier', 'premier', 'ratee', 'deuxieme'])
    expect(tauxReussite(fiche)).toBe(75)
  })
})

describe('etoilesPour', () => {
  it('0 étoile avant la première question', () => {
    expect(etoilesPour(maitriseInitiale())).toBe(0)
    expect(etoilesPour(undefined)).toBe(0)
  })
})
