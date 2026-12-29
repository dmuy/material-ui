/** Marks a sticky app bar with `data-md-scrolled`: `"true"` once the page has scrolled under it */
export declare class AppBar {
    /** App bar element */
    readonly element: HTMLElement;
    /** What the app bar sticks in: the page, or the nearest box that scrolls */
    private readonly scroller;
    constructor(element: HTMLElement);
    /** Removes the behavior; the app bar stays in the page */
    destroy(): void;
    /** The page reports its scrolling on the document */
    private get target();
    private update;
}
