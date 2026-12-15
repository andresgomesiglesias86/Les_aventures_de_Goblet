import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, cleanup, fireEvent, act, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App.jsx'
import { useStore, dateDuJour } from '../state/store.js'
import { scoreMaximum } from '../config/economie.js'
import { marquerNouveautesVues } from '../components/NouveautesVersion.jsx'
import { questionDeSaisie } from './questionDeSaisie.js'

// Échéance toujours à venir : une date en dur finit par passer et le devoir
// disparaît alors des listes « à venir », ce qui casse les tests.
function dateDansJours(n) {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// Évite tout appel réseau vers Supabase pendant les tests d'écrans.
vi.mock('../services/classe.js', async (importOriginal) => {
  const reel = await importOriginal()
  return {
    ...reel,
    trouverCamarade: vi.fn().mockResolvedValue(null),
    synchroniserPersonnage: vi.fn().mockResolvedValue(undefined),
    monPersonnage: vi.fn().mockResolvedValue({ ok: false }),
    chargerCadeauxNonVus: vi.fn().mockResolvedValue({ ok: false }),
    chargerDefisNonVus: vi.fn().mockResolvedValue({ ok: false }),
    chargerResultatsDefisNonVus: vi.fn().mockResolvedValue({ ok: false }),
    chargerEncouragementsNonVus: vi.fn().mockResolvedValue({ ok: false }),
    chargerSujetsDesactivesGlobalement: vi.fn().mockResolvedValue({ ok: false }),
  }
})

// Ces tests montent les vrais écrans dans jsdom : ils attrapent les plantages de rendu,
// que les tests du moteur ne voient pas.

/** Une instance d'aventure d'essai, couvrant tous les mondes de maths. */
function aventureEssai() {
  return {
    id: 'aventure-essai',
    creeLe: new Date().toISOString(),
    idMatiere: 'maths',
    mondesIds: ['campagne', 'foret', 'ville', 'plage', 'montagne'],
    mondeActifIndex: 0,
    decor: 'ile',
    reglageDifficulte: 0,
    resultats: {},
    cinematiquesVues: ['campagne'],
  }
}

function remettreAZero(extra = {}) {
  localStorage.clear()
  // Le pop-up « Quoi de neuf » (voir NouveautesVersion.jsx) ne doit pas
  // s'afficher dans ces tests : il ouvrirait un second <dialog> par-dessus
  // celui de l'écran testé, et getByRole('dialog') échouerait partout.
  marquerNouveautesVues()
  useStore.setState({
    donnees: {
      ...useStore.getState().donnees,
      pieces: 0,
      coeursRecus: 0,
      exerciceJournalierFaitLe: null,
      resultats: {},
      maitrise: {},
      erreurs: {},
      objets: { possedes: [], equipes: {} },
      testsBlancsTermines: [],
      profil: { prenom: 'Zoé', nom: 'goblet', creeLe: new Date().toISOString() },
      reglages: { huitante: true },
      aventures: [aventureEssai()],
    },
    ecran: 'accueil',
    session: null,
    question: null,
    retour: null,
    resultatSession: null,
    devoirActif: null,
    aventureActive: 'aventure-essai',
    matiereActive: 'maths',
    messageBienvenue: null,
    profilSupprime: false,
    ...extra,
  })
}

/**
 * Pose une question à pavé numérique : la série est tirée au hasard, et seul
 * le pavé donne des touches chiffrées à cliquer.
 */
function questionAuPave() {
  const question = questionDeSaisie('pave')
  expect(question.saisie).toBe('pave')
  return question
}

const devoirsInitiaux = useStore.getState().donnees.devoirs

beforeEach(() => remettreAZero())
afterEach(() => {
  cleanup()
  // Les tests qui simulent le temps ne doivent pas contaminer les suivants.
  vi.useRealTimers()
  // Les compteurs d'appel des mocks Supabase (voir le vi.mock plus haut) ne
  // doivent pas non plus contaminer les tests suivants (ex. assertions
  // `toHaveBeenCalled` du bloc Bienvenue).
  vi.clearAllMocks()
  // `remettreAZero` ne réinitialise pas `devoirs` (voir plus bas) : les tests
  // qui en ajoutent un via `ajouterDevoir` doivent le retirer pour ne pas
  // contaminer les tests suivants (ex. choix du devoir sélectionné par défaut).
  useStore.setState({ donnees: { ...useStore.getState().donnees, devoirs: devoirsInitiaux } })
})

describe('Bienvenue', () => {
  beforeEach(() => {
    useStore.setState((s) => ({ donnees: { ...s.donnees, profil: { ...s.donnees.profil, prenom: 'Invité' } } }))
  })

  it('crée un personnage neuf dans Supabase dès le premier clic, puis ne le charge dans le store qu’au second', async () => {
    const classe = await import('../services/classe.js')
    const u = userEvent.setup()
    render(<App />)

    await u.type(screen.getByLabelText('Ton prénom'), 'Léo')
    await u.type(screen.getByLabelText('Ton nom de famille'), 'Dupont')
    await u.click(screen.getByRole('button', { name: 'Jouer !' }))

    // Le message d'accueil s'affiche une fois la création confirmée côté
    // Supabase (attendue), mais le profil local n'est pas encore chargé :
    // l'écran reste affiché tant que `continuer` n'a pas été cliqué, pour que
    // `synchroniserPersonnageMaintenant` (voir App.jsx) ne retrouve jamais une
    // ligne manquante juste après cette écriture.
    const message = await screen.findByRole('status')
    expect(message.textContent).toMatch(/Léo/)
    expect(classe.synchroniserPersonnage).toHaveBeenCalledWith(
      expect.objectContaining({ profil: expect.objectContaining({ prenom: 'Léo', nom: 'Dupont' }) }),
    )
    expect(useStore.getState().donnees.profil.prenom).toBe('Invité')

    await u.click(screen.getByRole('button', { name: 'Jouer !' }))

    expect(useStore.getState().donnees.profil.prenom).toBe('Léo')
    expect(useStore.getState().donnees.profil.nom).toBe('Dupont')
    expect(screen.queryByRole('status')).toBe(null)
  })

  it('reprend directement la partie d’un camarade existant au second clic, sans le recréer dans Supabase', async () => {
    const classe = await import('../services/classe.js')
    classe.trouverCamarade.mockResolvedValueOnce({
      deviceId: 'camarade-1',
      nom: 'martin',
      prenom: 'léa',
      sexe: 'garcon',
      equipes: {},
      pieces: 42,
      medailles: 3,
    })

    const u = userEvent.setup()
    render(<App />)

    await u.type(screen.getByLabelText('Ton prénom'), 'Léa')
    await u.type(screen.getByLabelText('Ton nom de famille'), 'Martin')
    await u.click(screen.getByRole('button', { name: 'Jouer !' }))

    const message = await screen.findByRole('status')
    expect(message.textContent).toMatch(/léa/)
    expect(classe.synchroniserPersonnage).not.toHaveBeenCalled()
    expect(useStore.getState().donnees.profil.prenom).toBe('Invité')

    await u.click(screen.getByRole('button', { name: 'Jouer !' }))

    expect(useStore.getState().donnees.profil.prenom).toBe('léa')
    expect(useStore.getState().donnees.pieces).toBe(42)
    expect(screen.queryByRole('status')).toBe(null)
  })

  it('affiche un message de reconnexion (pas « Salut ! ») si le personnage a été supprimé de la classe', async () => {
    useStore.setState({ profilSupprime: true })
    const u = userEvent.setup()
    render(<App />)

    expect(screen.getByText(/reconnecter/)).toBeTruthy()
    expect(screen.queryByText('Salut ! Comment t’appelles-tu ?')).toBe(null)

    await u.type(screen.getByLabelText('Ton prénom'), 'Léo')
    await u.type(screen.getByLabelText('Ton nom de famille'), 'Dupont')
    await u.click(screen.getByRole('button', { name: 'Jouer !' }))
    await u.click(await screen.findByRole('button', { name: 'Jouer !' }))

    expect(useStore.getState().donnees.profil.prenom).toBe('Léo')
    // La reconnexion est faite : le drapeau ne doit plus réafficher cet écran
    // dédié si le personnage est de nouveau supprimé plus tard.
    expect(useStore.getState().profilSupprime).toBe(false)
  })
})

describe('Accueil', () => {
  it('affiche le prénom, les compteurs et les 4 tuiles', () => {
    render(<App />)
    expect(screen.getByText(/Salut Zoé/)).toBeTruthy()
    expect(screen.getByRole('button', { name: /Aventure/ })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Exercice' })).toBeTruthy()
    expect(screen.getByRole('button', { name: /Tests/ })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Classe' })).toBeTruthy()
    expect(screen.getByLabelText('0 pièces')).toBeTruthy()
  })

  it('la tuile Classe ouvre la classe', async () => {
    const u = userEvent.setup()
    render(<App />)
    const tuile = screen.getByRole('button', { name: 'Classe' })
    expect(tuile.hasAttribute('disabled')).toBe(false)
    await u.click(tuile)
    expect(screen.getByText('Ma classe')).toBeTruthy()
  })

  it('active Maths et Français ; « Autre » ouvre le menu des sujets d’école', async () => {
    const u = userEvent.setup()
    render(<App />)
    expect(screen.getByRole('button', { name: 'Maths' }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByRole('button', { name: 'Français' }).hasAttribute('disabled')).toBe(false)
    const matiereAutre = screen.getByRole('button', { name: 'Autre' })
    expect(matiereAutre.hasAttribute('disabled')).toBe(false)
    await u.click(matiereAutre)
    expect(screen.getByText('Classe')).toBeTruthy()
  })

  it('montre le compte à rebours du prochain devoir', () => {
    // Date toujours dans le futur (demain), pour ne jamais dépendre d'une
    // date d'exemple figée qui finirait par être dépassée (voir incident où
    // le devoir d'exemple du 04.12.2026 est passé après cette date).
    const demain = new Date()
    demain.setDate(demain.getDate() + 1)
    const dateDemain = demain.toISOString().slice(0, 10)

    // Ajouté à côté des devoirs d'exemple existants (pas un remplacement), et
    // retiré en fin de test : `remettreAZero` ne réinitialise pas `devoirs`,
    // ce changement polluerait sinon tous les tests suivants (ex. ceux qui
    // comptent sur « TS Maths »).
    const devoirsAvant = useStore.getState().donnees.devoirs
    useStore.setState({
      donnees: {
        ...useStore.getState().donnees,
        devoirs: [
          ...devoirsAvant,
          {
            id: 'devoir-essai-compte-a-rebours',
            type: 'test',
            matiere: 'maths',
            titre: 'Test d’essai',
            date: dateDemain,
            objectif: 'Essai',
            competences: ['addition'],
            nombreQuestions: 4,
            difficulteTest: 3,
          },
        ],
      },
    })

    try {
      render(<App />)
      const tuile = screen.getByRole('button', { name: /Tests/ })
      expect(/J-\d+|aujourd/.test(tuile.textContent)).toBe(true)
    } finally {
      useStore.setState({ donnees: { ...useStore.getState().donnees, devoirs: devoirsAvant } })
    }
  })

  it('l’exercice journalier démarre une session de 5 questions sur 5 sujets distincts', async () => {
    const u = userEvent.setup()
    render(<App />)
    const tuile = screen.getByRole('button', { name: 'Commencer l’exercice journalier' })
    expect(tuile.hasAttribute('disabled')).toBe(false)

    await u.click(tuile)

    expect(useStore.getState().session.mode).toBe('exercice-journalier')
    expect(useStore.getState().session.nombreQuestions).toBe(5)
    const competences = useStore.getState().session.contexte.competences
    expect(competences).toHaveLength(5)
    expect(new Set(competences).size).toBe(5)
  })

  it('se désactive et affiche « Déjà fait aujourd’hui » une fois le cœur gagné', () => {
    useStore.setState((s) => ({ donnees: { ...s.donnees, exerciceJournalierFaitLe: dateDuJour() } }))
    render(<App />)

    const tuile = screen.getByRole('button', { name: /Exercice journalier/ })
    expect(tuile.hasAttribute('disabled')).toBe(true)
    expect(screen.getByText('Déjà fait aujourd’hui')).toBeTruthy()
  })
})

describe('navigation', () => {
  it('ouvre chaque écran depuis l’accueil et revient', async () => {
    // La classe est grisée : parmi les tuiles restantes, Exercice et Devoir s'ouvrent.
    for (const [bouton, attendu] of [
      [/^Exercice/, /Qu’est-ce qu’on travaille/],
      // La tuile Devoir porte son compte à rebours en tête de nom (« J-4 Tests »)
      // ou le texte « Rien de prévu » quand il n'y a pas de test à venir.
      [/Tests/, /Mes tests/],
    ]) {
      const u = userEvent.setup()
      render(<App />)
      await u.click(screen.getByRole('button', { name: bouton }))
      expect(screen.getAllByText(attendu).length).toBeGreaterThan(0)
      await u.click(screen.getByRole('button', { name: /Retour à l'accueil/ }))
      expect(screen.getByText(/Salut Zoé/)).toBeTruthy()
      cleanup()
    }
  })

  it('ouvre les parents', async () => {
    const u = userEvent.setup()
    render(<App />)
    await u.click(screen.getByRole('button', { name: 'Parents' }))
    expect(screen.getByText('Nom et prénom de l’enfant')).toBeTruthy()
    expect(screen.getByText('Futurs tests')).toBeTruthy()
  })
})

describe('Aventure', () => {
  // `remettreAZero` prépare déjà une instance active : on ouvre l'écran de jeu par le store.
  it('affiche 6 niveaux, le château et la princesse', () => {
    useStore.setState({ ecran: 'aventure' })
    render(<App />)

    expect(screen.getByText(/Monde 1 sur 7 · 6 niveaux/)).toBeTruthy()
    expect(screen.getByText('Sauve le château des méchants mots !')).toBeTruthy()
    expect(screen.getByRole('button', { name: /^Niveau 1 :/ })).toBeTruthy()
    // Les 6 niveaux et le château sont tous présents.
    for (let n = 1; n <= 6; n += 1) {
      expect(screen.getByRole('button', { name: new RegExp(`^Niveau ${n} :`) })).toBeTruthy()
    }
    expect(screen.getByRole('button', { name: /^Château :/ })).toBeTruthy()
    // Le niveau 2 est verrouillé tant que le 1 n'est pas réussi.
    expect(screen.getByRole('button', { name: /^Niveau 2 :.*verrouillé/ }).hasAttribute('disabled')).toBe(true)
  })

  it('sélectionne un niveau sur la carte, puis le lance avec « Jouer »', async () => {
    const u = userEvent.setup()
    useStore.setState({ ecran: 'aventure' })
    render(<App />)

    // Toucher le point ne lance rien : il met le niveau en avant dans la carte d'info.
    await u.click(screen.getByRole('button', { name: /^Niveau 1 :/ }))
    expect(screen.queryByText(/Question 1 sur 4/)).toBeNull()
    expect(screen.getByText(/Niveau 1 · 4 questions/)).toBeTruthy()

    await u.click(screen.getByRole('button', { name: /Jouer/ }))
    expect(screen.getByText(/Question 1 sur 4/)).toBeTruthy()
  })

  it('ne propose pas de jouer un niveau encore verrouillé', async () => {
    const u = userEvent.setup()
    useStore.setState({ ecran: 'aventure' })
    render(<App />)
    // Le niveau 5 est fermé tant que le 4 n'est pas réussi : il reste insensible.
    await u.click(screen.getByRole('button', { name: /^Niveau 5 :/ }))
    expect(screen.getByText(/Niveau 1 · 4 questions/)).toBeTruthy()
  })
})

describe('Question', () => {
  it('affiche le pavé numérique, la jauge et le combo', () => {
    // La compétence tire au hasard parmi ses générateurs : on cible une question
    // à pavé numérique, sinon il n'y a pas de touches à vérifier.
    useStore.getState().jouerNiveau('campagne', 1)
    questionDeSaisie('pave')
    expect(useStore.getState().question.saisie).toBe('pave')
    render(<App />)

    expect(screen.getByText(/Question 1 sur 4/)).toBeTruthy()
    expect(screen.getByLabelText('Multiplicateur 1')).toBeTruthy()
    expect(screen.getByLabelText(/Score/)).toBeTruthy()
    // Les 10 touches du pavé + Effacer + Valider
    for (const chiffre of ['0', '1', '5', '9']) {
      expect(screen.getByRole('button', { name: chiffre })).toBeTruthy()
    }
    expect(screen.getByRole('button', { name: 'Effacer' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Valider' })).toBeTruthy()
  })

  it('la jauge annonce les médailles déjà atteintes', async () => {
    const { JaugeScore } = await import('../components/Ui.jsx')

    // Score nul : aucune médaille n'est encore gagnée.
    const { unmount } = render(<JaugeScore ratio={0} />)
    expect(screen.getByLabelText('Score : 0 %')).toBeTruthy()
    unmount()

    // Au-dessus du seuil d'argent (65 %), sans atteindre l'or (85 %).
    render(<JaugeScore ratio={0.7} />)
    expect(screen.getByLabelText('Score : 70 %, médaille argent atteinte')).toBeTruthy()
  })

  // Ces deux tests pilotent l'horloge : on clique avec fireEvent, car
  // userEvent attend de vrais timers et se bloquerait.
  it('une bonne réponse félicite puis enchaîne toute seule', async () => {
    useStore.getState().jouerNiveau('campagne', 1)
    const question = questionAuPave()
    render(<App />)
    vi.useFakeTimers()

    for (const chiffre of String(question.reponse)) {
      fireEvent.click(screen.getByRole('button', { name: chiffre }))
    }
    fireEvent.click(screen.getByRole('button', { name: 'Valider' }))

    // Le « Bravo » s'affiche, sans bouton à presser.
    expect(screen.getByText(/Bravo !/)).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Continuer' })).toBeNull()
    expect(screen.getByText(/Question 1 sur 4/)).toBeTruthy()

    // Après le délai, la question suivante arrive sans intervention.
    await act(async () => {
      vi.advanceTimersByTime(1500)
    })
    expect(screen.getByText(/Question 2 sur 4/)).toBeTruthy()
    expect(screen.queryByText(/Bravo !/)).toBeNull()
  })

  it('fête la médaille dès qu’un palier est franchi en cours de partie', async () => {
    useStore.getState().jouerNiveau('campagne', 1)
    render(<App />)
    vi.useFakeTimers()

    // Rien n'est fêté tant que le bronze (40 % du score) n'est pas atteint.
    expect(screen.queryByText(/Médaille de bronze/)).toBeNull()

    // On pousse le score juste au-dessus du seuil du bronze.
    const { nombreQuestions } = useStore.getState().session
    const seuil = Math.ceil(scoreMaximum(nombreQuestions) * 0.4)
    await act(async () => {
      useStore.setState((e) => ({ session: { ...e.session, score: seuil } }))
    })

    expect(screen.getByText(/Médaille de bronze/)).toBeTruthy()
    expect(screen.getByText(/Continue comme ça/)).toBeTruthy()

    // Un score qui monte encore dans le même palier ne refête pas.
    await act(async () => {
      useStore.setState((e) => ({ session: { ...e.session, score: seuil + 50 } }))
    })
    expect(screen.getAllByText(/Médaille de bronze/)).toHaveLength(1)
  })

  it('ne fête pas de médaille pendant un exercice', async () => {
    useStore.getState().demarrerExercice(['bonds-5'])
    render(<App />)
    vi.useFakeTimers()

    // L’exercice ne donne pas de médaille : aucun palier ne doit être fêté.
    await act(async () => {
      useStore.setState((e) => ({
        session: { ...e.session, score: scoreMaximum(e.session.nombreQuestions) },
      }))
    })
    expect(screen.queryByText(/Médaille/)).toBeNull()
  })

  it('une erreur attend que l’enfant ait lu l’explication', async () => {
    useStore.getState().demarrerDevoir('ts-maths-2026-12-04', 'test-blanc')
    const question = questionAuPave()
    render(<App />)
    vi.useFakeTimers()

    // En test blanc, une mauvaise réponse clôt la question directement.
    const faux = Number(question.reponse) === 7 ? '8' : '7'
    fireEvent.click(screen.getByRole('button', { name: faux }))
    fireEvent.click(screen.getByRole('button', { name: 'Valider' }))

    // Le bouton reste : on n'enchaîne pas tout seul sur une erreur.
    expect(screen.getByRole('button', { name: 'Continuer' })).toBeTruthy()
    await act(async () => {
      vi.advanceTimersByTime(3000)
    })
    expect(screen.getByRole('button', { name: 'Continuer' })).toBeTruthy()
    expect(screen.getByText(/Question 1 sur 12/)).toBeTruthy()
  })

  it('une erreur laisse réessayer sans perte de pièces, l’indice venant à la 3e faute', async () => {
    const u = userEvent.setup()
    useStore.getState().jouerNiveau('campagne', 1)
    const question = questionDeSaisie('pave')
    render(<App />)

    // Une réponse sûrement fausse.
    const fausse = question.reponse === 7 ? '8' : '7'
    await u.click(screen.getByRole('button', { name: fausse }))
    await u.click(screen.getByRole('button', { name: 'Valider' }))

    // 1re faute : simple invitation à réessayer, pas encore d'indice.
    expect(useStore.getState().retour.type).toBe('reessaie')
    expect(screen.getByRole('button', { name: 'Valider' }).hasAttribute('disabled')).toBe(false)
    expect(useStore.getState().donnees.pieces).toBe(0)

    // 2e faute : l'indice s'affiche.
    await u.click(screen.getByRole('button', { name: fausse }))
    await u.click(screen.getByRole('button', { name: 'Valider' }))
    expect(useStore.getState().retour.type).toBe('indice')
    expect(useStore.getState().donnees.pieces).toBe(0)
  })

  it('propose de quitter avec confirmation', async () => {
    const u = userEvent.setup()
    useStore.getState().jouerNiveau('campagne', 1)
    render(<App />)
    await u.click(screen.getByRole('button', { name: 'Quitter le niveau' }))
    expect(screen.getByText('Tu veux arrêter ?')).toBeTruthy()
    await u.click(screen.getByRole('button', { name: 'Arrêter le niveau' }))
    expect(screen.getByText(/Salut Zoé/)).toBeTruthy()
  })
})

describe('tous les types de saisie se rendent', () => {
  const parSaisie = {
    pave: 'suite-numerique',
    qcm: 'comparaison',
    rangement: 'comparaison',
    droite: 'suite-numerique',
  }

  for (const [saisie, competence] of Object.entries(parSaisie)) {
    it(`saisie « ${saisie} »`, () => {
      useStore.getState().demarrerSession({
        mode: 'exercice',
        competences: [competence],
        nombreQuestions: 10,
      })
      // On pose une question du type de saisie voulu.
      questionDeSaisie(saisie)
      expect(useStore.getState().question.saisie).toBe(saisie)

      render(<App />)
      expect(screen.getByText(/Question 1 sur 10/)).toBeTruthy()
      expect(screen.getAllByRole('button').length).toBeGreaterThan(2)
    })
  }
})

describe('Résultat', () => {
  it('affiche la médaille, le score et les pièces après un niveau parfait', () => {
    useStore.getState().jouerNiveau('campagne', 1)
    let garde = 0
    while (useStore.getState().session && !useStore.getState().session.terminee && garde < 40) {
      const q = useStore.getState().question
      if (!q) break
      useStore.getState().repondre(q.reponse)
      useStore.getState().continuer()
      garde += 1
    }

    render(<App />)
    expect(screen.getByText('Parfait !')).toBeTruthy()
    expect(screen.getByText('Or')).toBeTruthy()
    expect(screen.getByText('+11')).toBeTruthy()
    // Le détail des gains est ligne par ligne, avec le total en bas.
    expect(screen.getByText('Bonnes réponses')).toBeTruthy()
    expect(screen.getByText('Première médaille or')).toBeTruthy()
    expect(screen.getByText('Pièces gagnées')).toBeTruthy()
    expect(screen.getByText('Nouveau record')).toBeTruthy()
    expect(screen.getByRole('button', { name: /Niveau 2/ })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Rejouer' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Continuer' })).toBeTruthy()
  })

  it('l’exercice journalier réussi affiche le cœur gagné et un seul bouton Continuer', () => {
    useStore.getState().demarrerExerciceJournalier()
    let garde = 0
    while (useStore.getState().session && !useStore.getState().session.terminee && garde < 20) {
      const q = useStore.getState().question
      if (!q) break
      useStore.getState().repondre(q.reponse)
      useStore.getState().continuer()
      garde += 1
    }

    render(<App />)
    expect(screen.getByText('Un cœur de plus !')).toBeTruthy()
    expect(screen.getByText('Cœur gagné')).toBeTruthy()
    expect(screen.getByText('+1')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Rejouer' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Continuer' })).toBeTruthy()
    expect(useStore.getState().donnees.coeursRecus).toBe(1)
  })
})

describe('Devoir', () => {
  it('liste les devoirs triés avec le J-, et ouvre le détail', async () => {
    const u = userEvent.setup()
    render(<App />)
    await u.click(screen.getByRole('button', { name: /Tests/ }))

    expect(screen.getByText('Mes tests')).toBeTruthy()
    // La tuile « Tests » de l'accueil reste sur la matière en cours
    // (maths par défaut) : seul « TS Maths » y figure, pas le test de musique.
    expect(screen.queryByText('Les instruments de musique')).toBeNull()

    // « TS Maths » (04.12.2026) est désormais passé : il est archivé, il faut
    // déplier la section pour l'ouvrir et voir son détail en lecture seule.
    // Un test archivé ne propose plus de s'entraîner dessus : la liste des
    // sujets à réviser disparaît avec les boutons Entraînement/Test blanc.
    await u.click(screen.getByText('Tests et devoirs passés'))
    await u.click(screen.getAllByText('TS Maths')[0])
    expect(screen.getAllByText('TS Maths').length).toBeGreaterThan(0)
    expect(screen.getByText('04.12.2026')).toBeTruthy()
    expect(screen.queryByText(/Ce qu’on va réviser/)).toBeNull()
    expect(screen.getByText(/Ce test est déjà passé/)).toBeTruthy()
    expect(screen.queryByRole('button', { name: /Entraînement/ })).toBeNull()
    expect(screen.queryByRole('button', { name: /Test à blanc/ })).toBeNull()
  })

  it('ne montre aucune médaille dans la liste des sujets', async () => {
    // « TS Maths » est désormais passé et n'affiche plus de sujets à réviser :
    // il faut un devoir de maths à venir pour voir la liste des sujets.
    useStore.getState().ajouterDevoir({
      id: 'devoir-essai-medailles',
      type: 'devoir',
      matiere: 'maths',
      titre: 'Devoir essai médailles',
      date: '2099-01-01',
      competences: ['addition', 'soustraction'],
      nombreQuestions: 6,
    })

    const u = userEvent.setup()
    render(<App />)
    await u.click(screen.getByRole('button', { name: /Tests/ }))
    await u.click(screen.getByText('Devoir essai médailles'))

    // Les médailles ont été retirées de l'écran Tests.
    expect(screen.queryByRole('img', { name: /médaille/i })).toBe(null)
    expect(screen.queryByLabelText(/étoiles sur 5/)).toBe(null)
    expect(screen.queryByText(/points/)).toBe(null)
  })

  it('laisse choisir le niveau de l’entraînement', async () => {
    // « TS Maths » est désormais passé : il faut un devoir de maths à venir
    // pour que son détail (avec Entraînement/Test blanc) soit sélectionné.
    useStore.getState().ajouterDevoir({
      id: 'devoir-essai-niveau',
      type: 'devoir',
      matiere: 'maths',
      titre: 'Fiche d’essai niveau',
      date: dateDansJours(30),
      objectif: 'Compter de 2 en 2',
      competences: ['bonds-2'],
      nombreQuestions: 8,
      difficulteTest: 3,
    })

    const u = userEvent.setup()
    render(<App />)
    await u.click(screen.getByRole('button', { name: /Tests/ }))

    expect(screen.getByText('Entraînement : quel niveau ?')).toBeTruthy()
    // « Moyen » est proposé par défaut.
    expect(screen.getByRole('button', { name: /^Moyen$/ }).getAttribute('aria-pressed')).toBe('true')

    await u.click(screen.getByRole('button', { name: /^Difficile$/ }))
    await u.click(screen.getByRole('button', { name: /Entraînement/ }))

    expect(useStore.getState().session.contexte.niveau).toBe(3)
    expect(useStore.getState().session.mode).toBe('entrainement')
  })

  it('le test blanc reste au niveau du vrai test', async () => {
    // « TS Maths » est désormais passé : il faut un devoir de maths à venir
    // pour que son détail (avec Entraînement/Test blanc) soit sélectionné.
    useStore.getState().ajouterDevoir({
      id: 'devoir-essai-test-blanc',
      type: 'test',
      matiere: 'maths',
      titre: 'Fiche d’essai test blanc',
      date: dateDansJours(30),
      objectif: 'Compter de 2 en 2',
      competences: ['bonds-2'],
      nombreQuestions: 8,
      difficulteTest: 3,
    })

    const u = userEvent.setup()
    render(<App />)
    await u.click(screen.getByRole('button', { name: /Tests/ }))

    await u.click(screen.getByRole('button', { name: /^Facile$/ }))
    await u.click(screen.getByRole('button', { name: /Test à blanc/ }))

    // Le niveau choisi ne s'applique pas : une répétition générale doit
    // ressembler au vrai test.
    expect(useStore.getState().session.contexte.niveau).toBeUndefined()
  })

  it('le bouton devient « Devoir à blanc » pour un devoir', async () => {
    // Les données d'exemple ne contiennent qu'un test : on ajoute un devoir
    // pour vérifier le libellé qui lui est propre.
    useStore.getState().ajouterDevoir({
      id: 'devoir-essai',
      type: 'devoir',
      matiere: 'maths',
      titre: 'Fiche d’essai',
      date: dateDansJours(30),
      objectif: 'Compter de 2 en 2',
      competences: ['bonds-2'],
      nombreQuestions: 8,
      difficulteTest: 3,
    })

    const u = userEvent.setup()
    render(<App />)
    await u.click(screen.getByRole('button', { name: /Tests/ }))
    await u.click(screen.getByText('Fiche d’essai'))
    expect(screen.getByRole('button', { name: /Devoir à blanc/ })).toBeTruthy()
  })

  it('lance le test blanc', async () => {
    // « TS Maths » est désormais passé : il faut un test de maths à venir
    // pour que son détail (avec le bouton Test blanc) soit sélectionné.
    useStore.getState().ajouterDevoir({
      id: 'test-essai-lance',
      type: 'test',
      matiere: 'maths',
      titre: 'Test d’essai lancé',
      date: dateDansJours(30),
      objectif: 'Compter de 2 en 2',
      competences: ['bonds-2'],
      nombreQuestions: 8,
      difficulteTest: 3,
    })

    const u = userEvent.setup()
    render(<App />)
    await u.click(screen.getByRole('button', { name: /Tests/ }))
    await u.click(screen.getByRole('button', { name: /Test à blanc/ }))
    expect(screen.getByText(/Question 1 sur 8/)).toBeTruthy()
  })
})

describe('Classe et Mes objets', () => {
  it('la classe mène à Mes objets, achat et équipement compris', async () => {
    const u = userEvent.setup()
    // La tuile de l'accueil est grisée : on ouvre l'écran par le store.
    useStore.setState({ ecran: 'classe' })
    render(<App />)
    await u.click(screen.getByRole('button', { name: 'Mes objets' }))
    expect(screen.getAllByText('Mes objets').length).toBeGreaterThan(0)
    expect(screen.getByRole('button', { name: 'Chapeaux' })).toBeTruthy()
    expect(screen.getByText('Bonnet à pompon')).toBeTruthy()
    await u.click(screen.getByRole('button', { name: 'Tenues' }))
    expect(screen.getAllByText('Écharpe rayée').length).toBeGreaterThan(0)
  })

  it('un achat débite les pièces et l’objet devient équipé', async () => {
    const u = userEvent.setup()
    useStore.getState().modifier((d) => ({ ...d, pieces: 500 }))
    useStore.setState({ ecran: 'objets' })
    render(<App />)

    await u.click(screen.getByRole('button', { name: 'Tenues' }))
    const prixAvant = useStore.getState().donnees.pieces

    // Tant qu'aucun objet n'est choisi, le bouton d'achat invite à en choisir un.
    expect(screen.getByRole('button', { name: /Choisis un objet/ })).toBeTruthy()

    // On choisit un objet dans la grille, puis on achète depuis le bouton du bas.
    const carte = screen.getAllByRole('button').find((b) => {
      const m = /(\d+) pièces$/.exec(b.getAttribute('aria-label') ?? '')
      return m && Number(m[1]) > 0
    })
    await u.click(carte)
    await u.click(screen.getByRole('button', { name: /Acheter pour/ }))

    expect(useStore.getState().donnees.pieces).toBeLessThan(prixAvant)
    expect(useStore.getState().donnees.objets.possedes.length).toBe(1)
  })

  it('mes objets permet d’équiper et de déséquiper un objet déjà acheté', async () => {
    const u = userEvent.setup()
    useStore.getState().modifier((d) => ({
      ...d,
      pieces: 500,
      objets: { possedes: ['echarpe-rayee'], equipes: {} },
    }))
    useStore.setState({ ecran: 'objets' })
    render(<App />)

    expect(screen.getAllByText('Mes objets').length).toBeGreaterThan(0)
    await u.click(screen.getByRole('button', { name: 'Tenues' }))

    // Choisir l'objet dans la grille l'amène en aperçu, puis le bouton du bas l'équipe.
    await u.click(screen.getByRole('button', { name: /Écharpe rayée/ }))
    await u.click(screen.getByRole('button', { name: 'Porter cet objet' }))
    expect(useStore.getState().donnees.objets.equipes.cou).toBe('echarpe-rayee')

    await u.click(screen.getByRole('button', { name: 'Enlever' }))
    expect(useStore.getState().donnees.objets.equipes.cou).toBeUndefined()
  })

  it('les objets rares montrent leur condition en médailles d’or', async () => {
    const u = userEvent.setup()
    useStore.setState({ ecran: 'objets' })
    render(<App />)
    await u.click(screen.getByRole('button', { name: 'Tenues' }))
    expect(screen.getAllByText(/5 médailles d’or/).length).toBeGreaterThan(0)
  })
})

describe('Parents', () => {
  it('ouvre Tests par défaut, replie Progression, Fiches d’exercices et Menu Exercice', async () => {
    useStore.setState({ ecran: 'parents' })
    render(<App />)
    // Prénom, Transférer et Réinitialisation sont des sections fixes, toujours visibles.
    expect(screen.getByText('Personnage actif')).toBeTruthy()
    expect(screen.getByText('Effacer toute la partie')).toBeTruthy()
    // Tests démarre ouverte.
    expect(screen.getAllByText(/TS Maths/).length).toBeGreaterThan(0)
    // Progression, Fiches d'exercices et Menu Exercice démarrent repliées.
    expect(screen.queryByText('Compétence')).toBe(null)
    expect(screen.queryByText('Tous les sujets mélangés')).toBe(null)
    expect(screen.queryByRole('switch')).toBe(null)
  })

  it('masque un sujet du menu Exercice, qui disparaît de l’écran Exercice', async () => {
    const u = userEvent.setup()
    useStore.setState({ ecran: 'parents' })
    render(<App />)

    await u.click(screen.getByRole('button', { name: /^Configuration des sujets/ }))
    const interrupteur = screen.getByRole('switch', { name: /Afficher Additions dans le menu Exercice/ })
    expect(interrupteur.getAttribute('aria-checked')).toBe('true')

    await u.click(interrupteur)
    expect(interrupteur.getAttribute('aria-checked')).toBe('false')
    expect(useStore.getState().donnees.reglages.sujetsExerciceMasques).toContain('addition')

    await u.click(screen.getByRole('button', { name: "Retour à l'accueil" }))
    await u.click(screen.getByRole('button', { name: 'Exercice' }))
    expect(screen.queryByText('Additions')).toBe(null)

    // On remet le sujet pour ne pas contaminer les tests suivants.
    useStore.getState().reglerSujetExercice('addition', true)
  })

  it('Créer : crée un nouveau personnage à zéro si le nom n’existe pas', async () => {
    const u = userEvent.setup()
    useStore.setState({ ecran: 'parents' })
    useStore.getState().modifier((d) => ({ ...d, pieces: 250 }))
    render(<App />)
    await u.click(screen.getByRole('button', { name: 'Créer' }))
    const champNom = screen.getByLabelText('Nom de l’enfant')
    const champPrenom = screen.getByLabelText('Prénom de l’enfant')
    await u.type(champNom, 'dupont')
    await u.type(champPrenom, 'LINA')
    await u.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Créer' }))

    await waitFor(() => expect(useStore.getState().donnees.profil.prenom).toBe('Lina'))
    expect(useStore.getState().donnees.profil.nom).toBe('Dupont')
    // Nouveau personnage : tout repart à zéro, pas de fusion avec la progression précédente.
    expect(useStore.getState().donnees.pieces).toBe(0)
    // Changement de personnage : retour direct à l'accueil.
    await waitFor(() => expect(useStore.getState().ecran).toBe('accueil'))
  })

  it('Créer : bloque si le nom existe déjà dans la classe', async () => {
    const classe = await import('../services/classe.js')
    classe.trouverCamarade.mockResolvedValueOnce({
      deviceId: 'camarade-1',
      nom: 'martin',
      prenom: 'léa',
      sexe: 'garcon',
      equipes: {},
      pieces: 42,
    })

    const u = userEvent.setup()
    useStore.setState({ ecran: 'parents' })
    const identiteDepart = { nom: useStore.getState().donnees.profil.nom, prenom: useStore.getState().donnees.profil.prenom }
    render(<App />)
    await u.click(screen.getByRole('button', { name: 'Créer' }))
    await u.type(screen.getByLabelText('Nom de l’enfant'), 'Martin')
    await u.type(screen.getByLabelText('Prénom de l’enfant'), 'Léa')
    await u.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Créer' }))

    await screen.findByText(/existe déjà dans la classe/)
    expect(useStore.getState().donnees.profil.nom).toBe(identiteDepart.nom)
    expect(useStore.getState().donnees.profil.prenom).toBe(identiteDepart.prenom)
  })

  it('annule l’action en cours sans toucher au personnage actuel', async () => {
    const u = userEvent.setup()
    useStore.setState({ ecran: 'parents' })
    const identiteDepart = { nom: useStore.getState().donnees.profil.nom, prenom: useStore.getState().donnees.profil.prenom }
    render(<App />)
    await u.click(screen.getByRole('button', { name: 'Créer' }))
    await u.type(screen.getByLabelText('Nom de l’enfant'), 'Inconnu')
    await u.type(screen.getByLabelText('Prénom de l’enfant'), 'Personne')

    await u.click(await screen.findByRole('button', { name: 'Annuler' }))

    expect(useStore.getState().donnees.profil.nom).toBe(identiteDepart.nom)
    expect(useStore.getState().donnees.profil.prenom).toBe(identiteDepart.prenom)
  })

  it('Charger : reprend directement un camarade existant et revient à l’accueil', async () => {
    const classe = await import('../services/classe.js')
    classe.trouverCamarade.mockResolvedValueOnce({
      deviceId: 'camarade-1',
      nom: 'martin',
      prenom: 'léa',
      sexe: 'garcon',
      equipes: { tete: 'bonnet-ciel' },
      pieces: 42,
    })

    const u = userEvent.setup()
    useStore.setState({ ecran: 'parents' })
    render(<App />)
    await u.click(screen.getByRole('button', { name: 'Charger' }))
    await u.type(screen.getByLabelText('Nom de l’enfant'), 'Martin')
    await u.type(screen.getByLabelText('Prénom de l’enfant'), 'Léa')
    await u.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Charger' }))

    await waitFor(() => expect(useStore.getState().donnees.profil.prenom).toBe('léa'))
    expect(useStore.getState().donnees.profil.nom).toBe('martin')
    expect(useStore.getState().donnees.pieces).toBe(42)
    expect(useStore.getState().donnees.reglages.sexe).toBe('garcon')
    expect(useStore.getState().donnees.objets.equipes.tete).toBe('bonnet-ciel')
    expect(useStore.getState().donnees.objets.possedes).toContain('bonnet-ciel')
    // Sans reprendre aussi le deviceId du camarade, revenir ensuite à l'ancien
    // profil écraserait ses pièces en ligne (synchronisation sous le même id).
    expect(useStore.getState().donnees.deviceId).toBe('camarade-1')

    // Changement de personnage : retour direct à l'accueil.
    await waitFor(() => expect(useStore.getState().ecran).toBe('accueil'))
  })

  it('Charger : affiche une erreur si le nom n’existe pas', async () => {
    const u = userEvent.setup()
    useStore.setState({ ecran: 'parents' })
    render(<App />)
    await u.click(screen.getByRole('button', { name: 'Charger' }))
    await u.type(screen.getByLabelText('Nom de l’enfant'), 'Personne')
    await u.type(screen.getByLabelText('Prénom de l’enfant'), 'Inconnue')
    await u.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Charger' }))

    await screen.findByText(/Aucun personnage ne s’appelle/)
  })

  it('Modifier : renomme le personnage actif sur place, sans toucher à sa progression', async () => {
    const u = userEvent.setup()
    useStore.setState({ ecran: 'parents' })
    useStore.getState().modifier((d) => ({ ...d, pieces: 77 }))
    render(<App />)
    await u.click(screen.getByRole('button', { name: 'Modifier' }))
    const champPrenom = screen.getByLabelText('Prénom de l’enfant')
    await u.clear(champPrenom)
    await u.type(champPrenom, 'Emma')
    await u.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Modifier' }))

    await waitFor(() => expect(useStore.getState().donnees.profil.prenom).toBe('Emma'))
    // Même progression, seul le nom change.
    expect(useStore.getState().donnees.pieces).toBe(77)
    expect(await screen.findByRole('status')).toBeTruthy()
  })

  it('Modifier : bloque si le nouveau nom existe déjà dans la classe', async () => {
    const classe = await import('../services/classe.js')
    classe.trouverCamarade.mockResolvedValueOnce({
      deviceId: 'camarade-1',
      nom: 'martin',
      prenom: 'léa',
      sexe: 'garcon',
      equipes: {},
      pieces: 42,
    })

    const u = userEvent.setup()
    useStore.setState({ ecran: 'parents' })
    const identiteDepart = { nom: useStore.getState().donnees.profil.nom, prenom: useStore.getState().donnees.profil.prenom }
    render(<App />)
    await u.click(screen.getByRole('button', { name: 'Modifier' }))
    const champNom = screen.getByLabelText('Nom de l’enfant')
    const champPrenom = screen.getByLabelText('Prénom de l’enfant')
    await u.clear(champNom)
    await u.type(champNom, 'Martin')
    await u.clear(champPrenom)
    await u.type(champPrenom, 'Léa')
    await u.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Modifier' }))

    await screen.findByText(/existe déjà dans la classe/)
    expect(useStore.getState().donnees.profil.nom).toBe(identiteDepart.nom)
    expect(useStore.getState().donnees.profil.prenom).toBe(identiteDepart.prenom)
  })

  it('affiche l’analyse de l’élève avec les erreurs groupées par sujet', async () => {
    const u = userEvent.setup()
    useStore.getState().modifier((d) => ({
      ...d,
      erreurs: {
        'suite-numerique': { 'Se trompe de 10': 4, 'Se trompe de 1': 1 },
      },
    }))
    useStore.setState({ ecran: 'parents' })
    render(<App />)

    await u.click(screen.getByRole('button', { name: /^Analyse/ }))
    expect(screen.getByText(/Se trompe de 10/)).toBeTruthy()
    expect(screen.getByText(/4 fois/)).toBeTruthy()
  })

  it('liste les tests, et affiche les sujets d’un test quand on clique dessus', async () => {
    const u = userEvent.setup()
    useStore.setState({ ecran: 'parents' })
    render(<App />)

    expect(screen.getAllByText(/TS Maths/).length).toBeGreaterThan(0)

    // Les sujets n'apparaissent qu'après avoir cliqué sur le test.
    expect(screen.queryByText('Suite numérique')).toBe(null)
    await u.click(screen.getByRole('button', { name: /TS Maths/ }))
    expect(screen.getByText('Suite numérique')).toBeTruthy()

    // Un second clic replie à nouveau les sujets.
    await u.click(screen.getByRole('button', { name: /TS Maths/ }))
    expect(screen.queryByText('Suite numérique')).toBe(null)
  })

  it('demande confirmation avant d’effacer la partie', async () => {
    const u = userEvent.setup()
    useStore.getState().modifier((d) => ({ ...d, pieces: 400 }))
    useStore.setState({ ecran: 'parents' })
    render(<App />)

    await u.click(screen.getByRole('button', { name: 'Effacer toute la partie' }))
    expect(screen.getByText('Effacer toute la partie ?')).toBeTruthy()
    await u.click(screen.getByRole('button', { name: 'Annuler' }))
    expect(useStore.getState().donnees.pieces).toBe(400)

    await u.click(screen.getByRole('button', { name: 'Effacer toute la partie' }))
    await u.click(screen.getByRole('button', { name: 'Oui, tout effacer' }))
    expect(useStore.getState().donnees.pieces).toBe(0)
  })

  it('ouvre les fiches d’un sujet, avec les boutons PDF et impression', async () => {
    const u = userEvent.setup()
    useStore.setState({ ecran: 'parents' })
    render(<App />)
    await u.click(screen.getByRole('button', { name: /^Fiches d’exercices à imprimer/ }))
    await u.click(screen.getByRole('button', { name: /^Fiches d’exercices — Compter de 5 en 5/ }))

    // La fenêtre ne propose que les trois niveaux : la fiche, générée au
    // choix du niveau, s'ouvre en plein écran.
    expect(screen.getByText(/Fiches — Compter de 5 en 5/)).toBeTruthy()
    for (const nom of ['Facile', 'Moyen', 'Difficile']) {
      expect(screen.getAllByText(nom).length, nom).toBeGreaterThan(0)
    }
    expect(screen.queryByRole('button', { name: /Télécharger en PDF/ })).toBe(null)

    await u.click(screen.getByRole('button', { name: 'Fermer les fiches' }))
    expect(screen.queryByText(/Fiches — Compter de 5 en 5/)).toBe(null)
  })

  it('ouvre une fiche en plein écran, avec les boutons PDF et impression', async () => {
    const u = userEvent.setup()
    useStore.setState({ ecran: 'parents' })
    render(<App />)
    await u.click(screen.getByRole('button', { name: /^Fiches d’exercices à imprimer/ }))
    await u.click(screen.getByRole('button', { name: /^Fiches d’exercices — Compter de 5 en 5/ }))

    await u.click(screen.getByRole('button', { name: /^Fiche Difficile — Compter de 5 en 5/ }))

    // On a quitté la fenêtre pour une vraie page.
    expect(useStore.getState().ecran).toBe('fiche')
    expect(screen.queryByText(/^Fiches — /)).toBe(null)
    expect(screen.getByRole('button', { name: /Télécharger en PDF/ })).toBeTruthy()
    expect(screen.getByRole('button', { name: /Imprimer cette fiche/ })).toBeTruthy()
    expect(screen.getByText(/\d+ exercices/)).toBeTruthy()
    expect(useStore.getState().ficheOuverte.page.niveau).toBe(3)

    // « Une autre fiche » en tire une nouvelle, au même niveau.
    const avant = JSON.stringify(useStore.getState().ficheOuverte.page)
    await u.click(screen.getByRole('button', { name: /Une autre fiche/ }))
    expect(JSON.stringify(useStore.getState().ficheOuverte.page)).not.toBe(avant)
    expect(useStore.getState().ficheOuverte.niveau).toBe(3)

    // Et on revient aux parents.
    await u.click(screen.getByRole('button', { name: /Retour aux parents/ }))
    expect(useStore.getState().ecran).toBe('parents')
  })
})

describe('Exercice', () => {
  it('explique le geste de l’écran', async () => {
    const u = userEvent.setup()
    render(<App />)
    await u.click(screen.getByRole('button', { name: 'Exercice' }))
    expect(screen.getByText(/Qu’est-ce qu’on travaille/)).toBeTruthy()
    expect(screen.getByText(/Touche un sujet pour le choisir/)).toBeTruthy()
  })

  it('permet de choisir les compétences et lance 10 questions', async () => {
    const u = userEvent.setup()
    render(<App />)
    await u.click(screen.getByRole('button', { name: 'Exercice' }))
    expect(screen.getByRole('button', { name: /Tout mélanger/ })).toBeTruthy()
    await u.click(screen.getByRole('button', { name: /^Compter de 5 en 5/ }))
    await u.click(screen.getByRole('button', { name: /C’est parti/ }))
    expect(screen.getByText(/Question 1 sur 10/)).toBeTruthy()
  })

  it('laisse la joueuse choisir son niveau avant de jouer', async () => {
    const u = userEvent.setup()
    render(<App />)
    await u.click(screen.getByRole('button', { name: 'Exercice' }))

    expect(screen.getByText('Quel niveau ?')).toBeTruthy()
    const facile = screen.getByRole('button', { name: /^Facile$/ })
    const difficile = screen.getByRole('button', { name: /^Difficile$/ })

    // « Moyen » est proposé par défaut.
    expect(screen.getByRole('button', { name: /^Moyen$/ }).getAttribute('aria-pressed')).toBe('true')

    await u.click(difficile)
    expect(difficile.getAttribute('aria-pressed')).toBe('true')
    expect(facile.getAttribute('aria-pressed')).toBe('false')

    await u.click(screen.getByRole('button', { name: /C’est parti/ }))
    expect(useStore.getState().session.contexte.niveau).toBe(3)
  })
})

describe('Pied de page', () => {
  it('ouvre et ferme l’historique des versions', async () => {
    const u = userEvent.setup()
    render(<App />)

    await u.click(screen.getByRole('button', { name: /Dernière mise à jour/ }))
    expect(screen.getByRole('heading', { name: 'Historique des versions' })).toBeTruthy()
    expect(screen.getByText('Version 1.0.0')).toBeTruthy()

    await u.click(screen.getByRole('button', { name: /Fermer l'historique/ }))
    expect(screen.queryByRole('heading', { name: 'Historique des versions' })).toBe(null)
  })
})
