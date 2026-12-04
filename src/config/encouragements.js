// Phrases d'encouragement pré-écrites, envoyées d'un enfant à un autre dans
// la galerie de classe. Liste fixe (pas de texte libre) : chaque phrase a une
// clé stable stockée côté Supabase (`encouragements_envoyes.cle_phrase`),
// jamais le texte lui-même, pour pouvoir changer la formulation plus tard
// sans toucher aux données déjà envoyées.

export const encouragements = [
  { cle: 'courage', texte: 'Courage, tu vas y arriver !' },
  { cle: 'bravo', texte: 'Bravo pour tes efforts !' },
  { cle: 'fier', texte: 'Je suis fier(ère) de toi !' },
  { cle: 'croit-en-toi', texte: 'Goblet croit en toi !' },
  { cle: 'super-copain', texte: 'Tu es un super copain de classe !' },
]

/** Retrouve le texte d'une phrase à partir de sa clé (ex. pour l'affichage à la réception). */
export function texteEncouragement(cle) {
  return encouragements.find((e) => e.cle === cle)?.texte ?? 'Tu as reçu un encouragement !'
}
