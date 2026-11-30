import { useState } from 'react'
import { fichesDe, compterExercices } from '../data/fiches.js'
import { Modale, Legende } from './Ui.jsx'
import { Imprimante, Telecharger, Retour } from './Icones.jsx'
import { imprimerFiches } from '../utils/impressionFiches.js'

/**
 * Les fiches d'exercices d'une compétence : on feuillette les pages, on les
 * imprime ou on les enregistre en PDF.
 *
 * L'impression et le PDF passent par la même fenêtre d'impression du navigateur :
 * sa boîte de dialogue propose « Imprimer » et « Enregistrer au format PDF ».
 * Pas de bibliothèque de PDF embarquée — l'app reste légère et hors ligne.
 */
export default function Fiches({ ouverte, onFermer, competence }) {
  const pages = competence ? fichesDe(competence.id) : []
  const [index, setIndex] = useState(0)

  if (!ouverte || !competence) return null

  const page = pages[Math.min(index, Math.max(0, pages.length - 1))]

  return (
    <Modale
      ouverte={ouverte}
      onFermer={onFermer}
      titre={`Fiches — ${competence.nom}`}
      libelleFermer="Fermer les fiches"
    >
      {pages.length === 0 ? (
        <p className="text-[17px] font-extrabold text-doux">
          Pas encore de fiche pour ce sujet. Elles arrivent&nbsp;!
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {/* Choix de la page */}
          <div className="flex flex-col gap-2">
            <Legende>
              {pages.length} fiche{pages.length > 1 ? 's' : ''} à imprimer
            </Legende>
            <div className="flex flex-wrap gap-2">
              {pages.map((p, i) => (
                <button
                  key={p.titre}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-pressed={i === index}
                  className={`rounded-full px-4 text-[17px] font-black ${
                    i === index ? 'bg-encre text-white' : 'bg-white text-encre'
                  }`}
                  style={{ minHeight: 48, boxShadow: i === index ? 'none' : '0 4px 0 #E3D6C6' }}
                >
                  Fiche {i + 1}
                </button>
              ))}
            </div>
          </div>

          {/* Aperçu de la fiche choisie */}
          <ApercuFiche page={page} />

          {/* Feuilleter */}
          {pages.length > 1 && (
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                className="rond"
                onClick={() => setIndex((i) => Math.max(0, i - 1))}
                disabled={index === 0}
                aria-label="Fiche précédente"
                style={index === 0 ? { opacity: 0.4 } : undefined}
              >
                <Retour />
              </button>
              <span className="text-[15px] font-extrabold text-doux">
                Fiche {index + 1} sur {pages.length}
              </span>
              <button
                type="button"
                className="rond"
                onClick={() => setIndex((i) => Math.min(pages.length - 1, i + 1))}
                disabled={index >= pages.length - 1}
                aria-label="Fiche suivante"
                style={index >= pages.length - 1 ? { opacity: 0.4 } : undefined}
              >
                <span className="rotate-180">
                  <Retour />
                </span>
              </button>
            </div>
          )}

          {/* Les deux sorties : PDF et imprimante */}
          <div className="flex flex-col gap-2.5">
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
            {pages.length > 1 && (
              <button
                type="button"
                className="bouton-secondaire w-full"
                onClick={() => imprimerFiches({ competence, pages })}
              >
                Toutes les fiches ({pages.length} pages)
              </button>
            )}
            <p className="text-center text-[13px] font-bold text-doux">
              La fenêtre d’impression propose « Imprimer » et « Enregistrer au format PDF ».
            </p>
          </div>
        </div>
      )}
    </Modale>
  )
}

/** Aperçu à l'écran d'une page de fiche. Même contenu que la version imprimée. */
function ApercuFiche({ page }) {
  return (
    <div className="carte flex flex-col gap-3.5 p-4">
      <div>
        <h3 className="text-[20px] font-black leading-tight">{page.titre}</h3>
        <p className="text-[15px] font-extrabold text-doux">{page.consigne}</p>
        <p className="mt-1 text-[13px] font-bold text-doux">{compterExercices(page)} exercices</p>
      </div>
      {page.blocs.map((bloc, i) => (
        <div key={i} className="flex flex-col gap-2">
          <div className="text-[15px] font-black">{bloc.intitule}</div>
          <Bloc bloc={bloc} />
        </div>
      ))}
    </div>
  )
}

/** Une case d'exercice : la valeur donnée, ou un trou à remplir. */
function Case({ valeur }) {
  if (valeur === null || valeur === undefined) {
    return (
      <span
        className="inline-flex min-w-[42px] items-center justify-center rounded-lg border-2 border-dashed border-craie px-2 py-1 text-doux"
        aria-label="à compléter"
      >
        ?
      </span>
    )
  }
  return <span className="inline-flex min-w-[42px] items-center justify-center px-2 py-1">{valeur}</span>
}

function Bloc({ bloc }) {
  if (bloc.type === 'lignes') {
    return (
      <div className="flex flex-col gap-1.5">
        {bloc.lignes.map((ligne, i) => (
          <div key={i} className="flex flex-wrap items-center gap-1 text-[18px] font-black">
            {ligne.map((valeur, j) => (
              <Case key={j} valeur={valeur} />
            ))}
          </div>
        ))}
      </div>
    )
  }

  if (bloc.type === 'paires' || bloc.type === 'grille') {
    const entete = bloc.entete
    return (
      <div className="overflow-x-auto">
        <table className="text-[18px] font-black">
          {entete && (
            <thead>
              <tr>
                {entete.map((titre) => (
                  <th key={titre} className="px-2 py-1 text-left text-[14px] font-extrabold text-doux">
                    {titre}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {bloc.lignes.map((ligne, i) => (
              <tr key={i}>
                {ligne.map((valeur, j) => (
                  <td key={j} className="px-1 py-1">
                    <Case valeur={valeur} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  if (bloc.type === 'calculs') {
    return (
      <div className="grid grid-cols-2 gap-2 text-[18px] font-black">
        {bloc.operations.map((operation, i) => (
          <div key={i} className="rounded-xl bg-sable-clair px-3 py-2">
            {operation}
          </div>
        ))}
      </div>
    )
  }

  if (bloc.type === 'texte') {
    return (
      <ol className="flex flex-col gap-1.5 text-[17px] font-extrabold">
        {bloc.enonces.map((enonce, i) => (
          <li key={i} className="flex gap-2">
            <span className="text-doux">{i + 1}.</span>
            <span>{enonce}</span>
          </li>
        ))}
      </ol>
    )
  }

  return null
}
