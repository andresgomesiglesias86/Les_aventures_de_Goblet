// Formes SVG partagées par les dessins (Goblet, vignettes de boutique, icônes, décors).

/** Points d'une étoile à 5 branches : rayon extérieur `r`, rayon des creux `creux`. */
export function pointsEtoile(cx, cy, r, creux, decimales = 1) {
  return Array.from({ length: 10 }, (_, i) => {
    const rayon = i % 2 === 0 ? r : creux
    const angle = (Math.PI / 5) * i - Math.PI / 2
    return `${(cx + rayon * Math.cos(angle)).toFixed(decimales)},${(cy + rayon * Math.sin(angle)).toFixed(decimales)}`
  }).join(' ')
}

export function Etoile({ cx, cy, r, fill }) {
  return <polygon points={pointsEtoile(cx, cy, r, r * 0.45)} fill={fill} />
}

/** Fleur à 5 pétales ronds de rayon `rayon`, placés à `ecart` du cœur jaune. */
export function Fleur({ cx, cy, ecart, rayon, fill, coeur }) {
  return (
    <>
      {[0, 1, 2, 3, 4].map((p) => {
        const angle = (Math.PI * 2 * p) / 5
        return <circle key={p} cx={cx + ecart * Math.cos(angle)} cy={cy + ecart * Math.sin(angle)} r={rayon} fill={fill} />
      })}
      <circle cx={cx} cy={cy} r={coeur} fill="#F2B632" />
    </>
  )
}

// Motifs des déguisements de héros, à deux échelles : sur Goblet (viewBox 200×250)
// et sur la vignette de boutique (viewBox 100×100).
const EMBLEMES = {
  goblet: {
    cx: 100,
    cy: 158,
    eclair: 'M106 142 L90 162 L100 162 L94 176 L112 154 L101 154 Z',
    croissant: 'M108 144 A16 16 0 1 0 108 174 A12 12 0 1 1 108 144 Z',
    losange: '100,144 113,158 100,172 87,158',
    flamme: 'M100 142 C108 150 110 158 104 164 C106 158 102 156 100 160 C98 156 95 159 97 164 C90 158 92 149 100 142 Z',
    toile: { epaisseur: '1.6', r: '13', fils: 'M100 145 V171 M88 158 H112 M91 148 L109 168 M109 148 L91 168' },
    etoile: 10,
  },
  vignette: {
    cx: 50,
    cy: 56,
    eclair: 'M56 36 L40 60 L50 60 L44 76 L64 52 L52 52 Z',
    croissant: 'M58 36 A18 18 0 1 0 58 76 A13 13 0 1 1 58 36 Z',
    losange: '50,38 65,56 50,74 35,56',
    flamme: 'M50 34 C60 44 62 54 55 61 C57 54 52 51 50 56 C48 51 44 55 46 61 C38 54 40 42 50 34 Z',
    toile: { epaisseur: '1.8', r: '15', fils: 'M50 41 V71 M35 56 H65 M39 45 L61 67 M61 45 L39 67' },
    etoile: 11,
  },
}

/**
 * Emblème de poitrine des déguisements de héros : une poignée de motifs
 * génériques (pas de logo de licence) suffisent à distinguer 20 costumes par
 * leurs seules couleurs, plutôt que 20 silhouettes dessinées à la main.
 */
export function SymboleHeros({ motif, fill, echelle }) {
  const e = EMBLEMES[echelle]
  if (motif === 'eclair' || motif === 'croissant' || motif === 'flamme') return <path d={e[motif]} fill={fill} />
  if (motif === 'losange') return <polygon points={e.losange} fill={fill} />
  if (motif === 'toile') {
    return (
      <g stroke={fill} strokeWidth={e.toile.epaisseur} fill="none">
        <circle cx={e.cx} cy={e.cy} r={e.toile.r} />
        <path d={e.toile.fils} />
      </g>
    )
  }
  // Étoile par défaut.
  return <Etoile cx={e.cx} cy={e.cy} r={e.etoile} fill={fill} />
}
