import { useState } from 'react'
import { useStore } from '../state/store.js'
import * as storage from '../storage/index.js'
import { Legende } from './Ui.jsx'
import { Piece, MedaillePetite } from './Icones.jsx'

/**
 * Import d'une sauvegarde. Avant d'écraser, on montre toujours un résumé comparatif
 * des deux parties et on demande confirmation.
 */
export default function Import({ onTermine }) {
  const donnees = useStore((e) => e.donnees)
  const appliquerImport = useStore((e) => e.appliquerImport)

  const [code, setCode] = useState('')
  const [erreur, setErreur] = useState(null)
  const [candidate, setCandidate] = useState(null)

  const lire = (contenu) => {
    const resultat = storage.lireImport(contenu)
    if (!resultat.ok) {
      setErreur(resultat.erreur)
      setCandidate(null)
      return
    }
    setErreur(null)
    setCandidate(resultat.donnees)
  }

  const chargerFichier = async (evenement) => {
    const fichier = evenement.target.files?.[0]
    if (!fichier) return
    try {
      lire(await fichier.text())
    } catch {
      setErreur('Ce fichier n’a pas pu être lu.')
    }
  }

  // Étape 2 : la comparaison et la confirmation.
  if (candidate) {
    const ici = storage.resumer(donnees)
    const la = storage.resumer(candidate)
    const importeePlusRecente =
      la.dernierePartie && ici.dernierePartie ? new Date(la.dernierePartie) > new Date(ici.dernierePartie) : false

    return (
      <div className="flex flex-col gap-4">
        <p className="text-[17px] font-extrabold leading-snug text-doux">
          La sauvegarde importée va remplacer la partie de cet appareil.
        </p>

        <div className="grid grid-cols-2 gap-3">
          <Colonne titre="Sur cet appareil" resume={ici} />
          <Colonne titre="Sauvegarde importée" resume={la} accent />
        </div>

        <p
          className={`rounded-3xl px-4 py-3 text-center text-[16px] font-black leading-snug ${
            importeePlusRecente ? 'bg-menthe text-vert-ombre' : 'bg-peche text-corail-fonce'
          }`}
        >
          {importeePlusRecente
            ? 'La sauvegarde importée est la plus récente.'
            : 'Attention : la partie de cet appareil est plus récente.'}
        </p>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            className="bouton-principal w-full"
            onClick={() => {
              appliquerImport(candidate)
              onTermine()
            }}
          >
            Oui, importer
          </button>
          <button type="button" className="bouton-secondaire w-full" onClick={() => setCandidate(null)}>
            Annuler
          </button>
        </div>
      </div>
    )
  }

  // Étape 1 : choisir la source.
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Legende>Charger un fichier</Legende>
        <label
          className="bouton-secondaire w-full cursor-pointer"
          style={{ display: 'flex' }}
        >
          Choisir un fichier .json
          <input type="file" accept=".json,application/json" onChange={chargerFichier} className="sr-only" />
        </label>
      </div>

      <div className="flex flex-col gap-2">
        <Legende>Ou coller un code</Legende>
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Colle ici le code reçu par message…"
          className="champ h-28 py-3 text-[13px] font-bold"
          aria-label="Code de sauvegarde"
        />
        <button
          type="button"
          className="bouton-principal w-full"
          onClick={() => lire(code)}
          disabled={code.trim() === ''}
        >
          Continuer
        </button>
      </div>

      {erreur && (
        <p className="rounded-3xl bg-peche px-4 py-3 text-center text-[16px] font-black leading-snug text-corail-fonce">
          {erreur}
        </p>
      )}
    </div>
  )
}

function Colonne({ titre, resume, accent = false }) {
  return (
    <div className={`flex flex-col gap-2 rounded-4xl p-4 ${accent ? 'bg-menthe' : 'bg-white'}`}>
      <div className="text-[14px] font-black leading-tight">{titre}</div>
      <Ligne icone={<Piece taille={20} />} libelle="Pièces" valeur={resume.pieces} />
      <Ligne icone={<MedaillePetite taille={18} />} libelle="Médailles" valeur={resume.medailles} />
      <div className="mt-1">
        <div className="text-[13px] font-extrabold text-doux">Dernière partie</div>
        <div className="text-[15px] font-black">{formater(resume.dernierePartie)}</div>
      </div>
    </div>
  )
}

function Ligne({ icone, libelle, valeur }) {
  return (
    <div className="flex items-center gap-1.5">
      {icone}
      <span className="flex-1 text-[14px] font-extrabold text-doux">{libelle}</span>
      <span className="text-[17px] font-black">{valeur}</span>
    </div>
  )
}

function formater(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  const jj = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  return `${jj}.${mm}.${d.getFullYear()}`
}
