import { describe, it, expect } from 'vitest'
import { objets, CATEGORIES, disponibilite, objetParId, objetsDe } from './boutique.js'

describe('catalogue', () => {
  it('chaque objet a une catégorie connue et un prix valide', () => {
    const idsCategories = CATEGORIES.map((c) => c.id)
    for (const objet of objets) {
      expect(idsCategories).toContain(objet.categorie)
      expect(objet.prix).toBeGreaterThanOrEqual(0)
    }
  })

  it('au moins dix objets sont gratuits par défaut', () => {
    const gratuits = objets.filter((o) => o.prix === 0)
    expect(gratuits.length).toBeGreaterThanOrEqual(10)
  })

  it('les objets rares demandent peu de médailles d’or (seuil bas), sauf les héros (payés en médailles)', () => {
    const rares = objets.filter((o) => o.rarete === 'rare' && o.categorie !== 'heros')
    for (const objet of rares) {
      expect(objet.conditionOr).toBeLessThanOrEqual(5)
    }
  })

  it('tous les objets rares se méritent avec des médailles, en seuil ou en prix direct', () => {
    const rares = objets.filter((o) => o.rarete === 'rare')
    expect(rares.length).toBeGreaterThan(0)
    for (const objet of rares) {
      if (objet.categorie === 'heros') {
        expect(objet.monnaie).toBe('medailles')
        expect(objet.prix).toBeGreaterThan(0)
      } else {
        expect(objet.conditionOr).toBeGreaterThan(0)
      }
    }
  })

  it('les objets communs et peu communs restent libres d’achat', () => {
    const libres = objets.filter((o) => o.rarete !== 'rare')
    for (const objet of libres) {
      expect(objet.conditionOr).toBeUndefined()
    }
  })

  it('aucun identifiant dupliqué', () => {
    const ids = objets.map((o) => o.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('disponibilite', () => {
  it('bloque un objet rare sans assez de médailles d’or', () => {
    const objet = objetParId('cape-champions')
    expect(disponibilite(objet, 0).disponible).toBe(false)
    expect(disponibilite(objet, objet.conditionOr).disponible).toBe(true)
  })

  it('laisse toujours disponible un objet sans condition', () => {
    const objet = objetsDe('mobilier')[0]
    expect(disponibilite(objet, 0).disponible).toBe(true)
  })
})
