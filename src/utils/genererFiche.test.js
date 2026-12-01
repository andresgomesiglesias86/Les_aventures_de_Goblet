import { describe, it, expect } from 'vitest'
import maths from '../subjects/maths/index.js'
import { genererFiche, genererFicheMelange } from './genererFiche.js'

describe('genererFiche (smoke)', () => {
  it('génère une page avec des blocs remplis, pour chaque compétence', () => {
    for (const competence of maths.listeCompetences) {
      const page = genererFiche(competence, 2)
      expect(page.blocs.length).toBeGreaterThan(0)
      const total = page.blocs.reduce(
        (n, b) => n + (b.lignes?.length ?? b.operations?.length ?? b.enonces?.length ?? 0),
        0,
      )
      expect(total).toBeGreaterThan(0)
    }
  })

  it('donne une fiche différente à chaque appel', () => {
    const competence = maths.competences['bonds-5']
    const a = genererFiche(competence, 2)
    const b = genererFiche(competence, 2)
    expect(JSON.stringify(a)).not.toBe(JSON.stringify(b))
  })

  it('mélange plusieurs compétences', () => {
    const page = genererFicheMelange(maths.listeCompetences, 3)
    expect(page.blocs.length).toBeGreaterThan(0)
  })
})
