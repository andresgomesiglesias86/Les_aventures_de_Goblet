import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { registerSW } from 'virtual:pwa-register'
import { useStore, profilRenseigne } from './state/store.js'
import Bienvenue from './screens/Bienvenue.jsx'
import NouveautesVersion, { nouveautesDejaVues, marquerNouveautesVues } from './components/NouveautesVersion.jsx'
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
import AdminConnexion from './screens/AdminConnexion.jsx'
import Admin from './screens/Admin.jsx'
import AnimationCoeurRecu from './components/AnimationCoeurRecu.jsx'
import NotificationDefi from './components/NotificationDefi.jsx'
import NotificationResultatDefi from './components/NotificationResultatDefi.jsx'
import NotificationEncouragement from './components/NotificationEncouragement.jsx'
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
  'admin-connexion': AdminConnexion,
  admin: Admin,
}

export default function App() {
  const ecran = useStore((e) => e.ecran)
  const profilPret = useStore((e) => profilRenseigne(e.donnees))
  const deviceId = useStore((e) => e.donnees.deviceId)
  const profilSupprime = useStore((e) => e.profilSupprime)
  const messageBienvenue = useStore((e) => e.messageBienvenue)
  const Composant = ECRANS[ecran] ?? Accueil
  const chargerCadeauxRecus = useStore((e) => e.chargerCadeauxRecus)
  const chargerDefisRecus = useStore((e) => e.chargerDefisRecus)
  const chargerResultatsDefisRecus = useStore((e) => e.chargerResultatsDefisRecus)
  const chargerEncouragementsRecus = useStore((e) => e.chargerEncouragementsRecus)
  const synchroniserPersonnageMaintenant = useStore((e) => e.synchroniserPersonnageMaintenant)
  const chargerSujetsDesactivesGlobalement = useStore((e) => e.chargerSujetsDesactivesGlobalement)

  // Les quatre files (cadeaux, défis reçus, résultats de défis lancés,
  // encouragements) peuvent se remplir en même temps au démarrage : on les
  // affiche l'une après l'autre plutôt que superposées, dans cet ordre de
  // priorité fixe.
  const cadeauxEnAttente = useStore((e) => e.fileCadeauxRecus.length > 0)
  const defisEnAttente = useStore((e) => e.fileDefisRecus.length > 0)
  const resultatsDefisEnAttente = useStore((e) => e.fileResultatsDefisRecus.length > 0)

  // Pop-up « Quoi de neuf » : une seule fois par appareil, et seulement pour
  // un personnage déjà existant (pas au tout premier lancement, où l'écran
  // Bienvenue occupe déjà tout l'écran et où il n'y a rien à « redécouvrir »).
  const [nouveautesOuvertes, setNouveautesOuvertes] = useState(false)
  useEffect(() => {
    if (profilPret && !nouveautesDejaVues()) {
      // Marqué « vu » dès l'affichage (et non à la fermeture) : un rechargement
      // ou une fermeture de l'app sans cliquer sur le bouton ne le refait pas revenir.
      marquerNouveautesVues()
      setNouveautesOuvertes(true)
    }
  }, [profilPret])

  // Pile des écrans visités, pour que le bouton « retour » du navigateur/tablette
  // revienne à l'écran précédent de l'app au lieu de quitter la page.
  const pile = useRef(['accueil'])
  const enPopstate = useRef(false)

  // Au démarrage, et à chaque changement de personnage actif (reprise du
  // profil d'un camarade via Bienvenue, voir `reprendrePersonnageCamarade`) :
  // les cadeaux, défis et encouragements reçus depuis la dernière visite
  // s'affichent par-dessus l'écran, quel qu'il soit (voir AnimationCoeurRecu,
  // NotificationDefi, NotificationEncouragement). Sans `deviceId` en
  // dépendance, reprendre un profil alors que `profilPret` était déjà vrai ne
  // redéclencherait rien tant que la page n'est pas rechargée. Tant que le
  // profil n'est pas renseigné (premier lancement), il n'y a pas encore de
  // personnage à synchroniser.
  useEffect(() => {
    if (profilPret) {
      chargerCadeauxRecus()
      chargerDefisRecus()
      chargerResultatsDefisRecus()
      chargerEncouragementsRecus()
    }
  }, [profilPret, deviceId, chargerCadeauxRecus, chargerDefisRecus, chargerResultatsDefisRecus, chargerEncouragementsRecus])

  // Réglage admin global (sujets désactivés pour toute la classe) : chargé une
  // fois au démarrage, indépendamment du profil (l'écran Admin n'en a pas besoin).
  useEffect(() => {
    chargerSujetsDesactivesGlobalement()
  }, [chargerSujetsDesactivesGlobalement])

  // Mise à jour du service worker (nouveau déploiement) : jamais appliquée
  // automatiquement, sans quoi la page se rechargerait en silence en pleine
  // saisie du prénom/nom sur l'écran Bienvenue, annulant la création en cours
  // et forçant l'enfant à recommencer (ce qui a créé des doublons dans la
  // galerie de classe, un même enfant se retrouvant avec deux `deviceId`).
  // On n'applique la mise à jour que si le profil est déjà renseigné, jamais
  // pendant l'écran Bienvenue ; si elle arrive pendant cet écran, on la
  // retente dès que `profilPret` devient vrai (voir l'effet suivant).
  const miseAJourEnAttente = useRef(null)
  useEffect(() => {
    miseAJourEnAttente.current = registerSW({
      immediate: true,
      onNeedRefresh() {},
    })
  }, [])

  useEffect(() => {
    if (profilPret) miseAJourEnAttente.current?.()
  }, [profilPret])

  // Au chargement de la page, et à chaque changement de personnage actif :
  // relit d'abord les pièces/cœurs reçus pendant que l'app était fermée (voir
  // `synchroniserPersonnageMaintenant`), puis repousse l'état courant vers la
  // galerie de classe.
  useEffect(() => {
    if (profilPret) synchroniserPersonnageMaintenant()
  }, [profilPret, deviceId, synchroniserPersonnageMaintenant])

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
  // avant une (re)connexion. On reste aussi sur cet écran tant que le petit
  // mot de bienvenue n'a pas été lu (`messageBienvenue`), même si le profil
  // vient d'être renseigné par ce même écran.
  if (!profilPret || messageBienvenue) return <Bienvenue reconnexion={profilSupprime} />

  // Pas de `AnimatePresence mode="wait"` ici : il retient l'écran sortant jusqu'à la fin
  // de son animation, ce qui retarde visiblement chaque changement d'écran. On anime
  // seulement l'entrée du nouvel écran, qui apparaît tout de suite.
  return (
    <>
      <motion.div key={ecran} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.18 }}>
        <Composant />
        {nouveautesOuvertes ? (
          <NouveautesVersion
            onFermer={() => {
              marquerNouveautesVues()
              setNouveautesOuvertes(false)
            }}
          />
        ) : cadeauxEnAttente ? (
          <AnimationCoeurRecu />
        ) : defisEnAttente ? (
          <NotificationDefi />
        ) : resultatsDefisEnAttente ? (
          <NotificationResultatDefi />
        ) : (
          <NotificationEncouragement />
        )}
      </motion.div>
      <InstallationPWA />
    </>
  )
}
