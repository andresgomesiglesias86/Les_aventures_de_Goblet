import { genererQuestion as genererQuestionDeCompetence } from '../../engine/serie.js'
import * as g from './generateurs.js'

// Module matière « Musique ». Suit le même contrat que `subjects/maths/index.js`
// et `subjects/francais/index.js` : { id, nom, competences, listeCompetences, mondes, genererQuestion }.
// Pas d'Aventure pour Musique : `mondes` reste vide, ce sujet ne sert que pour
// l'Exercice (menu « Autre ») et les devoirs/tests qui lui sont rattachés.

export const id = 'musique'
export const nom = 'Musique'

/**
 * Catalogue des compétences. Chaque compétence = un ou plusieurs générateurs
 * `generate(difficulte) → question`. Toutes les questions de Musique sont en QCM.
 */
export const competences = {
  'instruments-musique': {
    id: 'instruments-musique',
    nom: 'Les instruments de musique',
    nomCourt: 'Instruments',
    description: 'Reconnaître le nom des instruments de musique',
    generateurs: [g.reconnaitreInstrument],
    prerequis: [],
    titres: ['Les instruments'],
  },
  'familles-instruments': {
    id: 'familles-instruments',
    nom: 'Les familles d’instruments',
    nomCourt: 'Familles d’instruments',
    description: 'Classer un instrument dans sa famille : percussion, cordes ou vent',
    generateurs: [g.identifierFamille],
    prerequis: ['instruments-musique'],
    titres: ['Les familles d’instruments'],
  },
}

export const listeCompetences = Object.values(competences)

// Pas d'Aventure pour Musique (voir en-tête du fichier).
export const mondes = []

/**
 * Génère une question pour une compétence donnée (voir `engine/serie.js`).
 * @param {string} idCompetence
 * @param {number} difficulte 1 à 5
 * @param {{ huitante?: boolean }} [options]
 */
export function genererQuestion(idCompetence, difficulte, options = {}) {
  const competence = competences[idCompetence]
  if (!competence) throw new Error(`Compétence inconnue : ${idCompetence}`)
  return genererQuestionDeCompetence(competence, difficulte, options)
}

export default { id, nom, competences, listeCompetences, mondes, genererQuestion }
