/** Bouton « Valider » commun aux zones de saisie. */
export default function BoutonValider({ onClick, disabled }) {
  return (
    <button type="button" className="bouton-principal w-full" onClick={onClick} disabled={disabled}>
      Valider
    </button>
  )
}
