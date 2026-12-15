import { useStore, TOUTES_MATIERES } from '../state/store.js'
import { genererQuestion } from '../engine/serie.js'

/**
 * Remplace la question en cours par une question du même sujet, avec le type
 * de saisie voulu (pavé, QCM, rangement…). Les séries sont tirées au hasard au
 * démarrage : c'est le moyen sûr, pour un test d'écran, d'avoir la saisie qu'il
 * veut vérifier. Renvoie la question posée, ou `null` si le sujet n'en donne pas.
 */
export function questionDeSaisie(saisie) {
  const { session, serie } = useStore.getState()
  const { competences } = session.contexte
  const id = competences[session.index % competences.length]
  const matiere = Object.values(TOUTES_MATIERES).find((m) => m.competences[id])
  const competence = matiere.competences[id]

  for (let essai = 0; essai < 500; essai += 1) {
    const question = genererQuestion(competence, (essai % 5) + 1)
    if (question.saisie !== saisie) continue
    const nouvelle = [...serie]
    nouvelle[session.index] = question
    useStore.setState({ serie: nouvelle, question })
    return question
  }
  return null
}
