// Nombres en lettres, français de Suisse romande.
// Toujours « septante » (70) et « nonante » (90).
// 80 : « huitante » par défaut, « quatre-vingts » en option (réglage Paramètres).

const UNITES = [
  'zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf',
  'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize',
]

const DIZAINES = {
  20: 'vingt',
  30: 'trente',
  40: 'quarante',
  50: 'cinquante',
  60: 'soixante',
  70: 'septante',
  90: 'nonante',
}

/**
 * Écrit un entier de 0 à 1000 en lettres (français de Suisse romande).
 * @param {number} n entier
 * @param {{ huitante?: boolean }} [options] huitante=true (défaut) → « huitante » ; false → « quatre-vingts »
 * @returns {string}
 */
export function nombreEnLettres(n, options = {}) {
  const { huitante = true } = options

  if (!Number.isInteger(n)) return String(n)
  if (n < 0) return 'moins ' + nombreEnLettres(-n, options)
  if (n <= 16) return UNITES[n]

  if (n < 20) return 'dix-' + UNITES[n - 10]

  if (n < 100) {
    const d = Math.floor(n / 10) * 10
    const u = n % 10

    // 80 à 89
    if (d === 80) {
      if (huitante) {
        if (u === 0) return 'huitante'
        if (u === 1) return 'huitante et un'
        return 'huitante-' + UNITES[u]
      }
      if (u === 0) return 'quatre-vingts'
      return 'quatre-vingt-' + UNITES[u]
    }

    const nomDizaine = DIZAINES[d]
    if (u === 0) return nomDizaine
    if (u === 1) return nomDizaine + ' et un'
    return nomDizaine + '-' + UNITES[u]
  }

  if (n < 1000) {
    const c = Math.floor(n / 100)
    const reste = n % 100
    const prefixe = c === 1 ? 'cent' : UNITES[c] + ' cent'
    if (reste === 0) return c === 1 ? 'cent' : UNITES[c] + ' cents'
    return prefixe + ' ' + nombreEnLettres(reste, options)
  }

  if (n === 1000) return 'mille'
  return String(n)
}

/** Première lettre en majuscule : « septante-trois » → « Septante-trois ». */
export function majuscule(texte) {
  if (!texte) return texte
  return texte.charAt(0).toUpperCase() + texte.slice(1)
}
