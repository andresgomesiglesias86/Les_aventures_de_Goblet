// Fiche d'exercices générée à la volée, à partir des mêmes générateurs que
// l'écran de jeu (`subjects/maths`), plutôt que des pages toutes faites de
// `fiches.json`. Chaque appel tire de nouveaux nombres : une fiche n'est donc
// jamais la même deux fois, et n'est pas corrigeable à l'avance — c'est le but.
//
// On reprend la forme de page attendue par `impressionFiches.js` et par
// `BlocExercices` ({ niveau, titre, consigne, blocs }), pour réutiliser tel
// quel l'impression PDF/papier et l'aperçu à l'écran.

import { difficultePourNiveau } from '../data/fiches.js'
import { entre } from '../subjects/maths/aleatoire.js'
import { hauteurEstimee, HAUTEUR_UTILE_A4 } from './impressionFiches.js'

/**
 * Combien de questions on tire au maximum pour remplir une page A4.
 *
 * On arrête d'en ajouter dès que `hauteurEstimee` approche la limite (voir
 * `genererBlocs`) : cette borne n'est qu'un filet, pour les compétences dont
 * chaque énoncé est très court et qui n'atteindraient jamais la hauteur max.
 */
const EXERCICES_PAR_FICHE = 24

/** Marge sous la hauteur utile : un énoncé de trop ne doit jamais faire déborder la page. */
const MARGE_SECURITE = 15

/**
 * Convertit la question d'un générateur (format écran) en énoncé imprimable.
 * Chaque type de `saisie`/`affichage` part dans le bloc qui lui va le mieux :
 * les suites et droites numériques en lignes à trous, les calculs et
 * comparaisons en blocs « calculs », tout le reste en énoncés de texte.
 */
function enonceImprimable(question) {
  const { affichage, consigne, saisie } = question

  if (affichage.type === 'suite') {
    return { bloc: 'lignes', valeur: affichage.cases }
  }

  if (affichage.type === 'calcul') {
    return { bloc: 'calculs', valeur: `${affichage.gauche} ${affichage.operateur} ${affichage.droite} =` }
  }

  if (affichage.type === 'comparaison') {
    return { bloc: 'calculs', valeur: `${affichage.gauche} …… ${affichage.droite}` }
  }

  if (affichage.type === 'nombre' && saisie === 'pave' && /\bdizaines?\b|\bunité/.test(consigne)) {
    // decomposer() : « Combien de dizaines dans 47 ? »
    return { bloc: 'texte', valeur: `${consigne} ${affichage.valeur} → ……` }
  }

  if (affichage.type === 'nombre') {
    return { bloc: 'texte', valeur: `${consigne} ${affichage.valeur} → ……` }
  }

  if (affichage.type === 'mot') {
    return { bloc: 'texte', valeur: `${affichage.valeur} = ……` }
  }

  if (affichage.type === 'blocs') {
    return {
      bloc: 'texte',
      valeur: `${affichage.dizaines} dizaine${affichage.dizaines > 1 ? 's' : ''} et ${affichage.unites} unité${affichage.unites > 1 ? 's' : ''} = ……`,
    }
  }

  if (affichage.type === 'rangement') {
    return { bloc: 'texte', valeur: `${affichage.nombres.join(' — ')} → ……` }
  }

  if (affichage.type === 'intercaler') {
    return { bloc: 'texte', valeur: `${affichage.gauche} < …… < ${affichage.droite}` }
  }

  if (affichage.type === 'droite') {
    return { bloc: 'texte', valeur: `${consigne}` }
  }

  return { bloc: 'texte', valeur: consigne }
}

/** Regroupe des énoncés « lignes » (suites à trous) par paquets de 6. */
function blocLignes(valeurs) {
  const lignes = []
  for (let i = 0; i < valeurs.length; i += 1) lignes.push(valeurs[i])
  return { type: 'lignes', intitule: 'Écris le nombre qui manque.', lignes }
}

function blocCalculs(valeurs) {
  return { type: 'calculs', intitule: 'Calcule.', operations: valeurs }
}

function blocTexte(valeurs) {
  return { type: 'texte', intitule: 'Réponds.', enonces: valeurs }
}

const NOMS_NIVEAUX_TITRE = { 1: 'Facile', 2: 'Moyen', 3: 'Difficile' }

/** Assemble les blocs non vides, dans un ordre stable. */
function assemblerBlocs(parType) {
  const blocs = []
  if (parType.lignes.length > 0) blocs.push(blocLignes(parType.lignes))
  if (parType.calculs.length > 0) blocs.push(blocCalculs(parType.calculs))
  if (parType.texte.length > 0) blocs.push(blocTexte(parType.texte))
  return blocs
}

/**
 * Tire des questions et les range par type de bloc, jusqu'à `EXERCICES_PAR_FICHE`
 * ou jusqu'à ce que la page approche la hauteur utile d'une A4 — au premier des
 * deux. Sans cette seconde limite, une compétence dont les énoncés tombent tous
 * en texte long (ou toutes en lignes) peut déborder sur une deuxième feuille.
 *
 * @param {() => object} tirerQuestion donne la prochaine question du générateur
 */
function remplirPage(tirerQuestion) {
  const parType = { lignes: [], calculs: [], texte: [] }

  for (let i = 0; i < EXERCICES_PAR_FICHE; i += 1) {
    const question = tirerQuestion()
    const enonce = enonceImprimable(question)
    const essai = { ...parType, [enonce.bloc]: [...parType[enonce.bloc], enonce.valeur] }
    const dejaDesExercices = Object.values(parType).some((liste) => liste.length > 0)
    // On n'ajoute l'énoncé que s'il laisse de la marge : mieux vaut une page
    // un peu moins remplie qu'une fiche qui déborde sur une deuxième feuille.
    // Le tout premier exercice est toujours accepté, sinon un générateur dont
    // le premier tirage est déjà long rendrait une page vide.
    if (dejaDesExercices && hauteurEstimee({ blocs: assemblerBlocs(essai) }) > HAUTEUR_UTILE_A4 - MARGE_SECURITE) {
      break
    }
    parType[enonce.bloc].push(enonce.valeur)
  }

  return parType
}

/** Difficulté tirée autour du palier visé par le niveau affiché (1 à 3). */
function difficulteAutour(niveau) {
  const difficulteBase = difficultePourNiveau(niveau)
  // On fait varier un peu la difficulté autour du palier visé : une fiche
  // toute en difficulté strictement constante est moins naturelle à
  // travailler, et c'est ce que fait déjà `questionsDuNiveau` à l'écran.
  const ecart = entre(-1, 1)
  return Math.min(5, Math.max(1, difficulteBase + ecart))
}

/**
 * Génère une fiche toute neuve pour une compétence et un niveau affiché (1 à 3).
 *
 * @param {object} competence { id, nom, generateurs, options }
 * @param {number} niveau 1 (facile) à 3 (difficile)
 * @param {{ huitante?: boolean }} [options]
 * @returns {object} une page au format attendu par `impressionFiches.js`
 */
export function genererFiche(competence, niveau, options = {}) {
  let i = 0
  const parType = remplirPage(() => {
    const difficulte = difficulteAutour(niveau)
    const generateur = competence.generateurs[i % competence.generateurs.length]
    i += 1
    return generateur(difficulte, { ...options, ...(competence.options ?? {}) })
  })

  return {
    niveau,
    titre: `${competence.nom} — ${NOMS_NIVEAUX_TITRE[niveau]}`,
    consigne: 'Complète les exercices ci-dessous.',
    blocs: assemblerBlocs(parType),
  }
}

/**
 * Fiche « tous sujets mélangés » : une compétence différente à chaque
 * question, piochée dans la liste donnée.
 *
 * @param {object[]} competences liste de compétences à mélanger
 * @param {number} niveau 1 à 3
 */
export function genererFicheMelange(competences, niveau, options = {}) {
  const parType = remplirPage(() => {
    const competence = competences[entre(0, competences.length - 1)]
    const difficulte = difficulteAutour(niveau)
    const generateur = competence.generateurs[entre(0, competence.generateurs.length - 1)]
    return generateur(difficulte, { ...options, ...(competence.options ?? {}) })
  })

  return {
    niveau,
    titre: `Tous les sujets — ${NOMS_NIVEAUX_TITRE[niveau]}`,
    consigne: 'Complète les exercices ci-dessous.',
    blocs: assemblerBlocs(parType),
  }
}
