import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import mdAppBar from './index.js'

const $ = (id: string) => document.getElementById(id) as HTMLElement

function scroll(el: Element, top: number): void {
    el.scrollTop = top
    ;(el === document.documentElement ? document : el).dispatchEvent(new Event('scroll'))
}

beforeEach(() => {
    document.body.innerHTML = `
        <header id="page" class="md-app-bar md-app-bar--sticky"></header>
        <div id="box" style="overflow-y: auto"><div><header id="inner" class="md-app-bar md-app-bar--sticky"></header></div></div>
        <header id="plain" class="md-app-bar"></header>`
})

afterEach(() => {
    mdAppBar('.md-app-bar', 'destroy')
    document.documentElement.scrollTop = 0
})

/** jsdom has no layout: a page of 1000px in a window of 400px, with the app bar at the top and its text 100px high */
function layout(page = 1000, text = 100, top = 0): () => void {
    let resized = () => {}

    vi.stubGlobal('ResizeObserver', class {
        constructor(callback: () => void) { resized = callback }
        observe() {}
        disconnect() { resized = () => {} }
    })
    vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockImplementation(() => page)
    vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(400)
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
        return new DOMRect(0, this.matches('.md-app-bar') ? top - document.documentElement.scrollTop : 0, 0, this.matches('.md-app-bar__text') ? text : 0)
    })

    return () => resized()
}

describe('mdAppBar()', () => {
    it('follows the page, or the box around the app bar', () => {
        mdAppBar()
        expect($('page').dataset.mdScrolled).toBe('false')
        expect($('plain').dataset.mdScrolled).toBeUndefined()

        scroll(document.documentElement, 10)
        expect($('page').dataset.mdScrolled).toBe('true')
        expect($('inner').dataset.mdScrolled).toBe('false')

        scroll($('box'), 5)
        expect($('inner').dataset.mdScrolled).toBe('true')
        scroll($('box'), 0)
        expect($('inner').dataset.mdScrolled).toBe('false')
    })

    it('starts right on a page that is already scrolled, also with overflow on the body', () => {
        document.body.style.overflowX = 'hidden'
        document.documentElement.scrollTop = 10
        mdAppBar('#page')
        expect($('page').dataset.mdScrolled).toBe('true')
        document.body.removeAttribute('style')
    })

    it('cleans up', () => {
        mdAppBar('#page')
        mdAppBar('#page', 'destroy')
        expect($('page').dataset.mdScrolled).toBeUndefined()
        scroll(document.documentElement, 10)
        expect($('page').dataset.mdScrolled).toBeUndefined()
    })
})

describe('mdAppBar() with md-app-bar--shrink', () => {
    const small = () => $('bar').hasAttribute('data-md-small'),
        distance = () => $('bar').style.getPropertyValue('--md-app-bar-distance')

    beforeEach(() => {
        document.body.innerHTML = `
            <header id="bar" class="md-app-bar md-app-bar--medium md-app-bar--sticky md-app-bar--shrink">
                <button>Back</button>
                <div class="md-app-bar__text"><h1 id="title" class="md-app-bar__title">Mail</h1></div>
                <button>Search</button>
            </header>`
    })

    afterEach(() => {
        mdAppBar('#bar', 'destroy')
        vi.restoreAllMocks()
        vi.unstubAllGlobals()
    })

    it('gets small once its text has scrolled away, and large again further up', () => {
        layout()
        mdAppBar()
        expect(distance()).toBe('92px')
        expect(small()).toBe(false)

        scroll(document.documentElement, 50)
        expect(small()).toBe(false)
        expect($('bar').dataset.mdScrolled).toBe('false')
        expect($('bar').style.getPropertyValue('--md-app-bar-passed')).toBe('50px')

        scroll(document.documentElement, 92)
        expect(small()).toBe(true)
        expect($('bar').dataset.mdScrolled).toBe('true')

        // a small movement back doesn't make it flicker
        scroll(document.documentElement, 86)
        expect(small()).toBe(true)
        scroll(document.documentElement, 80)
        expect(small()).toBe(false)
        expect($('bar').dataset.mdScrolled).toBe('false')
    })

    it('measures only when the page leaves the top', () => {
        layout()
        mdAppBar()

        const measured = vi.mocked(Element.prototype.getBoundingClientRect)

        measured.mockClear()
        scroll(document.documentElement, 10)
        expect(measured).toHaveBeenCalled()
        measured.mockClear()
        scroll(document.documentElement, 20)
        scroll(document.documentElement, 200)
        expect(measured).not.toHaveBeenCalled()
    })

    it('draws the title twice, and hides the second one from screen readers', async () => {
        layout()
        mdAppBar()

        const copy = document.querySelector('.md-app-bar__small') as HTMLElement

        expect(copy.textContent).toBe('Mail')
        expect(copy.previousElementSibling?.className).toBe('md-app-bar__text')
        expect(copy.hasAttribute('inert')).toBe(true)
        expect(copy.getAttribute('aria-hidden')).toBe('true')
        expect(document.querySelectorAll('#title')).toHaveLength(1)

        $('title').textContent = 'Inbox'
        await new Promise(resolve => setTimeout(resolve))
        expect(document.querySelectorAll('.md-app-bar__small')).toHaveLength(1)
        expect(document.querySelector('.md-app-bar__small')?.textContent).toBe('Inbox')
    })

    it('starts small on a page that is already scrolled', () => {
        layout()
        document.documentElement.scrollTop = 300
        mdAppBar()
        expect(small()).toBe(true)
    })

    it('starts where the app bar gets to the top', () => {
        layout(1000, 100, 200)
        mdAppBar()
        scroll(document.documentElement, 200)
        expect(small()).toBe(false)
        scroll(document.documentElement, 292)
        expect(small()).toBe(true)
    })

    it('stays large if the page can hardly scroll', () => {
        layout(450)
        mdAppBar()
        scroll(document.documentElement, 50)
        expect(distance()).toBe('0px')
        expect(small()).toBe(false)
        expect($('bar').dataset.mdScrolled).toBe('true')
    })

    it('measures again when the size changes', () => {
        const resized = layout()

        mdAppBar()

        // the title wraps
        layout(1000, 136)
        resized()
        expect(distance()).toBe('128px')

        // a higher window
        layout(500, 136)
        window.dispatchEvent(new Event('resize'))
        expect(distance()).toBe('0px')
    })

    it('ignores a small app bar', () => {
        layout()
        $('bar').classList.remove('md-app-bar--medium')
        mdAppBar()
        expect(document.querySelector('.md-app-bar__small')).toBeNull()
        scroll(document.documentElement, 10)
        expect($('bar').dataset.mdScrolled).toBe('true')
    })

    it('cleans up', () => {
        layout()

        const before = $('bar').innerHTML

        mdAppBar()
        scroll(document.documentElement, 200)
        mdAppBar('#bar', 'destroy')
        expect($('bar').innerHTML).toBe(before)
        expect(small()).toBe(false)
        expect(distance()).toBe('')
        window.dispatchEvent(new Event('resize'))
        expect(distance()).toBe('')
    })
})
