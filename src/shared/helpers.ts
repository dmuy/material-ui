/** Dark mode option: `null` follows the page's `color-scheme`, `'auto'` follows the system */
export type DarkMode = boolean | 'auto' | null

/**
 * Applies the `dark` option; the `light-dark()` colors of the theme follow the element's `color-scheme`
 * @param el Root element of the component
 * @param dark Dark mode option
 */
export function applyDark(el: HTMLElement, dark: DarkMode): void {
    if (dark === null) el.style.removeProperty('color-scheme')
    else el.style.setProperty('color-scheme', dark === 'auto' ? 'light dark' : dark ? 'dark' : 'light')
}

/** Plain object check (not arrays, elements, dates…) */
export function isPlainObject(value: unknown): value is Record<string, unknown> {
    return Object.prototype.toString.call(value) === '[object Object]'
}

/**
 * Merges option objects into a new object; nested plain objects (`callbacks`) are merged too,
 * `undefined` values are skipped and arrays are copied
 * @param sources Option objects, later ones win
 */
export function mergeOptions<T extends object>(...sources: (Partial<T> | null | undefined)[]): T {
    const result: Record<string, unknown> = {}

    sources.forEach(source => {
        if (!source) return

        Object.keys(source).forEach(key => {
            const value = (source as Record<string, unknown>)[key]

            if (value === undefined) return

            if (isPlainObject(value)) {
                result[key] = mergeOptions(isPlainObject(result[key]) ? result[key] as object : {}, value)
            } else result[key] = Array.isArray(value) ? value.slice() : value
        })
    })

    return result as T
}
