import { describe, it, expect } from 'vitest'
import { listeCompetences, genererQuestion, competences } from './index.js'

describe('générateurs français — invariants sur 2000 tirages par compétence et difficulté', () => {
  for (const competence of listeCompetences) {
    for (let difficulte = 1; difficulte <= 5; difficulte += 1) {
      it(`${competence.id} · difficulté ${difficulte}`, () => {
        for (let i = 0; i < 2000; i += 1) {
          const q = genererQuestion(competence.id, difficulte)

          expect(q.competence).toBe(competence.id)
          expect(q.difficulte).toBe(difficulte)
          // Toute la matière Français démarre en QCM uniquement.
          expect(q.saisie).toBe('qcm')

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

          // Le QCM contient toujours la bonne réponse, sans doublon, au moins 2 choix
          // (certaines questions d'orthographe sont du vrai/faux à 2 options).
          expect(Array.isArray(q.choix)).toBe(true)
          expect(q.choix.length).toBeGreaterThanOrEqual(2)
          expect(q.choix).toContain(q.reponse)
          expect(new Set(q.choix).size).toBe(q.choix.length)

          // L'affichage est cohérent avec les types gérés par Affichage.jsx.
          expect(q.affichage).toBeTruthy()
          expect(['mot', 'texte']).toContain(q.affichage.type)
          if (q.affichage.type === 'texte') {
            expect(Array.isArray(q.affichage.lignes)).toBe(true)
            expect(q.affichage.lignes.length).toBeGreaterThan(0)
          }
        }
      })
    }
  }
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
