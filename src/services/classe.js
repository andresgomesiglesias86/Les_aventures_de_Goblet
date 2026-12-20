// Galerie de classe en ligne : synchronise le personnage (prénom, apparence,
// pièces, médailles) vers Supabase, lit celui des camarades, et gère l'envoi/
// la réception de cadeaux (cœur ou pièces), de défis et d'encouragements
// entre enfants. Plusieurs classes (voir `CLASSES` ci-dessous) : chaque
// camarade n'est visible que par les enfants de sa propre classe.
// Entièrement best-effort : l'app reste utilisable hors ligne, aucune de ces
// fonctions ne doit bloquer l'UI.

import { supabase } from './supabase.js'
import { compterMedaillesTotal } from '../state/store.js'
import { niveauPourXp } from '../config/economie.js'
import { journaliser } from './logs.js'

// Liste fixe des classes existantes. Tout nouvel élève arrive dans
// `CLASSE_PAR_DEFAUT` ('invite') ; seul l'écran Admin peut le déplacer vers
// une autre classe (voir `modifierPersonnageAdmin`).
export const CLASSE_PAR_DEFAUT = 'invite'
export const CLASSES = [
  { id: 'invite', nom: 'Invité' },
  { id: 'h4', nom: 'H4' },
]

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

/**
 * Cadre commun à toutes les requêtes : best-effort, donc `echec` sans Supabase
 * ou en cas d'erreur, et jamais d'exception vers l'UI. `journal`, s'il est
 * fourni, consigne en plus l'erreur pour l'écran Admin.
 */
async function tenter(message, action, { echec = { ok: false }, journal } = {}) {
  if (!supabase) return echec
  try {
    return await action()
  } catch (erreur) {
    console.warn(message, erreur)
    journal?.(erreur)
    return echec
  }
}

/** Données d'une réponse Supabase, qui renvoie l'erreur au lieu de la lever. */
function verifier({ data, error }) {
  if (error) throw error
  return data
}

/**
 * Insère une ligne ; `false` si la contrainte unique la refuse (déjà envoyé à
 * ce camarade aujourd'hui), ce qui n'est pas une vraie erreur pour l'UI.
 */
async function inserer(table, ligne) {
  const { error } = await supabase.from(table).insert(ligne)
  if (error?.code === '23505') return false
  verifier({ error })
  return true
}

/** Champs d'une ligne `personnages`, avec leurs valeurs par défaut. */
function profilDe(ligne) {
  return {
    prenom: ligne.prenom,
    nom: ligne.nom ?? 'Goblet',
    sexe: ligne.sexe ?? 'fille',
    pieces: ligne.pieces ?? 0,
    medailles: ligne.nombre_medailles ?? 0,
    xp: ligne.xp ?? 0,
  }
}

/** Liste de lignes pas encore vues, converties et rangées sous la clé `cle`. */
function chargerListe(cle, message, requete, convertir) {
  return tenter(message, async () => ({ ok: true, [cle]: verifier(await requete()).map(convertir) }))
}

/** Passe à `true` la colonne « vu » des lignes `ids`. */
async function marquer(table, colonne, ids, message) {
  if (ids.length === 0) return
  await tenter(message, () => supabase.from(table).update({ [colonne]: true }).in('id', ids), { echec: undefined })
}

/**
 * Envoie le personnage courant vers Supabase. Ne lève jamais d'erreur, mais
 * renvoie `{ ok: false }` si l'écriture a échoué (hors ligne, refus du
 * serveur) : supabase-js ne lève pas d'exception sur une erreur SQL, il la
 * renvoie dans `error`, qu'il faut donc vérifier à la main.
 * @returns {Promise<{ ok: boolean }>}
 */
export async function synchroniserPersonnage(donnees) {
  if (!supabase) return { ok: true }
  // Tant que l'enfant n'a pas choisi son prénom, le personnage reste local :
  // inutile de montrer un « Invité » dans la galerie de classe.
  if (donnees.profil.prenom === 'Invité') return { ok: true }
  const message = 'Synchronisation du personnage impossible.'
  return tenter(
    message,
    async () => {
      // `classe_id` n'est volontairement envoyé qu'à la création (absent de cet
      // upsert sinon) : seul l'admin doit pouvoir la changer ensuite (voir
      // `modifierPersonnageAdmin`), jamais une resynchronisation normale qui
      // écraserait un déplacement fait côté Admin.
      const existe = verifier(
        await supabase.from('personnages').select('device_id').eq('device_id', donnees.deviceId).maybeSingle(),
      )
      verifier(
        await supabase.from('personnages').upsert({
          device_id: donnees.deviceId,
          ...(existe ? {} : { classe_id: CLASSE_PAR_DEFAUT }),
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
        }),
      )
      return { ok: true }
    },
    { journal: (erreur) => journaliser('erreur', message, { erreur: erreur?.message ?? String(erreur) }, donnees.deviceId) },
  )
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
  const message = 'Lecture du personnage impossible.'
  return tenter(
    message,
    async () => {
      const data = verifier(
        await supabase
          .from('personnages')
          .select('pieces, coeurs_recus, nombre_medailles, xp, prenom, nom, sexe, equipes, progression, classe_id')
          .eq('device_id', deviceId)
          .maybeSingle(),
      )
      if (!data) return { ok: false, raison: 'supprime' }

      return {
        ok: true,
        ...profilDe(data),
        coeursRecus: data.coeurs_recus ?? 0,
        equipes: data.equipes ?? {},
        progression: data.progression ?? {},
        classeId: data.classe_id ?? CLASSE_PAR_DEFAUT,
      }
    },
    { journal: (erreur) => journaliser('erreur', message, { erreur: String(erreur) }, deviceId) },
  )
}

/**
 * Récupère les personnages de la classe de cet enfant, le sien compris.
 * @param {string} classeId
 * @returns {Promise<{ ok: true, personnages: Array<{deviceId, prenom, equipes, pieces, medailles, coeursRecus, xp, niveau}> } | { ok: false }>}
 */
export async function chargerCamarades(classeId = CLASSE_PAR_DEFAUT) {
  return tenter('Chargement des camarades impossible.', async () => {
    const data = verifier(
      await supabase
        .from('personnages')
        .select('device_id, prenom, nom, sexe, equipes, pieces, nombre_medailles, coeurs_recus, xp')
        .eq('classe_id', classeId)
        .order('prenom', { ascending: true }),
    )
    return {
      ok: true,
      personnages: data
        .filter((ligne) => !PRENOMS_CACHES.includes(ligne.prenom))
        .map((ligne) => ({
          deviceId: ligne.device_id,
          ...profilDe(ligne),
          equipes: ligne.equipes ?? {},
          coeursRecus: ligne.coeurs_recus ?? 0,
          niveau: niveauPourXp(ligne.xp ?? 0),
        })),
    }
  })
}

/**
 * Cherche le personnage d'un camarade portant ce nom et ce prénom
 * (comparaison insensible à la casse et aux espaces : la paire est
 * normalisée en minuscules). Deux enfants de même prénom mais de nom
 * différent ne sont pas un doublon. Cherche dans toutes les classes, pas
 * seulement celle connue localement : à ce stade (écran de connexion), cet
 * appareil ne sait pas encore dans quelle classe est l'enfant — `classeId`
 * local vaut encore la valeur par défaut tant qu'aucune synchronisation n'a
 * eu lieu, donc filtrer dessus manquerait toujours un camarade déjà inscrit
 * dans une autre classe. Best-effort : si Supabase est indisponible, on
 * considère qu'il n'y a pas de profil existant.
 * @param {string} nom
 * @param {string} prenom
 * @param {string} deviceId le sien, à exclure de la comparaison
 * @returns {Promise<{deviceId, nom, prenom, sexe, equipes, pieces, medailles, xp, progression, classeId} | null>}
 */
export async function trouverCamarade(nom, prenom, deviceId) {
  if (!supabase) return null
  const nomCherche = nom.trim().toLowerCase()
  const prenomCherche = prenom.trim().toLowerCase()
  if (!nomCherche || !prenomCherche) return null
  return tenter(
    'Vérification du profil impossible.',
    async () => {
      const data = verifier(
        await supabase
          .from('personnages')
          .select('device_id, prenom, nom, sexe, equipes, pieces, nombre_medailles, xp, progression, classe_id')
          .neq('device_id', deviceId),
      )
      const ligne = data.find(
        (l) => (l.nom ?? 'Goblet').trim().toLowerCase() === nomCherche && l.prenom.trim().toLowerCase() === prenomCherche,
      )
      if (!ligne) return null

      return {
        deviceId: ligne.device_id,
        ...profilDe(ligne),
        equipes: ligne.equipes ?? {},
        progression: ligne.progression ?? {},
        classeId: ligne.classe_id ?? CLASSE_PAR_DEFAUT,
      }
    },
    { echec: null },
  )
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
  const message = 'Envoi du cadeau impossible.'
  return tenter(
    message,
    async () => {
      const nouveau = await inserer('cadeaux_envoyes', {
        type,
        device_id_de: deviceIdDe,
        device_id_vers: deviceIdVers,
      })
      if (!nouveau) return { ok: false, raison: 'deja-envoye' }

      // Les compteurs affichés (accueil, galerie) vivent sur `personnages`, mis
      // à jour atomiquement côté serveur pour éviter une course si deux cadeaux
      // arrivent au même moment.
      await supabase.rpc('appliquer_cadeau', { cible: deviceIdVers, type_cadeau: type, montant })

      journaliser(
        type === 'coeur' ? 'coeur_envoye' : 'pieces_envoyees',
        type === 'coeur' ? 'Cœur envoyé' : `Don de ${montant} pièces`,
        { deviceIdDe, deviceIdVers, montant },
        deviceIdDe,
      )
      return { ok: true }
    },
    {
      echec: { ok: false, raison: 'erreur' },
      journal: (erreur) =>
        journaliser('erreur', message, { erreur: String(erreur), type, deviceIdDe, deviceIdVers }, deviceIdDe),
    },
  )
}

/**
 * Cadeaux reçus pas encore montrés à l'enfant (pour l'animation à la
 * prochaine connexion), du plus ancien au plus récent.
 * @returns {Promise<{ ok: true, cadeaux: Array<{id, type, dePrenom, envoyeLe}> } | { ok: false }>}
 */
export async function chargerCadeauxNonVus(deviceId) {
  return chargerListe(
    'cadeaux',
    'Chargement des cadeaux reçus impossible.',
    () =>
      supabase
        .from('cadeaux_envoyes')
        .select('id, type, envoye_le, personnages!cadeaux_envoyes_device_id_de_fkey(prenom)')
        .eq('device_id_vers', deviceId)
        .eq('vu', false)
        .order('envoye_le', { ascending: true }),
    (ligne) => ({
      id: ligne.id,
      type: ligne.type,
      dePrenom: ligne.personnages?.prenom ?? '?',
      envoyeLe: ligne.envoye_le,
    }),
  )
}

/** Marque des cadeaux comme vus, pour ne plus rejouer leur animation. */
export async function marquerCadeauxVus(ids) {
  await marquer('cadeaux_envoyes', 'vu', ids, 'Impossible de marquer les cadeaux comme vus.')
}

/**
 * Lance un défi à un camarade : l'expéditeur vient de jouer ses 3 questions
 * sur `competenceId` (choisi parmi `competencesProposees`), son score part
 * tout de suite avec le défi. Un seul défi par jour entre deux mêmes enfants
 * (contrainte unique `(de, vers, jour)`), comme pour les cadeaux.
 * @param {string} deviceIdDe
 * @param {string} deviceIdVers
 * @param {string} competenceId sujet retenu, sur lequel le destinataire jouera aussi
 * @param {string[]} competencesProposees les 3 sujets tirés au hasard, pour mémoire/affichage
 * @param {number} scoreDe nombre de bonnes réponses de l'expéditeur (0 à 3)
 * @returns {Promise<{ ok: true } | { ok: false, raison: 'deja-envoye' | 'erreur' }>}
 */
export async function envoyerDefi(deviceIdDe, deviceIdVers, competenceId, competencesProposees, scoreDe) {
  const message = 'Envoi du défi impossible.'
  return tenter(
    message,
    async () => {
      const nouveau = await inserer('defis_envoyes', {
        device_id_de: deviceIdDe,
        device_id_vers: deviceIdVers,
        competence_id: competenceId,
        competences_proposees: competencesProposees,
        score_de: scoreDe,
      })
      if (!nouveau) return { ok: false, raison: 'deja-envoye' }

      journaliser('defi_envoye', 'Défi envoyé', { deviceIdDe, deviceIdVers, competenceId, scoreDe }, deviceIdDe)
      return { ok: true }
    },
    {
      echec: { ok: false, raison: 'erreur' },
      journal: (erreur) => journaliser('erreur', message, { erreur: String(erreur), deviceIdDe, deviceIdVers }, deviceIdDe),
    },
  )
}

/**
 * Défis reçus pas encore montrés à l'enfant (pour la notification à la
 * prochaine connexion), du plus ancien au plus récent.
 * @returns {Promise<{ ok: true, defis: Array<{id, competenceId, deviceIdDe, dePrenom, scoreDe, envoyeLe}> } | { ok: false }>}
 */
export async function chargerDefisNonVus(deviceId) {
  return chargerListe(
    'defis',
    'Chargement des défis reçus impossible.',
    () =>
      supabase
        .from('defis_envoyes')
        .select('id, competence_id, device_id_de, score_de, envoye_le, personnages!defis_envoyes_device_id_de_fkey(prenom)')
        .eq('device_id_vers', deviceId)
        .eq('vu', false)
        .order('envoye_le', { ascending: true }),
    (ligne) => ({
      id: ligne.id,
      competenceId: ligne.competence_id,
      deviceIdDe: ligne.device_id_de,
      dePrenom: ligne.personnages?.prenom ?? '?',
      scoreDe: ligne.score_de,
      envoyeLe: ligne.envoye_le,
    }),
  )
}

/** Marque des défis comme vus, pour ne plus rejouer leur notification de réception. */
export async function marquerDefisVus(ids) {
  await marquer('defis_envoyes', 'vu', ids, 'Impossible de marquer les défis comme vus.')
}

/**
 * Enregistre la réponse du destinataire : son score, et le résultat du duel
 * (comparaison avec `score_de`, déjà en base). Appelé une seule fois, à la
 * fin de la manche retour.
 * @param {string} id
 * @param {number} scoreVers nombre de bonnes réponses du destinataire (0 à 3)
 * @returns {Promise<{ ok: true, resultat: 'gagne_de' | 'gagne_vers' | 'egalite' } | { ok: false }>}
 */
export async function repondreDefi(id, scoreVers) {
  return tenter('Impossible d’enregistrer la réponse au défi.', async () => {
    const ligne = verifier(await supabase.from('defis_envoyes').select('score_de').eq('id', id).maybeSingle())
    if (!ligne) return { ok: false }

    const resultat = scoreVers > ligne.score_de ? 'gagne_vers' : scoreVers < ligne.score_de ? 'gagne_de' : 'egalite'

    verifier(
      await supabase.from('defis_envoyes').update({ score_vers: scoreVers, resultat, statut: 'releve' }).eq('id', id),
    )
    return { ok: true, resultat }
  })
}

/**
 * Résultats de défis lancés, pas encore montrés à l'expéditeur (pour la
 * notification « gagné/perdu/égalité » à sa prochaine connexion).
 * @returns {Promise<{ ok: true, resultats: Array<{id, competenceId, versPrenom, scoreDe, scoreVers, resultat}> } | { ok: false }>}
 */
export async function chargerResultatsDefisNonVus(deviceId) {
  return chargerListe(
    'resultats',
    'Chargement des résultats de défis impossible.',
    () =>
      supabase
        .from('defis_envoyes')
        .select('id, competence_id, score_de, score_vers, resultat, personnages!defis_envoyes_device_id_vers_fkey(prenom)')
        .eq('device_id_de', deviceId)
        .eq('vu_resultat_de', false)
        .not('resultat', 'is', null)
        .order('envoye_le', { ascending: true }),
    (ligne) => ({
      id: ligne.id,
      competenceId: ligne.competence_id,
      versPrenom: ligne.personnages?.prenom ?? '?',
      scoreDe: ligne.score_de,
      scoreVers: ligne.score_vers,
      resultat: ligne.resultat,
    }),
  )
}

/** Marque des résultats de défis comme vus par l'expéditeur. */
export async function marquerResultatsDefisVus(ids) {
  await marquer('defis_envoyes', 'vu_resultat_de', ids, 'Impossible de marquer les résultats de défis comme vus.')
}

/**
 * Envoie un encouragement pré-écrit à un camarade (clé de phrase du
 * catalogue fixe `src/config/encouragements.js`, jamais de texte libre). Un
 * seul encouragement par jour entre deux mêmes enfants.
 * @param {string} deviceIdDe
 * @param {string} deviceIdVers
 * @param {string} clePhrase
 * @returns {Promise<{ ok: true } | { ok: false, raison: 'deja-envoye' | 'erreur' }>}
 */
export async function envoyerEncouragement(deviceIdDe, deviceIdVers, clePhrase) {
  const message = 'Envoi de l’encouragement impossible.'
  return tenter(
    message,
    async () => {
      const nouveau = await inserer('encouragements_envoyes', {
        device_id_de: deviceIdDe,
        device_id_vers: deviceIdVers,
        cle_phrase: clePhrase,
      })
      if (!nouveau) return { ok: false, raison: 'deja-envoye' }

      journaliser('encouragement_envoye', 'Encouragement envoyé', { deviceIdDe, deviceIdVers, clePhrase }, deviceIdDe)
      return { ok: true }
    },
    {
      echec: { ok: false, raison: 'erreur' },
      journal: (erreur) => journaliser('erreur', message, { erreur: String(erreur), deviceIdDe, deviceIdVers }, deviceIdDe),
    },
  )
}

/**
 * Encouragements reçus pas encore montrés à l'enfant, du plus ancien au plus récent.
 * @returns {Promise<{ ok: true, encouragements: Array<{id, clePhrase, dePrenom, envoyeLe}> } | { ok: false }>}
 */
export async function chargerEncouragementsNonVus(deviceId) {
  return chargerListe(
    'encouragements',
    'Chargement des encouragements reçus impossible.',
    () =>
      supabase
        .from('encouragements_envoyes')
        .select('id, cle_phrase, envoye_le, personnages!encouragements_envoyes_device_id_de_fkey(prenom)')
        .eq('device_id_vers', deviceId)
        .eq('vu', false)
        .order('envoye_le', { ascending: true }),
    (ligne) => ({
      id: ligne.id,
      clePhrase: ligne.cle_phrase,
      dePrenom: ligne.personnages?.prenom ?? '?',
      envoyeLe: ligne.envoye_le,
    }),
  )
}

/** Marque des encouragements comme vus, pour ne plus rejouer leur animation. */
export async function marquerEncouragementsVus(ids) {
  await marquer('encouragements_envoyes', 'vu', ids, 'Impossible de marquer les encouragements comme vus.')
}

// ───────────────────────── Administration ─────────────────────────
// Lecture/écriture directe sur `personnages`, réservées à l'écran Admin
// (protégé par mot de passe côté client, voir `screens/AdminConnexion.jsx`).
// Les policies RLS sont déjà ouvertes (voir `supabase/schema.sql`), donc le
// même client `anon` suffit, pas besoin de clé de service.

/**
 * Tous les personnages de la classe, comptes système compris (contrairement
 * à `chargerCamarades`, qui les masque pour la galerie vue par les enfants) :
 * l'admin doit pouvoir voir et nettoyer ces lignes aussi si besoin.
 * @returns {Promise<{ ok: true, personnages: Array } | { ok: false }>}
 */
export async function chargerTousLesPersonnages() {
  return tenter('Chargement des personnages impossible.', async () => {
    const data = verifier(
      await supabase
        .from('personnages')
        .select(
          'device_id, classe_id, prenom, nom, sexe, pieces, nombre_medailles, coeurs_recus, pieces_recues, xp, updated_at',
        )
        .order('prenom', { ascending: true }),
    )
    return {
      ok: true,
      personnages: data.map((ligne) => ({
        deviceId: ligne.device_id,
        classeId: ligne.classe_id ?? CLASSE_PAR_DEFAUT,
        ...profilDe(ligne),
        coeursRecus: ligne.coeurs_recus ?? 0,
        piecesRecues: ligne.pieces_recues ?? 0,
        niveau: niveauPourXp(ligne.xp ?? 0),
        misAJourLe: ligne.updated_at,
      })),
    }
  })
}

const COLONNES_ADMIN = {
  prenom: 'prenom',
  nom: 'nom',
  pieces: 'pieces',
  medailles: 'nombre_medailles',
  coeursRecus: 'coeurs_recus',
  classeId: 'classe_id',
}

/**
 * Modifie un personnage depuis l'écran Admin (prénom, nom, pièces, médailles,
 * cœurs reçus, classe). Ne touche qu'aux champs fournis. Seul cet écran (donc
 * l'admin) peut changer `classeId` : partout ailleurs, un personnage reste
 * dans la classe où il a été créé (voir `synchroniserPersonnage`).
 * @param {string} deviceId
 * @param {{ prenom?, nom?, pieces?, medailles?, coeursRecus?, classeId? }} champs
 */
export async function modifierPersonnageAdmin(deviceId, champs) {
  return tenter(
    'Modification du personnage impossible.',
    async () => {
      // Champ de l'écran Admin → colonne de la table. Les autres champs sont ignorés.
      const colonnes = {}
      for (const [champ, colonne] of Object.entries(COLONNES_ADMIN)) {
        if (champs[champ] !== undefined) colonnes[colonne] = champs[champ]
      }
      verifier(await supabase.from('personnages').update(colonnes).eq('device_id', deviceId))
      return { ok: true }
    },
    {
      journal: (erreur) =>
        journaliser('erreur', 'Modification admin du personnage impossible.', { erreur: String(erreur), deviceId }),
    },
  )
}

/** Supprime définitivement un personnage de la galerie de classe (cadeaux liés en cascade). */
export async function supprimerPersonnageAdmin(deviceId) {
  return tenter(
    'Suppression du personnage impossible.',
    async () => {
      verifier(await supabase.from('personnages').delete().eq('device_id', deviceId))
      return { ok: true }
    },
    {
      journal: (erreur) =>
        journaliser('erreur', 'Suppression admin du personnage impossible.', { erreur: String(erreur), deviceId }),
    },
  )
}

/** Une colonne de la ligne unique des réglages admin. */
async function lireReglageGlobal(colonne) {
  return verifier(await supabase.from('reglages_globaux').select(colonne).eq('id', 'global').maybeSingle())
}

async function ecrireReglageGlobal(valeurs) {
  verifier(
    await supabase.from('reglages_globaux').upsert({ id: 'global', ...valeurs, updated_at: new Date().toISOString() }),
  )
  return { ok: true }
}

/** Lit la liste des sujets désactivés pour toute la classe (réglage admin global). */
export async function chargerSujetsDesactivesGlobalement() {
  return tenter('Chargement des sujets désactivés impossible.', async () => {
    const data = await lireReglageGlobal('sujets_desactives')
    return { ok: true, sujets: data?.sujets_desactives ?? [] }
  })
}

/** Remplace la liste des sujets désactivés pour toute la classe. */
export async function enregistrerSujetsDesactivesGlobalement(sujets) {
  return tenter('Enregistrement des sujets désactivés impossible.', () =>
    ecrireReglageGlobal({ sujets_desactives: sujets }),
  )
}

/**
 * Lit si la décoration de Noël est activée pour toute la classe (réglage admin
 * global). Requête séparée de celle des sujets désactivés : si la colonne
 * `decor_noel` n'existe pas encore côté serveur (schéma pas rejoué), seule
 * cette lecture échoue et la déco reste simplement éteinte.
 */
export async function chargerDecorNoel() {
  return tenter('Chargement de la décoration de Noël impossible.', async () => {
    const data = await lireReglageGlobal('decor_noel')
    return { ok: true, actif: Boolean(data?.decor_noel) }
  })
}

/** Active ou désactive la décoration de Noël pour toute la classe. */
export async function enregistrerDecorNoel(actif) {
  return tenter(
    'Enregistrement de la décoration de Noël impossible.',
    () => ecrireReglageGlobal({ decor_noel: actif }),
    {
      journal: (erreur) =>
        journaliser('erreur', 'Enregistrement admin de la décoration de Noël impossible.', { erreur: String(erreur) }),
    },
  )
}
