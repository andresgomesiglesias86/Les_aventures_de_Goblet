import { useState } from 'react'
import { motion } from 'framer-motion'
import { Piece, Coeur, MedaillePetite, Retour, Fermer, Etoile, RepereMedaille, PastilleMedaille } from './Icones.jsx'
import { useStore } from '../state/store.js'
import Changelog from './Changelog.jsx'

// Injectées par Vite au build (voir vite.config.js) : date et numéro de version du
// déploiement en cours, donc à jour à chaque push sur main sans intervention manuelle.
const DERNIERE_MISE_A_JOUR = typeof __DERNIERE_MISE_A_JOUR__ !== 'undefined' ? __DERNIERE_MISE_A_JOUR__ : '—'
const VERSION = typeof __VERSION__ !== 'undefined' ? __VERSION__ : 'v0.0.0'

/**
 * Cadre de page. Mobile-first : une colonne centrée qui s'élargit sur tablette et PC
 * sans jamais dépasser une largeur lisible.
 */
export function Page({ children, fond = 'bg-creme', large = false }) {
  const aller = useStore((e) => e.aller)
  const [changelogOuvert, setChangelogOuvert] = useState(false)
  return (
    <div className={`min-h-[100dvh] ${fond}`}>
      <div
        className={`mx-auto flex min-h-[100dvh] w-full flex-col gap-4 px-4 pb-6 pt-5 sm:px-6 ${
          large ? 'max-w-5xl' : 'max-w-xl'
        }`}
      >
        {children}
        <button
          type="button"
          onClick={() => setChangelogOuvert(true)}
          className="pt-2 text-center text-[11px] font-extrabold text-doux/70 underline decoration-dotted underline-offset-2"
        >
          © {new Date().getFullYear()} Andres Gomes Iglesias · {VERSION} · Dernière mise à jour :{' '}
          {DERNIERE_MISE_A_JOUR}
        </button>
        <button
          type="button"
          onClick={() => aller('admin-connexion')}
          className="text-center text-[10px] font-extrabold text-doux/40"
        >
          Administrateur
        </button>
      </div>
      <Changelog ouverte={changelogOuvert} onFermer={() => setChangelogOuvert(false)} />
    </div>
  )
}

/** En-tête avec un bouton de retour, un titre et un contenu à droite. */
export function EnTete({ onRetour, titre, surTitre, droite, libelleRetour = 'Retour' }) {
  return (
    <header className="flex items-center gap-3">
      {onRetour && (
        <button type="button" onClick={onRetour} className="rond" aria-label={libelleRetour}>
          <Retour />
        </button>
      )}
      <div className="min-w-0 flex-1">
        {surTitre && <div className="text-sm font-extrabold text-doux">{surTitre}</div>}
        {titre && <h1 className="truncate text-[22px] font-black leading-tight">{titre}</h1>}
      </div>
      {droite}
    </header>
  )
}

/** Pastille blanche des compteurs : une icône et une valeur. */
function Pastille({ libelle, icone, valeur }) {
  return (
    <div className="pastille" aria-label={libelle}>
      {icone}
      <span>{valeur}</span>
    </div>
  )
}

/** Compteur de pièces. */
export function CompteurPieces({ pieces }) {
  return <Pastille libelle={`${pieces} pièces`} icone={<Piece />} valeur={pieces} />
}

/** Compteur de médailles, toutes confondues. */
export function CompteurMedailles({ medailles }) {
  return <Pastille libelle={`${medailles} médailles`} icone={<MedaillePetite />} valeur={medailles} />
}

/** Compteur détaillé : une pastille par médaille demandée (par défaut or, argent, bronze). */
export function CompteurMedaillesParType({ parType, types = ['or', 'argent', 'bronze'] }) {
  return (
    <div className="flex gap-2">
      {types.map((type) => (
        <Pastille
          key={type}
          libelle={`${parType[type]} médailles ${type}`}
          icone={<PastilleMedaille type={type} taille={20} />}
          valeur={parType[type]}
        />
      ))}
    </div>
  )
}

/** Compteur de cœurs reçus des camarades. */
export function CompteurCoeurs({ coeurs }) {
  return <Pastille libelle={`${coeurs} cœurs reçus`} icone={<Coeur taille={20} />} valeur={coeurs} />
}

/**
 * Niveau global (expérience cumulée, voir `config/economie.js`), avec une
 * mini barre de progression vers le niveau suivant.
 */
export function CompteurNiveau({ niveau, xpDansNiveau, xpPourMonter }) {
  const ratio = xpPourMonter > 0 ? Math.max(0, Math.min(1, xpDansNiveau / xpPourMonter)) : 0
  return (
    <div
      className="flex items-center gap-1 rounded-full bg-white px-2.5 font-black"
      style={{ height: 48, fontSize: 19, boxShadow: '0 4px 0 rgba(58, 46, 57, 0.08)' }}
      aria-label={`Niveau ${niveau}`}
    >
      <Etoile taille={18} />
      <div className="flex flex-col items-start gap-0.5">
        <span className="text-[15px] leading-none">{niveau}</span>
        <div className="h-1 w-6 overflow-hidden rounded-full bg-craie">
          <div className="h-full rounded-full bg-or" style={{ width: `${ratio * 100}%` }} />
        </div>
      </div>
    </div>
  )
}

/** Bulle de dialogue de Goblet. */
export function Bulle({ children, className = '', style, ...reste }) {
  return (
    <div
      className={`rounded-[22px] rounded-bl-[6px] bg-white px-4 py-3.5 text-[22px] font-black leading-tight ${className}`}
      style={{ boxShadow: '0 4px 0 rgba(58,46,57,0.08)', ...style }}
      {...reste}
    >
      {children}
    </div>
  )
}

/** Rangée de 0 à 5 étoiles : le meilleur niveau atteint sur une compétence. */
export function Etoiles({ nombre, taille = 22, total = 5 }) {
  return (
    <div className="flex gap-0.5" role="img" aria-label={`${nombre} étoiles sur ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <Etoile key={i} taille={taille} pleine={i < nombre} />
      ))}
    </div>
  )
}

/**
 * Jauge de score avec les trois repères de médaille.
 * `ratio` : 0 à 1.
 */
/**
 * Dégradé de la jauge : corail avant le bronze, puis la couleur de chaque
 * médaille jusqu'au palier suivant. Les bornes sont exprimées en pourcentage
 * de la largeur TOTALE de la jauge (`backgroundSize` est figé plus bas), pour
 * que les couleurs restent alignées sur les médailles quand la barre grandit.
 */
/**
 * Largeur du calque coloré, exprimée en % de la fenêtre qui le découvre.
 * La fenêtre fait `pourcent` % du rail ; pour que le calque couvre le rail
 * entier, il lui faut 100 / pourcent fois cette largeur.
 */
function largeurRelative(pourcent) {
  if (pourcent <= 0) return 100
  return (100 / pourcent) * 100
}

function degradeMedailles(seuils) {
  const bronze = seuils.bronze * 100
  const argent = seuils.argent * 100
  const or = seuils.or * 100
  return (
    'linear-gradient(90deg,' +
    ` #F2655F 0%, #F2655F ${bronze}%,` +
    ` #D68A4F ${bronze}%, #D68A4F ${argent}%,` +
    ` #C9D1D9 ${argent}%, #C9D1D9 ${or}%,` +
    ` #F2B632 ${or}%, #F2B632 100%)`
  )
}

const PALIERS = ['bronze', 'argent', 'or']

export function JaugeScore({ ratio, seuils = { bronze: 0.4, argent: 0.65, or: 0.85 }, anime = false }) {
  const borne = Math.max(0, Math.min(1, ratio))
  const pourcent = borne * 100
  const gagnees = PALIERS.filter((nom) => borne >= seuils[nom])
  const resume = gagnees.length > 0 ? `, médaille ${gagnees.at(-1)} atteinte` : ''

  return (
    <div className="relative h-11" role="img" aria-label={`Score : ${Math.round(pourcent)} %${resume}`}>
      <div className="absolute inset-x-0 top-[21px] h-[18px] overflow-hidden rounded-full bg-sable">
        {/* Une fenêtre qui s'élargit découvre un dégradé figé à la largeur du
            rail : chaque couleur reste ainsi sous sa médaille. */}
        <motion.div
          className="h-full overflow-hidden rounded-full"
          initial={anime ? { width: 0 } : false}
          animate={{ width: `${pourcent}%` }}
          transition={{ duration: anime ? 1.1 : 0.6, ease: 'easeOut' }}
        >
          <div
            className="h-full"
            style={{ width: `${largeurRelative(pourcent)}%`, background: degradeMedailles(seuils) }}
          />
        </motion.div>
      </div>
      {PALIERS.map((nom) => {
        const atteinte = borne >= seuils[nom]
        return (
          <motion.span
            key={nom}
            className="absolute top-0 -translate-x-1/2"
            style={{ left: `${seuils[nom] * 100}%` }}
            // La médaille tressaute au moment où le palier est franchi.
            animate={atteinte ? { scale: [1, 1.25, 1] } : { scale: 1 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
          >
            <RepereMedaille type={nom} taille={26} atteinte={atteinte} />
          </motion.span>
        )
      })}
    </div>
  )
}

/** Barre de progression simple (questions d'un niveau). */
export function BarreQuestions({ total, index, statuts = [] }) {
  return (
    <div className="flex gap-1.5" aria-hidden="true">
      {Array.from({ length: total }, (_, i) => {
        const statut = statuts[i]
        const couleur =
          statut === 'premier'
            ? 'bg-vert'
            : statut === 'deuxieme' || statut === 'indice'
              ? 'bg-or'
              : statut === 'ratee'
                ? 'bg-corail'
                : i === index
                  ? 'bg-or'
                  : 'bg-sable'
        return <span key={i} className={`h-2.5 flex-1 rounded-full ${couleur}`} />
      })}
    </div>
  )
}

/** Fenêtre modale centrée. */
export function Modale({ ouverte, onFermer, titre, children, libelleFermer = 'Fermer' }) {
  if (!ouverte) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-encre/40 p-4 sm:items-center">
      <motion.div
        role="dialog"
        aria-modal="true"
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="max-h-[88dvh] w-full max-w-xl overflow-y-auto rounded-4xl bg-creme p-5"
      >
        <div className="mb-4 flex items-start gap-3">
          <h2 className="flex-1 text-[23px] font-black leading-tight">{titre}</h2>
          <button type="button" onClick={onFermer} className="rond" aria-label={libelleFermer}>
            <Fermer />
          </button>
        </div>
        {children}
      </motion.div>
    </div>
  )
}

/** Confettis de réussite, en SVG, sans son. */
export function Confettis({ nombre = 28 }) {
  const couleurs = ['#F2655F', '#F2B632', '#BDEBD6', '#DCCFF7', '#CFE9FA', '#FFE49A']
  const morceaux = Array.from({ length: nombre }, (_, i) => ({
    gauche: (i * 97) % 100,
    retard: (i % 7) * 0.08,
    couleur: couleurs[i % couleurs.length],
    rotation: (i * 53) % 360,
    taille: 8 + (i % 4) * 3,
  }))

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {morceaux.map((m, i) => (
        <motion.span
          key={i}
          className="absolute rounded-sm"
          style={{
            left: `${m.gauche}%`,
            top: -20,
            width: m.taille,
            height: m.taille * 0.6,
            background: m.couleur,
          }}
          initial={{ y: -20, opacity: 0, rotate: m.rotation }}
          animate={{ y: ['0vh', '105vh'], opacity: [0, 1, 1, 0], rotate: m.rotation + 420 }}
          transition={{ duration: 2.4, delay: m.retard, ease: 'easeIn' }}
        />
      ))}
    </div>
  )
}

/**
 * Grande tuile carrée de l'accueil.
 * `desactivee` grise la tuile et affiche une mention à la place du badge.
 */
export function Tuile({ icone, libelle, fond, ombre, badge, onClick, desactivee = false, mention }) {
  return (
    <button
      type="button"
      onClick={desactivee ? undefined : onClick}
      disabled={desactivee}
      aria-label={desactivee && mention ? `${libelle} — ${mention}` : undefined}
      className={`tuile relative flex aspect-square flex-col items-center justify-center gap-2.5 rounded-4xl ${
        desactivee ? 'cursor-not-allowed' : 'transition-transform active:translate-y-1'
      }`}
      style={
        desactivee
          ? { background: '#EFE7DC', boxShadow: '0 6px 0 #E0D5C6' }
          : { background: fond, boxShadow: `0 6px 0 ${ombre}` }
      }
    >
      {badge && !desactivee && (
        <span className="absolute right-3 top-3 flex h-[30px] items-center rounded-full bg-corail-fonce px-2.5 text-base font-black text-white">
          {badge}
        </span>
      )}
      <span className={desactivee ? 'opacity-40 grayscale' : undefined}>{icone}</span>
      {/* Les libellés courts gardent leur 23 px ; les plus longs (« Devoir et test »)
          passent en 19 px et peuvent revenir à la ligne sans déborder de la tuile. */}
      <span
        className={`px-2 text-center leading-tight font-black ${
          libelle.length > 9 ? 'text-[19px]' : 'text-[23px]'
        } ${desactivee ? 'text-doux' : ''}`}
      >
        {libelle}
      </span>
      {mention && <span className="text-[14px] font-extrabold text-doux">{mention}</span>}
    </button>
  )
}

/** Petit libellé de section. */
export function Legende({ children }) {
  return <div className="text-[15px] font-extrabold text-doux">{children}</div>
}

/**
 * Section de carte repliable : un en-tête sur lequel on tape pour
 * dérouler/masquer le contenu. Utilisée sur l'écran Parents, qui compte
 * beaucoup de sections et où tout déplier d'un coup serait trop long.
 */
export function SectionRepliable({ titre, description, ouverte, onBasculer, children }) {
  return (
    <section className="carte flex flex-col gap-3 p-5">
      <button
        type="button"
        onClick={onBasculer}
        aria-expanded={ouverte}
        className="flex items-center justify-between gap-2 text-left"
      >
        <span className="flex flex-col gap-0.5">
          <Legende>{titre}</Legende>
          {description && <span className="text-[12px] font-extrabold text-doux">{description}</span>}
        </span>
        <span
          className="shrink-0 text-[20px] font-black text-doux transition-transform"
          style={{ transform: ouverte ? 'rotate(90deg)' : 'none' }}
          aria-hidden="true"
        >
          ›
        </span>
      </button>
      {ouverte && children}
    </section>
  )
}

/** Interrupteur on/off, pour les réglages du parent (ex. afficher/masquer un sujet). */
export function Interrupteur({ actif, onChange, libelle, disabled = false }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={actif}
      aria-label={libelle}
      aria-disabled={disabled}
      disabled={disabled}
      onClick={() => onChange(!actif)}
      className={`relative shrink-0 rounded-full transition-colors ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
      style={{ width: 48, height: 28, background: actif ? '#2B7A45' : '#E3D6C6' }}
    >
      <span
        className="absolute top-1 rounded-full bg-white transition-transform"
        style={{ width: 20, height: 20, left: 4, transform: actif ? 'translateX(20px)' : 'none' }}
      />
    </button>
  )
}
