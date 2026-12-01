import { useState } from 'react'
import { useStore, MATIERES, devoirsTries } from '../state/store.js'
import { Page, EnTete, Legende } from '../components/Ui.jsx'

const NIVEAUX_DIFFICULTE = [
  { valeur: -1, nom: 'Facile' },
  { valeur: 0, nom: 'Normal' },
  { valeur: 1, nom: 'Difficile' },
]

/**
 * Configuration d'une nouvelle aventure : quels sujets travailler (pré-cochés
 * avec ceux du test ou devoir le plus proche), et quelle difficulté. Les 5
 * mondes, eux, sont fixes : l'aventure les traverse toujours tous, dans l'ordre.
 */
export default function AventureConfig() {
  const aller = useStore((e) => e.aller)
  const donnees = useStore((e) => e.donnees)
  const creerAventure = useStore((e) => e.creerAventure)
  const matiere = MATIERES[useStore((e) => e.matiereActive)]

  // Pré-cochés : les sujets du test ou devoir le plus proche. Sans aucun
  // devoir enregistré, on pré-coche tout le catalogue.
  const prochain = devoirsTries(donnees)[0]
  const preselection = prochain?.competences?.length
    ? prochain.competences
    : matiere.listeCompetences.map((c) => c.id)

  const [competencesChoisies, setCompetencesChoisies] = useState(preselection)
  const [reglageDifficulte, setReglageDifficulte] = useState(0)

  const basculer = (id) =>
    setCompetencesChoisies((liste) => (liste.includes(id) ? liste.filter((c) => c !== id) : [...liste, id]))

  const valide = competencesChoisies.length > 0

  const demarrer = () => {
    if (!valide) return
    creerAventure({ idMatiere: matiere.id, competencesChoisies, reglageDifficulte })
  }

  return (
    <Page>
      <EnTete onRetour={() => aller('aventures')} titre="Nouvelle aventure" libelleRetour="Retour à mes aventures" />

      <div className="flex flex-col gap-2">
        <Legende>Quels sujets veux-tu réviser ?</Legende>
        {prochain && (
          <p className="text-[14px] font-extrabold leading-snug text-doux">
            On a déjà coché les sujets de « {prochain.titre} ».
          </p>
        )}
        <div className="flex flex-col gap-2">
          {matiere.listeCompetences.map((competence) => {
            const coche = competencesChoisies.includes(competence.id)
            return (
              <button
                key={competence.id}
                type="button"
                role="checkbox"
                aria-checked={coche}
                onClick={() => basculer(competence.id)}
                className={`flex items-center gap-3 rounded-3xl px-4 py-3 text-left ${coche ? 'bg-menthe' : 'bg-white'}`}
                style={{ minHeight: 64, boxShadow: '0 4px 0 rgba(58,46,57,0.08)' }}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[18px] font-black ${
                    coche ? 'bg-vert text-white' : 'bg-creme text-creme'
                  }`}
                  aria-hidden="true"
                >
                  ✓
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[17px] font-black leading-tight">{competence.nom}</span>
                  <span className="block truncate text-[14px] font-extrabold text-doux">
                    {competence.description}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Legende>Difficulté</Legende>
        <div className="flex gap-2">
          {NIVEAUX_DIFFICULTE.map((option) => {
            const actif = reglageDifficulte === option.valeur
            return (
              <button
                key={option.valeur}
                type="button"
                aria-pressed={actif}
                onClick={() => setReglageDifficulte(option.valeur)}
                className={`flex-1 rounded-full text-[17px] font-black ${
                  actif ? 'bg-encre text-white' : 'bg-white text-encre'
                }`}
                style={{ minHeight: 56, boxShadow: actif ? 'none' : '0 4px 0 rgba(58,46,57,0.08)' }}
              >
                {option.nom}
              </button>
            )
          })}
        </div>
      </div>

      <div className="mt-auto flex flex-col gap-2.5 pt-1">
        <button type="button" className="bouton-principal w-full" onClick={demarrer} disabled={!valide}>
          Commencer l’aventure
        </button>
        {!valide && (
          <p className="text-center text-[14px] font-extrabold text-doux">Choisis au moins un sujet.</p>
        )}
      </div>
    </Page>
  )
}
