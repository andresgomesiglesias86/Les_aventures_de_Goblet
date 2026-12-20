import { useStore } from '../state/store.js'
import { Eclair, Coeur } from './Icones.jsx'
import Notification from './Notification.jsx'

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
    <Notification element={resultat} onFermer={resultatDefiFerme} icone={aGagne ? <Coeur taille={72} /> : <Eclair taille={72} />}>
      {() => (
        <>
          <p className="text-[20px] font-black leading-tight">{TEXTES[resultat.resultat](resultat.versPrenom)}</p>
          <p className="text-[14px] font-extrabold text-doux">
            {resultat.scoreDe} / 3 contre {resultat.scoreVers} / 3
          </p>
          {aGagne && <p className="text-[14px] font-extrabold text-corail-fonce">Tu as gagné un cœur !</p>}
        </>
      )}
    </Notification>
  )
}
