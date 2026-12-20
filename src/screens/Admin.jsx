import { useEffect, useState } from 'react'
import { useStore, MATIERES } from '../state/store.js'
import { Page, EnTete, SectionRepliable, Legende, Modale, Interrupteur } from '../components/Ui.jsx'
import {
  chargerTousLesPersonnages,
  modifierPersonnageAdmin,
  supprimerPersonnageAdmin,
  chargerSujetsDesactivesGlobalement,
  enregistrerSujetsDesactivesGlobalement,
  chargerDecorNoel,
  enregistrerDecorNoel,
  CLASSES,
} from '../services/classe.js'
import { chargerLogs, viderLogs } from '../services/logs.js'
import { competencesDesDevoirsParDefaut } from '../storage/index.js'
import { SectionFixe, LigneListe, ActionsPersonnage, ModaleConfirmation } from './Partages.jsx'
import { formaterDateHeure } from './formats.js'

/** Compteurs d'un élève que l'administrateur peut corriger à la main. */
const COMPTEURS_ELEVE = [
  ['pieces', 'Pièces'],
  ['medailles', 'Médailles'],
  ['coeursRecus', 'Cœurs reçus'],
]

const TYPES_LOG = [
  { id: '', nom: 'Tous' },
  { id: 'erreur', nom: 'Erreurs' },
  { id: 'coeur_envoye', nom: 'Cœurs envoyés' },
  { id: 'pieces_envoyees', nom: 'Dons de pièces' },
]

export default function Admin() {
  const aller = useStore((e) => e.aller)
  const toutesLesCompetences = Object.values(MATIERES).flatMap((m) => m.listeCompetences)

  const [sectionsOuvertes, setSectionsOuvertes] = useState({ eleves: true })
  const basculerSection = (cle) =>
    setSectionsOuvertes((actuelles) => ({ ...actuelles, [cle]: !actuelles[cle] }))

  // ───────────────────────── Élèves ─────────────────────────
  const [personnages, setPersonnages] = useState(null) // null = en cours de chargement
  const [eleveEnEdition, setEleveEnEdition] = useState(null) // { deviceId, prenom, nom, pieces, medailles, coeursRecus }
  const [eleveASupprimer, setEleveASupprimer] = useState(null)

  const rechargerEleves = async () => {
    const resultat = await chargerTousLesPersonnages()
    setPersonnages(resultat.ok ? resultat.personnages : [])
  }

  useEffect(() => {
    rechargerEleves()
  }, [])

  // ───────────────────────── Logs ─────────────────────────
  const [logs, setLogs] = useState(null)
  const [filtreType, setFiltreType] = useState('')
  const [rechercheLog, setRechercheLog] = useState('')

  const rechargerLogs = async (type) => {
    const resultat = await chargerLogs({ type: type || undefined })
    setLogs(resultat.ok ? resultat.logs : [])
  }

  useEffect(() => {
    rechargerLogs(filtreType)
  }, [filtreType])

  const logsFiltres = (logs ?? []).filter((ligne) => {
    if (!rechercheLog.trim()) return true
    const recherche = rechercheLog.trim().toLowerCase()
    return (
      ligne.message.toLowerCase().includes(recherche) ||
      ligne.device_id?.toLowerCase().includes(recherche) ||
      JSON.stringify(ligne.details ?? {}).toLowerCase().includes(recherche)
    )
  })

  // ───────────────────────── Sujets archivés globalement ─────────────────────────
  // Un sujet archivé sort du menu Exercice et de l'exercice journalier pour
  // toute la classe (voir `competencesAuProgramme` dans state/store.js), mais
  // reste accessible via un devoir/test en cours qui l'utilise encore : tant
  // qu'un devoir par défaut (voir storage/schema.js) le couvre, il reste listé
  // dans le sous-menu ci-dessous plutôt que de disparaître sans trace.
  const [sujetsArchives, setSujetsArchives] = useState([])
  const [chargementSujets, setChargementSujets] = useState(true)
  const competencesDevoirs = competencesDesDevoirsParDefaut()

  useEffect(() => {
    chargerSujetsDesactivesGlobalement().then((resultat) => {
      if (resultat.ok) setSujetsArchives(resultat.sujets)
      setChargementSujets(false)
    })
  }, [])

  const enregistrerArchives = async (suivants) => {
    setSujetsArchives(suivants)
    await enregistrerSujetsDesactivesGlobalement(suivants)
  }
  const archiverSujet = (idCompetence) => enregistrerArchives([...sujetsArchives, idCompetence])
  const reactiverSujet = (idCompetence) => enregistrerArchives(sujetsArchives.filter((id) => id !== idCompetence))

  const sujetsActifs = toutesLesCompetences.filter((c) => !sujetsArchives.includes(c.id))
  // Le sous-menu reste accessible pour tout sujet archivé (sinon aucun moyen
  // de le réactiver depuis l'écran) ; seule la mention « encore utilisé par
  // un devoir » dépend d'un devoir par défaut qui le couvre encore.
  const sujetsArchivesAffiches = toutesLesCompetences.filter((c) => sujetsArchives.includes(c.id))

  // ───────────────────────── Décoration de Noël ─────────────────────────
  // Réglage global : sapin, guirlandes et tenue de Père Noël offerte pour
  // toute la classe. Appliqué aussi tout de suite sur cet appareil.
  const appliquerDecorNoel = useStore((e) => e.appliquerDecorNoel)
  const [decorNoel, setDecorNoel] = useState(null) // null = chargement
  const [erreurDecorNoel, setErreurDecorNoel] = useState(false)

  useEffect(() => {
    chargerDecorNoel().then((resultat) => {
      if (resultat.ok) setDecorNoel(resultat.actif)
      else setErreurDecorNoel(true)
    })
  }, [])

  const basculerDecorNoel = async (actif) => {
    const precedent = decorNoel
    setDecorNoel(actif)
    setErreurDecorNoel(false)
    const resultat = await enregistrerDecorNoel(actif)
    if (resultat.ok) {
      appliquerDecorNoel(actif)
    } else {
      setDecorNoel(precedent)
      setErreurDecorNoel(true)
    }
  }

  // ───────────────────────── Vider le cache ─────────────────────────
  const [cacheVide, setCacheVide] = useState(false)

  const viderLeCache = async () => {
    if ('caches' in window) {
      const noms = await caches.keys()
      await Promise.all(noms.map((nom) => caches.delete(nom)))
    }
    if ('serviceWorker' in navigator) {
      const enregistrements = await navigator.serviceWorker.getRegistrations()
      await Promise.all(enregistrements.map((inscription) => inscription.unregister()))
    }
    setCacheVide(true)
    setTimeout(() => window.location.reload(), 800)
  }

  return (
    <Page large>
      <EnTete onRetour={() => aller('accueil')} titre="Administrateur" libelleRetour="Retour à l'accueil" />

      {/* ───── Élèves ───── */}
      <SectionRepliable
        titre="Élèves"
        description="Liste de la classe : modifier ou supprimer un personnage."
        ouverte={Boolean(sectionsOuvertes.eleves)}
        onBasculer={() => basculerSection('eleves')}
      >
        {personnages === null ? (
          <p className="text-[14px] font-extrabold text-doux">Chargement…</p>
        ) : personnages.length === 0 ? (
          <p className="text-[14px] font-extrabold text-doux">Aucun élève dans la classe.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {personnages.map((eleve) => (
              <LigneListe
                key={eleve.deviceId}
                className="flex items-center gap-3 rounded-3xl bg-creme px-4 py-2.5"
                nom={
                  <>
                    {eleve.prenom} {eleve.nom}
                  </>
                }
                detail={
                  <>
                    {CLASSES.find((c) => c.id === eleve.classeId)?.nom ?? eleve.classeId} · {eleve.pieces} pièces ·{' '}
                    {eleve.medailles} médailles · {eleve.coeursRecus} cœurs · niveau {eleve.niveau}
                  </>
                }
              >
                <ActionsPersonnage
                  libelle="Modifier"
                  onAction={() => setEleveEnEdition({ ...eleve })}
                  onSupprimer={() => setEleveASupprimer(eleve)}
                  libelleSupprimer={`Supprimer ${eleve.prenom} ${eleve.nom}`}
                />
              </LigneListe>
            ))}
          </div>
        )}
      </SectionRepliable>

      {/* ───── Logs ───── */}
      <SectionRepliable
        titre="Journal"
        description="Erreurs techniques et envois de cœurs/pièces entre élèves."
        ouverte={Boolean(sectionsOuvertes.logs)}
        onBasculer={() => basculerSection('logs')}
      >
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            {TYPES_LOG.map((type) => (
              <button
                key={type.id}
                type="button"
                onClick={() => setFiltreType(type.id)}
                className={`rounded-full px-3 py-1.5 text-[13px] font-extrabold ${
                  filtreType === type.id ? 'bg-encre text-white' : 'bg-creme text-doux'
                }`}
              >
                {type.nom}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={rechercheLog}
            onChange={(e) => setRechercheLog(e.target.value)}
            className="champ"
            placeholder="Rechercher (message, appareil…)"
            aria-label="Rechercher dans le journal"
          />
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-extrabold text-doux">{logsFiltres.length} entrée(s)</span>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => rechargerLogs(filtreType)}
                className="text-[13px] font-extrabold text-doux underline"
              >
                Actualiser
              </button>
              <button
                type="button"
                onClick={async () => {
                  await viderLogs()
                  rechargerLogs(filtreType)
                }}
                className="text-[13px] font-extrabold text-corail"
              >
                Vider le journal
              </button>
            </div>
          </div>
          {logs === null ? (
            <p className="text-[14px] font-extrabold text-doux">Chargement…</p>
          ) : logsFiltres.length === 0 ? (
            <p className="text-[14px] font-extrabold text-doux">Rien à afficher.</p>
          ) : (
            <div className="flex max-h-[420px] flex-col gap-2 overflow-y-auto">
              {logsFiltres.map((ligne) => (
                <div key={ligne.id} className="flex flex-col gap-1 rounded-2xl bg-creme p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-black ${
                        ligne.type === 'erreur'
                          ? 'bg-corail text-white'
                          : ligne.type === 'coeur_envoye'
                            ? 'bg-menthe'
                            : 'bg-jaune'
                      }`}
                    >
                      {TYPES_LOG.find((t) => t.id === ligne.type)?.nom ?? ligne.type}
                    </span>
                    <span className="shrink-0 text-[11px] font-extrabold text-doux">
                      {formaterDateHeure(ligne.cree_le)}
                    </span>
                  </div>
                  <span className="text-[14px] font-extrabold leading-snug">{ligne.message}</span>
                  {ligne.device_id && (
                    <span className="truncate text-[11px] font-extrabold text-doux">
                      Appareil : {ligne.device_id}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </SectionRepliable>

      {/* ───── Configuration des sujets ───── */}
      <SectionRepliable
        titre="Configuration des sujets"
        description="Archive un sujet pour le retirer du menu Exercice de toute la classe."
        ouverte={Boolean(sectionsOuvertes.sujets)}
        onBasculer={() => basculerSection('sujets')}
      >
        {chargementSujets ? (
          <p className="text-[14px] font-extrabold text-doux">Chargement…</p>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              {sujetsActifs.map((competence) => (
                <LigneListe
                  key={competence.id}
                  className="flex items-center gap-3 rounded-3xl bg-creme px-4"
                  style={{ minHeight: 56 }}
                  nom={competence.nom}
                  detail={competence.description}
                >
                  <button
                    type="button"
                    className="bouton-secondaire shrink-0 px-3 py-2 text-[13px]"
                    onClick={() => archiverSujet(competence.id)}
                  >
                    Archiver
                  </button>
                </LigneListe>
              ))}
            </div>

            {sujetsArchivesAffiches.length > 0 && (
              <SectionRepliable
                titre="Sujets archivés"
                description="Retirés du menu Exercice ; ceux encore couverts par un test ou devoir restent accessibles via celui-ci."
                ouverte={Boolean(sectionsOuvertes.sujetsArchives)}
                onBasculer={() => basculerSection('sujetsArchives')}
              >
                <div className="flex flex-col gap-2">
                  {sujetsArchivesAffiches.map((competence) => (
                    <LigneListe
                      key={competence.id}
                      className="flex items-center gap-3 rounded-3xl bg-sable/40 px-4"
                      style={{ minHeight: 56 }}
                      nom={competence.nom}
                      detail={
                        competencesDevoirs.includes(competence.id)
                          ? 'Encore utilisé par un test/devoir en cours'
                          : competence.description
                      }
                    >
                      <button
                        type="button"
                        className="bouton-secondaire shrink-0 px-3 py-2 text-[13px]"
                        onClick={() => reactiverSujet(competence.id)}
                      >
                        Réactiver
                      </button>
                    </LigneListe>
                  ))}
                </div>
              </SectionRepliable>
            )}
          </div>
        )}
      </SectionRepliable>

      {/* ───── Décoration de Noël ───── */}
      <section className="carte flex flex-col gap-3 p-5">
        <div className="flex items-center gap-3">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <Legende>Décoration de Noël</Legende>
            <span className="text-[12px] font-extrabold text-doux">
              Pour toute la classe : un sapin à la place de l’arbre, des guirlandes, et une tenue de Père Noël
              offerte à chaque élève (qui la garde ensuite).
            </span>
          </div>
          <Interrupteur
            actif={Boolean(decorNoel)}
            disabled={decorNoel === null}
            onChange={basculerDecorNoel}
            libelle="Activer la décoration de Noël pour toute la classe"
          />
        </div>
        {erreurDecorNoel && (
          <p className="text-[13px] font-extrabold text-corail-fonce">
            Réglage impossible à lire ou à enregistrer : vérifie la connexion, et que la colonne « decor_noel » existe
            (rejoue supabase/schema.sql).
          </p>
        )}
      </section>

      {/* ───── Cache ───── */}
      <SectionFixe
        titre="Cache de l’application"
        description="Force le rechargement des derniers fichiers déployés sur cet appareil."
      >
        <button type="button" className="bouton-secondaire w-full" onClick={viderLeCache} disabled={cacheVide}>
          {cacheVide ? 'Cache vidé, rechargement…' : 'Vider le cache'}
        </button>
      </SectionFixe>

      {/* ───── Modale modification élève ───── */}
      <Modale
        ouverte={Boolean(eleveEnEdition)}
        onFermer={() => setEleveEnEdition(null)}
        titre="Modifier l’élève"
      >
        {eleveEnEdition && (
          <div className="flex flex-col gap-3">
            <div className="flex gap-2">
              {[
                ['prenom', 'Prénom'],
                ['nom', 'Nom'],
              ].map(([champ, libelle]) => (
                <input
                  key={champ}
                  type="text"
                  value={eleveEnEdition[champ]}
                  onChange={(e) => setEleveEnEdition({ ...eleveEnEdition, [champ]: e.target.value })}
                  className="champ flex-1"
                  placeholder={libelle}
                  aria-label={libelle}
                />
              ))}
            </div>
            <label className="flex flex-col gap-1 text-[13px] font-extrabold text-doux">
              Classe
              <select
                value={eleveEnEdition.classeId}
                onChange={(e) => setEleveEnEdition({ ...eleveEnEdition, classeId: e.target.value })}
                className="champ"
              >
                {CLASSES.map((classe) => (
                  <option key={classe.id} value={classe.id}>
                    {classe.nom}
                  </option>
                ))}
              </select>
            </label>
            {COMPTEURS_ELEVE.map(([champ, libelle]) => (
              <label key={champ} className="flex flex-col gap-1 text-[13px] font-extrabold text-doux">
                {libelle}
                <input
                  type="number"
                  value={eleveEnEdition[champ]}
                  onChange={(e) => setEleveEnEdition({ ...eleveEnEdition, [champ]: Number(e.target.value) })}
                  className="champ"
                />
              </label>
            ))}
            <div className="flex flex-col gap-2.5">
              <button type="button" className="bouton-secondaire w-full" onClick={() => setEleveEnEdition(null)}>
                Annuler
              </button>
              <button
                type="button"
                className="bouton-principal w-full"
                onClick={async () => {
                  await modifierPersonnageAdmin(eleveEnEdition.deviceId, {
                    prenom: eleveEnEdition.prenom,
                    nom: eleveEnEdition.nom,
                    pieces: eleveEnEdition.pieces,
                    medailles: eleveEnEdition.medailles,
                    coeursRecus: eleveEnEdition.coeursRecus,
                    classeId: eleveEnEdition.classeId,
                  })
                  setEleveEnEdition(null)
                  rechargerEleves()
                }}
              >
                Enregistrer
              </button>
            </div>
          </div>
        )}
      </Modale>

      {/* ───── Modale suppression élève ───── */}
      <ModaleConfirmation
        ouverte={Boolean(eleveASupprimer)}
        onFermer={() => setEleveASupprimer(null)}
        titre="Supprimer définitivement cet élève ?"
        texte={
          <>
            {eleveASupprimer?.prenom} {eleveASupprimer?.nom} disparaîtra de la galerie de classe. Si l’app est
            encore ouverte sur son appareil, elle devra se reconnecter.
          </>
        }
        confirmer="Oui, supprimer"
        onConfirmer={async () => {
          await supprimerPersonnageAdmin(eleveASupprimer.deviceId)
          setEleveASupprimer(null)
          rechargerEleves()
        }}
      />
    </Page>
  )
}
