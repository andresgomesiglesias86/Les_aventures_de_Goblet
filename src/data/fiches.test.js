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
  NIVEAUX,
  NOMS_NIVEAUX,
  fichesDuNiveau,
  fichesParNiveau,
  difficultePourNiveau,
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

  it('offre trois fiches par niveau, pour chaque sujet', () => {
    for (const id of competencesAvecFiches()) {
      for (const niveau of NIVEAUX) {
        expect(fichesDuNiveau(id, niveau).length, `${id} / niveau ${niveau}`).toBe(3)
      }
    }
  })

  it('range les fiches du plus facile au plus difficile', () => {
    for (const id of competencesAvecFiches()) {
      const niveaux = fichesDe(id).map((p) => p.niveau)
      expect(niveaux, id).toEqual([...niveaux].sort((a, b) => a - b))
    }
  })

  it('donne un niveau connu à chaque fiche', () => {
    for (const id of competencesAvecFiches()) {
      for (const page of fichesDe(id)) {
        expect(NIVEAUX, `${id} / ${page.titre}`).toContain(page.niveau)
      }
    }
  })

  it('groupe les fiches par niveau', () => {
    const groupes = fichesParNiveau('addition')
    expect(Object.keys(groupes).map(Number)).toEqual(NIVEAUX)
    for (const niveau of NIVEAUX) {
      expect(groupes[niveau]).toHaveLength(3)
      for (const page of groupes[niveau]) expect(page.niveau).toBe(niveau)
    }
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

  it('chaque suite progresse régulièrement, du pas de son sujet', () => {
    const PAS_DU_SUJET = { 'bonds-2': 2, 'bonds-5': 5, 'bonds-10': 10 }

    for (const id of competencesAvecFiches()) {
      for (const page of fichesDe(id)) {
        for (const bloc of page.blocs) {
          if (bloc.type !== 'lignes') continue
          for (const ligne of bloc.lignes) {
            const connues = ligne.map((v, i) => [v, i]).filter(([v]) => v !== null)
            expect(connues.length, `${id} / ${page.titre}`).toBeGreaterThanOrEqual(2)

            const [[v0, i0], [v1, i1]] = connues
            const pas = (v1 - v0) / (i1 - i0)
            expect(Number.isInteger(pas), `${id} / ${page.titre} : ${ligne}`).toBe(true)

            // Toutes les valeurs connues suivent bien ce pas.
            for (const [v, i] of connues) {
              expect(v, `${id} / ${page.titre} : ${ligne}`).toBe(v0 + (i - i0) * pas)
            }

            // Sur une fiche « de N en N », le pas est bien N (avant ou arrière).
            const attendu = PAS_DU_SUJET[id]
            if (attendu) expect(Math.abs(pas), `${id} / ${page.titre} : ${ligne}`).toBe(attendu)
          }
        }
      }
    }
  })

  it('ne répète pas deux fois le même exercice sur une page', () => {
    for (const id of competencesAvecFiches()) {
      for (const page of fichesDe(id)) {
        for (const bloc of page.blocs) {
          const source = bloc.operations ?? bloc.lignes ?? bloc.enonces
          // Une grille de cases toutes vides (la dictée) répète volontairement
          // la même rangée : ce n'est pas un doublon d'exercice.
          const items = source
            .filter((x) => !Array.isArray(x) || x.some((v) => v !== null))
            .map((x) => JSON.stringify(x))
          expect(new Set(items).size, `${id} / ${page.titre} / ${bloc.intitule}`).toBe(items.length)
        }
      }
    }
  })

  it('chaque calcul posé tombe juste, entre 0 et 100', () => {
    for (const id of competencesAvecFiches()) {
      for (const page of fichesDe(id)) {
        for (const bloc of page.blocs) {
          if (bloc.type !== 'calculs') continue
          for (const operation of bloc.operations) {
            const m = operation.match(/^(\d+) ([+−]) (\d+) =$/)
            if (!m) continue
            const resultat = m[2] === '+' ? Number(m[1]) + Number(m[3]) : Number(m[1]) - Number(m[3])
            expect(resultat, `${id} / ${page.titre} : ${operation}`).toBeGreaterThanOrEqual(0)
            expect(resultat, `${id} / ${page.titre} : ${operation}`).toBeLessThanOrEqual(100)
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

  it('fait correspondre les trois niveaux aux cinq paliers de la banque', () => {
    // Facile vise le bas, Difficile le haut, et l'ordre est strictement croissant.
    const facile = difficultePourNiveau(1)
    const moyen = difficultePourNiveau(2)
    const difficile = difficultePourNiveau(3)
    expect(facile).toBeLessThan(moyen)
    expect(moyen).toBeLessThan(difficile)
    expect(DIFFICULTES).toContain(facile)
    expect(DIFFICULTES).toContain(difficile)
  })

  it('donne des questions à chacun des trois niveaux', () => {
    for (const id of competencesAvecQuestions()) {
      for (const niveau of NIVEAUX) {
        const questions = questionsDe(id, difficultePourNiveau(niveau))
        expect(questions.length, `${id} / ${NOMS_NIVEAUX[niveau]}`).toBeGreaterThan(0)
      }
    }
  })
})

describe('domaines de calcul — additions jusqu’à 99, soustractions jusqu’à 20', () => {
  // Les deux limites du programme. Elles valent pour la banque jouée à l'écran
  // comme pour les fiches imprimées : une fiche ne doit pas proposer un calcul
  // que l'app ne poserait jamais.
  const MAX_ADDITION = 99
  const MAX_SOUSTRACTION = 20

  /** Tous les textes d'une page, quel que soit le type de bloc. */
  function textesDeLaPage(page) {
    return JSON.stringify(page.blocs)
  }

  it('la banque de questions reste dans les deux domaines', () => {
    for (const [competence, plafond] of [
      ['addition', MAX_ADDITION],
      ['soustraction', MAX_SOUSTRACTION],
    ]) {
      for (const difficulte of DIFFICULTES) {
        for (const q of questionsDe(competence, difficulte)) {
          const { gauche, droite } = q.affichage
          const ou = `${competence} / difficulté ${difficulte} : ${gauche} ${q.affichage.operateur} ${droite}`
          expect(gauche, ou).toBeLessThanOrEqual(plafond)
          expect(droite, ou).toBeLessThanOrEqual(plafond)
          expect(q.reponse, ou).toBeLessThanOrEqual(plafond)
          expect(q.reponse, ou).toBeGreaterThanOrEqual(0)
        }
      }
    }
  })

  it('aucune fiche de calcul ne dépasse son domaine', () => {
    // Les fiches des autres sujets comptent à reculons (« 99 − 1 ») ou font des
    // bonds (« 68 − 10 ») : la limite à 20 ne concerne que les calculs.
    for (const competence of ['addition', 'soustraction', MELANGE]) {
      for (const page of fichesDe(competence)) {
        const texte = textesDeLaPage(page)
        const ou = `${competence} / ${page.titre}`

        for (const [, terme] of texte.matchAll(/(\d+)\s*−\s*(\d+)/g)) {
          expect(Number(terme), `${ou} — soustraction ${terme}`).toBeLessThanOrEqual(
            MAX_SOUSTRACTION,
          )
        }
        for (const [, a, b] of texte.matchAll(/(\d+)\s*\+\s*(\d+)\s*=/g)) {
          expect(Number(a) + Number(b), `${ou} — addition ${a} + ${b}`).toBeLessThanOrEqual(
            MAX_ADDITION,
          )
        }
      }
    }
  })
})
