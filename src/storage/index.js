// Couche d'accès aux données, isolée pour pouvoir brancher plus tard une API Django
// sans toucher aux composants. Contrat : load, save, exporter, importer.

import {
  VERSION,
  sauvegardeInitiale,
  migrer,
  resumer,
  nouveauDeviceId,
  competencesDesDevoirsParDefaut,
} from './schema.js'

const CLE = 'goblet.sauvegarde.v1'

// Le personnage s'appelait « Globlet » : les parties déjà jouées sont rangées
// sous l'ancienne clé. On continue de la lire pour ne perdre ni les pièces ni
// les médailles ; le prochain enregistrement les recopie sous la nouvelle.
const ANCIENNE_CLE = 'globlet.sauvegarde.v1'

// Personnages remplacés par « Créer un nouveau personnage » : l'appareil ne
// garde qu'une seule partie active à la fois (clé `CLE`), donc avant de
// l'écraser on range une copie ici pour pouvoir la reprendre plus tard.
const CLE_ARCHIVES = 'goblet.archives.v1'

// Copies de secours prises avant un renommage (« Modifier »), qui écrase
// l'identité du personnage actif sur place. Clé séparée de `CLE_ARCHIVES` :
// ces copies ne doivent jamais apparaître dans « Personnages précédents » ni
// pouvoir être rechargées depuis l'app (seulement utile en cas de souci,
// côté support).
const CLE_ARCHIVES_RENOMMAGE = 'goblet.archives-renommage.v1'

/** Charge la sauvegarde locale, migrée à la version courante. */
export function load() {
  try {
    const brut = localStorage.getItem(CLE) ?? localStorage.getItem(ANCIENNE_CLE)
    if (!brut) return sauvegardeInitiale()
    return migrer(JSON.parse(brut))
  } catch (erreur) {
    console.warn('Sauvegarde illisible, on repart d’une partie neuve.', erreur)
    return sauvegardeInitiale()
  }
}

/** Enregistre la sauvegarde en tamponnant `updatedAt`. */
export function save(donnees) {
  const aEnregistrer = { ...donnees, version: VERSION, updatedAt: new Date().toISOString() }
  try {
    localStorage.setItem(CLE, JSON.stringify(aEnregistrer))
  } catch (erreur) {
    console.warn('Impossible d’enregistrer la partie.', erreur)
  }
  return aEnregistrer
}

/** Efface la sauvegarde locale, ancienne clé comprise. */
export function effacer() {
  try {
    localStorage.removeItem(CLE)
    // Sans cela, une remise à zéro ferait réapparaître la partie d'avant le
    // changement de nom au prochain démarrage.
    localStorage.removeItem(ANCIENNE_CLE)
  } catch (erreur) {
    console.warn('Impossible d’effacer la partie.', erreur)
  }
  return sauvegardeInitiale()
}

// ───────────────────────── Archives de personnages ─────────────────────────

/** Lit la liste des personnages archivés (plus récent en premier). */
export function listerArchives() {
  try {
    const brut = localStorage.getItem(CLE_ARCHIVES)
    const liste = brut ? JSON.parse(brut) : []
    return Array.isArray(liste) ? liste : []
  } catch (erreur) {
    console.warn('Archives illisibles, liste vide.', erreur)
    return []
  }
}

/**
 * Range une copie de `donnees` dans les archives avant qu'elle ne soit
 * écrasée par un nouveau personnage, pour pouvoir la reprendre plus tard.
 * Bornée à 10 entrées (les plus anciennes tombent en premier).
 */
export function archiver(donnees) {
  try {
    const archive = {
      id: `archive-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      archiveLe: new Date().toISOString(),
      donnees,
    }
    const suivantes = [archive, ...listerArchives()].slice(0, 10)
    localStorage.setItem(CLE_ARCHIVES, JSON.stringify(suivantes))
    return archive
  } catch (erreur) {
    console.warn('Impossible d’archiver ce personnage.', erreur)
    return null
  }
}

/** Retire une archive de la liste (après restauration ou suppression). */
export function supprimerArchive(id) {
  try {
    const suivantes = listerArchives().filter((a) => a.id !== id)
    localStorage.setItem(CLE_ARCHIVES, JSON.stringify(suivantes))
  } catch (erreur) {
    console.warn('Impossible de retirer cette archive.', erreur)
  }
}

/**
 * Range une copie de secours de `donnees` avant un renommage (« Modifier »),
 * sous une clé que l'app ne relit jamais : invisible dans « Personnages
 * précédents », non rechargeable depuis l'écran Parents. Bornée à 10 entrées.
 */
export function archiverAvantRenommage(donnees) {
  try {
    const brut = localStorage.getItem(CLE_ARCHIVES_RENOMMAGE)
    const liste = brut ? JSON.parse(brut) : []
    const archive = { id: `renommage-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`, archiveLe: new Date().toISOString(), donnees }
    const suivantes = [archive, ...(Array.isArray(liste) ? liste : [])].slice(0, 10)
    localStorage.setItem(CLE_ARCHIVES_RENOMMAGE, JSON.stringify(suivantes))
  } catch (erreur) {
    console.warn('Impossible d’archiver ce personnage avant renommage.', erreur)
  }
}

// ───────────────────────── Export ─────────────────────────

/** Nom de fichier du jour : goblet-sauvegarde-AAAA-MM-JJ.json */
export function nomFichier(date = new Date()) {
  const jj = String(date.getDate()).padStart(2, '0')
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  return `goblet-sauvegarde-${date.getFullYear()}-${mm}-${jj}.json`
}

/** Encode en base64 compatible UTF-8 (les prénoms peuvent avoir des accents). */
export function versBase64(texte) {
  const octets = new TextEncoder().encode(texte)
  let binaire = ''
  octets.forEach((o) => {
    binaire += String.fromCharCode(o)
  })
  return btoa(binaire)
}

/** Décode du base64 UTF-8. */
export function depuisBase64(code) {
  const binaire = atob(code.trim())
  const octets = Uint8Array.from(binaire, (c) => c.charCodeAt(0))
  return new TextDecoder().decode(octets)
}

/**
 * Prépare l'export : le JSON lisible, le code texte à copier, et le nom de fichier.
 * @returns {{ json: string, code: string, nomFichier: string }}
 */
export function exporter(donnees) {
  const json = JSON.stringify({ ...donnees, version: VERSION }, null, 2)
  return {
    json,
    code: versBase64(JSON.stringify({ ...donnees, version: VERSION })),
    nomFichier: nomFichier(),
  }
}

/** Déclenche le téléchargement du fichier de sauvegarde. */
export function telecharger(donnees) {
  const { json, nomFichier: nom } = exporter(donnees)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const lien = document.createElement('a')
  lien.href = url
  lien.download = nom
  document.body.appendChild(lien)
  lien.click()
  document.body.removeChild(lien)
  URL.revokeObjectURL(url)
  return nom
}

// ───────────────────────── Import ─────────────────────────

/**
 * Lit une sauvegarde venue d'un fichier ou d'un code, sans rien écraser.
 * À appeler avant d'afficher le résumé comparatif.
 * @param {string} contenu JSON brut ou code base64
 * @returns {{ ok: true, donnees: object } | { ok: false, erreur: string }}
 */
export function lireImport(contenu) {
  const texte = (contenu || '').trim()
  if (!texte) return { ok: false, erreur: 'Il n’y a rien à importer.' }

  let objet = null
  // D'abord comme JSON, sinon comme code base64.
  try {
    objet = JSON.parse(texte)
  } catch {
    try {
      objet = JSON.parse(depuisBase64(texte))
    } catch {
      return { ok: false, erreur: 'Ce code ne ressemble pas à une sauvegarde de Goblet.' }
    }
  }

  if (!objet || typeof objet !== 'object' || !objet.profil) {
    return { ok: false, erreur: 'Ce fichier n’est pas une sauvegarde de Goblet.' }
  }
  if (Number(objet.version) > VERSION) {
    return {
      ok: false,
      erreur: 'Cette sauvegarde vient d’une version plus récente de l’app. Mets l’app à jour.',
    }
  }

  return { ok: true, donnees: migrer(objet) }
}

/** Écrit la sauvegarde importée par-dessus la locale (après confirmation). */
export function importer(donnees) {
  return save(migrer(donnees))
}

export { migrer, resumer, sauvegardeInitiale, nouveauDeviceId, VERSION, competencesDesDevoirsParDefaut }
