import { useState } from 'react'
import { useStore, MATIERES, competencesAuProgramme } from '../state/store.js'
import { LONGUEURS } from '../config/economie.js'
import Globlet from '../components/Globlet.jsx'
import Fiches from '../components/Fiches.jsx'
import { Page, EnTete, CompteurPieces, Etoiles, Legende, Bulle } from '../components/Ui.jsx'
import { Livre } from '../components/Icones.jsx'
import { etoilesPour } from '../engine/adaptatif.js'
import { nombreDeFiches } from '../data/fiches.js'

export default function Exercice() {
  const donnees = useStore((e) => e.donnees)
  const aller = useStore((e) => e.aller)
  const demarrerExercice = useStore((e) => e.demarrerExercice)
  const matiere = MATIERES[useStore((e) => e.matiereActive)]

  // On ne travaille que les sujets inscrits dans un devoir ou un test.
  const competences = competencesAuProgramme(donnees, matiere)

  const [choisies, setChoisies] = useState([])
  // Compétence dont les fiches sont ouvertes (null = fiches fermées).
  const [fichesDe, setFichesDe] = useState(null)
  const toutMelanger = choisies.length === 0

  const basculer = (id) => {
    setChoisies((actuelles) =>
      actuelles.includes(id) ? actuelles.filter((c) => c !== id) : [...actuelles, id],
    )
  }

  return (
    <Page>
      <EnTete
        onRetour={() => aller('accueil')}
        surTitre={matiere.nom}
        titre="Exercice"
        droite={<CompteurPieces pieces={donnees.pieces} />}
        libelleRetour="Retour à l'accueil"
      />

      <div className="flex items-end gap-2">
        <Globlet taille={96} equipes={donnees.objets.equipes} />
        <Bulle className="mb-3 flex-1">On s’entraîne&nbsp;? {LONGUEURS.questionsExercice} questions&nbsp;!</Bulle>
      </div>

      <div className="flex flex-col gap-1">
        <Legende>Qu’est-ce qu’on travaille ?</Legende>
        {/* Les deux gestes de l'écran, expliqués avec l'icône sous les yeux. */}
        <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[15px] font-extrabold leading-snug text-doux">
          <span>Touche un sujet pour le choisir, ou le</span>
          <span
            className="inline-flex shrink-0 items-center justify-center rounded-lg bg-lilas align-middle"
            style={{ width: 26, height: 26 }}
            aria-hidden="true"
          >
            <Livre taille={17} />
          </span>
          <span>pour imprimer des exercices.</span>
        </p>
      </div>

      <button
        type="button"
        onClick={() => setChoisies([])}
        aria-pressed={toutMelanger}
        className={`flex w-full items-center justify-between rounded-3xl px-5 text-left ${
          toutMelanger ? 'bg-encre text-white' : 'bg-white text-encre'
        }`}
        style={{ minHeight: 64, boxShadow: toutMelanger ? 'none' : '0 5px 0 #E3D6C6' }}
      >
        <span className="text-[19px] font-black">Tout mélanger</span>
        <span className={`text-sm font-extrabold ${toutMelanger ? 'text-white/80' : 'text-doux'}`}>
          {competences.length} sujet{competences.length > 1 ? 's' : ''}
        </span>
      </button>

      <div className="flex flex-col gap-2.5">
        {competences.map((competence) => {
          const active = choisies.includes(competence.id)
          const etoiles = etoilesPour(donnees.maitrise[competence.id])
          const fiches = nombreDeFiches(competence.id)
          return (
            // Deux actions sur une même rangée : le livre ouvre les fiches à imprimer,
            // le reste choisit le sujet. Des boutons frères, pas imbriqués.
            <div
              key={competence.id}
              className={`flex items-center gap-2 rounded-3xl pl-3 pr-4 ${active ? 'bg-menthe' : 'bg-white'}`}
              style={{ minHeight: 72, boxShadow: '0 5px 0 #E3D6C6' }}
            >
              <button
                type="button"
                onClick={() => setFichesDe(competence)}
                aria-label={`Fiches d’exercices — ${competence.nom}`}
                className="relative flex shrink-0 items-center justify-center rounded-2xl bg-lilas"
                style={{ width: 52, height: 52, boxShadow: '0 3px 0 #BBA8EA' }}
              >
                <Livre taille={30} />
                {fiches > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-encre px-1 text-[12px] font-black text-white">
                    {fiches}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => basculer(competence.id)}
                aria-pressed={active}
                className="flex min-w-0 flex-1 items-center justify-between gap-3 py-3 text-left"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[18px] font-black leading-tight">{competence.nom}</span>
                  <span className="block truncate text-[14px] font-extrabold text-doux">
                    {competence.description}
                  </span>
                </span>
                <Etoiles nombre={etoiles} taille={18} />
              </button>
            </div>
          )
        })}
      </div>

      <div className="mt-auto pt-3">
        <button type="button" className="bouton-principal w-full" onClick={() => demarrerExercice(choisies)}>
          C’est parti !
        </button>
      </div>

      <Fiches ouverte={Boolean(fichesDe)} onFermer={() => setFichesDe(null)} competence={fichesDe} />
    </Page>
  )
}
