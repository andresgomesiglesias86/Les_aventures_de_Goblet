// Dessins SVG plats des instruments de musique (voir src/subjects/musique/banques.js).
// Un composant par instrument, tous dans un viewBox carré 0 0 100 100 pour être interchangeables.
// Utilisés par Affichage.jsx (type 'instrument') à la place du nom écrit, pour une enfant
// qui ne lit pas encore vite.

export function Tambour({ taille = 140 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 100 100" aria-hidden="true">
      <ellipse cx="50" cy="32" rx="34" ry="14" fill="#FFF8EC" stroke="#3A2E39" strokeWidth="3" />
      <path d="M16 32 V58 A34 14 0 0 0 84 58 V32" fill="#F2655F" stroke="#3A2E39" strokeWidth="3" />
      <path d="M16 32 A34 14 0 0 0 84 32" fill="none" stroke="#3A2E39" strokeWidth="3" />
      <path d="M24 45 L20 60 M76 45 L80 60 M35 53 L33 66 M65 53 L67 66" stroke="#D9A21B" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M58 24 L78 10" stroke="#8A5A33" strokeWidth="4" strokeLinecap="round" />
      <circle cx="78" cy="10" r="4" fill="#8A5A33" />
    </svg>
  )
}

export function Maracas({ taille = 140 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 100 100" aria-hidden="true">
      <g transform="rotate(-18 36 50)">
        <rect x="30" y="50" width="12" height="36" rx="5" fill="#D68A4F" stroke="#3A2E39" strokeWidth="3" />
        <circle cx="36" cy="38" r="20" fill="#F2B632" stroke="#3A2E39" strokeWidth="3" />
        <circle cx="30" cy="32" r="2.5" fill="#3A2E39" />
        <circle cx="42" cy="30" r="2.5" fill="#3A2E39" />
        <circle cx="36" cy="44" r="2.5" fill="#3A2E39" />
      </g>
      <g transform="rotate(18 66 50)">
        <rect x="60" y="50" width="12" height="36" rx="5" fill="#D68A4F" stroke="#3A2E39" strokeWidth="3" />
        <circle cx="66" cy="38" r="20" fill="#F2655F" stroke="#3A2E39" strokeWidth="3" />
        <circle cx="60" cy="32" r="2.5" fill="#3A2E39" />
        <circle cx="72" cy="30" r="2.5" fill="#3A2E39" />
        <circle cx="66" cy="44" r="2.5" fill="#3A2E39" />
      </g>
    </svg>
  )
}

export function Triangle({ taille = 140 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 100 100" aria-hidden="true">
      <path d="M50 14 L82 76 H18 Z" fill="none" stroke="#C9D1D9" strokeWidth="6" strokeLinejoin="round" />
      <path d="M68 76 L82 66" stroke="#8A6FC9" strokeWidth="4" strokeLinecap="round" />
      <circle cx="68" cy="76" r="3" fill="#3A2E39" />
    </svg>
  )
}

export function Cymbales({ taille = 140 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 100 100" aria-hidden="true">
      <ellipse cx="38" cy="46" rx="30" ry="12" fill="#F2B632" stroke="#C97F0E" strokeWidth="3" transform="rotate(-10 38 46)" />
      <ellipse cx="62" cy="54" rx="30" ry="12" fill="#F7D873" stroke="#C97F0E" strokeWidth="3" transform="rotate(10 62 54)" />
      <circle cx="30" cy="42" r="4" fill="#C97F0E" opacity="0.5" />
      <circle cx="70" cy="58" r="4" fill="#C97F0E" opacity="0.5" />
    </svg>
  )
}

export function Batterie({ taille = 140 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 100 100" aria-hidden="true">
      <ellipse cx="50" cy="38" rx="32" ry="12" fill="#CFE9FA" stroke="#3A2E39" strokeWidth="3" />
      <path d="M18 38 V66 A32 12 0 0 0 82 66 V38" fill="#6FA8DC" stroke="#3A2E39" strokeWidth="3" />
      <ellipse cx="22" cy="78" rx="10" ry="8" fill="#F2B632" stroke="#3A2E39" strokeWidth="2.5" />
      <ellipse cx="78" cy="78" rx="10" ry="8" fill="#F2B632" stroke="#3A2E39" strokeWidth="2.5" />
      <path d="M38 20 L28 6 M62 20 L72 6" stroke="#8A5A33" strokeWidth="4" strokeLinecap="round" />
      <circle cx="28" cy="6" r="4" fill="#8A5A33" />
      <circle cx="72" cy="6" r="4" fill="#8A5A33" />
    </svg>
  )
}

export function Xylophone({ taille = 140 }) {
  const barres = [
    { x: 12, h: 42, couleur: '#F2655F' },
    { x: 24, h: 38, couleur: '#F2B632' },
    { x: 36, h: 34, couleur: '#FFE49A' },
    { x: 48, h: 30, couleur: '#BFE3A8' },
    { x: 60, h: 26, couleur: '#BDEBD6' },
    { x: 72, h: 22, couleur: '#CFE9FA' },
    { x: 84, h: 18, couleur: '#DCCFF7' },
  ]
  return (
    <svg width={taille} height={taille} viewBox="0 0 100 100" aria-hidden="true">
      <rect x="6" y="70" width="88" height="10" rx="3" fill="#D68A4F" stroke="#3A2E39" strokeWidth="2.5" />
      {barres.map((b, i) => (
        <rect key={i} x={b.x} y={70 - b.h} width="9" height={b.h} rx="2.5" fill={b.couleur} stroke="#3A2E39" strokeWidth="2" />
      ))}
    </svg>
  )
}

export function Violon({ taille = 140 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 100 100" aria-hidden="true">
      <path d="M48 10 V38" stroke="#3A2E39" strokeWidth="3" strokeLinecap="round" />
      <path d="M48 10 Q40 8 40 16 Q40 22 48 20" fill="#3A2E39" />
      <path
        d="M38 34 Q30 40 32 50 Q24 56 30 66 Q28 76 40 82 Q48 90 58 82 Q70 76 68 66 Q74 56 66 50 Q68 40 60 34 Q54 40 50 40 Q44 40 38 34 Z"
        fill="#D68A4F"
        stroke="#3A2E39"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M50 42 V78" stroke="#3A2E39" strokeWidth="2" opacity="0.6" />
      <ellipse cx="40" cy="56" rx="2.2" ry="5" fill="#3A2E39" transform="rotate(-12 40 56)" />
      <ellipse cx="60" cy="56" rx="2.2" ry="5" fill="#3A2E39" transform="rotate(12 60 56)" />
    </svg>
  )
}

export function Guitare({ taille = 140 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 100 100" aria-hidden="true">
      <rect x="44" y="8" width="8" height="28" rx="2" fill="#8A5A33" stroke="#3A2E39" strokeWidth="2.5" />
      <circle cx="46" cy="13" r="1.6" fill="#F2B632" />
      <circle cx="50" cy="13" r="1.6" fill="#F2B632" />
      <circle cx="46" cy="19" r="1.6" fill="#F2B632" />
      <path
        d="M38 34 Q28 42 32 52 Q22 60 32 72 Q34 88 50 88 Q66 88 68 72 Q78 60 68 52 Q72 42 62 34 Q56 40 50 40 Q44 40 38 34 Z"
        fill="#F2B632"
        stroke="#3A2E39"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <circle cx="50" cy="66" r="11" fill="#3A2E39" />
      <path d="M50 36 V88" stroke="#6B4423" strokeWidth="2" opacity="0.7" />
    </svg>
  )
}

export function Flute({ taille = 140 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 100 100" aria-hidden="true">
      <rect x="10" y="44" width="80" height="12" rx="6" fill="#C9D1D9" stroke="#3A2E39" strokeWidth="3" transform="rotate(-6 50 50)" />
      <circle cx="30" cy="47" r="2.5" fill="#3A2E39" />
      <circle cx="45" cy="45" r="2.5" fill="#3A2E39" />
      <circle cx="60" cy="43" r="2.5" fill="#3A2E39" />
      <circle cx="75" cy="41" r="2.5" fill="#3A2E39" />
    </svg>
  )
}

export function Violoncelle({ taille = 140 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 100 100" aria-hidden="true">
      <path d="M50 6 V22" stroke="#3A2E39" strokeWidth="3" strokeLinecap="round" />
      <path d="M50 6 Q42 4 42 11 Q42 17 50 15" fill="#3A2E39" />
      <path
        d="M36 20 Q26 28 30 40 Q18 48 26 60 Q22 74 38 84 Q46 96 58 84 Q74 74 70 60 Q78 48 66 40 Q70 28 60 20 Q54 27 50 27 Q46 27 36 20 Z"
        fill="#B5702E"
        stroke="#3A2E39"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M50 24 V90" stroke="#3A2E39" strokeWidth="2" opacity="0.6" />
      <ellipse cx="38" cy="46" rx="2.4" ry="6" fill="#3A2E39" transform="rotate(-12 38 46)" />
      <ellipse cx="62" cy="46" rx="2.4" ry="6" fill="#3A2E39" transform="rotate(12 62 46)" />
      <path d="M46 90 L40 98 M54 90 L60 98" stroke="#3A2E39" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

export function Harpe({ taille = 140 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 100 100" aria-hidden="true">
      <path d="M26 16 Q66 10 70 86" fill="none" stroke="#D68A4F" strokeWidth="6" strokeLinecap="round" />
      <path d="M26 16 L24 90" stroke="#D68A4F" strokeWidth="8" strokeLinecap="round" />
      <path d="M24 90 H48" stroke="#8A5A33" strokeWidth="7" strokeLinecap="round" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <line key={i} x1={30 + i * 7} y1={22 + i * 2} x2={26 + i * 3.5} y2="88" stroke="#F2B632" strokeWidth="1.6" />
      ))}
    </svg>
  )
}

export function Ukulele({ taille = 140 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 100 100" aria-hidden="true">
      <rect x="46" y="10" width="8" height="24" rx="2" fill="#D68A4F" stroke="#3A2E39" strokeWidth="2.5" />
      <circle cx="48" cy="15" r="1.5" fill="#FFE49A" />
      <circle cx="52" cy="15" r="1.5" fill="#FFE49A" />
      <path
        d="M40 32 Q30 40 34 50 Q26 58 36 68 Q38 84 50 84 Q62 84 64 68 Q74 58 66 50 Q70 40 60 32 Q55 38 50 38 Q45 38 40 32 Z"
        fill="#FFE49A"
        stroke="#3A2E39"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <circle cx="50" cy="62" r="8" fill="#3A2E39" />
      <path d="M50 34 V84" stroke="#D9A21B" strokeWidth="2" opacity="0.6" />
    </svg>
  )
}

export function GuitareElectrique({ taille = 140 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 100 100" aria-hidden="true">
      <rect x="44" y="6" width="8" height="26" rx="2" fill="#3A2E39" />
      <circle cx="46" cy="11" r="1.6" fill="#F2B632" />
      <circle cx="50" cy="11" r="1.6" fill="#F2B632" />
      <path
        d="M34 30 Q20 34 22 48 Q10 54 20 66 Q18 82 36 80 Q44 92 52 80 Q70 84 70 66 Q82 58 70 48 Q74 34 58 30 Q52 36 46 34 Q40 32 34 30 Z"
        fill="#F2655F"
        stroke="#3A2E39"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <circle cx="46" cy="60" r="9" fill="#3A2E39" />
      <path d="M48 32 V80" stroke="#8A2E2E" strokeWidth="2" opacity="0.6" />
      <circle cx="62" cy="70" r="3" fill="#C9D1D9" stroke="#3A2E39" strokeWidth="1.2" />
    </svg>
  )
}

export function Trompette({ taille = 140 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 100 100" aria-hidden="true">
      <path d="M20 54 Q20 44 30 44 H56 Q56 34 66 34 H70" fill="none" stroke="#F2B632" strokeWidth="8" strokeLinecap="round" />
      <path d="M70 26 L90 20 L92 48 L70 42 Z" fill="#F2B632" stroke="#C97F0E" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="40" y="38" width="6" height="16" rx="2" fill="#C97F0E" />
      <rect x="50" y="38" width="6" height="16" rx="2" fill="#C97F0E" />
      <rect x="60" y="38" width="6" height="16" rx="2" fill="#C97F0E" />
      <path d="M14 54 Q14 60 20 60 H24 Q24 54 20 54 Z" fill="#F2B632" stroke="#C97F0E" strokeWidth="2" />
    </svg>
  )
}

export function Saxophone({ taille = 140 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 100 100" aria-hidden="true">
      <path
        d="M58 10 Q70 10 70 24 Q70 50 54 60 Q38 68 42 82 Q44 92 56 90"
        fill="none"
        stroke="#F2B632"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path d="M50 16 L58 10" stroke="#3A2E39" strokeWidth="5" strokeLinecap="round" />
      <circle cx="58" cy="32" r="2.5" fill="#C97F0E" />
      <circle cx="56" cy="42" r="2.5" fill="#C97F0E" />
      <circle cx="50" cy="52" r="2.5" fill="#C97F0E" />
      <circle cx="44" cy="62" r="2.5" fill="#C97F0E" />
    </svg>
  )
}

export function Clarinette({ taille = 140 }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 100 100" aria-hidden="true">
      <rect x="44" y="10" width="12" height="76" rx="4" fill="#3A2E39" transform="rotate(4 50 48)" />
      <circle cx="48" cy="22" r="2" fill="#C9D1D9" transform="rotate(4 50 48)" />
      <circle cx="49" cy="34" r="2" fill="#C9D1D9" transform="rotate(4 50 48)" />
      <circle cx="50" cy="46" r="2" fill="#C9D1D9" transform="rotate(4 50 48)" />
      <circle cx="51" cy="58" r="2" fill="#C9D1D9" transform="rotate(4 50 48)" />
      <rect x="44" y="82" width="12" height="8" rx="2" fill="#C9D1D9" transform="rotate(4 50 48)" />
    </svg>
  )
}

export function FlutePan({ taille = 140 }) {
  const tuyaux = [
    { x: 16, h: 30 },
    { x: 27, h: 40 },
    { x: 38, h: 50 },
    { x: 49, h: 58 },
    { x: 60, h: 64 },
    { x: 71, h: 68 },
  ]
  return (
    <svg width={taille} height={taille} viewBox="0 0 100 100" aria-hidden="true">
      {tuyaux.map((t, i) => (
        <rect key={i} x={t.x} y={80 - t.h} width="9" height={t.h} rx="3" fill="#D68A4F" stroke="#3A2E39" strokeWidth="2.2" />
      ))}
      <path d="M12 82 H86" stroke="#8A5A33" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

export const INSTRUMENTS_SVG = {
  Tambour,
  Maracas,
  Triangle,
  Cymbales,
  Batterie,
  Xylophone,
  Violon,
  Guitare,
  Flûte: Flute,
  Violoncelle,
  Harpe,
  Ukulélé: Ukulele,
  'Guitare électrique': GuitareElectrique,
  Trompette,
  Saxophone,
  Clarinette,
  'Flûte de Pan': FlutePan,
}
