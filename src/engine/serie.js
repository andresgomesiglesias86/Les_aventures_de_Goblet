import { parmi } from '../subjects/maths/aleatoire.js'

// Génération des questions à la volée.
//
// Chaque compétence (dans `subjects/<matière>/index.js`) porte une liste de
// générateurs `generate(difficulte, options) → question`. Ce module en tire
// une question, ou une série entière sans doublon : c'est la seule source de
// questions de l'app (écran de jeu comme fiches à imprimer). Rien n'est stocké :
// chaque série est neuve, éphémère et aléatoire.

/** Combien de tirages on tente à une difficulté avant d'élargir aux voisines. */
const TIRAGES_PAR_DIFFICULTE = 40

/**
 * Une question pour une compétence.
 * @param {object} competence { id, generateurs, options? }
 * @param {number} difficulte 1 à 5
 * @param {object} [options] { huitante } ; les `options` de la compétence priment
 *   (c'est ce qui garantit que `bonds-5` ne sorte que des bonds de 5).
 */
export function genererQuestion(competence, difficulte, options = {}) {
  const generateur = parmi(competence.generateurs)
  const question = generateur(difficulte, { ...options, ...(competence.options ?? {}) })
  return { ...question, competence: competence.id, difficulte }
}

/**
 * Identité d'une question, pour repérer les redites. La consigne seule ne
 * suffit pas (« Calcule : » est partout) : on y joint l'énoncé affiché et la
 * réponse attendue. L'ordre des choix d'un QCM n'en fait pas partie.
 */
export function cleQuestion(question) {
  if (!question) return ''
  return JSON.stringify([question.consigne, question.affichage, question.reponse])
}

/** Difficultés à essayer, de la voulue vers les plus éloignées (la plus facile d'abord à écart égal). */
function difficultesAutour(difficulte) {
  const voulue = Math.max(1, Math.min(5, Math.round(difficulte) || 1))
  const ordre = [voulue]
  for (let ecart = 1; ecart <= 4; ecart += 1) {
    for (const d of [voulue - ecart, voulue + ecart]) if (d >= 1 && d <= 5) ordre.push(d)
  }
  return ordre
}

/**
 * Une question neuve (absente de `vues`). Élargit aux difficultés voisines si
 * la difficulté voulue est épuisée ; en tout dernier recours, accepte une
 * redite plutôt que de ne rien poser.
 */
export function genererQuestionNeuve(competence, difficulte, options, vues) {
  for (const d of difficultesAutour(difficulte)) {
    for (let essai = 0; essai < TIRAGES_PAR_DIFFICULTE; essai += 1) {
      const question = genererQuestion(competence, d, options)
      if (!vues.has(cleQuestion(question))) return question
    }
  }
  return genererQuestion(competence, difficulte, options)
}

/**
 * Une série complète, sans deux fois la même question.
 *
 * @param {object} config
 * @param {object[]} config.competences compétences de la série, prises en tourniquet
 * @param {number} config.nombre nombre de questions
 * @param {(competence: object, rang: number) => number} config.difficulteDe
 *   difficulté (1 à 5) de la question au rang donné
 * @param {object} [config.options] options passées aux générateurs ({ huitante })
 * @param {number} [config.debut] rang de la première question (pour regénérer
 *   la fin d'une série : le tourniquet des compétences reste le même)
 * @param {string[]} [config.exclues] clés de questions à ne pas reposer
 * @returns {object[]} les questions, dans l'ordre
 */
export function genererSerie({ competences, nombre, difficulteDe, options = {}, debut = 0, exclues = [] }) {
  if (!competences?.length || nombre <= 0) return []
  const vues = new Set(exclues)
  const serie = []
  for (let i = 0; i < nombre; i += 1) {
    const rang = debut + i
    const competence = competences[rang % competences.length]
    const question = genererQuestionNeuve(competence, difficulteDe(competence, rang), options, vues)
    vues.add(cleQuestion(question))
    serie.push(question)
  }
  return serie
}
