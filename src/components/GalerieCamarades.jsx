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

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      {camarades.map((camarade) => (
        <div
          key={camarade.deviceId}
          className="flex flex-col items-center gap-1 rounded-3xl bg-white/60 p-3"
        >
          <Goblet taille={72} equipes={camarade.equipes} humeur="fixe" ombre={false} />
          <span className="truncate text-[15px] font-black">{camarade.prenom}</span>
        </div>
      ))}
    </div>
  )
}
