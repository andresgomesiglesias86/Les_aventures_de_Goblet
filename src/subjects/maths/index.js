import * as g from './generateurs.js'
import { parmi } from './aleatoire.js'

// Module matière « Maths ». Pour ajouter une matière : créer un dossier frère
// qui exporte le même contrat ({ id, nom, competences, mondes, genererQuestion }).

export const id = 'maths'
export const nom = 'Maths'

/**
 * Catalogue des compétences. Chaque compétence = un ou plusieurs générateurs
 * `generate(difficulte, options) → question`.
 *
 * Champs optionnels :
 * - `options`   : forcé au générateur (ex. `{ pas: 5 }`), c'est ce qui permet de
 *                 séparer « de 5 en 5 » de « de 10 en 10 » avec un seul générateur.
 * - `titres`    : titres de niveaux pour l'aventure ; à défaut « Niveau N ».
 * - `prerequis` : compétences à travailler avant, pour l'ordre des mondes.
 */
export const competences = {
  'suite-numerique': {
    id: 'suite-numerique',
    nom: 'Suite numérique',
    nomCourt: 'Suite jusqu’à 100',
    description: 'Compter jusqu’à 100, nombre avant / nombre après',
    generateurs: [g.avantApres, g.suiteATrous, g.droiteNumerique],
    prerequis: [],
    titres: [
      'Les premiers pas',
      'Nombre avant, nombre après',
      'La suite des nombres',
      'Sur la ligne des nombres',
      'Jusqu’à cinquante',
      'Les trous dans la suite',
      'Les passages de dizaine',
      'Jusqu’à cent',
      'La grande suite',
    ],
  },
  'dizaines-unites': {
    id: 'dizaines-unites',
    nom: 'Dizaines et unités',
    nomCourt: 'Dizaines',
    description: 'Dénombrer par paquets de 10, unités et dizaines',
    generateurs: [g.compterBlocs, g.compterBlocsQcm, g.decomposer],
    prerequis: ['suite-numerique'],
    titres: [
      'Les paquets de dix',
      'Compter les barres',
      'Dizaines et unités',
      'Décomposer un nombre',
      'Dizaines mélangées',
      'Tout jusqu’à cent',
    ],
  },
  'mot-nombre': {
    id: 'mot-nombre',
    nom: 'Du mot au nombre',
    nomCourt: 'Mots-nombres',
    description: 'Passer du nombre écrit en lettres à l’écriture chiffrée',
    generateurs: [g.motVersChiffre, g.chiffreVersMot],
    prerequis: ['dizaines-unites'],
    titres: ['Du mot au nombre', 'Septante et nonante', 'Lire les grands nombres', 'La forêt profonde'],
  },
  comparaison: {
    id: 'comparaison',
    nom: 'Comparer et ranger',
    nomCourt: 'Comparaisons',
    description: 'Les signes <, > et =, ranger, encadrer, intercaler',
    generateurs: [g.comparer, g.ranger, g.encadrerIntercaler],
    prerequis: ['suite-numerique'],
    titres: [
      'Plus grand ou plus petit',
      'Les signes < et >',
      'Ranger trois nombres',
      'Du plus petit au plus grand',
      'Du plus grand au plus petit',
      'Encadrer un nombre',
      'Intercaler',
      'Les nombres qui se ressemblent',
      'Jusqu’au sommet',
      'Le grand défi',
    ],
  },
  'bonds-2': {
    id: 'bonds-2',
    nom: 'Compter de 2 en 2',
    nomCourt: 'De 2 en 2',
    description: 'Avancer de deux en deux',
    generateurs: [g.bonds, g.bondsArriere],
    options: { pas: 2 },
    prerequis: ['suite-numerique'],
    titres: ['De deux en deux', 'Plus loin de deux en deux', 'Les trous au milieu'],
  },
  'bonds-5': {
    id: 'bonds-5',
    nom: 'Compter de 5 en 5',
    nomCourt: 'De 5 en 5',
    description: 'Avancer de cinq en cinq',
    generateurs: [g.bonds, g.bondsArriere],
    options: { pas: 5 },
    prerequis: ['suite-numerique'],
    titres: ['De cinq en cinq', 'Plus loin de cinq en cinq', 'Les grands bonds'],
  },
  'bonds-10': {
    id: 'bonds-10',
    nom: 'Compter de 10 en 10',
    nomCourt: 'De 10 en 10',
    description: 'Avancer de dix en dix',
    generateurs: [g.bonds, g.bondsArriere],
    options: { pas: 10 },
    prerequis: ['dizaines-unites'],
    titres: ['De dix en dix', 'Les bonds de dix', 'Jusqu’à cent'],
  },
  addition: {
    id: 'addition',
    nom: 'Additions',
    nomCourt: 'Additions',
    description: 'Additionner jusqu’à 100',
    generateurs: [g.calcul, g.probleme],
    options: { operation: 'addition' },
    prerequis: ['dizaines-unites'],
    titres: [
      'Petites additions',
      'Ajouter des dizaines',
      'Passer la dizaine',
      'Additions jusqu’à cinquante',
      'Jusqu’à cent',
    ],
  },
  soustraction: {
    id: 'soustraction',
    nom: 'Soustractions',
    nomCourt: 'Soustractions',
    description: 'Soustraire jusqu’à 100',
    generateurs: [g.calcul, g.probleme],
    options: { operation: 'soustraction' },
    prerequis: ['addition'],
    titres: [
      'Petites soustractions',
      'Enlever des dizaines',
      'Reculer en passant la dizaine',
      'Soustractions jusqu’à cinquante',
      'Le grand calcul',
    ],
  },
}

export const listeCompetences = Object.values(competences)

/**
 * Les 7 mondes de l'aventure, fixes et toujours traversés dans cet ordre
 * (campagne → forêt → village → ville → plage → désert → montagne). Chaque
 * monde : 6 niveaux + un château. `difficulteBase` donne la difficulté du
 * niveau 1 ; elle monte jusqu'à `difficulteMax` au niveau 6. `decor` pilote le
 * thème visuel (voir `components/DecorAventure.jsx`), découplé de `id` pour
 * rester stable si l'id change.
 */
export const mondes = [
  {
    id: 'campagne',
    numero: 1,
    nom: 'Campagne des Nombres',
    sousTitre: 'Les nombres se sont éparpillés dans les champs, aide-moi à retrouver leur chemin !',
    competences: ['suite-numerique'],
    couleur: '#BFE3A8',
    decor: 'campagne',
    difficulteBase: 1,
    difficulteMax: 2,
    titresNiveaux: [
      'Les premiers pas',
      'Nombre avant, nombre après',
      'La suite des nombres',
      'Sur la ligne des nombres',
      'Les trous dans la suite',
      'Les passages de dizaine',
    ],
  },
  {
    id: 'foret',
    numero: 2,
    nom: 'Forêt des Dizaines',
    sousTitre: 'Dans cette forêt, les nombres se cachent par paquets de dix. Trouvons-les tous !',
    competences: ['dizaines-unites'],
    couleur: '#A9D893',
    decor: 'foret',
    difficulteBase: 1,
    difficulteMax: 3,
    titresNiveaux: [
      'Les paquets de dix',
      'Compter les barres',
      'Dizaines et unités',
      'Décomposer un nombre',
      'Dizaines mélangées',
      'Tout jusqu’à cent',
    ],
  },
  {
    id: 'village',
    numero: 3,
    nom: 'Village des Mots-Nombres',
    sousTitre: 'Ici, les nombres se racontent en mots. Sauras-tu les reconnaître ?',
    competences: ['mot-nombre'],
    couleur: '#FFD8BF',
    decor: 'village',
    difficulteBase: 2,
    difficulteMax: 4,
    titresNiveaux: [
      'Du mot au nombre',
      'Septante et nonante',
      'Lire les grands nombres',
      'Écrire les grands nombres',
      'Les mots qui se ressemblent',
      'La forêt profonde',
    ],
  },
  {
    id: 'ville',
    numero: 4,
    nom: 'Ville des Comparaisons',
    sousTitre: 'Dans la grande ville, il faut savoir qui est le plus grand pour avancer. Prêt·e ?',
    competences: ['comparaison'],
    couleur: '#CFE9FA',
    decor: 'ville',
    difficulteBase: 2,
    difficulteMax: 4,
    titresNiveaux: [
      'Plus grand ou plus petit',
      'Les signes < et >',
      'Ranger trois nombres',
      'Encadrer un nombre',
      'Intercaler',
      'Le grand défi',
    ],
  },
  {
    id: 'plage',
    numero: 5,
    nom: 'Plage des Bonds',
    sousTitre: 'Les vagues avancent par bonds. Saute avec moi de 2 en 2, de 5 en 5, de 10 en 10 !',
    competences: ['bonds-10', 'bonds-2', 'bonds-5'],
    couleur: '#9FD3E8',
    decor: 'plage',
    difficulteBase: 2,
    difficulteMax: 5,
    titresNiveaux: [
      'De dix en dix',
      'De deux en deux',
      'De cinq en cinq',
      'Les bonds mélangés',
      'Les trous au milieu',
      'Les vagues du large',
    ],
  },
  {
    id: 'desert',
    numero: 6,
    nom: 'Désert des Additions',
    sousTitre: 'Sous le soleil du désert, il faut additionner vite pour trouver l’oasis !',
    competences: ['addition'],
    couleur: '#FFE49A',
    decor: 'desert',
    difficulteBase: 3,
    difficulteMax: 5,
    titresNiveaux: [
      'Petites additions',
      'Ajouter des dizaines',
      'Passer la dizaine',
      'Additions jusqu’à cinquante',
      'Les grandes additions',
      'Jusqu’à cent',
    ],
  },
  {
    id: 'montagne',
    numero: 7,
    nom: 'Montagne des Calculs',
    sousTitre: 'Tout là-haut sur la montagne, la princesse attend. Calculons vite pour la rejoindre !',
    competences: ['soustraction'],
    couleur: '#DCCFF7',
    decor: 'montagne',
    difficulteBase: 3,
    difficulteMax: 5,
    titresNiveaux: [
      'Petites soustractions',
      'Enlever des dizaines',
      'Reculer en passant la dizaine',
      'Soustractions jusqu’à cinquante',
      'Les grandes soustractions',
      'Le grand calcul',
    ],
  },
]

/**
 * Génère une question pour une compétence donnée.
 * @param {string} idCompetence
 * @param {number} difficulte 1 à 5
 * @param {{ huitante?: boolean }} options
 */
export function genererQuestion(idCompetence, difficulte, options = {}) {
  const competence = competences[idCompetence]
  if (!competence) throw new Error(`Compétence inconnue : ${idCompetence}`)
  const generateur = parmi(competence.generateurs)
  // Les options de la compétence (pas des bonds, opération du calcul) priment sur
  // celles de l'appelant : c'est ce qui garantit que `bonds-5` ne sorte que des bonds de 5.
  const question = generateur(difficulte, { ...options, ...(competence.options ?? {}) })
  return { ...question, competence: idCompetence }
}

export default { id, nom, competences, listeCompetences, mondes, genererQuestion }
