import { nombreEnLettres, majuscule } from '../../utils/nombreEnLettres.js'
import { entre, parmi, melanger, propositions, leurresNombre } from './aleatoire.js'

// Chaque générateur est une fonction `generate(difficulte, options) → question`.
// difficulte : 1 à 5. options : { huitante } pour l'écriture de 80.
//
// Format d'une question :
// { competence, difficulte, consigne, affichage, saisie, reponse, indice, explication }
//
// `saisie` : 'pave' | 'qcm' | 'rangement' | 'droite' | 'selection'

/** Plafond du domaine numérique selon la difficulté. */
function plafond(difficulte) {
  return [20, 30, 50, 79, 100][Math.min(Math.max(difficulte, 1), 5) - 1]
}

// ───────────────────────── 1. Suite numérique ─────────────────────────

/** Nombre avant / nombre après. */
export function avantApres(difficulte, options = {}) {
  const max = plafond(difficulte)
  // Aux difficultés hautes, on vise les passages de dizaine (59 → 60).
  const passageDizaine = difficulte >= 4 && Math.random() < 0.6
  let n
  if (passageDizaine) {
    const d = entre(2, Math.floor(max / 10) - 1)
    n = parmi([d * 10 - 1, d * 10])
  } else {
    n = entre(2, max - 1)
  }
  const sens = parmi(['apres', 'avant'])
  const reponse = sens === 'apres' ? n + 1 : n - 1

  return {
    competence: 'suite-numerique',
    difficulte,
    consigne: sens === 'apres' ? 'Quel est le nombre juste après ?' : 'Quel est le nombre juste avant ?',
    affichage: { type: 'nombre', valeur: n },
    saisie: 'pave',
    reponse,
    indice:
      sens === 'apres'
        ? `Compte un de plus que ${n}.`
        : `Compte un de moins que ${n}.`,
    explication: `Après ${n} vient ${n + 1}, avant ${n} vient ${n - 1}. La réponse est ${reponse} (${nombreEnLettres(reponse, options)}).`,
  }
}

/** Compléter un trou dans une suite de nombres consécutifs. */
export function suiteATrous(difficulte, options = {}) {
  const max = plafond(difficulte)
  const longueur = difficulte <= 2 ? 4 : 5
  const depart = entre(1, Math.max(1, max - longueur))
  const suite = Array.from({ length: longueur }, (_, i) => depart + i)
  const indexCache = entre(1, longueur - 2) // jamais aux extrémités
  const reponse = suite[indexCache]
  const cases = suite.map((v, i) => (i === indexCache ? null : v))

  return {
    competence: 'suite-numerique',
    difficulte,
    consigne: 'Quel nombre manque ?',
    affichage: { type: 'suite', cases },
    saisie: 'pave',
    reponse,
    indice: `Les nombres se suivent un par un. Après ${suite[indexCache - 1]} vient…`,
    explication: `La suite est ${suite.join(', ')}. Le nombre manquant est ${reponse} (${nombreEnLettres(reponse, options)}).`,
  }
}

/** Bande numérique de trois cases (« 88 · 89 · 90 »), dans le sens croissant ou décroissant. */
export function bandeNumerique(difficulte, options = {}) {
  const max = plafond(difficulte)
  const decroissant = difficulte >= 2 && Math.random() < 0.5
  const premier = entre(1, max - 2)
  const bande = [premier, premier + 1, premier + 2]
  if (decroissant) bande.reverse()
  // Aux petites difficultés le trou reste en bout de bande ; ensuite il peut être au milieu.
  const indexCache = difficulte <= 2 ? parmi([0, 2]) : entre(0, 2)
  const reponse = bande[indexCache]
  const cases = bande.map((v, i) => (i === indexCache ? null : v))

  return {
    competence: 'suite-numerique',
    difficulte,
    consigne: decroissant ? 'Complète la bande numérique (elle descend).' : 'Complète la bande numérique.',
    affichage: { type: 'suite', cases },
    saisie: 'pave',
    reponse,
    indice: decroissant
      ? 'La bande recule : chaque case vaut un de moins que la précédente.'
      : 'La bande avance : chaque case vaut un de plus que la précédente.',
    explication: `La bande est ${bande.join(', ')}. Le nombre manquant est ${reponse} (${nombreEnLettres(reponse, options)}).`,
  }
}

/** Placer un nombre sur la droite numérique. */
export function droiteNumerique(difficulte, options = {}) {
  const max = plafond(difficulte)
  const pas = max <= 20 ? 1 : max <= 50 ? 5 : 10
  const reponse = entre(1, max - 1)
  const milieu = Math.round(max / 2)

  return {
    competence: 'suite-numerique',
    difficulte,
    consigne: `Place ${reponse} sur la ligne des nombres.`,
    affichage: { type: 'droite', debut: 0, fin: max, pas, cible: reponse },
    saisie: 'droite',
    reponse,
    indice: `${reponse} est ${reponse > milieu ? 'après' : 'avant'} le milieu (${milieu}).`,
    explication: `${reponse} (${nombreEnLettres(reponse, options)}) se place entre ${Math.floor(reponse / pas) * pas} et ${Math.floor(reponse / pas) * pas + pas}.`,
  }
}

// ───────────────────────── 2. Dizaines et unités ─────────────────────────

/** Dénombrer des blocs de base 10 (barres de dizaines + cubes d'unités). */
export function compterBlocs(difficulte, options = {}) {
  const max = plafond(difficulte)
  const dizaines = entre(difficulte <= 2 ? 1 : 2, Math.max(1, Math.floor(max / 10)))
  const unites = entre(0, 9)
  const reponse = Math.min(dizaines * 10 + unites, 100)
  const d = Math.floor(reponse / 10)
  const u = reponse % 10

  return {
    competence: 'dizaines-unites',
    difficulte,
    consigne: 'Combien y a-t-il en tout ?',
    affichage: { type: 'blocs', dizaines: d, unites: u },
    saisie: 'pave',
    reponse,
    indice: `Compte les barres de 10 : ${d} barres = ${d * 10}. Ajoute ensuite les ${u} petits cubes.`,
    explication: `${d} dizaine${d > 1 ? 's' : ''} et ${u} unité${u > 1 ? 's' : ''}, ça fait ${reponse} (${nombreEnLettres(reponse, options)}).`,
  }
}

/** Dénombrer des blocs de base 10, en QCM cette fois (pour varier la saisie). */
export function compterBlocsQcm(difficulte, options = {}) {
  const max = plafond(difficulte)
  const dizaines = entre(difficulte <= 2 ? 1 : 2, Math.max(1, Math.floor(max / 10)))
  const unites = entre(0, 9)
  const reponse = Math.min(dizaines * 10 + unites, 100)
  const d = Math.floor(reponse / 10)
  const u = reponse % 10
  const leurres = leurresNombre(reponse, { max: 100 })

  return {
    competence: 'dizaines-unites',
    difficulte,
    consigne: 'Combien y a-t-il en tout ?',
    affichage: { type: 'blocs', dizaines: d, unites: u },
    saisie: 'qcm',
    choix: propositions(reponse, leurres, 4),
    reponse,
    indice: `Compte les barres de 10 : ${d} barres = ${d * 10}. Ajoute ensuite les ${u} petits cubes.`,
    explication: `${d} dizaine${d > 1 ? 's' : ''} et ${u} unité${u > 1 ? 's' : ''}, ça fait ${reponse} (${nombreEnLettres(reponse, options)}).`,
  }
}

/** Dénombrer des objets rangés en grille (par exemple des bonhommes de neige). */
export function compterObjets(difficulte, options = {}) {
  const max = plafond(difficulte)
  const reponse = entre(Math.min(8, max), max)
  const forme = parmi(['bonhomme', 'etoile', 'fleur', 'ballon'])
  const nom = { bonhomme: 'bonhommes de neige', etoile: 'étoiles', fleur: 'fleurs', ballon: 'ballons' }[forme]
  const d = Math.floor(reponse / 10)
  const u = reponse % 10

  return {
    competence: 'dizaines-unites',
    difficulte,
    consigne: `Combien y a-t-il de ${nom} ?`,
    affichage: { type: 'objets', forme, nombre: reponse },
    saisie: 'pave',
    reponse,
    indice: 'Compte par paquets de 10 : chaque ligne pleine vaut 10. Puis ajoute ceux de la dernière ligne.',
    explication: `${d} ligne${d > 1 ? 's' : ''} de 10 et ${u} en plus, ça fait ${reponse} (${nombreEnLettres(reponse, options)}).`,
  }
}

/** Décomposer un nombre en dizaines et unités. */
export function decomposer(difficulte, options = {}) {
  const max = Math.max(20, plafond(difficulte))
  const n = entre(11, max)
  const d = Math.floor(n / 10)
  const u = n % 10
  const demandeDizaines = Math.random() < 0.5
  const reponse = demandeDizaines ? d : u

  return {
    competence: 'dizaines-unites',
    difficulte,
    consigne: demandeDizaines
      ? `Combien de dizaines dans ${n} ?`
      : `Combien d'unités restent dans ${n} ?`,
    affichage: { type: 'nombre', valeur: n },
    saisie: 'pave',
    reponse,
    indice: demandeDizaines
      ? `Dans ${n}, c'est le chiffre de gauche qui dit les dizaines.`
      : `Dans ${n}, c'est le chiffre de droite qui dit les unités.`,
    explication: `${n} = ${d} dizaine${d > 1 ? 's' : ''} et ${u} unité${u > 1 ? 's' : ''}, donc ${n} = ${d * 10} + ${u}.`,
  }
}

/** Du mot-nombre à l'écriture chiffrée (« septante-trois » → 73). */
export function motVersChiffre(difficulte, options = {}) {
  const max = plafond(difficulte)
  // On privilégie septante / huitante / nonante dès la difficulté 3.
  let n
  if (difficulte >= 3 && Math.random() < 0.6) {
    const dizainesHautes = max >= 100 ? [70, 80, 90] : max >= 79 ? [60, 70] : [20, 30, 40, 50]
    n = Math.min(parmi(dizainesHautes) + entre(0, 9), max)
  } else {
    n = entre(11, max)
  }
  const mot = nombreEnLettres(n, options)
  const d = Math.floor(n / 10)

  return {
    competence: 'mot-nombre',
    difficulte,
    consigne: 'Écris en chiffres :',
    affichage: { type: 'mot', valeur: majuscule(mot) },
    saisie: 'pave',
    reponse: n,
    indice: `${majuscule(nombreEnLettres(d * 10, options))} = ${d * 10}. Et ${d * 10} + ${n % 10}, ça fait… ?`,
    explication: `« ${mot} » s'écrit ${n}.`,
  }
}

/** De l'écriture chiffrée au mot-nombre (QCM, pour éviter la saisie au clavier). */
export function chiffreVersMot(difficulte, options = {}) {
  const max = plafond(difficulte)
  let n
  if (difficulte >= 3 && Math.random() < 0.6) {
    const dizainesHautes = max >= 100 ? [70, 80, 90] : [20, 30, 40, 50, 60]
    n = Math.min(parmi(dizainesHautes) + entre(1, 9), max)
  } else {
    n = entre(11, max)
  }
  const bonne = nombreEnLettres(n, options)
  const leurres = leurresNombre(n, { max: 100 }).map((v) => nombreEnLettres(v, options))
  const d = Math.floor(n / 10)

  return {
    competence: 'mot-nombre',
    difficulte,
    consigne: `Comment lit-on ${n} ?`,
    affichage: { type: 'nombre', valeur: n },
    saisie: 'qcm',
    choix: propositions(bonne, leurres, 4),
    reponse: bonne,
    indice: `${n} a ${d} dizaines, c'est-à-dire « ${nombreEnLettres(d * 10, options)} ».`,
    explication: `${n} se lit « ${bonne} ».`,
  }
}

/** Dictée de nombres : la phrase est lue à voix haute, l'enfant écrit le nombre en chiffres. */
export function dictee(difficulte, options = {}) {
  const max = plafond(difficulte)
  const n = entre(11, max)
  const mot = nombreEnLettres(n, options)
  const d = Math.floor(n / 10)

  return {
    competence: 'mot-nombre',
    difficulte,
    consigne: 'Écoute le nombre, puis écris-le en chiffres.',
    affichage: { type: 'dictee', mot: majuscule(mot) },
    saisie: 'pave',
    reponse: n,
    indice: `${majuscule(nombreEnLettres(d * 10, options))} = ${d * 10}. Il reste ${n - d * 10} à ajouter.`,
    explication: `« ${mot} » s'écrit ${n}.`,
  }
}

// ───────────────────────── 3. Comparaisons ─────────────────────────

/** Comparer deux nombres avec <, > ou =. */
export function comparer(difficulte, options = {}) {
  const max = plafond(difficulte)
  const a = entre(1, max)
  // Nombres proches ou aux chiffres inversés : les vraies difficultés.
  let b
  const type = Math.random()
  if (type < 0.3 && a >= 12 && a % 10 !== 0) {
    b = (a % 10) * 10 + Math.floor(a / 10) // inversion des chiffres
  } else if (type < 0.5) {
    b = Math.min(Math.max(a + parmi([-1, 1]), 1), max)
  } else if (type < 0.6) {
    b = a // cas d'égalité
  } else {
    b = entre(1, max)
  }
  const reponse = a < b ? '<' : a > b ? '>' : '='

  return {
    competence: 'comparaison',
    difficulte,
    consigne: 'Quel signe faut-il mettre ?',
    affichage: { type: 'comparaison', gauche: a, droite: b },
    saisie: 'qcm',
    choix: ['<', '>', '='],
    reponse,
    indice: `Regarde d'abord les dizaines : ${a} en a ${Math.floor(a / 10)}, ${b} en a ${Math.floor(b / 10)}.`,
    explication:
      reponse === '='
        ? `${a} et ${b} sont égaux : ${a} = ${b}.`
        : `${Math.max(a, b)} est plus grand que ${Math.min(a, b)}, donc ${a} ${reponse} ${b}.`,
  }
}

/** Ranger des nombres du plus petit au plus grand (ou l'inverse). */
export function ranger(difficulte, options = {}) {
  const max = plafond(difficulte)
  const combien = difficulte <= 2 ? 3 : 4
  const nombres = new Set()
  while (nombres.size < combien) nombres.add(entre(1, max))
  const liste = [...nombres]
  const croissant = Math.random() < 0.6
  const reponse = [...liste].sort((x, y) => (croissant ? x - y : y - x))

  return {
    competence: 'comparaison',
    difficulte,
    consigne: croissant
      ? 'Range du plus petit au plus grand.'
      : 'Range du plus grand au plus petit.',
    affichage: { type: 'rangement', nombres: melanger(liste), croissant },
    saisie: 'rangement',
    reponse,
    indice: croissant
      ? `Commence par le plus petit : c'est ${reponse[0]}.`
      : `Commence par le plus grand : c'est ${reponse[0]}.`,
    explication: `Dans l'ordre, ça donne ${reponse.join(' , ')}.`,
  }
}

/** Encadrer un nombre entre deux dizaines, ou intercaler un nombre entre deux voisins. */
export function encadrerIntercaler(difficulte, options = {}) {
  const max = Math.max(20, plafond(difficulte))
  const intercaler = difficulte >= 3 && Math.random() < 0.5

  if (intercaler) {
    const a = entre(1, max - 2)
    const b = a + 2
    const reponse = a + 1
    return {
      competence: 'comparaison',
      difficulte,
      consigne: 'Quel nombre se trouve entre les deux ?',
      affichage: { type: 'intercaler', gauche: a, droite: b },
      saisie: 'pave',
      reponse,
      indice: `Il est juste après ${a} et juste avant ${b}.`,
      explication: `${a} < ${reponse} < ${b}. Le nombre cherché est ${reponse} (${nombreEnLettres(reponse, options)}).`,
    }
  }

  const n = entre(11, max - 1)
  const d = Math.floor(n / 10)
  const apres = Math.random() < 0.5
  const reponse = apres ? (d + 1) * 10 : d * 10

  return {
    competence: 'comparaison',
    difficulte,
    consigne: apres
      ? `Quelle est la dizaine juste après ${n} ?`
      : `Quelle est la dizaine juste avant ${n} ?`,
    affichage: { type: 'nombre', valeur: n },
    saisie: 'pave',
    reponse,
    indice: apres
      ? `Les dizaines sont 10, 20, 30… Cherche la première qui dépasse ${n}.`
      : `Les dizaines sont 10, 20, 30… Cherche la dernière avant ${n}.`,
    explication: `${d * 10} ≤ ${n} < ${(d + 1) * 10}. La réponse est ${reponse}.`,
  }
}

/** Toucher tous les nombres qui se trouvent entre deux nombres donnés. */
export function nombresEntreDeux(difficulte) {
  const max = Math.max(30, plafond(difficulte))
  const ecart = difficulte <= 2 ? entre(8, 12) : difficulte === 3 ? entre(12, 25) : entre(20, 50)
  const a = entre(1, max - ecart)
  const b = a + ecart
  const dedans = entre(3, 5)
  const total = difficulte <= 2 ? 8 : 12
  const retenus = new Set()
  while (retenus.size < dedans) retenus.add(entre(a + 1, b - 1))
  // Aux difficultés hautes, les bornes elles-mêmes sont des pièges.
  if (difficulte >= 3) {
    retenus.add(a)
    retenus.add(b)
  }
  while (retenus.size < total) {
    const v = entre(1, max)
    if (v > a && v < b) continue
    retenus.add(v)
  }
  const nombres = [...retenus].sort((x, y) => x - y)
  const reponse = nombres.filter((v) => v > a && v < b)

  return {
    competence: 'comparaison',
    difficulte,
    consigne: `Touche les nombres qui se trouvent entre ${a} et ${b}.`,
    affichage: { type: 'texte', lignes: [`Ni ${a}, ni ${b} : seulement ceux qui sont entre les deux.`] },
    saisie: 'selection',
    choix: nombres,
    reponse,
    indice: `Cherche les nombres plus grands que ${a} et plus petits que ${b}.`,
    explication: `Entre ${a} et ${b} il y a : ${reponse.join(', ')}.`,
  }
}

/** Trouver le plus petit ou le plus grand parmi quatre nombres. */
export function plusPetitPlusGrand(difficulte) {
  const max = plafond(difficulte)
  const nombres = new Set()
  while (nombres.size < 4) nombres.add(entre(1, max))
  const liste = [...nombres]
  const petit = Math.random() < 0.5
  const reponse = petit ? Math.min(...liste) : Math.max(...liste)

  return {
    competence: 'comparaison',
    difficulte,
    consigne: petit ? 'Quel est le plus petit nombre ?' : 'Quel est le plus grand nombre ?',
    affichage: { type: 'texte', lignes: ['Regarde bien les quatre nombres, puis choisis.'] },
    saisie: 'qcm',
    choix: melanger(liste),
    reponse,
    indice: petit
      ? 'Regarde d’abord les dizaines : le plus petit en a le moins.'
      : 'Regarde d’abord les dizaines : le plus grand en a le plus.',
    explication: `Parmi ${[...liste].sort((x, y) => x - y).join(', ')}, le ${petit ? 'plus petit' : 'plus grand'} est ${reponse}.`,
  }
}

// ───────────────────────── 4. Les bonds ─────────────────────────

/**
 * Plus grand nombre d'une suite de bonds. Compter de 10 en 10 jusqu'à 100 est
 * facile dès le début ; de 5 en 5 et de 2 en 2 suivent le domaine numérique.
 */
function plafondBonds(difficulte, pas) {
  if (pas === 10) return 100
  if (pas === 5) return [40, 50, 60, 100, 100][Math.min(Math.max(difficulte, 1), 5) - 1]
  return plafond(difficulte)
}

/**
 * Premier nombre d'une suite de bonds. Aux petites difficultés on part d'un
 * multiple du pas (10, 20, 30…) ; aux grandes, de n'importe où (7, 17, 27…).
 */
function departBonds(difficulte, pas, plusGrandDepart, plusPetitDepart = 0) {
  const quelconque = pas === 2 ? difficulte >= 3 : difficulte >= 4
  if (quelconque) return entre(plusPetitDepart, Math.max(plusPetitDepart, plusGrandDepart))
  const k = entre(Math.ceil(plusPetitDepart / pas), Math.max(Math.ceil(plusPetitDepart / pas), Math.floor(plusGrandDepart / pas)))
  return k * pas
}

/**
 * Compter de 2 en 2, de 5 en 5 ou de 10 en 10.
 * `options.pas` force le pas (compétences `bonds-2`, `bonds-5`, `bonds-10`) ;
 * sans lui, le pas est tiré au hasard comme avant.
 */
export function bonds(difficulte, options = {}) {
  const pas = options.pas ?? (difficulte <= 1 ? parmi([10, 2]) : parmi([2, 5, 10]))
  const max = plafondBonds(difficulte, pas)
  const longueur = 5
  const depart = departBonds(difficulte, pas, max - pas * (longueur - 1))
  const suite = Array.from({ length: longueur }, (_, i) => depart + i * pas)
  // Aux petites difficultés le trou est vers la fin (on continue la suite) ;
  // ensuite il peut être n'importe où, même en tête.
  const indexCache = difficulte <= 2 ? entre(2, longueur - 1) : entre(0, longueur - 1)
  const reponse = suite[indexCache]
  const cases = suite.map((v, i) => (i === indexCache ? null : v))

  return {
    competence: `bonds-${pas}`,
    difficulte,
    consigne: `Compte de ${pas} en ${pas}. Quel nombre manque ?`,
    affichage: { type: 'suite', cases, pas },
    saisie: 'pave',
    reponse,
    indice:
      indexCache === 0
        ? `Tu avances de ${pas} à chaque fois. Le nombre qui manque est ${pas} de moins que ${suite[1]}.`
        : `Tu avances de ${pas} à chaque fois. ${suite[indexCache - 1]} + ${pas} = … ?`,
    explication: `De ${pas} en ${pas} : ${suite.join(', ')}. Le nombre manquant est ${reponse}.`,
  }
}

/** Bonds en sens inverse : compter à rebours (en QCM pour varier la saisie). */
export function bondsArriere(difficulte, options = {}) {
  const pas = options.pas ?? (difficulte <= 1 ? parmi([10, 2]) : parmi([2, 5, 10]))
  const max = plafondBonds(difficulte, pas)
  const longueur = 4
  const depart = departBonds(difficulte, pas, max, pas * (longueur - 1))
  const suite = Array.from({ length: longueur }, (_, i) => depart - i * pas)
  const reponse = suite[longueur - 1]
  const leurres = [reponse + pas, reponse - pas, reponse + 1, reponse - 1].filter((v) => v >= 0 && v !== reponse)

  return {
    competence: `bonds-${pas}`,
    difficulte,
    consigne: `Compte à rebours de ${pas} en ${pas}. Quel nombre vient après ${suite[longueur - 2]} ?`,
    affichage: { type: 'suite', cases: [...suite.slice(0, -1), null], pas },
    saisie: 'qcm',
    choix: propositions(reponse, leurres, 4),
    reponse,
    indice: `Tu recules de ${pas} à chaque fois. ${suite[longueur - 2]} − ${pas} = … ?`,
    explication: `En reculant de ${pas} en ${pas} : ${suite.join(', ')}.`,
  }
}

// ───────────────────────── 5. Calculs ─────────────────────────

/** Résultat maximal d'une addition : on reste à deux chiffres, jamais 100. */
const MAX_ADDITION = 99
/** Total maximal d'une soustraction : le programme de 4H s'arrête à 20. */
const MAX_SOUSTRACTION = 20

/**
 * Additions (résultat jusqu'à 99) et soustractions (dans les nombres jusqu'à 20).
 * `options.operation` force l'opération ('addition' ou 'soustraction', pour les
 * compétences du même nom) ; sans elle, le tirage reste aléatoire comme avant.
 */
export function calcul(difficulte, options = {}) {
  const addition = options.operation
    ? options.operation === 'addition'
    : Math.random() < 0.55
  // La soustraction travaille dans un domaine plus petit que l'addition.
  const max = Math.min(plafond(difficulte), addition ? MAX_ADDITION : MAX_SOUSTRACTION)

  let a
  let b
  if (difficulte <= 2 || max <= 20) {
    // Petits nombres, passage de dizaine rare.
    a = entre(2, Math.max(3, Math.min(max - 2, 18)))
    b = entre(1, Math.min(9, Math.max(1, max - a)))
  } else if (difficulte === 3) {
    a = entre(10, Math.max(11, max - 10))
    b = parmi([10, 20, entre(2, 9)])
  } else {
    // Passage de dizaine assumé.
    a = entre(15, Math.max(16, max - 12))
    b = entre(4, Math.min(19, Math.max(5, max - a)))
  }

  if (addition) {
    const reponse = Math.min(a + b, MAX_ADDITION)
    const vraiB = reponse - a
    return {
      competence: 'addition',
      difficulte,
      consigne: 'Calcule :',
      affichage: { type: 'calcul', gauche: a, operateur: '+', droite: vraiB },
      saisie: 'pave',
      reponse,
      indice:
        vraiB >= 10
          ? `Ajoute d'abord les dizaines : ${a} + ${Math.floor(vraiB / 10) * 10} = ${a + Math.floor(vraiB / 10) * 10}, puis les ${vraiB % 10} unités.`
          : `Pars de ${a} et avance de ${vraiB}. Tu peux passer par ${Math.ceil((a + 1) / 10) * 10}.`,
      explication: `${a} + ${vraiB} = ${reponse} (${nombreEnLettres(reponse, options)}).`,
    }
  }

  // Soustraction : on part du total pour rester dans les positifs.
  const total = Math.min(a + b, MAX_SOUSTRACTION)
  const retire = Math.min(b, total)
  const reponse = total - retire
  return {
    competence: 'soustraction',
    difficulte,
    consigne: 'Calcule :',
    affichage: { type: 'calcul', gauche: total, operateur: '−', droite: retire },
    saisie: 'pave',
    reponse,
    indice:
      retire >= 10
        ? `Enlève d'abord les dizaines : ${total} − ${Math.floor(retire / 10) * 10} = ${total - Math.floor(retire / 10) * 10}.`
        : `Pars de ${total} et recule de ${retire}.`,
    explication: `${total} − ${retire} = ${reponse} (${nombreEnLettres(reponse, options)}).`,
  }
}

/** Petits problèmes racontés (même calcul que `calcul`, présenté en phrase plutôt qu'en chiffres). */
const HISTOIRES_ADDITION = [
  (a, b) => `Goblet a ${a} billes. Elle en trouve ${b} de plus. Combien en a-t-elle en tout ?`,
  (a, b) => `Il y a ${a} moutons dans le pré. ${b} autres moutons arrivent. Combien y a-t-il de moutons en tout ?`,
  (a, b) => `Dans le panier, il y a ${a} pommes. On en ajoute ${b}. Combien y a-t-il de pommes maintenant ?`,
]
const HISTOIRES_SOUSTRACTION = [
  (total, retire) => `Goblet a ${total} bonbons. Elle en mange ${retire}. Combien lui en reste-t-il ?`,
  (total, retire) => `Il y avait ${total} oiseaux sur la branche. ${retire} s’envolent. Combien en reste-t-il ?`,
  (total, retire) => `Dans la boîte, il y a ${total} crayons. On en sort ${retire}. Combien en reste-t-il dans la boîte ?`,
]

export function probleme(difficulte, options = {}) {
  const addition = options.operation ? options.operation === 'addition' : Math.random() < 0.55
  const max = Math.min(plafond(difficulte), addition ? MAX_ADDITION : MAX_SOUSTRACTION)

  let a
  let b
  if (difficulte <= 2 || max <= 20) {
    a = entre(2, Math.max(3, Math.min(max - 2, 18)))
    b = entre(1, Math.min(9, Math.max(1, max - a)))
  } else {
    a = entre(10, Math.max(11, max - 10))
    b = entre(2, Math.min(19, Math.max(2, max - a)))
  }

  if (addition) {
    const reponse = Math.min(a + b, MAX_ADDITION)
    const vraiB = reponse - a
    return {
      competence: 'addition',
      difficulte,
      consigne: parmi(HISTOIRES_ADDITION)(a, vraiB),
      affichage: { type: 'calcul', gauche: a, operateur: '+', droite: vraiB },
      saisie: 'pave',
      reponse,
      indice: `C'est une addition : ${a} + ${vraiB} = … ?`,
      explication: `${a} + ${vraiB} = ${reponse} (${nombreEnLettres(reponse, options)}).`,
    }
  }

  const total = Math.min(a + b, MAX_SOUSTRACTION)
  const retire = Math.min(b, total)
  const reponse = total - retire
  return {
    competence: 'soustraction',
    difficulte,
    consigne: parmi(HISTOIRES_SOUSTRACTION)(total, retire),
    affichage: { type: 'calcul', gauche: total, operateur: '−', droite: retire },
    saisie: 'pave',
    reponse,
    indice: `C'est une soustraction : ${total} − ${retire} = … ?`,
    explication: `${total} − ${retire} = ${reponse} (${nombreEnLettres(reponse, options)}).`,
  }
}
