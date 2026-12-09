import { useState } from 'react'
import { useStore } from '../state/store.js'
import Goblet from '../components/Goblet.jsx'
import { Page, Bulle } from '../components/Ui.jsx'
import { trouverCamarade } from '../services/classe.js'

// Petits mots d'accueil pour un personnage retrouvé, et pour un personnage
// tout neuf : un seul est tiré au sort à chaque connexion, pour varier.
const MESSAGES_RETOUR = [
  'te revoilà, %prenom% ! Goblet a gardé ta place au chaud.',
  'ni hop, %prenom% est de retour ! Goblet a fait la fête tout seul en t’attendant.',
  'youpi, %prenom% ! Tes pièces et tes médailles t’attendaient sagement.',
]
const MESSAGES_CREATION = [
  'enchanté, %prenom% ! Goblet est tout content d’avoir un·e nouvel·le ami·e.',
  'bienvenue, %prenom% ! Une toute nouvelle aventure commence pour toi et Goblet.',
  'coucou %prenom% ! Goblet enfile ses chaussettes de fête pour te souhaiter la bienvenue.',
]

function messageAuHasard(messages, prenom) {
  const choisi = messages[Math.floor(Math.random() * messages.length)]
  return choisi.replace('%prenom%', prenom)
}

/**
 * Premier lancement, avant tout accès au jeu : aucun prénom n'a encore été
 * renseigné (voir `profilRenseigne` dans `state/store.js`). On demande le
 * prénom et le nom de l'enfant (tous deux obligatoires, le nom sert avec le
 * prénom à l'identifier de façon unique dans la galerie de classe).
 *
 * `reconnexion` (voir `profilSupprime` dans `state/store.js`) : ce n'est pas
 * un premier lancement, mais le personnage a été supprimé de la galerie de
 * classe pendant que l'app était fermée. Même écran, phrase d'accroche
 * adaptée au lieu du « Salut ! » du tout premier lancement.
 *
 * On vérifie d'abord si un personnage de ce nom existe déjà dans la classe
 * (même logique que « Charger » sur l'écran Parents), puis on écrit tout de
 * suite dans le store (`reprendrePersonnageCamarade` ou `reglerIdentite`) et
 * on affiche un petit message chaleureux (reprise ou création, tiré au sort
 * parmi quelques variantes). L'enfant est donc déjà connecté·e dès ce
 * premier (et seul) clic sur « Jouer ! » ; le clic sur « Continuer » qui
 * suit ne fait plus qu'entrer dans le jeu, sans autre effet de bord — avant,
 * cette étape n'écrivait rien, ce qui pouvait laisser l'enfant « à moitié
 * connecté·e » si elle abandonnait entre les deux clics (ex. rechargement de
 * page), et la faire recommencer en créant un doublon dans la galerie de
 * classe (nouveau `deviceId` pour le même prénom + nom).
 *
 * `App.jsx` ne quitte cet écran que lorsque la navigation est explicitement
 * réinitialisée par ces deux actions du store : le message reste donc
 * affiché jusqu'au clic sur « Continuer », même si `profilRenseigne` est
 * déjà vrai entre-temps (voir `reinitialiserNavigation` dans ces actions).
 */
export default function Bienvenue({ reconnexion = false }) {
  const donnees = useStore((e) => e.donnees)
  const reglerIdentite = useStore((e) => e.reglerIdentite)
  const reprendrePersonnageCamarade = useStore((e) => e.reprendrePersonnageCamarade)
  const messageBienvenue = useStore((e) => e.messageBienvenue)
  const acquitterMessageBienvenue = useStore((e) => e.acquitterMessageBienvenue)
  const [prenom, setPrenom] = useState('')
  const [nom, setNom] = useState('')
  const [enCours, setEnCours] = useState(false)

  const valider = async (e) => {
    e.preventDefault()
    const nomPropre = nom.trim()
    const prenomPropre = prenom.trim()
    if (prenomPropre === '' || nomPropre === '') return

    setEnCours(true)
    const trouve = await trouverCamarade(nomPropre, prenomPropre, donnees.deviceId)
    setEnCours(false)

    // Pose le message avant d'écrire l'identité : `App.jsx` relit `profilPret`
    // et `messageBienvenue` au même rendu, donc l'un et l'autre doivent être
    // à jour ensemble pour que l'écran reste affiché avec son message.
    if (trouve) {
      useStore.setState({ messageBienvenue: messageAuHasard(MESSAGES_RETOUR, trouve.prenom) })
      reprendrePersonnageCamarade(trouve)
    } else {
      useStore.setState({ messageBienvenue: messageAuHasard(MESSAGES_CREATION, prenomPropre) })
      reglerIdentite(nomPropre, prenomPropre)
    }
  }

  const continuer = () => {
    // Reconnexion réussie : l'écran dédié ne doit pas réapparaître après coup
    // (ex. si l'enfant revient plus tard sur cet écran pour une autre raison).
    if (reconnexion) useStore.setState({ profilSupprime: false })
    acquitterMessageBienvenue()
  }

  return (
    <Page>
      <div className="flex flex-1 flex-col items-center justify-center gap-6 py-6">
        <Goblet taille={150} humeur={messageBienvenue ? 'danse' : 'saut'} />

        <Bulle className="text-center" role="status">
          {messageBienvenue ??
            (reconnexion
              ? 'Oups, il faut te reconnecter ! Comment t’appelles-tu déjà ?'
              : 'Salut ! Comment t’appelles-tu ?')}
        </Bulle>

        {messageBienvenue ? (
          <button type="button" className="bouton-principal w-full" onClick={continuer}>
            Jouer !
          </button>
        ) : (
          <form onSubmit={valider} className="flex w-full flex-col gap-3">
            <input
              type="text"
              value={prenom}
              onChange={(e) => setPrenom(e.target.value)}
              className="champ text-center"
              maxLength={20}
              placeholder="Ton prénom"
              aria-label="Ton prénom"
              autoFocus
            />
            <input
              type="text"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              className="champ text-center"
              maxLength={20}
              placeholder="Ton nom"
              aria-label="Ton nom de famille"
            />
            <button
              type="submit"
              className="bouton-principal w-full"
              disabled={enCours || prenom.trim() === '' || nom.trim() === ''}
            >
              Jouer !
            </button>
          </form>
        )}
      </div>
    </Page>
  )
}
