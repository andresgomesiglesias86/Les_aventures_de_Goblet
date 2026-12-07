import { useState } from 'react'
import { useStore, SUJETS_AUTRES, devoirsTries, progressionDevoir } from '../state/store.js'
import { Legende, Tuile } from '../components/Ui.jsx'
import { RepereMedaille, EtoilesNiveau, TuileClasse, TuileMusique } from '../components/Icones.jsx'
import { NIVEAUX, NOMS_NIVEAUX, COULEURS_NIVEAUX } from '../data/fiches.js'
import { motion } from 'framer-motion'

/** Icône de chaque sujet du menu « Autre » (voir `SUJETS_AUTRES`, store.js). */
const ICONES_SUJETS = { musique: TuileMusique }

/**
 * Remplace les 4 tuiles principales de l'Accueil : d'abord « Classe » puis une
 * tuile par sujet d'école (`SUJETS_AUTRES`, ex. Musique). Choisir un sujet
 * affiche directement, sur la même page, ses devoirs/tests (même pattern que
 * l'écran Devoir), avec un bouton pour lancer une révision (Exercice) filtrée
 * sur ce sujet.
 */
export default function MenuAutre() {
  const aller = useStore((e) => e.aller)
  const [sujetActif, setSujetActif] = useState(null)

  if (sujetActif) {
    return <DevoirsDuSujet idSujet={sujetActif} />
  }

  return (
    <div className="flex flex-col gap-2.5">
      <Legende>Autre</Legende>
      <div className="grid grid-cols-2 gap-3.5">
        <Tuile icone={<TuileClasse />} libelle="Classe" fond="#FFE49A" ombre="#F0CB63" onClick={() => aller('classe')} />
        {Object.values(SUJETS_AUTRES).map((sujet) => {
          const Icone = ICONES_SUJETS[sujet.id]
          return (
            <Tuile
              key={sujet.id}
              icone={Icone && <Icone />}
              libelle={sujet.nom}
              fond="#CFE9FA"
              ombre="#9FD3E8"
              onClick={() => setSujetActif(sujet.id)}
            />
          )
        })}
      </div>
    </div>
  )
}

/** Devoirs/tests du sujet choisi, avec un bouton pour lancer une révision (Exercice) filtrée dessus. */
function DevoirsDuSujet({ idSujet }) {
  const donnees = useStore((e) => e.donnees)
  const devoirActif = useStore((e) => e.devoirActif)
  const choisirDevoir = useStore((e) => e.choisirDevoir)
  const demarrerDevoir = useStore((e) => e.demarrerDevoir)
  const choisirMatiereRevision = useStore((e) => e.choisirMatiereRevision)
  const matiere = SUJETS_AUTRES[idSujet]

  const liste = devoirsTries(donnees).filter((d) => d.matiere === idSujet)
  const selectionne = liste.find((d) => d.id === devoirActif) ?? liste[0] ?? null

  return (
    <div className="flex flex-col gap-3">
      <Legende>{matiere.nom}</Legende>

      <button
        type="button"
        className="bouton-principal w-full"
        onClick={() => choisirMatiereRevision(idSujet)}
      >
        Réviser {matiere.nom.toLowerCase()}
      </button>

      {liste.length === 0 ? (
        <div className="carte flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
          <p className="text-[17px] font-extrabold leading-snug text-doux">
            Il n’y a pas encore de devoir ni de test en {matiere.nom.toLowerCase()}.
          </p>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-2.5">
            {liste.map((devoir) => {
              const actif = selectionne?.id === devoir.id
              return (
                <button
                  key={devoir.id}
                  type="button"
                  onClick={() => choisirDevoir(devoir.id)}
                  aria-pressed={actif}
                  className={`flex items-center gap-3 rounded-3xl px-4 py-3 text-left ${
                    actif ? 'bg-encre text-white' : 'bg-white text-encre'
                  }`}
                  style={{ minHeight: 76, boxShadow: actif ? 'none' : '0 5px 0 #E3D6C6' }}
                >
                  <span
                    className="flex shrink-0 items-center rounded-full px-2.5 py-1 text-[13px] font-black"
                    style={{
                      background: devoir.type === 'test' ? '#F2655F' : '#BDEBD6',
                      color: devoir.type === 'test' ? '#FFFFFF' : '#3A2E39',
                    }}
                  >
                    {devoir.type === 'test' ? 'Test' : 'Devoir'}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[18px] font-black leading-tight">{devoir.titre}</span>
                    <span className={`block text-[14px] font-extrabold ${actif ? 'text-white/75' : 'text-doux'}`}>
                      {formaterDate(devoir.date)}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>

          {selectionne && <DetailDevoir devoir={selectionne} matiere={matiere} donnees={donnees} onJouer={demarrerDevoir} />}
        </>
      )}
    </div>
  )
}

function DetailDevoir({ devoir, matiere, donnees, onJouer }) {
  const progression = progressionDevoir(donnees, devoir, matiere)
  const estTest = devoir.type === 'test'
  const [niveau, setNiveau] = useState(2)

  return (
    <motion.div
      key={devoir.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-4"
    >
      <div className="carte p-5">
        <Legende>Ce qu’on va réviser · {devoir.nombreQuestions} questions</Legende>
        <div className="mt-3 flex flex-col gap-2.5">
          {progression.competences.map((c) => (
            <div key={c.id} className="flex items-center justify-between gap-3">
              <span className="min-w-0 flex-1 truncate text-[16px] font-extrabold">{c.nom}</span>
              <span
                className="shrink-0"
                role="img"
                aria-label={c.medaille ? `Médaille de ${c.medaille}` : 'Pas encore de médaille'}
              >
                <RepereMedaille type={c.medaille ?? 'bronze'} taille={26} atteinte={Boolean(c.medaille)} />
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Legende>Entraînement : quel niveau ?</Legende>
        <div className="grid grid-cols-3 gap-2.5">
          {NIVEAUX.map((n) => {
            const actif = niveau === n
            const couleur = COULEURS_NIVEAUX[n]
            return (
              <button
                key={n}
                type="button"
                onClick={() => setNiveau(n)}
                aria-pressed={actif}
                aria-label={NOMS_NIVEAUX[n]}
                className={`flex flex-col items-center justify-center gap-1 rounded-3xl px-2 ${
                  actif ? 'text-white' : 'text-encre'
                }`}
                style={{
                  minHeight: 68,
                  background: actif ? '#3A2E39' : couleur.fond,
                  boxShadow: actif ? 'none' : `0 5px 0 ${couleur.ombre}`,
                }}
              >
                <EtoilesNiveau niveau={n} taille={15} />
                <span className="text-[14px] font-black">{NOMS_NIVEAUX[n]}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="mt-auto flex flex-col gap-2.5 pt-1">
        <button
          type="button"
          className="bouton-principal w-full"
          onClick={() => onJouer(devoir.id, 'entrainement', niveau)}
        >
          <span className="flex flex-col items-center leading-tight">
            <span>Entraînement</span>
            <span className="text-[13px] font-extrabold opacity-85">Avec des indices · {NOMS_NIVEAUX[niveau]}</span>
          </span>
        </button>
        <button type="button" className="bouton-corail w-full" onClick={() => onJouer(devoir.id, 'test-blanc')}>
          <span className="flex flex-col items-center leading-tight">
            <span>{estTest ? 'Test blanc' : 'Devoir blanc'}</span>
            <span className="text-[13px] font-extrabold opacity-85">Comme le vrai</span>
          </span>
        </button>
      </div>
    </motion.div>
  )
}

function formaterDate(iso) {
  const [a, m, j] = iso.split('-')
  return `${j}.${m}.${a}`
}
