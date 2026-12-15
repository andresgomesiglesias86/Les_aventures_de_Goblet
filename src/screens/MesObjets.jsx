import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore, compterMedaillesTotal } from '../state/store.js'
import {
  CATEGORIES,
  objets as catalogue,
  objetsDeEmplacement,
  disponibilite,
  NOMS_RARETE,
  visibleEnBoutique,
} from '../config/boutique.js'
import { prixAffiche } from '../config/economie.js'
import Goblet from '../components/Goblet.jsx'
import ObjetClasse from '../components/ObjetClasse.jsx'
import SceneClasse from '../components/SceneClasse.jsx'
import FondEcran from '../components/FondEcran.jsx'
import { Page, EnTete, CompteurPieces, CompteurMedailles } from '../components/Ui.jsx'
import { Piece, Coeur, Cadenas, MedaillePetite } from '../components/Icones.jsx'
import { sonAchat, sonObjetPose } from '../utils/sons.js'

/** Solde disponible dans la monnaie d'un objet : pièces, cœurs reçus des camarades, ou médailles. */
function soldeMonnaie(donnees, objet) {
  if (objet.monnaie === 'coeurs') return donnees.coeursRecus
  if (objet.monnaie === 'medailles') return compterMedaillesTotal(donnees)
  return donnees.pieces
}

/**
 * Écran unique « Mes objets » : fusion de l'ancienne Boutique et de l'ancien
 * Mes objets. Chaque catégorie montre tout son catalogue, acheté ou non, trié
 * par prix croissant ; un objet se distingue par sa couleur selon son état
 * (pas acheté / acheté / équipé), et un seul bouton en bas achète ou
 * équipe/déséquipe l'objet mis en avant — plus besoin de changer d'écran pour
 * passer de l'achat à l'équipement.
 */
export default function MesObjets() {
  const donnees = useStore((e) => e.donnees)
  const aller = useStore((e) => e.aller)
  const acheter = useStore((e) => e.acheter)
  const equiper = useStore((e) => e.equiper)
  const deposer = useStore((e) => e.deposer)
  const decorNoel = useStore((e) => e.decorNoel)

  // La classe peut demander à ouvrir directement un emplacement précis
  // (ex. toucher le « + » du bureau n'y propose que ce qui va sur un bureau,
  // le reste du catalogue reste visible mais grisé), et toujours un contexte :
  // toucher Goblet ne montre que ce qui s'équipe sur lui, toucher un meuble ou
  // un décor ne montre que le mobilier/décorations de la chambre. Capturés dans
  // un state au montage (pas relus en continu depuis le store) pour survivre au
  // reset qui suit juste en dessous.
  const emplacementBoutique = useStore((e) => e.emplacementBoutique)
  const filtreBoutique = useStore((e) => e.filtreBoutique) // 'goblet' | 'classe'
  const [categoriesVisibles] = useState(() =>
    CATEGORIES.filter((c) => (filtreBoutique === 'classe' ? c.cible === 'classe' : c.cible !== 'classe')),
  )
  const [categorieInitiale] = useState(() =>
    categoriesVisibles.find((c) => objetsDeEmplacement(emplacementBoutique).some((o) => o.categorie === c.id))?.id,
  )

  const [categorie, setCategorie] = useState(categorieInitiale ?? categoriesVisibles[0].id)

  // Une fois lues, ces préférences ne doivent plus influencer les prochaines
  // ouvertures de l'écran (ex. depuis la tuile Accueil, qui n'en passe pas).
  useEffect(() => {
    if (emplacementBoutique || filtreBoutique) aller('objets', { emplacementBoutique: null, filtreBoutique: null })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const [apercu, setApercu] = useState(null)
  const [message, setMessage] = useState(null)

  const medailles = compterMedaillesTotal(donnees)
  const equipes = donnees.objets.equipes

  // Tout le catalogue de la catégorie, acheté ou non, trié du moins cher au
  // plus cher.
  // Les objets de saison (tenue de Père Noël…) ne s'affichent que pendant leur
  // saison ou une fois reçus.
  const liste = catalogue
    .filter((o) => o.categorie === categorie)
    .filter((o) => visibleEnBoutique(o, { decorNoel, possedes: donnees.objets.possedes }))
    .slice()
    .sort((a, b) => prixAffiche(a) - prixAffiche(b))

  const cibleCategorie = CATEGORIES.find((c) => c.id === categorie)?.cible
  const cibleGoblet = cibleCategorie === 'goblet'
  const cibleBanniere = cibleCategorie === 'banniere'
  const cibleClasse = cibleCategorie === 'classe'

  // L'aperçu : les objets équipés, plus celui qu'on regarde — pour Goblet comme
  // pour le mobilier/décorations de la classe, histoire de voir tout de suite
  // l'effet avant d'acheter ou d'équiper.
  const equipesApercu = apercu ? { ...equipes, [apercu.emplacement]: apercu.id } : equipes

  // État de l'objet mis en avant : c'est lui que le bouton du bas achète ou équipe.
  const dejaPossede = Boolean(apercu && donnees.objets.possedes.includes(apercu.id))
  const dejaPorte = Boolean(apercu && equipes[apercu.emplacement] === apercu.id)
  const apercuDisponible = apercu ? disponibilite(apercu, medailles).disponible : false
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
      {/* Bloc d'en-tête + aperçu : collé en haut au défilement, pour que Goblet
          (ou la bannière) reste visible même avec un long catalogue en dessous. */}
      <div className="sticky top-0 z-20 -mx-4 flex flex-col gap-3 bg-creme px-4 pb-3 pt-5 sm:-mx-6 sm:px-6">
        <EnTete
          onRetour={() => aller('classe')}
          titre="Mes objets"
          droite={
            <div className="flex items-center gap-2">
              <CompteurPieces pieces={donnees.pieces} />
              <CompteurMedailles medailles={medailles} />
            </div>
          }
          libelleRetour="Retour à la classe"
        />

        {/* Aperçu : sur Goblet, en grand pour une bannière, ou en vignette pour les objets de classe */}
        <div className="relative flex items-center justify-center gap-4 overflow-hidden rounded-4xl bg-ciel py-3">
          <span className="absolute left-4 top-3 z-10 text-[13px] font-black tracking-wide text-encre/55">
            APERÇU
          </span>
          {cibleGoblet ? (
            <Goblet
              taille={96}
              equipes={equipesApercu}
              humeur={apercu?.forme === 'danse' ? 'danse' : apercu ? 'saut' : 'idle'}
              retourne={apercu?.emplacement === 'dos'}
              sexe={donnees.reglages.sexe}
            />
          ) : cibleBanniere ? (
            <div className="relative h-[150px] w-full overflow-hidden rounded-3xl">
              {apercu ? (
                <FondEcran objet={apercu} />
              ) : equipes.banniere ? (
                <FondEcran objet={catalogue.find((o) => o.id === equipes.banniere)} />
              ) : (
                <div className="flex h-full items-center justify-center bg-white/40">
                  <span className="text-[16px] font-extrabold text-encre/50">Touche un fond pour le voir</span>
                </div>
              )}
              {(apercu || equipes.banniere) && (
                <div className="absolute bottom-1 left-2">
                  <Goblet taille={100} equipes={equipes} sexe={donnees.reglages.sexe} />
                </div>
              )}
            </div>
          ) : cibleClasse ? (
            <div className="w-[70%] max-w-[280px] pt-2">
              <SceneClasse equipes={equipesApercu} sexe={donnees.reglages.sexe} interactive={false} />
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
          {apercu && !cibleBanniere && !cibleClasse && (
            <div className="max-w-[40%]">
              <div className="text-[15px] font-black leading-tight">{apercu.nom}</div>
              <div className="text-[12px] font-extrabold text-doux">{NOMS_RARETE[apercu.rarete]}</div>
            </div>
          )}
        </div>
        {apercu && (cibleBanniere || cibleClasse) && (
          <div className="-mt-1 text-center">
            <div className="text-[15px] font-black leading-tight">{apercu.nom}</div>
            <div className="text-[12px] font-extrabold text-doux">{NOMS_RARETE[apercu.rarete]}</div>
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

        {/* Onglets de catégorie : seulement celles du contexte (personnage ou chambre) */}
        <div className="flex flex-wrap gap-2 pb-1">
          {categoriesVisibles.map((c) => {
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
      </div>

      {/* Les objets : tout le catalogue de la catégorie, trié du moins cher au plus
          cher. Trois couleurs selon l'état : blanc (pas acheté), jaune (acheté, pas
          porté), menthe (équipé maintenant). */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {liste.map((objet) => {
          const { disponible, raison } = disponibilite(objet, medailles)
          const prix = prixAffiche(objet)
          const enCoeurs = objet.monnaie === 'coeurs'
          const enMedailles = objet.monnaie === 'medailles'
          const assezDeMonnaie = soldeMonnaie(donnees, objet) >= prix
          const possede = donnees.objets.possedes.includes(objet.id)
          const porte = equipes[objet.emplacement] === objet.id
          // Si on vient d'un « + » précis de la classe, les objets d'un autre
          // emplacement restent visibles mais grisés et non sélectionnables.
          const horsEmplacement = Boolean(emplacementBoutique) && objet.emplacement !== emplacementBoutique

          const choisi = apercu?.id === objet.id

          const fond = porte ? 'bg-menthe' : possede ? 'bg-jaune' : 'bg-white'
          const ombre = porte ? '#8FD2B4' : possede ? '#F0CB63' : '#E3D6C6'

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
                  : porte
                    ? 'équipé'
                    : possede
                      ? 'déjà acheté'
                      : !disponible
                        ? raison
                        : `${prix} ${enCoeurs ? 'cœurs' : enMedailles ? 'médailles' : 'pièces'}`
              }`}
              className={`flex flex-col items-center gap-1.5 rounded-4xl p-3 text-left transition-transform active:translate-y-0.5 ${fond} ${
                horsEmplacement ? 'opacity-35' : ''
              }`}
              style={{ boxShadow: choisi ? `0 0 0 3px #3A2E39, 0 5px 0 ${ombre}` : `0 5px 0 ${ombre}` }}
            >
              {cibleBanniere ? (
                <div className="h-14 w-full overflow-hidden rounded-2xl">
                  <FondEcran objet={objet} vignette />
                </div>
              ) : (
                <span className="flex w-full items-center justify-center rounded-3xl bg-creme py-1">
                  <ObjetClasse objet={objet} taille={56} />
                </span>
              )}

              <div className="w-full text-center text-[15px] font-black leading-tight">{objet.nom}</div>

              {horsEmplacement ? (
                <span className="text-[13px] font-extrabold text-doux">Pas à cet endroit</span>
              ) : porte ? (
                <span className="text-[13px] font-extrabold text-vert-ombre">Équipé</span>
              ) : possede ? (
                <span className="text-[13px] font-extrabold text-[#9A6B12]">À toi</span>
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
                  {prix} {enCoeurs ? <Coeur taille={16} /> : enMedailles ? <MedaillePetite taille={16} /> : 'pièces'}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Un seul bouton pour l'objet mis en avant : achat, ou équiper/déséquiper si déjà à toi */}
      <div className="sticky bottom-0 -mx-4 bg-creme px-4 pb-6 pt-1 sm:-mx-6 sm:px-6">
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
              {disponibilite(apercu, medailles).raison}
            </>
          ) : (
            <>
              Acheter pour {prixAffiche(apercu)}
              {apercu.monnaie === 'coeurs' ? (
                <Coeur taille={24} />
              ) : apercu.monnaie === 'medailles' ? (
                <MedaillePetite taille={24} />
              ) : (
                <Piece taille={24} />
              )}
            </>
          )}
        </button>
      </div>
    </Page>
  )
}
