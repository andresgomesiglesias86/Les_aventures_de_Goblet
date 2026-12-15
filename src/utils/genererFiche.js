// Fiches d'exercices à imprimer, générées à la volée à partir des mêmes
// générateurs que l'écran de jeu (voir `engine/serie.js`). Chaque appel tire de
// nouveaux exercices : une fiche n'est jamais deux fois la même.
//
// On produit la forme de page attendue par `impressionFiches.js` et par
// `BlocExercices` ({ niveau, titre, consigne, blocs }), pour réutiliser telles
// quelles l'impression PDF/papier et l'aperçu à l'écran.

import { NOMS_NIVEAUX, PALIERS_DU_NIVEAU } from '../config/niveaux.js'
import { genererQuestion } from '../engine/serie.js'
import { parmi } from '../subjects/maths/aleatoire.js'
import { hauteurEstimee, HAUTEUR_UTILE_A4 } from './impressionFiches.js'

/**
 * Combien de tirages au maximum pour remplir une page A4. On s'arrête avant,
 * dès que `hauteurEstimee` approche la limite : ce n'est qu'un filet.
 */
const TIRAGES_PAR_FICHE = 300

/** Nombre d'exercices au plus sur une page. */
const EXERCICES_PAR_FICHE = 60

/** Marge sous la hauteur utile : un énoncé de trop ne doit jamais faire déborder la page. */
const MARGE_SECURITE = 15

/** Affichages qui n'ont pas d'équivalent sur papier (son, dessin, droite à toucher). */
const SANS_PAPIER = new Set(['dictee', 'objets', 'droite'])

/** Les choix d'un QCM, à entourer sur la feuille. */
function avecChoix(texte, question) {
  return question.choix?.length ? `${texte}   ( ${question.choix.join('  /  ')} )` : texte
}

/**
 * Convertit une question de générateur (format écran) en énoncé imprimable,
 * ou `null` si elle n'a pas de sens sur papier. Les suites partent en lignes
 * à trous, les calculs et comparaisons en blocs « calculs », le reste en
 * énoncés de texte (avec les choix à entourer pour un QCM).
 */
export function enonceImprimable(question) {
  const { affichage = {}, consigne, saisie } = question
  const type = affichage.type

  if (SANS_PAPIER.has(type)) return null
  // Un instrument n'est imprimable que si la consigne le nomme (sinon il faut le dessin).
  if (type === 'instrument' && !consigne.includes(affichage.valeur)) return null

  if (type === 'suite') return { bloc: 'lignes', valeur: affichage.cases }
  if (type === 'calcul') {
    return { bloc: 'calculs', valeur: `${affichage.gauche} ${affichage.operateur} ${affichage.droite} =` }
  }
  if (type === 'comparaison') return { bloc: 'calculs', valeur: `${affichage.gauche} …… ${affichage.droite}` }
  if (type === 'intercaler') return { bloc: 'texte', valeur: `${affichage.gauche} < …… < ${affichage.droite}` }
  if (type === 'rangement') return { bloc: 'texte', valeur: `${consigne} ${affichage.nombres.join(' — ')} → ……` }
  if (type === 'blocs') {
    const { dizaines: d, unites: u } = affichage
    return { bloc: 'texte', valeur: `${d} dizaine${d > 1 ? 's' : ''} et ${u} unité${u > 1 ? 's' : ''} = ……` }
  }

  if (saisie === 'selection') {
    const texte = consigne.replace(/^Touche/, 'Entoure')
    return { bloc: 'texte', valeur: `${texte}  ${question.choix.join('   ')}` }
  }

  if (saisie === 'qcm') {
    let texte = consigne
    if (type === 'texte') texte = `${affichage.lignes.join(' ')} — ${consigne}`
    // Le mot affiché n'est repris que s'il apporte quelque chose (« Il ___ au parc. ») :
    // pas s'il est déjà dans la consigne, ni s'il ne fait que lister les choix.
    else if ((type === 'mot' || type === 'nombre') && !consigne.includes(String(affichage.valeur))) {
      if (!String(affichage.valeur).includes(' / ')) texte = `${consigne} ${affichage.valeur}`
    }
    return { bloc: 'texte', valeur: avecChoix(texte, question) }
  }

  // Saisie au pavé : la réponse s'écrit sur les pointillés.
  if (type === 'nombre') {
    const texte = consigne.includes(String(affichage.valeur)) ? consigne : `${consigne} ${affichage.valeur}`
    return { bloc: 'texte', valeur: `${texte} → ……` }
  }
  if (type === 'mot') return { bloc: 'texte', valeur: `${affichage.valeur} = ……` }

  return { bloc: 'texte', valeur: `${consigne} ……` }
}

function blocLignes(valeurs) {
  return { type: 'lignes', intitule: 'Écris le nombre qui manque.', lignes: valeurs }
}

function blocCalculs(valeurs) {
  return { type: 'calculs', intitule: 'Calcule ou complète.', operations: valeurs }
}

function blocTexte(valeurs) {
  const avecChoixAEntourer = valeurs.some((v) => v.includes('  /  '))
  return {
    type: 'texte',
    intitule: avecChoixAEntourer ? 'Réponds, ou entoure la bonne réponse.' : 'Réponds.',
    enonces: valeurs,
  }
}

/** Assemble les blocs non vides, dans un ordre stable. */
function assemblerBlocs(parType) {
  const blocs = []
  if (parType.lignes.length > 0) blocs.push(blocLignes(parType.lignes))
  if (parType.calculs.length > 0) blocs.push(blocCalculs(parType.calculs))
  if (parType.texte.length > 0) blocs.push(blocTexte(parType.texte))
  return blocs
}

/**
 * Tire des questions et les range par type de bloc, jusqu'à ce que la page
 * approche la hauteur utile d'une A4. Les questions sans support papier sont
 * écartées, et un même énoncé n'apparaît jamais deux fois sur la page.
 *
 * @param {() => object} tirerQuestion donne la prochaine question
 */
function remplirPage(tirerQuestion) {
  const parType = { lignes: [], calculs: [], texte: [] }
  const vus = new Set()
  let total = 0

  for (let i = 0; i < TIRAGES_PAR_FICHE && total < EXERCICES_PAR_FICHE; i += 1) {
    const enonce = enonceImprimable(tirerQuestion())
    if (!enonce) continue
    const cle = JSON.stringify(enonce.valeur)
    if (vus.has(cle)) continue

    const essai = { ...parType, [enonce.bloc]: [...parType[enonce.bloc], enonce.valeur] }
    // Le premier exercice est toujours accepté ; ensuite, on s'arrête dès que la
    // page déborderait : mieux vaut une page un peu moins remplie qu'une
    // deuxième feuille gâchée.
    if (total > 0 && hauteurEstimee({ blocs: assemblerBlocs(essai) }) > HAUTEUR_UTILE_A4 - MARGE_SECURITE) {
      break
    }
    vus.add(cle)
    parType[enonce.bloc].push(enonce.valeur)
    total += 1
  }

  return parType
}

/** Difficulté d'un exercice de fiche : un palier du niveau, comme à l'écran. */
function difficulteDuNiveau(niveau) {
  return parmi(PALIERS_DU_NIVEAU[niveau] ?? PALIERS_DU_NIVEAU[2])
}

/** Vrai si au moins un générateur de la compétence donne des exercices imprimables. */
export function estImprimable(competence) {
  for (let i = 0; i < 40; i += 1) {
    if (enonceImprimable(genererQuestion(competence, (i % 5) + 1))) return true
  }
  return false
}

/**
 * Une fiche toute neuve pour une compétence et un niveau affiché (1 à 3).
 *
 * @param {object} competence { id, nom, generateurs, options }
 * @param {1|2|3} niveau
 * @param {{ huitante?: boolean }} [options]
 * @returns {object} une page au format attendu par `impressionFiches.js`
 */
export function genererFiche(competence, niveau, options = {}) {
  const parType = remplirPage(() => genererQuestion(competence, difficulteDuNiveau(niveau), options))
  return {
    niveau,
    titre: `${competence.nom} — ${NOMS_NIVEAUX[niveau]}`,
    consigne: 'Complète les exercices ci-dessous.',
    blocs: assemblerBlocs(parType),
  }
}

/**
 * Fiche « tous sujets mélangés » : une compétence au hasard à chaque exercice,
 * parmi celles qui s'impriment.
 */
export function genererFicheMelange(competences, niveau, options = {}) {
  const imprimables = competences.filter(estImprimable)
  const parType = imprimables.length
    ? remplirPage(() => genererQuestion(parmi(imprimables), difficulteDuNiveau(niveau), options))
    : { lignes: [], calculs: [], texte: [] }
  return {
    niveau,
    titre: `Tous les sujets — ${NOMS_NIVEAUX[niveau]}`,
    consigne: 'Complète les exercices ci-dessous.',
    blocs: assemblerBlocs(parType),
  }
}

/** Plusieurs fiches neuves d'un coup (pour imprimer la semaine). */
export function genererFiches(competence, niveau, nombre, options = {}) {
  const fabriquer = competence.melange
    ? () => genererFicheMelange(competence.competences, niveau, options)
    : () => genererFiche(competence, niveau, options)
  return Array.from({ length: nombre }, fabriquer)
}

/**
 * Nombre de réponses à écrire sur une page : c'est la mesure du remplissage.
 * Une ligne de suite compte autant que ses trous, pas « 1 ».
 */
export function compterExercices(page) {
  let total = 0
  for (const bloc of page?.blocs ?? []) {
    if (bloc.type === 'calculs') total += bloc.operations.length
    else if (bloc.type === 'texte') total += bloc.enonces.length
    else total += bloc.lignes.reduce((n, ligne) => n + ligne.filter((v) => v === null).length, 0)
  }
  return total
}
