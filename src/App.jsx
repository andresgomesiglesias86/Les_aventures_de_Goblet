import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { useStore, profilRenseigne } from './state/store.js'
import Bienvenue from './screens/Bienvenue.jsx'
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
  // « boutique » reste routée vers le même écran fusionné, pour toute ancienne
  // référence (ex. liens restés en mémoire côté installation PWA déjà ouverte).
  boutique: MesObjets,
  objets: MesObjets,
  parents: Parents,
}

export default function App() {
  const ecran = useStore((e) => e.ecran)
  const profilPret = useStore((e) => profilRenseigne(e.donnees))
  const profilSupprime = useStore((e) => e.profilSupprime)
  const Composant = ECRANS[ecran] ?? Accueil
  const chargerCadeauxRecus = useStore((e) => e.chargerCadeauxRecus)
  const synchroniserPersonnageMaintenant = useStore((e) => e.synchroniserPersonnageMaintenant)

  // Pile des écrans visités, pour que le bouton « retour » du navigateur/tablette
  // revienne à l'écran précédent de l'app au lieu de quitter la page.
  const pile = useRef(['accueil'])
  const enPopstate = useRef(false)

  // Une seule fois au démarrage : les cadeaux reçus depuis la dernière visite
  // s'animent par-dessus l'écran, quel qu'il soit (voir AnimationCoeurRecu).
  // Tant que le profil n'est pas renseigné (premier lancement), il n'y a pas
  // encore de personnage à synchroniser.
  useEffect(() => {
    if (profilPret) chargerCadeauxRecus()
  }, [profilPret, chargerCadeauxRecus])

  // Au chargement de la page : relit d'abord les pièces/cœurs reçus pendant
  // que l'app était fermée (voir `synchroniserPersonnageMaintenant`), puis
  // repousse l'état courant vers la galerie de classe.
  useEffect(() => {
    if (profilPret) synchroniserPersonnageMaintenant()
  }, [profilPret, synchroniserPersonnageMaintenant])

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

  // Premier lancement (prénom pas encore renseigné) ou personnage supprimé de
  // la galerie de classe pendant que l'app était fermée (voir
  // `synchroniserPersonnageMaintenant`) : aucun écran du jeu n'est accessible
  // avant une (re)connexion.
  if (!profilPret) return <Bienvenue reconnexion={profilSupprime} />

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
