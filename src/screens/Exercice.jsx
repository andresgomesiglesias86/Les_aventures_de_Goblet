import { useState } from 'react'
import { useStore, TOUTES_MATIERES, competencesAuProgramme } from '../state/store.js'
import { LONGUEURS } from '../config/economie.js'
import Goblet from '../components/Goblet.jsx'
import { Page, EnTete, CompteurPieces, Legende, Bulle } from '../components/Ui.jsx'
import { RepereMedaille, EtoilesNiveau } from '../components/Icones.jsx'
import { medailleCompetence, pointsCompetence } from '../engine/adaptatif.js'
import { NIVEAUX, NOMS_NIVEAUX, COULEURS_NIVEAUX } from '../config/niveaux.js'

export default function Exercice() {
  const donnees = useStore((e) => e.donnees)
  const aller = useStore((e) => e.aller)
  const demarrerExercice = useStore((e) => e.demarrerExercice)
  const matiere = TOUTES_MATIERES[useStore((e) => e.matiereActive)]
  const sujetsDesactivesGlobalement = useStore((e) => e.sujetsDesactivesGlobalement)

  // On ne travaille que les sujets inscrits dans un devoir ou un test.
  const competences = competencesAuProgramme(donnees, matiere, sujetsDesactivesGlobalement)

  const [choisies, setChoisies] = useState([])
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
        <Goblet taille={96} equipes={donnees.objets.equipes} sexe={donnees.reglages.sexe} />
        <Bulle className="mb-3 flex-1">On s’entraîne&nbsp;? {LONGUEURS.questionsExercice} questions&nbsp;!</Bulle>
      </div>

      <div className="flex flex-col gap-1">
        <Legende>Qu’est-ce qu’on travaille ?</Legende>
        <p className="text-[15px] font-extrabold leading-snug text-doux">Touche un sujet pour le choisir.</p>
      </div>

      {competences.length === 0 ? (
        <div
          className="rounded-2xl bg-peche px-4 py-3 text-[14px] font-extrabold leading-snug text-encre"
          style={{ boxShadow: '0 4px 0 #E3C2AC' }}
        >
          Le parent doit activer un sujet dans Paramètres → Menu Exercice pour pouvoir le travailler ici.
        </div>
      ) : (
        <>
          {/* « Tout mélanger » */}
          <button
            type="button"
            onClick={() => setChoisies([])}
            aria-pressed={toutMelanger}
            className={`flex items-center justify-between gap-3 rounded-3xl px-5 text-left ${
              toutMelanger ? 'bg-encre text-white' : 'bg-white text-encre'
            }`}
            style={{ minHeight: 64, boxShadow: toutMelanger ? 'none' : '0 5px 0 #E3D6C6' }}
          >
            <span className="text-[19px] font-black">Tout mélanger</span>
            <span className={`text-sm font-extrabold ${toutMelanger ? 'text-white/80' : 'text-doux'}`}>
              {competences.length} sujet{competences.length > 1 ? 's' : ''}
            </span>
          </button>

          <div className="flex flex-col gap-2">
            {competences.map((competence) => {
          const active = choisies.includes(competence.id)
          const fiche = donnees.maitrise[competence.id]
          const medaille = medailleCompetence(fiche)
          const points = pointsCompetence(fiche)
          return (
            <div
              key={competence.id}
              className={`flex items-center gap-2.5 rounded-2xl px-3 py-2 ${active ? 'bg-menthe' : 'bg-white'}`}
              style={{ boxShadow: '0 4px 0 #E3D6C6' }}
            >
              <button
                type="button"
                onClick={() => basculer(competence.id)}
                aria-pressed={active}
                className="flex min-w-0 flex-1 items-baseline gap-1.5 py-1 text-left"
              >
                <span className="block shrink-0 text-[15px] font-black leading-tight">{competence.nom}</span>
                <span className="block min-w-0 truncate text-[12px] font-extrabold text-doux">
                  {competence.description}
                </span>
              </button>

              {/* La médaille du sujet et les points cumulés. La médaille reste en
                  creux tant que le sujet n'a pas été assez travaillé : la joueuse
                  voit ce qu'elle vise sans croire l'avoir déjà. */}
              <span
                className="flex shrink-0 items-center gap-1"
                role="img"
                aria-label={`${medaille ? `Médaille de ${medaille}` : 'Pas encore de médaille'}, ${points} points`}
              >
                <RepereMedaille type={medaille ?? 'bronze'} taille={18} atteinte={Boolean(medaille)} />
                <span className={`text-[12px] font-black leading-none ${medaille ? 'text-encre' : 'text-doux'}`}>
                  {points}
                </span>
              </span>
            </div>
          )
            })}
          </div>
        </>
      )}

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
          className="bouton-principal w-full disabled:opacity-50"
          disabled={competences.length === 0}
          onClick={() => demarrerExercice(choisies, niveau)}
        >
          C’est parti !
        </button>
      </div>
    </Page>
  )
}
