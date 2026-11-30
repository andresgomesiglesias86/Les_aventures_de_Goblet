import { describe, it, expect, beforeEach, vi } from 'vitest'

// localStorage minimal pour les tests Node.
const memoire = new Map()
vi.stubGlobal('localStorage', {
  getItem: (c) => (memoire.has(c) ? memoire.get(c) : null),
  setItem: (c, v) => memoire.set(c, String(v)),
  removeItem: (c) => memoire.delete(c),
  clear: () => memoire.clear(),
})

const { useStore, cleNiveau, niveauDebloque, niveauEnCours, compterMedailles, compterMedaillesOr, joursRestants, devoirsTries, progressionDevoir, competencesAuProgramme, meilleureDesDeux, MATIERES } =
  await import('./store.js')
const { questionsDe, DIFFICULTES } = await import('../data/fiches.js')
const { cleQuestion } = await import('../engine/banque.js')

/** Répond juste à toute la session en cours. */
function jouerToutJuste() {
  const s = useStore.getState()
  let garde = 0
  while (useStore.getState().session && !useStore.getState().session.terminee && garde < 50) {
    const { question, repondre, continuer } = useStore.getState()
    if (!question) break
    repondre(question.reponse)
    continuer()
    garde += 1
  }
}

/** Répond faux partout (deux essais), jusqu'à la fin. */
function jouerToutFaux() {
  let garde = 0
  while (useStore.getState().session && !useStore.getState().session.terminee && garde < 80) {
    const { question, repondre, continuer } = useStore.getState()
    if (!question) break
    const faux = Array.isArray(question.reponse) ? [...question.reponse].reverse() : 'zzz'
    repondre(faux)
    repondre(faux)
    repondre(faux)
    if (useStore.getState().retour?.type === 'rate') continuer()
    garde += 1
  }
}

beforeEach(() => {
  memoire.clear()
  useStore.setState({
    donnees: { ...useStore.getState().donnees, pieces: 0, resultats: {}, maitrise: {}, erreurs: {}, objets: { possedes: [], equipes: {} }, testsBlancsTermines: [] },
    session: null,
    question: null,
    retour: null,
    resultatSession: null,
    ecran: 'accueil',
  })
})

describe('boucle de jeu — aventure', () => {
  it('un niveau parfait donne l’or, 100 pièces, et débloque le suivant', () => {
    useStore.getState().jouerNiveau('prairie', 1)
    expect(useStore.getState().ecran).toBe('question')
    expect(useStore.getState().question).toBeTruthy()
    expect(useStore.getState().session.nombreQuestions).toBe(6)

    jouerToutJuste()

    const { resultatSession, donnees } = useStore.getState()
    expect(useStore.getState().ecran).toBe('resultat')
    expect(resultatSession.medaille).toBe('or')
    expect(resultatSession.score).toBe(1500)
    // 6 questions × 5 pièces + bonus cumulés 10+20+40 = 100
    expect(resultatSession.piecesTotales).toBe(100)
    expect(donnees.pieces).toBe(100)
    expect(donnees.resultats[cleNiveau('prairie', 1)].medaille).toBe('or')
    expect(niveauDebloque(donnees, 'prairie', 2)).toBe(true)
    expect(niveauDebloque(donnees, 'prairie', 3)).toBe(false)
  })

  it('rejouer un niveau ne reverse pas le bonus de médaille', () => {
    useStore.getState().jouerNiveau('prairie', 1)
    jouerToutJuste()
    const apresPremiere = useStore.getState().donnees.pieces
    expect(apresPremiere).toBe(100)

    useStore.getState().jouerNiveau('prairie', 1)
    jouerToutJuste()
    const r = useStore.getState().resultatSession
    expect(r.piecesTotales).toBe(30) // seulement les pièces de réponses
    expect(r.nouvellesMedailles).toEqual([])
    expect(useStore.getState().donnees.pieces).toBe(130)
  })

  it('le château a 10 questions', () => {
    useStore.getState().jouerNiveau('prairie', 11)
    expect(useStore.getState().session.nombreQuestions).toBe(10)
    expect(useStore.getState().session.contexte.estChateau).toBe(true)
  })

  it('la difficulté de base monte du niveau 1 au niveau 10', () => {
    const vues = []
    for (const n of [1, 5, 10]) {
      useStore.getState().jouerNiveau('prairie', n)
      vues.push(useStore.getState().session.contexte.difficulteBase)
      useStore.getState().abandonnerSession()
    }
    expect(vues[0]).toBeLessThan(vues[2])
    expect(vues).toEqual([...vues].sort((a, b) => a - b))
  })

  it('une médaille moins bonne ne remplace pas la meilleure', () => {
    useStore.getState().jouerNiveau('prairie', 1)
    jouerToutJuste()
    expect(useStore.getState().donnees.resultats[cleNiveau('prairie', 1)].medaille).toBe('or')

    useStore.getState().jouerNiveau('prairie', 1)
    jouerToutFaux()
    const resultat = useStore.getState().donnees.resultats[cleNiveau('prairie', 1)]
    expect(resultat.medaille).toBe('or') // conservée
    expect(resultat.meilleurScore).toBe(1500) // conservé
  })
})

describe('jamais punitif', () => {
  it('une erreur montre l’indice et ne retire pas de pièces', () => {
    useStore.getState().jouerNiveau('prairie', 1)
    const { question } = useStore.getState()
    const faux = Array.isArray(question.reponse) ? [...question.reponse].reverse() : 'zzz'
    useStore.getState().repondre(faux)

    const { retour, session, donnees } = useStore.getState()
    expect(retour.type).toBe('indice')
    expect(retour.texte).toBeTruthy()
    expect(session.pieces).toBe(0)
    expect(donnees.pieces).toBe(0)
    // On peut encore répondre juste
    useStore.getState().repondre(useStore.getState().question.reponse)
    expect(useStore.getState().retour.type).toBe('juste')
  })

  it('tout rater ne donne jamais un total négatif', () => {
    useStore.getState().jouerNiveau('prairie', 1)
    jouerToutFaux()
    expect(useStore.getState().donnees.pieces).toBeGreaterThanOrEqual(0)
    expect(useStore.getState().resultatSession.score).toBeGreaterThanOrEqual(0)
  })
})

describe('difficulté adaptative', () => {
  it('monte le niveau de maîtrise après 3 bonnes réponses du 1er coup', () => {
    useStore.getState().jouerNiveau('prairie', 1)
    jouerToutJuste()
    const fiche = useStore.getState().donnees.maitrise['suite-numerique']
    expect(fiche.niveau).toBeGreaterThan(1)
    expect(fiche.reussiesPremierCoup).toBe(6)
  })

  it('les étoiles montrées ne baissent jamais', () => {
    useStore.getState().jouerNiveau('prairie', 1)
    jouerToutJuste()
    const avant = useStore.getState().donnees.maitrise['suite-numerique'].meilleurNiveau

    useStore.getState().jouerNiveau('prairie', 1)
    jouerToutFaux()
    const apres = useStore.getState().donnees.maitrise['suite-numerique']
    expect(apres.meilleurNiveau).toBe(avant)
    expect(apres.niveau).toBeLessThanOrEqual(avant)
  })

  it('enregistre les erreurs fréquentes pour le parent', () => {
    useStore.getState().jouerNiveau('prairie', 1)
    jouerToutFaux()
    const erreurs = useStore.getState().donnees.erreurs['suite-numerique']
    expect(erreurs).toBeTruthy()
    expect(Object.values(erreurs).reduce((a, b) => a + b, 0)).toBeGreaterThan(0)
  })
})

describe('exercice', () => {
  it('10 questions, des pièces, pas de médaille', () => {
    useStore.getState().demarrerExercice(['bonds-5'])
    expect(useStore.getState().session.nombreQuestions).toBe(10)
    jouerToutJuste()
    const r = useStore.getState().resultatSession
    expect(r.medaille).toBe(null)
    expect(r.piecesTotales).toBe(50)
    expect(Object.keys(useStore.getState().donnees.resultats)).toHaveLength(0)
  })
})

describe('les questions viennent du fichier JSON', () => {
  /** Toutes les questions de la banque pour une compétence, toutes difficultés. */
  function banqueDe(idCompetence) {
    return DIFFICULTES.flatMap((n) => questionsDe(idCompetence, n)).map(cleQuestion)
  }

  it('l’exercice pose des questions de la banque', () => {
    useStore.getState().demarrerExercice(['bonds-5'])
    const banque = banqueDe('bonds-5')

    let garde = 0
    while (useStore.getState().session && !useStore.getState().session.terminee && garde < 20) {
      const { question, repondre, continuer } = useStore.getState()
      if (!question) break
      expect(banque, `question hors banque : ${question.consigne}`).toContain(cleQuestion(question))
      expect(question.indice).toBeTruthy()
      expect(question.explication).toBeTruthy()
      repondre(question.reponse)
      continuer()
      garde += 1
    }
    expect(garde).toBeGreaterThan(0)
  })

  it('le devoir pose des questions de la banque', () => {
    const devoir = useStore.getState().donnees.devoirs.find((d) => d.id === 'fiche-bonds-2026-12-05')
    const banque = devoir.competences.flatMap(banqueDe)

    useStore.getState().demarrerDevoir(devoir.id, 'entrainement')

    let garde = 0
    while (useStore.getState().session && !useStore.getState().session.terminee && garde < 20) {
      const { question, repondre, continuer } = useStore.getState()
      if (!question) break
      expect(banque, `question hors banque : ${question.consigne}`).toContain(cleQuestion(question))
      expect(devoir.competences).toContain(question.competence)
      repondre(question.reponse)
      continuer()
      garde += 1
    }
    expect(garde).toBeGreaterThan(0)
  })

  it('ne repose pas deux fois la même question dans une session', () => {
    // 10 questions sur un seul sujet : la banque doit suffire sans se répéter.
    useStore.getState().demarrerExercice(['suite-numerique'])
    const vues = []

    let garde = 0
    while (useStore.getState().session && !useStore.getState().session.terminee && garde < 20) {
      const { question, repondre, continuer } = useStore.getState()
      if (!question) break
      const cle = cleQuestion(question)
      expect(vues, `question reposée : ${question.consigne}`).not.toContain(cle)
      vues.push(cle)
      repondre(question.reponse)
      continuer()
      garde += 1
    }
    expect(vues).toHaveLength(10)
  })

  it('remet le compteur à zéro entre deux sessions', () => {
    useStore.getState().demarrerExercice(['bonds-2'])
    expect(useStore.getState().questionsPosees).toHaveLength(1)
    jouerToutJuste()
    useStore.getState().demarrerExercice(['bonds-2'])
    expect(useStore.getState().questionsPosees).toHaveLength(1)
  })

  it('retombe sur les générateurs si la banque ne couvre pas la compétence', async () => {
    // Banque vide : l'app doit continuer à poser des questions (les générateurs
    // prennent le relais) au lieu de rester bloquée sur un écran sans énoncé.
    vi.resetModules()
    vi.doMock('../engine/banque.js', () => ({
      piocherDansBanque: () => null,
      cleQuestion: () => '',
    }))
    const { useStore: storeSansBanque } = await import('./store.js')

    storeSansBanque.getState().demarrerExercice(['comparaison'])
    const question = storeSansBanque.getState().question
    expect(question).toBeTruthy()
    expect(question.competence).toBe('comparaison')
    expect(question.reponse ?? null).not.toBe(null)

    vi.doUnmock('../engine/banque.js')
    vi.resetModules()
  })
})

describe('devoir', () => {
  it('le test blanc n’a pas d’indice et verse son bonus une seule fois', () => {
    const idDevoir = 'ts-maths-2026-12-04'
    useStore.getState().demarrerDevoir(idDevoir, 'test-blanc')
    expect(useStore.getState().session.nombreQuestions).toBe(12)

    // Une erreur clôt directement la question en test blanc.
    const { question } = useStore.getState()
    const faux = Array.isArray(question.reponse) ? [...question.reponse].reverse() : 'zzz'
    useStore.getState().repondre(faux)
    expect(useStore.getState().retour.type).toBe('rate')
    useStore.getState().continuer()

    jouerToutJuste()
    const premier = useStore.getState().resultatSession
    expect(useStore.getState().donnees.testsBlancsTermines).toContain(idDevoir)
    // 11 réponses justes du 1er coup (une ratée) = 55 pièces, + 20 de bonus de test blanc
    expect(premier.pieces).toBe(55)
    expect(premier.piecesTotales).toBe(75)

    // Deuxième passage, sans faute : les 60 pièces de réponses, sans nouveau bonus.
    useStore.getState().demarrerDevoir(idDevoir, 'test-blanc')
    jouerToutJuste()
    const second = useStore.getState().resultatSession
    expect(second.pieces).toBe(60)
    expect(second.piecesTotales).toBe(60)
  })

  it('l’entraînement laisse les indices', () => {
    useStore.getState().demarrerDevoir('fiche-bonds-2026-12-05', 'entrainement')
    expect(useStore.getState().session.nombreQuestions).toBe(8)
    const { question } = useStore.getState()
    useStore.getState().repondre('zzz')
    expect(useStore.getState().retour.type).toBe('indice')
  })

  it('bilan par compétence en fin de test blanc', () => {
    useStore.getState().demarrerDevoir('ts-maths-2026-12-04', 'test-blanc')
    jouerToutJuste()
    const parCompetence = useStore.getState().resultatSession.parCompetence
    expect(Object.keys(parCompetence).length).toBeGreaterThan(1)
  })

  it('ajouter, modifier et supprimer un devoir', () => {
    const avant = useStore.getState().donnees.devoirs.length
    useStore.getState().ajouterDevoir({
      type: 'devoir',
      matiere: 'maths',
      titre: 'Fiche test',
      date: '2027-01-15',
      objectif: 'Essai',
      competences: ['addition'],
      nombreQuestions: 6,
    })
    expect(useStore.getState().donnees.devoirs).toHaveLength(avant + 1)

    const nouveau = useStore.getState().donnees.devoirs.at(-1)
    useStore.getState().modifierDevoir(nouveau.id, { titre: 'Modifié' })
    expect(useStore.getState().donnees.devoirs.at(-1).titre).toBe('Modifié')

    useStore.getState().supprimerDevoir(nouveau.id)
    expect(useStore.getState().donnees.devoirs).toHaveLength(avant)
  })
})

describe('boutique', () => {
  it('achète si assez de pièces, débite, et refuse deux fois', () => {
    useStore.getState().modifier((d) => ({ ...d, pieces: 1000 }))
    const r = useStore.getState().acheter('echarpe-rayee')
    expect(r.ok).toBe(true)
    expect(useStore.getState().donnees.objets.possedes).toContain('echarpe-rayee')
    expect(useStore.getState().donnees.pieces).toBeLessThan(1000)

    expect(useStore.getState().acheter('echarpe-rayee').ok).toBe(false)
  })

  it('refuse si les pièces manquent', () => {
    useStore.getState().modifier((d) => ({ ...d, pieces: 5 }))
    const r = useStore.getState().acheter('echarpe-rayee')
    expect(r.ok).toBe(false)
    expect(r.raison).toContain('manque')
    expect(useStore.getState().donnees.pieces).toBe(5)
  })

  it('les objets rares demandent des médailles d’or', () => {
    useStore.getState().modifier((d) => ({ ...d, pieces: 99999 }))
    const r = useStore.getState().acheter('cape-champions')
    expect(r.ok).toBe(false)
    expect(r.raison).toContain('médailles d’or')

    // Avec assez d'or, l'achat passe.
    const resultats = {}
    for (let i = 1; i <= 15; i += 1) resultats[cleNiveau('prairie', i)] = { medaille: 'or', meilleurScore: 1500, bonusVerses: [], parties: 1 }
    useStore.getState().modifier((d) => ({ ...d, resultats }))
    expect(compterMedaillesOr(useStore.getState().donnees)).toBe(15)
    expect(useStore.getState().acheter('cape-champions').ok).toBe(true)
  })

  it('équiper remplace l’objet du même emplacement', () => {
    useStore.getState().modifier((d) => ({ ...d, pieces: 9999 }))
    useStore.getState().acheter('bonnet-pompon')
    useStore.getState().acheter('couronne-fleurs')
    useStore.getState().equiper('bonnet-pompon')
    expect(useStore.getState().donnees.objets.equipes.tete).toBe('bonnet-pompon')
    useStore.getState().equiper('couronne-fleurs')
    expect(useStore.getState().donnees.objets.equipes.tete).toBe('couronne-fleurs')
    useStore.getState().deposer('tete')
    expect(useStore.getState().donnees.objets.equipes.tete).toBeUndefined()
  })
})

describe('paramètres', () => {
  it('le réglage huitante change les énoncés', () => {
    useStore.getState().reglerHuitante(false)
    expect(useStore.getState().donnees.reglages.huitante).toBe(false)
    useStore.getState().reglerPrenom('Alice')
    expect(useStore.getState().donnees.profil.prenom).toBe('Alice')
  })

  it('la réinitialisation remet tout à zéro', () => {
    useStore.getState().modifier((d) => ({ ...d, pieces: 500 }))
    useStore.getState().reinitialiser()
    expect(useStore.getState().donnees.pieces).toBe(0)
    expect(useStore.getState().ecran).toBe('accueil')
  })
})

describe('competencesAuProgramme', () => {
  it('ne garde que les compétences inscrites dans un devoir', () => {
    const competences = competencesAuProgramme(useStore.getState().donnees, MATIERES.maths)
    const ids = competences.map((c) => c.id)
    // Les devoirs d'exemple ne couvrent pas les calculs : ils ne sont pas proposés.
    expect(ids).toContain('bonds-5')
    expect(ids).not.toContain('addition')
    expect(ids).not.toContain('soustraction')
  })

  it('suit l’ordre du catalogue, du plus simple au plus avancé', () => {
    const ids = competencesAuProgramme(useStore.getState().donnees, MATIERES.maths).map((c) => c.id)
    const reference = MATIERES.maths.listeCompetences.map((c) => c.id)
    const attendu = reference.filter((id) => ids.includes(id))
    expect(ids).toEqual(attendu)
  })

  it('s’élargit quand un devoir ajoute un sujet', () => {
    useStore.getState().ajouterDevoir({
      type: 'devoir',
      matiere: 'maths',
      titre: 'Fiche de calcul',
      date: '2027-01-15',
      competences: ['addition'],
      nombreQuestions: 6,
    })
    const ids = competencesAuProgramme(useStore.getState().donnees, MATIERES.maths).map((c) => c.id)
    expect(ids).toContain('addition')
  })

  it('propose tout le catalogue s’il n’y a aucun devoir', () => {
    // Sauvegarde sans devoir : on passe les données directement, sans toucher au store.
    const sansDevoir = { ...useStore.getState().donnees, devoirs: [] }
    const competences = competencesAuProgramme(sansDevoir, MATIERES.maths)
    expect(competences).toHaveLength(MATIERES.maths.listeCompetences.length)
  })
})

describe('sélecteurs', () => {
  it('joursRestants calcule le J-', () => {
    const aujourdhui = new Date(2026, 10, 29) // 29.11.2026
    expect(joursRestants('2026-12-04', aujourdhui)).toBe(5)
    expect(joursRestants('2026-12-05', aujourdhui)).toBe(6)
    expect(joursRestants('2026-11-29', aujourdhui)).toBe(0)
  })

  it('devoirsTries trie par date croissante', () => {
    const tries = devoirsTries(useStore.getState().donnees, new Date(2026, 10, 29))
    expect(tries[0].date).toBe('2026-12-04')
    expect(tries[0].jours).toBe(5)
    expect(tries[1].jours).toBe(6)
  })

  it('niveauEnCours trouve le premier niveau non terminé', () => {
    expect(niveauEnCours(useStore.getState().donnees, 'prairie')).toBe(1)
    useStore.getState().jouerNiveau('prairie', 1)
    jouerToutJuste()
    expect(niveauEnCours(useStore.getState().donnees, 'prairie')).toBe(2)
  })

  it('progressionDevoir donne les étoiles et la jauge', () => {
    const devoir = useStore.getState().donnees.devoirs[0]
    const p = progressionDevoir(useStore.getState().donnees, devoir, MATIERES.maths)
    // Le TS Maths couvre 6 compétences depuis l'éclatement des bonds (2 en 2, 5 en 5).
    expect(p.competences).toHaveLength(6)
    expect(p.possibles).toBe(30)
    expect(p.gagnees).toBe(0)
    expect(p.message).toBeTruthy()

    useStore.getState().jouerNiveau('prairie', 1)
    jouerToutJuste()
    const apres = progressionDevoir(useStore.getState().donnees, devoir, MATIERES.maths)
    expect(apres.gagnees).toBeGreaterThan(0)
    expect(apres.ratio).toBeGreaterThan(0)
  })

  it('meilleureDesDeux garde la plus haute', () => {
    expect(meilleureDesDeux('bronze', 'or')).toBe('or')
    expect(meilleureDesDeux('or', 'bronze')).toBe('or')
    expect(meilleureDesDeux(null, 'bronze')).toBe('bronze')
    expect(meilleureDesDeux('argent', null)).toBe('argent')
  })

  it('compterMedailles compte les niveaux médaillés', () => {
    useStore.getState().jouerNiveau('prairie', 1)
    jouerToutJuste()
    expect(compterMedailles(useStore.getState().donnees)).toBe(1)
  })
})

describe('persistance', () => {
  it('les pièces survivent à un rechargement', async () => {
    useStore.getState().modifier((d) => ({ ...d, pieces: 321 }))
    const storage = await import('../storage/index.js')
    expect(storage.load().pieces).toBe(321)
  })
})
