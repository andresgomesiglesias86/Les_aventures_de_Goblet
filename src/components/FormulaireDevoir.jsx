import { useState } from 'react'
import { useStore, MATIERES } from '../state/store.js'
import { Legende } from './Ui.jsx'

/** Ajout ou modification d'un devoir : matière, type, titre, date, compétences, nombre de questions. */
export default function FormulaireDevoir({ devoir, onTermine }) {
  const ajouterDevoir = useStore((e) => e.ajouterDevoir)
  const modifierDevoir = useStore((e) => e.modifierDevoir)

  const [type, setType] = useState(devoir?.type ?? 'devoir')
  const [idMatiere, setIdMatiere] = useState(devoir?.matiere ?? 'maths')
  const [titre, setTitre] = useState(devoir?.titre ?? '')
  const [date, setDate] = useState(devoir?.date ?? '')
  const [objectif, setObjectif] = useState(devoir?.objectif ?? '')
  const [competences, setCompetences] = useState(devoir?.competences ?? [])
  const [nombreQuestions, setNombreQuestions] = useState(devoir?.nombreQuestions ?? 8)

  const matiere = MATIERES[idMatiere]
  const valide = titre.trim() !== '' && date !== '' && competences.length > 0

  const basculer = (id) =>
    setCompetences((liste) => (liste.includes(id) ? liste.filter((c) => c !== id) : [...liste, id]))

  const enregistrer = () => {
    if (!valide) return
    const champs = {
      type,
      matiere: idMatiere,
      titre: titre.trim(),
      date,
      objectif: objectif.trim(),
      competences,
      nombreQuestions: Number(nombreQuestions),
      difficulteTest: devoir?.difficulteTest ?? 3,
    }
    if (devoir) modifierDevoir(devoir.id, champs)
    else ajouterDevoir(champs)
    onTermine()
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Type */}
      <div className="flex flex-col gap-2">
        <Legende>Type</Legende>
        <div className="flex gap-2">
          {[
            { id: 'test', nom: 'Test' },
            { id: 'devoir', nom: 'Devoir' },
          ].map((option) => {
            const actif = type === option.id
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={actif}
                onClick={() => setType(option.id)}
                className={`flex-1 rounded-full text-[17px] font-black ${
                  actif ? 'bg-encre text-white' : 'bg-white text-encre'
                }`}
                style={{ minHeight: 56, boxShadow: actif ? 'none' : '0 4px 0 rgba(58,46,57,0.08)' }}
              >
                {option.nom}
              </button>
            )
          })}
        </div>
      </div>

      {/* Matière */}
      <div className="flex flex-col gap-2">
        <Legende>Matière</Legende>
        <div className="flex gap-2">
          {Object.values(MATIERES).map((m) => {
            const actif = idMatiere === m.id
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={actif}
                onClick={() => {
                  setIdMatiere(m.id)
                  setCompetences([])
                }}
                className={`flex-1 rounded-full text-[17px] font-black ${
                  actif ? 'bg-encre text-white' : 'bg-white text-encre'
                }`}
                style={{ minHeight: 56, boxShadow: actif ? 'none' : '0 4px 0 rgba(58,46,57,0.08)' }}
              >
                {m.nom}
              </button>
            )
          })}
        </div>
      </div>

      {/* Titre */}
      <div className="flex flex-col gap-2">
        <Legende>Titre</Legende>
        <input
          type="text"
          value={titre}
          onChange={(e) => setTitre(e.target.value)}
          placeholder="TS Maths, Fiche des bonds…"
          className="champ"
          maxLength={60}
          aria-label="Titre"
        />
      </div>

      {/* Date */}
      <div className="flex flex-col gap-2">
        <Legende>Date</Legende>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="champ"
          aria-label="Date"
        />
      </div>

      {/* Objectif */}
      <div className="flex flex-col gap-2">
        <Legende>Objectif (facultatif)</Legende>
        <textarea
          value={objectif}
          onChange={(e) => setObjectif(e.target.value)}
          placeholder="MSN 12 — …"
          className="champ h-24 py-3 text-[16px] font-extrabold leading-snug"
          aria-label="Objectif"
        />
      </div>

      {/* Compétences */}
      <div className="flex flex-col gap-2">
        <Legende>Compétences à travailler</Legende>
        <div className="flex flex-col gap-2">
          {matiere.listeCompetences.map((competence) => {
            const coche = competences.includes(competence.id)
            return (
              <button
                key={competence.id}
                type="button"
                role="checkbox"
                aria-checked={coche}
                onClick={() => basculer(competence.id)}
                className={`flex items-center gap-3 rounded-3xl px-4 py-3 text-left ${
                  coche ? 'bg-menthe' : 'bg-white'
                }`}
                style={{ minHeight: 64, boxShadow: '0 4px 0 rgba(58,46,57,0.08)' }}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[18px] font-black ${
                    coche ? 'bg-vert text-white' : 'bg-creme text-creme'
                  }`}
                  aria-hidden="true"
                >
                  ✓
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[17px] font-black leading-tight">{competence.nom}</span>
                  <span className="block truncate text-[14px] font-extrabold text-doux">{competence.description}</span>
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Nombre de questions */}
      <div className="flex flex-col gap-2">
        <Legende>Nombre de questions</Legende>
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="bouton-secondaire w-16 px-0 text-[28px]"
            onClick={() => setNombreQuestions((n) => Math.max(4, n - 2))}
            aria-label="Moins de questions"
          >
            −
          </button>
          <span className="flex-1 text-center text-[30px] font-black">{nombreQuestions}</span>
          <button
            type="button"
            className="bouton-secondaire w-16 px-0 text-[28px]"
            onClick={() => setNombreQuestions((n) => Math.min(20, n + 2))}
            aria-label="Plus de questions"
          >
            +
          </button>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-2.5 pt-1">
        <button type="button" className="bouton-principal w-full" onClick={enregistrer} disabled={!valide}>
          Enregistrer
        </button>
        <button type="button" className="bouton-secondaire w-full" onClick={onTermine}>
          Annuler
        </button>
        {!valide && (
          <p className="text-center text-[14px] font-extrabold text-doux">
            Il faut un titre, une date et au moins une compétence.
          </p>
        )}
      </div>
    </div>
  )
}
