/** Morceaux d'écran communs à plusieurs écrans (les composants généraux vivent dans `components/`). */
import { Legende, Modale } from '../components/Ui.jsx'
import { EtoilesNiveau } from '../components/Icones.jsx'
import { NIVEAUX, NOMS_NIVEAUX, COULEURS_NIVEAUX } from '../config/niveaux.js'

/** Carte fixe (non repliable) avec son titre et sa ligne d'explication. */
export function SectionFixe({ titre, description, children }) {
  return (
    <section className="carte flex flex-col gap-3 p-5">
      <div className="flex flex-col gap-0.5">
        <Legende>{titre}</Legende>
        <span className="text-[12px] font-extrabold text-doux">{description}</span>
      </div>
      {children}
    </section>
  )
}

/** Ligne d'une liste : un nom, un détail dessous, et les actions à droite. */
export function LigneListe({ nom, badge, detail, className, style, children }) {
  const libelle = <span className="block text-[15px] font-black leading-tight">{nom}</span>
  return (
    <div className={className} style={style}>
      <span className="min-w-0 flex-1">
        {badge ? (
          <span className="flex items-center gap-2">
            {libelle}
            {badge}
          </span>
        ) : (
          libelle
        )}
        <span className="block truncate text-[12px] font-extrabold text-doux">{detail}</span>
      </span>
      {children}
    </div>
  )
}

/** Les deux actions d'une ligne de personnage : le bouton principal et « Supprimer ». */
export function ActionsPersonnage({ libelle, onAction, onSupprimer, libelleSupprimer }) {
  return (
    <>
      <button type="button" className="bouton-secondaire shrink-0 px-3 py-2 text-[13px]" onClick={onAction}>
        {libelle}
      </button>
      <button
        type="button"
        className="shrink-0 text-[13px] font-extrabold text-corail"
        onClick={onSupprimer}
        aria-label={libelleSupprimer}
      >
        Supprimer
      </button>
    </>
  )
}

/** Fenêtre « es-tu sûr ? » : une explication, un bouton pour renoncer, un pour confirmer. */
export function ModaleConfirmation({
  ouverte,
  onFermer,
  titre,
  texte,
  annuler = 'Annuler',
  confirmer,
  onConfirmer,
}) {
  return (
    <Modale ouverte={ouverte} onFermer={onFermer} titre={titre}>
      <p className="mb-5 text-[17px] font-extrabold leading-snug text-doux">{texte}</p>
      <div className="flex flex-col gap-2.5">
        <button type="button" className="bouton-secondaire w-full" onClick={onFermer}>
          {annuler}
        </button>
        <button type="button" className="bouton-corail w-full" onClick={onConfirmer}>
          {confirmer}
        </button>
      </div>
    </Modale>
  )
}

/** Les trois boutons Facile / Moyen / Difficile, choisis par la joueuse. */
export function SelecteurNiveau({
  legende,
  niveau,
  onChoisir,
  className,
  hauteur,
  tailleEtoiles,
  classeNom,
}) {
  return (
    <div className={className}>
      <Legende>{legende}</Legende>
      <div className="grid grid-cols-3 gap-2.5">
        {NIVEAUX.map((n) => {
          const actif = niveau === n
          const couleur = COULEURS_NIVEAUX[n]
          return (
            <button
              key={n}
              type="button"
              onClick={() => onChoisir(n)}
              aria-pressed={actif}
              // Sans ce libellé, les étoiles et le mot se cumuleraient
              // (« Facile Facile ») dans le nom lu à voix haute.
              aria-label={NOMS_NIVEAUX[n]}
              className={`flex flex-col items-center justify-center gap-1 rounded-3xl px-2 ${
                actif ? 'text-white' : 'text-encre'
              }`}
              style={{
                minHeight: hauteur,
                background: actif ? '#3A2E39' : couleur.fond,
                boxShadow: actif ? 'none' : `0 5px 0 ${couleur.ombre}`,
              }}
            >
              <EtoilesNiveau niveau={n} taille={tailleEtoiles} />
              <span className={classeNom}>{NOMS_NIVEAUX[n]}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
