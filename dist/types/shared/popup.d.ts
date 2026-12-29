export interface PlacementOptions {
    /** Space between the anchor and the popup */
    gap: number;
    /** Lines up with the anchor's start edge, or its center */
    align: 'start' | 'center';
    /** Preferred side */
    side: 'below' | 'above';
    /** Right-to-left: the start edge is the right one */
    rtl: boolean;
}
export interface Placement {
    top: number;
    left: number;
    /** Set when the popup has to scroll inside */
    maxHeight: number | null;
    side: 'below' | 'above';
}
/**
 * Finds the place of a popup next to its anchor
 * @param anchor Edges of the anchor on the screen
 * @param popup Size of the popup
 * @param view Size of the screen
 */
export declare function place(anchor: {
    top: number;
    bottom: number;
    left: number;
    right: number;
}, popup: {
    width: number;
    height: number;
}, view: {
    width: number;
    height: number;
}, { gap, align, side, rtl }: PlacementOptions): Placement;
/** Places an open popover next to its anchor */
export declare function placePopup(popup: HTMLElement, anchor: Element, options: Omit<PlacementOptions, 'rtl'>): void;
/** Places an open menu, or list of a select, next to its anchor */
export declare function placeList(list: HTMLElement, anchor: Element): void;
/**
 * Calls back on a press outside the popup, a scroll outside it and a window resize
 * @returns Function that stops listening
 */
export declare function onDismiss(popup: HTMLElement, anchor: Element, dismiss: () => void): () => void;
/** Scrolls a popup as little as needed to show one of its items, without scrolling the page */
export declare function revealItem(popup: HTMLElement, item: HTMLElement): void;
/** Finds items by typing: letters typed quickly form a word, and the same letter again moves on */
export declare class Typeahead {
    private text;
    private timer;
    /** Whether a word is being typed, so that Space is part of it */
    get active(): boolean;
    /**
     * Returns the index of the item to move to, or -1
     * @param key Typed character
     * @param labels Texts of the items
     * @param current Index of the current item, or -1
     */
    find(key: string, labels: string[], current: number): number;
    reset(): void;
}
/** Whether the key types a character */
export declare function isCharacter(e: KeyboardEvent): boolean;
