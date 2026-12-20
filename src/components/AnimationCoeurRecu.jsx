import { useStore, PRIX_DON_PIECES } from '../state/store.js'
import { Coeur, Piece } from './Icones.jsx'
import Notification from './Notification.jsx'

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
    <Notification element={cadeau} onFermer={cadeauRecuAnime} icone={estPieces ? <Piece taille={72} /> : <Coeur taille={72} />}>
      {() => (
        <>
          <p className="text-[20px] font-black leading-tight">
            {estPieces ? `${cadeau.dePrenom} t’envoie ${PRIX_DON_PIECES} pièces !` : `${cadeau.dePrenom} t’envoie un cœur !`}
          </p>
        </>
      )}
    </Notification>
  )
}
