import { motion } from 'framer-motion'
import { useStore } from './state/store.js'
import Accueil from './screens/Accueil.jsx'
import AventureListe from './screens/AventureListe.jsx'
import AventureConfig from './screens/AventureConfig.jsx'
import Aventure from './screens/Aventure.jsx'
import Question from './screens/Question.jsx'
import Resultat from './screens/Resultat.jsx'
import Exercice from './screens/Exercice.jsx'
import FicheDetail from './screens/FicheDetail.jsx'
import Devoir from './screens/Devoir.jsx'
import Classe from './screens/Classe.jsx'
import Boutique from './screens/Boutique.jsx'
import MesObjets from './screens/MesObjets.jsx'
import Parametres from './screens/Parametres.jsx'

const ECRANS = {
  accueil: Accueil,
  aventures: AventureListe,
  'aventure-config': AventureConfig,
  aventure: Aventure,
  question: Question,
  resultat: Resultat,
  exercice: Exercice,
  fiche: FicheDetail,
  devoir: Devoir,
  classe: Classe,
  boutique: Boutique,
  objets: MesObjets,
  parametres: Parametres,
}

export default function App() {
  const ecran = useStore((e) => e.ecran)
  const Composant = ECRANS[ecran] ?? Accueil

  // Pas de `AnimatePresence mode="wait"` ici : il retient l'écran sortant jusqu'à la fin
  // de son animation, ce qui retarde visiblement chaque changement d'écran. On anime
  // seulement l'entrée du nouvel écran, qui apparaît tout de suite.
  return (
    <motion.div key={ecran} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.18 }}>
      <Composant />
    </motion.div>
  )
}
