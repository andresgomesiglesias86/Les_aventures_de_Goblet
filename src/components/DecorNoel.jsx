import { useEffect } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

// Décoration de Noël, affichée quand l'admin l'active pour toute la classe
// (`decorNoel` dans state/store.js) : un sapin à la place de l'arbre de la
// bannière d'accueil, et des guirlandes lumineuses sur la bannière et dans la
// classe. Ce ne sont que des groupes SVG, à poser dans le <svg> de l'appelant.

const COULEURS_AMPOULES = ['#F2655F', '#F2B632', '#2B7A45', '#6FA8DC', '#B07FE0']

/** Point d'une courbe de Bézier quadratique p0 → (contrôle p1) → p2 en t. */
function pointQuadratique([x0, y0], [x1, y1], [x2, y2], t) {
  const u = 1 - t
  return [u * u * x0 + 2 * u * t * x1 + t * t * x2, u * u * y0 + 2 * u * t * y1 + t * t * y2]
}

/**
 * Guirlande lumineuse en festons, d'un bord à l'autre.
 * @param {number} largeur largeur couverte (en unités du viewBox de l'appelant)
 * @param {number} y hauteur des points d'accroche
 * @param {number} festons nombre de festons
 * @param {number} creux profondeur de chaque feston
 * @param {number} rayon rayon des ampoules
 */
export function GuirlandeLumineuse({ largeur = 350, x = 0, y = 6, festons = 4, creux = 22, rayon = 4.5 }) {
  const reduire = useReducedMotion()
  const pas = largeur / festons
  let chemin = `M${x} ${y}`
  const ampoules = []
  for (let i = 0; i < festons; i += 1) {
    const debut = [x + i * pas, y]
    const controle = [x + i * pas + pas / 2, y + creux * 2]
    const fin = [x + (i + 1) * pas, y]
    chemin += ` Q${controle[0]} ${controle[1]} ${fin[0]} ${fin[1]}`
    for (const t of [0.2, 0.5, 0.8]) ampoules.push(pointQuadratique(debut, controle, fin, t))
  }

  return (
    <g aria-hidden="true">
      <path d={chemin} stroke="#3A5A40" strokeWidth="2" fill="none" />
      {ampoules.map(([cx, cy], i) => {
        const couleur = COULEURS_AMPOULES[i % COULEURS_AMPOULES.length]
        return (
          <g key={i}>
            <rect x={cx - rayon * 0.45} y={cy - rayon * 0.2} width={rayon * 0.9} height={rayon * 0.7} rx="1" fill="#3A5A40" />
            <motion.ellipse
              cx={cx}
              cy={cy + rayon * 1.2}
              rx={rayon}
              ry={rayon * 1.25}
              fill={couleur}
              {...(reduire
                ? {}
                : {
                    animate: { opacity: [1, 0.45, 1] },
                    transition: { duration: 1.6, repeat: Infinity, delay: (i % 3) * 0.5 },
                  })}
            />
          </g>
        )
      })}
    </g>
  )
}

/**
 * Petit sapin décoré (étoile, boules, guirlande), pied posé en (x, y).
 * @param {number} hauteur hauteur totale, du pied à la pointe de l'étoile
 */
export function Sapin({ x, y, hauteur = 90 }) {
  const e = hauteur / 90
  return (
    <g transform={`translate(${x} ${y}) scale(${e})`} aria-hidden="true">
      {/* Tronc */}
      <rect x="-5" y="-12" width="10" height="12" rx="2" fill="#8A5A3B" />
      {/* Trois étages de branches, du bas vers le haut */}
      <path d="M-30 -12 L0 -46 L30 -12 Z" fill="#2B7A45" />
      <path d="M-24 -32 L0 -62 L24 -32 Z" fill="#3E9B5A" />
      <path d="M-17 -50 L0 -76 L17 -50 Z" fill="#4DAE68" />
      {/* Guirlande dorée en travers */}
      <path d="M-20 -22 Q0 -14 22 -26" stroke="#F2B632" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M-15 -42 Q0 -36 16 -46" stroke="#F2B632" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      {/* Boules */}
      <circle cx="-14" cy="-17" r="3.6" fill="#F2655F" />
      <circle cx="12" cy="-18" r="3.6" fill="#6FA8DC" />
      <circle cx="-4" cy="-35" r="3.2" fill="#FFE49A" />
      <circle cx="10" cy="-38" r="3.2" fill="#F2655F" />
      <circle cx="-7" cy="-55" r="2.8" fill="#DCCFF7" />
      <circle cx="5" cy="-58" r="2.8" fill="#FFE49A" />
      {/* Étoile au sommet */}
      <path
        d="M0 -90 L3.2 -82.4 L11.4 -82 L5 -76.8 L7.1 -68.8 L0 -73.3 L-7.1 -68.8 L-5 -76.8 L-11.4 -82 L-3.2 -82.4 Z"
        fill="#F2B632"
        stroke="#E09A14"
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </g>
  )
}

/**
 * Neige qui tombe, en surimpression (positionnée en absolu sur tout le parent,
 * qui doit être `relative` et `overflow-hidden`). Positions et vitesses fixes
 * (pas de Math.random) pour un rendu stable, délais négatifs pour qu'ils
 * soient déjà étalés au premier affichage ; animation en CSS (`.flocon`,
 * index.css), figée si l'appareil demande moins d'animations.
 */
export function NeigeQuiTombe({ nombre = 24 }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {Array.from({ length: nombre }, (_, i) => {
        const taille = 3 + ((i * 7) % 4)
        return (
          <span
            key={i}
            className="flocon absolute rounded-full bg-white"
            style={{
              left: `${(i * 53 + 7) % 100}%`,
              top: -8,
              width: taille,
              height: taille,
              '--derive': `${((i * 17) % 21) - 10}px`,
              // Place fixe quand l'animation est coupée (moins d'animations).
              '--repos': `${10 + ((i * 37) % 180)}px`,
              animationDuration: `${6 + ((i * 13) % 6)}s`,
              animationDelay: `-${(i * 29) % 11}s`,
            }}
          />
        )
      })}
    </div>
  )
}

// Petites formes projetées à l'appui d'un bouton : flocon bleu, étoiles or et corail.
const FLOCON = (c) =>
  `<svg viewBox="0 0 20 20" width="100%" height="100%"><g stroke="${c}" stroke-width="2.4" stroke-linecap="round"><path d="M10 1v18M2.2 5.5l15.6 9M2.2 14.5l15.6-9"/></g></svg>`
const ETOILE = (c) =>
  `<svg viewBox="0 0 20 20" width="100%" height="100%"><path d="M10 0l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L0 7.2l7.1-.6z" fill="${c}"/></svg>`
const FORMES_ETINCELLES = [FLOCON('#6FA8DC'), ETOILE('#F2B632'), FLOCON('#8FC5EC'), ETOILE('#F2655F')]

/**
 * Effet de Noël sur les boutons : à chaque appui sur un bouton actif, une
 * petite gerbe de flocons et d'étoiles jaillit du doigt puis s'efface. Pas de
 * rendu React : les étincelles sont de simples éléments ajoutés puis retirés
 * du DOM (animation CSS `.etincelle-noel`, index.css). Rien si l'appareil
 * demande moins d'animations.
 */
export function EtincellesBoutons() {
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined
    let compteur = 0
    function surAppui(evenement) {
      const bouton = evenement.target.closest?.('button')
      if (!bouton || bouton.disabled) return
      compteur += 1
      const nombre = 7
      for (let i = 0; i < nombre; i += 1) {
        const angle = (Math.PI * 2 * i) / nombre + compteur
        const distance = 26 + ((i * 11 + compteur * 7) % 18)
        const etincelle = document.createElement('span')
        etincelle.className = 'etincelle-noel'
        etincelle.setAttribute('aria-hidden', 'true')
        etincelle.innerHTML = FORMES_ETINCELLES[(i + compteur) % FORMES_ETINCELLES.length]
        etincelle.style.left = `${evenement.clientX}px`
        etincelle.style.top = `${evenement.clientY}px`
        etincelle.style.setProperty('--dx', `${Math.cos(angle) * distance}px`)
        etincelle.style.setProperty('--dy', `${Math.sin(angle) * distance - 10}px`)
        document.body.appendChild(etincelle)
        setTimeout(() => etincelle.remove(), 700)
      }
    }
    document.addEventListener('pointerdown', surAppui)
    return () => document.removeEventListener('pointerdown', surAppui)
  }, [])
  return null
}
