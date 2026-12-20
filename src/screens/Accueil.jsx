import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore, compterMedaillesTotal, devoirsArchivesTries, exerciceJournalierDisponible } from '../state/store.js'
import { progressionNiveau } from '../config/economie.js'
import Goblet from '../components/Goblet.jsx'
import FondEcran from '../components/FondEcran.jsx'
import { GuirlandeLumineuse, NeigeQuiTombe, Sapin } from '../components/DecorNoel.jsx'
import { objetParId } from '../config/boutique.js'
import { Page, CompteurPieces, CompteurMedailles, CompteurCoeurs, CompteurNiveau, Bulle, Tuile, Legende } from '../components/Ui.jsx'
import {
  Parent,
  TuileAventure,
  TuileExercice,
  TuileExerciceJournalier,
  TuileDevoir,
  TuileClasse,
  Plus,
  Coeur,
} from '../components/Icones.jsx'
import MenuAutre from './MenuAutre.jsx'

/** Les quatre grandes tuiles ; « Tests » reçoit en plus son compte à rebours. */
const TUILES = [
  { ecran: 'classe', Icone: TuileClasse, libelle: 'Classe', fond: '#FFE49A', ombre: '#F0CB63' },
  { ecran: 'aventures', Icone: TuileAventure, libelle: 'Aventure', fond: '#BDEBD6', ombre: '#8FD2B4' },
  { ecran: 'exercice', Icone: TuileExercice, libelle: 'Exercice', fond: '#DCCFF7', ombre: '#BBA8EA' },
  { ecran: 'devoir', Icone: TuileDevoir, libelle: 'Tests', fond: '#FFD8BF', ombre: '#F4B892' },
]

export default function Accueil() {
  const donnees = useStore((e) => e.donnees)
  const matiereActive = useStore((e) => e.matiereActive)
  const aller = useStore((e) => e.aller)
  const choisirMatiere = useStore((e) => e.choisirMatiere)
  const synchroniserPersonnageMaintenant = useStore((e) => e.synchroniserPersonnageMaintenant)
  const decorNoel = useStore((e) => e.decorNoel)
  const demarrerExerciceJournalier = useStore((e) => e.demarrerExerciceJournalier)
  const [menuAutreOuvert, setMenuAutreOuvert] = useState(false)

  // L'accueil remonte à chaque retour dessus (voir `key={ecran}` dans App.jsx) :
  // on en profite pour relire les pièces/cœurs reçus pendant qu'on jouait sur un
  // autre écran, sans attendre un rechargement complet de la page (App.jsx ne le
  // fait qu'une fois, au tout premier chargement).
  useEffect(() => {
    synchroniserPersonnageMaintenant()
  }, [synchroniserPersonnageMaintenant])

  const medailles = compterMedaillesTotal(donnees)
  const { niveau, xpDansNiveau, xpPourMonter } = progressionNiveau(donnees.xp ?? 0)
  // Filtré sur la matière en cours : la tuile Tests ne doit annoncer un J-… ou
  // dire « rien de prévu » que pour ce qui concerne la matière affichée.
  const testsAVenir = devoirsArchivesTries(donnees).aVenir.filter((d) => d.matiere === matiereActive)
  const nombreTestsAVenir = testsAVenir.length
  const badgeDevoir = nombreTestsAVenir > 0 ? `J-${testsAVenir[0].jours}` : null
  const mentionDevoir =
    nombreTestsAVenir === 0
      ? 'Rien de prévu'
      : `${nombreTestsAVenir} test${nombreTestsAVenir > 1 ? 's' : ''} prévu${nombreTestsAVenir > 1 ? 's' : ''} ces prochains jours`
  const fondBanniere = objetParId(donnees.objets.equipes.banniere)
  const exerciceJournalierFait = !exerciceJournalierDisponible(donnees)

  return (
    <Page>
      {/* Barre du haut : pièces, médailles, réglages. */}
      <header className="flex items-center justify-between gap-1">
        <div className="flex min-w-0 gap-1">
          <CompteurPieces pieces={donnees.pieces} />
          <CompteurMedailles medailles={medailles} />
          <CompteurCoeurs coeurs={donnees.coeursRecus} />
        </div>
        <button
          type="button"
          onClick={() => aller('parents')}
          className="flex h-14 shrink-0 items-center justify-center gap-1 rounded-full bg-white font-black text-encre"
          style={{
            boxShadow: '0 4px 0 rgba(58, 46, 57, 0.08)',
            paddingInline: 'clamp(8px, 2.6vw, 16px)',
            fontSize: 'clamp(11px, 3.2vw, 15px)',
          }}
        >
          <Parent />
          Parents
        </button>
      </header>

      {/* Scène d'accueil : Goblet devant la prairie par défaut, ou le fond d'écran acheté.
          Cliquable : amène vers la Classe. */}
      <button
        type="button"
        onClick={() => aller('classe')}
        aria-label="Aller à la Classe"
        className="relative h-[190px] w-full overflow-hidden rounded-4xl bg-ciel text-left sm:h-[230px]"
      >
        {fondBanniere ? (
          <FondEcran objet={fondBanniere} />
        ) : (
          <svg
            viewBox="0 0 350 190"
            preserveAspectRatio="xMidYMax slice"
            className="absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <g fill="#FFFFFF">
              <circle cx="250" cy="34" r="14" />
              <circle cx="268" cy="28" r="18" />
              <circle cx="288" cy="36" r="13" />
              <rect x="250" y="34" width="40" height="14" rx="7" />
            </g>
            <g fill="#FFFFFF" opacity="0.8">
              <circle cx="40" cy="30" r="10" />
              <circle cx="54" cy="25" r="13" />
              <circle cx="68" cy="31" r="9" />
            </g>
            {/* Collines enneigées pendant la décoration de Noël */}
            <ellipse cx="120" cy="215" rx="240" ry="70" fill={decorNoel ? '#F4F8FB' : '#BFE3A8'} />
            <ellipse cx="330" cy="205" rx="120" ry="50" fill={decorNoel ? '#E3EDF5' : '#A9D893'} />
            {/* Décoration de Noël (réglage admin) : un sapin décoré remplace l'arbre. */}
            {decorNoel ? (
              <Sapin x={310} y={154} hauteur={96} />
            ) : (
              <g>
                <rect x="306" y="120" width="8" height="30" rx="3" fill="#A8774F" />
                <circle cx="310" cy="112" r="20" fill="#86C77A" />
              </g>
            )}
            {/* Petites fleurs dans l'herbe, cachées sous la neige à Noël */}
            {!decorNoel && (
              <>
                <g fill="#F7A8A8">
                  <circle cx="190" cy="168" r="4" />
                  <circle cx="226" cy="176" r="4" />
                </g>
                <g fill="#FFE49A">
                  <circle cx="30" cy="172" r="4" />
                </g>
              </>
            )}
          </svg>
        )}

        {/* Neige qui tombe et guirlande lumineuse, par-dessus n'importe quel fond. */}
        {decorNoel && <NeigeQuiTombe />}
        {decorNoel && (
          <svg
            viewBox="0 0 350 60"
            preserveAspectRatio="xMidYMin slice"
            className="pointer-events-none absolute inset-x-0 top-0 h-[60px] w-full sm:h-[72px]"
            aria-hidden="true"
          >
            <GuirlandeLumineuse largeur={350} y={-2} festons={5} creux={11} rayon={4} />
          </svg>
        )}

        <div className="absolute bottom-1 left-2">
          <Goblet taille={118} equipes={donnees.objets.equipes} sexe={donnees.reglages.sexe} />
        </div>

        <div className="pointer-events-none absolute left-2 top-2">
          <CompteurNiveau niveau={niveau} xpDansNiveau={xpDansNiveau} xpPourMonter={xpPourMonter} />
        </div>

        <Bulle
          className="absolute left-1/2 top-[62%] max-w-[48%] -translate-x-1/2 -translate-y-1/2 px-2.5 py-1.5 leading-snug sm:top-16 sm:translate-y-0 sm:px-4 sm:py-3.5"
          style={{ fontSize: 'clamp(10px, 3.2vw, 16px)', background: 'rgba(255,255,255,0.3)', boxShadow: 'none' }}
        >
          Salut {donnees.profil.prenom}, je m’appelle Goblet&nbsp;! On joue ensemble&nbsp;?
        </Bulle>
      </button>

      {/* Sélecteur de matière */}
      <div className="flex flex-col gap-2">
        <Legende>Matière</Legende>
        {/* Trois matières sur une seule ligne : à 390 px, chaque colonne fait ~122 px,
            assez pour « Français » sans rogner la cible tactile de 56 px. Chaque
            matière a sa propre couleur (au lieu d'un unique bg-encre) pour que le
            changement se voie d'un coup d'œil ; le fond actif glisse d'un bouton à
            l'autre (layoutId) plutôt que d'apparaître/disparaître sec. */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'maths', nom: 'Maths', couleur: 'bg-ciel', texte: 'text-encre' },
            { id: 'francais', nom: 'Français', couleur: 'bg-corail', texte: 'text-white' },
            { id: 'autre', nom: 'Autre', couleur: 'bg-lilas', texte: 'text-encre' },
          ].map((m) => {
            // « Autre » n'est pas une matière comme Maths/Français (pas
            // d'Aventure) : au lieu de choisir une matière active, il ouvre le
            // menu des sujets d'école (Musique, etc., voir `MenuAutre.jsx`).
            // Un seul bouton est mis en avant à la fois : tant que ce menu est
            // ouvert, la matière active (Maths/Français) reste en mémoire côté
            // store mais n'est plus celle affichée en surbrillance.
            const estAutre = m.id === 'autre'
            const active = estAutre ? menuAutreOuvert : !menuAutreOuvert && matiereActive === m.id
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  if (estAutre) {
                    setMenuAutreOuvert(true)
                  } else {
                    setMenuAutreOuvert(false)
                    choisirMatiere(m.id)
                  }
                }}
                className={`relative overflow-hidden rounded-full px-1 text-[17px] font-black leading-none transition-colors duration-700 ${
                  active ? m.texte : 'bg-white text-encre'
                }`}
                style={{ minHeight: 56 }}
              >
                {active && (
                  <motion.span
                    layoutId="matiere-active-fond"
                    className={`absolute inset-0 ${m.couleur}`}
                    transition={{ type: 'tween', duration: 0.5, ease: 'easeInOut' }}
                  />
                )}
                <span className="relative">{m.nom}</span>
              </button>
            )
          })}
        </div>
      </div>

      {menuAutreOuvert ? (
        <MenuAutre />
      ) : (
        <AnimatePresence mode="popLayout">
          {/* `key={matiereActive}` force Framer Motion à rejouer l'animation
              d'entrée à chaque changement de matière, pour que tout le contenu
              du bas (exercice journalier + grille des 5 tuiles) marque bien le
              coup : il pointe vers Aventure/Exercice/Devoir de la matière qui
              vient d'être choisie. `popLayout` superpose sortie et entrée au
              lieu de les enchaîner, pour un switch plus vif. */}
          <motion.div
            key={matiereActive}
            className="flex flex-col gap-3.5"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ type: 'tween', duration: 0.45, ease: 'easeInOut' }}
          >
            {/* Exercice journalier : 5 questions sur le sujet du jour, un cœur à la clé */}
            <button
              type="button"
              disabled={exerciceJournalierFait}
              onClick={exerciceJournalierFait ? undefined : demarrerExerciceJournalier}
              aria-label={
                exerciceJournalierFait
                  ? 'Exercice journalier — déjà fait aujourd’hui'
                  : 'Commencer l’exercice journalier'
              }
              className={`flex h-20 items-center gap-3 rounded-4xl px-4 ${
                exerciceJournalierFait ? 'cursor-not-allowed' : 'transition-transform active:translate-y-1'
              }`}
              style={
                exerciceJournalierFait
                  ? { background: '#EFE7DC', boxShadow: '0 6px 0 #E0D5C6' }
                  : { background: '#DCCFF7', boxShadow: '0 6px 0 #BBA8EA' }
              }
            >
              <span className={exerciceJournalierFait ? 'opacity-40 grayscale' : undefined}>
                <TuileExerciceJournalier taille={48} />
              </span>
              <span
                className={`flex items-center gap-0.5 ${
                  exerciceJournalierFait ? 'text-doux opacity-40 grayscale' : 'text-encre'
                }`}
              >
                <Plus taille={18} />
                <Coeur taille={22} />
              </span>
              <span className="flex flex-1 flex-col items-start text-left">
                <span className={`text-[19px] font-black ${exerciceJournalierFait ? 'text-doux' : 'text-encre'}`}>
                  Exercice journalier
                </span>
                <span className={`text-[14px] font-extrabold ${exerciceJournalierFait ? 'text-doux' : 'text-encre/70'}`}>
                  {exerciceJournalierFait ? 'Déjà fait aujourd’hui' : '5 questions · gagne un cœur'}
                </span>
              </span>
            </button>

            <div className="grid grid-cols-2 gap-3.5">
              {TUILES.map(({ ecran, Icone, libelle, fond, ombre }) => (
                <Tuile
                  key={ecran}
                  icone={<Icone />}
                  libelle={libelle}
                  fond={fond}
                  ombre={ombre}
                  badge={ecran === 'devoir' ? badgeDevoir : undefined}
                  mention={ecran === 'devoir' ? mentionDevoir : undefined}
                  onClick={() => aller(ecran)}
                />
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      )}
    </Page>
  )
}
