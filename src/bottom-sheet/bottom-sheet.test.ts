import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import mdBottomSheet, { type BottomSheet } from './index.js'

const $ = (id: string) => document.getElementById(id) as HTMLElement,
    open = () => ($('sheet') as unknown as { _mdBottomSheet: BottomSheet })._mdBottomSheet.isOpen

function pointer(el: Element, type: string, clientY: number, timeStamp: number): void {
    const e = new PointerEvent(type, { bubbles: true, isPrimary: true, pointerId: 1, clientY })

    Object.defineProperty(e, 'timeStamp', { value: timeStamp })
    el.dispatchEvent(e)
}

/** Drags down in steps of 100ms, or faster */
function drag(el: Element, distance: number, step = 100): void {
    pointer(el, 'pointerdown', 0, 0)
    for (let i = 1; i <= 4; i++) pointer(el, 'pointermove', 5 + distance * i / 4, i * step)
    pointer(el, 'pointerup', 5 + distance, 4 * step)
}

beforeEach(() => {
    vi.useFakeTimers()
    document.body.innerHTML = `
        <div id="sheet" class="md-bottom-sheet"><div class="md-bottom-sheet__panel" id="panel">
            <button id="handle" class="md-bottom-sheet__handle"></button>
            <div class="md-bottom-sheet__content" id="content">Text</div>
        </div></div>`
    Object.defineProperty($('panel'), 'offsetHeight', { value: 300 })
    mdBottomSheet()
    mdBottomSheet('#sheet', 'show')
})

afterEach(() => {
    mdBottomSheet('#sheet', 'destroy')
    vi.useRealTimers()
})

describe('mdBottomSheet()', () => {
    it('closes with a long drag, and snaps back after a short one', () => {
        drag($('handle'), 80)
        expect(open()).toBe(true)
        expect($('panel').style.transform).toBe('')
        drag($('handle'), 160)
        expect(open()).toBe(false)
    })

    it('closes with a short fling', () => {
        drag($('handle'), 80, 10)
        expect(open()).toBe(false)
    })

    it('does not close with a drag up, on the content, or cancelled by the browser', () => {
        drag($('handle'), -200, 10)
        drag($('content'), 250)
        pointer($('handle'), 'pointerdown', 0, 0)
        pointer($('handle'), 'pointermove', 10, 50)
        pointer($('handle'), 'pointermove', 280, 100)
        expect($('panel').style.transform).toBe('translateY(275px)')
        pointer($('handle'), 'pointercancel', 280, 110)
        expect(open()).toBe(true)
        expect($('panel').style.transform).toBe('')
    })

    it('closes with a click on the handle, but not with the one that ends a drag', () => {
        drag($('handle'), 40)
        $('handle').dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
        expect(open()).toBe(true)
        $('handle').click()
        expect(open()).toBe(false)
    })
})
