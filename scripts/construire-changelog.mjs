// Construit `src/data/changelog.json` à partir des tags et messages de commit git.
//
//   npm run changelog
//
// Chaque tag annoté (v1.0.0, v1.1.0…) devient une entrée de changelog, avec la liste
// des messages de commit qui lui sont rattachés (ceux entre ce tag et le précédent).
// Les commits après le dernier tag forment une entrée « en cours » tant qu'aucun tag
// n'a encore été posé dessus (utile en local avant un push qui déclenchera le bump CI).
//
// Pourquoi un script plutôt qu'un fichier tenu à la main : l'historique git est déjà la
// source de vérité (voir CLAUDE.md, section Style/Devoir — les commits sont en français
// et décrivent déjà ce qui a changé). Le JSON produit reste statique et lu par l'app au
// runtime : aucune dépendance à git une fois le build fait.

import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const racine = dirname(dirname(fileURLToPath(import.meta.url)))
const cheminSortie = join(racine, 'src', 'data', 'changelog.json')

function git(args) {
  return execFileSync('git', args, { cwd: racine, encoding: 'utf8' }).trim()
}

function dateFr(isoDate) {
  const [annee, mois, jour] = isoDate.split('-')
  return `${jour}.${mois}.${annee}`
}

// Tags annotés, du plus récent au plus ancien, avec leur date et le commit visé.
// `for-each-ref` trié par date de création décroissante.
const lignesTags = git([
  'for-each-ref',
  'refs/tags',
  '--sort=-creatordate',
  '--format=%(refname:short)|%(creatordate:short)|%(objectname)',
])
  .split('\n')
  .filter(Boolean)

const versions = []

for (let i = 0; i < lignesTags.length; i += 1) {
  const [nom, date, sha] = lignesTags[i].split('|')
  const tagPrecedent = lignesTags[i + 1]?.split('|')[0]
  const plage = tagPrecedent ? `${tagPrecedent}..${nom}` : nom
  const messages = git(['log', plage, '--reverse', '--format=%s']).split('\n').filter(Boolean)
  versions.push({ version: nom.replace(/^v/, ''), date: dateFr(date), sha, messages })
}

// Commits réalisés après le dernier tag : pas encore une version, mais on les affiche
// quand même en local (ignorés si vide, ex. juste après un tag fraîchement posé).
if (lignesTags.length > 0) {
  const dernierTag = lignesTags[0].split('|')[0]
  const messagesEnCours = git(['log', `${dernierTag}..HEAD`, '--reverse', '--format=%s'])
    .split('\n')
    .filter(Boolean)
  if (messagesEnCours.length > 0) {
    versions.unshift({ version: 'en cours', date: null, sha: git(['rev-parse', 'HEAD']), messages: messagesEnCours })
  }
}

writeFileSync(cheminSortie, JSON.stringify(versions, null, 2) + '\n')
console.log(`${versions.length} version(s) écrite(s) dans ${cheminSortie}`)
