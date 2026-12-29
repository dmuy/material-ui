import type { DateChangedData } from './types.js'

/** Event dispatched on the input with the change data on both `detail` and `data` */
export type DateChangedEvent = CustomEvent<DateChangedData> & { data: DateChangedData }

/**
 * Triggers the `change` and `datechanged` events on the input element
 * @param el HTML input element
 * @param data Event data
 */
export function triggerChange(el: HTMLInputElement, data: DateChangedData): void {
    el.dispatchEvent(new Event('change', { bubbles: true }))

    const dateChanged = new CustomEvent<DateChangedData>('datechanged', { bubbles: true, detail: data }) as DateChangedEvent

    // kept for backward compatibility with v2 listeners that read `event.data`
    dateChanged.data = data

    el.dispatchEvent(dateChanged)
}
