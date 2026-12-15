import { useState, useRef } from 'react'
import { useStore, capitaliser } from '../state/store.js'
import Goblet from '../components/Goblet.jsx'
import { Page, Bulle } from '../components/Ui.jsx'
import { trouverCamarade, synchroniserPersonnage } from '../services/classe.js'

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
 * Déroulé en deux phases bien séparées, pour éviter une course avec
 * `synchroniserPersonnageMaintenant` (`App.jsx`) : dès que `profilRenseigne`
 * devient vrai, celle-ci relit tout de suite Supabase, et si la ligne n'y est
 * pas *encore* (écriture pas terminée), elle efface le profil local en
 * croyant le personnage supprimé — d'où l'écran « Oups, il faut te
 * reconnecter ! » et, en re-saisissant le même nom, un doublon dans la
 * galerie de classe (nouveau `deviceId` pour le même prénom + nom).
 *
 * Phase 1 (ce clic sur « Jouer ! ») : on vérifie seulement si un personnage
 * de ce nom existe déjà dans la classe (même logique que « Charger » sur
 * l'écran Parents) et, s'il n'existe pas, on le crée tout de suite dans
 * Supabase (`synchroniserPersonnage`, attendu) — mais on n'écrit encore rien
 * dans le store local, donc `profilRenseigne` reste faux et cet écran reste
 * affiché. Le petit message chaleureux (reprise ou création, tiré au sort)
 * ne s'affiche qu'une fois cette écriture confirmée.
 *
 * Phase 2 (clic sur « Continuer » qui suit) : le personnage existe à coup
 * sûr côté Supabase, on peut donc charger en toute sécurité son profil dans
 * le store (`reprendrePersonnageCamarade` ou `reglerIdentite`) — la
 * resynchronisation qui suivra ne trouvera plus jamais une ligne manquante.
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
  const [erreur, setErreur] = useState(null)

  // Phase 2 (posée par la phase 1, jouée au clic sur « Continuer ») : charge
  // dans le store le camarade trouvé, ou l'identité tout juste créée en base.
  const chargementEnAttente = useRef(null)

  const valider = async (e) => {
    e.preventDefault()
    const nomPropre = nom.trim()
    const prenomPropre = prenom.trim()
    if (prenomPropre === '' || nomPropre === '') return

    setEnCours(true)
    const trouve = await trouverCamarade(nomPropre, prenomPropre, donnees.deviceId)

    if (!trouve) {
      // Personnage neuf : on le crée tout de suite dans Supabase (attendu)
      // avant d'afficher le message — sans ça, la relecture que fera
      // `App.jsx` dès la phase 2 (`synchroniserPersonnageMaintenant`)
      // pourrait arriver avant que cette écriture soit visible côté serveur,
      // et croire à tort le personnage supprimé.
      const ecriture = await synchroniserPersonnage({
        ...donnees,
        profil: { ...donnees.profil, nom: capitaliser(nomPropre), prenom: capitaliser(prenomPropre) },
      })
      // Écriture refusée ou hors ligne : continuer ferait croire le
      // personnage supprimé juste après. On laisse l'enfant réessayer.
      if (ecriture?.ok === false) {
        setEnCours(false)
        setErreur('Oups, Goblet n’arrive pas à joindre la classe. Vérifie internet et réessaie !')
        return
      }
    }
    setEnCours(false)
    setErreur(null)

    // Pose le message avant que la phase 2 ne charge l'identité : `App.jsx`
    // relit `profilPret` et `messageBienvenue` au même rendu, donc l'un et
    // l'autre doivent être à jour ensemble pour que l'écran reste affiché.
    if (trouve) {
      chargementEnAttente.current = () => reprendrePersonnageCamarade(trouve)
      useStore.setState({ messageBienvenue: messageAuHasard(MESSAGES_RETOUR, trouve.prenom) })
    } else {
      chargementEnAttente.current = () => reglerIdentite(nomPropre, prenomPropre)
      useStore.setState({ messageBienvenue: messageAuHasard(MESSAGES_CREATION, prenomPropre) })
    }
  }

  const continuer = () => {
    chargementEnAttente.current?.()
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
            {erreur && (
              <p className="text-center text-[14px] font-extrabold leading-snug text-corail-fonce" role="alert">
                {erreur}
              </p>
            )}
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
