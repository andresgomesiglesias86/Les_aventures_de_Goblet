import { describe, it, expect } from 'vitest'
import { VERSION, migrer, sauvegardeInitiale, maitriseInitiale } from './schema.js'
import { etoilesPour } from '../engine/adaptatif.js'

/** Sauvegarde v1 telle qu'elle existait avant l'éclatement des compétences. */
function sauvegardeV1() {
  return {
    version: 1,
    updatedAt: '2026-11-29T10:00:00.000Z',
    deviceId: 'app-test-1234',
    profil: { prenom: 'Zoé', creeLe: '2026-11-01T10:00:00.000Z' },
    reglages: { huitante: true },
    pieces: 245,
    resultats: {
      'prairie/1': { meilleurScore: 600, medaille: 'or', bonusVerses: ['or'], parties: 2 },
      'riviere/3': { meilleurScore: 300, medaille: 'bronze', bonusVerses: ['bronze'], parties: 1 },
    },
    objets: { possedes: ['echarpe-rayee'], equipes: { accessoire: 'echarpe-rayee' } },
    maitrise: {
      'suite-numerique': { ...maitriseInitiale(), niveau: 4, meilleurNiveau: 4, repondues: 30, reussies: 26 },
      calcul: { ...maitriseInitiale(), niveau: 3, meilleurNiveau: 3, repondues: 20, reussies: 15 },
      bonds: { ...maitriseInitiale(), niveau: 2, meilleurNiveau: 2, repondues: 12, reussies: 9 },
    },
    erreurs: {
      calcul: { 'Passage de dizaine': 4 },
      bonds: { 'Oublie un bond': 2 },
    },
    devoirs: [
      {
        id: 'fiche-bonds-2026-12-05',
        type: 'devoir',
        matiere: 'maths',
        titre: 'Fiche des bonds',
        date: '2026-12-05',
        competences: ['bonds'],
        nombreQuestions: 8,
        difficulteTest: 3,
      },
      {
        id: 'ts-maths-2026-12-04',
        type: 'test',
        matiere: 'maths',
        titre: 'TS Maths',
        date: '2026-12-04',
        competences: ['suite-numerique', 'bonds', 'calcul'],
        nombreQuestions: 12,
        difficulteTest: 3,
      },
    ],
    testsBlancsTermines: ['ts-maths-2026-12-04'],
    dernierExport: '2026-11-27T09:00:00.000Z',
  }
}

describe('migration v1 → v2 : éclatement des compétences', () => {
  it('amène la sauvegarde à la version courante', () => {
    expect(migrer(sauvegardeV1()).version).toBe(VERSION)
  })

  it('les compétences filles héritent de la fiche de la mère', () => {
    const { maitrise } = migrer(sauvegardeV1())

    // `calcul` niveau 3 → addition et soustraction niveau 3.
    for (const id of ['addition', 'soustraction']) {
      expect(maitrise[id].niveau).toBe(3)
      expect(maitrise[id].meilleurNiveau).toBe(3)
      expect(maitrise[id].repondues).toBe(20)
    }

    // `bonds` niveau 2 → les trois pas au niveau 2.
    for (const id of ['bonds-2', 'bonds-5', 'bonds-10']) {
      expect(maitrise[id].niveau).toBe(2)
      expect(maitrise[id].meilleurNiveau).toBe(2)
    }

    // Les anciennes clés disparaissent, les compétences inchangées restent.
    expect(maitrise.calcul).toBeUndefined()
    expect(maitrise.bonds).toBeUndefined()
    expect(maitrise['suite-numerique'].niveau).toBe(4)
  })

  it('aucune étoile n’est perdue', () => {
    const avant = sauvegardeV1()
    const apres = migrer(avant)
    // C'est la promesse faite à la joueuse : les étoiles ne baissent jamais.
    expect(etoilesPour(apres.maitrise.addition)).toBe(etoilesPour(avant.maitrise.calcul))
    expect(etoilesPour(apres.maitrise['bonds-5'])).toBe(etoilesPour(avant.maitrise.bonds))
    expect(etoilesPour(apres.maitrise['suite-numerique'])).toBe(4)
  })

  it('les filles ne partagent pas la même fiche', () => {
    const { maitrise } = migrer(sauvegardeV1())
    maitrise.addition.niveau = 5
    // Monter en addition ne doit pas faire monter la soustraction.
    expect(maitrise.soustraction.niveau).toBe(3)
  })

  it('les devoirs stockés pointent vers les nouveaux ids, sans doublon', () => {
    const { devoirs } = migrer(sauvegardeV1())
    expect(devoirs[0].competences).toEqual(['bonds-2', 'bonds-5', 'bonds-10'])
    expect(devoirs[1].competences).toEqual([
      'suite-numerique',
      'bonds-2',
      'bonds-5',
      'bonds-10',
      'addition',
      'soustraction',
    ])
    // Le reste du devoir est intact.
    expect(devoirs[0].titre).toBe('Fiche des bonds')
    expect(devoirs[1].nombreQuestions).toBe(12)
  })

  it('les erreurs fréquentes suivent le même éclatement', () => {
    const { erreurs } = migrer(sauvegardeV1())
    expect(erreurs.addition).toEqual({ 'Passage de dizaine': 4 })
    expect(erreurs.soustraction).toEqual({ 'Passage de dizaine': 4 })
    expect(erreurs['bonds-10']).toEqual({ 'Oublie un bond': 2 })
    expect(erreurs.calcul).toBeUndefined()
  })

  it('le reste de la partie est conservé tel quel', () => {
    const apres = migrer(sauvegardeV1())
    expect(apres.pieces).toBe(245)
    expect(apres.profil.prenom).toBe('Zoé')
    expect(apres.deviceId).toBe('app-test-1234')
    expect(apres.objets.possedes).toEqual(['echarpe-rayee'])
    expect(apres.testsBlancsTermines).toEqual(['ts-maths-2026-12-04'])
    // Les médailles déjà gagnées sont intactes.
    expect(apres.resultats['prairie/1'].medaille).toBe('or')
    expect(apres.resultats['riviere/3'].meilleurScore).toBe(300)
  })
})

describe('migrer — cas limites', () => {
  it('rend une sauvegarde neuve si l’entrée est vide ou invalide', () => {
    for (const entree of [null, undefined, 'texte', 42]) {
      expect(migrer(entree).version).toBe(VERSION)
    }
  })

  it('complète les champs absents d’une sauvegarde partielle', () => {
    const apres = migrer({ version: VERSION, profil: { prenom: 'Lou' } })
    expect(apres.profil.prenom).toBe('Lou')
    expect(apres.pieces).toBe(0)
    expect(apres.maitrise).toEqual({})
    expect(Array.isArray(apres.devoirs)).toBe(true)
  })

  it('laisse une sauvegarde déjà en v2 inchangée', () => {
    const v2 = sauvegardeInitiale()
    v2.maitrise = { addition: { ...maitriseInitiale(), niveau: 5, meilleurNiveau: 5 } }
    const apres = migrer(v2)
    expect(apres.maitrise.addition.niveau).toBe(5)
    expect(apres.maitrise.soustraction).toBeUndefined()
  })
})
