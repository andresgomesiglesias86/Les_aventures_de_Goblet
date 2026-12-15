import { describe, it, expect } from 'vitest'
import maths from '../subjects/maths/index.js'
import francais from '../subjects/francais/index.js'
import musique from '../subjects/musique/index.js'
import { genererQuestion, genererSerie, cleQuestion } from './serie.js'
import { verifier } from './session.js'
import { NIVEAUX, PALIERS_DU_NIVEAU, difficultePourNiveau } from '../config/niveaux.js'
import { parmi } from '../subjects/maths/aleatoire.js'

// Les générateurs sont la seule source de questions : on les éprouve sur de
// nombreux tirages, pour chaque sujet de chaque matière et chaque difficulté.
// Un sujet ajouté plus tard est couvert ici sans rien écrire de plus.

const MATIERES = [maths, francais, musique]
const TOUTES = MATIERES.flatMap((m) => m.listeCompetences.map((c) => ({ matiere: m.id, competence: c })))

/** Plus longue série possible sur un seul sujet (devoir de 12 questions). */
const LONGUEUR_MAX = 12

function verifierQuestion(q, competence) {
  expect(q.competence).toBe(competence.id)
  for (const champ of ['consigne', 'indice', 'explication']) {
    expect(typeof q[champ], champ).toBe('string')
    expect(q[champ].length, champ).toBeGreaterThan(0)
    expect(q[champ]).not.toMatch(/NaN|undefined|Infinity|\[object/)
  }
  expect(q.affichage?.type).toBeTruthy()
  expect(q.reponse ?? null).not.toBe(null)
  // La réponse attendue est acceptée par le correcteur de l'écran de jeu.
  expect(verifier(q, q.reponse), `réponse refusée : ${q.consigne}`).toBe(true)
  if (q.choix) {
    expect(new Set(q.choix.map(String)).size, `choix en double : ${q.consigne}`).toBe(q.choix.length)
    if (q.saisie === 'qcm') expect(q.choix).toContain(q.reponse)
    if (q.saisie === 'selection') for (const v of q.reponse) expect(q.choix).toContain(v)
  }
}

describe('chaque générateur, à chaque difficulté', () => {
  for (const { matiere, competence } of TOUTES) {
    it(`${matiere} · ${competence.id}`, () => {
      for (let difficulte = 1; difficulte <= 5; difficulte += 1) {
        for (let i = 0; i < 300; i += 1) {
          const q = genererQuestion(competence, difficulte, { huitante: i % 2 === 0 })
          expect(q.difficulte).toBe(difficulte)
          verifierQuestion(q, competence)
        }
      }
    })
  }
})

describe('séries sans doublon', () => {
  for (const { matiere, competence } of TOUTES) {
    it(`${matiere} · ${competence.id} : ${LONGUEUR_MAX} questions distinctes à chaque difficulté et chaque niveau`, () => {
      const reglages = [
        ...[1, 2, 3, 4, 5].map((d) => () => d),
        ...NIVEAUX.map((n) => () => parmi(PALIERS_DU_NIVEAU[n])),
      ]
      for (const difficulteDe of reglages) {
        for (let essai = 0; essai < 30; essai += 1) {
          const serie = genererSerie({ competences: [competence], nombre: LONGUEUR_MAX, difficulteDe })
          expect(serie).toHaveLength(LONGUEUR_MAX)
          const cles = serie.map(cleQuestion)
          expect(new Set(cles).size, `redite dans ${competence.id}`).toBe(LONGUEUR_MAX)
          for (const q of serie) verifierQuestion(q, competence)
        }
      }
    })
  }

  it('fait tourner les compétences, dans l’ordre donné', () => {
    const competences = [maths.competences.addition, maths.competences['bonds-5']]
    const serie = genererSerie({ competences, nombre: 6, difficulteDe: () => 2 })
    expect(serie.map((q) => q.competence)).toEqual(['addition', 'bonds-5', 'addition', 'bonds-5', 'addition', 'bonds-5'])
  })

  it('reprend le tourniquet au rang `debut` et évite les questions exclues', () => {
    const competences = [maths.competences.addition, maths.competences['bonds-5']]
    const deja = genererSerie({ competences, nombre: 3, difficulteDe: () => 1 })
    const suite = genererSerie({
      competences,
      nombre: 3,
      debut: 3,
      difficulteDe: () => 1,
      exclues: deja.map(cleQuestion),
    })
    expect(suite.map((q) => q.competence)).toEqual(['bonds-5', 'addition', 'bonds-5'])
    const toutes = [...deja, ...suite].map(cleQuestion)
    expect(new Set(toutes).size).toBe(6)
  })

  it('donne la difficulté demandée au rang demandé', () => {
    const serie = genererSerie({
      competences: [maths.competences.addition],
      nombre: 5,
      difficulteDe: (_c, rang) => rang + 1,
    })
    expect(serie.map((q) => q.difficulte)).toEqual([1, 2, 3, 4, 5])
  })

  it('n’est jamais vide, et deux séries de suite diffèrent', () => {
    const competence = francais.competences['lecture-comprehension']
    const a = genererSerie({ competences: [competence], nombre: 10, difficulteDe: () => difficultePourNiveau(2) })
    const b = genererSerie({ competences: [competence], nombre: 10, difficulteDe: () => difficultePourNiveau(2) })
    expect(a).toHaveLength(10)
    expect(a.map(cleQuestion)).not.toEqual(b.map(cleQuestion))
  })

  it('renvoie une série vide sans compétence', () => {
    expect(genererSerie({ competences: [], nombre: 5, difficulteDe: () => 1 })).toEqual([])
  })
})
