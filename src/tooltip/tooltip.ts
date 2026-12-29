import { applyTheme, ensureId } from '../shared/component.js'
import { createElem, setAttributes } from '../shared/helpers.js'
import { onDismiss, placePopup } from '../shared/popup.js'
import type { TooltipConfig } from './types.js'

/** Hover time before the tooltip shows */
const HOVER_DELAY = 500
/** Time to move the pointer from the element to the tooltip */
const LEAVE_DELAY = 1500
/** Press time on a touch screen, as long as the system's own long press */
const PRESS_DELAY = 500
/** Time the tooltip stays after a long press */
const PRESS_DURATION = 1500

/** The tooltip shown; there is only one at a time */
let current: Tooltip | null = null

/** Whether the element has a name for screen readers without the tooltip */
function hasName(el: HTMLElement): boolean {
    const labels = (el as HTMLInputElement).labels

    return ['aria-label', 'aria-labelledby', 'title'].some(name => !!el.getAttribute(name))
        || !!(labels && labels.length)
        || !!(el.textContent || '').trim()
        || !!el.querySelector('img[alt]:not([alt=""]), [aria-label]:not([aria-label=""])')
        // a field without a name still has to be named by its page
        || el.matches('input, select, textarea')
}

/** Adds or removes an id in an attribute with a list of ids */
function toggleId(el: Element, name: string, id: string, add: boolean): void {
    const ids = (el.getAttribute(name) || '').split(/\s+/).filter(i => i && i !== id)

    if (add) ids.push(id)
    setAttributes(el, { [name]: ids.join(' ') || null })
}

/** A plain text tooltip of an element */
export class Tooltip {
    /** Resolved configuration */
    readonly config: TooltipConfig
    /** Element that the tooltip describes */
    readonly element: HTMLElement
    /** `true` while the tooltip is shown */
    isOpen = false

    private readonly popup = createElem('div', { class: 'md-tooltip', role: 'tooltip', popover: 'manual' })
    /** Attribute that links the tooltip */
    private readonly link: 'aria-labelledby' | 'aria-describedby'
    private timer: ReturnType<typeof setTimeout> | undefined
    private stopDismiss: (() => void) | null = null
    /** Shown by a long press, whose click must not reach the element */
    private pressed = false

    constructor(element: HTMLElement, config: TooltipConfig) {
        const { popup } = this

        this.element = element
        this.config = config
        this.link = hasName(element) ? 'aria-describedby' : 'aria-labelledby'

        applyTheme(popup, config)
        toggleId(element, this.link, ensureId(popup), true)
        this.setText(config.text)
        document.body.appendChild(popup)

        element.addEventListener('pointerenter', this.onPointerenter)
        element.addEventListener('pointerleave', this.onPointerleave)
        element.addEventListener('pointerdown', this.onPointerdown)
        element.addEventListener('pointerup', this.onPointerup)
        element.addEventListener('pointercancel', this.onPointerup)
        element.addEventListener('contextmenu', this.onContextmenu)
        element.addEventListener('click', this.onClick, true)
        element.addEventListener('focusin', this.onFocusin)
        element.addEventListener('focusout', this.onFocusout)
        popup.addEventListener('pointerenter', () => clearTimeout(this.timer))
        popup.addEventListener('pointerleave', this.onPointerleave)
    }

    /** Changes the text */
    setText(text: string | null): void {
        this.config.text = text
        this.popup.textContent = this.element.getAttribute('data-md-tooltip') || text || ''
        if (this.isOpen) this.position()
    }

    /** Shows the tooltip */
    show(): void {
        const { element, popup } = this

        clearTimeout(this.timer)
        // the attribute can have changed
        this.setText(this.config.text)

        if (this.isOpen || !element.isConnected || !popup.textContent) return
        if (current) current.hide()

        current = this
        this.isOpen = true
        this.inheritTheme()
        popup.showPopover()
        this.position()
        this.stopDismiss = onDismiss(popup, element, () => this.hide())
        document.addEventListener('keydown', this.onKeydown, true)
        this.config.events.shown?.call(this, this)
    }

    /** Hides the tooltip */
    hide(): void {
        clearTimeout(this.timer)
        if (!this.isOpen) return

        current = null
        this.isOpen = false
        this.stopDismiss?.()
        document.removeEventListener('keydown', this.onKeydown, true)
        if (this.popup.isConnected) this.popup.hidePopover()
        this.config.events.hidden?.call(this, this)
    }

    /** Removes the tooltip */
    destroy(): void {
        const { element } = this

        this.hide()
        this.popup.remove()
        toggleId(element, this.link, this.popup.id, false)
        element.removeEventListener('pointerenter', this.onPointerenter)
        element.removeEventListener('pointerleave', this.onPointerleave)
        element.removeEventListener('pointerdown', this.onPointerdown)
        element.removeEventListener('pointerup', this.onPointerup)
        element.removeEventListener('pointercancel', this.onPointerup)
        element.removeEventListener('contextmenu', this.onContextmenu)
        element.removeEventListener('click', this.onClick, true)
        element.removeEventListener('focusin', this.onFocusin)
        element.removeEventListener('focusout', this.onFocusout)
    }

    /** The tooltip is in the body, so it takes over the theme and direction of its element */
    private inheritTheme(): void {
        const { config, element, popup } = this,
            style = getComputedStyle(element),
            themed = element.closest('[data-md-theme]')

        if (!config.theme) setAttributes(popup, { 'data-md-theme': themed && themed.getAttribute('data-md-theme') })
        if (config.dark === null) popup.style.colorScheme = style.colorScheme
        popup.style.direction = style.direction
    }

    private position(): void {
        placePopup(this.popup, this.element, { gap: 4, align: 'center', side: 'above' })
    }

    private wait(delay: number, callback: () => void): void {
        clearTimeout(this.timer)
        this.timer = setTimeout(callback, delay)
    }

    private get hasKeyboardFocus(): boolean {
        return this.element.matches(':focus-visible') || !!this.element.querySelector(':focus-visible')
    }

    private onPointerenter = (e: PointerEvent): void => {
        if (e.pointerType === 'touch') return
        // back from the tooltip
        if (this.isOpen) clearTimeout(this.timer)
        else this.wait(HOVER_DELAY, () => this.show())
    }

    private onPointerleave = (e: PointerEvent): void => {
        if (e.pointerType === 'touch') return
        if (!this.isOpen) clearTimeout(this.timer)
        else if (!this.hasKeyboardFocus) this.wait(LEAVE_DELAY, () => this.hide())
    }

    private onPointerdown = (e: PointerEvent): void => {
        this.pressed = false
        this.hide()

        if (e.pointerType === 'touch') {
            this.wait(PRESS_DELAY, () => {
                this.pressed = true
                this.show()
            })
        }
    }

    private onPointerup = (e: PointerEvent): void => {
        if (e.pointerType !== 'touch') return
        if (this.pressed) this.wait(PRESS_DURATION, () => this.hide())
        else clearTimeout(this.timer)
    }

    /** The long press shows the tooltip instead of the browser's menu */
    private onContextmenu = (e: Event): void => {
        if ((e as PointerEvent).pointerType === 'touch' || this.pressed) e.preventDefault()
    }

    private onClick = (e: Event): void => {
        if (!this.pressed) return

        this.pressed = false
        e.preventDefault()
        e.stopImmediatePropagation()
    }

    private onFocusin = (): void => {
        if (this.hasKeyboardFocus) this.show()
    }

    private onFocusout = (): void => this.hide()

    /** Before a dialog or sheet around the element sees the key */
    private onKeydown = (e: KeyboardEvent): void => {
        if (e.key !== 'Escape') return

        e.preventDefault()
        e.stopPropagation()
        this.hide()
    }
}
