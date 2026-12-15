// Schéma de sauvegarde, structuré comme de futurs modèles Django.
// Chaque clé de premier niveau correspond à un futur modèle / endpoint REST.
//
// NOTE : la section « Données sauvegardées » du cahier des charges est coupée après
// « Profil, Matière, Monde, Niveau, Résultat, ». Le schéma ci-dessous couvre tout ce que
// les écrans utilisent aujourd'hui ; à compléter quand la liste des modèles sera connue.

export const VERSION = 14

/**
 * Anciens ids de monde (choix de mondes à la création) remplacés par les 5
 * mondes fixes de la refonte v6 : campagne → forêt → ville → plage → montagne.
 * Les clés de niveau (`cleNiveau`) enregistrées dans `resultats` utilisent ces
 * ids, elles doivent donc être réécrites pour ne pas perdre les médailles déjà
 * gagnées.
 */
export const MONDES_RENOMMES = {
  prairie: 'campagne',
  montagne: 'ville',
  riviere: 'plage',
  'chateau-calculs': 'montagne',
}

/**
 * Devoirs d'exemple retirés de l'app : la migration v2 → v3 les enlève aussi
 * des parties déjà enregistrées. Sans cela, supprimer un devoir du code ne
 * changerait rien pour qui a déjà joué — il resterait dans sa sauvegarde.
 */
export const DEVOIRS_RETIRES = ['fiche-bonds-2026-12-05', 'ts-francais-2026-12-11']

/**
 * Compétences éclatées en v2 : une seule fiche `calcul` ne permettait pas d'être
 * « moyen en addition et débutant en soustraction ». Les filles héritent de la
 * fiche mère pour qu'aucune étoile déjà gagnée ne soit perdue.
 */
export const COMPETENCES_ECLATEES = {
  calcul: ['addition', 'soustraction'],
  bonds: ['bonds-2', 'bonds-5', 'bonds-10'],
}

/** Identifiant d'appareil, stable, pour préparer la synchronisation. */
export function nouveauDeviceId() {
  const aleatoire = Math.random().toString(36).slice(2, 10)
  return `app-${Date.now().toString(36)}-${aleatoire}`
}

/** Devoirs et tests pré-remplis (cahier des charges + décisions de maquette). */
export function devoirsParDefaut() {
  return [
    {
      id: 'ts-maths-2026-12-04',
      type: 'test',
      matiere: 'maths',
      titre: 'TS Maths',
      date: '2026-12-04',
      objectif:
        'MSN 12 — Poser et résoudre des problèmes pour construire et structurer des représentations des nombres naturels',
      // Les calculs font partie du test : additions jusqu'à 99, soustractions jusqu'à 20.
      competences: [
        'suite-numerique',
        'dizaines-unites',
        'mot-nombre',
        'comparaison',
        'bonds-2',
        'bonds-5',
        'addition',
        'soustraction',
      ],
      nombreQuestions: 12,
      difficulteTest: 3,
    },
    {
      id: 'test-musique-2026-12-10',
      type: 'test',
      matiere: 'musique',
      titre: 'Les instruments de musique',
      date: '2026-12-10',
      objectif: 'Reconnaître les instruments et les classer par famille : percussion, cordes, vent',
      competences: ['instruments-musique', 'familles-instruments'],
      nombreQuestions: 8,
      difficulteTest: 3,
    },
    {
      id: 'test-lecture-2026-12-18',
      type: 'test',
      matiere: 'francais',
      titre: 'Test de lecture',
      date: '2026-12-18',
      objectif: 'L1 21 — Lire et comprendre des phrases et des petits textes',
      competences: ['lecture-comprehension'],
      nombreQuestions: 10,
      difficulteTest: 3,
    },
  ]
}

/**
 * Compétences couvertes par au moins un devoir/test par défaut (ex. « TS Maths »).
 * Sert à l'écran Admin : un sujet archivé reste listé dans un sous-menu dédié
 * tant qu'un devoir/test en cours l'utilise encore, plutôt que de disparaître
 * sans trace (voir `screens/Admin.jsx`).
 */
export function competencesDesDevoirsParDefaut() {
  const ids = new Set()
  for (const devoir of devoirsParDefaut()) {
    for (const id of devoir.competences ?? []) ids.add(id)
  }
  return [...ids]
}

/** Sauvegarde neuve. */
export function sauvegardeInitiale() {
  return {
    version: VERSION,
    updatedAt: new Date().toISOString(),
    deviceId: nouveauDeviceId(),

    // Classe Supabase de cet enfant ('invite' par défaut, 'h4'…) : purement en
    // lecture côté appareil, remise à jour par `monPersonnage` à chaque
    // connexion. Seul l'écran Admin la change réellement (voir
    // `services/classe.js`).
    classeId: 'invite',

    // Modèle Profil
    profil: {
      prenom: 'Invité',
      // Nom de famille : sert avec le prénom à identifier l'enfant de façon
      // unique dans la galerie de classe (deux « Emma » de familles
      // différentes ne sont pas le même profil). Toujours avec une
      // majuscule initiale (voir `capitaliser` dans `state/store.js`).
      nom: 'Goblet',
      creeLe: new Date().toISOString(),
    },

    // Réglages
    reglages: {
      huitante: true, // true → « huitante », false → « quatre-vingts »
      sujetsExerciceMasques: [], // ids de compétences retirées du menu Exercice par le parent
      sujetsReactivesParParent: [], // ids archivés par l'admin, réactivés par le parent pour son enfant
      texteTableauId: null, // id choisi dans PROPOSITIONS_TABLEAU ; null = première icône par défaut
      sexe: 'fille', // 'fille' | 'garcon' — apparence de Goblet
    },

    // Économie
    pieces: 0,

    // Cœurs reçus des camarades (copie locale du compteur Supabase, pour
    // l'afficher même hors ligne) et identifiants déjà animés, pour ne pas
    // rejouer l'animation de réception deux fois.
    coeursRecus: 0,
    coeursVusIds: [],

    // Exercice journalier (accueil) : date (AAAA-MM-JJ) de la dernière fois où
    // la joueuse a gagné son cœur du jour en réussissant les 5 questions.
    // Un seul cœur par jour, pour ne pas en permettre un nombre illimité.
    exerciceJournalierFaitLe: null,

    // Total de médailles relu depuis Supabase (voir `coeursRecus` ci-dessus) :
    // si une correction est faite directement dans la table, ou si l'appareil
    // perd son détail local (`aventures`), ce total fait foi pour l'affichage
    // et le déblocage des objets rares (voir `compterMedaillesTotal`).
    medaillesTotal: 0,

    // Expérience cumulée (toutes compétences et tous modes confondus), qui
    // fait progresser le niveau global affiché à la joueuse et dans la
    // galerie de classe (voir `config/economie.js`). Ne baisse jamais.
    xp: 0,

    // Modèle Résultat global, hérité d'avant les instances d'aventure : plus
    // alimenté (voir `aventures` ci-dessous), gardé tel quel pour ne rien casser.
    resultats: {},

    // Modèle AventureInstance : une partie d'aventure indépendante, avec sa
    // propre progression. Liste bornée à 10 entrées (appliqué côté store).
    // Traverse toujours tous les mondes fixes de la matière, dans l'ordre ; seuls
    // les sujets travaillés (`competencesChoisies`) se choisissent.
    // { id, creeLe, idMatiere, competencesChoisies, mondeActifIndex, reglageDifficulte, resultats, terminee, termineeLe, cinematiquesVues }
    aventures: [],

    // Objets de la boutique
    objets: {
      possedes: [],
      equipes: {}, // { emplacement: idObjet }
    },

    // Difficulté adaptative : une entrée par compétence
    // { niveau: 1-5, meilleurNiveau: 1-5, bonnesDAffilee, erreursDAffilee, repondues, reussies }
    maitrise: {},

    // Erreurs fréquentes, pour le tableau de progression du parent
    // { [competence]: { [etiquette]: nombre } }
    erreurs: {},

    // Devoirs et tests
    devoirs: devoirsParDefaut(),
    // Bonus de test blanc déjà versés : [idDevoir]
    testsBlancsTermines: [],

    // Export / import
    dernierExport: null,
  }
}

/** Fiche de maîtrise neuve pour une compétence. */
export function maitriseInitiale() {
  return {
    niveau: 1,
    meilleurNiveau: 1,
    bonnesDAffilee: 0,
    erreursDAffilee: 0,
    repondues: 0,
    reussies: 0,
    reussiesPremierCoup: 0,
    // Points cumulés sur la compétence, toutes sessions confondues. Montré à la
    // joueuse sur l'écran Exercice ; ne baisse jamais.
    points: 0,
  }
}

/**
 * Migrations de schéma. Chaque fonction fait passer de la version n à n+1.
 * Ajouter ici les futures migrations ; `migrer` les applique dans l'ordre.
 */
const MIGRATIONS = {
  // v1 → v2 : éclatement de `calcul` et `bonds` en compétences fines.
  1: (donnees) => ({
    ...donnees,
    version: 2,
    maitrise: eclaterParCompetence(donnees.maitrise, (fiche) => ({ ...fiche })),
    erreurs: eclaterParCompetence(donnees.erreurs, (compte) => ({ ...compte })),
    devoirs: Array.isArray(donnees.devoirs)
      ? donnees.devoirs.map((devoir) => ({
          ...devoir,
          competences: remplacerCompetences(devoir.competences),
        }))
      : donnees.devoirs,
  }),

  // v2 → v3 : retrait du devoir d'exemple « Fiche des bonds ». Les devoirs
  // ajoutés par le parent ne sont pas touchés : seuls les ids d'exemple le sont.
  2: (donnees) => ({
    ...donnees,
    version: 3,
    devoirs: Array.isArray(donnees.devoirs)
      ? donnees.devoirs.filter((devoir) => !DEVOIRS_RETIRES.includes(devoir?.id))
      : donnees.devoirs,
  }),

  // v3 → v4 : les devoirs d'exemple (ex. « TS Maths ») sont remis à jour avec le
  // contenu actuel du code (ex. ajout d'additions/soustractions) quand une partie
  // a été sauvegardée avant ce changement. Les devoirs ajoutés par le parent, eux,
  // gardent leur contenu tel quel.
  3: (donnees) => {
    const defautsParId = new Map(devoirsParDefaut().map((d) => [d.id, d]))
    return {
      ...donnees,
      version: 4,
      devoirs: Array.isArray(donnees.devoirs)
        ? donnees.devoirs.map((devoir) => {
            const defaut = defautsParId.get(devoir?.id)
            return defaut ? { ...devoir, ...defaut } : devoir
          })
        : donnees.devoirs,
    }
  },

  // v4 → v5 : ajout des instances d'aventure. L'ancien `resultats` global
  // reste tel quel (non migré) : la fonctionnalité était désactivée
  // (« bientôt » sur l'accueil), aucune vraie sauvegarde n'a de progression
  // d'aventure à préserver.
  4: (donnees) => ({
    ...donnees,
    version: 5,
    aventures: Array.isArray(donnees.aventures) ? donnees.aventures : [],
  }),

  // v5 → v6 : refonte du mode Aventure. Les mondes choisis à la création
  // (`mondesIds`) disparaissent : une aventure traverse désormais toujours les
  // 5 mondes fixes, dans l'ordre, et ce sont les sujets (`competencesChoisies`)
  // qui se choisissent. Les anciens ids de monde sont renommés (voir
  // `MONDES_RENOMMES`) dans les clés de `resultats`, pour garder les médailles
  // déjà gagnées. Sans sujets déjà choisis, on retombe sur l'ancien
  // `mondesIds` traduit en compétences (approximatif mais raisonnable), sinon
  // sur tout le catalogue.
  5: (donnees) => ({
    ...donnees,
    version: 6,
    aventures: Array.isArray(donnees.aventures)
      ? donnees.aventures.map((instance) => renommerMondesInstance(instance))
      : donnees.aventures,
  }),

  // v6 → v7 : ajout de la cinématique d'intro par monde. Les aventures déjà en
  // cours ont forcément déjà « vu » tous les mondes jusqu'à leur `mondeActifIndex`
  // (ils y ont joué sans cinématique) : on les marque vues pour ne pas la
  // déclencher après coup sur une partie en cours.
  6: (donnees) => ({
    ...donnees,
    version: 7,
    aventures: Array.isArray(donnees.aventures)
      ? donnees.aventures.map((instance) => ({
          ...instance,
          cinematiquesVues: deduireCinematiquesVues(instance),
        }))
      : donnees.aventures,
  }),

  // v7 → v8 : ajout des cœurs envoyés entre camarades.
  7: (donnees) => ({
    ...donnees,
    version: 8,
    coeursRecus: Number.isFinite(donnees.coeursRecus) ? donnees.coeursRecus : 0,
    coeursVusIds: Array.isArray(donnees.coeursVusIds) ? donnees.coeursVusIds : [],
  }),

  // v8 → v9 : ajout du solde dépensable de médailles (voir `medaillesTotal`
  // ci-dessus). Initialisé au total déjà gagné (pas à zéro) pour ne priver
  // personne des médailles acquises avant ce changement.
  8: (donnees) => ({
    ...donnees,
    version: 9,
    medaillesTotal: Number.isFinite(donnees.medaillesTotal)
      ? donnees.medaillesTotal
      : (donnees.aventures ?? []).reduce(
          (total, a) => total + Object.values(a.resultats ?? {}).filter((r) => r.medaille).length,
          0,
        ),
  }),

  // v9 → v10 : ajout de l'exercice journalier (un cœur gagnable par jour).
  9: (donnees) => ({
    ...donnees,
    version: 10,
    exerciceJournalierFaitLe: donnees.exerciceJournalierFaitLe ?? null,
  }),

  // v10 → v11 : ajout du niveau d'expérience global (voir `xp` ci-dessus).
  // Initialisé à la somme des points déjà cumulés par compétence, pour que
  // les parties déjà en cours démarrent avec un niveau cohérent avec leur
  // progression passée plutôt que de repartir de zéro.
  10: (donnees) => ({
    ...donnees,
    version: 11,
    xp: Number.isFinite(donnees.xp)
      ? donnees.xp
      : Object.values(donnees.maitrise ?? {}).reduce((total, fiche) => total + (fiche?.points ?? 0), 0),
  }),

  // v11 → v12 : ajout du test d'exemple « Les instruments de musique ». Les
  // parties déjà en cours ne l'ont pas encore dans leur liste de devoirs : on
  // l'ajoute s'il manque, sans toucher aux devoirs déjà présents (ajoutés par
  // le parent ou l'ancien test de maths).
  11: (donnees) => {
    const nouveau = devoirsParDefaut().find((d) => d.id === 'test-musique-2026-12-10')
    const devoirs = Array.isArray(donnees.devoirs) ? donnees.devoirs : []
    const dejaPresent = devoirs.some((d) => d?.id === nouveau.id)
    return {
      ...donnees,
      version: 12,
      devoirs: dejaPresent ? devoirs : [...devoirs, nouveau],
    }
  },

  // v12 → v13 : retrait du test d'exemple « TS Français » (aucun vrai test de
  // français n'est prévu pour le moment) — même logique qu'en v2 → v3.
  12: (donnees) => ({
    ...donnees,
    version: 13,
    devoirs: Array.isArray(donnees.devoirs)
      ? donnees.devoirs.filter((devoir) => !DEVOIRS_RETIRES.includes(devoir?.id))
      : donnees.devoirs,
  }),

  // v13 → v14 : ajout du test d'exemple « Test de lecture » (français) —
  // même logique qu'en v11 → v12 : ajouté s'il manque, rien d'autre ne bouge.
  13: (donnees) => {
    const nouveau = devoirsParDefaut().find((d) => d.id === 'test-lecture-2026-12-18')
    const devoirs = Array.isArray(donnees.devoirs) ? donnees.devoirs : []
    const dejaPresent = devoirs.some((d) => d?.id === nouveau.id)
    return {
      ...donnees,
      version: 14,
      devoirs: dejaPresent ? devoirs : [...devoirs, nouveau],
    }
  },
}

/**
 * Recopie la valeur d'une compétence mère vers chacune de ses filles.
 * `copier` isole les objets pour que les filles ne partagent pas la même référence.
 */
function eclaterParCompetence(source, copier) {
  if (!source || typeof source !== 'object') return source ?? {}
  const resultat = {}
  for (const [cle, valeur] of Object.entries(source)) {
    const filles = COMPETENCES_ECLATEES[cle]
    if (filles) {
      for (const fille of filles) resultat[fille] = copier(valeur)
    } else {
      resultat[cle] = valeur
    }
  }
  return resultat
}

/** Remplace les ids éclatés dans une liste de compétences, sans doublon ni trou. */
function remplacerCompetences(liste) {
  if (!Array.isArray(liste)) return liste
  const sortie = []
  for (const id of liste) {
    for (const remplacant of COMPETENCES_ECLATEES[id] ?? [id]) {
      if (!sortie.includes(remplacant)) sortie.push(remplacant)
    }
  }
  return sortie
}

/**
 * Compétences de chaque ancien monde (avant la refonte v6), pour reconstruire
 * un `competencesChoisies` approximatif à partir de l'ancien `mondesIds` d'une
 * instance qui n'en a pas encore.
 */
const COMPETENCES_ANCIENS_MONDES = {
  prairie: ['suite-numerique'],
  foret: ['dizaines-unites', 'mot-nombre'],
  montagne: ['comparaison'],
  riviere: ['bonds-10', 'bonds-2', 'bonds-5'],
  'chateau-calculs': ['addition', 'soustraction'],
}

/**
 * Mondes déjà atteints par une instance avant l'ajout de la cinématique
 * d'intro : tout id de monde présent dans `resultats` (on y a donc déjà
 * joué un niveau), déduit sans dépendre du catalogue d'une matière.
 */
function deduireCinematiquesVues(instance) {
  if (Array.isArray(instance?.cinematiquesVues)) return instance.cinematiquesVues
  const ids = new Set()
  for (const cle of Object.keys(instance?.resultats ?? {})) {
    ids.add(cle.split('/')[0])
  }
  return [...ids]
}

/** Migre une instance d'aventure v5 (mondes choisis) vers v6 (sujets choisis, mondes fixes). */
function renommerMondesInstance(instance) {
  if (!instance || typeof instance !== 'object') return instance

  // Les clés de `resultats` portent l'ancien id de monde : on les réécrit pour
  // ne pas perdre les médailles déjà gagnées sur ces niveaux.
  const resultats = {}
  for (const [cle, valeur] of Object.entries(instance.resultats ?? {})) {
    const [idMonde, numero] = cle.split('/')
    const idRenomme = MONDES_RENOMMES[idMonde] ?? idMonde
    resultats[`${idRenomme}/${numero}`] = valeur
  }

  const competencesChoisies = Array.isArray(instance.competencesChoisies)
    ? instance.competencesChoisies
    : Array.isArray(instance.mondesIds)
      ? instance.mondesIds.flatMap((id) => COMPETENCES_ANCIENS_MONDES[id] ?? [])
      : null

  return {
    ...instance,
    resultats,
    competencesChoisies: competencesChoisies?.length ? competencesChoisies : null,
    terminee: instance.terminee ?? false,
    termineeLe: instance.termineeLe ?? null,
  }
}

/** Amène une sauvegarde à la version courante, en complétant les champs manquants. */
export function migrer(donnees) {
  if (!donnees || typeof donnees !== 'object') return sauvegardeInitiale()

  let courant = { ...donnees }
  let version = Number(courant.version) || 1

  while (version < VERSION && MIGRATIONS[version]) {
    courant = MIGRATIONS[version](courant)
    version = Number(courant.version) || version + 1
  }

  // Complète les champs absents (sauvegarde ancienne ou partielle) sans écraser l'existant.
  const base = sauvegardeInitiale()
  return {
    ...base,
    ...courant,
    version: VERSION,
    profil: { ...base.profil, ...(courant.profil || {}) },
    reglages: { ...base.reglages, ...(courant.reglages || {}) },
    objets: {
      possedes: courant.objets?.possedes ?? [],
      equipes: courant.objets?.equipes ?? {},
    },
    resultats: courant.resultats ?? {},
    aventures: Array.isArray(courant.aventures) ? courant.aventures : [],
    maitrise: courant.maitrise ?? {},
    erreurs: courant.erreurs ?? {},
    devoirs: Array.isArray(courant.devoirs) ? courant.devoirs : base.devoirs,
    testsBlancsTermines: courant.testsBlancsTermines ?? [],
    pieces: Number.isFinite(courant.pieces) ? courant.pieces : 0,
    coeursRecus: Number.isFinite(courant.coeursRecus) ? courant.coeursRecus : 0,
    coeursVusIds: Array.isArray(courant.coeursVusIds) ? courant.coeursVusIds : [],
    medaillesTotal: Number.isFinite(courant.medaillesTotal) ? courant.medaillesTotal : 0,
    xp: Number.isFinite(courant.xp) ? courant.xp : 0,
    exerciceJournalierFaitLe: courant.exerciceJournalierFaitLe ?? null,
    deviceId: courant.deviceId || base.deviceId,
  }
}

/** Résumé d'une sauvegarde, pour l'écran de comparaison avant import. */
export function resumer(donnees) {
  const resultats = Object.values(donnees?.resultats || {})
  const medailles = resultats.filter((r) => r.medaille).length
  const or = resultats.filter((r) => r.medaille === 'or').length
  return {
    prenom: donnees?.profil?.prenom || '—',
    pieces: donnees?.pieces ?? 0,
    medailles,
    medaillesOr: or,
    niveauxTermines: resultats.length,
    dernierePartie: donnees?.updatedAt || null,
  }
}
