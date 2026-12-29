import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { place, Typeahead, type PlacementOptions } from './popup.js'

const view = { width: 1000, height: 800 },
    popup = { width: 200, height: 300 },
    options: PlacementOptions = { gap: 4, align: 'start', side: 'below', rtl: false },
    anchor = (left: number, top: number, width = 100, height = 40) => ({ left, top, right: left + width, bottom: top + height })

describe('place()', () => {
    it('opens below, from the start edge', () => {
        expect(place(anchor(100, 100), popup, view, options)).toEqual({ top: 144, left: 100, maxHeight: null, side: 'below' })
        expect(place(anchor(500, 100), popup, view, { ...options, rtl: true })).toMatchObject({ top: 144, left: 400 })
    })

    it('flips above without room below', () => {
        expect(place(anchor(100, 700), popup, view, options)).toEqual({ top: 396, left: 100, maxHeight: null, side: 'above' })
    })

    it('flips below without room above, when it prefers above', () => {
        expect(place(anchor(100, 20), { width: 80, height: 24 }, view, { ...options, side: 'above' })).toMatchObject({ top: 64, side: 'below' })
    })

    it('flips to the other edge of the anchor', () => {
        expect(place(anchor(880, 100), popup, view, options).left).toBe(780)
        expect(place(anchor(20, 100), popup, view, { ...options, rtl: true }).left).toBe(20)
    })

    it('stays 8px from the screen edges', () => {
        expect(place(anchor(-50, 100), popup, view, options).left).toBe(8)
        expect(place(anchor(950, 100, 100), popup, view, options).left).toBe(792)
        expect(place(anchor(0, 100, 20), { width: 100, height: 24 }, view, { ...options, align: 'center' }).left).toBe(8)
        // the anchor scrolled out of view
        expect(place(anchor(100, -400), popup, view, options).top).toBe(8)
        expect(place(anchor(100, 1200), popup, view, options).top).toBe(492)
    })

    it('scrolls inside on the side with the most room when it is too tall', () => {
        expect(place(anchor(100, 300), { width: 200, height: 2000 }, view, options)).toEqual({ top: 344, left: 100, maxHeight: 448, side: 'below' })
        expect(place(anchor(100, 500), { width: 200, height: 2000 }, view, options)).toEqual({ top: 8, left: 100, maxHeight: 488, side: 'above' })
    })

    it('is centered on the anchor', () => {
        expect(place(anchor(400, 400), { width: 60, height: 24 }, view, { ...options, align: 'center', side: 'above' })).toMatchObject({ top: 372, left: 420 })
    })
})

describe('Typeahead', () => {
    const labels = ['Apple', 'Banana', 'Blueberry', 'New York', 'New Zealand']

    beforeEach(() => { vi.useFakeTimers() })
    afterEach(() => { vi.useRealTimers() })

    it('moves on with the same letter, and around the end', () => {
        const typeahead = new Typeahead()

        expect(typeahead.find('b', labels, 0)).toBe(1)
        expect(typeahead.find('b', labels, 1)).toBe(2)
        expect(typeahead.find('b', labels, 2)).toBe(1)
    })

    it('finds a word, and starts again after a pause', () => {
        const typeahead = new Typeahead()
        let index = 0

        for (const key of 'new z') index = typeahead.find(key, labels, index)
        expect(index).toBe(4)

        vi.advanceTimersByTime(600)
        expect(typeahead.active).toBe(false)
        expect(typeahead.find('a', labels, index)).toBe(0)
        expect(typeahead.find('x', labels, index)).toBe(-1)
    })
})
