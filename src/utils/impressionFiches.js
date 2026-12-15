// Impression et PDF des fiches d'exercices.
//
// On construit une page A4 propre dans une fenêtre dédiée, puis on appelle
// `print()`. La boîte de dialogue du navigateur propose à la fois l'imprimante
// et « Enregistrer au format PDF » : un seul chemin couvre les deux besoins,
// sans embarquer de bibliothèque PDF (l'app reste légère et fonctionne hors ligne).
//
// La page imprimée est volontairement sobre : noir sur blanc, gros caractères,
// de vraies lignes à remplir au crayon. Les couleurs de l'app ne survivent pas
// à une imprimante noir et blanc et mangent de l'encre.

import { NOMS_NIVEAUX } from '../config/niveaux.js'

/** Hauteur utile d'une A4, en millimètres : 297 moins les marges du `@page`. */
export const HAUTEUR_UTILE_A4 = 297 - 11 - 9

/**
 * Hauteur approximative d'une page, en millimètres.
 *
 * Sert à vérifier qu'une fiche tient bien sur UNE feuille : une page qui
 * déborde de deux lignes gâche une feuille de papier à chaque impression.
 * Les valeurs suivent les tailles du CSS ci-dessous ; c'est une estimation
 * volontairement prudente (elle majore un peu), pas un moteur de rendu.
 */
export function hauteurEstimee(page) {
  // Valeurs relevées sur une fiche réellement imprimée, pas devinées :
  // une rangée de suite fait ~8mm de case + 3mm d'écart, un calcul ~6.5mm de
  // ligne + 3.5mm d'écart, etc. L'ancienne version majorait d'environ 20 %
  // et laissait un gros blanc en bas de chaque feuille.
  const ENTETE = 24
  const INTITULE = 6
  const ENTRE_BLOCS = 5

  let total = ENTETE
  for (const bloc of page?.blocs ?? []) {
    total += INTITULE + ENTRE_BLOCS

    if (bloc.type === 'calculs') {
      const colonnes = bloc.operations.some((o) => o.length > 12) ? 2 : 3
      total += Math.ceil(bloc.operations.length / colonnes) * 10
    } else if (bloc.type === 'texte') {
      const courts = bloc.enonces.every((e) => e.length <= 30)
      // Un énoncé long (petit texte à lire + question) passe sur plusieurs
      // lignes : ~85 caractères par ligne à 11,5 pt, ~5,5 mm par ligne en plus.
      total += courts
        ? Math.ceil(bloc.enonces.length / 2) * 7.5
        : bloc.enonces.reduce((h, e) => h + 13 + (Math.ceil(e.length / 85) - 1) * 5.5, 0)
    } else if (bloc.type === 'lignes') {
      total += bloc.lignes.length * 8.5
    } else {
      // paires / grille : un tableau étroit et long part sur deux colonnes.
      const etroit = bloc.lignes[0]?.length <= 3 && bloc.lignes.length >= 6
      const rangees = etroit ? Math.ceil(bloc.lignes.length / 2) : bloc.lignes.length
      total += (bloc.entete ? 5.5 : 0) + rangees * 8
    }
  }
  return Math.round(total)
}

/** Échappe le texte inséré dans le HTML d'impression. */
function echapper(valeur) {
  return String(valeur ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/** Une case : la valeur donnée, ou un carré vide à compléter. */
function caseHtml(valeur) {
  if (valeur === null || valeur === undefined) return '<span class="trou"></span>'
  return `<span class="valeur">${echapper(valeur)}</span>`
}

function blocHtml(bloc) {
  const intitule = `<p class="intitule">${echapper(bloc.intitule)}</p>`

  if (bloc.type === 'lignes') {
    const lignes = bloc.lignes
      .map((ligne) => `<div class="suite">${ligne.map(caseHtml).join('<span class="fleche">→</span>')}</div>`)
      .join('')
    return `${intitule}<div class="suites">${lignes}</div>`
  }

  if (bloc.type === 'paires' || bloc.type === 'grille') {
    const entete = bloc.entete
      ? `<thead><tr>${bloc.entete.map((t) => `<th>${echapper(t)}</th>`).join('')}</tr></thead>`
      : ''
    const corps = bloc.lignes
      .map((ligne) => `<tr>${ligne.map((v) => `<td>${caseHtml(v)}</td>`).join('')}</tr>`)
      .join('')
    // Un tableau étroit et long (avant/nombre/après sur 8 lignes) gaspille la
    // hauteur de la feuille : on le coupe en deux tableaux côte à côte.
    const etroit = bloc.lignes[0]?.length <= 3 && bloc.lignes.length >= 6
    if (etroit) {
      const milieu = Math.ceil(bloc.lignes.length / 2)
      const moitie = (lignes) =>
        `<table class="tableau">${entete}<tbody>${lignes
          .map((ligne) => `<tr>${ligne.map((v) => `<td>${caseHtml(v)}</td>`).join('')}</tr>`)
          .join('')}</tbody></table>`
      return `${intitule}<div class="tableaux-cote">${moitie(bloc.lignes.slice(0, milieu))}${moitie(
        bloc.lignes.slice(milieu),
      )}</div>`
    }
    return `${intitule}<table class="tableau">${entete}<tbody>${corps}</tbody></table>`
  }

  if (bloc.type === 'calculs') {
    const cases = bloc.operations
      .map((operation) => `<div class="calcul">${echapper(operation)}<span class="reponse"></span></div>`)
      .join('')
    // Les énoncés longs (« 5 + 5 + 5 + 5 + 5 = », « De 85 à 100 : ») ne tiennent
    // pas sur trois colonnes : on passe à deux pour ce bloc.
    const long = bloc.operations.some((operation) => operation.length > 12)
    return `${intitule}<div class="calculs${long ? ' large' : ''}">${cases}</div>`
  }

  if (bloc.type === 'texte') {
    // Un énoncé court porte déjà ses pointillés (« sept = …… ») : lui ajouter une
    // ligne d'écriture gaspille un tiers de la feuille. On les met alors sur deux
    // colonnes, sans ligne. Les vrais problèmes gardent leur ligne pour la réponse.
    const courts = bloc.enonces.every((e) => e.length <= 30)
    const items = bloc.enonces
      .map((e) => `<li>${echapper(e)}${courts ? '' : '<span class="ligne-ecriture"></span>'}</li>`)
      .join('')
    return `${intitule}<ol class="enonces${courts ? ' colonnes' : ''}">${items}</ol>`
  }

  return intitule
}

/**
 * Le niveau en étoiles, imprimé en haut de la feuille.
 * Une fiche sortie du classeur doit dire elle-même sa difficulté.
 */
function niveauHtml(niveau) {
  if (!niveau) return ''
  const etoiles = [1, 2, 3].map((n) => (n <= niveau ? '★' : '☆')).join('')
  return `<span class="niveau"><span class="etoiles">${etoiles}</span> ${echapper(
    NOMS_NIVEAUX[niveau] ?? '',
  )}</span>`
}

function pageHtml(page, competence, numero, total) {
  const blocs = (page.blocs ?? []).map((bloc) => `<section class="bloc">${blocHtml(bloc)}</section>`).join('')
  return `
    <article class="feuille">
      <header class="entete">
        <div class="identite">
          <span>Nom&nbsp;: <span class="pointilles"></span></span>
          <span>Date&nbsp;: <span class="pointilles court"></span></span>
        </div>
        <div class="titre-ligne">
          <h1>${echapper(page.titre)}</h1>
          ${niveauHtml(page.niveau)}
        </div>
        <p class="sujet">${echapper(competence.nom)}${total > 1 ? ` — fiche ${numero} sur ${total}` : ''}</p>
        <p class="consigne">${echapper(page.consigne)}</p>
      </header>
      ${blocs}
      <footer class="pied">Les Aventures de Goblet</footer>
    </article>`
}

// Mise en page A4. Les pages portent maintenant 20 à 32 exercices : les tailles
// et les marges sont serrées pour que tout tienne sur une seule feuille, tout en
// gardant des caractères lisibles et de vraies cases à remplir au crayon.
const STYLE = `
  @page { size: A4; margin: 11mm 12mm 9mm; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: Nunito, "Segoe UI", system-ui, sans-serif;
    font-weight: 700;
    color: #000;
    background: #fff;
  }
  .feuille { page-break-after: always; }
  .feuille:last-child { page-break-after: auto; }

  .entete { border-bottom: 2.5px solid #000; padding-bottom: 3.5mm; margin-bottom: 4.5mm; }
  .identite { display: flex; justify-content: space-between; font-size: 10.5pt; margin-bottom: 3mm; }
  .pointilles { display: inline-block; width: 52mm; border-bottom: 1.5px dotted #000; }
  .pointilles.court { width: 30mm; }
  .titre-ligne { display: flex; align-items: baseline; justify-content: space-between; gap: 6mm; }
  h1 { font-size: 18pt; font-weight: 900; margin: 0 0 0.5mm; }
  /* Le niveau en étoiles, encadré, pour se repérer dans un classeur */
  .niveau {
    flex: none; font-size: 9.5pt; font-weight: 900; white-space: nowrap;
    border: 1.5px solid #000; border-radius: 2mm; padding: 0.8mm 2.5mm;
  }
  .etoiles { letter-spacing: 0.4mm; }
  .sujet { font-size: 9.5pt; margin: 0 0 1.5mm; color: #444; }
  .consigne { font-size: 11.5pt; margin: 0; }

  .bloc { margin-bottom: 5mm; page-break-inside: avoid; }
  .bloc:last-of-type { margin-bottom: 0; }
  .intitule { font-size: 11.5pt; font-weight: 900; margin: 0 0 2.5mm; }

  /* Suites de nombres : une case par nombre, les trous à remplir */
  .suites { display: flex; flex-direction: column; gap: 3mm; }
  .suite { display: flex; align-items: center; gap: 1mm; font-size: 13pt; font-weight: 900; }
  .valeur { min-width: 10mm; text-align: center; }
  .trou {
    display: inline-block; min-width: 10mm; height: 8mm;
    border: 2px solid #000; border-radius: 1.5mm;
  }
  .fleche { font-size: 9pt; color: #777; }

  /* Tableaux (dizaines/unités, encadrer, tables) */
  .tableau { border-collapse: collapse; font-size: 12.5pt; font-weight: 900; }
  .tableau th {
    font-size: 9.5pt; font-weight: 700; text-align: left;
    padding: 1mm 2.5mm; border-bottom: 2px solid #000;
  }
  .tableau td { padding: 1.2mm 2.5mm; }
  /* Deux tableaux étroits côte à côte, pour ne pas étirer la feuille */
  .tableaux-cote { display: flex; gap: 12mm; align-items: flex-start; }

  /* Calculs : trois colonnes quand ils sont nombreux, avec la place d'écrire */
  .calculs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3.5mm 6mm; }
  .calculs.large { grid-template-columns: repeat(2, 1fr); }
  .calcul { font-size: 13pt; font-weight: 900; display: flex; align-items: flex-end; gap: 2mm; }
  .reponse { flex: 1; border-bottom: 2px solid #000; height: 6.5mm; min-width: 12mm; max-width: 22mm; }

  /* Énoncés et problèmes : une ligne pour écrire dessous */
  .enonces { font-size: 11.5pt; margin: 0; padding-left: 6mm; }
  .enonces li { margin-bottom: 3.5mm; }
  .enonces li:last-child { margin-bottom: 0; }
  /* Énoncés courts : deux colonnes, sans ligne d'écriture (ils ont leurs pointillés) */
  .enonces.colonnes { columns: 2; column-gap: 8mm; }
  .enonces.colonnes li { margin-bottom: 2.5mm; break-inside: avoid; }
  .ligne-ecriture { display: block; border-bottom: 1.5px solid #000; height: 5.5mm; margin-top: 1mm; }

  .pied { font-size: 8pt; color: #888; text-align: right; margin-top: 4mm; }

  @media screen {
    body { background: #eee; padding: 10mm; }
    .feuille {
      background: #fff; padding: 11mm 12mm; margin: 0 auto 8mm;
      width: 210mm; min-height: 297mm;
      box-shadow: 0 2px 8px rgba(0,0,0,0.2);
    }
  }
`

/**
 * Ouvre la fenêtre d'impression pour une ou plusieurs fiches.
 *
 * @param {object} config
 * @param {{ id: string, nom: string }} config.competence
 * @param {object[]} config.pages pages de fiches à imprimer
 * @param {Window} [config.fenetre] injectable pour les tests
 * @returns {boolean} faux si le navigateur a bloqué la fenêtre
 */
export function imprimerFiches({ competence, pages, fenetre = window }) {
  const feuilles = (pages ?? []).filter(Boolean)
  if (feuilles.length === 0) return false

  const titre = `Goblet — ${competence.nom}`
  const corps = feuilles.map((page, i) => pageHtml(page, competence, i + 1, feuilles.length)).join('')

  const html = `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <title>${echapper(titre)}</title>
  <style>${STYLE}</style>
</head>
<body>${corps}</body>
</html>`

  const onglet = fenetre.open('', '_blank')
  if (!onglet) return false

  onglet.document.open()
  onglet.document.write(html)
  onglet.document.close()

  // On attend le rendu : imprimer trop tôt sort une page vide sur certains navigateurs.
  const lancer = () => {
    onglet.focus()
    onglet.print()
  }
  if (onglet.document.readyState === 'complete') lancer()
  else onglet.addEventListener('load', lancer, { once: true })

  return true
}
