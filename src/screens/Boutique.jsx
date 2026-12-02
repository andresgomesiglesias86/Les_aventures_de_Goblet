import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore, compterMedaillesParType } from '../state/store.js'
import { CATEGORIES, objetsDe, objetsDeEmplacement, disponibilite, NOMS_RARETE } from '../config/boutique.js'
import { prixAffiche } from '../config/economie.js'
import Goblet from '../components/Goblet.jsx'
import ObjetClasse from '../components/ObjetClasse.jsx'
import { Page, EnTete, CompteurPieces, CompteurMedaillesParType, Legende } from '../components/Ui.jsx'
import { Piece, Cadenas } from '../components/Icones.jsx'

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
  const liste = objetsDe(categorie)
  const cibleGoblet = CATEGORIES.find((c) => c.id === categorie)?.cible === 'goblet'

  // L'aperçu : les objets équipés, plus celui qu'on regarde.
  const equipesApercu = apercu ? { ...donnees.objets.equipes, [apercu.emplacement]: apercu.id } : donnees.objets.equipes

  // État de l'objet mis en avant : c'est lui que le bouton du bas achète ou équipe.
  const dejaPossede = Boolean(apercu && donnees.objets.possedes.includes(apercu.id))
  const dejaPorte = Boolean(apercu && donnees.objets.equipes[apercu.emplacement] === apercu.id)
  const apercuDisponible = apercu ? disponibilite(apercu, medaillesOr).disponible : false
  const apercuAbordable = apercu ? donnees.pieces >= prixAffiche(apercu) : false

  const tenterAchat = (objet) => {
    const r = acheter(objet.id)
    setMessage(r.ok ? { ok: true, texte: `${objet.nom} est à toi, et déjà porté !` } : { ok: false, texte: r.raison })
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

      {/* Aperçu : sur Goblet, ou en vignette pour les objets de classe */}
      <div className="relative flex items-center justify-center gap-4 overflow-hidden rounded-4xl bg-ciel py-3">
        <span className="absolute left-4 top-3 text-[13px] font-black tracking-wide text-encre/55">APERÇU</span>
        {cibleGoblet ? (
          <Goblet
            taille={136}
            equipes={equipesApercu}
            humeur={apercu?.forme === 'danse' ? 'danse' : apercu ? 'saut' : 'idle'}
            retourne={apercu?.emplacement === 'dos'}
          />
        ) : (
          <div className="flex h-[170px] items-center justify-center">
            {apercu ? (
              <ObjetClasse objet={apercu} taille={130} />
            ) : (
              <span className="text-[16px] font-extrabold text-encre/50">Touche un objet pour le voir</span>
            )}
          </div>
        )}
        {apercu && (
          <div className="max-w-[40%]">
            <div className="text-[18px] font-black leading-tight">{apercu.nom}</div>
            <div className="text-[14px] font-extrabold text-doux">{NOMS_RARETE[apercu.rarete]}</div>
          </div>
        )}
      </div>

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
          const possede = donnees.objets.possedes.includes(objet.id)
          const porte = donnees.objets.equipes[objet.emplacement] === objet.id
          const { disponible, raison } = disponibilite(objet, medaillesOr)
          const prix = prixAffiche(objet)
          const assezDePieces = donnees.pieces >= prix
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
                  : possede
                    ? porte
                      ? 'déjà à toi, portée'
                      : 'déjà à toi'
                    : !disponible
                      ? raison
                      : `${prix} pièces`
              }`}
              className={`flex flex-col items-center gap-1.5 rounded-4xl bg-white p-3 text-left transition-transform active:translate-y-0.5 ${
                horsEmplacement ? 'opacity-35' : ''
              }`}
              style={{ boxShadow: choisi ? '0 0 0 3px #3A2E39, 0 5px 0 #E3D6C6' : '0 5px 0 #E3D6C6' }}
            >
              <ObjetClasse objet={objet} taille={56} />

              <div className="w-full text-center text-[15px] font-black leading-tight">{objet.nom}</div>

              {horsEmplacement ? (
                <span className="text-[13px] font-extrabold text-doux">Pas à cet endroit</span>
              ) : possede ? (
                <span className="text-[14px] font-black text-vert">{porte ? 'Portée' : 'Déjà à toi'}</span>
              ) : !disponible ? (
                <span className="flex items-center justify-center gap-1 text-center text-[13px] font-extrabold leading-tight text-lilas-ombre">
                  <Cadenas taille={16} />
                  {raison}
                </span>
              ) : (
                <span
                  className={`text-[15px] font-black ${assezDePieces ? 'text-[#9A6B12]' : 'text-doux'}`}
                >
                  {prix} pièces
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
              if (dejaPorte) deposer(apercu.emplacement)
              else equiper(apercu.id)
            } else {
              tenterAchat(apercu)
            }
          }}
        >
          {!apercu ? (
            'Choisis un objet'
          ) : dejaPossede ? (
            dejaPorte ? 'Enlever' : 'Porter cet objet'
          ) : !apercuDisponible ? (
            <>
              <Cadenas taille={22} />
              {disponibilite(apercu, medaillesOr).raison}
            </>
          ) : (
            <>
              Acheter pour {prixAffiche(apercu)}
              <Piece taille={24} />
            </>
          )}
        </button>
      </div>
    </Page>
  )
}
