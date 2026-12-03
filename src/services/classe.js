// Galerie de classe en ligne : synchronise le personnage (prénom, apparence,
// pièces, médailles) vers Supabase, lit celui des camarades, et gère l'envoi/
// la réception de cadeaux (cœur ou pièces) entre enfants. Une seule classe
// fixe pour l'instant (voir `supabase/schema.sql`). Entièrement best-effort :
// l'app reste utilisable hors ligne, aucune de ces fonctions ne doit bloquer l'UI.

import { supabase } from './supabase.js'
import { compterMedailles } from '../state/store.js'

const CLASSE_ID = 'classe-unique'

// Comptes de test/système créés côté Supabase : jamais de vrais camarades,
// à ne jamais montrer dans la galerie de classe.
const PRENOMS_CACHES = ['Modérateur', 'Invité']

/** Envoie le personnage courant vers Supabase. Silencieux en cas d'échec. */
export async function synchroniserPersonnage(donnees) {
  if (!supabase) return
  // Tant que l'enfant n'a pas choisi son prénom, le personnage reste local :
  // inutile de montrer un « Invité » dans la galerie de classe.
  if (donnees.profil.prenom === 'Invité') return
  try {
    await supabase.from('personnages').upsert({
      device_id: donnees.deviceId,
      classe_id: CLASSE_ID,
      prenom: donnees.profil.prenom,
      sexe: donnees.reglages.sexe ?? 'fille',
      equipes: donnees.objets.equipes,
      pieces: donnees.pieces,
      nombre_medailles: compterMedailles(donnees),
      updated_at: new Date().toISOString(),
    })
  } catch (erreur) {
    console.warn('Synchronisation du personnage impossible.', erreur)
  }
}

/**
 * Relit son propre personnage sur Supabase : source de vérité pour les
 * compteurs qu'un tiers peut modifier pendant que l'app est fermée (cœurs et
 * pièces reçus en cadeau, via `appliquer_cadeau`). Sans ça, rouvrir l'app
 * pousserait l'ancien état local et écraserait silencieusement le cadeau reçu.
 * @param {string} deviceId
 * @returns {Promise<{ ok: true, pieces, coeursRecus } | { ok: false }>}
 */
export async function monPersonnage(deviceId) {
  if (!supabase) return { ok: false }
  try {
    const { data, error } = await supabase
      .from('personnages')
      .select('pieces, coeurs_recus')
      .eq('device_id', deviceId)
      .maybeSingle()

    if (error) throw error
    if (!data) return { ok: false }

    return { ok: true, pieces: data.pieces ?? 0, coeursRecus: data.coeurs_recus ?? 0 }
  } catch (erreur) {
    console.warn('Lecture du personnage impossible.', erreur)
    return { ok: false }
  }
}

/**
 * Récupère les personnages de la classe, le sien compris.
 * @returns {Promise<{ ok: true, personnages: Array<{deviceId, prenom, equipes, pieces, medailles, coeursRecus}> } | { ok: false }>}
 */
export async function chargerCamarades() {
  if (!supabase) return { ok: false }
  try {
    const { data, error } = await supabase
      .from('personnages')
      .select('device_id, prenom, sexe, equipes, pieces, nombre_medailles, coeurs_recus')
      .eq('classe_id', CLASSE_ID)
      .order('prenom', { ascending: true })

    if (error) throw error

    return {
      ok: true,
      personnages: data
        .filter((ligne) => !PRENOMS_CACHES.includes(ligne.prenom))
        .map((ligne) => ({
          deviceId: ligne.device_id,
          prenom: ligne.prenom,
          sexe: ligne.sexe ?? 'fille',
          equipes: ligne.equipes ?? {},
          pieces: ligne.pieces ?? 0,
          medailles: ligne.nombre_medailles ?? 0,
          coeursRecus: ligne.coeurs_recus ?? 0,
        })),
    }
  } catch (erreur) {
    console.warn('Chargement des camarades impossible.', erreur)
    return { ok: false }
  }
}

/**
 * Vérifie si un prénom est déjà utilisé par un autre personnage de la classe
 * (comparaison insensible à la casse et aux espaces). Best-effort : si
 * Supabase est indisponible, on considère le prénom libre plutôt que de
 * bloquer l'enfant hors ligne.
 * @param {string} prenom
 * @param {string} deviceId le sien, à exclure de la comparaison
 * @returns {Promise<boolean>}
 */
export async function prenomDejaUtilise(prenom, deviceId) {
  const trouve = await trouverCamaradeParPrenom(prenom, deviceId)
  return trouve !== null
}

/**
 * Cherche le personnage d'un autre camarade de la classe portant ce prénom
 * (comparaison insensible à la casse et aux espaces). Best-effort : si
 * Supabase est indisponible, on considère qu'il n'y a pas de doublon.
 * @param {string} prenom
 * @param {string} deviceId le sien, à exclure de la comparaison
 * @returns {Promise<{deviceId, prenom, sexe, equipes, pieces} | null>}
 */
export async function trouverCamaradeParPrenom(prenom, deviceId) {
  if (!supabase) return null
  const cherche = prenom.trim().toLowerCase()
  if (!cherche) return null
  try {
    const { data, error } = await supabase
      .from('personnages')
      .select('device_id, prenom, sexe, equipes, pieces')
      .eq('classe_id', CLASSE_ID)
      .neq('device_id', deviceId)

    if (error) throw error

    const ligne = data.find((l) => l.prenom.trim().toLowerCase() === cherche)
    if (!ligne) return null

    return {
      deviceId: ligne.device_id,
      prenom: ligne.prenom,
      sexe: ligne.sexe ?? 'fille',
      equipes: ligne.equipes ?? {},
      pieces: ligne.pieces ?? 0,
    }
  } catch (erreur) {
    console.warn('Vérification du prénom impossible.', erreur)
    return null
  }
}

/**
 * Envoie un cadeau à un camarade : un cœur, ou un don de pièces.
 * Un camarade ne peut recevoir qu'un cadeau d'un type donné par jour de la
 * part d'un même enfant (contrainte unique `(de, vers, jour, type)`), ce qui
 * fait respecter la règle même si l'enfant clique plusieurs fois.
 * @param {'coeur'|'pieces'} type
 * @param {string} deviceIdDe
 * @param {string} deviceIdVers
 * @param {number} [montant] nombre de pièces, pour `type === 'pieces'`
 * @returns {Promise<{ ok: true } | { ok: false, raison: 'deja-envoye' | 'erreur' }>}
 */
export async function envoyerCadeau(type, deviceIdDe, deviceIdVers, montant = 0) {
  if (!supabase) return { ok: false, raison: 'erreur' }
  try {
    const { error } = await supabase.from('cadeaux_envoyes').insert({
      classe_id: CLASSE_ID,
      type,
      device_id_de: deviceIdDe,
      device_id_vers: deviceIdVers,
    })
    if (error) {
      // Violation de la contrainte unique : un cadeau de ce type a déjà été
      // envoyé à ce camarade aujourd'hui, ce n'est pas une vraie erreur pour l'UI.
      if (error.code === '23505') return { ok: false, raison: 'deja-envoye' }
      throw error
    }

    // Les compteurs affichés (accueil, galerie) vivent sur `personnages`, mis
    // à jour atomiquement côté serveur pour éviter une course si deux cadeaux
    // arrivent au même moment.
    await supabase.rpc('appliquer_cadeau', { cible: deviceIdVers, type_cadeau: type, montant })

    return { ok: true }
  } catch (erreur) {
    console.warn('Envoi du cadeau impossible.', erreur)
    return { ok: false, raison: 'erreur' }
  }
}

/**
 * Cadeaux reçus pas encore montrés à l'enfant (pour l'animation à la
 * prochaine connexion), du plus ancien au plus récent.
 * @returns {Promise<{ ok: true, cadeaux: Array<{id, type, dePrenom, envoyeLe}> } | { ok: false }>}
 */
export async function chargerCadeauxNonVus(deviceId) {
  if (!supabase) return { ok: false }
  try {
    const { data, error } = await supabase
      .from('cadeaux_envoyes')
      .select('id, type, envoye_le, personnages!cadeaux_envoyes_device_id_de_fkey(prenom)')
      .eq('device_id_vers', deviceId)
      .eq('vu', false)
      .order('envoye_le', { ascending: true })

    if (error) throw error

    return {
      ok: true,
      cadeaux: data.map((ligne) => ({
        id: ligne.id,
        type: ligne.type,
        dePrenom: ligne.personnages?.prenom ?? '?',
        envoyeLe: ligne.envoye_le,
      })),
    }
  } catch (erreur) {
    console.warn('Chargement des cadeaux reçus impossible.', erreur)
    return { ok: false }
  }
}

/** Marque des cadeaux comme vus, pour ne plus rejouer leur animation. */
export async function marquerCadeauxVus(ids) {
  if (!supabase || ids.length === 0) return
  try {
    await supabase.from('cadeaux_envoyes').update({ vu: true }).in('id', ids)
  } catch (erreur) {
    console.warn('Impossible de marquer les cadeaux comme vus.', erreur)
  }
}
