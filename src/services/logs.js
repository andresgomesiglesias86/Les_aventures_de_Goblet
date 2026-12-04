// Journal technique consultable depuis l'écran Admin : erreurs JS côté
// client, erreurs réseau déjà avalées silencieusement ailleurs (sync,
// envoi de cadeau), et cadeaux envoyés entre enfants. Entièrement best-effort,
// comme `services/classe.js` : ne doit jamais faire planter l'app qui logue.

import { supabase } from './supabase.js'

/**
 * Écrit une ligne dans le journal. Silencieux en cas d'échec (pas de
 * console.error ici : on ne veut pas boucler si c'est l'écriture du log
 * elle-même qui échoue).
 * @param {'erreur'|'coeur_envoye'|'pieces_envoyees'} type
 * @param {string} message
 * @param {object} [details]
 * @param {string} [deviceId]
 */
export async function journaliser(type, message, details = {}, deviceId = null) {
  if (!supabase) return
  try {
    await supabase.from('logs').insert({
      type,
      message: String(message).slice(0, 2000),
      details,
      device_id: deviceId,
    })
  } catch {
    // Volontairement silencieux.
  }
}

/**
 * Lit les dernières lignes du journal, du plus récent au plus ancien.
 * @param {{ type?: string, limite?: number }} [options]
 * @returns {Promise<{ ok: true, logs: Array } | { ok: false }>}
 */
export async function chargerLogs({ type, limite = 200 } = {}) {
  if (!supabase) return { ok: false }
  try {
    let requete = supabase
      .from('logs')
      .select('id, type, message, details, device_id, cree_le')
      .order('cree_le', { ascending: false })
      .limit(limite)
    if (type) requete = requete.eq('type', type)

    const { data, error } = await requete
    if (error) throw error
    return { ok: true, logs: data }
  } catch (erreur) {
    console.warn('Chargement des logs impossible.', erreur)
    return { ok: false }
  }
}

/** Supprime toutes les lignes du journal. */
export async function viderLogs() {
  if (!supabase) return { ok: false }
  try {
    // `delete` exige une clause ; `neq` sur un uuid impossible balaie tout.
    const { error } = await supabase.from('logs').delete().neq('id', '00000000-0000-0000-0000-000000000000')
    if (error) throw error
    return { ok: true }
  } catch (erreur) {
    console.warn('Vidage des logs impossible.', erreur)
    return { ok: false }
  }
}
