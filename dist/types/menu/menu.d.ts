import type { MenuConfig } from './types.js';
/** A menu that opens from a button; its items are the page's own buttons and links */
export declare class Menu {
    /** Resolved configuration */
    readonly config: MenuConfig;
    /** Menu element */
    readonly element: HTMLElement;
    /** `true` while the menu is shown */
    isOpen: boolean;
    private opener;
    private readonly typeahead;
    private readonly observer;
    private stopDismiss;
    /** Position of the focused item, for when it is removed */
    private focusedIndex;
    constructor(element: HTMLElement, config: MenuConfig);
    /** Changes the button that opens the menu */
    setOpener(opener: HTMLElement): void;
    /** Shows the menu, with the focus on its first item */
    show(): void;
    /** Hides the menu; the focus goes back to the button if it was in the menu */
    hide(): void;
    /** Removes the behavior; the elements stay in the page */
    destroy(): void;
    private releaseOpener;
    /** @param index Item that gets the focus; -1 is the last one */
    private open;
    private position;
    /** Items that can be chosen */
    private get items();
    private prepareItems;
    /** The page changed the items while the menu is open */
    private onItemsChanged;
    private focusItem;
    private onOpenerClick;
    private onOpenerKeydown;
    /** Hides before the item's own handlers run, so that a dialog they open gets the focus after the button */
    private onClick;
    private onFocusout;
    private onKeydown;
}
