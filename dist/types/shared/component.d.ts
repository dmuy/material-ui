import { type DarkMode } from './helpers.js';
/** Options of every component */
export interface BaseOptions {
    /** Color theme (`data-md-theme`); follows the page's theme when not set */
    theme?: string | null;
    /** Dark mode; follows the page's `color-scheme` when not set, `'auto'` follows the system */
    dark?: DarkMode;
}
/** Selector, element, or list of elements */
export type Target<E extends HTMLElement = HTMLElement> = string | E | ArrayLike<E>;
/** Function of a component that works on the page's own elements */
export interface ComponentFunction<E extends HTMLElement, O extends object, M extends string> {
    /** Initializes every element with the component's default selector */
    (options?: O): void;
    /** Initializes the target elements */
    (target: Target<E>, options?: O): void;
    /** Calls a method on the target elements, initializing them first if needed */
    (target: Target<E>, method: M): void;
    /** Sets the default options of components initialized afterwards; replaces previously set defaults */
    defaults(options: O): void;
}
/**
 * Creates the function of a component
 * @param name Function name; the instance is kept on the element as `_name`
 * @param selector Elements used without a target
 * @param methods Names of the methods that can be called
 * @param defaults Built-in options
 * @param create Creates the instance of an element
 */
export declare function componentFunction<E extends HTMLElement, O extends object, C extends object, M extends string>(name: string, selector: string, methods: readonly M[], defaults: C, create: (el: E, config: C) => Record<M, () => void>): ComponentFunction<E, O, M>;
/** Applies the `theme` and `dark` options; without them, the element's own attributes stay */
export declare function applyTheme(el: HTMLElement, { theme, dark }: BaseOptions): void;
/** Returns the element's id, and gives it one first if needed */
export declare function ensureId(el: Element): string;
