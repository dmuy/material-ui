import { MDTP_DATA, HOUR_START_DEG, HOUR_DEG_INCR, MIN_START_DEG, MIN_DEG_INCR, END_DEG, VIEW_ANIM_SPEED, HIDE_ANIM_SPEED } from './vars.js'
import { applyPickerTheme, createButton, createElem, setAttributes, toggleClass, trapTab } from '../shared/helpers.js'
import { pad, triggerChange } from './helpers.js'
import { Time, parseTime } from './time.js'
import type { Period, TimeChangedData, TimePickerConfig, TimePickerEvents, TimePickerView } from './types.js'

/** Input element that holds a time picker instance */
export interface PickerHost extends HTMLInputElement {
    [MDTP_DATA]?: MDTimePicker
}

type Timer = ReturnType<typeof setTimeout> | undefined

/** Keys that change the focused hour or minute, and by how much */
const STEP_KEYS: Record<string, number | undefined> = { ArrowUp: 1, ArrowDown: -1, PageUp: 5, PageDown: -5 }

const spinButton = (className: string, label: string, max: number) => createElem('span', {
    class: className, role: 'spinbutton', tabindex: 0, 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': max
})

/**
 * Time picker class
 */
export class MDTimePicker {
    /** `true` while the time picker is shown */
    visible = false
    /** Current clock view */
    activeView: TimePickerView = 'hours'
    /** Input element the time picker is attached to */
    readonly input: PickerHost
    /** Resolved configuration */
    readonly config: TimePickerConfig
    /** Committed time value */
    time = new Time(0, 0)
    /** Time currently selected in the UI (committed on Ok) */
    selected = new Time(0, 0)
    /** Minimum time constraint */
    minTime?: string | null
    /** Maximum time constraint */
    maxTime?: string | null
    /** Time picker elements */
    readonly timepicker = {
        overlay: createElem('div', { class: 'mdtimepicker hidden' }),
        wrapper: createElem('div', { class: 'mdtp__wrapper', tabindex: -1, role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Select time' }),
        timeHolder: {
            wrapper: createElem('section', { class: 'mdtp__time_holder' }),
            hour: spinButton('mdtp__time_h', 'Hour', 23),
            dots: createElem('span', { class: 'mdtp__timedots', 'aria-hidden': 'true' }, ':'),
            minute: spinButton('mdtp__time_m', 'Minute', 59),
            am_pm: createElem('div', { class: 'mdtp__ampm' }),
            am: createButton('mdtp__am', 'AM'),
            pm: createButton('mdtp__pm', 'PM')
        },
        clockHolder: {
            wrapper: createElem('section', { class: 'mdtp__clock_holder' }),
            clock: {
                wrapper: createElem('div', { class: 'mdtp__clock' }),
                dot: createElem('span', { class: 'mdtp__clock_dot' }),
                hand: createElem('span', { class: 'mdtp__hand' }),
                hours: createElem('div', { class: 'mdtp__hour_holder', role: 'listbox', 'aria-label': 'Hour' }),
                minutes: createElem('div', { class: 'mdtp__minute_holder', role: 'listbox', 'aria-label': 'Minute' })
            },
            buttonsHolder: {
                wrapper: createElem('div', { class: 'mdtp__buttons' }),
                btnClear: createButton('mdtp__button clear-btn', 'Clear'),
                btnOk: createButton('mdtp__button ok', 'OK'),
                btnCancel: createButton('mdtp__button cancel', 'Cancel')
            }
        }
    }

    /** Clockwise angle of the clock hand; not reduced to one turn, so that it takes the shortest way */
    private handAngle = 0
    private hTimeout: Timer
    private mTimeout: Timer
    private visibilityTimeout: Timer
    private readonly wasReadOnly: boolean
    /** Hour digits with their clockwise angle from 12 o'clock, used to map pointer positions */
    private readonly hourPositions: Array<{ digit: number, angle: number, inner: boolean }> = []
    /** Pointer currently dragging the clock hand */
    private dragPointer: number | null = null
    /** `true` once the current pointer gesture has selected a value */
    private dragSelected = false
    private readonly onInputClick = (): void => { this.show() }
    private readonly onInputKeydown = (e: KeyboardEvent): void => {
        if (e.key !== 'Enter') return

        e.preventDefault()
        // Enter still held down from the OK button must not reopen it
        if (!e.repeat) this.show()
    }

    /**
     * Creates a time picker object
     * @param el Input element
     * @param config Time picker configurations
     */
    constructor(el: HTMLInputElement, config: TimePickerConfig) {
        const picker = this.timepicker

        this.input = el
        this.config = config
        this.wasReadOnly = el.readOnly
        this.input.readOnly = true
        this.input.setAttribute('aria-haspopup', 'dialog')

        this.setMinTime(this.input.dataset.mintime || this.config.minTime)
        this.setMaxTime(this.input.dataset.maxtime || this.config.maxTime)

        document.body.appendChild(this.setup())

        picker.overlay.addEventListener('click', () => this.hide())
        picker.wrapper.addEventListener('click', e => e.stopPropagation())
        picker.wrapper.addEventListener('keydown', e => {
            if (e.key === 'Escape') this.hide()
            else if (e.key === 'Tab') trapTab(e, picker.wrapper, Array.from(picker.wrapper.querySelectorAll<HTMLElement>('button, [tabindex="0"]')))
        })

        picker.timeHolder.am.addEventListener('click', () => {
            if (this.selected.getPeriod() !== 'AM') this.setPeriod('am')
        })
        picker.timeHolder.pm.addEventListener('click', () => {
            if (this.selected.getPeriod() !== 'PM') this.setPeriod('pm')
        })
        this.bindTimeBox(picker.timeHolder.hour, 'hours')
        this.bindTimeBox(picker.timeHolder.minute, 'minutes')

        picker.clockHolder.buttonsHolder.btnOk.addEventListener('click', () => {
            const selected = this.selected

            // the input may have been disabled while the picker was open
            if (this.isInputDisabled()) return this.hide()

            if (this.isDisabled(selected.getHour(), selected.getMinutes(), false)) return

            this.setValue(selected)

            const formatted = this.getFormattedTime()

            this.triggerChange({ time: formatted.time, value: formatted.value })
            this.hide()
        })

        picker.clockHolder.buttonsHolder.btnCancel.addEventListener('click', () => this.hide())

        if (this.config.clearBtn) {
            picker.clockHolder.buttonsHolder.btnClear.addEventListener('click', () => {
                if (this.isInputDisabled()) return this.hide()

                this.input.value = ''
                setAttributes(this.input, { value: '', 'data-time': null })

                this.triggerChange({ time: null, value: '' })
                this.hide()
            })
        }

        this.input.addEventListener('keydown', this.onInputKeydown)
        this.input.addEventListener('click', this.onInputClick)

        const initial = this.input.value !== '' ? this.parseTime(this.input.value) : null

        if (initial && initial.isValid()) this.setValue(initial)
        else this.time = this.getSystemTime()

        this.resetSelected()
        this.switchView(this.activeView)

        this.emit('ready')
    }

    /**
     * Sets the hour value of the selected time
     * @param hour Hour value (0 - 23)
     */
    setHour(hour: number): void {
        if (hour === undefined) throw new Error('Expecting a value.')

        const is12Hour = !this.config.is24hour

        this.selected.setHour(hour)

        const selectedH = this.selected.getHour(is12Hour)

        this.timepicker.timeHolder.hour.textContent = pad(selectedH)
        this.describeHour()

        this.timepicker.clockHolder.clock.hours.querySelectorAll<HTMLElement>('.mdtp__digit').forEach(div => {
            setSelected(div, Number(div.dataset.hour) === selectedH)
        })
        this.moveHand()
    }

    /**
     * Sets the minute value of the selected time
     * @param minute Minute value (0 - 59)
     */
    setMinute(minute: number): void {
        if (minute === undefined) throw new Error('Expecting a value.')

        const value = Number(minute)

        this.selected.setMinutes(value)
        this.timepicker.timeHolder.minute.textContent = pad(value)
        this.timepicker.timeHolder.minute.setAttribute('aria-valuenow', String(value))

        this.timepicker.clockHolder.clock.minutes.querySelectorAll<HTMLElement>('.mdtp__digit').forEach(div => {
            setSelected(div, Number(div.dataset.minute) === value)
        })
        this.moveHand()
    }

    /**
     * Sets the time period of the selected time
     * @param period Period value (`am`/`pm`, case-insensitive)
     */
    setPeriod(period: Period | Lowercase<Period>): void {
        if (period === undefined) throw new Error('Expecting a value.')

        if (this.selected.getPeriod() !== period.toUpperCase()) this.selected.invert()

        const selectedPeriod = this.selected.getPeriod()

        this.setDisabled(this.activeView)
        this.describeHour()

        const { am, pm } = this.timepicker.timeHolder

        ;[am, pm].forEach(el => {
            const selected = el.textContent === selectedPeriod

            toggleClass(el, 'active', selected)
            el.setAttribute('aria-pressed', String(selected))
        })
    }

    /**
     * Sets the value of the time picker
     * @param value Time string (in `format`) or Time object
     */
    setValue(value: string | Time): void {
        if (value === undefined) throw new Error('Expecting a value.')

        const time = typeof value === 'string' ? this.parseTime(value) : value

        if (!time.isValid()) throw new Error(`Invalid time value: ${String(value)}`)

        this.time = new Time(time.hour, time.minute)

        const formatted = this.getFormattedTime()

        this.input.value = formatted.value
        setAttributes(this.input, { value: formatted.value, 'data-time': formatted.time })
    }

    /**
     * Sets the minimum time constraint
     * @param time Minimum time (in `format`), `'now'`, or `null` to remove
     */
    setMinTime(time: string | null | undefined): void { this.minTime = time }

    /**
     * Sets the maximum time constraint
     * @param time Maximum time (in `format`), `'now'`, or `null` to remove
     */
    setMaxTime(time: string | null | undefined): void { this.maxTime = time }

    /**
     * Determines if the given time is disabled
     * @param hour Hour value
     * @param minute Minute value
     * @param renderMode `true` if called upon rendering; `false` otherwise
     */
    isDisabled(hour: number, minute: number, renderMode: boolean): boolean {
        const now = new Date(),
            time = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour, minute, 0, 0),
            hourView = this.activeView === 'hours'

        const toDate = (constraint: string | null | undefined): Date | null => {
            if (!constraint) return null

            const t = constraint === 'now' ? this.getSystemTime() : this.parseTime(constraint)

            if (!t.isValid()) return null

            return new Date(now.getFullYear(), now.getMonth(), now.getDate(),
                t.getHour(), hourView && renderMode ? 0 : t.getMinutes(), 0, 0)
        }

        const min = toDate(this.minTime), max = toDate(this.maxTime)

        return (min !== null && time < min) || (max !== null && time > max)
    }

    /**
     * Resets the selected time to the committed time value
     */
    resetSelected(): void {
        this.setHour(this.time.hour)
        this.setMinute(this.time.minute)
        this.setPeriod(this.time.getPeriod())
    }

    /**
     * Returns the committed time formatted with `timeFormat` (`time`) and `format` (`value`)
     */
    getFormattedTime(): { time: string, value: string } {
        return {
            time: this.time.format(this.config.timeFormat, false),
            value: this.time.format(this.config.format, this.config.hourPadding)
        }
    }

    /**
     * Returns the current client (system) time
     */
    getSystemTime(): Time {
        const now = new Date()

        return new Time(now.getHours(), now.getMinutes())
    }

    /**
     * Parses the given time string into a Time object
     * @param time Time value
     * @param format Time format; defaults to the `format` configuration
     */
    parseTime(time: string, format: string = this.config.format): Time {
        return parseTime(time, format, this.config.hourPadding)
    }

    /**
     * Shows the time picker
     */
    show(): void {
        if (this.isInputDisabled()) return

        if (this.input.value === '') this.time = this.getSystemTime()

        this.resetSelected()

        const { overlay, wrapper } = this.timepicker

        document.body.setAttribute('mdtimepicker-display', 'on')

        wrapper.classList.add('animate')
        overlay.classList.remove('hidden')
        overlay.classList.add('animate')

        clearTimeout(this.visibilityTimeout)
        this.visibilityTimeout = setTimeout(() => {
            overlay.classList.remove('animate')
            wrapper.classList.remove('animate')
            wrapper.focus()

            this.visible = true
            this.input.blur()

            this.emit('shown')
        }, 10)
    }

    /**
     * Hides the time picker
     */
    hide(): void {
        const { overlay, wrapper } = this.timepicker

        if (overlay.classList.contains('hidden')) return

        overlay.classList.add('animate')
        wrapper.classList.add('animate')

        clearTimeout(this.visibilityTimeout)
        this.visibilityTimeout = setTimeout(() => {
            this.switchView('hours')
            overlay.classList.add('hidden')
            overlay.classList.remove('animate')
            wrapper.classList.remove('animate')

            document.body.removeAttribute('mdtimepicker-display')

            this.visible = false
            this.input.focus()

            this.emit('hidden')
        }, HIDE_ANIM_SPEED)
    }

    /**
     * Removes the time picker and restores the input element
     */
    destroy(): void {
        clearTimeout(this.hTimeout)
        clearTimeout(this.mTimeout)
        clearTimeout(this.visibilityTimeout)

        if (!this.timepicker.overlay.classList.contains('hidden'))
            document.body.removeAttribute('mdtimepicker-display')

        this.input.readOnly = this.wasReadOnly
        this.input.removeAttribute('aria-haspopup')
        this.input.removeEventListener('click', this.onInputClick)
        this.input.removeEventListener('keydown', this.onInputKeydown)
        this.timepicker.overlay.remove()

        delete this.input[MDTP_DATA]
    }

    /**
     * Builds the time picker elements
     */
    private setup(): HTMLDivElement {
        const picker = this.timepicker, wrapper = picker.wrapper,
            time = picker.timeHolder, clock = picker.clockHolder,
            is24hour = this.config.is24hour

        time.wrapper.append(time.hour, time.dots, time.minute)

        if (!is24hour) {
            time.am_pm.append(time.am, time.pm)
            time.wrapper.appendChild(time.am_pm)
        }
        wrapper.appendChild(time.wrapper)

        // Setup hours
        const hours = is24hour ? 24 : 12

        for (let i = 0; i < hours; i++) {
            const value = i + 1,
                deg = ((HOUR_START_DEG + (i * HOUR_DEG_INCR)) % END_DEG) - (is24hour && value < 13 ? 15 : 0),
                is24 = value === 24,
                hour = createElem('div', { class: `mdtp__digit rotate-${deg}`, role: 'option', 'data-hour': is24 ? 0 : value }),
                hourInner = createElem('span', null, is24 ? '00' : value)

            hour.appendChild(hourInner)

            if (is24hour && value < 13) hour.classList.add('inner--digit')

            // a rotation of 90deg points the digit's arm at 12 o'clock
            this.hourPositions.push({
                digit: is24 ? 0 : value,
                angle: (deg - 90 + END_DEG) % END_DEG,
                inner: is24hour && value < 13
            })

            clock.clock.hours.appendChild(hour)
        }

        // Setup minutes
        for (let i = 0; i < 60; i++) {
            const deg = (MIN_START_DEG + (i * MIN_DEG_INCR)) % END_DEG,
                minute = createElem('div', { class: `mdtp__digit rotate-${deg}`, role: 'option', 'aria-label': pad(i), 'data-minute': i }),
                minuteInner = createElem('span')

            minute.appendChild(minuteInner)

            if (i % 5 === 0) {
                minute.classList.add('marker')
                minuteInner.textContent = pad(i)
            }

            clock.clock.minutes.appendChild(minute)
        }

        // Setup clock
        this.bindClockPointer()

        clock.clock.wrapper.append(clock.clock.dot, clock.clock.hand, clock.clock.hours, clock.clock.minutes)
        clock.wrapper.appendChild(clock.clock.wrapper)

        // Setup buttons
        if (this.config.clearBtn) clock.buttonsHolder.wrapper.appendChild(clock.buttonsHolder.btnClear)

        clock.buttonsHolder.wrapper.append(clock.buttonsHolder.btnCancel, clock.buttonsHolder.btnOk)
        clock.wrapper.appendChild(clock.buttonsHolder.wrapper)
        wrapper.appendChild(clock.wrapper)

        // Setup theme
        applyPickerTheme(wrapper, this.input, this.config)

        picker.overlay.appendChild(wrapper)

        return picker.overlay
    }

    /**
     * Sets the disabled digits of the clock
     * @param view View name
     */
    private setDisabled(view: TimePickerView): void {
        const clock = this.timepicker.clockHolder.clock

        if (view === 'hours') {
            clock.hours.querySelectorAll<HTMLElement>('.mdtp__digit').forEach(hour => {
                const time = new Time(Number(hour.dataset.hour), 0)

                if (!this.config.is24hour && this.selected.getPeriod() !== time.getPeriod()) time.invert()

                setDigitDisabled(hour, this.isDisabled(time.getHour(), 0, true))
            })
        } else {
            clock.minutes.querySelectorAll<HTMLElement>('.mdtp__digit').forEach(minute => {
                const disabled = this.isDisabled(this.selected.getHour(), Number(minute.dataset.minute), true)

                setDigitDisabled(minute, disabled)
            })
        }
    }

    /**
     * Switches the time picker view (screen)
     * @param view View name
     */
    private switchView(view: TimePickerView): void {
        const { timeHolder, clockHolder } = this.timepicker,
            { hours, minutes } = clockHolder.clock

        this.activeView = view
        this.setDisabled(view)
        this.moveHand()

        toggleClass(timeHolder.hour, 'active', view === 'hours')
        toggleClass(timeHolder.minute, 'active', view === 'minutes')

        hours.classList.add('animate')
        if (view === 'hours') hours.classList.remove('hidden')

        clearTimeout(this.hTimeout)
        this.hTimeout = setTimeout(() => {
            if (view !== 'hours') hours.classList.add('hidden')
            hours.classList.remove('animate')
        }, view === 'hours' ? 20 : VIEW_ANIM_SPEED)

        minutes.classList.add('animate')
        if (view === 'minutes') minutes.classList.remove('hidden')

        clearTimeout(this.mTimeout)
        this.mTimeout = setTimeout(() => {
            if (view !== 'minutes') minutes.classList.add('hidden')
            minutes.classList.remove('animate')
        }, view === 'minutes' ? 20 : VIEW_ANIM_SPEED)
    }

    /** Turns the clock hand to the selected hour or minute, whichever is shown */
    private moveHand(): void {
        const { hour, minute } = this.selected,
            { hand } = this.timepicker.clockHolder.clock,
            hours = this.activeView === 'hours',
            angle = hours ? hour % 12 * HOUR_DEG_INCR : minute * MIN_DEG_INCR

        this.handAngle += ((angle - this.handAngle) % END_DEG + END_DEG * 1.5) % END_DEG - END_DEG / 2
        hand.style.transform = `rotate(${this.handAngle}deg)`
        toggleClass(hand, 'inner', hours && this.config.is24hour && hour > 0 && hour < 13)
    }

    /**
     * Hour and minute boxes: focus or click shows their dial, and the arrow and Page keys change their value
     * @param box Hour or minute box
     * @param view View the box belongs to
     */
    private bindTimeBox(box: HTMLElement, view: TimePickerView): void {
        const activate = () => {
            if (this.activeView !== view) this.switchView(view)
        }

        box.addEventListener('click', activate)
        box.addEventListener('focus', activate)
        box.addEventListener('keydown', e => {
            const step = STEP_KEYS[e.key]

            if (!step) return

            e.preventDefault()
            // the dial may have moved on to the minutes
            activate()
            this.step(step)
        })
    }

    /**
     * Moves the hour or minute shown, past disabled values and around the end
     * @param step Amount to add
     */
    private step(step: number): void {
        const { selected } = this,
            hours = this.activeView === 'hours',
            count = hours ? 24 : 60,
            current = hours ? selected.hour : selected.minute

        for (let i = 1; i < count; i++) {
            const value = (((current + step * i) % count) + count) % count

            if (hours ? this.isDisabled(value, 0, true) : this.isDisabled(selected.hour, value, true)) continue

            if (hours) {
                this.setHour(value)
                // passing 12 changes the period
                this.setPeriod(selected.getPeriod())
            } else this.setMinute(value)

            return
        }
    }

    /** Tells screen readers the selected hour, with its period in 12-hour mode */
    private describeHour(): void {
        const hour = this.selected.hour

        setAttributes(this.timepicker.timeHolder.hour, {
            'aria-valuenow': hour,
            'aria-valuetext': this.config.is24hour ? null : `${this.selected.getHour(true)} ${this.selected.getPeriod()}`
        })
    }

    /**
     * Triggers the change events on the input element and the `timeChanged` callback
     * @param data Event data
     */
    private triggerChange(data: TimeChangedData): void {
        triggerChange(this.input, data)

        this.config.events?.timeChanged?.call(this, data, this)
    }

    /**
     * Lets the user press, or press and drag, anywhere on the clock face to move the hand;
     * the hours view switches to minutes when the pointer is released, as a click on an hour does
     */
    private bindClockPointer(): void {
        const face = this.timepicker.clockHolder.clock.wrapper

        face.addEventListener('pointerdown', (e: PointerEvent) => {
            if (e.button !== 0 || this.dragPointer !== null) return

            e.preventDefault()

            this.dragPointer = e.pointerId
            this.dragSelected = false
            face.classList.add('dragging')

            // keep receiving moves when the pointer leaves the clock face
            if (typeof face.setPointerCapture === 'function' && e.pointerId !== undefined) {
                try { face.setPointerCapture(e.pointerId) } catch { /* pointer already released */ }
            }

            this.selectAt(e)
        })

        face.addEventListener('pointermove', (e: PointerEvent) => {
            if (e.pointerId === this.dragPointer) this.selectAt(e)
        })

        face.addEventListener('pointerup', (e: PointerEvent) => {
            if (e.pointerId !== this.dragPointer) return

            this.selectAt(e)
            this.endDrag()

            if (this.activeView === 'hours' && this.dragSelected) this.switchView('minutes')
        })

        face.addEventListener('pointercancel', (e: PointerEvent) => {
            if (e.pointerId === this.dragPointer) this.endDrag()
        })
    }

    private endDrag(): void {
        this.dragPointer = null
        this.timepicker.clockHolder.clock.wrapper.classList.remove('dragging')
    }

    /**
     * Selects the hour or minute under the pointer; disabled values are skipped so the hand stays on the last valid one
     * @param e Pointer event
     */
    private selectAt(e: MouseEvent): void {
        const rect = this.timepicker.clockHolder.clock.wrapper.getBoundingClientRect(),
            dx = e.clientX - (rect.left + rect.width / 2),
            dy = e.clientY - (rect.top + rect.height / 2),
            distance = Math.sqrt(dx * dx + dy * dy)

        // too close to the centre to tell the direction
        if (distance < rect.width * 0.05) return

        // clockwise angle from 12 o'clock
        const angle = (Math.atan2(dx, -dy) * 180 / Math.PI + END_DEG) % END_DEG

        if (this.activeView === 'hours') {
            // in 24-hour mode the inner ring holds 1 - 12: outer digits sit at 50% of the width minus 32px,
            // inner ones at 36% minus 24px; split the rings halfway between the two
            const inner = this.config.is24hour && distance < rect.width * 0.43 - 28,
                digit = this.nearestHourDigit(angle, inner)

            if (digit === null) return

            const hour = this.toHourValue(digit)

            if (this.isDisabled(hour, 0, true)) return
            if (hour !== this.selected.hour) this.setHour(hour)
        } else {
            const minute = Math.round(angle / MIN_DEG_INCR) % 60

            if (this.isDisabled(this.selected.getHour(), minute, true)) return
            if (minute !== this.selected.minute) this.setMinute(minute)
        }

        this.dragSelected = true
    }

    /**
     * Returns the hour digit closest to the given angle
     * @param angle Clockwise angle from 12 o'clock
     * @param inner `true` to look in the inner (24-hour) ring
     */
    private nearestHourDigit(angle: number, inner: boolean): number | null {
        let nearest: number | null = null, best = Infinity

        this.hourPositions.forEach(position => {
            if (position.inner !== inner) return

            const diff = Math.abs(position.angle - angle), gap = Math.min(diff, END_DEG - diff)

            if (gap < best) {
                best = gap
                nearest = position.digit
            }
        })

        return nearest
    }

    /**
     * Converts a clock digit to a 0 - 23 hour, using the selected period in 12-hour mode
     * @param digit Hour digit as shown on the clock
     */
    private toHourValue(digit: number): number {
        if (this.config.is24hour) return digit

        const period = this.selected.getPeriod()

        return (digit + ((period === 'PM' && digit < 12) || (period === 'AM' && digit === 12) ? 12 : 0)) % 24
    }

    /**
     * `true` if the input is disabled, directly or through a disabled `<fieldset>`
     */
    private isInputDisabled(): boolean {
        return this.input.disabled || this.input.matches(':disabled')
    }

    /**
     * Calls a lifecycle callback
     * @param name Callback name
     */
    private emit(name: Exclude<keyof TimePickerEvents, 'timeChanged'>): void {
        this.config.events?.[name]?.call(this, this)
    }
}

function setSelected(digit: HTMLElement, selected: boolean): void {
    toggleClass(digit, 'active', selected)
    digit.setAttribute('aria-selected', String(selected))
}

function setDigitDisabled(digit: HTMLElement, disabled: boolean): void {
    toggleClass(digit, 'digit--disabled', disabled)
    digit.setAttribute('aria-disabled', String(disabled))
}
