import { AnimatePresence, motion } from 'framer-motion'
import { useStore } from '../state/store.js'
import { texteEncouragement } from '../config/encouragements.js'
import { BulleEncouragement } from './Icones.jsx'

/**
 * Affiche, par-dessus l'écran courant, l'encouragement reçu d'un camarade
 * depuis la dernière visite : un à la fois, en file (voir
 * `fileEncouragementsRecus` du store). Se ferme au clic, comme
 * `AnimationCoeurRecu`.
 */
export default function NotificationEncouragement() {
  const fileEncouragementsRecus = useStore((e) => e.fileEncouragementsRecus)
  const encouragementRecuAnime = useStore((e) => e.encouragementRecuAnime)
  const encouragement = fileEncouragementsRecus[0]

  return (
    <AnimatePresence>
      {encouragement && (
        <motion.div
          key={encouragement.id}
          className="fixed inset-0 z-50 flex items-center justify-center bg-encre/40 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={encouragementRecuAnime}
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
              <BulleEncouragement taille={72} />
            </motion.div>
            <p className="text-[20px] font-black leading-tight">{encouragement.dePrenom} t’envoie un message :</p>
            <p className="text-[17px] font-extrabold text-corail">
              « {texteEncouragement(encouragement.clePhrase)} »
            </p>
            <p className="text-[14px] font-extrabold text-doux">Touche l’écran pour continuer</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
