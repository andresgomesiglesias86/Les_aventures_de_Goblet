import { useState } from 'react'
import { useStore, MATIERES, progressionAventure } from '../state/store.js'
import { Page, EnTete, Modale } from '../components/Ui.jsx'
import { Plus, Supprimer } from '../components/Icones.jsx'
import { DecorMiniature } from '../components/DecorAventure.jsx'
import { NOMS_NIVEAUX, COULEURS_NIVEAUX } from '../config/niveaux.js'

/** Liste des aventures : une tuile par partie en cours, et une tuile « + » pour en démarrer une. */
export default function AventureListe() {
  const donnees = useStore((e) => e.donnees)
  const aller = useStore((e) => e.aller)
  const choisirAventure = useStore((e) => e.choisirAventure)
  const supprimerAventure = useStore((e) => e.supprimerAventure)

  const [aSupprimer, setASupprimer] = useState(null)

  const instances = donnees.aventures
  const peutAjouter = instances.length < 10

  return (
    <Page>
      <EnTete onRetour={() => aller('accueil')} titre="Mes aventures" libelleRetour="Retour à l'accueil" />

      {instances.length === 0 && !peutAjouter ? null : (
        <div className="grid grid-cols-2 gap-3.5">
          {instances.map((instance) => (
            <TuileAventureInstance
              key={instance.id}
              instance={instance}
              matiere={MATIERES[instance.idMatiere]}
              onJouer={() => choisirAventure(instance.id)}
              onSupprimer={() => setASupprimer(instance)}
            />
          ))}

          {peutAjouter && (
            <button
              type="button"
              onClick={() => aller('aventure-config')}
              className="flex aspect-square flex-col items-center justify-center gap-2.5 rounded-4xl transition-transform active:translate-y-1"
              style={{ background: '#BDEBD6', boxShadow: '0 6px 0 #8FD2B4' }}
            >
              <Plus taille={48} />
              <span className="px-2 text-center text-[19px] font-black leading-tight">Nouvelle aventure</span>
            </button>
          )}
        </div>
      )}

      {instances.length === 0 && (
        <p className="text-center text-[15px] font-extrabold leading-snug text-doux">
          Touche « Nouvelle aventure » pour partir à l’aventure !
        </p>
      )}

      <Modale ouverte={Boolean(aSupprimer)} onFermer={() => setASupprimer(null)} titre="Supprimer cette aventure ?">
        <p className="mb-5 text-[17px] font-extrabold leading-snug text-doux">
          La progression de cette aventure sera perdue. Les pièces et les objets ne sont pas concernés.
        </p>
        <div className="flex flex-col gap-2.5">
          <button type="button" className="bouton-secondaire w-full" onClick={() => setASupprimer(null)}>
            Annuler
          </button>
          <button
            type="button"
            className="bouton-corail w-full"
            onClick={() => {
              supprimerAventure(aSupprimer.id)
              setASupprimer(null)
            }}
          >
            Oui, supprimer
          </button>
        </div>
      </Modale>
    </Page>
  )
}

function TuileAventureInstance({ instance, matiere, onJouer, onSupprimer }) {
  const progres = Math.round(progressionAventure(instance, matiere) * 100)
  const monde = matiere.mondes[instance.mondeActifIndex ?? 0]
  const niveau = (instance.reglageDifficulte ?? 0) + 1
  return (
    <div className="relative aspect-square">
      <button
        type="button"
        onClick={onJouer}
        className="relative flex h-full w-full flex-col items-center justify-end overflow-hidden rounded-4xl transition-transform active:translate-y-1"
        style={{ boxShadow: '0 6px 0 rgba(58,46,57,0.12)' }}
        aria-label={`Reprendre cette aventure, difficulté ${NOMS_NIVEAUX[niveau]}, ${progres} % terminée`}
      >
        <DecorMiniature theme={monde.decor} />
        <span className="relative z-10 mb-2 flex items-center gap-1.5">
          <span className="rounded-full bg-white/90 px-3 py-1 text-[15px] font-black text-encre">{progres} %</span>
          <span
            className="rounded-full px-2.5 py-1 text-[13px] font-black text-encre"
            style={{ backgroundColor: COULEURS_NIVEAUX[niveau].fond }}
          >
            {NOMS_NIVEAUX[niveau]}
          </span>
        </span>
      </button>
      <button
        type="button"
        onClick={onSupprimer}
        className="absolute right-2 top-2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90"
        aria-label="Supprimer cette aventure"
      >
        <Supprimer taille={18} />
      </button>
    </div>
  )
}
