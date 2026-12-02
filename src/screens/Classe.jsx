import { useState } from 'react'
import { useStore } from '../state/store.js'
import { EMPLACEMENTS_CLASSE, objetParId } from '../config/boutique.js'
import { PROPOSITIONS_TABLEAU, propositionParId } from '../config/tableauClasse.js'
import Goblet from '../components/Goblet.jsx'
import { Page, EnTete, CompteurPieces, Modale } from '../components/Ui.jsx'
import { Boutique as IconeBoutique, Panier, Plus, Parent, Etoile, Coeur } from '../components/Icones.jsx'
import ObjetClasse from '../components/ObjetClasse.jsx'
import GalerieCamarades from '../components/GalerieCamarades.jsx'

// Point le plus bas dessiné (sur 100) de chaque forme posée sur le bureau ou
// l'étagère : sert à caler précisément sa base sur le meuble (voir decalageY).
const MARGE_BASSE = {
  lampe: 92,
  aquarium: 78,
  'vase-fleurs': 86,
  'petit-cactus': 90,
  'bocal-coquillages': 84,
}

/** Petite icône devant une ligne « icône pure » dans la liste de choix du tableau. */
function VignetteIcone({ icone }) {
  if (icone === 'coeur') return <Coeur taille={26} />
  if (icone === 'soleil') {
    return (
      <svg width={26} height={26} viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="6" fill="#FFE49A" stroke="#F2B632" strokeWidth="2" />
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (Math.PI / 4) * i
          const x1 = 12 + Math.cos(a) * 8
          const y1 = 12 + Math.sin(a) * 8
          const x2 = 12 + Math.cos(a) * 11
          const y2 = 12 + Math.sin(a) * 11
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#F2B632" strokeWidth="2" strokeLinecap="round" />
        })}
      </svg>
    )
  }
  return <Etoile taille={26} />
}

/** Dessine une icône décorative au centre du cadre du tableau (177, 89). */
function IconeTableau({ nom }) {
  if (nom === 'coeur') {
    return (
      <path
        d="M177 112s-30-19-41-38C129 61 134 41 149 38c10-2 19 2 28 13 9-11 18-15 28-13 15 3 20 23 13 36-11 19-41 38-41 38Z"
        fill="#F2655F"
        stroke="#C2413B"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    )
  }
  if (nom === 'soleil') {
    return (
      <g>
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (Math.PI / 4) * i
          const x1 = 177 + Math.cos(a) * 26
          const y1 = 89 + Math.sin(a) * 26
          const x2 = 177 + Math.cos(a) * 38
          const y2 = 89 + Math.sin(a) * 38
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#F2B632" strokeWidth="6" strokeLinecap="round" />
        })}
        <circle cx="177" cy="89" r="22" fill="#FFE49A" stroke="#F2B632" strokeWidth="3" />
      </g>
    )
  }
  // Étoile
  const points = []
  for (let i = 0; i < 10; i += 1) {
    const rayon = i % 2 === 0 ? 36 : 15
    const a = (Math.PI / 5) * i - Math.PI / 2
    points.push(`${(177 + rayon * Math.cos(a)).toFixed(1)},${(89 + rayon * Math.sin(a)).toFixed(1)}`)
  }
  return <polygon points={points.join(' ')} fill="#F2B632" stroke="#D68A4F" strokeWidth="2" strokeLinejoin="round" />
}

export default function Classe() {
  const donnees = useStore((e) => e.donnees)
  const aller = useStore((e) => e.aller)
  const reglerTexteTableau = useStore((e) => e.reglerTexteTableau)
  const reglerSexe = useStore((e) => e.reglerSexe)

  const [choixTableauOuvert, setChoixTableauOuvert] = useState(false)
  const [onglet, setOnglet] = useState('chambre') // 'chambre' | 'camarades'

  const equipes = donnees.objets.equipes
  const tableau = propositionParId(donnees.reglages.texteTableauId)

  return (
    <Page>
      <EnTete
        onRetour={() => aller('accueil')}
        titre="Ma classe"
        droite={<CompteurPieces pieces={donnees.pieces} />}
        libelleRetour="Retour à l'accueil"
      />

      {/* Deux onglets : la chambre de Goblet à décorer, ou la galerie des camarades */}
      <div className="grid grid-cols-2 gap-2 rounded-3xl bg-white/60 p-1.5">
        <button
          type="button"
          onClick={() => setOnglet('chambre')}
          className={`rounded-2xl py-2.5 text-[15px] font-black transition-colors ${
            onglet === 'chambre' ? 'bg-corail text-white' : 'text-doux'
          }`}
        >
          Ma chambre
        </button>
        <button
          type="button"
          onClick={() => setOnglet('camarades')}
          className={`flex items-center justify-center gap-1.5 rounded-2xl py-2.5 text-[15px] font-black transition-colors ${
            onglet === 'camarades' ? 'bg-corail text-white' : 'text-doux'
          }`}
        >
          <Parent taille={18} />
          Mes camarades
        </button>
      </div>

      {onglet === 'camarades' && <GalerieCamarades />}

      {/* La scène garde ses proportions sur tous les écrans */}
      {onglet === 'chambre' && (
        <>
      <div className="relative w-full overflow-hidden rounded-4xl shrink-0" style={{ aspectRatio: '350 / 400' }}>
        <svg viewBox="0 0 350 400" className="absolute inset-0 h-full w-full" aria-hidden="true">
          {/* Mur et sol */}
          <rect x="0" y="0" width="350" height="290" fill="#FBEFD9" />
          <rect x="0" y="286" width="350" height="114" fill="#E2C49B" />
          <path d="M0 286 H350 V296 H0 Z" fill="#CBA87A" />

          {/* Plinthe */}
          <rect x="0" y="276" width="350" height="12" fill="#EFE0C6" />

          {/* Cadre affiche déco : icône choisie */}
          <rect x="96" y="40" width="162" height="98" rx="18" fill="#DCCFF7" stroke="#C9B6EE" strokeWidth="6" />
          <rect x="106" y="50" width="142" height="78" rx="12" fill="#FFF8EC" />
          <IconeTableau nom={tableau.icone} />
          <rect x="104" y="140" width="146" height="7" rx="3.5" fill="#A8774F" />

          {/* Fenêtre */}
          <rect x="272" y="46" width="62" height="74" rx="6" fill="#CFE9FA" stroke="#FFFFFF" strokeWidth="6" />
          <path d="M303 46 V120 M272 83 H334" stroke="#FFFFFF" strokeWidth="5" />
          <circle cx="292" cy="66" r="9" fill="#FFE49A" />
          <path d="M272 110 q16 -12 31 0 t31 0 v10 h-62 Z" fill="#BFE3A8" />

          {/* Étagère sous la fenêtre, plus épaisse pour que les objets posés dessus s'y ancrent bien */}
          <rect x="268" y="168" width="70" height="14" rx="3" fill="#A8774F" />

          {/* Bureau, plus petit */}
          <rect x="24" y="214" width="78" height="11" rx="5" fill="#C98F5A" />
          <rect x="30" y="225" width="9" height="56" fill="#A8774F" />
          <rect x="87" y="225" width="9" height="56" fill="#A8774F" />
          <rect x="30" y="236" width="66" height="8" fill="#B87F4C" />

          {/* Tapis sous Goblet */}
          <ellipse cx="175" cy="352" rx="88" ry="26" fill="#F7D9C4" />
          <ellipse cx="175" cy="352" rx="60" ry="17" fill="#FFE9D9" />
        </svg>

        {/* « + » directement sur le tableau : choisir ce qui y est écrit */}
        <button
          type="button"
          onClick={() => setChoixTableauOuvert(true)}
          aria-label="Changer le texte du tableau"
          className="absolute flex items-center justify-center rounded-full border-[3px] border-dashed border-craie bg-white/35 text-encre/60 transition-transform active:translate-y-0.5"
          style={{ width: 44, height: 44, left: '50.6%', top: '22.25%', transform: 'translate(-50%, -50%)' }}
        >
          <Plus taille={20} />
        </button>

        {/* Objets de classe ; touche l'objet (ou le « + » si vide) pour aller
            à la boutique, filtrée sur ce qui va à cet endroit précis. */}
        {EMPLACEMENTS_CLASSE.map((emplacement) => {
          const objet = objetParId(equipes[emplacement.id])
          // Les rideaux habillent toute la fenêtre : on les cale sur son cadre
          // exact (en % du viewBox 350×400) plutôt que sur un simple point.
          if (emplacement.id === 'rideaux') {
            return (
              <div
                key={emplacement.id}
                className="absolute"
                style={{ left: '77.7%', top: '11.5%', width: '17.7%', height: '18.5%' }}
              >
                {objet ? (
                  <button
                    type="button"
                    onClick={() => aller('boutique', { emplacementBoutique: emplacement.id })}
                    aria-label={`${objet.nom}, touche pour changer`}
                    className="block h-full w-full transition-transform active:translate-y-0.5"
                  >
                    <ObjetClasse objet={objet} taille="100%" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => aller('boutique', { emplacementBoutique: emplacement.id })}
                    aria-label={`Placer un objet : ${emplacement.nom ?? emplacement.id}`}
                    className="flex h-9 w-9 items-center justify-center rounded-full border-[3px] border-dashed border-craie bg-white/35 text-encre/60 transition-transform active:translate-y-0.5"
                  >
                    <Plus taille={18} />
                  </button>
                )}
              </div>
            )
          }
          // Le bureau et l'étagère portent leur objet : posé dessus, pas dedans.
          const surMeuble = emplacement.id === 'bureau' || emplacement.id === 'etagere'
          // Chaque dessin garde un point le plus bas différent dans son viewBox 100×100
          // (ombre, pieds…) : un seul réglage par meuble ne collait pas tous les objets,
          // d'où une marge par forme. On remonte l'élément de ce pourcentage de sa
          // propre hauteur pour que ce point touche exactement la surface du meuble.
          const decalageY = surMeuble ? `-${MARGE_BASSE[objet?.forme] ?? 100}%` : '-50%'
          return (
            <div
              key={emplacement.id}
              className="absolute -translate-x-1/2"
              style={{
                left: `${emplacement.x * 100}%`,
                top: `${emplacement.y * 100}%`,
                transform: `translate(-50%, ${decalageY})`,
              }}
            >
              {objet ? (
                <button
                  type="button"
                  onClick={() => aller('boutique', { emplacementBoutique: emplacement.id })}
                  aria-label={`${objet.nom}, touche pour changer`}
                  // `block` : un <svg> inline garde un espace de baseline sous lui,
                  // ce qui décollait les objets posés (bureau/étagère) du meuble.
                  className="block transition-transform active:translate-y-0.5"
                >
                  <ObjetClasse objet={objet} taille={surMeuble ? 52 : 72} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => aller('boutique', { emplacementBoutique: emplacement.id })}
                  aria-label={`Placer un objet : ${emplacement.nom ?? emplacement.id}`}
                  className="flex items-center justify-center rounded-full border-[3px] border-dashed border-craie bg-white/35 text-encre/60 transition-transform active:translate-y-0.5"
                  style={{ width: surMeuble ? 48 : 62, height: surMeuble ? 48 : 62 }}
                >
                  <Plus taille={surMeuble ? 20 : 26} />
                </button>
              )}
            </div>
          )
        })}

        {/* Goblet au centre */}
        <div className="absolute bottom-[6%] left-1/2 -translate-x-1/2">
          <Goblet taille={132} equipes={equipes} sexe={donnees.reglages.sexe} />
        </div>
      </div>

      <p className="text-center text-[16px] font-extrabold text-doux">Touche un + pour placer un objet.</p>

      {/* Choix du sexe de Goblet, juste au-dessus de la Boutique / Mes objets */}
      <div className="grid grid-cols-2 gap-2 rounded-3xl bg-white/60 p-1.5">
        <button
          type="button"
          onClick={() => reglerSexe('fille')}
          aria-pressed={donnees.reglages.sexe === 'fille'}
          className={`rounded-2xl py-2.5 text-[15px] font-black transition-colors ${
            donnees.reglages.sexe === 'fille' ? 'bg-corail text-white' : 'text-doux'
          }`}
        >
          Fille
        </button>
        <button
          type="button"
          onClick={() => reglerSexe('garcon')}
          aria-pressed={donnees.reglages.sexe === 'garcon'}
          className={`rounded-2xl py-2.5 text-[15px] font-black transition-colors ${
            donnees.reglages.sexe === 'garcon' ? 'bg-corail text-white' : 'text-doux'
          }`}
        >
          Garçon
        </button>
      </div>

      {/* Les deux gros boutons */}
      <div className="mt-auto grid grid-cols-2 gap-3 pt-2">
        <button
          type="button"
          className="flex flex-col items-center justify-center gap-1.5 rounded-4xl bg-corail text-white transition-transform active:translate-y-1"
          style={{ minHeight: 96, boxShadow: '0 6px 0 #C2413B' }}
          onClick={() => aller('boutique')}
        >
          <IconeBoutique />
          <span className="text-[20px] font-black">Boutique</span>
        </button>
        <button
          type="button"
          className="flex flex-col items-center justify-center gap-1.5 rounded-4xl bg-jaune text-encre transition-transform active:translate-y-1"
          style={{ minHeight: 96, boxShadow: '0 6px 0 #F0CB63' }}
          onClick={() => aller('objets')}
        >
          <Panier />
          <span className="text-[20px] font-black">Mes objets</span>
        </button>
      </div>

      <Modale
        ouverte={choixTableauOuvert}
        onFermer={() => setChoixTableauOuvert(false)}
        titre="Écrire au tableau"
      >
        <div className="flex flex-col gap-2.5">
          {PROPOSITIONS_TABLEAU.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                reglerTexteTableau(p.id)
                setChoixTableauOuvert(false)
              }}
              className={`flex items-center gap-3 rounded-3xl p-3 text-left transition-transform active:translate-y-0.5 ${
                tableau.id === p.id ? 'bg-menthe' : 'bg-creme'
              }`}
            >
              <VignetteIcone icone={p.icone} />
              <span className="text-[16px] font-black">{p.libelle}</span>
            </button>
          ))}
        </div>
      </Modale>
        </>
      )}
    </Page>
  )
}
