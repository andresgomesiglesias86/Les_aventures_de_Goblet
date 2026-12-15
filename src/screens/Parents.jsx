import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useStore, MATIERES, devoirsTries } from '../state/store.js'
import { Page, EnTete, Legende, Modale, SectionRepliable, Interrupteur } from '../components/Ui.jsx'
import { Livre } from '../components/Icones.jsx'
import Fiches from '../components/Fiches.jsx'
import { trouverCamarade } from '../services/classe.js'

export default function Parents() {
  const donnees = useStore((e) => e.donnees)
  const aller = useStore((e) => e.aller)
  const reprendrePersonnageCamarade = useStore((e) => e.reprendrePersonnageCamarade)
  const creerNouveauPersonnage = useStore((e) => e.creerNouveauPersonnage)
  const renommerPersonnageActuel = useStore((e) => e.renommerPersonnageActuel)
  const archives = useStore((e) => e.archives)
  const restaurerArchive = useStore((e) => e.restaurerArchive)
  const supprimerArchivePersonnage = useStore((e) => e.supprimerArchivePersonnage)
  const reglerSujetExercice = useStore((e) => e.reglerSujetExercice)
  const reglerReactivationSujet = useStore((e) => e.reglerReactivationSujet)
  const reinitialiser = useStore((e) => e.reinitialiser)
  const ouvrirFiche = useStore((e) => e.ouvrirFiche)
  const matiere = MATIERES[useStore((e) => e.matiereActive)]
  // Pseudo-compétence passée aux fiches pour le lot « tous sujets mélangés ».
  const fichesMelange = { id: 'melange', nom: 'Tous les sujets', melange: true, competences: matiere.listeCompetences }
  const sujetsMasques = donnees.reglages.sujetsExerciceMasques ?? []
  const sujetsDesactivesGlobalement = useStore((e) => e.sujetsDesactivesGlobalement)
  const sujetsReactivesParParent = donnees.reglages.sujetsReactivesParParent ?? []
  // L'admin a archivé ces sujets pour toute la classe (écran Admin) : ils sont
  // retirés du menu principal et déplacés dans le sous-menu Archive, où le
  // parent peut les réactiver pour son enfant (`reglerReactivationSujet`).
  const competencesActives = matiere.listeCompetences.filter((c) => !sujetsDesactivesGlobalement.includes(c.id))
  const competencesArchivees = matiere.listeCompetences.filter((c) => sujetsDesactivesGlobalement.includes(c.id))

  const [confirmeReset, setConfirmeReset] = useState(false)
  // Action en cours sur le personnage : 'charger' | 'modifier' | 'creer' | null
  // (fenêtre fermée). Chacune ouvre la même fenêtre de saisie du nom, mais
  // avec un texte et une suite différents.
  const [actionPersonnage, setActionPersonnage] = useState(null)
  // Brouillon local du nom et du prénom, propre à la fenêtre ouverte.
  const [brouillonNom, setBrouillonNom] = useState('')
  const [brouillonPrenom, setBrouillonPrenom] = useState('')
  const [validationEnCours, setValidationEnCours] = useState(false)
  // Message d'erreur affiché dans la fenêtre (nom introuvable, ou déjà pris).
  const [erreurPersonnage, setErreurPersonnage] = useState(null)
  // Notification brève confirmant un changement de personnage réussi (null = masquée).
  const [notification, setNotification] = useState(null)
  // Archive dont la suppression définitive est à confirmer (null = pas de confirmation en attente).
  const [archiveASupprimer, setArchiveASupprimer] = useState(null)
  // Compétence dont les fiches sont ouvertes (null = fiches fermées).
  const [fichesDe, setFichesDe] = useState(null)
  // Test ou devoir déplié pour voir ses sujets (null = rien de déplié).
  const [devoirDeplie, setDevoirDeplie] = useState(null)
  // Tests démarre ouverte ; Progression et Fiches démarrent repliées.
  const [sectionsOuvertes, setSectionsOuvertes] = useState({ tests: true })
  const basculerSection = (cle) =>
    setSectionsOuvertes((actuelles) => ({ ...actuelles, [cle]: !actuelles[cle] }))

  // La notification de changement de personnage se referme toute seule.
  useEffect(() => {
    if (!notification) return
    const minuteur = setTimeout(() => setNotification(null), 3200)
    return () => clearTimeout(minuteur)
  }, [notification])

  return (
    <Page>
      <EnTete onRetour={() => aller('accueil')} titre="Parents" libelleRetour="Retour à l'accueil" />

      {/* ───── Notification de changement de personnage ───── */}
      <AnimatePresence>
        {notification && (
          <motion.div
            key="notification-personnage"
            role="status"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="flex items-center gap-2 rounded-3xl bg-menthe px-4 py-3"
            style={{ boxShadow: '0 4px 0 #9FD6BC' }}
          >
            <span className="flex-1 text-[14px] font-black leading-snug">{notification}</span>
            <button
              type="button"
              onClick={() => setNotification(null)}
              className="shrink-0 text-[13px] font-extrabold text-doux"
              aria-label="Fermer la notification"
            >
              OK
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ───── Nom et prénom ───── */}
      <section className="carte flex flex-col gap-3 p-5">
        <div className="flex flex-col gap-0.5">
          <Legende>Nom et prénom de l’enfant</Legende>
          <span className="text-[12px] font-extrabold text-doux">
            Utilisés partout dans l’app, et pour retrouver le bon profil si l’enfant change de tablette.
          </span>
        </div>
        <div className="rounded-3xl bg-creme px-4 py-3">
          <span className="block text-[12px] font-extrabold text-doux">Personnage actif</span>
          <span className="block text-[17px] font-black leading-tight">
            {donnees.profil.prenom} {donnees.profil.nom}
          </span>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className="bouton-secondaire flex-1 px-2 text-[14px]"
            onClick={() => {
              setBrouillonNom('')
              setBrouillonPrenom('')
              setErreurPersonnage(null)
              setActionPersonnage('charger')
            }}
          >
            Charger
          </button>
          <button
            type="button"
            className="bouton-secondaire flex-1 px-2 text-[14px]"
            onClick={() => {
              setBrouillonNom(donnees.profil.nom)
              setBrouillonPrenom(donnees.profil.prenom)
              setErreurPersonnage(null)
              setActionPersonnage('modifier')
            }}
          >
            Modifier
          </button>
          <button
            type="button"
            className="bouton-secondaire flex-1 px-2 text-[14px]"
            onClick={() => {
              setBrouillonNom('')
              setBrouillonPrenom('')
              setErreurPersonnage(null)
              setActionPersonnage('creer')
            }}
          >
            Créer
          </button>
        </div>
      </section>

      {/* ───── Personnages précédents ───── */}
      {archives.length > 0 && (
        <section className="carte flex flex-col gap-3 p-5">
          <div className="flex flex-col gap-0.5">
            <Legende>Personnages précédents sur cet appareil</Legende>
            <span className="text-[12px] font-extrabold text-doux">
              Reprends-en un pour continuer sa partie.
            </span>
          </div>
          <div className="flex flex-col gap-2">
            {archives.map((archive) => (
              <div
                key={archive.id}
                className="flex items-center gap-3 rounded-3xl bg-creme px-4"
                style={{ minHeight: 56 }}
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-black leading-tight">
                    {archive.donnees?.profil?.prenom} {archive.donnees?.profil?.nom}
                  </span>
                  <span className="block truncate text-[12px] font-extrabold text-doux">
                    Mis de côté le {formaterDateHeure(archive.archiveLe)}
                  </span>
                </span>
                <button
                  type="button"
                  className="bouton-secondaire shrink-0 px-3 py-2 text-[13px]"
                  onClick={() => {
                    restaurerArchive(archive.id)
                    setBrouillonNom(archive.donnees?.profil?.nom ?? '')
                    setBrouillonPrenom(archive.donnees?.profil?.prenom ?? '')
                    setNotification(
                      `Changement effectué : te voilà ${archive.donnees?.profil?.prenom} ${archive.donnees?.profil?.nom} !`
                    )
                  }}
                >
                  Reprendre
                </button>
                <button
                  type="button"
                  className="shrink-0 text-[13px] font-extrabold text-corail"
                  onClick={() => setArchiveASupprimer(archive.id)}
                  aria-label={`Supprimer définitivement ${archive.donnees?.profil?.prenom} ${archive.donnees?.profil?.nom}`}
                >
                  Supprimer
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ───── Futurs tests ───── */}
      <SectionRepliable
        titre="Futurs tests"
        description="Touche un test pour voir les sujets qu’il couvre."
        ouverte={Boolean(sectionsOuvertes.tests)}
        onBasculer={() => basculerSection('tests')}
      >
        <div className="flex flex-col gap-2.5">
          {devoirsTries(donnees).map((devoir) => {
            const deplie = devoirDeplie === devoir.id
            return (
              <div key={devoir.id} className="flex flex-col gap-2 rounded-3xl bg-creme p-3">
                <button
                  type="button"
                  onClick={() => setDevoirDeplie(deplie ? null : devoir.id)}
                  aria-expanded={deplie}
                  className="flex items-center gap-2 text-left"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[17px] font-black leading-tight">
                      {devoir.titre} — {formaterDate(devoir.date)}
                    </div>
                    <div className="text-[14px] font-extrabold text-doux">
                      {MATIERES[devoir.matiere]?.nom ?? devoir.matiere} · {devoir.competences.length} compétence
                      {devoir.competences.length > 1 ? 's' : ''} · {devoir.nombreQuestions} questions
                    </div>
                  </div>
                  <span
                    className="shrink-0 text-[18px] font-black text-doux transition-transform"
                    style={{ transform: deplie ? 'rotate(90deg)' : 'none' }}
                    aria-hidden="true"
                  >
                    ›
                  </span>
                </button>

                {deplie && (
                  <div className="flex flex-col gap-1.5 border-t border-sable pt-2">
                    {devoir.competences.map((idCompetence) => {
                      const competence = MATIERES[devoir.matiere]?.competences[idCompetence]
                      return (
                        <div key={idCompetence} className="text-[14px] font-extrabold">
                          {competence?.nom ?? idCompetence}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </SectionRepliable>

      {/* ───── Analyse de l'élève (erreurs groupées par sujet) ───── */}
      <SectionRepliable
        titre="Analyse de l’élève"
        description="Les erreurs de l’enfant, regroupées par sujet, pour repérer où elle a du mal."
        ouverte={Boolean(sectionsOuvertes.analyse)}
        onBasculer={() => basculerSection('analyse')}
      >
        {erreursParSujet(donnees.erreurs, matiere).length > 0 ? (
          <div className="flex flex-col gap-3">
            {erreursParSujet(donnees.erreurs, matiere).map((sujet) => (
              <div key={sujet.id} className="flex flex-col gap-1.5 rounded-3xl bg-creme p-3">
                <div className="text-[15px] font-black leading-tight">{sujet.nom}</div>
                <div className="flex flex-col gap-1">
                  {sujet.erreurs.map((e) => (
                    <div key={e.etiquette} className="text-[14px] font-extrabold leading-snug">
                      {e.etiquette} <span className="text-doux">— {e.nombre} fois</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[14px] font-extrabold text-doux">
            Pas encore assez de réponses pour repérer des difficultés.
          </p>
        )}
      </SectionRepliable>

      {/* ───── Menu Exercice ───── */}
      <SectionRepliable
        titre="Configuration des sujets"
        description="Active ou désactive les sujets proposés dans le menu Exercice de l’enfant."
        ouverte={Boolean(sectionsOuvertes.menuExercice)}
        onBasculer={() => basculerSection('menuExercice')}
      >
        <div className="flex flex-col gap-2">
          {competencesActives.map((competence) => {
            const visible = !sujetsMasques.includes(competence.id)
            return (
              <div
                key={competence.id}
                className="flex items-center gap-3 rounded-3xl bg-creme px-4"
                style={{ minHeight: 56 }}
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-black leading-tight">{competence.nom}</span>
                  <span className="block truncate text-[12px] font-extrabold text-doux">{competence.description}</span>
                </span>
                <Interrupteur
                  actif={visible}
                  onChange={(nouvelleValeur) => reglerSujetExercice(competence.id, nouvelleValeur)}
                  libelle={`Afficher ${competence.nom} dans le menu Exercice`}
                />
              </div>
            )
          })}
        </div>

        {competencesArchivees.length > 0 && (
          <SectionRepliable
            titre="Archive"
            description="Sujets archivés par l’administrateur pour toute la classe. Tu peux les réactiver pour ton enfant."
            ouverte={Boolean(sectionsOuvertes.archiveSujets)}
            onBasculer={() => basculerSection('archiveSujets')}
          >
            <div className="flex flex-col gap-2">
              {competencesArchivees.map((competence) => {
                const reactive = sujetsReactivesParParent.includes(competence.id)
                return (
                  <div
                    key={competence.id}
                    className="flex items-center gap-3 rounded-3xl bg-creme px-4"
                    style={{ minHeight: 56 }}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="block text-[15px] font-black leading-tight">{competence.nom}</span>
                        <span className="shrink-0 rounded-full bg-doux/20 px-2 py-0.5 text-[11px] font-black text-doux">
                          Archivé
                        </span>
                      </span>
                      <span className="block truncate text-[12px] font-extrabold text-doux">
                        {reactive
                          ? 'Archivé par l’administrateur, réactivé par toi pour ton enfant.'
                          : 'Archivé par l’administrateur pour toute la classe.'}
                      </span>
                    </span>
                    <Interrupteur
                      actif={reactive}
                      onChange={(nouvelleValeur) => reglerReactivationSujet(competence.id, nouvelleValeur)}
                      libelle={`Réactiver ${competence.nom} dans le menu Exercice`}
                    />
                  </div>
                )
              })}
            </div>
          </SectionRepliable>
        )}
      </SectionRepliable>

      {/* ───── Fiches d'exercices à imprimer ───── */}
      <SectionRepliable
        titre="Fiches d’exercices à imprimer"
        description="Touche un sujet pour choisir une fiche à télécharger ou imprimer."
        ouverte={Boolean(sectionsOuvertes.fiches)}
        onBasculer={() => basculerSection('fiches')}
      >
        <button
          type="button"
          onClick={() => setFichesDe(fichesMelange)}
          className="flex items-center gap-3 rounded-3xl bg-creme px-4 text-left"
          style={{ minHeight: 60 }}
        >
          <span
            className="flex shrink-0 items-center justify-center rounded-xl bg-lilas"
            style={{ width: 36, height: 36, boxShadow: '0 3px 0 #BBA8EA' }}
            aria-hidden="true"
          >
            <Livre taille={20} />
          </span>
          <span className="text-[16px] font-black">Tous les sujets mélangés</span>
        </button>
        <div className="mt-2 flex flex-col gap-2">
          {matiere.listeCompetences.map((competence) => (
            <button
              key={competence.id}
              type="button"
              onClick={() => setFichesDe(competence)}
              aria-label={`Fiches d’exercices — ${competence.nom}`}
              className="flex items-center gap-3 rounded-3xl bg-creme px-4 text-left"
              style={{ minHeight: 56 }}
            >
              <span
                className="flex shrink-0 items-center justify-center rounded-lg bg-lilas"
                style={{ width: 30, height: 30, boxShadow: '0 2px 0 #BBA8EA' }}
                aria-hidden="true"
              >
                <Livre taille={16} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-black leading-tight">{competence.nom}</span>
                <span className="block truncate text-[12px] font-extrabold text-doux">
                  {competence.description}
                </span>
              </span>
            </button>
          ))}
        </div>
      </SectionRepliable>

      {/* ───── Réinitialisation ───── */}
      <section className="carte flex flex-col gap-3 p-5">
        <div className="flex flex-col gap-0.5">
          <Legende>Réinitialisation</Legende>
          <span className="text-[12px] font-extrabold text-doux">
            Efface pièces, médailles et objets pour repartir de zéro.
          </span>
        </div>
        <button type="button" className="bouton-corail w-full" onClick={() => setConfirmeReset(true)}>
          Effacer toute la partie
        </button>
      </section>

      {/* ───── Contact ───── */}
      <section className="carte flex flex-col gap-3 p-5">
        <div className="flex flex-col gap-0.5">
          <Legende>Une question, un problème ?</Legende>
          <span className="text-[12px] font-extrabold text-doux">
            Pour toute demande, problème ou modification de l’application, envoie un mail.
          </span>
        </div>
        <a
          href="mailto:andres.gomesiglesias@gmail.com"
          className="bouton-secondaire w-full text-center"
        >
          Envoyer un mail
        </a>
      </section>

      {/* ───── Modales ───── */}
      <Modale
        ouverte={Boolean(actionPersonnage)}
        onFermer={() => setActionPersonnage(null)}
        titre={
          actionPersonnage === 'charger'
            ? 'Charger un personnage'
            : actionPersonnage === 'modifier'
              ? 'Modifier le nom du personnage'
              : 'Créer un nouveau personnage'
        }
      >
        <p className="mb-4 text-[14px] font-extrabold leading-snug text-doux">
          {actionPersonnage === 'charger' &&
            'Tape le nom et le prénom d’un personnage déjà créé dans la classe pour reprendre sa partie sur cet appareil.'}
          {actionPersonnage === 'modifier' &&
            'Le personnage actif garde ses pièces, médailles et objets, seul son nom change.'}
          {actionPersonnage === 'creer' &&
            'Un personnage neuf est créé sur cet appareil, avec pièces, médailles et objets à zéro. La partie du personnage actif sera remplacée.'}
        </p>
        <div className="mb-4 flex items-center gap-2">
          <input
            type="text"
            value={brouillonNom}
            onChange={(e) => {
              setBrouillonNom(e.target.value)
              setErreurPersonnage(null)
            }}
            className="champ flex-1"
            maxLength={20}
            placeholder="Nom"
            aria-label="Nom de l’enfant"
          />
          <input
            type="text"
            value={brouillonPrenom}
            onChange={(e) => {
              setBrouillonPrenom(e.target.value)
              setErreurPersonnage(null)
            }}
            className="champ flex-1"
            maxLength={20}
            placeholder="Prénom"
            aria-label="Prénom de l’enfant"
          />
        </div>
        {erreurPersonnage && (
          <p className="mb-4 text-[14px] font-extrabold leading-snug text-corail-fonce">{erreurPersonnage}</p>
        )}
        <div className="flex flex-col gap-2.5">
          <button type="button" className="bouton-secondaire w-full" onClick={() => setActionPersonnage(null)}>
            Annuler
          </button>
          <button
            type="button"
            className="bouton-principal w-full"
            disabled={validationEnCours || brouillonNom.trim() === '' || brouillonPrenom.trim() === ''}
            onClick={async () => {
              const nom = brouillonNom.trim()
              const prenom = brouillonPrenom.trim()
              setValidationEnCours(true)
              const trouve = await trouverCamarade(nom, prenom, donnees.deviceId)
              setValidationEnCours(false)

              if (actionPersonnage === 'charger') {
                if (!trouve) {
                  setErreurPersonnage(`Aucun personnage ne s’appelle ${prenom} ${nom} dans la classe.`)
                  return
                }
                reprendrePersonnageCamarade(trouve)
                setActionPersonnage(null)
                aller('accueil')
                return
              }

              if (actionPersonnage === 'modifier') {
                if (trouve) {
                  setErreurPersonnage(`${prenom} ${nom} existe déjà dans la classe. Utilise plutôt « Charger ».`)
                  return
                }
                renommerPersonnageActuel(nom, prenom)
                setActionPersonnage(null)
                setNotification(`Nom mis à jour : te voilà ${prenom} ${nom} !`)
                return
              }

              // actionPersonnage === 'creer'
              if (trouve) {
                setErreurPersonnage(`${prenom} ${nom} existe déjà dans la classe. Utilise plutôt « Charger ».`)
                return
              }
              setValidationEnCours(true)
              const creation = await creerNouveauPersonnage(nom, prenom)
              setValidationEnCours(false)
              if (creation?.ok === false) {
                setErreurPersonnage('Impossible de créer le personnage pour l’instant. Vérifie la connexion internet et réessaie.')
                return
              }
              setActionPersonnage(null)
              aller('accueil')
            }}
          >
            {actionPersonnage === 'charger' ? 'Charger' : actionPersonnage === 'modifier' ? 'Modifier' : 'Créer'}
          </button>
        </div>
      </Modale>

      <Modale
        ouverte={Boolean(archiveASupprimer)}
        onFermer={() => setArchiveASupprimer(null)}
        titre="Supprimer définitivement ce personnage ?"
      >
        <p className="mb-5 text-[17px] font-extrabold leading-snug text-doux">
          Sa partie (pièces, médailles, objets) sera perdue pour toujours, sans possibilité de la reprendre.
        </p>
        <div className="flex flex-col gap-2.5">
          <button type="button" className="bouton-secondaire w-full" onClick={() => setArchiveASupprimer(null)}>
            Annuler
          </button>
          <button
            type="button"
            className="bouton-corail w-full"
            onClick={() => {
              supprimerArchivePersonnage(archiveASupprimer)
              setArchiveASupprimer(null)
            }}
          >
            Oui, supprimer
          </button>
        </div>
      </Modale>

      <Modale ouverte={confirmeReset} onFermer={() => setConfirmeReset(false)} titre="Effacer toute la partie ?">
        <p className="mb-5 text-[17px] font-extrabold leading-snug text-doux">
          Les pièces, les médailles et les objets seront perdus. Pense à exporter la partie avant, si tu veux la garder.
        </p>
        <div className="flex flex-col gap-2.5">
          <button type="button" className="bouton-secondaire w-full" onClick={() => setConfirmeReset(false)}>
            Annuler
          </button>
          <button
            type="button"
            className="bouton-corail w-full"
            onClick={() => {
              reinitialiser()
              setConfirmeReset(false)
            }}
          >
            Oui, tout effacer
          </button>
        </div>
      </Modale>

      <Fiches
        ouverte={Boolean(fichesDe)}
        onFermer={() => setFichesDe(null)}
        competence={fichesDe}
        onChoisir={(niveau) => {
          // La fiche s'ouvre en plein écran : on referme la fenêtre de choix.
          const competence = fichesDe
          setFichesDe(null)
          ouvrirFiche(competence, niveau)
        }}
      />
    </Page>
  )
}

/**
 * Les erreurs de l'enfant groupées par sujet, pour que le parent voie où elle a du mal.
 * Sujets triés du plus en difficulté (le plus d'erreurs) au moins en difficulté,
 * et les étiquettes d'erreurs de chaque sujet triées de la plus fréquente à la moins fréquente.
 */
function erreursParSujet(erreurs, matiere, combienParSujet = 3) {
  const sujets = Object.entries(erreurs)
    .map(([idCompetence, parEtiquette]) => {
      const total = Object.values(parEtiquette).reduce((somme, nombre) => somme + nombre, 0)
      const listeErreurs = Object.entries(parEtiquette)
        .map(([etiquette, nombre]) => ({ etiquette, nombre }))
        .sort((a, b) => b.nombre - a.nombre)
        .slice(0, combienParSujet)
      return {
        id: idCompetence,
        nom: matiere.competences[idCompetence]?.nom ?? idCompetence,
        total,
        erreurs: listeErreurs,
      }
    })
    .filter((sujet) => sujet.total > 0)
  return sujets.sort((a, b) => b.total - a.total)
}

function formaterDate(iso) {
  const [a, m, j] = iso.split('-')
  return `${j}.${m}.${a}`
}

/** Date + heure lisibles à partir d'un horodatage ISO complet (ex. date d'archivage). */
function formaterDateHeure(iso) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  const jj = String(date.getDate()).padStart(2, '0')
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  const hh = String(date.getHours()).padStart(2, '0')
  const min = String(date.getMinutes()).padStart(2, '0')
  return `${jj}.${mm}.${date.getFullYear()} à ${hh}:${min}`
}

