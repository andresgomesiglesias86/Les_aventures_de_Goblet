import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Fermer } from './Icones.jsx'

const CLE_REFUS = 'goblet-installation-refusee-le'
const JOURS_AVANT_NOUVELLE_PROPOSITION = 7

function estDejaInstallee() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true
}

function estIOS() {
  return /iphone|ipad|ipod/i.test(window.navigator.userAgent)
}

function refusRecent() {
  const valeur = window.localStorage.getItem(CLE_REFUS)
  if (!valeur) return false
  const jours = (Date.now() - Number(valeur)) / (1000 * 60 * 60 * 24)
  return jours < JOURS_AVANT_NOUVELLE_PROPOSITION
}

/**
 * Bannière proposant d'installer l'app sur l'écran d'accueil, pour jouer en
 * plein écran sans la barre d'adresse ni les boutons du navigateur. Sur
 * Android/Chrome, on déclenche la vraie invite d'installation ; sur iOS, où
 * cette invite n'existe pas, on affiche la marche à suivre manuelle.
 */
export default function InstallationPWA() {
  const [evenementInstallation, setEvenementInstallation] = useState(null)
  const [surIOS, setSurIOS] = useState(false)

  useEffect(() => {
    if (estDejaInstallee() || refusRecent()) return undefined

    if (estIOS()) {
      setSurIOS(true)
      return undefined
    }

    const surInvite = (evenement) => {
      evenement.preventDefault()
      setEvenementInstallation(evenement)
    }
    window.addEventListener('beforeinstallprompt', surInvite)
    return () => window.removeEventListener('beforeinstallprompt', surInvite)
  }, [])

  const visible = surIOS || Boolean(evenementInstallation)

  function fermer() {
    window.localStorage.setItem(CLE_REFUS, String(Date.now()))
    setSurIOS(false)
    setEvenementInstallation(null)
  }

  async function installer() {
    evenementInstallation.prompt()
    await evenementInstallation.userChoice
    setEvenementInstallation(null)
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-xl rounded-4xl bg-white p-4"
          style={{ boxShadow: '0 6px 0 rgba(58,46,57,0.12)' }}
        >
          <div className="flex items-start gap-3">
            <div className="flex-1">
              <p className="text-[15px] font-black leading-tight text-encre">Installe l'application</p>
              {surIOS ? (
                <p className="mt-1 text-[13px] font-extrabold leading-snug text-doux">
                  Appuie sur Partager, puis « Sur l'écran d'accueil », pour jouer en plein écran.
                </p>
              ) : (
                <p className="mt-1 text-[13px] font-extrabold leading-snug text-doux">
                  Ajoute Goblet à l'écran d'accueil pour jouer en plein écran, sans le navigateur.
                </p>
              )}
            </div>
            <button type="button" onClick={fermer} className="rond shrink-0" aria-label="Fermer">
              <Fermer />
            </button>
          </div>

          {!surIOS && (
            <button type="button" onClick={installer} className="bouton bouton-principal mt-3 w-full">
              Installer
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
