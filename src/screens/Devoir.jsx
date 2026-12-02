import { useState } from 'react'
import { useStore, MATIERES, devoirsTries, progressionDevoir } from '../state/store.js'
import { Page, EnTete, CompteurPieces, Legende, Bulle } from '../components/Ui.jsx'
import { RepereMedaille, EtoilesNiveau } from '../components/Icones.jsx'
import { NIVEAUX, NOMS_NIVEAUX, COULEURS_NIVEAUX } from '../data/fiches.js'
import Goblet from '../components/Goblet.jsx'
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
        titre="Mes devoirs et tests"
        droite={<CompteurPieces pieces={donnees.pieces} />}
        libelleRetour="Retour à l'accueil"
      />

      <div className="flex items-end gap-2">
        <Goblet taille={96} equipes={donnees.objets.equipes} sexe={donnees.reglages.sexe} />
        <Bulle className="mb-3 flex-1">{messageGoblet(selectionne)}</Bulle>
      </div>

      {liste.length === 0 ? (
        <div className="carte flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
          <p className="text-[19px] font-extrabold leading-snug text-doux">
            Il n’y a pas encore de devoir ni de test.
          </p>
          <button type="button" className="bouton-secondaire" onClick={() => aller('parents')}>
            Ajouter un test ou un devoir
          </button>
        </div>
      ) : (
        <>
          {/* La liste, triée par date, avec le compte à rebours */}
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
                    <span
                      className={`block text-[14px] font-extrabold ${actif ? 'text-white/75' : 'text-doux'}`}
                    >
                      {formaterDate(devoir.date)}
                    </span>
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
  // Niveau de l'entraînement, choisi par la joueuse. Le test blanc, lui, garde
  // la difficulté du vrai test : on ne triche pas avec une répétition générale.
  const [niveau, setNiveau] = useState(2)

  return (
    <motion.div
      key={devoir.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-4"
    >
      {/* Les sujets du devoir, juste au-dessus des boutons */}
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

      {/* Le niveau de l'entraînement */}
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
                // Sans ce libellé, les étoiles et le mot se cumuleraient
                // (« Facile Facile ») dans le nom lu à voix haute.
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
            <span className="text-[13px] font-extrabold opacity-85">
              Avec des indices · {NOMS_NIVEAUX[niveau]}
            </span>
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

/** Petit mot de Goblet, selon le compte à rebours du devoir choisi. */
function messageGoblet(devoir) {
  if (!devoir) return 'On s’entraîne pour être prête le jour J ?'
  const mot = devoir.type === 'test' ? 'ce test' : 'ce devoir'
  if (devoir.jours < 0) return `On continue à s’entraîner sur ${mot} ?`
  if (devoir.jours === 0) return `C’est aujourd’hui ! Tu es prête pour ${mot} !`
  if (devoir.jours === 1) return `C’est demain ! On révise ${mot} ensemble ?`
  if (devoir.jours <= 5) return `Plus que ${devoir.jours} jours avant ${mot} : on s’entraîne ?`
  return `On a le temps de bien préparer ${mot} !`
}

function formaterDate(iso) {
  const [a, m, j] = iso.split('-')
  return `${j}.${m}.${a}`
}
