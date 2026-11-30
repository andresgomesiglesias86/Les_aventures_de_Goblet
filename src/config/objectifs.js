// Les réglages du parent, compétence par compétence.
//
// Le parent indique où en est l'enfant sur chaque sujet ; l'app en déduit
// combien de questions y consacrer et dans quelle fourchette de difficulté.
//
// Les poids sont volontairement doux : « débutant » reçoit trois fois plus de
// questions qu'« expert », pas dix fois. Viser ~70-75 % de réussite garde
// l'enfant dans le jeu ; une enfant qui ne tombe que sur ce qu'elle rate décroche.

export const OBJECTIFS = ['debutant', 'moyen', 'expert', 'aucun']

export const OBJECTIF_PAR_DEFAUT = 'moyen'

export const NOMS_OBJECTIFS = {
  debutant: 'Débutant',
  moyen: 'Moyen',
  expert: 'Expert',
  aucun: 'Rien',
}

/** Ce que le parent lit sous chaque choix. */
export const DESCRIPTIONS_OBJECTIFS = {
  debutant: 'On y passe le plus de temps, avec des nombres petits.',
  moyen: 'Un entraînement régulier.',
  expert: 'Juste de quoi entretenir, avec des nombres plus grands.',
  aucun: 'Pas encore vu en classe : on n’en parle pas.',
}

/** Part de questions accordée à une compétence, selon son objectif. */
export const POIDS = {
  debutant: 3,
  moyen: 2,
  expert: 1,
  aucun: 0,
}

/** Fourchette de difficulté (1 à 5) visée pour chaque objectif. */
export const DIFFICULTE_CIBLE = {
  debutant: [1, 2],
  moyen: [2, 4],
  expert: [4, 5],
  aucun: null,
}

/** Objectif d'une compétence, avec la valeur par défaut si rien n'est réglé. */
export function objectifDe(objectifs, idCompetence) {
  const valeur = objectifs?.[idCompetence]
  return OBJECTIFS.includes(valeur) ? valeur : OBJECTIF_PAR_DEFAUT
}

/** Les compétences que l'enfant doit travailler (celles qui ne sont pas à « Rien »). */
export function competencesActives(objectifs, ids) {
  return ids.filter((id) => objectifDe(objectifs, id) !== 'aucun')
}

/**
 * Répartit `nombreQuestions` entre des compétences, proportionnellement à leur poids.
 *
 * Exemple du cahier des charges : débutant en soustraction (×3) et expert en
 * addition (×1) sur 12 questions → 9 soustractions et 3 additions, soit 75/25.
 *
 * @param {object} objectifs réglages du parent, par compétence
 * @param {string[]} ids compétences candidates
 * @param {number} nombreQuestions
 * @returns {string[]} une compétence par question, dans l'ordre des `ids`
 */
export function repartir(objectifs, ids, nombreQuestions) {
  const actives = competencesActives(objectifs, ids)
  if (actives.length === 0 || nombreQuestions <= 0) return []

  const poids = actives.map((id) => POIDS[objectifDe(objectifs, id)])
  const total = poids.reduce((a, b) => a + b, 0)

  // Chaque compétence active reçoit au moins une question : un sujet qu'on
  // travaille ne doit jamais disparaître d'une session à cause d'un arrondi.
  const parts = poids.map((p) => Math.max(1, Math.round((p / total) * nombreQuestions)))

  ajusterAuTotal(parts, poids, nombreQuestions)

  const sortie = []
  actives.forEach((id, i) => {
    for (let k = 0; k < parts[i]; k += 1) sortie.push(id)
  })
  return sortie
}

/**
 * Corrige les arrondis pour retomber exactement sur `cible`.
 * On retire d'abord aux compétences les mieux maîtrisées, on ajoute d'abord
 * à celles qui en ont le plus besoin.
 */
function ajusterAuTotal(parts, poids, cible) {
  const minimum = parts.length // une question au moins par compétence
  const objectif = Math.max(cible, minimum)

  let somme = parts.reduce((a, b) => a + b, 0)
  let garde = 0

  while (somme !== objectif && garde < 500) {
    garde += 1
    if (somme > objectif) {
      // On enlève à la compétence de plus faible poids qui a plus d'une question.
      let cibleIndex = -1
      for (let i = 0; i < parts.length; i += 1) {
        if (parts[i] <= 1) continue
        if (cibleIndex === -1 || poids[i] < poids[cibleIndex]) cibleIndex = i
      }
      if (cibleIndex === -1) break
      parts[cibleIndex] -= 1
      somme -= 1
    } else {
      // On ajoute à la compétence de plus fort poids.
      let cibleIndex = 0
      for (let i = 1; i < parts.length; i += 1) {
        if (poids[i] > poids[cibleIndex]) cibleIndex = i
      }
      parts[cibleIndex] += 1
      somme += 1
    }
  }
}

/** Borne une difficulté dans la fourchette de l'objectif. */
export function bornerSelonObjectif(difficulte, objectif) {
  const cible = DIFFICULTE_CIBLE[objectif]
  if (!cible) return difficulte
  return Math.max(cible[0], Math.min(cible[1], difficulte))
}
