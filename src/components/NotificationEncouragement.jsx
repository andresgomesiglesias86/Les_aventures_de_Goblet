import { useStore } from '../state/store.js'
import { texteEncouragement } from '../config/encouragements.js'
import { BulleEncouragement } from './Icones.jsx'
import Notification from './Notification.jsx'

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
    <Notification element={encouragement} onFermer={encouragementRecuAnime} icone={<BulleEncouragement taille={72} />}>
      {() => (
        <>
          <p className="text-[20px] font-black leading-tight">{encouragement.dePrenom} t’envoie un message :</p>
          <p className="text-[17px] font-extrabold text-corail">« {texteEncouragement(encouragement.clePhrase)} »</p>
        </>
      )}
    </Notification>
  )
}
