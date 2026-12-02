// Décors plats d'une instance d'aventure : quelques thèmes simples, tirés au
// hasard à la création (voir `decorAleatoire` dans state/store.js). Même
// esprit que l'ancien `DecorCarte` d'Aventure.jsx (ciel + formes de fond +
// quelques éléments), mais paramétré par thème plutôt que par monde.

export const THEMES_DECOR = ['ile', 'montagne', 'ville', 'foret']

const PALETTES = {
  ile: { ciel: '#CFE9FA', sol: '#F2E2A8', accent: '#9FD3E8', feuillage: '#86C77A' },
  montagne: { ciel: '#CFE9FA', sol: '#D7D3CE', accent: '#A8B3BF', feuillage: '#86C77A' },
  ville: { ciel: '#CFE9FA', sol: '#E8DCCB', accent: '#B9A98F', feuillage: '#86C77A' },
  foret: { ciel: '#CFE9FA', sol: '#A9D893', accent: '#86C77A', feuillage: '#6FAF63' },
}

function palette(theme) {
  return PALETTES[theme] ?? PALETTES.ile
}

/** Décor plein écran, derrière la carte de l'aventure. */
export function DecorMap({ theme, largeur, hauteur }) {
  const p = palette(theme)
  // L'horizon est une fraction fixe de la hauteur disponible : ainsi le décor
  // reste cohérent qu'il serve à la grande carte qui défile (jusqu'à 980 px)
  // ou à la courte scène d'intro (420 px), sans jamais laisser un vide entre
  // le ciel et le sol ni faire flotter Goblet au-dessus de l'horizon.
  const horizon = hauteur * 0.55
  return (
    <svg
      className="absolute inset-0 h-full w-full"
      viewBox={`0 0 ${largeur} ${hauteur}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <rect x="0" y="0" width={largeur} height={horizon} fill={p.ciel} />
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

      {theme === 'campagne' && <ElementsCampagne largeur={largeur} hauteur={hauteur} p={p} />}
      {theme === 'montagne' && <ElementsMontagne largeur={largeur} hauteur={hauteur} p={p} />}
      {theme === 'ville' && <ElementsVille largeur={largeur} hauteur={hauteur} p={p} />}
      {theme === 'plage' && <ElementsPlage largeur={largeur} hauteur={hauteur} p={p} />}
      {(theme === 'foret' || !PALETTES[theme]) && <ElementsForet largeur={largeur} hauteur={hauteur} p={p} />}
    </svg>
  )
}

// Les éléments de décor sont positionnés en fraction de `hauteur` (0 = horizon,
// 1 = bas du décor) plutôt qu'en coordonnées fixes, pour rester cohérents que
// `DecorMap` serve à la grande carte qui défile (jusqu'à 980 px) ou à la
// courte scène d'intro (420 px) : sans ça, les éléments calés pour la grande
// carte tombaient hors-champ dans la scène d'intro, qui restait presque vide.
function ElementsCampagne({ largeur, hauteur, p }) {
  const horizon = hauteur * 0.55
  const sol = (f) => horizon + (hauteur - horizon) * f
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
        <g key={i}>
          <rect x={x - 3} y={y} width="6" height="40" rx="3" fill="#A8774F" />
          <circle cx={x} cy={y - 14} r="22" fill={p.feuillage} />
        </g>
      ))}
    </>
  )
}

function ElementsPlage({ largeur, hauteur, p }) {
  const horizon = hauteur * 0.55
  const sol = (f) => horizon + (hauteur - horizon) * f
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

function ElementsMontagne({ largeur, hauteur, p }) {
  const horizon = hauteur * 0.55
  const sol = (f) => horizon + (hauteur - horizon) * f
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

function ElementsVille({ largeur, hauteur, p }) {
  const horizon = hauteur * 0.55
  const sol = (f) => horizon + (hauteur - horizon) * f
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

function ElementsForet({ largeur, hauteur, p }) {
  const horizon = hauteur * 0.55
  const sol = (f) => horizon + (hauteur - horizon) * f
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
          <rect x={x - 4} y={y} width="8" height="26" rx="3" fill="#A8774F" />
          <circle cx={x} cy={y - 8} r="19" fill={p.feuillage} />
          <circle cx={x - 9} cy={y - 2} r="12" fill={p.feuillage} />
        </g>
      ))}
    </>
  )
}

/** Miniature carrée, pour la tuile de la liste des aventures. */
export function DecorMiniature({ theme }) {
  const p = palette(theme)
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <rect x="0" y="0" width="100" height="100" fill={p.ciel} />
      <rect x="0" y="62" width="100" height="38" fill={p.sol} />
      {theme === 'ile' && (
        <>
          <ellipse cx="78" cy="72" rx="26" ry="12" fill={p.accent} opacity="0.6" />
          <rect x="30" y="58" width="4" height="18" rx="2" fill="#A8774F" />
          <circle cx="32" cy="54" r="11" fill={p.feuillage} />
        </>
      )}
      {theme === 'montagne' && (
        <>
          <path d="M20 70 L45 32 L70 70 Z" fill={p.accent} />
          <path d="M38 48 L45 32 L52 48 Z" fill="#FFFFFF" />
          <path d="M55 70 L75 40 L95 70 Z" fill={p.accent} opacity="0.8" />
        </>
      )}
      {theme === 'ville' && (
        <>
          <rect x="24" y="40" width="18" height="30" fill={p.accent} />
          <rect x="52" y="30" width="16" height="40" fill={p.accent} opacity="0.85" />
          <rect x="74" y="46" width="16" height="24" fill={p.accent} opacity="0.7" />
        </>
      )}
      {(theme === 'foret' || !PALETTES[theme]) && (
        <>
          {[
            [26, 62],
            [50, 56],
            [74, 64],
          ].map(([x, y], i) => (
            <g key={i}>
              <rect x={x - 2} y={y} width="4" height="12" rx="2" fill="#A8774F" />
              <circle cx={x} cy={y - 6} r="10" fill={p.feuillage} />
            </g>
          ))}
        </>
      )}
    </svg>
  )
}
