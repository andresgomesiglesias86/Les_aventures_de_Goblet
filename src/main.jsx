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

function signaler(message, details) {
  journaliser('erreur', message, details, deviceIdCourant())
}

window.addEventListener('error', (evenement) => {
  signaler(evenement.message || 'Erreur JavaScript non interceptée', {
    source: evenement.filename,
    ligne: evenement.lineno,
    colonne: evenement.colno,
    pile: evenement.error?.stack,
  })
})

window.addEventListener('unhandledrejection', (evenement) => {
  const raison = evenement.reason
  signaler(raison?.message || String(raison) || 'Promesse rejetée non interceptée', { pile: raison?.stack })
})

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
