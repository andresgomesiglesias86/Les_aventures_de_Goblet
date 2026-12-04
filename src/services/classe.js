// Galerie de classe en ligne : synchronise le personnage (prénom, apparence,
// pièces, médailles) vers Supabase, lit celui des camarades, et gère l'envoi/
// la réception de cadeaux (cœur ou pièces) entre enfants. Une seule classe
// fixe pour l'instant (voir `supabase/schema.sql`). Entièrement best-effort :
// l'app reste utilisable hors ligne, aucune de ces fonctions ne doit bloquer l'UI.

import { supabase } from './supabase.js'
import { compterMedaillesTotal } from '../state/store.js'
import { niveauPourXp } from '../config/economie.js'

const CLASSE_ID = 'classe-unique'

// Comptes de test/système créés côté Supabase : jamais de vrais camarades,
// à ne jamais montrer dans la galerie de classe.
const PRENOMS_CACHES = ['Modérateur', 'Invité']

/**
 * Détail de progression à synchroniser (voir `engine/fusion.js`) : aventures,
 * maîtrise par compétence, erreurs fréquentes, tests blancs faits. Tout le
 * reste (devoirs, réglages parent…) reste propre à l'appareil, comme avant.
 */
function extraireProgression(donnees) {
  return {
    aventures: donnees.aventures,
    maitrise: donnees.maitrise,
    erreurs: donnees.erreurs,
    testsBlancsTermines: donnees.testsBlancsTermines,
  }
}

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
      nom: donnees.profil.nom || 'Goblet',
      sexe: donnees.reglages.sexe ?? 'fille',
      equipes: donnees.objets.equipes,
      pieces: donnees.pieces,
      nombre_medailles: compterMedaillesTotal(donnees),
      xp: donnees.xp ?? 0,
      niveau: niveauPourXp(donnees.xp ?? 0),
      progression: extraireProgression(donnees),
      updated_at: new Date().toISOString(),
    })
  } catch (erreur) {
    console.warn('Synchronisation du personnage impossible.', erreur)
  }
}

/**
 * Relit son propre personnage sur Supabase : source de vérité au chargement
 * de l'app pour tout ce qui peut être changé ailleurs que sur cet appareil —
 * soit par un tiers pendant que l'app est fermée (cœurs et pièces reçus en
 * cadeau, via `appliquer_cadeau`), soit par une correction directe dans la
 * table (ex. ajuster le nombre de médailles ou l'apparence à la main), soit
 * par une partie jouée hors ligne sur un autre appareil sous ce même
 * personnage. Sans ça, rouvrir l'app pousserait l'ancien état local et
 * écraserait silencieusement ces changements.
 *
 * `progression` (aventures, maîtrise, erreurs, tests blancs) doit être
 * fusionnée avec la version locale (voir `engine/fusion.js`), jamais
 * remplacée : un appareil peut avoir progressé hors ligne depuis la
 * dernière synchronisation.
 *
 * Distingue « introuvable car supprimé de la base » (`raison: 'supprime'`,
 * Supabase a répondu mais ne connaît plus ce `deviceId`) de tout autre échec
 * (Supabase non configuré, hors ligne, erreur réseau) : seul le premier cas
 * doit faire réagir l'app (voir `profilSupprime` dans `state/store.js`), le
 * second ne doit pas redemander la connexion juste parce que l'enfant joue
 * hors connexion.
 * @param {string} deviceId
 * @returns {Promise<{ ok: true, pieces, coeursRecus, medailles, prenom, nom, sexe, equipes, progression } | { ok: false, raison?: 'supprime' }>}
 */
export async function monPersonnage(deviceId) {
  if (!supabase) return { ok: false }
  try {
    const { data, error } = await supabase
      .from('personnages')
      .select('pieces, coeurs_recus, nombre_medailles, xp, prenom, nom, sexe, equipes, progression')
      .eq('device_id', deviceId)
      .maybeSingle()

    if (error) throw error
    if (!data) return { ok: false, raison: 'supprime' }

    return {
      ok: true,
      pieces: data.pieces ?? 0,
      coeursRecus: data.coeurs_recus ?? 0,
      medailles: data.nombre_medailles ?? 0,
      xp: data.xp ?? 0,
      prenom: data.prenom,
      nom: data.nom ?? 'Goblet',
      sexe: data.sexe ?? 'fille',
      equipes: data.equipes ?? {},
      progression: data.progression ?? {},
    }
  } catch (erreur) {
    console.warn('Lecture du personnage impossible.', erreur)
    return { ok: false }
  }
}

/**
 * Récupère les personnages de la classe, le sien compris.
 * @returns {Promise<{ ok: true, personnages: Array<{deviceId, prenom, equipes, pieces, medailles, coeursRecus, xp, niveau}> } | { ok: false }>}
 */
export async function chargerCamarades() {
  if (!supabase) return { ok: false }
  try {
    const { data, error } = await supabase
      .from('personnages')
      .select('device_id, prenom, nom, sexe, equipes, pieces, nombre_medailles, coeurs_recus, xp')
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
          nom: ligne.nom ?? 'Goblet',
          sexe: ligne.sexe ?? 'fille',
          equipes: ligne.equipes ?? {},
          pieces: ligne.pieces ?? 0,
          medailles: ligne.nombre_medailles ?? 0,
          coeursRecus: ligne.coeurs_recus ?? 0,
          xp: ligne.xp ?? 0,
          niveau: niveauPourXp(ligne.xp ?? 0),
        })),
    }
  } catch (erreur) {
    console.warn('Chargement des camarades impossible.', erreur)
    return { ok: false }
  }
}

/**
 * Cherche le personnage d'un autre camarade de la classe portant ce nom et ce
 * prénom (comparaison insensible à la casse et aux espaces : la paire est
 * normalisée en minuscules). Deux enfants de même prénom mais de nom
 * différent ne sont pas un doublon. Best-effort : si Supabase est
 * indisponible, on considère qu'il n'y a pas de profil existant.
 * @param {string} nom
 * @param {string} prenom
 * @param {string} deviceId le sien, à exclure de la comparaison
 * @returns {Promise<{deviceId, nom, prenom, sexe, equipes, pieces, medailles, progression} | null>}
 */
export async function trouverCamarade(nom, prenom, deviceId) {
  if (!supabase) return null
  const nomCherche = nom.trim().toLowerCase()
  const prenomCherche = prenom.trim().toLowerCase()
  if (!nomCherche || !prenomCherche) return null
  try {
    const { data, error } = await supabase
      .from('personnages')
      .select('device_id, prenom, nom, sexe, equipes, pieces, nombre_medailles, progression')
      .eq('classe_id', CLASSE_ID)
      .neq('device_id', deviceId)

    if (error) throw error

    const ligne = data.find(
      (l) => (l.nom ?? 'Goblet').trim().toLowerCase() === nomCherche && l.prenom.trim().toLowerCase() === prenomCherche,
    )
    if (!ligne) return null

    return {
      deviceId: ligne.device_id,
      nom: ligne.nom ?? 'Goblet',
      prenom: ligne.prenom,
      sexe: ligne.sexe ?? 'fille',
      equipes: ligne.equipes ?? {},
      pieces: ligne.pieces ?? 0,
      medailles: ligne.nombre_medailles ?? 0,
      progression: ligne.progression ?? {},
    }
  } catch (erreur) {
    console.warn('Vérification du profil impossible.', erreur)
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
