import { useState } from 'react'
import { useStore, MATIERES, devoirsTries } from '../state/store.js'
import * as storage from '../storage/index.js'
import { Page, EnTete, Legende, Modale, SectionRepliable, Interrupteur } from '../components/Ui.jsx'
import { Livre } from '../components/Icones.jsx'
import Import from '../components/Import.jsx'
import Fiches from '../components/Fiches.jsx'
import { MELANGE } from '../data/fiches.js'
import { tauxReussite } from '../engine/adaptatif.js'

/** Pseudo-compétence passée aux fiches pour le lot « tous sujets mélangés ». */
const FICHES_MELANGE = { id: MELANGE, nom: 'Tous les sujets' }

export default function Parents() {
  const donnees = useStore((e) => e.donnees)
  const aller = useStore((e) => e.aller)
  const reglerPrenom = useStore((e) => e.reglerPrenom)
  const reglerSujetExercice = useStore((e) => e.reglerSujetExercice)
  const reinitialiser = useStore((e) => e.reinitialiser)
  const marquerExport = useStore((e) => e.marquerExport)
  const ouvrirFiche = useStore((e) => e.ouvrirFiche)
  const matiere = MATIERES[useStore((e) => e.matiereActive)]
  const sujetsMasques = donnees.reglages.sujetsExerciceMasques ?? []

  const [confirmeReset, setConfirmeReset] = useState(false)
  const [importOuvert, setImportOuvert] = useState(false)
  const [codeCopie, setCodeCopie] = useState(false)
  // Compétence dont les fiches sont ouvertes (null = fiches fermées).
  const [fichesDe, setFichesDe] = useState(null)
  // Test ou devoir déplié pour voir ses sujets (null = rien de déplié).
  const [devoirDeplie, setDevoirDeplie] = useState(null)
  // Tests démarre ouverte ; Progression et Fiches démarrent repliées.
  const [sectionsOuvertes, setSectionsOuvertes] = useState({ tests: true })
  const basculerSection = (cle) =>
    setSectionsOuvertes((actuelles) => ({ ...actuelles, [cle]: !actuelles[cle] }))

  const exportation = storage.exporter(donnees)

  const telecharger = () => {
    storage.telecharger(donnees)
    marquerExport()
  }

  const copierCode = async () => {
    try {
      await navigator.clipboard.writeText(exportation.code)
      setCodeCopie(true)
      marquerExport()
      setTimeout(() => setCodeCopie(false), 2600)
    } catch {
      // Si le presse-papiers est refusé, on montre le code à recopier à la main.
      setCodeCopie('manuel')
    }
  }

  return (
    <Page>
      <EnTete onRetour={() => aller('accueil')} titre="Parents" libelleRetour="Retour à l'accueil" />

      {/* ───── Explications ───── */}
      <SectionRepliable
        titre="Comment fonctionne cet écran ?"
        description="Un rappel de ce que fait chaque section ci-dessous."
        ouverte={Boolean(sectionsOuvertes.explications)}
        onBasculer={() => basculerSection('explications')}
      >
        <ul className="flex flex-col gap-2 text-[14px] font-extrabold leading-snug">
          <li>
            <span className="font-black">Prénom de l’enfant</span> — change le prénom utilisé partout
            dans l’app.
          </li>
          <li>
            <span className="font-black">Futurs tests</span> — liste les tests et devoirs annoncés ;
            touche-en un pour voir les sujets qu’il couvre.
          </li>
          <li>
            <span className="font-black">Progression</span> — montre le niveau réel de l’enfant par
            sujet, invisible pour elle.
          </li>
          <li>
            <span className="font-black">Menu Exercice</span> — un interrupteur par sujet pour le
            retirer du menu Exercice de l’enfant.
          </li>
          <li>
            <span className="font-black">Fiches d’exercices à imprimer</span> — choisis un sujet pour
            télécharger ou imprimer une fiche papier.
          </li>
          <li>
            <span className="font-black">Transférer ma partie</span> — exporte ou importe la
            sauvegarde pour continuer sur un autre appareil.
          </li>
          <li>
            <span className="font-black">Réinitialisation</span> — efface pièces, médailles et objets
            pour repartir de zéro.
          </li>
        </ul>
      </SectionRepliable>

      {/* ───── Prénom ───── */}
      <section className="carte flex flex-col gap-2 p-5">
        <div className="flex flex-col gap-0.5">
          <Legende>Prénom de l’enfant</Legende>
          <span className="text-[12px] font-extrabold text-doux">
            Ce prénom est utilisé partout dans l’app pour s’adresser à l’enfant.
          </span>
        </div>
        <input
          type="text"
          value={donnees.profil.prenom}
          onChange={(e) => reglerPrenom(e.target.value)}
          className="champ"
          maxLength={20}
          aria-label="Prénom de l’enfant"
        />
      </section>

      {/* ───── Futurs tests ───── */}
      <SectionRepliable
        titre="Futurs tests"
        description="Touche un test pour voir les sujets qu’il couvre."
        ouverte={Boolean(sectionsOuvertes.tests)}
        onBasculer={() => basculerSection('tests')}
      >
        <div className="flex flex-col gap-2.5">
          {devoirsTries(donnees).map((devoir) => {
            const deplie = devoirDeplie === devoir.id
            return (
              <div key={devoir.id} className="flex flex-col gap-2 rounded-3xl bg-creme p-3">
                <button
                  type="button"
                  onClick={() => setDevoirDeplie(deplie ? null : devoir.id)}
                  aria-expanded={deplie}
                  className="flex items-center gap-2 text-left"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[17px] font-black leading-tight">
                      {devoir.titre} — {formaterDate(devoir.date)}
                    </div>
                    <div className="text-[14px] font-extrabold text-doux">
                      {MATIERES[devoir.matiere]?.nom ?? devoir.matiere} · {devoir.competences.length} compétence
                      {devoir.competences.length > 1 ? 's' : ''} · {devoir.nombreQuestions} questions
                    </div>
                  </div>
                  <span
                    className="shrink-0 text-[18px] font-black text-doux transition-transform"
                    style={{ transform: deplie ? 'rotate(90deg)' : 'none' }}
                    aria-hidden="true"
                  >
                    ›
                  </span>
                </button>

                {deplie && (
                  <div className="flex flex-col gap-1.5 border-t border-sable pt-2">
                    {devoir.competences.map((idCompetence) => {
                      const competence = MATIERES[devoir.matiere]?.competences[idCompetence]
                      return (
                        <div key={idCompetence} className="text-[14px] font-extrabold">
                          {competence?.nom ?? idCompetence}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </SectionRepliable>

      {/* ───── Tableau de progression (pour le parent) ───── */}
      <SectionRepliable
        titre="Progression"
        description="Le niveau réel par sujet ; l’enfant ne voit que ses étoiles, qui ne baissent jamais."
        ouverte={Boolean(sectionsOuvertes.progression)}
        onBasculer={() => basculerSection('progression')}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[15px]">
            <thead>
              <tr className="text-[13px] font-extrabold uppercase tracking-wide text-doux">
                <th className="pb-2 pr-2 font-extrabold">Compétence</th>
                <th className="pb-2 pr-2 font-extrabold">Réussite</th>
                <th className="pb-2 font-extrabold">Niveau</th>
              </tr>
            </thead>
            <tbody>
              {matiere.listeCompetences.map((competence) => {
                const fiche = donnees.maitrise[competence.id]
                const taux = tauxReussite(fiche)
                return (
                  <tr key={competence.id} className="border-t border-sable">
                    <td className="py-2 pr-2 font-extrabold">{competence.nomCourt}</td>
                    <td className="py-2 pr-2 font-black">{taux === null ? '—' : `${taux} %`}</td>
                    <td className="py-2 font-black">
                      {fiche ? (
                        <span className="flex items-center gap-1.5">
                          {fiche.niveau}
                          {fiche.meilleurNiveau > fiche.niveau && (
                            <span className="text-[13px] font-extrabold text-doux">
                              (max {fiche.meilleurNiveau})
                            </span>
                          )}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Erreurs fréquentes */}
        {Object.keys(donnees.erreurs).length > 0 && (
          <div className="flex flex-col gap-1.5">
            <Legende>Erreurs fréquentes</Legende>
            {erreursFrequentes(donnees.erreurs).map((e) => (
              <div key={e.etiquette} className="text-[15px] font-extrabold leading-snug">
                {e.etiquette} <span className="text-doux">— {e.nombre} fois</span>
              </div>
            ))}
          </div>
        )}
      </SectionRepliable>

      {/* ───── Menu Exercice ───── */}
      <SectionRepliable
        titre="Menu Exercice"
        description="Désactive un sujet pour le retirer du menu Exercice de l’enfant."
        ouverte={Boolean(sectionsOuvertes.menuExercice)}
        onBasculer={() => basculerSection('menuExercice')}
      >
        <div className="flex flex-col gap-2">
          {matiere.listeCompetences.map((competence) => {
            const visible = !sujetsMasques.includes(competence.id)
            return (
              <div
                key={competence.id}
                className="flex items-center gap-3 rounded-3xl bg-creme px-4"
                style={{ minHeight: 56 }}
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-black leading-tight">{competence.nom}</span>
                  <span className="block truncate text-[12px] font-extrabold text-doux">
                    {competence.description}
                  </span>
                </span>
                <Interrupteur
                  actif={visible}
                  onChange={(nouvelleValeur) => reglerSujetExercice(competence.id, nouvelleValeur)}
                  libelle={`Afficher ${competence.nom} dans le menu Exercice`}
                />
              </div>
            )
          })}
        </div>
      </SectionRepliable>

      {/* ───── Fiches d'exercices à imprimer ───── */}
      <SectionRepliable
        titre="Fiches d’exercices à imprimer"
        description="Touche un sujet pour choisir une fiche à télécharger ou imprimer."
        ouverte={Boolean(sectionsOuvertes.fiches)}
        onBasculer={() => basculerSection('fiches')}
      >
        <button
          type="button"
          onClick={() => setFichesDe(FICHES_MELANGE)}
          className="flex items-center gap-3 rounded-3xl bg-creme px-4 text-left"
          style={{ minHeight: 60 }}
        >
          <span
            className="flex shrink-0 items-center justify-center rounded-xl bg-lilas"
            style={{ width: 36, height: 36, boxShadow: '0 3px 0 #BBA8EA' }}
            aria-hidden="true"
          >
            <Livre taille={20} />
          </span>
          <span className="text-[16px] font-black">Tous les sujets mélangés</span>
        </button>
        <div className="mt-2 flex flex-col gap-2">
          {matiere.listeCompetences.map((competence) => (
            <button
              key={competence.id}
              type="button"
              onClick={() => setFichesDe(competence)}
              aria-label={`Fiches d’exercices — ${competence.nom}`}
              className="flex items-center gap-3 rounded-3xl bg-creme px-4 text-left"
              style={{ minHeight: 56 }}
            >
              <span
                className="flex shrink-0 items-center justify-center rounded-lg bg-lilas"
                style={{ width: 30, height: 30, boxShadow: '0 2px 0 #BBA8EA' }}
                aria-hidden="true"
              >
                <Livre taille={16} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-black leading-tight">{competence.nom}</span>
                <span className="block truncate text-[12px] font-extrabold text-doux">
                  {competence.description}
                </span>
              </span>
            </button>
          ))}
        </div>
      </SectionRepliable>

      {/* ───── Transférer ma partie ───── */}
      <section className="carte flex flex-col gap-3 p-5">
        <div className="flex flex-col gap-0.5">
          <Legende>Transférer ma partie</Legende>
          <span className="text-[12px] font-extrabold text-doux">
            Pour continuer sur un autre appareil (PC, tablette, téléphone).
          </span>
        </div>

        <div className="flex flex-col gap-2">
          <div className="text-[16px] font-black">Exporter</div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <button type="button" className="bouton-secondaire flex-1" onClick={telecharger}>
              Télécharger le fichier
            </button>
            <button type="button" className="bouton-secondaire flex-1" onClick={copierCode}>
              {codeCopie === true ? 'Code copié !' : 'Copier le code'}
            </button>
          </div>
          <div className="text-[13px] font-extrabold text-doux">{exportation.nomFichier}</div>
          {codeCopie === 'manuel' && (
            <textarea
              readOnly
              value={exportation.code}
              onFocus={(e) => e.target.select()}
              className="h-24 w-full rounded-2xl bg-creme p-3 text-[12px] font-bold"
              aria-label="Code de sauvegarde à copier"
            />
          )}
        </div>

        <div className="flex flex-col gap-2">
          <div className="text-[16px] font-black">Importer</div>
          <button type="button" className="bouton-secondaire w-full" onClick={() => setImportOuvert(true)}>
            Charger un fichier ou coller un code
          </button>
        </div>

        {donnees.dernierExport && (
          <div className="text-[13px] font-extrabold text-doux">
            Dernier export : {formaterDateIso(donnees.dernierExport)}
          </div>
        )}
      </section>

      {/* ───── Réinitialisation ───── */}
      <section className="carte flex flex-col gap-3 p-5">
        <div className="flex flex-col gap-0.5">
          <Legende>Réinitialisation</Legende>
          <span className="text-[12px] font-extrabold text-doux">
            Efface pièces, médailles et objets pour repartir de zéro.
          </span>
        </div>
        <button type="button" className="bouton-corail w-full" onClick={() => setConfirmeReset(true)}>
          Effacer toute la partie
        </button>
      </section>

      {/* ───── Modales ───── */}
      <Modale ouverte={importOuvert} onFermer={() => setImportOuvert(false)} titre="Importer une partie">
        <Import onTermine={() => setImportOuvert(false)} />
      </Modale>

      <Modale ouverte={confirmeReset} onFermer={() => setConfirmeReset(false)} titre="Effacer toute la partie ?">
        <p className="mb-5 text-[17px] font-extrabold leading-snug text-doux">
          Les pièces, les médailles et les objets seront perdus. Pense à exporter la partie avant, si tu veux la garder.
        </p>
        <div className="flex flex-col gap-2.5">
          <button type="button" className="bouton-secondaire w-full" onClick={() => setConfirmeReset(false)}>
            Annuler
          </button>
          <button
            type="button"
            className="bouton-corail w-full"
            onClick={() => {
              reinitialiser()
              setConfirmeReset(false)
            }}
          >
            Oui, tout effacer
          </button>
        </div>
      </Modale>

      <Fiches
        ouverte={Boolean(fichesDe)}
        onFermer={() => setFichesDe(null)}
        competence={fichesDe}
        onChoisir={(niveauChoisi) => {
          // La fiche s'ouvre en plein écran : on referme la fenêtre de choix.
          const competence = fichesDe
          setFichesDe(null)
          ouvrirFiche(competence, niveauChoisi)
        }}
      />
    </Page>
  )
}

/** Les erreurs les plus fréquentes, toutes compétences confondues. */
function erreursFrequentes(erreurs, combien = 4) {
  const toutes = []
  for (const parCompetence of Object.values(erreurs)) {
    for (const [etiquette, nombre] of Object.entries(parCompetence)) {
      const existante = toutes.find((e) => e.etiquette === etiquette)
      if (existante) existante.nombre += nombre
      else toutes.push({ etiquette, nombre })
    }
  }
  return toutes.sort((a, b) => b.nombre - a.nombre).slice(0, combien)
}

function formaterDate(iso) {
  const [a, m, j] = iso.split('-')
  return `${j}.${m}.${a}`
}

function formaterDateIso(iso) {
  const d = new Date(iso)
  const jj = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  return `${jj}.${mm}.${d.getFullYear()}`
}
