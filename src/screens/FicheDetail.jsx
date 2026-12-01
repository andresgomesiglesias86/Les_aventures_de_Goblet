import { useStore } from '../state/store.js'
import { fichesDe, compterExercices, NOMS_NIVEAUX } from '../data/fiches.js'
import { Page, EnTete } from '../components/Ui.jsx'
import { Imprimante, Telecharger, EtoilesNiveau } from '../components/Icones.jsx'
import { imprimerFiches } from '../utils/impressionFiches.js'
import { BlocExercices } from '../components/Fiches.jsx'

/**
 * Une fiche d'exercices en plein écran.
 *
 * On lui donne une page entière plutôt qu'un aperçu au fond d'une fenêtre :
 * une fiche fait 40 à 60 exercices, c'est long à parcourir dans une modale.
 * Ici on la lit comme la feuille imprimée, et les boutons d'impression
 * restent à portée en bas.
 */
export default function FicheDetail() {
  const aller = useStore((e) => e.aller)
  const ficheOuverte = useStore((e) => e.ficheOuverte)

  const pages = ficheOuverte ? fichesDe(ficheOuverte.competence.id) : []
  const page = pages[ficheOuverte?.index ?? 0]

  // Sécurité : si l'écran s'ouvre sans fiche valide, on revient aux exercices.
  if (!ficheOuverte || !page) {
    return (
      <Page>
        <EnTete onRetour={() => aller('exercice')} titre="Fiche" libelleRetour="Retour aux exercices" />
        <p className="text-[17px] font-extrabold text-doux">Cette fiche n’existe pas.</p>
      </Page>
    )
  }

  const { competence } = ficheOuverte
  const pagesDuNiveau = pages.filter((p) => p.niveau === page.niveau)

  return (
    <Page>
      <EnTete
        onRetour={() => aller('exercice')}
        surTitre={competence.nom}
        titre={page.titre}
        libelleRetour="Retour aux exercices"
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
        {/* Imprimer tout un niveau d'un coup : c'est ce qu'un parent veut faire
            pour la semaine, plutôt que page par page. */}
        {pagesDuNiveau.length > 1 && (
          <button
            type="button"
            className="bouton-secondaire w-full"
            onClick={() => imprimerFiches({ competence, pages: pagesDuNiveau })}
          >
            Tout le niveau {NOMS_NIVEAUX[page.niveau]} ({pagesDuNiveau.length} pages)
          </button>
        )}
        <p className="text-center text-[13px] font-bold text-doux">
          La fenêtre d’impression propose « Imprimer » et « Enregistrer au format PDF ».
        </p>
      </div>
    </Page>
  )
}
