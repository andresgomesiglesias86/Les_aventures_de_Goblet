// Banque de questions à l'écran, écrite à la main par compétence et par difficulté.
//
// Même format que les générateurs : { consigne, affichage, saisie, reponse, indice, explication }.
// Les réponses sont calculées ici (pas tapées) pour qu'elles soient justes par construction.

// On importe la vraie fonction du projet : les nombres en lettres des explications
// doivent être exactement ceux que l'app affiche (septante, huitante, nonante).
import { nombreEnLettres } from '../src/utils/nombreEnLettres.js'

const lettres = (n) => nombreEnLettres(n, { huitante: true })

// ───────────────────────── Fabriques de questions ─────────────────────────

/** Nombre avant / après. */
export function avantApres(n, sens) {
  const reponse = sens === 'apres' ? n + 1 : n - 1
  return {
    consigne: sens === 'apres' ? 'Quel est le nombre juste après ?' : 'Quel est le nombre juste avant ?',
    affichage: { type: 'nombre', valeur: n },
    saisie: 'pave',
    reponse,
    indice: sens === 'apres' ? `Compte un de plus que ${n}.` : `Compte un de moins que ${n}.`,
    explication: `Après ${n} vient ${n + 1}, avant ${n} vient ${n - 1}. La réponse est ${reponse} (${lettres(reponse)}).`,
  }
}

/** Trou dans une suite (pas quelconque). */
export function trouSuite(depart, pas, longueur, indexCache) {
  const suite = Array.from({ length: longueur }, (_, i) => depart + i * pas)
  const reponse = suite[indexCache]
  const cases = suite.map((v, i) => (i === indexCache ? null : v))
  const nom = pas === 1 ? 'un par un' : `de ${pas} en ${pas}`
  return {
    consigne: 'Quel nombre manque ?',
    affichage: { type: 'suite', cases },
    saisie: 'pave',
    reponse,
    indice: `Les nombres avancent ${nom}. Après ${suite[indexCache - 1]} vient…`,
    explication: `La suite est ${suite.join(', ')}. Le nombre manquant est ${reponse} (${lettres(reponse)}).`,
  }
}

/** Compter des blocs de base 10. */
export function blocs(dizaines, unites) {
  const reponse = dizaines * 10 + unites
  return {
    consigne: 'Combien y a-t-il en tout ?',
    affichage: { type: 'blocs', dizaines, unites },
    saisie: 'pave',
    reponse,
    indice: `${dizaines} barres de 10, c'est ${dizaines * 10}. Ajoute les ${unites} cubes.`,
    explication: `${dizaines} dizaines et ${unites} unités font ${reponse} (${lettres(reponse)}).`,
  }
}

/** Du mot au nombre. */
export function motVersChiffre(n) {
  return {
    consigne: 'Écris ce nombre en chiffres.',
    affichage: { type: 'mot', valeur: lettres(n) },
    saisie: 'pave',
    reponse: n,
    indice: `${lettres(n)} commence par ${Math.floor(n / 10) * 10}…`,
    explication: `${lettres(n)} s'écrit ${n}.`,
  }
}

/** Comparaison < > =. */
export function comparer(gauche, droite) {
  const reponse = gauche < droite ? '<' : gauche > droite ? '>' : '='
  return {
    consigne: 'Quel signe faut-il mettre ?',
    affichage: { type: 'comparaison', gauche, droite },
    saisie: 'qcm',
    choix: ['<', '>', '='],
    reponse,
    indice:
      gauche === droite
        ? 'Regarde bien : les deux nombres sont pareils.'
        : 'Compare d’abord le chiffre des dizaines.',
    explication:
      reponse === '='
        ? `${gauche} et ${droite} sont égaux : on écrit ${gauche} = ${droite}.`
        : `${gauche} est plus ${reponse === '<' ? 'petit' : 'grand'} que ${droite} : ${gauche} ${reponse} ${droite}.`,
  }
}

/** Intercaler un nombre entre deux autres. */
export function intercaler(gauche, droite) {
  const reponse = gauche + 1
  return {
    consigne: 'Quel nombre peut-on mettre au milieu ?',
    affichage: { type: 'intercaler', gauche, droite },
    saisie: 'pave',
    reponse,
    indice: `Il faut un nombre plus grand que ${gauche} et plus petit que ${droite}.`,
    explication: `${reponse} est entre ${gauche} et ${droite} : ${gauche} < ${reponse} < ${droite}.`,
  }
}

/**
 * Ranger des nombres.
 * `affichage.nombres` est l'ordre mélangé montré à l'écran, `affichage.croissant`
 * dit dans quel sens ranger : c'est ce que le composant Rangement attend.
 */
export function ranger(nombres, sens = 'croissant') {
  const croissant = sens === 'croissant'
  const trie = [...nombres].sort((a, b) => (croissant ? a - b : b - a))
  return {
    consigne: croissant ? 'Range du plus petit au plus grand.' : 'Range du plus grand au plus petit.',
    affichage: { type: 'rangement', nombres, croissant },
    saisie: 'rangement',
    reponse: trie,
    indice: croissant
      ? `Commence par le plus petit : c'est ${trie[0]}.`
      : `Commence par le plus grand : c'est ${trie[0]}.`,
    explication: `Dans l'ordre, ça donne ${trie.join(' , ')}.`,
  }
}

/** Addition ou soustraction. */
export function calcul(gauche, operation, droite) {
  const reponse = operation === 'addition' ? gauche + droite : gauche - droite
  const signe = operation === 'addition' ? '+' : '−'
  const passage =
    operation === 'addition'
      ? gauche % 10 + droite % 10 >= 10
      : gauche % 10 < droite % 10

  let indice
  if (operation === 'addition') {
    const versDizaine = 10 - (gauche % 10)
    indice = passage
      ? `Va d'abord à la dizaine : ${gauche} + ${versDizaine} = ${gauche + versDizaine}.`
      : `Ajoute les unités : ${gauche % 10} + ${droite % 10}.`
  } else {
    indice = passage
      ? `Descends d'abord à la dizaine : ${gauche} − ${gauche % 10} = ${gauche - (gauche % 10)}.`
      : `Enlève les unités : ${gauche % 10} − ${droite % 10}.`
  }

  return {
    consigne: 'Calcule.',
    affichage: { type: 'calcul', gauche, operateur: signe, droite },
    saisie: 'pave',
    reponse,
    indice,
    explication: `${gauche} ${signe} ${droite} = ${reponse} (${lettres(reponse)}).`,
  }
}

/** Décomposer : combien de dizaines, ou combien d'unités. */
export function decomposer(n, quoi) {
  const reponse = quoi === 'dizaines' ? Math.floor(n / 10) : n % 10
  return {
    consigne: quoi === 'dizaines' ? 'Combien y a-t-il de dizaines ?' : 'Combien y a-t-il d’unités ?',
    affichage: { type: 'nombre', valeur: n },
    saisie: 'pave',
    reponse,
    indice:
      quoi === 'dizaines'
        ? 'C’est le premier chiffre du nombre.'
        : 'C’est le dernier chiffre du nombre.',
    explication: `${n} = ${Math.floor(n / 10)} dizaines et ${n % 10} unités.`,
  }
}

/** Placer un nombre sur la droite numérique. */
export function droite(cible, fin, pas) {
  return {
    consigne: `Place ${cible} sur la ligne des nombres.`,
    affichage: { type: 'droite', debut: 0, fin, pas, cible },
    saisie: 'droite',
    reponse: cible,
    indice: `${cible} est ${cible > fin / 2 ? 'après' : 'avant'} le milieu (${fin / 2}).`,
    explication: `${cible} (${lettres(cible)}) se place entre ${Math.floor(cible / pas) * pas} et ${Math.floor(cible / pas) * pas + pas}.`,
  }
}
