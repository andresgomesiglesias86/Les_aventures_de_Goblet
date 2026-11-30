/**
 * QCM à 3 ou 4 grosses réponses. Tactile et souris, sans survol indispensable.
 */
export default function Qcm({ choix, selection, onSelection, onValider, desactive = false }) {
  // Les signes <, > et = tiennent sur une ligne ; les mots-nombres ont besoin de hauteur.
  const courts = choix.every((c) => String(c).length <= 2)

  return (
    <div className="flex flex-col gap-3">
      <div className={courts ? 'grid grid-cols-3 gap-3' : 'grid grid-cols-1 gap-2.5 sm:grid-cols-2'}>
        {choix.map((option) => {
          const choisie = selection === option
          return (
            <button
              key={String(option)}
              type="button"
              onClick={() => !desactive && onSelection(option)}
              disabled={desactive}
              aria-pressed={choisie}
              className={`flex items-center justify-center rounded-3xl px-4 text-center transition-transform active:translate-y-1 ${
                choisie ? 'bg-encre text-white' : 'bg-white text-encre'
              }`}
              style={{
                minHeight: courts ? 84 : 64,
                fontSize: courts ? 40 : 21,
                fontWeight: 900,
                boxShadow: choisie ? '0 5px 0 #1E1218' : '0 5px 0 #E3D6C6',
              }}
            >
              {option}
            </button>
          )
        })}
      </div>
      <button
        type="button"
        className="bouton-principal w-full"
        onClick={onValider}
        disabled={desactive || selection === null || selection === undefined}
      >
        Valider
      </button>
    </div>
  )
}
