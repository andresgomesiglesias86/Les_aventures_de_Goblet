import { useState } from 'react'
import { useStore, MATIERES, compterMedailles, devoirsTries } from '../state/store.js'
import { nombreEnLettres } from '../utils/nombreEnLettres.js'
import { tauxReussite } from '../engine/adaptatif.js'
import * as storage from '../storage/index.js'
import { Page, EnTete, Legende, Modale, Etoiles } from '../components/Ui.jsx'
import { Plus, Modifier, Supprimer } from '../components/Icones.jsx'
import FormulaireDevoir from '../components/FormulaireDevoir.jsx'
import Import from '../components/Import.jsx'

export default function Parametres() {
  const donnees = useStore((e) => e.donnees)
  const aller = useStore((e) => e.aller)
  const reglerPrenom = useStore((e) => e.reglerPrenom)
  const reglerHuitante = useStore((e) => e.reglerHuitante)
  const supprimerDevoir = useStore((e) => e.supprimerDevoir)
  const reinitialiser = useStore((e) => e.reinitialiser)
  const marquerExport = useStore((e) => e.marquerExport)
  const matiere = MATIERES[useStore((e) => e.matiereActive)]

  const [formulaire, setFormulaire] = useState(null) // { devoir } ou { devoir: null } pour un ajout
  const [confirmeReset, setConfirmeReset] = useState(false)
  const [importOuvert, setImportOuvert] = useState(false)
  const [codeCopie, setCodeCopie] = useState(false)

  const { huitante } = donnees.reglages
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
      <EnTete onRetour={() => aller('accueil')} titre="Paramètres" libelleRetour="Retour à l'accueil" />

      {/* ───── Prénom ───── */}
      <section className="carte flex flex-col gap-2 p-5">
        <Legende>Prénom de l’enfant</Legende>
        <input
          type="text"
          value={donnees.profil.prenom}
          onChange={(e) => reglerPrenom(e.target.value)}
          className="champ"
          maxLength={20}
          aria-label="Prénom de l’enfant"
        />
      </section>

      {/* ───── Écriture de 80 ───── */}
      <section className="carte flex flex-col gap-3 p-5">
        <Legende>Écriture de 80</Legende>
        <div className="flex gap-2">
          {[
            { valeur: true, nom: 'huitante' },
            { valeur: false, nom: 'quatre-vingts' },
          ].map((option) => {
            const actif = huitante === option.valeur
            return (
              <button
                key={option.nom}
                type="button"
                aria-pressed={actif}
                onClick={() => reglerHuitante(option.valeur)}
                className={`flex-1 rounded-full text-[17px] font-black ${
                  actif ? 'bg-encre text-white' : 'bg-creme text-encre'
                }`}
                style={{ minHeight: 56, boxShadow: actif ? 'none' : 'inset 0 0 0 3px #EADFD2' }}
              >
                {option.nom}
              </button>
            )
          })}
        </div>
        <p className="text-[15px] font-extrabold leading-snug text-doux">
          80 = <span className="text-encre">{nombreEnLettres(80, { huitante })}</span> · 81 ={' '}
          <span className="text-encre">{nombreEnLettres(81, { huitante })}</span>
        </p>
        <p className="text-[14px] font-extrabold leading-snug text-doux">
          Septante (70) et nonante (90) sont toujours utilisés.
        </p>
      </section>

      {/* ───── Devoirs ───── */}
      <section className="carte flex flex-col gap-3 p-5">
        <Legende>Devoirs et tests</Legende>
        <div className="flex flex-col gap-2.5">
          {devoirsTries(donnees).map((devoir) => (
            <div key={devoir.id} className="flex items-center gap-2 rounded-3xl bg-creme p-3">
              <div className="min-w-0 flex-1">
                <div className="truncate text-[17px] font-black leading-tight">
                  {devoir.titre} — {formaterDate(devoir.date)}
                </div>
                <div className="text-[14px] font-extrabold text-doux">
                  {MATIERES[devoir.matiere]?.nom ?? devoir.matiere} · {devoir.competences.length} compétence
                  {devoir.competences.length > 1 ? 's' : ''} · {devoir.nombreQuestions} questions
                </div>
              </div>
              <button
                type="button"
                onClick={() => setFormulaire({ devoir })}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white"
                aria-label={`Modifier ${devoir.titre}`}
              >
                <Modifier />
              </button>
              <button
                type="button"
                onClick={() => supprimerDevoir(devoir.id)}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white"
                aria-label={`Supprimer ${devoir.titre}`}
              >
                <Supprimer />
              </button>
            </div>
          ))}
        </div>
        <button type="button" className="bouton-secondaire w-full" onClick={() => setFormulaire({ devoir: null })}>
          <Plus taille={22} />
          Ajouter un test ou un devoir
        </button>
      </section>

      {/* ───── Tableau de progression (pour le parent) ───── */}
      <section className="carte flex flex-col gap-3 p-5">
        <Legende>Progression</Legende>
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
        <p className="text-[13px] font-extrabold leading-snug text-doux">
          Le niveau réel est visible ici seulement. L’enfant ne voit que ses étoiles, qui ne baissent jamais.
        </p>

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
      </section>

      {/* ───── Transférer ma partie ───── */}
      <section className="carte flex flex-col gap-3 p-5">
        <Legende>Transférer ma partie</Legende>
        <p className="text-[15px] font-extrabold leading-snug text-doux">
          Pour continuer sur un autre appareil (PC, tablette, téléphone).
        </p>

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
        <Legende>Réinitialisation</Legende>
        <button type="button" className="bouton-corail w-full" onClick={() => setConfirmeReset(true)}>
          Effacer toute la partie
        </button>
      </section>

      {/* ───── Modales ───── */}
      <Modale
        ouverte={Boolean(formulaire)}
        onFermer={() => setFormulaire(null)}
        titre={formulaire?.devoir ? 'Modifier' : 'Ajouter un test ou un devoir'}
      >
        {formulaire && <FormulaireDevoir devoir={formulaire.devoir} onTermine={() => setFormulaire(null)} />}
      </Modale>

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
