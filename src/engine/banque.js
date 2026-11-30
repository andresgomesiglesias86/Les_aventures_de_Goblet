import { questionsDe } from '../data/fiches.js'

// Tirage d'une question dans la banque de `fiches.json`.
//
// Les questions du fichier sont figées et peu nombreuses par palier (5 à 9).
// Sans précaution, une session de 12 questions en reverrait vite la même. On
// garde donc la trace de ce qui a déjà été posé dans la session et on pioche
// d'abord parmi les questions encore jamais vues.

/**
 * Choisit une question de la banque.
 *
 * @param {string} idCompetence
 * @param {number} difficulte 1 à 5
 * @param {string[]} dejaPosees clés des questions déjà posées dans la session
 * @param {() => number} [hasard] injectable pour les tests
 * @returns {object|null} la question, ou `null` si la banque ne couvre pas la compétence
 */
export function piocherDansBanque(idCompetence, difficulte, dejaPosees = [], hasard = Math.random) {
  const disponibles = questionsDe(idCompetence, difficulte)
  if (disponibles.length === 0) return null

  // D'abord celles qu'on n'a pas encore vues ; si tout a été posé, on repart
  // du lot complet (une deuxième rencontre vaut mieux que pas de question).
  const neuves = disponibles.filter((q) => !dejaPosees.includes(cleQuestion(q)))
  const lot = neuves.length > 0 ? neuves : disponibles

  const question = lot[Math.floor(hasard() * lot.length)] ?? lot[0]

  // La question du fichier est partagée entre toutes les sessions : on en rend
  // une copie, enrichie de ce que le moteur attend (compétence, difficulté).
  return { ...question, competence: idCompetence, difficulte }
}

/**
 * Identité d'une question dans la banque, pour repérer les redites.
 * La consigne seule ne suffit pas (« Calcule. » est partout) : on y joint
 * l'énoncé affiché et la réponse attendue.
 */
export function cleQuestion(question) {
  if (!question) return ''
  return JSON.stringify([question.consigne, question.affichage, question.reponse])
}
