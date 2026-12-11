import { afterEach, describe, expect, it } from 'vitest'
import { isEditableTarget } from '@/lib/hotkeys/isEditableTarget'

function mount(html: string): HTMLElement {
  const host = document.createElement('div')
  host.innerHTML = html
  document.body.append(host)
  return host
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('isEditableTarget', () => {
  it('detects editable targets', () => {
    const host = mount(
      '<input id="a" /><textarea id="b"></textarea><select id="c"></select>' +
        '<div contenteditable="true"><span id="d"></span></div>' +
        '<div contenteditable="false"><span id="e"></span></div><button id="f"></button>',
    )
    const byId = (id: string) => host.querySelector(`#${id}`)

    expect(isEditableTarget(byId('a'))).toBe(true)
    expect(isEditableTarget(byId('b'))).toBe(true)
    expect(isEditableTarget(byId('c'))).toBe(true)
    expect(isEditableTarget(byId('d'))).toBe(true)
    expect(isEditableTarget(byId('e'))).toBe(false)
    expect(isEditableTarget(byId('f'))).toBe(false)
    expect(isEditableTarget(document.body)).toBe(false)
    expect(isEditableTarget(null)).toBe(false)
    expect(isEditableTarget(window)).toBe(false)
  })
})
