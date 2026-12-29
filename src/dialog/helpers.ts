import { createElem } from '../shared/helpers.js'

/**
 * Creates a `<button type="button">`
 * @param className Class name
 * @param text Text content
 */
export function createButton(className: string, text: string): HTMLButtonElement {
    const button = createElem('button', { type: 'button', class: className })

    // label in its own element, so the state layer (`::after`) doesn't affect the text
    button.appendChild(createElem('span', { class: 'dlg-action-label' }, text))

    return button
}

/**
 * Loose equality of selection values: `1` and `'1'` are the same value, since
 * values set from inputs or HTML attributes are strings
 */
export function sameValue(a: unknown, b: unknown): boolean {
    return a === b || (a !== null && a !== undefined && b !== null && b !== undefined && String(a) === String(b))
}

/**
 * Determines if `value` is in `values`
 * @param values Array of values (anything else is treated as empty)
 * @param value Value to look for
 */
export function includesValue(values: unknown, value: unknown): boolean {
    return Array.isArray(values) && values.some(v => sameValue(v, value))
}
