import { AnimatePresence, motion } from 'framer-motion'

const BATTEMENT = { animate: { scale: [1, 1.2, 1] }, transition: { duration: 0.9, repeat: Infinity, ease: 'easeInOut' } }

/**
 * Carte affichée par-dessus l'écran courant pour le premier élément d'une file
 * (`element`, absent si la file est vide). Avec `onFermer`, un clic n'importe
 * où la ferme. `children` est une fonction : elle n'est appelée que s'il y a un
 * élément à afficher.
 */
export default function Notification({ element, onFermer, icone, mouvement = BATTEMENT, children }) {
  return (
    <AnimatePresence>
      {element && (
        <motion.div
          key={element.id}
          className="fixed inset-0 z-50 flex items-center justify-center bg-encre/40 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          {...(onFermer && { onClick: onFermer, role: 'button', tabIndex: 0, 'aria-label': 'Fermer' })}
        >
          <motion.div
            className="flex flex-col items-center gap-3 rounded-4xl bg-white px-8 py-7 text-center"
            style={{ boxShadow: '0 8px 0 rgba(58,46,57,0.12)' }}
            initial={{ scale: 0.6, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 18 }}
          >
            <motion.div {...mouvement}>{icone}</motion.div>
            {children()}
            {onFermer && <p className="text-[14px] font-extrabold text-doux">Touche l’écran pour continuer</p>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
