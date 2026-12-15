import { motion } from 'framer-motion'
import { INSTRUMENTS_SVG } from './IconesInstruments.jsx'

/**
 * Rend l'énoncé visuel d'une question, selon `question.affichage.type`.
 * Un seul endroit à compléter quand une matière ajoute un nouveau type d'affichage.
 */
export default function Affichage({ affichage }) {
  if (!affichage) return null

  switch (affichage.type) {
    case 'nombre':
      return <GrandNombre valeur={affichage.valeur} />

    case 'mot':
      return <MotNombre valeur={affichage.valeur} />

    case 'instrument':
      return <Instrument nom={affichage.valeur} />

    case 'texte':
      return <Texte lignes={affichage.lignes} />

    case 'suite':
      return <Suite cases={affichage.cases} />

    case 'comparaison':
      return <Comparaison gauche={affichage.gauche} droite={affichage.droite} />

    case 'intercaler':
      return <Comparaison gauche={affichage.gauche} droite={affichage.droite} milieuVide />

    case 'calcul':
      return <Calcul gauche={affichage.gauche} operateur={affichage.operateur} droite={affichage.droite} />

    case 'blocs':
      return <Blocs dizaines={affichage.dizaines} unites={affichage.unites} />

    case 'objets':
      return <Objets forme={affichage.forme} nombre={affichage.nombre} />

    case 'dictee':
      return <Dictee mot={affichage.mot} />

    case 'droite':
      return null // la droite numérique est rendue par la zone de saisie

    case 'rangement':
      return null // les cartes sont rendues par la zone de saisie

    default:
      return null
  }
}

function GrandNombre({ valeur }) {
  return <div className="text-center text-[64px] font-black leading-none">{valeur}</div>
}

function MotNombre({ valeur }) {
  return (
    <div className="text-center text-[36px] font-black leading-tight text-corail-fonce" lang="fr-CH">
      {valeur}
    </div>
  )
}

function Instrument({ nom }) {
  const Dessin = INSTRUMENTS_SVG[nom]
  if (!Dessin) return <MotNombre valeur={nom} />
  return (
    <div className="flex justify-center">
      <Dessin taille={140} />
    </div>
  )
}

function Texte({ lignes }) {
  return (
    <div className="mx-auto max-w-sm text-left text-[19px] font-extrabold leading-relaxed" lang="fr-CH">
      {lignes.map((ligne, i) => (
        <p key={i} className={i > 0 ? 'mt-2' : ''}>
          {ligne}
        </p>
      ))}
    </div>
  )
}

function Suite({ cases }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {cases.map((valeur, i) => (
        <div
          key={i}
          className={`flex h-[62px] min-w-[62px] items-center justify-center rounded-2xl px-2 text-[28px] font-black ${
            valeur === null ? 'border-[3px] border-dashed border-corail bg-peche text-corail-fonce' : 'bg-sable-clair'
          }`}
        >
          {valeur === null ? '?' : valeur}
        </div>
      ))}
    </div>
  )
}

/** Petits dessins à dénombrer, tous dans un viewBox 24 × 24. */
const DESSINS_OBJETS = {
  bonhomme: (
    <>
      <circle cx="12" cy="16.5" r="5.5" fill="#fff" stroke="#3A2E39" strokeWidth="1.4" />
      <circle cx="12" cy="8.5" r="3.4" fill="#fff" stroke="#3A2E39" strokeWidth="1.4" />
      <path d="M8.8 5.6h6.4M10 5.6V2.6h4v3" fill="none" stroke="#3A2E39" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="12" cy="15" r=".7" fill="#3A2E39" />
      <circle cx="12" cy="18" r=".7" fill="#3A2E39" />
    </>
  ),
  etoile: (
    <path
      d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z"
      fill="#FFE49A"
      stroke="#D9A21B"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
  ),
  fleur: (
    <>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="12" cy="6.5" rx="3" ry="4" fill="#F9B8C8" stroke="#E0839B" strokeWidth="1.2" transform={`rotate(${a} 12 12)`} />
      ))}
      <circle cx="12" cy="12" r="2.6" fill="#FFE49A" stroke="#D9A21B" strokeWidth="1.2" />
    </>
  ),
  ballon: (
    <>
      <ellipse cx="12" cy="9.5" rx="6" ry="7" fill="#F2655F" stroke="#C2413B" strokeWidth="1.4" />
      <path d="M12 16.5v5" stroke="#3A2E39" strokeWidth="1.2" strokeLinecap="round" />
    </>
  ),
}

/** Grille d'objets à compter : lignes de 10, la dernière ligne peut être incomplète. */
function Objets({ forme, nombre }) {
  const dessin = DESSINS_OBJETS[forme] ?? DESSINS_OBJETS.etoile
  return (
    <div className="mx-auto grid max-w-[420px] grid-cols-10 gap-1" role="img" aria-label={`Des objets à compter`}>
      {Array.from({ length: nombre }, (_, i) => (
        <svg key={i} viewBox="0 0 24 24" className="aspect-square w-full" aria-hidden="true">
          {dessin}
        </svg>
      ))}
    </div>
  )
}

/** Fait lire le nombre à voix haute (synthèse vocale du navigateur, aucun fichier audio). */
function parler(texte) {
  const synthese = window.speechSynthesis
  if (!synthese || typeof SpeechSynthesisUtterance === 'undefined') return
  synthese.cancel()
  const phrase = new SpeechSynthesisUtterance(texte)
  phrase.lang = 'fr-FR'
  phrase.rate = 0.8
  synthese.speak(phrase)
}

/**
 * Dictée de nombre. Si l'appareil n'a pas de synthèse vocale, le mot est affiché
 * pour que l'exercice reste jouable (il devient alors « du mot au nombre »).
 */
function Dictee({ mot }) {
  const vocal = typeof window !== 'undefined' && !!window.speechSynthesis && typeof SpeechSynthesisUtterance !== 'undefined'
  if (!vocal) return <MotNombre valeur={mot} />
  return (
    <div className="flex justify-center">
      <button
        type="button"
        onClick={() => parler(mot)}
        className="bouton-secondaire px-8"
        aria-label="Écouter le nombre"
      >
        Écouter le nombre
      </button>
    </div>
  )
}

function Comparaison({ gauche, droite, milieuVide = false }) {
  return (
    <div className="flex items-center justify-center gap-3">
      <span className="text-[52px] font-black leading-none">{gauche}</span>
      <span
        className={`flex h-[62px] w-[62px] items-center justify-center rounded-2xl border-[3px] border-dashed text-[34px] font-black ${
          milieuVide ? 'border-corail bg-peche text-corail-fonce' : 'border-craie bg-white text-craie'
        }`}
      >
        ?
      </span>
      <span className="text-[52px] font-black leading-none">{droite}</span>
    </div>
  )
}

function Calcul({ gauche, operateur, droite }) {
  return (
    <div className="flex items-center justify-center gap-3 text-[48px] font-black leading-none">
      <span>{gauche}</span>
      <span className="text-corail-fonce">{operateur}</span>
      <span>{droite}</span>
      <span className="text-doux">=</span>
      <span className="text-craie">?</span>
    </div>
  )
}

/**
 * Blocs de base 10 : des barres de dizaines et des cubes d'unités.
 * Sert aussi d'indice visuel déjà affiché quand la difficulté a baissé.
 */
export function Blocs({ dizaines, unites, taille = 1 }) {
  const largeurBarre = 18 * taille
  const hauteurBarre = 92 * taille
  const cote = 16 * taille

  return (
    <div className="flex flex-wrap items-end justify-center gap-x-3 gap-y-2">
      {/* Barres de dizaines : 10 cubes empilés */}
      <div className="flex flex-wrap items-end justify-center gap-1.5">
        {Array.from({ length: dizaines }, (_, i) => (
          <motion.svg
            key={i}
            width={largeurBarre}
            height={hauteurBarre}
            viewBox="0 0 18 92"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            aria-hidden="true"
          >
            <rect x="0.5" y="0.5" width="17" height="91" rx="3" fill="#7CC67F" stroke="#4F9A58" strokeWidth="1.5" />
            {Array.from({ length: 9 }, (_, k) => (
              <line key={k} x1="1" y1={(k + 1) * 9.1} x2="17" y2={(k + 1) * 9.1} stroke="#4F9A58" strokeWidth="1" />
            ))}
          </motion.svg>
        ))}
      </div>

      {/* Cubes d'unités */}
      {unites > 0 && (
        <div className="grid grid-cols-5 gap-1" style={{ width: cote * 5 + 16 }}>
          {Array.from({ length: unites }, (_, i) => (
            <motion.svg
              key={i}
              width={cote}
              height={cote}
              viewBox="0 0 16 16"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: dizaines * 0.04 + i * 0.04 }}
              aria-hidden="true"
            >
              <rect x="0.5" y="0.5" width="15" height="15" rx="3" fill="#FFE49A" stroke="#D9A21B" strokeWidth="1.5" />
            </motion.svg>
          ))}
        </div>
      )}

      <span className="sr-only">
        {dizaines} dizaines et {unites} unités
      </span>
    </div>
  )
}
