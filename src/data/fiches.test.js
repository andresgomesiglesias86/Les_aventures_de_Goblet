import { describe, it, expect } from 'vitest'
import donnees, {
  fichesDe,
  fiche,
  nombreDeFiches,
  competencesAvecFiches,
  compterExercices,
  questionsDe,
  competencesAvecQuestions,
  aDesQuestions,
  DIFFICULTES,
  MELANGE,
} from './fiches.js'
import { competences } from '../subjects/maths/index.js'

const TYPES_CONNUS = ['lignes', 'calculs', 'paires', 'texte', 'grille']

describe('fiches d’exercices', () => {
  it('chaque compétence de maths a au moins une fiche', () => {
    for (const id of Object.keys(competences)) {
      expect(nombreDeFiches(id), `aucune fiche pour ${id}`).toBeGreaterThan(0)
    }
  })

  it('a des fiches tous sujets mélangés', () => {
    expect(nombreDeFiches(MELANGE)).toBeGreaterThan(0)
  })

  it('ne référence aucune compétence inconnue', () => {
    for (const id of competencesAvecFiches()) {
      // `melange` n'est pas une compétence : c'est le lot tous sujets mêlés.
      if (id === MELANGE) continue
      expect(competences[id], `compétence inconnue : ${id}`).toBeTruthy()
    }
  })

  it('chaque page est une A4 bien remplie', () => {
    for (const id of competencesAvecFiches()) {
      for (const page of fichesDe(id)) {
        expect(compterExercices(page), `${id} / ${page.titre} : page trop vide`).toBeGreaterThanOrEqual(20)
      }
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

  it('compte les réponses à écrire, pas les lignes', () => {
    // Une ligne de suite à trois trous vaut trois réponses, pas une.
    const page = {
      blocs: [
        { type: 'lignes', intitule: 'x', lignes: [[1, null, null, 4], [5, null, 7, 8]] },
        { type: 'calculs', intitule: 'x', operations: ['1 + 1 =', '2 + 2 ='] },
        { type: 'texte', intitule: 'x', enonces: ['a', 'b', 'c'] },
      ],
    }
    expect(compterExercices(page)).toBe(3 + 2 + 3)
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

describe('banque de questions', () => {
  const SAISIES = ['pave', 'qcm', 'rangement', 'droite']

  it('couvre chaque compétence de maths, à chaque difficulté', () => {
    for (const id of Object.keys(competences)) {
      expect(aDesQuestions(id), `aucune question pour ${id}`).toBe(true)
      for (const niveau of DIFFICULTES) {
        expect(questionsDe(id, niveau).length, `${id} / difficulté ${niveau}`).toBeGreaterThan(0)
      }
    }
  })

  it('ne référence aucune compétence inconnue', () => {
    for (const id of competencesAvecQuestions()) {
      expect(competences[id], `compétence inconnue : ${id}`).toBeTruthy()
    }
  })

  it('chaque question est jouable : réponse, indice, explication', () => {
    for (const id of competencesAvecQuestions()) {
      for (const niveau of DIFFICULTES) {
        for (const question of questionsDe(id, niveau)) {
          const ou = `${id} / ${niveau} / ${question.consigne}`
          expect(question.consigne, ou).toBeTruthy()
          expect(SAISIES, ou).toContain(question.saisie)
          expect(question.reponse ?? null, ou).not.toBe(null)
          expect(question.indice, ou).toBeTruthy()
          expect(question.explication, ou).toBeTruthy()
          expect(question.affichage?.type, ou).toBeTruthy()
        }
      }
    }
  })

  it('ne laisse jamais voir la réponse dans l’énoncé', () => {
    for (const id of competencesAvecQuestions()) {
      for (const niveau of DIFFICULTES) {
        for (const question of questionsDe(id, niveau)) {
          const cases = question.affichage?.cases
          if (!Array.isArray(cases)) continue
          expect(cases, `${id} / ${niveau}`).not.toContain(question.reponse)
          // Il y a bien un trou à combler.
          expect(cases.filter((v) => v === null).length).toBe(1)
        }
      }
    }
  })

  it('un QCM propose sa propre réponse parmi les choix', () => {
    for (const id of competencesAvecQuestions()) {
      for (const niveau of DIFFICULTES) {
        for (const question of questionsDe(id, niveau)) {
          if (question.saisie !== 'qcm') continue
          expect(question.choix, `${id} / ${niveau}`).toContain(question.reponse)
        }
      }
    }
  })

  it('un rangement donne les cartes mélangées et le sens', () => {
    for (const id of competencesAvecQuestions()) {
      for (const niveau of DIFFICULTES) {
        for (const question of questionsDe(id, niveau)) {
          if (question.saisie !== 'rangement') continue
          const { nombres, croissant } = question.affichage
          expect(Array.isArray(nombres)).toBe(true)
          expect(typeof croissant).toBe('boolean')
          // La réponse est bien le tri des cartes proposées.
          const attendu = [...nombres].sort((a, b) => (croissant ? a - b : b - a))
          expect(question.reponse).toEqual(attendu)
        }
      }
    }
  })

  it('garde les réponses numériques dans le domaine de 4H (0 à 100)', () => {
    for (const id of competencesAvecQuestions()) {
      for (const niveau of DIFFICULTES) {
        for (const question of questionsDe(id, niveau)) {
          const valeurs = Array.isArray(question.reponse) ? question.reponse : [question.reponse]
          for (const v of valeurs) {
            if (typeof v !== 'number') continue
            expect(v, `${id} / ${niveau}`).toBeGreaterThanOrEqual(0)
            expect(v, `${id} / ${niveau}`).toBeLessThanOrEqual(100)
          }
        }
      }
    }
  })

  it('retombe sur le palier le plus proche quand celui demandé est vide', () => {
    // Hors bornes : on borne au lieu de rendre une liste vide.
    expect(questionsDe('addition', 0).length).toBeGreaterThan(0)
    expect(questionsDe('addition', 9).length).toBeGreaterThan(0)
  })

  it('rend une liste vide pour une compétence inconnue', () => {
    expect(questionsDe('inconnue', 3)).toEqual([])
    expect(aDesQuestions('inconnue')).toBe(false)
  })
})
