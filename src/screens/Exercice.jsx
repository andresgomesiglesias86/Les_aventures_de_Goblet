import { useState } from 'react'
import { useStore, MATIERES, competencesAuProgramme } from '../state/store.js'
import { LONGUEURS } from '../config/economie.js'
import Goblet from '../components/Goblet.jsx'
import Fiches from '../components/Fiches.jsx'
import { Page, EnTete, CompteurPieces, Legende, Bulle } from '../components/Ui.jsx'
import { Livre, RepereMedaille, EtoilesNiveau } from '../components/Icones.jsx'
import { medailleCompetence, pointsCompetence } from '../engine/adaptatif.js'
import { MELANGE, NIVEAUX, NOMS_NIVEAUX, COULEURS_NIVEAUX } from '../data/fiches.js'

/** Pseudo-compétence passée aux fiches pour le lot « tous sujets mélangés ». */
const FICHES_MELANGE = { id: MELANGE, nom: 'Tous les sujets' }

export default function Exercice() {
  const donnees = useStore((e) => e.donnees)
  const aller = useStore((e) => e.aller)
  const demarrerExercice = useStore((e) => e.demarrerExercice)
  const ouvrirFiche = useStore((e) => e.ouvrirFiche)
  const matiere = MATIERES[useStore((e) => e.matiereActive)]

  // On ne travaille que les sujets inscrits dans un devoir ou un test.
  const competences = competencesAuProgramme(donnees, matiere)

  const [choisies, setChoisies] = useState([])
  // Compétence dont les fiches sont ouvertes (null = fiches fermées).
  const [fichesDe, setFichesDe] = useState(null)
  // Niveau choisi par la joueuse : 1 Facile, 2 Moyen, 3 Difficile.
  const [niveau, setNiveau] = useState(2)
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
        <Goblet taille={96} equipes={donnees.objets.equipes} />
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

      {/* « Tout mélanger » a son livre comme les sujets : des fiches tous sujets mêlés. */}
      <div
        className={`flex items-center gap-2 rounded-3xl pl-3 pr-5 ${
          toutMelanger ? 'bg-encre text-white' : 'bg-white text-encre'
        }`}
        style={{ minHeight: 64, boxShadow: toutMelanger ? 'none' : '0 5px 0 #E3D6C6' }}
      >
        <button
          type="button"
          onClick={() => setFichesDe(FICHES_MELANGE)}
          aria-label="Fiches d’exercices — tous les sujets mélangés"
          className="flex shrink-0 items-center justify-center rounded-xl bg-lilas"
          style={{ width: 36, height: 36, boxShadow: '0 3px 0 #BBA8EA' }}
        >
          <Livre taille={20} />
        </button>

        <button
          type="button"
          onClick={() => setChoisies([])}
          aria-pressed={toutMelanger}
          className="flex min-w-0 flex-1 items-center justify-between gap-3 py-3 text-left"
        >
          <span className="text-[19px] font-black">Tout mélanger</span>
          <span className={`text-sm font-extrabold ${toutMelanger ? 'text-white/80' : 'text-doux'}`}>
            {competences.length} sujet{competences.length > 1 ? 's' : ''}
          </span>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {competences.map((competence) => {
          const active = choisies.includes(competence.id)
          const fiche = donnees.maitrise[competence.id]
          const medaille = medailleCompetence(fiche)
          const points = pointsCompetence(fiche)
          return (
            // Deux actions sur une même carte : le livre ouvre les fiches à imprimer,
            // le reste choisit le sujet. Des boutons frères, pas imbriqués.
            <div
              key={competence.id}
              className={`flex flex-col gap-1.5 rounded-3xl p-3 ${active ? 'bg-menthe' : 'bg-white'}`}
              style={{ boxShadow: '0 5px 0 #E3D6C6' }}
            >
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setFichesDe(competence)}
                  aria-label={`Fiches d’exercices — ${competence.nom}`}
                  className="flex shrink-0 items-center justify-center rounded-xl bg-lilas"
                  style={{ width: 36, height: 36, boxShadow: '0 3px 0 #BBA8EA' }}
                >
                  <Livre taille={20} />
                </button>

                {/* La médaille du sujet et les points cumulés. La médaille reste en
                    creux tant que le sujet n'a pas été assez travaillé : la joueuse
                    voit ce qu'elle vise sans croire l'avoir déjà. */}
                <span
                  className="flex shrink-0 flex-col items-center gap-0.5"
                  role="img"
                  aria-label={`${medaille ? `Médaille de ${medaille}` : 'Pas encore de médaille'}, ${points} points`}
                >
                  <RepereMedaille type={medaille ?? 'bronze'} taille={24} atteinte={Boolean(medaille)} />
                  <span className={`text-[12px] font-black leading-none ${medaille ? 'text-encre' : 'text-doux'}`}>
                    {points}
                  </span>
                </span>
              </div>

              <button
                type="button"
                onClick={() => basculer(competence.id)}
                aria-pressed={active}
                className="flex min-w-0 flex-col items-start py-1 text-left"
              >
                <span className="block text-[16px] font-black leading-tight">{competence.nom}</span>
                <span className="block w-full truncate text-[13px] font-extrabold text-doux">
                  {competence.description}
                </span>
              </button>
            </div>
          )
        })}
      </div>

      {/* Le niveau, choisi par la joueuse elle-même */}
      <div className="flex flex-col gap-2 pt-1">
        <Legende>Quel niveau ?</Legende>
        <div className="grid grid-cols-3 gap-2.5">
          {NIVEAUX.map((n) => {
            const actif = niveau === n
            const couleur = COULEURS_NIVEAUX[n]
            return (
              <button
                key={n}
                type="button"
                onClick={() => setNiveau(n)}
                aria-pressed={actif}
                // Sans ce libellé, les étoiles et le mot se cumuleraient
                // (« Facile Facile ») dans le nom lu à voix haute.
                aria-label={NOMS_NIVEAUX[n]}
                className={`flex flex-col items-center justify-center gap-1 rounded-3xl px-2 ${
                  actif ? 'text-white' : 'text-encre'
                }`}
                style={{
                  minHeight: 72,
                  background: actif ? '#3A2E39' : couleur.fond,
                  boxShadow: actif ? 'none' : `0 5px 0 ${couleur.ombre}`,
                }}
              >
                <EtoilesNiveau niveau={n} taille={16} />
                <span className="text-[15px] font-black">{NOMS_NIVEAUX[n]}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="mt-auto pt-3">
        <button
          type="button"
          className="bouton-principal w-full"
          onClick={() => demarrerExercice(choisies, niveau)}
        >
          C’est parti !
        </button>
      </div>

      <Fiches
        ouverte={Boolean(fichesDe)}
        onFermer={() => setFichesDe(null)}
        competence={fichesDe}
        onChoisir={(niveauChoisi) => {
          // La fiche s'ouvre en plein écran : on referme la fenêtre de choix.
          const competence = fichesDe
          setFichesDe(null)
          ouvrirFiche(competence, niveauChoisi)
        }}
      />
    </Page>
  )
}
