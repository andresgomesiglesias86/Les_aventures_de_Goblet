/**
 * Dessine un fond d'écran de la bannière d'accueil, dans un viewBox large
 * 0 0 350 190 (même proportions que la scène d'accueil qu'il remplace).
 * Sert à la fois pour la grande bannière et pour les vignettes de la boutique
 * (passer `vignette` réduit le viewBox à un carré pour les mêmes dessins).
 */
// Carré 80×80 à cadrer sur le sujet principal de chaque paysage pour la
// vignette de la boutique : chaque composition place son sujet à un endroit
// différent (en bas, à droite, au centre), un simple recadrage centré sur le
// viewBox entier ratait donc le sujet pour la plupart des formes.
const FOCUS_VIGNETTE = {
  chateau: '95 60 160 160',
  fusee: '110 10 130 130',
  'parc-attractions': '15 25 150 150',
  piscine: '95 75 160 160',
  plage: '195 10 160 160',
}

export default function FondEcran({ objet, vignette = false }) {
  const { principale: p, secondaire: s } = objet.couleurs ?? {}
  const viewBoxVignette = FOCUS_VIGNETTE[objet.forme] ?? '95 15 160 160'

  return (
    <svg
      viewBox={vignette ? viewBoxVignette : '0 0 350 190'}
      preserveAspectRatio={vignette ? 'xMidYMid slice' : 'xMidYMax slice'}
      className={vignette ? 'h-full w-full' : 'absolute inset-0 h-full w-full'}
      role="img"
      aria-label={objet.nom}
    >
      {dessin(objet.forme, p, s)}
    </svg>
  )
}

function dessin(forme, p, s) {
  switch (forme) {
    case 'chateau':
      return (
        <g>
          <rect width="350" height="190" fill={p} />
          <circle cx="290" cy="40" r="22" fill={s} opacity="0.9" />
          <g fill="#FFFFFF" opacity="0.8">
            <circle cx="60" cy="30" r="2" />
            <circle cx="120" cy="50" r="2" />
            <circle cx="200" cy="24" r="2" />
            <circle cx="240" cy="60" r="2" />
            <circle cx="40" cy="70" r="2" />
          </g>
          <ellipse cx="175" cy="190" rx="200" ry="40" fill="#3A2E39" opacity="0.5" />
          <g fill="#2B2340">
            <rect x="110" y="110" width="130" height="70" />
            <rect x="100" y="90" width="22" height="90" />
            <rect x="228" y="90" width="22" height="90" />
            <rect x="160" y="70" width="30" height="110" />
            <path d="M100 90 L111 72 L122 90 Z" />
            <path d="M228 90 L239 72 L250 90 Z" />
            <path d="M160 70 L175 50 L190 70 Z" />
          </g>
          <g fill={s}>
            <rect x="170" y="130" width="10" height="20" rx="2" />
            <rect x="113" y="130" width="8" height="8" rx="1" />
            <rect x="229" y="130" width="8" height="8" rx="1" />
          </g>
        </g>
      )

    case 'fusee':
      return (
        <g>
          <rect width="350" height="190" fill={p} />
          <g fill="#FFFFFF">
            <circle cx="50" cy="30" r="1.6" />
            <circle cx="90" cy="60" r="1.6" />
            <circle cx="140" cy="20" r="1.6" />
            <circle cx="200" cy="45" r="1.6" />
            <circle cx="260" cy="25" r="1.6" />
            <circle cx="300" cy="55" r="1.6" />
            <circle cx="320" cy="15" r="1.6" />
          </g>
          <ellipse cx="175" cy="190" rx="200" ry="40" fill="#1E1730" opacity="0.6" />
          <g transform="translate(175, 95) rotate(0)">
            <path d="M-26 70 Q-26 -40 0 -70 Q26 -40 26 70 Z" fill="#FFFFFF" />
            <path d="M-26 70 Q-26 -40 0 -70 Q26 -40 26 70 Z" fill={s} opacity="0.25" />
            <circle cx="0" cy="-10" r="14" fill={s} />
            <path d="M-26 40 L-50 75 L-22 60 Z" fill={s} />
            <path d="M26 40 L50 75 L22 60 Z" fill={s} />
            <path d="M-14 70 H14 L8 96 Q0 104 -8 96 Z" fill="#F2655F" />
          </g>
        </g>
      )

    case 'parc-attractions':
      return (
        <g>
          <rect width="350" height="190" fill="#CFE9FA" />
          <ellipse cx="175" cy="190" rx="200" ry="40" fill="#BFE3A8" />
          {/* Grande roue */}
          <circle cx="90" cy="95" r="55" fill="none" stroke={p} strokeWidth="6" />
          <circle cx="90" cy="95" r="8" fill={p} />
          {[0, 60, 120, 180, 240, 300].map((deg) => {
            const rad = (deg * Math.PI) / 180
            const x = 90 + 55 * Math.cos(rad)
            const y = 95 + 55 * Math.sin(rad)
            return <circle key={deg} cx={x} cy={y} r="7" fill={s} />
          })}
          <rect x="86" y="148" width="8" height="30" fill="#8A5A3B" />
          {/* Manège */}
          <g transform="translate(250, 150)">
            <path d="M-55 0 L0 -55 L55 0 Z" fill={s} />
            <rect x="-6" y="-55" width="12" height="55" fill="#8A5A3B" />
            <path d="M0 -40 L-30 -8 M0 -40 L30 -8 M0 -40 L0 0" stroke="#FFFFFF" strokeWidth="2" />
            <circle cx="-30" cy="-8" r="6" fill={p} />
            <circle cx="30" cy="-8" r="6" fill={p} />
            <circle cx="0" cy="0" r="6" fill={p} />
          </g>
        </g>
      )

    case 'piscine':
      return (
        <g>
          <rect width="350" height="190" fill="#CFE9FA" />
          <ellipse cx="175" cy="200" rx="220" ry="45" fill="#FFE49A" />
          <rect x="30" y="110" width="290" height="55" rx="18" fill={p} />
          <rect x="44" y="122" width="262" height="30" rx="12" fill="#AFE0F5" />
          {[0, 1, 2, 3].map((i) => (
            <path
              key={i}
              d={`M${70 + i * 65} 130 Q${85 + i * 65} 138 ${100 + i * 65} 130`}
              stroke="#FFFFFF"
              strokeWidth="3"
              fill="none"
              opacity="0.7"
            />
          ))}
          <g>
            <rect x="26" y="96" width="10" height="34" rx="4" fill="#8A5A3B" />
            <rect x="314" y="96" width="10" height="34" rx="4" fill="#8A5A3B" />
          </g>
          <circle cx="60" cy="40" r="18" fill={s} />
          <circle cx="280" cy="34" r="12" fill={s} opacity="0.8" />
        </g>
      )

    case 'plage':
      return (
        <g>
          <rect width="350" height="110" fill="#CFE9FA" />
          <circle cx="280" cy="40" r="26" fill={p} />
          <rect y="110" width="350" height="80" fill={s} />
          <ellipse cx="175" cy="112" rx="200" ry="12" fill="#FFE49A" />
          <path d="M40 150 Q80 140 120 150 T200 150 T280 150" stroke="#6FA8DC" strokeWidth="4" fill="none" opacity="0.5" />
          <g transform="translate(260, 160)">
            <rect x="-4" y="-40" width="8" height="40" fill="#8A5A3B" />
            <path d="M0 -40 C-30 -40 -30 -10 0 -16 C30 -10 30 -40 0 -40 Z" fill="#2B7A45" />
          </g>
          <g fill="#FFFFFF">
            <ellipse cx="60" cy="140" rx="24" ry="8" />
            <ellipse cx="90" cy="134" rx="18" ry="6" />
          </g>
        </g>
      )

    default:
      return <rect width="350" height="190" fill={p ?? '#CFE9FA'} />
  }
}
