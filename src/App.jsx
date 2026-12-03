import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { useStore } from './state/store.js'
import Accueil from './screens/Accueil.jsx'
import AventureListe from './screens/AventureListe.jsx'
import AventureConfig from './screens/AventureConfig.jsx'
import Aventure from './screens/Aventure.jsx'
import IntroMonde from './screens/IntroMonde.jsx'
import Question from './screens/Question.jsx'
import Resultat from './screens/Resultat.jsx'
import Exercice from './screens/Exercice.jsx'
import FicheDetail from './screens/FicheDetail.jsx'
import Devoir from './screens/Devoir.jsx'
import Classe from './screens/Classe.jsx'
import Boutique from './screens/Boutique.jsx'
import MesObjets from './screens/MesObjets.jsx'
import Parents from './screens/Parents.jsx'
import AnimationCoeurRecu from './components/AnimationCoeurRecu.jsx'
import InstallationPWA from './components/InstallationPWA.jsx'

const ECRANS = {
  accueil: Accueil,
  aventures: AventureListe,
  'aventure-config': AventureConfig,
  aventure: Aventure,
  'intro-monde': IntroMonde,
  question: Question,
  resultat: Resultat,
  exercice: Exercice,
  fiche: FicheDetail,
  devoir: Devoir,
  classe: Classe,
  boutique: Boutique,
  objets: MesObjets,
  parents: Parents,
}

export default function App() {
  const ecran = useStore((e) => e.ecran)
  const Composant = ECRANS[ecran] ?? Accueil
  const chargerCadeauxRecus = useStore((e) => e.chargerCadeauxRecus)
  const synchroniserPersonnageMaintenant = useStore((e) => e.synchroniserPersonnageMaintenant)

  // Pile des écrans visités, pour que le bouton « retour » du navigateur/tablette
  // revienne à l'écran précédent de l'app au lieu de quitter la page.
  const pile = useRef(['accueil'])
  const enPopstate = useRef(false)

  // Une seule fois au démarrage : les cadeaux reçus depuis la dernière visite
  // s'animent par-dessus l'écran, quel qu'il soit (voir AnimationCoeurRecu).
  useEffect(() => {
    chargerCadeauxRecus()
  }, [chargerCadeauxRecus])

  // Au chargement de la page, l'état local (pièces, médailles...) peut avoir
  // changé depuis la dernière synchro (fermeture de l'app avant une sync,
  // session précédente hors ligne...) : on repousse l'état courant par sécurité.
  useEffect(() => {
    synchroniserPersonnageMaintenant()
  }, [synchroniserPersonnageMaintenant])

  useEffect(() => {
    if (enPopstate.current) {
      enPopstate.current = false
      return
    }
    const sommet = pile.current[pile.current.length - 1]
    if (sommet === ecran) return
    pile.current.push(ecran)
    window.history.pushState({ profondeur: pile.current.length - 1 }, '')
  }, [ecran])

  useEffect(() => {
    window.history.replaceState({ profondeur: 0 }, '')
    const surPopstate = () => {
      if (pile.current.length > 1) pile.current.pop()
      const precedent = pile.current[pile.current.length - 1]
      enPopstate.current = true
      useStore.setState({ ecran: precedent })
    }
    window.addEventListener('popstate', surPopstate)
    return () => window.removeEventListener('popstate', surPopstate)
  }, [])

  // Pas de `AnimatePresence mode="wait"` ici : il retient l'écran sortant jusqu'à la fin
  // de son animation, ce qui retarde visiblement chaque changement d'écran. On anime
  // seulement l'entrée du nouvel écran, qui apparaît tout de suite.
  return (
    <>
      <motion.div key={ecran} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.18 }}>
        <Composant />
        <AnimationCoeurRecu />
      </motion.div>
      <InstallationPWA />
    </>
  )
}
