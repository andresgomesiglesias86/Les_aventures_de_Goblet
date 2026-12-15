import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Goblet from './Goblet.jsx'
import { Piece, Coeur, Etoile, Eclair, BulleEncouragement } from './Icones.jsx'
import { Modale } from './Ui.jsx'
import { GuirlandeLumineuse, Sapin } from './DecorNoel.jsx'
import { chargerCamarades } from '../services/classe.js'
import { encouragements } from '../config/encouragements.js'
import { useStore, PRIX_COEUR, PRIX_DON_PIECES } from '../state/store.js'
import { sonCamaradeTouche, sonCoeurEnvoye, sonEncouragementEnvoye } from '../utils/sons.js'

// Petite suite pseudo-aléatoire mais stable (dérivée d'une graine), pour que
// chaque camarade ait son propre comportement sans dépendre de Math.random().
function bruit(graine, n) {
  const v = Math.sin(graine * 12.9898 + n * 78.233) * 43758.5453
  return v - Math.floor(v)
}

const MARGE_X = 4 // reste à au moins 4 % des bords gauche/droit : zone de marche large
const RAYON_CONTACT = 13 // en dessous, on considère qu'ils se touchent : à éviter à tout prix
const RAYON_CONFORT = 19 // au-delà, plus aucune répulsion : garde une "bulle" personnelle même sans contact
const VITESSE = 2.6 // % de la scène par seconde : une marche plus vive

// Distance "sol" entre deux camarades : la profondeur (y) compte plus large,
// pour tenir compte de la perspective de la scène (ellipse, pas un cercle).
function distanceSol(a, b) {
  const dx = b.x - a.x
  const dy = (b.y - a.y) * 2.2
  return { dx, dy, distance: Math.hypot(dx, dy) || 0.001 }
}

/**
 * Fait se promener un groupe de camarades, tout seuls, à l'intérieur de la
 * bande de sol (entre `solHaut` et `solBas`, positions des pieds en %). Chaque
 * camarade choisit une nouvelle destination au hasard de temps en temps et
 * marche lentement vers elle ; s'il s'approche trop d'un autre, il s'écarte
 * doucement (sans jamais être figé : l'écart est ajouté à son mouvement, pas
 * imposé à sa place).
 */
function usePromenadeCamarades(nombre, solHaut, solBas) {
  const [positions, setPositions] = useState(() => [])
  const etatRef = useRef([])

  useEffect(() => {
    if (nombre === 0) return undefined

    // (Ré)initialise un état par camarade : position de départ + première cible.
    etatRef.current = Array.from({ length: nombre }, (_, i) => {
      const x = MARGE_X + bruit(i, 1) * (100 - 2 * MARGE_X)
      const y = solHaut + bruit(i, 2) * (solBas - solHaut)
      return { x, y, cibleX: x, cibleY: y, prochainChangement: 1 + bruit(i, 3) * 3 }
    })
    setPositions(etatRef.current.map((p) => ({ x: p.x, y: p.y })))

    let dernierTemps = performance.now()
    let annule = false
    let compteurTick = 0

    function tick(maintenant) {
      if (annule) return
      const dt = Math.min((maintenant - dernierTemps) / 1000, 0.1)
      dernierTemps = maintenant
      compteurTick += 1

      const etat = etatRef.current

      // 1. Chacun choisit une nouvelle destination de temps en temps. On
      //    tire plusieurs points au hasard et on garde celui qui est le plus
      //    loin des autres camarades, pour ne jamais viser délibérément une
      //    case déjà occupée (sinon la répulsion doit sans cesse corriger).
      for (let i = 0; i < etat.length; i += 1) {
        const p = etat[i]
        p.prochainChangement -= dt
        const dx = p.cibleX - p.x
        const dy = p.cibleY - p.y
        const distanceCible = Math.hypot(dx, dy)
        if (p.prochainChangement <= 0 || distanceCible < 2) {
          const t = compteurTick + i * 29
          let meilleurX = p.cibleX
          let meilleurY = p.cibleY
          let meilleureDistanceMin = -1
          for (let essai = 0; essai < 5; essai += 1) {
            const x = MARGE_X + bruit(i, t + essai * 31) * (100 - 2 * MARGE_X)
            const y = solHaut + bruit(i, t + essai * 31 + 50) * (solBas - solHaut)
            let distanceMin = Infinity
            for (let j = 0; j < etat.length; j += 1) {
              if (j === i) continue
              const { distance } = distanceSol({ x, y }, etat[j])
              if (distance < distanceMin) distanceMin = distance
            }
            if (distanceMin > meilleureDistanceMin) {
              meilleureDistanceMin = distanceMin
              meilleurX = x
              meilleurY = y
            }
          }
          p.cibleX = meilleurX
          p.cibleY = meilleurY
          p.prochainChangement = 4 + bruit(i, t + 90) * 5
        } else {
          p.vx = (dx / distanceCible) * VITESSE
          p.vy = (dy / distanceCible) * VITESSE
        }
      }

      // 2. Répulsion continue (pas seulement au contact) : chacun garde une
      //    "bulle" personnelle jusqu'à RAYON_CONFORT, de plus en plus forte à
      //    mesure qu'on approche du contact (RAYON_CONTACT). Ça les empêche
      //    de converger tous vers le centre avant même de se toucher.
      for (let i = 0; i < etat.length; i += 1) {
        for (let j = i + 1; j < etat.length; j += 1) {
          const a = etat[i]
          const b = etat[j]
          const { dx, dy, distance } = distanceSol(a, b)
          if (distance < RAYON_CONFORT) {
            const proximite = (RAYON_CONFORT - distance) / RAYON_CONFORT
            const force = proximite * proximite * VITESSE * (distance < RAYON_CONTACT ? 4.5 : 1.4)
            const nx = (dx / distance) * force
            const ny = (dy / distance) * force * 0.45
            a.vx = (a.vx ?? 0) - nx
            a.vy = (a.vy ?? 0) - ny
            b.vx = (b.vx ?? 0) + nx
            b.vy = (b.vy ?? 0) + ny
          }
        }
      }

      // 3. Applique le mouvement, puis reste dans la bande de sol (marges
      //    comprises) en rebondissant doucement sur les bords plutôt qu'en
      //    s'y figer.
      for (let i = 0; i < etat.length; i += 1) {
        const p = etat[i]
        p.x += (p.vx ?? 0) * dt
        p.y += (p.vy ?? 0) * dt
        if (p.x < MARGE_X) {
          p.x = MARGE_X
          p.cibleX = MARGE_X + bruit(i, compteurTick) * (100 - 2 * MARGE_X)
        } else if (p.x > 100 - MARGE_X) {
          p.x = 100 - MARGE_X
          p.cibleX = MARGE_X + bruit(i, compteurTick) * (100 - 2 * MARGE_X)
        }
        if (p.y < solHaut) {
          p.y = solHaut
          p.cibleY = solHaut + bruit(i, compteurTick + 1) * (solBas - solHaut)
        } else if (p.y > solBas) {
          p.y = solBas
          p.cibleY = solHaut + bruit(i, compteurTick + 1) * (solBas - solHaut)
        }
      }

      setPositions(etat.map((p) => ({ x: p.x, y: p.y })))
      requestAnimationFrame(tick)
    }

    const id = requestAnimationFrame(tick)
    return () => {
      annule = true
      cancelAnimationFrame(id)
    }
  }, [nombre, solHaut, solBas])

  return positions
}

/** Petit badge compact affichant le niveau, pour au-dessus de la tête. */
function BadgeNiveau({ niveau }) {
  return (
    <span className="flex items-center gap-[2px] rounded-full bg-white/85 px-1.5 py-px text-[9px] font-black leading-none">
      <Etoile taille={9} />
      Nv. {niveau}
    </span>
  )
}

/** Galerie des personnages de la classe, chacun avec sa propre apparence. */
export default function GalerieCamarades() {
  const [etat, setEtat] = useState('chargement') // 'chargement' | 'ok' | 'erreur'
  const [camarades, setCamarades] = useState([])
  const [camaradeChoisi, setCamaradeChoisi] = useState(null) // camarade dont la pop-up de choix est ouverte
  const [sousModale, setSousModale] = useState(null) // 'defi' | 'encouragement' | null
  const [sujetsDefi, setSujetsDefi] = useState([]) // les 3 sujets tirés au hasard pour le défi en cours
  const [envoiEnCours, setEnvoiEnCours] = useState(false)
  const [envolee, setEnvolee] = useState(null) // { deviceId, type: 'coeur'|'pieces' } : animation en cours
  const [message, setMessage] = useState(null)

  const donnees = useStore((e) => e.donnees)
  const envoyerCoeur = useStore((e) => e.envoyerCoeur)
  const envoyerPieces = useStore((e) => e.envoyerPieces)
  const tirerSujetsDefi = useStore((e) => e.tirerSujetsDefi)
  const demarrerDefiAller = useStore((e) => e.demarrerDefiAller)
  const envoyerEncouragement = useStore((e) => e.envoyerEncouragement)
  const reglerCoeursRecus = useStore((e) => e.reglerCoeursRecus)
  // Décoration de Noël réglée par l'admin pour toute la classe.
  const decorNoel = useStore((e) => e.decorNoel)

  // Le sol (bande brune) va de 30 % à 100 % de la hauteur de la scène. Les
  // pieds de chaque Goblet doivent toujours rester entre SOL_HAUT et SOL_BAS,
  // jamais plus haut dans le mur/ciel.
  const SOL_HAUT = 34
  const SOL_BAS = 97
  const positions = usePromenadeCamarades(camarades.length, SOL_HAUT, SOL_BAS)

  useEffect(() => {
    let annule = false
    chargerCamarades(donnees.classeId).then((resultat) => {
      if (annule) return
      if (resultat.ok) {
        setCamarades(resultat.personnages)
        setEtat('ok')
        // Notre propre ligne fait partie de la liste : on en profite pour
        // rafraîchir le compteur local de cœurs reçus (affiché à l'accueil).
        const soiMeme = resultat.personnages.find((c) => c.deviceId === donnees.deviceId)
        if (soiMeme) reglerCoeursRecus(soiMeme.coeursRecus)
      } else {
        setEtat('erreur')
      }
    })
    return () => {
      annule = true
    }
  }, [donnees.deviceId, donnees.classeId, reglerCoeursRecus])

  function toucherCamarade(camarade) {
    if (camarade.deviceId === donnees.deviceId || envoiEnCours) return
    sonCamaradeTouche()
    setCamaradeChoisi(camarade)
  }

  async function choisirCadeau(type) {
    const camarade = camaradeChoisi
    if (!camarade) return
    setCamaradeChoisi(null)

    setEnvoiEnCours(true)
    setEnvolee({ deviceId: camarade.deviceId, type })
    setTimeout(() => setEnvolee(null), 900)

    const resultat = type === 'coeur' ? await envoyerCoeur(camarade.deviceId) : await envoyerPieces(camarade.deviceId)
    setEnvoiEnCours(false)

    const nomCadeau = type === 'coeur' ? 'un cœur' : `${PRIX_DON_PIECES} pièces`
    if (resultat.ok) {
      sonCoeurEnvoye()
      setMessage({ texte: `Tu as envoyé ${nomCadeau} à ${camarade.prenom} !`, type: 'ok' })
    } else if (resultat.raison === 'deja-envoye') {
      setMessage({ texte: `Tu as déjà envoyé ça à ${camarade.prenom} aujourd’hui.`, type: 'info' })
    } else if (resultat.raison === 'pas-assez-de-pieces') {
      setMessage({ texte: `Il te manque des pièces pour envoyer ${nomCadeau}.`, type: 'info' })
    } else {
      setMessage({ texte: 'Impossible d’envoyer ce cadeau pour le moment.', type: 'info' })
    }
    setTimeout(() => setMessage(null), 2400)
  }

  /**
   * Ouvre la sous-pop-up de choix (sujet du défi, ou phrase d'encouragement).
   * Pour le défi, tire 3 sujets au hasard à cet instant.
   */
  function ouvrirSousModale(type) {
    if (type === 'defi') setSujetsDefi(tirerSujetsDefi())
    setSousModale(type)
  }

  /**
   * Choisit le sujet du défi : démarre tout de suite la session de 3
   * questions (manche aller). Le défi n'est envoyé qu'à la fin de cette
   * session, avec le score obtenu (voir `terminerSession`), donc rien à
   * attendre ici.
   */
  function choisirDefi(competenceId) {
    const camarade = camaradeChoisi
    if (!camarade) return
    setSousModale(null)
    setCamaradeChoisi(null)
    demarrerDefiAller(
      camarade.deviceId,
      camarade.prenom,
      competenceId,
      sujetsDefi.map((c) => c.id),
    )
  }

  async function choisirEncouragement(clePhrase) {
    const camarade = camaradeChoisi
    if (!camarade) return
    setSousModale(null)
    setCamaradeChoisi(null)
    setEnvoiEnCours(true)

    const resultat = await envoyerEncouragement(camarade.deviceId, clePhrase)
    setEnvoiEnCours(false)

    if (resultat.ok) {
      sonEncouragementEnvoye()
      setMessage({ texte: `Tu as encouragé ${camarade.prenom} !`, type: 'ok' })
    } else if (resultat.raison === 'deja-envoye') {
      setMessage({ texte: `Tu as déjà encouragé ${camarade.prenom} aujourd’hui.`, type: 'info' })
    } else {
      setMessage({ texte: 'Impossible d’envoyer l’encouragement pour le moment.', type: 'info' })
    }
    setTimeout(() => setMessage(null), 2400)
  }

  if (etat === 'chargement') {
    return <p className="py-8 text-center text-[16px] font-extrabold text-doux">Ça charge…</p>
  }

  if (etat === 'erreur') {
    return (
      <p className="py-8 text-center text-[16px] font-extrabold text-doux">
        Impossible de voir les camarades pour le moment. Réessaie plus tard !
      </p>
    )
  }

  if (camarades.length === 0) {
    return (
      <p className="py-8 text-center text-[16px] font-extrabold text-doux">
        Personne d’autre n’a encore créé son personnage.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="text-center text-[14px] font-extrabold text-doux">
        Touche un copain de classe pour lui envoyer des pièces ou un cœur. Ça coûte {PRIX_COEUR} pièces.
      </p>
      <p className="text-center text-[11px] font-bold text-doux/60">Mode en ligne</p>

      <div className="relative w-full overflow-hidden rounded-4xl shrink-0" style={{ aspectRatio: '350 / 420' }}>
        {/* Décor de la salle de classe, derrière les camarades */}
        <svg viewBox="0 0 350 420" className="absolute inset-0 h-full w-full" aria-hidden="true" preserveAspectRatio="none">
          <rect x="0" y="0" width="350" height="420" fill="#FBEFD9" />
          <rect x="0" y="126" width="350" height="294" fill="#E2C49B" />
          <path d="M0 126 H350 V136 H0 Z" fill="#CBA87A" />
          <rect x="0" y="116" width="350" height="12" fill="#EFE0C6" />

          {/* Tableau noir */}
          <rect x="125" y="55" width="138" height="50" rx="6" fill="#3F6B4F" stroke="#A8774F" strokeWidth="6" />

          {/* Fenêtre */}
          <rect x="26" y="28" width="58" height="68" rx="6" fill="#CFE9FA" stroke="#FFFFFF" strokeWidth="6" />
          <path d="M55 28 V96 M26 62 H84" stroke="#FFFFFF" strokeWidth="5" />
          <circle cx="41" cy="46" r="7" fill="#FFE49A" />
          <path d="M26 88 q15 -10 30 0 t30 0 v8 h-60 Z" fill="#BFE3A8" />

          {/* Porte, touche le sol (y=126) */}
          <rect x="296" y="56" width="38" height="70" rx="5" fill="#D68A4F" stroke="#A8774F" strokeWidth="5" />
          <circle cx="322" cy="91" r="3" fill="#F2B632" />

          {decorNoel && (
            <g>
              {/* Neige sur le rebord et flocons derrière la vitre */}
              <path d="M26 90 q15 -6 30 0 t30 0 v6 h-60 Z" fill="#FFFFFF" />
              <g fill="#FFFFFF">
                <circle cx="34" cy="38" r="1.8" />
                <circle cx="68" cy="40" r="1.6" />
                <circle cx="46" cy="70" r="1.6" />
                <circle cx="74" cy="76" r="1.8" />
                <circle cx="36" cy="80" r="1.4" />
              </g>

              {/* Couronne de Noël sur la porte */}
              <circle cx="315" cy="71" r="9" fill="none" stroke="#2B7A45" strokeWidth="5.5" />
              <circle cx="309" cy="66" r="1.8" fill="#F2655F" />
              <circle cx="321" cy="68" r="1.8" fill="#F2655F" />
              <circle cx="311" cy="77" r="1.8" fill="#F2655F" />
              <path d="M311 79 L315 76 L319 79 L317 84 L315 81 L313 84 Z" fill="#F2655F" />

              {/* Petit sapin décoré entre la fenêtre et le tableau */}
              <Sapin x={104} y={127} hauteur={54} />

              {/* Guirlande lumineuse le long du haut du mur */}
              <GuirlandeLumineuse largeur={350} y={2} festons={5} creux={8} rayon={4} />
            </g>
          )}
        </svg>

        {/* Camarades debout sur le sol de la classe, chacun·e se promène sur place
            et rebondit sur les autres plutôt que de leur passer dessus */}
        {camarades.map((camarade, i) => {
          const position = positions[i]
          if (!position) return null
          const soiMeme = camarade.deviceId === donnees.deviceId
          return (
            <div
              key={camarade.deviceId}
              className="absolute"
              style={{
                left: `${position.x}%`,
                top: `${position.y}%`,
                transform: 'translate(-50%, -100%)',
              }}
            >
              <button
                type="button"
                onClick={() => toucherCamarade(camarade)}
                disabled={soiMeme}
                aria-label={soiMeme ? camarade.prenom : `Envoyer un cadeau à ${camarade.prenom}`}
                className="flex flex-col items-center gap-0"
              >
                {/* Niveau, collé juste au-dessus de la tête */}
                <div className="z-10 -mb-2 flex gap-[3px]">
                  <BadgeNiveau niveau={camarade.niveau} />
                </div>

                <div className="relative">
                  <Goblet taille={92} equipes={camarade.equipes} sexe={camarade.sexe} humeur="marche" ombre={false} />

                  {/* Cœur ou pièce qui s'envole quand on touche ce camarade */}
                  <AnimatePresence>
                    {envolee?.deviceId === camarade.deviceId && (
                      <motion.div
                        className="pointer-events-none absolute left-1/2 top-0"
                        initial={{ y: 0, x: '-50%', opacity: 1, scale: 0.6 }}
                        animate={{ y: -70, opacity: 0, scale: 1.3 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.9, ease: 'easeOut' }}
                      >
                        {envolee.type === 'coeur' ? <Coeur taille={36} /> : <Piece taille={36} />}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <span className="-mt-1 max-w-[88px] truncate rounded-full bg-white/80 px-2 py-0.5 text-[13px] font-black">
                  {soiMeme ? `${camarade.prenom} (toi)` : camarade.prenom}
                </span>
              </button>
            </div>
          )
        })}
      </div>

      <AnimatePresence>
        {message && (
          <motion.p
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`text-center text-[14px] font-black ${message.type === 'ok' ? 'text-[#2B7A45]' : 'text-corail'}`}
          >
            {message.texte}
          </motion.p>
        )}
      </AnimatePresence>

      <Modale
        ouverte={Boolean(camaradeChoisi) && !sousModale}
        onFermer={() => setCamaradeChoisi(null)}
        titre={camaradeChoisi ? `Envoyer un cadeau à ${camaradeChoisi.prenom}` : ''}
      >
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => choisirCadeau('coeur')}
            className="flex items-center gap-3 rounded-3xl bg-creme p-3 text-left transition-transform active:translate-y-0.5"
          >
            <Coeur taille={32} />
            <div>
              <div className="text-[16px] font-black">Envoyer un cœur</div>
              <div className="text-[13px] font-extrabold text-doux">Coûte {PRIX_COEUR} pièces</div>
            </div>
          </button>
          <button
            type="button"
            onClick={() => choisirCadeau('pieces')}
            className="flex items-center gap-3 rounded-3xl bg-creme p-3 text-left transition-transform active:translate-y-0.5"
          >
            <Piece taille={32} />
            <div>
              <div className="text-[16px] font-black">Envoyer {PRIX_DON_PIECES} pièces</div>
              <div className="text-[13px] font-extrabold text-doux">Un cadeau direct, pas un échange</div>
            </div>
          </button>
          <button
            type="button"
            onClick={() => ouvrirSousModale('defi')}
            className="flex items-center gap-3 rounded-3xl bg-creme p-3 text-left transition-transform active:translate-y-0.5"
          >
            <Eclair taille={32} />
            <div>
              <div className="text-[16px] font-black">Lancer un défi</div>
              <div className="text-[13px] font-extrabold text-doux">3 questions, le meilleur score gagne un cœur</div>
            </div>
          </button>
          <button
            type="button"
            onClick={() => ouvrirSousModale('encouragement')}
            className="flex items-center gap-3 rounded-3xl bg-creme p-3 text-left transition-transform active:translate-y-0.5"
          >
            <BulleEncouragement taille={32} />
            <div>
              <div className="text-[16px] font-black">Encourager</div>
              <div className="text-[13px] font-extrabold text-doux">Envoyer un petit message gratuit</div>
            </div>
          </button>
        </div>
      </Modale>

      <Modale
        ouverte={sousModale === 'defi'}
        onFermer={() => setSousModale(null)}
        titre={camaradeChoisi ? `Choisis un sujet pour ${camaradeChoisi.prenom}` : ''}
      >
        <div className="flex flex-col gap-2">
          {sujetsDefi.map((competence) => (
            <button
              key={competence.id}
              type="button"
              onClick={() => choisirDefi(competence.id)}
              className="rounded-3xl bg-creme p-3 text-left text-[15px] font-black transition-transform active:translate-y-0.5"
            >
              {competence.nomCourt}
            </button>
          ))}
        </div>
      </Modale>

      <Modale
        ouverte={sousModale === 'encouragement'}
        onFermer={() => setSousModale(null)}
        titre={camaradeChoisi ? `Encourager ${camaradeChoisi.prenom}` : ''}
      >
        <div className="flex flex-col gap-2">
          {encouragements.map((phrase) => (
            <button
              key={phrase.cle}
              type="button"
              onClick={() => choisirEncouragement(phrase.cle)}
              className="rounded-3xl bg-creme p-3 text-left text-[15px] font-black transition-transform active:translate-y-0.5"
            >
              {phrase.texte}
            </button>
          ))}
        </div>
      </Modale>
    </div>
  )
}
