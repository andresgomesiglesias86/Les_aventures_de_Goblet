// Petits effets sonores synthétisés avec la Web Audio API : pas de fichier
// audio à charger (l'app reste légère et 100 % hors ligne), juste quelques
// notes générées à la volée. Aucun élément <audio>/<video> n'est créé, donc
// ça ne touche pas au test qui vérifie l'absence de lecteur multimédia caché
// (src/test/responsive.ecran.test.jsx).
//
// Le contexte audio est créé au premier appel (pas au chargement du module) :
// certains navigateurs (Safari iOS notamment) exigent qu'il naisse d'un geste
// utilisateur direct, sous peine de rester "suspended" silencieusement.

let contexte = null

function obtenirContexte() {
  if (typeof window === 'undefined') return null
  const Contexte = window.AudioContext || window.webkitAudioContext
  if (!Contexte) return null
  if (!contexte) contexte = new Contexte()
  if (contexte.state === 'suspended') contexte.resume()
  return contexte
}

/**
 * Joue une note simple.
 * @param {number} frequence en Hz
 * @param {number} debut délai en secondes après maintenant
 * @param {number} duree en secondes
 * @param {OscillatorType} forme
 * @param {number} volume 0 à 1
 */
function note(frequence, debut, duree, forme = 'sine', volume = 0.18) {
  const ctx = obtenirContexte()
  if (!ctx) return

  const oscillateur = ctx.createOscillator()
  const gain = ctx.createGain()
  oscillateur.type = forme
  oscillateur.frequency.value = frequence
  oscillateur.connect(gain)
  gain.connect(ctx.destination)

  const t = ctx.currentTime + debut
  // Petite enveloppe (attaque rapide, relâchement doux) pour éviter les clics
  // audibles de démarrage/arrêt brutal de l'oscillateur.
  gain.gain.setValueAtTime(0, t)
  gain.gain.linearRampToValueAtTime(volume, t + 0.012)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duree)

  oscillateur.start(t)
  oscillateur.stop(t + duree + 0.02)
}

/** Carillon montant : bonne réponse. */
export function sonBonneReponse() {
  note(523.25, 0, 0.14, 'triangle', 0.2) // Do
  note(659.25, 0.09, 0.16, 'triangle', 0.2) // Mi
  note(783.99, 0.18, 0.22, 'triangle', 0.22) // Sol
}

/** Petit son doux et descendant : réponse ratée (pas punitif, juste informatif). */
export function sonMauvaiseReponse() {
  note(392, 0, 0.1, 'sine', 0.14) // Sol
  note(329.63, 0.08, 0.16, 'sine', 0.14) // Mi
}

/** Pièces qui tintent : achat réussi dans la boutique. */
export function sonAchat() {
  note(880, 0, 0.08, 'square', 0.08)
  note(1108.73, 0.06, 0.1, 'square', 0.08)
  note(1318.51, 0.13, 0.18, 'triangle', 0.14)
}

/** Petit "pop" : objet posé/équipé dans la classe ou la boutique. */
export function sonObjetPose() {
  note(440, 0, 0.05, 'square', 0.1)
  note(880, 0.04, 0.09, 'triangle', 0.14)
}

/** Cœur envoyé à un camarade : deux notes tendres. */
export function sonCoeurEnvoye() {
  note(587.33, 0, 0.12, 'sine', 0.18) // Ré
  note(880, 0.1, 0.22, 'sine', 0.2) // La
}

/** Petit bruit de "toc" : on touche un camarade dans la galerie. */
export function sonCamaradeTouche() {
  note(520, 0, 0.06, 'sine', 0.12)
}

/** Petit son dynamique, façon « défi lancé » : deux notes qui montent vite. */
export function sonDefiEnvoye() {
  note(440, 0, 0.1, 'triangle', 0.18) // La
  note(659.25, 0.08, 0.2, 'triangle', 0.2) // Mi
}

/** Petit son chaleureux : encouragement envoyé à un camarade. */
export function sonEncouragementEnvoye() {
  note(659.25, 0, 0.12, 'sine', 0.18) // Mi
  note(783.99, 0.1, 0.2, 'sine', 0.2) // Sol
}

/** Petit jingle joyeux : arrivée sur la carte d'un monde d'aventure. */
export function sonArriveeAventure() {
  note(523.25, 0, 0.14, 'triangle', 0.16) // Do
  note(659.25, 0.12, 0.14, 'triangle', 0.16) // Mi
  note(783.99, 0.24, 0.14, 'triangle', 0.16) // Sol
  note(1046.5, 0.38, 0.32, 'triangle', 0.2) // Do aigu
}
