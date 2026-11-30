import { useState } from 'react'
import { useStore, MATIERES, competencesAuProgramme } from '../state/store.js'
import { LONGUEURS } from '../config/economie.js'
import Globlet from '../components/Globlet.jsx'
import { Page, EnTete, CompteurPieces, Etoiles, Legende, Bulle } from '../components/Ui.jsx'
import { etoilesPour } from '../engine/adaptatif.js'

export default function Revision() {
  const donnees = useStore((e) => e.donnees)
  const aller = useStore((e) => e.aller)
  const demarrerRevision = useStore((e) => e.demarrerRevision)
  const matiere = MATIERES[useStore((e) => e.matiereActive)]

  // On ne révise que les sujets inscrits dans un devoir ou un test.
  const competences = competencesAuProgramme(donnees, matiere)

  const [choisies, setChoisies] = useState([])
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
        titre="Révision"
        droite={<CompteurPieces pieces={donnees.pieces} />}
        libelleRetour="Retour à l'accueil"
      />

      <div className="flex items-end gap-2">
        <Globlet taille={96} equipes={donnees.objets.equipes} />
        <Bulle className="mb-3 flex-1">On s’entraîne&nbsp;? {LONGUEURS.questionsRevision} questions&nbsp;!</Bulle>
      </div>

      <Legende>Qu’est-ce qu’on révise ?</Legende>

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
          return (
            <button
              key={competence.id}
              type="button"
              onClick={() => basculer(competence.id)}
              aria-pressed={active}
              className={`flex items-center justify-between gap-3 rounded-3xl px-5 py-3 text-left ${
                active ? 'bg-menthe' : 'bg-white'
              }`}
              style={{ minHeight: 72, boxShadow: '0 5px 0 #E3D6C6' }}
            >
              <span className="min-w-0 flex-1">
                <span className="block text-[18px] font-black leading-tight">{competence.nom}</span>
                <span className="block truncate text-[14px] font-extrabold text-doux">{competence.description}</span>
              </span>
              <Etoiles nombre={etoiles} taille={18} />
            </button>
          )
        })}
      </div>

      <div className="mt-auto pt-3">
        <button type="button" className="bouton-principal w-full" onClick={() => demarrerRevision(choisies)}>
          C’est parti !
        </button>
      </div>
    </Page>
  )
}
