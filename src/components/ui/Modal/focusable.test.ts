import { afterEach, describe, expect, it } from 'vitest'
import { getFocusableElements } from './focusable'

function mount(html: string): HTMLElement {
  const root = document.createElement('div')
  root.innerHTML = html
  document.body.appendChild(root)
  return root
}

describe('getFocusableElements', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('returns enabled tab stops in DOM order and skips the rest', () => {
    const root = mount(`
      <button id="a">A</button>
      <button id="off" disabled>Off</button>
      <button id="roving" tabindex="-1">Roving</button>
      <input id="hidden" type="hidden" />
      <input id="text" />
      <a id="link" href="#x">Link</a>
      <a id="anchor">No href</a>
      <div id="custom" tabindex="0"></div>
    `)

    const ids = getFocusableElements(root).map((el) => el.id)
    expect(ids).toEqual(['a', 'text', 'link', 'custom'])
  })

  it('returns an empty list when nothing is focusable', () => {
    const root = mount('<p>Read only</p>')
    expect(getFocusableElements(root)).toEqual([])
  })
})
