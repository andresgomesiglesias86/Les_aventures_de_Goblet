import { useEffect } from 'react'
import { useStore, MATIERES, compterMedaillesTotal, prochainDevoir, exerciceJournalierDisponible } from '../state/store.js'
import { progressionNiveau } from '../config/economie.js'
import Goblet from '../components/Goblet.jsx'
import FondEcran from '../components/FondEcran.jsx'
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

export default function Accueil() {
  const donnees = useStore((e) => e.donnees)
  const matiereActive = useStore((e) => e.matiereActive)
  const aller = useStore((e) => e.aller)
  const choisirMatiere = useStore((e) => e.choisirMatiere)
  const synchroniserPersonnageMaintenant = useStore((e) => e.synchroniserPersonnageMaintenant)
  const demarrerExerciceJournalier = useStore((e) => e.demarrerExerciceJournalier)

  // L'accueil remonte à chaque retour dessus (voir `key={ecran}` dans App.jsx) :
  // on en profite pour relire les pièces/cœurs reçus pendant qu'on jouait sur un
  // autre écran, sans attendre un rechargement complet de la page (App.jsx ne le
  // fait qu'une fois, au tout premier chargement).
  useEffect(() => {
    synchroniserPersonnageMaintenant()
  }, [synchroniserPersonnageMaintenant])

  const medailles = compterMedaillesTotal(donnees)
  const { niveau, xpDansNiveau, xpPourMonter } = progressionNiveau(donnees.xp ?? 0)
  const prochain = prochainDevoir(donnees)
  const badgeDevoir = prochain && prochain.jours >= 0 ? `J-${prochain.jours}` : null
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
            <ellipse cx="120" cy="215" rx="240" ry="70" fill="#BFE3A8" />
            <ellipse cx="330" cy="205" rx="120" ry="50" fill="#A9D893" />
            <g>
              <rect x="306" y="120" width="8" height="30" rx="3" fill="#A8774F" />
              <circle cx="310" cy="112" r="20" fill="#86C77A" />
            </g>
            <g fill="#F7A8A8">
              <circle cx="190" cy="168" r="4" />
              <circle cx="226" cy="176" r="4" />
            </g>
            <g fill="#FFE49A">
              <circle cx="30" cy="172" r="4" />
            </g>
          </svg>
        )}

        <div className="absolute bottom-1 left-2">
          <Goblet taille={118} equipes={donnees.objets.equipes} sexe={donnees.reglages.sexe} />
        </div>

        <div className="pointer-events-none absolute left-2 top-2">
          <CompteurNiveau niveau={niveau} xpDansNiveau={xpDansNiveau} xpPourMonter={xpPourMonter} />
        </div>

        <Bulle
          className="absolute left-[42%] top-1/2 max-w-[48%] -translate-y-1/2 px-2.5 py-1.5 leading-snug sm:top-6 sm:translate-y-0 sm:px-4 sm:py-3.5"
          style={{ fontSize: 'clamp(10px, 3.2vw, 16px)' }}
        >
          Salut {donnees.profil.prenom}, je m’appelle Goblet&nbsp;! On joue ensemble&nbsp;?
        </Bulle>
      </button>

      {/* Sélecteur de matière */}
      <div className="flex flex-col gap-2">
        <Legende>Matière</Legende>
        {/* Trois matières sur une seule ligne : à 390 px, chaque colonne fait ~122 px,
            assez pour « Français » sans rogner la cible tactile de 56 px. */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'maths', nom: 'Maths' },
            { id: 'francais', nom: 'Français' },
            { id: 'autre', nom: 'Autre' },
          ].map((m) => {
            const disponible = Boolean(MATIERES[m.id])
            const active = matiereActive === m.id
            return (
              <button
                key={m.id}
                type="button"
                disabled={!disponible}
                aria-pressed={active}
                onClick={() => choisirMatiere(m.id)}
                className={`rounded-full px-1 text-[17px] font-black leading-none ${
                  active
                    ? 'bg-encre text-white'
                    : disponible
                      ? 'bg-white text-encre'
                      : 'border-2 border-dashed border-craie bg-transparent text-doux'
                }`}
                style={{ minHeight: 56 }}
              >
                {disponible ? (
                  m.nom
                ) : (
                  <span className="flex flex-col items-center gap-0.5 text-[15px] font-extrabold">
                    {m.nom}
                    <span className="text-xs font-bold">bientôt</span>
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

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

      {/* Les 4 tuiles, 2×2 sur tous les formats */}
      <div className="grid grid-cols-2 gap-3.5">
        <Tuile
          icone={<TuileAventure />}
          libelle="Aventure"
          fond="#BDEBD6"
          ombre="#8FD2B4"
          onClick={() => aller('aventures')}
        />
        <Tuile
          icone={<TuileExercice />}
          libelle="Exercice"
          fond="#DCCFF7"
          ombre="#BBA8EA"
          onClick={() => aller('exercice')}
        />
        <Tuile
          icone={<TuileDevoir />}
          libelle="Devoir et test"
          fond="#FFD8BF"
          ombre="#F4B892"
          badge={badgeDevoir}
          onClick={() => aller('devoir')}
        />
        <Tuile
          icone={<TuileClasse />}
          libelle="Classe"
          fond="#FFE49A"
          ombre="#F0CB63"
          onClick={() => aller('classe')}
        />
      </div>
    </Page>
  )
}
