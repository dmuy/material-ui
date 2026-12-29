import { applyDark, isElement, isElementList, mergeOptions, setAttributes, type DarkMode } from './helpers.js'

/** Options of every component */
export interface BaseOptions {
    /** Color theme (`data-md-theme`); follows the page's theme when not set */
    theme?: string | null
    /** Dark mode; follows the page's `color-scheme` when not set, `'auto'` follows the system */
    dark?: DarkMode
}

/** Selector, element, or list of elements */
export type Target<E extends HTMLElement = HTMLElement> = string | E | ArrayLike<E>

/** Function of a component that works on the page's own elements */
export interface ComponentFunction<E extends HTMLElement, O extends object, M extends string> {
    /** Initializes every element with the component's default selector */
    (options?: O): void
    /** Initializes the target elements */
    (target: Target<E>, options?: O): void
    /** Calls a method on the target elements, initializing them first if needed */
    (target: Target<E>, method: M): void
    /** Sets the default options of components initialized afterwards; replaces previously set defaults */
    defaults(options: O): void
}

/**
 * Creates the function of a component
 * @param name Function name; the instance is kept on the element as `_name`
 * @param selector Elements used without a target
 * @param methods Names of the methods that can be called
 * @param defaults Built-in options
 * @param create Creates the instance of an element
 */
export function componentFunction<E extends HTMLElement, O extends object, C extends object, M extends string>(
    name: string,
    selector: string,
    methods: readonly M[],
    defaults: C,
    create: (el: E, config: C) => Record<M, () => void>
): ComponentFunction<E, O, M> {
    const key = `_${name}`
    let globalOptions: Partial<C> = {}

    const fn = (arg0?: Target<E> | O, arg1?: O | M): void => {
        const hasTarget = typeof arg0 === 'string' || isElement(arg0) || isElementList(arg0),
            target = hasTarget ? arg0 : selector,
            options = (hasTarget ? arg1 : arg0) as O | M | undefined,
            method = typeof options === 'string' ? options : null

        if (method !== null && methods.indexOf(method) < 0) throw new Error(`${name}: unknown method "${method}".`)

        const elements = typeof target === 'string' ? document.querySelectorAll<E>(target)
            : isElement(target) ? [target as E] : target as ArrayLike<E>

        Array.from(elements).forEach(el => {
            const host = el as unknown as Record<string, Record<M, () => void> | undefined>

            if (!host[key]) {
                // nothing to destroy on an element that was never initialized
                if (method === 'destroy') return

                host[key] = create(el, mergeOptions<C>(defaults, globalOptions, method === null ? options as Partial<C> : null))
            }

            if (method !== null) host[key][method]()
            if (method === 'destroy') delete host[key]
        })
    }

    fn.defaults = (options: O) => { globalOptions = mergeOptions<C>(options as Partial<C>) }

    return fn as ComponentFunction<E, O, M>
}

/** Applies the `theme` and `dark` options; without them, the element's own attributes stay */
export function applyTheme(el: HTMLElement, { theme, dark }: BaseOptions): void {
    if (theme) setAttributes(el, { 'data-md-theme': theme })
    if (dark !== null && dark !== undefined) applyDark(el, dark)
}

let uid = 0

/** Returns the element's id, and gives it one first if needed */
export function ensureId(el: Element): string {
    return el.id || (el.id = `md-${++uid}`)
}
