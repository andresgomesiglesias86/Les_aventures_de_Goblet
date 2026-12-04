import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { journaliser } from './services/logs.js'
import * as storage from './storage/index.js'
import './index.css'

/**
 * Capture les erreurs JS et promesses rejetées non gérées, où qu'elles
 * surviennent dans l'app, pour l'écran Admin. Lit le `deviceId` directement
 * depuis le stockage local plutôt que depuis le store, pour rester
 * indépendant de son initialisation.
 */
function deviceIdCourant() {
  try {
    return storage.load().deviceId ?? null
  } catch {
    return null
  }
}

window.addEventListener('error', (evenement) => {
  journaliser(
    'erreur',
    evenement.message || 'Erreur JavaScript non interceptée',
    { source: evenement.filename, ligne: evenement.lineno, colonne: evenement.colno, pile: evenement.error?.stack },
    deviceIdCourant(),
  )
})

window.addEventListener('unhandledrejection', (evenement) => {
  const raison = evenement.reason
  journaliser(
    'erreur',
    raison?.message || String(raison) || 'Promesse rejetée non interceptée',
    { pile: raison?.stack },
    deviceIdCourant(),
  )
})

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
