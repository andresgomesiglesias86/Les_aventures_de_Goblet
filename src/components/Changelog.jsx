import changelog from '../data/changelog.json'
import { Modale, Legende } from './Ui.jsx'

/**
 * Historique des versions, ouvert depuis le pied de page (voir `Page` dans Ui.jsx).
 * `changelog.json` est généré par `npm run changelog` (voir scripts/construire-changelog.mjs)
 * à partir des tags et messages de commit git : rien à tenir à jour à la main ici.
 */
export default function Changelog({ ouverte, onFermer }) {
  if (!ouverte) return null

  return (
    <Modale ouverte={ouverte} onFermer={onFermer} titre="Historique des versions" libelleFermer="Fermer l'historique">
      {changelog.length === 0 ? (
        <p className="text-[17px] font-extrabold text-doux">Pas encore d'historique.</p>
      ) : (
        <div className="flex flex-col gap-5">
          {changelog.map((entree) => (
            <div key={entree.sha} className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[19px] font-black">
                  {entree.version === 'en cours' ? 'En cours' : `Version ${entree.version}`}
                </span>
                {entree.date && <Legende>{entree.date}</Legende>}
              </div>
              <ul className="flex flex-col gap-1.5 text-[15px] font-extrabold text-encre">
                {entree.messages.map((message, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-doux" aria-hidden="true">
                      •
                    </span>
                    <span>{message}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </Modale>
  )
}
