import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore, TOUTES_MATIERES } from '../state/store.js'
import { autoriseIndice } from '../engine/session.js'
import { MEDAILLES } from '../config/economie.js'
import Goblet from '../components/Goblet.jsx'
import Affichage, { Blocs } from '../components/Affichage.jsx'
import PaveNumerique, { Ardoise } from '../components/saisies/PaveNumerique.jsx'
import Qcm from '../components/saisies/Qcm.jsx'
import Rangement from '../components/saisies/Rangement.jsx'
import Selection from '../components/saisies/Selection.jsx'
import DroiteNumerique from '../components/saisies/DroiteNumerique.jsx'
import { Fermer, Ampoule, Medaille } from '../components/Icones.jsx'
import { JaugeScore, BarreQuestions, Modale, Confettis } from '../components/Ui.jsx'
import { scoreMaximum } from '../config/economie.js'

/**
 * Temps d'affichage du « Bravo ! » avant d'enchaîner, en millisecondes.
 * Assez long pour lire les points gagnés, assez court pour garder le rythme.
 */
const DELAI_ENCHAINEMENT = 1100

/** Durée de la fête quand une médaille est décrochée, en millisecondes. */
const DELAI_MEDAILLE = 1900

/** Félicitation affichée au franchissement de chaque palier. */
const MOTS_MEDAILLE = {
  bronze: 'Médaille de bronze !',
  argent: 'Médaille d’argent !',
  or: 'Médaille d’or !',
}

/** La plus haute médaille atteinte pour un ratio de score donné. */
function palierAtteint(ratio) {
  if (ratio >= MEDAILLES.or) return 'or'
  if (ratio >= MEDAILLES.argent) return 'argent'
  if (ratio >= MEDAILLES.bronze) return 'bronze'
  return null
}

export default function Question() {
  const session = useStore((e) => e.session)
  const question = useStore((e) => e.question)
  const retour = useStore((e) => e.retour)
  const montee = useStore((e) => e.montee)
  const repondre = useStore((e) => e.repondre)
  const continuer = useStore((e) => e.continuer)
  const abandonner = useStore((e) => e.abandonnerSession)
  const aller = useStore((e) => e.aller)
  const matiere = TOUTES_MATIERES[useStore((e) => e.matiereActive)]
  const equipes = useStore((e) => e.donnees.objets.equipes)
  const sexe = useStore((e) => e.donnees.reglages.sexe)

  const [saisie, setSaisie] = useState('')
  const [selection, setSelection] = useState(null)
  const [ordre, setOrdre] = useState([])
  const [confirmeSortie, setConfirmeSortie] = useState(false)
  // Médaille qu'on vient de décrocher, le temps de la fêter.
  const [medailleFetee, setMedailleFetee] = useState(null)
  // `vu` distingue « jamais mesuré » de « mesuré, aucun palier » — sans quoi
  // reprendre une partie déjà au-dessus du seuil relancerait les confettis.
  const dernierPalier = useRef({ vu: false, palier: null })

  // Remet la zone de saisie à zéro à chaque nouvelle question.
  useEffect(() => {
    setSaisie('')
    setSelection(null)
    setOrdre(question?.affichage?.nombres ?? [])
  }, [question])

  // Bonne réponse : on laisse le temps de lire « Bravo ! », puis on enchaîne
  // tout seul. Sur une erreur, en revanche, on attend : l'enfant doit pouvoir
  // lire l'explication avant de passer à la suite.
  useEffect(() => {
    if (retour?.type !== 'juste') return
    const minuteur = setTimeout(() => continuer(), DELAI_ENCHAINEMENT + (medailleFetee ? DELAI_MEDAILLE : 0))
    return () => clearTimeout(minuteur)
  }, [retour, continuer, medailleFetee])

  // Franchissement d'un palier de médaille, pendant la partie : on le fête
  // tout de suite au lieu d'attendre l'écran de fin.
  useEffect(() => {
    if (
      !session ||
      session.mode === 'exercice' ||
      session.mode === 'exercice-journalier' ||
      session.mode === 'entrainement' ||
      session.mode === 'defi-aller' ||
      session.mode === 'defi-retour'
    )
      return
    const atteint = palierAtteint(session.score / scoreMaximum(session.nombreQuestions))

    // Au premier rendu on mémorise sans fêter : reprendre une partie en cours
    // ne doit pas relancer les confettis.
    const precedent = dernierPalier.current
    dernierPalier.current = { vu: true, palier: atteint }

    if (!precedent.vu) return
    if (atteint && atteint !== precedent.palier) setMedailleFetee(atteint)
  }, [session?.score, session?.nombreQuestions, session?.mode])

  // La fête s'efface toute seule. Ce minuteur vit dans son propre effet : rangé
  // avec la détection du palier ci-dessus, le changement de score de la question
  // suivante déclencherait le nettoyage et la médaille resterait affichée.
  useEffect(() => {
    if (!medailleFetee) return
    const minuteur = setTimeout(() => setMedailleFetee(null), DELAI_MEDAILLE)
    return () => clearTimeout(minuteur)
  }, [medailleFetee])

  if (!session || !question) return null

  const verrouille = retour?.type === 'juste' || retour?.type === 'rate'
  const nomCompetence = matiere.competences[question.competence]?.nom ?? ''
  const max = scoreMaximum(session.nombreQuestions)
  const statuts = session.historique.map((h) => h.statut)

  const valider = (valeur) => {
    if (verrouille) return
    repondre(valeur)
  }

  const quitter = () => {
    abandonner()
    aller('accueil')
  }

  // L'indice visuel (blocs de base 10) s'affiche d'office quand la difficulté a baissé
  // ou quand l'indice a déjà été donné, pour les compétences où il aide.
  const indiceVisuel =
    session.indiceAffiche && typeof question.reponse === 'number' && question.reponse <= 100 && question.reponse >= 10

  const humeur =
    retour?.type === 'juste'
      ? 'saut'
      : retour?.type === 'indice' || retour?.type === 'rate' || retour?.type === 'reessaie'
        ? 'gratte'
        : 'idle'

  return (
    <div className="min-h-[100dvh] bg-creme">
      {/* Médaille décrochée en cours de partie : on la fête tout de suite */}
      <AnimatePresence>
        {medailleFetee && (
          <motion.div
            key="medaille"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center"
          >
            <Confettis />
            <motion.div
              initial={{ scale: 0.4, y: 30, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 16 }}
              className="flex flex-col items-center gap-2 rounded-4xl bg-white px-7 py-5"
              style={{ boxShadow: '0 8px 0 rgba(58,46,57,0.12)' }}
            >
              <Medaille type={medailleFetee} taille={84} />
              <div className="text-[23px] font-black leading-tight">{MOTS_MEDAILLE[medailleFetee]}</div>
              <div className="text-[16px] font-extrabold text-doux">Continue comme ça !</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mx-auto flex w-full max-w-xl flex-col gap-3 px-4 pb-5 pt-5 sm:px-6">
        {/* En-tête : quitter, progression, combo */}
        <header className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setConfirmeSortie(true)}
            className="rond"
            aria-label="Quitter le niveau"
          >
            <Fermer />
          </button>
          <div className="flex flex-1 flex-col gap-1.5">
            {session.mode === 'entrainement' ? (
              <div className="text-sm font-extrabold text-doux">Entraînement</div>
            ) : (
              <>
                <div className="text-sm font-extrabold text-doux">
                  Question {Math.min(session.index + 1, session.nombreQuestions)} sur {session.nombreQuestions}
                </div>
                <BarreQuestions total={session.nombreQuestions} index={session.index} statuts={statuts} />
              </>
            )}
          </div>
          <div
            className="flex h-12 items-center rounded-full bg-jaune px-3.5 text-[22px] font-black"
            aria-label={`Multiplicateur ${session.combo}`}
          >
            ×{session.combo}
          </div>
        </header>

        {/* Jauge de score et médailles : pas de médaille en entraînement */}
        {session.mode !== 'entrainement' && <JaugeScore ratio={session.score / max} seuils={MEDAILLES} />}

        {/* L'énoncé */}
        <div
          className="relative rounded-4xl bg-white p-5 pt-6"
          style={{ boxShadow: '0 6px 0 rgba(58,46,57,0.08)' }}
        >
          {question.estBonus && (
            <span className="absolute -top-3 left-4 rounded-full bg-or px-3 py-1 text-[13px] font-black text-white">
              Question bonus !
            </span>
          )}
          <div className="text-sm font-extrabold text-doux">{nomCompetence}</div>
          <div className="mt-2 pr-16 text-[21px] font-extrabold leading-tight">{question.consigne}</div>
          <div className="mt-4">
            <Affichage affichage={question.affichage} />
          </div>

          {/* Indice visuel déjà affiché après une erreur */}
          <AnimatePresence>
            {indiceVisuel && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-4 overflow-hidden rounded-3xl bg-sable-clair p-3"
              >
                <Blocs
                  dizaines={Math.floor(question.reponse / 10)}
                  unites={question.reponse % 10}
                  taille={0.62}
                />
              </motion.div>
            )}
          </AnimatePresence>

          <div className="absolute -top-5 right-3">
            <Goblet taille={76} humeur={humeur} equipes={equipes} ombre={false} sexe={sexe} />
          </div>
        </div>

        {/* Zone de réponse */}
        {question.saisie === 'pave' && <Ardoise valeur={saisie} etat={retour?.type === 'juste' ? 'juste' : 'neutre'} />}

        {/* Retour : indice, bravo ou explication */}
        <div className="min-h-[72px]">
          <>
            {!retour && (
              <motion.div
                key="repos"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex min-h-[72px] items-center justify-center text-center text-[17px] font-extrabold text-doux"
              >
                {question.saisie === 'pave' ? 'Tape ta réponse, puis valide.' : 'Choisis ta réponse, puis valide.'}
              </motion.div>
            )}

            {retour?.type === 'reessaie' && (
              <motion.div
                key="reessaie"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex min-h-[72px] items-center justify-center rounded-3xl bg-peche px-4 py-3 text-center text-[17px] font-extrabold text-corail-fonce"
              >
                Pas tout à fait, essaie encore !
              </motion.div>
            )}

            {retour?.type === 'indice' && (
              <motion.div
                key="indice"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex min-h-[72px] items-center gap-2.5 rounded-3xl bg-[#FFF1C7] px-4 py-3 text-[17px] font-extrabold leading-tight"
              >
                <span className="shrink-0">
                  <Ampoule />
                </span>
                <span>{retour.texte}</span>
              </motion.div>
            )}

            {retour?.type === 'juste' && (
              <motion.div
                key="juste"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative flex min-h-[72px] items-center justify-center overflow-hidden rounded-3xl bg-[#DFF5E6] px-4 py-3 text-center"
              >
                <div className="min-w-0">
                  <div className="text-[21px] font-black text-vert-ombre">
                    Bravo ! +{retour.points} ×{retour.combo}
                  </div>
                  {montee && <div className="truncate text-sm font-extrabold text-vert">{montee}</div>}
                </div>
                {/* Le trait vert montre le temps qui reste avant la suite. */}
                <motion.div
                  className="absolute bottom-0 left-0 h-1.5 bg-vert"
                  initial={{ width: '100%' }}
                  animate={{ width: 0 }}
                  transition={{ duration: DELAI_ENCHAINEMENT / 1000, ease: 'linear' }}
                />
              </motion.div>
            )}

            {retour?.type === 'rate' && (
              <motion.div
                key="rate"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex min-h-[72px] items-center justify-between gap-3 rounded-3xl bg-peche py-2 pl-4 pr-2"
              >
                <div className="min-w-0 text-[16px] font-extrabold leading-tight">{retour.texte}</div>
                <button type="button" className="bouton-principal shrink-0 px-5" onClick={continuer}>
                  Continuer
                </button>
              </motion.div>
            )}
          </>
        </div>

        {/* La saisie suit le contenu au lieu d'être collée au bas de l'écran :
            le clavier reste à portée de pouce, sans grand vide au-dessus. */}
        <div className="mt-1">
          {question.saisie === 'pave' && (
            <PaveNumerique
              valeur={saisie}
              onChange={setSaisie}
              onValider={() => valider(saisie)}
              desactive={verrouille}
            />
          )}

          {question.saisie === 'qcm' && (
            <Qcm
              choix={question.choix}
              selection={selection}
              onSelection={setSelection}
              onValider={() => valider(selection)}
              desactive={verrouille}
            />
          )}

          {question.saisie === 'rangement' && (
            <Rangement
              ordre={ordre}
              onOrdre={setOrdre}
              onValider={() => valider(ordre)}
              croissant={question.affichage.croissant}
              desactive={verrouille}
            />
          )}

          {question.saisie === 'selection' && (
            <Selection
              choix={question.choix}
              selection={selection}
              onSelection={setSelection}
              onValider={() => valider(selection)}
              desactive={verrouille}
            />
          )}

          {question.saisie === 'droite' && (
            <DroiteNumerique
              debut={question.affichage.debut}
              fin={question.affichage.fin}
              pas={question.affichage.pas}
              selection={selection}
              onSelection={setSelection}
              onValider={() => valider(selection)}
              desactive={verrouille}
            />
          )}
        </div>
      </div>

      <Modale ouverte={confirmeSortie} onFermer={() => setConfirmeSortie(false)} titre="Tu veux arrêter ?">
        <p className="mb-5 text-[17px] font-extrabold leading-snug text-doux">
          Si tu arrêtes maintenant, ce niveau ne sera pas compté. Tu pourras le refaire quand tu veux.
        </p>
        <div className="flex flex-col gap-2.5">
          <button type="button" className="bouton-secondaire w-full" onClick={() => setConfirmeSortie(false)}>
            Je continue à jouer
          </button>
          <button type="button" className="bouton-corail w-full" onClick={quitter}>
            Arrêter le niveau
          </button>
        </div>
      </Modale>
    </div>
  )
}
