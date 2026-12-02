import { motion } from 'framer-motion'
import { useStore, MATIERES } from '../state/store.js'
import Goblet from '../components/Goblet.jsx'
import { Page } from '../components/Ui.jsx'
import { Jouer, Fermer } from '../components/Icones.jsx'
import { DecorMap } from '../components/DecorAventure.jsx'

const LARGEUR_DECOR = 390
const HAUTEUR_DECOR = 560

/**
 * Courte scène d'intro jouée une seule fois, à la première arrivée sur un
 * monde : Goblet traverse le décor du monde pendant qu'un texte le présente.
 * Marquée vue (`marquerCinematiqueVue`) dès l'affichage, pour ne jamais se
 * rejouer sur cette aventure.
 */
export default function IntroMonde() {
  const donnees = useStore((e) => e.donnees)
  const aventureActive = useStore((e) => e.aventureActive)
  const aller = useStore((e) => e.aller)
  const marquerCinematiqueVue = useStore((e) => e.marquerCinematiqueVue)

  const instance = donnees.aventures.find((a) => a.id === aventureActive)
  const matiere = MATIERES[instance?.idMatiere ?? 'maths']
  const monde = instance ? matiere.mondes[instance.mondeActifIndex ?? 0] : null

  if (!instance || !monde) {
    aller('aventures')
    return null
  }

  const continuer = () => {
    marquerCinematiqueVue(monde.id)
    aller('aventure')
  }

  return (
    <Page>
      <div className="flex flex-1 flex-col gap-4">
        <div className="relative flex-1 overflow-hidden rounded-4xl">
          <DecorMap theme={monde.decor} largeur={LARGEUR_DECOR} hauteur={HAUTEUR_DECOR} />

          {/* Croix pour revenir directement à l'accueil, sans jouer l'intro. */}
          <button
            type="button"
            onClick={() => aller('accueil')}
            aria-label="Retour à l'accueil"
            className="rond absolute left-3 top-3 z-10 bg-white/90"
          >
            <Fermer />
          </button>

          {/* Goblet traverse le décor de gauche à droite, puis s'arrête au centre. */}
          <motion.div
            className="absolute bottom-10"
            initial={{ left: -80 }}
            animate={{ left: '50%' }}
            transition={{ duration: 1.8, ease: 'easeInOut' }}
            style={{ marginLeft: -64 }}
          >
            <Goblet taille={128} humeur="marche" equipes={donnees.objets.equipes} sexe={donnees.reglages.sexe} />

            {/* Bulle de BD : Goblet raconte le monde une fois arrivé au centre. */}
            <motion.div
              className="absolute bottom-full left-1/2 -translate-x-1/2"
              initial={{ opacity: 0, scale: 0.6, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: 1.9, type: 'spring', stiffness: 260, damping: 16 }}
              style={{ width: 170, marginBottom: 10 }}
            >
              <svg
                className="absolute -bottom-3 left-1/2 -translate-x-1/2"
                width="24"
                height="12"
                viewBox="0 0 24 12"
                aria-hidden="true"
              >
                <path d="M2 0 H22 L12 12 Z" fill="#FFFFFF" />
              </svg>
              <div
                className="rounded-3xl bg-white px-4 py-3 text-center text-[12px] font-extrabold leading-snug text-encre"
                style={{ boxShadow: '0 5px 0 rgba(58,46,57,0.12)' }}
              >
                Le château est envahi de méchants devoirs, il faut aller le libérer !
              </div>
            </motion.div>
          </motion.div>

          {/* Bandeau numéro de monde, qui arrive par le haut. */}
          <motion.div
            className="absolute left-1/2 top-5 -translate-x-1/2 whitespace-nowrap rounded-full bg-encre px-5 py-2 text-[14px] font-black text-white"
            initial={{ y: -40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, type: 'spring', stiffness: 220, damping: 18 }}
          >
            Monde {monde.numero} sur {matiere.mondes.length}
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1 }}
          className="carte p-4 text-center"
        >
          <h1 className="text-[26px] font-black leading-tight text-encre">{monde.nom}</h1>
          <p className="mt-1 text-[13px] font-extrabold leading-snug text-doux">{monde.sousTitre}</p>
        </motion.div>

        <motion.button
          type="button"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4 }}
          className="bouton bouton-principal mt-auto w-full"
          onClick={continuer}
        >
          <Jouer taille={26} />
          <span>C'est parti !</span>
        </motion.button>
      </div>
    </Page>
  )
}
