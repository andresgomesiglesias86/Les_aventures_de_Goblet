import { useState } from 'react'
import { useStore } from '../state/store.js'
import { PROPOSITIONS_TABLEAU, propositionParId } from '../config/tableauClasse.js'
import { Page, EnTete, CompteurPieces, Modale } from '../components/Ui.jsx'
import { Panier, Parent, Etoile, Coeur } from '../components/Icones.jsx'
import SceneClasse from '../components/SceneClasse.jsx'
import GalerieCamarades from '../components/GalerieCamarades.jsx'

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

      {/* Achat et équipement vivent dans un seul écran désormais (voir MesObjets.jsx).
          Ce bouton général ouvre le contexte personnage (comme toucher Goblet) ;
          toucher un meuble ou un décor de la chambre ouvre le contexte classe. */}
      <button
        type="button"
        className="flex w-full items-center justify-center gap-2 rounded-3xl bg-corail text-white transition-transform active:translate-y-0.5"
        style={{ minHeight: 48, boxShadow: '0 4px 0 #C2413B' }}
        onClick={() => aller('objets', { filtreBoutique: 'goblet' })}
      >
        <Panier taille={18} />
        <span className="text-[15px] font-black">Mes objets</span>
      </button>

      {onglet === 'camarades' && <GalerieCamarades />}

      {/* La scène garde ses proportions sur tous les écrans */}
      {onglet === 'chambre' && (
        <>
      <SceneClasse
        equipes={equipes}
        sexe={donnees.reglages.sexe}
        tableau={tableau}
        onChoisirEmplacement={(emplacement) => {
          if (emplacement === 'tableau') {
            setChoixTableauOuvert(true)
          } else if (emplacement === 'goblet') {
            aller('objets', { filtreBoutique: 'goblet' })
          } else {
            aller('objets', { filtreBoutique: 'classe', emplacementBoutique: emplacement })
          }
        }}
      />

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
