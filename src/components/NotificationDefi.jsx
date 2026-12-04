import { AnimatePresence, motion } from 'framer-motion'
import { useStore, MATIERES } from '../state/store.js'
import { Eclair } from './Icones.jsx'

/**
 * Affiche, par-dessus l'écran courant, le défi reçu d'un camarade depuis la
 * dernière visite : un à la fois, en file (voir `fileDefisRecus` du store).
 * « Relever le défi » démarre tout de suite la manche retour (3 questions sur
 * le même sujet que l'expéditeur) ; « Fermer » ferme juste la
 * notification, le défi reste disponible et pourra être relevé une prochaine
 * fois (voir `defiRecuFerme`).
 */
export default function NotificationDefi() {
  const fileDefisRecus = useStore((e) => e.fileDefisRecus)
  const defiRecuFerme = useStore((e) => e.defiRecuFerme)
  const demarrerDefiRetour = useStore((e) => e.demarrerDefiRetour)
  const matiereActive = useStore((e) => e.matiereActive)
  const defi = fileDefisRecus[0]

  const matiere = MATIERES[matiereActive]
  const nomCompetence = defi ? matiere.competences[defi.competenceId]?.nomCourt ?? 'un sujet' : ''

  return (
    <AnimatePresence>
      {defi && (
        <motion.div
          key={defi.id}
          className="fixed inset-0 z-50 flex items-center justify-center bg-encre/40 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="flex flex-col items-center gap-3 rounded-4xl bg-white px-8 py-7 text-center"
            style={{ boxShadow: '0 8px 0 rgba(58,46,57,0.12)' }}
            initial={{ scale: 0.6, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 18 }}
          >
            <motion.div animate={{ rotate: [0, -8, 8, 0] }} transition={{ duration: 0.6, repeat: Infinity, repeatDelay: 0.6 }}>
              <Eclair taille={72} />
            </motion.div>
            <p className="text-[20px] font-black leading-tight">{defi.dePrenom} te lance un défi !</p>
            <p className="text-[14px] font-extrabold text-doux">
              3 questions sur « {nomCompetence} » — {defi.dePrenom} a obtenu {defi.scoreDe} / 3
            </p>
            <div className="mt-2 flex w-full flex-col gap-2.5">
              <button
                type="button"
                onClick={demarrerDefiRetour}
                className="rounded-full bg-[#2B7A45] px-6 py-3 text-[16px] font-black text-white"
                style={{ boxShadow: '0 5px 0 #1E5A32' }}
              >
                Relever le défi
              </button>
              <button
                type="button"
                onClick={defiRecuFerme}
                className="rounded-full px-6 py-3 text-[15px] font-extrabold text-doux"
              >
                Fermer
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
