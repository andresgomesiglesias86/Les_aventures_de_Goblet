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
    // « Fiche des bonds » est retirée en v3, et « TS Maths » est rafraîchi en v4
    // avec le contenu actuel du code : on cherche le devoir par son id plutôt
    // que par sa position, qui dépend des migrations suivantes.
    const ts = devoirs.find((d) => d.id === 'ts-maths-2026-12-04')
    expect(ts.competences).toContain('addition')
    expect(ts.competences).toContain('soustraction')
    // Le reste du devoir est intact.
    expect(ts.nombreQuestions).toBe(12)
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

  it('laisse une sauvegarde déjà à jour inchangée', () => {
    const courante = sauvegardeInitiale()
    courante.maitrise = { addition: { ...maitriseInitiale(), niveau: 5, meilleurNiveau: 5 } }
    const apres = migrer(courante)
    expect(apres.maitrise.addition.niveau).toBe(5)
    expect(apres.maitrise.soustraction).toBeUndefined()
  })
})

describe('migration v2 → v3 : retrait du devoir d’exemple', () => {
  /** Une sauvegarde v2, telle qu'elle dort déjà dans le navigateur. */
  function sauvegardeV2() {
    return {
      version: 2,
      pieces: 51,
      profil: { prenom: 'Zoé' },
      resultats: {},
      maitrise: {},
      erreurs: {},
      objets: { possedes: [], equipes: {} },
      testsBlancsTermines: [],
      devoirs: [
        { id: 'ts-maths-2026-12-04', type: 'test', titre: 'TS Maths', competences: ['bonds-2'] },
        { id: 'fiche-bonds-2026-12-05', type: 'devoir', titre: 'Fiche des bonds', competences: ['bonds-2'] },
        { id: 'devoir-perso-123', type: 'devoir', titre: 'Mon devoir à moi', competences: ['addition'] },
      ],
    }
  }

  it('enlève « Fiche des bonds » des parties déjà enregistrées', () => {
    const { devoirs } = migrer(sauvegardeV2())
    expect(devoirs.map((d) => d.titre)).not.toContain('Fiche des bonds')
  })

  it('garde le test d’exemple et les devoirs ajoutés par le parent', () => {
    const { devoirs } = migrer(sauvegardeV2())
    // Les migrations v11 → v12 et v13 → v14 ajoutent aussi les tests de musique et de lecture.
    expect(devoirs.map((d) => d.titre)).toEqual([
      'TS Maths',
      'Mon devoir à moi',
      'Les instruments de musique',
      'Test de lecture',
    ])
  })

  it('ne touche à rien d’autre : pièces, prénom, progression', () => {
    const apres = migrer(sauvegardeV2())
    expect(apres.pieces).toBe(51)
    expect(apres.profil.prenom).toBe('Zoé')
    expect(apres.version).toBe(VERSION)
  })

  it('ne le réintroduit pas par les données d’exemple', () => {
    // `migrer` complète les champs absents depuis une sauvegarde neuve : le
    // devoir retiré ne doit pas revenir par cette porte.
    const neuve = sauvegardeInitiale()
    expect(neuve.devoirs.map((d) => d.id)).not.toContain('fiche-bonds-2026-12-05')
    expect(migrer(sauvegardeV2()).devoirs.map((d) => d.id)).not.toContain('fiche-bonds-2026-12-05')
  })

  it('supporte une sauvegarde sans liste de devoirs', () => {
    const apres = migrer({ ...sauvegardeV2(), devoirs: undefined })
    expect(Array.isArray(apres.devoirs)).toBe(true)
  })
})

describe('migration v3 → v4 : rafraîchissement des devoirs d’exemple', () => {
  /** Une sauvegarde v3 avec « TS Maths » tel qu'il existait avant additions/soustractions. */
  function sauvegardeV3() {
    return {
      version: 3,
      pieces: 51,
      profil: { prenom: 'Zoé' },
      resultats: {},
      maitrise: {},
      erreurs: {},
      objets: { possedes: [], equipes: {} },
      testsBlancsTermines: [],
      devoirs: [
        {
          id: 'ts-maths-2026-12-04',
          type: 'test',
          titre: 'TS Maths',
          competences: ['suite-numerique', 'dizaines-unites', 'mot-nombre', 'comparaison', 'bonds-2', 'bonds-5'],
          nombreQuestions: 12,
        },
        { id: 'devoir-perso-123', type: 'devoir', titre: 'Mon devoir à moi', competences: ['addition'] },
      ],
    }
  }

  it('remet « TS Maths » à jour avec les additions et soustractions', () => {
    const { devoirs } = migrer(sauvegardeV3())
    const ts = devoirs.find((d) => d.id === 'ts-maths-2026-12-04')
    expect(ts.competences).toContain('addition')
    expect(ts.competences).toContain('soustraction')
  })

  it('ne touche pas aux devoirs ajoutés par le parent', () => {
    const { devoirs } = migrer(sauvegardeV3())
    const perso = devoirs.find((d) => d.id === 'devoir-perso-123')
    expect(perso.competences).toEqual(['addition'])
    expect(perso.titre).toBe('Mon devoir à moi')
  })
})

describe('migration v4 → v5 : ajout des instances d’aventure', () => {
  /** Une sauvegarde v4, sans le champ `aventures`. */
  function sauvegardeV4() {
    return {
      version: 4,
      pieces: 51,
      profil: { prenom: 'Zoé' },
      resultats: { 'prairie/1': { meilleurScore: 600, medaille: 'or', bonusVerses: ['or'], parties: 1 } },
      maitrise: {},
      erreurs: {},
      objets: { possedes: [], equipes: {} },
      testsBlancsTermines: [],
      devoirs: [],
    }
  }

  it('amène la sauvegarde à la version courante avec une liste d’aventures vide', () => {
    const apres = migrer(sauvegardeV4())
    expect(apres.version).toBe(VERSION)
    expect(apres.aventures).toEqual([])
  })

  it('ne touche pas à l’ancien résultat global', () => {
    const apres = migrer(sauvegardeV4())
    expect(apres.resultats['prairie/1'].medaille).toBe('or')
  })

  it('ne remplace pas une liste d’aventures déjà présente', () => {
    const instance = { id: 'aventure-1', mondesIds: ['prairie'], resultats: {} }
    const apres = migrer({ ...sauvegardeV4(), version: VERSION, aventures: [instance] })
    expect(apres.aventures).toEqual([instance])
  })

  it('complète `aventures` par défaut sur une sauvegarde partielle sans le champ', () => {
    const apres = migrer({ version: VERSION, profil: { prenom: 'Lou' } })
    expect(apres.aventures).toEqual([])
  })
})

describe('migration v5 → v6 : refonte du mode Aventure (mondes fixes, sujets choisis)', () => {
  /** Une sauvegarde v5, avec une instance d'aventure à l'ancien format (mondes choisis). */
  function sauvegardeV5() {
    return {
      version: 5,
      pieces: 80,
      profil: { prenom: 'Zoé' },
      resultats: {},
      maitrise: {},
      erreurs: {},
      objets: { possedes: [], equipes: {} },
      testsBlancsTermines: [],
      devoirs: [],
      aventures: [
        {
          id: 'aventure-1',
          idMatiere: 'maths',
          mondesIds: ['prairie', 'riviere'],
          mondeActifIndex: 0,
          decor: 'ile',
          reglageDifficulte: 0,
          resultats: {
            'prairie/1': { meilleurScore: 600, medaille: 'or', bonusVerses: ['or'], parties: 1 },
            'riviere/11': { meilleurScore: 900, medaille: 'argent', bonusVerses: ['bronze', 'argent'], parties: 1 },
          },
        },
      ],
    }
  }

  it('amène la sauvegarde à la version courante', () => {
    expect(migrer(sauvegardeV5()).version).toBe(VERSION)
  })

  it('renomme les anciens ids de monde dans les clés de `resultats`, sans perdre les médailles', () => {
    const [instance] = migrer(sauvegardeV5()).aventures
    expect(instance.resultats['campagne/1'].medaille).toBe('or')
    expect(instance.resultats['plage/11'].medaille).toBe('argent')
    expect(instance.resultats.prairie).toBeUndefined()
  })

  it('déduit `competencesChoisies` de l’ancien `mondesIds`', () => {
    const [instance] = migrer(sauvegardeV5()).aventures
    expect(instance.competencesChoisies).toEqual(
      expect.arrayContaining(['suite-numerique', 'bonds-10', 'bonds-2', 'bonds-5']),
    )
  })

  it('ajoute `terminee` et `termineeLe` par défaut', () => {
    const [instance] = migrer(sauvegardeV5()).aventures
    expect(instance.terminee).toBe(false)
    expect(instance.termineeLe).toBe(null)
  })

  it('ne touche pas une instance déjà au nouveau format', () => {
    const instance = {
      id: 'aventure-2',
      idMatiere: 'maths',
      competencesChoisies: ['suite-numerique'],
      mondeActifIndex: 0,
      reglageDifficulte: 0,
      resultats: { 'campagne/1': { medaille: 'bronze' } },
      terminee: true,
      termineeLe: '2026-11-20T10:00:00.000Z',
    }
    const apres = migrer({ ...sauvegardeV5(), aventures: [instance] })
    // La migration v6 → v7 (ajout de la cinématique d'intro) s'applique quand
    // même ensuite : elle déduit `cinematiquesVues` depuis `resultats`.
    expect(apres.aventures[0]).toEqual({ ...instance, cinematiquesVues: ['campagne'] })
  })
})

describe('migration v6 → v7 : cinématique d’intro par monde', () => {
  /** Une sauvegarde v6, avec une instance d'aventure sans `cinematiquesVues`. */
  function sauvegardeV6(resultats = {}) {
    return {
      version: 6,
      pieces: 0,
      profil: { prenom: 'Zoé' },
      resultats: {},
      maitrise: {},
      erreurs: {},
      objets: { possedes: [], equipes: {} },
      testsBlancsTermines: [],
      devoirs: [],
      aventures: [
        {
          id: 'aventure-1',
          idMatiere: 'maths',
          competencesChoisies: ['suite-numerique'],
          mondeActifIndex: 1,
          reglageDifficulte: 0,
          resultats,
          terminee: false,
          termineeLe: null,
        },
      ],
    }
  }

  it('amène la sauvegarde à la version courante', () => {
    expect(migrer(sauvegardeV6()).version).toBe(VERSION)
  })

  it('déduit les mondes déjà vus depuis les clés de `resultats`, sans cinématique à rejouer', () => {
    const [instance] = migrer(
      sauvegardeV6({ 'campagne/1': { medaille: 'or' }, 'foret/1': { medaille: 'bronze' } }),
    ).aventures
    expect(instance.cinematiquesVues).toEqual(expect.arrayContaining(['campagne', 'foret']))
  })

  it('une aventure jamais jouée n’a aucune cinématique vue', () => {
    const [instance] = migrer(sauvegardeV6()).aventures
    expect(instance.cinematiquesVues).toEqual([])
  })
})

describe('migration v9 → v10 : exercice journalier', () => {
  it('ajoute `exerciceJournalierFaitLe` à null sur une sauvegarde sans ce champ', () => {
    const apres = migrer({ version: 9, profil: { prenom: 'Zoé' } })
    expect(apres.version).toBe(VERSION)
    expect(apres.exerciceJournalierFaitLe).toBeNull()
  })

  it('garde la date déjà enregistrée', () => {
    const apres = migrer({ version: 9, exerciceJournalierFaitLe: '2026-12-03' })
    expect(apres.exerciceJournalierFaitLe).toBe('2026-12-03')
  })
})

describe('migration v11 → v12 : ajout du test « Les instruments de musique »', () => {
  it('ajoute le test de musique à une sauvegarde qui ne l’a pas encore', () => {
    const apres = migrer({
      version: 11,
      devoirs: [{ id: 'ts-maths-2026-12-04', type: 'test', titre: 'TS Maths', competences: ['bonds-2'] }],
    })
    expect(apres.version).toBe(VERSION)
    expect(apres.devoirs.map((d) => d.id)).toContain('test-musique-2026-12-10')
  })

  it('ne le double pas si une sauvegarde l’a déjà (ex. après re-migration)', () => {
    const apres = migrer({
      version: 11,
      devoirs: [
        { id: 'test-musique-2026-12-10', type: 'test', titre: 'Les instruments de musique', competences: [] },
      ],
    })
    expect(apres.devoirs.filter((d) => d.id === 'test-musique-2026-12-10')).toHaveLength(1)
  })
})

describe('migration v13 → v14 : ajout du « Test de lecture »', () => {
  it('ajoute le test de lecture à une sauvegarde qui ne l’a pas encore', () => {
    const apres = migrer({
      version: 13,
      devoirs: [{ id: 'ts-maths-2026-12-04', type: 'test', titre: 'TS Maths', competences: ['bonds-2'] }],
    })
    expect(apres.version).toBe(VERSION)
    const lecture = apres.devoirs.find((d) => d.id === 'test-lecture-2026-12-18')
    expect(lecture).toMatchObject({ type: 'test', matiere: 'francais', competences: ['lecture-comprehension'] })
  })

  it('ne le double pas s’il est déjà présent', () => {
    const apres = migrer({
      version: 13,
      devoirs: [{ id: 'test-lecture-2026-12-18', type: 'test', titre: 'Test de lecture', competences: [] }],
    })
    expect(apres.devoirs.filter((d) => d.id === 'test-lecture-2026-12-18')).toHaveLength(1)
  })
})
