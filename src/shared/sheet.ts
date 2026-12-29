import { applyTheme, type BaseOptions } from './component.js'
import { setAttributes, tabStops, toggleClass, trapTab } from './helpers.js'

/** Time until a hidden sheet is out of view; as long as its transition */
export const SHEET_HIDE_DURATION = 200

/** Callback functions */
export interface SheetEvents<T> {
    /** Called after the sheet is shown */
    shown?: ((this: T, sheet: T) => void) | null
    /** Called after the sheet is hidden */
    hidden?: ((this: T, sheet: T) => void) | null
}

/** Open modal sheets; the page scrolls again after the last one */
let locks = 0
/** Inline styles of the page before it was locked */
let pageStyle = { overflow: '', paddingRight: '' }

function lockScroll(): void {
    if (locks++) return

    const root = document.documentElement,
        // the space of the scrollbar stays, so that the page doesn't shift
        scrollbar = window.innerWidth - root.clientWidth

    pageStyle = { overflow: root.style.overflow, paddingRight: root.style.paddingRight }
    if (scrollbar > 0) root.style.paddingRight = `${parseFloat(getComputedStyle(root).paddingRight) + scrollbar}px`
    root.style.overflow = 'hidden'
}

function unlockScroll(): void {
    if (!--locks) Object.assign(document.documentElement.style, pageStyle)
}

/**
 * Base of the side sheet and bottom sheet. The element is the scrim of a modal sheet, with the panel inside
 */
export abstract class Sheet<C extends BaseOptions & { events: object }> {
    /** Resolved configuration */
    readonly config: C
    /** Sheet element */
    readonly element: HTMLElement
    /** `true` while the sheet is shown */
    isOpen = false
    /** Called as soon as the sheet opens or closes; `hidden` waits for the transition. For the Vue plugins */
    onToggle: ((open: boolean) => void) | null = null

    /** Class that shows the sheet */
    private readonly openClass: string
    private readonly role: string | null
    private readonly tabindex: string | null
    /** Whether the sheet was modal when it was shown */
    private modal = false
    private returnFocus: Element | null = null
    private hideTimer: ReturnType<typeof setTimeout> | undefined
    private pressedScrim = false

    constructor(element: HTMLElement, config: C, className: string) {
        this.element = element
        this.config = config
        this.openClass = `${className}--open`
        this.role = element.getAttribute('role')
        this.tabindex = element.getAttribute('tabindex')

        applyTheme(element, config)
        element.addEventListener('pointerdown', this.onPointerdown)
        element.addEventListener('click', this.onClick)
        element.addEventListener('keydown', this.onKeydown)

        // open from the start
        if (element.classList.contains(this.openClass)) this.show()
    }

    protected abstract isModal(): boolean

    /** Shows the sheet. A modal one gets the focus */
    show(): void {
        const { element } = this

        if (this.isOpen || !element.isConnected) return

        clearTimeout(this.hideTimer)
        this.isOpen = true
        this.modal = this.isModal()
        this.returnFocus = document.activeElement
        toggleClass(element, this.openClass, true)

        if (this.modal) {
            lockScroll()
            setAttributes(element, { role: 'dialog', 'aria-modal': 'true', tabindex: -1 })
            // the hidden sheet can't get the focus before its new style applies
            void element.offsetWidth
            ;(element.querySelector<HTMLElement>('[autofocus]') || element).focus({ preventScroll: true })
        }

        this.onToggle?.(true)
        this.emit('shown')
    }

    /** Hides the sheet; the focus goes back to where it was */
    hide(): void {
        if (!this.isOpen) return

        this.close()
        this.hideTimer = setTimeout(() => this.emit('hidden'), this.modal ? SHEET_HIDE_DURATION : 0)
    }

    /** Shows or hides the sheet */
    toggle(): void {
        if (this.isOpen) this.hide()
        else this.show()
    }

    /** Removes the behavior and hides the sheet; the element stays in the page */
    destroy(): void {
        const { element } = this

        clearTimeout(this.hideTimer)
        if (this.isOpen) this.close()
        element.removeEventListener('pointerdown', this.onPointerdown)
        element.removeEventListener('click', this.onClick)
        element.removeEventListener('keydown', this.onKeydown)
    }

    private close(): void {
        const { element, returnFocus } = this,
            hadFocus = element.contains(document.activeElement) || document.activeElement === document.body

        this.isOpen = false
        this.returnFocus = null
        toggleClass(element, this.openClass, false)

        if (this.modal) {
            unlockScroll()
            setAttributes(element, { role: this.role, 'aria-modal': null, tabindex: this.tabindex })
        }

        if (hadFocus && returnFocus instanceof HTMLElement && returnFocus.isConnected) returnFocus.focus({ preventScroll: true })
        this.onToggle?.(false)
    }

    private emit(name: 'shown' | 'hidden'): void {
        (this.config.events as SheetEvents<this>)[name]?.call(this, this)
    }

    private onPointerdown = (e: Event): void => {
        this.pressedScrim = e.target === this.element
    }

    /** A press that starts in the panel and ends on the scrim, such as selecting text, isn't a click on the scrim */
    private onClick = (e: Event): void => {
        if (this.isOpen && this.modal && e.target === this.element && this.pressedScrim) this.hide()
    }

    private onKeydown = (e: KeyboardEvent): void => {
        if (!this.isOpen || !this.modal) return

        if (e.key === 'Escape') {
            e.preventDefault()
            e.stopPropagation()
            this.hide()
        } else if (e.key === 'Tab') trapTab(e, this.element, tabStops(this.element))
    }
}
