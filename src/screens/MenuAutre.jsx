import { useState } from 'react'
import { useStore, SUJETS_AUTRES } from '../state/store.js'
import { Legende, Tuile } from '../components/Ui.jsx'
import { TuileClasse, TuileMusique, Retour } from '../components/Icones.jsx'
import { EcranTests } from './Devoir.jsx'

/** Icône de chaque sujet du menu « Autre » (voir `SUJETS_AUTRES`, store.js). */
const ICONES_SUJETS = { musique: TuileMusique }

/**
 * Remplace les 4 tuiles principales de l'Accueil : d'abord « Classe » puis une
 * tuile par sujet d'école (`SUJETS_AUTRES`, ex. Musique). Choisir un sujet
 * affiche l'écran Tests partagé (`EcranTests`, voir `Devoir.jsx`), identique à
 * celui de Maths/Français mais sans système de difficulté.
 */
export default function MenuAutre() {
  const aller = useStore((e) => e.aller)
  const [sujetActif, setSujetActif] = useState(null)

  if (sujetActif) {
    // Pas d'en-tête ni de bulle de Goblet ici : l'Accueil au-dessus les montre
    // déjà (pièces, Goblet, message) ; un simple bouton retour suffit pour
    // revenir au choix du sujet.
    return (
      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={() => setSujetActif(null)}
          className="flex w-fit items-center gap-1.5 text-[15px] font-extrabold text-doux"
        >
          <Retour taille={18} />
          Autre
        </button>
        <EcranTests matiereId={sujetActif} avecEnTete={false} />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2.5">
      <Legende>Autre</Legende>
      <div className="grid grid-cols-2 gap-3.5">
        <Tuile icone={<TuileClasse />} libelle="Classe" fond="#FFE49A" ombre="#F0CB63" onClick={() => aller('classe')} />
        {Object.values(SUJETS_AUTRES).map((sujet) => {
          const Icone = ICONES_SUJETS[sujet.id]
          return (
            <Tuile
              key={sujet.id}
              icone={Icone && <Icone />}
              libelle={sujet.nom}
              fond="#CFE9FA"
              ombre="#9FD3E8"
              onClick={() => setSujetActif(sujet.id)}
            />
          )
        })}
      </div>
    </div>
  )
}
