import { applyTheme, ensureId } from '../shared/component.js'
import { setAttributes } from '../shared/helpers.js'
import { isCharacter, onDismiss, placeList, revealItem, Typeahead } from '../shared/popup.js'
import type { MenuConfig } from './types.js'

/** A menu that opens from a button; its items are the page's own buttons and links */
export class Menu {
    /** Resolved configuration */
    readonly config: MenuConfig
    /** Menu element */
    readonly element: HTMLElement
    /** `true` while the menu is shown */
    isOpen = false

    private opener!: HTMLElement
    private readonly typeahead = new Typeahead()
    private readonly observer = new MutationObserver(() => this.onItemsChanged())
    private stopDismiss: (() => void) | null = null
    /** Position of the focused item, for when it is removed */
    private focusedIndex = 0

    constructor(element: HTMLElement, config: MenuConfig) {
        this.element = element
        this.config = config

        const opener = config.opener ? (typeof config.opener === 'string' ? document.querySelector<HTMLElement>(config.opener) : config.opener)
            : element.id ? document.querySelector<HTMLElement>(`[aria-controls="${CSS.escape(element.id)}"]`) : null

        if (!opener) throw new Error('mdMenu: no button found; give it the menu\'s id as aria-controls, or use the opener option.')

        applyTheme(element, config)
        setAttributes(element, { popover: 'manual', role: 'menu', tabindex: -1 })
        element.addEventListener('click', this.onClick, true)
        element.addEventListener('keydown', this.onKeydown)
        element.addEventListener('focusout', this.onFocusout)
        this.setOpener(opener)
    }

    /** Changes the button that opens the menu */
    setOpener(opener: HTMLElement): void {
        if (opener === this.opener) return
        if (this.opener) this.releaseOpener()

        this.opener = opener
        setAttributes(opener, { 'aria-haspopup': 'menu', 'aria-expanded': String(this.isOpen), 'aria-controls': ensureId(this.element) })
        opener.addEventListener('click', this.onOpenerClick)
        opener.addEventListener('keydown', this.onOpenerKeydown)

        const { element } = this

        // named by its button, unless the page named it
        if (!element.hasAttribute('aria-label') && !element.hasAttribute('aria-labelledby')) element.setAttribute('aria-labelledby', ensureId(opener))
    }

    /** Shows the menu, with the focus on its first item */
    show(): void {
        this.open(0)
    }

    /** Hides the menu; the focus goes back to the button if it was in the menu */
    hide(): void {
        if (!this.isOpen) return

        const { element, opener } = this,
            hadFocus = element.contains(document.activeElement)

        this.isOpen = false
        this.observer.disconnect()
        this.stopDismiss?.()
        this.typeahead.reset()
        opener.setAttribute('aria-expanded', 'false')
        if (hadFocus) opener.focus({ preventScroll: true })
        if (element.isConnected) element.hidePopover()

        this.config.events.hidden?.call(this, this)
    }

    /** Removes the behavior; the elements stay in the page */
    destroy(): void {
        const { element } = this

        this.hide()
        this.releaseOpener()
        element.removeEventListener('click', this.onClick, true)
        element.removeEventListener('keydown', this.onKeydown)
        element.removeEventListener('focusout', this.onFocusout)
        setAttributes(element, { popover: null, role: null, tabindex: null })
    }

    private releaseOpener(): void {
        const { element, opener } = this

        if (element.getAttribute('aria-labelledby') === opener.id) element.removeAttribute('aria-labelledby')
        setAttributes(opener, { 'aria-haspopup': null, 'aria-expanded': null })
        opener.removeEventListener('click', this.onOpenerClick)
        opener.removeEventListener('keydown', this.onOpenerKeydown)
    }

    /** @param index Item that gets the focus; -1 is the last one */
    private open(index: number): void {
        const { element, opener } = this

        if (this.isOpen || !element.isConnected) return

        this.isOpen = true
        this.prepareItems()
        element.showPopover()
        this.position()
        element.scrollTop = 0
        opener.setAttribute('aria-expanded', 'true')
        this.stopDismiss = onDismiss(element, opener, () => this.hide())
        this.observer.observe(element, { childList: true, subtree: true })

        const items = this.items

        this.focusItem(index < 0 ? items.length - 1 : index)
        this.config.events.shown?.call(this, this)
    }

    private position(): void {
        placeList(this.element, this.opener)
    }

    /** Items that can be chosen */
    private get items(): HTMLElement[] {
        return Array.from(this.element.querySelectorAll<HTMLElement>('.md-menu__item:not(:disabled):not([aria-disabled="true"]):not([hidden])'))
    }

    private prepareItems(): void {
        this.element.querySelectorAll('.md-menu__item').forEach(item => {
            item.setAttribute('tabindex', '-1')
            // `menuitemradio` and `menuitemcheckbox` stay: only with those can a screen reader say which item is chosen
            if (!item.matches('[role^="menuitem"]')) item.setAttribute('role', 'menuitem')
        })
    }

    /** The page changed the items while the menu is open */
    private onItemsChanged(): void {
        this.prepareItems()
        this.position()

        // the focused item was removed
        if (document.activeElement === document.body) this.focusItem(Math.min(this.focusedIndex, this.items.length - 1))
    }

    private focusItem(index: number): void {
        const item = this.items[index]

        this.focusedIndex = Math.max(index, 0)
        ;(item || this.element).focus({ preventScroll: true })
        if (item) revealItem(this.element, item)
    }

    private onOpenerClick = (): void => {
        if (this.isOpen) this.hide()
        else this.show()
    }

    private onOpenerKeydown = (e: KeyboardEvent): void => {
        if ((e.key !== 'ArrowDown' && e.key !== 'ArrowUp') || (this.opener as HTMLButtonElement).disabled) return

        e.preventDefault()
        this.open(e.key === 'ArrowUp' ? -1 : 0)
    }

    /** Hides before the item's own handlers run, so that a dialog they open gets the focus after the button */
    private onClick = (e: MouseEvent): void => {
        const item = (e.target as Element).closest('.md-menu__item')

        if (!item) return

        if (item.getAttribute('aria-disabled') === 'true') {
            e.preventDefault()
            e.stopImmediatePropagation()
        } else this.hide()
    }

    private onFocusout = (e: FocusEvent): void => {
        const target = e.relatedTarget

        // a press on the button also moves the focus; its click hides the menu
        if (target instanceof Node && !this.element.contains(target) && !this.opener.contains(target)) this.hide()
    }

    private onKeydown = (e: KeyboardEvent): void => {
        const items = this.items,
            current = items.indexOf(document.activeElement as HTMLElement),
            last = items.length - 1
        let index = -1

        switch (e.key) {
            case 'Escape':
                e.preventDefault()
                e.stopPropagation()
                return this.hide()
            // from the button, the browser moves on to the next element
            case 'Tab': return this.hide()
            case 'ArrowDown': index = current < last ? current + 1 : 0; break
            case 'ArrowUp': index = current > 0 ? current - 1 : last; break
            case 'Home': index = 0; break
            case 'End': index = last; break
            case 'Enter':
            case ' ':
                // the key that opened the menu is still down
                if (e.repeat) e.preventDefault()
                else if (e.key === ' ' && current >= 0 && items[current].tagName === 'A') {
                    e.preventDefault()
                    items[current].click()
                }

                return
            default:
                if (!isCharacter(e)) return

                index = this.typeahead.find(e.key, items.map(item => item.textContent || ''), current)
        }

        e.preventDefault()
        if (index >= 0) this.focusItem(index)
    }
}
