import { questionsDe, questionsDuNiveau } from '../data/fiches.js'

// Tirage d'une question dans la banque de `fiches.json`.
//
// Chaque question est tirée au hasard. Deux précautions pour que le hasard se
// VOIE, au lieu de ressembler à une liste qui se répète :
//
//   - on pioche dans un lot assez large. Un seul palier ne contient parfois que
//     5 questions, alors qu'une session en pose 10 : quand un niveau est choisi
//     par la joueuse, on rassemble les paliers voisins (voir `questionsDuNiveau`).
//   - on évite de reposer une question déjà vue dans la session, tant qu'il en
//     reste des neuves. Sans cela, le hasard ramène vite deux fois la même.

/**
 * Choisit une question au hasard dans la banque.
 *
 * @param {string} idCompetence
 * @param {number} difficulte palier 1 à 5 (difficulté réelle de la question)
 * @param {string[]} dejaPosees clés des questions déjà posées dans la session
 * @param {object} [options]
 * @param {1|2|3} [options.niveau] niveau choisi par la joueuse : élargit le tirage
 * @param {() => number} [options.hasard] injectable pour les tests
 * @returns {object|null} la question, ou `null` si la banque ne couvre pas la compétence
 */
export function piocherDansBanque(idCompetence, difficulte, dejaPosees = [], options = {}) {
  const { niveau, hasard = Math.random } = options

  // Avec un niveau choisi, on tire dans tous ses paliers ; sinon dans le seul
  // palier que la maîtrise de l'enfant désigne.
  const disponibles = niveau
    ? questionsDuNiveau(idCompetence, niveau)
    : questionsDe(idCompetence, difficulte)
  if (disponibles.length === 0) return null

  // D'abord celles qu'on n'a pas encore vues ; si tout a été posé, on repart
  // du lot complet (une deuxième rencontre vaut mieux que pas de question).
  const neuves = disponibles.filter((q) => !dejaPosees.includes(cleQuestion(q)))
  const lot = neuves.length > 0 ? neuves : disponibles

  const question = lot[Math.floor(hasard() * lot.length)] ?? lot[0]

  // La question du fichier est partagée entre toutes les sessions : on en rend
  // une copie, enrichie de ce que le moteur attend (compétence, difficulté).
  // La difficulté affichée est celle de la question tirée, pas celle demandée.
  return { ...question, competence: idCompetence, difficulte: question.difficulte ?? difficulte }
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
