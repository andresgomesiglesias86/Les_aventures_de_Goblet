import { parmi, melanger, propositions } from '../maths/aleatoire.js'
import { INSTRUMENTS, NOMS_FAMILLES } from './banques.js'

// Chaque générateur est une fonction `generate(difficulte) → question`.
// difficulte : 1 à 5, pioche dans la banque de la bonne difficulté (repli sur 3 si
// absente). Toutes les questions de Musique sont en QCM.
//
// Format d'une question :
// { competence, difficulte, consigne, affichage, saisie: 'qcm', choix, reponse, indice, explication }

function banque(difficulte) {
  const palier = Math.min(3, Math.max(1, Math.ceil(difficulte / 2)))
  return INSTRUMENTS[palier]
}

/** Reconnaître le nom d'un instrument. */
export function reconnaitreInstrument(difficulte) {
  const liste = banque(difficulte)
  const item = parmi(liste)
  const leurres = melanger(liste.filter((i) => i.nom !== item.nom)).map((i) => i.nom)
  const choix = propositions(item.nom, leurres, 4)

  return {
    competence: 'instruments-musique',
    difficulte,
    consigne: 'Quel est le nom de cet instrument ?',
    affichage: { type: 'instrument', valeur: item.nom },
    saisie: 'qcm',
    choix,
    reponse: item.nom,
    indice: `C'est un ${NOMS_FAMILLES[item.famille]}.`,
    explication: `Cet instrument s'appelle « ${item.nom} ».`,
  }
}

/** Reconnaître la famille d'un instrument (percussion, cordes, vent). */
export function identifierFamille(difficulte) {
  const liste = banque(difficulte)
  const item = parmi(liste)
  const autresFamilles = Object.keys(NOMS_FAMILLES).filter((f) => f !== item.famille)
  const choix = propositions(item.famille, autresFamilles, 3)

  return {
    competence: 'familles-instruments',
    difficulte,
    consigne: `« ${item.nom} » fait partie de quelle famille d'instruments ?`,
    affichage: { type: 'instrument', valeur: item.nom },
    saisie: 'qcm',
    choix: choix.map((f) => NOMS_FAMILLES[f]),
    reponse: NOMS_FAMILLES[item.famille],
    indice: `Pense à comment on en joue : on frappe, on souffle, ou on pince une corde ?`,
    explication: `« ${item.nom} » est un ${NOMS_FAMILLES[item.famille]}.`,
  }
}
