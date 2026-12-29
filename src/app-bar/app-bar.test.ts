import { afterEach, beforeEach, describe, expect, it } from 'vitest'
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
