/**
 * Marks a sticky app bar with `data-md-scrolled`: `"true"` once the page has scrolled under it.
 * One that shrinks gets a second, small title, and `data-md-small` while that is shown.
 */
export declare class AppBar {
    /** App bar element */
    readonly element: HTMLElement;
    /** What the app bar sticks in: the page, or the nearest box that scrolls */
    private readonly scroller;
    /** Only for an app bar that shrinks */
    private changes;
    private sizes;
    private text;
    private smallText;
    /** Scroll position where it starts to shrink */
    private start;
    /** How far the page then scrolls until it is small; 0 if it stays large */
    private distance;
    private isSmall;
    private atTop;
    constructor(element: HTMLElement);
    /** Removes the behavior; the app bar stays in the page */
    destroy(): void;
    /** The page reports its scrolling on the document */
    private get target();
    /** Draws the text a second time, for the small app bar; screen readers and the keyboard skip it */
    private copyText;
    private measure;
    private update;
    private show;
}
