// Galerie de classe en ligne : synchronise le personnage (prénom + apparence)
// vers Supabase et lit celui des camarades. Une seule classe fixe pour
// l'instant (voir `supabase/schema.sql`). Entièrement best-effort : l'app
// reste utilisable hors ligne, aucune de ces fonctions ne doit bloquer l'UI.

import { supabase } from './supabase.js'

const CLASSE_ID = 'classe-unique'

/** Envoie le personnage courant vers Supabase. Silencieux en cas d'échec. */
export async function synchroniserPersonnage(donnees) {
  if (!supabase) return
  try {
    await supabase.from('personnages').upsert({
      device_id: donnees.deviceId,
      classe_id: CLASSE_ID,
      prenom: donnees.profil.prenom,
      equipes: donnees.objets.equipes,
      updated_at: new Date().toISOString(),
    })
  } catch (erreur) {
    console.warn('Synchronisation du personnage impossible.', erreur)
  }
}

/**
 * Récupère les personnages de la classe, le sien compris.
 * @returns {Promise<{ ok: true, personnages: Array<{deviceId, prenom, equipes}> } | { ok: false }>}
 */
export async function chargerCamarades() {
  if (!supabase) return { ok: false }
  try {
    const { data, error } = await supabase
      .from('personnages')
      .select('device_id, prenom, equipes')
      .eq('classe_id', CLASSE_ID)
      .order('prenom', { ascending: true })

    if (error) throw error

    return {
      ok: true,
      personnages: data.map((ligne) => ({
        deviceId: ligne.device_id,
        prenom: ligne.prenom,
        equipes: ligne.equipes ?? {},
      })),
    }
  } catch (erreur) {
    console.warn('Chargement des camarades impossible.', erreur)
    return { ok: false }
  }
}
