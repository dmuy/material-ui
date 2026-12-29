/** Space between a popup and the edges of the screen */
const MARGIN = 8

export interface PlacementOptions {
    /** Space between the anchor and the popup */
    gap: number
    /** Lines up with the anchor's start edge, or its center */
    align: 'start' | 'center'
    /** Preferred side */
    side: 'below' | 'above'
    /** Right-to-left: the start edge is the right one */
    rtl: boolean
}

export interface Placement {
    top: number
    left: number
    /** Set when the popup has to scroll inside */
    maxHeight: number | null
    side: 'below' | 'above'
}

/**
 * Finds the place of a popup next to its anchor
 * @param anchor Edges of the anchor on the screen
 * @param popup Size of the popup
 * @param view Size of the screen
 */
export function place(
    anchor: { top: number, bottom: number, left: number, right: number },
    popup: { width: number, height: number },
    view: { width: number, height: number },
    { gap, align, side, rtl }: PlacementOptions
): Placement {
    const room = {
            below: view.height - MARGIN - anchor.bottom - gap,
            above: anchor.top - gap - MARGIN
        },
        other = side === 'below' ? 'above' : 'below',
        // the preferred side, the other one, or else the one with the most room
        used = popup.height <= room[side] || (popup.height > room[other] && room[side] >= room[other]) ? side : other,
        available = Math.min(room[used], view.height - 2 * MARGIN),
        height = Math.min(popup.height, available),
        top = used === 'below' ? anchor.bottom + gap : anchor.top - gap - height,
        maxLeft = view.width - MARGIN - popup.width,
        [fromLeft, fromRight] = [anchor.left, anchor.right - popup.width]
    let left: number

    if (align === 'center') left = (anchor.left + anchor.right - popup.width) / 2
    else if (rtl) left = fromRight < MARGIN && fromLeft <= maxLeft ? fromLeft : fromRight
    else left = fromLeft > maxLeft && fromRight >= MARGIN ? fromRight : fromLeft

    return {
        top: Math.max(MARGIN, Math.min(top, view.height - MARGIN - height)),
        left: Math.max(MARGIN, Math.min(left, maxLeft)),
        maxHeight: popup.height > available ? available : null,
        side: used
    }
}

/** Places an open popover next to its anchor */
export function placePopup(popup: HTMLElement, anchor: Element, options: Omit<PlacementOptions, 'rtl'>): void {
    // measured in the corner, where the screen edge can't squeeze it
    popup.style.maxHeight = ''
    popup.style.top = popup.style.left = '0'

    const view = document.documentElement,
        { top, left, maxHeight, side } = place(
            anchor.getBoundingClientRect(),
            { width: popup.offsetWidth, height: popup.offsetHeight },
            { width: view.clientWidth, height: view.clientHeight },
            { ...options, rtl: getComputedStyle(anchor).direction === 'rtl' }
        )

    // the lists open away from their anchor
    popup.setAttribute('data-md-side', side)
    popup.style.top = `${top}px`
    popup.style.left = `${left}px`
    if (maxHeight !== null) popup.style.maxHeight = `${maxHeight}px`
}

/** Places an open menu, or list of a select, next to its anchor */
export function placeList(list: HTMLElement, anchor: Element): void {
    placePopup(list, anchor, { gap: 4, align: 'start', side: 'below' })

    // the items don't shrink with an opening list, which would show a scrollbar; offsets ignore that
    const bottom = Math.max(0, ...Array.from(list.children, child => (child as HTMLElement).offsetTop + (child as HTMLElement).offsetHeight))

    list.style.overflowY = bottom > list.clientHeight ? 'auto' : 'hidden'
}

/**
 * Calls back on a press outside the popup, a scroll outside it and a window resize
 * @returns Function that stops listening
 */
export function onDismiss(popup: HTMLElement, anchor: Element, dismiss: () => void): () => void {
    const outside = (e: Event) => !(e.target instanceof Node && popup.contains(e.target)),
        onPointerdown = (e: Event) => { if (outside(e) && !anchor.contains(e.target as Node)) dismiss() },
        onScroll = (e: Event) => { if (outside(e)) dismiss() },
        // the event of a scroll before the popup opened comes just before the next frame
        frame = requestAnimationFrame(() => document.addEventListener('scroll', onScroll, true))

    document.addEventListener('pointerdown', onPointerdown, true)
    window.addEventListener('resize', dismiss)

    return () => {
        cancelAnimationFrame(frame)
        document.removeEventListener('pointerdown', onPointerdown, true)
        document.removeEventListener('scroll', onScroll, true)
        window.removeEventListener('resize', dismiss)
    }
}

/** Scrolls a popup as little as needed to show one of its items, without scrolling the page */
export function revealItem(popup: HTMLElement, item: HTMLElement): void {
    // offsets, as the sizes on the screen still change while the popup opens
    const top = item.offsetTop - MARGIN, bottom = item.offsetTop + item.offsetHeight + MARGIN

    if (top < popup.scrollTop) popup.scrollTop = top
    else if (bottom > popup.scrollTop + popup.clientHeight) popup.scrollTop = bottom - popup.clientHeight
}

/** Finds items by typing: letters typed quickly form a word, and the same letter again moves on */
export class Typeahead {
    private text = ''
    private timer: ReturnType<typeof setTimeout> | undefined

    /** Whether a word is being typed, so that Space is part of it */
    get active(): boolean {
        return this.text !== ''
    }

    /**
     * Returns the index of the item to move to, or -1
     * @param key Typed character
     * @param labels Texts of the items
     * @param current Index of the current item, or -1
     */
    find(key: string, labels: string[], current: number): number {
        clearTimeout(this.timer)
        this.timer = setTimeout(() => { this.text = '' }, 500)
        this.text += key.toLowerCase()

        const repeated = this.text.split('').every(c => c === this.text[0]),
            needle = repeated ? this.text[0] : this.text,
            // a longer word may still match the current item
            start = repeated ? current + 1 : Math.max(current, 0)

        for (let i = 0; i < labels.length; i++) {
            const index = (start + i) % labels.length

            if (labels[index].trim().toLowerCase().indexOf(needle) === 0) return index
        }

        return -1
    }

    reset(): void {
        clearTimeout(this.timer)
        this.text = ''
    }
}

/** Whether the key types a character */
export function isCharacter(e: KeyboardEvent): boolean {
    return e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey
}
