/** Entier aléatoire entre min et max inclus. */
export function entre(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

/** Un élément au hasard dans une liste. */
export function parmi(liste) {
  return liste[Math.floor(Math.random() * liste.length)]
}

/** Mélange une copie de la liste (Fisher-Yates). */
export function melanger(liste) {
  const copie = [...liste]
  for (let i = copie.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copie[i], copie[j]] = [copie[j], copie[i]]
  }
  return copie
}

/**
 * Construit une liste de 4 propositions de QCM : la bonne réponse + des leurres plausibles.
 * Les leurres viennent de `leurresPossibles` (inversion unités/dizaines, ±1, ±10…).
 */
export function propositions(bonne, leurresPossibles, nombre = 4) {
  const vus = new Set([bonne])
  const choix = [bonne]
  for (const leurre of melanger(leurresPossibles)) {
    if (choix.length >= nombre) break
    if (leurre === null || leurre === undefined) continue
    if (vus.has(leurre)) continue
    vus.add(leurre)
    choix.push(leurre)
  }
  return melanger(choix)
}

/** Leurres plausibles classiques autour d'un nombre : inversion des chiffres, ±1, ±10. */
export function leurresNombre(n, { max = 100 } = {}) {
  const liste = []
  const dizaines = Math.floor(n / 10)
  const unites = n % 10
  const inverse = unites * 10 + dizaines
  if (inverse !== n && inverse >= 0 && inverse <= max) liste.push(inverse)
  for (const ecart of [1, -1, 10, -10, 2, -2]) {
    const v = n + ecart
    if (v >= 0 && v <= max) liste.push(v)
  }
  return liste
}
