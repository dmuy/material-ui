import { setAttributes } from '../shared/helpers.js'

/** App bars that become small */
const SHRINKING = '.md-app-bar--shrink:is(.md-app-bar--medium, .md-app-bar--large)'

/**
 * Marks a sticky app bar with `data-md-scrolled`: `"true"` once the page has scrolled under it.
 * One that shrinks gets a second, small title, and `data-md-small` while that is shown.
 */
export class AppBar {
    /** App bar element */
    readonly element: HTMLElement

    /** What the app bar sticks in: the page, or the nearest box that scrolls */
    private readonly scroller: Element

    /** Only for an app bar that shrinks */
    private changes: MutationObserver | null = null
    private sizes: ResizeObserver | null = null
    private text: HTMLElement | null = null
    private smallText: HTMLElement | null = null
    /** Scroll position where it starts to shrink */
    private start = 0
    /** How far the page then scrolls until it is small; 0 if it stays large */
    private distance = 0
    private isSmall = false
    private atTop = true

    constructor(element: HTMLElement) {
        this.element = element

        let box = element.parentElement

        // `overflow` on the body belongs to the page
        while (box && box !== document.body && !/auto|scroll|hidden/.test(getComputedStyle(box).overflowY)) box = box.parentElement

        this.scroller = !box || box === document.body ? document.documentElement : box
        this.target.addEventListener('scroll', this.update, { passive: true })

        if (element.matches(SHRINKING)) {
            this.changes = new MutationObserver(this.copyText)
            this.sizes = new ResizeObserver(this.measure)
            this.copyText()
            this.changes.observe(element, { childList: true, characterData: true, subtree: true })
            this.sizes.observe(this.scroller)
            // a lower or higher window doesn't change the size of the page
            window.addEventListener('resize', this.measure)
            this.measure()
        } else this.update()
    }

    /** Removes the behavior; the app bar stays in the page */
    destroy(): void {
        this.target.removeEventListener('scroll', this.update)
        window.removeEventListener('resize', this.measure)
        this.changes?.disconnect()
        this.sizes?.disconnect()
        this.smallText?.remove()
        this.element.removeAttribute('data-md-scrolled')
        this.element.removeAttribute('data-md-small')
        this.element.style.removeProperty('--md-app-bar-distance')
        this.element.style.removeProperty('--md-app-bar-passed')
    }

    /** The page reports its scrolling on the document */
    private get target(): Element | Document {
        return this.scroller === document.documentElement ? document : this.scroller
    }

    /** Draws the text a second time, for the small app bar; screen readers and the keyboard skip it */
    private copyText = (): void => {
        this.smallText?.remove()
        this.text = this.element.querySelector<HTMLElement>('.md-app-bar__text')
        this.smallText = this.text && this.text.cloneNode(true) as HTMLElement

        if (this.text && this.smallText) {
            this.smallText.className = 'md-app-bar__small'
            setAttributes(this.smallText, { inert: '', 'aria-hidden': 'true' })
            ;[this.smallText, ...Array.from(this.smallText.querySelectorAll('[id]'))].forEach(el => el.removeAttribute('id'))
            this.text.after(this.smallText)
            this.sizes!.observe(this.text)
        }

        // its own change
        this.changes!.takeRecords()
    }

    private measure = (): void => {
        const { element, scroller, text } = this, { style } = element, { position } = style,
            inPage = scroller === document.documentElement

        // its place in the page, without sticking
        style.position = 'static'
        this.start = element.getBoundingClientRect().top + scroller.scrollTop
            - (inPage ? 0 : scroller.getBoundingClientRect().top + scroller.clientTop + parseFloat(getComputedStyle(scroller).paddingTop || '0'))
        style.position = position

        // 8px stays below the buttons, as above them
        const distance = text ? Math.max(0, text.getBoundingClientRect().height - 8) : 0

        // it stays large if the page can't scroll that far
        this.distance = scroller.scrollHeight - scroller.clientHeight >= this.start + distance ? distance : 0
        style.setProperty('--md-app-bar-distance', `${this.distance}px`)
        this.show()
    }

    private update = (): void => {
        const atTop = this.scroller.scrollTop <= 0, leaves = this.atTop && !atTop

        this.atTop = atTop
        // the page can have changed since; not on every scroll, because it makes the browser lay out the page
        if (this.changes && leaves) this.measure()
        else this.show()
    }

    private show(): void {
        const { element, distance } = this, { scrollTop } = this.scroller

        if (this.changes) {
            const passed = Math.max(0, Math.min(scrollTop - this.start, distance))

            // it stays small for 8px more, so that the title doesn't flicker around the point where it changes
            this.isSmall = distance > 0 && passed >= distance - (this.isSmall ? 8 : 1)
            element.style.setProperty('--md-app-bar-passed', `${passed}px`)
            element.toggleAttribute('data-md-small', this.isSmall)
        }

        element.setAttribute('data-md-scrolled', String(distance > 0 ? this.isSmall : scrollTop > 0))
    }
}
