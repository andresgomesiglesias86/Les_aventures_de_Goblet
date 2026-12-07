import { motion } from 'framer-motion'
import { useStore, TOUTES_MATIERES, cleNiveau } from '../state/store.js'
import { MEDAILLES, NOMS_MEDAILLES, LONGUEURS, PIECES } from '../config/economie.js'
import Goblet from '../components/Goblet.jsx'
import { Page, JaugeScore, Confettis, Etoiles } from '../components/Ui.jsx'
import { Medaille, Piece, Coeur } from '../components/Icones.jsx'

export default function Resultat() {
  const resultat = useStore((e) => e.resultatSession)
  const donnees = useStore((e) => e.donnees)
  const aller = useStore((e) => e.aller)
  const jouerNiveau = useStore((e) => e.jouerNiveau)
  const matiere = TOUTES_MATIERES[useStore((e) => e.matiereActive)]

  if (!resultat) return null

  const { medaille, score, scoreMax, ratio, piecesTotales, contexte, mode, parCompetence, premierCoup, total } =
    resultat
  const estDefi = mode === 'defi-aller' || mode === 'defi-retour'
  const sansMedaille = mode === 'exercice' || mode === 'exercice-journalier' || estDefi
  const resultatDefi = resultat.resultatDefi
  const defiEnvoye = Boolean(resultat.defiEnvoye)
  const defiRaisonEchec = resultat.defiRaisonEchec
  const reussi = Boolean(medaille) || (estDefi ? resultatDefi !== 'gagne_de' : sansMedaille)
  const aventureTerminee = Boolean(resultat.aventureTerminee)
  const coeurGagne = Boolean(resultat.coeurGagne)

  // Le château fini ouvre le monde suivant ; sinon on revient à la carte.
  // Si c'était le château du dernier monde, il n'y a plus de niveau suivant :
  // l'écran de félicitations de fin d'aventure prend le relais.
  const estAventure = mode === 'aventure'
  const niveauSuivant = estAventure ? contexte.numeroNiveau + 1 : null
  const peutContinuer =
    estAventure && !aventureTerminee && niveauSuivant <= LONGUEURS.niveauxParMonde + 1 && Boolean(medaille)

  const titre = aventureTerminee
    ? 'Tous les royaumes sont libres !'
    : mode === 'defi-aller'
      ? defiEnvoye
        ? 'Défi envoyé !'
        : defiRaisonEchec === 'deja-envoye'
          ? 'Déjà défié aujourd’hui'
          : 'Défi non envoyé'
      : mode === 'defi-retour'
        ? resultatDefi === 'gagne_vers'
          ? 'Tu as gagné !'
          : resultatDefi === 'egalite'
            ? 'Égalité !'
            : 'Perdu cette fois'
        : mode === 'exercice-journalier'
          ? coeurGagne
            ? 'Un cœur de plus !'
            : 'Presque !'
          : !reussi
            ? 'Presque !'
            : medaille === 'or'
              ? 'Parfait !'
              : medaille === 'argent'
                ? 'Très bien !'
                : medaille === 'bronze'
                  ? 'Bravo !'
                  : 'Bien joué !'

  return (
    <Page>
      <div className="relative flex flex-1 flex-col gap-4">
        {reussi && <Confettis />}

        <header className="text-center">
          <div className="text-sm font-extrabold text-doux">
            {estAventure
              ? contexte.estChateau
                ? `${contexte.nomMonde} · Château`
                : `${contexte.nomMonde} · Niveau ${contexte.numeroNiveau}`
              : mode === 'exercice'
                ? 'Exercice'
                : mode === 'exercice-journalier'
                  ? 'Exercice journalier'
                  : contexte.titre}
          </div>
          <h1 className="text-[34px] font-black leading-tight">{titre}</h1>
          {aventureTerminee && (
            <p className="mt-1 text-[16px] font-extrabold leading-snug text-doux">
              Tu as terminé tous les mondes de cette aventure. Bravo, Goblet est fière de toi !
            </p>
          )}
        </header>

        {/* La médaille tombe */}
        <div className="flex items-center justify-center gap-5">
          {medaille ? (
            <motion.div
              initial={{ y: -90, scale: 0.5, rotate: -25, opacity: 0 }}
              animate={{ y: 0, scale: 1, rotate: 0, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.5 }}
              className="text-center"
            >
              <Medaille type={medaille} taille={96} />
              <div className="mt-1 text-[17px] font-black">{NOMS_MEDAILLES[medaille]}</div>
            </motion.div>
          ) : (
            !sansMedaille && (
              <div className="text-center">
                <Medaille type="bronze" taille={88} />
                <div className="mt-1 text-[15px] font-extrabold text-doux">Pas encore de médaille</div>
              </div>
            )
          )}
          <Goblet taille={128} humeur={reussi ? 'saut' : 'gratte'} equipes={donnees.objets.equipes} sexe={donnees.reglages.sexe} />
        </div>

        {/* Défi : score obtenu, et face à qui pour la manche retour */}
        {estDefi && (
          <div className="carte flex flex-col gap-1.5 p-4 text-center">
            <span className="text-[26px] font-black leading-none">
              {score} <span className="text-[17px] font-extrabold text-doux">/ 3 bonnes réponses</span>
            </span>
            {mode === 'defi-aller' && (
              <p className="text-[14px] font-extrabold text-doux">
                {defiEnvoye
                  ? `Envoyé à ${contexte.versPrenom} : tu sauras qui a gagné à sa réponse.`
                  : defiRaisonEchec === 'deja-envoye'
                    ? `Tu as déjà défié ${contexte.versPrenom} aujourd’hui, réessaie demain.`
                    : `Impossible d’envoyer le défi à ${contexte.versPrenom} pour le moment.`}
              </p>
            )}
            {mode === 'defi-retour' && (
              <>
                <p className="text-[14px] font-extrabold text-doux">
                  {contexte.dePrenom} avait obtenu {contexte.scoreDe} / 3
                </p>
                {resultatDefi === 'gagne_de' && (
                  <p className="text-[14px] font-extrabold text-corail">
                    {contexte.dePrenom} gagne le cœur cette fois.
                  </p>
                )}
                {resultatDefi === 'egalite' && (
                  <p className="text-[14px] font-extrabold text-doux">Match nul, personne ne gagne de cœur.</p>
                )}
              </>
            )}
          </div>
        )}

        {/* La jauge se remplit */}
        {!sansMedaille && !estDefi && (
          <div className="carte flex flex-col gap-2.5 p-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[26px] font-black leading-none">
                {score} <span className="text-[17px] font-extrabold text-doux">/ {scoreMax}</span>
              </span>
              {resultat.meilleurScoreBattu && (
                <motion.span
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 15, delay: 0.7 }}
                  className="whitespace-nowrap rounded-full bg-menthe px-3.5 py-1.5 text-[15px] font-black text-vert-ombre"
                >
                  Nouveau record
                </motion.span>
              )}
            </div>
            <JaugeScore ratio={ratio} seuils={MEDAILLES} anime />
            <p className="text-[14px] font-extrabold text-doux">
              Bronze {Math.round(MEDAILLES.bronze * 100)} % · Argent {Math.round(MEDAILLES.argent * 100)} % · Or{' '}
              {Math.round(MEDAILLES.or * 100)} %
            </p>
          </div>
        )}

        {/* Détail des gains, ligne par ligne */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.9 }}
          className="carte p-4"
        >
          <div className="flex flex-col gap-2 text-[17px] font-extrabold">
            <LigneGain libelle="Bonnes réponses" montant={resultat.pieces} />
            {resultat.nouvellesMedailles?.map((m) => (
              <LigneGain
                key={m}
                libelle={`Première médaille ${NOMS_MEDAILLES[m].toLowerCase()}`}
                montant={PIECES.bonusMedaille[m]}
              />
            ))}
            {resultat.bonusTestBlanc > 0 && (
              <LigneGain libelle="Premier test blanc terminé" montant={resultat.bonusTestBlanc} />
            )}
            {resultat.bonusAventureTerminee > 0 && (
              <LigneGain libelle="Tous les mondes terminés !" montant={resultat.bonusAventureTerminee} />
            )}
          </div>
          <div className="mt-3 flex items-center justify-between border-t-2 border-sable pt-3">
            <span className="text-[19px] font-black">Pièces gagnées</span>
            <span className="flex items-center gap-2 text-[22px] font-black">
              <Piece taille={26} />+{piecesTotales}
            </span>
          </div>
          {coeurGagne && (
            <div className="mt-3 flex items-center justify-between border-t-2 border-sable pt-3">
              <span className="text-[19px] font-black">Cœur gagné</span>
              <span className="flex items-center gap-2 text-[22px] font-black text-corail-fonce">
                <Coeur taille={26} />+1
              </span>
            </div>
          )}
        </motion.div>

        {/* Bilan par compétence : en test blanc, c'est le point important */}
        {mode === 'test-blanc' && (
          <div className="rounded-4xl bg-white p-4" style={{ boxShadow: '0 6px 0 rgba(58,46,57,0.08)' }}>
            <h2 className="mb-3 text-[19px] font-black">Ton bilan</h2>
            <div className="flex flex-col gap-2.5">
              {Object.entries(parCompetence).map(([id, c]) => (
                <div key={id} className="flex items-center justify-between gap-3">
                  <span className="min-w-0 flex-1 truncate text-[16px] font-extrabold">
                    {matiere.competences[id]?.nomCourt ?? id}
                  </span>
                  <span className="text-[16px] font-black">
                    {c.reussies} / {c.posees}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {mode !== 'test-blanc' && (
          <div className="text-center text-[16px] font-extrabold text-doux">
            {premierCoup} bonne{premierCoup > 1 ? 's' : ''} réponse{premierCoup > 1 ? 's' : ''} du premier coup sur{' '}
            {total}
          </div>
        )}

        {/* Suite */}
        <div className="mt-auto flex flex-col gap-2.5 pt-2">
          {peutContinuer && (
            <button
              type="button"
              className="bouton-principal w-full"
              onClick={() => jouerNiveau(contexte.idMonde, niveauSuivant)}
            >
              {niveauSuivant > LONGUEURS.niveauxParMonde ? 'Au château !' : `Niveau ${niveauSuivant}`}
            </button>
          )}

          {/* L'exercice journalier est à usage unique par jour, et un défi n'a
              pas de sens à rejouer tout de suite : dans les deux cas, pas de
              « Rejouer », juste un retour (à l'accueil, ou à la classe pour
              un défi). */}
          {mode === 'exercice-journalier' || estDefi ? (
            <button
              type="button"
              className="bouton-principal w-full"
              onClick={() => aller(estDefi ? 'classe' : 'accueil')}
            >
              Continuer
            </button>
          ) : (
            /* Rejouer et Continuer côte à côte, comme dans la maquette */
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                className="bouton bouton-secondaire w-full"
                onClick={() => {
                  if (estAventure) jouerNiveau(contexte.idMonde, contexte.numeroNiveau)
                  else if (mode === 'exercice') useStore.getState().demarrerExercice(null)
                  else useStore.getState().demarrerDevoir(contexte.idDevoir, mode)
                }}
              >
                Rejouer
              </button>

              <button
                type="button"
                className={`bouton w-full ${peutContinuer ? 'bouton-secondaire' : 'bouton-principal'}`}
                onClick={() =>
                  aller(
                    aventureTerminee ? 'aventures' : estAventure ? 'aventure' : mode === 'exercice' ? 'accueil' : 'devoir',
                  )
                }
              >
                {aventureTerminee ? 'Mes aventures' : 'Continuer'}
              </button>
            </div>
          )}
        </div>
      </div>
    </Page>
  )
}

/** Une ligne du détail des gains : « Bonnes réponses … +30 ». */
function LigneGain({ libelle, montant }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="min-w-0 flex-1">{libelle}</span>
      <span className="font-black">+{montant}</span>
    </div>
  )
}
