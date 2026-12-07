// Icônes SVG plates, reprises de src/assets/svg/2-icones.
// Toutes dessinées dans un viewBox carré pour être interchangeables.

export function Piece({ taille = 26 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 26 26" aria-hidden="true">
      <circle cx="13" cy="13" r="11" fill="#F7C948" stroke="#D9A21B" strokeWidth="2" />
      <circle cx="13" cy="13" r="6" fill="none" stroke="#D9A21B" strokeWidth="2" />
    </svg>
  )
}

export function Coeur({ taille = 24 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 21s-7.3-4.6-10-9.3C0.3 8.6 1.6 5 5.2 4.2 7.6 3.6 9.8 4.8 12 7.4 14.2 4.8 16.4 3.6 18.8 4.2 22.4 5 23.7 8.6 22 11.7 19.3 16.4 12 21 12 21Z"
        fill="#F2655F"
        stroke="#C2413B"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Éclair : lancer un défi à un camarade. */
export function Eclair({ taille = 26 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 26 26" aria-hidden="true">
      <circle cx="13" cy="13" r="12" fill="#FFE49A" />
      <path d="M14.5 3 7 15h5l-1.5 8 9-13h-5.5Z" fill="#F2B632" stroke="#C97F0E" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  )
}

/** Petite bulle avec un cœur : envoyer un encouragement pré-écrit. */
export function BulleEncouragement({ taille = 26 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 26 26" aria-hidden="true">
      <circle cx="13" cy="13" r="12" fill="#DCCFF7" />
      <path
        d="M6 8.5a2.5 2.5 0 0 1 2.5-2.5h9a2.5 2.5 0 0 1 2.5 2.5v5a2.5 2.5 0 0 1-2.5 2.5h-6l-3.5 3v-3h-0.5A2.5 2.5 0 0 1 6 13.5Z"
        fill="#FFFFFF"
        stroke="#8A6FC9"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M13 11.6s-2.6-1.6-2.6-3.3c0-0.9 0.7-1.5 1.5-1.5 0.6 0 1 0.3 1.1 0.7 0.1-0.4 0.5-0.7 1.1-0.7 0.8 0 1.5 0.6 1.5 1.5 0 1.7-2.6 3.3-2.6 3.3Z"
        fill="#F2655F"
      />
    </svg>
  )
}

export function MedaillePetite({ taille = 24 }) {
  return (
    <svg width={taille} height={(taille * 28) / 24} viewBox="0 0 24 28" aria-hidden="true">
      <path d="M5 0 H10 L13 9 H8 Z" fill="#6FA8DC" />
      <path d="M19 0 H14 L11 9 H16 Z" fill="#F2655F" />
      <circle cx="12" cy="17" r="9" fill="#F2B632" stroke="#D39A1C" strokeWidth="2" />
    </svg>
  )
}

export function Parent({ taille = 22 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 24 24" fill="#3A2E39" aria-hidden="true">
      <circle cx="9" cy="6" r="3.2" />
      <path d="M3 19.5c0-3.5 2.7-5.8 6-5.8s6 2.3 6 5.8v1H3z" />
      <circle cx="18" cy="9.5" r="2.3" />
      <path d="M13.8 20.5c.2-2.8 2-4.6 4.2-4.6 2.4 0 4.3 1.9 4.3 4.9v.2h-8.4z" />
    </svg>
  )
}

export function Fermer({ taille = 24 }) {
  return (
    <svg
      width={taille}
      height={taille}
      viewBox="0 0 24 24"
      fill="none"
      stroke="#3A2E39"
      strokeWidth="2.8"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M6 6 L18 18 M18 6 L6 18" />
    </svg>
  )
}

export function Retour({ taille = 24 }) {
  return (
    <svg
      width={taille}
      height={taille}
      viewBox="0 0 24 24"
      fill="none"
      stroke="#3A2E39"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M15 5 L8 12 L15 19" />
    </svg>
  )
}

export function Effacer({ taille = 30 }) {
  return (
    <svg
      width={taille}
      height={taille}
      viewBox="0 0 24 24"
      fill="none"
      stroke="#3A2E39"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 5 H20 V19 H9 L3 12 Z" />
      <path d="M12 9 L17 15 M17 9 L12 15" />
    </svg>
  )
}

export function Ampoule({ taille = 28 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 3 a6 6 0 0 0 -3.5 10.9 V16 h7 V13.9 A6 6 0 0 0 12 3 Z"
        fill="#F7C948"
        stroke="#3A2E39"
        strokeWidth="1.8"
      />
      <path d="M9.5 19 h5 M10.5 21.5 h3" stroke="#3A2E39" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export function Cadenas({ taille = 26 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 11 V8 a4 4 0 0 1 8 0 v3" fill="none" stroke="#6B5E68" strokeWidth="2.6" strokeLinecap="round" />
      <rect x="5" y="11" width="14" height="10" rx="3" fill="#CDBFB2" stroke="#6B5E68" strokeWidth="2" />
      <circle cx="12" cy="16" r="1.8" fill="#6B5E68" />
    </svg>
  )
}

export function Plus({ taille = 24 }) {
  return (
    <svg
      width={taille}
      height={taille}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M12 5 V19 M5 12 H19" />
    </svg>
  )
}

export function Modifier({ taille = 22 }) {
  return (
    <svg
      width={taille}
      height={taille}
      viewBox="0 0 24 24"
      fill="none"
      stroke="#3A2E39"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 20 h4 L19 9 a2.5 2.5 0 0 0 -3.5 -3.5 L4.5 16.5 Z" />
    </svg>
  )
}

export function Supprimer({ taille = 22 }) {
  return (
    <svg
      width={taille}
      height={taille}
      viewBox="0 0 24 24"
      fill="none"
      stroke="#C2413B"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 7 h14 M9 7 V4.5 h6 V7 M7 7 l1 13 h8 l1 -13" />
    </svg>
  )
}

export function Boutique({ taille = 30 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 32 32" aria-hidden="true">
      <path d="M5 11 L8 5 H24 L27 11 Z" fill="#F2655F" stroke="#3A2E39" strokeWidth="2" strokeLinejoin="round" />
      <rect x="6" y="11" width="20" height="16" rx="3" fill="#FFF8EC" stroke="#3A2E39" strokeWidth="2" />
      <rect x="12" y="17" width="8" height="10" rx="2" fill="#BDEBD6" stroke="#3A2E39" strokeWidth="1.8" />
    </svg>
  )
}

export function Panier({ taille = 30 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 32 32" aria-hidden="true">
      <path d="M6 12 H26 L23 27 H9 Z" fill="#FFE49A" stroke="#3A2E39" strokeWidth="2" strokeLinejoin="round" />
      <path d="M11 12 L14 5 M21 12 L18 5" stroke="#3A2E39" strokeWidth="2" strokeLinecap="round" />
      <path d="M12 17 V22 M16 17 V22 M20 17 V22" stroke="#3A2E39" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export function Jouer({ taille = 26 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 5 L19 12 L8 19 Z" fill="currentColor" />
    </svg>
  )
}

/**
 * Niveau d'une fiche, en étoiles : ★☆☆ facile, ★★☆ moyen, ★★★ difficile.
 * Lisible d'un coup d'œil, même pour une enfant qui ne lit pas encore vite.
 */
export function EtoilesNiveau({ niveau, taille = 16 }) {
  const noms = { 1: 'Facile', 2: 'Moyen', 3: 'Difficile' }
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={noms[niveau] ?? 'Niveau'}>
      {[1, 2, 3].map((n) => (
        <Etoile key={n} taille={taille} pleine={n <= niveau} />
      ))}
    </span>
  )
}

/** Petit livre : ouvre les fiches d'exercices à imprimer. */
export function Livre({ taille = 28 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 32 32" aria-hidden="true">
      {/* Les deux pages ouvertes, posées sur la reliure centrale */}
      <path
        d="M16 8 Q10 4.5 4 6 V25 Q10 23.5 16 27 Z"
        fill="#FFF8EC"
        stroke="#3A2E39"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M16 8 Q22 4.5 28 6 V25 Q22 23.5 16 27 Z"
        fill="#FFFFFF"
        stroke="#3A2E39"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M16 8 V27" stroke="#3A2E39" strokeWidth="2.2" />
      {/* Quelques lignes d'écriture */}
      <path
        d="M7.5 11 h5.5 M7.5 15 h5.5 M7.5 19 h5.5 M19 11 h5.5 M19 15 h5.5 M19 19 h5.5"
        stroke="#BBA8EA"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  )
}

/** Imprimante : lance l'impression d'une fiche. */
export function Imprimante({ taille = 24 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 9 V3.5 h10 V9" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
      <rect x="3" y="9" width="18" height="8" rx="2.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <path d="M7 14 h10 v6.5 H7 Z" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
    </svg>
  )
}

/** Flèche vers le bas sur un plateau : télécharger en PDF. */
export function Telecharger({ taille = 24 }) {
  return (
    <svg
      width={taille}
      height={taille}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3.5 V14 M7.5 10 L12 14.5 L16.5 10" />
      <path d="M4 17.5 V19.5 a1 1 0 0 0 1 1 h14 a1 1 0 0 0 1 -1 V17.5" />
    </svg>
  )
}

export function Etoile({ taille = 26, pleine = true }) {
  const points = []
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? 11 : 4.8
    const angle = (Math.PI / 5) * i - Math.PI / 2
    points.push(`${(12 + r * Math.cos(angle)).toFixed(2)},${(12 + r * Math.sin(angle)).toFixed(2)}`)
  }
  return (
    <svg width={taille} height={taille} viewBox="0 0 24 24" aria-hidden="true">
      <polygon
        points={points.join(' ')}
        fill={pleine ? '#F2B632' : '#EADFD2'}
        stroke={pleine ? '#D39A1C' : '#DCCFC0'}
        strokeWidth="1.4"
      />
    </svg>
  )
}

// ───────────────────────── Tuiles de l'accueil ─────────────────────────

export function TuileAventure({ taille = 72 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 64 64" aria-hidden="true">
      <path
        d="M8 14 L24 8 L40 14 L56 8 V50 L40 56 L24 50 L8 56 Z"
        fill="#FFF8EC"
        stroke="#3A2E39"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M24 8 V50 M40 14 V56" stroke="#3A2E39" strokeWidth="2.5" />
      <path
        d="M14 44 Q22 30 32 34 T46 22"
        fill="none"
        stroke="#F2655F"
        strokeWidth="3"
        strokeDasharray="1 6"
        strokeLinecap="round"
      />
      <path d="M43 17 L49 23 M49 17 L43 23" stroke="#F2655F" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  )
}

export function TuileExercice({ taille = 72 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 64 64" aria-hidden="true">
      <rect
        x="12"
        y="12"
        width="40"
        height="40"
        rx="11"
        fill="#FFFFFF"
        stroke="#3A2E39"
        strokeWidth="3"
        transform="rotate(-10 32 32)"
      />
      <g fill="#3A2E39" transform="rotate(-10 32 32)">
        <circle cx="22" cy="22" r="4" />
        <circle cx="32" cy="32" r="4" />
        <circle cx="42" cy="42" r="4" />
        <circle cx="42" cy="22" r="4" />
        <circle cx="22" cy="42" r="4" />
      </g>
    </svg>
  )
}

export function TuileDevoir({ taille = 72 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 64 64" aria-hidden="true">
      <rect x="14" y="10" width="36" height="46" rx="8" fill="#FFFFFF" stroke="#3A2E39" strokeWidth="3" />
      <rect x="24" y="6" width="16" height="9" rx="4" fill="#F2B632" stroke="#3A2E39" strokeWidth="2.5" />
      <path
        d="M21 27 l4 4 l7 -8 M21 42 l4 4 l7 -8"
        fill="none"
        stroke="#2B7A45"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M36 28 H44 M36 43 H44" stroke="#3A2E39" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

export function TuileClasse({ taille = 72 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M10 28 L32 12 L54 28" fill="none" stroke="#3A2E39" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      <rect x="14" y="26" width="36" height="28" rx="4" fill="#F2655F" stroke="#3A2E39" strokeWidth="3" />
      <rect x="27" y="38" width="10" height="16" rx="2" fill="#FFF8EC" stroke="#3A2E39" strokeWidth="2.5" />
      <circle cx="32" cy="29" r="4" fill="#F7C948" stroke="#3A2E39" strokeWidth="2" />
      <rect x="18" y="34" width="6" height="6" rx="1.5" fill="#CFE9FA" />
      <rect x="40" y="34" width="6" height="6" rx="1.5" fill="#CFE9FA" />
    </svg>
  )
}

export function TuileMusique({ taille = 72 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M26 14 V42" stroke="#3A2E39" strokeWidth="3" strokeLinecap="round" />
      <path d="M40 10 V38" stroke="#3A2E39" strokeWidth="3" strokeLinecap="round" />
      <path d="M26 14 L40 10 V18 L26 22 Z" fill="#3A2E39" />
      <ellipse cx="21" cy="44" rx="7" ry="6" fill="#F2655F" stroke="#3A2E39" strokeWidth="3" />
      <ellipse cx="35" cy="40" rx="7" ry="6" fill="#F2B632" stroke="#3A2E39" strokeWidth="3" />
    </svg>
  )
}

export function TuileExerciceJournalier({ taille = 72 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 64 64" aria-hidden="true">
      <rect x="12" y="14" width="40" height="38" rx="8" fill="#FFFFFF" stroke="#3A2E39" strokeWidth="3" />
      <path d="M12 24 H52" stroke="#3A2E39" strokeWidth="3" />
      <path d="M22 10 V18 M42 10 V18" stroke="#3A2E39" strokeWidth="3" strokeLinecap="round" />
      <path
        d="M32 29 L34.2 34.2 L40 34.9 L35.6 38.6 L37 44.2 L32 41.2 L27 44.2 L28.4 38.6 L24 34.9 L29.8 34.2 Z"
        fill="#F2B632"
        stroke="#3A2E39"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

// ───────────────────────── Médailles ─────────────────────────

const COULEURS_MEDAILLE = {
  or: { disque: '#F2B632', bord: '#D39A1C', ruban1: '#6FA8DC', ruban2: '#F2655F' },
  argent: { disque: '#C9D1D9', bord: '#A6B0BA', ruban1: '#6FA8DC', ruban2: '#9AA3AD' },
  bronze: { disque: '#D68A4F', bord: '#B06F3A', ruban1: '#BFE3A8', ruban2: '#D68A4F' },
}

export function Medaille({ type = 'or', taille = 64 }) {
  const c = COULEURS_MEDAILLE[type] ?? COULEURS_MEDAILLE.or
  return (
    <svg width={taille} height={(taille * 76) / 64} viewBox="0 0 64 76" aria-hidden="true">
      <path d="M14 0 H26 L34 24 H20 Z" fill={c.ruban1} />
      <path d="M50 0 H38 L30 24 H44 Z" fill={c.ruban2} />
      <circle cx="32" cy="46" r="25" fill={c.disque} stroke={c.bord} strokeWidth="4" />
      <circle cx="32" cy="46" r="17" fill="none" stroke={c.bord} strokeWidth="2.5" opacity="0.6" />
      <polygon
        points={(() => {
          const pts = []
          for (let i = 0; i < 10; i += 1) {
            const r = i % 2 === 0 ? 11 : 5
            const a = (Math.PI / 5) * i - Math.PI / 2
            pts.push(`${(32 + r * Math.cos(a)).toFixed(1)},${(46 + r * Math.sin(a)).toFixed(1)}`)
          }
          return pts.join(' ')
        })()}
        fill="#FFF8EC"
        opacity="0.9"
      />
    </svg>
  )
}

/**
 * Repère de médaille posé sur la jauge de score : un petit ruban surmonté
 * d'un disque étoilé. Tant que le palier n'est pas atteint (`atteinte` faux),
 * la médaille reste en creux — l'enfant voit ce qu'elle vise sans croire l'avoir.
 */
export function RepereMedaille({ type, taille = 26, atteinte = false }) {
  const c = COULEURS_MEDAILLE[type] ?? COULEURS_MEDAILLE.or
  const disque = atteinte ? c.disque : '#EFE7DC'
  const bord = atteinte ? c.bord : '#D8CCBD'
  const etoile = atteinte ? '#FFF8EC' : '#C8BBAA'

  // Étoile à 5 branches centrée sur le disque (cx 14, cy 20, rayon 6,2).
  const branches = []
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? 6.2 : 2.8
    const a = (Math.PI / 5) * i - Math.PI / 2
    branches.push(`${(14 + r * Math.cos(a)).toFixed(1)},${(20 + r * Math.sin(a)).toFixed(1)}`)
  }

  return (
    <svg width={taille} height={(taille * 30) / 28} viewBox="0 0 28 30" aria-hidden="true">
      {/* Les deux pans du ruban, en V */}
      <path d="M5 0 H11 L15 11 H8 Z" fill={atteinte ? c.ruban1 : '#E0D5C6'} />
      <path d="M23 0 H17 L13 11 H20 Z" fill={atteinte ? c.ruban2 : '#D8CCBD'} />
      {/* Le disque, cerclé de crème pour se détacher de la jauge */}
      <circle cx="14" cy="20" r="9.5" fill={disque} stroke="#FFF8EC" strokeWidth="2.5" />
      <circle cx="14" cy="20" r="8.2" fill="none" stroke={bord} strokeWidth="1.6" />
      <polygon points={branches.join(' ')} fill={etoile} />
    </svg>
  )
}

/** Petit disque de médaille, pour la carte de l'aventure. */
export function PastilleMedaille({ type, taille = 22 }) {
  const c = COULEURS_MEDAILLE[type]
  if (!c) return null
  return (
    <svg width={taille} height={taille} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill={c.disque} stroke={c.bord} strokeWidth="2.5" />
    </svg>
  )
}
