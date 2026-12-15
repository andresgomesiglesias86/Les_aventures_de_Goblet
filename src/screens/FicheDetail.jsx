import { useStore } from '../state/store.js'
import { NOMS_NIVEAUX } from '../config/niveaux.js'
import { compterExercices, genererFiches } from '../utils/genererFiche.js'
import { Page, EnTete } from '../components/Ui.jsx'
import { Imprimante, Telecharger, EtoilesNiveau } from '../components/Icones.jsx'
import { imprimerFiches } from '../utils/impressionFiches.js'
import { BlocExercices } from '../components/Fiches.jsx'

/** Combien de fiches neuves sort le bouton « plusieurs fiches ». */
const FICHES_PAR_LOT = 5

/**
 * Une fiche d'exercices en plein écran.
 *
 * La page a été générée à l'ouverture (voir `ouvrirFiche` dans le store) ; on
 * la lit ici comme la feuille imprimée, et les boutons d'impression restent à
 * portée en bas. « Une autre fiche » en tire une nouvelle au même niveau.
 */
export default function FicheDetail() {
  const aller = useStore((e) => e.aller)
  const ficheOuverte = useStore((e) => e.ficheOuverte)
  const ouvrirFiche = useStore((e) => e.ouvrirFiche)
  const huitante = useStore((e) => e.donnees.reglages?.huitante)

  const page = ficheOuverte?.page

  // Sécurité : si l'écran s'ouvre sans fiche valide, on revient aux parents.
  if (!ficheOuverte || !page) {
    return (
      <Page>
        <EnTete onRetour={() => aller('parents')} titre="Fiche" libelleRetour="Retour aux parents" />
        <p className="text-[17px] font-extrabold text-doux">Cette fiche n’existe pas.</p>
      </Page>
    )
  }

  const { competence, niveau } = ficheOuverte

  return (
    <Page>
      <EnTete
        onRetour={() => aller('parents')}
        surTitre={competence.nom}
        titre={page.titre}
        libelleRetour="Retour aux parents"
      />

      {/* Niveau et taille de la fiche, avant de se lancer */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="flex items-center gap-1.5">
          <EtoilesNiveau niveau={page.niveau} taille={16} />
          <span className="text-[15px] font-black">{NOMS_NIVEAUX[page.niveau]}</span>
        </span>
        <span className="text-[15px] font-extrabold text-doux">{compterExercices(page)} exercices</span>
      </div>

      <p className="text-[17px] font-extrabold">{page.consigne}</p>

      {/* La fiche elle-même */}
      <div className="carte flex flex-col gap-4 p-4">
        {page.blocs.map((bloc, i) => (
          <div key={i} className="flex flex-col gap-2">
            <div className="text-[15px] font-black">{bloc.intitule}</div>
            <BlocExercices bloc={bloc} />
          </div>
        ))}
      </div>

      {/* Les sorties papier, en bas comme un pied de page */}
      <div className="mt-auto flex flex-col gap-2.5 pt-3">
        <button
          type="button"
          className="bouton-principal w-full"
          onClick={() => imprimerFiches({ competence, pages: [page] })}
        >
          <Telecharger />
          Télécharger en PDF
        </button>
        <button
          type="button"
          className="bouton-secondaire w-full"
          onClick={() => imprimerFiches({ competence, pages: [page] })}
        >
          <Imprimante />
          Imprimer cette fiche
        </button>
        <button type="button" className="bouton-secondaire w-full" onClick={() => ouvrirFiche(competence, niveau)}>
          Une autre fiche
        </button>
        {/* Plusieurs fiches neuves d'un coup : c'est ce qu'un parent veut faire
            pour la semaine, plutôt que page par page. */}
        <button
          type="button"
          className="bouton-secondaire w-full"
          onClick={() =>
            imprimerFiches({ competence, pages: genererFiches(competence, niveau, FICHES_PAR_LOT, { huitante }) })
          }
        >
          Imprimer {FICHES_PAR_LOT} fiches {NOMS_NIVEAUX[niveau]}
        </button>
        <p className="text-center text-[13px] font-bold text-doux">
          La fenêtre d’impression propose « Imprimer » et « Enregistrer au format PDF ».
        </p>
      </div>
    </Page>
  )
}
