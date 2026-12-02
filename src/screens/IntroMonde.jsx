import { motion } from 'framer-motion'
import { useStore, MATIERES } from '../state/store.js'
import Goblet from '../components/Goblet.jsx'
import { Page } from '../components/Ui.jsx'
import { Jouer } from '../components/Icones.jsx'
import { DecorMap } from '../components/DecorAventure.jsx'

const LARGEUR_DECOR = 390
const HAUTEUR_DECOR = 420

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
        <div
          className="relative overflow-hidden rounded-4xl"
          style={{ aspectRatio: `${LARGEUR_DECOR} / ${HAUTEUR_DECOR}` }}
        >
          <DecorMap theme={monde.decor} largeur={LARGEUR_DECOR} hauteur={HAUTEUR_DECOR} />

          {/* Goblet traverse le décor de gauche à droite, puis s'arrête au centre. */}
          <motion.div
            className="absolute bottom-10"
            initial={{ left: -80 }}
            animate={{ left: '50%' }}
            transition={{ duration: 1.8, ease: 'easeInOut' }}
            style={{ marginLeft: -64 }}
          >
            <Goblet taille={128} humeur="marche" equipes={donnees.objets.equipes} />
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
          <p className="mt-1.5 text-[16px] font-extrabold leading-snug text-doux">{monde.sousTitre}</p>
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
