// Construit `src/data/fiches.json`.
//
//   npm run fiches
//
// Pourquoi un script plutôt que du JSON tapé à la main : les suites de nombres et les
// réponses des questions sont CALCULÉES ici, jamais recopiées. Une suite de 2 en 2, une
// addition avec passage de dizaine ou un rangement de quatre nombres est juste par
// construction. Le script refuse d'écrire si une vérification échoue (voir plus bas).
//
// Le JSON produit reste lisible et éditable à la main : c'est lui que l'app lit, le
// script n'est pas une dépendance d'exécution. Après une retouche manuelle du JSON,
// ne relance pas le script — il écraserait la retouche.
//
// Deux contenus cohabitent dans le fichier :
//   fiches    → les pages A4 à imprimer (du papier : pas de réponse enregistrée)
//   questions → la banque de questions jouées à l'écran, avec réponse, indice, explication

import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import * as q from './questions.mjs'
import { hauteurEstimee, HAUTEUR_UTILE_A4 } from '../src/utils/impressionFiches.js'
import { nombreEnLettres } from '../src/utils/nombreEnLettres.js'

const ici = dirname(fileURLToPath(import.meta.url))
const SORTIE = join(ici, '..', 'src', 'data', 'fiches.json')

// ───────────────────────── Outils d'écriture des fiches ─────────────────────────

/** Suite arithmétique dont certaines positions sont des trous. */
function suite(depart, pas, longueur, trous) {
  return Array.from({ length: longueur }, (_, i) => (trous.includes(i) ? null : depart + i * pas))
}

const L = (intitule, lignes) => ({ type: 'lignes', intitule, lignes })
const C = (intitule, operations) => ({ type: 'calculs', intitule, operations })
const T = (intitule, enonces) => ({ type: 'texte', intitule, enonces })
const P = (intitule, entete, lignes) => ({ type: 'paires', intitule, entete, lignes })
const G = (intitule, colonnes, entete, lignes) => ({ type: 'grille', intitule, colonnes, entete, lignes })

// Les trois niveaux de difficulté, montrés par des étoiles sur la fiche.
// 1 = on découvre (petits nombres), 2 = on s'entraîne, 3 = on maîtrise.
const FACILE = 1
const MOYEN = 2
const DIFFICILE = 3

/**
 * Une page de fiche. `niveau` vaut 1, 2 ou 3 : il sert au classement dans
 * l'app et s'imprime en étoiles sur la feuille, pour qu'une fiche sortie du
 * classeur dise elle-même son niveau.
 */
const page = (niveau, titre, consigne, blocs) => ({ niveau, titre, consigne, blocs })

const encadrer = (nombres) => nombres.map((n) => [null, n, null])
const decomposer = (nombres) => nombres.map((n) => [n, null, null])

/** Opérations « a + b = » en texte, pour un bloc `calculs`. */
const ops = (paires, signe) => paires.map(([a, b]) => `${a} ${signe} ${b} =`)

const fiches = {}
const questions = {}

// ═══════════════════════════ FICHES À IMPRIMER ═══════════════════════════
// Objectif : une page A4 bien remplie, ~20 à 28 exercices, 3 à 4 blocs.

// ───────────────────────────── Suite numérique ─────────────────────────────
fiches['suite-numerique'] = [
  page(1, 'La suite des nombres jusqu’à 20', 'Complète les suites de nombres.', [
    L('Écris le nombre qui manque.', [
      suite(1, 1, 6, [2]),
      suite(5, 1, 6, [1, 4]),
      suite(9, 1, 6, [3]),
      suite(12, 1, 6, [2, 5]),
      suite(14, 1, 6, [0, 3]),
      suite(7, 1, 6, [1, 4]),
    ]),
    P('Écris le nombre avant et le nombre après.', ['Avant', 'Nombre', 'Après'], encadrer([7, 11, 14, 19, 5, 16])),
    C('Calcule.', ['6 + 1 =', '9 + 1 =', '13 + 1 =', '17 + 1 =', '8 − 1 =', '12 − 1 =', '15 − 1 =', '20 − 1 =']),
    T('Réponds.', [
      'Quel est le nombre juste après 9 ?',
      'Quel est le nombre juste avant 15 ?',
      'Écris tous les nombres de 11 à 20.',
      'Quel est le plus grand nombre de cette fiche ?',
    ]),
  ]),
  page(1, 'La suite des nombres jusqu’à 50', 'Complète les suites de nombres.', [
    L('Écris le nombre qui manque.', [
      suite(12, 1, 6, [2]),
      suite(27, 1, 6, [1, 4]),
      suite(38, 1, 6, [3]),
      suite(44, 1, 6, [2, 5]),
      suite(21, 1, 6, [0, 4]),
      suite(33, 1, 6, [1, 3]),
    ]),
    P('Écris le nombre avant et le nombre après.', ['Avant', 'Nombre', 'Après'], encadrer([20, 31, 49, 40, 25, 38])),
    C('Calcule.', ['24 + 1 =', '36 + 1 =', '39 + 1 =', '45 + 1 =', '30 − 1 =', '41 − 1 =', '28 − 1 =', '50 − 1 =']),
    T('Réponds.', [
      'Quel est le nombre juste après 29 ?',
      'Quel est le nombre juste avant 40 ?',
      'Écris tous les nombres de 34 à 43.',
      'Compte de 45 à 50 à voix haute, puis écris-les.',
    ]),
  ]),
  page(2, 'La suite des nombres jusqu’à 100', 'Complète les suites, puis réponds aux questions.', [
    L('Complète.', [
      suite(68, 1, 6, [2]),
      suite(79, 1, 6, [1, 4]),
      suite(89, 1, 6, [2, 5]),
      suite(95, 1, 6, [1, 3]),
      suite(61, 1, 6, [0, 2]),
      suite(73, 1, 6, [3, 5]),
    ]),
    P('Écris le nombre avant et le nombre après.', ['Avant', 'Nombre', 'Après'], encadrer([70, 80, 90, 99, 65, 84])),
    C('Calcule.', ['69 + 1 =', '79 + 1 =', '89 + 1 =', '99 + 1 =', '70 − 1 =', '80 − 1 =', '90 − 1 =', '100 − 1 =']),
    T('Réponds.', [
      'Quel est le nombre juste après 79 ?',
      'Quel est le nombre juste avant 90 ?',
      'Quel est le plus grand nombre à deux chiffres ?',
      'Compte de 69 à 75, puis écris-les.',
    ]),
  ]),
  page(2, 'Les passages de dizaine', 'Attention aux passages de dizaine !', [
    L('Complète les suites.', [
      suite(18, 1, 5, [2]),
      suite(28, 1, 5, [1, 3]),
      suite(57, 1, 5, [3]),
      suite(68, 1, 5, [0, 2]),
      suite(87, 1, 5, [2, 4]),
      suite(37, 1, 5, [1, 3]),
      suite(48, 1, 5, [2]),
      suite(77, 1, 5, [0, 3]),
    ]),
    G('Remplis le tableau, ligne par ligne.', 10, null, [
      suite(1, 1, 10, [2, 5, 8]),
      suite(11, 1, 10, [1, 4, 7]),
      suite(21, 1, 10, [0, 3, 6, 9]),
      suite(31, 1, 10, [2, 4, 6, 8]),
    ]),
    T('Réponds.', [
      'Quel nombre vient après 29 ? Et après 39 ?',
      'Quel nombre vient avant 60 ? Et avant 70 ?',
      'Que se passe-t-il quand on ajoute 1 à 49 ?',
    ]),
  ]),
  page(3, 'Compter à reculons', 'Cette fois, on descend !', [
    L('Complète en reculant de 1 en 1.', [
      suite(20, -1, 6, [2]),
      suite(35, -1, 6, [1, 4]),
      suite(52, -1, 6, [2, 5]),
      suite(71, -1, 6, [1, 4]),
      suite(100, -1, 6, [2, 3]),
      suite(43, -1, 6, [0, 3]),
    ]),
    C('Calcule.', ['30 − 1 =', '50 − 1 =', '61 − 1 =', '70 − 1 =', '81 − 1 =', '90 − 1 =', '41 − 1 =', '100 − 1 =']),
    T('Réponds.', [
      'Compte à reculons de 10 à 1 : ……………………',
      'Compte à reculons de 42 à 35 : ……………………',
      'Compte à reculons de 81 à 74 : ……………………',
      'Compte à reculons de 100 à 93 : ……………………',
    ]),
  ]),
  page(FACILE, 'Les tout premiers nombres', 'On commence tout doucement, jusqu’à 10.', [
    L('Écris le nombre qui manque.', [
      suite(1, 1, 5, [2]),
      suite(2, 1, 5, [1, 3]),
      suite(4, 1, 5, [2]),
      suite(3, 1, 5, [1, 4]),
      suite(5, 1, 5, [0, 2]),
      suite(6, 1, 5, [2, 3]),
    ]),
    P('Écris le nombre avant et le nombre après.', ['Avant', 'Nombre', 'Après'], encadrer([3, 5, 8, 2, 7, 9])),
    C('Calcule.', ['1 + 1 =', '3 + 1 =', '5 + 1 =', '7 + 1 =', '4 − 1 =', '6 − 1 =', '8 − 1 =', '10 − 1 =']),
    T('Réponds.', [
      'Quel est le nombre juste après 6 ?',
      'Quel est le nombre juste avant 4 ?',
      'Écris tous les nombres de 1 à 10.',
    ]),
  ]),
  page(MOYEN, 'La suite jusqu’à 70', 'Les nombres de cinquante à septante.', [
    L('Complète.', [
      suite(48, 1, 6, [2]),
      suite(53, 1, 6, [1, 4]),
      suite(57, 1, 6, [3]),
      suite(62, 1, 6, [2, 5]),
      suite(65, 1, 6, [0, 3]),
      suite(51, 1, 6, [1, 4]),
    ]),
    P('Écris le nombre avant et le nombre après.', ['Avant', 'Nombre', 'Après'], encadrer([50, 55, 60, 66, 69, 58])),
    C('Calcule.', ['49 + 1 =', '54 + 1 =', '59 + 1 =', '64 + 1 =', '51 − 1 =', '56 − 1 =', '60 − 1 =', '70 − 1 =']),
    T('Réponds.', [
      'Quel est le nombre juste après 59 ?',
      'Quel est le nombre juste avant 70 ?',
      'Écris tous les nombres de 61 à 70.',
    ]),
  ]),
  page(3, 'Le tableau des nombres jusqu’à 100', 'Remplis le tableau des nombres.', [
    G('Complète les lignes qui manquent.', 10, null, [
      suite(41, 1, 10, [1, 3, 6, 8]),
      suite(51, 1, 10, [0, 2, 5, 9]),
      suite(61, 1, 10, [1, 4, 7]),
      suite(71, 1, 10, [0, 3, 5, 8]),
      suite(81, 1, 10, [2, 4, 6, 9]),
      suite(91, 1, 10, [1, 3, 7]),
    ]),
    P('Écris le nombre avant et le nombre après.', ['Avant', 'Nombre', 'Après'], encadrer([54, 67, 78, 85, 92, 100])),
    T('Observe le tableau et réponds.', [
      'Que remarques-tu sur le dernier chiffre de chaque colonne ?',
      'Quel nombre se trouve juste au-dessous de 54 ?',
      'Quel nombre se trouve juste au-dessus de 78 ?',
      'Si tu descends d’une ligne, combien ajoutes-tu ?',
    ]),
  ]),
  page(DIFFICILE, 'Le grand défi de la suite', 'Tout ce qu’on sait sur la suite des nombres.', [
    L('Complète, en avant et à reculons.', [
      suite(87, 1, 6, [1, 3]),
      suite(94, 1, 6, [2, 4]),
      suite(79, -1, 6, [1, 4]),
      suite(100, -1, 6, [2, 3]),
      suite(68, 1, 6, [0, 5]),
      suite(91, -1, 6, [1, 3]),
    ]),
    P('Encadre le nombre.', ['Avant', 'Nombre', 'Après'], encadrer([70, 80, 90, 100, 59, 99])),
    C('Calcule.', ['79 + 1 =', '89 + 1 =', '99 + 1 =', '70 − 1 =', '80 − 1 =', '90 − 1 =', '100 − 1 =', '60 − 1 =']),
    T('Réponds.', [
      'Quel nombre vient juste après 99 ?',
      'Compte à reculons de 100 à 90.',
      'Combien de nombres y a-t-il entre 70 et 80 ?',
    ]),
  ]),
]

// ───────────────────────────── Dizaines et unités ─────────────────────────────
fiches['dizaines-unites'] = [
  page(1, 'Dizaines et unités', 'Décompose les nombres en dizaines et unités.', [
    P(
      'Combien de dizaines et d’unités ?',
      ['Nombre', 'Dizaines', 'Unités'],
      decomposer([34, 52, 70, 86, 19, 93, 45, 61, 28, 77]),
    ),
    T('Écris le nombre.', [
      '4 dizaines et 7 unités = ……',
      '6 dizaines et 0 unité = ……',
      '8 dizaines et 5 unités = ……',
      '2 dizaines et 9 unités = ……',
      '9 dizaines et 1 unité = ……',
      '5 dizaines et 3 unités = ……',
    ]),
    C('Calcule.', ['30 + 4 =', '50 + 8 =', '70 + 1 =', '90 + 6 =', '20 + 7 =', '60 + 3 =', '40 + 9 =', '80 + 5 =']),
  ]),
  page(1, 'Compter par paquets de 10', 'Entoure des paquets de 10, puis écris le nombre.', [
    T('Dessine les barres et les points, puis écris le nombre.', [
      '3 barres de 10 et 4 points = ……',
      '5 barres de 10 et 8 points = ……',
      '7 barres de 10 et 1 point = ……',
      '9 barres de 10 et 6 points = ……',
      '4 barres de 10 et 0 point = ……',
      '6 barres de 10 et 2 points = ……',
    ]),
    C('Calcule.', ['30 + 6 =', '40 + 2 =', '60 + 9 =', '70 + 5 =', '80 + 3 =', '90 + 8 =', '20 + 1 =', '50 + 7 =']),
    P(
      'Complète le tableau.',
      ['Nombre', 'Dizaines', 'Unités'],
      decomposer([36, 42, 69, 75, 83, 98]),
    ),
  ]),
  page(2, 'Décomposer les nombres', 'Écris chaque nombre en dizaines et unités.', [
    T('Complète comme dans l’exemple : 47 = 40 + 7.', [
      '35 = …… + ……',
      '68 = …… + ……',
      '72 = …… + ……',
      '94 = …… + ……',
      '26 = …… + ……',
      '81 = …… + ……',
      '53 = …… + ……',
      '19 = …… + ……',
      '60 = …… + ……',
      '47 = …… + ……',
    ]),
    C('Recompose le nombre.', ['60 + 5 =', '20 + 8 =', '70 + 4 =', '90 + 2 =', '50 + 6 =', '30 + 9 =', '80 + 7 =', '40 + 1 =']),
    T('Réponds.', [
      'Combien y a-t-il de dizaines dans 60 ?',
      'Combien y a-t-il d’unités dans 47 ?',
      'Quel nombre vaut 7 dizaines et 7 unités ?',
    ]),
  ]),
  page(2, 'Le chiffre des dizaines', 'Attention : chiffre des dizaines ou nombre de dizaines ?', [
    P(
      'Complète le tableau.',
      ['Nombre', 'Chiffre des dizaines', 'Chiffre des unités'],
      decomposer([27, 40, 58, 63, 79, 85, 91, 14, 36, 72]),
    ),
    T('Réponds.', [
      'Dans 74, quel est le chiffre des dizaines ?',
      'Dans 74, quel est le chiffre des unités ?',
      'Combien y a-t-il de dizaines entières dans 86 ?',
      'Quel nombre a 9 dizaines et 0 unité ?',
      'Quel nombre a 0 dizaine et 8 unités ?',
    ]),
    C('Ajoute ou enlève une dizaine.', ['34 + 10 =', '57 + 10 =', '68 − 10 =', '92 − 10 =', '45 + 10 =', '71 − 10 =']),
  ]),
  page(3, 'Dizaines mélangées', 'Les dizaines dans tous les sens.', [
    T('Écris le nombre.', [
      '7 unités et 3 dizaines = ……',
      '2 unités et 8 dizaines = ……',
      '5 unités et 5 dizaines = ……',
      '0 unité et 6 dizaines = ……',
      '9 unités et 4 dizaines = ……',
      '1 unité et 9 dizaines = ……',
      '6 unités et 2 dizaines = ……',
      '3 unités et 7 dizaines = ……',
    ]),
    C('Ajoute ou enlève une dizaine.', ['26 + 10 =', '48 + 10 =', '53 + 10 =', '67 + 10 =', '39 − 10 =', '74 − 10 =', '85 − 10 =', '91 − 10 =']),
    P('Complète le tableau.', ['Nombre', 'Dizaines', 'Unités'], decomposer([48, 55, 67, 89])),
  ]),
  page(3, 'Jusqu’à cent', 'Toutes les dizaines jusqu’à 100.', [
    P('Complète le tableau.', ['Nombre', 'Dizaines', 'Unités'], decomposer([100, 90, 99, 77, 88, 66, 55, 44])),
    C('Calcule.', ['90 + 9 =', '80 + 8 =', '70 + 7 =', '60 + 6 =', '50 + 5 =', '40 + 4 =', '30 + 3 =', '20 + 2 =']),
    T('Problèmes.', [
      'Globlet a 6 boîtes de 10 billes et 4 billes seules. Combien a-t-il de billes ?',
      'Zoé range 100 perles par paquets de 10. Combien fait-elle de paquets ?',
      'Il y a 8 dizaines de graines et 7 graines. Combien de graines en tout ?',
      'Combien de paquets de 10 peut-on faire avec 95 perles ? Combien en reste-t-il ?',
    ]),
  ]),
  page(FACILE, 'Les petites dizaines', 'Les nombres jusqu’à 39, en dizaines et unités.', [
    P('Combien de dizaines et d’unités ?', ['Nombre', 'Dizaines', 'Unités'], decomposer([12, 15, 21, 24, 30, 33, 18, 27])),
    T('Écris le nombre.', [
      '1 dizaine et 4 unités = ……',
      '2 dizaines et 6 unités = ……',
      '3 dizaines et 0 unité = ……',
      '1 dizaine et 9 unités = ……',
      '2 dizaines et 2 unités = ……',
      '3 dizaines et 7 unités = ……',
    ]),
    C('Calcule.', ['10 + 5 =', '20 + 3 =', '30 + 8 =', '10 + 9 =', '20 + 7 =', '30 + 1 =']),
  ]),
  page(MOYEN, 'Dizaines jusqu’à 69', 'Les nombres de quarante à septante.', [
    P('Combien de dizaines et d’unités ?', ['Nombre', 'Dizaines', 'Unités'], decomposer([42, 47, 51, 55, 60, 64, 68, 49])),
    T('Complète comme dans l’exemple : 47 = 40 + 7.', [
      '43 = …… + ……',
      '56 = …… + ……',
      '61 = …… + ……',
      '48 = …… + ……',
      '52 = …… + ……',
      '67 = …… + ……',
    ]),
    C('Calcule.', ['40 + 6 =', '50 + 2 =', '60 + 9 =', '40 + 3 =', '50 + 8 =', '60 + 4 =']),
  ]),
  page(DIFFICILE, 'Le défi des dizaines', 'Dizaines et unités dans tous les sens, jusqu’à 100.', [
    P('Complète le tableau.', ['Nombre', 'Dizaines', 'Unités'], decomposer([76, 83, 89, 94, 97, 100, 71, 68])),
    T('Écris le nombre.', [
      '9 unités et 7 dizaines = ……',
      '3 unités et 9 dizaines = ……',
      '0 unité et 10 dizaines = ……',
      '8 unités et 8 dizaines = ……',
      '5 unités et 9 dizaines = ……',
      '1 unité et 7 dizaines = ……',
    ]),
    C('Ajoute ou enlève une dizaine.', ['74 + 10 =', '86 + 10 =', '91 − 10 =', '100 − 10 =', '69 + 10 =', '83 − 10 =']),
    T('Problèmes.', [
      'Combien de paquets de 10 dans 87 perles ? Combien en reste-t-il ?',
      'Quel nombre a 9 dizaines et autant d’unités que de dizaines ?',
    ]),
  ]),
]

// ───────────────────────────── Du mot au nombre ─────────────────────────────
fiches['mot-nombre'] = [
  page(1, 'Du mot au nombre jusqu’à 20', 'Écris en chiffres les nombres écrits en lettres.', [
    T('Écris en chiffres.', [
      'sept = ……',
      'onze = ……',
      'treize = ……',
      'quinze = ……',
      'dix-sept = ……',
      'vingt = ……',
      'neuf = ……',
      'quatorze = ……',
      'dix-huit = ……',
      'douze = ……',
    ]),
    T('Écris en lettres.', [
      '4 = ……………………',
      '9 = ……………………',
      '12 = ……………………',
      '16 = ……………………',
      '18 = ……………………',
      '20 = ……………………',
    ]),
    T('Range du plus petit au plus grand.', [
      'sept — treize — quatre → …… , …… , ……',
      'vingt — onze — seize → …… , …… , ……',
      'dix — deux — dix-huit → …… , …… , ……',
    ]),
    C('Calcule, puis écris la réponse en lettres.', ['5 + 3 =', '10 + 4 =', '12 + 6 =', '9 + 2 =', '15 − 5 =', '20 − 8 =']),
  ]),
  page(1, 'Du mot au nombre jusqu’à 69', 'Écris en chiffres les nombres écrits en lettres.', [
    T('Écris en chiffres.', [
      'vingt-trois = ……',
      'trente et un = ……',
      'quarante-six = ……',
      'cinquante-deux = ……',
      'soixante et onze… attention, ce nombre existe-t-il ?',
      'soixante-cinq = ……',
      'trente-huit = ……',
      'quarante-neuf = ……',
      'cinquante-sept = ……',
      'vingt-six = ……',
    ]),
    T('Écris en lettres.', [
      '17 = ……………………',
      '38 = ……………………',
      '44 = ……………………',
      '59 = ……………………',
      '62 = ……………………',
      '25 = ……………………',
    ]),
    P('Écris le nombre en chiffres.', ['En lettres', 'En chiffres'], [
      ['vingt-neuf', null],
      ['trente-quatre', null],
      ['quarante-deux', null],
      ['cinquante-six', null],
      ['soixante-trois', null],
      ['vingt et un', null],
    ]),
  ]),
  page(2, 'Septante, huitante, nonante', 'Les nombres de 70 à 100, en lettres et en chiffres.', [
    P('Écris le bon nombre.', ['En lettres', 'En chiffres'], [
      ['septante', null],
      ['septante-huit', null],
      ['huitante', null],
      ['huitante-quatre', null],
      ['nonante', null],
      ['nonante-six', null],
      ['septante-trois', null],
      ['nonante-neuf', null],
      ['huitante-six', null],
      ['septante-cinq', null],
    ]),
    T('Écris en lettres.', [
      '70 = ……………………',
      '83 = ……………………',
      '95 = ……………………',
      '100 = ……………………',
      '77 = ……………………',
      '89 = ……………………',
    ]),
    T('Réponds.', [
      'Comment dit-on 70 en Suisse romande ?',
      'Comment dit-on 90 en Suisse romande ?',
      'Écris le nombre qui vient juste après septante-neuf.',
      'Écris le nombre qui vient juste avant nonante.',
      'Combien y a-t-il entre huitante et nonante ?',
    ]),
  ]),
  page(2, 'Les nombres qui se ressemblent', 'Lis bien : ces nombres se ressemblent !', [
    T('Écris en chiffres.', [
      'septante-deux = ……',
      'septante-sept = ……',
      'huitante-un = ……',
      'nonante-et-un… ou nonante-un ? Écris le nombre.',
      'septante-six = ……',
      'huitante-sept = ……',
      'nonante-quatre = ……',
      'septante-neuf = ……',
    ]),
    P('Écris chaque nombre en lettres.', ['En chiffres', 'En lettres'], [
      [74, null],
      [47, null],
      [86, null],
      [68, null],
      [91, null],
      [19, null],
      [52, null],
      [25, null],
    ]),
    T('Réponds.', [
      'Quel nombre est le plus grand : huitante-six ou soixante-huit ?',
      'Lequel est le plus petit : 59 ou 95 ?',
    ]),
    T('Écris en chiffres.', ['nonante-sept = ……', 'septante-neuf = ……']),
  ]),
  page(3, 'Lire les grands nombres', 'Les nombres jusqu’à 100 en lettres.', [
    T('Écris en chiffres.', [
      'quarante-huit = ……',
      'cinquante-neuf = ……',
      'septante-quatre = ……',
      'huitante-deux = ……',
      'nonante-cinq = ……',
      'cent = ……',
      'septante et un = ……',
      'huitante-neuf = ……',
      'nonante-trois = ……',
      'soixante-six = ……',
    ]),
    T('Écris en lettres.', [
      '26 = ……………………',
      '53 = ……………………',
      '71 = ……………………',
      '88 = ……………………',
      '97 = ……………………',
      '100 = ……………………',
    ]),
    P('Écris le nombre en chiffres.', ['En lettres', 'En chiffres'], [
      ['septante-six', null],
      ['huitante-trois', null],
      ['nonante-huit', null],
      ['soixante-quatre', null],
      ['quarante-sept', null],
      ['trente-cinq', null],
    ]),
  ]),
  page(3, 'Dictée de nombres', 'Un adulte dicte, tu écris. Les nombres à dicter sont en bas de la feuille.', [
    // Une grille de 24 cases vides : l'enfant écrit un nombre par case.
    G('Écris les nombres dictés, une case par nombre.', 4, null, [
      [null, null, null, null],
      [null, null, null, null],
      [null, null, null, null],
      [null, null, null, null],
      [null, null, null, null],
      [null, null, null, null],
      [null, null, null, null],
      [null, null, null, null],
      [null, null, null, null],
    ]),
    T('Écris ces nombres en lettres, puis relis-les à voix haute.', [
      '35 = ……………………',
      '62 = ……………………',
      '79 = ……………………',
      '84 = ……………………',
      '93 = ……………………',
      '100 = ……………………',
      '48 = ……………………',
      '71 = ……………………',
    ]),
    T('Écris en chiffres.', [
      'septante-cinq = ……',
      'huitante-huit = ……',
      'nonante-deux = ……',
      'soixante-sept = ……',
      'quarante-trois = ……',
      'cinquante-neuf = ……',
    ]),
    // Autant de nombres que de cases ci-dessus (36), pour que la dictée aille au bout.
    T('Pour l’adulte : nombres à dicter, dans cet ordre.', [
      '14 — 41 — 27 — 72 — 36 — 63 — 58 — 85 — 70',
      '77 — 80 — 88 — 90 — 99 — 100 — 19 — 26 — 62',
      '45 — 54 — 31 — 93 — 17 — 71 — 48 — 84 — 35',
      '53 — 69 — 96 — 22 — 78 — 87 — 60 — 16 — 61',
    ]),
  ]),
  page(FACILE, 'Les nombres jusqu’à dix', 'Les tout premiers mots-nombres.', [
    T('Écris en chiffres.', [
      'un = ……',
      'trois = ……',
      'cinq = ……',
      'sept = ……',
      'neuf = ……',
      'deux = ……',
      'quatre = ……',
      'six = ……',
      'huit = ……',
      'dix = ……',
    ]),
    T('Écris en lettres.', [
      '2 = ……………………',
      '5 = ……………………',
      '7 = ……………………',
      '10 = ……………………',
      '3 = ……………………',
      '8 = ……………………',
    ]),
    P('Écris le bon nombre.', ['En lettres', 'En chiffres'], [
      ['zéro', null],
      ['quatre', null],
      ['six', null],
      ['neuf', null],
      ['deux', null],
      ['sept', null],
    ]),
    T('Range du plus petit au plus grand.', [
      'cinq — deux — huit → …… , …… , ……',
      'dix — un — six → …… , …… , ……',
      'quatre — neuf — trois → …… , …… , ……',
    ]),
    C('Calcule, puis écris la réponse en lettres.', ['2 + 3 =', '4 + 1 =', '5 + 2 =', '6 − 2 =', '9 − 3 =', '10 − 4 =']),
  ]),
  page(MOYEN, 'Les dizaines en lettres', 'Vingt, trente, quarante… jusqu’à cent.', [
    P('Écris le bon nombre.', ['En lettres', 'En chiffres'], [
      ['vingt', null],
      ['trente', null],
      ['quarante', null],
      ['cinquante', null],
      ['soixante', null],
      ['septante', null],
      ['huitante', null],
      ['nonante', null],
      ['cent', null],
    ]),
    T('Écris en lettres.', ['20 = ……………………', '40 = ……………………', '60 = ……………………', '80 = ……………………', '100 = ……………………']),
    T('Réponds.', [
      'Quelle dizaine vient après soixante ?',
      'Quelle dizaine vient avant nonante ?',
    ]),
  ]),
  page(DIFFICILE, 'Le défi des mots-nombres', 'Les nombres les plus difficiles à écrire.', [
    T('Écris en chiffres.', [
      'septante et un = ……',
      'septante-huit = ……',
      'huitante-cinq = ……',
      'huitante-neuf = ……',
      'nonante et un = ……',
      'nonante-sept = ……',
      'soixante-douze… existe-t-il ? Explique.',
      'quatre-vingt-dix… comment dit-on chez nous ?',
    ]),
    T('Écris en lettres.', [
      '73 = ……………………',
      '81 = ……………………',
      '88 = ……………………',
      '92 = ……………………',
      '99 = ……………………',
      '100 = ……………………',
    ]),
    P('Écris chaque nombre en lettres.', ['En chiffres', 'En lettres'], [
      [77, null],
      [84, null],
      [96, null],
      [70, null],
      [90, null],
      [80, null],
    ]),
  ]),
]

// ───────────────────────────── Comparer et ranger ─────────────────────────────
fiches.comparaison = [
  page(1, 'Plus grand, plus petit', 'Complète avec <, > ou =.', [
    C('Écris <, > ou = entre les deux nombres.', [
      '34 …… 43',
      '68 …… 68',
      '71 …… 17',
      '59 …… 60',
      '90 …… 89',
      '25 …… 52',
      '46 …… 46',
      '78 …… 87',
      '100 …… 99',
      '13 …… 31',
    ]),
    T('Range du plus petit au plus grand.', [
      '45 — 54 — 44 → …… , …… , ……',
      '78 — 87 — 70 → …… , …… , ……',
      '91 — 19 — 99 → …… , …… , ……',
      '36 — 63 — 33 → …… , …… , ……',
    ]),
    T('Entoure le plus grand nombre de chaque ligne.', [
      '23 — 32 — 13',
      '67 — 76 — 60',
      '88 — 85 — 80',
      '49 — 94 — 44',
      '51 — 15 — 55',
      '72 — 27 — 70',
    ]),
  ]),
  page(1, 'Les signes < et >', 'La pointe du signe montre toujours le plus petit.', [
    C('Écris <, > ou =.', [
      '12 …… 21',
      '40 …… 39',
      '55 …… 55',
      '67 …… 76',
      '83 …… 38',
      '94 …… 49',
      '28 …… 30',
      '71 …… 70',
      '66 …… 66',
      '19 …… 91',
    ]),
    T('Complète avec un nombre qui convient.', [
      '34 < ……',
      '…… > 58',
      '67 > ……',
      '…… < 42',
      '…… = 79',
      '85 < ……',
      '…… > 23',
      '50 > ……',
    ]),
    T('Vrai ou faux ?', [
      '45 < 54 → ………',
      '70 > 69 → ………',
      '88 = 80 + 8 → ………',
      '91 < 19 → ………',
    ]),
  ]),
  page(2, 'Ranger les nombres', 'Du plus petit au plus grand, puis l’inverse.', [
    T('Range du plus petit au plus grand.', [
      '23 — 32 — 13 — 31 → …… , …… , …… , ……',
      '68 — 86 — 60 — 80 → …… , …… , …… , ……',
      '47 — 74 — 44 — 77 → …… , …… , …… , ……',
      '55 — 15 — 51 — 11 → …… , …… , …… , ……',
    ]),
    T('Range du plus grand au plus petit.', [
      '92 — 29 — 99 — 22 → …… , …… , …… , ……',
      '76 — 67 — 70 — 60 → …… , …… , …… , ……',
      '38 — 83 — 33 — 88 → …… , …… , …… , ……',
      '100 — 10 — 1 — 11 → …… , …… , …… , ……',
    ]),
    C('Écris <, > ou =.', ['27 …… 72', '64 …… 46', '81 …… 81', '95 …… 59', '30 …… 29', '77 …… 78', '42 …… 24', '69 …… 70']),
    T('Entoure le plus petit nombre de chaque ligne.', [
      '34 — 43 — 33',
      '78 — 87 — 70',
      '95 — 59 — 99',
      '26 — 62 — 22',
    ]),
  ]),
  page(2, 'Encadrer et intercaler', 'Trouve les nombres qui manquent.', [
    P(
      'Encadre le nombre entre le précédent et le suivant.',
      ['Avant', 'Nombre', 'Après'],
      encadrer([36, 59, 80, 99, 41, 70, 25, 64]),
    ),
    T('Intercale un nombre.', [
      '23 < …… < 25',
      '47 < …… < 52',
      '69 < …… < 71',
      '84 < …… < 90',
      '55 < …… < 58',
      '91 < …… < 95',
      '38 < …… < 41',
      '12 < …… < 16',
    ]),
    T('Réponds.', [
      'Quel nombre est juste entre 40 et 42 ?',
      'Combien de nombres y a-t-il entre 50 et 55 ?',
    ]),
  ]),
  page(3, 'Encadrer à la dizaine', 'Entre quelles dizaines se trouve le nombre ?', [
    T('Encadre entre deux dizaines entières, comme ceci : 40 < 47 < 50.', [
      '…… < 23 < ……',
      '…… < 38 < ……',
      '…… < 54 < ……',
      '…… < 61 < ……',
      '…… < 76 < ……',
      '…… < 89 < ……',
      '…… < 95 < ……',
      '…… < 17 < ……',
      '…… < 42 < ……',
      '…… < 68 < ……',
    ]),
    T('Quelle dizaine est la plus proche ?', [
      '27 est plus proche de …… que de ……',
      '42 est plus proche de …… que de ……',
      '68 est plus proche de …… que de ……',
      '91 est plus proche de …… que de ……',
      '35 est juste au milieu de …… et ……',
    ]),
    C('Écris <, > ou =.', ['47 …… 50', '62 …… 60', '78 …… 80', '93 …… 90', '35 …… 30', '84 …… 90']),
  ]),
  page(3, 'Le grand défi des comparaisons', 'Tout ce qu’on a appris, mélangé.', [
    C('Écris <, > ou =.', [
      '49 …… 94',
      '70 …… 69',
      '88 …… 88',
      '35 …… 53',
      '100 …… 99',
      '61 …… 16',
      '77 …… 70',
      '24 …… 42',
    ]),
    T('Range du plus petit au plus grand.', [
      '100 — 10 — 1 — 11 → …… , …… , …… , ……',
      '72 — 27 — 77 — 22 → …… , …… , …… , ……',
      '58 — 85 — 55 — 88 → …… , …… , …… , ……',
    ]),
    T('Encadre entre deux dizaines.', ['…… < 36 < ……', '…… < 71 < ……', '…… < 94 < ……', '…… < 58 < ……', '…… < 83 < ……']),
    T('Intercale un nombre.', ['45 < …… < 48', '66 < …… < 69', '91 < …… < 94']),
    T('Problèmes.', [
      'Globlet a 58 pièces, Zoé en a 85. Qui en a le plus ?',
      'Quel est le plus grand nombre que tu peux écrire avec les chiffres 4 et 7 ?',
      'Quel est le plus petit nombre que tu peux écrire avec les chiffres 4 et 7 ?',
    ]),
  ]),
  page(FACILE, 'Plus grand ou plus petit ?', 'On compare des petits nombres.', [
    C('Écris <, > ou =.', ['3 …… 7', '9 …… 4', '6 …… 6', '2 …… 8', '10 …… 5', '7 …… 7', '1 …… 9', '8 …… 3']),
    T('Entoure le plus grand nombre de chaque ligne.', [
      '4 — 7 — 2',
      '9 — 3 — 6',
      '5 — 8 — 1',
      '10 — 6 — 3',
    ]),
    T('Range du plus petit au plus grand.', [
      '5 — 2 — 8 → …… , …… , ……',
      '9 — 4 — 6 → …… , …… , ……',
      '3 — 10 — 7 → …… , …… , ……',
    ]),
  ]),
  page(MOYEN, 'Comparer jusqu’à 69', 'Les nombres de deux chiffres, à comparer.', [
    C('Écris <, > ou =.', ['24 …… 42', '38 …… 38', '51 …… 15', '47 …… 50', '63 …… 36', '29 …… 30', '56 …… 65', '40 …… 39']),
    P('Encadre le nombre.', ['Avant', 'Nombre', 'Après'], encadrer([25, 39, 46, 50, 61, 68])),
    T('Range du plus petit au plus grand.', [
      '34 — 43 — 33 — 44 → …… , …… , …… , ……',
      '52 — 25 — 55 — 22 → …… , …… , …… , ……',
    ]),
  ]),
  page(DIFFICILE, 'Comparer jusqu’à 100', 'Les grands nombres, et les pièges.', [
    C('Écris <, > ou =.', ['78 …… 87', '99 …… 100', '84 …… 84', '91 …… 19', '70 …… 69', '96 …… 69', '100 …… 10', '77 …… 70']),
    T('Intercale un nombre.', ['78 < …… < 81', '89 < …… < 92', '95 < …… < 99', '69 < …… < 72']),
    T('Range du plus grand au plus petit.', [
      '87 — 78 — 88 — 77 → …… , …… , …… , ……',
      '100 — 99 — 90 — 9 → …… , …… , …… , ……',
    ]),
    T('Problèmes.', [
      'Quel est le plus grand nombre à deux chiffres ?',
      'Avec les chiffres 9 et 6, écris le plus grand et le plus petit nombre.',
    ]),
  ]),
]

// ───────────────────────────── Bonds de 2 ─────────────────────────────
fiches['bonds-2'] = [
  page(1, 'Compter de 2 en 2 jusqu’à 20', 'Avance de deux en deux.', [
    L('Complète les suites de 2 en 2.', [
      suite(2, 2, 7, [3, 4, 6]),
      suite(0, 2, 7, [1, 3, 5]),
      suite(4, 2, 7, [2, 4, 6]),
      suite(10, 2, 7, [1, 4, 5]),
      suite(6, 2, 7, [2, 3, 6]),
    ]),
    C('Ajoute 2.', ['4 + 2 =', '7 + 2 =', '9 + 2 =', '12 + 2 =', '15 + 2 =', '18 + 2 =', '11 + 2 =', '16 + 2 =']),
    T('Réponds.', [
      'Compte de 2 en 2 de 0 à 20 : ……………………',
      'Ces nombres sont-ils pairs ou impairs ?',
      'Compte de 2 en 2 de 1 à 19 : ……………………',
      'Combien de bonds de 2 pour aller de 0 à 10 ?',
    ]),
  ]),
  page(1, 'Compter de 2 en 2 jusqu’à 50', 'Avance de deux en deux.', [
    L('Complète les suites de 2 en 2.', [
      suite(20, 2, 7, [2, 4, 6]),
      suite(24, 2, 7, [1, 3, 5]),
      suite(30, 2, 7, [2, 5, 6]),
      suite(36, 2, 7, [1, 4, 6]),
      suite(40, 2, 7, [2, 3, 5]),
    ]),
    C('Ajoute ou enlève 2.', ['22 + 2 =', '28 + 2 =', '34 + 2 =', '39 + 2 =', '26 − 2 =', '31 − 2 =', '44 − 2 =', '50 − 2 =']),
    T('Réponds.', [
      'Compte de 2 en 2 de 20 à 40 : ……………………',
      'Compte de 2 en 2 de 31 à 45 : ……………………',
      'En partant de 0 de 2 en 2, tombes-tu sur 37 ?',
    ]),
  ]),
  page(2, 'De 2 en 2 jusqu’à 100', 'Les grands bonds de deux.', [
    L('Complète.', [
      suite(60, 2, 7, [2, 4, 6]),
      suite(74, 2, 7, [1, 3, 5]),
      suite(86, 2, 7, [2, 3, 6]),
      suite(88, 2, 7, [1, 4, 5]),
    ]),
    L('Compte à reculons de 2 en 2.', [
      suite(30, -2, 7, [2, 4, 6]),
      suite(50, -2, 7, [1, 4, 5]),
      suite(100, -2, 7, [2, 3, 6]),
      suite(76, -2, 7, [1, 3, 5]),
    ]),
    C('Ajoute ou enlève 2.', ['68 + 2 =', '79 + 2 =', '84 + 2 =', '98 + 2 =', '72 − 2 =', '81 − 2 =', '90 − 2 =', '100 − 2 =']),
  ]),
  page(2, 'Les nombres pairs', 'Les nombres pairs se terminent par 0, 2, 4, 6 ou 8.', [
    T('Entoure les nombres pairs.', [
      '12 — 15 — 18 — 21 — 24',
      '33 — 36 — 39 — 40 — 45',
      '52 — 57 — 58 — 61 — 66',
      '74 — 77 — 80 — 83 — 88',
      '91 — 94 — 97 — 99 — 100',
    ]),
    L('Complète la suite des nombres pairs.', [
      suite(50, 2, 7, [1, 3, 5]),
      suite(62, 2, 7, [2, 4, 6]),
      suite(78, 2, 7, [1, 3, 4]),
      suite(86, 2, 7, [2, 5, 6]),
    ]),
    T('Réponds.', [
      'Écris les cinq premiers nombres pairs : ……………………',
      'Le nombre 56 est-il pair ? Pourquoi ?',
      'Combien y a-t-il de nombres pairs entre 1 et 20 ?',
    ]),
  ]),
  page(3, 'Les nombres impairs', 'Les nombres impairs se terminent par 1, 3, 5, 7 ou 9.', [
    L('Complète la suite des nombres impairs.', [
      suite(1, 2, 7, [2, 4, 6]),
      suite(21, 2, 7, [1, 3, 5]),
      suite(45, 2, 7, [2, 4, 6]),
      suite(71, 2, 7, [1, 4, 5]),
      suite(85, 2, 7, [2, 3, 6]),
    ]),
    T('Entoure les nombres impairs.', [
      '11 — 14 — 17 — 20 — 23',
      '34 — 37 — 40 — 43 — 46',
      '65 — 68 — 71 — 74 — 77',
      '82 — 85 — 88 — 91 — 94',
    ]),
    T('Réponds.', [
      'Écris les nombres impairs entre 10 et 20 : ……………………',
      'Le nombre 47 est-il pair ou impair ?',
      'Après un nombre pair, le nombre suivant est-il pair ou impair ?',
    ]),
  ]),
  page(3, 'Les trous au milieu', 'Attention, les trous ne sont pas toujours à la fin !', [
    L('Complète les suites de 2 en 2.', [
      suite(6, 2, 8, [1, 3, 5, 7]),
      suite(28, 2, 8, [2, 4, 6]),
      suite(44, 2, 8, [1, 3, 5, 7]),
      suite(66, 2, 8, [2, 5, 6]),
      suite(82, 2, 8, [1, 4, 6, 7]),
    ]),
    C('Calcule.', ['14 + 2 =', '29 + 2 =', '48 + 2 =', '67 + 2 =', '36 − 2 =', '51 − 2 =', '70 − 2 =', '95 − 2 =']),
    T('Problèmes.', [
      'Globlet avance de 2 en 2 depuis 0. Tombe-t-il sur 17 ?',
      'Zoé range ses chaussures par paires. Avec 14 chaussures, combien de paires ?',
      'Combien y a-t-il de nombres pairs entre 1 et 10 ?',
      'Il y a 9 paires de gants. Combien de gants en tout ?',
    ]),
  ]),
  page(FACILE, 'Les premiers bonds de 2', 'De deux en deux, jusqu’à 20.', [
    L('Complète les suites de 2 en 2.', [
      suite(0, 2, 6, [2, 4]),
      suite(2, 2, 6, [1, 3]),
      suite(4, 2, 6, [2, 5]),
      suite(6, 2, 6, [1, 4]),
      suite(8, 2, 6, [2, 3]),
    ]),
    C('Ajoute 2.', ['2 + 2 =', '4 + 2 =', '6 + 2 =', '8 + 2 =', '10 + 2 =', '12 + 2 =']),
    T('Réponds.', [
      'Compte de 2 en 2 de 0 à 10 : ……………………',
      'Après 8, quel nombre vient en comptant de 2 en 2 ?',
    ]),
  ]),
  page(MOYEN, 'De 2 en 2 jusqu’à 70', 'Les bonds de deux, plus loin.', [
    L('Complète.', [
      suite(44, 2, 6, [2, 4]),
      suite(50, 2, 6, [1, 3]),
      suite(56, 2, 6, [2, 5]),
      suite(60, 2, 6, [1, 4]),
      suite(48, 2, 6, [2, 3]),
    ]),
    C('Ajoute ou enlève 2.', ['46 + 2 =', '52 + 2 =', '58 + 2 =', '64 + 2 =', '50 − 2 =', '56 − 2 =', '62 − 2 =', '70 − 2 =']),
    T('Réponds.', [
      'Compte de 2 en 2 de 50 à 60 : ……………………',
      'En partant de 0 de 2 en 2, tombes-tu sur 55 ?',
    ]),
  ]),
  page(DIFFICILE, 'Le défi des bonds de 2', 'Pairs, impairs, et à reculons.', [
    L('Complète, en avant et à reculons.', [
      suite(80, 2, 7, [2, 4, 6]),
      suite(85, 2, 7, [1, 3, 5]),
      suite(100, -2, 7, [2, 4, 6]),
      suite(87, -2, 7, [1, 3, 5]),
      suite(74, 2, 7, [2, 3, 5]),
      suite(96, -2, 7, [1, 4, 6]),
    ]),
    C('Calcule.', ['78 + 2 =', '86 + 2 =', '94 + 2 =', '98 + 2 =', '84 − 2 =', '90 − 2 =', '96 − 2 =', '100 − 2 =']),
    T('Réponds.', [
      'Écris les nombres pairs entre 90 et 100 : ……………………',
      'Écris les nombres impairs entre 85 et 95 : ……………………',
      'Le nombre 100 est-il pair ou impair ?',
    ]),
  ]),
]

// ───────────────────────────── Bonds de 5 ─────────────────────────────
fiches['bonds-5'] = [
  page(1, 'Compter de 5 en 5 jusqu’à 50', 'Avance de cinq en cinq.', [
    L('Complète les suites de 5 en 5.', [
      suite(5, 5, 7, [3, 4, 6]),
      suite(0, 5, 7, [1, 3, 5]),
      suite(25, 5, 7, [2, 4, 6]),
      suite(20, 5, 7, [1, 4, 5]),
      suite(10, 5, 7, [2, 3, 6]),
    ]),
    C('Ajoute 5.', ['5 + 5 =', '10 + 5 =', '20 + 5 =', '35 + 5 =', '40 + 5 =', '45 + 5 =', '15 + 5 =', '30 + 5 =']),
    T('Réponds.', [
      'Compte de 5 en 5 de 0 à 50 : ……………………',
      'Par quel chiffre se terminent tous ces nombres ?',
      'Combien de bonds de 5 pour aller de 0 à 30 ?',
    ]),
  ]),
  page(1, 'De 5 en 5 jusqu’à 100', 'Les grands bonds de cinq.', [
    L('Complète.', [
      suite(50, 5, 7, [2, 4, 6]),
      suite(60, 5, 7, [1, 3, 5]),
      suite(65, 5, 7, [2, 4, 6]),
      suite(55, 5, 7, [1, 4, 5]),
    ]),
    L('Compte à reculons de 5 en 5.', [
      suite(100, -5, 7, [2, 4, 6]),
      suite(75, -5, 7, [1, 4, 5]),
      suite(60, -5, 7, [2, 3, 6]),
      suite(90, -5, 7, [1, 3, 5]),
    ]),
    C('Ajoute ou enlève 5.', ['55 + 5 =', '70 + 5 =', '85 + 5 =', '95 + 5 =', '60 − 5 =', '75 − 5 =', '90 − 5 =', '100 − 5 =']),
  ]),
  page(2, 'Les bonds de 5 en partant d’ailleurs', 'On part d’un autre nombre, mais on avance toujours de 5.', [
    L('Complète.', [
      suite(2, 5, 7, [2, 4, 6]),
      suite(3, 5, 7, [1, 3, 5]),
      suite(7, 5, 7, [2, 5, 6]),
      suite(11, 5, 7, [1, 4, 6]),
      suite(23, 5, 7, [2, 3, 5]),
    ]),
    C('Ajoute 5.', ['12 + 5 =', '27 + 5 =', '38 + 5 =', '46 + 5 =', '59 + 5 =', '63 + 5 =', '74 + 5 =', '88 + 5 =']),
    T('Réponds.', [
      'En partant de 3 et en avançant de 5 en 5, tombes-tu sur 28 ?',
      'En partant de 0 et en avançant de 5 en 5, tombes-tu sur 42 ?',
      'En partant de 2, quels sont les quatre nombres suivants de 5 en 5 ?',
    ]),
  ]),
  page(2, 'Les cinq et les dix', 'De 5 en 5, une fois sur deux on tombe sur une dizaine.', [
    L('Complète de 5 en 5.', [
      suite(5, 5, 9, [1, 3, 5, 7]),
      suite(40, 5, 9, [2, 4, 6, 8]),
      suite(0, 5, 9, [1, 4, 6, 7]),
    ]),
    T('Entoure les nombres où l’on tombe en comptant de 5 en 5 depuis 0.', [
      '10 — 12 — 15 — 18 — 20',
      '25 — 27 — 30 — 33 — 35',
      '45 — 48 — 50 — 55 — 57',
      '60 — 64 — 65 — 70 — 72',
    ]),
    C('Calcule.', ['5 + 5 =', '15 + 5 =', '35 + 5 =', '45 + 5 =', '65 + 5 =', '95 + 5 =', '25 + 5 =', '75 + 5 =']),
  ]),
  page(3, 'Les grands bonds', 'De 5 en 5, de plus en plus loin.', [
    L('Complète.', [
      suite(30, 5, 8, [1, 3, 5, 7]),
      suite(45, 5, 8, [2, 4, 6]),
      suite(60, 5, 8, [1, 3, 6, 7]),
      suite(15, 5, 8, [2, 4, 5]),
    ]),
    C('Calcule.', ['20 + 15 =', '30 + 25 =', '45 + 15 =', '50 + 25 =', '60 − 15 =', '75 − 25 =', '85 − 15 =', '100 − 25 =']),
    T('Problèmes.', [
      'Globlet gagne 5 pièces par question. Après 6 questions, combien de pièces ?',
      'Une main a 5 doigts. Combien de doigts pour 8 mains ?',
      'Zoé compte de 5 en 5 jusqu’à 60. Combien de bonds fait-elle ?',
    ]),
  ]),
  page(3, 'Compter l’argent de 5 en 5', 'Les pièces de 5, comme à la boutique de Globlet.', [
    C('Combien de pièces en tout ?', [
      '5 + 5 + 5 =',
      '5 + 5 + 5 + 5 =',
      '10 + 5 + 5 =',
      '20 + 5 + 5 =',
      '25 + 5 =',
      '50 + 5 + 5 =',
      '5 + 5 + 5 + 5 + 5 =',
      '30 + 5 + 5 =',
    ]),
    P('Combien de pièces de 5 faut-il ?', ['Montant', 'Nombre de pièces de 5'], [
      [10, null],
      [25, null],
      [40, null],
      [55, null],
      [70, null],
      [100, null],
      [15, null],
      [60, null],
    ]),
    T('Problèmes.', [
      'Globlet a 7 pièces de 5. Combien a-t-il en tout ?',
      'Un objet coûte 45 pièces. Combien de pièces de 5 faut-il ?',
      'Zoé a 30 pièces. Combien de pièces de 5 cela fait-il ?',
      'Avec 12 pièces de 5, combien Globlet a-t-il de pièces ?',
      'Un objet coûte 65 pièces, Globlet a 11 pièces de 5. Peut-il l’acheter ?',
    ]),
  ]),
  page(FACILE, 'Les premiers bonds de 5', 'De cinq en cinq, jusqu’à 30.', [
    L('Complète les suites de 5 en 5.', [
      suite(0, 5, 6, [2, 4]),
      suite(5, 5, 6, [1, 3]),
      suite(0, 5, 6, [1, 5]),
      suite(5, 5, 6, [2, 4]),
    ]),
    C('Ajoute 5.', ['0 + 5 =', '5 + 5 =', '10 + 5 =', '15 + 5 =', '20 + 5 =', '25 + 5 =']),
    T('Réponds.', [
      'Compte de 5 en 5 de 0 à 30 : ……………………',
      'Par quel chiffre finissent ces nombres ?',
    ]),
  ]),
  page(MOYEN, 'De 5 en 5 jusqu’à 70', 'Les bonds de cinq, plus loin.', [
    L('Complète.', [
      suite(30, 5, 6, [2, 4]),
      suite(35, 5, 6, [1, 3]),
      suite(40, 5, 6, [2, 5]),
      suite(25, 5, 6, [1, 4]),
    ]),
    C('Ajoute ou enlève 5.', ['35 + 5 =', '45 + 5 =', '55 + 5 =', '65 + 5 =', '40 − 5 =', '50 − 5 =', '60 − 5 =', '70 − 5 =']),
    T('Réponds.', [
      'Compte de 5 en 5 de 30 à 60 : ……………………',
      'Combien de bonds de 5 pour aller de 20 à 50 ?',
    ]),
  ]),
  page(DIFFICILE, 'Le défi des bonds de 5', 'De 5 en 5, jusqu’à 100 et à reculons.', [
    L('Complète, en avant et à reculons.', [
      suite(65, 5, 7, [2, 4, 6]),
      suite(70, 5, 7, [1, 3, 5]),
      suite(100, -5, 7, [2, 4, 6]),
      suite(95, -5, 7, [1, 3, 5]),
      suite(60, 5, 7, [2, 3, 5]),
      suite(90, -5, 7, [1, 4, 6]),
    ]),
    C('Calcule.', ['75 + 5 =', '85 + 5 =', '90 + 5 =', '95 + 5 =', '80 − 5 =', '90 − 5 =', '95 − 5 =', '100 − 5 =']),
    T('Problèmes.', [
      'Globlet gagne 5 pièces par question. Après 20 questions, combien ?',
      'Un objet coûte 100 pièces. Combien de pièces de 5 faut-il ?',
      'En comptant de 5 en 5 depuis 0, tombes-tu sur 93 ?',
    ]),
  ]),
]

// ───────────────────────────── Bonds de 10 ─────────────────────────────
fiches['bonds-10'] = [
  page(1, 'Compter de 10 en 10', 'Avance de dix en dix.', [
    L('Complète les suites de 10 en 10.', [
      suite(10, 10, 7, [3, 4, 6]),
      suite(20, 10, 7, [1, 3, 5]),
      suite(0, 10, 7, [2, 4, 6]),
      suite(30, 10, 7, [1, 4, 5]),
    ]),
    L('De 10 en 10 en partant d’un autre nombre.', [
      suite(3, 10, 7, [3, 4, 6]),
      suite(7, 10, 7, [1, 4, 5]),
      suite(12, 10, 7, [2, 3, 6]),
      suite(5, 10, 7, [1, 3, 5]),
    ]),
    C('Ajoute 10.', ['14 + 10 =', '26 + 10 =', '38 + 10 =', '45 + 10 =', '57 + 10 =', '63 + 10 =', '79 + 10 =', '86 + 10 =']),
  ]),
  page(1, 'De 10 en 10, en avant et en arrière', 'Ajoute ou enlève 10.', [
    C('Calcule.', ['24 + 10 =', '37 + 10 =', '58 + 10 =', '76 + 10 =', '45 − 10 =', '63 − 10 =', '81 − 10 =', '90 − 10 =']),
    L('Compte à reculons de 10 en 10.', [
      suite(100, -10, 7, [2, 4, 6]),
      suite(95, -10, 7, [1, 4, 5]),
      suite(87, -10, 7, [2, 3, 6]),
      suite(73, -10, 7, [1, 3, 5]),
    ]),
    C('Calcule.', ['15 − 10 =', '28 − 10 =', '44 − 10 =', '56 − 10 =', '67 − 10 =', '72 − 10 =', '89 − 10 =', '100 − 10 =']),
  ]),
  page(2, 'Les dizaines entières', 'Les nombres de 10 en 10 depuis 0 : les dizaines entières.', [
    L('Complète.', [
      suite(0, 10, 11, [2, 5, 7, 9]),
      suite(100, -10, 11, [1, 4, 6, 8]),
      suite(0, 10, 11, [1, 3, 5, 7, 9]),
    ]),
    T('Réponds.', [
      'Combien y a-t-il de dizaines entières entre 0 et 100 ?',
      'Quelle dizaine vient juste après 70 ?',
      'Quelle dizaine vient juste avant 40 ?',
      'Par quel chiffre se terminent toutes les dizaines entières ?',
      'Écris toutes les dizaines entières de 0 à 100.',
    ]),
    C('Calcule.', ['20 + 10 =', '40 + 20 =', '60 + 30 =', '50 + 50 =', '80 − 20 =', '90 − 30 =', '70 − 40 =', '100 − 60 =']),
  ]),
  page(2, 'Ajouter 10 sans se tromper', 'Quand on ajoute 10, seul le chiffre des dizaines change.', [
    C('Calcule.', ['15 + 10 =', '28 + 10 =', '33 + 10 =', '47 + 10 =', '52 + 10 =', '64 + 10 =', '79 + 10 =', '86 + 10 =']),
    C('Calcule.', ['25 − 10 =', '38 − 10 =', '46 − 10 =', '57 − 10 =', '71 − 10 =', '93 − 10 =', '62 − 10 =', '84 − 10 =']),
    P('Complète le tableau.', ['Nombre', '+ 10', '− 10'], decomposer([34, 47, 56, 68, 72, 85])),
  ]),
  page(3, 'Les bonds de dix, plus loin', 'On ajoute 20, 30, puis plus encore.', [
    C('Calcule.', ['14 + 20 =', '26 + 30 =', '31 + 40 =', '45 + 20 =', '52 + 30 =', '18 + 50 =', '23 + 40 =', '37 + 30 =']),
    C('Calcule.', ['68 − 20 =', '74 − 30 =', '85 − 40 =', '93 − 20 =', '57 − 30 =', '100 − 50 =', '66 − 40 =', '82 − 60 =']),
    G('Complète la table : ligne + colonne.', 4, ['+', '10', '20', '30'], [
      [15, null, null, null],
      [24, null, null, null],
      [38, null, null, null],
      [47, null, null, null],
    ]),
  ]),
  page(3, 'Jusqu’à cent de 10 en 10', 'Tous les bonds de dix réunis.', [
    L('Complète.', [
      suite(5, 10, 10, [2, 4, 6, 8]),
      suite(9, 10, 10, [1, 3, 5, 7]),
      suite(100, -10, 10, [2, 5, 8]),
      suite(4, 10, 10, [1, 4, 6, 9]),
    ]),
    C('Calcule.', ['36 + 10 =', '48 + 20 =', '55 + 30 =', '61 + 10 =', '77 − 20 =', '83 − 30 =', '94 − 10 =', '100 − 40 =']),
    T('Problèmes.', [
      'Globlet fait 10 pas à chaque bond. Après 7 bonds, combien de pas ?',
      'Zoé a 10 boîtes de 10 crayons. Combien de crayons ?',
      'Il y a 80 cm à parcourir, par bonds de 10 cm. Combien de bonds ?',
    ]),
  ]),
  page(FACILE, 'Les premiers bonds de 10', 'De dix en dix, jusqu’à 50.', [
    L('Complète les suites de 10 en 10.', [
      suite(0, 10, 6, [2, 4]),
      suite(10, 10, 6, [1, 3]),
      suite(0, 10, 6, [1, 5]),
      suite(10, 10, 6, [2, 4]),
    ]),
    C('Ajoute 10.', ['0 + 10 =', '10 + 10 =', '20 + 10 =', '30 + 10 =', '40 + 10 =', '5 + 10 =']),
    T('Réponds.', [
      'Compte de 10 en 10 de 0 à 50 : ……………………',
      'Par quel chiffre finissent ces nombres ?',
    ]),
  ]),
  page(MOYEN, 'De 10 en 10 en partant d’ailleurs', 'On part d’un autre nombre, mais on avance toujours de 10.', [
    L('Complète.', [
      suite(4, 10, 6, [2, 4]),
      suite(8, 10, 6, [1, 3]),
      suite(16, 10, 6, [2, 5]),
      suite(23, 10, 6, [1, 4]),
    ]),
    C('Ajoute 10.', ['14 + 10 =', '27 + 10 =', '35 + 10 =', '48 + 10 =', '53 + 10 =', '66 + 10 =']),
    T('Réponds.', [
      'En partant de 4 de 10 en 10, quels sont les cinq nombres suivants ?',
      'Quand on ajoute 10, quel chiffre change ?',
    ]),
  ]),
  page(DIFFICILE, 'Le défi des bonds de 10', 'De 10 en 10 jusqu’à 100, et à reculons.', [
    L('Complète, en avant et à reculons.', [
      suite(50, 10, 6, [2, 4]),
      suite(47, 10, 6, [1, 3]),
      suite(100, -10, 6, [2, 4]),
      suite(93, -10, 6, [1, 3]),
    ]),
    C('Calcule.', ['67 + 10 =', '78 + 10 =', '85 + 10 =', '90 + 10 =', '74 − 10 =', '83 − 10 =', '95 − 10 =', '100 − 10 =']),
    T('Problèmes.', [
      'Globlet fait 10 pas par bond. Après 10 bonds, combien de pas ?',
      'Il y a 100 billes à ranger par 10. Combien de boîtes ?',
      'En partant de 7 de 10 en 10, tombes-tu sur 87 ?',
    ]),
  ]),
]

// ───────────────────────────── Additions ─────────────────────────────
fiches.addition = [
  page(1, 'Petites additions', 'Calcule les additions.', [
    C('Calcule.', ['12 + 5 =', '23 + 4 =', '31 + 6 =', '44 + 3 =', '15 + 2 =', '26 + 1 =', '37 + 2 =', '48 + 1 =', '52 + 4 =', '63 + 5 =']),
    C('Ajoute des dizaines.', ['20 + 30 =', '40 + 20 =', '50 + 10 =', '30 + 60 =', '10 + 70 =', '40 + 40 =', '20 + 50 =', '60 + 20 =']),
    T('Problèmes.', [
      'Globlet a 23 pièces, il en gagne 5. Combien en a-t-il ?',
      'Zoé a 41 billes, elle en gagne 6. Combien en a-t-elle ?',
      'Il y a 32 fleurs, puis 4 de plus. Combien en tout ?',
    ]),
  ]),
  page(1, 'Les compléments à 10', 'Pour calculer vite, il faut connaître les compléments à 10.', [
    C('Complète.', ['7 + …… = 10', '4 + …… = 10', '9 + …… = 10', '2 + …… = 10', '6 + …… = 10', '8 + …… = 10', '3 + …… = 10', '5 + …… = 10', '1 + …… = 10', '0 + …… = 10']),
    C('Complète à la dizaine suivante.', ['24 + …… = 30', '37 + …… = 40', '52 + …… = 60', '68 + …… = 70', '71 + …… = 80', '85 + …… = 90', '43 + …… = 50', '86 + …… = 90']),
    C('Calcule.', ['7 + 3 + 5 =', '4 + 6 + 8 =', '9 + 1 + 7 =', '2 + 8 + 6 =']),
  ]),
  page(2, 'Additions avec passage de la dizaine', 'Attention : il faut franchir la dizaine.', [
    C('Calcule.', ['18 + 5 =', '27 + 6 =', '35 + 8 =', '46 + 7 =', '59 + 4 =', '68 + 9 =', '73 + 9 =', '85 + 7 =', '24 + 8 =', '37 + 6 =']),
    C('Calcule.', ['19 + 3 =', '28 + 4 =', '39 + 5 =', '47 + 6 =', '56 + 7 =', '65 + 8 =', '78 + 4 =', '89 + 3 =']),
    T('Problèmes.', [
      'Globlet a 28 pièces. Il en gagne 9. Combien en a-t-il ?',
      'Zoé compte 45 fleurs, puis 17 de plus. Combien en tout ?',
      'Il y a 36 oiseaux. 8 arrivent. Combien y en a-t-il ?',
    ]),
  ]),
  page(2, 'Additions jusqu’à 100', 'Les grandes additions.', [
    C('Calcule.', ['34 + 25 =', '42 + 36 =', '53 + 28 =', '61 + 19 =', '47 + 33 =', '58 + 24 =', '66 + 27 =', '72 + 18 =', '35 + 45 =', '29 + 51 =']),
    G('Complète la table : ligne + colonne.', 4, ['+', '10', '20', '30'], [
      [15, null, null, null],
      [28, null, null, null],
      [34, null, null, null],
      [46, null, null, null],
      [52, null, null, null],
    ]),
    T('Problèmes.', [
      'Globlet a 47 pièces et en gagne 36. Combien en a-t-il ?',
      'Il y a 58 pommes rouges et 27 vertes. Combien de pommes ?',
    ]),
  ]),
  page(3, 'Le terme qui manque', 'Trouve le nombre caché.', [
    C('Complète.', ['25 + …… = 30', '41 + …… = 50', '36 + …… = 45', '58 + …… = 65', '72 + …… = 80', '63 + …… = 70', '17 + …… = 25', '84 + …… = 90']),
    C('Complète.', ['…… + 15 = 25', '…… + 20 = 48', '…… + 30 = 64', '…… + 12 = 40', '…… + 25 = 75', '…… + 18 = 38', '…… + 10 = 57', '…… + 40 = 86']),
    C('Complète.', ['…… + 5 = 32', '…… + 8 = 47', '…… + 6 = 55', '…… + 9 = 71']),
    T('Problèmes.', [
      'Goblet a 35 pièces. Il lui en faut 50. Combien lui manque-t-il ?',
      'Zoé a 62 billes, elle veut en avoir 80. Combien en manque-t-il ?',
      'Il faut 90 points, j’en ai 75. Combien encore ?',
    ]),
  ]),
  page(3, 'Additions en colonnes', 'Pose les additions, unités sous unités.', [
    T('Pose et calcule.', [
      '34 + 52 =',
      '46 + 38 =',
      '57 + 29 =',
      '63 + 27 =',
      '48 + 45 =',
      '75 + 19 =',
      '26 + 67 =',
      '39 + 54 =',
      '47 + 36 =',
      '58 + 24 =',
    ]),
    C('Calcule de tête.', ['40 + 35 =', '50 + 28 =', '60 + 17 =', '20 + 49 =', '70 + 25 =', '30 + 58 =', '80 + 15 =', '10 + 76 =']),
    T('Problèmes à deux étapes.', [
      'Globlet gagne 15 pièces, puis 23, puis 12. Combien en tout ?',
      'Zoé a 34 billes. Elle en gagne 18, puis 25. Combien en a-t-elle ?',
      'Il y a 26 pommes rouges, 35 vertes et 14 jaunes. Combien de pommes ?',
    ]),
  ]),
  page(FACILE, 'Les toutes petites additions', 'On additionne des petits nombres.', [
    C('Calcule.', ['2 + 3 =', '4 + 2 =', '5 + 1 =', '3 + 3 =', '6 + 2 =', '1 + 4 =', '7 + 2 =', '5 + 4 =']),
    C('Calcule.', ['10 + 2 =', '10 + 5 =', '11 + 3 =', '12 + 4 =', '13 + 2 =', '14 + 5 =']),
    T('Problèmes.', [
      'Globlet a 5 pièces, il en gagne 3. Combien en a-t-il ?',
      'Zoé a 7 billes, elle en gagne 2. Combien en a-t-elle ?',
      'Il y a 6 fleurs, puis 4 de plus. Combien en tout ?',
    ]),
  ]),
  page(MOYEN, 'Additions jusqu’à 50', 'Des additions un peu plus grandes.', [
    C('Calcule.', ['21 + 7 =', '32 + 5 =', '14 + 8 =', '26 + 9 =', '35 + 6 =', '43 + 4 =', '18 + 7 =', '29 + 8 =']),
    C('Ajoute des dizaines.', ['20 + 15 =', '30 + 12 =', '10 + 25 =', '20 + 24 =', '30 + 18 =', '10 + 37 =']),
    T('Problèmes.', [
      'Globlet a 24 pièces, il en gagne 13. Combien en a-t-il ?',
      'Zoé compte 18 fleurs, puis 16 de plus. Combien en tout ?',
    ]),
  ]),
  page(DIFFICILE, 'Le défi des additions', 'Les additions les plus difficiles, jusqu’à 99.', [
    C('Calcule.', ['47 + 38 =', '56 + 29 =', '63 + 28 =', '74 + 19 =', '58 + 36 =', '69 + 27 =', '45 + 48 =', '37 + 57 =']),
    C('Complète.', ['38 + …… = 70', '46 + …… = 80', '57 + …… = 90', '64 + …… = 99']),
    T('Pose et calcule.', ['68 + 27 =', '49 + 46 =', '75 + 19 =', '58 + 37 =']),
    T('Problèmes à deux étapes.', [
      'Globlet a 38 pièces, il en gagne 29 puis 18. Combien en tout ?',
      'Il y a 27 pommes, 36 poires et 29 prunes. Combien de fruits ?',
    ]),
  ]),
]

// ───────────────────────────── Soustractions ─────────────────────────────
fiches.soustraction = [
  page(1, 'Petites soustractions', 'Calcule les soustractions.', [
    C('Calcule.', ['17 − 5 =', '18 − 4 =', '16 − 6 =', '19 − 3 =', '15 − 2 =', '14 − 1 =', '19 − 7 =', '18 − 6 =', '13 − 3 =', '16 − 4 =']),
    C('Enlève des dizaines.', ['15 − 10 =', '17 − 10 =', '12 − 10 =', '20 − 10 =', '18 − 10 =', '14 − 10 =', '20 − 20 =', '16 − 10 =']),
    T('Problèmes.', [
      'Goblet a 17 pièces, il en dépense 5. Combien lui en reste-t-il ?',
      'Zoé a 18 billes, elle en donne 6. Combien en a-t-elle ?',
      'Il y a 15 fleurs, on en cueille 4. Combien en reste-t-il ?',
    ]),
  ]),
  page(1, 'Soustractions avec passage de la dizaine', 'Attention : il faut reculer au-delà de la dizaine.', [
    C('Calcule.', ['13 − 5 =', '11 − 4 =', '12 − 7 =', '14 − 8 =', '15 − 9 =', '12 − 6 =', '13 − 7 =', '11 − 5 =', '16 − 8 =', '17 − 9 =']),
    C('Calcule.', ['12 − 4 =', '13 − 6 =', '14 − 7 =', '11 − 3 =', '12 − 5 =', '14 − 8 =', '15 − 9 =', '16 − 7 =']),
    T('Problèmes.', [
      'Goblet a 12 pièces. Il en dépense 8. Combien lui en reste-t-il ?',
      'Il y a 15 bonbons. On en mange 7. Combien en reste-t-il ?',
      'Zoé avait 20 billes, elle en perd 6. Combien en a-t-elle ?',
    ]),
  ]),
  page(2, 'Soustractions jusqu’à 20', 'Toutes les soustractions dans les nombres jusqu’à 20.', [
    C('Calcule.', ['18 − 15 =', '14 − 12 =', '13 − 7 =', '11 − 8 =', '16 − 9 =', '12 − 5 =', '17 − 8 =', '20 − 16 =', '15 − 12 =', '14 − 7 =']),
    T('Complète l’addition qui manque.', [
      '15 + …… = 20',
      '12 + …… = 20',
      '18 + …… = 20',
      '…… + 5 = 17',
      '7 + …… = 19',
      '…… + 5 = 15',
    ]),
    C('Calcule.', ['20 − 15 =', '20 − 16 =', '20 − 18 =', '20 − 13 =']),
    T('Problèmes.', [
      'Goblet a 18 pièces, il achète un objet à 7 pièces. Combien lui reste-t-il ?',
      'Il y a 20 graines, on en plante 14. Combien en reste-t-il ?',
    ]),
  ]),
  page(2, 'Combien pour aller jusqu’à…', 'Compte ce qu’il manque pour arriver au but.', [
    C('Combien faut-il ajouter ?', ['De 14 à 20 : ……', 'De 7 à 10 : ……', 'De 16 à 20 : ……', 'De 8 à 20 : ……', 'De 12 à 20 : ……', 'De 15 à 20 : ……', 'De 9 à 14 : ……', 'De 13 à 19 : ……']),
    C('Calcule la différence.', ['20 − 14 =', '10 − 7 =', '20 − 16 =', '20 − 8 =', '20 − 12 =', '20 − 15 =', '14 − 9 =', '19 − 13 =']),
    C('Complète.', ['14 + …… = 20', '16 + …… = 20', '12 + …… = 20', '15 + …… = 20']),
    T('Problèmes.', [
      'Un objet coûte 20 pièces. Goblet en a 12. Combien lui manque-t-il ?',
      'Zoé veut 20 étoiles, elle en a 13. Combien en manque-t-il ?',
      'Il faut 15 points, j’en ai 8. Combien encore ?',
    ]),
  ]),
  page(3, 'Les deux mélangés', 'Additions et soustractions ensemble : lis bien le signe !', [
    C('Calcule.', ['35 + 8 =', '12 − 7 =', '56 + 9 =', '13 − 8 =', '74 + 6 =', '11 − 9 =', '28 + 14 =', '17 − 15 =', '49 + 7 =', '13 − 6 =']),
    C('Calcule.', ['20 − 15 =', '45 + 25 =', '19 − 14 =', '38 + 22 =', '11 − 6 =', '49 + 31 =', '14 − 9 =', '57 + 18 =']),
    T('Problèmes.', [
      'Goblet a 15 pièces, il en gagne 18 puis en dépense 13. Combien a-t-il ?',
      'Il y a 12 oiseaux, 5 partent puis 8 arrivent. Combien y en a-t-il ?',
    ]),
  ]),
  page(3, 'Le grand calcul', 'Tout ce qu’on sait faire, pour finir.', [
    C('Calcule.', ['47 + 36 =', '12 − 8 =', '58 + 27 =', '15 − 9 =', '64 + 29 =', '20 − 17 =', '73 + 19 =', '11 − 6 =']),
    T('Pose et calcule.', ['16 − 8 =', '13 − 9 =', '11 − 6 =', '20 − 14 =', '67 + 28 =', '54 + 39 =']),
    C('Complète.', ['38 + …… = 60', '…… − 5 = 10', '12 − …… = 5', '…… + 7 = 20']),
    T('Problèmes à deux étapes.', [
      'Goblet a 15 pièces. Il achète un objet à 10 pièces, puis gagne 15 pièces. Combien a-t-il ?',
      'Zoé avait 20 billes. Elle en perd 15, puis en gagne 18. Combien en a-t-elle ?',
      'Il y a 20 graines. On en plante 5, puis 8. Combien en reste-t-il ?',
    ]),
  ]),
  page(FACILE, 'Les toutes petites soustractions', 'On enlève des petits nombres.', [
    C('Calcule.', ['5 − 2 =', '7 − 3 =', '9 − 4 =', '6 − 1 =', '8 − 5 =', '10 − 3 =', '4 − 2 =', '9 − 6 =']),
    C('Calcule.', ['12 − 2 =', '15 − 5 =', '14 − 3 =', '18 − 4 =', '16 − 2 =', '19 − 5 =']),
    T('Problèmes.', [
      'Goblet a 8 pièces, il en dépense 3. Combien lui en reste-t-il ?',
      'Zoé a 10 billes, elle en donne 4. Combien en a-t-elle ?',
      'Il y a 9 fleurs, on en cueille 2. Combien en reste-t-il ?',
    ]),
  ]),
  page(MOYEN, 'Soustractions jusqu’à 20', 'Des soustractions un peu plus grandes.', [
    C('Calcule.', ['18 − 6 =', '15 − 4 =', '12 − 7 =', '17 − 9 =', '14 − 8 =', '15 − 6 =', '11 − 5 =', '18 − 9 =']),
    C('Enlève des dizaines.', ['14 − 10 =', '20 − 10 =', '15 − 10 =', '19 − 10 =', '18 − 10 =', '17 − 10 =']),
    T('Problèmes.', [
      'Goblet a 14 pièces, il en dépense 12. Combien lui en reste-t-il ?',
      'Il y a 15 bonbons, on en mange 8. Combien en reste-t-il ?',
    ]),
  ]),
  page(DIFFICILE, 'Le défi des soustractions', 'Les soustractions les plus difficiles, jusqu’à 20.', [
    C('Calcule.', ['14 − 7 =', '12 − 5 =', '16 − 8 =', '20 − 13 =', '11 − 9 =', '15 − 7 =', '13 − 6 =', '18 − 9 =']),
    C('Combien faut-il ajouter ?', ['De 7 à 20 : ……', 'De 6 à 20 : ……', 'De 8 à 15 : ……', 'De 13 à 20 : ……']),
    T('Pose et calcule.', ['11 − 7 =', '20 − 18 =', '15 − 9 =', '14 − 6 =']),
    T('Problèmes à deux étapes.', [
      'Goblet a 20 pièces, il en dépense 8 puis 7. Combien lui reste-t-il ?',
      'Il y a 20 graines, on en plante 6 puis 9. Combien en reste-t-il ?',
    ]),
  ]),
]

// ═══════════════════════════ FICHES MIXTES ═══════════════════════════
// « Tout mélanger », version papier : chaque page pioche dans plusieurs sujets.
// C'est ce qui ressemble le plus à un vrai test de l'école.

fiches.melange = [
  page(FACILE, 'Mélange — Les nombres', 'Un peu de tout : suites, dizaines et comparaisons.', [
    L('Complète les suites.', [
      suite(14, 1, 6, [2, 4]),
      suite(37, 1, 6, [1, 3]),
      suite(68, 1, 6, [2, 5]),
      suite(20, 5, 6, [2, 4]),
    ]),
    P('Combien de dizaines et d’unités ?', ['Nombre', 'Dizaines', 'Unités'], decomposer([46, 73, 58, 91])),
    C('Écris <, > ou =.', ['35 …… 53', '68 …… 68', '71 …… 17', '49 …… 50', '90 …… 89', '26 …… 62']),
    T('Écris en chiffres.', ['septante-quatre = ……', 'huitante-six = ……', 'nonante-deux = ……', 'cinquante-huit = ……']),
  ]),
  page(MOYEN, 'Mélange — Les calculs', 'Additions, soustractions et bonds.', [
    C('Calcule.', ['24 + 8 =', '37 + 6 =', '15 − 7 =', '13 − 9 =', '62 + 18 =', '14 − 6 =', '85 + 12 =', '11 − 5 =']),
    L('Complète les suites de bonds.', [
      suite(10, 2, 6, [2, 4]),
      suite(25, 5, 6, [1, 3]),
      suite(30, 10, 6, [2, 5]),
    ]),
    C('Complète.', ['36 + …… = 40', '52 + …… = 60', '78 + …… = 80', '45 + …… = 50']),
    T('Problèmes.', [
      'Globlet a 38 pièces, il en gagne 17. Combien en a-t-il ?',
      'Zoé a 64 billes, elle en perd 28. Combien lui en reste-t-il ?',
      'Il y a 45 fleurs, puis 35 de plus. Combien en tout ?',
    ]),
  ]),
  page(FACILE, 'Mélange — Les petits nombres', 'Un peu de tout, avec des nombres faciles.', [
    L('Complète les suites.', [suite(3, 1, 5, [2]), suite(8, 1, 5, [1, 3]), suite(4, 2, 5, [2])]),
    P('Combien de dizaines et d’unités ?', ['Nombre', 'Dizaines', 'Unités'], decomposer([12, 15, 18, 20])),
    C('Écris <, > ou =.', ['5 …… 9', '12 …… 12', '20 …… 2', '7 …… 11']),
    C('Calcule.', ['6 + 3 =', '9 + 4 =', '12 − 3 =', '15 − 5 =']),
    T('Écris en chiffres.', ['sept = ……', 'treize = ……', 'dix-huit = ……', 'vingt = ……']),
  ]),
  page(FACILE, 'Mélange — On démarre', 'Des exercices de chaque sorte, tout en douceur.', [
    L('Complète les suites.', [suite(6, 1, 5, [1, 3]), suite(10, 1, 5, [2]), suite(0, 5, 5, [2, 4])]),
    C('Calcule.', ['4 + 5 =', '8 + 2 =', '11 + 4 =', '10 − 4 =', '14 − 2 =', '16 − 6 =']),
    P('Encadre le nombre.', ['Avant', 'Nombre', 'Après'], encadrer([5, 9, 14, 19])),
    T('Réponds.', [
      'Quel est le nombre juste après 12 ?',
      'Range du plus petit au plus grand : 8 — 3 — 15',
    ]),
  ]),
  page(MOYEN, 'Mélange — Jusqu’à 70', 'Toutes les sortes d’exercices, jusqu’à septante.', [
    L('Complète les suites.', [suite(34, 1, 5, [2]), suite(45, 2, 5, [1, 3]), suite(30, 5, 5, [2, 4])]),
    P('Combien de dizaines et d’unités ?', ['Nombre', 'Dizaines', 'Unités'], decomposer([42, 56, 63, 38])),
    C('Calcule.', ['27 + 8 =', '34 + 16 =', '15 − 7 =', '20 − 18 =', '38 + 12 =', '11 − 4 =']),
    C('Écris <, > ou =.', ['34 …… 43', '58 …… 58', '67 …… 50', '29 …… 30']),
    T('Écris en chiffres.', ['quarante-six = ……', 'cinquante-neuf = ……', 'soixante-trois = ……']),
  ]),
  page(MOYEN, 'Mélange — Un peu de tout', 'Comme à l’école, un exercice de chaque sorte.', [
    L('Complète les suites.', [suite(48, 1, 5, [1, 3]), suite(36, 2, 5, [2]), suite(25, 5, 5, [1, 3])]),
    C('Calcule.', ['23 + 19 =', '36 + 27 =', '14 − 6 =', '18 − 9 =', '41 + 18 =', '15 − 7 =']),
    P('Encadre le nombre.', ['Avant', 'Nombre', 'Après'], encadrer([40, 55, 60, 49])),
    T('Range du plus petit au plus grand.', ['47 — 74 — 44 — 77 → …… , …… , …… , ……']),
    T('Écris en lettres.', ['38 = ……………………', '52 = ……………………', '66 = ……………………']),
  ]),
  page(DIFFICILE, 'Mélange — Comme un test', 'Toutes les sortes d’exercices, comme au test de maths.', [
    L('Complète les suites.', [suite(47, 1, 5, [2]), suite(60, 2, 5, [1, 3]), suite(35, 5, 5, [2, 4])]),
    P('Encadre le nombre.', ['Avant', 'Nombre', 'Après'], encadrer([40, 69, 80, 99])),
    C('Calcule.', ['28 + 9 =', '46 + 27 =', '13 − 8 =', '17 − 5 =', '64 + 16 =', '20 − 15 =']),
    T('Écris en lettres.', ['38 = ……………………', '71 = ……………………', '85 = ……………………', '94 = ……………………']),
    T('Range du plus petit au plus grand.', ['56 — 65 — 55 — 66 → …… , …… , …… , ……']),
  ]),
  page(DIFFICILE, 'Mélange — Le grand défi', 'Le plus difficile : tout mélangé, jusqu’à 100.', [
    C('Calcule.', ['58 + 37 =', '14 − 9 =', '66 + 28 =', '12 − 7 =', '15 − 8 =', '49 + 43 =']),
    L('Complète les suites.', [suite(78, 1, 5, [1, 3]), suite(84, 2, 5, [2, 4]), suite(55, 5, 5, [1, 3])]),
    C('Écris <, > ou =.', ['87 …… 78', '100 …… 99', '66 …… 66', '45 …… 54']),
    P('Combien de dizaines et d’unités ?', ['Nombre', 'Dizaines', 'Unités'], decomposer([87, 95, 100, 69])),
    T('Problèmes à deux étapes.', [
      'Globlet a 72 pièces, il en dépense 35 puis en gagne 28. Combien a-t-il ?',
      'Il y a 100 graines, on en plante 46 puis 27. Combien en reste-t-il ?',
    ]),
  ]),
  page(DIFFICILE, 'Mélange — La révision du test', 'Tout le programme en une feuille, comme un vrai test.', [
    L('Complète les suites.', [suite(86, 1, 5, [1, 3]), suite(74, 2, 5, [2]), suite(70, 5, 5, [1, 3])]),
    C('Calcule.', ['67 + 28 =', '13 − 7 =', '55 + 39 =', '12 − 8 =', '76 + 19 =', '20 − 14 =']),
    P('Combien de dizaines et d’unités ?', ['Nombre', 'Dizaines', 'Unités'], decomposer([78, 85, 93, 100])),
    C('Écris <, > ou =.', ['79 …… 97', '88 …… 88', '100 …… 99', '65 …… 56']),
    T('Écris en lettres.', ['74 = ……………………', '88 = ……………………', '95 = ……………………']),
    T('Problèmes.', [
      'Globlet a 84 pièces, il en dépense 37. Combien lui reste-t-il ?',
      'Il y a 56 billes rouges et 38 bleues. Combien en tout ?',
    ]),
  ]),
]

// ═══════════════════════════ REMPLISSAGE DES PAGES ═══════════════════════════
//
// Les pages ci-dessus donnent le PLAN de chaque fiche : les thèmes, les blocs,
// leur ordre. Elles n'occupent qu'environ les deux tiers d'une A4. Plutôt que
// de rallonger chaque liste à la main — 58 pages, intenable à maintenir — on
// étend ici les blocs existants jusqu'à remplir la feuille.
//
// Les valeurs ajoutées sont CALCULÉES à partir de celles déjà présentes : une
// suite de 2 en 2 reste une suite de 2 en 2, une addition avec passage de
// dizaine reste une addition avec passage de dizaine. Le thème de la fiche est
// préservé ; seules la quantité et les nombres changent.

/** Pseudo-hasard déterministe : deux exécutions donnent la même fiche. */
function tirage(graine) {
  let etat = graine % 2147483647
  if (etat <= 0) etat += 2147483646
  return () => {
    etat = (etat * 16807) % 2147483647
    return (etat - 1) / 2147483646
  }
}

/** Somme des codes d'un texte : sert de graine stable par page. */
function graineDe(texte) {
  let n = 7
  for (const c of texte) n = (n * 31 + c.codePointAt(0)) % 2147483647
  return n
}

/**
 * Pas d'une suite, déduit de deux valeurs connues QUELCONQUES.
 *
 * On divise l'écart par la distance entre les positions : prendre deux cases
 * voisines ne suffit pas (si le trou tombe entre elles, on lirait 2 × le pas),
 * et une suite de 2 en 2 déguisée en suite de 1 en 1 trahirait le sujet.
 */
function pasDeLaSuite(ligne) {
  const connues = ligne.map((v, i) => [v, i]).filter(([v]) => v !== null)
  if (connues.length < 2) return null
  const [[v0, i0], [v1, i1]] = connues
  const pas = (v1 - v0) / (i1 - i0)
  return Number.isInteger(pas) && pas !== 0 ? pas : null
}

/** Étend un bloc `lignes` : des suites de même pas et même longueur. */
function rallongerLignes(bloc, combien, suivant) {
  const modele = bloc.lignes[0]
  const longueur = modele.length
  const pas = pasDeLaSuite(modele)
  if (pas === null) return

  // Toutes les lignes du bloc doivent avancer du même pas : sinon le bloc
  // mélange deux sujets et on ne sait pas lequel prolonger.
  if (bloc.lignes.some((l) => pasDeLaSuite(l) !== pas)) return

  // Nombre de trous par ligne, repris du modèle.
  const trousParLigne = Math.max(1, modele.filter((v) => v === null).length)
  const etendue = (longueur - 1) * pas

  // Bornes des départs déjà utilisés, pour rester dans le même domaine.
  const departs = bloc.lignes.map((l) => {
    const p = pasDeLaSuite(l)
    const [v, i] = l.map((x, j) => [x, j]).find(([x]) => x !== null)
    return v - i * p
  })
  const minDepart = Math.min(...departs)
  const maxDepart = Math.max(...departs)

  // On ne repose pas deux fois la même ligne dans un même bloc.
  const dejaVues = new Set(bloc.lignes.map((l) => JSON.stringify(l)))

  let ajoutees = 0
  let garde = 0
  while (ajoutees < combien && garde < 200) {
    garde += 1
    const plage = Math.max(1, maxDepart - minDepart)
    const depart = minDepart + Math.floor(suivant() * (plage + 1))
    const fin = depart + etendue
    if (Math.min(depart, fin) < 0 || Math.max(depart, fin) > 100) continue

    // Des trous à des positions variées, jamais tous au même endroit.
    const positions = new Set()
    let essais = 0
    while (positions.size < trousParLigne && essais < 30) {
      positions.add(1 + Math.floor(suivant() * (longueur - 1)))
      essais += 1
    }

    const ligne = suite(depart, pas, longueur, [...positions])
    const cle = JSON.stringify(ligne)
    if (dejaVues.has(cle)) continue
    dejaVues.add(cle)
    bloc.lignes.push(ligne)
    ajoutees += 1
  }
}

/** Étend un bloc de comparaisons « 34 …… 43 » par d'autres paires. */
function rallongerComparaisons(bloc, combien, suivant) {
  const paires = []
  for (const operation of bloc.operations) {
    const m = operation.match(/^(\d+)\s*…+\s*(\d+)$/)
    if (m) paires.push([Number(m[1]), Number(m[2])])
  }
  if (paires.length < 2) return false

  const valeurs = paires.flat()
  const min = Math.min(...valeurs)
  const max = Math.max(...valeurs)
  const dejaVues = new Set(bloc.operations)

  let ajoutees = 0
  let garde = 0
  while (ajoutees < combien && garde < 300) {
    garde += 1
    const a = min + Math.floor(suivant() * (max - min + 1))
    // Une fois sur quatre, deux nombres égaux : le signe « = » doit servir.
    // Sinon on vise souvent les chiffres inversés (34 / 43), le vrai piège.
    const des = suivant()
    const b = des < 0.25 ? a : des < 0.6 ? inverserChiffres(a) : min + Math.floor(suivant() * (max - min + 1))
    if (b < 0 || b > 100) continue

    const texte = `${a} …… ${b}`
    if (dejaVues.has(texte)) continue
    dejaVues.add(texte)
    bloc.operations.push(texte)
    ajoutees += 1
  }
  return true
}

/** 34 → 43. Les nombres à un chiffre restent inchangés. */
function inverserChiffres(n) {
  if (n < 10 || n > 99) return n
  return (n % 10) * 10 + Math.floor(n / 10)
}

/** Étend un bloc de compléments « 25 + …… = 30 » ou « …… + 15 = 25 ». */
function rallongerComplements(bloc, combien, suivant) {
  const modeles = []
  for (const operation of bloc.operations) {
    // « a + …… = total »
    let m = operation.match(/^(\d+)\s*\+\s*…+\s*=\s*(\d+)$/)
    if (m) {
      modeles.push({ forme: 'gauche', a: Number(m[1]), total: Number(m[2]) })
      continue
    }
    // « …… + b = total »
    m = operation.match(/^…+\s*\+\s*(\d+)\s*=\s*(\d+)$/)
    if (m) modeles.push({ forme: 'droite', b: Number(m[1]), total: Number(m[2]) })
  }
  if (modeles.length < 2) return false

  const forme = modeles[0].forme
  const totaux = modeles.map((m) => m.total)
  const minTotal = Math.min(...totaux)
  const maxTotal = Math.max(...totaux)
  // Les totaux sont-ils tous des dizaines entières (compléments à la dizaine) ?
  const dizainesEntieres = modeles.every((m) => m.total % 10 === 0)
  const connus = modeles.map((m) => (m.forme === 'gauche' ? m.a : m.b))
  const minConnu = Math.min(...connus)
  const maxConnu = Math.max(...connus)

  const dejaVues = new Set(bloc.operations)
  let ajoutees = 0
  let garde = 0

  while (ajoutees < combien && garde < 300) {
    garde += 1
    let total = minTotal + Math.floor(suivant() * (maxTotal - minTotal + 1))
    if (dizainesEntieres) total = Math.round(total / 10) * 10
    const connu = minConnu + Math.floor(suivant() * (maxConnu - minConnu + 1))
    const manquant = total - connu
    if (manquant <= 0 || manquant > 100 || total > 100) continue

    const texte = forme === 'gauche' ? `${connu} + …… = ${total}` : `…… + ${connu} = ${total}`
    if (dejaVues.has(texte)) continue
    dejaVues.add(texte)
    bloc.operations.push(texte)
    ajoutees += 1
  }
  return true
}

/** Étend un bloc `calculs` en imitant les opérations déjà présentes. */
function rallongerCalculs(bloc, combien, suivant) {
  // Les blocs de comparaison et de compléments ont leur propre format.
  if (rallongerComparaisons(bloc, combien, suivant)) return
  if (rallongerComplements(bloc, combien, suivant)) return

  // On analyse les opérations existantes : « 18 + 5 = » → { a:18, signe:'+', b:5 }
  const modeles = []
  for (const operation of bloc.operations) {
    const m = operation.match(/^(\d+)\s*([+−])\s*(\d+)\s*=$/)
    if (m) modeles.push({ a: Number(m[1]), signe: m[2], b: Number(m[3]) })
  }
  // Format non reconnu (« De 24 à 30 : », « 5 + 5 + 5 = ») : on n'invente rien.
  if (modeles.length < 2) return

  const signe = modeles[0].signe
  // Chaque opération a son domaine : l'addition va jusqu'à 99, la soustraction
  // reste dans les nombres jusqu'à 20. Sur une page mixte, les additions ne
  // doivent pas tirer les soustraintes générées au-delà de 20 : on ne regarde
  // donc que les modèles du même signe que celui qu'on va produire.
  const memeSigne = modeles.filter((m) => m.signe === signe)
  const plafondOperation = signe === '+' ? 99 : 20
  const lesA = memeSigne.map((m) => m.a)
  const lesB = memeSigne.map((m) => m.b)
  const [minA, maxA] = [Math.min(...lesA), Math.min(Math.max(...lesA), plafondOperation)]
  const [minB, maxB] = [Math.min(...lesB), Math.min(Math.max(...lesB), plafondOperation)]
  // Les modèles du même signe peuvent être trop peu nombreux pour en déduire un
  // domaine fiable (une seule soustraction sur une page d'additions).
  if (memeSigne.length < 2 || minA > maxA || minB > maxB) return
  // La fiche travaille-t-elle le passage de la dizaine ? On garde la même nature.
  const avecPassage = memeSigne.every((m) =>
    m.signe === '+' ? (m.a % 10) + (m.b % 10) >= 10 : m.a % 10 < m.b % 10,
  )
  const sansPassage = memeSigne.every((m) =>
    m.signe === '+' ? (m.a % 10) + (m.b % 10) < 10 : m.a % 10 >= m.b % 10,
  )

  const dejaVues = new Set(bloc.operations)
  let ajoutees = 0
  let garde = 0

  while (ajoutees < combien && garde < 400) {
    garde += 1
    const a = minA + Math.floor(suivant() * (maxA - minA + 1))
    const b = minB + Math.floor(suivant() * (maxB - minB + 1))
    const resultat = signe === '+' ? a + b : a - b
    if (resultat < 0 || resultat > plafondOperation) continue

    const passage = signe === '+' ? (a % 10) + (b % 10) >= 10 : a % 10 < b % 10
    if (avecPassage && !passage) continue
    if (sansPassage && passage) continue

    const texte = `${a} ${signe} ${b} =`
    if (dejaVues.has(texte)) continue
    dejaVues.add(texte)
    bloc.operations.push(texte)
    ajoutees += 1
  }
}

/** Étend un tableau dont la première colonne est un nombre écrit en lettres. */
function rallongerTableauLettres(bloc, combien, suivant) {
  const modele = bloc.lignes[0]
  if (typeof modele[0] !== 'string') return false

  // On retrouve les nombres déjà présents pour rester dans le même domaine
  // (septante-nonante, ou les petits nombres).
  const presents = bloc.lignes
    .map((l) => nombreDepuisLettres(l[0]))
    .filter((n) => n !== null)
  if (presents.length < 2) return false

  const min = Math.min(...presents)
  const max = Math.max(...presents)
  const dejaVus = new Set(presents)

  let ajoutees = 0
  let garde = 0
  while (ajoutees < combien && garde < 300) {
    garde += 1
    const n = min + Math.floor(suivant() * (max - min + 1))
    if (dejaVus.has(n)) continue
    dejaVus.add(n)
    bloc.lignes.push(modele.map((v, i) => (i === 0 ? nombreEnLettres(n, { huitante: true }) : null)))
    ajoutees += 1
  }
  return true
}

/** Retrouve le nombre derrière son écriture en lettres (0 à 100). */
function nombreDepuisLettres(texte) {
  for (let n = 0; n <= 100; n += 1) {
    if (nombreEnLettres(n, { huitante: true }) === texte) return n
  }
  return null
}

/** Étend un bloc `paires` / `grille` en reprenant la forme de ses lignes. */
function rallongerTableau(bloc, combien, suivant) {
  const modele = bloc.lignes[0]
  if (rallongerTableauLettres(bloc, combien, suivant)) return

  // Tableaux « un nombre, des cases à remplir » (décomposer, encadrer).
  const premiereColonneNombre = bloc.lignes.every((l) => typeof l[0] === 'number')
  const colonneNombre = premiereColonneNombre ? 0 : modele.findIndex((v) => typeof v === 'number')
  if (colonneNombre === -1) return

  const valeurs = bloc.lignes.map((l) => l[colonneNombre]).filter((v) => typeof v === 'number')
  if (valeurs.length === 0) return
  const min = Math.min(...valeurs)
  const max = Math.max(...valeurs)

  const dejaVues = new Set(valeurs)
  let ajoutees = 0
  let garde = 0

  while (ajoutees < combien && garde < 300) {
    garde += 1
    const n = min + Math.floor(suivant() * (max - min + 1))
    if (dejaVues.has(n)) continue
    dejaVues.add(n)
    bloc.lignes.push(modele.map((v, i) => (i === colonneNombre ? n : null)))
    ajoutees += 1
  }
}

/**
 * Remplit une page jusqu'à viser `cible` % de la feuille.
 *
 * On étend un bloc à la fois, en tournant, pour garder la page équilibrée :
 * une fiche avec 20 calculs et 2 suites serait moins intéressante qu'une
 * fiche qui pousse chaque exercice du même pas.
 */
function remplirPage(page, cible = 92) {
  const suivant = tirage(graineDe(page.titre))
  const hauteurCible = (HAUTEUR_UTILE_A4 * cible) / 100

  // Les blocs `texte` ne sont pas touchés : on n'invente pas d'énoncé.
  const extensibles = page.blocs.filter((b) => b.type !== 'texte')
  if (extensibles.length === 0) return

  let garde = 0
  while (hauteurEstimee(page) < hauteurCible && garde < 60) {
    const avant = hauteurEstimee(page)

    for (const bloc of extensibles) {
      if (hauteurEstimee(page) >= hauteurCible) break
      if (bloc.type === 'lignes') rallongerLignes(bloc, 1, suivant)
      else if (bloc.type === 'calculs') rallongerCalculs(bloc, 3, suivant)
      else rallongerTableau(bloc, 2, suivant)
    }

    // Aucun bloc n'a pu grandir (formats non reconnus) : on s'arrête là
    // plutôt que de tourner dans le vide.
    if (hauteurEstimee(page) === avant) break
    garde += 1
  }

  // On a pu dépasser en ajoutant le dernier lot : on retire ce qui déborde.
  while (hauteurEstimee(page) > HAUTEUR_UTILE_A4) {
    const plusLong = extensibles
      .filter((b) => (b.operations ?? b.lignes).length > 2)
      .sort((a, b) => (b.operations ?? b.lignes).length - (a.operations ?? a.lignes).length)[0]
    if (!plusLong) break
    ;(plusLong.operations ?? plusLong.lignes).pop()
  }
}

for (const pages of Object.values(fiches)) {
  for (const p of pages) remplirPage(p)
}

// Les fiches sortent dans l'ordre des niveaux : Facile d'abord, Difficile en
// dernier. `sort` est stable, donc l'ordre d'écriture est conservé à l'intérieur
// d'un même niveau — la progression voulue par thème reste intacte.
for (const pages of Object.values(fiches)) {
  pages.sort((a, b) => a.niveau - b.niveau)
}

// ═══════════════════════════ BANQUE DE QUESTIONS ═══════════════════════════
// Jouées à l'écran. Rangées par compétence puis par difficulté (1 à 5).
// Chaque question porte sa réponse, son indice et son explication.

questions['suite-numerique'] = {
  1: [
    q.avantApres(5, 'apres'),
    q.avantApres(8, 'avant'),
    q.avantApres(12, 'apres'),
    q.avantApres(15, 'avant'),
    q.trouSuite(3, 1, 4, 1),
    q.trouSuite(7, 1, 4, 2),
    q.trouSuite(14, 1, 4, 1),
    q.droite(7, 20, 1),
    q.droite(14, 20, 1),
  ],
  2: [
    q.avantApres(19, 'apres'),
    q.avantApres(20, 'avant'),
    q.avantApres(24, 'apres'),
    q.avantApres(28, 'avant'),
    q.trouSuite(21, 1, 5, 2),
    q.trouSuite(25, 1, 5, 1),
    q.trouSuite(18, 1, 5, 3),
    q.droite(12, 30, 5),
    q.droite(23, 30, 5),
  ],
  3: [
    q.avantApres(29, 'apres'),
    q.avantApres(40, 'avant'),
    q.avantApres(35, 'apres'),
    q.avantApres(44, 'avant'),
    q.trouSuite(36, 1, 5, 2),
    q.trouSuite(41, 1, 5, 3),
    q.trouSuite(27, 1, 5, 1),
    q.droite(25, 50, 5),
    q.droite(38, 50, 5),
  ],
  4: [
    q.avantApres(59, 'apres'),
    q.avantApres(60, 'avant'),
    q.avantApres(69, 'apres'),
    q.avantApres(70, 'avant'),
    q.trouSuite(57, 1, 5, 2),
    q.trouSuite(66, 1, 5, 3),
    q.trouSuite(72, 1, 5, 1),
    q.droite(45, 70, 10),
    q.droite(62, 70, 10),
  ],
  5: [
    q.avantApres(79, 'apres'),
    q.avantApres(90, 'avant'),
    q.avantApres(89, 'apres'),
    q.avantApres(100, 'avant'),
    q.trouSuite(87, 1, 5, 2),
    q.trouSuite(94, 1, 5, 3),
    q.trouSuite(96, 1, 5, 1),
    q.droite(70, 100, 10),
    q.droite(85, 100, 10),
  ],
}

questions['dizaines-unites'] = {
  1: [q.blocs(1, 4), q.blocs(1, 7), q.blocs(2, 0), q.blocs(1, 2), q.decomposer(14, 'dizaines'), q.decomposer(17, 'unites')],
  2: [q.blocs(2, 5), q.blocs(2, 8), q.blocs(3, 0), q.blocs(2, 3), q.decomposer(26, 'dizaines'), q.decomposer(28, 'unites')],
  3: [q.blocs(3, 6), q.blocs(4, 2), q.blocs(4, 9), q.blocs(5, 0), q.decomposer(43, 'dizaines'), q.decomposer(47, 'unites'), q.decomposer(50, 'unites')],
  4: [q.blocs(5, 8), q.blocs(6, 4), q.blocs(7, 1), q.blocs(7, 7), q.decomposer(68, 'dizaines'), q.decomposer(74, 'unites'), q.decomposer(79, 'dizaines')],
  5: [q.blocs(8, 6), q.blocs(9, 3), q.blocs(9, 9), q.blocs(10, 0), q.decomposer(85, 'dizaines'), q.decomposer(93, 'unites'), q.decomposer(100, 'dizaines')],
}

questions['mot-nombre'] = {
  1: [q.motVersChiffre(6), q.motVersChiffre(11), q.motVersChiffre(14), q.motVersChiffre(18), q.motVersChiffre(20)],
  2: [q.motVersChiffre(23), q.motVersChiffre(27), q.motVersChiffre(30), q.motVersChiffre(21), q.motVersChiffre(29)],
  3: [q.motVersChiffre(34), q.motVersChiffre(41), q.motVersChiffre(45), q.motVersChiffre(38), q.motVersChiffre(50)],
  4: [q.motVersChiffre(62), q.motVersChiffre(71), q.motVersChiffre(75), q.motVersChiffre(68), q.motVersChiffre(79)],
  5: [q.motVersChiffre(80), q.motVersChiffre(84), q.motVersChiffre(90), q.motVersChiffre(96), q.motVersChiffre(100), q.motVersChiffre(77)],
}

questions.comparaison = {
  1: [q.comparer(4, 7), q.comparer(12, 9), q.comparer(15, 15), q.comparer(8, 18), q.ranger([5, 12, 8]), q.intercaler(6, 8)],
  2: [q.comparer(23, 32), q.comparer(28, 28), q.comparer(19, 21), q.comparer(30, 13), q.ranger([24, 15, 29]), q.intercaler(23, 25)],
  3: [q.comparer(45, 54), q.comparer(38, 38), q.comparer(49, 50), q.comparer(41, 14), q.ranger([35, 53, 33]), q.ranger([42, 24, 44], 'decroissant'), q.intercaler(47, 49)],
  4: [q.comparer(67, 76), q.comparer(70, 69), q.comparer(58, 58), q.comparer(71, 17), q.ranger([68, 86, 60]), q.ranger([74, 47, 77], 'decroissant'), q.intercaler(69, 71)],
  5: [q.comparer(87, 78), q.comparer(100, 99), q.comparer(94, 94), q.comparer(91, 19), q.ranger([85, 58, 88, 55]), q.ranger([92, 29, 99, 22], 'decroissant'), q.intercaler(89, 91)],
}

/**
 * Bonds : une question = un trou dans une suite du pas donné.
 *
 * Les départs montent avec la difficulté, et les paliers 3 et 5 partent d'un
 * nombre qui n'est pas un multiple du pas (de 5 en 5 depuis 3 : 3, 8, 13…),
 * ce qui est nettement plus dur que de suivre la table.
 *
 * Les départs sont calculés pour que la suite entière tienne sous 100, quel
 * que soit le pas : on part du haut de la fenêtre visée et on recule.
 */
function questionsBonds(pas) {
  const parDifficulte = {}
  // Plafond atteint par la suite à chaque palier : on reste bas au début.
  const plafonds = { 1: 20, 2: 40, 3: 60, 4: 80, 5: 100 }
  // Décalages par rapport au multiple du pas, pour les paliers « en biais ».
  const decalages = { 1: [0, 0, 0], 2: [0, 0, 0], 3: [1, 3, 2], 4: [0, 0, 1], 5: [3, 1, 0] }

  for (const niveau of [1, 2, 3, 4, 5]) {
    const longueur = niveau <= 2 ? 4 : 5
    const etendue = (longueur - 1) * pas
    const plafond = plafonds[niveau]
    parDifficulte[niveau] = []

    // Trois fenêtres successives sous le plafond, du plus haut au plus bas.
    for (const [rang, decalage] of decalages[niveau].entries()) {
      const depart = Math.max(0, plafond - etendue - rang * pas) + decalage
      if (depart + etendue > 100) continue
      // Le trou se déplace pour que les questions ne se ressemblent pas.
      for (const index of [1, 2, longueur - 1]) {
        parDifficulte[niveau].push(q.trouSuite(depart, pas, longueur, index))
      }
    }
  }
  return parDifficulte
}

questions['bonds-2'] = questionsBonds(2)
questions['bonds-5'] = questionsBonds(5)
questions['bonds-10'] = questionsBonds(10)

/**
 * Calculs : paires choisies pour couvrir avec et sans passage de dizaine.
 * Deux domaines distincts, comme le générateur `calcul` :
 * - addition    : résultat jusqu'à 99, la difficulté fait grandir les nombres ;
 * - soustraction : tout reste dans les nombres jusqu'à 20, et c'est le passage
 *   de la dizaine (puis le petit reste) qui fait monter la difficulté.
 */
function questionsCalcul(operation) {
  const paires = {
    1: operation === 'addition' ? [[5, 3], [12, 4], [10, 7], [14, 2], [6, 8]] : [[9, 4], [15, 3], [18, 5], [12, 2], [17, 6]],
    2: operation === 'addition' ? [[21, 6], [18, 5], [24, 3], [15, 9], [22, 8]] : [[16, 4], [19, 7], [13, 3], [20, 8], [18, 6]],
    3: operation === 'addition' ? [[34, 8], [27, 15], [42, 6], [38, 9], [25, 25]] : [[15, 7], [14, 9], [20, 15], [13, 8], [16, 6]],
    4: operation === 'addition' ? [[47, 16], [58, 9], [63, 25], [54, 18], [69, 7]] : [[12, 8], [17, 9], [20, 13], [15, 9], [14, 8]],
    5: operation === 'addition' ? [[58, 37], [64, 29], [73, 19], [47, 46], [84, 15]] : [[20, 17], [18, 16], [20, 19], [17, 14], [19, 18]],
  }
  const parDifficulte = {}
  for (const [niveau, listePaires] of Object.entries(paires)) {
    parDifficulte[niveau] = listePaires.map(([a, b]) => q.calcul(a, operation, b))
  }
  return parDifficulte
}

questions.addition = questionsCalcul('addition')
questions.soustraction = questionsCalcul('soustraction')

// ═══════════════════════════ VÉRIFICATIONS ═══════════════════════════
// Le script refuse d'écrire le JSON si l'une échoue : une fiche fausse
// partirait à l'imprimante, une question fausse punirait l'enfant.

/**
 * Nombre de réponses qu'une enfant doit écrire pour un bloc.
 * C'est la mesure du remplissage d'une page : un bloc `lignes` de six suites
 * à trois trous demande 18 réponses, pas 6.
 */
function reponsesAttendues(bloc) {
  if (bloc.type === 'calculs') return bloc.operations.length
  if (bloc.type === 'texte') return bloc.enonces.length
  // lignes, paires, grille : on compte les cases vides.
  return bloc.lignes.reduce((total, ligne) => total + ligne.filter((v) => v === null).length, 0)
}

const erreurs = []
const SUJETS_CONNUS = [
  'suite-numerique',
  'dizaines-unites',
  'mot-nombre',
  'comparaison',
  'bonds-2',
  'bonds-5',
  'bonds-10',
  'addition',
  'soustraction',
]

// — Les fiches —
for (const [id, pages] of Object.entries(fiches)) {
  if (id !== 'melange' && !SUJETS_CONNUS.includes(id)) erreurs.push(`fiche de sujet inconnu : ${id}`)

  for (const p of pages) {
    if (!p.titre || !p.consigne || !p.blocs?.length) erreurs.push(`${id} : page incomplète`)

    // On compte le travail réel : une ligne de suite ou de tableau vaut autant
    // de réponses qu'elle a de trous, pas « 1 ». Sinon une page de six suites de
    // dix cases passerait pour presque vide.
    let compte = 0
    for (const b of p.blocs) {
      if (!b.intitule) erreurs.push(`${id} / ${p.titre} : bloc sans intitulé`)
      compte += reponsesAttendues(b)

      if (b.type === 'lignes') {
        const vues = new Set()
        // Le pas du premier bloc fait foi : toutes ses lignes doivent le suivre,
        // sinon une fiche « de 5 en 5 » contiendrait des suites de 1 en 1.
        const pasAttendu = pasDeLaSuite(b.lignes[0])

        for (const ligne of b.lignes) {
          if (!ligne.some((v) => v === null)) erreurs.push(`${id} / ${p.titre} : ligne sans trou`)
          for (const v of ligne) {
            if (v !== null && (v < 0 || v > 100)) erreurs.push(`${id} / ${p.titre} : ${v} hors de 0-100`)
          }

          // La suite progresse-t-elle régulièrement ?
          const connues = ligne.map((v, i) => [v, i]).filter(([v]) => v !== null)
          if (connues.length < 2) {
            erreurs.push(`${id} / ${p.titre} : ligne presque vide`)
          } else {
            const pas = pasDeLaSuite(ligne)
            if (pas === null) {
              erreurs.push(`${id} / ${p.titre} : suite irrégulière ${JSON.stringify(ligne)}`)
            } else {
              const [v0, i0] = connues[0]
              for (const [v, i] of connues) {
                if (v !== v0 + (i - i0) * pas) {
                  erreurs.push(`${id} / ${p.titre} : suite incohérente ${JSON.stringify(ligne)}`)
                  break
                }
              }
              // Sur une fiche « de N en N », toute ligne doit avancer de N
              // (en avant ou à reculons). Les pages de mélange, elles, ont le
              // droit de panacher les pas : c'est tout leur intérêt.
              const pasDuSujet = { 'bonds-2': 2, 'bonds-5': 5, 'bonds-10': 10 }[id]
              if (pasDuSujet && Math.abs(pas) !== pasDuSujet) {
                erreurs.push(`${id} / ${p.titre} : pas ${pas}, attendu ±${pasDuSujet}`)
              }
              if (!pasDuSujet && id !== 'melange' && Math.abs(pas) !== Math.abs(pasAttendu)) {
                erreurs.push(`${id} / ${p.titre} : pas ${pas} au lieu de ${pasAttendu}`)
              }
            }
          }

          const cle = JSON.stringify(ligne)
          if (vues.has(cle)) erreurs.push(`${id} / ${p.titre} : ligne en double ${cle}`)
          vues.add(cle)
        }
      }

      if (b.type === 'calculs') {
        const vues = new Set()
        for (const operation of b.operations) {
          if (vues.has(operation)) erreurs.push(`${id} / ${p.titre} : « ${operation} » en double`)
          vues.add(operation)

          // Un calcul posé doit tomber juste, dans le domaine de 4H.
          const m = operation.match(/^(\d+) ([+−]) (\d+) =$/)
          if (m) {
            const resultat = m[2] === '+' ? Number(m[1]) + Number(m[3]) : Number(m[1]) - Number(m[3])
            if (resultat < 0 || resultat > 100) {
              erreurs.push(`${id} / ${p.titre} : ${operation} ${resultat} hors de 0-100`)
            }
          }
        }
      }
      if (b.entete) {
        for (const ligne of b.lignes) {
          if (ligne.length !== b.entete.length) erreurs.push(`${id} / ${p.titre} : ligne ≠ en-tête`)
        }
      }
      for (const texte of b.enonces ?? b.operations ?? []) {
        if (!texte) erreurs.push(`${id} / ${p.titre} : énoncé vide`)
      }
    }

    // Une page A4 bien remplie, mesurée en hauteur réelle : entre 80 % et 100 %
    // de la feuille. En dessous, il reste un blanc visible en bas de la page ;
    // au-dessus, la fiche déborde sur une deuxième feuille.
    const hauteur = hauteurEstimee(p)
    const remplissage = Math.round((hauteur / HAUTEUR_UTILE_A4) * 100)
    if (remplissage > 100) {
      erreurs.push(`${id} / ${p.titre} : déborde (${hauteur}mm, ${remplissage} %)`)
    } else if (remplissage < 80) {
      erreurs.push(`${id} / ${p.titre} : page trop vide (${hauteur}mm, ${remplissage} %)`)
    }
    if (compte < 20) erreurs.push(`${id} / ${p.titre} : seulement ${compte} exercices`)
  }
}

for (const sujet of SUJETS_CONNUS) {
  if (!fiches[sujet]?.length) erreurs.push(`aucune fiche pour ${sujet}`)
}
if (!fiches.melange?.length) erreurs.push('aucune fiche mixte')

// Chaque sujet offre trois fiches par niveau : l'enfant qui bloque en Facile
// doit pouvoir s'entraîner sans retomber tout de suite sur la même feuille.
for (const [id, pages] of Object.entries(fiches)) {
  for (const niveau of [FACILE, MOYEN, DIFFICILE]) {
    const compte = pages.filter((p) => p.niveau === niveau).length
    if (compte !== 3) erreurs.push(`${id} : ${compte} fiche(s) de niveau ${niveau}, il en faut 3`)
  }
  for (const p of pages) {
    if (![FACILE, MOYEN, DIFFICILE].includes(p.niveau)) {
      erreurs.push(`${id} / ${p.titre} : niveau « ${p.niveau} » inconnu`)
    }
  }
}

// — Les questions —
const SAISIES = ['pave', 'qcm', 'rangement', 'droite']

for (const [id, parDifficulte] of Object.entries(questions)) {
  if (!SUJETS_CONNUS.includes(id)) erreurs.push(`questions de sujet inconnu : ${id}`)

  for (const niveau of [1, 2, 3, 4, 5]) {
    const liste = parDifficulte[niveau]
    if (!liste?.length) {
      erreurs.push(`${id} : aucune question en difficulté ${niveau}`)
      continue
    }
    // Il faut de quoi tenir une session de 12 questions sans répéter la même
    // trop souvent : au moins 4 questions par palier.
    if (liste.length < 4) erreurs.push(`${id} / difficulté ${niveau} : seulement ${liste.length} questions`)

    for (const question of liste) {
      const ou = `${id} / difficulté ${niveau}`
      if (!question.consigne) erreurs.push(`${ou} : consigne manquante`)
      if (!SAISIES.includes(question.saisie)) erreurs.push(`${ou} : saisie « ${question.saisie} » inconnue`)
      if (question.reponse === undefined || question.reponse === null) erreurs.push(`${ou} : réponse manquante`)
      if (!question.indice) erreurs.push(`${ou} : indice manquant`)
      if (!question.explication) erreurs.push(`${ou} : explication manquante`)
      // Le champ s'appelle `choix` : c'est ce que l'écran Question passe au QCM.
      if (question.saisie === 'qcm' && !question.choix?.includes(question.reponse)) {
        erreurs.push(`${ou} : la réponse n'est pas dans les choix du QCM`)
      }
      if (question.saisie === 'rangement') {
        if (!Array.isArray(question.reponse)) erreurs.push(`${ou} : un rangement attend une réponse en liste`)
        // Rangement.jsx lit `affichage.nombres` et `affichage.croissant`.
        if (!Array.isArray(question.affichage?.nombres)) {
          erreurs.push(`${ou} : rangement sans affichage.nombres`)
        } else if (question.affichage.nombres.length !== question.reponse.length) {
          erreurs.push(`${ou} : rangement — autant de cartes que de réponses attendues`)
        }
        if (typeof question.affichage?.croissant !== 'boolean') {
          erreurs.push(`${ou} : rangement sans affichage.croissant`)
        }
      }
      if (question.saisie === 'droite') {
        // DroiteNumerique lit debut, fin, pas et cible.
        for (const champ of ['debut', 'fin', 'pas', 'cible']) {
          if (typeof question.affichage?.[champ] !== 'number') {
            erreurs.push(`${ou} : droite numérique sans affichage.${champ}`)
          }
        }
      }
      // Chaque type d'affichage porte les champs que Affichage.jsx attend.
      const CHAMPS_AFFICHAGE = {
        nombre: ['valeur'],
        mot: ['valeur'],
        suite: ['cases'],
        comparaison: ['gauche', 'droite'],
        intercaler: ['gauche', 'droite'],
        calcul: ['gauche', 'operateur', 'droite'],
        blocs: ['dizaines', 'unites'],
        droite: ['debut', 'fin', 'pas', 'cible'],
        rangement: ['nombres', 'croissant'],
      }
      const attendus = CHAMPS_AFFICHAGE[question.affichage?.type]
      if (!attendus) {
        erreurs.push(`${ou} : type d'affichage « ${question.affichage?.type} » inconnu`)
      } else {
        for (const champ of attendus) {
          if (question.affichage[champ] === undefined) {
            erreurs.push(`${ou} : affichage ${question.affichage.type} sans ${champ}`)
          }
        }
      }
      if (typeof question.reponse === 'number' && (question.reponse < 0 || question.reponse > 100)) {
        erreurs.push(`${ou} : réponse ${question.reponse} hors de 0-100`)
      }
      // La réponse ne doit pas être visible dans l'énoncé affiché.
      const cases = question.affichage?.cases
      if (Array.isArray(cases) && cases.includes(question.reponse)) {
        erreurs.push(`${ou} : la réponse ${question.reponse} est déjà visible dans la suite`)
      }
    }
  }
}

for (const sujet of SUJETS_CONNUS) {
  if (!questions[sujet]) erreurs.push(`aucune question pour ${sujet}`)
}

if (erreurs.length) {
  console.error(`\n${erreurs.length} erreur(s) — le JSON n'a pas été écrit :\n`)
  for (const e of erreurs) console.error(' -', e)
  process.exit(1)
}

// ═══════════════════════════ ÉCRITURE ═══════════════════════════

/** Retire les clés `entete: null` : une grille sans en-tête n'en porte pas. */
function nettoyer(valeur) {
  if (Array.isArray(valeur)) return valeur.map(nettoyer)
  if (valeur && typeof valeur === 'object') {
    const sortie = {}
    for (const [cle, v] of Object.entries(valeur)) {
      if (v === null && cle === 'entete') continue
      sortie[cle] = nettoyer(v)
    }
    return sortie
  }
  return valeur
}

const sortie = {
  version: 3,
  commentaire:
    "Contenu des exercices. Deux parties : « fiches » = les pages A4 à imprimer (du papier, pas de réponse enregistrée ; types de bloc : lignes, calculs, paires, texte, grille — un trou vaut null) ; « questions » = la banque jouée à l'écran, par compétence puis par difficulté 1 à 5, chaque question portant sa réponse, son indice et son explication. La clé « melange » des fiches regroupe les pages tous sujets mélangés. Tout est figé : aucune génération aléatoire, pour qu'une fiche imprimée soit la même d'une fois à l'autre et puisse être corrigée. Régénérable avec `npm run fiches` (scripts/construire-fiches.mjs), qui recalcule les suites et les réponses et refuse d'écrire si une vérification échoue.",
  fiches: nettoyer(fiches),
  questions: nettoyer(questions),
}

writeFileSync(SORTIE, JSON.stringify(sortie, null, 2) + '\n', 'utf8')

// ═══════════════════════════ RÉSUMÉ ═══════════════════════════

let totalPages = 0
let totalEx = 0
console.log('\nFiches à imprimer')
for (const [id, pages] of Object.entries(fiches)) {
  let ex = 0
  for (const p of pages) for (const b of p.blocs) ex += reponsesAttendues(b)
  totalPages += pages.length
  totalEx += ex
  const parPage = Math.round(ex / pages.length)
  console.log(`  ${id.padEnd(18)} ${String(pages.length).padStart(2)} pages  ${String(ex).padStart(3)} ex  (~${parPage}/page)`)
}
console.log(`  ${'TOTAL'.padEnd(18)} ${String(totalPages).padStart(2)} pages  ${String(totalEx).padStart(3)} ex`)

let totalQ = 0
console.log('\nQuestions à l’écran')
for (const [id, parDifficulte] of Object.entries(questions)) {
  const compte = [1, 2, 3, 4, 5].map((n) => parDifficulte[n].length)
  const somme = compte.reduce((a, b) => a + b, 0)
  totalQ += somme
  console.log(`  ${id.padEnd(18)} ${String(somme).padStart(3)} questions  (par difficulté : ${compte.join(' / ')})`)
}
console.log(`  ${'TOTAL'.padEnd(18)} ${String(totalQ).padStart(3)} questions`)
console.log(`\n→ ${SORTIE}\n`)
