/**
 * Creates a `<button type="button">`
 * @param className Class name
 * @param text Text content
 */
export declare function createButton(className: string, text: string): HTMLButtonElement;
/**
 * Loose equality of selection values: `1` and `'1'` are the same value, since
 * values set from inputs or HTML attributes are strings
 */
export declare function sameValue(a: unknown, b: unknown): boolean;
/**
 * Determines if `value` is in `values`
 * @param values Array of values (anything else is treated as empty)
 * @param value Value to look for
 */
export declare function includesValue(values: unknown, value: unknown): boolean;
