import { parmi, propositions } from '../maths/aleatoire.js'
import {
  CLASSES_MOTS,
  SYNONYMES_CONTRAIRES,
  MOTS_INVARIABLES,
  SONS_COMPLEXES,
  CONJUGAISON,
  TEXTES_COMPREHENSION,
} from './banques.js'

// Chaque générateur est une fonction `generate(difficulte, options) → question`.
// difficulte : 1 à 5, pioche dans la banque de la bonne difficulté (repli sur 3 si
// absente). Toutes les questions du Français sont en QCM.
//
// Format d'une question :
// { competence, difficulte, consigne, affichage, saisie: 'qcm', choix, reponse, indice, explication }

function banque(table, difficulte) {
  return table[difficulte] ?? table[3]
}

// ───────────────────────── 1. Classes de mots ─────────────────────────

/** Identifier la classe grammaticale d'un mot (nom, verbe, adjectif). */
export function identifierClasse(difficulte) {
  const item = parmi(banque(CLASSES_MOTS, difficulte))
  const choix = propositions(item.classe, ['nom', 'verbe', 'adjectif'].filter((c) => c !== item.classe), 3)

  return {
    competence: 'classes-mots',
    difficulte,
    consigne: `Le mot « ${item.mot} » est-il un nom, un verbe ou un adjectif ?`,
    affichage: { type: 'mot', valeur: item.mot },
    saisie: 'qcm',
    choix,
    reponse: item.classe,
    indice: `Pose-toi la question : peut-on dire « un ${item.mot} » (nom), « il ${item.mot} » (verbe) ou « c'est ${item.mot} » (adjectif) ?`,
    explication: `« ${item.mot} » est un ${item.classe}.`,
  }
}

/** Trouver le synonyme ou le contraire d'un mot. */
export function synonymeOuContraire(difficulte) {
  const item = parmi(banque(SYNONYMES_CONTRAIRES, difficulte))
  const choix = propositions(item.reponse, item.leurres, 4)
  const consigneType = item.type === 'synonyme' ? 'Quel mot veut dire la même chose que' : 'Quel mot veut dire le contraire de'

  return {
    competence: 'classes-mots',
    difficulte,
    consigne: `${consigneType} « ${item.mot} » ?`,
    affichage: { type: 'mot', valeur: item.mot },
    saisie: 'qcm',
    choix,
    reponse: item.reponse,
    indice:
      item.type === 'synonyme'
        ? `Cherche un mot qui a presque le même sens que « ${item.mot} ».`
        : `Cherche un mot qui veut dire l'inverse de « ${item.mot} ».`,
    explication:
      item.type === 'synonyme'
        ? `« ${item.reponse} » veut dire presque la même chose que « ${item.mot} ».`
        : `« ${item.reponse} » est le contraire de « ${item.mot} ».`,
  }
}

// ───────────────────────── 2. Lecture et compréhension ─────────────────────────

/** Lire un court texte et répondre à une question simple. */
export function comprehensionTexte(difficulte) {
  const item = parmi(banque(TEXTES_COMPREHENSION, difficulte))
  const choix = propositions(item.correct, item.leurres, 4)

  return {
    competence: 'lecture-comprehension',
    difficulte,
    consigne: item.question,
    affichage: { type: 'texte', lignes: item.lignes },
    saisie: 'qcm',
    choix,
    reponse: item.correct,
    indice: 'Relis le texte et cherche la phrase qui répond à la question.',
    explication: `La réponse se trouve dans le texte : « ${item.correct} ».`,
  }
}

/** Alias volontaire : au démarrage, une seule banque de textes sert les deux
 * générateurs de la compétence pour varier la présentation (même format,
 * tiré depuis la même banque) sans dupliquer le contenu pédagogique. */
export function comprehensionPhrase(difficulte) {
  return comprehensionTexte(difficulte)
}

// ───────────────────────── 3. Orthographe des mots ─────────────────────────

/** Reconnaître le mot correctement écrit parmi un mot et son leurre. */
export function motBienEcrit(difficulte) {
  const table = Math.random() < 0.5 ? MOTS_INVARIABLES : SONS_COMPLEXES
  const item = parmi(banque(table, difficulte))
  const choix = propositions(item.correct, [item.leurre], 2)

  return {
    competence: 'orthographe-mots',
    difficulte,
    consigne: 'Quel mot est bien écrit ?',
    affichage: { type: 'mot', valeur: `${item.correct} / ${item.leurre}` },
    saisie: 'qcm',
    choix,
    reponse: item.correct,
    indice: 'Lis les deux mots à voix haute et regarde bien chaque lettre.',
    explication: `Le mot bien écrit est « ${item.correct} ».`,
  }
}

/** Compléter un mot invariable dans une phrase simple. */
export function completerMot(difficulte) {
  const item = parmi(banque(MOTS_INVARIABLES, difficulte))
  const choix = propositions(item.correct, [item.leurre], 2)

  return {
    competence: 'orthographe-mots',
    difficulte,
    consigne: `Comment s'écrit ce mot invariable ?`,
    affichage: { type: 'mot', valeur: item.correct.toUpperCase() },
    saisie: 'qcm',
    choix,
    reponse: item.correct,
    indice: `C'est un mot invariable : il s'écrit toujours de la même façon. Essaie de l'écrire dans ta tête.`,
    explication: `Ce mot s'écrit « ${item.correct} ».`,
  }
}

// ───────────────────────── 4. Conjugaison au présent ─────────────────────────

/** Choisir la bonne forme conjuguée d'un verbe au présent. */
export function accorderVerbe(difficulte) {
  const item = parmi(banque(CONJUGAISON, difficulte))
  const choix = propositions(item.correct, item.leurres, 4)

  return {
    competence: 'conjugaison-present',
    difficulte,
    consigne: 'Complète la phrase avec le bon verbe :',
    affichage: { type: 'mot', valeur: item.phrase },
    saisie: 'qcm',
    choix,
    reponse: item.correct,
    indice: 'Regarde qui fait l\'action (je, tu, il, nous, vous, ils) pour choisir la bonne terminaison.',
    explication: `La phrase complète est : « ${item.phrase.replace('___', item.correct)} »`,
  }
}
