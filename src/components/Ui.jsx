import { motion } from 'framer-motion'
import { Piece, MedaillePetite, Retour, Fermer, Etoile } from './Icones.jsx'

/**
 * Cadre de page. Mobile-first : une colonne centrée qui s'élargit sur tablette et PC
 * sans jamais dépasser une largeur lisible.
 */
export function Page({ children, fond = 'bg-creme', large = false }) {
  return (
    <div className={`min-h-[100dvh] ${fond}`}>
      <div
        className={`mx-auto flex min-h-[100dvh] w-full flex-col gap-4 px-4 pb-6 pt-5 sm:px-6 ${
          large ? 'max-w-5xl' : 'max-w-xl'
        }`}
      >
        {children}
      </div>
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

/** Compteur de pièces. */
export function CompteurPieces({ pieces }) {
  return (
    <div className="pastille" aria-label={`${pieces} pièces`}>
      <Piece />
      <span>{pieces}</span>
    </div>
  )
}

/** Compteur de médailles. */
export function CompteurMedailles({ medailles }) {
  return (
    <div className="pastille" aria-label={`${medailles} médailles`}>
      <MedaillePetite />
      <span>{medailles}</span>
    </div>
  )
}

/** Bulle de dialogue de Globlet. */
export function Bulle({ children, className = '' }) {
  return (
    <div
      className={`rounded-[22px] rounded-bl-[6px] bg-white px-4 py-3.5 text-[22px] font-black leading-tight ${className}`}
      style={{ boxShadow: '0 4px 0 rgba(58,46,57,0.08)' }}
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
export function JaugeScore({ ratio, seuils = { bronze: 0.4, argent: 0.65, or: 0.85 }, anime = false }) {
  const pourcent = Math.max(0, Math.min(1, ratio)) * 100
  return (
    <div className="relative h-10" role="img" aria-label={`Score : ${Math.round(pourcent)} %`}>
      <div className="absolute inset-x-0 top-4 h-[18px] overflow-hidden rounded-full bg-sable">
        <motion.div
          className="h-full rounded-full bg-corail"
          initial={anime ? { width: 0 } : false}
          animate={{ width: `${pourcent}%` }}
          transition={{ duration: anime ? 1.1 : 0.6, ease: 'easeOut' }}
        />
      </div>
      {[
        ['bronze', '#D68A4F'],
        ['argent', '#C9D1D9'],
        ['or', '#F2B632'],
      ].map(([nom, couleur]) => (
        <span
          key={nom}
          className="absolute top-0 box-border h-[22px] w-[22px] -translate-x-1/2 rounded-full border-[3px] border-creme"
          style={{ left: `${seuils[nom] * 100}%`, background: couleur }}
        />
      ))}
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
      className={`relative flex aspect-square flex-col items-center justify-center gap-2.5 rounded-4xl ${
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
      <span className={`text-[23px] font-black ${desactivee ? 'text-doux' : ''}`}>{libelle}</span>
      {desactivee && mention && <span className="text-[14px] font-extrabold text-doux">{mention}</span>}
    </button>
  )
}

/** Petit libellé de section. */
export function Legende({ children }) {
  return <div className="text-[15px] font-extrabold text-doux">{children}</div>
}
