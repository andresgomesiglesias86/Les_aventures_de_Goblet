import { useStore } from '../state/store.js'
import { EMPLACEMENTS_CLASSE, objetParId } from '../config/boutique.js'
import Globlet from '../components/Globlet.jsx'
import { Page, EnTete, CompteurPieces } from '../components/Ui.jsx'
import { Boutique as IconeBoutique, Panier, Plus } from '../components/Icones.jsx'
import ObjetClasse from '../components/ObjetClasse.jsx'

/**
 * Ce qui est écrit au tableau : une décomposition en dizaines et unités.
 * Le nombre change chaque jour pour que la classe ne soit pas figée.
 */
function calculDuJour() {
  const jour = Math.floor(Date.now() / 86400000)
  const n = 21 + (jour % 78) // de 21 à 98, jamais une dizaine ronde
  const d = Math.floor(n / 10)
  const u = n % 10
  if (u === 0) return { calcul: `${n} = ${n - 5} + 5`, legende: `${d} dizaines` }
  return {
    calcul: `${n} = ${d * 10} + ${u}`,
    legende: `${d} dizaine${d > 1 ? 's' : ''} et ${u} unité${u > 1 ? 's' : ''}`,
  }
}

export default function Classe() {
  const donnees = useStore((e) => e.donnees)
  const aller = useStore((e) => e.aller)

  const equipes = donnees.objets.equipes
  const tableau = calculDuJour()

  return (
    <Page>
      <EnTete
        onRetour={() => aller('accueil')}
        titre="Ma classe"
        droite={<CompteurPieces pieces={donnees.pieces} />}
        libelleRetour="Retour à l'accueil"
      />

      {/* La scène garde ses proportions sur tous les écrans */}
      <div className="relative w-full overflow-hidden rounded-4xl" style={{ aspectRatio: '350 / 400' }}>
        <svg viewBox="0 0 350 400" className="absolute inset-0 h-full w-full" aria-hidden="true">
          {/* Mur et sol */}
          <rect x="0" y="0" width="350" height="290" fill="#FBEFD9" />
          <rect x="0" y="286" width="350" height="114" fill="#E2C49B" />
          <path d="M0 286 H350 V296 H0 Z" fill="#CBA87A" />

          {/* Plinthe */}
          <rect x="0" y="276" width="350" height="12" fill="#EFE0C6" />

          {/* Tableau noir : la décomposition du jour, écrite à la craie */}
          <rect x="96" y="56" width="162" height="98" rx="6" fill="#3F6B4F" stroke="#A8774F" strokeWidth="8" />
          <text
            x="177"
            y="100"
            textAnchor="middle"
            fill="#FFF8EC"
            fontSize="27"
            fontWeight="900"
            fontFamily="Nunito, system-ui, sans-serif"
          >
            {tableau.calcul}
          </text>
          <text
            x="177"
            y="126"
            textAnchor="middle"
            fill="#FFF8EC"
            fontSize="14"
            fontWeight="700"
            fontFamily="Nunito, system-ui, sans-serif"
            opacity="0.8"
          >
            {tableau.legende}
          </text>
          <rect x="104" y="156" width="146" height="7" rx="3.5" fill="#A8774F" />

          {/* Fenêtre */}
          <rect x="272" y="62" width="62" height="74" rx="6" fill="#CFE9FA" stroke="#FFFFFF" strokeWidth="6" />
          <path d="M303 62 V136 M272 99 H334" stroke="#FFFFFF" strokeWidth="5" />
          <circle cx="292" cy="82" r="9" fill="#FFE49A" />
          <path d="M272 126 q16 -12 31 0 t31 0 v10 h-62 Z" fill="#BFE3A8" />

          {/* Bureau */}
          <rect x="22" y="196" width="104" height="14" rx="6" fill="#C98F5A" />
          <rect x="30" y="210" width="12" height="76" fill="#A8774F" />
          <rect x="106" y="210" width="12" height="76" fill="#A8774F" />
          <rect x="30" y="224" width="88" height="10" fill="#B87F4C" />

          {/* Tapis sous Globlet */}
          <ellipse cx="175" cy="352" rx="88" ry="26" fill="#F7D9C4" />
          <ellipse cx="175" cy="352" rx="60" ry="17" fill="#FFE9D9" />
        </svg>

        {/* Objets de classe ; un emplacement vide montre un « + » à remplir */}
        {EMPLACEMENTS_CLASSE.map((emplacement) => {
          const objet = objetParId(equipes[emplacement.id])
          return (
            <div
              key={emplacement.id}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${emplacement.x * 100}%`, top: `${emplacement.y * 100}%` }}
            >
              {objet ? (
                <ObjetClasse objet={objet} taille={72} />
              ) : (
                <button
                  type="button"
                  onClick={() => aller('objets')}
                  aria-label={`Placer un objet : ${emplacement.nom ?? emplacement.id}`}
                  className="flex items-center justify-center rounded-full border-[3px] border-dashed border-craie bg-white/35 text-encre/60 transition-transform active:translate-y-0.5"
                  style={{ width: 62, height: 62 }}
                >
                  <Plus taille={26} />
                </button>
              )}
            </div>
          )
        })}

        {/* Globlet au centre */}
        <div className="absolute bottom-[6%] left-1/2 -translate-x-1/2">
          <Globlet taille={132} equipes={equipes} />
        </div>
      </div>

      <p className="text-center text-[16px] font-extrabold text-doux">Touche un + pour placer un objet.</p>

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
    </Page>
  )
}
