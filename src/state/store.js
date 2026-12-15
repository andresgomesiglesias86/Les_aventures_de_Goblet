import { create } from 'zustand'
import * as storage from '../storage/index.js'
import { maitriseInitiale } from '../storage/schema.js'
import maths from '../subjects/maths/index.js'
import francais from '../subjects/francais/index.js'
import musique from '../subjects/musique/index.js'
import { bonusAVerser, medaillePour, LONGUEURS, PIECES, ORDRE_MEDAILLES, BONUS_CHATEAU } from '../config/economie.js'
import { objetParId, disponibilite, CADEAUX_NOEL } from '../config/boutique.js'
import { prixAffiche } from '../config/economie.js'
import {
  lireMaitrise,
  appliquerReponse,
  difficultePour,
  etoilesPour,
  medailleCompetence,
  pointsCompetence,
} from '../engine/adaptatif.js'
import { creerSession, repondre as repondreSession, avancer, bilan } from '../engine/session.js'
import { genererSerie, cleQuestion } from '../engine/serie.js'
import { remplacerProgression } from '../engine/fusion.js'
import { genererFiches } from '../utils/genererFiche.js'
import { difficultePourNiveau, PALIERS_DU_NIVEAU } from '../config/niveaux.js'
import { parmi } from '../subjects/maths/aleatoire.js'
import {
  synchroniserPersonnage,
  monPersonnage,
  envoyerCadeau,
  chargerCadeauxNonVus,
  marquerCadeauxVus,
  envoyerDefi as envoyerDefiService,
  chargerDefisNonVus,
  marquerDefisVus,
  repondreDefi,
  chargerResultatsDefisNonVus,
  marquerResultatsDefisVus,
  envoyerEncouragement as envoyerEncouragementService,
  chargerEncouragementsNonVus,
  marquerEncouragementsVus,
  chargerSujetsDesactivesGlobalement,
  chargerDecorNoel,
} from '../services/classe.js'
import { sonBonneReponse, sonMauvaiseReponse } from '../utils/sons.js'
export const PRIX_COEUR = 5
export const PRIX_DON_PIECES = 5

// Registre des matières. Ajouter une matière = ajouter une entrée ici.
export const MATIERES = { maths, francais }

// Registre des sujets scolaires du menu « Autre » (hors Aventure, hors sélecteur
// de matière de l'Accueil) : chaque sujet n'a qu'Exercice et ses devoirs/tests,
// pas de mondes. Musique est le premier ; d'autres sujets d'école suivront.
export const SUJETS_AUTRES = { musique }

/** Les deux registres fusionnés : lecture de question, difficulté, devoirs. */
export const TOUTES_MATIERES = { ...MATIERES, ...SUJETS_AUTRES }

const donneesInitiales = storage.load()

// Attente avant de revérifier un personnage introuvable sur Supabase, avant
// d'effacer la partie (voir `synchroniserPersonnageMaintenant`). Nulle en test.
const DELAI_REVERIFICATION_SUPPRESSION = import.meta.env.MODE === 'test' ? 0 : 1500

/** Clé d'un niveau dans `resultats`. */
export function cleNiveau(idMonde, numeroNiveau) {
  return `${idMonde}/${numeroNiveau}`
}

/**
 * Profil pas encore renseigné (premier lancement ou nouvelle sauvegarde
 * vierge) : même détection que `services/classe.js`, qui évite de
 * synchroniser un « Invité » dans la galerie de classe.
 */
export function profilRenseigne(donnees) {
  return donnees.profil.prenom !== 'Invité'
}

/** Met la première lettre en majuscule, le reste en minuscules (ex. « andres »). */
export function capitaliser(texte) {
  const propre = texte.trim().toLowerCase()
  return propre.charAt(0).toUpperCase() + propre.slice(1)
}

export const useStore = create((set, get) => ({
  // ───────────────────────── Données persistées ─────────────────────────
  donnees: donneesInitiales,

  /**
   * Au chargement de l'app : relit d'abord son propre personnage sur
   * Supabase, qui fait foi pour tout ce qu'un tiers peut modifier pendant que
   * l'app est fermée (cœurs et pièces reçus en cadeau) ou qu'on corrige à la
   * main dans la table (pièces, médailles, prénom/nom, apparence) ; pousse
   * ensuite l'état courant pour rester à jour partout.
   *
   * Le détail de progression par niveau d'Aventure (`aventures`, `maitrise`,
   * `erreurs`, `testsBlancsTermines`) et l'XP sont REMPLACÉS par ceux de
   * Supabase (voir `remplacerProgression`, `engine/fusion.js`) : la base fait
   * autorité, sans quoi un niveau local périmé (laissé par un personnage
   * précédent sur cet appareil, ou par une correction faite ailleurs) pouvait
   * continuer à s'afficher après un rechargement de page.
   */
  async synchroniserPersonnageMaintenant() {
    const deviceId = get().donnees.deviceId
    // Le personnage actif peut changer pendant la requête (« Créer » ou
    // « Charger » sur l'écran Parents) : la réponse concerne alors l'ancien
    // personnage et ne doit ni écraser le nouveau, ni l'effacer.
    const toujoursActif = () => get().donnees.deviceId === deviceId
    let resultat = await monPersonnage(deviceId)
    if (!toujoursActif()) return

    // Avant d'effacer une partie, on revérifie une fois un peu plus tard : une
    // ligne tout juste créée peut ne pas encore être visible, et effacer à
    // tort renvoie l'enfant sur l'écran « Oups, il faut te reconnecter ! ».
    if (!resultat.ok && resultat.raison === 'supprime') {
      await new Promise((r) => setTimeout(r, DELAI_REVERIFICATION_SUPPRESSION))
      if (!toujoursActif()) return
      resultat = await monPersonnage(deviceId)
      if (!toujoursActif()) return
    }

    if (resultat.ok) {
      get().modifier((d) => ({
        ...d,
        pieces: resultat.pieces,
        coeursRecus: resultat.coeursRecus,
        medaillesTotal: resultat.medailles,
        xp: resultat.xp ?? 0,
        profil: { ...d.profil, prenom: resultat.prenom, nom: resultat.nom },
        reglages: { ...d.reglages, sexe: resultat.sexe },
        classeId: resultat.classeId,
        objets: { ...d.objets, equipes: resultat.equipes },
        ...remplacerProgression(d, resultat.progression),
      }))
      synchroniserPersonnage(get().donnees)
      return
    }

    if (resultat.raison === 'supprime') {
      // Ce personnage a été supprimé de la galerie de classe (ex. par le parent
      // ou l'admin) : sa partie locale n'a plus de sens à conserver, on repart
      // comme au tout premier lancement. Sans ça, cet appareil le recréerait
      // en ligne tel quel à la prochaine synchronisation, comme s'il n'avait
      // jamais été supprimé.
      set({ donnees: storage.effacer(), profilSupprime: true })
      return
    }

    // Hors ligne ou Supabase indisponible : on ne touche à rien, la partie
    // locale reste valable, seule la synchronisation est différée.
    synchroniserPersonnage(get().donnees)
  },

  /**
   * Personnage supprimé de la galerie de classe pendant que l'appareil était
   * fermé (voir `synchroniserPersonnageMaintenant`) : l'écran de connexion
   * doit réapparaître avec un message dédié plutôt que silencieusement comme
   * au premier lancement. Remis à `false` une fois l'enfant reconnecté.
   */
  profilSupprime: false,

  /**
   * Petit mot d'accueil à afficher sur l'écran Bienvenue une fois le
   * personnage connecté (voir `reglerIdentite`, `reprendrePersonnageCamarade`),
   * tant que l'enfant n'a pas cliqué sur « Continuer » (voir
   * `acquitterMessageBienvenue`). Porté par le store plutôt que par un état
   * local de l'écran : `profilRenseigne` devient vrai dès la connexion, donc
   * un état local serait perdu au démontage immédiat de l'écran par
   * `App.jsx` avant que l'enfant ait pu lire le message.
   */
  messageBienvenue: null,

  acquitterMessageBienvenue() {
    set({ messageBienvenue: null })
  },

  /** Applique une modification aux données et sauvegarde. */
  modifier(transformation) {
    const actuelles = get().donnees
    const suivantes = typeof transformation === 'function' ? transformation(actuelles) : transformation
    const enregistrees = storage.save(suivantes)
    set({ donnees: enregistrees })

    // Le personnage (prénom, apparence, pièces, médailles, progression) part
    // vers la galerie de classe dès qu'un de ces champs change.
    const prenomChange = enregistrees.profil.prenom !== actuelles.profil.prenom
    const nomChange = enregistrees.profil.nom !== actuelles.profil.nom
    const equipesChangees = enregistrees.objets.equipes !== actuelles.objets.equipes
    const sexeChange = enregistrees.reglages.sexe !== actuelles.reglages.sexe
    const piecesChangees = enregistrees.pieces !== actuelles.pieces
    const medaillesChangees = compterMedailles(enregistrees) !== compterMedailles(actuelles)
    const xpChangee = enregistrees.xp !== actuelles.xp
    const progressionChangee =
      enregistrees.aventures !== actuelles.aventures ||
      enregistrees.maitrise !== actuelles.maitrise ||
      enregistrees.erreurs !== actuelles.erreurs ||
      enregistrees.testsBlancsTermines !== actuelles.testsBlancsTermines
    if (prenomChange || nomChange || equipesChangees || sexeChange || piecesChangees || medaillesChangees || xpChangee || progressionChangee) {
      synchroniserPersonnage(enregistrees)
    }

    return enregistrees
  },

  // ───────────────────────── Navigation ─────────────────────────
  ecran: 'accueil', // accueil | aventures | aventure-config | aventure | intro-monde | question | resultat | devoir | classe | boutique | objets | parents | exercice | admin-connexion | admin
  matiereActive: 'maths',
  aventureActive: null, // id de l'instance d'aventure sélectionnée
  devoirActif: null, // id du devoir sélectionné

  aller(ecran, options = {}) {
    set({ ecran, ...options })
  },

  /**
   * Remet à zéro tout ce qui pointait vers le personnage précédent (aventure
   * ou devoir sélectionnés, session de questions en cours) : sans ça, après
   * un changement de personnage (charger un camarade, créer un nouveau
   * personnage, restaurer une archive), l'app pouvait garder un
   * `aventureActive` ou une `session` qui référençait encore les niveaux et
   * la progression de l'ancien personnage. Ne touche pas à `ecran` : c'est
   * l'appelant (écran Parents) qui décide de la navigation après coup.
   */
  reinitialiserNavigation() {
    set({
      aventureActive: null,
      devoirActif: null,
      ficheOuverte: null,
      session: null,
      question: null,
      retour: null,
      montee: null,
      serie: [],
    })
  },

  choisirMatiere(id) {
    if (MATIERES[id]) set({ matiereActive: id })
  },

  choisirDevoir(id) {
    set({ devoirActif: id })
  },

  // Fiche affichée en plein écran : { competence, niveau, page }. La page est
  // générée à l'ouverture (voir `utils/genererFiche.js`) : jamais deux fois la même.
  ficheOuverte: null,

  /** Génère une fiche d'exercices neuve et l'ouvre en plein écran. */
  ouvrirFiche(competence, niveau) {
    const [page] = genererFiches(competence, niveau, 1, { huitante: get().donnees.reglages?.huitante })
    set({ ficheOuverte: { competence, niveau, page }, ecran: 'fiche' })
  },

  // ───────────────────────── Session en cours ─────────────────────────
  session: null,
  question: null,
  retour: null, // { type: 'juste'|'indice'|'rate', texte, points, pieces }
  montee: null, // message de montée de compétence à célébrer
  serie: [], // toutes les questions de la session, générées au démarrage

  /**
   * Démarre une session.
   * @param {object} config
   * @param {'aventure'|'exercice'|'entrainement'|'test-blanc'} config.mode
   * @param {string[]} config.competences compétences piochées
   * @param {number} config.nombreQuestions
   * @param {number} [config.difficulteBase] pour l'aventure et le test blanc
   * @param {object} [config.contexte] { idMonde, numeroNiveau, idDevoir, estChateau }
   */
  demarrerSession({ mode, competences, nombreQuestions, difficulteBase, contexte = {} }) {
    const session = creerSession({ mode, nombreQuestions, contexte: { ...contexte, competences, difficulteBase } })
    // Toute la série est tirée ici, d'un coup : neuve, aléatoire, sans doublon.
    const serie = serieDeSession(session, get().donnees, 0, nombreQuestions)
    set({ session, serie, retour: null, montee: null, ecran: 'question' })
    get().piocherQuestion()
  },

  /**
   * Affiche la question du rang courant de la série. En entraînement (sans
   * fin), une nouvelle série est tirée quand la précédente est épuisée.
   */
  piocherQuestion() {
    const { session, donnees } = get()
    if (!session) return
    let { serie } = get()

    if (session.index >= serie.length) {
      const precedente = serie.slice(-session.nombreQuestions).map(cleQuestion)
      serie = [...serie, ...serieDeSession(session, donnees, serie.length, session.nombreQuestions, precedente)]
    }

    // La question bonus du château (11e, au-delà des 10 questions notées) est
    // marquée comme telle ; sa difficulté maximum est fixée à la génération.
    const question = serie[session.index] ?? null
    const estBonus = question && session.index === session.contexte.indexBonus
    set({ serie, question: estBonus ? { ...question, estBonus: true } : question, retour: null })
  },

  /** Traite une réponse de la joueuse. */
  repondre(reponseDonnee) {
    const { session, question, donnees, matiereActive } = get()
    if (!session || !question || session.terminee) return

    const resultat = repondreSession(session, question, reponseDonnee)
    set({ session: resultat.session })

    if (!resultat.questionTerminee) {
      // Erreur : on laisse réessayer, sans rien enregistrer. L'indice ne
      // s'affiche qu'à la 3e faute (voir `session.js`) ; avant, juste une
      // invitation à réessayer, pour laisser l'enfant chercher seule.
      sonMauvaiseReponse()
      set({
        retour: resultat.montreIndice
          ? { type: 'indice', texte: question.indice }
          : { type: 'reessaie' },
      })
      return
    }

    // La question est terminée : on met à jour la maîtrise et les statistiques.
    const matiere = TOUTES_MATIERES[matiereActive]
    const fiche = lireMaitrise(donnees.maitrise, question.competence)
    const { fiche: nouvelleFiche, monte, descend } = appliquerReponse(fiche, resultat.statut, resultat.points)

    get().modifier((d) => {
      const erreurs = { ...d.erreurs }
      if (resultat.statut !== 'premier') {
        const etiquette = etiquetteErreur(question, reponseDonnee)
        const parCompetence = { ...(erreurs[question.competence] || {}) }
        parCompetence[etiquette] = (parCompetence[etiquette] || 0) + 1
        erreurs[question.competence] = parCompetence
      }
      return {
        ...d,
        maitrise: { ...d.maitrise, [question.competence]: nouvelleFiche },
        erreurs,
        // L'XP globale (niveau affiché à la joueuse et dans la galerie de
        // classe) cumule les mêmes points que la compétence : pas de second
        // barème à équilibrer séparément (voir `config/economie.js`).
        xp: (d.xp ?? 0) + resultat.points,
      }
    })

    // La maîtrise a changé de niveau : la fin de la série est retirée à la
    // nouvelle difficulté (sans reposer une question déjà vue), pour que la
    // difficulté adaptative agisse dès la question suivante.
    if (monte || descend) {
      const { serie, donnees: donneesAJour } = get()
      const faites = serie.slice(0, session.index + 1)
      const reste = serie.length - faites.length
      if (reste > 0) {
        const nouvelle = serieDeSession(get().session, donneesAJour, faites.length, reste, faites.map(cleQuestion))
        set({ serie: [...faites, ...nouvelle] })
      }
    }

    if (resultat.statut === 'ratee') sonMauvaiseReponse()
    else sonBonneReponse()

    // Une montée de niveau peut être célébrée ; une descente reste invisible.
    const nomCompetence = matiere.competences[question.competence]?.nomCourt ?? ''
    set({
      montee: monte && nomCompetence ? `Tu deviens forte en ${nomCompetence.toLowerCase()} !` : null,
      retour:
        resultat.statut === 'ratee'
          ? { type: 'rate', texte: question.explication }
          : {
              type: 'juste',
              texte: question.explication,
              points: resultat.points,
              pieces: resultat.pieces,
              combo: session.combo,
            },
    })
  },

  /** Passe à la question suivante, ou termine la session. */
  continuer() {
    const { session } = get()
    if (!session) return
    const suivante = avancer(session)
    set({ session: suivante, retour: null, montee: null })

    if (suivante.terminee) {
      get().terminerSession()
    } else {
      get().piocherQuestion()
    }
  },

  /** Clôture la session : crédite les pièces, enregistre le meilleur score et la médaille. */
  resultatSession: null,

  async terminerSession() {
    const { session } = get()
    if (!session) return

    const b = bilan(session)
    let piecesGagnees = b.pieces
    let nouvellesMedailles = []
    let medailleAmelioree = false
    let ancienneMedaille = null
    let meilleurScoreBattu = false
    let bonusTestBlanc = 0
    let aventureTerminee = false
    let bonusAventureTerminee = 0
    let coeurGagne = false

    get().modifier((d) => {
      const suivant = { ...d }

      if (session.mode === 'aventure') {
        const indexInstance = d.aventures.findIndex((a) => a.id === session.contexte.idAventure)
        // L'instance a pu être supprimée pendant la session : on ignore l'écriture.
        if (indexInstance !== -1) {
          const instance = d.aventures[indexInstance]
          const matiereInstance = MATIERES[instance.idMatiere]
          const cle = cleNiveau(session.contexte.idMonde, session.contexte.numeroNiveau)
          const precedent = instance.resultats[cle] ?? {
            meilleurScore: 0,
            medaille: null,
            bonusVerses: [],
            parties: 0,
          }
          ancienneMedaille = precedent.medaille

          const { pieces: bonus, nouveaux } = bonusAVerser(b.medaille, precedent.bonusVerses)
          piecesGagnees += bonus
          nouvellesMedailles = nouveaux

          const meilleurScore = Math.max(precedent.meilleurScore, b.score)
          meilleurScoreBattu = b.score > precedent.meilleurScore
          const meilleureMedaille = meilleureDesDeux(precedent.medaille, b.medaille)
          medailleAmelioree = meilleureMedaille !== precedent.medaille
          // Une médaille gagnée pour la première fois sur ce niveau (et non
          // une simple amélioration bronze→argent, qui ne change pas le
          // total) crédite le solde dépensable (voir `medaillesTotal`,
          // utilisé pour acheter les costumes Héros).
          const medailleGagnee = medailleAmelioree && !precedent.medaille

          const resultatsSuivants = {
            ...instance.resultats,
            [cle]: {
              meilleurScore,
              medaille: meilleureMedaille,
              bonusVerses: [...precedent.bonusVerses, ...nouveaux],
              parties: precedent.parties + 1,
              derniereFois: new Date().toISOString(),
            },
          }

          // Le château du dernier monde vient d'être battu pour la première
          // fois : l'aventure entière est terminée, un gros bonus unique
          // célèbre tous les mondes plutôt qu'un simple niveau.
          const dernierMonde = matiereInstance.mondes.at(-1)
          const vientDeFinir =
            session.contexte.estChateau &&
            session.contexte.idMonde === dernierMonde.id &&
            Boolean(meilleureMedaille) &&
            !instance.terminee
          if (vientDeFinir) {
            aventureTerminee = true
            bonusAventureTerminee = PIECES.bonusAventureTerminee
            piecesGagnees += bonusAventureTerminee
          }

          // Un château battu pour la première fois ouvre le monde suivant (sauf
          // s'il s'agit déjà du dernier monde) : la carte d'Aventure doit
          // afficher ce monde suivant dès le retour, pas rester bloquée sur
          // celui qu'on vient de terminer.
          const indexMondeSuivant = matiereInstance.mondes.findIndex((m) => m.id === session.contexte.idMonde) + 1
          const monteDeMonde =
            session.contexte.estChateau && Boolean(meilleureMedaille) && !ancienneMedaille && !vientDeFinir &&
            indexMondeSuivant < matiereInstance.mondes.length

          const aventuresSuivantes = [...d.aventures]
          aventuresSuivantes[indexInstance] = {
            ...instance,
            resultats: resultatsSuivants,
            mondeActifIndex: monteDeMonde ? indexMondeSuivant : instance.mondeActifIndex,
            terminee: instance.terminee || vientDeFinir,
            termineeLe: instance.terminee ? instance.termineeLe : vientDeFinir ? new Date().toISOString() : null,
          }
          suivant.aventures = aventuresSuivantes
          if (medailleGagnee) suivant.medaillesTotal = d.medaillesTotal + 1
        }
      }

      if (session.mode === 'test-blanc' && session.contexte.idDevoir) {
        if (!d.testsBlancsTermines.includes(session.contexte.idDevoir)) {
          bonusTestBlanc = PIECES.bonusTestBlanc
          piecesGagnees += bonusTestBlanc
          suivant.testsBlancsTermines = [...d.testsBlancsTermines, session.contexte.idDevoir]
        }
      }

      // Exercice journalier : réussir les 5 questions sans en rater une
      // rapporte un cœur, une seule fois par jour (voir `dateDuJour`).
      if (session.mode === 'exercice-journalier') {
        const date = dateDuJour()
        const reussi = b.bonnesReponses === b.total && b.total > 0
        if (reussi && exerciceJournalierDisponible(d, date)) {
          coeurGagne = true
          suivant.coeursRecus = d.coeursRecus + 1
          suivant.exerciceJournalierFaitLe = date
        }
      }

      suivant.pieces = d.pieces + piecesGagnees
      return suivant
    })

    // Défi, manche aller : l'enfant qui lance vient de jouer ses 3 questions.
    // Son score part tout de suite avec le défi vers le camarade visé. On
    // attend le vrai résultat de l'envoi pour ne pas afficher « Défi envoyé »
    // si l'insertion a échoué (déjà défié aujourd'hui, hors ligne…).
    let defiEnvoye = false
    let defiRaisonEchec = null
    if (session.mode === 'defi-aller') {
      const { donnees } = get()
      const reponseDefi = await envoyerDefiService(
        donnees.deviceId,
        session.contexte.deviceIdVers,
        session.contexte.competences[0],
        session.contexte.competencesProposees,
        b.bonnesReponses,
      )
      defiEnvoye = reponseDefi.ok
      if (!reponseDefi.ok) defiRaisonEchec = reponseDefi.raison
    }

    // Défi, manche retour : le camarade vient de jouer ses 3 questions sur le
    // même sujet. Le score le plus haut gagne un cœur gratuit (égalité =
    // aucun cœur) ; `repondreDefi` calcule et enregistre le résultat côté
    // serveur, pour que l'expéditeur en soit informé à sa prochaine connexion
    // (voir `chargerResultatsDefisRecus`).
    let resultatDefi = null
    if (session.mode === 'defi-retour' && session.contexte.idDefi) {
      const { donnees } = get()
      const reponse = await repondreDefi(session.contexte.idDefi, b.bonnesReponses)
      if (reponse.ok) {
        resultatDefi = reponse.resultat
        if (reponse.resultat === 'gagne_vers') {
          coeurGagne = true
          get().modifier((d) => ({ ...d, coeursRecus: d.coeursRecus + 1 }))
        } else if (reponse.resultat === 'gagne_de') {
          envoyerCadeau('coeur', donnees.deviceId, session.contexte.deviceIdDe)
        }
      }
    }

    set({
      resultatSession: {
        ...b,
        piecesTotales: piecesGagnees,
        nouvellesMedailles,
        medailleAmelioree,
        ancienneMedaille,
        meilleurScoreBattu,
        bonusTestBlanc,
        aventureTerminee,
        bonusAventureTerminee,
        coeurGagne,
        defiEnvoye,
        defiRaisonEchec,
        resultatDefi,
        mode: session.mode,
        contexte: session.contexte,
      },
      ecran: 'resultat',
      question: null,
    })
  },

  /** Quitte la session en cours sans l'enregistrer. */
  abandonnerSession() {
    set({ session: null, question: null, retour: null, montee: null, serie: [] })
  },

  // ───────────────────────── Aventure (instances) ─────────────────────────

  /**
   * Crée une nouvelle instance d'aventure et la sélectionne. Elle traverse
   * toujours tous les mondes de la matière, dans leur ordre fixe : seuls les
   * sujets travaillés dans chaque monde se choisissent à la création.
   * @param {object} config
   * @param {string} [config.idMatiere] par défaut la matière active
   * @param {string[]} config.competencesChoisies sujets cochés à la création
   * @param {number} [config.reglageDifficulte] 0 | 1 | 2 (facile/moyen/difficile), décalage sur la courbe du monde
   * @returns {string|null} id de l'instance créée, ou `null` si la limite de 10 est atteinte
   */
  creerAventure({ idMatiere, competencesChoisies, reglageDifficulte = 0 } = {}) {
    const { donnees, matiereActive } = get()
    if ((donnees.aventures?.length ?? 0) >= 10) return null
    const matiere = MATIERES[idMatiere ?? matiereActive]

    const instance = {
      id: `aventure-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      creeLe: new Date().toISOString(),
      idMatiere: idMatiere ?? matiereActive,
      competencesChoisies: competencesChoisies ?? matiere.listeCompetences.map((c) => c.id),
      mondeActifIndex: 0,
      reglageDifficulte,
      resultats: {},
      terminee: false,
      termineeLe: null,
      cinematiquesVues: [],
    }

    get().modifier((d) => ({ ...d, aventures: [...d.aventures, instance] }))
    set({ aventureActive: instance.id, ecran: 'aventure' })
    return instance.id
  },

  /** Sélectionne une instance existante et va directement sur sa carte. */
  choisirAventure(id) {
    set({ aventureActive: id, ecran: 'aventure' })
  },

  /** Supprime une instance d'aventure. */
  supprimerAventure(id) {
    get().modifier((d) => ({ ...d, aventures: d.aventures.filter((a) => a.id !== id) }))
    if (get().aventureActive === id) set({ aventureActive: null })
  },

  /** Change le monde actif à l'intérieur de l'instance d'aventure en cours. */
  choisirMondeAventure(index) {
    const { aventureActive } = get()
    get().modifier((d) => ({
      ...d,
      aventures: d.aventures.map((a) => (a.id === aventureActive ? { ...a, mondeActifIndex: index } : a)),
    }))
  },

  /** Marque la cinématique d'intro d'un monde comme vue : elle ne se rejouera plus pour cette aventure. */
  marquerCinematiqueVue(idMonde) {
    const { aventureActive } = get()
    get().modifier((d) => ({
      ...d,
      aventures: d.aventures.map((a) =>
        a.id === aventureActive && !a.cinematiquesVues.includes(idMonde)
          ? { ...a, cinematiquesVues: [...a.cinematiquesVues, idMonde] }
          : a,
      ),
    }))
  },

  /** Démarre un niveau de l'aventure en cours. */
  jouerNiveau(idMonde, numeroNiveau) {
    const { donnees, aventureActive } = get()
    const instance = donnees.aventures.find((a) => a.id === aventureActive)
    if (!instance) return
    const matiere = MATIERES[instance.idMatiere]
    const monde = matiere.mondes.find((m) => m.id === idMonde)
    if (!monde) return

    const estChateau = numeroNiveau > LONGUEURS.niveauxParMonde
    // Les 10 questions notées, plus une 11e question bonus au château
    // (indexBonus pointe sur cette 11e question, 0-indexée).
    const nombreQuestions = estChateau ? LONGUEURS.questionsChateau + 1 : LONGUEURS.questionsParNiveau
    const indexBonus = estChateau ? LONGUEURS.questionsChateau : null

    // Chaque monde pioche parmi tous les sujets choisis à la création de
    // l'aventure (l'app est évolutive : rien ne doit rester cantonné à un
    // seul monde). `monde.competences` ne sert plus qu'au thème/décor.
    const choisies = instance.competencesChoisies ?? monde.competences
    const competences = melangerListe(choisies)

    // La difficulté de base monte régulièrement du niveau 1 au niveau 10, puis
    // le réglage choisi à la création (facile/normal/difficile) la décale.
    const progression = (numeroNiveau - 1) / (LONGUEURS.niveauxParMonde - 1)
    const difficulteBrute = estChateau
      ? monde.difficulteMax
      : Math.round(monde.difficulteBase + progression * (monde.difficulteMax - monde.difficulteBase))
    const difficulteBase = Math.max(1, Math.min(5, difficulteBrute + instance.reglageDifficulte))

    get().demarrerSession({
      mode: 'aventure',
      competences,
      nombreQuestions,
      difficulteBase,
      contexte: { idAventure: instance.id, idMonde, numeroNiveau, estChateau, indexBonus, nomMonde: monde.nom },
    })
  },

  // ───────────────────────── Exercice ─────────────────────────

  /**
   * Démarre un exercice.
   * @param {string[]|null} competencesChoisies sujets cochés (vide = tout mélanger)
   * @param {1|2|3} [niveau] niveau choisi par la joueuse ; sans lui, la
   *   difficulté suit sa maîtrise comme avant.
   */
  demarrerExercice(competencesChoisies, niveau) {
    const { matiereActive } = get()
    const matiere = TOUTES_MATIERES[matiereActive]
    const competences =
      competencesChoisies && competencesChoisies.length
        ? competencesChoisies
        : matiere.listeCompetences.map((c) => c.id)

    get().demarrerSession({
      mode: 'exercice',
      competences: melangerListe(competences),
      nombreQuestions: LONGUEURS.questionsExercice,
      // Le niveau choisi fixe la difficulté de la session, au lieu de la
      // laisser suivre la maîtrise : c'est la joueuse qui décide ici.
      difficulteBase: niveau ? difficultePourNiveau(niveau) : undefined,
      contexte: { titre: 'Exercice', niveau },
    })
  },

  // ───────────────────────── Exercice journalier ─────────────────────────

  /**
   * Démarre l'exercice journalier de l'accueil : 5 questions sur 5 sujets
   * distincts du jour (tirés automatiquement, voir `sujetsExerciceJournalier`).
   * Réussir les 5 sans en rater une rapporte un cœur, une seule fois par jour
   * (voir `terminerSession`).
   */
  demarrerExerciceJournalier() {
    const { donnees, matiereActive, sujetsDesactivesGlobalement } = get()
    const matiere = MATIERES[matiereActive]
    const competences = sujetsExerciceJournalier(donnees, matiere, undefined, sujetsDesactivesGlobalement)
    if (competences.length === 0) return

    get().demarrerSession({
      mode: 'exercice-journalier',
      competences: competences.map((c) => c.id),
      nombreQuestions: LONGUEURS.questionsExerciceJournalier,
      contexte: { titre: 'Exercice journalier' },
    })
  },

  // ───────────────────────── Défi entre camarades ─────────────────────────

  /**
   * Tire 3 sujets au hasard parmi les compétences au programme, pour que
   * l'enfant qui lance un défi en choisisse un (voir `GalerieCamarades.jsx`).
   * Toujours au moins 1 sujet, jamais plus de 3 si le programme est plus court.
   */
  tirerSujetsDefi() {
    const { donnees, matiereActive, sujetsDesactivesGlobalement } = get()
    const matiere = MATIERES[matiereActive]
    const competences = competencesAuProgramme(donnees, matiere, sujetsDesactivesGlobalement)
    return melangerListe(competences).slice(0, 3)
  },

  /**
   * Démarre la manche aller d'un défi : l'enfant qui lance répond tout de
   * suite à 3 questions sur le sujet choisi. Le camarade visé et les 3 sujets
   * proposés sont mémorisés dans le contexte de session, pour que
   * `terminerSession` puisse envoyer le défi une fois les 3 questions finies
   * (voir la branche `mode === 'defi-aller'`).
   * @param {string} deviceIdCamarade
   * @param {string} competenceId sujet choisi parmi ceux proposés par `tirerSujetsDefi`
   * @param {string[]} competencesProposees les 3 sujets proposés, pour mémoire côté serveur
   */
  demarrerDefiAller(deviceIdCamarade, versPrenom, competenceId, competencesProposees) {
    get().demarrerSession({
      mode: 'defi-aller',
      competences: [competenceId],
      nombreQuestions: LONGUEURS.questionsDefi,
      contexte: {
        deviceIdVers: deviceIdCamarade,
        versPrenom,
        competencesProposees,
        titre: 'Défi : ta réponse',
      },
    })
  },

  // File des défis reçus pas encore montrés à l'enfant (un à la fois, voir
  // `NotificationDefi.jsx`) ; chargée une fois au démarrage de l'app.
  fileDefisRecus: [],

  async chargerDefisRecus() {
    const { donnees } = get()
    const resultat = await chargerDefisNonVus(donnees.deviceId)
    if (resultat.ok && resultat.defis.length > 0) {
      set({ fileDefisRecus: resultat.defis })
    }
  },

  /** Ferme la notification de défi sans y jouer : reste « en attente » côté serveur. */
  defiRecuFerme() {
    const { fileDefisRecus } = get()
    const [vu, ...reste] = fileDefisRecus
    set({ fileDefisRecus: reste })
    if (vu) marquerDefisVus([vu.id])
  },

  /**
   * Démarre la manche retour du défi en tête de `fileDefisRecus` : 3
   * questions sur le même sujet que l'expéditeur. `terminerSession` compare
   * les deux scores et distribue le cœur au gagnant (voir la branche
   * `mode === 'defi-retour'`).
   */
  demarrerDefiRetour() {
    const { fileDefisRecus } = get()
    const [defi, ...reste] = fileDefisRecus
    if (!defi) return

    // Retire tout de suite le défi de la file : sinon `NotificationDefi`
    // (toujours montée tant que `fileDefisRecus[0]` existe) reste affichée
    // par-dessus l'écran Question qui vient de démarrer.
    set({ fileDefisRecus: reste })
    marquerDefisVus([defi.id])

    get().demarrerSession({
      mode: 'defi-retour',
      competences: [defi.competenceId],
      nombreQuestions: LONGUEURS.questionsDefi,
      contexte: {
        idDefi: defi.id,
        deviceIdDe: defi.deviceIdDe,
        dePrenom: defi.dePrenom,
        scoreDe: defi.scoreDe,
        titre: `Défi de ${defi.dePrenom}`,
      },
    })
  },

  // File des résultats de défis lancés, pas encore montrés à l'expéditeur
  // (un à la fois, voir `NotificationResultatDefi.jsx`).
  fileResultatsDefisRecus: [],

  async chargerResultatsDefisRecus() {
    const { donnees } = get()
    const resultat = await chargerResultatsDefisNonVus(donnees.deviceId)
    if (resultat.ok && resultat.resultats.length > 0) {
      set({ fileResultatsDefisRecus: resultat.resultats })
    }
  },

  /** Retire le résultat en tête de file une fois sa notification fermée. */
  resultatDefiFerme() {
    const { fileResultatsDefisRecus } = get()
    const [vu, ...reste] = fileResultatsDefisRecus
    set({ fileResultatsDefisRecus: reste })
    if (vu) marquerResultatsDefisVus([vu.id])
  },

  // ───────────────────────── Devoir ─────────────────────────

  /**
   * Démarre un devoir.
   * @param {string} idDevoir
   * @param {'entrainement'|'test-blanc'} mode
   * @param {1|2|3} [niveau] niveau choisi pour l'entraînement. Le test blanc
   *   l'ignore : il doit refléter le vrai test, pas un niveau de confort.
   */
  demarrerDevoir(idDevoir, mode, niveau) {
    const devoir = get().donnees.devoirs.find((d) => d.id === idDevoir)
    if (!devoir) return

    const niveauRetenu = mode === 'entrainement' ? niveau : undefined

    if (TOUTES_MATIERES[devoir.matiere]) set({ matiereActive: devoir.matiere })
    get().demarrerSession({
      mode, // 'entrainement' ou 'test-blanc'
      competences: melangerListe(devoir.competences),
      nombreQuestions: devoir.nombreQuestions,
      difficulteBase: niveauRetenu ? difficultePourNiveau(niveauRetenu) : devoir.difficulteTest ?? 3,
      contexte: { idDevoir, titre: devoir.titre, type: devoir.type, niveau: niveauRetenu },
    })
  },

  ajouterDevoir(devoir) {
    get().modifier((d) => ({
      ...d,
      devoirs: [...d.devoirs, { ...devoir, id: devoir.id || `devoir-${Date.now()}` }],
    }))
  },

  modifierDevoir(id, champs) {
    get().modifier((d) => ({
      ...d,
      devoirs: d.devoirs.map((v) => (v.id === id ? { ...v, ...champs } : v)),
    }))
  },

  supprimerDevoir(id) {
    get().modifier((d) => ({ ...d, devoirs: d.devoirs.filter((v) => v.id !== id) }))
    if (get().devoirActif === id) set({ devoirActif: null })
  },

  // ───────────────────────── Boutique ─────────────────────────

  acheter(idObjet) {
    const objet = objetParId(idObjet)
    if (!objet) return { ok: false, raison: 'Objet inconnu.' }

    const { donnees } = get()
    if (donnees.objets.possedes.includes(idObjet)) return { ok: false, raison: 'Déjà acheté.' }

    const { disponible, raison } = disponibilite(objet, compterMedaillesTotal(donnees))
    if (!disponible) return { ok: false, raison: `Il te faut ${raison}.` }

    // Les fonds d'écran se payent en cœurs reçus des camarades, les costumes
    // Héros en médailles, le reste en pièces gagnées en jouant (voir
    // `monnaie` dans config/boutique.js).
    const prix = prixAffiche(objet)
    const solde =
      objet.monnaie === 'coeurs'
        ? donnees.coeursRecus
        : objet.monnaie === 'medailles'
          ? compterMedaillesTotal(donnees)
          : donnees.pieces
    if (solde < prix) {
      const manque =
        objet.monnaie === 'coeurs' ? 'cœurs' : objet.monnaie === 'medailles' ? 'médailles' : 'pièces'
      return { ok: false, raison: `Il te manque des ${manque}.` }
    }

    get().modifier((d) => ({
      ...d,
      pieces: objet.monnaie === 'pieces' || !objet.monnaie ? d.pieces - prix : d.pieces,
      coeursRecus: objet.monnaie === 'coeurs' ? d.coeursRecus - prix : d.coeursRecus,
      medaillesTotal: objet.monnaie === 'medailles' ? d.medaillesTotal - prix : d.medaillesTotal,
      objets: {
        ...d.objets,
        possedes: [...d.objets.possedes, idObjet],
        // On équipe tout de suite : la joueuse le voit déjà porté dans
        // l'aperçu d'achat, il doit rester visible partout ensuite.
        equipes: { ...d.objets.equipes, [objet.emplacement]: idObjet },
      },
    }))
    return { ok: true }
  },

  /** Équipe un objet sur son emplacement (remplace celui qui s'y trouvait). */
  equiper(idObjet) {
    const objet = objetParId(idObjet)
    if (!objet) return
    get().modifier((d) => ({
      ...d,
      objets: { ...d.objets, equipes: { ...d.objets.equipes, [objet.emplacement]: idObjet } },
    }))
  },

  deposer(emplacement) {
    get().modifier((d) => {
      const equipes = { ...d.objets.equipes }
      delete equipes[emplacement]
      return { ...d, objets: { ...d.objets, equipes } }
    })
  },

  // ───────────────────────── Parents ─────────────────────────

  reglerPrenom(prenom) {
    get().modifier((d) => ({ ...d, profil: { ...d.profil, prenom } }))
  },

  /** Règle le nom et le prénom ensemble, chacun avec une majuscule initiale. */
  reglerIdentite(nom, prenom) {
    get().modifier((d) => ({
      ...d,
      profil: { ...d.profil, nom: capitaliser(nom), prenom: capitaliser(prenom) },
    }))
    get().reinitialiserNavigation()
  },

  /**
   * Renomme le personnage actif sur place (« Modifier ») : pièces, médailles,
   * objets et progression restent ceux du personnage actuel, seul le nom et
   * le prénom changent. À appeler seulement après avoir vérifié qu'aucun
   * camarade ne porte déjà ce nom (sinon on mélangerait deux identités).
   *
   * Garde d'abord une copie de secours de l'état actuel (sous l'ancien nom),
   * invisible dans « Personnages précédents » et non rechargeable depuis
   * l'app : utile seulement en cas de souci, côté support.
   */
  renommerPersonnageActuel(nom, prenom) {
    storage.archiverAvantRenommage(get().donnees)
    get().modifier((d) => ({
      ...d,
      profil: { ...d.profil, nom: capitaliser(nom), prenom: capitaliser(prenom) },
    }))
  },

  /**
   * Reprend le nom, le prénom, le sexe, les pièces, les objets équipés, le
   * total de médailles et le détail de progression (aventures, maîtrise,
   * erreurs, tests blancs) d'un camarade trouvé dans la galerie de classe
   * (même nom + prénom, sur un autre appareil) : cet appareil n'a jamais
   * joué sous cette identité, donc sa propre progression locale appartient
   * au personnage d'avant et ne doit pas se mélanger avec celle du camarade
   * repris — on la REMPLACE, on ne la fusionne pas (contrairement à
   * `synchroniserPersonnageMaintenant`, qui ne fait que resynchroniser le
   * même personnage déjà actif ici).
   *
   * Reprend aussi son `deviceId` : sans ça, la prochaine sauvegarde
   * synchroniserait ses pièces sous l'ancien `deviceId` de cet appareil,
   * écrasant en ligne le personnage précédent au lieu de mettre à jour celui
   * du camarade repris (et, au retour sur l'ancien profil, ses pièces seraient
   * perdues).
   * @param {{deviceId, nom, prenom, sexe, equipes, pieces, medailles, xp, progression}} camarade
   */
  reprendrePersonnageCamarade(camarade) {
    get().modifier((d) => {
      const idsEquipes = Object.values(camarade.equipes).filter(Boolean)
      const possedes = [...new Set([...d.objets.possedes, ...idsEquipes])]
      const progression = camarade.progression ?? {}
      return {
        ...d,
        deviceId: camarade.deviceId,
        classeId: camarade.classeId ?? d.classeId,
        profil: { ...d.profil, nom: camarade.nom, prenom: camarade.prenom },
        reglages: { ...d.reglages, sexe: camarade.sexe },
        pieces: camarade.pieces,
        medaillesTotal: camarade.medailles ?? 0,
        xp: camarade.xp ?? 0,
        aventures: progression.aventures ?? [],
        maitrise: progression.maitrise ?? {},
        erreurs: progression.erreurs ?? {},
        testsBlancsTermines: progression.testsBlancsTermines ?? [],
        // Remplace l'équipement (pas de fusion) : un emplacement que le
        // camarade ne porte pas doit redevenir vide, pas garder l'ancien objet.
        objets: { ...d.objets, possedes, equipes: { ...camarade.equipes } },
      }
    })
    get().reinitialiserNavigation()
  },

  /**
   * Crée un nouveau personnage sur cet appareil : aucun camarade existant ne
   * porte ce nom + prénom, donc on repart d'une partie neuve (pièces,
   * médailles, objets, progression à zéro) plutôt que de renommer le
   * personnage actuel par-dessus sa progression.
   *
   * Prend un nouveau `deviceId` (pas celui de l'appareil) : Supabase identifie
   * chaque personnage par son `deviceId`, donc garder celui de l'appareil
   * ferait que la synchronisation du nouveau personnage écraserait en ligne
   * la ligne de l'ancien (même sort que son profil local, mais côté serveur).
   * Avec un `deviceId` neuf, sa ligne Supabase reste intacte sous l'ancien.
   *
   * La ligne Supabase du nouveau personnage est créée (et attendue) AVANT de
   * basculer le store dessus : dès que `deviceId` change, `App.jsx` relance
   * `synchroniserPersonnageMaintenant`, qui croirait le personnage supprimé si
   * la ligne n'existait pas encore — et renverrait l'enfant sur l'écran
   * « Oups, il faut te reconnecter ! » (même course que dans `Bienvenue.jsx`).
   */
  async creerNouveauPersonnage(nom, prenom) {
    const neuve = storage.sauvegardeInitiale()
    const nouveau = {
      ...neuve,
      deviceId: storage.nouveauDeviceId(),
      profil: { ...neuve.profil, nom: capitaliser(nom), prenom: capitaliser(prenom) },
    }
    // Écriture refusée ou hors ligne : on ne bascule pas, sinon la partie
    // serait aussitôt crue supprimée. L'écran Parents affiche l'erreur.
    const ecriture = await synchroniserPersonnage(nouveau)
    if (ecriture?.ok === false) return { ok: false }
    get().modifier(() => nouveau)
    get().reinitialiserNavigation()
    return { ok: true }
  },

  /** Liste des personnages archivés sur cet appareil (plus récent en premier). */
  archives: storage.listerArchives(),

  /**
   * Reprend un personnage archivé comme partie active : l'archive redevient
   * la sauvegarde courante (migrée si besoin, avec son propre `deviceId`
   * d'origine). La partie du personnage actif avant la reprise est
   * définitivement remplacée.
   */
  restaurerArchive(id) {
    const archives = get().archives
    const archive = archives.find((a) => a.id === id)
    if (!archive) return

    storage.supprimerArchive(id)

    const restaurees = storage.migrer(archive.donnees)
    const enregistrees = storage.save(restaurees)
    set({ donnees: enregistrees, archives: storage.listerArchives() })
    synchroniserPersonnage(enregistrees)
    get().reinitialiserNavigation()
  },

  /** Supprime définitivement un personnage archivé (pas de retour en arrière). */
  supprimerArchivePersonnage(id) {
    storage.supprimerArchive(id)
    set({ archives: storage.listerArchives() })
  },

  reglerHuitante(huitante) {
    get().modifier((d) => ({ ...d, reglages: { ...d.reglages, huitante } }))
  },

  /** Montre ou masque un sujet du menu Exercice. */
  reglerSujetExercice(idCompetence, visible) {
    get().modifier((d) => {
      const masques = d.reglages.sujetsExerciceMasques ?? []
      const suivants = visible
        ? masques.filter((id) => id !== idCompetence)
        : masques.includes(idCompetence)
          ? masques
          : [...masques, idCompetence]
      return { ...d, reglages: { ...d.reglages, sujetsExerciceMasques: suivants } }
    })
  },

  /** Réactive (ou non) pour son enfant un sujet archivé par l'admin pour toute la classe. */
  reglerReactivationSujet(idCompetence, reactive) {
    get().modifier((d) => {
      const reactives = d.reglages.sujetsReactivesParParent ?? []
      const suivants = reactive
        ? reactives.includes(idCompetence)
          ? reactives
          : [...reactives, idCompetence]
        : reactives.filter((id) => id !== idCompetence)
      return { ...d, reglages: { ...d.reglages, sujetsReactivesParParent: suivants } }
    })
  },

  /** Choisit ce qui est écrit au tableau noir de la classe (null = calcul du jour). */
  reglerTexteTableau(idProposition) {
    get().modifier((d) => ({ ...d, reglages: { ...d.reglages, texteTableauId: idProposition } }))
  },

  /** Choisit l'apparence de Goblet : 'fille' ou 'garcon'. */
  reglerSexe(sexe) {
    get().modifier((d) => ({ ...d, reglages: { ...d.reglages, sexe } }))
  },

  reinitialiser() {
    const neuves = storage.effacer()
    set({ donnees: storage.save(neuves), ecran: 'accueil', session: null, question: null })
  },

  marquerExport() {
    get().modifier((d) => ({ ...d, dernierExport: new Date().toISOString() }))
  },

  appliquerImport(donneesImportees) {
    const enregistrees = storage.importer(donneesImportees)
    set({ donnees: enregistrees, ecran: 'accueil' })
  },

  // ───────────────────────── Classe en ligne : cadeaux ─────────────────────────

  /**
   * Envoie un cœur à un camarade pour 5 pièces. Débite tout de suite (retour
   * optimiste) ; si le service refuse (déjà envoyé aujourd'hui, ou hors
   * ligne), les pièces sont recréditées.
   * @returns {Promise<{ ok: true } | { ok: false, raison: 'deja-envoye' | 'pas-assez-de-pieces' | 'erreur' }>}
   */
  async envoyerCoeur(deviceIdCamarade) {
    const { donnees } = get()
    if (donnees.pieces < PRIX_COEUR) return { ok: false, raison: 'pas-assez-de-pieces' }

    get().modifier((d) => ({ ...d, pieces: d.pieces - PRIX_COEUR }))

    const resultat = await envoyerCadeau('coeur', donnees.deviceId, deviceIdCamarade)
    if (!resultat.ok) {
      get().modifier((d) => ({ ...d, pieces: d.pieces + PRIX_COEUR }))
    }
    return resultat
  },

  /**
   * Envoie 5 pièces en don direct à un camarade (débitées de son propre
   * solde, créditées sur celui du camarade côté serveur). Même logique de
   * retour optimiste que `envoyerCoeur`.
   * @returns {Promise<{ ok: true } | { ok: false, raison: 'deja-envoye' | 'pas-assez-de-pieces' | 'erreur' }>}
   */
  async envoyerPieces(deviceIdCamarade) {
    const { donnees } = get()
    if (donnees.pieces < PRIX_DON_PIECES) return { ok: false, raison: 'pas-assez-de-pieces' }

    get().modifier((d) => ({ ...d, pieces: d.pieces - PRIX_DON_PIECES }))

    const resultat = await envoyerCadeau('pieces', donnees.deviceId, deviceIdCamarade, PRIX_DON_PIECES)
    if (!resultat.ok) {
      get().modifier((d) => ({ ...d, pieces: d.pieces + PRIX_DON_PIECES }))
    }
    return resultat
  },

  // File des cadeaux reçus pas encore montrés à l'enfant (un à la fois, voir
  // `AnimationCoeurRecu.jsx`) ; chargée une fois au démarrage de l'app.
  fileCadeauxRecus: [],

  async chargerCadeauxRecus() {
    const { donnees } = get()
    const resultat = await chargerCadeauxNonVus(donnees.deviceId)
    if (resultat.ok && resultat.cadeaux.length > 0) {
      set({ fileCadeauxRecus: resultat.cadeaux })
    }
  },

  /** Recopie localement le total de cœurs reçus lu depuis Supabase (source de vérité). */
  reglerCoeursRecus(total) {
    if (!Number.isFinite(total)) return
    get().modifier((d) => (d.coeursRecus === total ? d : { ...d, coeursRecus: total }))
  },

  /** Retire le cadeau en tête de file une fois son animation terminée. */
  cadeauRecuAnime() {
    const { fileCadeauxRecus } = get()
    const [vu, ...reste] = fileCadeauxRecus
    set({ fileCadeauxRecus: reste })
    if (vu) marquerCadeauxVus([vu.id])
  },

  // ───────────────────────── Classe en ligne : encouragements ─────────────────────────

  /**
   * Envoie un encouragement pré-écrit (clé de phrase du catalogue fixe) à un
   * camarade. Comme les défis, gratuit et limité à un par jour par camarade.
   * @returns {Promise<{ ok: true } | { ok: false, raison: 'deja-envoye' | 'erreur' }>}
   */
  async envoyerEncouragement(deviceIdCamarade, clePhrase) {
    const { donnees } = get()
    return envoyerEncouragementService(donnees.deviceId, deviceIdCamarade, clePhrase)
  },

  // File des encouragements reçus pas encore montrés à l'enfant.
  fileEncouragementsRecus: [],

  async chargerEncouragementsRecus() {
    const { donnees } = get()
    const resultat = await chargerEncouragementsNonVus(donnees.deviceId)
    if (resultat.ok && resultat.encouragements.length > 0) {
      set({ fileEncouragementsRecus: resultat.encouragements })
    }
  },

  /** Retire l'encouragement en tête de file une fois son animation terminée. */
  encouragementRecuAnime() {
    const { fileEncouragementsRecus } = get()
    const [vu, ...reste] = fileEncouragementsRecus
    set({ fileEncouragementsRecus: reste })
    if (vu) marquerEncouragementsVus([vu.id])
  },

  // ───────────────────────── Réglages globaux (admin) ─────────────────────────

  // Sujets désactivés pour toute la classe (voir écran Admin), distincts des
  // sujets masqués par le parent (`donnees.reglages.sujetsExerciceMasques`) :
  // réglage serveur, pas propre à l'appareil. Vide par défaut tant que non chargé.
  sujetsDesactivesGlobalement: [],

  async chargerSujetsDesactivesGlobalement() {
    const resultat = await chargerSujetsDesactivesGlobalement()
    if (resultat.ok) set({ sujetsDesactivesGlobalement: resultat.sujets })
  },

  // Décoration de Noël pour toute la classe (sapin, guirlandes, tenue de Père
  // Noël offerte), réglée depuis l'écran Admin. La dernière valeur connue est
  // gardée en local pour que la déco reste affichée hors ligne.
  decorNoel: lireDecorNoelLocal(),

  async chargerDecorNoel() {
    const resultat = await chargerDecorNoel()
    if (!resultat.ok) return
    ecrireDecorNoelLocal(resultat.actif)
    set({ decorNoel: resultat.actif })
    get().offrirCadeauxDeSaison()
  },

  /** Réglage appliqué tout de suite sur cet appareil (l'admin vient de le changer). */
  appliquerDecorNoel(actif) {
    ecrireDecorNoelLocal(actif)
    set({ decorNoel: actif })
    get().offrirCadeauxDeSaison()
  },

  /**
   * Offre les objets de Noël (tenue et bonnet de Père Noël) quand la déco est
   * active : ajoutés aux objets possédés, sans les équiper d'office (la
   * joueuse choisit de les porter dans « Mes objets »). Rien tant qu'aucun
   * personnage n'est créé.
   */
  offrirCadeauxDeSaison() {
    const { decorNoel, donnees } = get()
    if (!decorNoel || !donnees || !profilRenseigne(donnees)) return
    const manquants = CADEAUX_NOEL.filter((id) => !donnees.objets.possedes.includes(id))
    if (manquants.length === 0) return
    get().modifier((d) => ({
      ...d,
      objets: { ...d.objets, possedes: [...d.objets.possedes, ...manquants] },
    }))
  },
}))

const CLE_DECOR_NOEL = 'goblet-decor-noel'

function lireDecorNoelLocal() {
  try {
    return window.localStorage.getItem(CLE_DECOR_NOEL) === '1'
  } catch {
    return false
  }
}

function ecrireDecorNoelLocal(actif) {
  try {
    window.localStorage.setItem(CLE_DECOR_NOEL, actif ? '1' : '0')
  } catch {
    // Stockage indisponible (navigation privée stricte) : la déco suivra le serveur.
  }
}

// ───────────────────────── Sélecteurs ─────────────────────────

/** Nombre total de médailles obtenues, calcul local brut (détail par niveau dans `aventures`). */
export function compterMedailles(donnees) {
  return (donnees.aventures ?? []).reduce(
    (total, a) => total + Object.values(a.resultats).filter((r) => r.medaille).length,
    0,
  )
}

/**
 * Solde de médailles dépensable, affiché à l'enfant, utilisé pour débloquer
 * les objets rares (`conditionOr`) et pour payer les costumes Héros
 * (`monnaie: 'medailles'`, voir `config/boutique.js`). Contrairement à
 * `compterMedailles` (calcul brut, ne baisse jamais, sert à détecter un
 * changement à synchroniser), ce solde baisse réellement à l'achat — exactement
 * comme `pieces`. Initialisé à la migration et relu depuis Supabase au
 * démarrage (voir `synchroniserPersonnageMaintenant`) : si Supabase a été
 * corrigé à la main, ou si l'appareil a perdu ses données locales, ce total
 * fait foi.
 */
export function compterMedaillesTotal(donnees) {
  return donnees.medaillesTotal ?? 0
}

/** Un niveau est débloqué si le précédent a au moins le bronze. */
export function niveauDebloque(resultats, idMonde, numeroNiveau) {
  if (numeroNiveau === 1) return true
  const precedent = resultats[cleNiveau(idMonde, numeroNiveau - 1)]
  return Boolean(precedent?.medaille)
}

/** Premier niveau non terminé d'un monde : celui sur lequel la carte s'ouvre. */
export function niveauEnCours(resultats, idMonde) {
  for (let n = 1; n <= LONGUEURS.niveauxParMonde + 1; n += 1) {
    if (!resultats[cleNiveau(idMonde, n)]?.medaille) return n
  }
  return LONGUEURS.niveauxParMonde + 1
}

/** Progression d'une instance d'aventure : fraction de niveaux (château compris) médaillés. */
export function progressionAventure(instance, matiere) {
  const mondes = matiere.mondes
  const totalNiveaux = mondes.length * (LONGUEURS.niveauxParMonde + 1)
  const termines = mondes.reduce((somme, monde) => {
    let n = 0
    for (let niveau = 1; niveau <= LONGUEURS.niveauxParMonde + 1; niveau += 1) {
      if (instance.resultats[cleNiveau(monde.id, niveau)]?.medaille) n += 1
    }
    return somme + n
  }, 0)
  return totalNiveaux === 0 ? 0 : termines / totalNiveaux
}

/** La meilleure des deux médailles (null compris). */
export function meilleureDesDeux(a, b) {
  const rang = (m) => (m ? ORDRE_MEDAILLES.indexOf(m) : -1)
  return rang(b) > rang(a) ? b : a
}

/**
 * Progression visible par la joueuse pour un devoir : étoiles par compétence
 * et jauge « Prête pour le jour J ».
 */
export function progressionDevoir(donnees, devoir, matiere) {
  const competences = (devoir?.competences ?? []).map((id) => {
    const fiche = donnees.maitrise[id]
    return {
      id,
      nom: matiere.competences[id]?.nomCourt ?? id,
      etoiles: etoilesPour(fiche),
      // Médaille et points, pour afficher la progression comme sur l'écran
      // Exercice. Les étoiles restent calculées : la jauge s'en sert encore.
      medaille: medailleCompetence(fiche),
      points: pointsCompetence(fiche),
    }
  })
  const gagnees = competences.reduce((s, c) => s + c.etoiles, 0)
  const possibles = competences.length * 5
  const ratio = possibles === 0 ? 0 : gagnees / possibles

  return { competences, gagnees, possibles, ratio, message: messagePreparation(ratio) }
}

function messagePreparation(ratio) {
  if (ratio >= 0.9) return 'Tu es prête ! Bravo !'
  if (ratio >= 0.65) return 'Tu y es presque. Continue !'
  if (ratio >= 0.35) return 'Ça avance bien. Encore un peu !'
  if (ratio > 0) return 'Bon début ! Entraîne-toi encore.'
  return 'C’est le moment de commencer !'
}

/** Jours restants avant une date (J-5 → 5). */
export function joursRestants(dateIso, aujourdhui = new Date()) {
  const cible = new Date(`${dateIso}T00:00:00`)
  const base = new Date(aujourdhui.getFullYear(), aujourdhui.getMonth(), aujourdhui.getDate())
  return Math.round((cible - base) / 86400000)
}

/** Devoirs triés par date, avec le compte à rebours (passés compris, pour l'historique). */
export function devoirsTries(donnees, aujourdhui = new Date()) {
  return [...donnees.devoirs]
    .map((d) => ({ ...d, jours: joursRestants(d.date, aujourdhui) }))
    .sort((a, b) => a.date.localeCompare(b.date))
}

/**
 * Le prochain devoir à venir (aujourd'hui compris), ou `null` s'il n'y en a
 * aucun. Contrairement à `devoirsTries(donnees)[0]`, ignore les devoirs déjà
 * passés : sinon un ancien devoir jamais retiré de la liste (ex. un exemple
 * resté trop longtemps) bloquerait indéfiniment le badge J-… de l'accueil,
 * même avec un vrai devoir à venir. Avec `matiere`, ne regarde que les
 * devoirs/tests de cette matière (pour le petit texte de la tuile Tests,
 * qui doit refléter la matière affichée et pas une autre).
 */
export function prochainDevoir(donnees, aujourdhui = new Date(), matiere = null) {
  return (
    devoirsTries(donnees, aujourdhui)
      .filter((d) => !matiere || d.matiere === matiere)
      .find((d) => d.jours >= 0) ?? null
  )
}

/**
 * Devoirs/tests triés, séparés en « à venir » (aujourd'hui compris) et
 * « archivés » (date dépassée) : l'écran Devoir affiche les archivés à part,
 * en lecture seule, pour ne pas les mélanger avec ce qui reste à préparer.
 */
export function devoirsArchivesTries(donnees, aujourdhui = new Date()) {
  const tries = devoirsTries(donnees, aujourdhui)
  return {
    aVenir: tries.filter((d) => d.jours >= 0),
    archives: tries.filter((d) => d.jours < 0).sort((a, b) => b.date.localeCompare(a.date)),
  }
}

/**
 * Les compétences réellement au programme : celles qui apparaissent dans au
 * moins un devoir ou test à venir (ou du jour). C'est ce que l'écran Exercice
 * propose, pour que l'enfant ne s'entraîne pas sur des sujets qu'elle n'a pas
 * encore vus en classe. Un devoir déjà passé (archivé) ne compte plus : ses
 * sujets ne doivent pas rester dans le menu Exercice une fois le test fait.
 * Sans aucun devoir à venir, on retombe sur tout le catalogue.
 */
export function competencesAuProgramme(donnees, matiere, sujetsDesactivesGlobalement = [], aujourdhui = new Date()) {
  const vues = []
  for (const devoir of donnees.devoirs ?? []) {
    if (joursRestants(devoir.date, aujourdhui) < 0) continue
    for (const id of devoir.competences ?? []) {
      if (matiere.competences[id] && !vues.includes(id)) vues.push(id)
    }
  }
  // On garde l'ordre du catalogue : il va du plus simple au plus avancé.
  const auProgramme = vues.length === 0 ? matiere.listeCompetences : matiere.listeCompetences.filter((c) => vues.includes(c.id))

  // Le parent peut ensuite retirer certains sujets du menu Exercice (écran
  // Parents) ; l'admin peut aussi en retirer pour toute la classe (écran Admin),
  // mais le parent peut réactiver ces sujets archivés pour son enfant.
  const masques = donnees.reglages.sujetsExerciceMasques ?? []
  const reactives = donnees.reglages.sujetsReactivesParParent ?? []
  return auProgramme.filter(
    (c) => !masques.includes(c.id) && (!sujetsDesactivesGlobalement.includes(c.id) || reactives.includes(c.id)),
  )
}

/** Date du jour au format AAAA-MM-JJ (fuseau local), clé de l'exercice journalier. */
export function dateDuJour() {
  const maintenant = new Date()
  const mois = String(maintenant.getMonth() + 1).padStart(2, '0')
  const jour = String(maintenant.getDate()).padStart(2, '0')
  return `${maintenant.getFullYear()}-${mois}-${jour}`
}

/**
 * Les sujets proposés aujourd'hui pour l'exercice journalier : jusqu'à 5
 * compétences distinctes tirées parmi celles au programme, toujours les
 * mêmes et dans le même ordre pour toute une journée (la date du jour sert
 * de graine), sans intervention du parent. S'il y a moins de 5 compétences
 * au programme, on les reprend toutes, dans un ordre mélangé par le jour.
 * Si le parent n'a laissé aucun sujet actif (tout masqué, ou tout archivé
 * sans réactivation), on retombe sur 100 % du catalogue de la matière, y
 * compris les sujets masqués ou archivés : l'exercice journalier ne doit
 * jamais rester vide faute de réglage côté parent.
 */
export function sujetsExerciceJournalier(donnees, matiere, date = dateDuJour(), sujetsDesactivesGlobalement = []) {
  const auProgramme = competencesAuProgramme(donnees, matiere, sujetsDesactivesGlobalement)
  const competences = auProgramme.length > 0 ? auProgramme : matiere.listeCompetences
  if (competences.length === 0) return []

  let graine = 0
  for (let i = 0; i < date.length; i += 1) graine = (graine * 31 + date.charCodeAt(i)) % 1000003
  // Mélange déterministe (Fisher-Yates avec générateur pseudo-aléatoire à
  // graine fixe) : même date → même ordre, mais varie d'un jour à l'autre.
  const melangees = [...competences]
  for (let i = melangees.length - 1; i > 0; i -= 1) {
    graine = (graine * 1103515245 + 12345) % 2147483648
    const j = graine % (i + 1)
    ;[melangees[i], melangees[j]] = [melangees[j], melangees[i]]
  }
  return melangees.slice(0, LONGUEURS.questionsExerciceJournalier)
}

/** `true` si le cœur du jour n'a pas encore été gagné aujourd'hui. */
export function exerciceJournalierDisponible(donnees, date = dateDuJour()) {
  return donnees.exerciceJournalierFaitLe !== date
}

/** Étiquette d'erreur pour le tableau du parent. */
function etiquetteErreur(question, reponseDonnee) {
  const attendue = question.reponse
  const donnee = Number(reponseDonnee)

  if (typeof attendue === 'number' && Number.isFinite(donnee)) {
    const inverse = (attendue % 10) * 10 + Math.floor(attendue / 10)
    if (donnee === inverse && attendue >= 10) {
      return `Inverse dizaines et unités (${donnee} au lieu de ${attendue})`
    }
    if (Math.abs(donnee - attendue) === 1) return 'Se trompe de 1'
    if (Math.abs(donnee - attendue) === 10) return 'Se trompe de 10'
    if (attendue % 10 === 0) return `Passage de dizaine : ${attendue - 1} → ${attendue}`
  }

  return 'Réponse inexacte'
}

/** Une compétence par son id, quelle que soit sa matière (null si inconnue). */
function competenceParId(id) {
  for (const matiere of Object.values(TOUTES_MATIERES)) {
    if (matiere.competences[id]) return matiere.competences[id]
  }
  return null
}

/**
 * Tire `nombre` questions d'une session à partir du rang `debut`.
 *
 * La difficulté de chaque rang suit les mêmes règles qu'avant la génération en
 * série : niveau choisi par la joueuse (palier tiré dans ceux du niveau), ou
 * maîtrise ajustée par `difficultePour` (aventure, test blanc…), et toujours
 * le maximum pour la question bonus du château.
 */
function serieDeSession(session, donnees, debut, nombre, exclues = []) {
  const { competences: ids = [], difficulteBase, niveau, indexBonus } = session.contexte
  const competences = ids.map(competenceParId).filter(Boolean)
  const difficulteDe = (competence, rang) => {
    if (rang === indexBonus) return BONUS_CHATEAU.difficulte
    if (niveau && PALIERS_DU_NIVEAU[niveau] && session.mode !== 'test-blanc') return parmi(PALIERS_DU_NIVEAU[niveau])
    return difficultePour(lireMaitrise(donnees.maitrise, competence.id), {
      mode: session.mode,
      difficulteBase,
      niveauChoisi: niveau,
    })
  }
  return genererSerie({
    competences,
    nombre,
    difficulteDe,
    options: { huitante: donnees.reglages?.huitante },
    debut,
    exclues,
  })
}

function melangerListe(liste) {
  const copie = [...liste]
  for (let i = copie.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copie[i], copie[j]] = [copie[j], copie[i]]
  }
  return copie
}

export { etoilesPour }
