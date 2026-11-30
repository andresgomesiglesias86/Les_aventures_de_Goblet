import { useStore, MATIERES, devoirsTries, progressionDevoir } from '../state/store.js'
import { Page, EnTete, CompteurPieces, Etoiles, Legende } from '../components/Ui.jsx'
import { motion } from 'framer-motion'

export default function Devoir() {
  const donnees = useStore((e) => e.donnees)
  const devoirActif = useStore((e) => e.devoirActif)
  const choisirDevoir = useStore((e) => e.choisirDevoir)
  const aller = useStore((e) => e.aller)
  const demarrerDevoir = useStore((e) => e.demarrerDevoir)
  const matiere = MATIERES[useStore((e) => e.matiereActive)]

  const liste = devoirsTries(donnees)
  // On ouvre sur le devoir choisi, sinon le plus proche.
  const selectionne = liste.find((d) => d.id === devoirActif) ?? liste[0] ?? null

  return (
    <Page>
      <EnTete
        onRetour={() => aller('accueil')}
        titre="Mes devoirs"
        droite={<CompteurPieces pieces={donnees.pieces} />}
        libelleRetour="Retour à l'accueil"
      />

      {liste.length === 0 ? (
        <div className="carte flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
          <p className="text-[19px] font-extrabold leading-snug text-doux">
            Il n’y a pas encore de devoir ni de test.
          </p>
          <button type="button" className="bouton-secondaire" onClick={() => aller('parametres')}>
            Ajouter un test ou un devoir
          </button>
        </div>
      ) : (
        <>
          {/* La liste, triée par date, avec le compte à rebours */}
          <div className="flex flex-col gap-2.5">
            {liste.map((devoir) => {
              const actif = selectionne?.id === devoir.id
              const urgent = devoir.jours >= 0 && devoir.jours <= 3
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
                    <span
                      className={`block text-[14px] font-extrabold ${actif ? 'text-white/75' : 'text-doux'}`}
                    >
                      {formaterDate(devoir.date)}
                    </span>
                  </span>

                  <span
                    className="flex shrink-0 items-center rounded-full px-2.5 py-1 text-[15px] font-black"
                    style={{
                      background: devoir.jours < 0 ? '#EADFD2' : urgent ? '#C2413B' : '#FFE49A',
                      color: devoir.jours < 0 ? '#6B5E68' : urgent ? '#FFFFFF' : '#3A2E39',
                    }}
                  >
                    {devoir.jours < 0 ? 'passé' : devoir.jours === 0 ? "aujourd'hui" : `J-${devoir.jours}`}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Le détail du devoir choisi */}
          {selectionne && <Detail devoir={selectionne} matiere={matiere} donnees={donnees} onJouer={demarrerDevoir} />}
        </>
      )}
    </Page>
  )
}

function Detail({ devoir, matiere, donnees, onJouer }) {
  const progression = progressionDevoir(donnees, devoir, matiere)
  const estTest = devoir.type === 'test'

  return (
    <motion.div
      key={devoir.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-4"
    >
      <div className="carte p-5">
        <div className="text-sm font-extrabold text-doux">{matiere.nom}</div>
        <h2 className="mt-0.5 text-[21px] font-black leading-tight">{devoir.titre}</h2>
        {devoir.objectif && (
          <p className="mt-2 text-[15px] font-extrabold leading-snug text-doux">{devoir.objectif}</p>
        )}
        <div className="mt-2 text-[14px] font-extrabold text-doux">
          {devoir.competences.length} compétence{devoir.competences.length > 1 ? 's' : ''} ·{' '}
          {devoir.nombreQuestions} questions
        </div>
      </div>

      {/* Progression visible par la joueuse */}
      <div className="carte p-5">
        <Legende>Prête pour le jour J</Legende>
        <div className="mt-2 flex items-center gap-3">
          <div className="h-5 flex-1 overflow-hidden rounded-full bg-sable">
            <motion.div
              className="h-full rounded-full bg-vert"
              initial={{ width: 0 }}
              animate={{ width: `${progression.ratio * 100}%` }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
            />
          </div>
          <span className="text-[17px] font-black">
            {progression.gagnees}/{progression.possibles}
          </span>
        </div>
        <p className="mt-2 text-[16px] font-extrabold text-vert">{progression.message}</p>

        <div className="mt-4 flex flex-col gap-2.5">
          {progression.competences.map((c) => (
            <div key={c.id} className="flex items-center justify-between gap-3">
              <span className="min-w-0 flex-1 truncate text-[16px] font-extrabold">{c.nom}</span>
              <Etoiles nombre={c.etoiles} taille={19} />
            </div>
          ))}
        </div>
      </div>

      <div className="mt-auto flex flex-col gap-2.5 pt-1">
        <button type="button" className="bouton-principal w-full" onClick={() => onJouer(devoir.id, 'entrainement')}>
          <span className="flex flex-col items-center leading-tight">
            <span>Entraînement</span>
            <span className="text-[13px] font-extrabold opacity-85">Avec des indices</span>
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
