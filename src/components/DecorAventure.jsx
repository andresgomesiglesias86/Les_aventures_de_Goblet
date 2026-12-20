// Décors plats d'une aventure : un thème par monde (`monde.decor`, voir
// src/subjects/*/index.js), plus `ile`, qui sert de repli pour un thème inconnu.
// Chaque thème a ses couleurs, ses éléments de carte et sa miniature.

const CIEL = '#CFE9FA'

const DECORS = {
  ile: { sol: '#F2E2A8', accent: '#9FD3E8', feuillage: '#86C77A', Carte: ElementsIle, Miniature: MiniIle },
  campagne: { sol: '#BFE3A8', accent: '#FFE49A', feuillage: '#86C77A', Carte: ElementsCampagne, Miniature: MiniCampagne },
  foret: { sol: '#A9D893', accent: '#86C77A', feuillage: '#6FAF63', Carte: ElementsForet, Miniature: MiniForet },
  village: { sol: '#BFE3A8', accent: '#FFD8BF', feuillage: '#86C77A', Carte: ElementsVillage, Miniature: MiniVillage },
  ville: { sol: '#E8DCCB', accent: '#B9A98F', feuillage: '#86C77A', Carte: ElementsVille, Miniature: MiniVille },
  plage: { sol: '#F2E2A8', accent: '#9FD3E8', feuillage: '#F7A8A8', Carte: ElementsPlage, Miniature: MiniPlage },
  desert: { sol: '#FFD8BF', accent: '#F4B892', feuillage: '#7CC67F', Carte: ElementsDesert, Miniature: MiniDesert },
  montagne: { sol: '#D7D3CE', accent: '#A8B3BF', feuillage: '#86C77A', Carte: ElementsMontagne, Miniature: MiniMontagne },
}

export const THEMES_DECOR = Object.keys(DECORS)

/** Un thème inconnu retombe entièrement sur `ile` (couleurs et dessins). */
function decor(theme) {
  return DECORS[theme] ?? DECORS.ile
}

/** Décor plein écran, derrière la carte de l'aventure. */
export function DecorMap({ theme, largeur, hauteur }) {
  const p = decor(theme)
  const { Carte } = p
  // L'horizon est une fraction fixe de la hauteur disponible : ainsi le décor
  // reste cohérent qu'il serve à la grande carte qui défile (jusqu'à 980 px)
  // ou à la courte scène d'intro (420 px), sans jamais laisser un vide entre
  // le ciel et le sol ni faire flotter Goblet au-dessus de l'horizon.
  const horizon = hauteur * 0.55
  // Les éléments de décor sont positionnés en fraction de `hauteur` (0 = horizon,
  // 1 = bas du décor) plutôt qu'en coordonnées fixes, pour rester cohérents que
  // `DecorMap` serve à la grande carte qui défile (jusqu'à 980 px) ou à la
  // courte scène d'intro (420 px) : sans ça, les éléments calés pour la grande
  // carte tombaient hors-champ dans la scène d'intro, qui restait presque vide.
  const sol = (f) => horizon + (hauteur - horizon) * f
  const elements = { largeur, horizon, sol, p }
  return (
    <svg
      className="absolute inset-0 h-full w-full"
      viewBox={`0 0 ${largeur} ${hauteur}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {/* Le ciel descend un peu sous l’horizon : le sol ondule et le recouvre. */}
      <rect x="0" y="0" width={largeur} height={horizon + 20} fill={CIEL} />
      <path
        d={`M0 ${horizon} Q${largeur / 2} ${horizon - 28} ${largeur - 175} ${horizon - 2} T${largeur} ${horizon - 10} V${hauteur} H0 Z`}
        fill={p.sol}
      />

      {/* Nuages, communs à tous les thèmes */}
      <g fill="#FFFFFF">
        <circle cx="50" cy="60" r="12" />
        <circle cx="66" cy="54" r="16" />
        <circle cx="83" cy="62" r="11" />
      </g>
      <g fill="#FFFFFF" opacity="0.85">
        <circle cx={largeur - 92} cy="46" r="10" />
        <circle cx={largeur - 78} cy="40" r="13" />
        <circle cx={largeur - 64} cy="47" r="9" />
      </g>

      <Carte {...elements} />
    </svg>
  )
}

/** Arbre rond, commun à la campagne et à la forêt. */
function Arbre({ x, y, fill, h = 26, r = 19 }) {
  return (
    <g>
      <rect x={x - 4} y={y} width="8" height={h} rx="3" fill="#A8774F" />
      <circle cx={x} cy={y - 8} r={r} fill={fill} />
    </g>
  )
}

function Palmier({ x, y, fill }) {
  return (
    <g>
      <path d={`M${x - 4} ${y + 44} Q${x - 8} ${y + 20} ${x} ${y} L${x + 7} ${y + 2} Q${x} ${y + 22} ${x + 5} ${y + 44} Z`} fill="#A8774F" />
      <path
        d={`M${x + 3} ${y} q-18 -18 -34 -2 q18 -4 34 2 q-4 -24 -24 -24 q18 8 24 24 q8 -26 28 -22 q-20 6 -28 22 q20 -14 34 4 q-18 -8 -34 -4 Z`}
        fill={fill}
        stroke={fill}
        strokeWidth="4"
        strokeLinejoin="round"
      />
    </g>
  )
}

/** Petite maison à toit rouge ; `y` est le bas des murs. */
function Maison({ x, y, l = 46, mur }) {
  return (
    <g>
      <rect x={x} y={y - l * 0.7} width={l} height={l * 0.7} fill={mur} />
      <path d={`M${x - 5} ${y - l * 0.7} L${x + l / 2} ${y - l * 1.2} L${x + l + 5} ${y - l * 0.7} Z`} fill="#F2655F" />
      <rect x={x + l / 2 - 6} y={y - l * 0.38} width="12" height={l * 0.38} rx="4" fill="#8A5A3B" />
    </g>
  )
}

function Cactus({ x, y, fill }) {
  return (
    <g fill="none" stroke={fill} strokeLinecap="round" strokeLinejoin="round">
      <path d={`M${x} ${y} V${y - 46}`} strokeWidth="13" />
      <path d={`M${x} ${y - 18} H${x - 16} V${y - 32} M${x} ${y - 26} H${x + 16} V${y - 40}`} strokeWidth="8" />
    </g>
  )
}

function ElementsIle({ largeur, horizon, sol, p }) {
  return (
    <>
      {/* La mer tout autour de l'île */}
      <rect x="0" y={horizon - 10} width={largeur} height={24} fill={p.accent} opacity="0.75" />
      <ellipse cx={largeur} cy={sol(0.42)} rx="70" ry="34" fill={p.accent} />
      <ellipse cx="0" cy={sol(0.78)} rx="60" ry="30" fill={p.accent} />
      <Palmier x={52} y={sol(0.08)} fill={p.feuillage} />
      <Palmier x={290} y={sol(0.66)} fill={p.feuillage} />
    </>
  )
}

function ElementsVillage({ largeur, sol, p }) {
  return (
    <>
      {/* Clocher */}
      <rect x="24" y={sol(0.14) - 62} width="24" height="62" fill="#E8DCCB" />
      <path d={`M20 ${sol(0.14) - 62} L36 ${sol(0.14) - 92} L52 ${sol(0.14) - 62} Z`} fill="#F2655F" />
      <circle cx="36" cy={sol(0.14) - 46} r="6" fill="#FFF8EC" />
      <Maison x={46} y={sol(0.14)} mur={p.accent} />
      <Maison x={largeur - 66} y={sol(0.28)} mur="#FFF8EC" />
      <Maison x={22} y={sol(0.46)} l={52} mur="#FFE49A" />
      <Maison x={largeur - 80} y={sol(0.7)} l={56} mur={p.accent} />
      <Arbre x={140} y={sol(0.82)} fill={p.feuillage} />
    </>
  )
}

function ElementsDesert({ largeur, horizon, sol, p }) {
  return (
    <>
      <circle cx={largeur - 52} cy="110" r="24" fill="#FFE49A" />
      {/* Dunes */}
      <path d={`M0 ${sol(0.12)} Q70 ${horizon - 34} 170 ${sol(0.12)} Z`} fill={p.accent} />
      <path d={`M${largeur - 160} ${sol(0.5)} Q${largeur - 60} ${sol(0.2)} ${largeur} ${sol(0.36)} V${sol(0.5)} Z`} fill={p.accent} />
      <path d={`M0 ${sol(0.66)} Q80 ${sol(0.5)} 190 ${sol(0.8)} H0 Z`} fill={p.accent} opacity="0.7" />
      <Cactus x={44} y={sol(0.36)} fill={p.feuillage} />
      <Cactus x={largeur - 36} y={sol(0.72)} fill={p.feuillage} />
      <Cactus x={130} y={sol(0.94)} fill={p.feuillage} />
    </>
  )
}

function ElementsCampagne({ largeur, sol, p }) {
  return (
    <>
      {/* Champs en vagues douces */}
      <ellipse cx={largeur * 0.78} cy={sol(0.16)} rx="90" ry="40" fill={p.accent} opacity="0.55" />
      <ellipse cx={largeur * 0.18} cy={sol(0.42)} rx="70" ry="32" fill={p.accent} opacity="0.45" />
      {/* Petite grange */}
      <g>
        <rect x={largeur * 0.52} y={sol(0.08)} width="50" height="40" fill="#E8DCCB" stroke="#B9A98F" strokeWidth="2" />
        <path
          d={`M${largeur * 0.52 - 4} ${sol(0.08)} L${largeur * 0.52 + 25} ${sol(0.08) - 22} L${largeur * 0.52 + 54} ${sol(0.08)} Z`}
          fill="#F2655F"
        />
      </g>
      {/* Quelques arbres épars */}
      {[
        [40, sol(0.34)],
        [80, sol(0.82)],
      ].map(([x, y], i) => (
        <Arbre key={i} x={x} y={y} h={40} r={22} fill={p.feuillage} />
      ))}
    </>
  )
}

function ElementsPlage({ largeur, horizon, sol, p }) {
  return (
    <>
      {/* La mer, en bande juste sous l'horizon */}
      <rect x="0" y={horizon - 10} width={largeur} height={28} fill={p.accent} opacity="0.75" />
      <path
        d={`M0 ${horizon + 18} Q${largeur / 2} ${horizon + 4} ${largeur} ${horizon + 16} V${horizon + 40} H0 Z`}
        fill={p.accent}
        opacity="0.5"
      />
      {/* Parasol et coquillages */}
      <g>
        <rect x={largeur * 0.62 - 2} y={sol(0.2)} width="4" height="46" fill="#A8774F" />
        <path
          d={`M${largeur * 0.62 - 36} ${sol(0.2)} Q${largeur * 0.62} ${sol(0.2) - 40} ${largeur * 0.62 + 36} ${sol(0.2)} Z`}
          fill="#F2655F"
        />
      </g>
      {[
        [60, sol(0.44)],
        [280, sol(0.64)],
        [120, sol(0.86)],
      ].map(([x, y], i) => (
        <path
          key={i}
          d={`M${x - 10} ${y} Q${x} ${y - 14} ${x + 10} ${y} Q${x} ${y + 8} ${x - 10} ${y} Z`}
          fill={p.feuillage}
          opacity="0.85"
        />
      ))}
    </>
  )
}

function ElementsMontagne({ horizon, sol, p }) {
  const pics = [
    [60, sol(0.1)],
    [220, horizon],
    [310, sol(0.42)],
    [100, sol(0.72)],
  ]
  return (
    <>
      {pics.map(([x, y], i) => (
        <path key={i} d={`M${x - 55} ${y} L${x} ${y - 90} L${x + 55} ${y} Z`} fill={p.accent} opacity="0.75" />
      ))}
      {pics.map(([x, y], i) => (
        <path key={`neige-${i}`} d={`M${x - 14} ${y - 70} L${x} ${y - 90} L${x + 14} ${y - 70} Z`} fill="#FFFFFF" />
      ))}
    </>
  )
}

function ElementsVille({ horizon, sol, p }) {
  const immeubles = [
    [50, sol(0.08), 70, 90],
    [260, horizon - 8, 60, 110],
    [60, sol(0.34), 80, 100],
    [280, sol(0.5), 65, 95],
  ]
  return (
    <>
      {immeubles.map(([x, y, w, h], i) => (
        <g key={i}>
          <rect x={x} y={y} width={w} height={h} fill={p.accent} opacity="0.8" />
          <path d={`M${x - 4} ${y} L${x + w / 2} ${y - 22} L${x + w + 4} ${y} Z`} fill="#F2655F" />
        </g>
      ))}
    </>
  )
}

function ElementsForet({ horizon, sol, p }) {
  const sapins = [
    [34, sol(0.1)],
    [314, horizon - 10],
    [44, sol(0.38)],
    [300, sol(0.6)],
    [120, sol(0.84)],
  ]
  return (
    <>
      {sapins.map(([x, y], i) => (
        <g key={i}>
          <Arbre x={x} y={y} fill={p.feuillage} />
          <circle cx={x - 9} cy={y - 2} r="12" fill={p.feuillage} />
        </g>
      ))}
    </>
  )
}

/** Miniature carrée, pour la tuile de la liste des aventures. */
export function DecorMiniature({ theme }) {
  const p = decor(theme)
  const { Miniature } = p
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <rect x="0" y="0" width="100" height="100" fill={CIEL} />
      <rect x="0" y="62" width="100" height="38" fill={p.sol} />
      <Miniature p={p} />
    </svg>
  )
}

function MiniIle({ p }) {
  return (
    <>
      <rect x="0" y="56" width="100" height="10" fill={p.accent} />
      <g transform="translate(46 40) scale(0.7) translate(-46 -40)">
        <Palmier x={46} y={40} fill={p.feuillage} />
      </g>
    </>
  )
}

function MiniCampagne({ p }) {
  return (
    <>
      <ellipse cx="76" cy="72" rx="28" ry="11" fill={p.accent} />
      <Maison x={22} y={70} l={28} mur="#E8DCCB" />
      <Arbre x={72} y={58} h={14} r={11} fill={p.feuillage} />
    </>
  )
}

function MiniForet({ p }) {
  return [
    [26, 62],
    [50, 56],
    [74, 64],
  ].map(([x, y]) => <Arbre key={x} x={x} y={y} h={12} r={10} fill={p.feuillage} />)
}

function MiniVillage({ p }) {
  return (
    <>
      <rect x="43" y="34" width="14" height="34" fill="#E8DCCB" />
      <path d="M40 34 L50 18 L60 34 Z" fill="#F2655F" />
      <circle cx="50" cy="42" r="3.5" fill="#FFF8EC" />
      <Maison x={17} y={70} l={24} mur={p.accent} />
      <Maison x={58} y={72} l={26} mur="#FFE49A" />
    </>
  )
}

function MiniVille({ p }) {
  return (
    <>
      <rect x="24" y="40" width="18" height="30" fill={p.accent} />
      <rect x="52" y="30" width="16" height="40" fill={p.accent} opacity="0.85" />
      <rect x="74" y="46" width="16" height="24" fill={p.accent} opacity="0.7" />
    </>
  )
}

function MiniPlage({ p }) {
  return (
    <>
      <rect x="0" y="52" width="100" height="16" fill={p.accent} />
      <rect x="47" y="42" width="4" height="34" fill="#A8774F" />
      <path d="M24 46 Q49 14 74 46 Z" fill="#F2655F" />
      <path d="M68 76 Q75 66 82 76 Q75 82 68 76 Z" fill={p.feuillage} />
    </>
  )
}

function MiniDesert({ p }) {
  return (
    <>
      <circle cx="28" cy="28" r="10" fill="#FFE49A" />
      <path d="M0 68 Q24 46 56 68 Z M48 68 Q76 50 100 64 V68 Z" fill={p.accent} />
      <g transform="translate(64 76) scale(0.8)">
        <Cactus x={0} y={0} fill={p.feuillage} />
      </g>
    </>
  )
}

function MiniMontagne({ p }) {
  return (
    <>
      <path d="M20 70 L45 32 L70 70 Z" fill={p.accent} />
      <path d="M38 43 L45 32 L52 43 Z" fill="#FFFFFF" />
      <path d="M55 70 L75 40 L95 70 Z" fill={p.accent} opacity="0.8" />
    </>
  )
}
