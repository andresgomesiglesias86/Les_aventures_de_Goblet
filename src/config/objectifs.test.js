import { describe, it, expect } from 'vitest'
import {
  repartir,
  objectifDe,
  competencesActives,
  bornerSelonObjectif,
  POIDS,
  DIFFICULTE_CIBLE,
} from './objectifs.js'

/** Compte les occurrences de chaque compétence dans une répartition. */
function compter(liste) {
  return liste.reduce((acc, id) => ({ ...acc, [id]: (acc[id] ?? 0) + 1 }), {})
}

describe('objectifDe', () => {
  it('vaut « moyen » quand rien n’est réglé', () => {
    expect(objectifDe({}, 'addition')).toBe('moyen')
    expect(objectifDe(undefined, 'addition')).toBe('moyen')
    expect(objectifDe({ addition: 'n’importe quoi' }, 'addition')).toBe('moyen')
  })

  it('rend la valeur réglée par le parent', () => {
    expect(objectifDe({ addition: 'expert' }, 'addition')).toBe('expert')
  })
})

describe('competencesActives', () => {
  it('écarte les compétences réglées sur « Rien »', () => {
    const objectifs = { division: 'aucun', addition: 'moyen' }
    expect(competencesActives(objectifs, ['addition', 'division'])).toEqual(['addition'])
  })
})

describe('repartir — le cas décrit par le parent', () => {
  it('débutant en soustraction et expert en addition donne environ 75 / 25', () => {
    const objectifs = { soustraction: 'debutant', addition: 'expert' }
    const liste = repartir(objectifs, ['soustraction', 'addition'], 12)

    expect(liste).toHaveLength(12)
    const c = compter(liste)
    expect(c.soustraction).toBe(9)
    expect(c.addition).toBe(3)
  })

  it('deux compétences au même niveau se partagent les questions en deux', () => {
    const objectifs = { addition: 'moyen', soustraction: 'moyen' }
    const c = compter(repartir(objectifs, ['addition', 'soustraction'], 12))
    expect(c.addition).toBe(6)
    expect(c.soustraction).toBe(6)
  })

  it('ne propose jamais une compétence réglée sur « Rien »', () => {
    const objectifs = { division: 'aucun', addition: 'debutant' }
    const liste = repartir(objectifs, ['addition', 'division'], 10)
    expect(liste).toHaveLength(10)
    expect(liste).not.toContain('division')
  })

  it('garde au moins une question par compétence travaillée', () => {
    // 6 questions pour 5 compétences dont une seule en difficulté : aucune ne disparaît.
    const objectifs = {
      a: 'debutant',
      b: 'expert',
      c: 'expert',
      d: 'expert',
      e: 'expert',
    }
    const liste = repartir(objectifs, ['a', 'b', 'c', 'd', 'e'], 6)
    const c = compter(liste)
    for (const id of ['a', 'b', 'c', 'd', 'e']) {
      expect(c[id]).toBeGreaterThanOrEqual(1)
    }
    expect(liste).toHaveLength(6)
  })

  it('donne toujours exactement le nombre de questions demandé', () => {
    const objectifs = { a: 'debutant', b: 'moyen', c: 'expert' }
    for (const n of [3, 6, 8, 10, 12, 20]) {
      expect(repartir(objectifs, ['a', 'b', 'c'], n)).toHaveLength(n)
    }
  })

  it('la compétence la plus faible reçoit toujours le plus de questions', () => {
    const objectifs = { faible: 'debutant', moyenne: 'moyen', forte: 'expert' }
    const c = compter(repartir(objectifs, ['faible', 'moyenne', 'forte'], 12))
    expect(c.faible).toBeGreaterThan(c.moyenne)
    expect(c.moyenne).toBeGreaterThan(c.forte)
  })

  it('rend une liste vide s’il n’y a rien à travailler', () => {
    expect(repartir({ a: 'aucun' }, ['a'], 10)).toEqual([])
    expect(repartir({ a: 'moyen' }, ['a'], 0)).toEqual([])
    expect(repartir({}, [], 10)).toEqual([])
  })

  it('ne laisse jamais l’enfant sur du 100 % difficile', () => {
    // Le garde-fou pédagogique : même au pire réglage, une part reste accessible.
    const objectifs = { dur: 'debutant', facile: 'expert' }
    const c = compter(repartir(objectifs, ['dur', 'facile'], 12))
    expect(c.facile / 12).toBeGreaterThanOrEqual(0.2)
  })
})

describe('bornerSelonObjectif', () => {
  it('ramène la difficulté dans la fourchette de l’objectif', () => {
    expect(bornerSelonObjectif(5, 'debutant')).toBe(DIFFICULTE_CIBLE.debutant[1])
    expect(bornerSelonObjectif(1, 'expert')).toBe(DIFFICULTE_CIBLE.expert[0])
    expect(bornerSelonObjectif(3, 'moyen')).toBe(3)
  })

  it('laisse la difficulté telle quelle pour « Rien »', () => {
    expect(bornerSelonObjectif(4, 'aucun')).toBe(4)
  })
})

describe('POIDS', () => {
  it('reste doux : débutant reçoit 3 fois expert, pas 10 fois', () => {
    expect(POIDS.debutant / POIDS.expert).toBe(3)
    expect(POIDS.aucun).toBe(0)
  })
})
