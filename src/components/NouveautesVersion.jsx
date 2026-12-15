import { Modale } from './Ui.jsx'
import { TuileExerciceJournalier, Parent, Eclair, BulleEncouragement, Etoile, TuileDevoir } from './Icones.jsx'

// Change cette valeur à chaque fois que la liste ci-dessous doit réapparaître
// (nouvelles nouveautés à annoncer) : comparée à ce qui est stocké en local,
// indépendamment de la version git/build affichée en pied de page.
const VERSION_NOUVEAUTES = '2026-12-12-questions-neuves'
const CLE_VUE = 'goblet-nouveautes-vues'

/** La dernière liste de nouveautés a-t-elle déjà été montrée sur cet appareil ? */
export function nouveautesDejaVues() {
  return window.localStorage.getItem(CLE_VUE) === VERSION_NOUVEAUTES
}

/** Marque la liste actuelle comme vue : ne réapparaîtra plus tant qu'elle ne change pas. */
export function marquerNouveautesVues() {
  window.localStorage.setItem(CLE_VUE, VERSION_NOUVEAUTES)
}

const NOUVEAUTES = [
  {
    icone: <Etoile taille={32} />,
    titre: 'Des questions toutes neuves à chaque partie',
    texte:
      'Chaque fois que tu joues, Goblet invente de nouvelles questions, jamais deux fois la même. Et il y a de nouvelles petites histoires à lire et de nouveaux verbes à conjuguer !',
  },
  {
    icone: <TuileDevoir taille={44} />,
    titre: 'Un test de lecture en français',
    texte: 'Un nouveau test arrive le 18 décembre : lis des phrases et des petits textes, puis réponds aux questions. Entraîne-toi avec le test blanc !',
  },
  {
    icone: <Etoile taille={32} />,
    titre: 'De nouveaux exercices',
    texte:
      'Compte les bonhommes de neige, écoute et écris les nombres dictés, complète les bandes numériques et touche les nombres qui se trouvent entre deux autres.',
  },
  {
    icone: <TuileExerciceJournalier taille={44} />,
    titre: 'Exercice journalier',
    texte: 'Chaque jour, 5 questions rien que pour toi. Réussis-les toutes du premier coup pour gagner un cœur !',
  },
  {
    icone: <Parent taille={36} />,
    titre: 'Ton prénom te suit partout',
    texte:
      'Au démarrage, écris ton prénom et ton nom : Goblet retrouve ta partie si tu changes d’appareil, ou t’en prépare une toute neuve.',
  },
  {
    icone: <Eclair taille={36} />,
    titre: 'Défie un copain de classe',
    texte:
      'Choisis un camarade et lance-lui un défi de 3 questions. Celui qui a le meilleur score gagne un cœur !',
  },
  {
    icone: <BulleEncouragement taille={36} />,
    titre: 'Envoie un encouragement',
    texte: 'Un petit message gratuit pour dire bravo ou donner du courage à un copain de classe.',
  },
  {
    icone: <Etoile taille={32} />,
    titre: 'Ton niveau grandit avec toi',
    texte: 'Chaque bonne réponse te fait progresser vers le niveau suivant, affiché en haut de l’accueil.',
  },
  {
    icone: <TuileDevoir taille={44} />,
    titre: 'Tests sans fin, à ton rythme',
    texte:
      'Dans l’entraînement, les questions recommencent en boucle : tu t’arrêtes quand tu veux avec la croix, et tu gagnes toujours des pièces.',
  },
]

/**
 * Pop-up « Quoi de neuf » : affiché une seule fois par appareil après une mise
 * à jour qui ajoute des nouveautés notables (voir `VERSION_NOUVEAUTES` et
 * `App.jsx`, qui ne le monte que si `nouveautesDejaVues()` est faux).
 */
export default function NouveautesVersion({ onFermer }) {
  return (
    <Modale ouverte titre="Quoi de neuf ?" onFermer={onFermer} libelleFermer="Fermer les nouveautés">
      <div className="flex flex-col gap-4">
        {NOUVEAUTES.map((item) => (
          <div key={item.titre} className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white">
              {item.icone}
            </div>
            <div className="flex-1">
              <p className="text-[16px] font-black leading-tight text-encre">{item.titre}</p>
              <p className="mt-0.5 text-[13.5px] font-extrabold leading-snug text-doux">{item.texte}</p>
            </div>
          </div>
        ))}

        <button type="button" onClick={onFermer} className="bouton bouton-principal mt-1 w-full">
          Super, j’ai compris !
        </button>
      </div>
    </Modale>
  )
}
