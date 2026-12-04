import { describe, it, expect } from 'vitest'
import { creerSession, repondre, avancer, verifier, bilan, autoriseIndice } from './session.js'

const Q = (reponse = 42, extra = {}) => ({
  competence: 'suite-numerique',
  difficulte: 2,
  reponse,
  saisie: 'pave',
  ...extra,
})

describe('verifier', () => {
  it('accepte le nombre, quelle que soit la forme (texte du pavé)', () => {
    expect(verifier(Q(42), 42)).toBe(true)
    expect(verifier(Q(42), '42')).toBe(true)
    expect(verifier(Q(42), 43)).toBe(false)
  })
  it('compare les QCM en texte', () => {
    expect(verifier(Q('septante-trois'), 'septante-trois')).toBe(true)
    expect(verifier(Q('<'), '>')).toBe(false)
  })
  it('compare les rangements dans l’ordre', () => {
    expect(verifier(Q([3, 7, 12]), [3, 7, 12])).toBe(true)
    expect(verifier(Q([3, 7, 12]), [7, 3, 12])).toBe(false)
    expect(verifier(Q([3, 7, 12]), [3, 7])).toBe(false)
  })
  it('refuse une réponse vide', () => {
    expect(verifier(Q(42), '')).toBe(false)
    expect(verifier(Q(42), null)).toBe(false)
  })
})

describe('score et combo', () => {
  it('bonne réponse du 1er coup : 100 points, 1 pièce, combo qui monte', () => {
    const s = creerSession({ mode: 'aventure', nombreQuestions: 6 })
    const r = repondre(s, Q(42), 42)
    expect(r.correcte).toBe(true)
    expect(r.statut).toBe('premier')
    expect(r.points).toBe(100)
    expect(r.pieces).toBe(1)
    expect(r.session.combo).toBe(2)
    expect(r.questionTerminee).toBe(true)
  })

  it('le combo plafonne à ×3 et multiplie bien le score', () => {
    let s = creerSession({ mode: 'aventure', nombreQuestions: 6 })
    const points = []
    for (let i = 0; i < 5; i += 1) {
      const r = repondre(s, Q(42), 42)
      points.push(r.points)
      s = avancer(r.session)
    }
    expect(points).toEqual([100, 200, 300, 300, 300])
    expect(s.score).toBe(1200)
  })

  it('une erreur remet le combo à ×1 sans retirer de pièces', () => {
    let s = creerSession({ mode: 'aventure', nombreQuestions: 6 })
    s = repondre(s, Q(42), 42).session
    s = avancer(s)
    expect(s.combo).toBe(2)
    const piecesAvant = s.pieces

    const faux = repondre(s, Q(42), 7)
    expect(faux.correcte).toBe(false)
    expect(faux.montreIndice).toBe(false) // l'indice n'arrive qu'à la 3e faute
    expect(faux.session.combo).toBe(1)
    expect(faux.session.pieces).toBe(piecesAvant) // jamais de perte
    expect(faux.questionTerminee).toBe(false) // on peut réessayer
  })

  it('réponse juste au 2e essai : 25 points × combo remis à 1, pas de pièce', () => {
    const s = creerSession({ mode: 'aventure', nombreQuestions: 6 })
    const apresErreur = repondre(s, Q(42), 7).session
    const r = repondre(apresErreur, Q(42), 42)
    expect(r.statut).toBe('deuxieme') // pas encore d'indice affiché à ce stade
    expect(r.points).toBe(50)
    expect(r.pieces).toBe(0)
    expect(r.session.combo).toBe(1)
  })
})

describe('jamais punitif', () => {
  it('une 1re erreur ne montre pas encore l’indice, mais permet de réessayer', () => {
    const s = creerSession({ mode: 'aventure', nombreQuestions: 6 })
    const r = repondre(s, Q(42), 1)
    expect(r.montreIndice).toBe(false)
    expect(r.session.indiceAffiche).toBe(false)
    expect(r.session.essais).toBe(1)
  })

  it('l’indice n’apparaît qu’à la 3e faute sur la même question', () => {
    const s = creerSession({ mode: 'aventure', nombreQuestions: 6 })
    const premiere = repondre(s, Q(42), 1)
    expect(premiere.montreIndice).toBe(false)
    const deuxieme = repondre(premiere.session, Q(42), 2)
    expect(deuxieme.montreIndice).toBe(true)
    expect(deuxieme.session.essais).toBe(2)
    const troisieme = repondre(deuxieme.session, Q(42), 3)
    expect(troisieme.statut).toBe('ratee')
    expect(troisieme.questionTerminee).toBe(true)
  })

  it('aucune réponse ne fait baisser le score ni les pièces', () => {
    let s = creerSession({ mode: 'aventure', nombreQuestions: 6 })
    for (let i = 0; i < 10; i += 1) {
      const r = repondre(s, Q(42), 999)
      expect(r.session.score).toBeGreaterThanOrEqual(s.score)
      expect(r.session.pieces).toBeGreaterThanOrEqual(s.pieces)
      s = r.questionTerminee ? avancer(r.session) : r.session
    }
  })
})

describe('test blanc', () => {
  it('n’affiche pas d’indice et clôt la question au premier essai', () => {
    const s = creerSession({ mode: 'test-blanc', nombreQuestions: 8 })
    expect(autoriseIndice(s)).toBe(false)
    const r = repondre(s, Q(42), 7)
    expect(r.montreIndice).toBe(false)
    expect(r.statut).toBe('ratee')
    expect(r.questionTerminee).toBe(true)
  })
})

describe('défi', () => {
  it('n’affiche pas d’indice et clôt la question au premier essai, pour l’aller comme pour le retour', () => {
    const aller = creerSession({ mode: 'defi-aller', nombreQuestions: 3 })
    expect(autoriseIndice(aller)).toBe(false)
    const rAller = repondre(aller, Q(42), 7)
    expect(rAller.montreIndice).toBe(false)
    expect(rAller.statut).toBe('ratee')
    expect(rAller.questionTerminee).toBe(true)

    const retour = creerSession({ mode: 'defi-retour', nombreQuestions: 3 })
    expect(autoriseIndice(retour)).toBe(false)
    const rRetour = repondre(retour, Q(42), 7)
    expect(rRetour.montreIndice).toBe(false)
    expect(rRetour.statut).toBe('ratee')
    expect(rRetour.questionTerminee).toBe(true)
  })
})

describe('avancer et fin de session', () => {
  it('marque la session terminée après la dernière question', () => {
    let s = creerSession({ mode: 'aventure', nombreQuestions: 3 })
    for (let i = 0; i < 3; i += 1) {
      s = avancer(repondre(s, Q(42), 42).session)
    }
    expect(s.terminee).toBe(true)
    expect(s.index).toBe(3)
  })

  it('ignore les réponses après la fin', () => {
    let s = creerSession({ mode: 'aventure', nombreQuestions: 1 })
    s = avancer(repondre(s, Q(42), 42).session)
    const apres = repondre(s, Q(42), 42)
    expect(apres.session.score).toBe(s.score)
  })
})

describe('bilan', () => {
  it('calcule la médaille et le détail par compétence', () => {
    let s = creerSession({ mode: 'aventure', nombreQuestions: 6 })
    for (let i = 0; i < 6; i += 1) {
      s = avancer(repondre(s, Q(42, { competence: i < 3 ? 'bonds-5' : 'addition' }), 42).session)
    }
    const b = bilan(s)
    expect(b.score).toBe(1500)
    expect(b.scoreMax).toBe(1500)
    expect(b.medaille).toBe('or')
    expect(b.pieces).toBe(6)
    expect(b.premierCoup).toBe(6)
    expect(b.parCompetence['bonds-5']).toEqual({ posees: 3, reussies: 3, premierCoup: 3 })
    expect(b.parCompetence.addition.posees).toBe(3)
  })

  it('l’exercice ne donne pas de médaille', () => {
    let s = creerSession({ mode: 'exercice', nombreQuestions: 2 })
    s = avancer(repondre(s, Q(42), 42).session)
    s = avancer(repondre(s, Q(42), 42).session)
    expect(bilan(s).medaille).toBe(null)
    expect(bilan(s).pieces).toBe(2)
  })
})
