import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import mdtimepicker, { type TimePickerOptions } from './index.js'
import type { MDTimePicker, PickerHost } from './picker.js'

function setup(value: string, options: TimePickerOptions = {}): MDTimePicker {
    const el = document.createElement('input') as PickerHost

    el.value = value
    document.body.appendChild(el)
    mdtimepicker(el, options)
    el._mdtimepicker!.show()
    vi.runAllTimers()

    return el._mdtimepicker!
}

function press(key: string, init: KeyboardEventInit = {}): KeyboardEvent {
    const e = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init })

    document.activeElement!.dispatchEvent(e)

    return e
}

const selected = (p: MDTimePicker) => [p.selected.hour, p.selected.minute]

beforeEach(() => {
    vi.useFakeTimers()
})

afterEach(() => {
    vi.useRealTimers()
    document.body.innerHTML = ''
})

describe('time picker keyboard', () => {
    it('changes the focused hour or minute, and focus shows its dial', () => {
        const picker = setup('10:58 AM'), { hour, minute } = picker.timepicker.timeHolder

        hour.focus()
        expect(press('ArrowUp').defaultPrevented).toBe(true)
        expect(selected(picker)).toEqual([11, 58])

        minute.focus()
        expect(picker.activeView).toBe('minutes')
        press('PageUp')
        expect(selected(picker)).toEqual([11, 3])
        press('ArrowDown')
        expect(selected(picker)).toEqual([11, 2])

        hour.focus()
        expect(picker.activeView).toBe('hours')
    })

    it('switches AM and PM when passing 12, and announces the hour', () => {
        const picker = setup('11:00 AM'), { hour, am, pm } = picker.timepicker.timeHolder

        hour.focus()
        expect(hour.getAttribute('aria-valuetext')).toBe('11 AM')
        press('ArrowUp')

        expect(hour.textContent).toBe('12')
        expect([hour.getAttribute('aria-valuenow'), hour.getAttribute('aria-valuetext')]).toEqual(['12', '12 PM'])
        expect([am, pm].map(b => b.getAttribute('aria-pressed'))).toEqual(['false', 'true'])
        am.click()
        expect(hour.getAttribute('aria-valuetext')).toBe('12 AM')
    })

    it('skips disabled values and wraps around the limits', () => {
        const picker = setup('5:00 PM', { minTime: '9:00 AM', maxTime: '5:00 PM' })

        picker.timepicker.timeHolder.hour.focus()
        press('ArrowUp')
        expect(picker.selected.hour).toBe(9)
        press('ArrowDown')
        expect(picker.selected.hour).toBe(17)

        // 5:00 PM is the only minute left in this hour
        picker.timepicker.timeHolder.minute.focus()
        press('ArrowUp')
        expect(picker.selected.minute).toBe(0)
    })

    it('moves by the interval, also from a value outside it', () => {
        const picker = setup('10:03 AM', { minuteInterval: 5, hourInterval: 2 }), { hour, minute } = picker.timepicker.timeHolder
        const minuteAfter = (from: number, key: string) => {
            picker.setMinute(from)
            press(key)

            return picker.selected.minute
        }

        minute.focus()
        expect([minuteAfter(3, 'ArrowUp'), minuteAfter(3, 'ArrowDown')]).toEqual([5, 0])
        expect([minuteAfter(3, 'PageUp'), minuteAfter(3, 'PageDown')]).toEqual([10, 55])
        expect([minuteAfter(55, 'ArrowUp'), minuteAfter(0, 'PageDown')]).toEqual([0, 55])

        hour.focus()
        press('ArrowUp')
        expect(picker.selected.hour).toBe(12)
    })

    it('keeps a greyed out OK in the Tab order', () => {
        const picker = setup('10:03 AM', { minuteInterval: 5 }), ok = picker.timepicker.clockHolder.buttonsHolder.btnOk

        expect(ok.getAttribute('aria-disabled')).toBe('true')
        press('Tab', { shiftKey: true })
        expect(document.activeElement).toBe(ok)
        press('Tab')
        expect(document.activeElement).toBe(picker.timepicker.timeHolder.hour)
    })

    it('keeps Tab within the picker', () => {
        const picker = setup('10:00 AM'), { timeHolder, clockHolder } = picker.timepicker, ok = clockHolder.buttonsHolder.btnOk

        expect(document.activeElement).toBe(picker.timepicker.wrapper)
        press('Tab', { shiftKey: true })
        expect(document.activeElement).toBe(ok)
        press('Tab')
        expect(document.activeElement).toBe(timeHolder.hour)
    })

    it('does not reopen while Enter is held down, nor submit the form', () => {
        const picker = setup('10:00 AM')

        picker.hide()
        vi.runAllTimers()
        expect(document.activeElement).toBe(picker.input)

        expect(press('Enter', { repeat: true }).defaultPrevented).toBe(true)
        vi.runAllTimers()
        expect(picker.visible).toBe(false)
    })

    it('marks the selected and disabled digits', () => {
        const picker = setup('10:00 AM', { minTime: '9:00 AM' })
        const digit = (hour: number) => picker.timepicker.clockHolder.clock.hours.querySelector(`[data-hour="${hour}"]`)!

        expect([10, 11].map(h => digit(h).getAttribute('aria-selected'))).toEqual(['true', 'false'])
        expect([8, 9].map(h => digit(h).getAttribute('aria-disabled'))).toEqual(['true', 'false'])
    })
})
