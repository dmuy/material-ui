/** Dark mode option: `null` follows the page's `color-scheme`, `'auto'` follows the system */
export type DarkMode = boolean | 'auto' | null;
/**
 * Applies the `dark` option; the `light-dark()` colors of the theme follow the element's `color-scheme`
 * @param el Root element of the component
 * @param dark Dark mode option
 */
export declare function applyDark(el: HTMLElement, dark: DarkMode): void;
/** Plain object check (not arrays, elements, dates…) */
export declare function isPlainObject(value: unknown): value is Record<string, unknown>;
/**
 * Merges option objects into a new object; nested plain objects (`callbacks`) are merged too,
 * `undefined` values are skipped and arrays are copied
 * @param sources Option objects, later ones win
 */
export declare function mergeOptions<T extends object>(...sources: (Partial<T> | null | undefined)[]): T;
/**
 * Creates an HTML element
 * @param tag HTML tag name
 * @param attributes Attributes to set; `null` or `false` leaves an attribute out
 * @param text Text content
 */
export declare function createElem<K extends keyof HTMLElementTagNameMap>(tag: K, attributes?: Record<string, string | number | boolean | null | undefined> | null, text?: string | number): HTMLElementTagNameMap[K];
/**
 * Sets attributes on an element: `null`, `undefined` and `false` remove the attribute, `true` sets it empty
 * @param el HTML element
 * @param attrs Attributes to set
 */
export declare function setAttributes(el: Element, attrs: Record<string, string | number | boolean | null | undefined>): void;
/**
 * Adds or removes a class
 * @param el HTML element
 * @param className Class name
 * @param force `true` to add, `false` to remove
 */
export declare function toggleClass(el: Element, className: string, force: boolean): void;
/**
 * Returns a copy of the object without its `undefined` properties
 * @param obj Source object
 */
export declare function withoutUndefined<T extends object>(obj: T): Partial<T>;
/**
 * Returns the elements that Tab stops at, in order. Hidden ones, such as the items of a closed menu, are left out
 * @param root Element to look in
 * @param skip Selector of parts to leave out
 */
export declare function tabStops(root: HTMLElement, skip?: string): HTMLElement[];
/**
 * Keeps Tab and Shift+Tab within a popup
 * @param e Tab key event
 * @param popup Popup element, focusable itself
 * @param focusable Focusable elements of the popup, in tab order
 */
export declare function trapTab(e: KeyboardEvent, popup: HTMLElement, focusable: HTMLElement[]): void;
/**
 * Creates a `<button type="button">`
 * @param className Class name
 * @param text Text content
 */
export declare function createButton(className: string, text?: string): HTMLButtonElement;
/** Returns `true` if the value is an HTML element */
export declare function isElement(value: unknown): value is HTMLElement;
/** Returns `true` if the value is a list of elements */
export declare function isElementList(value: unknown): value is ArrayLike<HTMLInputElement>;
/**
 * Applies the theme and dark mode of a picker. The input's `data-theme` and `data-dark` take precedence over the options:
 * `data-dark` and `data-dark="true"` turn dark mode on, `"false"` off, `"auto"` follows the system
 * @param popup Popup element of the picker
 * @param input Input of the picker
 * @param options Picker options
 */
export declare function applyPickerTheme(popup: HTMLElement, input: HTMLElement, options: {
    theme: string | null;
    dark: DarkMode;
}): void;
