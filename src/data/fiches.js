import donnees from './fiches.json'

// Accès au contenu des exercices.
//
// Tout vit dans `fiches.json` : du contenu, pas du code. Deux parties :
//   - `fiches`    : les pages A4 à imprimer (papier, sans réponse enregistrée).
//                   La clé `melange` regroupe les pages tous sujets mélangés.
//   - `questions` : la banque jouée à l'écran, par compétence puis par difficulté
//                   (1 à 5), chaque question portant réponse, indice et explication.
//
// Rien n'est tiré au hasard dans le fichier : une fiche imprimée est la même d'une
// fois à l'autre, donc corrigeable. Régénérable avec `npm run fiches`.

export const VERSION_FICHES = donnees.version

/** Clé des fiches « tous sujets mélangés ». */
export const MELANGE = 'melange'

// ───────────────────────── Fiches à imprimer ─────────────────────────

/** Toutes les fiches d'une compétence (ou du mélange), dans l'ordre du fichier. */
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

/** Compétences qui ont au moins une fiche (le mélange compris). */
export function competencesAvecFiches() {
  return Object.keys(donnees.fiches).filter((id) => fichesDe(id).length > 0)
}

/**
 * Nombre de réponses à écrire sur une page : c'est la mesure du remplissage.
 * Une ligne de suite compte autant que ses trous, pas « 1 ».
 */
export function compterExercices(page) {
  let total = 0
  for (const bloc of page?.blocs ?? []) {
    if (bloc.type === 'calculs') total += bloc.operations.length
    else if (bloc.type === 'texte') total += bloc.enonces.length
    else total += bloc.lignes.reduce((n, ligne) => n + ligne.filter((v) => v === null).length, 0)
  }
  return total
}

// ───────────────────────── Questions à l'écran ─────────────────────────

/** Difficultés disponibles dans la banque. */
export const DIFFICULTES = [1, 2, 3, 4, 5]

/**
 * Questions d'une compétence à une difficulté donnée.
 * Si le palier demandé est vide, on cherche le plus proche : une compétence
 * doit toujours pouvoir fournir une question, quel que soit le niveau atteint.
 */
export function questionsDe(idCompetence, difficulte) {
  const parDifficulte = donnees.questions[idCompetence]
  if (!parDifficulte) return []

  const voulue = Math.max(1, Math.min(5, Math.round(difficulte) || 1))
  const exactes = parDifficulte[voulue]
  if (exactes?.length) return exactes

  // Palier vide : on s'écarte d'un cran à la fois, vers le bas d'abord
  // (plus facile vaut mieux que plus dur quand on hésite).
  for (let ecart = 1; ecart <= 4; ecart += 1) {
    for (const candidat of [voulue - ecart, voulue + ecart]) {
      if (candidat < 1 || candidat > 5) continue
      if (parDifficulte[candidat]?.length) return parDifficulte[candidat]
    }
  }
  return []
}

/** Vrai si la banque couvre cette compétence. */
export function aDesQuestions(idCompetence) {
  return DIFFICULTES.some((n) => questionsDe(idCompetence, n).length > 0)
}

/** Compétences couvertes par la banque de questions. */
export function competencesAvecQuestions() {
  return Object.keys(donnees.questions).filter(aDesQuestions)
}

export default donnees
