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

/**
 * Creates an HTML element
 * @param tag HTML tag name
 * @param attributes Attributes to set; `null` or `false` leaves an attribute out
 * @param text Text content
 */
export function createElem<K extends keyof HTMLElementTagNameMap>(
    tag: K,
    attributes?: Record<string, string | number | boolean | null | undefined> | null,
    text?: string | number
): HTMLElementTagNameMap[K] {
    const el = document.createElement(tag)

    if (attributes) setAttributes(el, attributes)
    if (text !== undefined) el.textContent = String(text)

    return el
}

/**
 * Sets attributes on an element: `null`, `undefined` and `false` remove the attribute, `true` sets it empty
 * @param el HTML element
 * @param attrs Attributes to set
 */
export function setAttributes(el: Element, attrs: Record<string, string | number | boolean | null | undefined>): void {
    Object.keys(attrs).forEach(name => {
        const value = attrs[name]

        if (value === null || value === undefined || value === false) el.removeAttribute(name)
        else el.setAttribute(name, value === true ? '' : String(value))
    })
}

/**
 * Adds or removes a class
 * @param el HTML element
 * @param className Class name
 * @param force `true` to add, `false` to remove
 */
export function toggleClass(el: Element, className: string, force: boolean): void {
    if (force) el.classList.add(className)
    else el.classList.remove(className)
}

/**
 * Returns a copy of the object without its `undefined` properties
 * @param obj Source object
 */
export function withoutUndefined<T extends object>(obj: T): Partial<T> {
    const result: Partial<T> = {}

    ;(Object.keys(obj) as Array<keyof T>).forEach(key => {
        if (obj[key] !== undefined) result[key] = obj[key]
    })

    return result
}

const FOCUSABLE = 'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], summary, [contenteditable]:not([contenteditable="false"]), [tabindex]'

/**
 * Returns the elements that Tab stops at, in order. Hidden ones, such as the items of a closed menu, are left out
 * @param root Element to look in
 * @param skip Selector of parts to leave out
 */
export function tabStops(root: HTMLElement, skip?: string): HTMLElement[] {
    const radiosSeen: Record<string, boolean> = {}

    return (Array.prototype.slice.call(root.querySelectorAll(FOCUSABLE)) as HTMLElement[])
        .filter(el => !(skip && el.closest(skip)))
        // jsdom has no `checkVisibility()`
        .filter(el => !(Number(el.getAttribute('tabindex')) < 0) && (!el.checkVisibility || el.checkVisibility({ visibilityProperty: true })))
        // a radio group is a single tab stop: its checked radio, or the first one
        .filter(el => {
            if (!(el instanceof HTMLInputElement) || el.type !== 'radio' || !el.name) return true

            const checked = root.querySelector<HTMLInputElement>(`input[type="radio"][name="${CSS.escape(el.name)}"]:checked`)

            if (checked) return el === checked
            if (radiosSeen[el.name]) return false

            return (radiosSeen[el.name] = true)
        })
}

/**
 * Keeps Tab and Shift+Tab within a popup
 * @param e Tab key event
 * @param popup Popup element, focusable itself
 * @param focusable Focusable elements of the popup, in tab order
 */
export function trapTab(e: KeyboardEvent, popup: HTMLElement, focusable: HTMLElement[]): void {
    const first = focusable[0],
        last = focusable[focusable.length - 1],
        active = document.activeElement

    if (!focusable.length) {
        e.preventDefault()
        popup.focus()
    } else if (e.shiftKey && (active === first || active === popup)) {
        e.preventDefault()
        last.focus()
    } else if (!e.shiftKey && active === last) {
        e.preventDefault()
        first.focus()
    }
}

/**
 * Creates a `<button type="button">`
 * @param className Class name
 * @param text Text content
 */
export function createButton(className: string, text?: string): HTMLButtonElement {
    return createElem('button', { type: 'button', class: className }, text)
}

/** Returns `true` if the value is an HTML element */
export function isElement(value: unknown): value is HTMLElement {
    return typeof Element !== 'undefined' && value instanceof Element
}

/** Returns `true` if the value is a list of elements */
export function isElementList(value: unknown): value is ArrayLike<HTMLInputElement> {
    return Array.isArray(value)
        || (typeof NodeList !== 'undefined' && value instanceof NodeList)
        || (typeof HTMLCollection !== 'undefined' && value instanceof HTMLCollection)
}

/**
 * Applies the theme and dark mode of a picker. The input's `data-theme` and `data-dark` take precedence over the options:
 * `data-dark` and `data-dark="true"` turn dark mode on, `"false"` off, `"auto"` follows the system
 * @param popup Popup element of the picker
 * @param input Input of the picker
 * @param options Picker options
 */
export function applyPickerTheme(popup: HTMLElement, input: HTMLElement, options: { theme: string | null, dark: DarkMode }): void {
    const { theme, dark } = input.dataset

    setAttributes(popup, { 'data-md-theme': theme || options.theme })
    applyDark(popup, dark === undefined ? options.dark : dark === 'auto' ? 'auto' : dark !== 'false')
}
