import { useState, useRef } from 'react'
import { useStore } from '../state/store.js'
import Goblet from '../components/Goblet.jsx'
import { Page, Bulle } from '../components/Ui.jsx'
import { trouverCamarade, CLASSES } from '../services/classe.js'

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
 * (même logique que « Charger » sur l'écran Parents) et on affiche un petit
 * message chaleureux (reprise ou création, tiré au sort parmi quelques
 * variantes) — mais on n'écrit dans le store (`reprendrePersonnageCamarade`
 * ou `reglerIdentite`) qu'au clic sur « Jouer ! » qui suit ce message : sans
 * ça, `App.jsx` quitterait cet écran dès `profilRenseigne` devenu vrai, avant
 * que l'enfant ait pu lire le message.
 */
export default function Bienvenue({ reconnexion = false }) {
  const donnees = useStore((e) => e.donnees)
  const reglerIdentite = useStore((e) => e.reglerIdentite)
  const reprendrePersonnageCamarade = useStore((e) => e.reprendrePersonnageCamarade)
  const [prenom, setPrenom] = useState('')
  const [nom, setNom] = useState('')
  const [enCours, setEnCours] = useState(false)
  // Message d'accueil une fois le personnage trouvé (null = pas encore). Tant
  // qu'il est affiché, on ne touche pas encore au store : `App.jsx` quitte cet
  // écran dès que `profilRenseigne` devient vrai, ce qui couperait le message
  // avant que l'enfant ait pu le lire.
  const [bienvenue, setBienvenue] = useState(null)
  // Vrai seulement quand aucun camarade n'a été trouvé (vraie création) :
  // demande alors la classe à rejoindre avant que « Jouer ! » devienne actif.
  // Une reprise de personnage garde la classe où il existe déjà.
  const [creationSansClasse, setCreationSansClasse] = useState(false)
  const [classeChoisie, setClasseChoisie] = useState(null)
  // Action à effectuer une fois le message lu (posée après la recherche, jouée
  // au clic sur « Continuer »).
  const entreeEnAttente = useRef(null)

  const valider = async (e) => {
    e.preventDefault()
    const nomPropre = nom.trim()
    const prenomPropre = prenom.trim()
    if (prenomPropre === '' || nomPropre === '') return

    setEnCours(true)
    const trouve = await trouverCamarade(nomPropre, prenomPropre, donnees.deviceId, donnees.classeId)
    setEnCours(false)

    if (trouve) {
      entreeEnAttente.current = () => reprendrePersonnageCamarade(trouve)
      setBienvenue(messageAuHasard(MESSAGES_RETOUR, trouve.prenom))
    } else {
      // La classe n'est choisie qu'après ce message (voir le sélecteur plus
      // bas) : on lit `classeChoisie` au moment de `continuer`, pas ici, où
      // elle vaut encore `null`.
      entreeEnAttente.current = (classeId) => reglerIdentite(nomPropre, prenomPropre, classeId)
      setCreationSansClasse(true)
      setBienvenue(messageAuHasard(MESSAGES_CREATION, prenomPropre))
    }
  }

  const continuer = () => {
    entreeEnAttente.current?.(classeChoisie)
    // Reconnexion réussie : l'écran dédié ne doit pas réapparaître après coup
    // (ex. si l'enfant revient plus tard sur cet écran pour une autre raison).
    if (reconnexion) useStore.setState({ profilSupprime: false })
  }

  return (
    <Page>
      <div className="flex flex-1 flex-col items-center justify-center gap-6 py-6">
        <Goblet taille={150} humeur={bienvenue ? 'danse' : 'saut'} />

        <Bulle className="text-center" role="status">
          {bienvenue ??
            (reconnexion
              ? 'Oups, il faut te reconnecter ! Comment t’appelles-tu déjà ?'
              : 'Salut ! Comment t’appelles-tu ?')}
        </Bulle>

        {bienvenue ? (
          <>
            {creationSansClasse && (
              <div className="flex w-full flex-col gap-2.5">
                <p className="text-center text-[14px] font-extrabold text-doux">Quelle est ta classe ?</p>
                <div className="flex gap-2">
                  {CLASSES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setClasseChoisie(c.id)}
                      aria-pressed={classeChoisie === c.id}
                      className={`flex-1 rounded-2xl py-2.5 text-[15px] font-black transition-colors ${
                        classeChoisie === c.id ? 'bg-corail text-white' : 'bg-white text-doux'
                      }`}
                    >
                      {c.nom}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <button
              type="button"
              className="bouton-principal w-full"
              onClick={continuer}
              disabled={creationSansClasse && !classeChoisie}
            >
              Jouer !
            </button>
          </>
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
