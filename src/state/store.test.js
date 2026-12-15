import { describe, it, expect, beforeEach, vi } from 'vitest'

// Évite tout appel réseau vers Supabase ; chaque test contrôle `monPersonnage`
// via `mockResolvedValueOnce` quand il en a besoin (voir « reconnexion après
// suppression du personnage »), les autres tests n'y touchent pas et gardent
// le comportement par défaut (résolu, pas trouvé, sans réseau).
vi.mock('../services/classe.js', async (importOriginal) => {
  const reel = await importOriginal()
  return {
    ...reel,
    monPersonnage: vi.fn().mockResolvedValue({ ok: false }),
    synchroniserPersonnage: vi.fn().mockResolvedValue(undefined),
  }
})

// localStorage minimal pour les tests Node.
const memoire = new Map()
vi.stubGlobal('localStorage', {
  getItem: (c) => (memoire.has(c) ? memoire.get(c) : null),
  setItem: (c, v) => memoire.set(c, String(v)),
  removeItem: (c) => memoire.delete(c),
  clear: () => memoire.clear(),
})

const {
  useStore,
  cleNiveau,
  niveauDebloque,
  niveauEnCours,
  compterMedailles,
  compterMedaillesTotal,
  joursRestants,
  devoirsTries,
  progressionDevoir,
  progressionAventure,
  competencesAuProgramme,
  meilleureDesDeux,
  sujetsExerciceJournalier,
  exerciceJournalierDisponible,
  dateDuJour,
  MATIERES,
} = await import('./store.js')
const { cleQuestion } = await import('../engine/serie.js')
const storage = await import('../storage/index.js')
const { maitriseInitiale } = await import('../storage/schema.js')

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

/**
 * Un devoir d'essai sur les bonds, remis en place avant chaque test.
 *
 * Les données d'exemple ne contiennent plus qu'un test (« TS Maths ») : les
 * tests qui ont besoin d'un DEVOIR, ou de 8 questions, se donnent le leur
 * plutôt que de dépendre du contenu pré-rempli.
 */
const DEVOIR_BONDS = {
  id: 'devoir-bonds-essai',
  type: 'devoir',
  matiere: 'maths',
  titre: 'Fiche d’essai',
  date: '2026-12-05',
  objectif: 'Compter de 2 en 2, de 5 en 5 et de 10 en 10',
  competences: ['bonds-2', 'bonds-5', 'bonds-10'],
  nombreQuestions: 8,
  difficulteTest: 3,
}

/** Une instance d'aventure d'essai, couvrant tous les sujets de maths. */
function aventureEssai() {
  return {
    id: 'aventure-essai',
    creeLe: '2026-11-01T10:00:00.000Z',
    idMatiere: 'maths',
    competencesChoisies: MATIERES.maths.listeCompetences.map((c) => c.id),
    mondeActifIndex: 0,
    reglageDifficulte: 0,
    resultats: {},
    terminee: false,
    termineeLe: null,
    cinematiquesVues: [],
  }
}

beforeEach(() => {
  memoire.clear()
  const base = useStore.getState().donnees
  useStore.setState({
    donnees: {
      ...base,
      pieces: 0,
      medaillesTotal: 0,
      coeursRecus: 0,
      exerciceJournalierFaitLe: null,
      resultats: {},
      maitrise: {},
      erreurs: {},
      objets: { possedes: [], equipes: {} },
      testsBlancsTermines: [],
      devoirs: [...base.devoirs.filter((d) => d.id !== DEVOIR_BONDS.id), DEVOIR_BONDS],
      aventures: [aventureEssai()],
    },
    session: null,
    question: null,
    retour: null,
    resultatSession: null,
    aventureActive: 'aventure-essai',
    ecran: 'accueil',
    archives: [],
  })
})

/** L'instance d'aventure d'essai active, telle qu'enregistrée. */
function instanceEssai() {
  return useStore.getState().donnees.aventures.find((a) => a.id === 'aventure-essai')
}

describe('boucle de jeu — aventure', () => {
  it('un niveau parfait donne l’or, 11 pièces, et débloque le suivant', () => {
    useStore.getState().jouerNiveau('campagne', 1)
    expect(useStore.getState().ecran).toBe('question')
    expect(useStore.getState().question).toBeTruthy()
    expect(useStore.getState().session.nombreQuestions).toBe(4)

    jouerToutJuste()

    const { resultatSession, donnees } = useStore.getState()
    expect(useStore.getState().ecran).toBe('resultat')
    expect(resultatSession.medaille).toBe('or')
    expect(resultatSession.score).toBe(900)
    // 4 questions × 1 pièce + bonus cumulés 1+2+4 = 11
    expect(resultatSession.piecesTotales).toBe(11)
    expect(donnees.pieces).toBe(11)
    const resultats = instanceEssai().resultats
    expect(resultats[cleNiveau('campagne', 1)].medaille).toBe('or')
    expect(niveauDebloque(resultats, 'campagne', 2)).toBe(true)
    expect(niveauDebloque(resultats, 'campagne', 3)).toBe(false)
  })

  it('rejouer un niveau ne reverse pas le bonus de médaille', () => {
    useStore.getState().jouerNiveau('campagne', 1)
    jouerToutJuste()
    const apresPremiere = useStore.getState().donnees.pieces
    expect(apresPremiere).toBe(11)

    useStore.getState().jouerNiveau('campagne', 1)
    jouerToutJuste()
    const r = useStore.getState().resultatSession
    expect(r.piecesTotales).toBe(4) // seulement les pièces de réponses
    expect(r.nouvellesMedailles).toEqual([])
    expect(useStore.getState().donnees.pieces).toBe(15)
  })

  it('le château a 10 questions, plus une question bonus', () => {
    useStore.getState().jouerNiveau('campagne', 11)
    expect(useStore.getState().session.nombreQuestions).toBe(11)
    expect(useStore.getState().session.contexte.estChateau).toBe(true)
    expect(useStore.getState().session.contexte.indexBonus).toBe(10)
  })

  it('battre le château pour la première fois ouvre le monde suivant', () => {
    useStore.getState().jouerNiveau('campagne', 11)
    jouerToutJuste()
    expect(instanceEssai().mondeActifIndex).toBe(1)
  })

  it('rejouer le château déjà battu ne fait pas avancer le monde une 2e fois', () => {
    useStore.getState().jouerNiveau('campagne', 11)
    jouerToutJuste()
    useStore.getState().choisirMondeAventure(0)

    useStore.getState().jouerNiveau('campagne', 11)
    jouerToutJuste()
    expect(instanceEssai().mondeActifIndex).toBe(0)
  })

  it('battre le château du dernier monde termine l’aventure sans « monde suivant »', () => {
    useStore.getState().choisirMondeAventure(4)
    useStore.getState().jouerNiveau('montagne', 11)
    jouerToutJuste()
    expect(instanceEssai().mondeActifIndex).toBe(4)
    expect(instanceEssai().terminee).toBe(true)
  })

  it('la difficulté de base monte du niveau 1 au niveau 10', () => {
    const vues = []
    for (const n of [1, 5, 10]) {
      useStore.getState().jouerNiveau('campagne', n)
      vues.push(useStore.getState().session.contexte.difficulteBase)
      useStore.getState().abandonnerSession()
    }
    expect(vues[0]).toBeLessThan(vues[2])
    expect(vues).toEqual([...vues].sort((a, b) => a - b))
  })

  it('une médaille moins bonne ne remplace pas la meilleure', () => {
    useStore.getState().jouerNiveau('campagne', 1)
    jouerToutJuste()
    expect(instanceEssai().resultats[cleNiveau('campagne', 1)].medaille).toBe('or')

    useStore.getState().jouerNiveau('campagne', 1)
    jouerToutFaux()
    const resultat = instanceEssai().resultats[cleNiveau('campagne', 1)]
    expect(resultat.medaille).toBe('or') // conservée
    expect(resultat.meilleurScore).toBe(900) // conservé
  })
})

describe('jamais punitif', () => {
  it('une erreur invite à réessayer et ne retire pas de pièces', () => {
    useStore.getState().jouerNiveau('campagne', 1)
    const { question } = useStore.getState()
    const faux = Array.isArray(question.reponse) ? [...question.reponse].reverse() : 'zzz'
    useStore.getState().repondre(faux)

    const { retour, session, donnees } = useStore.getState()
    // L'indice n'apparaît qu'à la 3e faute : la 1re ne montre qu'une invite à réessayer.
    expect(retour.type).toBe('reessaie')
    expect(session.pieces).toBe(0)
    expect(donnees.pieces).toBe(0)
    // On peut encore répondre juste
    useStore.getState().repondre(useStore.getState().question.reponse)
    expect(useStore.getState().retour.type).toBe('juste')
  })

  it('l’indice n’apparaît qu’à la 3e faute sur une même question', () => {
    useStore.getState().jouerNiveau('campagne', 1)
    const { question } = useStore.getState()
    const faux = Array.isArray(question.reponse) ? [...question.reponse].reverse() : 'zzz'

    useStore.getState().repondre(faux)
    expect(useStore.getState().retour.type).toBe('reessaie')
    useStore.getState().repondre(faux)
    const { retour } = useStore.getState()
    expect(retour.type).toBe('indice')
    expect(retour.texte).toBeTruthy()
  })

  it('tout rater ne donne jamais un total négatif', () => {
    useStore.getState().jouerNiveau('campagne', 1)
    jouerToutFaux()
    expect(useStore.getState().donnees.pieces).toBeGreaterThanOrEqual(0)
    expect(useStore.getState().resultatSession.score).toBeGreaterThanOrEqual(0)
  })
})

describe('difficulté adaptative', () => {
  // Une aventure limitée à un seul sujet, pour isoler sa maîtrise : depuis
  // que chaque monde pioche parmi tous les sujets choisis, une aventure
  // complète mélangerait les compétences et fausserait ces compteurs.
  beforeEach(() => {
    useStore.setState((s) => ({
      donnees: {
        ...s.donnees,
        aventures: [{ ...aventureEssai(), competencesChoisies: ['suite-numerique'] }],
      },
    }))
  })

  it('monte le niveau de maîtrise après 3 bonnes réponses du 1er coup', () => {
    useStore.getState().jouerNiveau('campagne', 1)
    jouerToutJuste()
    const fiche = useStore.getState().donnees.maitrise['suite-numerique']
    expect(fiche.niveau).toBeGreaterThan(1)
    expect(fiche.reussiesPremierCoup).toBe(4)
  })

  it('les étoiles montrées ne baissent jamais', () => {
    useStore.getState().jouerNiveau('campagne', 1)
    jouerToutJuste()
    const avant = useStore.getState().donnees.maitrise['suite-numerique'].meilleurNiveau

    useStore.getState().jouerNiveau('campagne', 1)
    jouerToutFaux()
    const apres = useStore.getState().donnees.maitrise['suite-numerique']
    expect(apres.meilleurNiveau).toBe(avant)
    expect(apres.niveau).toBeLessThanOrEqual(avant)
  })

  it('enregistre les erreurs fréquentes pour le parent', () => {
    useStore.getState().jouerNiveau('campagne', 1)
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
    expect(r.piecesTotales).toBe(10)
    expect(Object.keys(instanceEssai().resultats)).toHaveLength(0)
  })
})

describe('exercice journalier', () => {
  it('démarre une session de 5 questions sur 5 sujets distincts, sans médaille', () => {
    useStore.getState().demarrerExerciceJournalier()
    const { session } = useStore.getState()
    expect(session.mode).toBe('exercice-journalier')
    expect(session.nombreQuestions).toBe(5)
    expect(session.contexte.competences).toHaveLength(5)
    expect(new Set(session.contexte.competences).size).toBe(5)

    jouerToutJuste()
    const r = useStore.getState().resultatSession
    expect(r.medaille).toBe(null)
  })

  it('réussir les 5 questions donne un cœur, une seule fois par jour', () => {
    useStore.getState().demarrerExerciceJournalier()
    jouerToutJuste()

    const { resultatSession, donnees } = useStore.getState()
    expect(resultatSession.coeurGagne).toBe(true)
    expect(donnees.coeursRecus).toBe(1)
    expect(donnees.exerciceJournalierFaitLe).toBe(dateDuJour())
  })

  it('ne redonne pas de cœur si on le refait le même jour', () => {
    useStore.getState().demarrerExerciceJournalier()
    jouerToutJuste()
    expect(useStore.getState().donnees.coeursRecus).toBe(1)

    useStore.getState().demarrerExerciceJournalier()
    jouerToutJuste()

    expect(useStore.getState().resultatSession.coeurGagne).toBe(false)
    expect(useStore.getState().donnees.coeursRecus).toBe(1)
  })

  it('ne donne pas de cœur si une question est ratée', () => {
    useStore.getState().demarrerExerciceJournalier()
    jouerToutFaux()

    const { resultatSession, donnees } = useStore.getState()
    expect(resultatSession.coeurGagne).toBe(false)
    expect(donnees.coeursRecus).toBe(0)
    expect(donnees.exerciceJournalierFaitLe).toBe(null)
  })
})

describe('sujetsExerciceJournalier et exerciceJournalierDisponible', () => {
  it('tire toujours les mêmes sujets, dans le même ordre, pour une même date', () => {
    const donnees = useStore.getState().donnees
    const a = sujetsExerciceJournalier(donnees, MATIERES.maths, '2026-12-04')
    const b = sujetsExerciceJournalier(donnees, MATIERES.maths, '2026-12-04')
    expect(a.map((c) => c.id)).toEqual(b.map((c) => c.id))
  })

  it('tire jusqu’à 5 sujets distincts', () => {
    const donnees = useStore.getState().donnees
    const sujets = sujetsExerciceJournalier(donnees, MATIERES.maths, '2026-12-04')
    expect(sujets.length).toBeLessThanOrEqual(5)
    expect(new Set(sujets.map((c) => c.id)).size).toBe(sujets.length)
  })

  it('retombe sur tout le catalogue si le parent a masqué tous les sujets', () => {
    const donnees = { ...useStore.getState().donnees, devoirs: [], reglages: { ...useStore.getState().donnees.reglages, sujetsExerciceMasques: MATIERES.maths.listeCompetences.map((c) => c.id) } }
    const sujets = sujetsExerciceJournalier(donnees, MATIERES.maths, '2026-12-04')
    expect(sujets.length).toBeGreaterThan(0)
    expect(sujets.every((c) => MATIERES.maths.listeCompetences.some((cat) => cat.id === c.id))).toBe(true)
  })

  it('disponible tant que `exerciceJournalierFaitLe` n’est pas la date du jour', () => {
    const donnees = { ...useStore.getState().donnees, exerciceJournalierFaitLe: null }
    expect(exerciceJournalierDisponible(donnees, '2026-12-04')).toBe(true)
    expect(exerciceJournalierDisponible({ ...donnees, exerciceJournalierFaitLe: '2026-12-03' }, '2026-12-04')).toBe(true)
    expect(exerciceJournalierDisponible({ ...donnees, exerciceJournalierFaitLe: '2026-12-04' }, '2026-12-04')).toBe(false)
  })
})

describe('séries générées à la volée', () => {
  /** Joue la session en cours (réponses justes) et renvoie les questions posées. */
  function questionsDeLaSession(limite = 30) {
    const vues = []
    let garde = 0
    while (useStore.getState().session && !useStore.getState().session.terminee && garde < limite) {
      const { question, repondre, continuer } = useStore.getState()
      if (!question) break
      vues.push(question)
      repondre(question.reponse)
      continuer()
      garde += 1
    }
    return vues
  }

  it('génère toute la série au démarrage', () => {
    useStore.getState().demarrerExercice(['bonds-5'])
    const { serie, question, session } = useStore.getState()
    expect(serie).toHaveLength(session.nombreQuestions)
    expect(cleQuestion(question)).toBe(cleQuestion(serie[0]))
  })

  it('l’exercice pose des questions complètes, sans redite', () => {
    useStore.getState().demarrerExercice(['suite-numerique'])
    const vues = questionsDeLaSession()
    expect(vues).toHaveLength(10)
    expect(new Set(vues.map(cleQuestion)).size).toBe(10)
    for (const question of vues) {
      expect(question.competence).toBe('suite-numerique')
      expect(question.indice).toBeTruthy()
      expect(question.explication).toBeTruthy()
    }
  })

  it('le devoir ne pose que ses compétences', () => {
    const devoir = useStore.getState().donnees.devoirs.find((d) => d.id === DEVOIR_BONDS.id)
    useStore.getState().demarrerDevoir(devoir.id, 'test-blanc')
    const vues = questionsDeLaSession()
    expect(vues).toHaveLength(devoir.nombreQuestions)
    for (const question of vues) expect(devoir.competences).toContain(question.competence)
    expect(new Set(vues.map(cleQuestion)).size).toBe(vues.length)
  })

  it('tire une série neuve à chaque partie', () => {
    useStore.getState().demarrerExercice(['addition'])
    const premiere = useStore.getState().serie.map(cleQuestion)
    jouerToutJuste()
    useStore.getState().demarrerExercice(['addition'])
    const seconde = useStore.getState().serie.map(cleQuestion)
    expect(seconde).not.toEqual(premiere)
  })

  it('pose une question du Français ou de Musique sans dépendre de la matière active', () => {
    useStore.setState({ matiereActive: 'maths' })
    useStore.getState().demarrerSession({
      mode: 'exercice',
      competences: ['conjugaison-present', 'familles-instruments'],
      nombreQuestions: 4,
    })
    const vues = questionsDeLaSession()
    expect(vues.map((q) => q.competence)).toEqual([
      'conjugaison-present',
      'familles-instruments',
      'conjugaison-present',
      'familles-instruments',
    ])
  })

  it('l’entraînement continue après la série, avec une nouvelle série', () => {
    const devoir = useStore.getState().donnees.devoirs.find((d) => d.id === DEVOIR_BONDS.id)
    useStore.getState().demarrerDevoir(devoir.id, 'entrainement', 1)
    const vues = questionsDeLaSession(devoir.nombreQuestions * 2 + 3)
    expect(vues).toHaveLength(devoir.nombreQuestions * 2 + 3)
    expect(useStore.getState().session.terminee).toBe(false)
    // Chaque série, prise seule, est sans redite.
    const premiere = vues.slice(0, devoir.nombreQuestions).map(cleQuestion)
    const seconde = vues.slice(devoir.nombreQuestions, devoir.nombreQuestions * 2).map(cleQuestion)
    expect(new Set(premiere).size).toBe(premiere.length)
    expect(new Set(seconde).size).toBe(seconde.length)
    useStore.getState().abandonnerSession()
    expect(useStore.getState().serie).toEqual([])
  })

  it('la difficulté suit la maîtrise en cours de série (montée de niveau)', () => {
    // Sans niveau choisi, la difficulté suit la maîtrise : 3 bonnes du premier
    // coup la font monter, et la suite de la série doit monter avec elle.
    useStore.getState().demarrerExercice(['addition'])
    const depart = useStore.getState().donnees.maitrise.addition?.niveau ?? 1
    const vues = questionsDeLaSession(3)
    expect(vues.every((q) => q.difficulte === depart)).toBe(true)
    const niveau = useStore.getState().donnees.maitrise.addition.niveau
    expect(niveau).toBe(depart + 1)
    const reste = useStore.getState().serie.slice(3)
    expect(reste.length).toBeGreaterThan(0)
    expect(reste.every((q) => q.difficulte === niveau)).toBe(true)
    const toutes = useStore.getState().serie.map(cleQuestion)
    expect(new Set(toutes).size).toBe(toutes.length)
  })
})

describe('niveau choisi par la joueuse', () => {
  it('« Facile » pose des questions plus faciles que « Difficile »', () => {
    const difficulteMoyenne = (niveau) => {
      useStore.getState().demarrerExercice(['addition'], niveau)
      const vues = []
      let garde = 0
      while (useStore.getState().session && !useStore.getState().session.terminee && garde < 20) {
        const { question, repondre, continuer } = useStore.getState()
        if (!question) break
        vues.push(question.difficulte)
        repondre(question.reponse)
        continuer()
        garde += 1
      }
      return vues.reduce((s, d) => s + d, 0) / vues.length
    }

    const facile = difficulteMoyenne(1)
    const difficile = difficulteMoyenne(3)
    expect(facile).toBeLessThan(difficile)
  })

  it('respecte « Difficile » même quand la maîtrise est basse', () => {
    // La fiche de maîtrise est neuve (niveau 1) : sans le choix, on resterait
    // au plus facile. Le bouton doit primer.
    useStore.getState().demarrerExercice(['addition'], 3)
    expect(useStore.getState().question.difficulte).toBeGreaterThan(3)
  })

  it('retombe sur la maîtrise quand aucun niveau n’est choisi', () => {
    useStore.getState().demarrerExercice(['addition'])
    expect(useStore.getState().session.contexte.difficulteBase).toBeUndefined()
    expect(useStore.getState().question.difficulte).toBe(1)
  })

  it('garde le niveau choisi dans le contexte de la session', () => {
    useStore.getState().demarrerExercice(['bonds-5'], 2)
    expect(useStore.getState().session.contexte.niveau).toBe(2)
  })
})

describe('niveau de l’entraînement d’un devoir', () => {
  const idDevoir = DEVOIR_BONDS.id

  it('respecte le niveau choisi pour l’entraînement', () => {
    useStore.getState().demarrerDevoir(idDevoir, 'entrainement', 3)
    expect(useStore.getState().session.contexte.niveau).toBe(3)
    expect(useStore.getState().question.difficulte).toBeGreaterThan(3)
  })

  it('« Facile » donne des questions plus faciles que « Difficile »', () => {
    const moyenne = (niveau) => {
      useStore.getState().demarrerDevoir(idDevoir, 'entrainement', niveau)
      const vues = []
      let garde = 0
      while (useStore.getState().session && !useStore.getState().session.terminee && garde < 20) {
        const { question, repondre, continuer } = useStore.getState()
        if (!question) break
        vues.push(question.difficulte)
        repondre(question.reponse)
        continuer()
        garde += 1
      }
      return vues.reduce((s, d) => s + d, 0) / vues.length
    }
    expect(moyenne(1)).toBeLessThan(moyenne(3))
  })

  it('le test blanc ignore le niveau : il reflète le vrai test', () => {
    useStore.getState().demarrerDevoir(idDevoir, 'test-blanc', 1)
    const { session } = useStore.getState()
    expect(session.contexte.niveau).toBeUndefined()
    // La difficulté reste celle inscrite au devoir.
    const devoir = useStore.getState().donnees.devoirs.find((d) => d.id === idDevoir)
    expect(session.contexte.difficulteBase).toBe(devoir.difficulteTest)
  })

  it('sans niveau, l’entraînement suit la maîtrise comme avant', () => {
    useStore.getState().demarrerDevoir(idDevoir, 'entrainement')
    expect(useStore.getState().session.contexte.niveau).toBeUndefined()
    // Fiche de maîtrise neuve : on reste au plus facile.
    expect(useStore.getState().question.difficulte).toBe(1)
  })
})

describe('progression d’un devoir', () => {
  it('donne la médaille et les points de chaque sujet', () => {
    const donnees = useStore.getState().donnees
    const devoir = donnees.devoirs.find((d) => d.id === DEVOIR_BONDS.id)
    const progression = progressionDevoir(donnees, devoir, MATIERES.maths)

    for (const c of progression.competences) {
      expect(c).toHaveProperty('medaille')
      expect(c).toHaveProperty('points')
      expect(c.points).toBeGreaterThanOrEqual(0)
      // Sujet jamais travaillé : pas encore de médaille.
      expect(c.medaille).toBe(null)
    }
  })

  it('montre une médaille dès que le sujet progresse', () => {
    useStore.getState().demarrerExercice(['bonds-5'], 3)
    jouerToutJuste()

    const donnees = useStore.getState().donnees
    const devoir = donnees.devoirs.find((d) => d.id === DEVOIR_BONDS.id)
    const progression = progressionDevoir(donnees, devoir, MATIERES.maths)
    const bonds5 = progression.competences.find((c) => c.id === 'bonds-5')

    expect(bonds5.medaille).toBeTruthy()
    expect(bonds5.points).toBeGreaterThan(0)
  })
})

describe('les questions sont tirées au hasard', () => {
  /** Joue une session entière et rend la liste des questions posées. */
  function jouerEtRelever(competences, niveau) {
    useStore.getState().demarrerExercice(competences, niveau)
    const vues = []
    let garde = 0
    while (useStore.getState().session && !useStore.getState().session.terminee && garde < 20) {
      const { question, repondre, continuer } = useStore.getState()
      if (!question) break
      vues.push(cleQuestion(question))
      repondre(question.reponse)
      continuer()
      garde += 1
    }
    return vues
  }

  it('ne repose jamais la même question dans une session', () => {
    for (const niveau of [1, 2, 3]) {
      const vues = jouerEtRelever(['addition'], niveau)
      expect(vues).toHaveLength(10)
      expect(new Set(vues).size, `niveau ${niveau} : une question est revenue`).toBe(vues.length)
    }
  })

  it('ne redonne pas la même partie deux fois de suite', () => {
    // Dix parties sur le même sujet : elles ne doivent pas être identiques.
    const parties = new Set(Array.from({ length: 10 }, () => jouerEtRelever(['bonds-5'], 2).join('|')))
    expect(parties.size).toBeGreaterThan(1)
  })

  it('mélange l’ordre des sujets d’une partie à l’autre', () => {
    const sujets = ['addition', 'soustraction', 'bonds-5', 'comparaison']
    const ordres = new Set()
    for (let i = 0; i < 15; i += 1) {
      useStore.getState().demarrerExercice(sujets, 2)
      ordres.add(useStore.getState().session.contexte.competences.join('|'))
      useStore.getState().abandonnerSession()
    }
    expect(ordres.size).toBeGreaterThan(1)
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
    // 11 réponses justes du 1er coup (une ratée) = 11 pièces, + 2 de bonus de test blanc
    expect(premier.pieces).toBe(11)
    expect(premier.piecesTotales).toBe(13)

    // Deuxième passage, sans faute : les 12 pièces de réponses, sans nouveau bonus.
    useStore.getState().demarrerDevoir(idDevoir, 'test-blanc')
    jouerToutJuste()
    const second = useStore.getState().resultatSession
    expect(second.pieces).toBe(12)
    expect(second.piecesTotales).toBe(12)
  })

  it('l’entraînement laisse réessayer, avec l’indice à la 3e faute', () => {
    useStore.getState().demarrerDevoir(DEVOIR_BONDS.id, 'entrainement')
    expect(useStore.getState().session.nombreQuestions).toBe(8)
    useStore.getState().repondre('zzz')
    expect(useStore.getState().retour.type).toBe('reessaie')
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
    const r = useStore.getState().acheter('echarpe-menthe')
    expect(r.ok).toBe(true)
    expect(useStore.getState().donnees.objets.possedes).toContain('echarpe-menthe')
    expect(useStore.getState().donnees.pieces).toBeLessThan(1000)

    expect(useStore.getState().acheter('echarpe-menthe').ok).toBe(false)
  })

  it('refuse si les pièces manquent', () => {
    useStore.getState().modifier((d) => ({ ...d, pieces: 5 }))
    const r = useStore.getState().acheter('echarpe-menthe')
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
    useStore.getState().modifier((d) => ({ ...d, medaillesTotal: 15 }))
    expect(compterMedaillesTotal(useStore.getState().donnees)).toBe(15)
    expect(useStore.getState().acheter('cape-champions').ok).toBe(true)
  })

  it('acheter équipe tout de suite l’objet, pour qu’il reste visible ailleurs', () => {
    useStore.getState().modifier((d) => ({ ...d, pieces: 9999 }))
    useStore.getState().acheter('bonnet-pompon')
    expect(useStore.getState().donnees.objets.equipes.tete).toBe('bonnet-pompon')

    useStore.getState().acheter('couronne-fleurs')
    expect(useStore.getState().donnees.objets.equipes.tete).toBe('couronne-fleurs')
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

describe('création d’un nouveau personnage', () => {
  it('ne garde pas la partie précédente : pièces et progression repartent à zéro', async () => {
    useStore.getState().modifier((d) => ({ ...d, pieces: 42, profil: { ...d.profil, prenom: 'Andres' } }))

    await useStore.getState().creerNouveauPersonnage('Goblet', 'Jean')

    expect(useStore.getState().donnees.profil.prenom).toBe('Jean')
    expect(useStore.getState().donnees.pieces).toBe(0)
  })

  it('donne un nouveau deviceId au nouveau personnage, pour ne pas écraser l’ancien sur Supabase', async () => {
    const deviceId = useStore.getState().donnees.deviceId
    await useStore.getState().creerNouveauPersonnage('Goblet', 'Jean')
    expect(useStore.getState().donnees.deviceId).not.toBe(deviceId)
  })

  it('crée la ligne Supabase AVANT de basculer sur le nouveau deviceId (sinon « Oups, il faut te reconnecter ! »)', async () => {
    const classe = await import('../services/classe.js')
    const ancienDeviceId = useStore.getState().donnees.deviceId
    let deviceIdPendantEcriture = null
    classe.synchroniserPersonnage.mockImplementationOnce(async (donnees) => {
      deviceIdPendantEcriture = useStore.getState().donnees.deviceId
      expect(donnees.profil.prenom).toBe('Jean')
    })

    await useStore.getState().creerNouveauPersonnage('Goblet', 'Jean')

    expect(deviceIdPendantEcriture).toBe(ancienDeviceId)
    expect(classe.synchroniserPersonnage).toHaveBeenCalledWith(
      expect.objectContaining({ deviceId: useStore.getState().donnees.deviceId }),
    )
  })

  it('ne bascule pas sur le nouveau personnage si l’écriture Supabase échoue', async () => {
    const classe = await import('../services/classe.js')
    useStore.getState().modifier((d) => ({ ...d, profil: { ...d.profil, prenom: 'Andres' } }))
    const deviceId = useStore.getState().donnees.deviceId
    classe.synchroniserPersonnage.mockResolvedValueOnce({ ok: false })

    const resultat = await useStore.getState().creerNouveauPersonnage('Goblet', 'Jean')

    expect(resultat.ok).toBe(false)
    expect(useStore.getState().donnees.deviceId).toBe(deviceId)
    expect(useStore.getState().donnees.profil.prenom).toBe('Andres')
  })

  it('reprendre une archive existante restaure sa partie', () => {
    const archive = storage.archiver({ ...useStore.getState().donnees, pieces: 42, profil: { ...useStore.getState().donnees.profil, prenom: 'Andres' } })
    useStore.setState({ archives: storage.listerArchives() })

    useStore.getState().restaurerArchive(archive.id)

    expect(useStore.getState().donnees.profil.prenom).toBe('Andres')
    expect(useStore.getState().donnees.pieces).toBe(42)
    expect(useStore.getState().archives.find((a) => a.id === archive.id)).toBeUndefined()
  })

  it('supprimerArchivePersonnage retire l’archive sans toucher à la partie active', () => {
    const archive = storage.archiver({ ...useStore.getState().donnees, pieces: 42, profil: { ...useStore.getState().donnees.profil, prenom: 'Andres' } })
    useStore.setState({ archives: storage.listerArchives() })
    const prenomActif = useStore.getState().donnees.profil.prenom

    useStore.getState().supprimerArchivePersonnage(archive.id)

    expect(useStore.getState().archives.find((a) => a.id === archive.id)).toBeUndefined()
    expect(useStore.getState().donnees.profil.prenom).toBe(prenomActif)
  })
})

describe('synchronisation au chargement — la base fait autorité', () => {
  it('remplace un niveau local périmé par celui de Supabase, même plus bas', async () => {
    const classe = await import('../services/classe.js')
    useStore.getState().modifier((d) => ({
      ...d,
      maitrise: { ...d.maitrise, bonds_5: { ...maitriseInitiale(), niveau: 3, meilleurNiveau: 3, repondues: 20 } },
    }))
    const deviceId = useStore.getState().donnees.deviceId

    classe.monPersonnage.mockResolvedValueOnce({
      ok: true,
      pieces: 10,
      coeursRecus: 0,
      medailles: 0,
      xp: 5,
      prenom: useStore.getState().donnees.profil.prenom,
      nom: useStore.getState().donnees.profil.nom,
      sexe: useStore.getState().donnees.reglages.sexe,
      equipes: useStore.getState().donnees.objets.equipes,
      progression: {
        aventures: [],
        maitrise: { bonds_5: { ...maitriseInitiale(), niveau: 1, meilleurNiveau: 1, repondues: 5 } },
        erreurs: {},
        testsBlancsTermines: [],
      },
    })

    await useStore.getState().synchroniserPersonnageMaintenant()

    expect(useStore.getState().donnees.deviceId).toBe(deviceId)
    expect(useStore.getState().donnees.maitrise.bonds_5.niveau).toBe(1)
    expect(useStore.getState().donnees.maitrise.bonds_5.meilleurNiveau).toBe(1)
  })

  it("garde la progression locale si Supabase n'a encore aucune progression enregistrée", async () => {
    const classe = await import('../services/classe.js')
    useStore.getState().modifier((d) => ({
      ...d,
      maitrise: { ...d.maitrise, bonds_5: { ...maitriseInitiale(), niveau: 2, meilleurNiveau: 2, repondues: 8 } },
    }))

    classe.monPersonnage.mockResolvedValueOnce({
      ok: true,
      pieces: 0,
      coeursRecus: 0,
      medailles: 0,
      xp: 0,
      prenom: useStore.getState().donnees.profil.prenom,
      nom: useStore.getState().donnees.profil.nom,
      sexe: useStore.getState().donnees.reglages.sexe,
      equipes: useStore.getState().donnees.objets.equipes,
      progression: {},
    })

    await useStore.getState().synchroniserPersonnageMaintenant()

    expect(useStore.getState().donnees.maitrise.bonds_5.niveau).toBe(2)
  })
})

describe('reconnexion après suppression du personnage', () => {
  it('efface la partie locale et demande la reconnexion si Supabase ne connaît plus ce deviceId', async () => {
    const classe = await import('../services/classe.js')
    // Introuvable deux fois de suite (lecture, puis revérification).
    classe.monPersonnage
      .mockResolvedValueOnce({ ok: false, raison: 'supprime' })
      .mockResolvedValueOnce({ ok: false, raison: 'supprime' })
    useStore.getState().modifier((d) => ({ ...d, pieces: 250, profil: { ...d.profil, prenom: 'Andres' } }))

    await useStore.getState().synchroniserPersonnageMaintenant()

    expect(useStore.getState().profilSupprime).toBe(true)
    expect(useStore.getState().donnees.profil.prenom).toBe('Invité')
    expect(useStore.getState().donnees.pieces).toBe(0)

    // On ne contamine pas les tests suivants.
    useStore.setState({ profilSupprime: false })
  })

  it('n’efface rien si la ligne apparaît à la revérification (personnage tout juste créé)', async () => {
    const classe = await import('../services/classe.js')
    classe.monPersonnage
      .mockResolvedValueOnce({ ok: false, raison: 'supprime' })
      .mockResolvedValueOnce({ ok: true, pieces: 250, coeursRecus: 0, medailles: 0, xp: 0, prenom: 'Andres', nom: 'Goblet', sexe: 'fille', equipes: {}, progression: {}, classeId: 'invite' })
    useStore.getState().modifier((d) => ({ ...d, pieces: 250, profil: { ...d.profil, prenom: 'Andres' } }))

    await useStore.getState().synchroniserPersonnageMaintenant()

    expect(useStore.getState().profilSupprime).toBe(false)
    expect(useStore.getState().donnees.profil.prenom).toBe('Andres')
  })

  it('ignore la réponse si le personnage actif a changé pendant la requête', async () => {
    const classe = await import('../services/classe.js')
    let repondre
    classe.monPersonnage.mockImplementationOnce(() => new Promise((r) => (repondre = r)))
    useStore.getState().modifier((d) => ({ ...d, profil: { ...d.profil, prenom: 'Andres' } }))

    const enCours = useStore.getState().synchroniserPersonnageMaintenant()
    // Pendant la requête, un nouveau personnage est créé (nouveau deviceId).
    useStore.getState().modifier((d) => ({ ...d, deviceId: 'nouveau-device', profil: { ...d.profil, prenom: 'Lina' } }))
    repondre({ ok: false, raison: 'supprime' })
    await enCours

    expect(useStore.getState().profilSupprime).toBe(false)
    expect(useStore.getState().donnees.profil.prenom).toBe('Lina')
  })

  it('ne touche à rien si Supabase est juste indisponible (pas de raison « supprime »)', async () => {
    const classe = await import('../services/classe.js')
    classe.monPersonnage.mockResolvedValueOnce({ ok: false })
    useStore.getState().modifier((d) => ({ ...d, pieces: 250, profil: { ...d.profil, prenom: 'Andres' } }))

    await useStore.getState().synchroniserPersonnageMaintenant()

    expect(useStore.getState().profilSupprime).toBe(false)
    expect(useStore.getState().donnees.profil.prenom).toBe('Andres')
    expect(useStore.getState().donnees.pieces).toBe(250)
  })
})

// Échéance toujours à venir : une date en dur finit par passer et le devoir
// disparaît alors des listes « à venir », ce qui casse les tests.
function dateDansJours(n) {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

describe('competencesAuProgramme', () => {
  it('ne garde que les compétences inscrites dans un devoir', () => {
    // Un devoir qui ne couvre qu'un sujet : lui seul doit être proposé. On
    // passe des données locales plutôt que de modifier l'état partagé, qui
    // contaminerait les tests suivants.
    const donnees = {
      ...useStore.getState().donnees,
      devoirs: [
        { id: 'd1', type: 'devoir', matiere: 'maths', titre: 'Bonds', date: dateDansJours(30), competences: ['bonds-5'] },
      ],
    }

    const ids = competencesAuProgramme(donnees, MATIERES.maths).map((c) => c.id)
    expect(ids).toEqual(['bonds-5'])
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

  it('retire les sujets masqués par le parent', () => {
    const donnees = {
      ...useStore.getState().donnees,
      devoirs: [],
      reglages: { ...useStore.getState().donnees.reglages, sujetsExerciceMasques: ['addition'] },
    }
    const ids = competencesAuProgramme(donnees, MATIERES.maths).map((c) => c.id)
    expect(ids).not.toContain('addition')
  })
})

describe('reglerSujetExercice', () => {
  it('masque puis réaffiche un sujet', () => {
    useStore.getState().reglerSujetExercice('addition', false)
    expect(useStore.getState().donnees.reglages.sujetsExerciceMasques).toContain('addition')

    useStore.getState().reglerSujetExercice('addition', true)
    expect(useStore.getState().donnees.reglages.sujetsExerciceMasques).not.toContain('addition')
  })

  it('ne duplique pas un sujet déjà masqué', () => {
    useStore.getState().reglerSujetExercice('bonds-5', false)
    useStore.getState().reglerSujetExercice('bonds-5', false)
    const masques = useStore.getState().donnees.reglages.sujetsExerciceMasques
    expect(masques.filter((id) => id === 'bonds-5')).toHaveLength(1)
    useStore.getState().reglerSujetExercice('bonds-5', true)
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
    expect(niveauEnCours(instanceEssai().resultats, 'campagne')).toBe(1)
    useStore.getState().jouerNiveau('campagne', 1)
    jouerToutJuste()
    expect(niveauEnCours(instanceEssai().resultats, 'campagne')).toBe(2)
  })

  it('progressionDevoir donne les étoiles et la jauge', () => {
    const devoir = useStore.getState().donnees.devoirs.find((d) => d.id === 'ts-maths-2026-12-04')
    const p = progressionDevoir(useStore.getState().donnees, devoir, MATIERES.maths)
    // Une ligne par compétence du devoir, et 5 étoiles possibles sur chacune.
    expect(p.competences).toHaveLength(devoir.competences.length)
    expect(p.possibles).toBe(devoir.competences.length * 5)
    expect(p.gagnees).toBe(0)
    expect(p.message).toBeTruthy()

    useStore.getState().jouerNiveau('campagne', 1)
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
    useStore.getState().jouerNiveau('campagne', 1)
    jouerToutJuste()
    expect(compterMedailles(useStore.getState().donnees)).toBe(1)
  })
})

describe('instances d’aventure', () => {
  it('creerAventure crée une instance, la sélectionne et lance la carte', () => {
    useStore.getState().modifier((d) => ({ ...d, aventures: [] }))
    const id = useStore.getState().creerAventure({ competencesChoisies: ['suite-numerique', 'dizaines-unites'], reglageDifficulte: -1 })
    expect(id).toBeTruthy()
    expect(useStore.getState().aventureActive).toBe(id)
    expect(useStore.getState().ecran).toBe('aventure')
    const instance = useStore.getState().donnees.aventures.find((a) => a.id === id)
    expect(instance.competencesChoisies).toEqual(['suite-numerique', 'dizaines-unites'])
    expect(instance.reglageDifficulte).toBe(-1)
    expect(instance.resultats).toEqual({})
    expect(instance.terminee).toBe(false)
  })

  it('refuse une 11e instance', () => {
    useStore.getState().modifier((d) => ({
      ...d,
      aventures: Array.from({ length: 10 }, (_, i) => ({
        id: `aventure-${i}`,
        competencesChoisies: ['suite-numerique'],
        resultats: {},
        reglageDifficulte: 0,
        mondeActifIndex: 0,
      })),
    }))
    const id = useStore.getState().creerAventure({ competencesChoisies: ['suite-numerique'] })
    expect(id).toBe(null)
    expect(useStore.getState().donnees.aventures).toHaveLength(10)
  })

  it('marquerCinematiqueVue retient le monde, sans doublon si rappelée', () => {
    useStore.getState().marquerCinematiqueVue('campagne')
    useStore.getState().marquerCinematiqueVue('campagne')
    expect(instanceEssai().cinematiquesVues).toEqual(['campagne'])
  })

  it('choisirAventure sélectionne une instance existante et va sur la carte', () => {
    useStore.getState().aller('accueil')
    useStore.getState().choisirAventure('aventure-essai')
    expect(useStore.getState().aventureActive).toBe('aventure-essai')
    expect(useStore.getState().ecran).toBe('aventure')
  })

  it('supprimerAventure retire l’instance et vide la sélection si c’était la bonne', () => {
    useStore.getState().supprimerAventure('aventure-essai')
    expect(useStore.getState().donnees.aventures.find((a) => a.id === 'aventure-essai')).toBeUndefined()
    expect(useStore.getState().aventureActive).toBe(null)
  })

  it('supprimerAventure ne touche pas à la sélection si une autre instance est visée', () => {
    useStore.getState().modifier((d) => ({
      ...d,
      aventures: [...d.aventures, { id: 'autre', competencesChoisies: ['suite-numerique'], resultats: {}, reglageDifficulte: 0, mondeActifIndex: 0 }],
    }))
    useStore.getState().supprimerAventure('autre')
    expect(useStore.getState().aventureActive).toBe('aventure-essai')
  })

  it('deux instances gardent une progression indépendante', () => {
    useStore.getState().modifier((d) => ({
      ...d,
      aventures: [
        ...d.aventures,
        { id: 'aventure-b', competencesChoisies: ['suite-numerique'], resultats: {}, reglageDifficulte: 0, mondeActifIndex: 0 },
      ],
    }))

    useStore.getState().choisirAventure('aventure-essai')
    useStore.getState().jouerNiveau('campagne', 1)
    jouerToutJuste()

    const { donnees } = useStore.getState()
    const a = donnees.aventures.find((x) => x.id === 'aventure-essai')
    const b = donnees.aventures.find((x) => x.id === 'aventure-b')
    expect(a.resultats[cleNiveau('campagne', 1)].medaille).toBe('or')
    expect(Object.keys(b.resultats)).toHaveLength(0)
  })

  it('compterMedailles somme le détail par niveau sur toutes les instances', () => {
    useStore.getState().modifier((d) => ({
      ...d,
      aventures: [
        { id: 'a1', competencesChoisies: ['suite-numerique'], reglageDifficulte: 0, mondeActifIndex: 0, resultats: { [cleNiveau('campagne', 1)]: { medaille: 'or' } } },
        { id: 'a2', competencesChoisies: ['dizaines-unites'], reglageDifficulte: 0, mondeActifIndex: 0, resultats: { [cleNiveau('foret', 1)]: { medaille: 'bronze' } } },
      ],
    }))
    expect(compterMedailles(useStore.getState().donnees)).toBe(2)
  })

  it('compterMedaillesTotal lit le solde dépensable, indépendant du détail par niveau', () => {
    useStore.getState().modifier((d) => ({ ...d, medaillesTotal: 7 }))
    expect(compterMedaillesTotal(useStore.getState().donnees)).toBe(7)
  })

  it('progressionAventure donne la fraction de niveaux médaillés sur les mondes fixes', () => {
    const instance = {
      id: 'p1',
      competencesChoisies: ['suite-numerique'],
      resultats: { [cleNiveau('campagne', 1)]: { medaille: 'or' }, [cleNiveau('campagne', 2)]: { medaille: 'bronze' } },
    }
    // 2 niveaux médaillés sur 49 (7 mondes × 7 niveaux, château compris).
    expect(progressionAventure(instance, MATIERES.maths)).toBeCloseTo(2 / 49)
  })
})

describe('persistance', () => {
  it('les pièces survivent à un rechargement', async () => {
    useStore.getState().modifier((d) => ({ ...d, pieces: 321 }))
    const storage = await import('../storage/index.js')
    expect(storage.load().pieces).toBe(321)
  })
})

describe('décoration de Noël', () => {
  it('offre la tenue, le bonnet, le renne et le traîneau du Père Noël quand l’admin active la déco, sans les équiper', () => {
    useStore.setState((s) => ({ donnees: { ...s.donnees, profil: { ...s.donnees.profil, prenom: 'Léa' } } }))
    useStore.getState().appliquerDecorNoel(true)
    const { possedes, equipes } = useStore.getState().donnees.objets
    expect(possedes).toEqual(
      expect.arrayContaining(['tenue-pere-noel', 'bonnet-pere-noel', 'renne-pere-noel', 'traineau-pere-noel']),
    )
    expect(equipes.tenue).toBeUndefined()
    useStore.getState().appliquerDecorNoel(false)
  })

  it('n’offre rien quand la déco est éteinte', () => {
    useStore.setState((s) => ({ donnees: { ...s.donnees, profil: { ...s.donnees.profil, prenom: 'Léa' } } }))
    useStore.getState().appliquerDecorNoel(false)
    expect(useStore.getState().donnees.objets.possedes).not.toContain('tenue-pere-noel')
  })
})
