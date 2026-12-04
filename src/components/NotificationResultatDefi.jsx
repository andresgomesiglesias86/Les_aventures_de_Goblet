import { AnimatePresence, motion } from 'framer-motion'
import { useStore } from '../state/store.js'
import { Eclair, Coeur } from './Icones.jsx'

const TEXTES = {
  gagne_de: (prenom) => `Tu as gagné contre ${prenom} !`,
  gagne_vers: (prenom) => `${prenom} a gagné cette fois.`,
  egalite: (prenom) => `Égalité avec ${prenom} !`,
}

/**
 * Affiche, par-dessus l'écran courant, le résultat d'un défi lancé (gagné,
 * perdu ou égalité) dès que le camarade visé a joué sa manche retour : un à
 * la fois, en file (voir `fileResultatsDefisRecus` du store). Se ferme au
 * clic, comme `AnimationCoeurRecu`.
 */
export default function NotificationResultatDefi() {
  const fileResultatsDefisRecus = useStore((e) => e.fileResultatsDefisRecus)
  const resultatDefiFerme = useStore((e) => e.resultatDefiFerme)
  const resultat = fileResultatsDefisRecus[0]
  const aGagne = resultat?.resultat === 'gagne_de'

  return (
    <AnimatePresence>
      {resultat && (
        <motion.div
          key={resultat.id}
          className="fixed inset-0 z-50 flex items-center justify-center bg-encre/40 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={resultatDefiFerme}
          role="button"
          tabIndex={0}
          aria-label="Fermer"
        >
          <motion.div
            className="flex flex-col items-center gap-3 rounded-4xl bg-white px-8 py-7 text-center"
            style={{ boxShadow: '0 8px 0 rgba(58,46,57,0.12)' }}
            initial={{ scale: 0.6, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 18 }}
          >
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
            >
              {aGagne ? <Coeur taille={72} /> : <Eclair taille={72} />}
            </motion.div>
            <p className="text-[20px] font-black leading-tight">{TEXTES[resultat.resultat](resultat.versPrenom)}</p>
            <p className="text-[14px] font-extrabold text-doux">
              {resultat.scoreDe} / 3 contre {resultat.scoreVers} / 3
            </p>
            {aGagne && (
              <p className="text-[14px] font-extrabold text-corail-fonce">Tu as gagné un cœur !</p>
            )}
            <p className="text-[14px] font-extrabold text-doux">Touche l’écran pour continuer</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
