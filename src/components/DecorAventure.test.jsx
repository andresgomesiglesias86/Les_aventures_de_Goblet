import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { DecorMap, DecorMiniature, THEMES_DECOR } from './DecorAventure.jsx'
import maths from '../subjects/maths/index.js'
import francais from '../subjects/francais/index.js'

const themesDesMondes = [...maths.mondes, ...francais.mondes].map((m) => m.decor)

describe('décors d’aventure', () => {
  it('chaque décor utilisé par un monde est connu', () => {
    expect(THEMES_DECOR).toEqual(expect.arrayContaining(themesDesMondes))
  })

  it.each([
    ['carte', (theme) => <DecorMap theme={theme} largeur={350} hauteur={640} />],
    ['miniature', (theme) => <DecorMiniature theme={theme} />],
  ])('%s : chaque thème a son propre dessin', (_, dessiner) => {
    const dessins = THEMES_DECOR.map((theme) => renderToStaticMarkup(dessiner(theme)))
    expect(new Set(dessins).size).toBe(THEMES_DECOR.length)
    // Un thème inconnu s'affiche comme `ile`, sans mélange de décors.
    expect(renderToStaticMarkup(dessiner('inconnu'))).toBe(renderToStaticMarkup(dessiner('ile')))
  })
})
