// Tous les chiffres d'équilibrage au même endroit.
// Objectif : un objet moyen ≈ 3 à 4 niveaux joués ; catalogue v1 ≈ 3 à 4 semaines de jeu.

export const SCORE = {
  premierEssai: 100,
  deuxiemeEssai: 50,
  avecIndice: 25,
  comboMax: 3, // ×1 → ×2 → ×3
}

export const PIECES = {
  premierEssai: 5,
  deuxiemeEssai: 3,
  avecIndice: 1,
  ratee: 0,
  // Bonus versés une seule fois par niveau, cumulables.
  bonusMedaille: { bronze: 10, argent: 20, or: 40 },
  bonusTestBlanc: 20, // première fois qu'un test blanc est terminé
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
  questionsParNiveau: 6,
  questionsChateau: 10,
  questionsExercice: 10,
  niveauxParMonde: 10,
}

export const PRIX = {
  commun: [30, 60],
  'peu-commun': [80, 150],
  rare: [200, 300],
}

// Les deux objectifs du cahier des charges ne tombent pas d'accord :
//   « un objet moyen = 3 à 4 niveaux joués » et « tout le catalogue = 3 à 4 semaines ».
// Avec les gains demandés (5 pièces/question + bonus 10/20/40), un niveau parfait joué
// pour la première fois rapporte 6×5 + 70 = 100 pièces, soit exactement un objet moyen :
// le catalogue (2485 pièces) se termine alors en ~1 semaine à 15-20 min/jour.
// On garde les gains du cahier des charges (ils sont les plus précis) et on règle le rythme
// ici : à 2.5, un objet moyen coûte ~2.5 niveaux neufs ou ~8 niveaux rejoués, et le
// catalogue tient ~3 semaines. Mettre 1 pour revenir aux prix bruts du catalogue.
export const multiplicateurPrix = 2.5

/** Prix réellement affiché et débité pour un objet. */
export function prixAffiche(objet) {
  return Math.round((objet.prix * multiplicateurPrix) / 5) * 5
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
export function pointsReponse(statut, combo) {
  const base =
    statut === 'premier' ? SCORE.premierEssai
      : statut === 'deuxieme' ? SCORE.deuxiemeEssai
      : statut === 'indice' ? SCORE.avecIndice
      : 0
  return base * Math.min(Math.max(combo, 1), SCORE.comboMax)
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
