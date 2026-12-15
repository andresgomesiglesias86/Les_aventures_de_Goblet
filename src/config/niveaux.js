// Les trois niveaux affichés à la joueuse (Facile, Moyen, Difficile) et leur
// correspondance avec les cinq difficultés internes des générateurs.
//
// Le moteur adaptatif travaille sur 5 paliers (1 à 5) ; la joueuse n'en voit
// que trois. Facile vise le palier 1, Moyen le 3, Difficile le 5.

/** Les trois niveaux, du plus facile au plus difficile. */
export const NIVEAUX = [1, 2, 3]

/** Ce que la joueuse lit à la place du chiffre. */
export const NOMS_NIVEAUX = { 1: 'Facile', 2: 'Moyen', 3: 'Difficile' }

/** Couleurs des trois niveaux, reprises de la palette de l'app. */
export const COULEURS_NIVEAUX = {
  1: { fond: '#BDEBD6', ombre: '#8FD2B4' }, // menthe
  2: { fond: '#FFE49A', ombre: '#F0CB63' }, // jaune
  3: { fond: '#FFD8BF', ombre: '#F4B892' }, // pêche
}

/** Difficulté interne (1 à 5) visée par un niveau affiché (1 à 3). */
export function difficultePourNiveau(niveau) {
  return { 1: 1, 2: 3, 3: 5 }[niveau] ?? 3
}

/**
 * Paliers dans lesquels on tire quand la joueuse a choisi un niveau : chaque
 * question d'une série prend l'un d'eux au hasard. Une série reste ainsi de
 * difficulté proche, sans être plate.
 */
export const PALIERS_DU_NIVEAU = { 1: [1, 2], 2: [2, 3, 4], 3: [4, 5] }
