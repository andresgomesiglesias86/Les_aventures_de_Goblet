import { useState } from 'react'
import { useStore } from '../state/store.js'
import Goblet from '../components/Goblet.jsx'
import { Page, Bulle } from '../components/Ui.jsx'

/**
 * Premier lancement, avant tout accès au jeu : aucun prénom n'a encore été
 * renseigné (voir `profilRenseigne` dans `state/store.js`). On demande le
 * prénom et le nom de l'enfant, puis on les enregistre via `reglerIdentite`
 * (même action que l'écran Parents) avant de laisser entrer sur l'accueil.
 */
export default function Bienvenue() {
  const reglerIdentite = useStore((e) => e.reglerIdentite)
  const [prenom, setPrenom] = useState('')
  const [nom, setNom] = useState('')

  const valider = (e) => {
    e.preventDefault()
    if (prenom.trim() === '') return
    reglerIdentite(nom.trim() === '' ? 'Goblet' : nom, prenom)
  }

  return (
    <Page>
      <div className="flex flex-1 flex-col items-center justify-center gap-6 py-6">
        <Goblet taille={150} humeur="saut" />

        <Bulle className="text-center">Salut ! Comment t’appelles-tu&nbsp;?</Bulle>

        <form onSubmit={valider} className="flex w-full flex-col gap-3">
          <input
            type="text"
            value={prenom}
            onChange={(e) => setPrenom(e.target.value)}
            className="champ text-center"
            maxLength={20}
            placeholder="Ton prénom"
            aria-label="Ton prénom"
            autoFocus
          />
          <input
            type="text"
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            className="champ text-center"
            maxLength={20}
            placeholder="Ton nom (facultatif)"
            aria-label="Ton nom de famille"
          />
          <button type="submit" className="bouton-principal w-full" disabled={prenom.trim() === ''}>
            Jouer !
          </button>
        </form>
      </div>
    </Page>
  )
}
