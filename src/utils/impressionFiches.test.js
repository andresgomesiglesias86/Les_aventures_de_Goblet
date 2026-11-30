import { describe, it, expect, vi } from 'vitest'
import { imprimerFiches } from './impressionFiches.js'
import { fichesDe } from '../data/fiches.js'

/** Fausse fenêtre d'impression : on garde le HTML écrit pour l'inspecter. */
function fausseFenetre({ bloquee = false } = {}) {
  const ecrit = []
  const onglet = {
    document: {
      readyState: 'complete',
      open: vi.fn(),
      write: (html) => ecrit.push(html),
      close: vi.fn(),
    },
    focus: vi.fn(),
    print: vi.fn(),
    addEventListener: vi.fn(),
  }
  return {
    onglet,
    html: () => ecrit.join(''),
    fenetre: { open: vi.fn(() => (bloquee ? null : onglet)) },
  }
}

const competence = { id: 'bonds-5', nom: 'Compter de 5 en 5' }

describe('impression des fiches', () => {
  it('écrit une page A4 et lance l’impression', () => {
    const f = fausseFenetre()
    const pages = fichesDe('bonds-5').slice(0, 1)

    expect(imprimerFiches({ competence, pages, fenetre: f.fenetre })).toBe(true)

    const html = f.html()
    expect(html).toContain('size: A4')
    expect(html).toContain(pages[0].titre)
    expect(html).toContain(pages[0].consigne)
    // Un emplacement pour le nom et la date, comme sur une fiche de classe.
    expect(html).toContain('Nom')
    expect(html).toContain('Date')
    expect(f.onglet.print).toHaveBeenCalled()
  })

  it('met une page par fiche quand on imprime tout', () => {
    const f = fausseFenetre()
    const pages = fichesDe('bonds-5')
    imprimerFiches({ competence, pages, fenetre: f.fenetre })

    const html = f.html()
    for (const page of pages) expect(html).toContain(page.titre)
    expect(html.match(/class="feuille"/g)).toHaveLength(pages.length)
    expect(html).toContain(`fiche 1 sur ${pages.length}`)
  })

  it('transforme les trous en cases à remplir', () => {
    const f = fausseFenetre()
    imprimerFiches({
      competence,
      pages: [
        {
          titre: 'Essai',
          consigne: 'Complète.',
          blocs: [{ type: 'lignes', intitule: 'Complète.', lignes: [[5, null, 15]] }],
        },
      ],
      fenetre: f.fenetre,
    })

    const html = f.html()
    expect(html).toContain('class="trou"')
    expect(html).toContain('>5<')
    expect(html).toContain('>15<')
  })

  it('échappe le texte des fiches', () => {
    const f = fausseFenetre()
    imprimerFiches({
      competence: { id: 'x', nom: 'Maths <script>' },
      pages: [
        {
          titre: '5 > 3 & 2 < 4',
          consigne: 'Compare.',
          blocs: [{ type: 'texte', intitule: 'Range.', enonces: ['<b>12</b>'] }],
        },
      ],
      fenetre: f.fenetre,
    })

    const html = f.html()
    expect(html).toContain('5 &gt; 3 &amp; 2 &lt; 4')
    expect(html).toContain('&lt;b&gt;12&lt;/b&gt;')
    expect(html).not.toContain('<script>')
  })

  it('rend faux sans page à imprimer', () => {
    const f = fausseFenetre()
    expect(imprimerFiches({ competence, pages: [], fenetre: f.fenetre })).toBe(false)
    expect(f.fenetre.open).not.toHaveBeenCalled()
  })

  it('rend faux si le navigateur bloque la fenêtre', () => {
    const f = fausseFenetre({ bloquee: true })
    const pages = fichesDe('bonds-5').slice(0, 1)
    expect(imprimerFiches({ competence, pages, fenetre: f.fenetre })).toBe(false)
  })
})
