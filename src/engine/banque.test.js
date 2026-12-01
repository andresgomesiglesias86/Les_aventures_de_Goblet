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
    const premiere = piocherDansBanque('addition', 3, [], { hasard: () => 0 })
    const derniere = piocherDansBanque('addition', 3, [], { hasard: () => 0.999 })
    expect(premiere.reponse).toBe(disponibles[0].reponse)
    expect(derniere.reponse).toBe(disponibles.at(-1).reponse)
  })

  it('tire vraiment au hasard : l’ordre change d’une fois à l’autre', () => {
    // Deux séries de 8 tirages sans mémoire : elles ne doivent pas se suivre
    // dans le même ordre (la probabilité que ce soit le cas est infime).
    const serie = () =>
      Array.from({ length: 8 }, () => cleQuestion(piocherDansBanque('suite-numerique', 3))).join('|')

    const essais = new Set(Array.from({ length: 12 }, serie))
    expect(essais.size).toBeGreaterThan(1)
  })

  it('finit par sortir chaque question de la banque', () => {
    // Sur beaucoup de tirages, aucune question ne doit rester dans l'ombre.
    const attendues = new Set(questionsDe('addition', 3).map(cleQuestion))
    const vues = new Set()
    for (let i = 0; i < 400; i += 1) {
      vues.add(cleQuestion(piocherDansBanque('addition', 3)))
    }
    for (const cle of attendues) expect(vues).toContain(cle)
  })

  it('élargit le tirage quand un niveau est choisi', () => {
    // Un seul palier ne suffit pas à tenir 10 questions sans redite : avec un
    // niveau, on pioche aussi dans les paliers voisins.
    const sansNiveau = new Set()
    const avecNiveau = new Set()
    for (let i = 0; i < 300; i += 1) {
      sansNiveau.add(cleQuestion(piocherDansBanque('addition', 3)))
      avecNiveau.add(cleQuestion(piocherDansBanque('addition', 3, [], { niveau: 2 })))
    }
    expect(avecNiveau.size).toBeGreaterThan(sansNiveau.size)
  })

  it('donne de quoi tenir une session entière sans répéter', () => {
    // 10 questions d'affilée sur un seul sujet, à chaque niveau.
    for (const niveau of [1, 2, 3]) {
      const posees = []
      for (let i = 0; i < 10; i += 1) {
        const question = piocherDansBanque('addition', 3, posees, { niveau })
        const cle = cleQuestion(question)
        expect(posees, `niveau ${niveau}, tirage ${i + 1}`).not.toContain(cle)
        posees.push(cle)
      }
    }
  })

  it('étiquette la question de son palier réel', () => {
    // En piochant dans plusieurs paliers, la difficulté rendue doit être celle
    // de la question sortie, pas celle qu'on a demandée.
    for (let i = 0; i < 50; i += 1) {
      const question = piocherDansBanque('addition', 3, [], { niveau: 3 })
      expect([4, 5]).toContain(question.difficulte)
    }
  })

  it('distingue deux questions par leur énoncé et leur réponse', () => {
    const [a, b] = questionsDe('addition', 3)
    expect(cleQuestion(a)).not.toBe(cleQuestion(b))
    expect(cleQuestion(a)).toBe(cleQuestion({ ...a }))
    expect(cleQuestion(null)).toBe('')
  })
})
