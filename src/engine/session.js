import { SCORE, pointsReponse, piecesReponse, scoreMaximum, medaillePour } from '../config/economie.js'

// Moteur d'une session de questions, indépendant de la matière et de l'affichage.
// Jamais punitif : une erreur donne un indice et un nouvel essai, sans perte de pièces.

/**
 * Crée une session.
 * @param {object} config
 * @param {'aventure'|'exercice'|'entrainement'|'test-blanc'} config.mode
 * @param {number} config.nombreQuestions
 * @param {object} [config.contexte] { monde, niveau, devoirId… } pour l'enregistrement du résultat
 */
export function creerSession({ mode, nombreQuestions, contexte = {} }) {
  return {
    mode,
    nombreQuestions,
    contexte,
    index: 0,
    score: 0,
    pieces: 0,
    combo: 1,
    // État de la question en cours
    essais: 0,
    indiceAffiche: false,
    // Historique : un enregistrement par question terminée
    historique: [],
    terminee: false,
  }
}

/** En test blanc et en défi, pas d'indice : l'enfant n'a qu'un essai, comme au vrai test
 *  ou pour que le défi reste équitable entre les deux camarades. */
export function autoriseIndice(session) {
  return session.mode !== 'test-blanc' && session.mode !== 'defi-aller' && session.mode !== 'defi-retour'
}

/**
 * Enregistre une tentative de réponse.
 * @returns {{ session, correcte, statut, points, pieces, montreIndice, questionTerminee }}
 */
export function repondre(session, question, reponseDonnee) {
  if (session.terminee) {
    return { session, correcte: false, statut: null, points: 0, pieces: 0, montreIndice: false, questionTerminee: false }
  }

  const correcte = verifier(question, reponseDonnee)
  const essais = session.essais + 1

  if (correcte) {
    const statut = session.indiceAffiche ? 'indice' : essais === 1 ? 'premier' : 'deuxieme'
    const points = pointsReponse(statut, session.combo, question.estBonus)
    const pieces = piecesReponse(statut)
    // Le combo ne monte que si la réponse est trouvée du premier coup.
    const nouveauCombo =
      statut === 'premier' ? Math.min(session.combo + 1, SCORE.comboMax) : 1

    // Les points de la question bonus du château ne comptent pas dans le score
    // qui détermine la médaille : ratée, elle ne doit jamais abaisser le
    // résultat. Réussie, elle ajoute ses points et ses pièces par-dessus.
    const suivante = {
      ...session,
      score: session.score + (question.estBonus ? 0 : points),
      pieces: session.pieces + pieces,
      combo: nouveauCombo,
      essais: 0,
      indiceAffiche: false,
      historique: [
        ...session.historique,
        { competence: question.competence, difficulte: question.difficulte, statut, points, pieces, estBonus: Boolean(question.estBonus) },
      ],
    }

    return { session: suivante, correcte: true, statut, points, pieces, montreIndice: false, questionTerminee: true }
  }

  // Réponse fausse : on casse le combo, on ne retire jamais de pièces.
  const peutRessayer = autoriseIndice(session) && essais < 3
  // L'indice n'apparaît qu'à la 3e faute, pour laisser l'enfant chercher par
  // elle-même sur les deux premiers essais.
  const montreIndice = peutRessayer && essais >= 2

  if (peutRessayer) {
    return {
      session: { ...session, combo: 1, essais, indiceAffiche: montreIndice },
      correcte: false,
      statut: null,
      points: 0,
      pieces: 0,
      montreIndice,
      questionTerminee: false,
    }
  }

  // Dernier essai épuisé (ou test blanc) : la question est ratée, on passe à la suite.
  const suivante = {
    ...session,
    combo: 1,
    essais: 0,
    indiceAffiche: false,
    historique: [
      ...session.historique,
      { competence: question.competence, difficulte: question.difficulte, statut: 'ratee', points: 0, pieces: 0, estBonus: Boolean(question.estBonus) },
    ],
  }

  return { session: suivante, correcte: false, statut: 'ratee', points: 0, pieces: 0, montreIndice: false, questionTerminee: true }
}

/**
 * Passe à la question suivante ; marque la session terminée si c'était la
 * dernière. En entraînement, les questions du devoir tournent en boucle sans
 * jamais s'arrêter : seule la croix (voir Question.jsx) met fin à la séance.
 */
export function avancer(session) {
  const index = session.index + 1
  if (session.mode === 'entrainement') return { ...session, index, terminee: false }
  return { ...session, index, terminee: index >= session.nombreQuestions }
}

/** Compare la réponse donnée à la réponse attendue, selon le type de saisie. */
export function verifier(question, reponseDonnee) {
  if (reponseDonnee === null || reponseDonnee === undefined || reponseDonnee === '') return false

  if (Array.isArray(question.reponse)) {
    if (!Array.isArray(reponseDonnee)) return false
    if (reponseDonnee.length !== question.reponse.length) return false
    return question.reponse.every((v, i) => Number(reponseDonnee[i]) === Number(v))
  }

  if (typeof question.reponse === 'number') {
    return Number(reponseDonnee) === question.reponse
  }

  return String(reponseDonnee).trim() === String(question.reponse).trim()
}

/** Bilan de fin de session. */
export function bilan(session) {
  // La question bonus du château ne compte ni dans le nombre de questions qui
  // déterminent la médaille, ni dans son score maximum : ratée, elle ne doit
  // jamais abaisser le résultat ; réussie, ses points s'ajoutent par-dessus
  // (voir `repondre`, qui ne les ajoute déjà pas à `session.score`).
  const nombreQuestionsNotees = session.historique.filter((e) => !e.estBonus).length || session.nombreQuestions
  const max = scoreMaximum(nombreQuestionsNotees)
  const sansMedaille =
    session.mode === 'exercice' ||
    session.mode === 'exercice-journalier' ||
    session.mode === 'entrainement' ||
    session.mode === 'defi-aller' ||
    session.mode === 'defi-retour'
  const medaille = sansMedaille ? null : medaillePour(session.score, nombreQuestionsNotees)
  const pointsBonus = session.historique.filter((e) => e.estBonus).reduce((s, e) => s + e.points, 0)
  const parCompetence = {}

  for (const entree of session.historique) {
    const c = (parCompetence[entree.competence] ??= { posees: 0, reussies: 0, premierCoup: 0 })
    c.posees += 1
    if (entree.statut !== 'ratee') c.reussies += 1
    if (entree.statut === 'premier') c.premierCoup += 1
  }

  return {
    score: session.score + pointsBonus,
    scoreMax: max,
    ratio: max === 0 ? 0 : session.score / max,
    medaille,
    pieces: session.pieces,
    pointsBonus,
    bonnesReponses: session.historique.filter((e) => e.statut !== 'ratee').length,
    premierCoup: session.historique.filter((e) => e.statut === 'premier').length,
    total: session.historique.length,
    parCompetence,
  }
}
