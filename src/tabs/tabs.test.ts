import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import mdTabs, { type Tabs } from './index.js'

const $ = (id: string) => document.getElementById(id) as HTMLElement,
    instance = () => ($('tabs') as unknown as { _mdTabs: Tabs })._mdTabs,
    focused = () => document.activeElement?.id,
    mutations = () => new Promise(resolve => setTimeout(resolve))

function key(k: string, init: KeyboardEventInit = {}): KeyboardEvent {
    const e = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init })

    document.activeElement?.dispatchEvent(e)

    return e
}

// jsdom has no layout: tabs of 100px next to each other, with an indicator of 40px in the room for a label of 44px
function layout(): void {
    const computed = window.getComputedStyle.bind(window)

    vi.spyOn(window, 'getComputedStyle').mockImplementation((el, pseudo) => pseudo ? { left: '2px', width: '40px', right: '2px' } as CSSStyleDeclaration : computed(el))
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
        const index = Array.from(this.parentElement!.children).indexOf(this)

        return (this.id === 'tabs' ? { left: 0, width: 200 } : { left: index * 100, width: 100 }) as DOMRect
    })
}

beforeEach(() => {
    layout()
    document.body.innerHTML = `
        <div id="tabs" class="md-tabs">
            <button id="one" class="md-tabs__tab" aria-controls="panel-one">One</button>
            <button id="two" class="md-tabs__tab" aria-controls="panel-two" disabled>Two</button>
            <button id="three" class="md-tabs__tab" aria-controls="panel-three">Three</button>
            <button id="four" class="md-tabs__tab">Four</button>
        </div>
        <div id="panel-one">1</div>
        <div id="panel-two">2</div>
        <div id="panel-three">3</div>`
})

afterEach(() => {
    mdTabs('.md-tabs', 'destroy')
    mdTabs.defaults({})
    vi.restoreAllMocks()
})

describe('mdTabs()', () => {
    it('sets the roles and shows the first panel', () => {
        mdTabs()
        expect($('tabs').getAttribute('role')).toBe('tablist')
        expect($('one').getAttribute('role')).toBe('tab')
        expect($('one').getAttribute('aria-selected')).toBe('true')
        expect($('one').tabIndex).toBe(0)
        expect($('three').getAttribute('aria-selected')).toBe('false')
        expect($('three').tabIndex).toBe(-1)
        expect($('panel-one').getAttribute('role')).toBe('tabpanel')
        expect($('panel-one').getAttribute('aria-labelledby')).toBe('one')
        expect($('panel-one').hidden).toBe(false)
        expect($('panel-three').hidden).toBe(true)
    })

    it('starts at the marked tab, or at the option, without an event', () => {
        const changed = vi.fn()

        $('three').setAttribute('aria-selected', 'true')
        mdTabs({ events: { changed } })
        expect(instance().index).toBe(2)

        mdTabs('#tabs', 'destroy')
        mdTabs({ selected: 3, events: { changed } })
        expect(instance().selected).toBe($('four'))
        expect(changed).not.toHaveBeenCalled()
    })

    it('selects on a click', () => {
        const changed = vi.fn()

        mdTabs({ events: { changed } })
        $('three').click()
        expect($('panel-one').hidden).toBe(true)
        expect($('panel-three').hidden).toBe(false)
        expect($('three').tabIndex).toBe(0)
        expect(changed).toHaveBeenCalledExactlyOnceWith(instance())
        expect(instance().index).toBe(2)

        $('three').click()
        $('two').click()
        expect(changed).toHaveBeenCalledOnce()
    })

    it('moves the focus with the keyboard, past disabled tabs, without selecting', () => {
        mdTabs()
        $('one').focus()
        expect(key('ArrowRight').defaultPrevented).toBe(true)
        expect(focused()).toBe('three')
        expect(instance().selected).toBe($('one'))
        key('End')
        expect(focused()).toBe('four')
        key('ArrowRight')
        expect(focused()).toBe('one')
        key('ArrowLeft')
        expect(focused()).toBe('four')
        key('Home')
        expect(focused()).toBe('one')
        expect(key('Enter').defaultPrevented).toBe(false)
    })

    it('turns the arrows around in right-to-left', () => {
        $('tabs').style.direction = 'rtl'
        mdTabs()
        $('one').focus()
        key('ArrowLeft')
        expect(focused()).toBe('three')
    })

    it('leaves the shortcuts of the browser alone', () => {
        mdTabs()
        $('one').focus()
        expect(key('ArrowLeft', { altKey: true }).defaultPrevented).toBe(false)
        expect(focused()).toBe('one')
    })

    it('slides the indicator from the previous tab', () => {
        mdTabs()
        $('three').click()
        // from 30px and 70px on the screen, seen from the room of 228px to 272px
        expect($('three').style.getPropertyValue('--md-tab-left')).toBe('-198px')
        expect($('three').style.getPropertyValue('--md-tab-right')).toBe('202px')
        expect($('three').dataset.mdFrom).toBe('left')

        $('one').click()
        expect($('one').dataset.mdFrom).toBe('right')
        expect($('three').dataset.mdFrom).toBeUndefined()
    })

    it('scrolls to the selected and the focused tab', () => {
        mdTabs()
        $('tabs').scrollLeft = 0
        $('three').click()
        expect($('tabs').scrollLeft).toBe(150)
    })

    it('follows tabs that the page adds and removes', async () => {
        const changed = vi.fn()

        mdTabs({ events: { changed } })
        $('tabs').insertAdjacentHTML('afterbegin', '<button id="zero" class="md-tabs__tab">Zero</button>')
        await mutations()
        expect($('zero').getAttribute('role')).toBe('tab')
        expect(instance().index).toBe(1)
        expect(changed).not.toHaveBeenCalled()

        $('one').remove()
        await mutations()
        expect(instance().selected).toBe($('three'))
        expect(changed).toHaveBeenCalledOnce()

        $('four').remove()
        $('three').remove()
        await mutations()
        expect(instance().selected).toBe($('zero'))

        $('zero').remove()
        await mutations()
        expect(instance().index).toBe(-1)
    })

    it('applies the theme, dark and default options', () => {
        mdTabs.defaults({ theme: 'teal' })
        mdTabs({ dark: true })
        expect($('tabs').dataset.mdTheme).toBe('teal')
        expect($('tabs').style.colorScheme).toBe('dark')
    })

    it('cleans up', () => {
        mdTabs()
        $('three').click()
        mdTabs('#tabs', 'destroy')
        expect($('tabs').hasAttribute('role')).toBe(false)
        expect($('one').hasAttribute('tabindex')).toBe(false)
        expect($('panel-one').hidden).toBe(false)
        expect($('panel-one').hasAttribute('role')).toBe(false)
        $('one').click()
        expect($('panel-three').hidden).toBe(false)
        expect(instance()).toBeUndefined()
    })

    it('reports an unknown method', () => {
        expect(() => mdTabs('#tabs', 'select' as never)).toThrow('mdTabs: unknown method "select".')
    })
})
