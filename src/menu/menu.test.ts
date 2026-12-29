import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import mdMenu, { type Menu } from './index.js'

const $ = (id: string) => document.getElementById(id) as HTMLElement,
    instance = () => ($('menu') as unknown as { _mdMenu: Menu })._mdMenu,
    focused = () => document.activeElement?.id

function key(k: string, init: KeyboardEventInit = {}): KeyboardEvent {
    const e = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init })

    document.activeElement?.dispatchEvent(e)

    return e
}

beforeEach(() => {
    document.body.innerHTML = `
        <button id="button" aria-controls="menu">Open</button>
        <div id="menu" class="md-menu">
            <button id="copy" class="md-menu__item">Copy</button>
            <button id="paste" class="md-menu__item" disabled>Paste</button>
            <a id="link" class="md-menu__item" href="#there">Link</a>
            <hr>
            <button id="share" class="md-menu__item" aria-disabled="true">Share</button>
            <button id="delete" class="md-menu__item">Delete</button>
        </div>
        <button id="other">Other</button>`
})

afterEach(() => {
    mdMenu('.md-menu', 'destroy')
    mdMenu.defaults({})
})

describe('mdMenu()', () => {
    it('scrolls only when the items are taller than the menu', () => {
        mdMenu()
        Object.defineProperty($('menu'), 'clientHeight', { value: 100 })
        Object.defineProperty($('delete'), 'offsetHeight', { value: 44, configurable: true })
        Object.defineProperty($('delete'), 'offsetTop', { value: 52, configurable: true })
        $('button').click()
        expect($('menu').style.overflowY).toBe('hidden')

        $('button').click()
        Object.defineProperty($('delete'), 'offsetTop', { value: 200 })
        $('button').click()
        expect($('menu').style.overflowY).toBe('auto')
    })

    it('sets the roles and opens on a click', () => {
        const shown = vi.fn(), hidden = vi.fn()

        mdMenu({ events: { shown, hidden } })
        expect($('button').getAttribute('aria-haspopup')).toBe('menu')
        expect($('button').getAttribute('aria-expanded')).toBe('false')

        $('button').click()
        expect($('button').getAttribute('aria-expanded')).toBe('true')
        expect($('menu').getAttribute('role')).toBe('menu')
        expect($('copy').getAttribute('role')).toBe('menuitem')
        expect(focused()).toBe('copy')
        expect(shown).toHaveBeenCalledExactlyOnceWith(instance())

        $('button').click()
        expect(instance().isOpen).toBe(false)
        expect(hidden).toHaveBeenCalledOnce()
    })

    it('moves with the keyboard, past disabled items', () => {
        mdMenu()
        $('button').focus()
        key('ArrowUp')
        expect(focused()).toBe('delete')
        key('ArrowDown')
        expect(focused()).toBe('copy')
        key('ArrowDown')
        expect(focused()).toBe('link')
        key('End')
        expect(focused()).toBe('delete')
        key('Home')
        expect(focused()).toBe('copy')
        key('d')
        expect(focused()).toBe('delete')
    })

    it('returns the focus on Escape, which goes no further', () => {
        const outer = vi.fn()

        document.body.addEventListener('keydown', outer, { once: true })
        mdMenu('#menu', 'show')
        expect(key('Escape').defaultPrevented).toBe(true)
        expect(outer).not.toHaveBeenCalled()
        expect(instance().isOpen).toBe(false)
        expect(focused()).toBe('button')
        document.body.removeEventListener('keydown', outer)
    })

    it('closes on Tab and lets the browser move on from the button', () => {
        mdMenu('#menu', 'show')
        expect(key('Tab').defaultPrevented).toBe(false)
        expect(instance().isOpen).toBe(false)
        expect(focused()).toBe('button')
    })

    it('closes before the handler of a chosen item runs', () => {
        mdMenu('#menu', 'show')

        let open: boolean | undefined

        $('copy').addEventListener('click', () => {
            open = instance().isOpen
            $('other').focus()
        })
        $('copy').click()
        expect(open).toBe(false)
        expect(focused()).toBe('other')
    })

    it('ignores items with aria-disabled', () => {
        const click = vi.fn()

        $('share').addEventListener('click', click)
        mdMenu('#menu', 'show')
        $('share').click()
        expect(click).not.toHaveBeenCalled()
        expect(instance().isOpen).toBe(true)
    })

    it('ignores the repeats of the key that opened it', () => {
        mdMenu('#menu', 'show')
        expect(key('Enter', { repeat: true }).defaultPrevented).toBe(true)
        expect(key('Enter').defaultPrevented).toBe(false)
    })

    it('closes on a press outside, a resize and a scroll outside', async () => {
        const frame = () => new Promise(resolve => requestAnimationFrame(resolve))

        mdMenu('#menu', 'show')
        $('copy').dispatchEvent(new Event('pointerdown', { bubbles: true }))
        $('button').dispatchEvent(new Event('pointerdown', { bubbles: true }))
        expect(instance().isOpen).toBe(true)
        $('other').dispatchEvent(new Event('pointerdown', { bubbles: true }))
        expect(instance().isOpen).toBe(false)

        mdMenu('#menu', 'show')
        window.dispatchEvent(new Event('resize'))
        expect(instance().isOpen).toBe(false)

        mdMenu('#menu', 'show')
        await frame()
        $('menu').dispatchEvent(new Event('scroll'))
        expect(instance().isOpen).toBe(true)
        document.dispatchEvent(new Event('scroll'))
        expect(instance().isOpen).toBe(false)
    })

    it('keeps the focus in the menu when the focused item is removed', async () => {
        mdMenu('#menu', 'show')
        $('copy').remove()
        await new Promise(resolve => setTimeout(resolve))
        expect(focused()).toBe('link')
    })

    it('applies the theme, dark and default options', () => {
        mdMenu.defaults({ theme: 'teal' })
        mdMenu({ dark: true })
        expect($('menu').dataset.mdTheme).toBe('teal')
        expect($('menu').style.colorScheme).toBe('dark')
    })

    it('needs a button', () => {
        $('button').removeAttribute('aria-controls')
        expect(() => mdMenu()).toThrow('no button found')
        mdMenu({ opener: '#button' })
        expect($('button').getAttribute('aria-controls')).toBe('menu')
    })

    it('cleans up', () => {
        mdMenu('#menu', 'show')
        mdMenu('#menu', 'destroy')
        expect($('menu').hasAttribute('popover')).toBe(false)
        expect($('button').hasAttribute('aria-expanded')).toBe(false)
        $('button').click()
        expect(instance()).toBeUndefined()
        expect(focused()).toBe('button')
    })

    it('opens from a chip, and tells screen readers which item is chosen', () => {
        document.body.innerHTML = `
            <button id="button" class="md-chip md-chip--filter md-chip--menu" aria-controls="menu"><span>Activity</span><span class="md-chip__arrow"></span></button>
            <div id="menu" class="md-menu">
                <button id="any" class="md-menu__item" role="menuitemradio" aria-checked="true">Any</button>
                <button id="walk" class="md-menu__item" role="menuitemradio" aria-checked="false">Walking</button>
                <button id="reset" class="md-menu__item" role="button">Reset</button>
            </div>`
        mdMenu()
        $('walk').addEventListener('click', () => {
            $('any').setAttribute('aria-checked', 'false')
            $('walk').setAttribute('aria-checked', 'true')
            $('button').classList.add('md-chip--selected')
            $('button').firstElementChild!.textContent = 'Walking'
        })

        // also from the arrow in the chip
        ;($('button').lastElementChild as HTMLElement).click()
        expect($('button').getAttribute('aria-expanded')).toBe('true')
        expect($('button').getAttribute('aria-haspopup')).toBe('menu')
        expect(['any', 'walk', 'reset'].map(id => $(id).getAttribute('role'))).toEqual(['menuitemradio', 'menuitemradio', 'menuitem'])

        key('w')
        expect(focused()).toBe('walk')
        $('walk').click()
        expect($('button').getAttribute('aria-expanded')).toBe('false')
        expect(focused()).toBe('button')

        $('button').click()
        expect($('walk').getAttribute('role')).toBe('menuitemradio')
        expect($('walk').getAttribute('aria-checked')).toBe('true')
    })

    it('reports an unknown method', () => {
        expect(() => mdMenu('#menu', 'open' as never)).toThrow('mdMenu: unknown method "open".')
    })
})
