import { genererQuestion as genererQuestionDeCompetence } from '../../engine/serie.js'
import * as g from './generateurs.js'

// Module matière « Français ». Suit le même contrat que `subjects/maths/index.js` :
// { id, nom, competences, listeCompetences, mondes, genererQuestion }.

export const id = 'francais'
export const nom = 'Français'

/**
 * Catalogue des compétences. Chaque compétence = un ou plusieurs générateurs
 * `generate(difficulte) → question`. Toutes les questions du Français sont en QCM.
 */
export const competences = {
  'classes-mots': {
    id: 'classes-mots',
    nom: 'Nom, verbe, adjectif',
    nomCourt: 'Classes de mots',
    description: 'Reconnaître un nom, un verbe ou un adjectif ; synonymes et contraires simples',
    generateurs: [g.identifierClasse, g.synonymeOuContraire],
    prerequis: [],
    titres: [
      'Nom, verbe ou adjectif ?',
      'Les mots qui se ressemblent',
      'Synonymes faciles',
      'Contraires faciles',
      'Mélange de mots',
      'Le grand classement',
    ],
  },
  'lecture-comprehension': {
    id: 'lecture-comprehension',
    nom: 'Lecture et compréhension',
    nomCourt: 'Compréhension',
    description: 'Lire une courte phrase ou un petit texte, répondre à une question simple',
    generateurs: [g.comprehensionPhrase, g.comprehensionTexte],
    prerequis: ['classes-mots'],
    titres: [
      'Les premières phrases',
      'Lire et comprendre',
      'Qui, quoi, où ?',
      'Les petites histoires',
      'Lire plus loin',
      'Le grand texte',
    ],
  },
  'orthographe-mots': {
    id: 'orthographe-mots',
    nom: 'Orthographe des mots',
    nomCourt: 'Orthographe',
    description: 'Mots invariables et sons complexes (on/om, an/am, in/im…)',
    generateurs: [g.motBienEcrit, g.completerMot],
    prerequis: ['classes-mots'],
    titres: [
      'Les petits mots',
      'Bien écrit ou pas ?',
      'Les sons qui se cachent',
      'Les mots invariables',
      'Les mots qui piègent',
      'Le grand dictionnaire',
    ],
  },
  'conjugaison-present': {
    id: 'conjugaison-present',
    nom: 'Conjugaison au présent',
    nomCourt: 'Conjugaison',
    description: 'Être, avoir, aller et les verbes en -er au présent',
    generateurs: [g.accorderVerbe],
    prerequis: ['classes-mots'],
    titres: [
      'Je suis, tu as, il va',
      'Les verbes au présent',
      'Nous et vous',
      'Ils et elles',
      'Les verbes en -er',
      'Le grand défi des verbes',
    ],
  },
}

export const listeCompetences = Object.values(competences)

/**
 * Les 5 mondes de l'aventure Français (campagne → forêt → ville → plage →
 * montagne), réutilisant les décors déjà existants de `DecorAventure.jsx`.
 * Chaque monde : 6 niveaux + un château. Les 4 premiers mondes portent chacun
 * une compétence ; le dernier les mélange, comme révision avant le château.
 */
export const mondes = [
  {
    id: 'campagne',
    numero: 1,
    nom: 'Campagne des Mots',
    sousTitre: 'Les mots se sont mélangés dans les champs : noms, verbes et adjectifs. Range-les !',
    competences: ['classes-mots'],
    couleur: '#BFE3A8',
    decor: 'campagne',
    difficulteBase: 1,
    difficulteMax: 2,
    titresNiveaux: [
      'Nom, verbe ou adjectif ?',
      'Les mots qui se ressemblent',
      'Synonymes faciles',
      'Contraires faciles',
      'Mélange de mots',
      'Le grand classement',
    ],
  },
  {
    id: 'foret',
    numero: 2,
    nom: 'Forêt des Histoires',
    sousTitre: 'Dans cette forêt, chaque arbre cache une petite histoire. Lis bien pour avancer !',
    competences: ['lecture-comprehension'],
    couleur: '#A9D893',
    decor: 'foret',
    difficulteBase: 1,
    difficulteMax: 3,
    titresNiveaux: [
      'Les premières phrases',
      'Lire et comprendre',
      'Qui, quoi, où ?',
      'Les petites histoires',
      'Lire plus loin',
      'Le grand texte',
    ],
  },
  {
    id: 'ville',
    numero: 3,
    nom: 'Ville de l’Orthographe',
    sousTitre: 'Dans la grande ville, chaque mot doit être bien écrit pour ouvrir les portes.',
    competences: ['orthographe-mots'],
    couleur: '#CFE9FA',
    decor: 'ville',
    difficulteBase: 2,
    difficulteMax: 4,
    titresNiveaux: [
      'Les petits mots',
      'Bien écrit ou pas ?',
      'Les sons qui se cachent',
      'Les mots invariables',
      'Les mots qui piègent',
      'Le grand dictionnaire',
    ],
  },
  {
    id: 'plage',
    numero: 4,
    nom: 'Plage des Verbes',
    sousTitre: 'Les vagues apportent des verbes à conjuguer. Je suis, tu as, il va…',
    competences: ['conjugaison-present'],
    couleur: '#9FD3E8',
    decor: 'plage',
    difficulteBase: 2,
    difficulteMax: 4,
    titresNiveaux: [
      'Je suis, tu as, il va',
      'Les verbes au présent',
      'Nous et vous',
      'Ils et elles',
      'Les verbes en -er',
      'Le grand défi des verbes',
    ],
  },
  {
    id: 'montagne',
    numero: 5,
    nom: 'Montagne du Grand Défi',
    sousTitre: 'Tout là-haut, la princesse attend : mélange de mots, lecture, orthographe et verbes !',
    competences: ['classes-mots', 'lecture-comprehension', 'orthographe-mots', 'conjugaison-present'],
    couleur: '#DCCFF7',
    decor: 'montagne',
    difficulteBase: 3,
    difficulteMax: 5,
    titresNiveaux: [
      'Un peu de tout',
      'Encore un mélange',
      'Les mots et les phrases',
      'Les verbes et les mots',
      'Presque au sommet',
      'Le grand défi',
    ],
  },
]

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
