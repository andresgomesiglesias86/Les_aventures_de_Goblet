import { NIVEAUX, NOMS_NIVEAUX, COULEURS_NIVEAUX } from '../config/niveaux.js'
import { estImprimable } from '../utils/genererFiche.js'
import { Modale, Legende } from './Ui.jsx'
import { EtoilesNiveau } from './Icones.jsx'

/**
 * Le choix d'une fiche d'exercices : un bouton par niveau.
 *
 * Les fiches sont générées à la volée : toucher un niveau tire une fiche
 * toute neuve, qui s'ouvre en plein écran (`FicheDetail`).
 */
export default function Fiches({ ouverte, onFermer, competence, onChoisir }) {
  if (!ouverte || !competence) return null

  const imprimable = competence.melange ? competence.competences.some(estImprimable) : estImprimable(competence)

  return (
    <Modale
      ouverte={ouverte}
      onFermer={onFermer}
      titre={`Fiches — ${competence.nom}`}
      libelleFermer="Fermer les fiches"
    >
      {!imprimable ? (
        <p className="text-[17px] font-extrabold text-doux">
          Pas de fiche imprimable pour ce sujet&nbsp;: il se travaille à l’écran.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          <Legende>Choisis un niveau : une fiche toute neuve est créée à chaque fois</Legende>

          {NIVEAUX.map((niveau) => {
            const couleur = COULEURS_NIVEAUX[niveau]
            return (
              <button
                key={niveau}
                type="button"
                onClick={() => onChoisir(niveau)}
                aria-label={`Fiche ${NOMS_NIVEAUX[niveau]} — ${competence.nom}`}
                className="flex items-center justify-between gap-3 rounded-3xl px-4 text-left text-encre"
                style={{
                  minHeight: 64,
                  background: couleur.fond,
                  boxShadow: `0 5px 0 ${couleur.ombre}`,
                }}
              >
                <span className="flex items-center gap-2">
                  <EtoilesNiveau niveau={niveau} taille={15} />
                  <span className="text-[17px] font-black">{NOMS_NIVEAUX[niveau]}</span>
                </span>
                <span className="shrink-0 text-[22px] font-black opacity-50" aria-hidden="true">
                  ›
                </span>
              </button>
            )
          })}
        </div>
      )}
    </Modale>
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

/**
 * Rend un bloc d'exercices à l'écran, quel que soit son type.
 * Partagé avec l'écran plein écran d'une fiche.
 */
export function BlocExercices({ bloc }) {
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
