// Tous les chiffres d'équilibrage au même endroit.
// Objectif : un objet moyen ≈ 3 à 4 niveaux joués ; catalogue v1 ≈ 3 à 4 semaines de jeu.

export const SCORE = {
  premierEssai: 100,
  deuxiemeEssai: 50,
  avecIndice: 25,
  comboMax: 3, // ×1 → ×2 → ×3
}

export const PIECES = {
  premierEssai: 1,
  deuxiemeEssai: 0,
  avecIndice: 0,
  ratee: 0,
  // Bonus versés une seule fois par niveau, cumulables.
  bonusMedaille: { bronze: 1, argent: 2, or: 4 },
  bonusTestBlanc: 2, // première fois qu'un test blanc est terminé
  // Gros bonus unique, versé la première fois que les 5 châteaux d'une
  // aventure sont tous battus : nettement plus que le plus gros bonus de
  // médaille, pour que la fin de l'aventure se sente comme un événement.
  bonusAventureTerminee: 15,
}

/** La question bonus du château : plus difficile, et ses points comptent double. */
export const BONUS_CHATEAU = {
  difficulte: 5,
  multiplicateurPoints: 2,
}

// Seuils en % du score maximum du niveau.
export const MEDAILLES = {
  bronze: 0.4,
  argent: 0.65,
  or: 0.85,
}

export const ORDRE_MEDAILLES = ['bronze', 'argent', 'or']

export const NOMS_MEDAILLES = {
  bronze: 'Bronze',
  argent: 'Argent',
  or: 'Or',
}

export const LONGUEURS = {
  questionsParNiveau: 4,
  questionsChateau: 10,
  questionsExercice: 10,
  questionsExerciceJournalier: 5,
  questionsDefi: 3,
  niveauxParMonde: 6,
}

export const PRIX = {
  commun: [30, 60],
  'peu-commun': [80, 150],
  rare: [200, 300],
}

// Un seul système : les pièces se gagnent en jouant (voir PIECES ci-dessus) et
// se dépensent au prix affiché dans le catalogue (`config/boutique.js`), sans
// multiplicateur caché. Un objet moyen (~100 pièces) coûte environ 3-4 niveaux
// joués une première fois, ce qui permet d'acheter souvent ; les objets rares
// (voir `conditionOr` dans boutique.js) restent, eux, à mériter par les
// médailles plutôt que par l'épargne.

/** Prix réellement affiché et débité pour un objet. */
export function prixAffiche(objet) {
  return objet.prix
}

export const ADAPTATIF = {
  bonnesPourMonter: 3, // 3 bonnes réponses du 1er coup d'affilée → niveau +1
  erreursPourDescendre: 2, // 2 erreurs d'affilée → niveau −1
  min: 1,
  max: 5,
  ecartAventure: 1, // l'adaptation ne décale la difficulté de base que de ±1
}

/** Score maximum atteignable sur un niveau de n questions (tout du 1er coup, combo plafonné). */
export function scoreMaximum(nombreQuestions) {
  let total = 0
  for (let i = 0; i < nombreQuestions; i += 1) {
    const combo = Math.min(i + 1, SCORE.comboMax)
    total += SCORE.premierEssai * combo
  }
  return total
}

/** Médaille obtenue pour un score donné, ou null. */
export function medaillePour(score, nombreQuestions) {
  const max = scoreMaximum(nombreQuestions)
  const ratio = max === 0 ? 0 : score / max
  if (ratio >= MEDAILLES.or) return 'or'
  if (ratio >= MEDAILLES.argent) return 'argent'
  if (ratio >= MEDAILLES.bronze) return 'bronze'
  return null
}

/** Points de score pour une réponse, selon la manière dont elle a été trouvée. */
export function pointsReponse(statut, combo, estBonus = false) {
  const base =
    statut === 'premier' ? SCORE.premierEssai
      : statut === 'deuxieme' ? SCORE.deuxiemeEssai
      : statut === 'indice' ? SCORE.avecIndice
      : 0
  const points = base * Math.min(Math.max(combo, 1), SCORE.comboMax)
  return estBonus ? points * BONUS_CHATEAU.multiplicateurPoints : points
}

/** Pièces gagnées pour une réponse. */
export function piecesReponse(statut) {
  if (statut === 'premier') return PIECES.premierEssai
  if (statut === 'deuxieme') return PIECES.deuxiemeEssai
  if (statut === 'indice') return PIECES.avecIndice
  return PIECES.ratee
}

/** Bonus de médaille à verser, en tenant compte de ceux déjà versés sur ce niveau. */
export function bonusAVerser(medaille, bonusDejaVerses = []) {
  if (!medaille) return { pieces: 0, nouveaux: [] }
  const rang = ORDRE_MEDAILLES.indexOf(medaille)
  const nouveaux = ORDRE_MEDAILLES.slice(0, rang + 1).filter((m) => !bonusDejaVerses.includes(m))
  const pieces = nouveaux.reduce((somme, m) => somme + PIECES.bonusMedaille[m], 0)
  return { pieces, nouveaux }
}

// ───────────────────────── Expérience et niveau ─────────────────────────
// L'XP cumulée (toutes compétences et tous modes confondus) fait progresser
// un niveau global, affiché à la joueuse et à ses camarades dans la galerie
// de classe. Chaque bonne réponse rapporte autant d'XP que de points de score
// (voir `pointsReponse`) : pas de nouveau calcul à suivre, juste un second
// cumul en plus de celui par compétence (`maitrise[competence].points`).
export const NIVEAU = {
  xpBase: 100, // XP nécessaire pour passer du niveau 1 au niveau 2
  xpIncrement: 50, // XP supplémentaire exigé à chaque niveau suivant (paliers croissants)
}

/** XP totale nécessaire pour atteindre un niveau donné depuis 0. */
export function xpPourNiveau(niveau) {
  let total = 0
  for (let n = 1; n < niveau; n += 1) {
    total += NIVEAU.xpBase + (n - 1) * NIVEAU.xpIncrement
  }
  return total
}

/** Niveau atteint pour une XP cumulée donnée (niveau 1 minimum). */
export function niveauPourXp(xp) {
  let niveau = 1
  while (xp >= xpPourNiveau(niveau + 1)) niveau += 1
  return niveau
}

/**
 * Détail de progression de niveau, pour une barre XP : niveau courant, XP
 * acquise dans le niveau en cours, et XP totale requise pour le niveau suivant.
 */
export function progressionNiveau(xp) {
  const niveau = niveauPourXp(xp)
  const xpDebutNiveau = xpPourNiveau(niveau)
  const xpProchainNiveau = xpPourNiveau(niveau + 1)
  return {
    niveau,
    xpDansNiveau: xp - xpDebutNiveau,
    xpPourMonter: xpProchainNiveau - xpDebutNiveau,
  }
}
