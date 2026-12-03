import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore, compterMedaillesParType } from '../state/store.js'
import { CATEGORIES, objetsDe, objetsDeEmplacement, disponibilite, NOMS_RARETE } from '../config/boutique.js'
import { prixAffiche } from '../config/economie.js'
import Goblet from '../components/Goblet.jsx'
import ObjetClasse from '../components/ObjetClasse.jsx'
import FondEcran from '../components/FondEcran.jsx'
import { Page, EnTete, CompteurPieces, CompteurMedaillesParType, Legende } from '../components/Ui.jsx'
import { Piece, Coeur, Cadenas } from '../components/Icones.jsx'
import { sonAchat, sonObjetPose } from '../utils/sons.js'

/** Solde disponible dans la monnaie d'un objet : pièces, ou cœurs reçus des camarades. */
function soldeMonnaie(donnees, objet) {
  return objet.monnaie === 'coeurs' ? donnees.coeursRecus : donnees.pieces
}

export default function Boutique() {
  const donnees = useStore((e) => e.donnees)
  const aller = useStore((e) => e.aller)
  const acheter = useStore((e) => e.acheter)
  const equiper = useStore((e) => e.equiper)
  const deposer = useStore((e) => e.deposer)
  // La classe peut demander à ouvrir directement un emplacement précis
  // (ex. toucher le « + » du bureau n'y propose que ce qui va sur un bureau,
  // le reste du mobilier reste visible mais grisé).
  const emplacementBoutique = useStore((e) => e.emplacementBoutique)
  const categorieInitiale = CATEGORIES.find((c) =>
    objetsDeEmplacement(emplacementBoutique).some((o) => o.categorie === c.id),
  )?.id

  const [categorie, setCategorie] = useState(categorieInitiale ?? CATEGORIES[0].id)

  // Une fois lue, cette préférence ne doit plus influencer les prochaines
  // ouvertures de la boutique (ex. depuis la tuile Accueil, qui n'en passe pas).
  useEffect(() => {
    if (emplacementBoutique) aller('boutique', { emplacementBoutique: null })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const [apercu, setApercu] = useState(null)
  const [message, setMessage] = useState(null)

  const medailles = compterMedaillesParType(donnees)
  const medaillesOr = medailles.or
  // Une fois achetés, les objets vivent dans « Mes objets » : la boutique ne
  // montre plus que ce qui reste à acheter.
  const liste = objetsDe(categorie).filter((o) => !donnees.objets.possedes.includes(o.id))
  const cibleCategorie = CATEGORIES.find((c) => c.id === categorie)?.cible
  const cibleGoblet = cibleCategorie === 'goblet'
  const cibleBanniere = cibleCategorie === 'banniere'

  // L'aperçu : les objets équipés, plus celui qu'on regarde.
  const equipesApercu = apercu ? { ...donnees.objets.equipes, [apercu.emplacement]: apercu.id } : donnees.objets.equipes

  // État de l'objet mis en avant : c'est lui que le bouton du bas achète ou équipe.
  const dejaPossede = Boolean(apercu && donnees.objets.possedes.includes(apercu.id))
  const dejaPorte = Boolean(apercu && donnees.objets.equipes[apercu.emplacement] === apercu.id)
  const apercuDisponible = apercu ? disponibilite(apercu, medaillesOr).disponible : false
  const apercuAbordable = apercu ? soldeMonnaie(donnees, apercu) >= prixAffiche(apercu) : false

  const tenterAchat = (objet) => {
    const r = acheter(objet.id)
    if (r.ok) {
      setApercu(null)
      sonAchat()
    }
    const texteReussite =
      objet.emplacement === 'banniere'
        ? `${objet.nom} est à toi, et déjà en bannière !`
        : `${objet.nom} est à toi, et déjà porté !`
    setMessage(r.ok ? { ok: true, texte: texteReussite } : { ok: false, texte: r.raison })
    setTimeout(() => setMessage(null), 2600)
  }

  return (
    <Page>
      <EnTete
        onRetour={() => aller('classe')}
        titre="Boutique"
        droite={<CompteurPieces pieces={donnees.pieces} />}
        libelleRetour="Retour à la classe"
      />

      <CompteurMedaillesParType parType={medailles} />

      {/* Aperçu : sur Goblet, en grand pour une bannière, ou en vignette pour les objets de classe */}
      <div className="relative flex items-center justify-center gap-4 overflow-hidden rounded-4xl bg-ciel py-3">
        <span className="absolute left-4 top-3 z-10 text-[13px] font-black tracking-wide text-encre/55">
          APERÇU
        </span>
        {cibleGoblet ? (
          <Goblet
            taille={136}
            equipes={equipesApercu}
            humeur={apercu?.forme === 'danse' ? 'danse' : apercu ? 'saut' : 'idle'}
            retourne={apercu?.emplacement === 'dos'}
            sexe={donnees.reglages.sexe}
          />
        ) : cibleBanniere ? (
          <div className="relative h-[150px] w-full overflow-hidden rounded-3xl">
            {apercu ? (
              <FondEcran objet={apercu} />
            ) : (
              <div className="flex h-full items-center justify-center bg-white/40">
                <span className="text-[16px] font-extrabold text-encre/50">Touche un fond pour le voir</span>
              </div>
            )}
          </div>
        ) : (
          <div className="flex h-[170px] items-center justify-center">
            {apercu ? (
              <ObjetClasse objet={apercu} taille={130} />
            ) : (
              <span className="text-[16px] font-extrabold text-encre/50">Touche un objet pour le voir</span>
            )}
          </div>
        )}
        {apercu && !cibleBanniere && (
          <div className="max-w-[40%]">
            <div className="text-[18px] font-black leading-tight">{apercu.nom}</div>
            <div className="text-[14px] font-extrabold text-doux">{NOMS_RARETE[apercu.rarete]}</div>
          </div>
        )}
      </div>
      {apercu && cibleBanniere && (
        <div className="-mt-2 text-center">
          <div className="text-[18px] font-black leading-tight">{apercu.nom}</div>
          <div className="text-[14px] font-extrabold text-doux">{NOMS_RARETE[apercu.rarete]}</div>
        </div>
      )}

      {/* Message d'achat */}
      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`rounded-3xl px-4 py-3 text-center text-[17px] font-black ${
              message.ok ? 'bg-menthe text-vert-ombre' : 'bg-peche text-corail-fonce'
            }`}
          >
            {message.texte}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Onglets de catégorie */}
      <div className="flex flex-wrap gap-2 pb-1">
        {CATEGORIES.map((c) => {
          const active = c.id === categorie
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setCategorie(c.id)
                setApercu(null)
              }}
              className={`rounded-full px-4 text-[16px] font-black ${
                active ? 'bg-encre text-white' : 'bg-white text-encre'
              }`}
              style={{ minHeight: 48, boxShadow: active ? 'none' : '0 4px 0 rgba(58,46,57,0.08)' }}
            >
              {c.nom}
            </button>
          )
        })}
      </div>

      {emplacementBoutique && (
        <p className="text-center text-[14px] font-extrabold text-doux">
          Seuls les objets qui vont à cet endroit peuvent y être posés.
        </p>
      )}

      {/* Les objets */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {liste.map((objet) => {
          const { disponible, raison } = disponibilite(objet, medaillesOr)
          const prix = prixAffiche(objet)
          const enCoeurs = objet.monnaie === 'coeurs'
          const assezDeMonnaie = soldeMonnaie(donnees, objet) >= prix
          // Si on vient d'un « + » précis de la classe, les objets d'un autre
          // emplacement restent visibles mais grisés et non sélectionnables.
          const horsEmplacement = Boolean(emplacementBoutique) && objet.emplacement !== emplacementBoutique

          const choisi = apercu?.id === objet.id

          return (
            <button
              key={objet.id}
              type="button"
              onClick={() => !horsEmplacement && setApercu(objet)}
              disabled={horsEmplacement}
              aria-pressed={choisi}
              aria-label={`${objet.nom}, ${
                horsEmplacement
                  ? 'ne va pas à cet endroit'
                  : !disponible
                    ? raison
                    : `${prix} ${enCoeurs ? 'cœurs' : 'pièces'}`
              }`}
              className={`flex flex-col items-center gap-1.5 rounded-4xl bg-white p-3 text-left transition-transform active:translate-y-0.5 ${
                horsEmplacement ? 'opacity-35' : ''
              }`}
              style={{ boxShadow: choisi ? '0 0 0 3px #3A2E39, 0 5px 0 #E3D6C6' : '0 5px 0 #E3D6C6' }}
            >
              {cibleBanniere ? (
                <div className="h-14 w-full overflow-hidden rounded-2xl">
                  <FondEcran objet={objet} vignette />
                </div>
              ) : (
                <ObjetClasse objet={objet} taille={56} />
              )}

              <div className="w-full text-center text-[15px] font-black leading-tight">{objet.nom}</div>

              {horsEmplacement ? (
                <span className="text-[13px] font-extrabold text-doux">Pas à cet endroit</span>
              ) : !disponible ? (
                <span className="flex items-center justify-center gap-1 text-center text-[13px] font-extrabold leading-tight text-lilas-ombre">
                  <Cadenas taille={16} />
                  {raison}
                </span>
              ) : (
                <span
                  className={`flex items-center justify-center gap-1 text-[15px] font-black ${
                    assezDeMonnaie ? 'text-[#9A6B12]' : 'text-doux'
                  }`}
                >
                  {prix} {enCoeurs ? <Coeur taille={16} /> : 'pièces'}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Un seul bouton pour l'objet mis en avant : achat, ou équiper/déséquiper si déjà à toi */}
      <div className="mt-auto pt-1">
        <button
          type="button"
          className="bouton bouton-principal w-full"
          disabled={!apercu || (!dejaPossede && (!apercuDisponible || !apercuAbordable))}
          onClick={() => {
            if (!apercu) return
            if (dejaPossede) {
              if (dejaPorte) {
                deposer(apercu.emplacement)
              } else {
                equiper(apercu.id)
                sonObjetPose()
              }
            } else {
              tenterAchat(apercu)
            }
          }}
        >
          {!apercu ? (
            cibleBanniere ? 'Choisis un fond d’écran' : 'Choisis un objet'
          ) : dejaPossede ? (
            dejaPorte ? 'Enlever' : cibleBanniere ? 'Mettre en bannière' : 'Porter cet objet'
          ) : !apercuDisponible ? (
            <>
              <Cadenas taille={22} />
              {disponibilite(apercu, medaillesOr).raison}
            </>
          ) : (
            <>
              Acheter pour {prixAffiche(apercu)}
              {apercu.monnaie === 'coeurs' ? <Coeur taille={24} /> : <Piece taille={24} />}
            </>
          )}
        </button>
      </div>
    </Page>
  )
}
