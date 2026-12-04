import { useState } from 'react'
import { useStore } from '../state/store.js'
import { Page, EnTete } from '../components/Ui.jsx'

// Verrou anti-enfant, pas une vraie sécurité : le code est un identifiant
// mémorisable par l'administrateur, pas un secret protégeant des données
// sensibles (Supabase a déjà des policies RLS ouvertes, voir supabase/schema.sql).
const MOT_DE_PASSE_ADMIN = '010886'

export default function AdminConnexion() {
  const aller = useStore((e) => e.aller)
  const [motDePasse, setMotDePasse] = useState('')
  const [erreur, setErreur] = useState(false)

  const valider = (evenement) => {
    evenement.preventDefault()
    if (motDePasse === MOT_DE_PASSE_ADMIN) {
      aller('admin')
      return
    }
    setErreur(true)
  }

  return (
    <Page>
      <EnTete onRetour={() => aller('accueil')} titre="Administrateur" libelleRetour="Retour à l'accueil" />
      <form onSubmit={valider} className="carte flex flex-col gap-3 p-5">
        <label htmlFor="mot-de-passe-admin" className="text-[15px] font-extrabold text-doux">
          Mot de passe
        </label>
        <input
          id="mot-de-passe-admin"
          type="password"
          inputMode="numeric"
          autoFocus
          value={motDePasse}
          onChange={(e) => {
            setMotDePasse(e.target.value)
            setErreur(false)
          }}
          className="champ"
          placeholder="••••••"
        />
        {erreur && (
          <p className="text-[14px] font-extrabold leading-snug text-corail-fonce">Mot de passe incorrect.</p>
        )}
        <button type="submit" className="bouton-principal w-full">
          Entrer
        </button>
      </form>
    </Page>
  )
}
