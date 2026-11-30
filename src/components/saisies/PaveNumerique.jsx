import { Effacer } from '../Icones.jsx'

/**
 * Pavé numérique géant à l'écran : pas de clavier système, notamment sur téléphone.
 * Toujours entièrement visible.
 */
export default function PaveNumerique({ valeur, onChange, onValider, desactive = false, maxChiffres = 3 }) {
  const taper = (chiffre) => {
    if (desactive) return
    const suivante = `${valeur}${chiffre}`
    if (suivante.length > maxChiffres) return
    onChange(suivante)
  }

  const effacer = () => {
    if (desactive) return
    onChange(valeur.slice(0, -1))
  }

  return (
    <div className="grid grid-cols-3 gap-2.5">
      {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((chiffre) => (
        <button key={chiffre} type="button" className="touche" onClick={() => taper(chiffre)} disabled={desactive}>
          {chiffre}
        </button>
      ))}
      <button
        type="button"
        className="touche bg-sable-clair"
        onClick={effacer}
        disabled={desactive}
        aria-label="Effacer"
      >
        <Effacer />
      </button>
      <button type="button" className="touche" onClick={() => taper('0')} disabled={desactive}>
        0
      </button>
      <button
        type="button"
        className="touche bg-vert text-[20px] text-white"
        style={{ boxShadow: '0 5px 0 #1E5A32' }}
        onClick={onValider}
        disabled={desactive || valeur === ''}
      >
        Valider
      </button>
    </div>
  )
}

/** Zone d'affichage de la réponse en cours de saisie. */
export function Ardoise({ valeur, etat = 'neutre' }) {
  const bordure =
    etat === 'juste' ? 'border-vert bg-menthe' : etat === 'faux' ? 'border-corail bg-peche' : 'border-craie bg-white'
  return (
    <div
      className={`flex h-20 items-center justify-center rounded-3xl border-[3px] border-dashed text-[46px] font-black tracking-[4px] ${bordure}`}
      aria-live="polite"
    >
      {valeur === '' ? <span className="text-craie">?</span> : valeur}
    </div>
  )
}
