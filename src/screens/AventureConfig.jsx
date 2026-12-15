import { useState } from 'react'
import { useStore, MATIERES, prochainDevoir } from '../state/store.js'
import { Page, EnTete, Legende } from '../components/Ui.jsx'
import { EtoilesNiveau } from '../components/Icones.jsx'
import { NOMS_NIVEAUX, COULEURS_NIVEAUX } from '../config/niveaux.js'

/** Les trois réglages de difficulté, du plus doux au plus corsé. */
const REGLAGES_DIFFICULTE = [0, 1, 2]

/**
 * Configuration d'une nouvelle aventure : quels sujets travailler (pré-cochés
 * avec ceux du test ou devoir le plus proche) et le réglage de difficulté
 * (facile/moyen/difficile, qui décale la courbe de chaque monde). Les mondes,
 * eux, sont fixes : l'aventure les traverse toujours tous, dans l'ordre, et la
 * difficulté monte déjà toute seule de niveau en niveau à l'intérieur de ce
 * réglage.
 */
export default function AventureConfig() {
  const aller = useStore((e) => e.aller)
  const donnees = useStore((e) => e.donnees)
  const creerAventure = useStore((e) => e.creerAventure)
  const matiere = MATIERES[useStore((e) => e.matiereActive)]

  // Pré-cochés : les sujets du test ou devoir le plus proche. Sans aucun
  // devoir enregistré, on pré-coche tout le catalogue.
  const prochain = prochainDevoir(donnees)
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
        <Legende>Quelle difficulté ?</Legende>
        <div className="grid grid-cols-3 gap-2">
          {REGLAGES_DIFFICULTE.map((reglage) => {
            const niveau = reglage + 1 // 1 = Facile, 2 = Moyen, 3 = Difficile
            const choisi = reglageDifficulte === reglage
            const couleur = COULEURS_NIVEAUX[niveau]
            return (
              <button
                key={reglage}
                type="button"
                role="radio"
                aria-checked={choisi}
                onClick={() => setReglageDifficulte(reglage)}
                className="flex flex-col items-center gap-1.5 rounded-3xl py-3 text-encre transition-transform active:translate-y-0.5"
                style={{
                  backgroundColor: choisi ? couleur.fond : '#FFFFFF',
                  boxShadow: choisi ? `0 4px 0 ${couleur.ombre}` : '0 4px 0 rgba(58,46,57,0.08)',
                }}
              >
                <EtoilesNiveau niveau={niveau} taille={16} />
                <span className="text-[15px] font-black">{NOMS_NIVEAUX[niveau]}</span>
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
