import { AnimatePresence, motion } from 'framer-motion'
import { useStore, PRIX_DON_PIECES } from '../state/store.js'
import { Coeur, Piece } from './Icones.jsx'

/**
 * Affiche, par-dessus l'écran courant, le ou les cadeaux (cœur ou pièces)
 * reçus depuis la dernière visite : un à la fois, en file (voir
 * `fileCadeauxRecus` du store). Se ferme au clic, ce qui fait apparaître le
 * suivant s'il y en a un.
 */
export default function AnimationCoeurRecu() {
  const fileCadeauxRecus = useStore((e) => e.fileCadeauxRecus)
  const cadeauRecuAnime = useStore((e) => e.cadeauRecuAnime)
  const cadeau = fileCadeauxRecus[0]
  const estPieces = cadeau?.type === 'pieces'

  return (
    <AnimatePresence>
      {cadeau && (
        <motion.div
          key={cadeau.id}
          className="fixed inset-0 z-50 flex items-center justify-center bg-encre/40 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={cadeauRecuAnime}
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
              {estPieces ? <Piece taille={72} /> : <Coeur taille={72} />}
            </motion.div>
            <p className="text-[20px] font-black leading-tight">
              {estPieces
                ? `${cadeau.dePrenom} t’envoie ${PRIX_DON_PIECES} pièces !`
                : `${cadeau.dePrenom} t’envoie un cœur !`}
            </p>
            <p className="text-[14px] font-extrabold text-doux">Touche l’écran pour continuer</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
