import donnees from './fiches.json'

// Accès aux fiches d'exercices à imprimer.
//
// Les fiches vivent dans `fiches.json` : du contenu, pas du code. On peut en
// ajouter une sans toucher à un composant — il suffit d'une entrée de plus sous
// la compétence concernée. Les pages sont figées (aucun tirage aléatoire) pour
// que la fiche imprimée corresponde exactement à son corrigé.

export const VERSION_FICHES = donnees.version

/** Toutes les fiches d'une compétence, dans l'ordre du fichier. */
export function fichesDe(idCompetence) {
  return donnees.fiches[idCompetence] ?? []
}

/** Nombre de pages d'exercices disponibles pour une compétence. */
export function nombreDeFiches(idCompetence) {
  return fichesDe(idCompetence).length
}

/** Une page précise, ou `null` si l'index sort des bornes. */
export function fiche(idCompetence, index) {
  return fichesDe(idCompetence)[index] ?? null
}

/** Compétences qui ont au moins une fiche. */
export function competencesAvecFiches() {
  return Object.keys(donnees.fiches).filter((id) => fichesDe(id).length > 0)
}

/**
 * Nombre d'exercices d'une page, pour l'afficher sans ouvrir la fiche.
 * Chaque type de bloc compte ses propres éléments.
 */
export function compterExercices(page) {
  let total = 0
  for (const bloc of page?.blocs ?? []) {
    if (bloc.type === 'lignes' || bloc.type === 'paires' || bloc.type === 'grille') total += bloc.lignes.length
    else if (bloc.type === 'calculs') total += bloc.operations.length
    else if (bloc.type === 'texte') total += bloc.enonces.length
  }
  return total
}

export default donnees
