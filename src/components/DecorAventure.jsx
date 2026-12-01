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
  return (
    <svg
      className="absolute inset-0"
      width={largeur}
      height={hauteur}
      viewBox={`0 0 ${largeur} ${hauteur}`}
      aria-hidden="true"
    >
      <rect x="0" y="0" width={largeur} height="230" fill={p.ciel} />
      <path d={`M0 230 Q${largeur / 2} 202 ${largeur - 175} 228 T${largeur} 220 V260 H0 Z`} fill={p.sol} />
      <rect x="0" y="250" width={largeur} height={hauteur - 250} fill={p.sol} />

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

function ElementsCampagne({ largeur, hauteur, p }) {
  return (
    <>
      {/* Champs en vagues douces */}
      <ellipse cx={largeur * 0.78} cy={hauteur * 0.62} rx="90" ry="40" fill={p.accent} opacity="0.55" />
      <ellipse cx={largeur * 0.18} cy={hauteur * 0.78} rx="70" ry="32" fill={p.accent} opacity="0.45" />
      {/* Petite grange */}
      <g>
        <rect x={largeur * 0.52} y={520} width="50" height="40" fill="#E8DCCB" stroke="#B9A98F" strokeWidth="2" />
        <path d={`M${largeur * 0.52 - 4} 520 L${largeur * 0.52 + 25} 498 L${largeur * 0.52 + 54} 520 Z`} fill="#F2655F" />
      </g>
      {/* Quelques arbres épars */}
      {[
        [40, 700],
        [300, 820],
        [80, 920],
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
  return (
    <>
      {/* La mer, en bande au loin */}
      <rect x="0" y="330" width={largeur} height="60" fill={p.accent} opacity="0.75" />
      <path d={`M0 390 Q${largeur / 2} 376 ${largeur} 388 V420 H0 Z`} fill={p.accent} opacity="0.5" />
      {/* Parasol et coquillages */}
      <g>
        <rect x={largeur * 0.62 - 2} y="560" width="4" height="46" fill="#A8774F" />
        <path d={`M${largeur * 0.62 - 36} 560 Q${largeur * 0.62} 520 ${largeur * 0.62 + 36} 560 Z`} fill="#F2655F" />
      </g>
      {[
        [60, 760],
        [280, 860],
        [120, 960],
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
  const pics = [
    [60, 480],
    [220, 420],
    [310, 700],
    [100, 860],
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
  const immeubles = [
    [50, 520, 70, 90],
    [260, 440, 60, 110],
    [60, 760, 80, 100],
    [280, 880, 65, 95],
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
  const sapins = [
    [34, 540],
    [314, 430],
    [44, 740],
    [300, 840],
    [120, 940],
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
