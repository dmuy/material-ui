import type { TimeChangedData } from './types.js'

/** Event dispatched on the input with the change data on both `detail` and `data` */
export type TimeChangedEvent = CustomEvent<TimeChangedData> & { data: TimeChangedData }

/**
 * Zero-pads a number to two digits
 * @param value Number to pad
 */
export function pad(value: number): string {
    return value < 10 ? `0${value}` : String(value)
}

/**
 * Triggers the `change` and `timechanged` events on the input element
 * @param el HTML input element
 * @param data Event data
 */
export function triggerChange(el: HTMLInputElement, data: TimeChangedData): void {
    el.dispatchEvent(new Event('change', { bubbles: true }))

    const timeChanged = new CustomEvent<TimeChangedData>('timechanged', { detail: data }) as TimeChangedEvent

    // kept for backward compatibility with v2 listeners that read `event.data`
    timeChanged.data = data

    el.dispatchEvent(timeChanged)
}
