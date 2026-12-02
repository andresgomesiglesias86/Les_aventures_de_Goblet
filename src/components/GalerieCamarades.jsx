import { useEffect, useState } from 'react'
import Goblet from './Goblet.jsx'
import { chargerCamarades } from '../services/classe.js'

/** Galerie des personnages de la classe, chacun avec sa propre apparence. */
export default function GalerieCamarades() {
  const [etat, setEtat] = useState('chargement') // 'chargement' | 'ok' | 'erreur'
  const [camarades, setCamarades] = useState([])

  useEffect(() => {
    let annule = false
    chargerCamarades().then((resultat) => {
      if (annule) return
      if (resultat.ok) {
        setCamarades(resultat.personnages)
        setEtat('ok')
      } else {
        setEtat('erreur')
      }
    })
    return () => {
      annule = true
    }
  }, [])

  if (etat === 'chargement') {
    return <p className="py-8 text-center text-[16px] font-extrabold text-doux">Ça charge…</p>
  }

  if (etat === 'erreur') {
    return (
      <p className="py-8 text-center text-[16px] font-extrabold text-doux">
        Impossible de voir les camarades pour le moment. Réessaie plus tard !
      </p>
    )
  }

  if (camarades.length === 0) {
    return (
      <p className="py-8 text-center text-[16px] font-extrabold text-doux">
        Personne d’autre n’a encore créé son personnage.
      </p>
    )
  }

  // Le sol commence à 40 % de la hauteur de la scène (une bande de sol bien plus
  // grande) : tous les Goblet y posent les pieds, décalés vers le bas depuis
  // cette ligne pour ne jamais dépasser dedans ni flotter au-dessus.
  const SOL = 40

  // Places debout dispersées sur le sol (x en %, décalage vertical en % sous
  // la ligne de sol), comme sur le croquis : plusieurs rangs décalés, pas une grille.
  const PLACES = [
    { x: 30, dy: 26 },
    { x: 62, dy: 36 },
    { x: 16, dy: 44 },
    { x: 80, dy: 32 },
    { x: 46, dy: 50 },
    { x: 72, dy: 54 },
    { x: 20, dy: 58 },
    { x: 54, dy: 30 },
  ]

  return (
    <div className="relative w-full overflow-hidden rounded-4xl shrink-0" style={{ aspectRatio: '350 / 420' }}>
      {/* Décor de la salle de classe, derrière les camarades */}
      <svg viewBox="0 0 350 420" className="absolute inset-0 h-full w-full" aria-hidden="true" preserveAspectRatio="none">
        <rect x="0" y="0" width="350" height="420" fill="#FBEFD9" />
        <rect x="0" y="168" width="350" height="252" fill="#E2C49B" />
        <path d="M0 168 H350 V178 H0 Z" fill="#CBA87A" />
        <rect x="0" y="158" width="350" height="12" fill="#EFE0C6" />

        {/* Tableau noir */}
        <rect x="125" y="55" width="138" height="50" rx="6" fill="#3F6B4F" stroke="#A8774F" strokeWidth="6" />

        {/* Fenêtre */}
        <rect x="26" y="28" width="58" height="68" rx="6" fill="#CFE9FA" stroke="#FFFFFF" strokeWidth="6" />
        <path d="M55 28 V96 M26 62 H84" stroke="#FFFFFF" strokeWidth="5" />
        <circle cx="41" cy="46" r="7" fill="#FFE49A" />
        <path d="M26 88 q15 -10 30 0 t30 0 v8 h-60 Z" fill="#BFE3A8" />

        {/* Porte, touche le sol (y=168) */}
        <rect x="296" y="98" width="38" height="70" rx="5" fill="#D68A4F" stroke="#A8774F" strokeWidth="5" />
        <circle cx="322" cy="133" r="3" fill="#F2B632" />
      </svg>

      {/* Camarades debout sur le sol de la classe, chacun·e bouge un peu */}
      {camarades.map((camarade, i) => {
        const place = PLACES[i % PLACES.length]
        return (
          <div
            key={camarade.deviceId}
            className="absolute flex -translate-x-1/2 flex-col items-center gap-1"
            style={{ left: `${place.x}%`, top: `${SOL + place.dy}%`, transform: 'translate(-50%, -100%)' }}
          >
            <Goblet taille={92} equipes={camarade.equipes} humeur="idle" ombre={false} />
            <span className="max-w-[88px] truncate rounded-full bg-white/80 px-2 py-0.5 text-[13px] font-black">
              {camarade.prenom}
            </span>
          </div>
        )
      })}
    </div>
  )
}
