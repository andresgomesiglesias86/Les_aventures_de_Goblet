import { ADAPTATIF } from '../config/economie.js'
import { maitriseInitiale } from '../storage/schema.js'

// Difficulté adaptative. Les baisses de niveau sont invisibles pour l'enfant :
// seules les montées peuvent être célébrées.

const { bonnesPourMonter, erreursPourDescendre, min, max, ecartAventure } = ADAPTATIF

/** Fiche de maîtrise d'une compétence, créée au besoin. */
export function lireMaitrise(maitrise, competence) {
  return maitrise[competence] ?? maitriseInitiale()
}

/**
 * Met à jour la maîtrise d'une compétence après une réponse.
 * @param {object} fiche fiche de maîtrise actuelle
 * @param {'premier'|'deuxieme'|'indice'|'ratee'} statut
 * @returns {{ fiche: object, monte: boolean, descend: boolean }}
 */
export function appliquerReponse(fiche, statut) {
  const courant = { ...fiche }
  const duPremierCoup = statut === 'premier'
  const reussie = statut !== 'ratee'

  courant.repondues += 1
  if (reussie) courant.reussies += 1
  if (duPremierCoup) courant.reussiesPremierCoup += 1

  if (duPremierCoup) {
    courant.bonnesDAffilee += 1
    courant.erreursDAffilee = 0
  } else {
    // Tout ce qui n'est pas trouvé du premier coup casse la série de montée.
    courant.bonnesDAffilee = 0
    // Seule une vraie erreur (2e essai nécessaire ou question ratée) compte pour la descente.
    if (statut === 'ratee' || statut === 'deuxieme' || statut === 'indice') {
      courant.erreursDAffilee += 1
    }
  }

  let monte = false
  let descend = false

  if (courant.bonnesDAffilee >= bonnesPourMonter && courant.niveau < max) {
    courant.niveau += 1
    courant.bonnesDAffilee = 0
    monte = true
  } else if (courant.erreursDAffilee >= erreursPourDescendre && courant.niveau > min) {
    courant.niveau -= 1
    courant.erreursDAffilee = 0
    descend = true
  }

  // Le meilleur niveau atteint ne baisse jamais : c'est lui qui pilote les étoiles
  // montrées à la joueuse.
  courant.meilleurNiveau = Math.max(courant.meilleurNiveau ?? 1, courant.niveau)

  return { fiche: courant, monte, descend }
}

/**
 * Difficulté à utiliser pour la prochaine question.
 * @param {object} fiche fiche de maîtrise
 * @param {{ mode: 'aventure'|'exercice'|'entrainement'|'test-blanc', difficulteBase?: number }} contexte
 */
export function difficultePour(fiche, contexte) {
  const { mode, difficulteBase } = contexte

  // Test blanc : difficulté fixe, pas d'adaptation (pour refléter le vrai test).
  if (mode === 'test-blanc') {
    return borner(difficulteBase ?? 3)
  }

  // Aventure : la difficulté de base du niveau, ajustée de ±1 au plus.
  if (mode === 'aventure') {
    const base = difficulteBase ?? 1
    const ecart = Math.max(-ecartAventure, Math.min(ecartAventure, fiche.niveau - base))
    return borner(base + ecart)
  }

  // Exercice et devoir « Entraînement » : la difficulté suit le niveau de maîtrise.
  return borner(fiche.niveau)
}

function borner(valeur) {
  return Math.max(min, Math.min(max, Math.round(valeur)))
}

/** Nombre d'étoiles (0 à 5) montré à la joueuse : le meilleur niveau atteint. */
export function etoilesPour(fiche) {
  if (!fiche || !fiche.repondues) return 0
  return Math.max(0, Math.min(5, fiche.meilleurNiveau ?? fiche.niveau ?? 0))
}

/** Taux de réussite en %, pour le tableau du parent. */
export function tauxReussite(fiche) {
  if (!fiche || !fiche.repondues) return null
  return Math.round((fiche.reussies / fiche.repondues) * 100)
}

/** Message de félicitation à l'enfant quand une compétence monte. */
export function messageMontee(nomCompetence) {
  return `Tu deviens forte en ${nomCompetence.toLowerCase()} !`
}
