import type { TabsConfig } from './types.js';
/** Tabs that show one panel at a time; the tabs and panels are the page's own elements */
export declare class Tabs {
    /** Resolved configuration */
    readonly config: TabsConfig;
    /** Element around the tabs */
    readonly element: HTMLElement;
    /** The selected tab */
    selected: HTMLElement | null;
    /** Position of the selected tab, from 0; -1 without tabs */
    index: number;
    private readonly observer;
    /** Panels that got their attributes here */
    private readonly panels;
    constructor(element: HTMLElement, config: TabsConfig);
    /** All tabs, also the disabled ones */
    get tabs(): HTMLElement[];
    /** Selects a tab, by its element or its position from 0 */
    select(target: HTMLElement | number): void;
    /** Removes the behavior; the elements stay in the page, with every panel shown */
    destroy(): void;
    /** Sets the attributes of the tabs and their panels */
    private update;
    /** Starts the indicator of the new tab where the previous one was */
    private slide;
    /** Scrolls a tab to the middle, so that the ones next to it can be seen too */
    private reveal;
    /** The page added or removed tabs */
    private onTabsChanged;
    private onClick;
    /** The arrows only move the focus. Enter and Space select, as a click on the button. */
    private onKeydown;
}
