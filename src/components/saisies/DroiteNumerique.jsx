import { motion } from 'framer-motion'

/**
 * Droite numérique : placer un nombre entre deux repères.
 * La joueuse touche la graduation voulue — pas de glissement à viser.
 */
export default function DroiteNumerique({ debut, fin, pas, selection, onSelection, onValider, desactive = false }) {
  // Les graduations cliquables : tous les nombres si le domaine est petit,
  // sinon les multiples du pas plus les voisins utiles.
  const etendue = fin - debut
  const granularite = etendue <= 20 ? 1 : etendue <= 50 ? 1 : 1
  const valeurs = []
  for (let v = debut; v <= fin; v += granularite) valeurs.push(v)

  const position = (v) => ((v - debut) / etendue) * 100

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-4xl bg-white p-5" style={{ boxShadow: '0 6px 0 rgba(58,46,57,0.08)' }}>
        <div className="relative h-28">
          {/* La ligne */}
          <div className="absolute inset-x-2 top-14 h-1.5 rounded-full bg-encre" />

          {/* Repères chiffrés */}
          {valeurs
            .filter((v) => v % pas === 0)
            .map((v) => (
              <div key={v} className="absolute top-9 -translate-x-1/2" style={{ left: `calc(${position(v)}% )` }}>
                <div className="mx-auto h-6 w-[3px] rounded-full bg-encre" />
                <div className="mt-1 text-center text-[15px] font-black">{v}</div>
              </div>
            ))}

          {/* Petites graduations */}
          {valeurs
            .filter((v) => v % pas !== 0)
            .map((v) => (
              <div
                key={v}
                className="absolute top-[52px] h-3 w-[2px] -translate-x-1/2 rounded-full bg-craie"
                style={{ left: `${position(v)}%` }}
              />
            ))}

          {/* Le curseur posé par la joueuse */}
          {selection !== null && selection !== undefined && (
            <motion.div
              layout
              className="absolute top-0 -translate-x-1/2"
              style={{ left: `${position(selection)}%` }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            >
              <div className="rounded-full bg-corail px-2.5 py-1 text-[17px] font-black text-white">{selection}</div>
              <div className="mx-auto h-9 w-[3px] bg-corail" />
            </motion.div>
          )}
        </div>

        {/* Zone de touche : un bouton invisible par valeur, assez large au doigt */}
        <div className="mt-2 flex gap-px" role="group" aria-label="Choisis une position sur la ligne">
          {valeurs.map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => !desactive && onSelection(v)}
              disabled={desactive}
              aria-label={`Placer sur ${v}`}
              className="h-12 flex-1 rounded-lg bg-sable/40 active:bg-menthe"
            />
          ))}
        </div>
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
