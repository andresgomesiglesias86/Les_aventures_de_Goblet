import { describe, it, expect } from 'vitest'
import { listeCompetences, genererQuestion, competences } from './index.js'

const SAISIES = ['pave', 'qcm', 'rangement', 'droite', 'selection']

describe('générateurs maths — invariants sur 2000 tirages par compétence et difficulté', () => {
  for (const competence of listeCompetences) {
    for (let difficulte = 1; difficulte <= 5; difficulte += 1) {
      it(`${competence.id} · difficulté ${difficulte}`, () => {
        for (let i = 0; i < 2000; i += 1) {
          const q = genererQuestion(competence.id, difficulte, { huitante: true })

          expect(q.competence).toBe(competence.id)
          expect(q.difficulte).toBe(difficulte)
          expect(SAISIES).toContain(q.saisie)

          // Textes présents et non vides.
          expect(typeof q.consigne).toBe('string')
          expect(q.consigne.length).toBeGreaterThan(0)
          expect(typeof q.indice).toBe('string')
          expect(q.indice.length).toBeGreaterThan(0)
          expect(typeof q.explication).toBe('string')
          expect(q.explication.length).toBeGreaterThan(0)

          // Jamais de NaN / undefined qui fuite dans un texte affiché.
          for (const champ of ['consigne', 'indice', 'explication']) {
            expect(q[champ]).not.toContain('NaN')
            expect(q[champ]).not.toContain('undefined')
            expect(q[champ]).not.toContain('Infinity')
          }

          // La réponse est exploitable selon le type de saisie.
          if (q.saisie === 'pave') {
            expect(Number.isInteger(q.reponse)).toBe(true)
            expect(q.reponse).toBeGreaterThanOrEqual(0)
            expect(q.reponse).toBeLessThanOrEqual(100)
          } else if (q.saisie === 'qcm') {
            expect(Array.isArray(q.choix)).toBe(true)
            expect(q.choix.length).toBeGreaterThanOrEqual(3)
            expect(q.choix).toContain(q.reponse)
            expect(new Set(q.choix).size).toBe(q.choix.length) // pas de doublon
          } else if (q.saisie === 'rangement') {
            expect(Array.isArray(q.reponse)).toBe(true)
            expect(q.affichage.nombres.length).toBe(q.reponse.length)
            expect([...q.affichage.nombres].sort()).toEqual([...q.reponse].sort())
          } else if (q.saisie === 'selection') {
            expect(Array.isArray(q.reponse)).toBe(true)
            expect(q.reponse.length).toBeGreaterThan(0)
            for (const v of q.reponse) expect(q.choix).toContain(v)
            expect(new Set(q.choix).size).toBe(q.choix.length)
          } else if (q.saisie === 'droite') {
            expect(Number.isInteger(q.reponse)).toBe(true)
            expect(q.reponse).toBeGreaterThan(q.affichage.debut)
            expect(q.reponse).toBeLessThan(q.affichage.fin)
          }

          // L'affichage est cohérent.
          expect(q.affichage).toBeTruthy()
          if (q.affichage.type === 'suite') {
            expect(q.affichage.cases.filter((c) => c === null).length).toBe(1)
          }
          if (q.affichage.type === 'blocs') {
            expect(q.affichage.dizaines * 10 + q.affichage.unites).toBe(q.reponse)
            expect(q.affichage.unites).toBeLessThan(10)
          }
          if (q.affichage.type === 'calcul') {
            const { gauche, operateur, droite } = q.affichage
            const attendu = operateur === '+' ? gauche + droite : gauche - droite
            expect(attendu).toBe(q.reponse)
            expect(gauche).toBeLessThanOrEqual(100)
            expect(droite).toBeGreaterThan(0)
          }
          if (q.affichage.type === 'comparaison') {
            const { gauche, droite } = q.affichage
            const attendu = gauche < droite ? '<' : gauche > droite ? '>' : '='
            expect(q.reponse).toBe(attendu)
          }
          if (q.affichage.type === 'intercaler') {
            expect(q.reponse).toBeGreaterThan(q.affichage.gauche)
            expect(q.reponse).toBeLessThan(q.affichage.droite)
          }
        }
      })
    }
  }
})

describe('bonds — respecte toujours le pas annoncé', () => {
  it('la suite avance bien du pas indiqué', () => {
    for (const pasVoulu of [2, 5, 10]) {
      for (let difficulte = 1; difficulte <= 5; difficulte += 1) {
        for (let i = 0; i < 200; i += 1) {
          const q = genererQuestion(`bonds-${pasVoulu}`, difficulte)
          const { cases, pas } = q.affichage
          // La compétence impose son pas : « de 5 en 5 » ne sort jamais un bond de 10.
          expect(pas).toBe(pasVoulu)
          // `bonds` avance, `bondsArriere` recule : seul l'écart absolu entre
          // cases voisines est garanti égal au pas annoncé.
          const complete = cases.map((c) => (c === null ? q.reponse : c))
          for (let k = 1; k < complete.length; k += 1) {
            expect(Math.abs(complete[k] - complete[k - 1])).toBe(pas)
          }
          expect(complete.every((v) => v >= 0 && v <= 100)).toBe(true)
        }
      }
    }
  })
})

describe('calcul — l’opération suit la compétence', () => {
  it('addition ne produit que des +, soustraction que des −', () => {
    for (let difficulte = 1; difficulte <= 5; difficulte += 1) {
      for (let i = 0; i < 200; i += 1) {
        expect(genererQuestion('addition', difficulte).affichage.operateur).toBe('+')
        expect(genererQuestion('soustraction', difficulte).affichage.operateur).toBe('−')
      }
    }
  })
})

describe('calcul — domaines de nombres', () => {
  it('l’addition ne dépasse jamais 99', () => {
    for (let difficulte = 1; difficulte <= 5; difficulte += 1) {
      for (let i = 0; i < 3000; i += 1) {
        const q = genererQuestion('addition', difficulte)
        const { gauche, droite } = q.affichage
        expect(q.reponse).toBeLessThanOrEqual(99)
        expect(gauche + droite).toBe(q.reponse)
        // Les deux termes restent eux aussi dans le domaine.
        expect(gauche).toBeLessThanOrEqual(99)
        expect(droite).toBeLessThanOrEqual(99)
      }
    }
  })

  it('la soustraction reste dans les nombres jusqu’à 20', () => {
    for (let difficulte = 1; difficulte <= 5; difficulte += 1) {
      for (let i = 0; i < 3000; i += 1) {
        const q = genererQuestion('soustraction', difficulte)
        const { gauche, droite } = q.affichage
        // Le plus grand nombre en jeu est le total dont on retire quelque chose.
        expect(gauche).toBeLessThanOrEqual(20)
        expect(droite).toBeLessThanOrEqual(20)
        expect(gauche - droite).toBe(q.reponse)
        // Jamais de résultat négatif : on reste dans les entiers naturels.
        expect(q.reponse).toBeGreaterThanOrEqual(0)
        expect(q.reponse).toBeLessThanOrEqual(20)
      }
    }
  })

  it('l’addition va bien jusqu’aux grands nombres aux difficultés hautes', () => {
    // Garde-fou inverse : le plafond à 99 ne doit pas écraser la progression.
    let maxVu = 0
    for (let i = 0; i < 5000; i += 1) {
      maxVu = Math.max(maxVu, genererQuestion('addition', 5).reponse)
    }
    expect(maxVu).toBeGreaterThan(80)
  })
})

describe('comparaison — produit bien les trois signes', () => {
  it('<, > et = apparaissent tous', () => {
    const vus = new Set()
    for (let i = 0; i < 3000; i += 1) {
      const q = genererQuestion('comparaison', 4)
      if (q.affichage.type === 'comparaison') vus.add(q.reponse)
    }
    expect(vus.has('<')).toBe(true)
    expect(vus.has('>')).toBe(true)
    expect(vus.has('=')).toBe(true)
  })
})

describe('mot-nombre — utilise bien le réglage de 80', () => {
  it('propose « huitante » par défaut et « quatre-vingts » si demandé', () => {
    let vuHuitante = false
    let vuQuatreVingts = false
    for (let i = 0; i < 4000; i += 1) {
      const a = genererQuestion('mot-nombre', 5, { huitante: true })
      if (JSON.stringify(a).includes('huitante')) vuHuitante = true
      const b = genererQuestion('mot-nombre', 5, { huitante: false })
      if (JSON.stringify(b).includes('quatre-vingt')) vuQuatreVingts = true
    }
    expect(vuHuitante).toBe(true)
    expect(vuQuatreVingts).toBe(true)
  })

  it('n’emploie jamais soixante-dix ni quatre-vingt-dix en mode romand', () => {
    for (let i = 0; i < 4000; i += 1) {
      const texte = JSON.stringify(genererQuestion('mot-nombre', 5, { huitante: true }))
      expect(texte).not.toContain('soixante-dix')
      expect(texte).not.toContain('quatre-vingt-dix')
    }
  })
})

describe('catalogue', () => {
  it('chaque compétence a au moins un générateur et des libellés', () => {
    for (const c of Object.values(competences)) {
      expect(c.generateurs.length).toBeGreaterThan(0)
      expect(c.nom).toBeTruthy()
      expect(c.description).toBeTruthy()
    }
  })
})
