// Propositions affichées au tableau noir de la classe : calculs variés et
// petits mots d'encouragement. La joueuse en choisit une depuis l'écran Classe ;
// par défaut (aucun choix fait), le calcul du jour reste affiché (voir Classe.jsx).

export const PROPOSITIONS_TABLEAU = [
  { id: 'calcul-dizaines', type: 'calcul', ligne1: '62 = 60 + 2', ligne2: '6 dizaines et 2 unités' },
  { id: 'calcul-bonds-2', type: 'calcul', ligne1: '2, 4, 6, 8…', ligne2: 'compter de 2 en 2' },
  { id: 'calcul-bonds-5', type: 'calcul', ligne1: '5, 10, 15, 20…', ligne2: 'compter de 5 en 5' },
  { id: 'calcul-bonds-10', type: 'calcul', ligne1: '10, 20, 30, 40…', ligne2: 'compter de 10 en 10' },
  { id: 'calcul-addition', type: 'calcul', ligne1: '34 + 15 = 49', ligne2: 'une addition posée' },
  { id: 'calcul-soustraction', type: 'calcul', ligne1: '48 − 13 = 35', ligne2: 'une soustraction posée' },
  { id: 'mot-bravo', type: 'mot', ligne1: 'Bravo !', ligne2: 'continue comme ça' },
  { id: 'mot-courage', type: 'mot', ligne1: 'Courage', ligne2: 'tu y arrives presque' },
  { id: 'mot-super', type: 'mot', ligne1: 'Super travail', ligne2: 'quelle championne' },
  { id: 'mot-fiere', type: 'mot', ligne1: 'Je suis fière de toi', ligne2: '' },
]

/** Proposition par défaut (recalculée chaque jour) quand aucune n'a été choisie. */
export function calculDuJour() {
  const jour = Math.floor(Date.now() / 86400000)
  const n = 21 + (jour % 78) // de 21 à 98, jamais une dizaine ronde
  const d = Math.floor(n / 10)
  const u = n % 10
  if (u === 0) return { ligne1: `${n} = ${n - 5} + 5`, ligne2: `${d} dizaines` }
  return {
    ligne1: `${n} = ${d * 10} + ${u}`,
    ligne2: `${d} dizaine${d > 1 ? 's' : ''} et ${u} unité${u > 1 ? 's' : ''}`,
  }
}

/** Proposition par son identifiant. */
export function propositionParId(id) {
  return PROPOSITIONS_TABLEAU.find((p) => p.id === id) ?? null
}
