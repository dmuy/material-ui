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
