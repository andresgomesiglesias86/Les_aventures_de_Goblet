import { useStore } from '../state/store.js'
import { CATEGORIES, objetParId, objets as catalogue, EMPLACEMENTS_CLASSE } from '../config/boutique.js'
import Globlet from '../components/Globlet.jsx'
import ObjetClasse from '../components/ObjetClasse.jsx'
import { Page, EnTete, CompteurPieces, Legende } from '../components/Ui.jsx'

export default function MesObjets() {
  const donnees = useStore((e) => e.donnees)
  const aller = useStore((e) => e.aller)
  const equiper = useStore((e) => e.equiper)
  const deposer = useStore((e) => e.deposer)

  const possedes = catalogue.filter((o) => donnees.objets.possedes.includes(o.id))
  const equipes = donnees.objets.equipes

  return (
    <Page>
      <EnTete
        onRetour={() => aller('classe')}
        titre="Mes objets"
        droite={<CompteurPieces pieces={donnees.pieces} />}
        libelleRetour="Retour à la classe"
      />

      <div className="flex items-center justify-center rounded-4xl bg-ciel py-3">
        <Globlet taille={150} equipes={equipes} />
      </div>

      {possedes.length === 0 ? (
        <div className="carte flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
          <p className="text-[19px] font-extrabold leading-snug text-doux">
            Tu n’as pas encore d’objet. Gagne des pièces et va à la boutique&nbsp;!
          </p>
          <button type="button" className="bouton-principal" onClick={() => aller('boutique')}>
            Aller à la boutique
          </button>
        </div>
      ) : (
        CATEGORIES.map((categorie) => {
          const liste = possedes.filter((o) => o.categorie === categorie.id)
          if (liste.length === 0) return null

          return (
            <section key={categorie.id} className="flex flex-col gap-2.5">
              <Legende>{categorie.nom}</Legende>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {liste.map((objet) => {
                  const porte = equipes[objet.emplacement] === objet.id
                  const emplacement = EMPLACEMENTS_CLASSE.find((e) => e.id === objet.emplacement)

                  return (
                    <button
                      key={objet.id}
                      type="button"
                      onClick={() => (porte ? deposer(objet.emplacement) : equiper(objet.id))}
                      aria-pressed={porte}
                      className={`flex flex-col items-center gap-1.5 rounded-4xl p-3 transition-transform active:translate-y-1 ${
                        porte ? 'bg-menthe' : 'bg-white'
                      }`}
                      style={{ boxShadow: porte ? '0 5px 0 #8FD2B4' : '0 5px 0 #E3D6C6' }}
                    >
                      <span className="flex w-full items-center justify-center rounded-3xl bg-creme py-2">
                        <ObjetClasse objet={objet} taille={62} />
                      </span>
                      <span className="text-center text-[15px] font-black leading-tight">{objet.nom}</span>
                      <span className="text-[14px] font-extrabold text-doux">
                        {porte ? 'Enlever' : emplacement ? `Mettre sur ${emplacement.nom.toLowerCase()}` : 'Mettre'}
                      </span>
                    </button>
                  )
                })}
              </div>
            </section>
          )
        })
      )}

      {/* Rappel des emplacements de la classe */}
      {possedes.some((o) => EMPLACEMENTS_CLASSE.some((e) => e.id === o.emplacement)) && (
        <p className="text-center text-[14px] font-extrabold leading-snug text-doux">
          Les objets de la classe se posent tout seuls à leur place.
        </p>
      )}
    </Page>
  )
}
