import { describe, it, expect } from 'vitest'
import { piocherDansBanque, cleQuestion } from './banque.js'
import { questionsDe } from '../data/fiches.js'

describe('tirage dans la banque', () => {
  it('rend une question complète, marquée de sa compétence et de sa difficulté', () => {
    const question = piocherDansBanque('addition', 3)
    expect(question.competence).toBe('addition')
    expect(question.difficulte).toBe(3)
    expect(question.reponse).toBeTypeOf('number')
    expect(question.indice).toBeTruthy()
    expect(question.explication).toBeTruthy()
  })

  it('rend null pour une compétence absente de la banque', () => {
    expect(piocherDansBanque('inconnue', 3)).toBe(null)
  })

  it('ne repose pas une question déjà posée tant qu’il en reste', () => {
    const disponibles = questionsDe('addition', 3)
    const posees = []

    // On pioche autant de fois qu'il y a de questions : toutes doivent sortir
    // une et une seule fois.
    for (let i = 0; i < disponibles.length; i += 1) {
      const question = piocherDansBanque('addition', 3, posees)
      const cle = cleQuestion(question)
      expect(posees, `tirage ${i + 1}`).not.toContain(cle)
      posees.push(cle)
    }
    expect(posees).toHaveLength(disponibles.length)
  })

  it('repart du lot complet quand tout a été posé', () => {
    const toutes = questionsDe('addition', 3).map(cleQuestion)
    const question = piocherDansBanque('addition', 3, toutes)
    expect(question).not.toBe(null)
    expect(toutes).toContain(cleQuestion(question))
  })

  it('ne modifie pas la question du fichier', () => {
    const avant = questionsDe('addition', 3)[0]
    const copie = JSON.parse(JSON.stringify(avant))
    piocherDansBanque('addition', 3)
    // La banque est partagée : y écrire la compétence polluerait les autres sessions.
    expect(questionsDe('addition', 3)[0]).toEqual(copie)
  })

  it('suit le hasard fourni', () => {
    const disponibles = questionsDe('addition', 3)
    const premiere = piocherDansBanque('addition', 3, [], () => 0)
    const derniere = piocherDansBanque('addition', 3, [], () => 0.999)
    expect(premiere.reponse).toBe(disponibles[0].reponse)
    expect(derniere.reponse).toBe(disponibles.at(-1).reponse)
  })

  it('distingue deux questions par leur énoncé et leur réponse', () => {
    const [a, b] = questionsDe('addition', 3)
    expect(cleQuestion(a)).not.toBe(cleQuestion(b))
    expect(cleQuestion(a)).toBe(cleQuestion({ ...a }))
    expect(cleQuestion(null)).toBe('')
  })
})
