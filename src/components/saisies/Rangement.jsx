import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'
import BoutonValider from './BoutonValider.jsx'

/**
 * Ranger des nombres, en touchant deux cartes pour les échanger.
 * Choix volontaire : à 8 ans, et surtout au doigt, l'échange par touches est bien plus
 * fiable que le glisser libre (pas de cible à viser, pas de glissement raté).
 * Les cartes s'animent pour que l'échange reste lisible.
 */
export default function Rangement({ ordre, onOrdre, onValider, croissant, desactive = false }) {
  const [choisi, setChoisi] = useState(null)

  const toucher = (valeur) => {
    if (desactive) return
    // Premier toucher : on retient la carte. Retoucher la même annule.
    if (choisi !== null && choisi !== valeur) {
      onOrdre(ordre.map((v) => (v === choisi ? valeur : v === valeur ? choisi : v)))
    }
    setChoisi(choisi === null ? valeur : null)
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="text-center text-[15px] font-extrabold text-doux">
        {choisi === null
          ? 'Touche deux nombres pour les échanger.'
          : `Touche le nombre qui doit prendre la place de ${choisi}.`}
      </div>

      <div className="flex items-stretch justify-center gap-2">
        {ordre.map((valeur, i) => (
          <motion.div key={valeur} layout className="flex flex-1 items-center gap-2" transition={{ duration: 0.3 }}>
            {i > 0 && (
              <span className="shrink-0 text-xl font-black text-doux" aria-hidden="true">
                {croissant ? '<' : '>'}
              </span>
            )}
            <button
              type="button"
              onClick={() => toucher(valeur)}
              disabled={desactive}
              aria-pressed={choisi === valeur}
              aria-label={`${valeur}, position ${i + 1}`}
              className={`flex w-full items-center justify-center rounded-3xl text-[32px] font-black transition-transform active:translate-y-1 ${
                choisi === valeur ? 'bg-encre text-white' : 'bg-white text-encre'
              }`}
              style={{
                minHeight: 88,
                boxShadow: choisi === valeur ? '0 5px 0 #1E1218' : '0 5px 0 #E3D6C6',
              }}
            >
              {valeur}
            </button>
          </motion.div>
        ))}
      </div>

      <BoutonValider onClick={onValider} disabled={desactive} />
    </div>
  )
}
