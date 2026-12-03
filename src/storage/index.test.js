import { describe, it, expect, beforeEach, vi } from 'vitest'

// localStorage minimal pour les tests Node.
const memoire = new Map()
vi.stubGlobal('localStorage', {
  getItem: (c) => (memoire.has(c) ? memoire.get(c) : null),
  setItem: (c, v) => memoire.set(c, String(v)),
  removeItem: (c) => memoire.delete(c),
  clear: () => memoire.clear(),
})

const { load, save, effacer, nomFichier, archiver, listerArchives, supprimerArchive } = await import('./index.js')

const CLE = 'goblet.sauvegarde.v1'
const ANCIENNE_CLE = 'globlet.sauvegarde.v1'

/** Une partie déjà avancée, telle qu'elle serait enregistrée. */
function partieAvancee(pieces = 245) {
  return JSON.stringify({
    version: 2,
    pieces,
    profil: { prenom: 'Zoé' },
    resultats: {},
    maitrise: {},
    erreurs: {},
    objets: { possedes: [], equipes: {} },
    devoirs: [],
    testsBlancsTermines: [],
  })
}

beforeEach(() => memoire.clear())

describe('sauvegarde locale', () => {
  it('relit ce qu’elle a enregistré', () => {
    save({ ...JSON.parse(partieAvancee()), pieces: 120 })
    expect(load().pieces).toBe(120)
  })

  it('repart d’une partie neuve quand il n’y a rien', () => {
    expect(load().pieces).toBe(0)
  })

  it('repart d’une partie neuve si la sauvegarde est illisible', () => {
    memoire.set(CLE, 'ceci n’est pas du JSON')
    expect(load().pieces).toBe(0)
  })
})

describe('changement de nom : Globlet → Goblet', () => {
  it('retrouve une partie enregistrée sous l’ancien nom', () => {
    // Une enfant qui jouait avant le changement de nom ne doit perdre ni ses
    // pièces ni ses médailles.
    memoire.set(ANCIENNE_CLE, partieAvancee(245))
    expect(load().pieces).toBe(245)
  })

  it('recopie la partie sous la nouvelle clé au premier enregistrement', () => {
    memoire.set(ANCIENNE_CLE, partieAvancee(245))
    save(load())
    expect(memoire.has(CLE)).toBe(true)
    expect(JSON.parse(memoire.get(CLE)).pieces).toBe(245)
  })

  it('préfère la nouvelle clé quand les deux existent', () => {
    memoire.set(ANCIENNE_CLE, partieAvancee(10))
    memoire.set(CLE, partieAvancee(99))
    expect(load().pieces).toBe(99)
  })

  it('efface aussi l’ancienne clé, pour que la remise à zéro tienne', () => {
    memoire.set(ANCIENNE_CLE, partieAvancee(245))
    memoire.set(CLE, partieAvancee(245))

    effacer()

    expect(memoire.has(ANCIENNE_CLE)).toBe(false)
    expect(memoire.has(CLE)).toBe(false)
    // Et au redémarrage, la partie d'avant ne réapparaît pas.
    expect(load().pieces).toBe(0)
  })
})

describe('nom du fichier exporté', () => {
  it('porte le nouveau nom et la date du jour', () => {
    expect(nomFichier(new Date(2026, 11, 1))).toBe('goblet-sauvegarde-2026-12-01.json')
  })
})

describe('archives de personnages', () => {
  it('ne contient rien au départ', () => {
    expect(listerArchives()).toEqual([])
  })

  it('range une copie du personnage, la plus récente en premier', () => {
    archiver(JSON.parse(partieAvancee(10)))
    archiver(JSON.parse(partieAvancee(20)))

    const archives = listerArchives()
    expect(archives).toHaveLength(2)
    expect(archives[0].donnees.pieces).toBe(20)
    expect(archives[1].donnees.pieces).toBe(10)
    expect(archives[0].id).not.toBe(archives[1].id)
  })

  it('ne garde que les 10 dernières archives', () => {
    for (let i = 0; i < 12; i++) archiver(JSON.parse(partieAvancee(i)))
    expect(listerArchives()).toHaveLength(10)
    expect(listerArchives()[0].donnees.pieces).toBe(11)
  })

  it('retire une archive précise sans toucher aux autres', () => {
    archiver(JSON.parse(partieAvancee(1)))
    archiver(JSON.parse(partieAvancee(2)))
    const [aGarder, aSupprimer] = listerArchives()

    supprimerArchive(aSupprimer.id)

    const restantes = listerArchives()
    expect(restantes).toHaveLength(1)
    expect(restantes[0].id).toBe(aGarder.id)
  })
})
