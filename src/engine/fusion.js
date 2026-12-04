// Fusion « jamais punitive » de la progression entre deux appareils du même
// personnage (ex. PC et téléphone, synchronisés via Supabase). Comme le reste
// de l'app (médaille qui ne redescend pas, étoiles qui ne baissent jamais),
// fusionner deux versions ne doit jamais faire perdre ce que l'un des deux
// appareils a déjà gagné : on garde toujours le meilleur des deux côtés,
// jamais le plus récent en bloc (sinon le dernier appareil à synchroniser
// écraserait une progression hors ligne de l'autre).

import { ORDRE_MEDAILLES } from '../config/economie.js'

/** La meilleure des deux médailles (null compris). Copie de `meilleureDesDeux`
 * (`state/store.js`), dupliquée ici pour éviter un import circulaire
 * (`store.js` importe ce module). */
function meilleureMedaille(a, b) {
  const rang = (m) => (m ? ORDRE_MEDAILLES.indexOf(m) : -1)
  return rang(b) > rang(a) ? b : a
}

/** Date ISO la plus récente des deux (null compris). */
function plusRecente(a, b) {
  if (!a) return b ?? null
  if (!b) return a
  return new Date(b) > new Date(a) ? b : a
}

/** Date ISO la plus ancienne des deux, en ignorant les valeurs vides. */
function plusAncienne(a, b) {
  if (!a) return b ?? null
  if (!b) return a
  return new Date(b) < new Date(a) ? b : a
}

/** Fusionne un résultat de niveau d'aventure (clé `monde/numéro`). */
function fusionnerResultatNiveau(a, b) {
  if (!a) return b
  if (!b) return a
  return {
    meilleurScore: Math.max(a.meilleurScore ?? 0, b.meilleurScore ?? 0),
    medaille: meilleureMedaille(a.medaille, b.medaille),
    bonusVerses: [...new Set([...(a.bonusVerses ?? []), ...(b.bonusVerses ?? [])])],
    parties: Math.max(a.parties ?? 0, b.parties ?? 0),
    derniereFois: plusRecente(a.derniereFois, b.derniereFois),
  }
}

/** Fusionne une instance d'aventure (même `id`). */
function fusionnerInstanceAventure(a, b) {
  if (!a) return b
  if (!b) return a
  const cles = new Set([...Object.keys(a.resultats ?? {}), ...Object.keys(b.resultats ?? {})])
  const resultats = {}
  for (const cle of cles) {
    resultats[cle] = fusionnerResultatNiveau(a.resultats?.[cle], b.resultats?.[cle])
  }
  return {
    ...a,
    resultats,
    mondeActifIndex: Math.max(a.mondeActifIndex ?? 0, b.mondeActifIndex ?? 0),
    terminee: Boolean(a.terminee) || Boolean(b.terminee),
    termineeLe: plusAncienne(a.termineeLe, b.termineeLe),
    cinematiquesVues: [...new Set([...(a.cinematiquesVues ?? []), ...(b.cinematiquesVues ?? [])])],
  }
}

/** Fusionne la liste des instances d'aventure, appariées par `id`. */
function fusionnerAventures(a = [], b = []) {
  const parId = new Map(a.map((instance) => [instance.id, instance]))
  const resultat = a.map((instance) => {
    const distante = b.find((i) => i.id === instance.id)
    return distante ? fusionnerInstanceAventure(instance, distante) : instance
  })
  for (const instance of b) {
    if (!parId.has(instance.id)) resultat.push(instance)
  }
  return resultat
}

/**
 * Fusionne une fiche de maîtrise. `niveau`/`bonnesDAffilee`/`erreursDAffilee`
 * (l'état adaptatif courant, pas cumulatif) viennent du côté le plus actif
 * (le plus grand `repondues`) ; le reste (compteurs cumulatifs, meilleur
 * niveau jamais atteint) prend le maximum des deux pour ne rien perdre.
 */
function fusionnerMaitrise(a, b) {
  if (!a) return b
  if (!b) return a
  const plusActive = (b.repondues ?? 0) > (a.repondues ?? 0) ? b : a
  return {
    niveau: plusActive.niveau,
    meilleurNiveau: Math.max(a.meilleurNiveau ?? 1, b.meilleurNiveau ?? 1),
    bonnesDAffilee: plusActive.bonnesDAffilee ?? 0,
    erreursDAffilee: plusActive.erreursDAffilee ?? 0,
    repondues: Math.max(a.repondues ?? 0, b.repondues ?? 0),
    reussies: Math.max(a.reussies ?? 0, b.reussies ?? 0),
    reussiesPremierCoup: Math.max(a.reussiesPremierCoup ?? 0, b.reussiesPremierCoup ?? 0),
    points: Math.max(a.points ?? 0, b.points ?? 0),
  }
}

/** Fusionne la carte de maîtrise (une fiche par compétence). */
function fusionnerToutesMaitrises(a = {}, b = {}) {
  const resultat = {}
  for (const competence of new Set([...Object.keys(a), ...Object.keys(b)])) {
    resultat[competence] = fusionnerMaitrise(a[competence], b[competence])
  }
  return resultat
}

/** Fusionne les compteurs d'erreurs fréquentes, par compétence puis par étiquette. */
function fusionnerErreurs(a = {}, b = {}) {
  const resultat = {}
  for (const competence of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const comptesA = a[competence] ?? {}
    const comptesB = b[competence] ?? {}
    const comptes = {}
    for (const etiquette of new Set([...Object.keys(comptesA), ...Object.keys(comptesB)])) {
      comptes[etiquette] = Math.max(comptesA[etiquette] ?? 0, comptesB[etiquette] ?? 0)
    }
    resultat[competence] = comptes
  }
  return resultat
}

/**
 * Fusionne la progression détaillée de deux appareils du même personnage,
 * sans jamais perdre ce que l'un des deux a déjà gagné hors ligne.
 * @param {{aventures, maitrise, erreurs, testsBlancsTermines}} local
 * @param {{aventures, maitrise, erreurs, testsBlancsTermines}} distant
 */
export function fusionnerProgression(local, distant) {
  return {
    aventures: fusionnerAventures(local?.aventures, distant?.aventures),
    maitrise: fusionnerToutesMaitrises(local?.maitrise, distant?.maitrise),
    erreurs: fusionnerErreurs(local?.erreurs, distant?.erreurs),
    testsBlancsTermines: [
      ...new Set([...(local?.testsBlancsTermines ?? []), ...(distant?.testsBlancsTermines ?? [])]),
    ],
  }
}

/**
 * Supabase fait foi au chargement : plutôt que de garder le meilleur des
 * deux côtés (voir `fusionnerProgression`), on prend la version distante
 * telle quelle. Un parent ou l'admin corrigeant un niveau en base, ou un
 * personnage ayant rejoué depuis un autre appareil, doit se refléter ici
 * même si ça fait « redescendre » un niveau local périmé.
 *
 * Exception : un personnage qui n'a encore jamais été synchronisé a une
 * `progression` distante vide (`{}`, pas d'`aventures`) — dans ce cas précis
 * on garde la progression locale, pour ne pas effacer une toute première
 * partie jouée avant la première synchronisation réussie.
 * @param {{aventures, maitrise, erreurs, testsBlancsTermines}} local
 * @param {{aventures, maitrise, erreurs, testsBlancsTermines}} distant
 */
export function remplacerProgression(local, distant) {
  if (!distant || distant.aventures === undefined) {
    return {
      aventures: local?.aventures ?? [],
      maitrise: local?.maitrise ?? {},
      erreurs: local?.erreurs ?? {},
      testsBlancsTermines: local?.testsBlancsTermines ?? [],
    }
  }
  return {
    aventures: distant.aventures ?? [],
    maitrise: distant.maitrise ?? {},
    erreurs: distant.erreurs ?? {},
    testsBlancsTermines: distant.testsBlancsTermines ?? [],
  }
}
