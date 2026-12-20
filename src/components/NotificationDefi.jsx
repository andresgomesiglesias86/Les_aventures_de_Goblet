import { useStore, MATIERES } from '../state/store.js'
import { Eclair } from './Icones.jsx'
import Notification from './Notification.jsx'

const SECOUSSE = { animate: { rotate: [0, -8, 8, 0] }, transition: { duration: 0.6, repeat: Infinity, repeatDelay: 0.6 } }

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
    <Notification element={defi} icone={<Eclair taille={72} />} mouvement={SECOUSSE}>
      {() => (
        <>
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
            <button type="button" onClick={defiRecuFerme} className="rounded-full px-6 py-3 text-[15px] font-extrabold text-doux">
              Fermer
            </button>
          </div>
        </>
      )}
    </Notification>
  )
}
