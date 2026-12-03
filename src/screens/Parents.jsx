import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useStore, MATIERES, devoirsTries } from '../state/store.js'
import { Page, EnTete, Legende, Modale, SectionRepliable, Interrupteur } from '../components/Ui.jsx'
import { Livre } from '../components/Icones.jsx'
import Fiches from '../components/Fiches.jsx'
import { MELANGE } from '../data/fiches.js'
import { tauxReussite } from '../engine/adaptatif.js'
import { trouverCamarade } from '../services/classe.js'

/** Pseudo-compétence passée aux fiches pour le lot « tous sujets mélangés ». */
const FICHES_MELANGE = { id: MELANGE, nom: 'Tous les sujets' }

export default function Parents() {
  const donnees = useStore((e) => e.donnees)
  const aller = useStore((e) => e.aller)
  const reprendrePersonnageCamarade = useStore((e) => e.reprendrePersonnageCamarade)
  const creerNouveauPersonnage = useStore((e) => e.creerNouveauPersonnage)
  const archives = useStore((e) => e.archives)
  const restaurerArchive = useStore((e) => e.restaurerArchive)
  const supprimerArchivePersonnage = useStore((e) => e.supprimerArchivePersonnage)
  const reglerSujetExercice = useStore((e) => e.reglerSujetExercice)
  const reinitialiser = useStore((e) => e.reinitialiser)
  const ouvrirFiche = useStore((e) => e.ouvrirFiche)
  const matiere = MATIERES[useStore((e) => e.matiereActive)]
  const sujetsMasques = donnees.reglages.sujetsExerciceMasques ?? []

  const [confirmeReset, setConfirmeReset] = useState(false)
  // Brouillon local du nom et du prénom : on ne les enregistre qu'après vérification.
  const [brouillonNom, setBrouillonNom] = useState(donnees.profil.nom)
  const [brouillonPrenom, setBrouillonPrenom] = useState(donnees.profil.prenom)
  const [validationEnCours, setValidationEnCours] = useState(false)
  // Nom + prénom tapés qui ne correspondent à aucun camarade existant : avant de
  // créer un nouveau personnage (et de perdre la progression actuelle), on demande
  // confirmation (null = pas de confirmation en attente).
  const [nouveauAConfirmer, setNouveauAConfirmer] = useState(null)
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
      <section className="carte flex flex-col gap-2 p-5">
        <div className="flex flex-col gap-0.5">
          <Legende>Nom et prénom de l’enfant</Legende>
          <span className="text-[12px] font-extrabold text-doux">
            Utilisés partout dans l’app, et pour retrouver le bon profil si l’enfant change de tablette.
          </span>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={brouillonNom}
            onChange={(e) => setBrouillonNom(e.target.value)}
            className="champ flex-1"
            maxLength={20}
            placeholder="Nom"
            aria-label="Nom de l’enfant"
          />
          <input
            type="text"
            value={brouillonPrenom}
            onChange={(e) => setBrouillonPrenom(e.target.value)}
            className="champ flex-1"
            maxLength={20}
            placeholder="Prénom"
            aria-label="Prénom de l’enfant"
          />
        </div>
        <button
          type="button"
          className="bouton-principal w-full"
          disabled={
            validationEnCours ||
            brouillonNom.trim() === '' ||
            brouillonPrenom.trim() === '' ||
            (brouillonNom.trim().toLowerCase() === donnees.profil.nom.toLowerCase() &&
              brouillonPrenom.trim().toLowerCase() === donnees.profil.prenom.toLowerCase())
          }
          onClick={async () => {
            const nom = brouillonNom.trim()
            const prenom = brouillonPrenom.trim()
            setValidationEnCours(true)
            const trouve = await trouverCamarade(nom, prenom, donnees.deviceId)
            setValidationEnCours(false)
            if (trouve) {
              // Un camarade du même nom existe déjà : on reprend directement son
              // personnage, en un seul geste (pas de fenêtre de confirmation).
              reprendrePersonnageCamarade(trouve)
              setBrouillonNom(trouve.nom)
              setBrouillonPrenom(trouve.prenom)
              setNotification(`Changement effectué : te voilà ${trouve.prenom} ${trouve.nom} !`)
              return
            }
            // Aucun profil existant à ce nom : on ne renomme pas le personnage actuel
            // par-dessus sa progression, on demande d'abord s'il faut en créer un neuf.
            setNouveauAConfirmer({ nom, prenom })
          }}
        >
          Changer de personnage
        </button>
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

      {/* ───── Tableau de progression (pour le parent) ───── */}
      <SectionRepliable
        titre="Progression de l’enfant"
        description="Le niveau réel par sujet ; l’enfant ne voit que ses étoiles, qui ne baissent jamais."
        ouverte={Boolean(sectionsOuvertes.progression)}
        onBasculer={() => basculerSection('progression')}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[15px]">
            <thead>
              <tr className="text-[13px] font-extrabold uppercase tracking-wide text-doux">
                <th className="pb-2 pr-2 font-extrabold">Compétence</th>
                <th className="pb-2 pr-2 font-extrabold">Réussite</th>
                <th className="pb-2 font-extrabold">Niveau</th>
              </tr>
            </thead>
            <tbody>
              {matiere.listeCompetences.map((competence) => {
                const fiche = donnees.maitrise[competence.id]
                const taux = tauxReussite(fiche)
                return (
                  <tr key={competence.id} className="border-t border-sable">
                    <td className="py-2 pr-2 font-extrabold">{competence.nomCourt}</td>
                    <td className="py-2 pr-2 font-black">{taux === null ? '—' : `${taux} %`}</td>
                    <td className="py-2 font-black">
                      {fiche ? (
                        <span className="flex items-center gap-1.5">
                          {fiche.niveau}
                          {fiche.meilleurNiveau > fiche.niveau && (
                            <span className="text-[13px] font-extrabold text-doux">
                              (max {fiche.meilleurNiveau})
                            </span>
                          )}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Erreurs fréquentes */}
        {Object.keys(donnees.erreurs).length > 0 && (
          <div className="flex flex-col gap-1.5">
            <Legende>Erreurs fréquentes</Legende>
            {erreursFrequentes(donnees.erreurs).map((e) => (
              <div key={e.etiquette} className="text-[15px] font-extrabold leading-snug">
                {e.etiquette} <span className="text-doux">— {e.nombre} fois</span>
              </div>
            ))}
          </div>
        )}
      </SectionRepliable>

      {/* ───── Menu Exercice ───── */}
      <SectionRepliable
        titre="Menu Exercice"
        description="Désactive un sujet pour le retirer du menu Exercice de l’enfant."
        ouverte={Boolean(sectionsOuvertes.menuExercice)}
        onBasculer={() => basculerSection('menuExercice')}
      >
        <div className="flex flex-col gap-2">
          {matiere.listeCompetences.map((competence) => {
            const visible = !sujetsMasques.includes(competence.id)
            return (
              <div
                key={competence.id}
                className="flex items-center gap-3 rounded-3xl bg-creme px-4"
                style={{ minHeight: 56 }}
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-black leading-tight">{competence.nom}</span>
                  <span className="block truncate text-[12px] font-extrabold text-doux">
                    {competence.description}
                  </span>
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
          onClick={() => setFichesDe(FICHES_MELANGE)}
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
        ouverte={Boolean(nouveauAConfirmer)}
        onFermer={() => setNouveauAConfirmer(null)}
        titre="Le personnage n’existe pas, veux-tu le créer ?"
      >
        <p className="mb-5 text-[17px] font-extrabold leading-snug text-doux">
          Aucun personnage ne s’appelle {nouveauAConfirmer?.prenom} {nouveauAConfirmer?.nom} dans la classe. Un
          nouveau personnage sera créé sur cet appareil, avec pièces, médailles et objets à zéro. La partie du
          personnage actuel sera définitivement remplacée.
        </p>
        <div className="flex flex-col gap-2.5">
          <button type="button" className="bouton-secondaire w-full" onClick={() => setNouveauAConfirmer(null)}>
            Annuler
          </button>
          <button
            type="button"
            className="bouton-principal w-full"
            onClick={() => {
              const { nom, prenom } = nouveauAConfirmer
              creerNouveauPersonnage(nom, prenom)
              setNotification(`Nouveau personnage créé : bienvenue ${prenom} ${nom} !`)
              setNouveauAConfirmer(null)
            }}
          >
            Oui, créer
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
        onChoisir={(niveauChoisi) => {
          // La fiche s'ouvre en plein écran : on referme la fenêtre de choix.
          const competence = fichesDe
          setFichesDe(null)
          ouvrirFiche(competence, niveauChoisi)
        }}
      />
    </Page>
  )
}

/** Les erreurs les plus fréquentes, toutes compétences confondues. */
function erreursFrequentes(erreurs, combien = 4) {
  const toutes = []
  for (const parCompetence of Object.values(erreurs)) {
    for (const [etiquette, nombre] of Object.entries(parCompetence)) {
      const existante = toutes.find((e) => e.etiquette === etiquette)
      if (existante) existante.nombre += nombre
      else toutes.push({ etiquette, nombre })
    }
  }
  return toutes.sort((a, b) => b.nombre - a.nombre).slice(0, combien)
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

