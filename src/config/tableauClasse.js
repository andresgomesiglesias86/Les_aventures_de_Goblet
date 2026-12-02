// Propositions affichées au tableau de la classe : des icônes décoratives que
// la joueuse choisit depuis l'écran Classe (voir Classe.jsx). Par défaut
// (aucun choix fait), la première de la liste reste affichée.

export const PROPOSITIONS_TABLEAU = [
  { id: 'icone-etoile', icone: 'etoile', libelle: 'Une étoile' },
  { id: 'icone-coeur', icone: 'coeur', libelle: 'Un cœur' },
  { id: 'icone-soleil', icone: 'soleil', libelle: 'Un soleil' },
]

/** Proposition par son identifiant ; retombe sur la première si aucune ne correspond. */
export function propositionParId(id) {
  return PROPOSITIONS_TABLEAU.find((p) => p.id === id) ?? PROPOSITIONS_TABLEAU[0]
}
