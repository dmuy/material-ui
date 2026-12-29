import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import mdTooltip, { type Tooltip } from './index.js'

const $ = (id: string) => document.getElementById(id) as HTMLElement,
    open = (id: string) => ($(id) as unknown as { _mdTooltip: Tooltip })._mdTooltip.isOpen

function pointer(el: Element, type: string, pointerType = 'mouse'): PointerEvent {
    const e = new PointerEvent(type, { bubbles: type !== 'pointerenter' && type !== 'pointerleave', cancelable: true, pointerType })

    el.dispatchEvent(e)

    return e
}

beforeEach(() => {
    vi.useFakeTimers()
    document.body.innerHTML = `
        <button id="save" data-md-tooltip="Save the file" aria-describedby="help">Save</button>
        <button id="close" data-md-tooltip="Close"><svg></svg></button>
        <p id="help">Help</p>`
})

afterEach(() => {
    mdTooltip('button', 'destroy')
    mdTooltip.defaults({})
    vi.useRealTimers()
})

describe('mdTooltip()', () => {
    it('describes an element with a name, and names one without', () => {
        mdTooltip()

        const ids = $('save').getAttribute('aria-describedby')!.split(' ')

        expect(ids[0]).toBe('help')
        expect($(ids[1]).textContent).toBe('Save the file')
        expect($($('close').getAttribute('aria-labelledby') as string).textContent).toBe('Close')
        expect($('close').hasAttribute('aria-describedby')).toBe(false)
    })

    it('shows after a delay and stays while the pointer is on it', () => {
        mdTooltip()
        pointer($('save'), 'pointerenter')
        vi.advanceTimersByTime(400)
        expect(open('save')).toBe(false)
        vi.advanceTimersByTime(100)
        expect(open('save')).toBe(true)

        const popup = document.querySelector('.md-tooltip') as HTMLElement

        pointer($('save'), 'pointerleave')
        pointer(popup, 'pointerenter')
        vi.advanceTimersByTime(1000)
        expect(open('save')).toBe(true)
        pointer(popup, 'pointerleave')
        vi.advanceTimersByTime(1400)
        expect(open('save')).toBe(true)
        vi.advanceTimersByTime(100)
        expect(open('save')).toBe(false)
    })

    it('shows one at a time', () => {
        mdTooltip('#save', 'show')
        mdTooltip('#close', 'show')
        expect([open('save'), open('close')]).toEqual([false, true])
    })

    it('hides on Escape, which goes no further', () => {
        const outer = vi.fn()

        document.body.addEventListener('keydown', outer)
        mdTooltip('#save', 'show')
        $('save').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
        expect(open('save')).toBe(false)
        expect(outer).not.toHaveBeenCalled()
        $('save').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
        expect(outer).toHaveBeenCalledOnce()
        document.body.removeEventListener('keydown', outer)
    })

    it('shows on a long press, whose click does nothing', () => {
        const click = vi.fn()

        $('save').addEventListener('click', click)
        mdTooltip()

        // a tap
        pointer($('save'), 'pointerdown', 'touch')
        pointer($('save'), 'pointerup', 'touch')
        $('save').click()
        vi.advanceTimersByTime(600)
        expect(open('save')).toBe(false)
        expect(click).toHaveBeenCalledOnce()

        pointer($('save'), 'pointerdown', 'touch')
        vi.advanceTimersByTime(500)
        expect(open('save')).toBe(true)
        expect(pointer($('save'), 'contextmenu', 'touch').defaultPrevented).toBe(true)
        pointer($('save'), 'pointerup', 'touch')
        $('save').click()
        expect(click).toHaveBeenCalledOnce()
        vi.advanceTimersByTime(1500)
        expect(open('save')).toBe(false)
    })

    it('applies the options and calls back', () => {
        const shown = vi.fn(), hidden = vi.fn()

        mdTooltip.defaults({ theme: 'green' })
        mdTooltip('#help', { text: 'More', dark: false, events: { shown, hidden } })
        mdTooltip('#help', 'show')

        const popup = document.querySelector('.md-tooltip') as HTMLElement

        expect([popup.textContent, popup.dataset.mdTheme, popup.style.colorScheme]).toEqual(['More', 'green', 'light'])
        mdTooltip('#help', 'destroy')
        expect(shown).toHaveBeenCalledOnce()
        expect(hidden).toHaveBeenCalledOnce()
    })

    it('cleans up', () => {
        mdTooltip()
        mdTooltip('button', 'destroy')
        expect(document.querySelector('.md-tooltip')).toBeNull()
        expect($('save').getAttribute('aria-describedby')).toBe('help')
        expect($('close').hasAttribute('aria-labelledby')).toBe(false)
        pointer($('save'), 'pointerenter')
        vi.advanceTimersByTime(1000)
        expect(document.querySelector('.md-tooltip')).toBeNull()
    })
})
