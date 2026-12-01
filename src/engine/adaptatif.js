import { ADAPTATIF } from '../config/economie.js'
import { maitriseInitiale } from '../storage/schema.js'

// Difficulté adaptative. Les baisses de niveau sont invisibles pour l'enfant :
// seules les montées peuvent être célébrées.

const { bonnesPourMonter, erreursPourDescendre, min, max, ecartAventure } = ADAPTATIF

/** Fiche de maîtrise d'une compétence, créée au besoin. */
export function lireMaitrise(maitrise, competence) {
  const fiche = maitrise[competence]
  if (!fiche) return maitriseInitiale()
  // `points` est arrivé après les premières sauvegardes : on le complète ici plutôt
  // que par une migration, pour couvrir aussi les fiches déjà chargées en mémoire.
  return Number.isFinite(fiche.points) ? fiche : { ...fiche, points: 0 }
}

/**
 * Met à jour la maîtrise d'une compétence après une réponse.
 * @param {object} fiche fiche de maîtrise actuelle
 * @param {'premier'|'deuxieme'|'indice'|'ratee'} statut
 * @param {number} [points] points marqués sur cette réponse, cumulés sur la compétence
 * @returns {{ fiche: object, monte: boolean, descend: boolean }}
 */
export function appliquerReponse(fiche, statut, points = 0) {
  const courant = { ...fiche }
  const duPremierCoup = statut === 'premier'
  const reussie = statut !== 'ratee'

  courant.repondues += 1
  if (reussie) courant.reussies += 1
  if (duPremierCoup) courant.reussiesPremierCoup += 1
  courant.points = (courant.points ?? 0) + (Number.isFinite(points) ? points : 0)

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
 * @param {object} contexte
 * @param {'aventure'|'exercice'|'entrainement'|'test-blanc'} contexte.mode
 * @param {number} [contexte.difficulteBase] difficulté visée (1 à 5)
 * @param {1|2|3} [contexte.niveauChoisi] niveau demandé par la joueuse ; sans
 *   lui, `difficulteBase` ne sert qu'à l'aventure et au test blanc.
 */
export function difficultePour(fiche, contexte) {
  const { mode, difficulteBase, niveauChoisi } = contexte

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

  // Niveau choisi par la joueuse (écran Exercice, ou entraînement d'un devoir) :
  // on le respecte. Elle a demandé « Difficile », elle doit recevoir du
  // difficile, même si sa maîtrise est encore basse — sinon le bouton ne
  // servirait à rien. `niveauChoisi` est explicite : `difficulteBase` seul ne
  // suffirait pas, le devoir le renseigne toujours pour son test blanc.
  if (niveauChoisi && difficulteBase) {
    return borner(difficulteBase)
  }

  // Sinon : la difficulté suit le niveau de maîtrise.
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

/**
 * Médaille montrée pour une compétence, dérivée du meilleur niveau atteint :
 * elle suit les mêmes paliers que les étoiles et ne redescend donc jamais.
 * Renvoie null tant que le sujet n'a pas été travaillé.
 */
export function medailleCompetence(fiche) {
  const niveau = etoilesPour(fiche)
  if (niveau >= 5) return 'or'
  if (niveau >= 4) return 'argent'
  if (niveau >= 2) return 'bronze'
  return null
}

/** Points cumulés sur une compétence. */
export function pointsCompetence(fiche) {
  return Math.max(0, Math.round(fiche?.points ?? 0))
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
