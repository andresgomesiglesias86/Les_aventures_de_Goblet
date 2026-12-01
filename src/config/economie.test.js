import { describe, it, expect } from 'vitest'
import { scoreMaximum, medaillePour, pointsReponse, piecesReponse, bonusAVerser, prixAffiche } from './economie.js'

describe('scoreMaximum', () => {
  it('plafonne le combo à ×3', () => {
    // 100×1 + 100×2 + 100×3 + 100×3 + 100×3 + 100×3 = 1500
    expect(scoreMaximum(6)).toBe(1500)
    expect(scoreMaximum(10)).toBe(2700)
  })
})

describe('medaillePour', () => {
  it('applique les seuils 40 / 65 / 85 %', () => {
    expect(medaillePour(1500, 6)).toBe('or')
    expect(medaillePour(1275, 6)).toBe('or') // 85 %
    expect(medaillePour(1000, 6)).toBe('argent') // 66.7 %
    expect(medaillePour(975, 6)).toBe('argent') // 65 %
    expect(medaillePour(600, 6)).toBe('bronze') // 40 %
    expect(medaillePour(500, 6)).toBe(null)
    expect(medaillePour(0, 6)).toBe(null)
  })
})

describe('pointsReponse', () => {
  it('multiplie par le combo plafonné', () => {
    expect(pointsReponse('premier', 1)).toBe(100)
    expect(pointsReponse('premier', 3)).toBe(300)
    expect(pointsReponse('premier', 9)).toBe(300)
    expect(pointsReponse('deuxieme', 2)).toBe(100)
    expect(pointsReponse('indice', 1)).toBe(25)
    expect(pointsReponse('ratee', 3)).toBe(0)
  })
})

describe('piecesReponse', () => {
  it('ne retire jamais de pièces', () => {
    expect(piecesReponse('premier')).toBe(5)
    expect(piecesReponse('deuxieme')).toBe(3)
    expect(piecesReponse('indice')).toBe(1)
    expect(piecesReponse('ratee')).toBe(0)
  })
})

describe('prixAffiche', () => {
  it('affiche et débite le prix brut du catalogue, sans multiplicateur caché', () => {
    expect(prixAffiche({ prix: 40 })).toBe(40)
    expect(prixAffiche({ prix: 250 })).toBe(250)
  })
})

describe('bonusAVerser', () => {
  it('verse les paliers cumulés la première fois', () => {
    expect(bonusAVerser('or', [])).toEqual({ pieces: 70, nouveaux: ['bronze', 'argent', 'or'] })
    expect(bonusAVerser('bronze', [])).toEqual({ pieces: 10, nouveaux: ['bronze'] })
  })
  it('ne reverse pas un bonus déjà obtenu', () => {
    expect(bonusAVerser('or', ['bronze', 'argent'])).toEqual({ pieces: 40, nouveaux: ['or'] })
    expect(bonusAVerser('bronze', ['bronze'])).toEqual({ pieces: 0, nouveaux: [] })
  })
  it('sans médaille, aucun bonus', () => {
    expect(bonusAVerser(null, [])).toEqual({ pieces: 0, nouveaux: [] })
  })
})
