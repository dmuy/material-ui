/** Marks a sticky app bar with `data-md-scrolled`: `"true"` once the page has scrolled under it */
export class AppBar {
    /** App bar element */
    readonly element: HTMLElement

    /** What the app bar sticks in: the page, or the nearest box that scrolls */
    private readonly scroller: Element

    constructor(element: HTMLElement) {
        this.element = element

        let box = element.parentElement

        // `overflow` on the body belongs to the page
        while (box && box !== document.body && !/auto|scroll|hidden/.test(getComputedStyle(box).overflowY)) box = box.parentElement

        this.scroller = !box || box === document.body ? document.documentElement : box
        this.target.addEventListener('scroll', this.update, { passive: true })
        this.update()
    }

    /** Removes the behavior; the app bar stays in the page */
    destroy(): void {
        this.target.removeEventListener('scroll', this.update)
        this.element.removeAttribute('data-md-scrolled')
    }

    /** The page reports its scrolling on the document */
    private get target(): Element | Document {
        return this.scroller === document.documentElement ? document : this.scroller
    }

    private update = (): void => {
        this.element.setAttribute('data-md-scrolled', String(this.scroller.scrollTop > 0))
    }
}
