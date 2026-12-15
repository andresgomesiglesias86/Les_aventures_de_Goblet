import { describe, it, expect } from 'vitest'
import maths from '../subjects/maths/index.js'
import francais from '../subjects/francais/index.js'
import musique from '../subjects/musique/index.js'
import {
  genererFiche,
  genererFicheMelange,
  genererFiches,
  compterExercices,
  estImprimable,
  enonceImprimable,
} from './genererFiche.js'
import { genererQuestion } from '../engine/serie.js'
import { hauteurEstimee, HAUTEUR_UTILE_A4 } from './impressionFiches.js'
import { NIVEAUX } from '../config/niveaux.js'

const TOUTES = [maths, francais, musique].flatMap((m) => m.listeCompetences)

describe('fiches générées', () => {
  for (const competence of TOUTES.filter(estImprimable)) {
    it(`${competence.id} : une page pleine, sans doublon, qui tient sur une A4`, () => {
      for (const niveau of NIVEAUX) {
        for (let i = 0; i < 15; i += 1) {
          const page = genererFiche(competence, niveau)
          expect(page.niveau).toBe(niveau)
          expect(page.titre).toContain(competence.nom)
          expect(compterExercices(page)).toBeGreaterThan(0)

          const hauteur = hauteurEstimee(page)
          expect(hauteur, `${hauteur}mm`).toBeLessThanOrEqual(HAUTEUR_UTILE_A4)
          // Une page qui s'arrête aux deux tiers laisse un grand blanc en bas.
          expect(hauteur, `${hauteur}mm`).toBeGreaterThanOrEqual(HAUTEUR_UTILE_A4 * 0.8)

          const enonces = page.blocs.flatMap((b) => b.lignes ?? b.operations ?? b.enonces).map((e) => JSON.stringify(e))
          expect(new Set(enonces).size).toBe(enonces.length)
          expect(JSON.stringify(page)).not.toMatch(/undefined|NaN/)
        }
      }
    })
  }

  it('donne une fiche différente à chaque appel', () => {
    const competence = maths.competences['bonds-5']
    expect(JSON.stringify(genererFiche(competence, 2))).not.toBe(JSON.stringify(genererFiche(competence, 2)))
  })

  it('mélange plusieurs compétences, en écartant celles qui ne s’impriment pas', () => {
    for (const matiere of [maths, francais, musique]) {
      const page = genererFicheMelange(matiere.listeCompetences, 3)
      expect(page.blocs.length).toBeGreaterThan(0)
      expect(hauteurEstimee(page)).toBeLessThanOrEqual(HAUTEUR_UTILE_A4)
    }
  })

  it('sort plusieurs fiches neuves d’un coup, mélange compris', () => {
    const pages = genererFiches(maths.competences.addition, 1, 5)
    expect(pages).toHaveLength(5)
    expect(new Set(pages.map((p) => JSON.stringify(p))).size).toBe(5)
    const melange = { id: 'melange', nom: 'Tous les sujets', melange: true, competences: maths.listeCompetences }
    expect(genererFiches(melange, 2, 2)[0].titre).toContain('Tous les sujets')
  })

  it('n’imprime pas ce qui demande un son ou un dessin', () => {
    expect(estImprimable(musique.competences['instruments-musique'])).toBe(false)
    expect(estImprimable(musique.competences['familles-instruments'])).toBe(true)
    for (let i = 0; i < 200; i += 1) {
      const q = genererQuestion(maths.competences['mot-nombre'], 3)
      if (q.affichage.type === 'dictee') expect(enonceImprimable(q)).toBe(null)
    }
  })

  it('garde les choix d’un QCM, à entourer', () => {
    const q = genererQuestion(francais.competences['conjugaison-present'], 2)
    const enonce = enonceImprimable(q)
    expect(enonce.bloc).toBe('texte')
    for (const choix of q.choix) expect(enonce.valeur).toContain(choix)
    expect(enonce.valeur).toContain('___')
  })
})
