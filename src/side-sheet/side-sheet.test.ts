import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import mdSideSheet, { type SideSheet } from './index.js'

const $ = (id: string) => document.getElementById(id) as HTMLElement,
    open = (id = 'sheet') => $(id).classList.contains('md-side-sheet--open'),
    overflow = () => document.documentElement.style.overflow

function press(el: Element): void {
    el.dispatchEvent(new Event('pointerdown', { bubbles: true }))
}

function key(k: string, init: KeyboardEventInit = {}): KeyboardEvent {
    const e = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init })

    document.activeElement?.dispatchEvent(e)

    return e
}

beforeEach(() => {
    vi.useFakeTimers()
    document.body.innerHTML = `
        <button id="button">Open</button>
        <div id="sheet" class="md-side-sheet"><div class="md-side-sheet__panel" id="panel"><button id="first">1</button><button id="last">2</button></div></div>
        <div id="second" class="md-side-sheet md-side-sheet--drawer"><div class="md-side-sheet__panel"></div></div>
        <div id="standard" class="md-side-sheet md-side-sheet--standard"><div class="md-side-sheet__panel"><a id="link" href="#">x</a></div></div>`
    $('button').focus()
})

afterEach(() => {
    mdSideSheet('.md-side-sheet', 'destroy')
    mdSideSheet.defaults({})
    vi.useRealTimers()
})

describe('mdSideSheet()', () => {
    it('is modal: takes the focus, locks the page and gives the focus back', () => {
        const shown = vi.fn(), hidden = vi.fn()

        mdSideSheet('#sheet', { events: { shown, hidden } })
        mdSideSheet('#sheet', 'show')
        expect($('sheet').getAttribute('role')).toBe('dialog')
        expect($('sheet').getAttribute('aria-modal')).toBe('true')
        expect(document.activeElement).toBe($('sheet'))
        expect(overflow()).toBe('hidden')
        expect(shown).toHaveBeenCalledOnce()

        expect(key('Escape').defaultPrevented).toBe(true)
        expect(open()).toBe(false)
        expect(document.activeElement).toBe($('button'))
        expect(overflow()).toBe('')
        expect(hidden).not.toHaveBeenCalled()
        vi.advanceTimersByTime(200)
        expect(hidden).toHaveBeenCalledOnce()
    })

    it('keeps Tab inside', () => {
        mdSideSheet('#sheet', 'show')
        $('last').focus()
        expect(key('Tab').defaultPrevented).toBe(true)
        expect(document.activeElement).toBe($('first'))
        key('Tab', { shiftKey: true })
        expect(document.activeElement).toBe($('last'))
    })

    it('closes on a click on the scrim, but not at the end of a selection', () => {
        mdSideSheet('#sheet', 'show')
        press($('panel'))
        $('panel').click()
        $('sheet').click()
        expect(open()).toBe(true)
        press($('sheet'))
        $('sheet').click()
        expect(open()).toBe(false)
    })

    it('unlocks the page after the last sheet', () => {
        mdSideSheet('#sheet', 'show')
        mdSideSheet('#second', 'show')
        mdSideSheet('#sheet', 'hide')
        expect(overflow()).toBe('hidden')
        mdSideSheet('#second', 'destroy')
        expect(overflow()).toBe('')
    })

    it('standard: is part of the page', () => {
        mdSideSheet('#standard', 'toggle')
        expect(open('standard')).toBe(true)
        expect(document.activeElement).toBe($('button'))
        expect(overflow()).toBe('')
        expect($('standard').hasAttribute('role')).toBe(false)
        $('link').focus()
        expect(key('Escape').defaultPrevented).toBe(false)
        mdSideSheet('#standard', 'toggle')
        expect(open('standard')).toBe(false)
        expect(document.activeElement).toBe($('button'))
    })

    it('is shown from the start with its open class', () => {
        $('standard').classList.add('md-side-sheet--open')
        mdSideSheet()
        expect(($('standard') as unknown as { _mdSideSheet: SideSheet })._mdSideSheet.isOpen).toBe(true)
    })

    it('applies the theme, dark and default options', () => {
        mdSideSheet.defaults({ theme: 'indigo' })
        mdSideSheet('#sheet', { dark: 'auto' })
        expect([$('sheet').dataset.mdTheme, $('sheet').style.colorScheme]).toEqual(['indigo', 'light dark'])
    })
})
