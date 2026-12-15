/**
 * Sélection multiple : l'enfant touche tous les nombres qui répondent à la consigne
 * (« Colorie les nombres qui se trouvent entre 23 et 73 »). Rendu en cartes
 * tactiles ; la réponse envoyée est triée pour pouvoir être comparée telle quelle.
 */
export default function Selection({ choix, selection, onSelection, onValider, desactive = false }) {
  const choisis = Array.isArray(selection) ? selection : []

  const basculer = (valeur) => {
    if (desactive) return
    const suivant = choisis.includes(valeur) ? choisis.filter((v) => v !== valeur) : [...choisis, valeur]
    onSelection(suivant.sort((a, b) => a - b))
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="text-center text-[15px] font-extrabold text-doux">Touche tous les bons nombres.</div>
      <div className="grid grid-cols-4 gap-2.5">
        {choix.map((valeur) => {
          const actif = choisis.includes(valeur)
          return (
            <button
              key={valeur}
              type="button"
              onClick={() => basculer(valeur)}
              disabled={desactive}
              aria-pressed={actif}
              className={`flex items-center justify-center rounded-3xl text-[28px] font-black transition-transform active:translate-y-1 ${
                actif ? 'bg-encre text-white' : 'bg-white text-encre'
              }`}
              style={{ minHeight: 64, boxShadow: actif ? '0 5px 0 #1E1218' : '0 5px 0 #E3D6C6' }}
            >
              {valeur}
            </button>
          )
        })}
      </div>
      <button
        type="button"
        className="bouton-principal w-full"
        onClick={onValider}
        disabled={desactive || choisis.length === 0}
      >
        Valider
      </button>
    </div>
  )
}
