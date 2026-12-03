import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useStore, MATIERES, cleNiveau, niveauDebloque, niveauEnCours } from '../state/store.js'
import { LONGUEURS } from '../config/economie.js'
import Goblet from '../components/Goblet.jsx'
import { Page, EnTete, CompteurPieces } from '../components/Ui.jsx'
import { PastilleMedaille, Cadenas, Jouer } from '../components/Icones.jsx'
import { DecorMap } from '../components/DecorAventure.jsx'
import { sonArriveeAventure } from '../utils/sons.js'

const HAUTEUR_CARTE = 980
const LARGEUR_CARTE = 350

/** Position de chaque niveau sur le chemin, du bas (niveau 1) vers le haut (château). */
const POSITIONS = [
  { x: 72, y: 880 },
  { x: 170, y: 822 },
  { x: 262, y: 762 },
  { x: 180, y: 692 },
  { x: 82, y: 632 },
  { x: 160, y: 556 },
  { x: 268, y: 498 },
  { x: 188, y: 424 },
  { x: 88, y: 360 },
  { x: 176, y: 288 },
  { x: 176, y: 160 }, // le château
]

export default function Aventure() {
  const donnees = useStore((e) => e.donnees)
  const aventureActive = useStore((e) => e.aventureActive)
  const aller = useStore((e) => e.aller)
  const jouerNiveau = useStore((e) => e.jouerNiveau)

  const instance = donnees.aventures.find((a) => a.id === aventureActive)
  const matiere = MATIERES[instance?.idMatiere ?? 'maths']

  // Instance manquante (supprimée, navigation directe) : retour à la liste plutôt que planter.
  useEffect(() => {
    if (!instance) aller('aventures')
  }, [instance, aller])

  // Les 5 mondes sont fixes et toujours traversés dans cet ordre : l'index
  // actif n'est plus un choix libre, il avance tout seul quand un château est battu.
  const mondeActifIndex = instance?.mondeActifIndex ?? 0
  const monde = instance ? matiere.mondes[mondeActifIndex] : null

  // Première arrivée sur ce monde : la cinématique d'intro passe avant la carte.
  useEffect(() => {
    if (!instance || !monde) return
    if (!(instance.cinematiquesVues ?? []).includes(monde.id)) {
      aller('intro-monde')
    } else {
      // On reste bien sur la carte (pas de redirection) : petit jingle d'arrivée.
      sonArriveeAventure()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instance?.id, monde?.id])
  const resultats = instance?.resultats ?? {}
  const enCours = monde ? niveauEnCours(resultats, monde.id) : 1
  const zone = useRef(null)

  // Le niveau mis en avant dans la carte d'info du bas. On part du niveau en cours,
  // et toucher un point de la carte le change sans lancer la partie.
  const [choisi, setChoisi] = useState(enCours)
  useEffect(() => setChoisi(enCours), [enCours, mondeActifIndex])

  if (!instance || !monde) return null

  // Position de Goblet sur la carte, pour aligner le bouton Jouer du même côté.
  const positionGoblet = POSITIONS[Math.min(enCours, POSITIONS.length) - 1]

  const estChateauChoisi = choisi > LONGUEURS.niveauxParMonde
  const titreChoisi = estChateauChoisi ? 'Sauve la princesse !' : monde.titresNiveaux[choisi - 1]
  const questionsChoisi = estChateauChoisi ? LONGUEURS.questionsChateau : LONGUEURS.questionsParNiveau
  const choisiDebloque = niveauDebloque(resultats, monde.id, choisi)

  // La carte s'ouvre tout en bas (niveau 1), pas sur Goblet. On attend une frame pour
  // que la zone de défilement ait déjà sa taille réelle (clientHeight vaut 0 juste
  // après le montage).
  useEffect(() => {
    const element = zone.current
    if (!element) return
    const image = requestAnimationFrame(() => {
      element.scrollTop = HAUTEUR_CARTE - element.clientHeight
    })
    return () => cancelAnimationFrame(image)
  }, [mondeActifIndex])

  return (
    <Page>
      <EnTete
        onRetour={() => aller('aventures')}
        surTitre={`Monde ${monde.numero} sur ${matiere.mondes.length} · ${LONGUEURS.niveauxParMonde} niveaux`}
        titre={monde.nom}
        droite={<CompteurPieces pieces={donnees.pieces} />}
        libelleRetour="Retour à mes aventures"
      />

      {/* La carte, plus haute que l'écran, qui défile */}
      <div
        ref={zone}
        className="defile-discret relative flex-1 overflow-y-auto overflow-x-hidden rounded-4xl bg-herbe"
        style={{ minHeight: 360 }}
      >
        <div className="relative mx-auto" style={{ width: LARGEUR_CARTE, height: HAUTEUR_CARTE }}>
          <DecorMap theme={monde.decor} largeur={LARGEUR_CARTE} hauteur={HAUTEUR_CARTE} />

          {/* Le chemin en pointillés */}
          <svg
            className="absolute inset-0"
            width={LARGEUR_CARTE}
            height={HAUTEUR_CARTE}
            viewBox={`0 0 ${LARGEUR_CARTE} ${HAUTEUR_CARTE}`}
            aria-hidden="true"
          >
            <path
              d={POSITIONS.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.y}`).join(' ')}
              fill="none"
              stroke="#FFF8EC"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray="2 16"
              opacity="0.9"
            />
          </svg>

          {/* Les points de niveau */}
          {POSITIONS.map((position, i) => {
            const numero = i + 1
            const estChateau = numero > LONGUEURS.niveauxParMonde
            const resultat = resultats[cleNiveau(monde.id, numero)]
            const debloque = niveauDebloque(resultats, monde.id, numero)
            const courant = numero === enCours

            return (
              <PointNiveau
                key={numero}
                numero={numero}
                position={position}
                estChateau={estChateau}
                medaille={resultat?.medaille ?? null}
                debloque={debloque}
                courant={courant}
                titre={estChateau ? 'Château' : monde.titresNiveaux[i]}
                selectionne={numero === choisi}
                onClick={() => debloque && setChoisi(numero)}
              />
            )
          })}

          {/* Goblet, posé sur le niveau en cours */}
          <motion.div
            className="absolute"
            animate={{
              left: positionGoblet.x - 34,
              top: positionGoblet.y - 96,
            }}
            transition={{ type: 'spring', stiffness: 120, damping: 18 }}
            style={{ pointerEvents: 'none' }}
          >
            <Goblet taille={68} equipes={donnees.objets.equipes} sexe={donnees.reglages.sexe} />
          </motion.div>

          {/* Bouton Jouer flottant, juste à côté de Goblet : à droite s'il est sur la
              moitié gauche de la carte, à gauche sinon, pour ne jamais lui passer devant. */}
          {choisi === enCours && (
            <motion.button
              type="button"
              className="bouton absolute text-white"
              style={{
                top: positionGoblet.y - 66,
                backgroundColor: 'rgba(242,101,95,0.95)',
                boxShadow: '0 5px 0 rgba(194,65,59,0.95)',
                ...(positionGoblet.x < LARGEUR_CARTE / 2
                  ? { left: positionGoblet.x + 40 }
                  : { right: LARGEUR_CARTE - positionGoblet.x + 40 }),
              }}
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ duration: 1, repeat: Infinity, ease: 'easeInOut' }}
              onClick={() => choisiDebloque && jouerNiveau(monde.id, choisi)}
              disabled={!choisiDebloque}
            >
              <Jouer taille={22} />
              <span>Jouer</span>
            </motion.button>
          )}
        </div>
      </div>

      {/* Carte d'info : ce qu'on va jouer. Le bouton Jouer est sur la carte, à côté de
          Goblet, pour qu'elle le lance directement depuis sa position. */}
      <div className="carte p-4">
        <p className="text-[15px] font-extrabold text-doux">
          {estChateauChoisi ? 'Château' : `Niveau ${choisi}`} · {questionsChoisi} questions
        </p>
        <h2 className="mt-0.5 text-[21px] font-black leading-tight text-encre">{titreChoisi}</h2>
        {choisi !== enCours && (
          <button
            type="button"
            className="bouton bouton-principal mt-3 w-full"
            onClick={() => choisiDebloque && jouerNiveau(monde.id, choisi)}
            disabled={!choisiDebloque}
          >
            <Jouer taille={26} />
            <span>Jouer</span>
          </button>
        )}
      </div>

      {/* Les 5 mondes, fixes et traversés dans l'ordre : un simple indicateur de
          progression, plus un sélecteur libre. On ne peut revoir qu'un monde déjà
          ouvert (le château précédent battu), jamais sauter en avant. */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {matiere.mondes.map((m, i) => {
          const actif = i === mondeActifIndex
          const precedent = i > 0 ? matiere.mondes[i - 1] : null
          const ouvert = i === 0 || Boolean(resultats[cleNiveau(precedent.id, LONGUEURS.niveauxParMonde + 1)]?.medaille)
          const termine = Boolean(resultats[cleNiveau(m.id, LONGUEURS.niveauxParMonde + 1)]?.medaille)
          return (
            <span
              key={m.id}
              aria-current={actif ? 'step' : undefined}
              className={`flex shrink-0 items-center gap-2 rounded-full px-4 text-[16px] font-black ${
                actif ? 'bg-encre text-white' : ouvert ? 'bg-white text-encre' : 'bg-white/60 text-doux'
              }`}
              style={{ minHeight: 56, boxShadow: actif ? 'none' : '0 4px 0 rgba(58,46,57,0.08)' }}
            >
              {ouvert ? (
                <span aria-hidden="true">{termine ? '✓' : m.numero}</span>
              ) : (
                <Cadenas taille={20} />
              )}
              <span className="max-w-[9rem] truncate text-[15px] font-extrabold">{m.nom}</span>
            </span>
          )
        })}
      </div>
    </Page>
  )
}

function PointNiveau({ numero, position, estChateau, medaille, debloque, courant, selectionne, titre, onClick }) {
  // Le point sélectionné grossit et passe en jaune, comme dans la maquette.
  const taille = estChateau ? 92 : selectionne ? 68 : 62
  const fond = !debloque ? 'bg-white/70 text-doux' : selectionne ? 'bg-jaune text-encre' : 'bg-white text-encre'
  const anneau = selectionne
    ? '0 0 0 4px #3A2E39, 0 5px 0 #E3D6C6'
    : courant
      ? '0 0 0 5px #F2655F, 0 5px 0 #E3D6C6'
      : '0 5px 0 #E3D6C6'

  return (
    <div
      className="absolute flex flex-col items-center"
      style={{ left: position.x - taille / 2, top: position.y - taille / 2, width: taille }}
    >
      <button
        type="button"
        onClick={onClick}
        disabled={!debloque}
        aria-label={`${estChateau ? 'Château' : `Niveau ${numero}`} : ${titre}${
          medaille ? `, médaille ${medaille}` : ''
        }${debloque ? '' : ', verrouillé'}`}
        aria-pressed={selectionne}
        className={`relative flex items-center justify-center rounded-full font-black transition-transform active:translate-y-1 ${fond}`}
        style={{
          width: taille,
          height: taille,
          fontSize: estChateau ? 15 : 24,
          boxShadow: anneau,
        }}
      >
        {estChateau ? (
          <ChateauIcone />
        ) : debloque ? (
          numero
        ) : (
          <Cadenas taille={24} />
        )}

        {medaille && (
          <span className="absolute -right-1 -top-1">
            <PastilleMedaille type={medaille} taille={26} />
          </span>
        )}
      </button>

      {/* Sous le château : le bandeau et la princesse */}
      {estChateau && (
        <div className="mt-1.5 flex flex-col items-center gap-1">
          <span className="whitespace-nowrap rounded-full bg-corail px-3 py-1 text-[13px] font-black text-white">
            Sauve la princesse !
          </span>
          <span className="whitespace-nowrap text-[11px] font-extrabold text-encre/70">Château · 10 questions</span>
        </div>
      )}
      {courant && !selectionne && !estChateau && (
        <span className="mt-1.5 max-w-[7.5rem] truncate rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-black">
          {titre}
        </span>
      )}
    </div>
  )
}

function ChateauIcone() {
  return (
    <svg width="72" height="72" viewBox="0 0 72 72" aria-hidden="true">
      {/* Corps du château */}
      <rect x="18" y="30" width="36" height="32" fill="#E8DCCB" stroke="#B9A98F" strokeWidth="2" />
      <rect x="8" y="24" width="14" height="38" fill="#F2EADC" stroke="#B9A98F" strokeWidth="2" />
      <rect x="50" y="24" width="14" height="38" fill="#F2EADC" stroke="#B9A98F" strokeWidth="2" />
      {/* Créneaux */}
      <g fill="#E8DCCB" stroke="#B9A98F" strokeWidth="1.6">
        <rect x="18" y="26" width="7" height="6" />
        <rect x="32" y="26" width="7" height="6" />
        <rect x="46" y="26" width="7" height="6" />
      </g>
      {/* Toits */}
      <path d="M8 24 L15 12 L22 24 Z" fill="#F2655F" />
      <path d="M50 24 L57 12 L64 24 Z" fill="#F2655F" />
      {/* Porte */}
      <path d="M30 62 V46 a6 6 0 0 1 12 0 V62 Z" fill="#8A5A3B" />
      {/* Fenêtre avec la princesse */}
      <g>
        <rect x="30" y="32" width="12" height="11" rx="5.5" fill="#3A2E39" opacity="0.8" />
        <circle cx="36" cy="38" r="3.4" fill="#FFDDBF" />
        <path d="M32.8 36.4 a3.4 3.4 0 0 1 6.4 0 Z" fill="#F2B632" />
        <circle cx="34.8" cy="38.2" r="0.7" fill="#3A2E39" />
        <circle cx="37.2" cy="38.2" r="0.7" fill="#3A2E39" />
        <path d="M34.6 40 Q36 41.2 37.4 40" stroke="#3A2E39" strokeWidth="0.7" fill="none" strokeLinecap="round" />
      </g>
      {/* Drapeaux */}
      <path d="M15 12 V5 M57 12 V5" stroke="#8A5A3B" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M15 5 L23 7.5 L15 10 Z M57 5 L65 7.5 L57 10 Z" fill="#F2B632" />
    </svg>
  )
}

