import { useState } from 'react'
import { useStore, MATIERES, TOUTES_MATIERES, devoirsArchivesTries, progressionDevoir } from '../state/store.js'
import { Page, EnTete, CompteurPieces, Legende, Bulle, SectionRepliable } from '../components/Ui.jsx'
import { EtoilesNiveau } from '../components/Icones.jsx'
import { NIVEAUX, NOMS_NIVEAUX, COULEURS_NIVEAUX } from '../config/niveaux.js'
import Goblet from '../components/Goblet.jsx'
import { motion } from 'framer-motion'

/** Niveau fixe de l'entraînement pour les sujets sans système de difficulté (catégorie « Autre »). */
const NIVEAU_SANS_DIFFICULTE = 2

export default function Devoir() {
  const matiereActive = useStore((e) => e.matiereActive)
  return <EcranTests matiereId={matiereActive} />
}

/**
 * Écran « Tests » partagé par toutes les branches : identique pour Maths/Français
 * (avec système de difficulté, `MATIERES`) et pour la catégorie « Autre »
 * (Musique…, `SUJETS_AUTRES`, sans difficulté) — seule la présence du
 * sélecteur de niveau change, via `hasDifficulty`.
 */
export function EcranTests({ matiereId, avecEnTete = true }) {
  const donnees = useStore((e) => e.donnees)
  const devoirActif = useStore((e) => e.devoirActif)
  const choisirDevoir = useStore((e) => e.choisirDevoir)
  const aller = useStore((e) => e.aller)
  const demarrerDevoir = useStore((e) => e.demarrerDevoir)
  const matiere = TOUTES_MATIERES[matiereId]
  const hasDifficulty = Boolean(MATIERES[matiereId])
  const [archivesOuvertes, setArchivesOuvertes] = useState(false)

  const { aVenir: aVenirTout, archives: archivesTout } = devoirsArchivesTries(donnees)
  // On ne montre que les tests/devoirs de la matière en cours (maths, musique…) :
  // un test de musique n'a rien à faire dans la liste quand on est en maths.
  const aVenir = aVenirTout.filter((d) => d.matiere === matiereId)
  const archives = archivesTout.filter((d) => d.matiere === matiereId)
  const liste = [...aVenir, ...archives]
  // On ouvre sur le devoir choisi, sinon le plus proche à venir.
  const selectionne = liste.find((d) => d.id === devoirActif) ?? aVenir[0] ?? archives[0] ?? null
  const selectionneEstArchive = Boolean(selectionne) && archives.some((d) => d.id === selectionne.id)

  return (
    <Page>
      {avecEnTete && (
        <EnTete
          onRetour={() => aller('accueil')}
          titre="Mes tests"
          droite={<CompteurPieces pieces={donnees.pieces} />}
          libelleRetour="Retour à l'accueil"
        />
      )}

      <div className="flex items-end gap-2">
        <Goblet taille={96} equipes={donnees.objets.equipes} sexe={donnees.reglages.sexe} />
        <Bulle className="mb-3 flex-1">{messageGoblet(selectionne)}</Bulle>
      </div>

      {liste.length === 0 ? (
        <p className="rounded-3xl bg-white px-4 py-3 text-center text-[14px] font-extrabold text-doux">
          Pas de test de prévu. Si tu veux t’exercer, passe par le menu Exercice ou va t’amuser en Aventure !
        </p>
      ) : (
        <>
          {/* Les devoirs/tests à venir, triés par date, avec le compte à rebours */}
          {aVenir.length > 0 && (
            <div className="flex flex-col gap-2.5">
              {aVenir.map((devoir) => (
                <LigneDevoir
                  key={devoir.id}
                  devoir={devoir}
                  actif={selectionne?.id === devoir.id}
                  onChoisir={() => choisirDevoir(devoir.id)}
                />
              ))}
            </div>
          )}

          {/* Les tests et devoirs déjà passés, archivés à part et en lecture seule */}
          {archives.length > 0 && (
            <SectionRepliable
              titre="Tests et devoirs passés"
              description="Pour revoir ce qui a déjà été fait"
              ouverte={archivesOuvertes}
              onBasculer={() => setArchivesOuvertes((v) => !v)}
            >
              <div className="flex flex-col gap-2.5">
                {archives.map((devoir) => (
                  <LigneDevoir
                    key={devoir.id}
                    devoir={devoir}
                    actif={selectionne?.id === devoir.id}
                    onChoisir={() => choisirDevoir(devoir.id)}
                  />
                ))}
              </div>
            </SectionRepliable>
          )}

          {/* Le détail du devoir choisi */}
          {selectionne && (
            <Detail
              devoir={selectionne}
              matiere={matiere}
              donnees={donnees}
              onJouer={demarrerDevoir}
              archive={selectionneEstArchive}
              hasDifficulty={hasDifficulty}
            />
          )}
        </>
      )}
    </Page>
  )
}

function LigneDevoir({ devoir, actif, onChoisir }) {
  return (
    <button
      type="button"
      onClick={onChoisir}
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
}

function Detail({ devoir, matiere, donnees, onJouer, archive = false, hasDifficulty }) {
  const progression = progressionDevoir(donnees, devoir, matiere)
  const estTest = devoir.type === 'test'
  // Niveau de l'entraînement, choisi par la joueuse quand la matière a un
  // système de difficulté. Le test blanc, lui, garde la difficulté du vrai
  // test : on ne triche pas avec une répétition générale.
  const [niveau, setNiveau] = useState(2)
  const niveauRetenu = hasDifficulty ? niveau : NIVEAU_SANS_DIFFICULTE

  return (
    <motion.div
      key={devoir.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-4"
    >
      {/* Les sujets du devoir, juste au-dessus des boutons. Une fois le test
          archivé, on ne s'entraîne plus dessus : la liste des sujets à réviser
          n'a plus de sens et ne s'affiche pas. */}
      {!archive && (
        <div className="carte p-5">
          <Legende>Ce qu’on va réviser · {devoir.nombreQuestions} questions</Legende>
          <div className="mt-3 flex flex-col gap-2.5">
            {progression.competences.map((c) => (
              <div key={c.id} className="flex items-center gap-3">
                <span className="min-w-0 flex-1 truncate text-[16px] font-extrabold">{c.nom}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {archive ? (
        <p className="rounded-3xl bg-white px-4 py-3 text-center text-[14px] font-extrabold text-doux">
          {estTest ? 'Ce test est déjà passé.' : 'Ce devoir est déjà passé.'} On ne peut plus s’entraîner dessus,
          mais il reste là pour s’en souvenir.
        </p>
      ) : (
        <>
          {/* Le niveau de l'entraînement : seulement pour les matières avec
              système de difficulté (Maths, Français). La catégorie « Autre »
              (Musique…) s'entraîne directement, sans ce choix. */}
          {hasDifficulty && (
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
          )}

          <div className="mt-auto flex flex-col gap-2.5 pt-1">
            <button
              type="button"
              className="bouton-principal w-full"
              onClick={() => onJouer(devoir.id, 'entrainement', niveauRetenu)}
            >
              <span className="flex flex-col items-center leading-tight">
                <span>Entraînement</span>
                {hasDifficulty && (
                  <span className="text-[13px] font-extrabold opacity-85">
                    Avec des indices · {NOMS_NIVEAUX[niveauRetenu]}
                  </span>
                )}
              </span>
            </button>
            <button type="button" className="bouton-corail w-full" onClick={() => onJouer(devoir.id, 'test-blanc')}>
              <span className="flex flex-col items-center leading-tight">
                <span>{estTest ? 'Test à blanc' : 'Devoir à blanc'}</span>
                <span className="text-[13px] font-extrabold opacity-85">Comme le vrai</span>
              </span>
            </button>
          </div>
        </>
      )}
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
