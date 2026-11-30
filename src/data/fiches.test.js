import { describe, it, expect } from 'vitest'
import donnees, { fichesDe, fiche, nombreDeFiches, competencesAvecFiches, compterExercices } from './fiches.js'
import { competences } from '../subjects/maths/index.js'

const TYPES_CONNUS = ['lignes', 'calculs', 'paires', 'texte', 'grille']

describe('fiches d’exercices', () => {
  it('chaque compétence de maths a au moins une fiche', () => {
    for (const id of Object.keys(competences)) {
      expect(nombreDeFiches(id), `aucune fiche pour ${id}`).toBeGreaterThan(0)
    }
  })

  it('ne référence aucune compétence inconnue', () => {
    for (const id of competencesAvecFiches()) {
      expect(competences[id], `compétence inconnue : ${id}`).toBeTruthy()
    }
  })

  it('chaque page a un titre, une consigne et des blocs valides', () => {
    for (const id of competencesAvecFiches()) {
      for (const page of fichesDe(id)) {
        expect(page.titre).toBeTruthy()
        expect(page.consigne).toBeTruthy()
        expect(page.blocs.length).toBeGreaterThan(0)

        for (const bloc of page.blocs) {
          expect(TYPES_CONNUS, `type inattendu dans ${id}`).toContain(bloc.type)
          expect(bloc.intitule).toBeTruthy()

          if (bloc.type === 'calculs') expect(bloc.operations.length).toBeGreaterThan(0)
          else if (bloc.type === 'texte') expect(bloc.enonces.length).toBeGreaterThan(0)
          else expect(bloc.lignes.length).toBeGreaterThan(0)
        }
      }
    }
  })

  it('chaque ligne d’un tableau a la même longueur que son en-tête', () => {
    for (const id of competencesAvecFiches()) {
      for (const page of fichesDe(id)) {
        for (const bloc of page.blocs) {
          if (!bloc.entete) continue
          for (const ligne of bloc.lignes) {
            expect(ligne.length, `${id} / ${page.titre}`).toBe(bloc.entete.length)
          }
        }
      }
    }
  })

  it('chaque suite à compléter a au moins un trou', () => {
    for (const id of competencesAvecFiches()) {
      for (const page of fichesDe(id)) {
        for (const bloc of page.blocs) {
          if (bloc.type !== 'lignes') continue
          for (const ligne of bloc.lignes) {
            expect(ligne.some((v) => v === null), `${id} / ${page.titre} : ligne sans trou`).toBe(true)
          }
        }
      }
    }
  })

  it('compte les exercices d’une page', () => {
    const page = fiche('bonds-5', 0)
    expect(compterExercices(page)).toBe(
      page.blocs.reduce(
        (total, b) => total + (b.operations ?? b.enonces ?? b.lignes).length,
        0,
      ),
    )
  })

  it('renvoie des listes vides pour une compétence sans fiche', () => {
    expect(fichesDe('inconnue')).toEqual([])
    expect(nombreDeFiches('inconnue')).toBe(0)
    expect(fiche('inconnue', 0)).toBe(null)
    expect(fiche('bonds-5', 99)).toBe(null)
  })

  it('porte un numéro de version', () => {
    expect(donnees.version).toBeGreaterThan(0)
  })
})
