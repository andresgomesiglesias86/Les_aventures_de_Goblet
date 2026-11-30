import { describe, it, expect } from 'vitest'
import { nombreEnLettres, majuscule } from './nombreEnLettres.js'

// Table de référence exhaustive 0 → 100, français de Suisse romande (mode huitante).
const ROMAND = [
  'zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf',
  'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf',
  'vingt', 'vingt et un', 'vingt-deux', 'vingt-trois', 'vingt-quatre', 'vingt-cinq', 'vingt-six',
  'vingt-sept', 'vingt-huit', 'vingt-neuf',
  'trente', 'trente et un', 'trente-deux', 'trente-trois', 'trente-quatre', 'trente-cinq',
  'trente-six', 'trente-sept', 'trente-huit', 'trente-neuf',
  'quarante', 'quarante et un', 'quarante-deux', 'quarante-trois', 'quarante-quatre',
  'quarante-cinq', 'quarante-six', 'quarante-sept', 'quarante-huit', 'quarante-neuf',
  'cinquante', 'cinquante et un', 'cinquante-deux', 'cinquante-trois', 'cinquante-quatre',
  'cinquante-cinq', 'cinquante-six', 'cinquante-sept', 'cinquante-huit', 'cinquante-neuf',
  'soixante', 'soixante et un', 'soixante-deux', 'soixante-trois', 'soixante-quatre',
  'soixante-cinq', 'soixante-six', 'soixante-sept', 'soixante-huit', 'soixante-neuf',
  'septante', 'septante et un', 'septante-deux', 'septante-trois', 'septante-quatre',
  'septante-cinq', 'septante-six', 'septante-sept', 'septante-huit', 'septante-neuf',
  'huitante', 'huitante et un', 'huitante-deux', 'huitante-trois', 'huitante-quatre',
  'huitante-cinq', 'huitante-six', 'huitante-sept', 'huitante-huit', 'huitante-neuf',
  'nonante', 'nonante et un', 'nonante-deux', 'nonante-trois', 'nonante-quatre',
  'nonante-cinq', 'nonante-six', 'nonante-sept', 'nonante-huit', 'nonante-neuf',
  'cent',
]

describe('nombreEnLettres — 0 à 100, mode huitante (défaut)', () => {
  ROMAND.forEach((attendu, n) => {
    it(`${n} → « ${attendu} »`, () => {
      expect(nombreEnLettres(n)).toBe(attendu)
    })
  })
})

describe('nombreEnLettres — 80 à 89, mode quatre-vingts', () => {
  const QUATRE_VINGTS = [
    'quatre-vingts', 'quatre-vingt-un', 'quatre-vingt-deux', 'quatre-vingt-trois',
    'quatre-vingt-quatre', 'quatre-vingt-cinq', 'quatre-vingt-six', 'quatre-vingt-sept',
    'quatre-vingt-huit', 'quatre-vingt-neuf',
  ]
  QUATRE_VINGTS.forEach((attendu, i) => {
    it(`${80 + i} → « ${attendu} »`, () => {
      expect(nombreEnLettres(80 + i, { huitante: false })).toBe(attendu)
    })
  })

  it('garde septante et nonante même en mode quatre-vingts', () => {
    expect(nombreEnLettres(71, { huitante: false })).toBe('septante et un')
    expect(nombreEnLettres(99, { huitante: false })).toBe('nonante-neuf')
  })
})

describe('nombreEnLettres — jamais de soixante-dix ni quatre-vingt-dix', () => {
  it('aucun nombre de 0 à 100 ne contient « soixante-dix » ou « quatre-vingt-dix »', () => {
    for (let n = 0; n <= 100; n += 1) {
      for (const huitante of [true, false]) {
        const mot = nombreEnLettres(n, { huitante })
        expect(mot).not.toContain('soixante-dix')
        expect(mot).not.toContain('quatre-vingt-dix')
      }
    }
  })
})

describe('nombreEnLettres — au-delà de 100', () => {
  it('centaines', () => {
    expect(nombreEnLettres(100)).toBe('cent')
    expect(nombreEnLettres(101)).toBe('cent un')
    expect(nombreEnLettres(170)).toBe('cent septante')
    expect(nombreEnLettres(200)).toBe('deux cents')
    expect(nombreEnLettres(243)).toBe('deux cent quarante-trois')
    expect(nombreEnLettres(999)).toBe('neuf cent nonante-neuf')
    expect(nombreEnLettres(1000)).toBe('mille')
  })
  it('négatifs', () => {
    expect(nombreEnLettres(-7)).toBe('moins sept')
  })
})

describe('majuscule', () => {
  it('met la première lettre en majuscule', () => {
    expect(majuscule('septante-trois')).toBe('Septante-trois')
    expect(majuscule('')).toBe('')
  })
})
