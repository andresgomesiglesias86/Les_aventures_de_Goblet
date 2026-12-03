import { useStore } from '../state/store.js'
import { CATEGORIES, objets as catalogue, EMPLACEMENTS_CLASSE } from '../config/boutique.js'
import Goblet from '../components/Goblet.jsx'
import ObjetClasse from '../components/ObjetClasse.jsx'
import FondEcran from '../components/FondEcran.jsx'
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
        <Goblet taille={150} equipes={equipes} sexe={donnees.reglages.sexe} />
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
        <>
          {/* ───── Objets de Goblet ───── */}
          {CATEGORIES.filter((c) => c.cible === 'goblet').some(
            (c) => possedes.filter((o) => o.categorie === c.id).length > 0,
          ) && (
            <section className="flex flex-col gap-3.5">
              <h2 className="text-[17px] font-black">Objets de Goblet</h2>
              {CATEGORIES.filter((c) => c.cible === 'goblet').map((categorie) => (
                <GroupeCategorie
                  key={categorie.id}
                  categorie={categorie}
                  possedes={possedes}
                  equipes={equipes}
                  equiper={equiper}
                  deposer={deposer}
                />
              ))}
            </section>
          )}

          {/* ───── Objets de la classe ───── */}
          {CATEGORIES.filter((c) => c.cible === 'classe').some(
            (c) => possedes.filter((o) => o.categorie === c.id).length > 0,
          ) && (
            <section className="flex flex-col gap-3.5">
              <h2 className="text-[17px] font-black">Objets de la classe</h2>
              {CATEGORIES.filter((c) => c.cible === 'classe').map((categorie) => (
                <GroupeCategorie
                  key={categorie.id}
                  categorie={categorie}
                  possedes={possedes}
                  equipes={equipes}
                  equiper={equiper}
                  deposer={deposer}
                />
              ))}
              <p className="text-center text-[14px] font-extrabold leading-snug text-doux">
                Les objets de la classe se posent tout seuls à leur place.
              </p>
            </section>
          )}

          {/* ───── Fonds d'écran de la bannière d'accueil ───── */}
          {CATEGORIES.filter((c) => c.cible === 'banniere').some(
            (c) => possedes.filter((o) => o.categorie === c.id).length > 0,
          ) && (
            <section className="flex flex-col gap-3.5">
              <h2 className="text-[17px] font-black">Fonds d’écran</h2>
              {CATEGORIES.filter((c) => c.cible === 'banniere').map((categorie) => (
                <GroupeBanniere
                  key={categorie.id}
                  categorie={categorie}
                  possedes={possedes}
                  equipes={equipes}
                  equiper={equiper}
                  deposer={deposer}
                />
              ))}
            </section>
          )}
        </>
      )}
    </Page>
  )
}

/** Une catégorie de fonds d'écran et ses vignettes possédées, en grille. */
function GroupeBanniere({ categorie, possedes, equipes, equiper, deposer }) {
  const liste = possedes.filter((o) => o.categorie === categorie.id)
  if (liste.length === 0) return null

  return (
    <div className="flex flex-col gap-2.5">
      <Legende>{categorie.nom}</Legende>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {liste.map((objet) => {
          const porte = equipes[objet.emplacement] === objet.id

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
              <span className="block h-14 w-full overflow-hidden rounded-3xl bg-creme">
                <FondEcran objet={objet} vignette />
              </span>
              <span className="text-center text-[15px] font-black leading-tight">{objet.nom}</span>
              <span className="text-[14px] font-extrabold text-doux">
                {porte ? 'Enlever' : 'Mettre en bannière'}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** Une catégorie et ses objets possédés, en grille. */
function GroupeCategorie({ categorie, possedes, equipes, equiper, deposer }) {
  const liste = possedes.filter((o) => o.categorie === categorie.id)
  if (liste.length === 0) return null

  return (
    <div className="flex flex-col gap-2.5">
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
    </div>
  )
}
