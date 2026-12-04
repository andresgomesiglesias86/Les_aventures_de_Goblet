import { describe, it, expect } from 'vitest'
import { fusionnerProgression, remplacerProgression } from './fusion.js'
import { maitriseInitiale } from '../storage/schema.js'

/** Une instance d'aventure minimale, avec les résultats donnés. */
function aventure(id, resultats = {}) {
  return {
    id,
    creeLe: '2026-11-01T10:00:00.000Z',
    idMatiere: 'maths',
    competencesChoisies: ['addition'],
    mondeActifIndex: 0,
    reglageDifficulte: 0,
    resultats,
    terminee: false,
    termineeLe: null,
    cinematiquesVues: [],
  }
}

/** Un résultat de niveau minimal. */
function resultat(medaille, meilleurScore = 0, extra = {}) {
  return { meilleurScore, medaille, bonusVerses: [], parties: 1, derniereFois: '2026-11-01T10:00:00.000Z', ...extra }
}

describe('fusionnerProgression — aventures', () => {
  it('garde un niveau joué seulement en local', () => {
    const local = { aventures: [aventure('a1', { 'campagne/1': resultat('or', 900) })] }
    const distant = { aventures: [] }
    const fusion = fusionnerProgression(local, distant)
    expect(fusion.aventures[0].resultats['campagne/1'].medaille).toBe('or')
  })

  it('garde un niveau joué seulement à distance', () => {
    const local = { aventures: [aventure('a1', {})] }
    const distant = { aventures: [aventure('a1', { 'campagne/1': resultat('argent', 500) })] }
    const fusion = fusionnerProgression(local, distant)
    expect(fusion.aventures[0].resultats['campagne/1'].medaille).toBe('argent')
  })

  it('garde la meilleure médaille quand le même niveau a été joué des deux côtés', () => {
    const local = { aventures: [aventure('a1', { 'campagne/1': resultat('argent', 500) })] }
    const distant = { aventures: [aventure('a1', { 'campagne/1': resultat('or', 900) })] }
    const fusion = fusionnerProgression(local, distant)
    expect(fusion.aventures[0].resultats['campagne/1'].medaille).toBe('or')
    expect(fusion.aventures[0].resultats['campagne/1'].meilleurScore).toBe(900)
  })

  it('ne redescend jamais une médaille déjà gagnée, même si l’autre côté est moins bon', () => {
    const local = { aventures: [aventure('a1', { 'campagne/1': resultat('or', 900) })] }
    const distant = { aventures: [aventure('a1', { 'campagne/1': resultat('bronze', 100) })] }
    const fusion = fusionnerProgression(local, distant)
    expect(fusion.aventures[0].resultats['campagne/1'].medaille).toBe('or')
    expect(fusion.aventures[0].resultats['campagne/1'].meilleurScore).toBe(900)
  })

  it('fusionne bonusVerses sans doublon (pas de double versement)', () => {
    const local = {
      aventures: [aventure('a1', { 'campagne/1': resultat('argent', 500, { bonusVerses: ['bronze'] }) })],
    }
    const distant = {
      aventures: [aventure('a1', { 'campagne/1': resultat('or', 900, { bonusVerses: ['bronze', 'argent'] }) })],
    }
    const fusion = fusionnerProgression(local, distant)
    expect(fusion.aventures[0].resultats['campagne/1'].bonusVerses.sort()).toEqual(['argent', 'bronze'])
  })

  it('garde une instance présente seulement à distance', () => {
    const local = { aventures: [] }
    const distant = { aventures: [aventure('a1', { 'campagne/1': resultat('or', 900) })] }
    const fusion = fusionnerProgression(local, distant)
    expect(fusion.aventures).toHaveLength(1)
    expect(fusion.aventures[0].id).toBe('a1')
  })

  it('une instance terminée d’un côté reste terminée après fusion', () => {
    const local = { aventures: [{ ...aventure('a1'), terminee: true, termineeLe: '2026-11-05T00:00:00.000Z' }] }
    const distant = { aventures: [aventure('a1')] }
    const fusion = fusionnerProgression(local, distant)
    expect(fusion.aventures[0].terminee).toBe(true)
    expect(fusion.aventures[0].termineeLe).toBe('2026-11-05T00:00:00.000Z')
  })
})

describe('fusionnerProgression — maîtrise', () => {
  it('garde le meilleur niveau jamais atteint entre les deux côtés', () => {
    const local = { maitrise: { addition: { ...maitriseInitiale(), niveau: 2, meilleurNiveau: 2, repondues: 10 } } }
    const distant = { maitrise: { addition: { ...maitriseInitiale(), niveau: 4, meilleurNiveau: 4, repondues: 5 } } }
    const fusion = fusionnerProgression(local, distant)
    expect(fusion.maitrise.addition.meilleurNiveau).toBe(4)
  })

  it('ne perd jamais de points (compteur cumulatif) en prenant le maximum', () => {
    const local = { maitrise: { addition: { ...maitriseInitiale(), points: 120, repondues: 20 } } }
    const distant = { maitrise: { addition: { ...maitriseInitiale(), points: 80, repondues: 5 } } }
    const fusion = fusionnerProgression(local, distant)
    expect(fusion.maitrise.addition.points).toBe(120)
  })

  it('prend l’état adaptatif courant du côté le plus actif (le plus de réponses)', () => {
    const local = { maitrise: { addition: { ...maitriseInitiale(), niveau: 1, repondues: 3 } } }
    const distant = { maitrise: { addition: { ...maitriseInitiale(), niveau: 5, repondues: 30 } } }
    const fusion = fusionnerProgression(local, distant)
    expect(fusion.maitrise.addition.niveau).toBe(5)
  })

  it('garde une compétence présente seulement d’un côté', () => {
    const local = { maitrise: { addition: maitriseInitiale() } }
    const distant = { maitrise: {} }
    const fusion = fusionnerProgression(local, distant)
    expect(fusion.maitrise.addition).toBeTruthy()
  })
})

describe('fusionnerProgression — erreurs et tests blancs', () => {
  it('garde le plus grand compte d’erreurs par étiquette', () => {
    const local = { erreurs: { addition: { 'retenue-oubliee': 3 } } }
    const distant = { erreurs: { addition: { 'retenue-oubliee': 7, 'ordre-inverse': 1 } } }
    const fusion = fusionnerProgression(local, distant)
    expect(fusion.erreurs.addition['retenue-oubliee']).toBe(7)
    expect(fusion.erreurs.addition['ordre-inverse']).toBe(1)
  })

  it('fait l’union des tests blancs terminés, sans doublon', () => {
    const local = { testsBlancsTermines: ['ts-maths-2026-12-04'] }
    const distant = { testsBlancsTermines: ['ts-maths-2026-12-04', 'autre-devoir'] }
    const fusion = fusionnerProgression(local, distant)
    expect(fusion.testsBlancsTermines.sort()).toEqual(['autre-devoir', 'ts-maths-2026-12-04'])
  })
})

describe('fusionnerProgression — cas limites', () => {
  it('gère des entrées vides des deux côtés', () => {
    const fusion = fusionnerProgression({}, {})
    expect(fusion).toEqual({ aventures: [], maitrise: {}, erreurs: {}, testsBlancsTermines: [] })
  })

  it('gère un côté complètement absent (undefined)', () => {
    const local = { aventures: [aventure('a1', { 'campagne/1': resultat('or', 900) })] }
    const fusion = fusionnerProgression(local, undefined)
    expect(fusion.aventures[0].resultats['campagne/1'].medaille).toBe('or')
  })

  it('est idempotente : fusionner une progression avec elle-même ne la change pas', () => {
    const donnees = {
      aventures: [aventure('a1', { 'campagne/1': resultat('or', 900) })],
      maitrise: { addition: { ...maitriseInitiale(), niveau: 3, meilleurNiveau: 3, repondues: 12, points: 40 } },
      erreurs: { addition: { 'retenue-oubliee': 2 } },
      testsBlancsTermines: ['ts-maths-2026-12-04'],
    }
    const fusion = fusionnerProgression(donnees, donnees)
    expect(fusion.aventures[0].resultats['campagne/1']).toEqual(donnees.aventures[0].resultats['campagne/1'])
    expect(fusion.maitrise.addition).toEqual(donnees.maitrise.addition)
    expect(fusion.erreurs).toEqual(donnees.erreurs)
    expect(fusion.testsBlancsTermines).toEqual(donnees.testsBlancsTermines)
  })
})

describe('remplacerProgression', () => {
  it('prend le niveau distant même quand il est plus bas que le local périmé', () => {
    const local = { aventures: [], maitrise: { addition: { ...maitriseInitiale(), niveau: 3, meilleurNiveau: 3 } } }
    const distant = { aventures: [], maitrise: { addition: { ...maitriseInitiale(), niveau: 1, meilleurNiveau: 1 } } }
    const sortie = remplacerProgression(local, distant)
    expect(sortie.maitrise.addition.niveau).toBe(1)
    expect(sortie.maitrise.addition.meilleurNiveau).toBe(1)
  })

  it('prend les aventures distantes telles quelles, pas la fusion des deux côtés', () => {
    const local = { aventures: [aventure('a1', { 'campagne/1': resultat('or', 900) })] }
    const distant = { aventures: [aventure('a1', { 'campagne/1': resultat('bronze', 300) })] }
    const sortie = remplacerProgression(local, distant)
    expect(sortie.aventures[0].resultats['campagne/1'].medaille).toBe('bronze')
  })

  it("garde la progression locale si le distant n'a jamais été synchronisé (progression vide)", () => {
    const local = {
      aventures: [aventure('a1', { 'campagne/1': resultat('or', 900) })],
      maitrise: { addition: { ...maitriseInitiale(), niveau: 2 } },
    }
    const sortie = remplacerProgression(local, {})
    expect(sortie.aventures[0].resultats['campagne/1'].medaille).toBe('or')
    expect(sortie.maitrise.addition.niveau).toBe(2)
  })

  it('gère un distant complètement absent (undefined) comme non synchronisé', () => {
    const local = { aventures: [aventure('a1', { 'campagne/1': resultat('or', 900) })] }
    const sortie = remplacerProgression(local, undefined)
    expect(sortie.aventures[0].resultats['campagne/1'].medaille).toBe('or')
  })
})
