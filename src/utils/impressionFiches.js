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
    return `${intitule}<table class="tableau">${entete}<tbody>${corps}</tbody></table>`
  }

  if (bloc.type === 'calculs') {
    const cases = bloc.operations
      .map((operation) => `<div class="calcul">${echapper(operation)}<span class="reponse"></span></div>`)
      .join('')
    return `${intitule}<div class="calculs">${cases}</div>`
  }

  if (bloc.type === 'texte') {
    const items = bloc.enonces.map((e) => `<li>${echapper(e)}<span class="ligne-ecriture"></span></li>`).join('')
    return `${intitule}<ol class="enonces">${items}</ol>`
  }

  return intitule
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
        <h1>${echapper(page.titre)}</h1>
        <p class="sujet">${echapper(competence.nom)}${total > 1 ? ` — fiche ${numero} sur ${total}` : ''}</p>
        <p class="consigne">${echapper(page.consigne)}</p>
      </header>
      ${blocs}
      <footer class="pied">Les Aventures de Globlet</footer>
    </article>`
}

const STYLE = `
  @page { size: A4; margin: 14mm 14mm 12mm; }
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
  .entete { border-bottom: 2.5px solid #000; padding-bottom: 6mm; margin-bottom: 7mm; }
  .identite { display: flex; justify-content: space-between; font-size: 12pt; margin-bottom: 5mm; }
  .pointilles { display: inline-block; width: 55mm; border-bottom: 1.5px dotted #000; }
  .pointilles.court { width: 32mm; }
  h1 { font-size: 22pt; font-weight: 900; margin: 0 0 1mm; }
  .sujet { font-size: 11pt; margin: 0 0 3mm; color: #444; }
  .consigne { font-size: 13pt; margin: 0; }
  .bloc { margin-bottom: 8mm; page-break-inside: avoid; }
  .intitule { font-size: 13pt; font-weight: 900; margin: 0 0 4mm; }

  /* Suites de nombres : une case par nombre, les trous à remplir */
  .suites { display: flex; flex-direction: column; gap: 5mm; }
  .suite { display: flex; align-items: center; gap: 1.5mm; font-size: 16pt; font-weight: 900; }
  .valeur { min-width: 13mm; text-align: center; }
  .trou {
    display: inline-block; min-width: 13mm; height: 10mm;
    border: 2px solid #000; border-radius: 2mm;
  }
  .fleche { font-size: 11pt; color: #777; }

  /* Tableaux (dizaines/unités, encadrer, tables) */
  .tableau { border-collapse: collapse; font-size: 15pt; font-weight: 900; }
  .tableau th {
    font-size: 11pt; font-weight: 700; text-align: left;
    padding: 2mm 3mm; border-bottom: 2px solid #000;
  }
  .tableau td { padding: 2mm 3mm; }

  /* Calculs : deux colonnes, avec la place pour écrire la réponse */
  .calculs { display: grid; grid-template-columns: 1fr 1fr; gap: 5mm 10mm; }
  .calcul { font-size: 16pt; font-weight: 900; display: flex; align-items: flex-end; gap: 3mm; }
  .reponse { flex: 1; border-bottom: 2px solid #000; height: 8mm; max-width: 30mm; }

  /* Énoncés et problèmes : une ligne pour écrire dessous */
  .enonces { font-size: 13.5pt; margin: 0; padding-left: 7mm; }
  .enonces li { margin-bottom: 6mm; }
  .ligne-ecriture { display: block; border-bottom: 1.5px solid #000; height: 7mm; margin-top: 2mm; }

  .pied { font-size: 9pt; color: #888; text-align: right; margin-top: 6mm; }

  @media screen {
    body { background: #eee; padding: 10mm; }
    .feuille { background: #fff; padding: 14mm; margin: 0 auto 8mm; max-width: 210mm; box-shadow: 0 2px 8px rgba(0,0,0,0.2); }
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

  const titre = `Globlet — ${competence.nom}`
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
