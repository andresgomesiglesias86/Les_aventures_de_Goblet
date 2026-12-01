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

/** Les fiches d'un niveau donné (1, 2 ou 3), pour une compétence. */
export function fichesDuNiveau(idCompetence, niveau) {
  return fichesDe(idCompetence).filter((p) => p.niveau === niveau)
}

/** Les fiches d'une compétence, regroupées par niveau : { 1: [...], 2: [...], 3: [...] }. */
export function fichesParNiveau(idCompetence) {
  const groupes = {}
  for (const niveau of NIVEAUX) groupes[niveau] = fichesDuNiveau(idCompetence, niveau)
  return groupes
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

/**
 * Difficulté interne (1 à 5) visée par un niveau affiché (1 à 3).
 *
 * La banque garde cinq paliers, parce que le moteur adaptatif travaille à ce
 * grain ; la joueuse n'en voit que trois. Facile vise le palier 1, Moyen le 3,
 * Difficile le 5 — avec le repli de `questionsDe` si un palier est vide.
 */
export function difficultePourNiveau(niveau) {
  return { 1: 1, 2: 3, 3: 5 }[niveau] ?? 3
}

/**
 * Paliers rassemblés dans le tirage d'un niveau affiché.
 *
 * Un seul palier ne contient parfois que 5 questions, alors qu'une session en
 * pose 10 : la moitié serait forcément une redite. On élargit donc chaque
 * niveau aux paliers voisins, qui restent de difficulté proche.
 */
export const PALIERS_DU_NIVEAU = { 1: [1, 2], 2: [2, 3, 4], 3: [4, 5] }

/**
 * Toutes les questions d'une compétence pour un niveau affiché (1 à 3).
 *
 * Chaque question est étiquetée de son palier réel : en tirant dans plusieurs
 * paliers à la fois, on perdrait sinon la difficulté de celle qu'on a sortie.
 * `questionsDe` pouvant se rabattre sur un palier voisin, on écarte les
 * doublons que ce repli ramènerait.
 */
export function questionsDuNiveau(idCompetence, niveau) {
  const paliers = PALIERS_DU_NIVEAU[niveau] ?? PALIERS_DU_NIVEAU[2]
  const sortie = []
  const vues = new Set()

  for (const palier of paliers) {
    for (const question of questionsDe(idCompetence, palier)) {
      if (vues.has(question)) continue
      vues.add(question)
      sortie.push({ ...question, difficulte: palier })
    }
  }
  return sortie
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
